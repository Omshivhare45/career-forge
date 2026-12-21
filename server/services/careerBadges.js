const { steps, problems } = require('../shared/striver/striverA2z.json');
const contest = require('../shared/striver/contest.json');
const SheetAttempt = require('../models/SheetAttempt');

const sections = steps.map(step => ({
  ...step, ids: problems.filter(p => p.step === step.n).map(p => p.id)
}));

function buildBadges(activity, { days, solves, entries }) {
  const badges = [];
  function add(group, key, name, description, value, goal, earnedAt) {
    const badgeId = { group, key, name, description, value, goal,
      type: group === 'Streaks' ? 'streak' : 'special' };
    badges.push({ badgeId, earnedAt: earnedAt || null });
  }

  const dates = new Set(days.map(row => row._id));
  for (const log of activity || []) {
    if (log.topicsCompleted || log.assessmentsPassed || log.minutes > 0) dates.add(log.date);
  }
  const milestones = [5, 7, 14, 30];
  const reached = new Map();
  let best = 0, run = 0, previous;
  for (const day of [...dates].sort()) {
    const time = Date.parse(day);
    if (!Number.isFinite(time)) continue;
    run = time - previous === 86400000 ? run + 1 : 1;
    previous = time;
    best = Math.max(best, run);
    if (milestones.includes(run) && !reached.has(run)) reached.set(run, day);
  }
  for (const goal of milestones) {
    add('Streaks', 'days-' + goal, goal + '-day streak',
      'Study or submit a practice or contest solution on ' + goal + ' consecutive days (UTC).',
      Math.min(best, goal), goal, reached.get(goal));
  }

  const accepted = entries.filter(e => e.solvedAt).map(e => e.solvedAt).sort((a,b) => a - b);
  const first = entries.map(e => e.enteredAt).sort((a,b) => a - b)[0];
  const count = contest.problems.length;
  add('Contests', 'entry', 'Contender', 'Submit your first solution in a CareerForge contest.', first ? 1 : 0, 1, first);
  add('Contests', 'solve', 'First solve', 'Solve a contest problem.', Math.min(accepted.length, 1), 1, accepted[0]);
  add('Contests', 'sweep', 'Clean sweep', 'Solve every problem in a contest.', accepted.length, count, accepted[count - 1]);

  const solved = new Map(solves.map(row => [row._id, row.at]));
  for (const { n, title, ids } of sections) {
    const times = ids.map(id => solved.get(id)).filter(Boolean);
    add('DSA', 'step-' + n, title, 'Solve all ' + ids.length + ' problems in ' + title + ' on the DSA sheet.',
      times.length, ids.length, times.length === ids.length ? new Date(Math.max(...times)) : null);
  }
  return badges;
}

async function careerBadges(user) {
  if (!require('../config/badges').badgesEnabled) return [];
  const [stats] = await SheetAttempt.aggregate([
    { $match: { user: user._id } },
    { $facet: {
      days: [{ $group: { _id: '$day' } }],
      solves: [
        { $match: { status: 'solved' } },
        { $group: { _id: '$problem', at: { $min: '$createdAt' } } }
      ],
      entries: [
        { $match: { contest: contest.id, problem: { $in: contest.problems } } },
        { $group: { _id: '$problem', enteredAt: { $min: '$createdAt' },
          solvedAt: { $min: { $cond: [{ $eq: ['$status', 'solved'] }, '$createdAt', null] } } } }
      ]
    } }
  ]);
  return buildBadges(user.activityLog, stats);
}

module.exports = { careerBadges, buildBadges };
