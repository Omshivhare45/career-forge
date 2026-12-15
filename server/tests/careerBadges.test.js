const test = require('node:test');
const assert = require('node:assert/strict');
const { buildBadges } = require('../services/careerBadges');
const { problems, steps } = require('../shared/striver/striverA2z.json');
const contest = require('../shared/striver/contest.json');
const collection = (stats, logs = []) => Object.fromEntries(
  buildBadges(logs, { days: [], solves: [], entries: [], ...stats }).map(b => [b.badgeId.key, b])
);

test('streak combines study and practice days once and keeps the first award after a gap', () => {
  const days = [1, 2, 2, 4, 5, 8].map(day => ({ _id: '2026-01-0' + day }));
  const badges = collection({ days }, [{ date: '2026-01-03', topicsCompleted: 1 }]);
  assert.equal(badges['days-5'].earnedAt, '2026-01-05');
  assert.equal(badges['days-7'].earnedAt, null);
  assert.equal(badges['days-7'].badgeId.value, 5);
});

test('each sheet section requires all distinct solves', () => {
  const solves = problems.map(p => ({ _id: p.id, at: new Date() }));
  const all = collection({ solves });
  for (const step of steps) assert.ok(all['step-' + step.n].earnedAt);
  const arrays = solves.filter(row => problems.some(p => p.step === 3 && p.id === row._id));
  arrays[0] = arrays[1];
  const partial = collection({ solves: arrays })['step-3'];
  assert.equal(partial.earnedAt, null);
  assert.equal(partial.badgeId.value, arrays.length - 1);
});

test('contest participation, first solve and full sweep are separate awards', () => {
  const enteredAt = new Date();
  const entries = contest.problems.map(_id => ({ _id, enteredAt, solvedAt: null }));
  assert.equal(collection({}).entry.earnedAt, null);
  assert.ok(collection({ entries }).entry.earnedAt);
  assert.equal(collection({ entries }).solve.earnedAt, null);
  entries[0].solvedAt = enteredAt;
  assert.ok(collection({ entries }).solve.earnedAt);
  assert.equal(collection({ entries }).sweep.earnedAt, null);
  for (const entry of entries) entry.solvedAt = enteredAt;
  assert.ok(collection({ entries }).sweep.earnedAt);
});
