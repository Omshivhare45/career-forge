const mongoose = require('mongoose');
const assert = require('node:assert/strict');
const sources = require('../data/placement/sources.json').sources;
const categories = ['aptitude', 'reasoning', 'verbal'];
const questionSchema = new mongoose.Schema({
  _id: String,
  setId: String,
  position: Number,
  data: Object,
});
questionSchema.index({ setId: 1, position: 1 }, { unique: true });
const Question = mongoose.model('PlacementQuestion', questionSchema);
const schema = new mongoose.Schema(
  {
    user: String,
    setId: String,
    mode: String,
    started: Number,
    deadline: Number,
    finished: Number,
    answers: [Number],
    review: [Number],
    cursor: { type: Number, default: 0 },
    active: Boolean,
  },
  { optimisticConcurrency: true },
);
schema.index(
  { user: 1, setId: 1 },
  { unique: true, partialFilterExpression: { active: true } },
);
schema.index({ user: 1, setId: 1, started: -1 });
schema.index({ active: 1, deadline: 1 });
const Attempt = mongoose.model('PlacementAttempt', schema);
const Bookmark = mongoose.model('PlacementBookmark', {
  _id: String,
  user: String,
  question: String,
  removed: Boolean,
});
const Report = mongoose.model('PlacementReport', {
  _id: String,
  user: String,
  question: String,
  reason: String,
  date: Date,
});
const sets = new Map();
// Keep answer-bearing records separate from the public set metadata.
const bundledQuestions = new Map();
function validateDataset() {
  const ids = new Set(),
    writes = [],
    catalog = new Map();
  const valid = (s) => typeof s === 'string' && s.trim().length > 0;
  for (const category of categories) {
    const file = require('../data/placement/' + category + '.json');
    assert(
      file.category === category &&
        file.schemaVersion === 1 &&
        file.sets.length === 5 &&
        file.questionCount === 100 &&
        file.setCount === 5,
    );
    file.sets.forEach(
      ({ id, title, durationMinutes, questions, setNumber }, i) => {
        assert(
          valid(id) &&
            !catalog.has(id) &&
            valid(title) &&
            Number.isInteger(durationMinutes) &&
            durationMinutes > 0 &&
            questions.length === 20 &&
            setNumber === i + 1,
        );
        catalog.set(id, {
          id,
          title,
          category,
          durationMinutes,
          questionCount: questions.length,
        });
        bundledQuestions.set(id, questions);
        questions.forEach((q, position) => {
          assert(
            valid(q.id) &&
              !ids.has(q.id) &&
              q.category === category &&
              q.setNumber === setNumber &&
              valid(q.topic) &&
              valid(q.question) &&
              valid(q.explanation),
            q.id,
          );
          assert(
            q.type === 'single_correct_mcq' &&
              q.marks === 1 &&
              q.negativeMarks === 0 &&
              q.options.length === 4 &&
              q.options.every(valid) &&
              new Set(q.options).size === 4 &&
              [0, 1, 2, 3].includes(q.correctOptionIndex),
            q.id,
          );
          assert(
            q.companyTags.every(valid) &&
              q.sourceRefs.every((ref) => Object.hasOwn(sources, ref)),
            q.id,
          );
          ids.add(q.id);
          writes.push({
            replaceOne: {
              filter: { _id: q.id },
              replacement: { _id: q.id, setId: id, position, data: q },
              upsert: true,
            },
          });
        });
      },
    );
  }
  for (const [id, set] of catalog) sets.set(id, set);
  return writes;
}
validateDataset();

const catalog = require('../data/placement/topics/catalog.json');
for (const set of catalog) {
  assert(!sets.has(set.id));
  sets.set(set.id, set);
}
function readBank(category) {
  return JSON.parse(
    require('node:fs').readFileSync(
      require.resolve('../data/placement/topics/' + category + '.json'),
      'utf8',
    ),
  );
}
function migration() {
  const writes = validateDataset();
  const ids = new Set(writes.map((w) => w.replaceOne.filter._id));
  const chapters = new Set(),
    seen = new Set();
  const report = require('../data/placement/topics/validation_report.json');
  const editorial = require('../data/placement/topics/editorial_chapter_report.json');
  for (const category of categories) {
    const bank = readBank(category);
    assert.equal(
      bank.chapters.length,
      { aptitude: 28, reasoning: 24, verbal: 20 }[category],
    );
    assert.equal(bank.chapters.length * 45, report.categoryTotals[category]);
    for (const c of bank.chapters) {
      assert(
        !chapters.has(c.id) &&
          editorial.some(
            (e) =>
              e.chapterId === c.id &&
              e.category === category &&
              e.questions === 45,
          ),
      );
      chapters.add(c.id);
      assert.equal(c.sets.length, 3);
      c.sets.forEach(
        ({ id, title, durationMinutes, questions, setNumber }, i) => {
          assert(
            !seen.has(id) && setNumber === i + 1 && questions.length === 15,
          );
          seen.add(id);
          assert.deepEqual(sets.get(id), {
            id,
            title,
            durationMinutes,
            category,
            chapterId: c.id,
            chapterTitle: c.title,
            questionCount: 15,
          });
          questions.forEach((q, position) => {
            assert(
              q.id &&
                !ids.has(q.id) &&
                q.setId === id &&
                q.chapterId === c.id &&
                q.category === category &&
                q.questionNumber === position + 1,
              q.id,
            );
            assert(
              q.question.trim() &&
                q.explanation.trim() &&
                q.options.length === 4 &&
                new Set(q.options).size === 4 &&
                q.options.every((o) => o.trim()) &&
                [0, 1, 2, 3].includes(q.correctOptionIndex),
              q.id,
            );
            ids.add(q.id);
            writes.push({
              replaceOne: {
                filter: { _id: q.id },
                replacement: { _id: q.id, setId: id, position, data: q },
              },
            });
          });
        },
      );
    }
  }
  assert.deepEqual(
    [chapters.size, seen.size, catalog.length, ids.size],
    [72, 216, 216, 3540],
  );
  return writes.map(({ replaceOne: { filter, replacement } }) => ({
    updateOne: { filter, update: { $setOnInsert: replacement }, upsert: true },
  }));
}
async function loadQuestions(setId) {
  const bundled = bundledQuestions.get(setId);
  const rows = await Question.find({ setId }).sort({ position: 1 }).lean();
  if (!bundled) {
    const set = sets.get(setId);
    if (
      rows.length === set.questionCount &&
      rows.every(
        (r, i) =>
          r.position === i && r.data?.id === r._id && r.data.setId === setId,
      )
    )
      return rows.map((r) => r.data);
    return readBank(set.category)
      .chapters.find((c) => c.id === set.chapterId)
      .sets.find((s) => s.id === setId).questions;
  }
  // Attempts store answers by position. Never mix two orderings during an import.
  if (
    rows.length !== bundled.length ||
    rows.some(
      (row, i) =>
        row.position !== i ||
        row._id !== bundled[i].id ||
        row.data?.id !== row._id,
    )
  )
    return bundled;
  return rows.map((row) => row.data);
}
async function seed() {
  const writes = migration();
  await Question.createIndexes();
  await Attempt.createIndexes();
  return Question.bulkWrite(writes);
}
async function expire() {
  await Attempt.updateMany(
    { active: true, deadline: { $lte: Date.now(), $gt: 0 } },
    [
      {
        $set: {
          active: false,
          finished: '$deadline',
          __v: { $add: ['$__v', 1] },
        },
      },
    ],
  );
}
function score(a, questions) {
  const topics = new Map();
  let correct = 0,
    attempted = 0;
  questions.forEach(({ topic, correctOptionIndex }, i) => {
    if (!topics.has(topic))
      topics.set(topic, { topic, total: 0, attempted: 0, correct: 0 });
    const t = topics.get(topic);
    t.total++;
    if (a.answers[i] >= 0) {
      attempted++;
      t.attempted++;
      if (a.answers[i] === correctOptionIndex) {
        correct++;
        t.correct++;
      }
    }
  });
  const visible = !a.active || a.mode === 'practice';
  return {
    id: a.id,
    mode: a.mode,
    started: a.started,
    active: a.active,
    attempted,
    seconds: Math.floor(((a.finished || Date.now()) - a.started) / 1000),
    ...(visible && {
      correct,
      incorrect: attempted - correct,
      accuracy: attempted ? Math.round((correct * 100) / attempted) : 0,
      topics: [...topics.values()],
    }),
  };
}
// Read prior personal attempts in place. No migration or new records in this collection.
const previous = () => Attempt.db.collection('personalpractices');
async function historyFor(user, setIds) {
  const filter = { user, setId: { $in: setIds } };
  const [current, prior] = await Promise.all([
    Attempt.find(filter),
    previous().find(filter).toArray(),
  ]);
  for (const row of prior) {
    const a = Attempt.hydrate(row);
    if (a.active && a.deadline && a.deadline <= Date.now()) {
      a.active = false;
      a.finished = a.deadline;
    }
    current.push(a);
  }
  return current.sort(
    (a, b) => Number(b.active) - Number(a.active) || b.started - a.started,
  );
}
async function findAttempt(user, setId, id) {
  const filter = {
    user,
    setId,
    ...(id ? { _id: new mongoose.Types.ObjectId(id) } : { active: true }),
  };
  const current = await Attempt.findOne(filter);
  if (current) return current;
  if (!id) filter.$or = [{ deadline: 0 }, { deadline: { $gt: Date.now() } }];
  const row = await previous().findOne(filter, { sort: { started: -1 } });
  if (!row) return null;
  const attempt = Attempt.hydrate(row);
  attempt.$locals.priorRevision = row.revision;
  return attempt;
}
async function saveAttempt(a, questions) {
  if (!a.isModified()) return;
  if (!Object.hasOwn(a.$locals, 'priorRevision')) return a.save();
  const { answers, review, cursor, active, finished } = a;
  const result = score(a, questions);
  const update = {
    answers,
    review,
    cursor,
    active,
    finished,
    attempted: result.attempted,
  };
  if (result.correct !== undefined) update.correct = result.correct;
  const write = await previous().updateOne(
    {
      _id: a._id,
      user: a.user,
      setId: a.setId,
      revision: a.$locals.priorRevision,
    },
    { $set: update, $inc: { revision: 1 } },
  );
  if (!write.matchedCount)
    throw Object.assign(new Error('Attempt changed'), { name: 'VersionError' });
}
module.exports = {
  historyFor,
  findAttempt,
  saveAttempt,
  loadQuestions,
  sets,
  migration,
  seed,
  expire,
  score,
  Question,
  Attempt,
  Bookmark,
  Report,
};
