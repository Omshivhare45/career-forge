const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { once } = require('node:events');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const jwt = require('jsonwebtoken');

test('mentor roster is private, assignment-scoped and counts distinct solves', async t => {
  const secret = 'local-roster-test';
  const [admin, mentor, other, student, beginner] = ['admin','mentor','mentor','user','student']
    .map((role, i) => ({ _id: String(i+1).repeat(24), role, fullName: 'Name ' + i, email: 'private' }));
  student.activeDomain = { name: 'DSA' };
  beginner.assignedMentor = mentor._id;
  const users = [admin, mentor, other, student, beginner];
  const find = filter => users.filter(u => Object.entries(filter).every(([key,value]) => value?.$in ? value.$in.includes(u[key]) : u[key] === value));
  const query = value => ({
    select() { return this; }, populate() { return this; }, sort() { return this; },
    lean() { return value; }, then(resolve) { resolve(value); }
  });
  const models = {
    User: {
      db: { collection: () => ({aggregate:()=>({toArray:async()=>[]})}) },
      findById: id => query(find({ _id:id })[0]), find: filter => query(find(filter)),
      exists: filter => find(filter).length > 0,
      findOneAndUpdate(filter, update) {
        const target = find(filter)[0];
        if (target) target.assignedMentor = update.$set?.assignedMentor;
        return query(target);
      }
    },
    UserProgress: { find: filter => query(filter.user.$in.includes(student._id)
      ? [{ user:student._id, solvedProblems:['a','a','b'], attemptedProblems:['c'] }] : []) },
    SheetAttempt: { aggregate(pipeline) {
      assert.equal(pipeline[0].$match.status, 'solved');
      assert.equal(pipeline[1].$group._id.problem, '$problem');
      assert.equal(pipeline[1].$group._id.user, '$user');
      return pipeline[0].$match.user.$in.includes(student._id) ? [{ _id:student._id, count:3 }] : [];
    } }
  };
  const modules = { express, jsonwebtoken: jwt, '../shared/practiceRoles.json':require('../shared/practiceRoles.json') };
  function load(file) {
    const module = { exports:{} };
    runInNewContext(readFileSync(join(__dirname, '..', file + '.js'), 'utf8'), {
      module, exports:module.exports, process:{ env:{ JWT_SECRET:secret } },
      require: id => modules[id] || models[id.split('/').pop()] || {}
    });
    return module.exports;
  }
  modules['../middleware/auth'] = load('middleware/auth');
  modules['../controllers/adminController'] = load('controllers/adminController');
  const app = express();
  app.use(express.json(), load('routes/admin'));
  const server = app.listen(0,'127.0.0.1');
  t.after(() => server.close());
  await once(server,'listening');
  const call = (user, mentorId, target = student) => fetch('http://127.0.0.1:' + server.address().port +
    (mentorId === undefined ? '/mentor/students' : '/users/' + target._id + '/mentor'), {
      method: mentorId === undefined ? 'GET' : 'PUT',
      headers: { 'Content-Type':'application/json', ...(user && { Authorization:'Bearer ' + jwt.sign({ id:user._id },secret) }) },
      body: mentorId === undefined ? undefined : JSON.stringify({ mentorId })
    });
  assert.equal((await call()).status,401);
  assert.equal((await call(student)).status,403);
  assert.equal((await call(admin)).status,403);
  assert.equal((await call(mentor,mentor._id)).status,403);
  assert.equal((await call(admin,student._id)).status,400);
  assert.equal((await call(admin,mentor._id,other)).status,404);
  assert.equal((await call(admin,mentor._id)).status,200);
  const response = await call(mentor);
  assert.match(response.headers.get('cache-control'),/no-store/);
  assert.deepEqual((await response.json()).data, [
    { _id:student._id, fullName:student.fullName, domain:'DSA', totalSolved:5 },
    { _id:beginner._id, fullName:beginner.fullName, domain:null, totalSolved:0 }
  ]);
  assert.equal((await call(admin,other._id)).status,200);
  assert.equal((await (await call(mentor)).json()).data.length,1);
  assert.equal((await (await call(other)).json()).data[0]._id,student._id);
  assert.equal((await call(admin,null)).status,200);
  assert.deepEqual((await (await call(other)).json()).data,[]);
});
