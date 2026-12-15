// Deterministic burst simulation. Does not read credentials or send any code.
const { reserve, limits } = require('../services/execution/budget');
const { problems } = require('../shared/striver/contest.json');
const { sheetTasks } = require('../services/sheetJudge');

function simulate(sizes, users, latency, config) {
  const queue = Array.from({ length: users }, (_, id) => ({ id, remaining: sizes[id % sizes.length] }));
  let now = Date.UTC(2026,0,1), start = now;
  let ledger = { recent: [], slots: [], runs: 0 };
  const active = [], finished = [];
  while (finished.length < users) {
    while (active[0]?.end <= now) {
      const { job, lease } = active.shift();
      ledger.slots = ledger.slots.filter(item => item.lease !== lease);
      if (--job.remaining) queue.push(job);
      else finished.push((now - start) / 1000);
    }
    if (queue.length) {
      const next = reserve(ledger, now, String(queue[0].id), 1, config);
      if (next) {
        ledger = next;
        active.push({ job: queue.shift(), lease: ledger.lease, end: now + latency });
      }
    }
    now += 200;
  }
  return { users, latencyMs: latency, runs: ledger.runs, medianSeconds: finished[Math.ceil(users/2)-1],
    p95Seconds: finished[Math.ceil(users*.95)-1], lastSeconds: finished.at(-1) };
}

async function main() {
  const sizes = await Promise.all(problems.map(async id => (await sheetTasks(id, 'Python', 'pass', false)).length));
  console.log('Required cases per contest problem', sizes);
  for (const latency of [1000,5000]) {
    for (const users of [5,10,50,100]) console.log(JSON.stringify(simulate(sizes,users,latency,limits())));
  }
}

if (require.main === module) main().catch(() => { process.exitCode = 1; });
module.exports = { simulate };
