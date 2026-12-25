import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCalendar, FiCheck, FiClock, FiMinus, FiX, FiZap } from 'react-icons/fi';
import { FaFire } from 'react-icons/fa';
import './DailyChallenge.css';
import api, { submissionActivityEvent } from '../../api/axios';

export function Countdown({ expiresAt }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.floor((Date.parse(expiresAt) - now) / 1000));
  return <span>{[Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, '0')).join(':')} left</span>;
}

const weekday = new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' });

function useMonth(month, version, reportError) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!month) return;
    const controller = new AbortController();
    api.get('/potd/history', { params: { month }, signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setResult({ month, rows: data.data }); })
      .catch(() => { if (!controller.signal.aborted) reportError('Challenge history unavailable.'); });
    return () => controller.abort();
  }, [month, version, reportError]);
  return result && result.month === month ? result.rows : null;
}

function Week({ dates, rowsFor, today }) {
  return <ol aria-label="Last seven challenge days" className="potd-week">
    {dates.map(date => {
      const rows = rowsFor(date.slice(0, 7));
      const row = rows?.find(item => item.date === date);
      const current = date === today.date;
      const state = (current ? today.completed : row?.completed) ? 'Completed' : current ? 'Today' :
        !rows ? 'Loading' : row ? 'Missed' : 'No challenge';
      return <li key={date} data-state={state} aria-current={current ? 'date' : undefined}
        aria-label={date + ': ' + state} title={date + ': ' + state}>
        <span>{weekday.format(new Date(date))}</span>
        <b>{state === 'Completed' ? <FiCheck /> : state === 'Missed' ? <FiMinus /> : Number(date.slice(-2))}</b>
      </li>;
    })}
  </ol>;
}

export default function DailyChallenge({ headerOnly = false, onToday }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState(null);
  const [month, setMonth] = useState('');

  const [stats, setStats] = useState(null);
  const [version, reload] = useState(0);
  const [error, setError] = useState('');
  const selected = month || today?.date.slice(0, 7);
  useEffect(() => {
    const refresh = () => reload(v => v + 1);
    const storage = event => { if (event.key === submissionActivityEvent) refresh(); };
    window.addEventListener(submissionActivityEvent, refresh);
    window.addEventListener('storage', storage);
    return () => {
      window.removeEventListener(submissionActivityEvent, refresh);
      window.removeEventListener('storage', storage);
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let timer;
    setError('');
    api.get('/potd/today', options).then(({ data }) => {
      if (controller.signal.aborted) return;
      setToday(data.data);
      onToday?.(data.data);
      timer = setTimeout(() => reload(v => v + 1), Math.max(1000, Date.parse(data.data.expiresAt) - Date.now()));
    }).catch(() => { if (!controller.signal.aborted) setError('Daily challenge unavailable.'); });
    return () => { controller.abort(); clearTimeout(timer); };
  }, [version, onToday]);
  useEffect(() => {
    const controller = new AbortController();
    api.get('/potd/streak', { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setStats(data.data); })
      .catch(() => { if (!controller.signal.aborted) setError('Streak unavailable.'); });
    return () => controller.abort();
  }, [version]);
  const week = today ? Array.from({ length: 7 }, (_, i) =>
    new Date(Date.parse(today.date) - (6 - i) * 86400000).toISOString().slice(0, 10)) : [];
  const currentMonth = today?.date.slice(0, 7);
  const firstMonth = week[0]?.slice(0, 7);
  const currentRows = useMonth(!headerOnly || open ? currentMonth : null, version, setError);
  const previousRows = useMonth((!headerOnly || open) && firstMonth !== currentMonth ? firstMonth : null, version, setError);
  const otherRows = useMonth(open && selected !== currentMonth && selected !== firstMonth ? selected : null, version, setError);
  const rowsFor = key => key === currentMonth ? currentRows : key === firstMonth ? previousRows : otherRows;
  const history = rowsFor(selected);
  const days = selected ? new Date(Date.parse(selected + '-01') + 32 * 86400000) : null;
  const count = days ? new Date(Date.UTC(days.getUTCFullYear(), days.getUTCMonth(), 0)).getUTCDate() : 0;
  return <section aria-label="Problem of the Day" className={headerOnly ? "sheet-streak" : "potd-card"}>
    <header className="flex items-center justify-between gap-2">
      {!headerOnly && <h2 className="potd-label"><FiZap aria-hidden="true" /> Daily Challenge</h2>}
      <button type="button" disabled={!today} aria-label={'Current streak: ' + (stats?.currentStreak ?? 'loading') + '. Open challenge calendar'}
        aria-haspopup="dialog" className="potd-streak" onClick={() => { dialog.current.showModal(); setOpen(true); }}>
        <FaFire aria-hidden="true" /><strong>{stats?.currentStreak ?? '\u2014'}</strong> day streak <FiCalendar aria-hidden="true" />
      </button>
    </header>
    {!headerOnly && (today?.problem ? <div className="potd-body">
      <div className="min-w-0">
        <h3 className="break-words text-xl font-bold tracking-tight">{today.problem.title}</h3>
        <p className="potd-meta"><strong data-level={today.problem.difficulty}>{today.problem.difficulty}</strong>
          <span aria-hidden="true">&middot;</span>{today.problem.topic}<span aria-hidden="true">&middot;</span>{today.completed ? 'Completed' : 'Open'}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="potd-clock" title="Resets at midnight IST"><FiClock /><Countdown expiresAt={today.expiresAt} /></span>
        <Link className="potd-solve" to={'/problems/' + encodeURIComponent(today.problem.slug)}>Solve Now <FiArrowRight /></Link>
      </div>
    </div> : <p role="status">{today ? 'No challenge available today.' : !error && 'Loading challenge...'}</p>)}
    {!headerOnly && today && <Week dates={week} today={today} rowsFor={rowsFor} />}
    {error && !open && <p role="alert">{error} <button onClick={() => reload(v => v + 1)}>Retry</button></p>}
    <dialog ref={dialog} aria-labelledby="challenge-history-title" onClose={() => setOpen(false)}
      className="m-auto max-h-[85dvh] w-[min(30rem,94vw)] space-y-3 overflow-auto rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 text-[var(--text-main)] backdrop:bg-black/60">
      <header className="flex items-center justify-between"><h2 id="challenge-history-title" className="text-lg font-bold">Daily challenge history</h2>
        <button type="button" aria-label="Close history" className="p-2" onClick={() => dialog.current.close()}><FiX /></button></header>
      {error && <p role="alert">{error} <button onClick={() => reload(v => v + 1)}>Retry</button></p>}
      {open && today && <>
        {headerOnly && <Week dates={week} today={today} rowsFor={rowsFor} />}
        {stats && <p>Current streak: {stats.currentStreak} days &middot; Longest streak: {stats.longestStreak} days</p>}
        <label className="block">Completion calendar <input type="month" className="bg-transparent" value={selected} max={today.date.slice(0, 7)} onChange={e => setMonth(e.target.value)} /></label>
        {history && <><div className="grid grid-cols-7 gap-1 text-center text-sm">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <strong key={d}>{d}</strong>)}
          {Array.from({ length: count }, (_, i) => {
            const date = selected + '-' + String(i + 1).padStart(2, '0');
            const completed = history.some(row => row.date === date && row.completed);
            return <span key={date} style={i ? undefined : { gridColumnStart: new Date(date).getUTCDay() + 1 }}
              className="rounded border border-[var(--border)] py-2" aria-label={date + (completed ? ' completed' : '')}>{i + 1}{completed && ' ✓'}</span>;
          })}
        </div><h3 className="font-bold">Previous challenges</h3>
        {history.filter(row => row.date < today.date).map(row => <p key={row.date}>{row.date} &middot; {row.problem?.title || 'Unavailable'} &middot; {row.completed ? 'Completed' : 'Missed'}</p>)}
        {!history.some(row => row.date < today.date) && <p>No previous challenges this month.</p>}</>}
      </>}
    </dialog>
  </section>;
}
