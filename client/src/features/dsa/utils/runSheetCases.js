import { matchesSample } from '../../../../../server/shared/striver/matchesSample.mjs';
export { matchesSample };

export async function runSheetCases(execute, program, cases, problemId) {
  const results = [];
  for (const sample of cases) {
    const response = await execute({ ...program, stdin: sample.input });
    const data = response.data.data;
    const error = data.compile_output || data.stderr || data.executionStatus;
    results.push({
      actual: data.stdout || '',
      error,
      passed: !error && matchesSample(data.stdout || '', sample.expected, problemId)
    });
    if (data.compile_output || data.executionStatus === 'Compilation Error') break;
  }
  return results;
}
