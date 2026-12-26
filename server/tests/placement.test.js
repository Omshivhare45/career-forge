const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { seed, Question, Attempt, Report } = require('../models/Placement');
test('Placement import, isolation, persistence, grading and expiry', async (t) => {
  const db = await MongoMemoryServer.create(
    process.env.MONGOMS_VERSION?.startsWith('4.')
      ? { instance: { storageEngine: 'ephemeralForTest' } }
      : {},
  );
  t.after(async () => {
    await mongoose.disconnect();
    await db.stop();
  });
  await mongoose.connect(db.getUri());
  await seed();
  await seed();
  assert.equal(await Question.countDocuments(), 300);
  assert.equal((await Question.distinct('setId')).length, 15);
  for (const category of ['aptitude', 'reasoning', 'verbal']) {
    for (const set of require('../data/placement/' + category + '.json').sets) {
      const stored = await Question.find({ setId: set.id })
        .sort({ position: 1 })
        .lean();
      assert.deepEqual(
        stored.map((row) => row.data),
        set.questions,
      );
    }
  }
  process.env.JWT_SECRET = 'isolated-test';
  const token = async () =>
    jwt.sign(
      {
        id: (
          await User.collection.insertOne({
            role: 'student',
            email:
              mongoose.Types.ObjectId.createFromTime(
                Math.floor(Math.random() * 1000000),
              ).toString() + '@example.com',
          })
        ).insertedId,
      },
      process.env.JWT_SECRET,
    );
  const first = await token(),
    second = await token();
  const app = express().use(express.json()).use(require('../routes/placement'));
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => server.close());
  async function call(body, status = 200, auth = first, path) {
    const r = await fetch(
      'http://127.0.0.1:' +
        server.address().port +
        '/' +
        (path || (body ? 'QUANT-S01' : 'aptitude')),
      {
        method: body ? 'POST' : 'GET',
        headers: {
          Authorization: 'Bearer ' + auth,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      },
    );
    assert.equal(r.status, status);
    if (status === 200) return r.json();
  }
  await call(undefined, 401, '');
  for (const category of ['aptitude', 'reasoning', 'verbal']) {
    const rows = await call(undefined, 200, second, category);
    assert.equal(rows.length, 5);
    for (const row of rows) {
      const mock = await call(
        { action: 'start', mode: 'mock', minutes: 12 }, 200, second, row.id,
      );
      assert.equal(mock.questions.length, 20);
      assert.equal(mock.minutes, 12);
      assert(mock.questions.every(q => !("correctOptionIndex" in q) && !("explanation" in q)));
    }
  }
  assert.equal(await Question.countDocuments(), 300);
  let { id, questions } = await call({ action: 'start', mode: 'practice' });
  assert(
    !/correctOptionIndex|explanation|editorialReview/.test(
      JSON.stringify(questions),
    ),
  );
  await call({ id, action: 'open' }, 404, second);
  await call({ id, action: 'answer', index: 0, option: 4 }, 400);
  const result = await call({ id, action: 'answer', index: 0, option: 1 });
  assert.equal(result.correct, 1);
  assert(result.questions[0].explanation && !result.questions[1].explanation);
  await call({ id, action: 'answer', index: 0, option: 2 }, 400);
  await call({ id, action: 'bookmark', index: 0, enabled: true });
  await call({ id, action: 'report', index: 0, reason: 'Check wording' });
  assert.equal(await Report.countDocuments(), 1);
  assert.equal((await call({ action: 'start', mode: 'practice' })).id, id);
  await call({ id, action: 'finish' });
  const mock = await call({ action: 'start', mode: 'mock', minutes: 1 });
  id = mock.id;
  assert(
    mock.questions[0].bookmarked &&
      mock.remaining <= 60000 &&
      mock.remaining > 0,
  );
  await call({ id, action: 'review', index: 2 });
  await call({ id, action: 'answer', index: 0, option: 0 });
  const saved = await call({ id, action: 'open' });
  assert.deepEqual(saved.review, [2]);
  assert.equal(saved.questions[0].answer, 0);
  assert(
    !/correctOptionIndex|explanation|accuracy|"correct"/.test(
      JSON.stringify(saved),
    ),
  );
  assert.equal((await call())[0].history[0].correct, undefined);
  await Attempt.updateOne({ _id: id }, { deadline: Date.now() - 1 });
  const ended = await call({ id, action: 'answer', index: 0, option: 1 });
  assert.equal(ended.active, false);
  assert.equal(ended.incorrect, 1);
  assert.equal(
    ended.topics.reduce((n, t) => n + t.attempted, 0),
    1,
  );
  assert(ended.questions.every((q) => q.explanation));
  // Simulate an interrupted import, then a fresh development database.
  await Question.deleteOne({ _id: 'QUANT-S01-Q01' });
  const partial = await call({ action: 'open', id });
  assert.deepEqual(partial.questions, ended.questions);
  await Question.deleteMany({});
  const catalog = await call();
  assert.equal(catalog.length, 5);
  assert.equal(catalog[0].history[0].incorrect, 1);
  const fresh = await call({ action: 'start', mode: 'practice' });
  assert.equal(fresh.questions.length, 20);
  assert(!/correctOptionIndex|explanation/.test(JSON.stringify([catalog, fresh])));
  const graded = await call({ action: 'answer', id: fresh.id, index: 0, option: 1 });
  assert.equal(graded.correct, 1);
  assert.equal(await Question.countDocuments(), 0);
});

