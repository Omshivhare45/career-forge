const DailyProblem = require('../models/Dailyproblem');
const Completion = require('../models/Dailycompletion');
const Problem = require('../models/Problem');

const DAY = 86400000;
const eligible = { isPublished: true, problemType: 'Coding' };
const fields = 'title slug topic difficulty';
const dateKey = require('../utils/dateutils').getISTDate;
const expiry = date => new Date(Date.parse(date + 'T00:00:00+05:30') + DAY);
const ordinal = date => Date.parse(date) / DAY;

async function assign(date) {
  await DailyProblem.init();
  const existing = await DailyProblem.findOne({ date }).select('date problemId xp').lean();
  if (existing) return existing;
  const last = await DailyProblem.findOne({ date: { $lt: date } }).sort({ date: -1 }).select('cycle problemId').lean();
  let cycle = last?.cycle || 0;
  const used = await DailyProblem.distinct('problemId', cycle ? { cycle } : { cycle: { $in: [0, null] } });
  const preferred = ['Easy', 'Medium', 'Hard'][ordinal(date) % 3];
  async function pick(exclude) {
    const filter = { ...eligible, _id: { $nin: exclude } };
    return await Problem.findOne({ ...filter, difficulty: preferred }).sort('_id').select('_id').lean()
      || Problem.findOne(filter).sort('_id').select('_id').lean();
  }
  let problem = await pick(used);
  if (!problem && used.length) {
    cycle++;
    problem = await pick(last ? [last.problemId] : []) || await pick([]);
  }
  if (!problem) return null;
  try {
    return await DailyProblem.findOneAndUpdate({ date }, { $setOnInsert: { date, problemId: problem._id, cycle } },
      { new: true, upsert: true }).select('date problemId xp').lean();
  } catch (error) {
    if (error.code !== 11000) throw error;
    return DailyProblem.findOne({ date }).select('date problemId xp').lean();
  }
}

function streak(dates, today) {
  let currentStreak = 0, longestStreak = 0, run = 0, previous;
  for (const date of [...new Set(dates)].sort()) {
    const day = ordinal(date);
    run = day === previous + 1 ? run + 1 : 1;
    previous = day;
    longestStreak = Math.max(longestStreak, run);
    if (day >= ordinal(today) - 1) currentStreak = run;
  }
  return { currentStreak, longestStreak };
}

async function credit({ user, problem, status, submittedAt, _id }) {
  if (status !== 'Accepted') return;
  const date = dateKey(submittedAt);
  const daily = await DailyProblem.findOne({ date, problemId: problem }).select('xp').lean();
  if (!daily) return;
  await Completion.init();
  const key = { userId: user, dailyProblemId: daily._id };
  try {
    await Completion.updateOne(key, { $setOnInsert: { ...key, submissionId: _id, date, xp: daily.xp ?? 20 } }, { upsert: true });
  } catch (error) {
    if (error.code !== 11000 || !await Completion.exists(key)) throw error;
  }
  const [reward] = await Completion.aggregate([{ $match: { userId: user } }, { $group: { _id: null, total: { $sum: '$xp' } } }]);
  if (reward) await require('../models/User').updateOne({ _id: user }, { $max: { dailyChallengeXP: reward.total } });
}

// The persisted marker lets the next authenticated read safely finish an interrupted reward.
async function settle(submission) {
  await credit(submission);
  await require('../models/Submission').updateOne({ _id: submission._id }, { $unset: { pendingDailyReward: 1 } });
}

async function recover(user) {
  const pending = require('../models/Submission').find({ user, pendingDailyReward: true })
    .select('user problem status submittedAt').lean().cursor();
  for await (const submission of pending) await settle(submission);
}

module.exports = { settle, recover, assign, credit, dateKey, expiry, streak, eligible, fields };
