import { useState } from 'react';

const verdicts = {
  AC: 'Accepted',
  WA: 'Wrong Answer',
  TLE: 'Time Limit Exceeded',
  MLE: 'Memory Limit Exceeded',
  CE: 'Compilation Error',
  RTE: 'Runtime Error',
  OLE: 'Output Limit Exceeded',
  IE: 'Internal Error',
};

function Value({ label, value }) {
  return (
    <div className="mb-2">
      <h3 className="mb-1 text-xs font-semibold text-[var(--text-muted)]">{label}</h3>
      <pre className="overflow-x-auto rounded-md bg-[var(--bg-main)] p-2 font-mono text-xs">{value}</pre>
    </div>
  );
}

function listDisplay(value, names, lines) {
  if (value.startsWith('[[')) return value;
  const pos = names.indexOf('pos');
  const tail = pos >= 0 && Number(lines[pos]) >= 0 ? 'back to index ' + lines[pos] : 'null';
  return [...JSON.parse(value), tail].join(' -> ');
}

export default function SheetTestPanel({ linked, cases, names, results, running, submitting, error }) {
  const [selected, setSelected] = useState(0);
  const sample = cases[selected];
  const lines = names && sample ? sample.input.split('\n') : [];
  const result = results?.[selected];
  const passed = results?.filter((row) => row.passed).length;
  return (
    <section aria-label="Sheet test cases" className="flex flex-col text-sm text-[var(--text-main)]">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold">
          {results
            ? passed === cases.length
              ? 'Accepted'
              : verdicts[results.find((row) => !row.passed)?.verdict] || 'Wrong Answer'
            : 'Public cases'}
        </h2>
        <span role="status" className="text-xs">
          {submitting
            ? 'Judging submission…'
            : running
              ? 'Running tests…'
              : results && passed + ' / ' + cases.length + ' visible tests passed'}
        </span>
      </header>
      <div className="pw-cases my-2 flex flex-wrap gap-2">
        {cases.map((_, i) => {
          const verdict = results?.[i];
          return (
            <button
              type="button"
              key={i}
              aria-pressed={selected === i}
              data-verdict={verdict ? (verdict.passed ? 'passed' : 'failed') : 'pending'}
              className="rounded-md border border-[var(--border)] px-3 py-1 text-xs font-semibold"
              onClick={() => setSelected(i)}
            >
              Case {i + 1}
              {verdict && (verdict.passed ? ' Passed' : ' Failed')}
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="text-red-500">
          {error}
        </p>
      )}
      {linked && (
        <p className="mb-2 text-xs">
          Lists are built before your function runs. Positions and skip counts describe the links.
        </p>
      )}
      {!sample && <p>No public test cases available.</p>}
      {sample && !names && <Value label="Input" value={sample.input} />}
      {lines.map((value, i) => (
        <Value
          key={i}
          label={names[i] + ' ='}
          value={linked && names[i]?.startsWith('head') ? listDisplay(value, names, lines) : value}
        />
      ))}
      {result && (
        <Value
          label={result.error ? 'Execution error' : 'Your output'}
          value={result.error || result.actual || '(empty)'}
        />
      )}
      {sample && <Value label="Expected output" value={sample.expected} />}
    </section>
  );
}
