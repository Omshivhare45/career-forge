import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiArrowRight, FiBookOpen, FiCalendar, FiCode, FiLayers, FiSearch, FiZap } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getDomainDirectory } from '../api/curriculum';
import api from '../api/axios';
import { partitionDomains } from '../utils/domainAvailability';
import PathwayCard from '../components/PathwayCard';
import './dashboardPathways.css';
import { roadmapPath, validatedReturnPath } from '../utils/guestNavigation';

const domainProgressKey = (slug) =>
  ({ 'web-development': 'webdev', 'open-source': 'opensource' })[slug] || slug;

function ProgressBar({ value }) {
  const percent = Math.max(0, Math.min(100, Number(value) || 0));
  return <progress aria-label="Learning progress" className="h-2 w-full accent-[var(--primary)]" value={percent} max="100" />;
}

function DashboardContent({ user, refreshUser }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [domains, setDomains] = useState(null);
  const [summary, setSummary] = useState(null);
  const [summaryFailed, setSummaryFailed] = useState(false);
  const [domainsFailed, setDomainsFailed] = useState(false);
  const [selection, setSelection] = useState(null);
  const [domainReload, setDomainReload] = useState(0);
  const [domainSearch, setDomainSearch] = useState('');

  useEffect(() => {
    let active = true;
    getDomainDirectory().then((items) => { if (active) { setDomains(items); setDomainsFailed(false); } })
      .catch(() => { if (active) setDomainsFailed(true); });
    return () => { active = false; };
  }, [domainReload]);

  const userId = user?._id;
  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    api.get('/progress/dashboard', { params: { view: 'summary' }, signal: controller.signal })
      .then(({ data }) => setSummary(data.data))
      .catch(() => { if (!controller.signal.aborted) setSummaryFailed(true); });
    return () => controller.abort();
  }, [userId]);

  const account = summary?.user || user;
  const activeDomain = account?.activeDomain || account?.selectedDomain;
  const activeDomainId = activeDomain?._id || activeDomain;
  const progress = (slug) => account?.domainsProgress?.[domainProgressKey(slug)] || {};
  const activeSlug = activeDomain?.slug || domains?.find(item => item._id === activeDomainId)?.slug;
  const activeProgress = progress(activeSlug);
  const lastTopic = activeProgress.lastOpenedTopic?._id || activeProgress.lastOpenedTopic;
  const activeDomainName = activeDomain?.name || domains?.find((item) => item._id === activeDomainId)?.name;
  const recent = summary?.recentActivity?.slice().reverse() || [];
  const overall = account?.domainsProgress
    ? Object.values(account.domainsProgress).filter((item) => item.completedTopicsCount || item.completedTopics?.length || item.overallProgress)
    : [];
  const overallProgress = overall.length
    ? Math.round(overall.reduce((sum, item) => sum + (item.overallProgress || 0), 0) / overall.length)
    : 0;

  const { available, upcoming } = partitionDomains(domains || []);
  const searchTerm = domainSearch.trim().toLowerCase();
  const matchesSearch = (domain) => !searchTerm ||
    `${domain.name} ${domain.slug} ${domain.shortDescription || ''}`.toLowerCase().includes(searchTerm);
  const availableDomains = available.filter(matchesSearch);
  const upcomingDomains = upcoming.filter(matchesSearch);

  const selectDomain = async (domainId, lessonPath) => {
    if (selection) return;
    setSelection(domainId);
    const next = validatedReturnPath(params.get('next'), user?.role) || lessonPath;
    try {
      if (domainId !== activeDomainId) await api.post('/progress/select-domain', { domainId });
      const fresh = domainId === activeDomainId ? user : await refreshUser();
      if (fresh?.profile?.isProfileComplete) {
        if (next) navigate(next);
        else if (domains?.find(domain => domain._id === domainId)?.slug === 'dsa') navigate('/roadmap', { state: { domainId } });
        else navigate(roadmapPath(domainId));
      } else {
        navigate(next ? '/setup-profile?' + new URLSearchParams({ next }) : '/setup-profile');
      }
    } catch {
      toast.error('Could not select this learning domain.');
    } finally {
      setSelection(null);
    }
  };

  return (
    <div className="dashboard-home dashboard-content mx-auto w-full max-w-6xl space-y-6 px-4 py-5 sm:px-7 lg:py-7">
      <header className="dash-header">
        <h1 className="dashboard-title">{user ? 'Welcome back, ' + (user.fullName?.split(' ')[0] || 'learner') : 'Learning dashboard'}</h1>
        <nav className="dash-tools" aria-label="Learning shortcuts">
          <Link to="/ide"><FiCode />Code editor</Link>
          <Link to="/striver-a2z"><FiLayers />A2Z DSA sheet</Link>
          {user && <Link to="/profile">My profile <FiArrowRight /></Link>}
        </nav>
      </header>

      {activeDomainId && <section className="dash-resume" aria-label="Continue learning">
        <FiBookOpen aria-hidden="true" />
        <div>
          <strong>{activeDomainName || 'Your learning path'}</strong>
          <p>{summary?.currentPhaseData?.name && <>{summary.currentPhaseData.name} &middot; </>}{activeProgress.overallProgress || 0}% complete</p>
        </div>
        <Link to={lastTopic ? '/topic/' + encodeURIComponent(lastTopic) : roadmapPath(activeDomainId)}>
          Resume learning <FiArrowRight />
        </Link>
      </section>}

      <section id="domains" aria-labelledby="learning-domains" className="pathway-section">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="learning-domains" className="dashboard-section-title">Learning paths</h2>
          <label className="dash-search flex min-h-11 w-full items-center gap-2 border border-[var(--border)] bg-[var(--bg-card)] px-3 text-[var(--text-muted)] sm:w-72">
            <FiSearch aria-hidden="true" />
            <input type="search" aria-label="Search learning paths" placeholder="Search learning paths"
              value={domainSearch} onChange={(event) => setDomainSearch(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)]" />
          </label>
        </div>
        {domainsFailed ? <p role="status">Domains are unavailable. <button className="pathway-link underline" type="button" onClick={() => setDomainReload((count) => count + 1)}>Try again</button></p>
          : domains === null ? <div role="status" aria-label="Loading domains" className="pathway-grid">{[0, 1, 2].map((key) => <div key={key} className="h-52 animate-pulse rounded-sm border border-[var(--border)] bg-[var(--land-bg)] motion-reduce:animate-none" />)}</div>
          : domains.length === 0 ? <p className="text-sm text-[var(--land-nav)]">No learning domains are available yet.</p>
          : !availableDomains.length && !upcomingDomains.length ? <p className="text-sm text-[var(--land-nav)]">No paths match &ldquo;{domainSearch}&rdquo;. <button type="button" className="pathway-link underline" onClick={() => setDomainSearch('')}>Clear search</button></p>
          : availableDomains.length > 0 && <div className="pathway-grid">
            {availableDomains.map((domain) => {
              const selected = domain._id === activeDomainId;
              return <PathwayCard compact key={domain._id} domain={domain} selected={selected}
                progress={user ? Number(progress(domain.slug).overallProgress) || 0 : undefined}
                selection={selection} onSelect={user && (!selected || params.has("next")) ? selectDomain : undefined} />;
            })}
          </div>}
      </section>

      {user && <section className="dash-metrics" aria-label="Your progress">
        <div data-tone="blue"><FiZap /><dl><dt>Total XP</dt><dd>{account?.totalXP ?? account?.xp ?? 0}</dd></dl></div>
        <div data-tone="gold"><FiCalendar /><dl><dt>Day streak</dt><dd>{account?.dailyStreak ?? 0}</dd></dl></div>
        <div data-tone="mint"><dl><dt>Overall progress</dt><dd>{overallProgress}%</dd></dl><ProgressBar value={overallProgress} /></div>
      </section>}

      {!domainsFailed && domains?.length > 0 && !availableDomains.length && !searchTerm &&
        <p role="status">No tracks are available right now.</p>}
      {!domainsFailed && upcomingDomains.length > 0 && (
        <details className="dash-upcoming" key={searchTerm ? 'search' : 'browse'} open={Boolean(searchTerm)}>
          <summary>Coming soon <span>({upcomingDomains.length})</span></summary>
          <div className="pathway-grid">
            {upcomingDomains.map(domain => <PathwayCard compact key={domain._id} domain={domain} comingSoon />)}
          </div>
        </details>
      )}

      {user && <section className="card p-4 sm:p-5">
        <h2 className="text-lg font-black">Recent activity</h2>
        {recent.length ? <ul className="mt-2 divide-y divide-[var(--border)]">
          {recent.map((item, index) => <li key={String(item.topicId?._id || index) + index} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
            {item.topicId ? <Link className="font-bold text-[var(--primary)]" to={'/topic/' + item.topicId._id}>{item.topicId.title}</Link> : <span>Completed topic</span>}
            {item.completedAt && <time className="text-[var(--text-muted)]" dateTime={item.completedAt}>{new Date(item.completedAt).toLocaleDateString()}</time>}
          </li>)}
        </ul> : <p className="mt-2 text-sm text-[var(--text-muted)]">{summaryFailed ? 'Learning activity is unavailable.' : summary ? 'Finish a lesson to see it here.' : 'Loading recent activity...'}</p>}
      </section>}
    </div>
  );
}

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  return <DashboardContent key={user?._id || 'guest'} user={user} refreshUser={refreshUser} />;
}
