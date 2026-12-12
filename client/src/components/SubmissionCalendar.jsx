import { useState } from 'react';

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
  const today = new Date();
  const [period, setPeriod] = useState('current');
  const [focusedDay, setFocusedDay] = useState(null);
  const current = period === 'current';
  const year = current ? today.getFullYear() : Number(period);
  const start = current ? today.getMonth() - 11 : 0;
  const months = Array.from({ length: 12 }, (_, i) => new Date(year, start + i, 1));
  const startKey = date => date.getFullYear() + '-' + pad(date.getMonth() + 1);
  const first = startKey(months[0]), last = startKey(months[11]);
  const entries = Object.entries(counts).filter(([day]) => day.slice(0, 7) >= first && day.slice(0, 7) <= last);
  const years = [...new Set([today.getFullYear(), ...Object.keys(counts).map(d => Number(d.slice(0, 4)))])].sort((a,b) => b-a);
  return <section className="practice-card activity-card" aria-label="Submission activity">
    <header><h2><strong>{entries.reduce((sum, [, n]) => sum + n, 0).toLocaleString()}</strong> submissions {current ? 'in the last 12 months' : 'in ' + year}</h2>
      <select aria-label="Submission period" value={period} onChange={e => { setPeriod(e.target.value); setFocusedDay(null); }}>
        <option value="current">Last 12 months</option>{years.map(y => <option key={y}>{y}</option>)}
      </select></header>
    <p className="practice-muted">Active days <b>{entries.length}</b> &nbsp; All-time longest streak <b>{longestStreak(counts)} days</b></p>
    <div className="activity-scroll"><div className="activity-months">{months.map(month => {
      const prefix = startKey(month);
      const length = new Date(month.getFullYear(), month.getMonth()+1, 0).getDate();
      return <div key={prefix}><div className="activity-grid">
        {Array.from({ length }, (_, i) => {
          const date = prefix + '-' + pad(i+1);
          const count = counts[date] || 0;
          const label = date + ' · ' + count + (count === 1 ? ' submission' : ' submissions');
          return <button type="button" key={date} data-level={count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : 3}
            style={i === 0 ? { gridRowStart: (month.getDay()+6)%7 + 1 } : undefined}
            aria-label={label} title={label} onClick={() => setFocusedDay(label)} />;
        })}
      </div><small>{monthFormat.format(month)}</small></div>;
    })}</div></div>
    <footer><span aria-live="polite">{focusedDay}</span><span>Less <i /><i /><i /><i /> More</span></footer>
  </section>;
}
