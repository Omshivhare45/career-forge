import { profilePath } from '../utils/profilePath';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { FiAward, FiBarChart2, FiBookOpen, FiCode, FiGrid, FiLogOut, FiMap, FiMoon, FiSettings, FiShield, FiSun, FiUser, FiVideo, FiLayers, FiHelpCircle, FiMessageSquare, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { loginPath } from '../utils/guestNavigation';
import logo from '../assets/logo-sidebar.png';

import { useEffect, useState } from 'react';

const SNOW_ENABLED_KEY = 'careerforge_snow_enabled';
const SNOW_PALETTE_KEY = 'careerforge_snow_palette';

const browseLinks = [
  ['/dashboard', 'Dashboard', FiGrid],
  ['/roadmap', 'Roadmaps', FiMap],
  ['/striver-a2z', 'Striver A2Z Sheet', FiBookOpen],
  ['/contest', 'Contest', FiAward],
  ['/ide', 'Code Editor', FiCode],
];

export default function ApplicationSidebar({ collapse = false, theme, onThemeChange, onNavigate }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [snowEnabled, setSnowEnabled] = useState(() => {
    try {
      const stored = localStorage.getItem(SNOW_ENABLED_KEY);
      if (stored === 'true') return true;
      if (stored === 'false') return false;
    } catch {
      // Fall back to the motion preference.
    }
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [snowPalette, setSnowPalette] = useState(() => {
    try {
      const stored = localStorage.getItem(SNOW_PALETTE_KEY);
      if (['theme', 'pastel', 'classic'].includes(stored)) return stored;
    } catch {
      // Fall back to the theme palette.
    }
    return 'theme';
  });

  useEffect(() => {
    const sync = () => {
      try {
        const storedEnabled = localStorage.getItem(SNOW_ENABLED_KEY);
        if (storedEnabled === 'true') setSnowEnabled(true);
        if (storedEnabled === 'false') setSnowEnabled(false);
        const storedPalette = localStorage.getItem(SNOW_PALETTE_KEY);
        if (['theme', 'pastel', 'classic'].includes(storedPalette)) setSnowPalette(storedPalette);
      } catch {
        // Ignore unavailable storage.
      }
    };
    window.addEventListener('storage', sync);
    window.addEventListener('careerforge-snow-change', sync);
    window.addEventListener('careerforge-snow-palette-change', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('careerforge-snow-change', sync);
      window.removeEventListener('careerforge-snow-palette-change', sync);
    };
  }, []);

  const toggleSnow = () => {
    const next = !snowEnabled;
    setSnowEnabled(next);
    try {
      localStorage.setItem(SNOW_ENABLED_KEY, String(next));
    } catch {
      // State remains active for this session.
    }
    window.dispatchEvent(new CustomEvent('careerforge-snow-change'));
  };

  const changeSnowPalette = (event) => {
    const next = event.target.value;
    setSnowPalette(next);
    try {
      localStorage.setItem(SNOW_PALETTE_KEY, next);
    } catch {
      // State remains active for this session.
    }
    window.dispatchEvent(new CustomEvent('careerforge-snow-palette-change'));
  };
  const adminView = location.pathname.split('/')[1] === 'admin' && user?.role === 'admin';
  const adminLinksFull = [
    ['/admin', 'Overview', FiGrid],
    ['/admin/users', 'Users', FiUser],
    ['/admin#analytics', 'Analytics', FiBarChart2],
    ['/admin/platform-analytics', 'Platform analytics', FiBarChart2],
    ['/admin/audience', 'Audience', FiUser],
    ['/admin#domains', 'Domains', FiLayers],
    ['/admin#topics', 'Video links', FiVideo],
    ['/admin/topics', 'Topics', FiBookOpen],
    ['/admin/problems', 'Problems', FiCode],
    ['/admin/submissions', 'Submissions', FiCheckCircle],
    ['/admin/contest', 'Contest', FiAward],
    ['/admin#assessments', 'Assessments', FiHelpCircle],
    ['/admin#feedback', 'Feedback', FiMessageSquare],
  ];
  const links = adminView ? [...adminLinksFull, ['/dashboard', 'Learner Dashboard', FiGrid]] : [
    ...(user?.role === 'mentor' ? [['/mentor', 'My students', FiUser]] : []),
    ...browseLinks,
    ...(user?.role === 'admin' ? [['/admin', 'Administration', FiShield]] : []),
  ];
  const item = 'flex min-h-11 items-center rounded-lg py-2 text-sm font-medium ' + (collapse ? 'justify-center px-0' : 'gap-3 px-3');
  const label = (text, style = '') => <span className={collapse ? 'sr-only' : 'min-w-0 truncate ' + style}>{text}</span>;
  return (
    <div className="app-sidebar-body flex min-h-0 min-w-0 flex-1 flex-col">
      <Link to="/" onClick={onNavigate} className={'app-wordmark flex h-16 shrink-0 items-center font-black ' + (collapse ? 'justify-center' : 'gap-2.5 px-3')} aria-label="CareerForge home">
        <img src={logo} width="32" height="32" className="rounded-lg shrink-0" alt="" />
        {label('CareerForge', 'text-logo-gradient text-xl')}
      </Link>
      <nav aria-label="Main navigation" className="app-navigation min-h-0 flex-1 overflow-y-auto px-2 py-2 space-y-1">
        {links.map(([path, name, Icon]) => (
          adminView && path.startsWith('/admin') && (path === '/admin' || path.includes('#')) ?
            <Link key={path} to={path} onClick={onNavigate} title={collapse ? name : undefined}
              aria-current={location.pathname + location.hash === path ? 'page' : undefined}
              className={item + ' text-[var(--land-nav)] hover:bg-[var(--bg-sub)] aria-[current=page]:bg-[var(--brand-green-light)] aria-[current=page]:text-[var(--primary)]'}>
              <Icon size={18} />{label(name)}
            </Link> :
          <NavLink key={path} to={path} onClick={onNavigate} title={collapse ? name : undefined}
            end={path === '/admin'}
            className={({ isActive }) => item + ' ' +
              (isActive || (path === '/roadmap' && /^\/(topic|dsa)\//.test(location.pathname))
                || (path === '/dashboard' && location.pathname === '/domains')
                || (path === '/admin/users' && location.pathname === '/admin')
                ? 'bg-[var(--brand-green-light)] text-[var(--brand-green)]'
                : 'text-[var(--land-nav)] hover:bg-[var(--brand-green-light)] hover:text-[var(--brand-green)]')}>
            <Icon size={18} className="shrink-0" />{label(name)}
          </NavLink>
        ))}
      </nav>
      <div className="shrink-0 border-t border-[var(--border)] px-2 py-2 space-y-1">
        <button
          type="button"
          onClick={toggleSnow}
          aria-pressed={snowEnabled}
          aria-label={snowEnabled ? 'Turn snowfall off' : 'Turn snowfall on'}
          title={snowEnabled ? 'Snow: On' : 'Snow: Off'}
          className={item + ' w-full min-h-8 py-1.5 text-xs hover:bg-[var(--bg-sub)]'}
        >
          <span aria-hidden="true" className="shrink-0 text-base leading-none">❄</span>
          {label(`Snow: ${snowEnabled ? 'On' : 'Off'}`)}
        </button>
        {snowEnabled && !collapse && (
          <div className="flex h-8 items-center gap-2 rounded-lg px-2 text-xs text-[var(--land-nav)]">
            <label className="min-w-0 shrink-0 font-bold" htmlFor="careerforge-snow-palette">Palette</label>
            <select
              id="careerforge-snow-palette"
              value={snowPalette}
              onChange={changeSnowPalette}
              aria-label="Snowfall palette"
              className="h-7 min-w-0 flex-1 cursor-pointer rounded-md border border-[var(--border)] bg-[var(--land-bg)] px-2 text-xs font-bold text-[var(--land-text)] outline-none"
            >
              <option value="classic">Classic</option>
              <option value="theme">Glow</option>
              <option value="pastel">Pastel</option>
            </select>
          </div>
        )}
        <button type="button" className={item + ' w-full hover:bg-[var(--bg-sub)]'} title={theme === 'dark' ? 'Use light mode' : 'Use dark mode'}
          onClick={onThemeChange}>
          {theme === 'dark' ? <FiSun size={18} className="shrink-0" /> : <FiMoon size={18} className="shrink-0" />}
          {label(theme === 'dark' ? 'Light mode' : 'Dark mode')}
        </button>
        {user ? <>
          {user.role !== 'mentor' && <>
          <Link to={profilePath(user?.username)} onClick={onNavigate} className={item + ' hover:bg-[var(--bg-sub)]'} title="My Space">
            <FiUser size={18} className="shrink-0" />{label('My Space')}
          </Link>
          <Link to="/setup-profile" onClick={onNavigate} className={item + ' hover:bg-[var(--bg-sub)]'} title="Settings">
            <FiSettings size={18} className="shrink-0" />{label('Settings')}
          </Link>
          </>}
          <button type="button" className={item + ' w-full hover:bg-[var(--bg-sub)]'} title="Sign out"
            onClick={() => { logout(); onNavigate?.(); navigate('/dashboard', { replace: true }); }}>
            <FiLogOut size={18} className="shrink-0" />{label('Sign out')}
          </button>
        </> : (
          <Link to={loginPath(location)} onClick={onNavigate} className={item + ' bg-[var(--brand-green-light)] text-[var(--brand-green)]'} title="Guest / Sign In">
            <FiUser size={18} className="shrink-0" />{label('Guest / Sign In')}
          </Link>
        )}
      </div>
    </div>
  );
}
