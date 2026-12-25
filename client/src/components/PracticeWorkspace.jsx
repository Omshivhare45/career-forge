import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function PracticeWorkspace({ problem, sheetUrl, backLabel, navigation, description, examples, constraints, children }) {
  const [pane, setPane] = useState('Description');
  return <div className="flex h-full min-h-0 flex-col bg-[var(--bg-main)] text-[var(--text-main)]">
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-2">
      <Link to={sheetUrl} className="text-sm font-semibold text-orange-500">{backLabel}</Link>
      {navigation}
      <div className="flex gap-1 md:hidden">{['Description', 'Editor'].map(name =>
        <button key={name} aria-pressed={pane === name} onClick={() => setPane(name)}
          className={'rounded px-3 py-2 text-sm ' + (pane === name ? 'bg-orange-700 text-white' : '')}>{name}</button>)}</div>
    </header>
    <div className="grid min-h-0 flex-1 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <article aria-label="Problem description" className={(pane === 'Description' ? 'block' : 'hidden') + ' min-h-0 overflow-y-auto border-r border-[var(--border)] bg-[var(--bg-card)] p-5 text-sm md:block lg:p-7'}>
        <p className="text-xs font-semibold text-[var(--text-muted)]">{problem.topic}</p>
        <h1 className="my-3 text-2xl font-bold">{problem.title}</h1>
        {problem.difficulty && <p className="mb-4 text-sm font-semibold text-orange-500">{problem.difficulty}</p>}
        {description}
        {examples.map((example, index) => <section key={index} className="mt-5">
          <h2 className="mb-2 font-bold">Example {index + 1}</h2>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-main)] p-3">{example}</div>
        </section>)}
        {constraints && <section className="mt-5"><h2 className="mb-2 font-bold">Constraints</h2>
          {constraints}</section>}
        {problem.statement && <a href={problem.statement} target="_blank" rel="noreferrer" className="mt-6 inline-block text-xs underline">Source · takeUforward</a>}
      </article>
      <section aria-label="Code workspace" className={(pane === 'Editor' ? 'block' : 'hidden') + ' min-h-0 min-w-0 md:block'}>
        {children}
      </section>
    </div>
  </div>;
}
