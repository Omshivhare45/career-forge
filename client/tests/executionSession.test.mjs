import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

test('execution restores verified credentials and keeps authorization on private polls', async t => {
  const vite = await createServer({
    root: fileURLToPath(new URL('../', import.meta.url)), configFile: false,
    server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true }
  });
  t.after(() => vite.close());
  const { default: api, ensureExecutionSession, setApiSessionToken } = await vite.ssrLoadModule('/src/api/axios.js');
  let saved = null;
  t.mock.method(globalThis, 'fetch', async () => { throw Error('Unexpected network request'); });
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => saved } });
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  });
  const paths = [];
  const id = 'a'.repeat(24);
  api.defaults.adapter = async config => {
    paths.push(config.url);
    assert.equal(config.headers.get('Authorization'), 'Bearer test-session');
    if (config.url === '/auth/me') return {config, status:200, data:{user:{_id:'owner'}}};
    if (config.method === 'post') return {config, status:202, data:{executionId:id}};
    return {config, status:200, data:{verdict:'AC'}};
  };
  assert.equal(await ensureExecutionSession('owner'), false);
  saved = 'test-session';
  assert.equal(await ensureExecutionSession('other'), false);
  assert.equal(await ensureExecutionSession('owner'), true);
  assert.equal(await ensureExecutionSession('owner'), true);
  assert.equal((await api.post('/code/sheet-preview', {})).data.verdict, 'AC');
  assert.deepEqual(paths, ['/auth/me','/auth/me','/code/sheet-preview','/code/executions/'+id]);
  saved = 'different-account';
  assert.equal(await ensureExecutionSession('owner'), false);
  setApiSessionToken(null);
});
