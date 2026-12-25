const test = require('node:test');
const assert = require('node:assert/strict');
const { runInNewContext } = require('node:vm');
const { problems } = require('../shared/striver/striverA2z.json');
const cases = require('../shared/striver/striverCases.json');
const starter = import('../shared/striver/sheetStarter.mjs');

test('every sheet problem has varied inputs and runnable fixtures', async () => {
  const { sheetStarter, sheetProgram, parameterNames } = await starter;
  for (const problem of problems) {
    const rows = cases[problem.id];
    assert.ok(rows.length >= 5, problem.title);
    const inputs = new Set();
    for (const sample of rows) {
      const values = sample.input.split('\n').map(JSON.parse);
      assert.equal(values.length, parameterNames(problem).length, problem.title);
      inputs.add(JSON.stringify(values));
      assert.equal(typeof sample.expected, 'string');
    }
    assert.equal(inputs.size, rows.length, problem.title);
    for (const lang of ['cpp','java','javascript','python']) {
      const code = sheetStarter(problem, lang);
      if (problem.step === 7) assert.match(code, /^(#|\/\/) Provided by CareerForge/);
      for (const row of rows) assert.ok(sheetProgram(problem, lang, code, row.input));
    }
  }
});

// Independent examples of the learner-facing node API.
const helpers = `
function nodes(head, field = 'next') {
  const order = [];
  while (head && !order.includes(head)) {
    order.push(head);
    head = head[field];
  }
  return order;
}
function chain(values, field = 'next') {
  const list = values.map(x => new ListNode(x));
  list.forEach((n,i) => {
    n[field] = list[i+1] ?? null;
    if ('prev' in n) n.prev = list[i-1] ?? null;
  });
  return list[0] ?? null;
}
function loop(head) {
  const all = nodes(head);
  return all.at(-1)?.next ?? null;
}
const vals = h => nodes(h).map(n => n.val);
const sorted = a => a.sort((x,y) => x-y);
`;
const bodies = {
  624: 'return vals(head)',
  352: 'return head.next',
  354: 'return chain(vals(head).slice(0,-1))',
  353: 'return chain(vals(head).filter((_,i)=>i!==k-1))',
  351: 'return chain(vals(head).filter(v=>v!==x))',
  356: 'return chain([x,...vals(head)])',
  358: 'return chain([...vals(head),x])',
  357: 'const a=vals(head); a.splice(k-1,0,x); return chain(a)',
  359: 'return chain(vals(head).flatMap(v=>v===target?[x,v]:[v]))',
  347: 'return chain(nums)',
  350: 'return chain(vals(head).slice(0,-1))',
  349: 'return chain(vals(head).filter((_,i)=>i!==k-1))',
  363: 'node.prev.next=node.next; if(node.next)node.next.prev=node.prev',
  361: 'return chain([x,...vals(head)])',
  362: 'const a=vals(head); a.splice(-1,0,x); return chain(a)',
  360: 'const a=vals(head); a.splice(k-1,0,x); return chain(a)',
  355: 'const n=new ListNode(x); n.prev=node.prev; n.next=node; node.prev.next=n; node.prev=n',
  625: 'const num=h=>BigInt(vals(h).reverse().join("")); return chain(String(num(headA)+num(headB)).split("").reverse().map(Number))',
  628: 'const a=vals(head); return chain(a.filter((_,i)=>!(i%2)).concat(a.filter((_,i)=>i%2)))',
  629: 'return chain(sorted(vals(head)))',
  626: 'const a=vals(head); a.splice(-n,1); return chain(a)',
  627: 'return chain(vals(head).reverse())',
  617: 'return chain(String(BigInt(vals(head).join(""))+1n).split("").map(Number))',
  448: 'const a=nodes(head); return a[Math.floor(a.length/2)]',
  619: 'const a=vals(head); a.splice(Math.floor(a.length/2),1); return chain(a)',
  618: 'const a=vals(head); return a.join()===a.reverse().join()',
  621: 'return nodes(headA).find(n=>nodes(headB).includes(n)) ?? null',
  620: 'return !!loop(head)',
  622: 'return loop(head)',
  623: 'return nodes(loop(head)).length',
  614: 'const a=vals(head),b=[]; while(a.length>=k)b.push(...a.splice(0,k).reverse()); return chain([...b,...a])',
  615: 'const a=vals(head); return chain(a.splice(-(k%a.length)).concat(a))',
  613: 'return chain(sorted([...vals(headA),...vals(headB)]))',
  612: 'return chain(sorted(nodes(head).flatMap(n=>nodes(n,"child").map(v=>v.val))),"child")',
  616: 'return chain(sorted(vals(head)))',
  611: 'const a=nodes(head),b=nodes(chain(vals(head))); a.forEach((n,i)=>b[i].random=b[a.indexOf(n.random)]??null); return b[0]',
  609: 'return chain(vals(head).filter(v=>v!==target))',
  610: 'return chain([...new Set(vals(head))])',
  452: 'const a=vals(head); return a.flatMap(v=>v<target-v&&a.includes(target-v)?[[v,target-v]]:[])'
};

test('linked list reference solutions pass all fixtures through the shared judge', async () => {
  const { sheetStarter, sheetProgram } = await starter;
  for (const p of problems.filter(p => p.step === 7)) {
    const body = bodies[p.id.slice(4)];
    assert.ok(body, p.title);
    const code = helpers + sheetStarter(p,'javascript').replace('// Write your solution here.',body);
    for (const sample of cases[p.id]) {
      const source = sheetProgram(p,'javascript',code,sample.input);
      let result;
      runInNewContext(source, { console: { log(value) { result = value; } } });
      assert.equal(result, sample.expected, p.title + ' ' + sample.input);
    }
  }
});


test('identity, back links, and deep copies are checked independently of values', async () => {
  const { sheetStarter, sheetProgram } = await starter;
  for (const [id, input, body] of [
    [448, '[5,5,5,5]', 'return head'],
    [622, '[2,2,2]\n1', 'return new ListNode(2)'],
    [611, '[[5,0]]', 'return head'],
    [347, '[1,2]', 'const n = new ListNode(1); n.next = new ListNode(2); return n'],
    [627, '[1]', 'head.next = head; return head']
  ]) {
    const p = problems.find(row => row.id === 'a2z-' + id);
    const code = sheetStarter(p, 'javascript').replace('// Write your solution here.', body);
    assert.throws(() => runInNewContext(sheetProgram(p, 'javascript', code, input)), /Wrong node|Invalid list/);
  }
});

test('only unordered result sets allow reordering, preserving paths and multiplicity', async () => {
  const { matchesSample } = await import('../shared/striver/matchesSample.mjs');
  assert.ok(matchesSample('[[2,1],[3]]', '[[3],[1,2]]', 'a2z-878'));
  assert.ok(!matchesSample('[[1],[1]]', '[[1],[2]]', 'a2z-878'));
  assert.ok(!matchesSample('[["a","b"]]', '[["b","a"]]', 'a2z-510'));
  assert.ok(!matchesSample('[2,1]', '[1,2]', 'a2z-627'));
});

test('semantic comparisons reject malformed candidates and accept valid alternatives', async () => {
  const {matchesSample} = await import('../shared/striver/matchesSample.mjs');
  assert.ok(matchesSample('[1,0]', '[0,1]', 'a2z-37'));
  assert.ok(!matchesSample('[0,0]', '[0,1]', 'a2z-37'));
  assert.ok(matchesSample('[1,0,2]', '[0,1,2]', 'a2z-502','3\n[[0,2],[1,2]]'));
  assert.ok(!matchesSample('[2,0,1]', '[0,1,2]', 'a2z-502','3\n[[0,2],[1,2]]'));
  assert.ok(matchesSample('2','0','a2z-75','[3,1,4]'));
  assert.ok(!matchesSample('1','0','a2z-75','[3,1,4]'));
  assert.ok(matchesSample('[1,1]','[0,0]','a2z-65','[[3,1],[1,4]]'));
  assert.ok(matchesSample('0.5000001','0.5','a2z-78'));
  assert.ok(!matchesSample('"0.5"','0.5','a2z-78'));
});

test('independent references match the public suites and extra fixtures remain private', async () => {
  const { families, generated } = require('../services/judgeFixtures');
  const { matchesSample } = await import('../shared/striver/matchesSample.mjs');
  for (const [id, family] of families) {
    const extra = generated(id,cases[id]);
    assert.deepEqual(extra,generated(id,cases[id]));
    for (const t of extra) assert.equal(t.hidden,true);
    for (const t of cases[id]) {
      const expected = family.solve(...t.input.split('\n').map(JSON.parse));
      assert.ok(matchesSample(family.text ? expected : JSON.stringify(expected),t.expected,id,t.input),id);
    }
  }
});
