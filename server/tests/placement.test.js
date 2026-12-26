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
  const revision = ['aptitude', 'reasoning', 'verbal'].flatMap((category) =>
    require('../data/placement/' + category + '.json').sets.flatMap((set) =>
      set.questions.map((data, position) => ({
        _id: data.id,
        setId: set.id,
        position,
        data,
      })),
    ),
  );
  await Question.insertMany(revision);
  const original = await Question.find().sort({ _id: 1 }).lean();
  assert.equal(original.length, 300);
  assert.equal((await seed()).upsertedCount, 3240);
  assert.equal((await seed()).upsertedCount, 0);
  assert.deepEqual(
    await Question.find({ 'data.chapterId': { $exists: false } })
      .sort({ _id: 1 })
      .lean(),
    original,
  );
  assert.equal((await Question.distinct('data.chapterId')).length, 72);
  assert.equal(await Question.countDocuments(), 3540);
  assert.equal((await Question.distinct('setId')).length, 231);
  for (const category of ['aptitude', 'reasoning', 'verbal']) {
    for (const set of [
      ...require('../data/placement/' + category + '.json').sets,
      ...require(
        '../data/placement/topics/' + category + '.json',
      ).chapters.flatMap((c) => c.sets),
    ]) {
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
  const token = async (role = 'user') =>
    jwt.sign(
      {
        id: (
          await User.collection.insertOne({
            role,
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
  const user = jwt.verify(first, process.env.JWT_SECRET).id;
  const storedUser = await User.findById(user);
  await storedUser.validate(['role']);
  assert.equal(storedUser.role, 'user');
  await call(undefined, 200, await token('student'), 'aptitude');
  await call(undefined, 200, await token('admin'), 'verbal');
  await call(undefined, 403, await token('mentor'), 'reasoning');
  for (const path of ['manifest', 'bank/old', 'state'])
    await call(undefined, 404, first, 'offline/' + path);
  await call({ items: [] }, 404, first, 'offline/sync');
  await call({}, 404, first, 'offline/report');
  // A prior server-saved session must still open without copying it into new history.
  const previous = mongoose.connection.collection('personalpractices');
  const bankSet = require('../data/placement/topics/verbal.json').chapters[0]
    .sets[0];
  const savedSession = {
    user,
    setId: bankSet.id,
    started: Date.now() - 1000,
    mode: 'practice',
    active: true,
    revision: 1,
    answers: Array(15).fill(-1),
    review: [2],
    cursor: 2,
    finished: 0,
    deadline: 0,
  };
  savedSession.answers[0] = bankSet.questions[0].correctOptionIndex;
  const savedId = String((await previous.insertOne(savedSession)).insertedId);
  const prior = async () =>
    (await call(undefined, 200, first, 'verbal?bank=all')).find(
      (s) => s.id === bankSet.id,
    );
  assert.equal((await prior()).progress.correct, 1);
  await call({ id: savedId, action: 'open' }, 404, second, bankSet.id);
  const resume = await call(
    { id: savedId, action: 'open' },
    200,
    first,
    bankSet.id,
  );
  assert.equal(resume.cursor, 2);
  assert.deepEqual(resume.review, [2]);
  assert.equal(
    (await call({ id: savedId, action: 'finish' }, 200, first, bankSet.id))
      .correct,
    1,
  );
  assert.equal((await prior()).history.length, 1);
  assert.equal(
    (await previous.findOne({ _id: savedSession._id })).active,
    false,
  );
  for (const category of ['aptitude', 'reasoning', 'verbal']) {
    const all = () => call(undefined, 200, second, category + '?bank=all');
    const topics = (await all()).filter((s) => s.chapterId);
    assert.equal(
      topics.length,
      { aptitude: 84, reasoning: 72, verbal: 60 }[category],
    );
    const target = topics[0].id;
    const post = (body) => call(body, 200, second, target);
    const key = require('../data/placement/topics/' + category + '.json')
      .chapters[0].sets[0].questions[0].correctOptionIndex;
    for (const mode of ['mock', 'practice']) {
      const { id, questions } = await post({
        action: 'start',
        mode,
        minutes: 10,
      });
      assert.equal(questions.length, 15);
      await call({ action: 'navigate', id, index: 15 }, 400, second, target);
      assert.equal(
        (await post({ action: 'navigate', id, index: 14 })).cursor,
        14,
      );
      const answer = await post({
        action: 'answer',
        id,
        index: 0,
        option: key,
      });
      if (mode === 'mock') {
        assert(
          !/correctOptionIndex|explanation|accuracy|"correct"/.test(
            JSON.stringify(answer),
          ),
        );
        assert.equal(
          (await all()).find((s) => s.id === target).progress.correct,
          0,
        );
      } else assert.equal(answer.questions[0].correctOptionIndex, key);
      assert.equal((await post({ action: 'finish', id })).correct, 1);
    }
    const progress = (await all()).find((s) => s.id === target).progress;
    assert.deepEqual([progress.attempted, progress.correct], [1, 1]);
    const full = await post({ action: 'start', mode: 'practice' });
    for (let i = 0; i < 15; i++)
      await post({ action: 'answer', id: full.id, index: i, option: 0 });
    await post({ action: 'finish', id: full.id });
    const completed = (await all()).find((s) => s.id === target).progress;
    assert.equal(completed.attempted, 15);
    assert.equal(completed.completed, true);
    const rows = await call(undefined, 200, second, category);
    assert.equal(rows.length, 5);
    for (const row of rows) {
      const mock = await call(
        { action: 'start', mode: 'mock', minutes: 12 },
        200,
        second,
        row.id,
      );
      assert.equal(mock.questions.length, 20);
      assert.equal(mock.minutes, 12);
      assert(
        mock.questions.every(
          (q) => !('correctOptionIndex' in q) && !('explanation' in q),
        ),
      );
    }
  }
  assert.equal(await Question.countDocuments(), 3540);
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
  const before = await Attempt.find().lean();
  const marks = await mongoose.connection
    .collection('placementbookmarks')
    .find()
    .toArray();
  assert.equal((await seed()).upsertedCount, 0);
  assert.deepEqual(await Attempt.find().lean(), before);
  assert.deepEqual(
    await mongoose.connection.collection('placementbookmarks').find().toArray(),
    marks,
  );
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
  assert(
    !/correctOptionIndex|explanation/.test(JSON.stringify([catalog, fresh])),
  );
  const graded = await call({
    action: 'answer',
    id: fresh.id,
    index: 0,
    option: 1,
  });
  assert.equal(graded.correct, 1);
  assert.equal(await Question.countDocuments(), 0);
});
