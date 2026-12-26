import { openDB } from 'idb';
import api from '../api/axios';
const prefix = '/placement/offline/';
const stores = [
  'meta',
  'sets',
  'questions',
  'attempts',
  'bookmarks',
  'queue',
  'history',
];
let connection;
function db() {
  return (connection ??= openDB('cf-personal-practice', 1, {
    upgrade(d) {
      for (const name of stores) d.createObjectStore(name);
    },
  }));
}
const range = (user) => IDBKeyRange.bound([user], [user, []]);
const digest = async (text) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)),
    ),
    (b) => b.toString(16).padStart(2, '0'),
  ).join('');
const changed = () => window.dispatchEvent(new Event('practice-change'));
// A short IndexedDB lease covers older engines without Web Locks.
async function lock(name, fn) {
  if (navigator.locks) return navigator.locks.request('cf-' + name, fn);
  const d = await db(),
    key = 'lease:' + name,
    owner = crypto.randomUUID();
  const tx = d.transaction('meta', 'readwrite');
  const current = await tx.store.get(key);
  if (current?.until > Date.now()) throw Error('Another tab is synchronizing');
  tx.store.put({ owner, until: Date.now() + 120000 }, key);
  await tx.done;
  try {
    return await fn();
  } finally {
    const end = d.transaction('meta', 'readwrite');
    if ((await end.store.get(key))?.owner === owner) end.store.delete(key);
    await end.done;
  }
}
export async function offlineUser(token) {
  if (!token) return null;
  const grant = await (await db()).get('meta', 'grant');
  return grant?.until > Date.now() && grant.hash === (await digest(token))
    ? grant.user
    : null;
}
export async function grant(user, token) {
  if (
    !token ||
    user.role !== 'student' ||
    !user.activeDomain ||
    !user.profile?.isProfileComplete
  )
    return;
  const hash = await digest(token);
  if (localStorage.getItem('cf_token') === token)
    await (
      await db()
    ).put(
      'meta',
      { user: user._id, hash, until: Date.now() + 7 * 86400000 },
      'grant',
    );
}
function validate(groups) {
  const ids = new Set(),
    chapters = new Map(),
    sets = new Set();
  for (const s of groups) {
    if (sets.has(s.id) || s.questions.length !== (s.chapterId ? 15 : 20))
      throw Error('Invalid set');
    sets.add(s.id);
    if (s.chapterId)
      chapters.set(s.chapterId, (chapters.get(s.chapterId) || 0) + 1);
    for (const q of s.questions) {
      if (
        !q.id ||
        ids.has(q.id) ||
        !q.question ||
        !q.explanation ||
        q.options.length !== 4 ||
        ![0, 1, 2, 3].includes(q.correctOptionIndex)
      )
        throw Error('Invalid question');
      ids.add(q.id);
    }
  }
  if (
    ids.size !== 3540 ||
    sets.size !== 231 ||
    chapters.size !== 72 ||
    [...chapters.values()].some((n) => n !== 3)
  )
    throw Error('Incomplete bank');
}
export async function provision(user, force = false) {
  return lock('bank', async () => {
    const d = await db();
    if (!force && (await d.get('meta', [user, 'disabled']))) return;
    const { data: m } = await api.get(prefix + 'manifest', { timeout: 12000 });
    if (m.user !== user) throw Error('Session changed');
    const current = await d.get('meta', 'bank');
    if (
      current?.version === m.version &&
      !force &&
      (await d.count('questions', range(m.version))) === 231
    )
      return;
    const { data: text } = await api.get(prefix + 'bank/' + m.version, {
      responseType: 'text',
      transformResponse: [(x) => x],
      timeout: 90000,
    });
    if ((await digest(text)) !== m.version)
      throw Error('Bank integrity check failed');
    const groups = JSON.parse(text);
    validate(groups);
    const tx = d.transaction(
      ['questions', 'sets', 'meta', 'attempts'],
      'readwrite',
    );
    const pinned = new Set(
      (await tx.objectStore('attempts').getAll()).map((a) => a.version),
    );
    for (const old of await tx.objectStore('sets').getAllKeys())
      if (!pinned.has(old) && old !== m.version) {
        tx.objectStore('questions').delete(range(old));
        tx.objectStore('sets').delete(old);
      }
    const headers = [];
    for (const { questions, ...set } of groups) {
      headers.push(set);
      tx.objectStore('questions').put(questions, [m.version, set.id]);
    }
    tx.objectStore('sets').put(headers, m.version);
    tx.objectStore('meta').put(
      { version: m.version, count: 3540, bytes: m.bytes },
      'bank',
    );
    tx.objectStore('meta').delete([user, 'disabled']);
    await tx.done;
    changed();
  });
}
export async function status(user) {
  const d = await db(),
    bank = await d.get('meta', 'bank');
  const queue = await d.getAll('queue', range(user));
  const cached =
    bank &&
    !(await d.get('meta', [user, 'disabled'])) &&
    (await d.count('questions', range(bank.version))) === 231;
  return {
    count: cached ? bank.count : 0,
    ready: !!(
      cached &&
      navigator.serviceWorker?.controller &&
      (await globalThis.caches?.match('/index.html', { ignoreSearch: true }))
    ),
    pending: queue.length,
    conflicts: queue.filter((x) => x.blocked).length,
    last: await d.get('meta', [user, 'last']),
    bytes: bank?.bytes || 0,
  };
}
export async function clear(user) {
  await lock('bank', () =>
    lock('sync-' + user, async () => {
      const d = await db();
      const tx = d.transaction(stores, 'readwrite');
      for (const name of ['queue', 'bookmarks', 'attempts', 'history'])
        tx.objectStore(name).delete(range(user));
      tx.objectStore('meta').delete([user, 'last']);

      tx.objectStore('meta').put(true, [user, 'disabled']);
      // Other accounts may still have pending work pinned to an older bank.
      const retained = new Set(
        (await tx.objectStore('attempts').getAll()).map((a) => a.version),
      );
      for (const version of await tx.objectStore('sets').getAllKeys())
        if (!retained.has(version)) {
          if ((await tx.objectStore('meta').get('bank'))?.version === version)
            tx.objectStore('meta').delete('bank');
          tx.objectStore('sets').delete(version);
          tx.objectStore('questions').delete(range(version));
        }
      await tx.done;
      changed();
    }),
  );
}
function summary(a, questions) {
  const attempted = a.answers.filter((x) => x >= 0).length;
  const result = {
    id: a.uuid,
    started: a.started,
    mode: a.mode,
    active: !a.finished,
    seconds: Math.max(
      0,
      Math.floor(((a.finished || Date.now()) - a.started) / 1000),
    ),
    attempted,
  };
  if (!a.finished && a.mode === 'mock') return result;
  const topics = new Map();
  let correct = 0;
  questions.forEach((q, i) => {
    if (!topics.has(q.topic))
      topics.set(q.topic, {
        topic: q.topic,
        attempted: 0,
        correct: 0,
        total: 0,
      });
    const t = topics.get(q.topic);
    t.total++;
    if (a.answers[i] >= 0) t.attempted++;
    if (a.answers[i] === q.correctOptionIndex) {
      t.correct++;
      correct++;
    }
  });
  return {
    ...result,
    topics: [...topics.values()],
    correct,
    incorrect: attempted - correct,
    accuracy: attempted ? Math.round((100 * correct) / attempted) : 0,
  };
}
function save(tx, a) {
  a.revision++;
  a.elapsedMs = Math.max(0, (a.finished || Date.now()) - a.started);
  a.status = 'pending';
  tx.objectStore('attempts').put(a, [a.user, a.uuid]);
  tx.objectStore('queue').put(a, [a.user, a.uuid]);
}
function expire(tx, a) {
  if (!a.finished && a.deadline && a.deadline <= Date.now()) {
    a.finished = a.deadline;
    save(tx, a);
    return true;
  }
  return false;
}
export async function action(user, setId, input) {
  const d = await db();
  const { action, id, index, option, mode, minutes } = input;
  if (action === 'report') throw Error('Reporting requires a connection.');
  const tx = d.transaction(stores, 'readwrite');
  const get = (name, key) => tx.objectStore(name).get(key);
  const bank = await get('meta', 'bank');
  let a = id ? await get('attempts', [user, id]) : null;
  if (action === 'start') {
    a = (await tx.objectStore('attempts').getAll(range(user))).find(
      (x) => x.setId === setId && !x.finished,
    );
  }
  const version = a?.version || bank?.version;
  if (!version) throw Error('Offline practice has not finished downloading.');
  const set = (await get('sets', version)).find((s) => s.id === setId);
  const questions = await get('questions', [version, setId]);
  const now = Date.now();
  if (!a && action === 'start') {
    a = {
      kind: 'attempt',
      uuid: crypto.randomUUID(),
      user,
      setId,
      version,
      mode,
      started: now,
      deadline: mode === 'mock' ? now + minutes * 60000 : 0,
      finished: 0,
      questionIds: questions.map((q) => q.id),
      answers: questions.map(() => -1),
      answeredAt: questions.map(() => 0),
      review: [],
      cursor: 0,
      revision: 0,
    };
    save(tx, a);
  }
  if (!a || a.setId !== setId)
    throw Error('This attempt requires a connection.');
  a.questionIds = questions.map((q) => q.id);
  expire(tx, a);
  if (action === 'bookmark') {
    const question = questions[index].id;
    const item = {
      kind: 'bookmark',
      user,
      uuid: crypto.randomUUID(),
      question,
      enabled: input.enabled,
      version,
      at: now,
    };
    tx.objectStore('bookmarks').put(input.enabled, [user, question]);
    tx.objectStore('queue').put(item, [user, 'bookmark:' + question]);
  } else if (!a.finished && !['open', 'start'].includes(action)) {
    if (action === 'finish') a.finished = now;
    else {
      if (!questions[index]) throw Error('Invalid position');
      a.cursor = index;
      if (
        action === 'answer' &&
        [0, 1, 2, 3].includes(option) &&
        (a.mode === 'mock' || a.answers[index] === -1)
      ) {
        a.answers[index] = option;
        a.answeredAt[index] = now;
      } else if (action === 'review')
        a.review = a.review.includes(index)
          ? a.review.filter((i) => i !== index)
          : [...a.review, index];
    }
    save(tx, a);
  }
  const marks = await Promise.all(
    questions.map((q) => get('bookmarks', [user, q.id])),
  );
  await tx.done;
  changed();
  return {
    ...set,
    ...summary(a, questions),
    setId,
    cursor: a.cursor,
    review: a.review,
    remaining: Math.max(0, a.deadline - Date.now()),
    questions: questions.map(
      ({ correctOptionIndex, explanation, ...q }, i) => ({
        ...q,
        answer: a.answers[i],
        bookmarked: !!marks[i],
        ...(a.finished || (a.mode === 'practice' && a.answers[i] >= 0)
          ? { correctOptionIndex, explanation }
          : {}),
      }),
    ),
  };
}
export async function list(user, category, remote) {
  const d = await db();

  const tx = d.transaction(stores, 'readwrite');
  const bank = await tx.objectStore('meta').get('bank');
  if (!bank) return remote;
  if (await tx.objectStore('meta').get([user, 'disabled'])) return remote;
  if (remote) tx.objectStore('history').put(remote, [user, category]);
  const legacy =
    remote || (await tx.objectStore('history').get([user, category])) || [];
  const sets = (await tx.objectStore('sets').get(bank.version)).filter(
    (s) => s.category === category,
  );
  const attempts = await tx.objectStore('attempts').getAll(range(user));
  let expired = false;
  for (const s of sets) {
    const old = legacy.find((x) => x.id === s.id);
    const p = old?.progress;
    const positions = Object.fromEntries(
      ['attempted', 'graded', 'correct', 'submitted'].map((k) => [
        k,
        new Set(p?.positions?.[k]),
      ]),
    );
    // Server-only sessions cannot be mutated without a connection.
    s.history = remote ? [...(old?.history || [])] : [];
    let seconds = p?.seconds || 0,
      responses = p?.responses || 0;
    let currentIds;
    for (const a of attempts.filter((a) => a.setId === s.id)) {
      if (a.version !== bank.version && !currentIds)
        currentIds = (
          await tx.objectStore('questions').get([bank.version, s.id])
        ).map((q) => q.id);
      const questions = await tx
        .objectStore('questions')
        .get([a.version, s.id]);
      if (!questions) continue;
      a.questionIds = questions.map((q) => q.id);
      if (expire(tx, a)) expired = true;
      const h = summary(a, questions);
      s.history.push(h);
      if (a.finished && h.attempted) {
        seconds += h.seconds;
        responses += h.attempted;
      }
      a.answers.forEach((v, i) => {
        if (v < 0) return;
        const position =
          a.version === bank.version ? i : currentIds.indexOf(questions[i].id);
        if (position < 0) return;
        positions.attempted.add(position);
        if (a.finished) positions.submitted.add(position);
        if (a.finished || a.mode === 'practice') {
          positions.graded.add(position);
          if (v === questions[i].correctOptionIndex)
            positions.correct.add(position);
        }
      });
    }
    s.history.sort(
      (a, b) => Number(b.active) - Number(a.active) || b.started - a.started,
    );
    s.progress = {
      seconds,
      responses,
      completed: positions.submitted.size === s.questionCount,
      attempted: positions.attempted.size,
      graded: positions.graded.size,
      correct: positions.correct.size,
    };
  }
  await tx.done;
  if (expired) changed();
  return sets;
}
export async function sync(user, pull = false) {
  return lock('sync-' + user, async () => {
    const d = await db();
    // A mock may expire while the application is closed or on a different route.
    if (pull) {
      const tx = d.transaction(['attempts', 'queue', 'questions'], 'readwrite');
      const attempts = await tx.objectStore('attempts').getAll(range(user));
      for (const a of attempts) {
        if (a.finished || !a.deadline || a.deadline > Date.now()) continue;
        const rows = await tx
          .objectStore('questions')
          .get([a.version, a.setId]);
        if (!rows) continue;
        a.questionIds = rows.map((q) => q.id);
        expire(tx, a);
      }
      await tx.done;
    }
    const queue = await d.getAll('queue', range(user));
    const pending = queue.filter((x) => !x.blocked);
    let retry = false;
    for (let i = 0; i < pending.length; i += 20) {
      const items = pending.slice(i, i + 20);
      const { data } = await api.post(
        prefix + 'sync',
        { items },
        { timeout: 20000 },
      );
      if (data.user !== user || data.results.length !== items.length)
        throw Error('Invalid acknowledgement');
      const tx = d.transaction(['queue', 'attempts', 'meta'], 'readwrite');
      for (const [j, item] of items.entries()) {
        const key = [
          user,
          item.kind === 'bookmark' ? 'bookmark:' + item.question : item.uuid,
        ];
        const current = await tx.objectStore('queue').get(key);
        if (current?.uuid !== item.uuid || current.revision !== item.revision)
          continue;
        const result = data.results[j];
        if (result === 'ok') {
          tx.objectStore('queue').delete(key);
          if (item.kind === 'attempt')
            tx.objectStore('attempts').put({ ...item, status: 'synced' }, key);
          tx.objectStore('meta').put(data.syncedAt, [user, 'last']);
        } else if (['invalid', 'version', 'conflict'].includes(result)) {
          tx.objectStore('queue').put({ ...item, blocked: result }, key);
        } else retry = true;
      }
      await tx.done;
      window.dispatchEvent(new Event('practice-status'));
    }
    if (retry) throw Error('Retry pending');
    if (
      !pull ||
      !(await d.get('meta', 'bank')) ||
      (await d.get('meta', [user, 'disabled']))
    )
      return;
    const { data } = await api.get(prefix + 'state', { timeout: 20000 });
    if (data.user !== user) throw Error('Session changed');
    const tx = d.transaction(
      ['attempts', 'queue', 'bookmarks', 'sets'],
      'readwrite',
    );
    for (const a of data.attempts) {
      const key = [user, a.uuid],
        old = await tx.objectStore('attempts').get(key);
      if (
        (!old || (old.status === 'synced' && old.revision < a.revision)) &&
        (await tx.objectStore('sets').count(a.version))
      ) {
        tx.objectStore('attempts').put(
          { ...a, kind: 'attempt', status: 'synced' },
          key,
        );
      }
    }
    const marks = tx.objectStore('bookmarks');
    marks.delete(range(user));
    for (const q of data.bookmarks) marks.put(true, [user, q]);
    for (const item of await tx.objectStore('queue').getAll(range(user)))
      if (item.kind === 'bookmark')
        marks.put(item.enabled, [user, item.question]);
    await tx.done;
    window.dispatchEvent(new Event('practice-pulled'));
  });
}
export function connect(user) {
  let timer,
    closed = false,
    delay = 2000,
    running = false,
    again = false,
    refresh = true;
  function schedule(ms = 2500) {
    clearTimeout(timer);
    if (!closed) timer = setTimeout(run, ms);
  }
  async function run() {
    if (closed) return;
    if (running) {
      again = true;
      return;
    }
    running = true;
    const pull = refresh;
    refresh = false;
    try {
      if (pull) await provision(user);
      if (closed) return;
      await sync(user, pull);
      delay = 2000;
      window.dispatchEvent(new Event('practice-status'));
    } catch (e) {
      refresh ||= pull;
      if (closed) return;
      if (e.response?.status === 401) {
        window.dispatchEvent(new Event('practice-expired'));
      } else {
        schedule(delay);
        delay = Math.min(delay * 2, 120000);
      }
    } finally {
      running = false;
      if (again) {
        again = false;
        schedule();
      }
    }
  }
  const wake = () => {
    refresh = true;
    schedule(200);
  };
  const change = () => {
    schedule();
    navigator.serviceWorker
      ?.getRegistration()
      .then((r) => r?.sync?.register('practice-sync'))
      .catch(() => {});
  };
  const message = (e) => {
    if (e.data === 'practice-sync') schedule();
  };
  window.addEventListener('focus', wake);
  window.addEventListener('online', wake);
  window.addEventListener('practice-change', change);
  navigator.serviceWorker?.addEventListener('message', message);
  schedule(50);
  return () => {
    closed = true;
    clearTimeout(timer);
    window.removeEventListener('focus', wake);
    window.removeEventListener('online', wake);
    window.removeEventListener('practice-change', change);
    navigator.serviceWorker?.removeEventListener('message', message);
  };
}
