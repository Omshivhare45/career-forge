import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiArrowRight, FiCheckCircle, FiCircle, FiChevronDown, FiSidebar, FiClock, FiExternalLink, FiSearch } from 'react-icons/fi';
import sheet from '../../../server/shared/striver/striverA2z.json';
import DailyChallenge, { Countdown } from '../components/problems/DailyChallenge';
import { useAuth } from '../context/AuthContext';
import api, { submissionActivityEvent } from '../api/axios';
import './StriverSheet.css';

const levels = ['Easy', 'Medium', 'Hard'];
const modules = new Map(sheet.steps.map(step => [step.n, step.title]));
const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function matchingSheetProblem(problem) {
  if (!problem) return null;
  const ids = new Set([problem.slug, slug(problem.title)]);
  return sheet.problems.find(row => [row.id, slug(row.title),
    row.statement?.split('?')[0].split('/').filter(Boolean).pop(),
    row.leetcode?.split('/problems/')[1]?.split('/')[0]].some(key => ids.has(key)));
}

const moduleTopics = new Map(sheet.steps.map(step => [step.n, new Map()]));
for (const row of sheet.problems) {
  const topics = moduleTopics.get(row.step);
  topics.set(row.topic, (topics.get(row.topic) || 0) + 1);
}

function ModuleSidebar({ step, topic, select, collapsed, toggle }) {
  const [expanded, setExpanded] = useState(new Set(step ? [Number(step)] : []));
  const [previousStep, setPreviousStep] = useState(step);
  if (previousStep !== step) {
    setPreviousStep(step);
    if (step && !expanded.has(Number(step))) setExpanded(new Set(expanded).add(Number(step)));
  }
  function toggleTopics(id) {
    setExpanded(current => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }
  return <aside className="sheet-modules">
    <button type="button" className="sheet-modules-toggle" onClick={toggle}
      aria-expanded={!collapsed} aria-controls="sheet-module-list"
      aria-label={collapsed ? 'Show modules' : 'Hide modules'}><FiSidebar /><span>Modules</span></button>
    {!collapsed && <nav id="sheet-module-list" aria-label="Sheet modules">
      <button aria-pressed={!step} onClick={() => select('', '')}>All modules <small>{sheet.problems.length}</small></button>
      {sheet.steps.map(module => <div key={module.n}>
        <div className="sheet-module-line">
          <button aria-pressed={step === String(module.n)} onClick={() => select(module.n, '')}>{module.title}<small>{module.count}</small></button>
          <button aria-label={'Subtopics for ' + module.title} aria-expanded={expanded.has(module.n)}
            onClick={() => toggleTopics(module.n)}><FiChevronDown /></button>
        </div>
        {expanded.has(module.n) && <div className="sheet-subtopics">
          {[...moduleTopics.get(module.n)].map(([name, count]) => <button key={name}
            aria-pressed={step === String(module.n) && topic === name}
            onClick={() => select(module.n, name)}>{name}<small>{count}</small></button>)}
        </div>}
      </div>)}
    </nav>}
  </aside>;
}

function Status({ value }) {
  const Icon = value === 'Solved' ? FiCheckCircle : value === 'Attempted' ? FiClock : FiCircle;
  return <span className="sheet-status" data-status={value} title={value}><Icon aria-hidden="true" /><span className="sr-only">{value}</span></span>;
}

function Catalog({ user }) {
  const [params, setParams] = useSearchParams();
  const [today, setToday] = useState(null);
  const [progress, setProgress] = useState(null);
  const [failed, setFailed] = useState(false);
  const [collapsed, setCollapsed] = useState(() => window.matchMedia('(max-width: 900px)').matches);
  const userId = user?._id;
  useEffect(() => {
    if (!userId) return;
    let controller;
    function refresh() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      api.get('/progress/sheet-status', { signal }).then(({ data }) => {
        if (!signal.aborted) { setProgress(data.statuses); setFailed(false); }
      }).catch(() => { if (!signal.aborted) setFailed(true); });
    }
    const storage = event => { if (event.key === submissionActivityEvent) refresh(); };
    refresh();
    window.addEventListener(submissionActivityEvent, refresh);
    window.addEventListener('storage', storage);
    return () => {
      controller.abort();
      window.removeEventListener(submissionActivityEvent, refresh);
      window.removeEventListener('storage', storage);
    };
  }, [userId]);
  const query = params.get('q') || '';
  const level = params.get('level') || '';
  const step = params.get('module') || '';
  const topic = params.get('topic') || '';
  function selectModule(id, name) {
    const next = new URLSearchParams(params);
    if (id) next.set('module', id);
    else next.delete('module');
    if (name) next.set('topic', name);
    else next.delete('topic');
    setParams(next, { replace: true });
  }
  function filter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  const practiceState = { sheetSearch: params.toString(), owner:userId, statuses:progress };
  const daily = today?.problem;
  const match = matchingSheetProblem(daily);
  const search = query.trim().toLowerCase();
  const filtered = sheet.problems.filter(row => row !== match && (!step || row.step === Number(step))
    && (!topic || row.topic === topic)
    && (!level || row.difficulty === level)
    && [row.title, row.topic, modules.get(row.step)].some(text => text.toLowerCase().includes(search)));
  const next = sheet.problems.find(row => progress?.[row.id] !== 'solved');
  const count = filtered.length + Number(Boolean(daily));
  function renderRow(row, pinned = false) {
    const value = pinned ? (today.completed ? 'Solved' : 'Open') :
      userId && !progress ? 'Unknown' : ({ solved: 'Solved', attempted: 'Attempted' }[progress?.[row.id]] || 'Unattempted');
    const source = pinned ? match : row;
    return <tr key={pinned ? 'potd' : row.id} className={pinned ? 'sheet-daily' : undefined}>
      <td><Status value={value} /></td>
      <td><div className="sheet-title">
        <Link state={practiceState} to={pinned ? '/problems/' + encodeURIComponent(row.slug) : '/striver-a2z/' + row.id}>{row.title}</Link>
        {pinned && <span className="sheet-badge" title="Problem of the Day">POTD</span>}
      </div>{pinned && <small className="sheet-time"><FiClock /><Countdown expiresAt={today.expiresAt} /></small>}
      <small className="sheet-mobile-topic">{row.topic}</small></td>
      <td><span className="sheet-level" data-level={row.difficulty}>{row.difficulty || 'Unrated'}</span></td>
      <td className="sheet-topic">{row.topic}</td>
      <td>{source?.leetcode && <a href={source.leetcode} target="_blank" rel="noreferrer"
        aria-label={'Open ' + row.title + ' on LeetCode'} title={source.premium ? 'LeetCode (Premium)' : 'LeetCode'}><FiExternalLink /></a>}</td>
    </tr>;
  }
  return <main className="practice-sheet">
    <header className="sheet-header">
      <div className="sheet-intro"><h1>Striver&rsquo;s A2Z DSA Sheet</h1>
        <p>Practice data structures and algorithms, module by module.</p>
        <small>{sheet.steps.length} modules &middot; {sheet.problems.length} problems &middot; Source: Striver / takeUforward</small>
        {next && <Link state={practiceState} to={'/striver-a2z/' + next.id}>Continue practice <FiArrowRight /></Link>}
      </div>
      <div className="sheet-progress">{['Overall', ...levels].map(label => {
        const rows = label === 'Overall' ? sheet.problems : sheet.problems.filter(row => row.difficulty === label);
        const solved = rows.filter(row => progress?.[row.id] === 'solved').length;
        const known = !userId || Boolean(progress);
        return <div key={label} data-level={label}><div><strong>{label}</strong><span>{known ? solved : '\u2014'}/{rows.length}</span></div>
          <progress aria-label={label + ' progress'} max={rows.length} value={known ? solved : undefined} /></div>;
      })}</div>
      {userId && user.role !== 'mentor' && <DailyChallenge headerOnly onToday={setToday} />}
    </header>
    <div className="sheet-workspace" data-collapsed={collapsed}>
      <ModuleSidebar step={step} topic={topic} select={selectModule} collapsed={collapsed} toggle={() => setCollapsed(value => !value)} />
    <section aria-label="Practice questions">
      <div className="sheet-filters">
        <label><FiSearch /><input type="search" aria-label="Search questions or topics" placeholder="Search questions or topics" value={query} onChange={e => filter('q', e.target.value)} /></label>
        <select aria-label="Difficulty" value={level} onChange={e => filter('level', e.target.value)}>
          <option value="">All levels</option>{levels.map(l => <option key={l}>{l}</option>)}</select>
        <span aria-live="polite">{count} {count === 1 ? 'problem' : 'problems'}</span>
      </div>
      {failed && <p role="alert">Could not load your submission history.</p>}
      <table className="sheet-table"><thead><tr><th>Status</th><th>Problem</th><th>Difficulty</th><th className="sheet-topic">Topic</th><th><span className="sr-only">LeetCode</span></th></tr></thead>
        <tbody>{daily && renderRow(daily, true)}{filtered.map(row => renderRow(row))}</tbody></table>
      {!filtered.length && !daily && <p className="sheet-empty">No matching questions. <button onClick={() => setParams({}, { replace: true })}>Clear filters</button></p>}
    </section>
    </div>
  </main>;
}

export default function StriverSheet() {
  const { user } = useAuth();
  return <Catalog key={user?._id || 'guest'} user={user} />;
}
