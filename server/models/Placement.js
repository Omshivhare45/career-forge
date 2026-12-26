const mongoose = require('mongoose');
const assert = require('node:assert/strict');
const sources = require('../data/placement/sources.json').sources;
const categories = ['aptitude', 'reasoning', 'verbal'];
const Question = mongoose.model('PlacementQuestion', {
  _id: String,
  setId: String,
  position: Number,
  data: Object,
});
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
schema.index({ active: 1, deadline: 1 });
const Attempt = mongoose.model('PlacementAttempt', schema);
const Bookmark = mongoose.model('PlacementBookmark', {
  _id: String,
  user: String,
  question: String,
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
        catalog.set(id, { id, title, category, durationMinutes });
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
async function loadQuestions(setId) {
  const bundled = bundledQuestions.get(setId);
  const rows = await Question.find({ setId }).sort({ position: 1 }).lean();
  // Attempts store answers by position. Never mix two orderings during an import.
  if (
    rows.length !== bundled.length ||
    rows.some((row, i) =>
      row.position !== i || row._id !== bundled[i].id || row.data?.id !== row._id
    )
  ) return bundled;
  return rows.map((row) => row.data);
}
async function seed() {
  const writes = validateDataset();
  await Attempt.createIndexes();
  await Question.bulkWrite(writes);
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
module.exports = {
  loadQuestions,
  sets,
  seed,
  expire,
  score,
  Question,
  Attempt,
  Bookmark,
  Report,
};
