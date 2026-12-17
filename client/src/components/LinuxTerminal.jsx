import { useEffect, useRef, useState } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import { FiCommand, FiRefreshCw, FiTerminal, FiTrash2 } from 'react-icons/fi';
import { V86 } from 'v86';
import api from '../api/axios';

const CDN_ROOT = 'https://copy.sh/v86';
const LOCAL_ROOT = '/v86';
const LINUX_IMAGE_URL = `${CDN_ROOT}/images/linux4.iso`;
const LOCAL_LINUX_IMAGE_URL = `${LOCAL_ROOT}/linux4.iso`;

export default function LinuxTerminal({
  levelKey,
  title = 'Linux practice',
  tasks = [],
  storageKey,
  className = ''
}) {
  const terminalHost = useRef(null);
  const terminalRef = useRef(null);
  const fitAddonRef = useRef(null);
  const emulatorRef = useRef(null);
  const inputLineRef = useRef('');
  const bootOutputRef = useRef('');
  const terminalPaneRef = useRef(null);
  const [status, setStatus] = useState('Booting Alpine Linux...');
  const [progress, setProgress] = useState({ completedTasks: [], xp: 0 });
  const [quickKeysOpen, setQuickKeysOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : true
  );

  const sendToVm = (data) => {
    emulatorRef.current?.serial0_send(data);
  };

  const runCommand = (command) => {
    sendToVm(`${command}\r`);
    terminalRef.current?.focus();
  };

  useEffect(() => {
    let active = true;
    api.get('/terminal/progress', { params: { levelKey } })
      .then(({ data }) => {
        if (active && data?.data) setProgress(data.data);
      })
      .catch(() => {
        try {
          const saved = JSON.parse(localStorage.getItem(storageKey));
          if (saved) setProgress(saved);
        } catch { /* local progress is optional */ }
      });
    return () => { active = false; };
  }, [levelKey, storageKey]);

  useEffect(() => {
    if (!terminalHost.current) return;
    let disposed = false;
    let observer;
    let serialListener;
    const getFontSize = () => window.innerWidth < 640 ? 12 : 14;

    const terminal = new Terminal({
      cursorBlink: true,
      cursorStyle: 'block',
      convertEol: true,
      fontFamily: '"JetBrains Mono", "Cascadia Code", Consolas, monospace',
      fontSize: getFontSize(),
      scrollback: 4000,
      theme: {
        background: '#020617',
        foreground: '#e2e8f0',
        cursor: '#22c55e',
        selectionBackground: '#334155'
      }
    });
    const fitAddon = new FitAddon();
    terminal.loadAddon(fitAddon);
    terminal.open(terminalHost.current);
    fitAddon.fit();
    terminalRef.current = terminal;
    fitAddonRef.current = fitAddon;
    terminal.textarea?.setAttribute('inputmode', 'text');
    terminal.textarea?.setAttribute('autocapitalize', 'off');
    terminal.textarea?.setAttribute('autocomplete', 'off');
    terminal.textarea?.setAttribute('autocorrect', 'off');
    terminal.textarea?.setAttribute('spellcheck', 'false');

    const fitForViewport = () => {
      if (disposed) return;
      terminal.options.fontSize = getFontSize();
      requestAnimationFrame(() => fitAddon.fit());
    };
    window.addEventListener('resize', fitForViewport);
    window.addEventListener('orientationchange', fitForViewport);
    window.visualViewport?.addEventListener('resize', fitForViewport);

    const handleTerminalTap = () => {
      terminal.focus();
      requestAnimationFrame(() => terminal.textarea?.focus());
    };
    terminalHost.current.addEventListener('pointerdown', handleTerminalTap);

    const resolveLinuxImage = async () => {
      try {
        const response = await fetch(LOCAL_LINUX_IMAGE_URL, { method: 'HEAD' });
        return response.ok ? LOCAL_LINUX_IMAGE_URL : LINUX_IMAGE_URL;
      } catch {
        return LINUX_IMAGE_URL;
      }
    };

    const boot = async () => {
      try {
        setStatus('Booting Alpine Linux...');
        terminal.writeln('\x1b[1;32mCareerForge Linux VM\x1b[0m');
        terminal.writeln('Starting isolated in-browser Alpine environment...\r');
        const diskUrl = await resolveLinuxImage();

        const emulator = new V86({
          wasm_path: `${LOCAL_ROOT}/v86.wasm`,
          memory_size: 128 * 1024 * 1024,
          vga_memory_size: 8 * 1024 * 1024,
          bios: { url: `${LOCAL_ROOT}/seabios.bin` },
          vga_bios: { url: `${LOCAL_ROOT}/vgabios.bin` },
          cdrom: { url: diskUrl },
          autostart: true
        });
        emulatorRef.current = emulator;

        serialListener = (byte) => {
          if (disposed) return;
          const character = String.fromCharCode(byte);
          terminal.write(character);
          bootOutputRef.current = (bootOutputRef.current + character).slice(-2500);
          if (
            bootOutputRef.current.includes('login:') ||
            bootOutputRef.current.includes('# ') ||
            bootOutputRef.current.includes('$ ')
          ) {
            setStatus('Online');
          }
        };
        emulator.add_listener('serial0-output-byte', serialListener);

        terminal.onData((data) => {
          emulatorRef.current?.serial0_send(data);
          if (data === '\r' || data === '\n') {
            const command = inputLineRef.current.trim();
            inputLineRef.current = '';
            if (command) detectTaskCompletion(command);
          } else if (data === '\u007f') {
            inputLineRef.current = inputLineRef.current.slice(0, -1);
          } else if (data >= ' ') {
            inputLineRef.current += data;
          }
        });

        observer = new ResizeObserver(() => {
          if (!disposed) fitAddon.fit();
        });
        observer.observe(terminalHost.current);
      } catch (error) {
        console.error('Failed to boot Linux VM:', error);
        setStatus('Error');
        terminal.writeln('\r\n\x1b[1;31mThe Linux VM could not start.\x1b[0m');
        terminal.writeln('\x1b[90mCheck network access and reload the page.\x1b[0m');
      }
    };

    const detectTaskCompletion = async (command) => {
      for (const task of tasks) {
        if (progress.completedTasks.includes(task.id)) continue;
        let complete = false;
        if (task.id === 'make-directory') complete = /^mkdir\b/.test(command);
        if (task.id === 'create-file') complete = /^(touch|echo\b|cat\b)/.test(command);
        if (task.id === 'disk-usage') complete = /^(du|df)\b/.test(command);
        if (task.id === 'run-script') complete = /\bbash\b/.test(command) || /\bsh\b/.test(command);
        if (!complete) continue;

        try {
          const { data } = await api.post('/terminal/task', { levelKey, taskId: task.id });
          if (data?.data) {
            setProgress(data.data);
            try {
              localStorage.setItem(storageKey, JSON.stringify(data.data));
            } catch { /* local fallback is optional */ }
          }
        } catch {
          setProgress((previous) => {
            const completedTasks = previous.completedTasks.includes(task.id)
              ? previous.completedTasks
              : [...previous.completedTasks, task.id];
            const next = { ...previous, completedTasks, xp: previous.xp + 20 };
            try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* ignore */ }
            return next;
          });
        }
      }
    };

    boot();

    return () => {
      disposed = true;
      window.removeEventListener('resize', fitForViewport);
      window.removeEventListener('orientationchange', fitForViewport);
      window.visualViewport?.removeEventListener('resize', fitForViewport);
      terminalHost.current?.removeEventListener('pointerdown', handleTerminalTap);
      observer?.disconnect();
      if (emulatorRef.current && serialListener) {
        emulatorRef.current.remove_listener('serial0-output-byte', serialListener);
      }
      emulatorRef.current?.destroy();
      emulatorRef.current = null;
      terminal.dispose();
      terminalRef.current = null;
      fitAddonRef.current = null;
    };
  }, [levelKey, storageKey, tasks]);

  useEffect(() => {
    fitAddonRef.current?.fit();
  });

  useEffect(() => {
    const updateMobileHeight = () => {
      if (!terminalPaneRef.current) return;
      const isMobile = window.innerWidth < 768;
      if (!isMobile) {
        terminalPaneRef.current.style.removeProperty('--terminal-mobile-height');
        return;
      }
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      const availableHeight = Math.max(240, Math.min(520, viewportHeight - 170));
      terminalPaneRef.current.style.setProperty('--terminal-mobile-height', `${availableHeight}px`);
      requestAnimationFrame(() => fitAddonRef.current?.fit());
    };
    updateMobileHeight();
    window.addEventListener('resize', updateMobileHeight);
    window.addEventListener('orientationchange', updateMobileHeight);
    window.visualViewport?.addEventListener('resize', updateMobileHeight);
    return () => {
      window.removeEventListener('resize', updateMobileHeight);
      window.removeEventListener('orientationchange', updateMobileHeight);
      window.visualViewport?.removeEventListener('resize', updateMobileHeight);
    };
  }, []);

  const resetVm = () => {
    if (!emulatorRef.current) return;
    bootOutputRef.current = '';
    terminalRef.current?.clear();
    terminalRef.current?.writeln('\x1b[1;33mResetting Alpine Linux VM...\x1b[0m');
    setStatus('Booting Alpine Linux...');
    emulatorRef.current.restart();
  };

  const clearTerminal = () => {
    terminalRef.current?.clear();
    terminalRef.current?.focus();
  };

  const quickKeys = [
    ['ESC', '\u001b'],
    ['TAB', '\t'],
    ['CTRL+C', '\u0003'],
    ['↑', '\u001b[A'],
    ['↓', '\u001b[B'],
    ['←', '\u001b[D'],
    ['→', '\u001b[C'],
    ['/', '/'],
    ['-', '-'],
    ['|', '|'],
    ['~', '~'],
    ['.', '.'],
    ['*', '*'],
    ['>', '>']
  ];
  const starterCommands = [
    ['ls -la', 'ls -la'],
    ['pwd', 'pwd'],
    ['clear', 'clear'],
    ['help', 'help'],
    ['mkdir workspace', 'mkdir workspace'],
    ['cd workspace', 'cd workspace']
  ];

  return (
    <aside
      ref={terminalPaneRef}
      className={`flex min-w-0 max-w-full flex-col overflow-hidden bg-slate-950 h-[var(--terminal-mobile-height,55dvh)] min-h-[240px] max-h-[520px] sm:h-full sm:min-h-[360px] sm:max-h-none ${className}`}
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <FiTerminal className="text-green-400" />
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">{title}</p>
            <p className="flex items-center gap-1.5 text-[9px] font-bold text-slate-500">
              <span className={`h-2 w-2 rounded-full ${
                status === 'Online'
                  ? 'bg-emerald-400'
                  : status === 'Error'
                    ? 'bg-red-400'
                    : 'animate-pulse bg-amber-400'
              }`} />
              {status}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setQuickKeysOpen((open) => !open)}
            title={quickKeysOpen ? 'Hide quick keys' : 'Show quick keys'}
            aria-pressed={quickKeysOpen}
            className={`rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white ${quickKeysOpen ? 'bg-slate-800 text-emerald-400' : ''}`}
          >
            <FiCommand size={14} />
          </button>
          <button type="button" onClick={clearTerminal} title="Clear terminal" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
            <FiTrash2 size={14} />
          </button>
          <button type="button" onClick={resetVm} title="Reset VM" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
            <FiRefreshCw size={14} />
          </button>
        </div>
      </div>

      {tasks.length > 0 && (
        <div className="border-b border-slate-800 px-3 py-2">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">Level tasks</span>
            <span className="text-[9px] font-black text-green-400">
              {progress.completedTasks.length}/{tasks.length} • {progress.xp} XP
            </span>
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
      )}
      {quickKeysOpen && (
        <div className="border-b border-slate-800 bg-slate-950 px-2 py-1.5">
          <div className="flex gap-1.5 overflow-x-auto overscroll-x-contain pb-1 [-webkit-overflow-scrolling:touch]">
            {quickKeys.map(([label, sequence]) => (
              <button
                type="button"
                key={label}
                onClick={() => sendToVm(sequence)}
                className="min-h-10 min-w-12 shrink-0 touch-manipulation select-none rounded-lg border border-slate-700 bg-slate-900 px-2 text-xs font-black text-slate-200 active:bg-emerald-500/20 active:text-emerald-300"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="border-b border-slate-800 bg-slate-950 px-2 py-1.5">
        <div className="flex gap-1.5 overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch]">
          {starterCommands.map(([label, command]) => (
            <button
              type="button"
              key={label}
              onClick={() => runCommand(command)}
              className="min-h-10 shrink-0 touch-manipulation select-none whitespace-nowrap rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 text-[11px] font-black text-cyan-300 active:bg-cyan-500/25"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div
        ref={terminalHost}
        className="min-h-0 min-w-0 flex-1 touch-pan-y overscroll-contain p-2 select-none"
        style={{ WebkitOverflowScrolling: 'touch', overscrollBehavior: 'contain' }}
      />
    </aside>
  );
}
