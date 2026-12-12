import { useState } from 'react';

function Value({ label, value }) {
  return <div className="mb-2">
    <h3 className="mb-1 text-xs font-semibold text-[var(--text-muted)]">{label}</h3>
    <pre className="overflow-x-auto rounded-md bg-[var(--bg-main)] p-2 font-mono text-xs">{value}</pre>
  </div>;
}

export default function SheetTestPanel({ cases, names, results, running, submitting, error }) {
  const [selected, setSelected] = useState(0);
  const sample = cases[selected];
  const result = results?.[selected];
  const passed = results?.filter(row => row.passed).length;
  return <section aria-label="Sheet test cases" className="flex h-full flex-col overflow-auto bg-[var(--bg-card)] p-4 text-sm text-[var(--text-main)]">
    <header className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-bold">Test cases</h2>
      <span role="status" className="text-xs">{submitting ? 'Judging submission…' : running ? 'Running tests…' : results && passed + ' / ' + cases.length + ' passed'}</span>
    </header>
    <div className="my-3 flex flex-wrap gap-2">{cases.map((_, i) => {
      const verdict = results?.[i];
      return <button type="button" key={i} aria-pressed={selected === i}
        data-verdict={verdict ? (verdict.passed ? 'passed' : 'failed') : 'pending'}
        className="rounded-md border border-[var(--border)] px-3 py-1 text-xs font-semibold"
        onClick={() => setSelected(i)}>Case {i + 1}{verdict && (verdict.passed ? ' Passed' : ' Failed')}</button>;
    })}</div>
    {error && <p role="alert" className="text-red-500">{error}</p>}
    {sample.input.split('\n').map((value, i) => <Value key={i} label={names[i] + ' ='} value={value} />)}
    {result && <Value label={result.error ? 'Execution error' : 'Your output'} value={result.error || result.actual || '(empty)'} />}
    <Value label="Expected output" value={sample.expected} />
  </section>;
}
