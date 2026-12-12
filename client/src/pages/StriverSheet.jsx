import { useEffect, useState } from 'react';
import './StriverSheet.css';
import { FiArrowRight, FiBookOpen, FiChevronDown, FiCode, FiExternalLink, FiSearch } from 'react-icons/fi';
import { Link, useSearchParams } from 'react-router-dom';
import sheet from '../../../server/shared/striver/striverA2z.json';

import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
const topicsByStep = sheet.steps.map(step => {
  const topics = new Map();
  for (const row of sheet.problems.filter(problem => problem.step === step.n)) {
    if (!topics.has(row.topic)) topics.set(row.topic, []);
    topics.get(row.topic).push(row);
  }
  return { ...step, topics: [...topics] };
});

export default function StriverSheet() {
  const { user } = useAuth();
  const userId = user?._id;
  const [progress, setProgress] = useState(null);
  useEffect(() => {
    if (!userId) return;
    let active = true;
    api.get('/progress/sheet-status').then(({ data }) => {
      if (active) setProgress({ userId, statuses: data.statuses });
    }).catch(() => {
      if (active) setProgress({ userId, error: true });
    });
    return () => { active = false; };
  }, [userId]);
  const statuses = progress?.userId === userId ? progress?.statuses || {} : {};
  const completed = new Set(Object.keys(statuses).filter(id => statuses[id] === 'solved'));
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const difficulty = params.get('level') || 'All levels';
  const moduleId = Number(params.get('module')) || 0;
  function filter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  const sheetSearch = params.toString();
  const practiceState = { sheetSearch };
  const nextProblem = sheet.problems.find(p => !completed.has(p.id));
  const search = query.trim().toLowerCase();
  const solved = sheet.problems.filter(row => completed.has(row.id)).length;

  const modules = topicsByStep.map(step => {
    if (moduleId && step.n !== moduleId) return null;
    const topics = step.topics.map(([name, rows]) => [name, rows.filter(row =>
      (difficulty === 'All levels' || row.difficulty === difficulty) && [row.title, name, step.title].some(value => value.toLowerCase().includes(search))
    )]).filter(([, rows]) => rows.length);
    if (!topics.length) return null;
    return (
      <details id={'step-' + step.n} className="a2z-module" key={step.n + (search ? '-search' : '')} open={moduleId || search || difficulty !== 'All levels' || step.n === 1 ? true : undefined}>
        <summary><span className="a2z-step">Step {step.n}</span><strong>{step.title}</strong>
          <span className="a2z-count">{sheet.problems.filter(p => p.step === step.n && completed.has(p.id)).length} / {step.count}</span><FiChevronDown /></summary>
        {topics.map(([topic, rows]) => <section key={topic}>
          <h2 className="a2z-topic">{topic}</h2>
          <ul className="divide-y divide-[var(--border-light)]">
            {rows.map(row => <li key={row.id} className="a2z-row" data-complete={completed.has(row.id)}>
              <div className="a2z-question">
                <span className={completed.has(row.id) ? 'text-green-600' : 'text-[var(--text-muted)]'}>
                  {completed.has(row.id) ? 'Solved' : statuses[row.id] === 'attempted' ? 'Attempted' : 'Unattempted'}
                </span>
                <Link state={practiceState} to={'/striver-a2z/' + row.id}>{row.title}</Link>
              </div>
              <span className="a2z-level" data-level={row.difficulty}>{row.difficulty}</span>
              {row.leetcode ? <a className="a2z-external" href={row.leetcode} target="_blank" rel="noreferrer">
                LeetCode{row.premium ? ' (Premium)' : ''} <FiExternalLink />
              </a> : <span className="a2z-unavailable" aria-label="No LeetCode link">&mdash;</span>}
              <Link to={'/striver-a2z/' + row.id} state={practiceState} aria-label={'Solve ' + row.title + ' on CareerForge'}
                className="a2z-solve"><FiCode /> Solve</Link>
            </li>)}
          </ul>
        </section>)}
      </details>
    );
  });

  return <div className="a2z-sheet">
    <header className="a2z-hero">
      <div><a href={sheet.source} target="_blank" rel="noreferrer">Striver / takeUforward <FiExternalLink /></a>
        <h1>Striver&rsquo;s <em>A2Z</em><br />DSA Sheet</h1>
        <p>{sheet.steps.length} modules &middot; {sheet.problems.length} practice questions</p>
        {nextProblem && <Link className="a2z-primary" state={practiceState} to={'/striver-a2z/' + nextProblem.id}>
          {solved ? 'Continue practice' : 'Start practicing'} <FiArrowRight /></Link>}</div>
      <div className="a2z-progress"><div className="a2z-ring" aria-hidden="true" style={{ '--completion': (solved / sheet.problems.length * 360) + 'deg' }}><b>{Math.round(solved / sheet.problems.length * 100)}%</b></div><div><strong>Overall progress</strong><p>{solved} of {sheet.problems.length} solved</p></div>
        <progress aria-label="Overall completion" value={solved} max={sheet.problems.length} />
        <div className="a2z-breakdown">{['Easy', 'Medium', 'Hard'].map(level => {
          const rows = sheet.problems.filter(p => p.difficulty === level);
          return <div key={level}><small className="a2z-level" data-level={level}>{level}</small>
            <b>{rows.filter(p => completed.has(p.id)).length} / {rows.length}</b></div>;
        })}</div></div>
    </header>
    <div className="a2z-catalog">
      <nav className="a2z-outline" aria-label="Course modules">
        <h2><FiBookOpen /> Modules</h2>
        {[{ n: 0, title: 'All modules', count: sheet.problems.length }, ...sheet.steps].map(step =>
          <button key={step.n} type="button" aria-pressed={moduleId === step.n} onClick={() => filter('module', step.n)}>
            {step.title}<small>{step.count}</small>
          </button>)}
      </nav>
      <section className="a2z-content">
      <label className="a2z-mobile-module">Module<select value={moduleId} onChange={e => filter('module', Number(e.target.value))}>
        <option value={0}>All modules</option>{sheet.steps.map(step => <option key={step.n} value={step.n}>{step.title}</option>)}</select></label>
    <div className="a2z-tools"><h2>Course content</h2>
      <label><FiSearch /><input aria-label="Search questions or topics" type="search" placeholder="Search questions or topics" value={query} onChange={e => filter('q', e.target.value)} /></label>
      <select aria-label="Filter by difficulty" value={difficulty} onChange={e => filter('level', e.target.value === 'All levels' ? '' : e.target.value)}>
        {['All levels','Easy','Medium','Hard'].map(level => <option key={level}>{level}</option>)}</select></div>
    {progress?.userId === userId && progress?.error && <p role="alert">Could not load your submission history.</p>}
    {modules}
    {!modules.some(Boolean) && <div className="a2z-empty"><FiSearch /><h3>No matching questions</h3><button onClick={() => setParams({}, { replace: true })}>Clear filters</button></div>}
      </section></div>
  </div>;
}
