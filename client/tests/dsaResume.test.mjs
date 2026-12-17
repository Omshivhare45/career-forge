import test from 'node:test';
import assert from 'node:assert/strict';
import { rememberLesson, resumePath, readPosition, savePosition } from '../src/features/dsa/utils/resume.js';

const data = new Map();
Object.defineProperty(globalThis, 'localStorage', { value: {
  getItem: key => data.get(key) ?? null,
  setItem: (key, value) => data.set(key, value),
} });

test('resume the selected tutor and lecture only for the matching account and domain', () => {
  const user = { _id: 'a', activeDomain: { _id: 'dsa' } };
  rememberLesson('a', 'dsa', 'trees', 'babbar', 'lib:62');
  for (const pathname of ['/', '/dashboard', '/roadmap']) {
    assert.equal(resumePath(user, { pathname }), '/topic/trees?track=babbar&v=lib%3A62');
  }
  assert.equal(resumePath(user, { pathname: '/topic/other' }), null);
  assert.equal(resumePath(user, { pathname: '/roadmap', search: '?view=sheet' }), null);
  assert.equal(resumePath({ ...user, _id: 'b' }, { pathname: '/' }), null);
  assert.equal(resumePath({ ...user, activeDomain: 'web' }, { pathname: '/' }), null);
});

test('local playback survives a stale server response and stays scoped to one lecture', () => {
  const server = { checkpointId: 'lecture', timestamp: 10 };
  savePosition('a', 'lecture', 79.5);
  assert.equal(readPosition('a', 'lecture', server), 79);
  assert.equal(readPosition('b', 'lecture', server), 10);
  assert.equal(readPosition('a', 'other', server), 0);
  savePosition('a', 'lecture', 0);
  assert.equal(readPosition('a', 'lecture', server), 0);
});
