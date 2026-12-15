const test = require('node:test');
const assert = require('node:assert/strict');
const ContestEvent = require('../models/ContestEvent');
const SheetAttempt = require('../models/SheetAttempt');
const controller = require('../controllers/contestController');
const publicId = require('../utils/publicUserId');
const { id, problems } = require('../shared/striver/contest.json');

test('only registered users see standings after closing, including ties and zero scores', async t => {
  const event = { startsAt: new Date(Date.now() - 60000), endsAt: new Date(Date.now() + 60000),
    participants: ['a', 'b', 'c', 'd'] };
  t.mock.method(ContestEvent, 'aggregate', async () => [event]);
  const scores = t.mock.method(SheetAttempt, 'aggregate', async pipeline => {
    assert.deepEqual(pipeline[0].$match, {
      contest: id, status: 'solved', problem: { $in: problems },
      createdAt: { $gte: event.startsAt, $lt: event.endsAt }
    });
    assert.deepEqual(pipeline[1].$group.solved, { $addToSet: '$problem' });
    return [{ _id: 'a', solved: problems.slice(0, 2) },
      { _id: 'b', solved: [problems[0]] }, { _id: 'c', solved: [problems[1]] }];
  });
  async function read(user) {
    let data;
    await controller.details({ user: { _id: user } }, { json: body => { data = body; } }, assert.fail);
    return data;
  }
  assert.equal((await read('a')).leaderboard, null);
  event.endsAt = new Date(Date.now() - 1);
  assert.equal((await read('outside')).leaderboard, null);
  assert.equal(scores.mock.callCount(), 0);
  const result = await read('a');
  assert.equal(result.publicId, publicId('a'));
  assert.equal(result.leaderboard[0].publicId, result.publicId);
  assert.deepEqual(result.leaderboard.map(r => r.rank), [1, 2, 2, 4]);
  assert.equal(result.leaderboard[3].solved, 0);
});
