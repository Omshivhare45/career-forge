import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import './Contest.css';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { loginPath } from '../utils/guestNavigation';
import contest from '../../../server/shared/striver/contest.json';
import sheet from '../../../server/shared/striver/striverA2z.json';

const contestQuestions = contest.problems.map(id => sheet.problems.find(p => p.id === id));

export default function Contest({ children }) {
  const { user } = useAuth();
  const userId = user?._id;
  const [event, setEvent] = useState(null);
  const [now, setNow] = useState(Date.now);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState(null);
  const [scheduleSaved, setScheduleSaved] = useState(false);
  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    async function refresh() {
      try {
        const { data } = await api.get('/progress/contest', { signal: controller.signal });
        const received = Date.now();
        const next = { ...data, userId, offset: data.serverTime - received };
        setEvent(prev => prev?.userId === userId && prev.serverTime > data.serverTime ? prev : next);
      } catch {
        if (!controller.signal.aborted) setError('Could not refresh the contest timer.');
      }
    }
    refresh();
    const poll = setInterval(refresh, 15000);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => { controller.abort(); clearInterval(poll); clearInterval(tick); };
  }, [userId]);
  const details = event?.userId === userId ? event : null;
  const clock = now + (details?.offset || 0);
  const begins = Date.parse(details?.startsAt);
  const ends = Date.parse(details?.endsAt);
  const localStart = Number.isFinite(begins) ? new Date(begins) : null;
  const pad = n => String(n).padStart(2, '0');
  const schedule = draft || {
    date: localStart ? [localStart.getFullYear(), pad(localStart.getMonth() + 1), pad(localStart.getDate())].join('-') : '',
    time: localStart ? pad(localStart.getHours()) + ':' + pad(localStart.getMinutes()) : '',
    minutes: localStart ? String((ends - begins) / 60000) : ''
  };
  function editSchedule(field, value) {
    setScheduleSaved(false);
    setDraft({ ...schedule, [field]: value });
  }
  const active = clock >= begins && clock < ends;
  const closed = clock >= ends;
  const board = details?.leaderboard;
  const mine = board?.find(row => row.publicId === details.publicId);
  const accessible = details?.registered && active;
  const seconds = Math.max(0, Math.ceil(((clock < begins ? begins : ends) - clock) / 1000));
  const countdown = Math.floor(seconds / 3600) + ':' + String(Math.floor(seconds / 60) % 60).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  async function update(action) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const { data } = action === 'register'
        ? await api.post('/progress/contest/register')
        : await api.put('/progress/contest/schedule', {
          startsAt: new Date(schedule.date + 'T' + schedule.time).toISOString(),
          minutes: Number(schedule.minutes)
        });
      setEvent({ ...data, userId, offset: data.serverTime - Date.now() });
      if (action === 'schedule') {
        setDraft(null);
        setScheduleSaved(true);
      }
      setNow(Date.now());
    } catch (err) { setError(err.response?.data?.message || 'Could not update the contest. Please retry.'); }
    finally { setBusy(false); }
  }
  const [progress, setProgress] = useState(null);
  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    api.get('/progress/sheet-status', { params: { contest: contest.id }, signal: controller.signal })
      .then(({ data }) => setProgress({ userId, statuses: data.statuses }))
      .catch(() => { if (!controller.signal.aborted) setProgress({ userId, error: true }); });
    return () => controller.abort();
  }, [userId]);
  const current = userId && progress?.userId === userId ? progress : null;
  const statuses = current?.statuses;
  const solved = contestQuestions.filter(p => statuses?.[p.id] === 'solved').length;
  if (children && accessible) return <div className="flex h-full min-h-0 flex-col">
    <p className="px-4 py-1 text-sm font-semibold">Contest ends in {countdown}</p>
    <div className="min-h-0 flex-1">{children}</div>
  </div>;
  return <main className="mx-auto w-full max-w-4xl px-4 py-10 text-[var(--text-main)]">
    <section className="contest-ticket">
      <div className="contest-medal" aria-hidden="true"><Trophy size={66} strokeWidth={1.6} /></div>
      <p className="mb-3 text-xs font-bold uppercase tracking-[.22em] text-orange-300">Coding challenge</p>
      <h1 className="text-3xl font-black sm:text-4xl">{contest.title}</h1>
    <p className="mt-2 text-slate-300">5 questions · 2 Easy · 3 Medium</p>
    <div className="mt-6 space-y-3">
      {!userId ? <Link className="contest-register" to={loginPath({ pathname: '/contest' })}>Register for contest</Link> : <>
        <p>{!details ? 'Loading contest…' : !details.startsAt ? 'The start time has not been announced.' : closed ? 'Contest ended' : (active ? 'Time remaining ' : 'Starts in ') + countdown}</p>
        {details?.startsAt && <p className="text-sm">Starts {new Date(begins).toLocaleString()} · Ends {new Date(ends).toLocaleString()}</p>}
        {details && <p className="font-mono text-xs text-slate-300">User ID · {details.publicId}</p>}
        {details?.registered ? <p className="font-semibold">{closed ? 'Contest complete' : 'Registered'}</p> : details && !closed &&
          <button type="button" disabled={busy} className="contest-register" onClick={() => update('register')}>{busy ? 'Registering...' : 'Register for contest'}</button>}
      </>}
      {error && <p role="alert">{error}</p>}
      </div>
    </section>
    {closed && details?.registered && <section className="my-8" aria-live="polite">
      <h2 className="text-2xl font-bold">Leaderboard</h2>
      {mine ? <>
        <p className="my-3">Your rank <strong>#{mine.rank}</strong> of {board.length} · {mine.solved} of {contestQuestions.length} solved</p>
        <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--bg-sub)]"><tr><th className="p-3">Rank</th><th>User ID</th><th className="p-3 text-right">Solved</th></tr></thead>
            <tbody>{board.map(row => <tr key={row.publicId} className={row === mine ? 'bg-orange-500/15 font-bold' : 'border-t border-[var(--border)]'}>
              <td className="p-3">#{row.rank}</td><td className="font-mono text-xs">{row.publicId}{row === mine && ' (you)'}</td>
              <td className="p-3 text-right">{row.solved}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </> : <p>Loading results...</p>}
    </section>}
    {user?.role === 'admin' && <form onSubmit={e => { e.preventDefault(); update('schedule'); }}
      className="my-5 flex flex-wrap items-end gap-3 rounded-xl border border-[var(--border)] p-4">
      <h2 className="w-full font-bold">Contest schedule</h2>
      <label>Contest date<input className="input-field" type="date" required disabled={busy || !details} value={schedule.date} onChange={e => editSchedule('date', e.target.value)} /></label>
      <label>Start time ({Intl.DateTimeFormat().resolvedOptions().timeZone})<input className="input-field" type="time" required disabled={busy || !details} value={schedule.time} onChange={e => editSchedule('time', e.target.value)} /></label>
      <label>Duration in minutes<input className="input-field" type="number" min="1" step="1" required disabled={busy || !details} value={schedule.minutes} onChange={e => editSchedule('minutes', e.target.value)} /></label>
      <button disabled={busy || !details} className="rounded-lg bg-green-700 px-4 py-2 text-white">Save schedule</button>
      {scheduleSaved && <p role="status" className="w-full">Contest schedule saved.</p>}
    </form>}
    {userId && !closed && <p className="mt-4 text-sm" role="status">{current?.error ? 'Could not load contest progress.' : statuses ? solved + ' of 5 solved' : 'Loading progress…'}</p>}
    {accessible && <ol className="mt-6 divide-y divide-[var(--border)] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-card)]">
      {contestQuestions.map((p,i) => <li key={p.id}><Link to={'/contest/' + p.id}
        className="flex items-center gap-4 px-4 py-5 hover:bg-[var(--bg-sub)]">
        <span className="text-[var(--text-muted)]">{i+1}.</span>
        <div className="flex-1"><strong>{p.title}</strong><div className="text-sm text-[var(--text-muted)]">{p.topic}</div></div>
        {statuses?.[p.id] && <span className="text-xs capitalize">{statuses[p.id]}</span>}
        <span className={p.difficulty === 'Easy' ? 'text-green-600' : 'text-amber-600'}>{p.difficulty}</span>
      </Link></li>)}
    </ol>}
  </main>;
}
