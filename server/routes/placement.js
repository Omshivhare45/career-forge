const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const {
  sets,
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
      (s) => s.category === req.params.category,
    );
    const attempts = await Attempt.find({
      user,
      setId: { $in: list.map((s) => s.id) },
    }).sort({ started: -1 });
    res.json(
      await Promise.all(
        list.map(async (set) => {
          const questions = await loadQuestions(set.id);
          return {
            ...set,
            history: attempts
              .filter((a) => a.setId === set.id)
              .map((a) => score(a, questions)),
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
          answers: Array(20).fill(-1),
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
      if (!Number.isInteger(index) || index < 0 || index >= 20)
        return invalid();
      const question = questions[index].id;
      const key = { _id: user + '-' + question };
      if (action === 'bookmark') {
        if (req.body.enabled === true)
          await Bookmark.updateOne(
            key,
            { $set: { user, question } },
            { upsert: true },
          );
        else if (req.body.enabled === false) await Bookmark.deleteOne(key);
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
    const bookmarks = await Bookmark.distinct('question', { user });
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
