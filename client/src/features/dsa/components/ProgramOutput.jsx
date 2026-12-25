import { useEffect, useState } from 'react';
import BrowserProgramTerminal from './BrowserProgramTerminal';
import SubmissionResult from './SubmissionResult';
import { FiPlay } from 'react-icons/fi';

export default function ProgramOutput({ ctx }) {
  const [batch, setBatch] = useState(false);
  if (ctx.functionExercise) return <ExerciseOutput ctx={ctx} />;
  if (ctx.currentLangName !== 'C++') return <BatchOutput ctx={ctx} />;
  return <div className="shrink-0">
    <label className="flex items-center gap-2 px-3 py-1 text-xs">
      <input type="checkbox" checked={batch} onChange={event => setBatch(event.target.checked)} /> Use preset input (batch mode)
    </label>
    {batch ? <BatchOutput ctx={ctx} /> : <BrowserProgramTerminal key={ctx.modelPath} ctx={ctx} />}
  </div>;
}

function BatchOutput({ ctx }) {
  const { customInput, setCustomInput, compilerStatus, terminalOutput, handleRunCode, isPanelCollapsed, setIsPanelCollapsed } = ctx;
  const running = compilerStatus === 'running';
  return (
    <section aria-label="Program output" className="flex shrink-0 flex-col border-t border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-main)]">
      <div className="flex items-center justify-between gap-3 px-4 py-2">
        <button type="button" onClick={() => setIsPanelCollapsed(!isPanelCollapsed)} aria-expanded={!isPanelCollapsed}
          className="text-xs font-bold">Input &amp; output {isPanelCollapsed ? '+' : '−'}</button>
        <button type="button" onClick={handleRunCode} disabled={running}
          className="flex items-center gap-2 rounded-lg bg-[var(--brand-green)] px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
          <FiPlay /> {running ? 'Running...' : 'Run Code'}
        </button>
      </div>
      {!isPanelCollapsed && <div className="grid grid-cols-2 gap-3 px-3 pb-3">
        <label className="flex min-w-0 flex-col text-xs">
          <span className="font-bold">Input (stdin)</span>
          <textarea aria-label="Standard input" value={customInput || ''} onChange={(event) => setCustomInput(event.target.value)}
            placeholder="Enter program input…" spellCheck={false}
            className="mt-2 h-28 w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--bg-main)] p-2 font-mono" />
        </label>
        <div className="min-w-0 text-xs"><h3 className="font-bold">Output</h3>
        <div className="mt-2 h-28 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--bg-main)] p-2">
        <p role="status" className="mb-2 text-xs text-[var(--text-muted)]">
          {running ? 'Executing your program...' : terminalOutput ? terminalOutput.executionStatus || 'Execution finished' : 'Run your program to see its output here.'}
        </p>
        {!running && terminalOutput && <>
          {terminalOutput.compileOutput && <pre aria-label="Compiler output" className="mb-2 whitespace-pre-wrap break-words font-mono text-xs text-red-500">{terminalOutput.compileOutput}</pre>}
          {terminalOutput.stderr && <pre aria-label="Standard error" className="mb-2 whitespace-pre-wrap break-words font-mono text-xs text-red-500">{terminalOutput.stderr}</pre>}
          <pre aria-label="Standard output" className="min-h-12 whitespace-pre-wrap break-words rounded-lg bg-[var(--bg-main)] p-3 font-mono text-xs">{terminalOutput.stdout || '(no output)'}</pre>
        </>}
        </div></div>
      </div>}
    </section>
  );
}

const statements = import.meta.glob('../utils/statements/*.json', { import: 'default' });

function ExerciseOutput({ ctx }) {
  const {functionExercise, functionResult, runExercise, compilerStatus, customInput, setCustomInput} = ctx;
  const running = compilerStatus === 'running';
  const { sheetId, step } = functionExercise;
  const [statement, setStatement] = useState(null);
  useEffect(() => {
    let current = true;
    const load = statements['../utils/statements/' + step + '.json'];
    if (load) load().then(rows => {
      if (!current) return;
      const text = html => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        doc.querySelectorAll('sup').forEach(node => node.prepend('^'));
        return doc.body.innerText || doc.body.textContent;
      };
      const row = rows[sheetId];
      setStatement({ id:sheetId, description:text(row.description), constraints:text(row.constraints) });
    }).catch(() => { /* The checkpoint also includes its local prompt. */ });
    return () => { current = false; };
  }, [sheetId,step]);
  const prompt = sheetId && statement?.id === sheetId ? statement : null;
  return <section className="max-h-[45%] shrink-0 space-y-2 overflow-auto border-t border-[var(--border)] bg-[var(--bg-card)] p-3 text-sm text-[var(--text-main)]">
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-auto font-semibold">{functionExercise.challengeTitle || functionExercise.functionName}</span>
      <button disabled={running} className="rounded border border-[var(--border)] px-3 py-1 hover:bg-gray-500/10"
        onClick={() => runExercise(false)}>{customInput.trim() ? 'Run input' : 'Run tests'}</button>
      {functionExercise.sheetId && <button disabled={running} className="rounded bg-green-700 px-3 py-1 text-white"
        onClick={() => runExercise(true)}>Submit</button>}
    </div>
    <details>
      <summary className="cursor-pointer">Problem and test cases</summary>
      <p className="whitespace-pre-wrap">{sheetId === 'a2z-29' ? functionExercise.challengeDescription : prompt?.description || functionExercise.challengeDescription}</p>
      <p className="whitespace-pre-wrap">{prompt?.constraints || functionExercise.constraints}</p>
      {functionExercise.testCases.map((row,index) => <pre key={index} className="my-2 whitespace-pre-wrap text-xs">{row.input} → {row.expected}</pre>)}
    </details>
    <details>
      <summary className="cursor-pointer">Custom input</summary>
      <textarea value={customInput} onChange={event=>setCustomInput(event.target.value)}
        className="w-full bg-[var(--bg-main)] p-2" placeholder={functionExercise.sheetId ? 'One JSON argument per line' : 'Comma-separated arguments'} />
    </details>
    {running && !functionResult ? <p role="status">Running…</p> : functionResult?.output
      ? <pre>{functionResult.output}</pre>
      : functionResult && <SubmissionResult submission={functionResult} cases={functionExercise.testCases} />}
  </section>;
}
