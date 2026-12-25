const { ObjectId } = require('mongoose').mongo;
const { createHash, randomUUID, randomInt } = require('node:crypto');
const { budget, limits } = require('./budget');
const { ExecutionError, unavailable } = require('./verdictMapper');
const runner = require('../codeRunnerService');
const onlineCompiler = require('./onlineCompiler');

const publicFields = { progress: 1, kind: 1, _id: 1, state: 1, response: 1, failure: 1, received: 1 };
const terminal = new Set(['done','failed']);
const retention = 24 * 3600000;

function createQueue(db, provider = onlineCompiler.createProvider(), config = limits()) {
  const jobs = db.collection('executionJobs');
  const ledger = db.collection('executionUsage');
  const credits = budget(ledger, config);
  const batch = Math.min(config.minute, config.perUser, config.concurrency);
  async function init() {
    await Promise.all([
      credits.init(),
      jobs.createIndex({ active: 1 }, { sparse: true, unique: true }),
      jobs.createIndex({ queueSlot: 1 }, { sparse: true, unique: true }),
      jobs.createIndex({ state: 1, ready: 1, _id: 1 }),
      jobs.createIndex({ state: 1, until: 1 }),
      jobs.createIndex({ owner: 1, received: -1 }),
      jobs.createIndex({ expires: 1 }, { expireAfterSeconds: 0 })
    ]);
  }

  async function find(owner, id) {
    if (!ObjectId.isValid(id)) return null;
    return jobs.findOne({ _id: new ObjectId(id), owner }, { projection: publicFields });
  }

  async function enqueue(user, kind, body, received = new Date()) {
    const spec = runner.validate(kind, body);
    if (!provider.configured) throw new ExecutionError(503, 'Code execution is not configured.');
    const owner = user._id;
    const hash = createHash('sha256').update(JSON.stringify(spec)).digest('hex');
    const duplicate = () => jobs.findOne({ owner, hash, $or: [
      { active: owner }, { received: { $gte: new Date(received.getTime() - 3000) } }
    ] }, { projection: publicFields });
    const existing = await duplicate();
    if (existing) return existing;
    const since = new Date(received.getTime() - 60000);
    const busy = () => new ExecutionError(429, 'Execution queue busy. Wait before submitting again.');
    if (await jobs.countDocuments({ owner, received: { $gte: since } }, { limit: config.perUser }) >= config.perUser ||
        await jobs.findOne({ active: owner }, { projection: { _id: 1 } })) {
      const raced = await duplicate();
      if (raced) return raced;
      throw busy();
    }
    if (spec.contest && await jobs.findOne({ owner, contest: spec.contest,
      received: { $gt: new Date(received.getTime() - config.cooldown) } }, { projection: { _id: 1 } })) {
      throw new ExecutionError(429, 'Contest cooldown active. Wait before submitting again.');
    }
    const plan = await runner.prepare(spec, user, received);
    const progress = { passedCount: 0, totalCount: plan.tasks.length };
    const job = { ...plan, progress, _id: new ObjectId(), owner, hash, active: owner, kind,
      contest: spec.contest || null, received, ready: new Date(), state: 'queued', results: [], retries: 0 };
    // The sparse unique index bounds admission even across simultaneous workers.
    for (let attempt = 0; attempt < 12; attempt++) {
      const used = new Set(await jobs.distinct('queueSlot', { queueSlot: { $exists: true } }));
      const free = Array.from({ length: config.capacity }, (_, i) => i).filter(i => !used.has(i));
      if (!free.length) {
        const raced = await duplicate();
        if (raced) return raced;
        throw busy();
      }
      job.queueSlot = free[randomInt(free.length)];
      try {
        await jobs.insertOne(job);
        return { _id: job._id, state: job.state, received, progress };
      } catch (err) {
        if (err.code !== 11000) throw err;
        const raced = await duplicate();
        if (raced) return raced;
        if (!err.keyPattern?.queueSlot) throw busy();
      }
    }
    throw busy();
  }

  function finish(filter, payload) {
    return jobs.updateOne(filter, {
      $set: { ...payload, expires: new Date(Date.now() + retention) },
      $unset: { progress: '', active: '', queueSlot: '', tasks: '', spec: '', results: '', meta: '', lease: '', until: '' }
    });
  }
  function fail(filter, err) {
    const safe = err instanceof ExecutionError ? err : unavailable();
    return finish(filter, { state: 'failed', failure: { status: safe.status, message: safe.message } });
  }

  async function recover() {
    const expired = { until: { $lte: new Date() } };
    // No remote request was issued for a claimed job. Completed slices are
    // checkpointed before yielding, so they are never re-executed.
    await jobs.updateMany({ state: 'claimed', ...expired }, {
      $set: { state: 'queued', ready: new Date() }, $unset: { lease: '', until: '' }
    });
    // A POST or a progress write may have succeeded before the process died.
    // Never replay an ambiguous side effect without a provider receipt.
    const stale = await jobs.find({ state: { $in: ['sending','recording'] }, ...expired },
      { projection: { lease: 1 } }).limit(100).toArray();
    for (const row of stale) await fail({ _id: row._id, lease: row.lease, ...expired });
  }

  async function step() {
    const lease = randomUUID();
    const job = await jobs.findOneAndUpdate({ state: 'queued', ready: { $lte: new Date() } }, {
      $set: { state: 'claimed', lease, until: new Date(Date.now() + 120000) }
    }, { sort: { ready: 1, _id: 1 }, returnDocument: 'after', includeResultMetadata: false });
    if (!job) return false;
    const filter = { _id: job._id, lease };
    const requeue = (delay, patch = {}) => jobs.updateOne(filter, {
      $set: { state: 'queued', ready: new Date(Date.now() + delay), ...patch },
      $unset: { lease: '', until: '' }
    });
    let slot, blockedUntil = 0, uncertain = false;
    try {
      const offset = job.results.length;
      const count = job.tasks[offset].native ? batch : 1;
      const first = job.tasks[offset];
      const tasks = [first];
      for (const next of job.tasks.slice(offset + 1, offset + count)) {
        if (!next.native || next.source !== first.source || next.timeLimit !== first.timeLimit ||
            next.memoryLimit !== first.memoryLimit) break;
        tasks.push(next);
      }
      slot = await credits.acquire(String(job.owner), tasks.length);
      if (!slot) {
        await requeue(1250);
        return false;
      }
      const sent = await jobs.updateOne({ ...filter, state: 'claimed', until: { $gt: new Date() } },
        { $set: { state: 'sending' } });
      if (!sent.modifiedCount) return false;
      let runs;
      try {
        runs = await provider.execute(job.spec.language, tasks);
      } catch (err) {
        const refused = err instanceof ExecutionError && err.retryAfter > 0;
        uncertain = !refused && err.status !== 429;
        if (!refused && err.status === 429) blockedUntil = Date.now() + 60000;
        if (refused) {
          const delay = Math.max(err.retryAfter * 1000, 1000 * 2 ** job.retries);
          blockedUntil = Date.now() + delay;
          if (job.retries < 3 && delay <= 60000) {
            await requeue(delay, { retries: job.retries + 1 });
            return true;
          }
        }
        throw err;
      }
      if (!runs.length || runs.length > tasks.length ||
          (runs.length < tasks.length && runs.at(-1).verdict !== 'CE')) throw unavailable();
      const rows = await Promise.all(runs.map((run,i) => runner.evaluate(job.spec,tasks[i],run)));
      job.results.push(...rows);
      const progress = { passedCount: job.results.filter(row => row.passed).length, totalCount: job.tasks.length };
      const stop = rows.some(row => !['AC','WA'].includes(row.verdict) ||
        (row.verdict === 'WA' && (job.kind === 'sheet' || job.kind === 'submit')));
      if (!stop && job.results.length < job.tasks.length) {
        await requeue(0, { results: job.results, progress, retries: 0 });
      } else {
        const response = runner.summarize(job);
        const commit = await jobs.updateOne({ ...filter, state: 'sending', until: { $gt: new Date() } },
          { $set: { state: 'recording', progress } });
        if (!commit.modifiedCount) return false;
        await runner.record(job, response);
        await finish(filter, { state: 'done', response });
      }
      return true;
    } catch (err) {
      await fail(filter, err);
      return false;
    } finally {
      if (slot) await credits.release(slot, blockedUntil, uncertain);
    }
  }

  function start() {
    if (!provider.configured) return;
    let inflight = 0, lastRecovery = 0, sleeping = false;
    const report = () => console.error('Execution worker database operation failed.');
    async function tick() {
      if (Date.now() - lastRecovery > 15000) {
        lastRecovery = Date.now();
        recover().catch(report);
      }
      if (sleeping || inflight >= config.concurrency) return;
      inflight++;
      try {
        if (!await step()) {
          sleeping = true;
          setTimeout(() => { sleeping = false; }, 750).unref();
        }
      } catch { report(); }
      finally { inflight--; }
    }
    return setInterval(tick, 200).unref();
  }

  async function usage() {
    const row = await ledger.findOne({ _id: 'onlinecompiler' });
    const month = new Date().toISOString().slice(0,7);
    return { month, reserved: row?.month === month ? row.runs : 0, limit: config.monthly };
  }
  return { init, start, step, enqueue, recover, find, usage, configured: provider.configured };
}

let active;
async function startQueue(db) {
  active = createQueue(db);
  await active.init();
  active.start();
}
module.exports = { createQueue, startQueue, queue: () => active, terminal };

