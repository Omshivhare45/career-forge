import test from 'node:test';
import assert from 'node:assert/strict';
import { clockSeconds, formatTime } from '../src/pages/placementClock.js';

test('clock formatting including hour boundary', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(65), '01:05');
  assert.equal(formatTime(3599), '59:59');
  assert.equal(formatTime(3600), '01:00:00');
  assert.equal(formatTime(7323), '02:02:03');
});
test('practice catches up after inactivity and resumes from server time', () => {
  const start = { active: true, mode: 'practice', seconds: 0 };
  assert.equal(clockSeconds(start, 1000, 1000), 0);
  assert.equal(clockSeconds(start, 1000, 48050), 47);
  const resumed = { ...start, seconds: 47 };
  assert.equal(clockSeconds(resumed, 48050, 50050), 49);
  assert.equal(clockSeconds({ ...resumed, active: false }, 48050, 99999), 47);
});
test('mock counts down, clamps at zero, and shows elapsed time on finish', () => {
  const mock = { active: true, mode: 'mock', remaining: 60500, seconds: 12 };
  assert.equal(clockSeconds(mock, 500, 500), 61);
  assert.equal(clockSeconds(mock, 500, 1000), 60);
  assert.equal(clockSeconds(mock, 500, 70000), 0);
  assert.equal(clockSeconds({ ...mock, active: false }, 500, 70000), 12);
});
