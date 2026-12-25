const test = require('node:test');
const assert = require('node:assert/strict');
const { setTimeout: wait } = require('node:timers/promises');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { createQueue } = require('../services/execution/queue');
const { ExecutionError } = require('../services/execution/verdictMapper');
const { limits } = require('../services/execution/budget');
const SheetAttempt = require('../models/SheetAttempt');
const ContestEvent = require('../models/ContestEvent');
const { id } = require('../shared/striver/contest.json');
const user = () => ({_id:new mongoose.Types.ObjectId()});
const input = {language:'py',code:'print(1)'};
const mock = execute => ({ configured:true, execute });

test('isolated Mongo execution queue', {skip: !process.env.MONGOMS_SYSTEM_BINARY && !process.env.TEST_EXECUTION_MONGO}, async t => {
  // Never use the application database, even if MONGO_URI is set.
  const instance = await MongoMemoryServer.create({instance:{storageEngine:'wiredTiger'}});
  t.after(async () => { await mongoose.disconnect(); await instance.stop(); });
  await mongoose.connect(instance.getUri());
  const db = mongoose.connection.db;
  const jobs = db.collection('executionJobs');
  const create = async (execute, cfg = {}) => {
    const queue = createQueue(db, mock(execute), {...limits(),...cfg});
    await queue.init();
    return queue;
  };
  const answer = async () => [{verdict:'AC',stdout:'1'}];

  await t.test('concurrent duplicate POSTs share one receipt and two workers cannot double-send',async () => {
    let calls=0;
    const account=user();
    const send=async()=>{ calls++; return answer(); };
    const q=await create(send), other=await create(send);
    const rows=await Promise.all(Array.from({length:12},()=>q.enqueue(account,'execute',input)));
    assert.equal(new Set(rows.map(r=>String(r._id))).size,1);
    await Promise.all([q.step(),other.step()]);
    assert.equal(calls,1);
    const done=await q.find(account._id,rows[0]._id);
    assert.equal(done.response.data.stdout,'1');
    assert.equal(await q.find(user()._id,rows[0]._id),null);
    assert.equal((await q.usage()).reserved,1);
    assert.doesNotMatch(JSON.stringify(done),/print\(1\)/);
  });

  await t.test('cooldown, pre-deadline acceptance and resumed evaluation after closing',async () => {
    const account=user();
    const received=new Date(Date.now()-2000);
    await ContestEvent.create({_id:id,participants:[account._id],startsAt:new Date(Date.now()-5000),endsAt:new Date(Date.now()-1000)});
    let calls=0;
    const send=async(lang,tasks)=>{calls++; return [{verdict:'AC',stdout:tasks[0].expected}];};
    const q=await create(send);
    const body={...input,problem:'a2z-42',contest:id};
    await assert.rejects(q.enqueue(account,'sheet',body),{status:403});
    const row=await q.enqueue(account,'sheet',body,received);
    assert.deepEqual(row.progress,{passedCount:0,totalCount:7});
    await q.step();
    const pending=await q.find(account._id,row._id);
    assert.deepEqual(pending.progress,{passedCount:1,totalCount:7});
    assert.equal(pending.tasks,undefined);
    assert.equal(pending.results,undefined);
    assert.equal(await SheetAttempt.countDocuments(),0);
    const resumed=await create(send);
    for(let i=0;i<6;i++) await resumed.step();
    const result=await resumed.find(account._id,row._id);
    assert.equal(result.response.status,'solved');
    assert.equal(result.response.results.length,6);
    assert.equal(calls,7);
    const attempt=await SheetAttempt.findById(row._id);
    assert.equal(+attempt.createdAt,+received);
    await assert.rejects(resumed.enqueue(account,'sheet',{...body,code:'new code'}),{status:429});
  });

  await t.test('429 defers a test, then resumes only the refused slice',async () => {
    let calls=0;
    const q=await create(async()=>{if(!calls++)throw new ExecutionError(429,'Busy',1);return answer();});
    const account=user();
    const row=await q.enqueue(account,'execute',input);
    await q.step();
    assert.equal((await q.find(account._id,row._id)).state,'queued');
    assert.equal(await q.step(),false);
    await wait(1050);
    await q.step();
    assert.equal(calls,2);
    assert.equal((await q.find(account._id,row._id)).state,'done');
  });

  await t.test('expired unsent leases recover, uncertain requests fail without replay or progress',async () => {
    let calls=0;
    const q=await create(async()=>{calls++;return answer();});
    for(const state of ['claimed','sending']) {
      const account=user();
      const row=await q.enqueue(account,'execute',input);
      await jobs.updateOne({_id:row._id},{$set:{state,until:new Date(0),lease:'expired'}});
      await q.recover();
      await q.step();
      assert.equal((await q.find(account._id,row._id)).state,state==='claimed'?'done':'failed');
    }
    assert.equal(calls,1);
    const unavailable=await create(async()=>{throw Error('private compiler failure');});
    const account=user();
    const row=await unavailable.enqueue(account,'sheet',{...input,problem:'a2z-42'});
    await unavailable.step();
    assert.equal(await SheetAttempt.countDocuments({user:account._id}),0);
    const failed=await unavailable.find(account._id,row._id);
    assert.doesNotMatch(JSON.stringify(failed),/private compiler failure/);
    assert.equal(failed.failure.status,503);
  });

  await t.test('one active job per owner and per-user limits',async()=>{
    const account=user();
    const q=await create(answer,{perUser:1});
    await q.enqueue(account,'execute',input);
    await assert.rejects(q.enqueue(account,'execute',{...input,code:'different'}),{status:429});
    await q.step();
    await assert.rejects(q.enqueue(account,'execute',{...input,code:'other'}),{status:429});
  });

  await t.test('100 simultaneous owners can queue, bounded admission and account slots survive contention',async()=>{
    let active=0,peak=0;
    const q=await create(async()=>{
      peak=Math.max(peak,++active);
      await wait(80);
      active--;
      return answer();
    },{capacity:100});
    const owners=Array.from({length:100},user);
    const admitted=await Promise.all(owners.map(account=>q.enqueue(account,'execute',input)));
    assert.equal(admitted.length,100);
    await assert.rejects(q.enqueue(user(),'execute',input),{status:429});
    await Promise.all(Array.from({length:12},()=>q.step()));
    assert.ok(peak>0 && peak<=4);
    assert.equal(await jobs.countDocuments({state:'queued'}) + await jobs.countDocuments({
      state:'done',owner:{$in:owners.map(x=>x._id)}
    }),100);
  });
});
