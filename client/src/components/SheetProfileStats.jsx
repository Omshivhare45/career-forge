import sheet from '../../../server/shared/striver/striverA2z.json';

export default function SheetProfileStats({ statuses }) {
  const solved = sheet.problems.filter(p => statuses[p.id] === 'solved');
  const attempting = sheet.problems.filter(p => statuses[p.id] === 'attempted').length;
  return <section className="practice-card">
    <h2>Striver’s Sheet</h2>
    <div className="sheet-profile-stats"><div className="sheet-profile-ring" style={{ '--angle': (solved.length / sheet.problems.length * 360) + 'deg' }}>
      <div><strong>{solved.length}<small>/{sheet.problems.length}</small></strong><span>Solved</span></div>
    </div><div className="profile-levels">{['Easy','Medium','Hard'].map(level =>
      <div key={level} data-level={level}><span>{level}</span><b>{solved.filter(p => p.difficulty === level).length} / {sheet.problems.filter(p => p.difficulty === level).length}</b></div>
    )}</div></div>
    <p className="practice-muted">{attempting} attempting</p>
  </section>;
}
