const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { once } = require('node:events');
const { runInNewContext } = require('node:vm');
const { test } = require('node:test');
const express = require('express');
const jwt = require('jsonwebtoken');

const secret = 'fixture-signing-secret';
const subjectId = '100000000000000000000001';
const chapterId = '200000000000000000000002';

function bootFixture() {
  const users = Object.fromEntries(['student', 'admin'].map((role) => [role, {
    _id: role,
    role,
    fullName: 'Fixture ' + role,
    email: role + '@example.test',
    async populate() { return this; },
    generateToken() { return jwt.sign({ id: role }, secret); },
  }]));
  const signedQuery = (value) => ({
    select() { return this; },
    populate() { return this; },
    then(resolve) { resolve(value); },
  });
  const writes = [];
  const calls = [];
  const ordered = (items) => ({ async sort() { return items; } });
  const models = {
    AudienceBrowser: {
      updateCalls: [],
      async updateOne(filter, update) {
        this.updateCalls.push({ filter, update });
        return { acknowledged: true };
      },
    },
    User: {
      findById(id) { return signedQuery(users[id]); },
      async findOne({ googleId }) { return users[googleId] || null; },
    },
    Topic: {
      findById(id) {
        return signedQuery({
          _id: id, isActive: true, title: 'Preview topic',
          phaseId: {
            _id: id === chapterId ? 'first' : 'later', isActive: true,
            domainId: { equals: value => value === 'domain' },
          },
          domainId: { _id: 'domain', isActive: true, slug: 'dsa' },
          youtubeLink: 'https://youtu.be/fixture',
          checkpoints: [
            { label: 'Intro', youtubeLink: 'https://youtu.be/fixture' },
            { label: 'Loops', youtubeLink: 'https://www.youtube.com/watch?v=tNm_NNSB3_w' },
            { label: 'Invalid', youtubeLink: 'https://example.com/video' },
          ],
        });
      },
    },
    Phase: {
      find: () => ({ select: () => ordered([{ _id: { equals: id => id === 'first' } }]) }),
    },
  };
  const handlers = new Proxy({}, { get: (_target, name) => (req, res) => {
    calls.push({ name, user: req.user?._id });
    res.json({ success: true });
  } });
  const cache = new Map();
  const load = (file) => {
    if (cache.has(file)) return cache.get(file);
    const module = { exports: {} };
    const sandboxRequire = (id) => {
      if (id.startsWith('../models/')) return models[id.split('/').at(-1)];
      if (id === 'google-auth-library') return { OAuth2Client: class {
        async verifyIdToken({ idToken, audience }) {
          assert.equal(audience, 'fixture-google-client');
          if (idToken !== 'google-student') throw new Error('Invalid fixture credential');
          return { getPayload: () => ({ sub: 'student', email: users.student.email }) };
        }
      } };
      if (id.startsWith('../controllers/') && !/\/(?:auth|guestExplore)Controller$/.test(id)) return handlers;
      if (id.startsWith('.')) return load(resolve(file, '..', id + '.js'));
      return require(id);
    };
    runInNewContext(readFileSync(file, 'utf8'), {
      require: sandboxRequire, URL,
      module,
      exports: module.exports,
      process: { env: { JWT_SECRET: secret, GOOGLE_CLIENT_ID: 'fixture-google-client' } },
    }, { filename: file });
    cache.set(file, module.exports);
    return module.exports;
  };
  const app = express();
  app.use(express.json());
  for (const [path, file] of Object.entries({
    code: 'codeRoutes', progress: 'progress', device: 'audience',
    submissions: 'submissionRoutes', auth: 'auth', admin: 'admin',
    domains: 'domains', topics: 'topics', 'guest-explore': 'guestExplore', certificates: 'certificates',
    ai: 'ai',
  })) app.use('/api/' + path, load(resolve(__dirname, '../routes/' + file + '.js')));

  return { app, users, writes, calls, audienceBrowser: models.AudienceBrowser };
}

test('guest, Google-authenticated student, logout and admin boundaries over HTTP', async (t) => {
  const fixture = bootFixture();
  const server = fixture.app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((done) => server.close(done)));
  const base = 'http://127.0.0.1:' + server.address().port + '/api';
  async function request(path, method = 'GET', token, body) {
    const response = await fetch(base + path, {
      method,
      headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: response.status, body: await response.json(), headers: response.headers };
  }

  const preview = await request('/guest-explore/topics/' + chapterId);
  assert.equal(preview.status, 200);
  assert.deepEqual(preview.body.data.videos, [
    { label: 'Intro', url: 'https://youtu.be/fixture' },
    { label: 'Loops', url: 'https://www.youtube.com/watch?v=tNm_NNSB3_w' },
  ]);
  assert.equal(preview.body.data.youtubeLink, undefined);
  assert.equal((await request('/guest-explore/topics/' + subjectId)).status, 403);

  for (const [path, method] of [
    ['/topics/' + chapterId, 'GET'], ['/progress/dashboard', 'GET'], ['/progress/start-topic', 'POST'],
    ['/progress/complete-topic', 'POST'], ['/progress/video-progress', 'POST'],
    ['/progress/submit-code', 'POST'], ['/submissions/my', 'GET'],
    ['/certificates/my', 'GET'], ['/code/execute', 'POST'], ['/code/judge', 'POST'],
    ['/code/executions/123', 'GET'], ['/code/sheet-history', 'GET'], ['/code/sheet-preview', 'POST'],
    ['/progress/sheet-attempt', 'POST'], ['/code/submit', 'POST'], ['/submissions', 'POST'],
    ['/ai/history', 'GET'], ['/auth/me', 'GET'], ['/admin/users', 'GET'],
  ]) assert.equal((await request(path, method)).status, 401, path);
  assert.deepEqual(fixture.writes, []);

  const login = await request('/auth/google', 'POST', undefined, { token: 'google-student' });
  assert.equal(login.status, 200);
  const token = login.body.token;
  assert.equal(login.body.user.role, 'student');
  assert.equal((await request('/auth/me', 'GET', token)).body.user._id, 'student');
  assert.equal((await request('/topics/' + chapterId, 'GET', token)).status, 200);
  assert.equal((await request('/admin/users', 'GET', token)).status, 403);
  assert.equal((await request('/code/execute', 'POST', token)).status, 200);
  assert.equal((await request('/admin/users', 'GET', fixture.users.admin.generateToken())).status, 200);

  const browserId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const audienceResponse = await fetch(base + '/device/audience', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': 'Fixture browser' },
    body: JSON.stringify({ browserId, kind: 'guest' }),
  });
  assert.equal(audienceResponse.status, 204);
  assert.equal(fixture.audienceBrowser.updateCalls.length, 1);
  assert.equal(fixture.audienceBrowser.updateCalls[0].update.$set.guest, true);

  // Logout drops the bearer token; the next read returns only public curriculum.
  assert.equal((await request('/auth/me')).status, 401);
});
