// Fixtures use JSON for transport. Only node references enter the solution.
export function listSpec(problem) {
  const id = Number(problem.id.slice(4));
  const doubly = [347,350,349,363,361,362,360,355,609,610,452].includes(id);
  const extra = doubly ? 'prev' : id === 611 ? 'random' : id === 612 ? 'child' : null;
  const cycle = [620,622,623].includes(id);
  const pair = [613,621,625].includes(id);
  const byNode = [355,363].includes(id);
  const scalar = {
    353:['k'],351:['x'],356:['x'],358:['x'],357:['x','k'],359:['target','x'],
    349:['k'],361:['x'],362:['x'],360:['x','k'],355:['x'],626:['n'],
    614:['k'],615:['k'],609:['target'],452:['target']
  }[id] || [];
  const names = id === 347 ? ['nums'] : pair ? ['headA','headB'] : [byNode ? 'node' : 'head'];
  const setup = cycle ? ['pos'] : id === 621 ? ['skipA','skipB'] : byNode ? ['nodeValue'] : [];
  const result = ({624:'array',452:'pairs',620:'bool',618:'bool',623:'int',355:'void',363:'void',
    448:'identity',621:'identity',622:'identity'})[id] || 'list';
  return { id, extra, cycle, pair, byNode, scalar, names, result,
    labels: [...(byNode ? ['head'] : names), ...setup, ...scalar] };
}

function definition({extra}, lang) {
  const fields = ['next', ...(extra ? [extra] : [])];
  if (lang === 'python') return 'class ListNode:\n    def __init__(self, val=0):\n        self.val = val\n' +
    fields.map(f => '        self.' + f + ' = None').join('\n');
  if (lang === 'javascript') return 'class ListNode {\n    constructor(val = 0) {\n        this.val = val;\n' +
    fields.map(f => '        this.' + f + ' = null;').join('\n') + '\n    }\n}';
  if (lang === 'java') return 'static class ListNode {\n    int val;\n    ListNode ' + fields.join(', ') +
    ';\n    ListNode() { this(0); }\n    ListNode(int val) { this.val = val; }\n}';
  return 'struct ListNode {\n    int val;\n' + fields.map(f => '    ListNode* ' + f + ' = nullptr;').join('\n') +
    '\n    ListNode(int val = 0) : val(val) {}\n};';
}

export function listSignature(problem, lang) {
  const spec = listSpec(problem);
  const cpp = lang === 'cpp', java = lang === 'java';
  const node = cpp ? 'ListNode*' : 'ListNode';
  const array = cpp ? 'vector<int>' : 'int[]';
  const type = {array, pairs: cpp ? 'vector<vector<int>>' : 'int[][]', bool: java ? 'boolean' : 'bool',
    int:'int', void:'void', identity:node, list:node}[spec.result];
  const args = [...spec.names,...spec.scalar].map(n => {
    if (!cpp && !java) return n;
    return (n === 'nums' ? array : spec.scalar.includes(n) ? 'int' : node) + ' ' + n;
  });
  return {type, args};
}

export function listStarter(problem, lang, name) {
  const spec = listSpec(problem);
  const {type, args} = listSignature(problem, lang);
  const cpp = lang === 'cpp', java = lang === 'java', py = lang === 'python';
  const hint = {void:'Modify the list in place.',list:'Return the resulting head.',identity:'Return the original node or null.',
    array:'Return an array of values.',pairs:'Return an array of pairs.',int:'Return the cycle length.',bool:'Return a boolean.'}[spec.result];
  const prefix = py ? '# ' : '// ';
  const doc = ['Provided by CareerForge',...definition(spec,lang).split('\n'),hint].map(line => prefix + line).join('\n') + '\n\n';
  const signature = name + '(' + args.join(', ') + ')';
  if (py) return doc + 'def ' + signature + ':\n    pass\n';
  const start = java ? 'static ' + type : cpp ? type : 'function';
  const body = java ? 'throw new UnsupportedOperationException();' : cpp && type !== 'void' ? 'return {};' : '// Write your solution here.';
  return doc + start + ' ' + signature + ' {\n    ' + body + '\n}\n';
}

function graph(spec, values) {
  const {id, extra, cycle, pair, byNode} = spec;
  const nodes = [];
  function chain(items, field = 'next') {
    const ids = items.map(val => nodes.push({val}) - 1);
    ids.forEach((index,i) => {
      nodes[index][field] = ids[i+1];
      if (extra === 'prev') nodes[index].prev = ids[i-1];
    });
    return ids;
  }
  const [a,b,x,y] = values;
  let left;
  if (id === 612) {
    left = a.map(column => chain(column,'child')[0]);
    left.forEach((index,i) => { nodes[index].next = left[i+1]; });
  } else if (id === 611) {
    left = chain(a.map(row => row[0]));
    a.forEach((row,i) => { nodes[left[i]].random = left[row[1]]; });
  } else left = chain(id === 347 ? [] : a);
  const heads = [left[0]];
  let target;
  if (cycle && b >= 0) nodes[left.at(-1)].next = target = left[b];
  if (id === 448) target = left[Math.floor(left.length/2)];
  if (pair) {
    const shared = id === 621 && x >= 0 && y >= 0 && x < a.length && y < b.length;
    const right = chain(shared ? b.slice(0,y) : b);
    if (shared) {
      target = left[x];
      if (right.length) nodes[right.at(-1)].next = target;
    }
    heads.push(right[0] ?? target);
  }
  if (byNode) heads[0] = left[a.indexOf(b,1)];
  return {nodes, heads, target};
}

// Build a fixture graph once, then emit equivalent wiring for all four runtimes.
export function listProgram(problem,lang,name,code,values,support) {
  const spec = listSpec(problem);
  const {nodes,heads,target} = graph(spec,values);
  const py = lang === 'python', js = lang === 'javascript', cpp = lang === 'cpp';
  const nil = py ? 'None' : cpp ? 'nullptr' : 'null';
  const ref = i => i == null ? nil : 'cf' + i;
  const dot = cpp ? '->' : '.';
  const lines = [];
  const decl = py ? '' : js ? 'let ' : cpp ? 'ListNode* ' : 'ListNode ';
  const end = py ? '' : ';';
  nodes.forEach(({val},i) => lines.push(decl + ref(i) + ' = ' + (py ? '' : 'new ') + 'ListNode(' + val + ')' + end));
  nodes.forEach((node,i) => {
    for (const field of ['next',spec.extra]) {
      if (node[field] != null) lines.push(ref(i) + dot + field + ' = ' + ref(node[field]) + end);
    }
  });
  const args = heads.map(ref);
  if (spec.id === 347) args[0] = py || js ? JSON.stringify(values[0]) :
    (cpp ? 'vector<int>{' : 'new int[]{') + values[0].join(',') + '}';
  if (spec.scalar.length) args.push(...values.slice(-spec.scalar.length));
  const call = name + '(' + args.join(', ') + ')';
  const print = expression => py ? 'print(json.dumps(' + expression + '))' : js ? 'console.log(JSON.stringify(' + expression + '));' :
    cpp ? 'cout << encode(' + expression + ');' : 'System.out.print(encode(' + expression + '));';
  if (['list','void','identity'].includes(spec.result)) {
    if (spec.result === 'void') lines.push(call + end);
    lines.push(decl + 'outNode = ' + (spec.result === 'void' ? ref(0) : call) + end);
    if (spec.result === 'identity') {
      const check = 'outNode' + (py ? ' is ' : js ? ' === ' : ' == ') + ref(target);
      const value = 'outNode' + dot + 'val';
      if (py) lines.push('assert ' + check,print('None if outNode is None else ' + value));
      else {
        lines.push('if (!(' + check + ')) ' + (cpp ? 'throw 1;' : js ? 'throw Error("Wrong node");' : 'throw new IllegalArgumentException("Wrong node");'));
        if (js) lines.push(print('outNode?.val ?? null'));
        else {
          const showNull = cpp ? 'cout << "null";' : 'System.out.print("null");';
          lines.push('if (outNode == ' + nil + ') ' + showNull + ' else ' + print(value));
        }
      }
    } else {
      const random = spec.extra === 'random', prev = spec.extra === 'prev', child = spec.extra === 'child';
      const field = child ? 'child' : 'next';
      const originals = nodes.map((_,i) => ref(i)).join(',');
      if (py) {
        lines.push('seen = {}','order = []','while outNode is not None:',
          '    if outNode in seen: raise ValueError("Cycle in result")');
        if (prev) lines.push('    assert outNode.prev is (order[-1] if order else None)');
        if (child) lines.push('    assert outNode.next is None');
        lines.push('    seen[outNode] = len(order)','    order.append(outNode)','    outNode = outNode.' + field);
        if (random) lines.push('assert not set([' + originals + ']).intersection(order)');
        lines.push(print(random ? '[[n.val, -1 if n.random is None else seen[n.random]] for n in order]' : '[n.val for n in order]'));
      } else {
        const fail = cpp ? 'throw 1;' : js ? 'throw Error("Invalid list");' : 'throw new IllegalArgumentException("Invalid list");';
        lines.push(js ? 'const order = [], seen = new Map();' : cpp ?
          'vector<ListNode*> order; unordered_map<ListNode*,int> seen;' :
          'ArrayList<ListNode> order = new ArrayList<>(); IdentityHashMap<ListNode,Integer> seen = new IdentityHashMap<>();');
        lines.push(decl + 'prior = ' + nil + ';', 'while (outNode != ' + nil + ') {');
        lines.push('if (seen.' + (cpp ? 'count' : js ? 'has' : 'containsKey') + '(outNode)) ' + fail);
        if (prev) lines.push('if (outNode' + dot + 'prev != prior) ' + fail);
        if (child) lines.push('if (outNode' + dot + 'next != ' + nil + ') ' + fail);
        lines.push(cpp ? 'seen[outNode] = order.size(); order.push_back(outNode);' : js ?
          'seen.set(outNode,order.length); order.push(outNode);' : 'seen.put(outNode,order.size()); order.add(outNode);');
        lines.push('prior = outNode; outNode = outNode' + dot + field + ';','}');
        if (random) lines.push(js ? 'if ([' + originals + '].some(n => seen.has(n))) ' + fail :
          cpp ? 'for (auto n : vector<ListNode*>{' + originals + '}) if (seen.count(n)) ' + fail :
          'for (ListNode n : new ListNode[]{' + originals + '}) if (seen.containsKey(n)) ' + fail);
        if (js) lines.push(print(random ? 'order.map(n => [n.val,n.random === null ? -1 : seen.get(n.random)])' : 'order.map(n => n.val)'));
        else if (cpp) lines.push(random ?
          'vector<vector<int>> answer; for(auto n:order) answer.push_back({n->val,n->random ? seen.at(n->random) : -1});' :
          'vector<int> answer; for(auto n:order) answer.push_back(n->val);',print('answer'));
        else lines.push(random ?
          'int[][] answer = new int[order.size()][2]; for(ListNode n:order) answer[seen.get(n)] = new int[]{n.val,n.random == null ? -1 : seen.get(n.random)};' :
          'int[] answer = new int[order.size()]; for(ListNode n:order) answer[seen.get(n)] = n.val;',print('answer'));
      }
    }
  } else lines.push(print(call));
  const start = py ? 'import json' : js ? '' : support;
  const main = py || js ? '' : cpp ? 'int main() {' : 'public static void main(String[] argv) {';
  return [start,definition(spec,lang),code,main,...lines,py || js ? '' : cpp ? '}' : '}}'].join('\n');
}

