import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState(null);
  const [query, setQuery] = useState('');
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
  const filtered = users?.filter(user =>
    [user.fullName, user.email, user.role].some(value => value?.toLowerCase().includes(search))
  );
  return (
    <section className="max-w-6xl mx-auto p-4 md:p-8">
      <Link to="/dashboard" className="text-sm text-[var(--primary)]">Back to dashboard</Link>
      <h1 className="mt-3 text-3xl font-bold">Users</h1>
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
      <label className="block mb-4">Search users
        <input type="search" className="input block mt-1" value={query}
          placeholder="Name, email, or role" onChange={event => setQuery(event.target.value)} />
      </label>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr>{['Name', 'Email', 'Role', 'Registered'].map(label =>
            <th scope="col" className="p-3" key={label}>{label}</th>)}</tr></thead>
          <tbody>{filtered?.map(user => (
            <tr className="border-t border-[var(--border)]" key={user._id}>
              <td className="p-3">{user.fullName}</td><td className="p-3">{user.email}</td>
              <td className="p-3">{user.role}</td>
              <td className="p-3">{user.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { timeZone: 'UTC' }) : '—'}</td>
            </tr>
          ))}</tbody>
        </table>
        {!users && !errors.includes('Could not load the user list.') && <p role="status">Loading users…</p>}
        {filtered?.length === 0 && <p>No users found.</p>}
      </div>
    </section>
  );
}
