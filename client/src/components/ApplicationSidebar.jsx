import { profilePath } from '../utils/profilePath';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { FiSidebar, FiChevronDown, FiChevronUp, FiAward, FiBarChart2, FiBookOpen, FiCode, FiGrid, FiLogOut, FiMap, FiMoon, FiSettings, FiShield, FiSun, FiUser, FiVideo, FiLayers, FiHelpCircle, FiMessageSquare, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { loginPath } from '../utils/guestNavigation';
import logo from '../assets/logo-sidebar.png';

import { useId, useRef, useState } from 'react';

const browseLinks = [
  ['/dashboard', 'Dashboard', FiGrid],
  ['/roadmap', 'Roadmaps', FiMap],
];

export default function ApplicationSidebar({ collapse = false, onToggle, theme, onThemeChange, onNavigate }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const menuId = useId();
  const menu = useRef(null);
  const [brokenPhoto, setBrokenPhoto] = useState(null);
  const initial = (user?.fullName?.trim() || user?.username || 'U')[0].toUpperCase();
  const closeMenu = () => menu.current?.hidePopover();
  const visit = () => { closeMenu(); onNavigate?.(); };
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
  const [sheetsOpen, setSheetsOpen] = useState(true);
  const sheets = [
    ['/striver-a2z', 'Striver A2Z Sheet', FiBookOpen],
    ['/contest', 'Contests', FiAward],
  ];
  const practice = [
    ...(user?.role === 'mentor' ? [] : [
      ['/placement/aptitude', 'Aptitude', FiBarChart2],
      ['/placement/reasoning', 'Logical Reasoning', FiLayers],
      ['/placement/verbal', 'Verbal Ability', FiBookOpen],
    ]),
  ];
  const links = adminView ? [...adminLinksFull, ['/dashboard', 'Learner Dashboard', FiGrid]] : [
    ...(user?.role === 'mentor' ? [['/mentor', 'My students', FiUser]] : []),
    ...browseLinks,
  ];
  const item = 'flex min-h-10 items-center rounded-lg py-1.5 text-sm font-medium ' + (collapse ? 'justify-center px-0' : 'gap-3 px-3');
  const label = (text, style = '') => <span className={collapse ? 'sr-only' : 'min-w-0 truncate ' + style}>{text}</span>;
  return (
    <div className="app-sidebar-body flex min-h-0 min-w-0 flex-1 flex-col">
      <div className={'flex shrink-0 items-center px-3 ' + (collapse ? 'flex-col py-2' : 'h-16 justify-between')}>
        <Link to="/" onClick={onNavigate} className="app-wordmark flex items-center gap-2" aria-label="CareerForge home">
          <img src={logo} width="30" height="30" className="rounded-lg" alt="" />
          {label('CareerForge', 'text-lg font-bold')}
        </Link>
        {onToggle && <button type="button" onClick={onToggle} aria-expanded={!collapse}
          aria-label={collapse ? 'Expand navigation' : 'Collapse navigation'}
          title={collapse ? 'Expand navigation' : 'Collapse navigation'}
          className="grid size-10 place-items-center rounded-lg text-[var(--land-nav)] hover:bg-[var(--bg-sub)]">
          <FiSidebar size={17} />
        </button>}
      </div>
      <nav aria-label="Main navigation" className="app-navigation min-h-0 flex-1 overflow-y-auto px-2">
        {!collapse && <div className="sidebar-caption">{adminView ? 'Administration' : 'Workspace'}</div>}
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
                : 'text-[var(--land-nav)] hover:bg-[var(--bg-sub)]')}>
            <Icon size={18} className="shrink-0" />{label(name)}
          </NavLink>
        ))}
        {!adminView && <>
          {!collapse && <>
            <div className="sidebar-caption mt-4">Practice</div>
            <button type="button" className={item + ' w-full'} aria-expanded={sheetsOpen}
              onClick={() => setSheetsOpen(open => !open)}>
              <FiLayers size={18} />DSA Sheets
              {sheetsOpen ? <FiChevronUp className="ml-auto" /> : <FiChevronDown className="ml-auto" />}
            </button>
          </>}
          {(collapse || sheetsOpen) && (
            <div className={collapse ? 'contents' : 'sheet-submenu'}>
              {sheets.map(([path,name,Icon]) =>
                <NavLink key={path} to={path} title={name} onClick={onNavigate} className={collapse ? item : 'sheet-link'}>
                  {collapse && <Icon size={18} />}{label(name)}
                </NavLink>)}
            </div>
          )}
          {practice.map(([path,name,Icon]) =>
            <NavLink key={path} to={path} title={name} onClick={onNavigate} className={item}>
              <Icon size={18} />{label(name)}
            </NavLink>)}
        </>}
      </nav>
      {!adminView && <nav aria-label="Tools" className="sidebar-tools shrink-0 border-t border-[var(--border)] p-2">
        {user?.role === 'admin' && <NavLink to="/admin" title="Administration" onClick={onNavigate} className={item}><FiShield size={18}/>{label('Administration')}</NavLink>}
        <NavLink to="/ide" title="Code Editor" onClick={onNavigate} className={item}><FiCode size={18}/>{label('Code Editor')}</NavLink>
      </nav>}
      <div className={'flex shrink-0 border-t border-[var(--border)] py-3 ' + (collapse ? 'justify-center' : 'px-4')}>
        <button type="button" popoverTarget={menuId} aria-label="Account options" title="Account options"
          className="grid size-10 place-items-center overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-sub)] text-sm font-semibold hover:ring-2 hover:ring-[var(--border)]">
          {user?.avatar && brokenPhoto !== user.avatar
            ? <img src={user.avatar} alt="" className="size-full object-cover" onError={() => setBrokenPhoto(user.avatar)} />
            : user ? initial : <FiUser size={18} />}
        </button>
        <div popover="auto" ref={menu} id={menuId} className="sidebar-tools sidebar-account">
          {user && user.role !== 'mentor' && <>
            <Link to={profilePath(user.username)} onClick={visit}><FiUser />My Space</Link>
            <Link to="/setup-profile" onClick={visit}><FiSettings />Settings</Link>
          </>}
          <button type="button" onClick={() => { closeMenu(); onThemeChange(); }}>
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
          {user ? <button type="button" onClick={() => { visit(); logout(); navigate('/dashboard', { replace: true }); }}>
            <FiLogOut />Sign out
          </button> : <Link to={loginPath(location)} onClick={visit}><FiUser />Sign in</Link>}
        </div>
      </div>
    </div>
  );
}
