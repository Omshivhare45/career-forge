import { useEffect, useState } from 'react';
import { FiRefreshCw, FiSearch } from 'react-icons/fi';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function MentorDashboard() {
  const { user } = useAuth();
  return <Roster key={user._id} />;
}

function Roster() {
  const [students, setStudents] = useState(null);
  const [query, setQuery] = useState('');
  const [revision, setRevision] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    api.get('/admin/mentor/students', { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setStudents(data.data); })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [revision]);

  const search = query.trim().toLowerCase();
  const matches = students?.filter(student =>
    [student.fullName, student.domain || 'Not selected'].some(value => value?.toLowerCase().includes(search)));
  const loading = !failed && !students;
  return (
    <div className="mx-auto max-w-5xl px-4 py-7 sm:px-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">My students</h1>
          <p className="mt-2 text-sm text-[var(--land-nav)]">Questions solved across all domains, including practice and A2Z sheet questions.</p>
        </div>
        <button type="button" disabled={loading} onClick={() => {
          setStudents(null);
          setFailed(false);
          setRevision(value => value + 1);
        }} className="flex min-h-11 items-center gap-2 rounded-sm border border-[var(--border)] px-4 text-sm font-semibold disabled:opacity-50">
          <FiRefreshCw aria-hidden="true" /> Refresh
        </button>
      </header>
      {failed ? <p role="alert">Could not load students. Use Refresh to try again.</p>
        : loading ? <p role="status">Loading students...</p>
        : !students.length ? <p>No students assigned yet. An administrator can assign students from Users.</p>
        : <>
          <label className="mb-4 flex min-h-11 items-center gap-2 rounded-sm border border-[var(--border)] bg-[var(--bg-card)] px-3 sm:max-w-sm">
            <FiSearch aria-hidden="true" />
            <input type="search" aria-label="Search by student or domain" placeholder="Search by student or domain"
              className="min-w-0 flex-1 bg-transparent text-sm" value={query} onChange={event => setQuery(event.target.value)} />
          </label>
          <p className="mb-2 text-sm text-[var(--text-muted)]" role="status">{matches.length} of {students.length} students</p>
          {matches.length ? <table className="w-full table-fixed border border-[var(--border)] bg-[var(--bg-card)] text-left text-sm">
            <thead className="bg-[var(--bg-sub)]">
              <tr>{['Student', 'Selected domain', 'Questions solved'].map(label =>
                <th key={label} scope="col" className="break-words p-2 last:text-right sm:p-4">{label}</th>)}</tr>
            </thead>
            <tbody>{matches.map(student => <tr key={student._id} className="border-t border-[var(--border)]">
              <th scope="row" className="break-words p-2 font-semibold sm:p-4">{student.fullName}{student.personalPractice && <small className="block font-normal">Personal practice · {student.personalPractice.completed} finished attempts · {student.personalPractice.correct}/{student.personalPractice.answered} answers correct · Synced {new Date(student.personalPractice.lastSync).toLocaleString()}</small>}</th>
              <td className="break-words p-2 sm:p-4">{student.domain || 'Not selected'}</td>
              <td className="p-2 text-right font-bold tabular-nums sm:p-4">{student.totalSolved}</td>
            </tr>)}</tbody>
          </table> : <p>No students match your search.</p>}
        </>}
    </div>
  );
}
