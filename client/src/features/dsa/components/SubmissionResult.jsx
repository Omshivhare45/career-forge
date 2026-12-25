import { FiLock, FiLoader } from 'react-icons/fi';

const guidance = {
  WA: 'Check the returned value, boundary cases and output format.',
  TLE: 'Check loop termination and how the algorithm scales with larger inputs.',
  MLE: 'Check large allocations, copies and recursion depth.',
  OLE: 'Remove debug output and check for repeated printing.',
  CE: 'Check the function signature and the first compiler diagnostic.',
  RTE: 'Check indices, null values and recursion depth.',
  IE: 'Try again when the execution service is available.'
};

export default function SubmissionResult({ submission, cases }) {
  if (!submission) return <p className="text-[var(--text-muted)]">Submit your solution to see the result.</p>;
  const { phase, data, error } = submission;
  if (error) return <div role="alert"><h3 className="font-bold">Internal Error</h3>{error}</div>;
  if (!data) return <div role="status" className="flex items-center gap-2">
    <FiLoader className="motion-safe:animate-spin" />{phase}
  </div>;

  const { verdict, passedCount, totalCount, runtime, memory, language, hiddenFailure } = data;
  const rows = data.testCaseResults || data.results || [];
  const index = rows.findIndex(row => !row.passed && row.verdict === verdict);
  const failed = hiddenFailure ? null : rows[index];
  const diagnostic = failed?.compile_output || failed?.stderr || failed?.error;
  const tone = verdict === 'AC' ? 'text-emerald-600 dark:text-emerald-400'
    : ['TLE','MLE','OLE'].includes(verdict) ? 'text-amber-600 dark:text-amber-400'
    : verdict === 'IE' ? 'text-[var(--text-muted)]' : 'text-red-600 dark:text-red-400';
  const metrics = [
    language, runtime && 'Visible runtime ' + runtime, memory && 'Visible peak ' + memory,
    data.timeLimitSeconds && (data.privateTimeLimitSeconds ? 'Visible limit ' : 'Time limit ') + data.timeLimitSeconds + 's',
    data.privateTimeLimitSeconds && 'Private limit ' + data.privateTimeLimitSeconds + 's',
    data.privateMemoryLimitMB && 'Private memory limit ' + data.privateMemoryLimitMB + ' MB',
    data.memoryLimitMB && 'Memory limit ' + data.memoryLimitMB + ' MB'
  ].filter(Boolean);

  return <section className="space-y-3 text-[var(--text-main)]">
    <header role="status" className="flex flex-wrap items-baseline justify-between gap-2">
      <h3 className={'text-lg font-bold ' + tone}>{data.verdictLabel || data.status}</h3>
      <span className="text-xs text-[var(--text-muted)]">Completed</span>
    </header>
    {Number.isInteger(passedCount) && totalCount > 0 && <div className={tone}>
      <div className="mb-1 font-semibold">{passedCount} / {totalCount} tests passed</div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border)]" role="progressbar"
        aria-label="Tests passed" aria-valuenow={passedCount} aria-valuemin={0} aria-valuemax={totalCount}>
        <div className="h-full bg-current" style={{width: (passedCount / totalCount * 100) + '%'}} />
      </div>
    </div>}
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
      {metrics.map(metric => <span key={metric}>{metric}</span>)}
    </div>
    {hiddenFailure && <p className="flex items-center gap-2 font-semibold"><FiLock />Hidden test case failed</p>}
    {diagnostic && <pre className="whitespace-pre-wrap break-words rounded bg-[var(--bg-main)] p-2 text-xs">{diagnostic}</pre>}
    {guidance[verdict] && <p>{guidance[verdict]}</p>}
    {failed && verdict !== 'CE' && <div className="space-y-2">
      <h4 className="font-semibold">Case {index + 1}</h4>
      {[['Input', failed.input ?? cases[index]?.input], ['Expected output', failed.expectedOutput ?? cases[index]?.expected],
        ['Actual output', failed.actualOutput ?? failed.actual]].map(([label,value]) => value != null &&
        <div key={label}>{label}<pre className="overflow-auto rounded bg-[var(--bg-main)] p-2 text-xs">{value || '(empty)'}</pre></div>)}
    </div>}
  </section>;
}
