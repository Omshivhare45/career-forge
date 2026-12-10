export function matchesSample(actual, expected) {
  const normalize = text => text.replace(/\r\n?/g, '\n').split('\n').map(line => line.trimEnd()).join('\n').replace(/\n+$/, '');
  try {
    return JSON.stringify(JSON.parse(actual)) === JSON.stringify(JSON.parse(expected));
  } catch {
    return normalize(actual) === normalize(expected);
  }
}

export async function runSheetCases(execute, program, cases) {
  const results = [];
  for (const sample of cases) {
    const response = await execute({ ...program, stdin: sample.input });
    const data = response.data.data;
    const error = data.compile_output || data.stderr || data.executionStatus;
    results.push({
      actual: data.stdout || '',
      error,
      passed: !error && matchesSample(data.stdout || '', sample.expected)
    });
    if (data.compile_output || data.executionStatus === 'Compilation Error') break;
  }
  return results;
}
