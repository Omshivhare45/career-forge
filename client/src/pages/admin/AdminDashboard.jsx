import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import ContentEditor from './ContentEditor';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState(null);
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('');
  const [editor, setEditor] = useState('');
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    function load(path, update, message) {
      api.get(path, { signal: controller.signal })
        .then(({ data }) => update(data.data))
        .catch(() => {
          if (!controller.signal.aborted) setErrors(previous => [...previous, message]);
        });
    }
    load('/admin/stats', setStats, 'Could not load user counts.');
    load('/admin/users', setUsers, 'Could not load the user list.');
    return () => controller.abort();
  }, []);

  const search = query.trim().toLowerCase();
  const roles = [...new Set(users?.map(user => user.role).filter(Boolean))].sort();
  const filtered = users?.filter(user => (!role || user.role === role) &&
    [user.fullName, user.email, user.role].some(value => value?.toLowerCase().includes(search))
  );
  return (
    <section className="admin-dashboard mx-auto max-w-7xl px-4 pb-16 md:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pt-8 pb-6">
        <h1 className="text-4xl font-bold tracking-tight">Platform overview</h1>
        <Link to="/dashboard" className="text-sm font-semibold text-[var(--primary)]">Student view →</Link>
      </header>
      {errors.map(message => <p role="alert" key={message}>{message}</p>)}
      <dl className="grid gap-4 my-6 md:grid-cols-3">
        {[
          ['Registered users', stats?.totalUsers],
          ['Guest users (unique browsers)', stats?.guestVisitors],
          ['Registrations today (UTC)', stats?.registrationsToday],
        ].map(([label, value]) => (
          <div className="admin-metric" key={label}>
            <dt>{label}</dt><dd className="admin-count">{value?.toLocaleString() ?? '—'}</dd>
          </div>
        ))}
      </dl>
      <div className="mb-5 flex flex-wrap gap-2" aria-label="Content editors">
        {['Video links', 'Question test cases'].map(label => (
          <button className="btn-secondary" key={label} aria-expanded={editor === label}
            onClick={() => setEditor(editor === label ? '' : label)}>{label}</button>
        ))}
      </div>
      {editor && <ContentEditor key={editor} videos={editor === 'Video links'} />}
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--bg-card)] p-4 shadow-sm md:p-6">
      <h2 className="mb-4 text-xl font-bold">User directory</h2>
      <div className="mb-5 flex flex-wrap items-end gap-4">
      <label className="min-w-0 flex-1 text-sm font-semibold">Search users
        <input type="search" className="input block mt-1" value={query}
          placeholder="Name, email, or role" onChange={event => setQuery(event.target.value)} />
      </label>
      <label className="text-sm font-semibold">Assigned role
        <select className="input block mt-1" value={role} onChange={event => setRole(event.target.value)}>
          <option value="">All roles</option>
          {roles.map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="w-full text-left">
          <thead className="bg-[var(--bg-sub)] text-xs uppercase tracking-wide"><tr>{['User identity', 'Role', 'Specialization', 'College', 'Registered'].map(label =>
            <th scope="col" className="p-3" key={label}>{label}</th>)}</tr></thead>
          <tbody>{filtered?.map(user => (
            <tr className="border-t border-[var(--border)]" key={user._id}>
              <td className="p-3"><span className="block font-semibold">{user.fullName}</span><span className="text-sm text-[var(--text-muted)]">{user.email}</span></td>
              <td className="p-3"><span className="rounded-full bg-[var(--bg-sub)] px-3 py-1 text-xs font-semibold capitalize">{user.role}</span></td>
              <td className="p-3">{user.activeDomain?.name || '—'}</td>
              <td className="p-3">{user.profile?.collegeName || '—'}</td>
              <td className="p-3">{user.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { timeZone: 'UTC' }) : '—'}</td>
            </tr>
          ))}</tbody>
        </table>
        {!users && !errors.includes('Could not load the user list.') && <p role="status">Loading users…</p>}
        {filtered?.length === 0 && <p>No users found.</p>}
      </div>
      </section>
    </section>
  );
}
