import { useEffect, useRef, useState } from 'react';

export default function BrowserProgramTerminal({ ctx }) {
  const frame = useRef(null);
  const [run, setRun] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('Ready');

  useEffect(() => {
    function receive(event) {
      if (!frame.current || event.origin !== location.origin || event.source !== frame.current.contentWindow) return;
      if (event.data?.type !== 'terminal-status') return;
      setStatus(event.data.status);
      setBusy(!event.data.done);
    }
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, []);

  const resumeKey = 'dsa-terminal-start:' + ctx.modelPath;
  useEffect(() => {
    if (!ctx.user) return;
    const code = sessionStorage.getItem(resumeKey);
    if (code === null) return;
    sessionStorage.removeItem(resumeKey);
    if (window.crossOriginIsolated) begin(code);
    else setStatus('Live input requires browser isolation. Use preset input in this browser.');
  }, [ctx.user, resumeKey]);

  function begin(code) {
    setStatus('Loading compiler?');
    setBusy(true);
    setRun({ code, id: crypto.randomUUID() });
  }

  function start() {
    if (!ctx.user) return ctx.handleRunCode();
    if (!window.crossOriginIsolated) {
      const url = new URL(location.href);
      if (url.searchParams.get('view') !== 'editor') {
        url.searchParams.set('view', 'editor');
        sessionStorage.setItem(resumeKey, ctx.editorCode);
        location.assign(url.href);
      } else setStatus('Live input requires browser isolation. Use preset input in this browser.');
      return;
    }
    setStatus('Loading compiler…');
    setBusy(true);
    setRun({ code: ctx.editorCode, id: crypto.randomUUID() });
  }

  function stop() {
    // Removing the frame also terminates its compiler and program workers.
    setRun(null);
    setBusy(false);
    setStatus('Stopped');
  }

  return <section aria-label="C++ terminal" className="shrink-0 border-t border-[var(--border)]">
    <div className="flex items-center justify-between gap-3 px-4 py-2 text-xs">
      <strong>Terminal</strong><span role="status">{status}</span>
      <button type="button" className="rounded-lg bg-[var(--primary)] px-4 py-2 font-bold text-white"
        onClick={busy ? stop : start}>{busy ? 'Stop' : 'Run Code'}</button>
    </div>
    {run && <iframe ref={frame} key={run.id} title="Interactive C++ terminal" src="/cpp-terminal.html"
      className="block h-44 w-full border-0 bg-black" allow="cross-origin-isolated"
      onLoad={() => frame.current?.contentWindow.postMessage({ type: 'run-cpp', code: run.code }, location.origin)} />}
  </section>;
}
