const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const express = require('express');
const { assign, dateKey, expiry, streak, credit } = require('../services/potd.service');
const controller = require('../controllers/DP.controller');
const Problem = require('../models/Problem');
const Completion = require('../models/Dailycompletion');
const Daily = require('../models/Dailyproblem');
const User = require('../models/User');
const id = () => new mongoose.Types.ObjectId();

test('midnight IST and missed days', () => {
  const end = expiry('2026-12-25');
  assert.equal(end.toISOString(), '2026-12-25T18:30:00.000Z');
  assert.equal(dateKey(end - 1), '2026-12-25');
  assert.equal(dateKey(end), '2026-12-26');
  assert.deepEqual(streak(['2026-12-23', '2026-12-24'], '2026-12-26'), { currentStreak: 0, longestStreak: 2 });
});

test('anonymous requests receive 401 on every daily API', async t => {
  const app = express();
  app.use('/api/potd', require('../routes/potd.routes'));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => server.close());
  for (const path of ['today','streak','history','leaderboard']) {
    assert.equal((await fetch('http://127.0.0.1:' + server.address().port + '/api/potd/' + path)).status, 401);
  }
});

test('isolated daily assignments and verified rewards', { skip: !process.env.MONGOMS_SYSTEM_BINARY && !process.env.TEST_EXECUTION_MONGO }, async t => {
  const db = await MongoMemoryServer.create({ instance: { storageEngine: 'wiredTiger' } });
  t.after(async () => { await mongoose.disconnect(); await db.stop(); });
  await mongoose.connect(db.getUri());
  const user = id();
  await User.collection.insertOne({ _id: user, username: 'learner' });
  const base = { title: 'Challenge', topic: 'Arrays', problemType: 'Coding', isPublished: true, hiddenTestCases: [{ input: 'private' }] };
  for (const difficulty of ['Easy','Medium','Hard']) {
    await Problem.collection.insertOne({ ...base, difficulty, slug: difficulty.toLowerCase() });
  }
  await Problem.collection.insertOne({ ...base, slug: 'draft', isPublished: false });
  await Problem.collection.insertOne({ ...base, slug: 'quiz', problemType: 'MCQ' });
  const date = dateKey(Date.now());
  const day = offset => dateKey(+expiry(date) + (offset - 1) * 86400000);
  const rows = await Promise.all(Array.from({ length: 20 }, () => assign(date)));
  assert.equal(await Daily.countDocuments(), 1);
  assert.equal(new Set(rows.map(r => String(r.problemId))).size, 1);
  const problem = rows[0].problemId;
  const req = { user: { _id: user }, query: {} };
  const today = await controller.today(req);
  assert.deepEqual(Object.keys(today.problem).sort(), ['_id','difficulty','slug','title','topic']);
  const submit = { user, problem, submittedAt: new Date(+expiry(date) - 1), _id: id() };
  await credit({ ...submit, status: 'Wrong Answer' });
  assert.equal(await Completion.countDocuments(), 0);
  const tomorrow = await assign(day(1));
  await Promise.all(Array.from({ length: 8 }, () => credit({ ...submit, _id: id(), status: 'Accepted' })));
  assert.equal(await Completion.countDocuments(), 1);
  assert.equal((await User.findById(user)).totalXP, 20);
  const third = await assign(day(2));
  assert.equal(new Set([problem, tomorrow.problemId, third.problemId].map(String)).size, 3);
  const fourth = await assign(day(3));
  assert.ok(!fourth.problemId.equals(third.problemId));
  // A previously solved problem still needs an Accepted receipt in its new window.
  await credit({ ...submit, problem: fourth.problemId, submittedAt: new Date(+expiry(day(3)) - 1), status: 'Accepted' });
  assert.equal(await Completion.countDocuments(), 2);
  const Submission = require('../models/Submission');
  const pendingId = id();
  await Submission.collection.insertOne({ _id: pendingId, user, problem: tomorrow.problemId,
    submittedAt: new Date(+expiry(day(1)) - 1), status: 'Accepted', pendingDailyReward: true });
  const { recover } = require('../services/potd.service');
  await Promise.all([recover(user), recover(user)]);
  assert.equal(await Completion.countDocuments(), 3);
  assert.equal(await Submission.countDocuments({ pendingDailyReward: true }), 0);
  assert.equal((await User.findById(user)).totalXP, 60);
  await Problem.updateOne({ _id: problem }, { isPublished: false });
  assert.equal((await controller.today(req)).problem, null);
  await Problem.deleteOne({ _id: problem });
  assert.equal((await controller.history(req)).find(r => r.date === date).problem, null);
  assert.equal((await controller.today(req)).completed, true);
});
