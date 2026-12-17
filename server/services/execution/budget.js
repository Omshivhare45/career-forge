const { ExecutionError } = require('./verdictMapper');
const { randomUUID } = require('node:crypto');

function setting(name, fallback, ceiling) {
  const value = Number(process.env[name] ?? fallback);
  if (!Number.isSafeInteger(value) || value < 1 || value > ceiling) {
    throw new Error('Invalid execution setting: ' + name);
  }
  return value;
}

function limits() {
  return {
    monthly: setting('EXECUTION_MONTHLY_LIMIT', 95000, 100000),
    minute: setting('EXECUTION_RUNS_PER_MINUTE', 55, 60),
    concurrency: setting('EXECUTION_CONCURRENCY', 4, 4),
    perUser: setting('EXECUTION_USER_RUNS_PER_MINUTE', 32, 60),
    cooldown: setting('CONTEST_COOLDOWN_SECONDS', 10, 3600) * 1000,
    capacity: setting('EXECUTION_QUEUE_SIZE', 100, 500)
  };
}

// The account ledger is a single compare-and-swap document. All instances share
// the same rolling window and weighted leases, including across UTC midnight.
function reserve(current, now, owner, count, config) {
  const month = new Date(now).toISOString().slice(0,7);
  const runs = current.month === month ? current.runs : 0;
  if (runs + count > config.monthly) throw new ExecutionError(429, 'Monthly execution limit reached.');
  const recent = current.recent.filter(item => item.at > now - 60000);
  const slots = current.slots.filter(item => item.until > now);
  const sum = rows => rows.reduce((n,item) => n + item.count, 0);
  if (current.blockedUntil > now || sum(slots) + count > config.concurrency ||
      sum(recent) + count > config.minute ||
      sum(recent.filter(row => row.owner === owner)) + count > config.perUser) return null;
  const lease = randomUUID();
  return { lease, month, runs: runs + count,
    recent: [...recent, { at: now, owner, count }],
    slots: [...slots, { lease, count, until: now + 120000 }] };
}

function budget(collection, config) {
  const _id = 'onlinecompiler';
  async function init() {
    await collection.updateOne({ _id }, { $setOnInsert: {
      version: 0, runs: 0, slots: [], recent: [], blockedUntil: 0
    } }, { upsert: true });
  }
  async function acquire(owner, count) {
    const current = await collection.findOne({ _id });
    const next = reserve(current, Date.now(), owner, count, config);
    if (!next) return null;
    const { lease, ...changes } = next;
    const updated = await collection.updateOne({ _id, version: current.version },
      { $set: changes, $inc: { version: 1 } });
    return updated.modifiedCount ? lease : null;
  }
  async function release(lease, blockedUntil = 0, uncertain = false) {
    // Ambiguous timeouts might still have a running sandbox. Let its slot expire.
    await collection.updateOne({ _id }, { $inc: { version: 1 }, $max: { blockedUntil },
      ...(uncertain ? {} : { $pull: { slots: { lease } } }) });
  }
  return { init, acquire, release };
}

module.exports = { budget, limits, reserve };
