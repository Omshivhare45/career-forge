const router = require('express').Router();
const Personal = require('../models/PersonalPractice');
const { createHash } = require('node:crypto');
const {
  sets,
  migration,
  Bookmark,
  Report,
  score,
} = require('../models/Placement');
const { authorize } = require('../middleware/auth');
const limit = require('express-rate-limit');
let bank;
function content() {
  if (bank) return bank;
  const groups = new Map(
    [...sets].map(([id, set]) => [id, { ...set, questions: [] }]),
  );
  for (const op of migration()) {
    const { data: q, setId } = op.updateOne.update.$setOnInsert;
    const {
      id,
      question,
      options,
      correctOptionIndex,
      explanation,
      topic,
      companyTags,
    } = q;
    groups.get(setId).questions.push({
      id,
      question,
      options,
      correctOptionIndex,
      explanation,
      topic,
      companyTags,
    });
  }
  const body = JSON.stringify([...groups.values()]);
  const version = createHash('sha256').update(body).digest('hex');
  bank = {
    groups,
    body,
    version,
    ids: new Set(
      [...groups.values()].flatMap((s) => s.questions.map((q) => q.id)),
    ),
  };
  return bank;
}
router.use(authorize('student'));
router.get('/manifest', (req, res) => {
  const { version, body } = content();
  res.json({
    version,
    count: 3540,
    sets: 231,
    bytes: Buffer.byteLength(body),
    user: String(req.user._id),
  });
});
router.get('/bank/:version', (req, res) => {
  const { version, body } = content();
  if (version !== req.params.version) return res.sendStatus(409);
  res.type('json').send(body);
});
router.post('/report', async (req, res, next) => {
  try {
    const user = String(req.user._id),
      { question, reason } = req.body || {};
    if (
      !content().ids.has(question) ||
      typeof reason !== 'string' ||
      !reason.trim() ||
      reason.length > 500
    )
      return res.sendStatus(400);
    await Report.updateOne(
      { _id: user + '-' + question },
      { $set: { user, question, reason, date: new Date() } },
      { upsert: true },
    );
    res.json({ success: true });
  } catch (e) {
    next(e);
  }
});
router.get('/state', async (req, res, next) => {
  try {
    const user = String(req.user._id);
    const [attempts, bookmarks] = await Promise.all([
      Personal.find({ user }).select('-_id -__v -correct -attempted').lean(),
      Bookmark.distinct('question', { user, removed: { $ne: true } }),
    ]);
    res.json({ user, attempts, bookmarks });
  } catch (e) {
    next(e);
  }
});
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const integer = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max;
async function apply(user, item) {
  const { version, groups, ids } = content();
  if (
    !item ||
    item.user !== user ||
    typeof item.uuid !== 'string' ||
    !uuid.test(item.uuid)
  )
    return 'invalid';
  if (item.version !== version) return 'version';
  if (item.kind === 'bookmark') {
    if (!ids.has(item.question) || typeof item.enabled !== 'boolean')
      return 'invalid';
    const _id = user + '-' + item.question;
    // A replay cannot override a later bookmark decision.
    const updated = await Bookmark.findOneAndUpdate(
      { _id, events: { $ne: item.uuid } },
      {
        $set: { user, question: item.question, removed: !item.enabled },
        $addToSet: { events: item.uuid },
      },
      { upsert: true },
    ).catch((e) => {
      if (e.code !== 11000) throw e;
    });
    if (!updated && !(await Bookmark.exists({ _id, events: item.uuid })))
      return 'retry';
    return 'ok';
  }
  const {
    setId,
    revision,
    mode,
    started,
    deadline,
    finished,
    answers,
    answeredAt,
    review,
    cursor,
  } = item;
  const questions = groups.get(setId)?.questions;
  if (
    item.kind !== 'attempt' ||
    !questions ||
    !integer(revision, 1e9) ||
    !revision ||
    !['practice', 'mock'].includes(mode)
  )
    return 'invalid';
  const n = questions.length,
    now = Date.now();
  if (
    !Array.isArray(item.questionIds) ||
    item.questionIds.length !== n ||
    !questions.every((q, i) => q.id === item.questionIds[i])
  )
    return 'invalid';
  if (
    !integer(started, now + 300000) ||
    !started ||
    !integer(finished, now + 300000) ||
    (finished && finished < started) ||
    (mode === 'mock'
      ? !integer(deadline - started, 10800000) ||
        deadline - started < 60000 ||
        finished > deadline
      : deadline !== 0) ||
    !integer(cursor, n - 1) ||
    !Array.isArray(review) ||
    review.length > n ||
    !review.every((i) => integer(i, n - 1)) ||
    !Array.isArray(answers) ||
    answers.length !== n ||
    !Array.isArray(answeredAt) ||
    answeredAt.length !== n ||
    !answers.every((v, i) =>
      v === -1
        ? answeredAt[i] === 0
        : integer(v, 3) &&
          integer(
            answeredAt[i],
            Math.min(finished || now + 300000, deadline || Infinity),
          ) &&
          answeredAt[i] >= started,
    )
  )
    return 'invalid';
  const identity = { user, uuid: item.uuid };
  const old = await Personal.findOne(identity).lean();
  if (old && old.revision >= revision) {
    // Only acknowledge the exact snapshot. Divergent device edits stay local.
    return old.revision === revision &&
      [
        'version',
        'setId',
        'mode',
        'started',
        'deadline',
        'finished',
        'answers',
        'answeredAt',
        'review',
        'cursor',
      ].every((key) => JSON.stringify(old[key]) === JSON.stringify(item[key]))
      ? 'ok'
      : 'conflict';
  }
  if (
    old &&
    (old.finished ||
      old.started !== started ||
      old.mode !== mode ||
      old.setId !== setId ||
      old.version !== version ||
      old.deadline !== deadline ||
      (mode === 'practice' &&
        old.answers.some((option, i) => option >= 0 && option !== answers[i])))
  )
    return 'conflict';
  const result = score(
    { answers, started, finished, mode, active: false },
    questions,
  );
  const record = {
    version,
    setId,
    revision,
    mode,
    started,
    deadline,
    finished,
    answers,
    answeredAt,
    review,
    cursor,
    active: !finished,
    attempted: result.attempted,
    correct: result.correct,
    syncedAt: new Date(),
  };
  const write = await Personal.updateOne(
    { ...identity, revision: old?.revision ?? { $exists: false } },
    { $set: record },
    { upsert: !old },
  );
  return write.matchedCount || write.upsertedCount ? 'ok' : 'retry';
}
router.post(
  '/sync',
  limit({
    windowMs: 60000,
    max: 40,
    keyGenerator: (req) => String(req.user._id),
  }),
  async (req, res, next) => {
    try {
      const items = req.body?.items,
        user = String(req.user._id);
      if (
        !Array.isArray(items) ||
        !items.length ||
        items.length > 20 ||
        JSON.stringify(items).length > 80000
      )
        return res.sendStatus(400);
      const results = [];
      for (const item of items) {
        try {
          results.push(await apply(user, item));
        } catch (e) {
          if (e.code !== 11000) throw e;
          results.push('retry');
        }
      }
      res.json({ user, results, syncedAt: Date.now() });
    } catch (e) {
      next(e);
    }
  },
);
module.exports = router;
