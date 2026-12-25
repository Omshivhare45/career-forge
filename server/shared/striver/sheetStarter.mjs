import { listSignature, listStarter, listProgram, listSpec } from './linkedList.mjs';
import samples from './striverCases.json' with { type: 'json' };

function shape(values) {
  if (values.length && values.every(Array.isArray)) return { array: shape(values.flat()) };
  if (values.every(Number.isSafeInteger)) return 'int';
  if (values.every(v => typeof v === 'number')) return 'double';
  if (values.every(v => typeof v === 'string')) return 'string';
  if (values.every(v => typeof v === 'boolean')) return 'bool';
  // Heterogeneous values (including missing tree nodes) travel as JSON text.
  return 'json';
}

function nativeType(type, lang) {
  if (type.array) {
    const item = nativeType(type.array, lang);
    return lang === 'java' ? item + '[]' : 'vector<' + item + '>';
  }
  if (type === 'json' || type === 'string') return lang === 'java' ? 'String' : 'string';
  if (type === 'bool') return lang === 'java' ? 'boolean' : 'bool';
  return type;
}

function parseOutput(text) {
  try { return JSON.parse(text); } catch { return text; }
}

const simpleNames = {
  arr: 'nums', array: 'nums', arr1: 'nums1', arr2: 'nums2', mat: 'matrix',
  str: 'text', str1: 'text1', str2: 'text2', ind: 'index', val: 'value',
  sr: 'startRow', sc: 'startCol', src: 'source', dst: 'destination',
  adj: 'neighbors', wt: 'weights', bt: 'burstTimes', pat: 'pattern', expr: 'expression'
};

function fallbackName(value) {
  if (Array.isArray(value)) return value.some(Array.isArray) ? 'matrix' : 'values';
  if (typeof value === 'string') return 'text';
  return 'n';
}

function contract(problem, example, legacyNames = false) {
  const cases = samples[problem.id];
  const rows = cases.map(c => c.input.split('\n').map(line => JSON.parse(line)));
  const input = (example || '').replace(/<[^>]+>/g, ' ').split(/output/i)[0];
  const names = Array.from(input.matchAll(/\b([A-Za-z]\w*)\s*=/g), m => m[1]);
  const used = new Set();
  const args = rows[0].map((value, i) => {
    const original = names.length === rows[0].length ? names[i] : '';
    const short = original ? original[0].toLowerCase() + original.slice(1) : fallbackName(value);
    const base = simpleNames[short] || short;
    let name = base;
    for (let suffix = 2; used.has(name); suffix++) name = base + suffix;
    used.add(name);
    if (legacyNames) {
      name = original ? 'arg' + original[0].toUpperCase() + original.slice(1) + (names.indexOf(original) < i ? i : '') : 'arg' + (i + 1);
    }
    return { name, type: shape(rows.map(row => row[i])) };
  });
  const name = 'solve' + problem.title.match(/[a-z0-9]+/gi).map(w => w[0].toUpperCase() + w.slice(1)).join('');
  const pattern = problem.topic === 'Patterns';
  let result = pattern ? 'string' : shape(cases.map(c => parseOutput(c.expected)));
  let element = result;
  while (element.array) element = element.array;
  if (element === 'json') result = 'json';
  return { args, name, result, pattern };
}

export function sheetStarter(problem, lang, example, legacyNames = false, legacyReturn = legacyNames) {
  const {args, name, result, pattern} = contract(problem, example, legacyNames);
  if (problem.step === 7) return listStarter(problem, lang, name);
  const names = args.map(a => a.name).join(', ');
  if (lang === 'python') return `def ${name}(${names}):\n    pass\n`;
  if (lang === 'javascript') return `function ${name}(${names}) {\n    // Write your solution here.\n}\n`;
  const params = args.map(a => nativeType(a.type, lang) + ' ' + a.name).join(', ');
  const prefix = lang === 'java' ? 'static ' : '';
  if (pattern && !legacyReturn) {
    return `${prefix}void ${name}(${params}) {\n    // Print each row of the pattern here.\n}\n`;
  }
  const stub = lang === 'java' ? 'throw new UnsupportedOperationException();' : 'return {};';
  return `${prefix}${nativeType(result, lang)} ${name}(${params}) {\n    ${stub}\n}\n`;
}

export function parameterNames(problem, example) {
  if (problem.step === 7) return listSpec(problem).labels;
  return contract(problem, example).args.map(arg => arg.name);
}

function literal(value, type, lang) {
  if (type.array) {
    const items = value.map(v => literal(v, type.array, lang)).join(', ');
    return (lang === 'java' ? 'new ' : '') + nativeType(type, lang) + '{' + items + '}';
  }
  return JSON.stringify(type === 'json' ? JSON.stringify(value) : value);
}

const cppSupport = `#include <bits/stdc++.h>
using namespace std;
string encode(const string& s) {
    ostringstream out;
    out << quoted(s);
    return out.str();
}
string encode(bool b) { return b ? "true" : "false"; }
template<class T> string encode(T n) { ostringstream out; out << setprecision(16) << n; return out.str(); }
template<class T> string encode(const vector<T>& a) {
    string s = "[";
    for (size_t i=0; i<a.size(); ++i) s += (i ? "," : "") + encode(T(a[i]));
    return s + "]";
}`;

const javaSupport = String.raw`import java.util.*;
public class Main {
    static String encode(Object v) {
        if (v instanceof String) return "\"" + ((String)v).replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n") + "\"";
        if (v == null || !v.getClass().isArray()) return String.valueOf(v);
        StringJoiner parts = new StringJoiner(",", "[", "]");
        for (int i=0; i<java.lang.reflect.Array.getLength(v); i++)
            parts.add(encode(java.lang.reflect.Array.get(v, i)));
        return parts.toString();
    }`;

export function sheetProgram(problem, lang, code, input, example) {
  const {args, name, pattern, result} = contract(problem, example);
  const values = input.split('\n').map(line => JSON.parse(line));
  if (problem.step === 7) return listProgram(problem, lang, name, code, values, lang === 'cpp' ? cppSupport : javaSupport);
  const json = JSON.stringify(values);
  if (lang === 'python') {
    const call = name + '(*json.loads(' + JSON.stringify(json) + '))';
    if (pattern) return 'import json\n' + code + '\n_pattern_result = ' + call + '\nif _pattern_result is not None:\n    print(_pattern_result)';
    return 'import json\n' + code + '\nprint(' + (pattern ? call : 'json.dumps(' + call + ')') + ')';
  }
  if (lang === 'javascript') {
    const call = name + '(...' + json + ')';
    if (pattern) return code + '\n{ const result = ' + call + '; if (result != null) console.log(result); }';
    return code + '\nconsole.log(' + (pattern ? call : 'JSON.stringify(' + call + ')') + ');';
  }
  const call = name + '(' + values.map((v,i) => literal(v,args[i].type,lang)).join(', ') + ')';
  if (pattern) {
    if (lang === 'java') {
      return javaSupport + '\n' + code + '\nstatic void run(Runnable print) { print.run(); }\nstatic void run(java.util.function.Supplier<String> solve) { System.out.print(solve.get()); }\npublic static void main(String[] args) { run(() -> ' + call + '); }\n}';
    }
    return cppSupport + '\n' + code + '\nvoid runPattern(void (*solve)()) { solve(); }\nvoid runPattern(string (*solve)()) { cout << solve(); }\nint main() { runPattern([]() { return ' + call + '; }); }';
  }
  const output = pattern || result === 'json' ? call : 'encode(' + call + ')';
  if (lang === 'java') return javaSupport + '\n' + code + '\npublic static void main(String[] args) { System.out.print(' + output + '); }\n}';
  return cppSupport + '\n' + code + '\nint main() { cout << ' + output + '; }';
}

// The existing free-function interface remains available for saved drafts.
const signatures = {
  'a2z-27': ['threeSum','nums'],
  'a2z-28': ['fourSum','nums','target'],
  'a2z-315': ['knapsack'],
  'a2z-29': ['maxSubArray','nums'],
  'a2z-37': ['twoSum','nums','target'],
  'a2z-712': ['merge','intervals'],
  'a2z-396': ['isPalindrome','s'],
  'a2z-378': ['isPalindrome','s'],
  'a2z-627': ['reverseList','head'],
  'a2z-131': ['maxDepth','root'],
  'a2z-46': ['moveZeroes','nums']
};

export function methodSpec(problem, lang, example) {
  const {name, args, result:output, pattern} = contract(problem, example);
  const signature = signatures[problem.id];
  const method = signature?.[0] ?? (/\d/.test(name[5]) ? name : name[5].toLowerCase() + name.slice(6));
  const tree = (problem.step === 12 && ![111,110,109].includes(Number(problem.id.slice(4)))) ||
    (problem.step === 13 && !['a2z-101','a2z-96'].includes(problem.id));
  const trees = tree ? (problem.id === 'a2z-129' ? 2 : 1) : 0;
  const inplace = problem.id === 'a2z-46';
  const list = problem.step === 7 ? listSignature(problem,lang) : null;
  const typedLanguage = lang === 'java' || lang === 'cpp';
  const returnType = list?.type ?? (pattern ? 'void' : nativeType(output,lang));
  const start = typedLanguage ? returnType + ' ' : lang === 'python' ? 'def ' : 'function ';
  const original = list?.args ?? args.map(arg => typedLanguage
    ? nativeType(arg.type,lang) + ' ' + arg.name : arg.name);
  const params = original.map((param,i) => {
    const variable = signature?.[i+1] ?? (i < trees ? (trees === 1 ? 'root' : 'root' + (i+1)) : param.split(' ').at(-1));
    let type = param.slice(0,param.lastIndexOf(' ')+1).trim();
    if (i < trees) type = lang === 'cpp' ? 'TreeNode*' : 'TreeNode';
    if (lang === 'cpp' && type.startsWith('vector<')) type += '&';
    return {variable, type};
  });
  const names = params.map(p=>p.variable);
  const typed = params.map(p=>p.type + ' ' + p.variable).join(', ');
  const result = inplace ? 'void ' : start;
  const starter = {
    cpp: 'class Solution {\npublic:\n    ' + result + method + '(' + typed + ') {\n        \n    }\n};\n',
    java: 'class Solution {\n    public ' + result + method + '(' + typed + ') {\n        \n    }\n}\n',
    python: 'class Solution:\n    def ' + method + '(self' + (names.length ? ', ' + names.join(', ') : '') + '):\n        pass\n',
    javascript: 'function ' + method + '(' + names.join(', ') + ') {\n    \n}\n'
  }[lang];
  return {starter, method, name, names, original, start, trees, inplace};
}
