import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { FiMenu, FiMessageSquare, FiSidebar, FiX } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import ApplicationSidebar from './ApplicationSidebar';
import ContentSkeleton from './ContentSkeleton';
import SnowfallBackground from './SnowfallBackground';
import './applicationTheme.css';

const GlobalAiChat = lazy(() => import('./GlobalAiChat'));

export default function Layout() {
  const location = useLocation();
  const { user, loading } = useAuth();
  const drawer = useRef(null);
  const main = useRef(null);
  const admin = /^\/admin(?:\/|$)/i.test(location.pathname);
  const editorRoute = /^(?:\/(?:topic|striver-a2z|contest)\/[^/]+|\/(?:ide|zero-to-coding)\/?$)/.test(location.pathname);
  const mode = editorRoute ? 'editor' : 'browse';
  const [sidebar, setSidebar] = useState({ editor: true, browse: false });
  const [savedTheme, setSavedTheme] = useState(() => localStorage.getItem('careerforge_theme'));
  const theme = savedTheme || 'dark';
  const [chatLoaded, setChatLoaded] = useState(false);
  const collapsed = sidebar[mode];
  const [snowEnabled, setSnowEnabled] = useState(() => {
    const saved = localStorage.getItem('careerforge_snow_enabled');
    if (saved !== null) return saved === 'true';
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [snowPalette, setSnowPalette] = useState(() => {
    const saved = localStorage.getItem('careerforge_snow_palette');
    return ['theme', 'pastel', 'classic'].includes(saved) ? saved : 'theme';
  });

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    return () => document.documentElement.classList.remove('dark');
  }, [theme]);
  useEffect(() => {
    const syncTheme = () => setSavedTheme(localStorage.getItem('careerforge_theme'));
    window.addEventListener('themechange', syncTheme);
    return () => {
      window.removeEventListener('themechange', syncTheme);
    };
  }, []);
  useEffect(() => {
    drawer.current?.close();
    if (location.hash === '#domains') document.getElementById('domains')?.scrollIntoView();
    else main.current?.scrollTo(0, 0);
  }, [location.pathname, location.hash]);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = () => { if (desktop.matches) drawer.current?.close(); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  const switchTheme = () => {
    localStorage.setItem('careerforge_theme', theme === 'dark' ? 'light' : 'dark');
    window.dispatchEvent(new Event('themechange'));
  };
  const toggleSnow = () => {
    setSnowEnabled((enabled) => {
      const next = !enabled;
      localStorage.setItem('careerforge_snow_enabled', String(next));
      return next;
    });
  };
  const changeSnowPalette = (event) => {
    const palette = event.target.value;
    setSnowPalette(palette);
    localStorage.setItem('careerforge_snow_palette', palette);
  };
  const renderSnowPalette = (compact = false) => (
    <select
      value={snowPalette}
      onChange={changeSnowPalette}
      aria-label="Snowfall color palette"
      title="Snowfall palette"
      className="h-8 max-w-[126px] rounded-lg border border-[#ECE8E4] bg-[#FFFFFF] px-2 text-xs font-bold text-[#13112B] shadow-sm outline-none transition-colors hover:border-[#00E5FF] focus:ring-2 focus:ring-[#00E5FF]/40 dark:border-[var(--border)] dark:bg-[var(--bg-card)] dark:text-[var(--text-main)] dark:hover:border-[#14B8A6]"
    >
      <option value="classic">Classic</option>
      <option value="theme">CareerForge Glow</option>
      <option value="pastel">Pastel</option>
    </select>
  );
  const renderSnowToggle = (showLabel = true) => (
    <button
      type="button"
      onClick={toggleSnow}
      aria-label={`Snowfall ${snowEnabled ? 'on' : 'off'}. Turn snowfall ${snowEnabled ? 'off' : 'on'}`}
      aria-pressed={snowEnabled}
      title={`Snow: ${snowEnabled ? 'On' : 'Off'}`}
      className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#ECE8E4] bg-[#FFFFFF] px-2.5 py-1 text-xs font-bold text-[#13112B] shadow-sm transition-colors hover:border-[#14B8A6] hover:bg-[#ECE8E4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]/50 dark:border-[var(--border)] dark:bg-[var(--bg-card)] dark:text-[var(--text-main)] dark:hover:border-[#14B8A6] dark:hover:bg-[var(--bg-sub)]"
    >
      <span aria-hidden="true" className="text-sm leading-none">❄</span>
      {showLabel && <span>Snow: {snowEnabled ? 'On' : 'Off'}</span>}
    </button>
  );
  const chatAvailable = user && !editorRoute && !location.pathname.startsWith('/admin') && location.pathname !== '/code-guru';
  const weatherRoute = /^(?:\/(?:roadmap|topic|striver-a2z|contest|ide|zero-to-coding|domains|dashboard)(?:\/|$))/i.test(location.pathname);

  return (
    <div data-app-theme={theme} className="careerforge-app flex h-[100dvh] min-w-0 bg-[var(--land-bg-alt)] text-[var(--land-text)]">
      {weatherRoute && <SnowfallBackground mode="snow" enabled={snowEnabled} snowPalette={snowPalette} />}
      <a className="app-skip-link" href="#main-content">Skip to content</a>
      {!admin && <aside className={'hidden shrink-0 flex-col border-r border-[var(--border)] bg-[var(--land-bg)] lg:flex ' +
        (collapsed ? 'w-16' : 'w-56 xl:w-60')}>
        <button type="button" onClick={() => setSidebar((value) => ({ ...value, [mode]: !collapsed }))}
          className="m-2 flex min-h-8 items-center gap-2 rounded-lg px-2 text-xs font-bold hover:bg-[var(--bg-sub)]"
          aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'} aria-expanded={!collapsed}>
          <FiSidebar size={17} className="shrink-0" />{!collapsed && 'Collapse navigation'}
        </button>
        <div className="m-2 flex flex-col gap-1.5">
          {renderSnowToggle(!collapsed)}
          {snowEnabled && renderSnowPalette(collapsed)}
        </div>
        <ApplicationSidebar collapse={collapsed} theme={theme} onThemeChange={switchTheme} />
      </aside>}

      <div className="flex min-w-0 flex-1 flex-col">
        {!admin && <header className="flex h-12 shrink-0 items-center gap-3 border-b border-[var(--border)] bg-[var(--land-bg)] px-3 lg:hidden">
          <button type="button" aria-label="Open navigation" onClick={() => drawer.current?.showModal()} className="rounded-lg p-2 hover:bg-[var(--bg-sub)]">
            <FiMenu size={20} />
          </button>
          <span className="text-logo-gradient font-black">CareerForge</span>
          <span className="ml-auto flex items-center gap-1.5">
            {renderSnowToggle(true)}
            {snowEnabled && renderSnowPalette(true)}
          </span>
          {!loading && !user && <span className="text-xs font-bold text-[var(--text-muted)]">Guest</span>}
        </header>}
        <main id="main-content" tabIndex={-1} ref={main} className={'min-h-0 min-w-0 flex-1 ' + (editorRoute ? 'overflow-hidden' : 'app-browse overflow-x-hidden overflow-y-auto')}>
          {admin && !['/admin', '/admin/', '/admin/users'].includes(location.pathname) &&
            <Link to="/admin" className="inline-block mx-5 my-3 text-sm font-semibold text-[var(--primary)]">Admin overview</Link>}
          <Suspense key={user?._id || 'guest'} fallback={<ContentSkeleton />}>
            {loading ? <ContentSkeleton title="Restoring your session" /> : <Outlet />}
          </Suspense>
        </main>
      </div>

      {!admin && <dialog ref={drawer} aria-label="Navigation"
        onClick={(event) => { if (event.target === drawer.current) drawer.current.close(); }}
        className="fixed inset-y-0 left-0 m-0 h-[100dvh] max-h-none w-72 max-w-[85vw] bg-[var(--land-bg)] text-[var(--text-main)] backdrop:bg-black/40 lg:hidden">
        <div className="relative flex h-full flex-col">
          <button type="button" aria-label="Close navigation" onClick={() => drawer.current.close()}
            className="absolute right-2 top-3 rounded-lg p-2 hover:bg-[var(--bg-sub)]"><FiX size={20} /></button>
          <ApplicationSidebar theme={theme} onThemeChange={switchTheme} onNavigate={() => drawer.current.close()} />
        </div>
      </dialog>}

      {chatAvailable && (chatLoaded ? <Suspense fallback={null}><GlobalAiChat initiallyOpen /></Suspense> : (
        <button type="button" aria-label="Open Code Guru chat" onClick={() => setChatLoaded(true)}
          className="app-chat-launcher fixed bottom-5 right-5 z-30 rounded-full bg-[var(--primary)] p-3 text-white shadow-md"><FiMessageSquare size={22} /></button>
      ))}
    </div>
  );
}
