import { useEffect, useState } from 'react';

const monthFormat = new Intl.DateTimeFormat(undefined, { month: 'short' });
const pad = n => String(n).padStart(2, '0');

export function longestStreak(counts) {
  let longest = 0, streak = 0, previous;
  for (const day of Object.keys(counts).sort()) {
    const timestamp = Date.parse(day);
    streak = timestamp - previous === 86400000 ? streak + 1 : 1;
    previous = timestamp;
    longest = Math.max(longest, streak);
  }
  return longest;
}

export default function SubmissionCalendar({ counts }) {
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    let timer;
    const syncDate = () => {
      const now = new Date();
      setToday(now);
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      clearTimeout(timer);
      timer = setTimeout(syncDate, midnight - now);
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') syncDate();
    };
    syncDate();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
  const [period, setPeriod] = useState('current');
  const [focusedDay, setFocusedDay] = useState(null);
  const current = period === 'current';
  const year = current ? today.getFullYear() : Number(period);
  const end = current || year === today.getFullYear() ? today : new Date(year, 11, 31);
  const start = current
    ? new Date(year, today.getMonth(), today.getDate() - 364)
    : new Date(year, 0, 1);
  const monthKey = date => date.getFullYear() + '-' + pad(date.getMonth() + 1);
  const dayKey = date => monthKey(date) + '-' + pad(date.getDate());
  const first = dayKey(start), last = dayKey(end);
  const months = [];
  for (let month = new Date(start.getFullYear(), start.getMonth(), 1); month <= end; month = new Date(month.getFullYear(), month.getMonth() + 1, 1)) {
    months.push(month);
  }
  const entries = Object.entries(counts).filter(([day]) => day >= first && day <= last);
  const years = [...new Set([today.getFullYear(), ...Object.keys(counts).map(d => Number(d.slice(0, 4)))])].sort((a,b) => b-a);
  return <section className="practice-card activity-card" aria-label="Submission activity">
    <header><h2><strong>{entries.reduce((sum, [, n]) => sum + n, 0).toLocaleString()}</strong> submissions {current ? 'in the last 365 days' : 'in ' + year}</h2>
      <select aria-label="Submission period" value={period} onChange={e => { setPeriod(e.target.value); setFocusedDay(null); }}>
        <option value="current">Last 365 days</option>{years.map(y => <option key={y}>{y}</option>)}
      </select></header>
    <p className="practice-muted">Active days <b>{entries.length}</b> &nbsp; All-time longest streak <b>{longestStreak(counts)} days</b></p>
    <div className="activity-months">{months.map(month => {
      const prefix = monthKey(month);
      const firstDay = prefix === monthKey(start) ? start.getDate() : 1;
      const lastDay = prefix === monthKey(end) ? end.getDate() : new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
      const weekday = new Date(month.getFullYear(), month.getMonth(), firstDay).getDay();
      const offset = (weekday + 6) % 7;
      const weeks = Math.ceil((offset + lastDay - firstDay + 1) / 7);
      return <div className="activity-month" key={prefix} style={{ '--weeks': weeks }}><div className="activity-grid">
        {Array.from({ length: lastDay - firstDay + 1 }, (_, i) => {
          const date = prefix + '-' + pad(firstDay + i);
          const count = counts[date] || 0;
          const label = date + ' · ' + count + (count === 1 ? ' submission' : ' submissions');
          return <button type="button" key={date} data-level={count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : 3}
            style={i === 0 ? { gridRowStart: offset + 1 } : undefined}
            aria-label={label} title={label} onClick={() => setFocusedDay(label)} />;
        })}
      </div><small>{monthFormat.format(month)}</small></div>;
    })}</div>
    <footer><span aria-live="polite">{focusedDay}</span><span>Less <i /><i /><i /><i /> More</span></footer>
  </section>;
}
