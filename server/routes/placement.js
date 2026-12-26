const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const {
  sets,
  Question,
  expire,
  score,
  loadQuestions,
  Attempt,
  Bookmark,
  Report,
} = require('../models/Placement');
setInterval(() => {
  if (Attempt.db.readyState === 1) expire().catch(console.error);
}, 15000).unref();
router.use(protect, authorize('student', 'admin'));
router.use((req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  expire()
    .then(() => next())
    .catch(next);
});
router.use('/offline', require('./offlinePractice'));
const handle = (fn) => (req, res, next) =>
  fn(req, res, String(req.user._id)).catch((e) => {
    if (e.code === 11000 || e.name === 'VersionError')
      return res
        .status(409)
        .json({ message: 'Attempt changed. Reopen the set.' });
    next(e);
  });
router.get(
  '/:category',
  handle(async (req, res, user) => {
    const list = [...sets.values()].filter(
      (s) =>
        s.category === req.params.category &&
        (req.query.bank === 'all' || !s.chapterId),
    );
    const attempts = await Attempt.find({
      user,
      setId: { $in: list.map((s) => s.id) },
    }).sort({ started: -1 });
    const bySet = new Map();
    for (const a of attempts) {
      if (!bySet.has(a.setId)) bySet.set(a.setId, []);
      bySet.get(a.setId).push(a);
    }
    // Only fetch grading fields for sets with history, in one indexed query.
    const keys = new Map();
    if (bySet.size) {
      const rows = await Question.find(
        { setId: { $in: [...bySet.keys()] } },
        'setId position data.topic data.correctOptionIndex',
      )
        .sort({ setId: 1, position: 1 })
        .lean();
      for (const row of rows) {
        if (!keys.has(row.setId)) keys.set(row.setId, []);
        const group = keys.get(row.setId);
        if (row.position === group.length) group.push(row.data);
      }
    }
    res.json(
      await Promise.all(
        list.map(async (set) => {
          const records = bySet.get(set.id) || [];
          const group = keys.get(set.id);
          const questions = !records.length
            ? []
            : group?.length === set.questionCount
              ? group
              : await loadQuestions(set.id);
          const attempted = new Set(),
            graded = new Set(),
            submitted = new Set(),
            correct = new Set();
          let seconds = 0,
            responses = 0;
          const history = records.map((a) => {
            const result = score(a, questions);
            if (!a.active && result.attempted) {
              seconds += result.seconds;
              responses += result.attempted;
            }
            a.answers.forEach((option, i) => {
              if (option < 0) return;
              attempted.add(i);
              if (!a.active) submitted.add(i);
              if (!a.active || a.mode === 'practice') graded.add(i);
              if (
                (!a.active || a.mode === 'practice') &&
                option === questions[i].correctOptionIndex
              )
                correct.add(i);
            });
            return result;
          });
          return {
            ...set,
            history,
            progress: {
              positions: {
                attempted: [...attempted],
                graded: [...graded],
                correct: [...correct],
                submitted: [...submitted],
              },
              attempted: attempted.size,
              graded: graded.size,
              correct: correct.size,
              seconds,
              responses,
              completed: submitted.size === set.questionCount,
            },
          };
        }),
      ),
    );
  }),
);
router.post(
  '/:setId',
  handle(async (req, res, user) => {
    const setId = req.params.setId;
    const set = sets.get(setId);
    const { id, action, mode, minutes, index, option, reason } = req.body || {};
    const invalid = () =>
      res.status(400).json({ message: 'Invalid placement request.' });
    if (!set) return invalid();
    const questions = await loadQuestions(setId);
    let a;
    if (action === 'start') {
      if (
        !['practice', 'mock'].includes(mode) ||
        (mode === 'mock' &&
          (!Number.isInteger(minutes) || minutes < 1 || minutes > 180))
      )
        return invalid();
      a = await Attempt.findOne({ user, setId, active: true });
      if (!a) {
        const started = Date.now();
        a = await Attempt.create({
          user,
          setId,
          started,
          mode,
          active: true,
          answers: Array(questions.length).fill(-1),
          deadline: mode === 'mock' ? started + minutes * 60000 : 0,
        });
      }
    } else {
      if (typeof id !== 'string' || !/^[a-f0-9]{24}$/.test(id))
        return invalid();
      a = await Attempt.findOne({ _id: id, user, setId });
      if (!a) return res.sendStatus(404);
    }
    if (a.active && a.deadline && Date.now() >= a.deadline) {
      a.active = false;
      a.finished = a.deadline;
    } else if (
      ['bookmark', 'report', 'answer', 'review', 'navigate'].includes(action)
    ) {
      if (!Number.isInteger(index) || index < 0 || index >= questions.length)
        return invalid();
      const question = questions[index].id;
      const key = { _id: user + '-' + question };
      if (action === 'bookmark') {
        if (req.body.enabled === true)
          await Bookmark.updateOne(
            key,
            { $set: { user, question, removed: false } },
            { upsert: true },
          );
        else if (req.body.enabled === false)
          await Bookmark.updateOne(key, { $set: { removed: true } });
        else return invalid();
      } else if (action === 'report') {
        if (typeof reason !== 'string' || !reason.trim() || reason.length > 500)
          return invalid();
        await Report.updateOne(
          key,
          { $set: { user, question, reason, date: new Date() } },
          { upsert: true },
        );
      } else if (a.active) {
        a.cursor = index;
        if (action === 'answer') {
          if (
            ![0, 1, 2, 3].includes(option) ||
            (a.mode === 'practice' && a.answers[index] >= 0)
          )
            return invalid();
          a.answers[index] = option;
        }
        if (action === 'review')
          a.review = a.review.includes(index)
            ? a.review.filter((i) => i !== index)
            : [...a.review, index];
      }
    } else if (action === 'finish' && a.active) {
      a.finished = Date.now();
      a.active = false;
    } else if (!['finish', 'open', 'start'].includes(action)) return invalid();
    if (a.isModified()) await a.save();
    const bookmarks = await Bookmark.distinct('question', {
      user,
      removed: { $ne: true },
    });
    res.json({
      ...score(a, questions),
      ...set,
      setId,
      id: a.id,
      minutes: a.deadline ? (a.deadline - a.started) / 60000 : undefined,
      cursor: a.cursor,
      review: a.review,
      remaining:
        a.active && a.deadline ? Math.max(0, a.deadline - Date.now()) : 0,
      questions: questions.map(
        (
          {
            id,
            question,
            options,
            topic,
            companyTags,
            correctOptionIndex,
            explanation,
          },
          i,
        ) => ({
          id,
          question,
          options,
          topic,
          companyTags,
          bookmarked: bookmarks.includes(id),
          answer: a.answers[i],
          ...((!a.active || (a.mode === 'practice' && a.answers[i] >= 0)) && {
            correctOptionIndex,
            explanation,
          }),
        }),
      ),
    });
  }),
);
module.exports = router;
