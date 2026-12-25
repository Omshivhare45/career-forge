const test = require('node:test');
const assert = require('node:assert/strict');
const { createProvider } = require('../services/execution/onlineCompiler');
const { compatible } = require('../services/execution/verdictMapper');
const { reserve, limits } = require('../services/execution/budget');
const { validate, evaluate, summarize, prepare } = require('../services/codeRunnerService');
const { sheetTasks } = require('../services/sheetJudge');

const free = { monthly_limit: 100000, remaining: 80000, submissions_per_minute: 60,
  pending_submissions: 32, running_submissions: 4 };
function mockProvider(run, plan = free) {
  return createProvider({ key: 'test-token', wait: async () => {}, http: {
    async request(config) {
      assert.equal(config.maxRedirects, 0);
      if (config.method === 'GET') return { data: plan };
      return { data: await run(config) };
    }
  } });
}

test('free compiler endpoints, aliases, Unicode stdin, stdout, timing and memory', async () => {
  const data = { code: 'print(input())', stdin: 'hello world' };
  for (const [language,id] of [['cpp',105],['py',113],['node',102],['Java',91]]) {
    const spec = validate('execute', { ...data, language });
    const { tasks } = await prepare(spec);
    const provider = mockProvider(req => {
      assert.match(req.url, /^https:\/\/api\.onlinecompiler\.io\/api\/judge0\/submissions\?wait=true/);
      assert.equal(req.headers['X-Auth-Token'], 'test-token');
      assert.equal(req.data.language_id, id);
      assert.equal(Buffer.from(req.data.stdin,'base64').toString(), data.stdin);
      return { status: { id: 3 }, stdout: Buffer.from('answer\u2713').toString('base64'), time: '0.01', memory: 123 };
    });
    const [result] = await provider.execute(spec.language,tasks);
    assert.equal(result.stdout, 'answer\u2713');
    assert.equal(result.memory, '123 KB');
    assert.equal(result.runtime, '0.01s');
  }
});

test('compilation failures, infinite loop timeouts, runtime, memory and unknown statuses fail closed', async () => {
  for (const [id, verdict] of [[1,'Queued'],[2,'Processing'],[3,'AC'],[4,'WA'],[5,'TLE'],[6,'CE'],[11,'RTE'],[12,'RTE'],[13,'IE'],[99,'IE']]) {
    assert.equal(compatible({status:{id}}), verdict);
  }
  assert.equal(compatible({status:{id:12},exit_signal:9}), 'RTE');
  assert.equal(compatible({status:{id:3},message:'Output truncated'}), 'OLE');
  assert.throws(() => summarize({tasks:[],results:[]}));
  assert.throws(() => summarize({tasks:[{},{}],results:[{passed:true,verdict:'AC'}]}));
  for (const id of [5,6,11]) {
    const provider = mockProvider(() => ({ status:{id}, compile_output:id===6?'ZXJyb3I=':null }));
    const [run] = await provider.execute('Java',[{input:'',source:'class Main {}'}]);
    const row = await evaluate({}, {expected:''}, run);
    assert.equal(row.passed,false);
    if (id===6) assert.equal(row.compile_output,'error');
  }
});

test('native multi-test judging hides diagnostics and refuses incomplete results', async () => {
  const tasks = [{source:'code',input:'a',expected:'1',native:true,hidden:false},
    {source:'code',input:'secret',expected:'secret',native:true,hidden:true}];
  const provider = mockProvider(req => {
    assert.ok(req.url.endsWith('/run-tests/'));
    assert.equal(req.headers.Authorization,'test-token');
    assert.equal(req.data.tests[1].hidden,true);
    return {verdict:'wrong_answer',total:2,passed:1,tests:[
      {hidden:false,verdict:'accepted',output:'1'}, {hidden:true,verdict:'wrong_answer',output:'secret',error:'secret'}
    ]};
  });
  const runs = await provider.execute('C++', tasks);
  const results = await Promise.all(tasks.map((t,i)=>evaluate({},t,runs[i])));
  const response = summarize({spec:{kind:'submit'},tasks,results});
  assert.equal(response.data.verdict,'WA');
  assert.equal(response.data.failedTestCase,null);
  assert.doesNotMatch(JSON.stringify(response),/secret/);
  await assert.rejects(mockProvider(()=>({tests:[],total:2})).execute('C++',tasks));
});

test('native resource verdicts preserve configured limits and hidden result privacy', async () => {
  for (const [status, expected] of [['memory_limit_exceeded','MLE'], ['output_limit_exceeded','OLE'], ['runtime_error','RTE']]) {
    const provider = mockProvider(({data}) => {
      assert.equal(data.time_limit, 3);
      assert.equal(data.memory_limit, 64);
      return {total:1, passed:0, verdict:status, tests:[{hidden:true,verdict:status}]};
    });
    const task = {native:true, source:'code', input:'private', expected:'private', hidden:true, timeLimit:3, memoryLimit:64};
    const [run] = await provider.execute('Python',[task]);
    const row = await evaluate({},task,run);
    assert.equal(row.verdict, expected);
    assert.doesNotMatch(JSON.stringify(row), /private/);
  }
});

test('correct and incorrect sheet submissions, including a private regression', async () => {
  const spec = {kind:'sheet',problem:'a2z-42'};
  const tasks = await sheetTasks(spec.problem,'JavaScript','function solveMaximumConsecutiveOnes(){}',false);
  const visible = await sheetTasks(spec.problem,'JavaScript','code',true);
  assert.equal(tasks.length,visible.length+1);
  const results = await Promise.all(tasks.map(t=>evaluate(spec,t,{verdict:'AC',stdout:t.expected})));
  assert.equal(summarize({spec,tasks,results}).status,'solved');
  results[results.length-1] = await evaluate(spec,tasks.at(-1),{verdict:'AC',stdout:'secret'});
  const output = summarize({spec,tasks,results});
  assert.equal(output.status,'attempted');
  assert.equal(output.results.length,visible.length);
  assert.doesNotMatch(JSON.stringify(output),/secret/);
});

test('validation rejects oversize, unsupported or empty requests and out-of-contest problems', () => {
  const base = {code:'x',language:'cpp'};
  for (const bad of [{code:' '},{language:'unknown'},{code:'x'.repeat(100001)},{stdin:[]},{stdin:'x'.repeat(65537)}])
    assert.throws(()=>validate('execute',{...base,...bad}),{status:400});
  assert.throws(()=>validate('judge',{...base,functionName:'x',testCases:[]}));
  assert.throws(()=>validate('sheet',{...base,problem:'a2z-9999',contest:'practice-01'}));
});

test('paid plans, network outages and provider throttling never expose tokens or replay uncertain POSTs', async () => {
  const tasks=[{source:'code',input:''}];
  let calls=0;
  const run = () => {calls++; throw Error('test-token');};
  await assert.rejects(mockProvider(run,{...free,monthly_limit:200000}).execute('Java',tasks),{status:503});
  assert.equal(calls,0);
  await assert.rejects(mockProvider(run).execute('Java',tasks),err=> !err.message.includes('test-token'));
  assert.equal(calls,1);
  const busy = mockProvider(()=>{throw {response:{status:429,headers:{'retry-after':'3'}}};});
  await assert.rejects(busy.execute('Java',tasks),{status:429,retryAfter:3});
});

test('rolling budget counts each test, keeps in-flight leases across month boundaries and stops at quota', () => {
  const start = Date.UTC(2026,0,31,23,59,59);
  const cfg = {...limits(),minute:4,monthly:5,perUser:4,concurrency:4};
  const state = reserve({slots:[],recent:[]},start,'a',4,cfg);
  assert.equal(reserve(state,start+2000,'b',1,cfg),null);
  assert.throws(()=>reserve(state,start,'b',2,cfg),{status:429});
  assert.equal(reserve(state,start+121000,'a',1,cfg).runs,1);
});


test('Merge Sorting official suite adds deterministic private arrays up to one million elements', async () => {
  const code = 'function solveMergeSorting(values){return values}';
  const preview = await sheetTasks('a2z-945','JavaScript',code,true);
  const official = await sheetTasks('a2z-945','JavaScript',code,false);
  assert.equal(preview.length,8);
  assert.deepEqual(official.slice(0,8),preview);
  const stress = official.slice(8);
  assert.deepEqual(stress.map(task=>task.input.length),[100000,100000,100000,100000,1000000]);
  for (const task of stress) {
    assert.equal(task.hidden,true);
    assert.equal(task.native,true);
    const sorted = [...Buffer.from(task.input)].sort((a,b)=>a-b);
    const counts = Array(26).fill(0);
    for (const byte of sorted) counts[byte-65]++;
    assert.equal(task.expected,counts.join(','));
  }
});
