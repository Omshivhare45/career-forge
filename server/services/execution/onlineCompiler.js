const axios = require('axios');
const { setTimeout: sleep } = require('node:timers/promises');
const { languages } = require('./languageMapping');
const { compatible, native, ExecutionError, unavailable } = require('./verdictMapper');

const defaultTimeSeconds = 2;
const nativeMemoryMB = 512;
const base = 'https://api.onlinecompiler.io/api';
const encode = text => Buffer.from(text).toString('base64');
function decode(text) {
  if (text == null) return '';
  if (typeof text !== 'string' || !/^[A-Za-z0-9+/=\s]*$/.test(text)) throw unavailable();
  return Buffer.from(text, 'base64').toString('utf8');
}

function metrics(data) {
  return {
    runtime: data.time != null && Number.isFinite(+data.time) ? Number(data.time) + 's' : '',
    memory: data.memory != null && Number.isFinite(+data.memory) ? Number(data.memory) + ' KB' : ''
  };
}

function createProvider({ key = process.env.ONLINECOMPILER_API_KEY?.trim(), http = axios, wait = sleep } = {}) {
  const configured = Boolean(key);
  async function request(path, data) {
    if (!configured) throw unavailable();
    const headers = path.startsWith('/judge0/') ? { 'X-Auth-Token': key } : { Authorization: key };
    try {
      const response = await http.request({
        method: data ? 'POST' : 'GET', url: base + path, headers, data,
        timeout: data ? 55000 : 5000, maxRedirects: 0, maxContentLength: 1024 * 1024
      });
      if (!response.data || typeof response.data !== 'object') throw unavailable();
      return response.data;
    } catch (err) {
      const status = err.response?.status;
      const after = Number(err.response?.headers?.['retry-after']);
      if (status === 429 || (status === 503 && after >= 0)) {
        throw new ExecutionError(status, 'Compiler capacity reached. Please retry later.',
          Number.isFinite(after) && after >= 0 ? Math.max(1, Math.ceil(after)) : 0);
      }
      // Never propagate axios errors, which retain the token and request body.
      throw unavailable();
    }
  }

  let checkedAt = 0, pending;
  async function verifyPlan() {
    if (Date.now() - checkedAt < 60000) return;
    if (!pending) pending = (async () => {
      for (let attempt = 0; ; attempt++) {
        let usage;
        try { usage = await request('/usage/'); }
        catch (err) {
          if (err.status === 429 || err.retryAfter || attempt === 2) throw err;
          await wait(300 * 2 ** attempt);
          continue;
        }
        if (usage.monthly_limit !== 100000 || usage.running_submissions !== 4 ||
            usage.submissions_per_minute !== 60 || usage.pending_submissions !== 32) {
          throw new ExecutionError(503, 'Free execution plan could not be verified.');
        }
        if (!(usage.remaining > 0)) throw new ExecutionError(429, 'Monthly execution allowance exhausted.');
        checkedAt = Date.now();
        return;
      }
    })().finally(() => { pending = null; });
    return pending;
  }

  async function execute(language, tasks) {
    await verifyPlan();
    const mapping = languages[language];
    if (tasks[0].native) {
      const data = await request('/run-tests/', {
        compiler: mapping.compiler, code: tasks[0].source, time_limit: tasks[0].timeLimit ?? defaultTimeSeconds, checker: 'trim',
        memory_limit: tasks[0].memoryLimit ?? nativeMemoryMB, stop_on_failure: false,
        tests: tasks.map(t => ({ input: t.input, expected_output: t.expected, hidden: t.hidden }))
      });
      if (!Array.isArray(data.tests) || data.total !== tasks.length || !native.has(data.verdict)) throw unavailable();
      const rows = [];
      for (const [i, task] of tasks.entries()) {
        const row = data.tests[i];
        const verdict = native.get(row?.verdict);
        if (!verdict || row.hidden !== task.hidden) throw unavailable();
        rows.push(task.hidden ? { verdict } : {
          verdict, stdout: row.output || '', stderr: row.error || '',
          compile_output: verdict === 'CE' ? data.compile_error || '' : '', ...metrics(row)
        });
        if (verdict === 'CE') break;
      }
      if (rows.every(r => r.verdict === 'AC') && (data.verdict !== 'accepted' || data.passed !== tasks.length)) throw unavailable();
      return rows;
    }

    const task = tasks[0];
    const data = await request('/judge0/submissions?wait=true&base64_encoded=true&fields=*', {
      language_id: mapping.id, source_code: encode(task.source), stdin: encode(task.input),
      ...(task.memoryLimit && { memory_limit: task.memoryLimit * 1024 }),
      cpu_time_limit: task.timeLimit ?? defaultTimeSeconds, wall_time_limit: (task.timeLimit ?? defaultTimeSeconds) + 3
    });
    const verdict = compatible({ ...data, message: decode(data.message) });
    if (['IE', 'Queued', 'Processing'].includes(verdict)) throw unavailable();
    return [{ verdict, stdout: decode(data.stdout), stderr: decode(data.stderr),
      compile_output: decode(data.compile_output), ...metrics(data) }];
  }
  return { configured, execute };
}

module.exports = { createProvider, defaultTimeSeconds, nativeMemoryMB };
