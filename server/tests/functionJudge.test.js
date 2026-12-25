const test = require('node:test');
const assert = require('node:assert/strict');
const { runInNewContext } = require('node:vm');
const { problems } = require('../shared/striver/striverA2z.json');
const { sheetTasks } = require('../services/sheetJudge');
const { evaluate, summarize, validate, prepare } = require('../services/codeRunnerService');
const { publicProblem, normalizeInput, solutionDriver } = require('../services/problemDriver');

test('every sheet starter hides the driver in all four languages', async () => {
  const { methodSpec } = await import('../shared/striver/sheetStarter.mjs');
  for (const problem of problems) {
    for (const lang of ['cpp', 'java', 'python', 'javascript']) {
      const spec = methodSpec(problem,lang);
      assert.match(spec.method, /^[a-zA-Z_]\w*$/);
      assert.doesNotMatch(spec.starter, /#include|import |TODO|\bmain\(|Write your solution/);
      assert.ok(spec.starter.includes(spec.method + '('));
    }
  }
});

const references = {
  29: 'function maxSubArray(nums){let best=nums[0], sum=0;for(const x of nums){sum=Math.max(x,sum+x);best=Math.max(best,sum)}return best}',
  37: 'function twoSum(nums,target){for(let i=0;i<nums.length;i++)for(let j=i+1;j<nums.length;j++)if(nums[i]+nums[j]===target)return [i,j]}',
  712: 'function merge(intervals){const out=[];for(const x of intervals.sort((a,b)=>a[0]-b[0])){const last=out.at(-1);if(last&&last[1]>=x[0])last[1]=Math.max(last[1],x[1]);else out.push(x)}return out}',
  396: 'function isPalindrome(s){const a=s.toLowerCase().replace(/[^a-z0-9]/g,"");return a===[...a].reverse().join("")}',
  627: 'function reverseList(head){let prev=null;while(head){const next=head.next;head.next=prev;prev=head;head=next}return prev}',
  131: 'function maxDepth(root){return root?1+Math.max(maxDepth(root.left),maxDepth(root.right)):0}',
  46: 'function moveZeroes(nums){let i=0;for(const n of nums)if(n)nums[i++]=n;nums.fill(0,i)}'
};

// Only trusted source literals from this test file run in the local VM.
for (const [id, code] of Object.entries(references)) {
  test('typed function passes public fixtures for a2z-' + id, async () => {
    const spec = {problem:'a2z-' + id, language:'JavaScript', kind:'preview', mode:'function', code};
    const job = await prepare(spec);
    for (const task of job.tasks) {
      let stdout;
      runInNewContext(task.source, {console:{log(value){stdout=String(value);}}});
      const row = await evaluate(spec,task,{verdict:'AC',stdout});
      assert.equal(row.verdict,'AC',JSON.stringify(row));
    }
  });
}

test('Maximum Subarray keeps hidden stress input private and rejects incomplete and wrong results', async () => {
  const spec = validate('sheet',{problem:'a2z-29',language:'js',mode:'function',code:references[29],customInput:'[1]'});
  const job = await prepare(spec);
  const stress = job.tasks.at(-1);
  assert.equal(stress.hidden,true);
  assert.equal(stress.input.split('\n')[1].split(' ').length,100000);
  assert.throws(()=>summarize({...job,results:[]}));
  const failure = await evaluate(spec,stress,{verdict:'TLE',stderr:stress.input});
  const result = summarize({...job,results:[failure]});
  assert.equal(result.verdict,'TLE');
  assert.equal(result.results.length,0);
  assert.equal((await evaluate(spec,job.tasks[0],{verdict:'AC',stdout:'0'})).verdict,'WA');
});

test('legacy database records use typed public metadata and JSON custom inputs', () => {
  const problem = publicProblem({slug:'maximum-subarray'});
  assert.match(problem.starterCode.cpp,/class Solution \{\npublic:\n    int maxSubArray\(vector<int>& nums\)/);
  assert.equal(normalizeInput('[-5,-3]',problem.contract),'2\n-5 -3');
  assert.throws(()=>normalizeInput('[-5,null]',problem.contract));
  assert.equal(normalizeInput('[2,7]\n9',publicProblem({slug:'two-sum'}).contract),'2\n2 7\n9');
  for (const lang of ['cpp','java','python','javascript']) {
    const source = solutionDriver(lang, problem.starterCode[lang],problem.contract);
    assert.ok(source.includes('maxSubArray'));
    assert.ok(source.length > problem.starterCode[lang].length);
  }
});

test('custom sheet inputs stay separate from official cases',async()=>{
  const tasks = await sheetTasks('a2z-131','JavaScript',references[131],true,'function','[1,null,2,3]');
  assert.equal(tasks.length,1);
  assert.equal(tasks[0].expected,undefined);
  let depth;
  runInNewContext(tasks[0].source,{console:{log(value){depth=value;}}});
  assert.equal(depth,'3');
});
