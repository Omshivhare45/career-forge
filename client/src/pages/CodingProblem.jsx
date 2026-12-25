import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import CodeEditor from '../components/CodeEditor';
import api from '../api/axios';
import codeApi from '../api/codeApi';

function Workspace({ slug }) {
  const { state } = useLocation();
  const [problem, setProblem] = useState(null);
  const [language, setLanguage] = useState('python');
  const [drafts, setDrafts] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    api.get('/problems/' + encodeURIComponent(slug), { signal: controller.signal })
      .then(({ data }) => setProblem(data.data))
      .catch(() => { if (!controller.signal.aborted) setMessage('Problem unavailable.'); });
    return () => controller.abort();
  }, [slug]);
  const code = drafts[language] ?? problem?.starterCode?.[language] ?? '';
  async function execute(mode) {
    setBusy(true);
    setMessage('Judging…');
    try {
      const { data } = await codeApi[mode]({ problemId: problem._id, language, code });
      setMessage(data.data.status + ' · ' + data.data.passedCount + '/' + data.data.totalCount + ' tests passed');
    } catch (error) { setMessage(error.response?.data?.message || 'Execution unavailable.'); }
    finally { setBusy(false); }
  }
  return <main className="card space-y-4 p-5">
    <Link className="pathway-link" to={'/striver-a2z' + (state?.sheetSearch ? '?' + state.sheetSearch : '')}>Back to questions</Link>
    {problem ? <><h1 className="dashboard-title">{problem.title}</h1>
      <p>{problem.difficulty} · {problem.topic}</p>
      {[problem.description, problem.inputFormat, problem.outputFormat, problem.constraints].filter(Boolean).map((text, i) => <p className="whitespace-pre-wrap" key={i}>{text}</p>)}
      {problem.examples?.map((ex, i) => <pre className="overflow-auto" key={i}>Input: {ex.input}{'\n'}Output: {ex.output}</pre>)}
      <label>Language <select className="bg-[var(--bg-card)]" value={language} onChange={e => setLanguage(e.target.value)}>
        {Object.entries({ python: 'Python', cpp: 'C++', java: 'Java', javascript: 'JavaScript' }).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select></label>
      <div className="h-96"><CodeEditor mobileInput value={code} language={language} onChange={value => setDrafts(d => ({ ...d, [language]: value }))} /></div>
      <div className="flex gap-4">{['run', 'submit'].map(mode => <button key={mode} className="pathway-link capitalize" disabled={busy || !code.trim()} onClick={() => execute(mode)}>{mode}</button>)}</div>
    </> : !message && <p>Loading problem…</p>}
    <p role="status">{message}</p>
  </main>;
}

export default function CodingProblem() {
  const { slug } = useParams();
  return <Workspace key={slug} slug={slug} />;
}
