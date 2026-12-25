export const functionStarters = {
  python: 'def solve(input_text):\n    return ""\n',
  javascript: 'function solve(input) {\n  return "";\n}\n',
  cpp: 'string solve(const string& input) {\n    return "";\n}\n',
  java: 'static String solve(String input) {\n    return "";\n}\n'
};

export function functionCase(problem, row) {
  if (!problem.contract) return { input: row.input, expected: row.expectedOutput };
  const [length,...nums] = row.input.trim().split(/\s+/).map(Number);
  const input = JSON.stringify(nums.slice(0,length)) + (nums.length > length ? '\n' + nums[length] : '');
  const expected = problem.contract.returnType === 'int[]'
    ? JSON.stringify(row.expectedOutput.trim().split(/\s+/).map(Number)) : row.expectedOutput;
  return { input, expected };
}

export function publicExamples(problem) {
  if (problem.contract) return problem.visibleTestCases.slice(0,2).map(row => {
    const {input,expected} = functionCase(problem,row);
    const args = input.split('\n').map((value,i) => problem.contract.parameters[i].name + ' = ' + value);
    const explanation = problem.contract.name === 'maxSubArray' && input === '[-2,1,-3,4,-1,2,1,-5,4]'
      ? 'The subarray [4,-1,2,1] has the largest sum of 6.' : row.explanation;
    return { input:args.join(', '), output:expected, explanation };
  });
  const available = [...(problem.examples || []), ...(problem.visibleTestCases || []).map(row => ({
    input: row.input, output: row.expectedOutput, explanation: row.explanation
  }))];
  const examples = [];
  for (const row of available) {
    if (typeof row.input !== 'string' || typeof row.output !== 'string') continue;
    if (examples.some(example => example.input === row.input && example.output === row.output)) continue;
    examples.push(row);
    if (examples.length === 2) break;
  }
  return examples;
}
