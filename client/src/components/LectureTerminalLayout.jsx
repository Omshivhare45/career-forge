import { useEffect, useMemo, useRef, useState } from 'react';
import { FiMonitor, FiTerminal } from 'react-icons/fi';
import LinuxTerminal from './LinuxTerminal';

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
  const layoutRef = useRef(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileTab, setMobileTab] = useState('lecture');
  const [split, setSplit] = useState(58);
  const [dragging, setDragging] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );
  const storageKey = useMemo(() => `careerforge-terminal:${levelKey}`, [levelKey]);

  useEffect(() => {
    const updateViewport = () => setIsMobile(window.innerWidth < 1024);
    updateViewport();
    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', updateViewport);
    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
    };
  }, []);

  useEffect(() => {
    if (!dragging) return;
    const move = (event) => {
      const container = layoutRef.current;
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

  return (
    <section className={`lecture-terminal-layout h-full w-full max-w-full overflow-x-hidden ${className}`}>
      <div className="lg:hidden mb-2 flex gap-2">
        <button type="button" onClick={() => setMobileTab('lecture')} className={`flex-1 rounded-lg px-3 py-2 text-xs font-black ${mobileTab === 'lecture' ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)] text-[var(--text-muted)]'}`}>
          <FiMonitor className="mr-1 inline" /> Lecture
        </button>
        <button type="button" onClick={() => setMobileTab('terminal')} className={`flex-1 rounded-lg px-3 py-2 text-xs font-black ${mobileTab === 'terminal' ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)] text-[var(--text-muted)]'}`}>
          <FiTerminal className="mr-1 inline" /> Terminal
        </button>
      </div>
      <div ref={layoutRef} className="flex h-full min-h-0 w-full max-w-full flex-col overflow-x-hidden lg:flex-row">
        <div
          className={`${mobileTab !== 'lecture' ? 'hidden lg:block' : 'block'} min-h-0 min-w-0 shrink-0`}
          style={{ width: isMobile ? '100%' : (collapsed ? '100%' : `calc(${split}% - 2px)`) }}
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
              style={{ width: isMobile ? '100%' : `calc(${100 - split}% - 2px)` }}
            >
              <LinuxTerminal
                levelKey={levelKey}
                title={title}
                tasks={tasks}
                storageKey={storageKey}
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
