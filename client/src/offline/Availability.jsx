import { lazy, Suspense, useState, useEffect } from 'react';
import { Link, useLocation, Routes, Route } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ContentSkeleton from '../components/ContentSkeleton';
const Placement = lazy(() => import('../pages/Placement'));
const OfflineStorage = lazy(() => import('./Storage'));
export default function Availability({ children }) {
  const { offlineId, user, loading, logout } = useAuth();
  const { pathname } = useLocation();
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  if (
    !offlineId &&
    (online ||
      loading ||
      (user?.role === 'student' && pathname.startsWith('/placement/')))
  )
    return children;
  const allowed =
    offlineId ||
    (user?.role === 'student' &&
      user.activeDomain &&
      user.profile?.isProfileComplete);
  return (
    <main className="dark min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] p-4">
      <nav className="flex gap-4 flex-wrap">
        <strong>CareerForge · Offline</strong>
        {allowed && (
          <>
            {['aptitude', 'reasoning', 'verbal'].map((category, i) => (
              <Link key={category} to={'/placement/' + category}>
                {['Aptitude', 'Reasoning', 'Verbal'][i]}
              </Link>
            ))}
            <Link to="/setup-profile">Settings</Link>
            <button onClick={logout}>Sign out</button>
          </>
        )}
      </nav>
      <Suspense fallback={<ContentSkeleton />}>
        {allowed ? (
          <Routes>
            <Route path="/placement/:category" element={<Placement />} />
            <Route path="/setup-profile" element={<OfflineStorage />} />
            <Route
              path="*"
              element={
                <p className="mt-6">
                  Choose a practice category above. Other features require a
                  connection.
                </p>
              }
            />
          </Routes>
        ) : (
          <p>Connect to the internet to sign in.</p>
        )}
      </Suspense>
    </main>
  );
}
