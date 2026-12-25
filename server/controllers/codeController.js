const { setTimeout: sleep } = require('node:timers/promises');
const { queue, terminal } = require('../services/execution/queue');
const { ExecutionError, unavailable } = require('../services/execution/verdictMapper');
const { languages } = require('../services/execution/languageMapping');
const SheetAttempt = require('../models/SheetAttempt');

function handle(action) {
  return async (req, res) => {
    res.set('Cache-Control', 'private, no-store');
    try { await action(req, res); }
    catch (error) {
      const safe = error instanceof ExecutionError ? error : unavailable();
      res.status(safe.status).json({ success: false, message: safe.message, verdict: 'IE' });
    }
  };
}

async function reply(req, res, job, wait) {
  const until = Date.now() + wait;
  const initial = job?.progress?.passedCount;
  while (job && !terminal.has(job.state) && Date.now() < until && !res.destroyed) {
    await sleep(600);
    job = await queue().find(req.user._id, job._id);
    if (req.query.progress === '1' && job?.progress?.passedCount !== initial) break;
  }
  if (res.destroyed) return;
  if (!job) throw new ExecutionError(404, 'Execution not found.');
  if (job.failure) throw new ExecutionError(job.failure.status, job.failure.message);
  if (job.state === 'done') {
    const status = ['solved','attempted'].includes(job.response.status) && job.kind === 'sheet' ? 201 : 200;
    return res.status(status).json(job.response);
  }
  const phase = { queued: 'Queued', claimed: 'Queued', sending: 'Running', recording: 'Evaluating' }[job.state];
  res.status(202).json({ phase, progress: job.progress, executionId: job._id, status: job.state === 'queued' ? 'Queued' : 'Processing' });
}

const submit = kind => handle(async (req, res) => {
  const job = await queue().enqueue(req.user, kind, req.body, req.executionReceived || new Date());
  await reply(req, res, job, req.get('Prefer') === 'respond-async' ? 0 : 25000);
});

exports.reference = submit('reference');
exports.run = submit('run');
exports.submit = submit('submit');
exports.judge = submit('judge');
exports.execute = submit('execute');
exports.sheet = submit('sheet');
exports.preview = submit('preview');
exports.result = handle(async (req, res) => {
  await reply(req, res, await queue().find(req.user._id, req.params.id), 10000);
});
exports.status = handle(async (req, res) => {
  const data = { configured: queue().configured, provider: 'OnlineCompiler.io' };
  if (req.user.role === 'admin') data.usage = await queue().usage();
  res.json({ success: true, data, supportedLanguages: Object.keys(languages) });
});
exports.history = handle(async (req, res) => {
  const rows = await SheetAttempt.find({ user: req.user._id })
    .sort({ createdAt: -1 }).select('problem contest language verdict status createdAt').limit(100).lean();
  res.json({ success: true, data: rows });
});
