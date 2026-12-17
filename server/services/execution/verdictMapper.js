const labels = {
  AC: 'Accepted', WA: 'Wrong Answer', TLE: 'Time Limit Exceeded', MLE: 'Memory Limit Exceeded',
  CE: 'Compilation Error', RE: 'Runtime Error', IE: 'Internal Error', Queued: 'Queued', Processing: 'Processing'
};

function compatible(result) {
  const id = result.status?.id;
  if (id === 12 && (result.exit_signal === 9 || result.exit_code === 137)) return 'MLE';
  if (id === 3 && /truncat|cut short|output limit/i.test(result.message || '')) return 'RE';
  if ([7,8,9,10,11,12,14].includes(id)) return 'RE';
  return ({ 1: 'Queued', 2: 'Processing', 3: 'AC', 4: 'WA', 5: 'TLE', 6: 'CE' })[id] || 'IE';
}

const native = new Map([
  ['accepted','AC'], ['wrong_answer','WA'], ['time_limit_exceeded','TLE'],
  ['memory_limit_exceeded','MLE'], ['compilation_error','CE'],
  ['runtime_error','RE'], ['output_limit_exceeded','RE']
]);

class ExecutionError extends Error {
  constructor(status, message, retryAfter = 0) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}
const unavailable = () => new ExecutionError(503, 'Execution unavailable. Please try again later.');
module.exports = { compatible, native, labels, ExecutionError, unavailable };
