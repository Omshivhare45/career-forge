const catalog = require('../shared/striver/striverA2z.json');
const cases = require('../shared/striver/striverCases.json');
const { runCode } = require('./codeRunnerService');

const languages = new Map([['C++', 'cpp'], ['Java', 'java'], ['Python', 'python'], ['JavaScript', 'javascript']]);

async function judgeSheet(id, language, code, execute = runCode) {
  const problem = catalog.problems.find(row => row.id === id);
  const lang = languages.get(language);
  if (!problem || !lang) return null;
  const { sheetProgram } = await import('../shared/striver/sheetStarter.mjs');
  const { matchesSample } = await import('../shared/striver/matchesSample.mjs');
  const results = [];
  for (const sample of cases[id]) {
    const sourceCode = sheetProgram(problem, lang, code, sample.input);
    const run = await execute({ sourceCode, language, stdin: '' });
    if (!run.judgeStatusId || run.judgeStatusId === 13) throw new Error('Judge unavailable. Please retry your submission.');
    const error = run.compile_output || run.stderr || (run.judgeStatusId !== 3 && run.status);
    const actual = run.stdout || '';
    results.push({ actual, error, passed: run.judgeStatusId === 3 && !error && matchesSample(actual, sample.expected, id) });
    if (run.compile_output) break;
  }
  return { results, status: results.length === cases[id].length && results.every(result => result.passed) ? 'solved' : 'attempted' };
}

module.exports = { judgeSheet };
