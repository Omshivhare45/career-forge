import PracticeWorkspace from '../components/PracticeWorkspace';
import { layoutKey, restore } from '../features/dsa/workspaceLayout';
import { FiUploadCloud } from 'react-icons/fi';
import { functionStarters } from '../utils/problemFunction';
import { useRunSignIn } from '../context/RunSignInContext';
import { useState, useEffect, useRef } from 'react';
import {
  FiPlay,
  FiTrash2,
  FiRotateCcw,
  FiMaximize,
  FiMinimize,
  FiTerminal,
  FiAlertTriangle,
  FiSun,
  FiMoon,
} from 'react-icons/fi';
import profileApi, { ensureExecutionSession } from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import CodeEditor from '../components/CodeEditor';
import codeApi from '../api/codeApi';

import SubmissionResult from '../features/dsa/components/SubmissionResult';
import SheetTestPanel from '../features/dsa/components/SheetTestPanel';

import {
  sheetStarter,
  parameterNames,
  methodSpec,
} from '../../../server/shared/striver/sheetStarter.mjs';

const LANGUAGE_KEY = 'cf_ide_lang';
const CODE_KEY = 'cf_ide_code';
const STDIN_KEY = 'cf_ide_stdin';

// Languages supported by the execution service (/api/code/execute).
const LANGUAGES = [
  {
    key: 'cpp',
    label: 'C++',
    monaco: 'cpp',
    boilerplate: '#include <iostream>\nusing namespace std;\n\nint main() {\n    return 0;\n}\n',
  },
  {
    key: 'java',
    label: 'Java',
    monaco: 'java',
    boilerplate: 'public class Main {\n    public static void main(String[] args) {\n    }\n}\n',
  },
  {
    key: 'python',
    label: 'Python',
    monaco: 'python',
    boilerplate: 'def main():\n    pass\n\nif __name__ == "__main__":\n    main()\n',
  },
  {
    key: 'javascript',
    label: 'JavaScript',
    monaco: 'javascript',
    boilerplate: '',
  },
];

const DEFAULT_STDIN = '';

const buildDefaultCodeMap = (problem, example) =>
  LANGUAGES.reduce((acc, lang) => {
    if (!problem) acc[lang.key] = lang.boilerplate;
    else if (problem._id)
      acc[lang.key] = problem.contract ? problem.starterCode[lang.key] : functionStarters[lang.key];
    else acc[lang.key] = methodSpec(problem, lang.key, example).starter;
    return acc;
  }, {});

const readStoredCode = (key, problem, example) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return buildDefaultCodeMap(problem, example);
    const parsed = JSON.parse(raw);
    const defaults = buildDefaultCodeMap(problem, example);
    return LANGUAGES.reduce((acc, lang) => {
      const saved = parsed[lang.key];
      const originalStarter = problem && !problem._id && sheetStarter(problem, lang.key, example, true);
      const previousStarter =
        !problem?._id &&
        problem?.topic === 'Patterns' &&
        sheetStarter(problem, lang.key, example, false, true);
      const oldTemplate = problem?._id
        ? functionStarters[lang.key]
        : problem && sheetStarter(problem, lang.key, example);
      const generated = [oldTemplate, originalStarter, previousStarter].includes(saved);
      acc[lang.key] = typeof saved === 'string' && !generated ? saved : defaults[lang.key];
      return acc;
    }, {});
  } catch {
    return buildDefaultCodeMap(problem, example);
  }
};

export const IdeWorkspace = ({ canSave, problem, cases, example, contestId, workspace, onAccepted }) => {
  const codeKey = problem
    ? CODE_KEY +
      (problem._id ? '_solve_input_v1_' : problem.step === 7 ? '_nodes_v2_' : '_function_v1_') +
      problem.id
    : CODE_KEY;
  const stdinKey = problem ? STDIN_KEY + '_' + problem.id : STDIN_KEY;
  const promptRunSignIn = useRunSignIn();
  const { user } = useAuth();
  const rootRef = useRef(null);
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    function escape(event) {
      if (event.key === 'Escape') setFullscreen(false);
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);

  const [languageKey, setLanguageKey] = useState(
    () => (canSave && localStorage.getItem(LANGUAGE_KEY)) || 'cpp',
  );
  const [codeByLang, setCodeByLang] = useState(() =>
    canSave ? readStoredCode(codeKey, problem, example) : buildDefaultCodeMap(problem, example),
  );
  const [stdin, setStdin] = useState(() => {
    if (!canSave) return DEFAULT_STDIN;
    const stored = localStorage.getItem(stdinKey);
    return stored === null ? DEFAULT_STDIN : stored;
  });
  const readTheme = () =>
    workspace && localStorage.getItem('careerforge_theme') === 'light' ? 'light' : 'vs-dark';
  const [editorTheme, setEditorTheme] = useState(readTheme);
  useEffect(() => {
    if (!workspace) return;
    const sync = () =>
      setEditorTheme(localStorage.getItem('careerforge_theme') === 'light' ? 'light' : 'vs-dark');
    window.addEventListener('themechange', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('themechange', sync);
      window.removeEventListener('storage', sync);
    };
  }, [workspace]);
  const cursor = useRef(null);
  const [saveStatus, setSaveStatus] = useState('');
  const [resultTab, setResultTab] = useState(false);
  const [lastAction, setLastAction] = useState('');
  const [customRun, setCustomRun] = useState(false);
  const [view, setView] = useState(() => ({
    layout: restore(localStorage.getItem(layoutKey)),
    max: null,
    mobile: 'description',
  }));
  const historyKey = 'cf.recent.' + user?._id + '.' + (contestId || 'practice') + '.' + problem?.id;
  const [recent, setRecent] = useState(() => {
    try {
      const rows = JSON.parse(localStorage.getItem(historyKey));
      return Array.isArray(rows) ? rows : [];
    } catch {
      return [];
    }
  });
  function reveal(action) {
    setLastAction(action);
    setResultTab(true);
    setView((v) => ({ ...v, max: null, mobile: 'console', layout: { ...v.layout, collapsed: false } }));
  }

  const [activeTab, setActiveTab] = useState(problem ? 'tests' : 'output');
  const [sampleResults, setSampleResults] = useState(null);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [requestError, setRequestError] = useState('');

  const [panelHeight, setPanelHeight] = useState(280);
  const [isResizing, setIsResizing] = useState(false);

  const activeLang = LANGUAGES.find((lang) => lang.key === languageKey) || LANGUAGES[0];
  const code = codeByLang[languageKey] || '';

  function submissionMode() {
    if (problem._id) {
      const oldDraft = /\bsolve\s*\(/.test(code) && !code.includes(problem.contract?.name);
      return problem.contract && !oldDraft ? 'function' : 'legacy';
    }
    const legacy = methodSpec(problem, languageKey, example).name;
    return new RegExp('\\b' + legacy + '\\s*\\(').test(code) && !/class\s+Solution\b/.test(code)
      ? 'legacy'
      : 'function';
  }

  // Persist workspace so code/stdin survive reloads and panel/language switches.
  useEffect(() => {
    if (canSave) localStorage.setItem(LANGUAGE_KEY, languageKey);
  }, [languageKey, canSave]);

  useEffect(() => {
    if (canSave) {
      let saved = true;
      try {
        localStorage.setItem(codeKey, JSON.stringify(codeByLang));
      } catch {
        saved = false;
      }
      const timer = setTimeout(() => setSaveStatus(saved ? 'Saved locally' : 'Draft not saved'), 0);
      return () => clearTimeout(timer);
    }
  }, [codeByLang, canSave, codeKey]);

  useEffect(() => {
    if (canSave) localStorage.setItem(stdinKey, stdin);
  }, [stdin, canSave, stdinKey]);

  // Drag-to-resize the bottom output panel.
  useEffect(() => {
    if (!isResizing) return undefined;

    const handleMove = (event) => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const next = rect.bottom - event.clientY;
      setPanelHeight(Math.min(Math.max(next, 140), Math.max(160, rect.height - 200)));
    };
    const handleUp = () => setIsResizing(false);

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'row-resize';
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [isResizing]);

  const handleCodeChange = (value) => {
    setSaveStatus('Editing');
    setCodeByLang((prev) => ({ ...prev, [languageKey]: value || '' }));
  };

  const handleResetCode = () => {
    setCodeByLang((prev) => ({
      ...prev,
      [languageKey]: buildDefaultCodeMap(problem, example)[languageKey],
    }));
    setSampleResults(null);
    toast.success(`${activeLang.label} code reset to the default template.`);
  };

  const handleClearOutput = () => {
    setResult(null);
    setRequestError('');
    setActiveTab('output');
  };

  const [submitting, setSubmitting] = useState(false);
  const [submission, setSubmission] = useState(null);

  const pending = useRef(null);
  useEffect(
    () => () => {
      pending.current = null;
    },
    [],
  );

  const submitSolution = async () => {
    if (!canSave) return promptRunSignIn();
    if (!problem || pending.current) return;

    reveal('submit');
    if (!code.trim()) {
      setSubmission((previous) => ({ ...previous, message: 'Write a solution first.' }));
      return;
    }
    const request = Symbol();
    pending.current = request;
    setSubmitting(true);
    setSubmission({ phase: 'Submitting' });
    const config = {
      onExecutionState(phase, progress) {
        if (pending.current === request) setSubmission({ phase, progress });
      },
    };
    try {
      if (!(await ensureExecutionSession(user?._id))) {
        setSubmission({ error: 'Please sign in again before submitting.' });
        return promptRunSignIn();
      }
      if (pending.current !== request) return;
      const language = activeLang.label;
      const response = problem._id
        ? await codeApi.submit(
            { problemId: problem._id, language, code, mode: submissionMode() },
            config,
          )
        : await profileApi.post(
            '/progress/sheet-attempt',
            { problem: problem.id, language, code, mode: submissionMode(), contest: contestId },
            config,
          );
      if (pending.current !== request) return;
      const data = problem._id ? response.data.data : response.data;
      if (problem.contract && submissionMode() === 'function') {
        data.testCaseResults = data.testCaseResults.map((row, i) => ({
          ...row,
          input: cases[i]?.input,
          expectedOutput: cases[i]?.expected,
        }));
      }
      setSubmission({ data });
      const rows = [
        {
          time: Date.now(),
          language,
          verdict: data.verdict,
          label: data.verdictLabel || data.status || data.verdict,
        },
        ...recent,
      ].slice(0, 30);
      setRecent(rows);
      try {
        localStorage.setItem(historyKey, JSON.stringify(rows));
      } catch {
        /* keep session history */
      }
      if (data.verdict === 'AC') onAccepted?.();
    } catch (error) {
      if (pending.current === request) {
        if (error.response?.status === 401) {
          setSubmission({ error: 'Please sign in again before submitting.' });
          return promptRunSignIn();
        }
        setSubmission({
          error:
            error.response?.data?.message ||
            'Could not retrieve the verdict. Check your connection and submission history.',
        });
      }
    } finally {
      if (pending.current === request) {
        pending.current = null;
        setSubmitting(false);
      }
    }
  };

  const handleRun = async () => {
    if (!canSave) return promptRunSignIn();
    if (pending.current) return;
    if (problem) {
      reveal('run');
      setCustomRun(activeTab === 'input');
      if (!code.trim()) {
        setRequestError('Write some code first.');
        return;
      }
    }
    if (!code.trim()) {
      toast.error('Write some code first.');
      return;
    }

    const request = Symbol();
    pending.current = request;

    if (problem && activeTab !== 'input') {
      setActiveTab('tests');
      setSampleResults(null);
    }
    setRunning(true);
    setRequestError('');
    setResult(null);

    try {
      if (!(await ensureExecutionSession(user?._id))) return promptRunSignIn();
      if (pending.current !== request) return;
      if (problem?._id) {
        const custom = activeTab === 'input';
        const payload = { language: activeLang.label, code, mode: submissionMode() };
        const {
          data: { data },
        } = await codeApi.run({
          ...payload,
          problemId: problem._id,
          ...(custom && { customInput: stdin }),
        });
        setResult({ ...data, compileOutput: data.compile_output });
        if (!custom)
          setSampleResults(
            data.testCaseResults.map((row) => ({
              passed: row.passed,
              actual: row.actualOutput,
              error: row.compile_output || row.stderr,
              verdict: row.verdict,
            })),
          );
        return;
      }
      if (cases) {
        const { data } = await profileApi.post('/code/sheet-preview', {
          problem: problem.id,
          language: activeLang.label,
          code,
          mode: submissionMode(),
          ...(activeTab === 'input' && { customInput: stdin }),
        });
        if (activeTab === 'input') {
          const row = data.results[0];
          setResult({ stdout: row.actual, stderr: row.error, runtime: row.runtime, memory: row.memory });
        } else {
          setResult(data);
          setSampleResults(data.results);
        }
        return;
      }
      const response = await codeApi.execute({
        language: activeLang.label,
        code,
        stdin,
      });

      const data = response.data?.data || {};
      setResult({
        stdout: data.stdout || '',
        stderr: data.stderr || '',
        compileOutput: data.compile_output || '',
        executionStatus: data.executionStatus || '',
        status: data.status || '',
        runtime: data.runtime || '',
        memory: data.memory || '',
      });

      if (data.compile_output || data.stderr || data.executionStatus) {
        setActiveTab('errors');
        toast.error(data.executionStatus || 'Execution finished with errors.');
      } else {
        setActiveTab('output');
        toast.success('Executed successfully.');
      }
    } catch (error) {
      if (error.response?.status === 401) return promptRunSignIn();
      const message =
        error.response?.data?.message || error.message || 'Execution failed. Please try again.';
      setRequestError(message);
      if (!problem) {
        setActiveTab('errors');
        toast.error(message);
      }
    } finally {
      pending.current = null;
      setRunning(false);
    }
  };

  useEffect(() => {
    function onShortcut(event) {
      if (!event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || event.isComposing) return;
      const run = event.key === "'" || event.code === 'Quote';
      const submit = problem && event.key === 'Enter';
      if ((!run && !submit) || document.querySelector('[aria-modal="true"]')) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;
      if (run && !running) handleRun();
      if (submit && !submitting) submitSolution();
    }
    window.addEventListener('keydown', onShortcut, true);
    return () => window.removeEventListener('keydown', onShortcut, true);
  });

  const hasErrors = Boolean(
    requestError || result?.compileOutput || result?.stderr || result?.executionStatus,
  );

  const statusLabel = requestError ? 'Request Failed' : result?.executionStatus || result?.status || '';

  const statusTone = hasErrors ? 'text-rose-400' : 'text-emerald-400';

  if (workspace) {
    const busy = running || submitting;
    const publicCases = (
      <SheetTestPanel
        cases={cases}
        results={resultTab && !customRun ? sampleResults : null}
        names={
          problem._id
            ? problem.contract?.parameters.map((p) => p.name)
            : problem.step === 7
              ? parameterNames(problem, example)
              : methodSpec(problem, languageKey, example).names
        }
        linked={problem.step === 7 && problem.id !== 'a2z-347'}
      />
    );
    const tests = (
      <div className="pw-cases">
        <div className="mb-2 flex gap-2">
          <button aria-pressed={activeTab !== 'input'} onClick={() => setActiveTab('tests')}>
            Public tests
          </button>
          <button aria-pressed={activeTab === 'input'} onClick={() => setActiveTab('input')}>
            + Custom input
          </button>
        </div>
        {activeTab === 'input' ? (
          <label>
            {problem._id && !problem.contract ? 'Standard input' : 'Arguments (one JSON value per line)'}
            <textarea
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              spellCheck={false}
              className="mt-2 block min-h-24 w-full rounded border border-[var(--border)] bg-[var(--bg-main)] p-2 font-mono"
            />
          </label>
        ) : (
          publicCases
        )}
      </div>
    );
    const output =
      lastAction === 'submit' ? (
        submission?.message || <SubmissionResult submission={submission} cases={cases} />
      ) : running ? (
        'Running tests...'
      ) : requestError ? (
        <p role="alert">{requestError}</p>
      ) : !result && !sampleResults ? (
        'Run or submit your solution to see results.'
      ) : (
        <>
          {customRun ? (
            <>
              <strong>{statusLabel || (hasErrors ? 'Execution error' : 'Output')}</strong>
              <pre className="my-2 whitespace-pre-wrap">
                {result?.compileOutput || result?.stderr || result?.stdout || '(empty)'}
              </pre>
            </>
          ) : (
            publicCases
          )}
          <p>
            {result?.runtime && 'Runtime ' + result.runtime}{' '}
            {result?.memory && 'Memory ' + result.memory}
          </p>
        </>
      );
    return (
      <PracticeWorkspace
        context={workspace}
        problem={problem}
        account={user?._id || 'guest'}
        submissions={recent}
        view={view}
        setView={setView}
        theme={editorTheme}
        toggleTheme={() => {
          localStorage.setItem('careerforge_theme', editorTheme === 'light' ? 'dark' : 'light');
          window.dispatchEvent(new Event('themechange'));
        }}
        actions={
          <>
            <button
              disabled={busy}
              onClick={handleRun}
              title="Run (Ctrl + ')"
              aria-keyshortcuts="Control+'"
            >
              <FiPlay />
              {running ? 'Running...' : 'Run'}
            </button>
            <button
              disabled={busy}
              onClick={submitSolution}
              title="Submit (Ctrl + Enter)"
              aria-keyshortcuts="Control+Enter"
            >
              <FiUploadCloud />
              {submitting ? 'Submitting...' : 'Submit'}
            </button>
          </>
        }
        editor={{
          tools: (
            <>
              <select
                aria-label="Programming language"
                value={languageKey}
                disabled={busy}
                onChange={(e) => {
                  setLanguageKey(e.target.value);
                  setSampleResults(null);
                  setResult(null);
                  setSubmission(null);
                  setResultTab(false);
                  setRequestError('');
                }}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.key} value={l.key}>
                    {l.label}
                  </option>
                ))}
              </select>
              <button
                className="ml-auto"
                title="Reset code"
                aria-label="Reset code"
                disabled={busy}
                onClick={() => {
                  if (
                    window.confirm(
                      'Replace your ' + activeLang.label + ' draft with the starter template?',
                    )
                  )
                    handleResetCode();
                }}
              >
                <FiRotateCcw />
              </button>
            </>
          ),
          body: (
            <div className="flex h-full flex-col">
              <div className="min-h-0 flex-1 overflow-hidden">
                <CodeEditor
                  key={languageKey}
                  mobileInput
                  modelPath={problem.id + '/' + languageKey}
                  language={activeLang.monaco}
                  value={code}
                  onChange={handleCodeChange}
                  theme={editorTheme}
                  options={{ fontSize: 13 }}
                  onCursor={(pos) => {
                    if (cursor.current && pos)
                      cursor.current.textContent = 'Ln ' + pos.lineNumber + ', Col ' + pos.column;
                  }}
                />
              </div>
              <div className="pw-footer">
                <span>{canSave ? saveStatus : 'Guest draft'}</span>
                <span ref={cursor} />
              </div>
            </div>
          ),
        }}
        showResult={() => setResultTab(true)}
        consoleTabs={
          <>
            <button aria-pressed={!resultTab} onClick={() => setResultTab(false)}>
              Testcase
            </button>
            <button aria-pressed={resultTab} onClick={() => setResultTab(true)}>
              Test Result
            </button>
          </>
        }
        consoleBody={<div className="p-3">{resultTab ? output : tests}</div>}
      />
    );
  }

  const tabs = [
    { key: 'input', label: 'Custom Input' },
    { key: 'output', label: 'Output' },
    { key: 'errors', label: 'Errors' },
  ];

  return (
    <div
      ref={rootRef}
      className={
        (fullscreen ? 'fixed inset-0 z-50 ' : '') +
        'h-full flex flex-col overflow-hidden bg-[var(--bg-main)] text-[var(--text-main)]'
      }
    >
      {/* Toolbar */}
      <header className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-[var(--bg-card)]/95 backdrop-blur border-b border-[var(--border)]">
        <h1 className="text-sm font-semibold">CareerForge IDE</h1>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={() => setFullscreen((value) => !value)}
            className="rounded p-2 hover:bg-gray-500/10"
          >
            {fullscreen ? <FiMinimize /> : <FiMaximize />}
          </button>
          {/* Language selector */}
          <select
            aria-label="Programming language"
            value={languageKey}
            disabled={running || submitting}
            onChange={(event) => {
              setSampleResults(null);
              setRequestError('');
              setLanguageKey(event.target.value);
            }}
            className="rounded-lg border border-[var(--border)] bg-[var(--bg-sub)] px-3 py-2 text-xs font-bold text-[var(--text-main)]"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.key} value={lang.key}>
                {lang.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setEditorTheme((prev) => (prev === 'vs-dark' ? 'light' : 'vs-dark'))}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-sub)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-main)] text-[10px] font-black uppercase transition-all"
            title="Toggle editor theme"
          >
            {editorTheme === 'vs-dark' ? (
              <FiSun className="text-amber-400" />
            ) : (
              <FiMoon className="text-indigo-400" />
            )}
          </button>

          <button
            type="button"
            onClick={handleResetCode}
            disabled={running || submitting}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-sub)] border border-[var(--border)] text-[var(--text-muted)] hover:text-rose-400 text-[10px] font-black uppercase transition-all disabled:opacity-60"
            title="Reset code to the default template"
          >
            <FiRotateCcw size={11} />
            <span className="hidden sm:inline">Reset Code</span>
          </button>

          <button
            type="button"
            title="Run (Ctrl + ')"
            aria-keyshortcuts="Control+'"
            onClick={handleRun}
            disabled={running || submitting}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--primary)] hover:bg-gray-600 text-[var(--dashboard-on-accent)] text-[11px] font-black uppercase tracking-wide transition-colors disabled:opacity-60"
          >
            {running ? (
              <>
                <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Running
              </>
            ) : (
              <>
                <FiPlay size={12} />
                Run
              </>
            )}
          </button>
        </div>
      </header>

      {/* Workspace: editor + resizable bottom panel */}
      <div className="flex-1 min-h-0 flex flex-col">
        <div className="flex-1 min-w-0 w-full min-h-0 relative overflow-hidden bg-[#1e1e1e]">
          <CodeEditor
            key={activeLang.key}
            language={activeLang.monaco}
            value={code}
            onChange={handleCodeChange}
            theme={editorTheme}
            options={{ fontSize: 13 }}
          />
        </div>

        {/* Resize handle */}
        <div
          onMouseDown={() => {
            setIsResizing(true);
          }}
          title="Drag to resize the output panel"
          className={`h-1.5 w-full shrink-0 cursor-row-resize transition-colors ${
            isResizing ? 'bg-gray-500' : 'bg-[var(--border-light)] hover:bg-gray-400'
          }`}
        />

        {/* Bottom panel */}
        <div
          className="shrink-0 border-t border-[var(--border)] bg-[var(--bg-card)] flex flex-col overflow-hidden"
          style={{ height: panelHeight }}
        >
          {/* Panel header */}
          <div className="bg-[var(--bg-card)] px-2 py-2 border-b border-[var(--border)] flex items-center justify-between shrink-0 gap-2">
            <div className="flex items-center gap-1 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={activeTab === tab.key}
                  onClick={() => {
                    setActiveTab(tab.key);
                  }}
                  className={`flex items-center gap-1.5 whitespace-nowrap px-2 py-1.5 rounded text-xs font-semibold hover:bg-gray-500/10 ${
                    activeTab === tab.key
                      ? 'bg-[var(--bg-sub)] border border-[var(--border)] text-[var(--text-main)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {tab.label}
                  {tab.key === 'input' && stdin.trim() && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  )}
                  {tab.key === 'errors' && hasErrors && (
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  )}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {statusLabel && (
                <span className={`text-[9px] font-black uppercase tracking-wider ${statusTone}`}>
                  {statusLabel}
                </span>
              )}
              {result?.runtime && (
                <span className="hidden sm:inline text-[9px] font-bold text-[var(--text-muted)]">
                  ⏱ {result.runtime}
                </span>
              )}
              {result?.memory && (
                <span className="hidden sm:inline text-[9px] font-bold text-[var(--text-muted)]">
                  💾 {result.memory}
                </span>
              )}
              <button
                type="button"
                onClick={handleClearOutput}
                className="flex items-center gap-1 px-2 py-1 rounded text-[9px] font-black uppercase text-[var(--text-muted)] hover:text-rose-400 transition-colors"
              >
                <FiTrash2 size={10} />
                Clear
              </button>
            </div>
          </div>

          {/* Panel body */}
          <div className="flex-1 min-h-0 overflow-auto p-3 text-sm">
            {activeTab === 'input' && requestError && <p role="alert">{requestError}</p>}
            {activeTab === 'input' && (
              <div className="h-full flex flex-col">
                <div className="flex items-center gap-1.5 mb-1.5 text-[8px] font-black uppercase tracking-widest text-[var(--text-muted)]">
                  <FiTerminal size={10} /> Standard input
                </div>
                <textarea
                  value={stdin}
                  onChange={(event) => setStdin(event.target.value)}
                  spellCheck={false}
                  placeholder="Standard input"
                  className="flex-1 w-full min-h-[80px] resize-none bg-[var(--bg-main)] border border-[var(--border)] rounded-lg p-3 text-[12px] font-mono leading-relaxed text-[var(--text-main)] outline-none focus:border-[var(--primary)]/60"
                />
              </div>
            )}

            {activeTab === 'output' &&
              (running ? (
                <div className="flex items-center gap-2 text-amber-400 py-6 text-[11px] font-bold">
                  <span className="w-3 h-3 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
                  Running your program on the server...
                </div>
              ) : (
                <pre className="text-[12px] font-mono leading-relaxed whitespace-pre-wrap select-text text-[var(--text-main)]">
                  {result?.stdout && result.stdout.trim().length > 0 ? (
                    result.stdout
                  ) : (
                    <span className="text-[var(--text-light)] italic">
                      No output yet. Click "Run" to execute your program.
                    </span>
                  )}
                </pre>
              ))}

            {activeTab === 'errors' &&
              (running ? (
                <div className="flex items-center gap-2 text-amber-400 py-6 text-[11px] font-bold">
                  <span className="w-3 h-3 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
                  Running your program on the server...
                </div>
              ) : hasErrors ? (
                <div className="space-y-3">
                  {requestError && (
                    <div>
                      <div className="flex items-center gap-1.5 text-[8px] font-black uppercase tracking-widest text-rose-400 mb-1">
                        <FiAlertTriangle size={11} /> Request Error
                      </div>
                      <pre className="bg-black/50 border border-rose-950 rounded-lg p-3 text-[11px] font-mono leading-relaxed whitespace-pre-wrap select-text text-rose-300">
                        {requestError}
                      </pre>
                    </div>
                  )}

                  {(result?.compileOutput || result?.executionStatus === 'Compilation Error') && (
                    <div>
                      <div className="flex items-center gap-1.5 text-[8px] font-black uppercase tracking-widest text-rose-400 mb-1">
                        <FiAlertTriangle size={11} /> Compilation Error
                      </div>
                      <pre className="bg-black/50 border border-rose-950 rounded-lg p-3 text-[11px] font-mono leading-relaxed whitespace-pre-wrap select-text text-rose-300">
                        {result?.compileOutput || 'Your code did not compile.'}
                      </pre>
                    </div>
                  )}

                  {(result?.stderr ||
                    (result?.executionStatus && result.executionStatus !== 'Compilation Error')) && (
                    <div>
                      <div className="flex items-center gap-1.5 text-[8px] font-black uppercase tracking-widest text-rose-400 mb-1">
                        <FiAlertTriangle size={11} /> {result?.executionStatus || 'Runtime Error'}
                      </div>
                      <pre className="bg-black/50 border border-rose-950 rounded-lg p-3 text-[11px] font-mono leading-relaxed whitespace-pre-wrap select-text text-rose-300">
                        {result?.stderr || 'The program exited with an error.'}
                      </pre>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-6 text-[11px] text-[var(--text-light)] italic">
                  No errors. Compilation and runtime errors will appear here.
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function Ide() {
  const { user } = useAuth();
  return <IdeWorkspace key={user?._id || 'guest'} canSave={Boolean(user)} />;
}
