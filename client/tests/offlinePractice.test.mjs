import 'fake-indexeddb/auto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks, createRequire } from 'node:module';
import { createHash } from 'node:crypto';
const require = createRequire(import.meta.url);
const { migration, sets } = require('../../server/models/Placement');
const groups = new Map(
  [...sets].map(([id, set]) => [id, { ...set, questions: [] }]),
);
for (const op of migration()) {
  const { data, setId } = op.updateOne.update.$setOnInsert;
  groups.get(setId).questions.push(data);
}
let bank = JSON.stringify([...groups.values()]);
let version = createHash('sha256').update(bank).digest('hex');
let broken = false,
  downloads = 0;
const user = 'student-1';
globalThis.window = new EventTarget();
globalThis.localStorage = { getItem: () => 'token' };
globalThis.transport = {
  async get(path) {
    if (path.endsWith('manifest'))
      return { data: { user, version, bytes: bank.length } };
    downloads++;
    return { data: broken ? 'incomplete' : bank };
  },
  async post() {
    throw Error('Disconnected');
  },
};
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === '../api/axios')
      return {
        url: 'data:text/javascript,export default globalThis.transport',
        shortCircuit: true,
      };
    return next(specifier, context);
  },
});
const engine = await import('../src/offline/practice.js');
test('atomic provisioning, local grading, session isolation, deadlines, durable retries', async (t) => {
  await engine.grant(
    {
      _id: user,
      role: 'student',
      activeDomain: true,
      profile: { isProfileComplete: true },
    },
    'token',
  );
  assert.equal(await engine.offlineUser('token'), user);
  assert.equal(await engine.offlineUser('other'), null);
  await engine.provision(user);
  await engine.provision(user);
  assert.equal(downloads, 1);
  assert.equal((await engine.status(user)).count, 3540);
  const set = [...groups.values()].find((s) => s.chapterId);
  const run = (input) => engine.action(user, set.id, input);
  const { id } = await run({ action: 'start', mode: 'practice' });
  const key = set.questions[0].correctOptionIndex;
  const graded = await run({ action: 'answer', id, index: 0, option: key });
  assert.equal(graded.correct, 1);
  assert.equal(graded.questions[0].explanation, set.questions[0].explanation);
  await run({ action: 'bookmark', id, index: 0, enabled: true });
  await run({ action: 'review', id, index: 0 });
  const restarted = await import('../src/offline/practice.js?restart');
  const restored = await restarted.action(user, set.id, { action: 'open', id });
  assert.equal(restored.questions[0].bookmarked, true);
  assert.deepEqual(restored.review, [0]);
  assert.equal(restored.questions[0].answer, key);
  assert.equal(
    (await engine.list('student-2', set.category)).find((s) => s.id === set.id)
      .history.length,
    0,
  );
  await assert.rejects(
    engine.action('student-2', set.id, { action: 'open', id }),
  );
  const previous = version;
  version = 'bad';
  broken = true;
  await assert.rejects(engine.provision(user));
  assert.equal((await engine.status(user)).count, 3540);
  broken = false;
  // Change serialization alone to exercise a valid bank replacement.
  bank = bank + ' ';
  version = createHash('sha256').update(bank).digest('hex');
  assert.notEqual(version, previous);
  await engine.provision(user);
  assert.equal((await run({ action: 'open', id })).questions[0].answer, key);
  const progress = (await engine.list(user, set.category)).find(
    (s) => s.id === set.id,
  ).progress;
  assert.equal(progress.correct, 1);
  await run({ action: 'finish', id });
  const mock = await run({ action: 'start', mode: 'mock', minutes: 1 });
  assert.equal(mock.questions[0].explanation, undefined);
  const now = Date.now();
  t.mock.method(Date, 'now', () => now + 61000);
  const ended = await restarted.action(user, set.id, {
    action: 'open',
    id: mock.id,
  });
  assert.equal(ended.active, false);
  assert.equal(ended.seconds, 60);
  assert.ok(ended.questions[0].explanation);
  await assert.rejects(engine.sync(user));
  assert.equal((await engine.status(user)).pending, 3);
  globalThis.transport.post = async () => {
    throw Object.assign(Error('Expired'), { response: { status: 401 } });
  };
  await assert.rejects(engine.sync(user));
  assert.equal((await engine.status(user)).pending, 3);
  globalThis.transport.post = async (path, { items }) => ({
    data: {
      user,
      syncedAt: Date.now(),
      results: items.map((_, i) => (i ? 'ok' : 'retry')),
    },
  });
  await assert.rejects(engine.sync(user));
  assert.equal((await engine.status(user)).pending, 1);
  globalThis.transport.post = async () => ({
    data: { user, syncedAt: Date.now(), results: ['ok'] },
  });
  await engine.sync(user);
  assert.equal((await engine.status(user)).pending, 0);
  await engine.clear(user);
  assert.equal((await engine.status(user)).count, 0);
});
