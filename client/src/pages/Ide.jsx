import { useRunSignIn } from '../context/RunSignInContext';
import { useState, useEffect, useRef } from 'react';
import {
  FiPlay, FiTrash2, FiRotateCcw, FiCode, FiTerminal,
  FiAlertTriangle, FiSun, FiMoon
} from 'react-icons/fi';
import profileApi from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import CodeEditor from '../components/CodeEditor';
import codeApi from '../api/codeApi';

import SheetTestPanel from '../features/dsa/components/SheetTestPanel';

import { sheetStarter, parameterNames } from '../../../server/shared/striver/sheetStarter.mjs';

const LANGUAGE_KEY = 'cf_ide_lang';
const CODE_KEY = 'cf_ide_code';
const STDIN_KEY = 'cf_ide_stdin';

// Languages supported by the execution service (/api/code/execute).
const LANGUAGES = [
  {
    key: 'cpp',
    label: 'C++',
    monaco: 'cpp',
    boilerplate: '#include <iostream>\nusing namespace std;\n\nint main() {\n    return 0;\n}\n'
  },
  {
    key: 'java',
    label: 'Java',
    monaco: 'java',
    boilerplate: 'public class Main {\n    public static void main(String[] args) {\n    }\n}\n'
  },
  {
    key: 'python',
    label: 'Python',
    monaco: 'python',
    boilerplate: 'def main():\n    pass\n\nif __name__ == "__main__":\n    main()\n'
  },
  {
    key: 'javascript',
    label: 'JavaScript',
    monaco: 'javascript',
    boilerplate: ''
  }
];

const DEFAULT_STDIN = '';

const buildDefaultCodeMap = (problem, example) =>
  LANGUAGES.reduce((acc, lang) => {
    acc[lang.key] = (problem && sheetStarter(problem, lang.key, example)) ?? lang.boilerplate;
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
      const originalStarter = problem && sheetStarter(problem, lang.key, example, true);
      const previousStarter = problem?.topic === 'Patterns' && sheetStarter(problem, lang.key, example, false, true);
      acc[lang.key] = typeof saved === 'string' && saved !== originalStarter && saved !== previousStarter ? saved : defaults[lang.key];
      return acc;
    }, {});
  } catch {
    return buildDefaultCodeMap(problem, example);
  }
};

export const IdeWorkspace = ({ canSave, problem, cases, example, contestId }) => {
  const codeKey = problem ? CODE_KEY + (problem.step === 7 ? '_nodes_v2_' : '_function_v1_') + problem.id : CODE_KEY;
  const stdinKey = problem ? STDIN_KEY + '_' + problem.id : STDIN_KEY;
  const promptRunSignIn = useRunSignIn();
  const rootRef = useRef(null);

  const [languageKey, setLanguageKey] = useState(() => (canSave && localStorage.getItem(LANGUAGE_KEY)) || 'cpp');
  const [codeByLang, setCodeByLang] = useState(() => canSave ? readStoredCode(codeKey, problem, example) : buildDefaultCodeMap(problem, example));
  const [stdin, setStdin] = useState(() => {
    if (!canSave) return DEFAULT_STDIN;
    const stored = localStorage.getItem(stdinKey);
    return stored === null ? DEFAULT_STDIN : stored;
  });
  const [editorTheme, setEditorTheme] = useState('vs-dark');

  const [activeTab, setActiveTab] = useState('output');
  const [sampleResults, setSampleResults] = useState(null);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [requestError, setRequestError] = useState('');

  const [panelHeight, setPanelHeight] = useState(280);
  const [isResizing, setIsResizing] = useState(false);

  const activeLang = LANGUAGES.find((lang) => lang.key === languageKey) || LANGUAGES[0];
  const code = codeByLang[languageKey] || '';

  // Persist workspace so code/stdin survive reloads and panel/language switches.
  useEffect(() => {
    if (canSave) localStorage.setItem(LANGUAGE_KEY, languageKey);
  }, [languageKey, canSave]);

  useEffect(() => {
    if (canSave) localStorage.setItem(codeKey, JSON.stringify(codeByLang));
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
    setSampleResults(null);
    setCodeByLang((prev) => ({ ...prev, [languageKey]: value || '' }));
  };

  const handleResetCode = () => {
    setCodeByLang((prev) => ({ ...prev, [languageKey]: buildDefaultCodeMap(problem, example)[languageKey] }));
    setSampleResults(null);
    toast.success(`${activeLang.label} code reset to the default template.`);
  };

  const handleClearOutput = () => {
    setResult(null);
    setRequestError('');
    setActiveTab('output');
  };

  const [submitting, setSubmitting] = useState(false);
  const submitSolution = async () => {
    if (!canSave) return promptRunSignIn();
    if (!code.trim()) return toast.error('Write a solution first.');
    if (running || submitting) return;
    setRequestError('');
    setSampleResults(null);
    setSubmitting(true);
    try {
      const { data } = await profileApi.post('/progress/sheet-attempt', { problem: problem.id, language: activeLang.label, code, contest: contestId });
      setSampleResults(data.results);
      if (data.hiddenCount && data.status !== 'solved' && data.results.every(row => row.passed)) {
        setRequestError('A private test failed (' + data.verdict + ').');
      }
      if (data.status === 'solved') toast.success('Accepted. Question solved.');
      else toast.error('Submission failed (' + data.verdict + ').');
    } catch (error) {
      setRequestError(error.response?.data?.message || 'Could not judge your submission. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRun = async () => {
    if (!canSave) return promptRunSignIn();
    if (running || submitting) return;
    if (!code.trim()) {
      toast.error('Write some code first.');
      return;
    }

    setRunning(true);
    setRequestError('');
    setResult(null);

    try {
      if (cases) {
        setSampleResults(null);
        const { data } = await profileApi.post('/code/sheet-preview', {
          problem: problem.id, language: activeLang.label, code
        });
        setSampleResults(data.results);
        return;
      }
      const response = await codeApi.execute({
        language: activeLang.label,
        code,
        stdin
      });

      const data = response.data?.data || {};
      setResult({
        stdout: data.stdout || '',
        stderr: data.stderr || '',
        compileOutput: data.compile_output || '',
        executionStatus: data.executionStatus || '',
        status: data.status || '',
        runtime: data.runtime || '',
        memory: data.memory || ''
      });

      if (data.compile_output || data.stderr || data.executionStatus) {
        setActiveTab('errors');
        toast.error(data.executionStatus || 'Execution finished with errors.');
      } else {
        setActiveTab('output');
        toast.success('Executed successfully.');
      }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Execution failed. Please try again.';
      setRequestError(message);
      setActiveTab('errors');
      toast.error(message);
    } finally {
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
    requestError ||
    result?.compileOutput ||
    result?.stderr ||
    result?.executionStatus
  );

  const statusLabel = requestError
    ? 'Request Failed'
    : result?.executionStatus || result?.status || '';

  const statusTone = hasErrors ? 'text-rose-400' : 'text-emerald-400';

  const tabs = [
    { key: 'input', label: 'Custom Input' },
    { key: 'output', label: 'Output' },
    { key: 'errors', label: 'Errors' }
  ];

  return (
    <div ref={rootRef} className="h-full flex flex-col overflow-hidden bg-[var(--bg-main)] text-[var(--text-main)]">
      {/* Toolbar */}
      <header className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2.5 bg-[var(--bg-card)]/95 backdrop-blur border-b border-[var(--border)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[var(--brand-green-light)] flex items-center justify-center text-[var(--primary)] shrink-0">
            <FiCode size={16} />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-black leading-none truncate">{problem ? 'Code editor' : 'CareerForge IDE'}</h1>
            <p className="text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-widest mt-0.5">
              Write &amp; run your own programs
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {/* Language selector */}
          <select aria-label="Programming language" value={languageKey} disabled={running || submitting}
            onChange={event => {
              setSampleResults(null);
              setRequestError('');
              setLanguageKey(event.target.value);
            }}
            className="rounded-lg border border-[var(--border)] bg-[var(--bg-sub)] px-3 py-2 text-xs font-bold text-[var(--text-main)]">
            {LANGUAGES.map(lang => <option key={lang.key} value={lang.key}>{lang.label}</option>)}
          </select>

          {problem && <button type="button" title="Submit (Ctrl + Enter)" aria-keyshortcuts="Control+Enter" disabled={submitting || running} onClick={submitSolution}
            className="rounded-lg bg-green-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
            {submitting ? 'Submitting...' : 'Submit'}
          </button>}
          <button
            type="button"
            onClick={() => setEditorTheme((prev) => (prev === 'vs-dark' ? 'light' : 'vs-dark'))}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-sub)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-main)] text-[10px] font-black uppercase transition-all"
            title="Toggle editor theme"
          >
            {editorTheme === 'vs-dark' ? <FiSun className="text-amber-400" /> : <FiMoon className="text-indigo-400" />}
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
            title="Run (Ctrl + ')" aria-keyshortcuts="Control+'" onClick={handleRun}
            disabled={running || submitting}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--dashboard-on-accent)] text-[11px] font-black uppercase tracking-wide shadow-md shadow-[var(--primary)]/25 transition-all disabled:opacity-60"
          >
            {running ? (
              <>
                <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Running
              </>
            ) : (
              <>
                <FiPlay size={12} />
                {cases ? 'Run tests' : 'Run'}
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
            mobileInput={Boolean(problem)}
            modelPath={problem ? problem.id + '/' + activeLang.key : undefined}
            language={activeLang.monaco}
            value={code}
            onChange={handleCodeChange}
            theme={editorTheme}
            options={{ fontSize: 13 }}
          />
        </div>

        {/* Resize handle */}
        <div
          onMouseDown={() => setIsResizing(true)}
          title="Drag to resize the output panel"
          className={`h-1.5 w-full shrink-0 cursor-row-resize transition-colors ${
            isResizing ? 'bg-[var(--primary)]' : 'bg-[var(--border-light)] hover:bg-[var(--primary)]'
          }`}
        />

        {/* Bottom panel */}
        <div
          className="shrink-0 border-t border-[var(--border)] bg-[#0b0b0d] flex flex-col overflow-hidden"
          style={{ height: `${panelHeight}px`, maxHeight: problem ? '45%' : undefined }}
        >
          {cases ? <SheetTestPanel linked={problem.step === 7 && problem.id !== 'a2z-347'} names={parameterNames(problem, example)} submitting={submitting} cases={cases} results={sampleResults} running={running} error={requestError} /> : <>
          {/* Panel header */}
          <div className="bg-[#111113] px-3 sm:px-4 py-2 border-b border-[var(--border)] flex items-center justify-between shrink-0 gap-2">
            <div className="flex items-center gap-1.5">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded text-[9px] font-black uppercase transition-all ${
                    activeTab === tab.key
                      ? 'bg-[var(--bg-sub)] border border-[var(--border)] text-[var(--text-main)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {tab.label}
                  {tab.key === 'input' && stdin.trim() && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                  {tab.key === 'errors' && hasErrors && <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {statusLabel && (
                <span className={`text-[9px] font-black uppercase tracking-wider ${statusTone}`}>{statusLabel}</span>
              )}
              {result?.runtime && <span className="hidden sm:inline text-[9px] font-bold text-[var(--text-muted)]">⏱ {result.runtime}</span>}
              {result?.memory && <span className="hidden sm:inline text-[9px] font-bold text-[var(--text-muted)]">💾 {result.memory}</span>}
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
          <div className="flex-1 min-h-0 overflow-auto p-3 sm:p-4">
            {activeTab === 'input' && (
              <div className="h-full flex flex-col">
                <div className="flex items-center gap-1.5 mb-1.5 text-[8px] font-black uppercase tracking-widest text-[var(--text-muted)]">
                  <FiTerminal size={10} /> Standard Input (stdin) — one or more lines
                </div>
                <textarea
                  value={stdin}
                  onChange={(event) => setStdin(event.target.value)}
                  spellCheck={false}
                  placeholder="Type the input your program reads from stdin..."
                  className="flex-1 w-full min-h-[80px] resize-none bg-[#050505] border border-[var(--border)] rounded-lg p-3 text-[12px] font-mono leading-relaxed text-[var(--text-main)] outline-none focus:border-[var(--primary)]/60"
                />
              </div>
            )}

            {activeTab === 'output' && (
              running ? (
                <div className="flex items-center gap-2 text-amber-400 py-6 text-[11px] font-bold">
                  <span className="w-3 h-3 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
                  Running your program on the server...
                </div>
              ) : (
                <pre className="text-[12px] font-mono leading-relaxed whitespace-pre-wrap select-text text-[var(--text-main)]">
                  {result?.stdout && result.stdout.trim().length > 0 ? result.stdout : (
                    <span className="text-[var(--text-light)] italic">No output yet. Click "Run" to execute your program.</span>
                  )}
                </pre>
              )
            )}

            {activeTab === 'errors' && (
              running ? (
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

                  {(result?.stderr || (result?.executionStatus && result.executionStatus !== 'Compilation Error')) && (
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
              )
            )}
          </div>
          </>}
        </div>
      </div>
    </div>
  );
};

export default function Ide() {
  const { user } = useAuth();
  return <IdeWorkspace key={user?._id || 'guest'} canSave={Boolean(user)} />;
}
