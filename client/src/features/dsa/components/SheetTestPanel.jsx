import { useState } from 'react';

export default function SheetTestPanel({ cases, results, running, error }) {
  const [selected, setSelected] = useState(0);
  const sample = cases[selected];
  const result = results?.[selected];
  return <section aria-label="Sheet test cases" className="flex h-full flex-col overflow-auto bg-[var(--bg-card)] p-4 text-sm text-[var(--text-main)]">
    <header className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-bold">Test cases</h2>
      <span role="status" className="text-xs">{running ? 'Running samples…' : results && results.filter(r => r.passed).length + ' / ' + cases.length + ' samples matched'}</span>
    </header>
    <div className="my-3 flex gap-2">{cases.map((_, i) => <button type="button" key={i} aria-pressed={selected === i}
      className={'rounded-md border px-3 py-1 text-xs font-semibold ' + (selected === i ? 'border-orange-500 text-orange-500' : 'border-[var(--border)]')}
      onClick={() => setSelected(i)}>Case {i + 1}{results?.[i] ? (results[i].passed ? ' ✓' : ' ✕') : ''}</button>)}</div>
    <p className="mb-2 text-xs text-[var(--text-muted)]">Read one JSON argument per line from stdin. Print the expected output format shown below.</p>
    {error && <p role="alert" className="text-red-500">{error}</p>}
    {[['Input', sample.input], ['Expected output', sample.expected], ...(result ? [[result.error ? 'Execution error' : 'Your output', result.error || result.actual || '(empty)']] : [])].map(([label, value]) =>
      <div key={label} className="mb-2"><h3 className="mb-1 text-xs font-semibold">{label}</h3><pre className="overflow-x-auto rounded-md bg-[var(--bg-main)] p-2 font-mono text-xs">{value}</pre></div>)}
  </section>;
}
