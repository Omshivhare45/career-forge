import { learnerRoles, isLearner } from '../../utils/practiceRoles.js';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiBarChart2, FiBookOpen, FiCode, FiGrid, FiLayers, FiMessageSquare,
  FiPlus, FiSearch, FiTrash2, FiUser, FiX
} from 'react-icons/fi';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from 'recharts';
import api from '../../api/axios';


const sections = [
  ['overview', 'Overview', FiGrid],
  ['users', 'Users', FiUser],
  ['analytics', 'Analytics', FiBarChart2],
  ['domains', 'Domains', FiLayers],
  ['topics', 'Video links', FiBookOpen],
  ['assessments', 'Assessments', FiCode],
  ['feedback', 'Feedback', FiMessageSquare],
];

const emptyDomain = {
  name: '',
  slug: '',
  shortDescription: '',
  estimatedDuration: '4-6 months',
  difficultyLevel: 'beginner',
};

const emptyAssessment = {
  title: '',
  description: '',
  domainId: '',
  platform: 'HackerRank',
  assessmentLink: '',
  passingScore: 60,
};

function Metric({ label, value, accent = false }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4 shadow-sm">
      <dt className="text-[11px] font-black uppercase tracking-[0.12em] text-[var(--text-muted)]">{label}</dt>
      <dd className={`mt-2 text-2xl font-black ${accent ? 'text-[var(--primary)]' : 'text-[var(--land-text)]'}`}>
        {value?.toLocaleString?.() ?? value ?? '—'}
      </dd>
    </div>
  );
}

export default function AdminDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const hashSection = location.hash.slice(1);
  const activeTab = sections.some(([key]) => key === hashSection)
    ? hashSection
    : location.pathname === '/admin/users'
      ? 'users'
      : 'overview';

  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [domains, setDomains] = useState([]);
  const [topics, setTopics] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsRange, setAnalyticsRange] = useState('30d');
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [mentorChoice, setMentorChoice] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [customXp, setCustomXp] = useState(0);
  const [customProgress, setCustomProgress] = useState(0);
  const [customPhase, setCustomPhase] = useState(0);
  const [showDomain, setShowDomain] = useState(false);
  const [domainForm, setDomainForm] = useState(emptyDomain);
  const [editingDomain, setEditingDomain] = useState(null);
  const [showAssessment, setShowAssessment] = useState(false);
  const [assessmentForm, setAssessmentForm] = useState(emptyAssessment);
  const [editingAssessment, setEditingAssessment] = useState(null);
  const [selectedDomainForTopics, setSelectedDomainForTopics] = useState('');


  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setErrors([]);
      const requests = [
        ['/admin/stats', setStats, 'Admin counts'],
        ['/admin/users', setUsers, 'Users'],
        ['/domains?view=directory', setDomains, 'Domains'],
        ['/feedback', setFeedback, 'Feedback'],
        ['/assessments', setAssessments, 'Assessments'],
        ['/topics/all', setTopics, 'Topics'],
      ];
      await Promise.all(requests.map(async ([path, update, label]) => {
        try {
          const response = await api.get(path, { signal: controller.signal });
          update(response.data.data || []);
        } catch {
          if (!controller.signal.aborted) setErrors((current) => [...current, `Could not load ${label}.`]);
        }
      }));
      setLoading(false);
    };
    load();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (activeTab !== 'analytics') return;
    const controller = new AbortController();
    const load = async () => {
      setAnalyticsLoading(true);
      setAnalytics(null);
      try {
        const response = await api.get('/admin/analytics', {
          params: { range: analyticsRange },
          signal: controller.signal,
        });
        setAnalytics(response.data.data);
      } catch {
        if (!controller.signal.aborted) {
          setErrors((current) => current.includes('Could not load analytics.')
            ? current
            : [...current, 'Could not load analytics.']);
        }
      } finally {
        if (!controller.signal.aborted) setAnalyticsLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, [activeTab, analyticsRange]);

  const filteredUsers = useMemo(() => {
    const search = query.trim().toLowerCase();
    return users.filter((user) => {
      const matchesSearch = !search || [user.fullName, user.email, user.role]
        .some((value) => value?.toLowerCase().includes(search));
      const matchesRole = roleFilter === 'all' || user.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, query, roleFilter]);

  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const visibleUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize);

  const progressKey = (user) => {
    const slug = (user.activeDomain?.slug || user.selectedDomain?.slug || 'dsa').toLowerCase();
    if (slug.includes('web')) return 'webdev';
    if (slug.includes('open') || slug.includes('git')) return 'opensource';
    if (slug === 'system-design' || slug === 'spring-boot') return slug;
    if (slug.includes('devops')) return 'devops';
    return 'dsa';
  };

  const openUser = (user) => {
    const progress = user.domainsProgress?.[progressKey(user)] || {};
    setMentorChoice(user.assignedMentor || '');
    setSelectedUser(user);
    setCustomXp(progress.xp || 0);
    setCustomProgress(progress.overallProgress || 0);
    setCustomPhase(progress.currentPhase || 0);
  };

  const saveMentor = async () => {
    const id = selectedUser._id;
    setAssigning(true);
    try {
      const response = await api.put('/admin/users/' + id + '/mentor', { mentorId: mentorChoice || null });
      const assignedMentor = response.data.data.assignedMentor;
      const update = user => user?._id === id ? { ...user, assignedMentor } : user;
      setUsers(current => current.map(update));
      setSelectedUser(update);
      toast.success(assignedMentor ? 'Mentor assigned' : 'Mentor removed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update the mentor.');
    } finally { setAssigning(false); }
  };

  const saveUserProgress = async () => {
    if (!selectedUser) return;
    try {
      const response = await api.put(`/admin/users/${selectedUser._id}/progress`, {
        xp: Number(customXp),
        overallProgress: Number(customProgress),
        currentPhase: Number(customPhase),
      });
      setUsers((current) => current.map((user) => user._id === selectedUser._id ? response.data.data : user));
      setSelectedUser(response.data.data);
      toast.success('User progress updated');
    } catch {
      toast.error('Failed to update user progress');
    }
  };

  const changeRole = async (userId, role) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role });
      setUsers((current) => current.map((user) => user._id === userId ? { ...user, role } : user));
      toast.success('Role updated');
    } catch {
      toast.error('Failed to update role');
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers((current) => current.filter((user) => user._id !== userId));
      setSelectedUser(null);
      toast.success('User deleted');
    } catch {
      toast.error('Failed to delete user');
    }
  };

  const saveDomain = async (event) => {
    event.preventDefault();
    try {
      if (editingDomain) {
        const response = await api.put(`/domains/${editingDomain._id}`, domainForm);
        setDomains((current) => current.map((domain) => domain._id === editingDomain._id ? response.data.data : domain));
      } else {
        const response = await api.post('/domains', domainForm);
        setDomains((current) => [...current, response.data.data]);
      }
      setShowDomain(false);
      setEditingDomain(null);
      setDomainForm(emptyDomain);
      toast.success('Domain saved');
    } catch {
      toast.error('Failed to save domain');
    }
  };

  const deleteDomain = async (domainId) => {
    if (!window.confirm('Delete this domain?')) return;
    try {
      await api.delete(`/domains/${domainId}`);
      setDomains((current) => current.filter((domain) => domain._id !== domainId));
      toast.success('Domain deleted');
    } catch {
      toast.error('Failed to delete domain');
    }
  };

  const feedbackAction = async (item, action) => {
    try {
      if (action === 'approve') {
        await api.patch(`/feedback/${item._id}/toggle-approve`);
        setFeedback((current) => current.map((entry) => entry._id === item._id
          ? { ...entry, isApproved: !entry.isApproved }
          : entry));
      } else {
        if (!window.confirm('Delete this feedback?')) return;
        await api.delete(`/feedback/${item._id}`);
        setFeedback((current) => current.filter((entry) => entry._id !== item._id));
      }
      toast.success(action === 'approve' ? 'Feedback updated' : 'Feedback deleted');
    } catch {
      toast.error('Failed to update feedback');
    }
  };


  const switchTab = (key) => {
    navigate(key === 'overview' ? '/admin' : key === 'users' ? '/admin/users' : `/admin#${key}`);
  };

  const historyData = analytics?.history || [];

  return (
    <section className="mx-auto min-h-full max-w-[1500px] p-4 md:p-6">
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--primary)]">CareerForge control center</p>
          <h1 className="mt-1 text-3xl font-black text-[var(--land-text)]">Admin Panel</h1>
        </div>
        <Link to="/dashboard" className="text-sm font-bold text-[var(--primary)]">Back to dashboard</Link>
      </div>

      <nav className="mb-5 flex gap-2 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-2" aria-label="Admin sections">
        {sections.map(([key, label, Icon]) => (
          <button
            type="button"
            key={key}
            onClick={() => switchTab(key)}
            aria-current={activeTab === key ? 'page' : undefined}
            className={`flex min-h-9 shrink-0 items-center gap-2 rounded-xl px-3 text-xs font-black transition ${
              activeTab === key
                ? 'bg-[var(--brand-green)] text-white'
                : 'text-[var(--land-nav)] hover:bg-[var(--bg-sub)]'
            }`}
          >
            <Icon size={15} />{label}
          </button>
        ))}
      </nav>

      {errors.map((error) => <p key={error} role="alert" className="mb-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</p>)}

      {loading ? (
        <div className="flex min-h-64 items-center justify-center" role="status">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-[var(--border)] border-t-[var(--primary)]" />
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-5">
              <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Metric label="Registered users" value={stats?.totalUsers} accent />
                <Metric label="Guest users" value={stats?.guestVisitors} />
                <Metric label="Video viewers" value={stats?.videoViewers} />
                <Metric label="Registrations today" value={stats?.registrationsToday} />
                <Metric label="Domains" value={domains.length} />
                <Metric label="Topics" value={topics.length} />
                <Metric label="Assessments" value={assessments.length} />
                <Metric label="Feedback items" value={feedback.length} />
                <Metric label="Total installs" value={analytics?.totalInstalls} />
              </dl>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-4">
              <div className="grid gap-3 md:grid-cols-[1fr_180px]">
                <label className="relative block">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} type="search"
                    placeholder="Search name, email, or role"
                    className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-card)] pl-10 pr-3 text-sm text-[var(--land-text)]" />
                </label>
                <select value={roleFilter} onChange={(event) => { setRoleFilter(event.target.value); setPage(1); }}
                  className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--land-text)]">
                  {['all', ...learnerRoles, 'admin', 'mentor'].map((role) => <option key={role} value={role}>{role === 'all' ? 'All roles' : role}</option>)}
                </select>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-card)]">
                <table className="w-full min-w-[720px] text-left">
                  <thead><tr className="border-b border-[var(--border)] text-[10px] uppercase text-[var(--text-muted)]">
                    {['Name', 'Email', 'Role', 'Registered', 'Actions'].map((label) => <th key={label} className="px-4 py-3">{label}</th>)}
                  </tr></thead>
                  <tbody>{visibleUsers.map((user) => (
                    <tr key={user._id} className="border-b border-[var(--border)] last:border-0">
                      <td className="px-4 py-3 font-bold">{user.fullName}</td>
                      <td className="px-4 py-3 text-sm text-[var(--text-muted)]">{user.email}</td>
                      <td className="px-4 py-3">
                        <select value={user.role} onChange={(event) => changeRole(user._id, event.target.value)}
                          className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2 py-1 text-xs">
                          {[...learnerRoles, 'mentor', 'admin'].map((role) => <option key={role}>{role}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-sm">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button type="button" onClick={() => openUser(user)} className="rounded-lg border border-[var(--border)] px-2 py-1 text-xs font-bold">Manage</button>
                          <button type="button" onClick={() => deleteUser(user._id)} className="rounded-lg p-1.5 text-rose-500" aria-label={`Delete ${user.fullName}`}><FiTrash2 /></button>
                        </div>
                      </td>
                    </tr>
                  ))}</tbody>
                </table>
                {filteredUsers.length === 0 && <p className="p-8 text-center text-sm text-[var(--text-muted)]">No users found.</p>}
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>{filteredUsers.length} users</span>
                <div className="flex gap-2">
                  <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-[var(--border)] px-3 py-1 disabled:opacity-40">Previous</button>
                  <span className="px-2 py-1">{page} / {pageCount}</span>
                  <button type="button" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-[var(--border)] px-3 py-1 disabled:opacity-40">Next</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  {['7d', '30d', '90d', 'all'].map((range) => (
                    <button type="button" key={range} onClick={() => setAnalyticsRange(range)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-black ${analyticsRange === range ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)]'}`}>{range}</button>
                  ))}
                </div>
              </div>
              {analyticsLoading ? <p role="status">Loading analytics…</p> : (
                <>
                  <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    <Metric label="New accounts" value={historyData.reduce((sum, day) => sum + day.registrations, 0)} accent />
                    <Metric label="Recorded study minutes" value={historyData.reduce((sum, day) => sum + day.minutes, 0)} />
                    <Metric label="Peak daily active learners" value={historyData.reduce((peak, day) => Math.max(peak, day.activeUsers), 0)} />
                  </dl>
                  <div className="grid gap-4 xl:grid-cols-2">
                    <div className="h-80 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                      <h2 className="mb-3 font-black">Registrations and learning activity</h2>
                      <ResponsiveContainer width="100%" height="90%">
                        <AreaChart data={historyData}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                          <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 10 }} />
                          <Tooltip />
                          <Legend />
                          <Area type="monotone" dataKey="registrations" name="New accounts" stroke="#a43b18" fill="#a43b18" fillOpacity={0.12} />
                          <Area type="monotone" dataKey="activeUsers" name="Active users" stroke="#14b8a6" fill="#14b8a6" fillOpacity={0.12} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="h-80 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                      <h2 className="mb-3 font-black">Study minutes per day</h2>
                      <ResponsiveContainer width="100%" height="90%">
                        <BarChart data={historyData}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                          <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                          <YAxis tick={{ fontSize: 10 }} />
                          <Tooltip />
                          <Bar dataKey="minutes" name="Study minutes" fill="#00a6c7" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'domains' && (
            <div className="space-y-4">
              <button type="button" onClick={() => { setEditingDomain(null); setDomainForm(emptyDomain); setShowDomain(true); }}
                className="flex h-9 items-center gap-2 rounded-lg bg-[var(--primary)] px-3 text-xs font-black text-white"><FiPlus /> Add domain</button>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {domains.map((domain) => (
                  <article key={domain._id} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div><h2 className="font-black">{domain.name}</h2><p className="text-xs text-[var(--text-muted)]">{domain.slug}</p></div>
                      <button type="button" onClick={() => deleteDomain(domain._id)} className="text-rose-500" aria-label={`Delete ${domain.name}`}><FiTrash2 /></button>
                    </div>
                    <p className="mt-3 text-sm text-[var(--text-muted)]">{domain.shortDescription || 'No description'}</p>
                    <button type="button" onClick={() => { setEditingDomain(domain); setDomainForm(domain); setShowDomain(true); }}
                      className="mt-4 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-bold">Edit domain</button>
                  </article>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'topics' && (
            <div className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                <select value={selectedDomainForTopics} onChange={(event) => setSelectedDomainForTopics(event.target.value)}
                  className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm">
                  <option value="">All domains</option>
                  {domains.map((domain) => <option key={domain._id} value={domain._id}>{domain.name}</option>)}
                </select>
                <Link to="/admin/topics" className="flex h-10 items-center justify-center rounded-xl border border-[var(--border)] text-sm font-bold">Open video links manager</Link>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-card)]">
                <table className="w-full min-w-[700px]">
                  <thead><tr className="border-b border-[var(--border)] text-[10px] uppercase text-[var(--text-muted)]">
                    {['Title', 'Phase', 'Resources', 'Action'].map((label) => <th key={label} className="px-4 py-3 text-left">{label}</th>)}
                  </tr></thead>
                  <tbody>{topics.filter((topic) => !selectedDomainForTopics || topic.domain?._id === selectedDomainForTopics || topic.domain === selectedDomainForTopics).map((topic) => (
                    <tr key={topic._id} className="border-b border-[var(--border)] last:border-0">
                      <td className="px-4 py-3 font-bold">{topic.title}</td>
                      <td className="px-4 py-3 text-sm">{topic.phase?.name || topic.phase?.title || topic.phaseNumber || '—'}</td>
                      <td className="px-4 py-3 text-sm text-[var(--text-muted)]">{['gfgLink', 'youtubeLink', 'documentationLink'].filter((key) => topic[key]).length} links</td>
                      <td className="px-4 py-3"><Link to="/admin/topics" className="text-xs font-bold text-[var(--primary)]">Manage</Link></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'assessments' && (
            <div className="space-y-4">
              <button type="button" onClick={() => { setEditingAssessment(null); setAssessmentForm(emptyAssessment); setShowAssessment(true); }}
                className="flex h-9 items-center gap-2 rounded-lg bg-[var(--primary)] px-3 text-xs font-black text-white"><FiPlus /> Add assessment</button>
              <div className="grid gap-3 md:grid-cols-2">
                {assessments.map((assessment) => (
                  <article key={assessment._id} className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
                    <h2 className="font-black">{assessment.title}</h2>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">{assessment.platform} • {assessment.passingScore}% passing</p>
                    {assessment.assessmentLink && <a href={assessment.assessmentLink} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs font-bold text-[var(--primary)]">Open assessment</a>}
                    <div className="mt-4 flex gap-2">
                      <button type="button" onClick={() => { setEditingAssessment(assessment); setAssessmentForm(assessment); setShowAssessment(true); }} className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-bold">Edit</button>
                      <button type="button" onClick={async () => {
                        if (!window.confirm('Delete this assessment?')) return;
                        try { await api.delete(`/assessments/${assessment._id}`); setAssessments((current) => current.filter((item) => item._id !== assessment._id)); toast.success('Assessment deleted'); } catch { toast.error('Failed to delete assessment'); }
                      }} className="rounded-lg p-1.5 text-rose-500" aria-label="Delete assessment"><FiTrash2 /></button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'feedback' && (
            <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-card)]">
              <table className="w-full min-w-[680px] text-left">
                <thead><tr className="border-b border-[var(--border)] text-[10px] uppercase text-[var(--text-muted)]">
                  {['User', 'Rating', 'Message', 'Status', 'Actions'].map((label) => <th key={label} className="px-4 py-3">{label}</th>)}
                </tr></thead>
                <tbody>{feedback.map((item) => (
                  <tr key={item._id} className="border-b border-[var(--border)] last:border-0">
                    <td className="px-4 py-3 font-bold">{item.userId?.fullName || 'Unknown user'}</td>
                    <td className="px-4 py-3">{item.rating || '—'}</td>
                    <td className="max-w-md px-4 py-3 text-sm">{item.comment || item.message}</td>
                    <td className="px-4 py-3 text-xs font-bold">{item.isApproved ? 'Approved' : 'Pending'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button type="button" onClick={() => feedbackAction(item, 'approve')} className="rounded-lg border border-[var(--border)] px-2 py-1 text-xs font-bold">{item.isApproved ? 'Unapprove' : 'Approve'}</button>
                        <button type="button" onClick={() => feedbackAction(item, 'delete')} className="p-1.5 text-rose-500" aria-label="Delete feedback"><FiTrash2 /></button>
                      </div>
                    </td>
                  </tr>
                ))}</tbody>
              </table>
              {feedback.length === 0 && <p className="p-8 text-center text-sm text-[var(--text-muted)]">No feedback found.</p>}
            </div>
          )}
        </>
      )}

      {selectedUser && (
        <div className="fixed inset-0 z-[80] flex items-center justify-end bg-black/35 p-3" role="dialog" aria-modal="true" aria-label="Manage user">
          <div className="h-full w-full max-w-md overflow-y-auto rounded-2xl bg-[var(--bg-card)] p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div><p className="text-xs text-[var(--text-muted)]">User progress</p><h2 className="font-black">{selectedUser.fullName}</h2></div>
              <button type="button" onClick={() => setSelectedUser(null)} aria-label="Close" className="p-2"><FiX /></button>
            </div>
            <div className="mt-5 space-y-4">
              {isLearner(selectedUser.role) && <div className="border-b border-[var(--border)] pb-4">
                <label className="block text-sm font-bold">Assigned mentor
                  <select className="mt-2 block h-11 w-full rounded-sm border border-[var(--border)] bg-[var(--bg-card)] px-2 font-normal"
                    disabled={assigning} value={mentorChoice} onChange={event => setMentorChoice(event.target.value)}>
                    <option value="">Unassigned</option>
                    {mentorChoice && !users.some(u => u._id === mentorChoice && u.role === 'mentor') &&
                      <option disabled value={mentorChoice}>Previous mentor unavailable</option>}
                    {users.filter(u => u.role === 'mentor').map(u =>
                      <option key={u._id} value={u._id}>{u.fullName} ({u.email})</option>)}
                  </select>
                </label>
                <button type="button" className="mt-2 min-h-10 rounded-sm border border-[var(--border)] px-3 text-sm font-bold disabled:opacity-50"
                  disabled={assigning || mentorChoice === (selectedUser.assignedMentor || '')} onClick={saveMentor}>
                  {assigning ? 'Saving...' : 'Save mentor'}
                </button>
              </div>}
              {[['XP', customXp, setCustomXp], ['Overall progress', customProgress, setCustomProgress], ['Current phase', customPhase, setCustomPhase]].map(([label, value, setter]) => (
                <label key={label} className="block text-xs font-bold text-[var(--text-muted)]">{label}
                  <input type="number" value={value} onChange={(event) => setter(Number(event.target.value))}
                    className="mt-1 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 text-sm text-[var(--land-text)]" />
                </label>
              ))}
              <button type="button" onClick={saveUserProgress} className="h-10 w-full rounded-lg bg-[var(--primary)] text-sm font-black text-white">Save progress</button>
            </div>
          </div>
        </div>
      )}

      {showDomain && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label="Domain form">
          <form onSubmit={saveDomain} className="w-full max-w-lg rounded-2xl bg-[var(--bg-card)] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-black">{editingDomain ? 'Edit domain' : 'Add domain'}</h2><button type="button" onClick={() => setShowDomain(false)}><FiX /></button></div>
            <div className="grid gap-3 md:grid-cols-2">
              {[
                ['name', 'Name'], ['slug', 'Slug'], ['shortDescription', 'Description'],
                ['estimatedDuration', 'Duration'], ['difficultyLevel', 'Difficulty'],
              ].map(([key, label]) => (
                <label key={key} className="text-xs font-bold text-[var(--text-muted)]">{label}
                  {key === 'difficultyLevel' ? (
                    <select value={domainForm[key]} onChange={(event) => setDomainForm((current) => ({ ...current, [key]: event.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3">
                      <option>beginner</option><option>intermediate</option><option>advanced</option>
                    </select>
                  ) : <input value={domainForm[key]} onChange={(event) => setDomainForm((current) => ({ ...current, [key]: event.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3" />}
                </label>
              ))}
            </div>
            <button type="submit" className="mt-5 h-10 w-full rounded-lg bg-[var(--primary)] text-sm font-black text-white">Save domain</button>
          </form>
        </div>
      )}

      {showAssessment && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label="Assessment form">
          <form onSubmit={async (event) => {
            event.preventDefault();
            try {
              if (editingAssessment) {
                const response = await api.put(`/assessments/${editingAssessment._id}`, assessmentForm);
                setAssessments((current) => current.map((item) => item._id === editingAssessment._id ? response.data.data : item));
              } else {
                const response = await api.post('/assessments', assessmentForm);
                setAssessments((current) => [...current, response.data.data]);
              }
              setShowAssessment(false);
              setEditingAssessment(null);
              setAssessmentForm(emptyAssessment);
              toast.success('Assessment saved');
            } catch { toast.error('Failed to save assessment'); }
          }} className="w-full max-w-lg rounded-2xl bg-[var(--bg-card)] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-black">{editingAssessment ? 'Edit assessment' : 'Add assessment'}</h2><button type="button" onClick={() => setShowAssessment(false)}><FiX /></button></div>
            <div className="grid gap-3">
              <input required placeholder="Title" value={assessmentForm.title} onChange={(event) => setAssessmentForm((current) => ({ ...current, title: event.target.value }))} className="h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3" />
              <textarea placeholder="Description" value={assessmentForm.description} onChange={(event) => setAssessmentForm((current) => ({ ...current, description: event.target.value }))} className="min-h-20 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] p-3" />
              <div className="grid grid-cols-2 gap-3">
                <select value={assessmentForm.domainId} onChange={(event) => setAssessmentForm((current) => ({ ...current, domainId: event.target.value }))} className="h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3">
                  <option value="">Select domain</option>{domains.map((domain) => <option key={domain._id} value={domain._id}>{domain.name}</option>)}
                </select>
                <input placeholder="Platform" value={assessmentForm.platform} onChange={(event) => setAssessmentForm((current) => ({ ...current, platform: event.target.value }))} className="h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3" />
              </div>
              <input type="url" placeholder="Assessment link" value={assessmentForm.assessmentLink} onChange={(event) => setAssessmentForm((current) => ({ ...current, assessmentLink: event.target.value }))} className="h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3" />
              <input type="number" min="0" max="100" placeholder="Passing score" value={assessmentForm.passingScore} onChange={(event) => setAssessmentForm((current) => ({ ...current, passingScore: Number(event.target.value) }))} className="h-10 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3" />
            </div>
            <button type="submit" className="mt-5 h-10 w-full rounded-lg bg-[var(--primary)] text-sm font-black text-white">Save assessment</button>
          </form>
        </div>
      )}
    </section>
  );
}
