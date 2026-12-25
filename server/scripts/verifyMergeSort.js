const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { setTimeout: wait } = require('node:timers/promises');
const { startQueue } = require('../services/execution/queue');
const { createProvider } = require('../services/execution/onlineCompiler');
const { stressTasks } = require('../services/mergeSortStress');
const SheetAttempt = require('../models/SheetAttempt');
require('dotenv').config({ path: require('node:path').resolve(__dirname,'../.env'), quiet: true });

const reference = `vector<int> solveMergeSorting(vector<int> a) {
  vector<int> b(a.size());
  for (size_t w=1; w<a.size(); w*=2) {
    for (size_t i=0;i<a.size();i+=2*w) {
      size_t mid=min(i+w,a.size()), end=min(i+2*w,a.size());
      merge(a.begin()+i,a.begin()+mid,a.begin()+mid,a.begin()+end,b.begin()+i);
    }
    a.swap(b);
  }
  return a;
}`;
const programs = [
  ['AC', reference],
  ['TLE', 'vector<int> solveMergeSorting(vector<int> a){for(size_t i=0;i<a.size();++i)for(size_t j=i+1;j<a.size();++j)if(a[j]<a[i])swap(a[i],a[j]);return a;}'],
  ['WA','vector<int> solveMergeSorting(vector<int> a){return a;}'],
  ['CE','vector<int> solveMergeSorting(vector<int> a){return a}'],
  ['RTE','vector<int> solveMergeSorting(vector<int> a){throw runtime_error("test");}']
];

async function main() {
  const instance = await MongoMemoryServer.create({instance:{storageEngine:process.env.MONGOMS_STORAGE_ENGINE || 'wiredTiger'}});
  let server;
  try {
    await mongoose.connect(instance.getUri());
    const provider = createProvider();
    await startQueue(mongoose.connection.db);
    const express = require('express');
    const app = express();
    app.use(express.json());
    app.use('/api/progress',require('../routes/progress'));
    app.use('/api/code',require('../routes/codeRoutes'));
    server = await new Promise(resolve => {
      const listener = app.listen(0,'127.0.0.1',()=>resolve(listener));
    });
    const base = 'http://127.0.0.1:' + server.address().port;
    process.env.JWT_SECRET = require('node:crypto').randomUUID();
    for (const [expected,code] of programs) {
      const user = await require('../models/User').create({fullName:'Judge Test',password:require('node:crypto').randomUUID(),email:expected.toLowerCase()+'@example.invalid'});
      const token = require('jsonwebtoken').sign({id:user.id},process.env.JWT_SECRET);
      const headers = {Authorization:'Bearer '+token,'Content-Type':'application/json',Prefer:'respond-async'};
      const started = Date.now();
      let response = await fetch(base+'/api/progress/sheet-attempt',{method:'POST',headers,
        body:JSON.stringify({problem:'a2z-945',language:'C++',code})});
      assert.equal(response.status,202);
      const {executionId} = await response.json();
      do {
        if (Date.now()-started > 240000) throw Error('Queue deadline exceeded');
        await wait(300);
        response = await fetch(base+'/api/code/executions/'+executionId,{headers});
      } while (response.status===202);
      const result = await response.json();
      assert.ok(response.ok,JSON.stringify(result));
      console.log(expected, result.verdict, 'passed', result.passedCount, 'suite size', result.totalCount,
        'visible runtime', result.runtime, 'elapsed ms',Date.now()-started);
      assert.equal(result.verdict,expected);
      assert.equal((await SheetAttempt.findById(executionId)).verdict,expected);
      assert.equal(result.hiddenCount,5);
      assert.ok(result.results.length<=8);
      for (const test of stressTasks('C++',code)) {
        const serialized = JSON.stringify(result);
        assert.ok(!serialized.includes(test.input.slice(0,512)));
        assert.ok(!serialized.includes(test.expected));
      }
    }
    // Diagnostic runs use the same driver and limits. Only this local verifier
    // requests provider timings. Official hidden results carry no telemetry.
    for (const fixture of stressTasks('C++',reference)) {
      const [row] = await provider.execute('C++',[{...fixture,hidden:false}]);
      console.log('reference',fixture.input.length,row.verdict,row.runtime);
      assert.equal(row.verdict,'AC');
    }
    const maximum = stressTasks('C++', programs[1][1]).at(-1);
    const [slow] = await provider.execute('C++',[{...maximum, hidden:false}]);
    console.log('nested loop', maximum.input.length, slow.verdict, slow.runtime);
    assert.equal(slow.verdict,'TLE');
  } finally {
    if (server) await new Promise(resolve=>server.close(resolve));
    await mongoose.disconnect();
    await instance.stop();
  }
}
// The application queue starts a persistent worker interval.
main().then(() => process.exit(0), error => {
  console.error(error.message);
  process.exit(1);
});
