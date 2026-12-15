import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import { FiColumns, FiMonitor, FiRefreshCw, FiTerminal } from 'react-icons/fi';
import api from '../api/axios';

const DEFAULT_TASKS = [
  { id: 'make-directory', title: 'Create a directory named logs', hint: 'Try: mkdir logs' },
  { id: 'create-file', title: 'Create a file inside the workspace', hint: 'Try: touch hello.txt' },
  { id: 'disk-usage', title: 'Check sandbox disk usage', hint: 'Try: du or df' },
  { id: 'run-script', title: 'Create and run a shell script', hint: 'Try: touch hello.sh, then bash hello.sh' }
];

export default function LectureTerminalLayout({
  children,
  levelKey,
  title = 'Linux practice',
  tasks = DEFAULT_TASKS,
  className = ''
}) {
  const terminalHost = useRef(null);
  const terminalRef = useRef(null);
  const fitAddon = useRef(null);
  const inputRef = useRef('');
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);
  const cwdRef = useRef('/');
  const [cwd, setCwd] = useState('/');
  const [running, setRunning] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileTab, setMobileTab] = useState('lecture');
  const [split, setSplit] = useState(58);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState({ completedTasks: [], xp: 0 });

  const storageKey = useMemo(() => `careerforge-terminal:${levelKey}`, [levelKey]);

  useEffect(() => {
    let active = true;
    api.get('/terminal/progress', { params: { levelKey } })
      .then(({ data }) => {
        if (active && data?.data) setProgress(data.data);
      })
      .catch(() => {
        try {
          const local = JSON.parse(localStorage.getItem(storageKey));
          if (local) setProgress(local);
        } catch { /* no local progress */ }
      });
    return () => { active = false; };
  }, [levelKey, storageKey]);

  const writePrompt = useCallback(() => {
    terminalRef.current?.write(`\r\n\x1b[1;32m${cwd}$ \x1b[0m`);
  }, [cwd]);

  const verifyTasks = useCallback(async () => {
    for (const task of tasks) {
      if (progress.completedTasks.includes(task.id)) continue;
      try {
        const { data } = await api.post('/terminal/task', { levelKey, taskId: task.id });
        if (data?.data?.completed) {
          setProgress((previous) => ({
            completedTasks: data.data.completedTasks,
            xp: data.data.xp
          }));
          terminalRef.current?.writeln('\r\n\x1b[1;33m+20 XP  Task completed!\x1b[0m');
          try {
            localStorage.setItem(storageKey, JSON.stringify({
              completedTasks: data.data.completedTasks,
              xp: data.data.xp
            }));
          } catch { /* no local fallback */ }
        }
      } catch { /* keep the session usable if progress verification is offline */ }
    }
  }, [levelKey, progress.completedTasks, storageKey, tasks]);

  useEffect(() => {
    if (!terminalHost.current || terminalRef.current) return;
    const terminal = new Terminal({
      cursorBlink: true,
      cursorStyle: 'block',
      convertEol: true,
      fontFamily: '"JetBrains Mono", "Cascadia Code", Consolas, monospace',
      fontSize: 13,
      scrollback: 1000,
      theme: document.documentElement.classList.contains('dark')
        ? { background: '#0f172a', foreground: '#e2e8f0', cursor: '#22c55e' }
        : { background: '#111827', foreground: '#e5e7eb', cursor: '#22c55e' }
    });
    const fit = new FitAddon();
    terminal.loadAddon(fit);
    terminal.open(terminalHost.current);
    fit.fit();
    terminal.writeln('\x1b[1;32mCareerForge Linux Sandbox\x1b[0m');
    terminal.writeln('Type \x1b[1;36mhelp\x1b[0m to see available commands.\r');
    terminal.write(`\x1b[1;32m/$ \x1b[0m`);
    terminalRef.current = terminal;
    fitAddon.current = fit;

    const runCommand = async (command) => {
      if (!command.trim()) {
        terminal.write(`\r\n\x1b[1;32m${cwdRef.current}$ \x1b[0m`);
        return;
      }
      setRunning(true);
      historyRef.current.push(command);
      historyIndexRef.current = historyRef.current.length;
      try {
        const { data } = await api.post('/terminal/execute', { levelKey, command });
        const payload = data?.data;
        if (payload?.output) terminal.writeln(`\r\n${payload.output.replace(/\u001b\[2J\u001b\[H/g, '')}`);
        if (payload?.cwd) {
          cwdRef.current = payload.cwd;
          setCwd(payload.cwd);
        }
        if (payload?.output?.includes('\u001b[2J')) terminal.clear();
      } catch {
        terminal.writeln('\r\n\x1b[1;31mSandbox unavailable. Check your connection.\x1b[0m');
      } finally {
        setRunning(false);
        await verifyTasks();
        terminal.write(`\r\n\x1b[1;32m${cwdRef.current}$ \x1b[0m`);
      }
    };

    terminal.onData((data) => {
      if (running) return;
      if (data === '\r') {
        terminal.write('\r');
        const command = inputRef.current;
        inputRef.current = '';
        runCommand(command);
      } else if (data === '\u007f') {
        if (inputRef.current.length) {
          inputRef.current = inputRef.current.slice(0, -1);
          terminal.write('\b \b');
        }
      } else if (data === '\u001b[A') {
        if (historyRef.current.length) {
          historyIndexRef.current = Math.max(0, historyIndexRef.current - 1);
          const command = historyRef.current[historyIndexRef.current] || '';
          terminal.write(`\r\x1b[2K\x1b[1;32m${cwdRef.current}$ \x1b[0m${command}`);
          inputRef.current = command;
        }
      } else if (data === '\u001b[B') {
        historyIndexRef.current = Math.min(historyRef.current.length, historyIndexRef.current + 1);
        const command = historyRef.current[historyIndexRef.current] || '';
        terminal.write(`\r\x1b[2K\x1b[1;32m${cwdRef.current}$ \x1b[0m${command}`);
        inputRef.current = command;
      } else if (data === '\u0003') {
        inputRef.current = '';
        terminal.write(`^C\r\n\x1b[1;32m${cwdRef.current}$ \x1b[0m`);
      } else if (data >= ' ') {
        inputRef.current += data;
        terminal.write(data);
      }
    });

    const observer = new ResizeObserver(() => fit.fit());
    observer.observe(terminalHost.current);
    return () => {
      observer.disconnect();
      terminal.dispose();
      terminalRef.current = null;
      fitAddon.current = null;
    };
  }, [levelKey]);

  useEffect(() => {
    fitAddon.current?.fit();
  }, [collapsed, split, mobileTab]);

  useEffect(() => {
    if (!dragging) return;
    const move = (event) => {
      const container = terminalHost.current?.parentElement?.parentElement?.parentElement;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      setSplit(Math.max(35, Math.min(75, ((event.clientX - rect.left) / rect.width) * 100)));
    };
    const stop = () => setDragging(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', stop);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', stop);
    };
  }, [dragging]);

  const resetSandbox = async () => {
    try {
      await api.post('/terminal/reset', { levelKey });
      cwdRef.current = '/';
      setCwd('/');
      terminalRef.current?.clear();
      terminalRef.current?.writeln('\x1b[1;32mSandbox reset successfully.\x1b[0m');
      terminalRef.current?.write('\x1b[1;32m/$ \x1b[0m');
      inputRef.current = '';
      historyRef.current = [];
      historyIndexRef.current = -1;
    } catch {
      terminalRef.current?.writeln('\r\n\x1b[1;31mCould not reset the sandbox.\x1b[0m');
    }
  };

  const terminalPane = (
    <aside className="flex h-full min-h-[360px] min-w-0 flex-col bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <FiTerminal className="text-green-400" />
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">{title}</p>
            <p className="text-[9px] font-bold text-slate-500">{running ? 'Executing...' : 'Sandbox ready'}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={resetSandbox} title="Reset sandbox" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
            <FiRefreshCw size={14} />
          </button>
          <button type="button" onClick={() => setCollapsed((value) => !value)} title="Collapse terminal" className="hidden rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:block">
            <FiColumns size={14} />
          </button>
        </div>
      </div>

      <div className="border-b border-slate-800 px-3 py-2">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">Level tasks</span>
          <span className="text-[9px] font-black text-green-400">{progress.completedTasks.length}/{tasks.length} • {progress.xp} XP</span>
        </div>
        <div className="max-h-24 space-y-1 overflow-y-auto">
          {tasks.map((task) => {
            const complete = progress.completedTasks.includes(task.id);
            return (
              <button
                type="button"
                key={task.id}
                onClick={() => terminalRef.current?.focus()}
                title={task.hint}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[10px] ${complete ? 'bg-green-500/10 text-green-300' : 'bg-slate-900 text-slate-300'}`}
              >
                <span className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${complete ? 'border-green-400 bg-green-400 text-slate-950' : 'border-slate-600'}`}>
                  {complete ? '✓' : ''}
                </span>
                <span className="truncate">{task.title}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div ref={terminalHost} className="min-h-0 flex-1 p-2" />
    </aside>
  );

  return (
    <section className={`lecture-terminal-layout h-full ${className}`}>
      <div className="lg:hidden mb-2 flex gap-2">
        <button type="button" onClick={() => setMobileTab('lecture')} className={`flex-1 rounded-lg px-3 py-2 text-xs font-black ${mobileTab === 'lecture' ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)] text-[var(--text-muted)]'}`}>
          <FiMonitor className="mr-1 inline" /> Lecture
        </button>
        <button type="button" onClick={() => setMobileTab('terminal')} className={`flex-1 rounded-lg px-3 py-2 text-xs font-black ${mobileTab === 'terminal' ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)] text-[var(--text-muted)]'}`}>
          <FiTerminal className="mr-1 inline" /> Terminal
        </button>
      </div>
      <div className="flex h-full min-h-0 flex-col lg:flex-row">
        <div
          className={`${mobileTab !== 'lecture' ? 'hidden lg:block' : 'block'} min-h-0 min-w-0 shrink-0`}
          style={{ width: collapsed ? '100%' : `calc(${split}% - 2px)` }}
        >
          {children}
        </div>
        {!collapsed && (
          <>
            <button
              type="button"
              aria-label="Resize lecture and terminal"
              onMouseDown={() => setDragging(true)}
              className="hidden w-1 shrink-0 cursor-col-resize bg-[var(--border)] hover:bg-[var(--primary)] lg:block"
            />
            <div
              className={`${mobileTab !== 'terminal' ? 'hidden lg:block' : 'block'} min-h-0 min-w-0 shrink-0`}
              style={{ width: `calc(${100 - split}% - 2px)` }}
            >
              {terminalPane}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
