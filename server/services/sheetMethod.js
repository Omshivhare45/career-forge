const treeTypes = {
  cpp: 'struct TreeNode { int val; TreeNode *left=nullptr,*right=nullptr; TreeNode(int x):val(x){} };',
  java: 'static class TreeNode { int val; TreeNode left,right; TreeNode(int x){val=x;} }',
  javascript: 'class TreeNode { constructor(val){this.val=val; this.left=null; this.right=null;} }',
  python: 'class TreeNode:\n    def __init__(self,val):\n        self.val=val\n        self.left=self.right=None'
};

// Build nodes in level order. A missing child consumes no further slots.
function buildTree(values, lang, prefix) {
  if (!Array.isArray(values)) throw new Error('A tree must be a level-order array');
  const nil = {cpp:'nullptr',java:'null',javascript:'null',python:'None'}[lang];
  const declaration = {cpp:'auto ',java:'TreeNode ',javascript:'const ',python:''}[lang];
  const lines = [], parents = [];
  let child = 0;
  for (const [index,value] of values.entries()) {
    const node = prefix + index;
    if (value != null) {
      if (!Number.isInteger(value)) throw new Error('Invalid tree value');
      lines.push(declaration + node + ' = ' + (lang === 'python' ? '' : 'new ') + 'TreeNode(' + value + ');');
      if (index) {
        const parent = parents[Math.floor(child/2)];
        if (!parent) throw new Error('Invalid tree parent');
        lines.push(parent + (lang === 'cpp' ? '->' : '.') + (child%2 ? 'right' : 'left') + ' = ' + node + ';');
      }
      parents.push(node);
    }
    if (index) child++;
  }
  return {lines, root:parents[0] || nil};
}

function adaptMethod(spec, lang, code, input) {
  const { name, method, original, trees, inplace, start } = spec;
  const args = original.map(param => param.split(' ').at(-1));
  const lines = [];
  const treeArgs = input.split('\n').slice(0,trees);
  treeArgs.forEach((text,i) => {
    const tree = buildTree(JSON.parse(text),lang,'cfTree' + i + '_');
    lines.push(...tree.lines);
    args[i] = tree.root;
  });
  const receiver = {cpp:'Solution().',java:'new Solution().',python:'Solution().',javascript:''}[lang];
  const call = receiver + method + '(' + args.join(', ') + ')';
  const output = inplace ? args[0] : call;
  if (inplace) lines.push(call + ';');
  if (start.trim() === 'void') lines.push(call + ';');
  else lines.push('return ' + output + ';');
  const signature = name + '(' + original.join(', ') + ')';
  const prefix = lang === 'python' ? 'from typing import *\nfrom collections import *\n' : '';
  const support = prefix + (trees ? treeTypes[lang] + '\n' : '');
  if (lang === 'python') return support + code + '\ndef ' + signature + ':\n    ' + lines.join('\n    ');
  if (lang === 'java') code = code.replace(/\bclass\s+Solution\b/, 'static class Solution');
  return support + code + '\n' + (lang === 'java' ? 'static ' : '') + start + signature + ' {\n' + lines.join('\n') + '\n}';
}
module.exports = { adaptMethod };
