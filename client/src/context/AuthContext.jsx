import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import api, { setApiSessionToken } from '../api/axios';

const AuthContext = createContext(null);

// Share only an outstanding verification. A later mutation can request a fresh user.
const verifications = new Map();
function verify(token) {
  if (!verifications.has(token)) {
    const request = api
      .get('/auth/me', {
        timeout: 10000,
        headers: { Authorization: 'Bearer ' + token },
      })
      .finally(() => verifications.delete(token));
    verifications.set(token, request);
  }
  return verifications.get(token);
}

export function AuthProvider({ children }) {
  const [offlineId, setOfflineId] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem('cf_token')),
  );

  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      const token = localStorage.getItem('cf_token');
      localStorage.removeItem('cf_user');

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await verify(token);

        if (!cancelled && localStorage.getItem('cf_token') === token) {
          setApiSessionToken(token);
          setUser(data.user);
        }
      } catch (error) {
        if (!error.response || error.response.status >= 500) {
          const id = await import('../offline/practice')
            .then((m) => m.offlineUser(token))
            .catch(() => null);
          if (!cancelled && token === localStorage.getItem('cf_token'))
            setOfflineId(id);
        }
        // Do not erase saved credentials on network/server errors.
        // A definitive 401 means the token is not accepted.
        if (
          !cancelled &&
          localStorage.getItem('cf_token') === token &&
          error.response?.status === 401
        ) {
          setApiSessionToken(null);
          localStorage.removeItem('cf_token');
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const googleLogin = async (googleToken) => {
    const { data } = await api.post('/auth/google', {
      token: googleToken,
    });

    setApiSessionToken(data.token);
    localStorage.setItem('cf_token', data.token);
    setUser(data.user);

    return data;
  };

  const logout = useCallback(() => {
    setOfflineId(null);
    setApiSessionToken(null);
    localStorage.removeItem('cf_token');
    localStorage.removeItem('cf_user');
    setUser(null);
  }, []);

  useEffect(() => {
    const switchAccount = (e) => {
      if (e.key === 'cf_token' || e.key === null) window.location.reload();
    };
    const expired = () => {
      logout();
      window.location.assign('/login?reason=expired');
    };
    window.addEventListener('storage', switchAccount);
    window.addEventListener('practice-expired', expired);
    return () => {
      window.removeEventListener('storage', switchAccount);
      window.removeEventListener('practice-expired', expired);
    };
  }, [logout]);
  useEffect(() => {
    if (!offlineId) return;
    const token = localStorage.getItem('cf_token');
    let closed = false;
    const reconnect = async () => {
      try {
        const { data } = await verify(token);
        if (closed || token !== localStorage.getItem('cf_token')) return;
        if (data.user._id !== offlineId) {
          logout();
          return;
        }
        setApiSessionToken(token);
        setUser(data.user);
        setOfflineId(null);
      } catch (e) {
        if (closed) return;
        if (e.response?.status === 401)
          window.dispatchEvent(new Event('practice-expired'));
        else if (
          !(await import('../offline/practice')
            .then((m) => m.offlineUser(token))
            .catch(() => null))
        )
          setOfflineId(null);
      }
    };
    window.addEventListener('online', reconnect);
    window.addEventListener('focus', reconnect);
    const interval = setInterval(reconnect, 60000);
    return () => {
      closed = true;
      clearInterval(interval);
      window.removeEventListener('online', reconnect);
      window.removeEventListener('focus', reconnect);
    };
  }, [offlineId, logout]);
  useEffect(() => {
    if (
      user?.role !== 'student' ||
      !user.activeDomain ||
      !user.profile?.isProfileComplete
    )
      return;
    let closed = false,
      stop;
    const token = localStorage.getItem('cf_token');
    import('../offline/practice')
      .then(async (m) => {
        if (closed) return;
        await m.grant(user, token);
        if (!closed) stop = m.connect(user._id);
      })
      .catch(() => {});
    return () => {
      closed = true;
      stop?.();
    };
  }, [user]);
  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('cf_token');
    if (!token) return null;
    const { data } = await verify(token);
    if (localStorage.getItem('cf_token') !== token) return null;

    setApiSessionToken(token);
    setUser(data.user);

    return data.user;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        offlineId,
        isAuthenticated: Boolean(user),
        loading,
        googleLogin,
        logout,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- existing context hook API
export const useAuth = () => useContext(AuthContext);
