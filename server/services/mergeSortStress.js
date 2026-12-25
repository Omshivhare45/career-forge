const { languages } = require('./execution/languageMapping');

// Each ASCII byte represents one integer in [1, 26]. Ordered run lengths
// represent the complete returned array without exceeding the output quota.
const drivers = {
  javascript: (code, entry) => code + `
const input = require('fs').readFileSync(0);
const answer = ${entry}(Array.from(input, b => b - 64));
const counts = new Array(26).fill(0);
let previous = 0, valid = Array.isArray(answer) && answer.length === input.length;
if (valid) for (const n of answer) {
  if (!Number.isInteger(n) || n < 1 || n > 26 || n < previous) { valid = false; break; }
  counts[n - 1]++; previous = n;
}
console.log(valid ? counts.join(',') : 'invalid');`,
  python: (code, entry) => code + `
import sys
_data = sys.stdin.buffer.readline().rstrip(b'\\r\\n')
_answer = ${entry}([x-64 for x in _data])
_counts = [0]*26
_previous = 0
_valid = isinstance(_answer, (list, tuple)) and len(_answer) == len(_data)
if _valid:
    for _n in _answer:
        if type(_n) != int or not 1 <= _n <= 26 or _n < _previous:
            _valid = False
            break
        _counts[_n-1] += 1
        _previous = _n
print(','.join(map(str,_counts)) if _valid else 'invalid')`,
  cpp: (code, entry) => '#include <bits/stdc++.h>\nusing namespace std;\n' + code + `
int main() {
  string input; cin >> input;
  vector<int> values; values.reserve(input.size());
  for (char c : input) values.push_back(c-64);
  auto answer = ${entry}(values);
  array<int,26> counts{}; int previous=0;
  if (answer.size()!=input.size()) { cout<<"invalid"; return 0; }
  for (int n : answer) {
    if(n<1 || n>26 || n<previous){cout<<"invalid"; return 0;}
    ++counts[n-1]; previous=n;
  }
  for(int i=0;i<26;++i) cout<<(i?",":"")<<counts[i];
}`,
  java: (code, entry) => 'import java.util.*;\nimport java.io.*;\npublic class Main {\n' + code + `
public static void main(String[] args) throws Exception {
  String input = new BufferedReader(new InputStreamReader(System.in)).readLine();
  int[] values = new int[input.length()];
  for(int i=0;i<values.length;i++) values[i]=input.charAt(i)-64;
  int[] answer=${entry}(values), counts=new int[26];
  if(answer==null || answer.length!=values.length){System.out.print("invalid");return;}
  int previous=0;
  for(int n:answer){
    if(n<1 || n>26 || n<previous){System.out.print("invalid");return;}
    counts[n-1]++; previous=n;
  }
  StringJoiner result=new StringJoiner(",");
  for(int n:counts) result.add(Integer.toString(n));
  System.out.print(result);
}}`
};

let fixtures;
function stressTasks(language, code, entry = 'solveMergeSorting') {
  if (!fixtures) fixtures = ['reverse','random','sorted','duplicates','maximum'].map((kind, index) => {
    const size = kind === 'maximum' ? 1000000 : 100000;
    const values = new Uint8Array(size);
    let seed = 1729 + index;
    for (let i=0; i<size; i++) {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      const rank = Math.floor(i*26/size);
      values[i] = kind === 'reverse' ? 90-rank : kind === 'sorted' ? 65+rank :
        65 + ((seed >>> 8) % (kind === 'duplicates' ? 3 : 26));
    }
    const sorted = values.slice().sort();
    const counts = new Array(26).fill(0);
    for (const byte of sorted) counts[byte-65]++;
    return {input:Buffer.from(values).toString('ascii'), expected:counts.join(','), hidden:true, native:true};
  });
  const source = drivers[languages[language].key](code, entry);
  if (entry !== 'solveMergeSorting') {
    const timeLimit = language === 'C++' ? 1 : 2;
    return fixtures.slice(0,4).map(row => ({...row, source, timeLimit}));
  }
  return fixtures.map(row => ({...row, source, timeLimit: language === 'Python' ? 8 : 3}));
}
module.exports = { stressTasks };
