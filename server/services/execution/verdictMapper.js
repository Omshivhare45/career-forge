const labels = {
  AC: 'Accepted', WA: 'Wrong Answer', TLE: 'Time Limit Exceeded', MLE: 'Memory Limit Exceeded',
  CE: 'Compilation Error', RTE: 'Runtime Error', OLE: 'Output Limit Exceeded', IE: 'Internal Error', Queued: 'Queued', Processing: 'Processing'
};

function compatible(result) {
  const id = result.status?.id;
  // A kill signal alone cannot establish memory exhaustion.
  if (id === 3 && /truncat|cut short|output limit/i.test(result.message || '')) return 'OLE';
  if ([7,8,9,10,11,12,14].includes(id)) return 'RTE';
  return ({ 1: 'Queued', 2: 'Processing', 3: 'AC', 4: 'WA', 5: 'TLE', 6: 'CE' })[id] || 'IE';
}

const native = new Map([
  ['accepted','AC'], ['wrong_answer','WA'], ['time_limit_exceeded','TLE'],
  ['memory_limit_exceeded','MLE'], ['compilation_error','CE'],
  ['runtime_error','RTE'], ['output_limit_exceeded','OLE']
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
