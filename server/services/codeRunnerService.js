const { defaultTimeSeconds, nativeMemoryMB } = require('./execution/onlineCompiler');
const { contractFor, solutionDriver, legacyDriver, normalizeInput, maximumStress } = require('./problemDriver');
const { languages } = require('./execution/languageMapping');
const Problem = require('../models/Problem');
const Submission = require('../models/Submission');
const SheetAttempt = require('../models/SheetAttempt');
const contest = require('../shared/striver/contest.json');
const { sheetTasks } = require('./sheetJudge');
const { buildForCase } = require('./codeHarnessService');
const { normalizeLanguage } = require('./execution/languageMapping');
const { labels, ExecutionError, unavailable } = require('./execution/verdictMapper');
const { updateAfterSubmission } = require('./progressService');

function check(condition, message = 'Invalid execution request.') {
  if (!condition) throw new ExecutionError(400, message);
}

function text(value, limit = 65536) {
  check(typeof value === 'string' && Buffer.byteLength(value) <= limit, 'Invalid or oversized code or input.');
  return value;
}

function validate(kind, body) {
  check(body && typeof body === 'object' && !Array.isArray(body));
  const language = normalizeLanguage(body.language);
  check(language, 'Choose C++, Java, Python or JavaScript.');
  const code = text(body.code, 100000);
  check(code.trim(), 'Source code is required.');
  const spec = { kind, language, code };
  if (kind === 'sheet' || kind === 'preview') {
    check(typeof body.problem === 'string' && /^a2z-\d{1,8}$/.test(body.problem));
    spec.problem = body.problem;
    if (body.mode === 'function') spec.mode = 'function';
    if (kind === 'preview' && body.customInput != null) spec.custom = text(body.customInput,8192).trim();
    if (body.contest !== undefined) {
      check(kind === 'sheet' && body.contest === contest.id && contest.problems.includes(body.problem), 'Invalid contest problem.');
      spec.contest = contest.id;
    }
  } else if (kind === 'execute') {
    spec.custom = text(body.stdin ?? '');
  } else if (kind === 'judge') {
    check(typeof body.functionName === 'string' && /^[A-Za-z_$][\w$]{0,127}$/.test(body.functionName));
    spec.functionName = body.functionName;
    if (body.customInput != null) spec.custom = text(body.customInput);
    else {
      check(Array.isArray(body.testCases) && body.testCases.length > 0 && body.testCases.length <= 32);
      spec.tests = body.testCases.map(row => ({
        input: text(row?.input ?? '', 8192), expected: text(row?.expectedOutput ?? row?.expected, 8192)
      }));
    }
  } else {
    check(['run','submit','reference'].includes(kind) && typeof body.problemId === 'string' && /^[a-f\d]{24}$/i.test(body.problemId));
    spec.problemId = body.problemId;
    if (kind !== 'reference' && ['function','legacy'].includes(body.mode)) spec.mode = body.mode;
    if (kind === 'run' && body.customInput != null) spec.custom = text(body.customInput);
  }
  return spec;
}

async function prepare(spec, user, received) {
  const { language, code, custom, kind } = spec;
  let tasks;
  const meta = {};
  if (spec.problem) {
    if (spec.contest && !await require('../controllers/contestController').canSubmit(user._id, received)) {
      throw new ExecutionError(403, 'Register and submit during the contest.');
    }
    tasks = await sheetTasks(spec.problem, language, code, kind === 'preview', spec.mode, custom);
  } else if (kind === 'judge') {
    meta.harnessed = true;
    tasks = (spec.tests || [{ input: custom }]).map(test => {
      const { program, harnessed, reason } = buildForCase(language, code, spec.functionName, test.input);
      if (!harnessed) {
        meta.harnessed = false;
        meta.harnessNote = reason;
      }
      return { source: program.source, input: harnessed ? '' : test.input, display: test.input,
        expected: test.expected, hidden: false };
    });
  } else if (spec.problemId) {
    const filter = { _id: spec.problemId };
    if (user.role !== 'admin') filter.isPublished = true;
    const problem = await Problem.findOne(filter).lean();
    if (!problem) throw new ExecutionError(404, 'Problem not found.');
    check(problem.problemType === 'Coding', 'Select a coding problem.');
    meta.memoryLimit = problem.memoryLimitMB ?? 512;
    meta.timeLimit = problem.timeLimitSeconds ?? 2;
    meta.problem = { _id: problem._id, domain: problem.domain, topic: problem.topic,
      title: problem.title, difficulty: problem.difficulty };
    if (kind === 'submit' && problem.isPublished) {
      const { assign, dateKey } = require('./potd.service');
      const daily = await assign(dateKey(received));
      meta.dailyChallenge = Boolean(daily && daily.problemId.equals(problem._id));
    }
    const contract = contractFor(problem);
    const lang = languages[language].key;
    const source = spec.mode === 'function' ? solutionDriver(lang, code, contract)
      : spec.mode === 'legacy' ? legacyDriver(lang, code) : code;
    if (custom !== undefined) {
      let input;
      try { input = normalizeInput(custom, contract); }
      catch { throw new ExecutionError(400, 'Enter the array as JSON and each additional argument on a new line.'); }
      tasks = [{ source, input, hidden:false, memoryLimit:meta.memoryLimit, timeLimit:meta.timeLimit }];
    }
    const group = (rows, hidden) => (rows || []).map(row => ({
      memoryLimit: meta.memoryLimit, timeLimit: problem.timeLimitSeconds ?? 2, native: true, source, input: text(row.input ?? ''), expected: text(row.expectedOutput), hidden
    }));
    if (custom === undefined) tasks = [
      ...group(problem.visibleTestCases, false),
      ...(kind !== 'run' ? group(problem.hiddenTestCases, true) : [])
    ];
    if (kind !== 'run' && contract?.name === 'maxSubArray') {
      tasks.push(maximumStress(source, meta.timeLimit, meta.memoryLimit));
    }
  }
  if (custom !== undefined && !tasks) tasks = [{ source: code, input: custom, hidden: false, memoryLimit: meta.memoryLimit, timeLimit: meta.timeLimit }];
  check(tasks?.length && tasks.length <= 128, 'This problem needs between 1 and 128 tests.');
  for (const task of tasks) text(task.source, 100000);
  check(Buffer.byteLength(JSON.stringify(tasks)) <= 6000000, 'Test suite exceeds the execution size limit.');
  return { spec, tasks, meta };
}

const trim = str => str.replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').trimEnd();

async function evaluate(spec, task, run) {
  let { verdict, stdout = '', stderr = '', compile_output = '', runtime = '', memory = '' } = run;
  if (!['AC','WA','CE','RTE','OLE','MLE','TLE'].includes(verdict)) throw unavailable();
  if (verdict === 'AC' && !task.native && task.expected != null) {
    const matched = spec.problem
      ? (await import('../shared/striver/matchesSample.mjs')).matchesSample(stdout, task.expected, spec.problem, task.validatorInput)
      : trim(stdout) === trim(task.expected);
    if (!matched) verdict = 'WA';
  }
  const result = { verdict, status: labels[verdict], passed: verdict === 'AC' };
  if (task.hidden) return { ...result, hidden: true };
  return { ...result, actualOutput: stdout, input: task.display ?? task.input,
    expectedOutput: task.expected, stderr, compile_output, runtime, memory };
}

function summarize(job) {
  const { results, spec, tasks, meta } = job;
  if (results.length > tasks.length || results.some(row => row.passed !== (row.verdict === 'AC') || !labels[row.verdict])) throw unavailable();
  const failed = results.find(row => !['AC','WA'].includes(row.verdict)) || results.find(row => !row.passed);
  if (!tasks.length || (!failed && results.length !== tasks.length)) throw unavailable();
  const verdict = failed?.verdict || 'AC';
  const visible = results.filter(r => !r.hidden);
  const times = visible.map(r => parseFloat(r.runtime)).filter(Number.isFinite);
  const peaks = visible.map(r => parseFloat(r.memory)).filter(Number.isFinite);
  const summary = { language: spec.language, hiddenFailure: Boolean(failed?.hidden),
    status: labels[verdict], verdict, passedCount: results.filter(r => r.passed).length,
    totalCount: tasks.length, runtime: times.length ? times.reduce((a,b) => a+b,0).toFixed(3) + 's' : '',
    memory: peaks.length ? Math.max(...peaks) + ' KB' : '' };
  if (spec.problem) {
    const privateTask = tasks.find(task => task.hidden && task.native);
    return { ...summary, verdictLabel: labels[verdict],
      timeLimitSeconds: tasks[0].timeLimit ?? defaultTimeSeconds,
      privateTimeLimitSeconds: privateTask?.timeLimit,
      privateMemoryLimitMB: privateTask && (privateTask.memoryLimit ?? nativeMemoryMB),
      status: verdict === 'AC' ? 'solved' : 'attempted',
      hiddenCount: tasks.filter(t => t.hidden).length,
      results: visible.map(r => ({ passed: r.passed, actual: r.actualOutput,
        error: r.passed || r.verdict === 'WA' ? '' : r.compile_output || r.stderr || r.status,
        verdict: r.verdict, runtime: r.runtime, memory: r.memory })) };
  }
  if (spec.kind === 'submit') {
    const failure = visible.find(r => !r.passed);
    return { success: true, data: { ...summary, submissionId: job._id, submittedAt: job.received,
      memoryLimitMB: meta?.memoryLimit ?? 512, timeLimitSeconds: meta?.timeLimit ?? 2, hiddenCount: tasks.filter(t => t.hidden).length, testCaseResults: visible,
      passedTestCases: summary.passedCount, totalTestCases: tasks.length, failedTestCase: failure || null } };
  }
  return { success: true, data: {
    ...summary, harnessed: meta.harnessed, harnessNote: meta.harnessNote, mode: spec.custom != null ? 'run' : 'judge',
    stdout: visible.map(r => r.actualOutput).join('\n'),
    stderr: visible.find(r => r.stderr)?.stderr || '',
    compile_output: visible.find(r => r.compile_output)?.compile_output || '',
    executionStatus: ['AC','WA'].includes(verdict) ? null : summary.status,
    testCaseResults: visible
  } };
}

async function record(job, response) {
  const { spec, owner: user, received, _id } = job;
  const { language, code } = spec;
  if (spec.kind === 'sheet') {
    await SheetAttempt.updateOne({ _id }, { $setOnInsert: {
      user, contest: spec.contest, problem: spec.problem, language, code, status: response.status,
      verdict: response.verdict, createdAt: received, updatedAt: new Date(), day: received.toISOString().slice(0,10)
    } }, { upsert: true, timestamps: false });
  } else if (spec.kind === 'submit') {
    const { problem } = job.meta;
    const { status, passedTestCases, totalTestCases, runtime, memory } = response.data;
    const submission = await Submission.create({ _id, user, problem: problem._id, domain: problem.domain, topic: problem.topic,
      language, code, status, passedTestCases, totalTestCases, runtime, memory, submittedAt: received,
      ...(job.meta.dailyChallenge && status === 'Accepted' && { pendingDailyReward: true }) });
    await Promise.all([status === 'Accepted' && updateAfterSubmission({ userId: user, problem, status }), submission.pendingDailyReward && require('./potd.service').settle(submission)]);
  }
}

module.exports = { validate, prepare, evaluate, summarize, record };
