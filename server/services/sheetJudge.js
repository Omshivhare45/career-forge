const catalog = require('../shared/striver/striverA2z.json');
const cases = require('../shared/striver/striverCases.json');
const { languages } = require('./execution/languageMapping');
const { ExecutionError } = require('./execution/verdictMapper');

// Private regression cases are outside the directory shared with Vite.
// Add new contests here or load their versioned fixtures from MongoDB.
function parentheses(n) {
  const rows = [];
  function build(prefix, left, right) {
    if (!right) rows.push(prefix);
    if (left) build(prefix + '(', left - 1, right);
    if (right > left) build(prefix + ')', left, right - 1);
  }
  build('', n, n);
  return rows;
}

const privateCases = new Map([
  ['a2z-42', [[ [Array(37).fill(1).concat(0, 1, 1)] , 37 ]]],
  ['a2z-400', [[['abcbcaab', 'bccbaaac'], false]]],
  ['a2z-29', [[[[4,-6,7,-2,8,-14,9]], 13]]],
  ['a2z-87', [[[[51,60,72,83,2,7,18,29,33], 29], 7]]],
  ['a2z-876', [[[6], parentheses(6)]]]
]);

async function sheetTasks(id, language, code, visibleOnly, mode, custom) {
  const problem = catalog.problems.find(row => row.id === id);
  if (!problem) throw new ExecutionError(400, 'Unknown sheet problem.');
  const { sheetProgram, methodSpec } = await import('../shared/striver/sheetStarter.mjs');
  const lang = languages[language].key;
  const spec = methodSpec(problem,lang);
  const adapt = input => mode === 'function' ? require('./sheetMethod').adaptMethod(spec,lang,code,input) : code;
  if (custom !== undefined) {
    if (!visibleOnly || custom.split('\n').length !== cases[id][0].input.split('\n').length) {
      throw new ExecutionError(400,'Enter one JSON value per parameter.');
    }
    try { custom.split('\n').forEach(line => JSON.parse(line)); }
    catch { throw new ExecutionError(400,'Enter one JSON value per parameter.'); }
  }
  const tests = custom !== undefined ? [{input:custom,hidden:false}] : cases[id].map(sample => ({ ...sample, hidden: false }));
  if (!visibleOnly) {
    for (const [args, answer] of privateCases.get(id) || []) {
      tests.push({ input: args.map(value => JSON.stringify(value)).join('\n'), expected: JSON.stringify(answer), hidden: true });
    }
  }
  if (!visibleOnly) tests.push(...require('./judgeFixtures').generated(id,tests));
  const tasks = tests.map(test => {
    try {
      const source = sheetProgram(problem, lang, adapt(test.input), test.input);
      return { source, input:'', expected:test.expected, hidden:test.hidden, validatorInput: ['a2z-502','a2z-75','a2z-65'].includes(id) ? test.input : undefined };
    } catch (error) {
      if (custom !== undefined) throw new ExecutionError(400,'Check the argument types and node structure.');
      throw error;
    }
  });
  if (['a2z-945','a2z-946','a2z-574'].includes(id) && !visibleOnly) {
    tasks.push(...require('./mergeSortStress').stressTasks(language, adapt(''), spec.name));
  }
  if (id === 'a2z-29' && !visibleOnly) {
    const { maximumStress, solutionDriver } = require('./problemDriver');
    const source = solutionDriver(lang, adapt(''), {name:spec.name,returnType:'int',freeFunction:true});
    tasks.push(maximumStress(source,2,512));
  }
  return tasks;
}

module.exports = { sheetTasks };
