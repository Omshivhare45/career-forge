import { createElement, use, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import sheet from '../../../server/shared/striver/striverA2z.json';
import contest from '../../../server/shared/striver/contest.json';
import sampleCases from '../../../server/shared/striver/striverCases.json';
import { IdeWorkspace } from './Ide';

const moduleFiles = import.meta.glob('../features/dsa/utils/statements/*.json', { import: 'default' });
const moduleRequests = new Map();

function loadModule(step) {
  if (!moduleRequests.has(step)) {
    const load = moduleFiles['../features/dsa/utils/statements/' + step + '.json'];
    moduleRequests.set(step, load().catch(error => {
      moduleRequests.delete(step);
      throw error;
    }));
  }
  return moduleRequests.get(step);
}

const textTags = new Set('p br strong b em i u sub sup pre code ul ol li table thead tbody tr td th blockquote'.split(' '));

function renderNode(node, index) {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;
  const tag = node.localName;
  if (tag === 'img') {
    const src = node.getAttribute('src');
    if (!src?.startsWith('https://static.takeuforward.org/')) return null;
    return <img key={index} src={src} alt={node.getAttribute('alt') || 'Problem illustration'} loading="lazy" className="my-2 max-w-full rounded" />;
  }
  if (tag === 'br') return <br key={index} />;
  const children = Array.from(node.childNodes, renderNode);
  return createElement(textTags.has(tag) ? tag : 'span', { key: index }, children);
}

function RichText({ html }) {
  const nodes = useMemo(() => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return Array.from(doc.body.childNodes, renderNode);
  }, [html]);
  return <div className="space-y-2 break-words leading-relaxed [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ml-5 [&_pre]:whitespace-pre-wrap">{nodes}</div>;
}

function Practice({ problem, questions, contestMode }) {
  const { user } = useAuth();
  const { state } = useLocation();
  const base = contestMode ? '/contest' : '/striver-a2z';
  const index = questions.findIndex(row => row.id === problem.id);
  const sheetUrl = contestMode ? base : base + (state?.sheetSearch ? '?' + state.sheetSearch : '');
  const [pane, setPane] = useState('Description');
  const question = use(loadModule(problem.step))[problem.id];
  return <div className="flex h-full min-h-0 flex-col bg-[var(--bg-main)] text-[var(--text-main)]">
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-2">
      <Link to={sheetUrl} className="text-sm font-semibold text-orange-500">{contestMode ? 'Back to contest' : 'Back to A2Z sheet'}</Link>
      <nav aria-label="Question navigation" className="flex items-center gap-3 text-sm">
        {index > 0 && <Link state={state} to={base + '/' + questions[index - 1].id} aria-label="Previous question" className="rounded border border-[var(--border)] px-3 py-2">&larr;</Link>}
        <span className="tabular-nums text-[var(--text-muted)]">{index + 1} / {questions.length}</span>
        {index + 1 < questions.length && <Link state={state} to={base + '/' + questions[index + 1].id} aria-label="Next question" className="rounded border border-[var(--border)] px-3 py-2">&rarr;</Link>}
      </nav>
      <div className="flex gap-1 md:hidden">{['Description', 'Editor'].map(name =>
        <button key={name} aria-pressed={pane === name} onClick={() => setPane(name)}
          className={'rounded px-3 py-2 text-sm ' + (pane === name ? 'bg-orange-700 text-white' : '')}>{name}</button>)}</div>
    </header>
    <div className="grid min-h-0 flex-1 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <article aria-label="Problem description" className={(pane === 'Description' ? 'block' : 'hidden') + ' min-h-0 overflow-y-auto border-r border-[var(--border)] bg-[var(--bg-card)] p-5 text-sm md:block lg:p-7'}>
        <p className="text-xs font-semibold text-[var(--text-muted)]">{problem.topic}</p>
        <h1 className="my-3 text-2xl font-bold">{problem.title}</h1>
        {problem.difficulty && <p className="mb-4 text-sm font-semibold text-orange-500">{problem.difficulty}</p>}
        <RichText html={question.description} />
        {question.examples.map((example, index) => <section key={index} className="mt-5">
          <h2 className="mb-2 font-bold">Example {index + 1}</h2>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-main)] p-3"><RichText html={example} /></div>
        </section>)}
        <section className="mt-5"><h2 className="mb-2 font-bold">Constraints</h2>
          <RichText html={question.constraints} /></section>
        <a href={problem.statement} target="_blank" rel="noreferrer" className="mt-6 inline-block text-xs underline">Source · takeUforward</a>
      </article>
      <section aria-label="Code workspace" className={(pane === 'Editor' ? 'block' : 'hidden') + ' min-h-0 min-w-0 md:block'}>
        <IdeWorkspace contestId={contestMode ? contest.id : undefined} key={user?._id || 'guest'} problem={problem} example={question.examples[0]} cases={sampleCases[problem.id]} canSave={Boolean(user)} />
      </section>
    </div>
  </div>;
}

export default function StriverPractice({ contestMode = false }) {
  const { problemId } = useParams();
  const questions = contestMode ? contest.problems.map(id => sheet.problems.find(p => p.id === id)) : sheet.problems;
  const problem = questions.find(row => row.id === problemId);
  if (!problem) return <Link to={contestMode ? '/contest' : '/striver-a2z'}>Question unavailable. Return to questions</Link>;
  return <Practice questions={questions} contestMode={contestMode} key={problem.id} problem={problem} />;
}
