const Daily = require('../models/Dailyproblem');
const Completion = require('../models/Dailycompletion');
const Problem = require('../models/Problem');
const { assign, dateKey, expiry, streak, eligible, fields } = require('../services/potd.service');

const stats = async (userId, date) => streak(await Completion.distinct('date', { userId }), date);
exports.today = async (req) => {
  const date = dateKey(Date.now());
  const daily = await assign(date);
  const [problem, completed] = daily ? await Promise.all([
    Problem.findOne({ _id: daily.problemId, ...eligible }).select(fields).lean(),
    Completion.exists({ dailyProblemId: daily._id, userId: req.user._id })
  ]) : [null, null];
  return { date, expiresAt: expiry(date), problem, completed: Boolean(completed), xp: daily?.xp ?? 20 };
};
exports.streak = req => stats(req.user._id, dateKey(Date.now()));
exports.history = async req => {
  const month = req.query.month ?? dateKey(Date.now()).slice(0, 7);
  if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw Object.assign(new Error('Invalid month'), { status: 400 });
  }
  const rows = await Daily.find({ date: { $gte: month + '-01', $lte: month + '-31' } })
    .sort({ date: -1 }).select('date problemId').populate({ path: 'problemId', match: eligible, select: fields }).lean();
  const done = new Set((await Completion.distinct('dailyProblemId', {
    userId: req.user._id, dailyProblemId: { $in: rows.map(row => row._id) }
  })).map(String));
  return rows.map(row => ({ date: row.date, problem: row.problemId, completed: done.has(String(row._id)) }));
};
exports.leaderboard = () => Completion.aggregate([
  { $group: { _id: '$userId', completions: { $sum: 1 }, xp: { $sum: '$xp' } } },
  { $sort: { completions: -1, _id: 1 } }, { $limit: 100 },
  { $lookup: { from: 'users', let: { id: '$_id' }, pipeline: [
    { $match: { $expr: { $eq: ['$_id', '$$id'] } } }, { $project: { username: 1 } }
  ], as: 'account' } },
  { $unwind: '$account' }, { $project: { _id: 0, username: '$account.username', completions: 1, xp: 1 } }
]);
