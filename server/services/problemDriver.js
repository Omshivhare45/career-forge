// The problem judge compares stdout. Keep its stdin/stdout driver outside Monaco.
function legacyDriver(language, code) {
  switch (language) {
    case 'python':
      return code + '\n\nimport sys\nsys.stdout.write(str(solve(sys.stdin.read())))\n';
    case 'javascript':
      return code + '\n\nprocess.stdout.write(String(solve(require("fs").readFileSync(0, "utf8"))));\n';
    case 'cpp':
      return '#include <bits/stdc++.h>\nusing namespace std;\n' + code +
        '\nint main() {\n    string input{istreambuf_iterator<char>(cin), istreambuf_iterator<char>()};\n    cout << solve(input);\n}\n';
    case 'java':
      return 'import java.io.*;\nimport java.util.*;\nimport java.nio.charset.StandardCharsets;\npublic class Main {\n' + code +
        '\npublic static void main(String[] args) throws Exception {\n' +
        '    String input = new String(System.in.readAllBytes(), StandardCharsets.UTF_8);\n' +
        '    System.out.print(solve(input));\n}\n}\n';
    default:
      throw new Error('Unsupported solution language');
  }
}

const contracts = {
  'maximum-subarray': { name:'maxSubArray', returnType:'int' },
  'third-maximum-number': { name:'thirdMax', returnType:'int' },
  'two-sum': { name:'twoSum', returnType:'int[]' }
};

function contractFor(problem) {
  const key = problem.driverKey || problem.slug;
  if (!Object.hasOwn(contracts, key)) return null;
  const parameters = [{ name:'nums', type:'int[]' }];
  if (key === 'two-sum') parameters.push({ name:'target', type:'int' });
  return { ...contracts[key], parameters, comparison:'trim', driverKey:key };
}

function publicProblem(problem) {
  const contract = contractFor(problem);
  if (!contract) return problem;
  const { name, parameters, returnType } = contract;
  const names = parameters.map(p => p.name).join(', ');
  const suffix = parameters.length > 1 ? ', int target' : '';
  const signatures = {
    cpp: (returnType === 'int' ? 'int' : 'vector<int>') + ' ' + name + '(vector<int>& nums' + suffix + ')',
    java: 'public ' + returnType + ' ' + name + '(int[] nums' + suffix + ')',
    python: 'def ' + name + '(self, ' + names + ')',
    javascript: 'function ' + name + '(' + names + ')'
  };
  const starterCode = {
    cpp: 'class Solution {\npublic:\n    ' + signatures.cpp + ' {\n        \n    }\n};\n',
    java: 'class Solution {\n    ' + signatures.java + ' {\n        \n    }\n}\n',
    python: 'class Solution:\n    ' + signatures.python + ':\n        pass\n',
    javascript: signatures.javascript + ' {\n    \n}\n'
  };
  const data = { ...problem, contract, starterCode, functionSignature: signatures };
  if (name === 'maxSubArray') {
    data.description = 'Given an integer array nums, find the contiguous subarray with the largest sum and return its sum.';
  }
  return data;
}

// Stored fixtures use a length prefix followed by the array and optional target.
function solutionDriver(lang, code, contract) {
  if (!contract) return legacyDriver(lang, code);
  const pair = contract.returnType === 'int[]';
  const name = contract.name;
  const receiver = contract.freeFunction ? '' : {cpp:'Solution().', java:'new Solution().', python:'Solution().', javascript:''}[lang];
  if (lang === 'cpp') return [
    '#include <bits/stdc++.h>', 'using namespace std;', code,
    'int main(){ int n; cin >> n; vector<int> nums(n); for(int& x:nums) cin >> x;',
    pair ? 'int target; cin >> target; auto result=' + receiver + name + '(nums,target); for(int x:result) cout << x << " ";'
      : 'cout << ' + receiver + name + '(nums);', '}'
  ].join('\n');
  if (lang === 'java') return [
    'import java.util.*;', 'import java.io.*;',
    contract.freeFunction ? 'public class Main {\n' + code : code + '\npublic class Main {',
    'public static void main(String[] args) throws Exception {',
    'StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));',
    'in.nextToken(); int[] nums=new int[(int)in.nval]; for(int i=0;i<nums.length;i++){ in.nextToken(); nums[i]=(int)in.nval; }',
    pair ? 'in.nextToken(); int[] result=' + receiver + name + '(nums,(int)in.nval); for(int x:result) System.out.print(x+" ");'
      : 'System.out.print(' + receiver + name + '(nums));', '}}'
  ].join('\n');
  if (lang === 'python') return [
    'from typing import *','from collections import *','import sys',code,
    '_items = list(map(int,sys.stdin.buffer.read().split()))',
    '_answer = ' + receiver + name + '(_items[1:1+_items[0]]' + (pair ? ',_items[-1]' : '') + ')',
    pair ? 'print(*_answer)' : 'print(_answer)'
  ].join('\n');
  return [code, '{', "const items = require('fs').readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);",
    'const answer = ' + name + '(items.slice(1,1+items[0])' + (pair ? ',items.at(-1)' : '') + ');',
    pair ? "console.log(answer.join(' '));" : 'console.log(answer);', '}'].join('\n');
}

function normalizeInput(input, contract) {
  if (!contract) return input;
  const lines = input.trim().split(/\r?\n/);
  const pair = contract.parameters.length === 2;
  let values, target;
  if (input.trim().startsWith('[')) {
    values = JSON.parse(lines[0]);
    if (lines.length !== contract.parameters.length) throw Error();
    target = Number(lines[1]);
  } else {
    const numbers = input.trim().split(/\s+/).map(Number);
    const n = numbers.shift();
    if (pair) target = numbers.pop();
    if (numbers.length !== n) throw Error();
    values = numbers;
  }
  const valid = x => Number.isInteger(x) && x >= -2147483648 && x <= 2147483647;
  if (!Array.isArray(values) || !values.length || !values.every(valid) || (pair && !valid(target))) throw Error();
  return values.length + '\n' + values.join(' ') + (pair ? '\n' + target : '');
}

function maximumStress(source, timeLimit, memoryLimit) {
  const nums = Array.from({length:100000}, (_, i) => (i * 7919 % 19999) - 9998);
  let best = -Infinity, ending = 0;
  for (const value of nums) {
    ending = Math.max(value, ending + value);
    best = Math.max(ending, best);
  }
  return { source, native:true, hidden:true, input:nums.length + '\n' + nums.join(' '),
    expected:String(best), timeLimit, memoryLimit };
}

module.exports = { contractFor, publicProblem, legacyDriver, solutionDriver, normalizeInput, maximumStress };
