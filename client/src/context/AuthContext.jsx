import {
  createContext,
  useContext,
  useState,
  useRef,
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
  const generation = useRef(0);
  const [user, setUser] = useState(null);
  const [hasSavedSession] = useState(() =>
    Boolean(localStorage.getItem('cf_token')),
  );
  const [loading, setLoading] = useState(hasSavedSession);

  const logout = useCallback(() => {
    generation.current++;
    localStorage.removeItem('cf_token');
    localStorage.removeItem('cf_user');
    setApiSessionToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  const accept = useCallback((token, account) => {
    generation.current++;
    setApiSessionToken(token);
    setUser(account);
    setLoading(false);
  }, []);

  useEffect(() => {
    localStorage.removeItem('cf_user');
    if (!hasSavedSession) return;
    const token = localStorage.getItem('cf_token');
    const requestUser = token ? verify(token) : Promise.resolve({ data: null });
    let disposed = false;
    const request = generation.current;
    const current = () =>
      !disposed &&
      request === generation.current &&
      token === localStorage.getItem('cf_token');
    requestUser
      .then(({ data }) => {
        if (current() && data?.user?._id && data.user.role)
          accept(token, data.user);
      })
      .catch((error) => {
        if (current() && [401, 403].includes(error.response?.status)) logout();
      })
      .finally(() => {
        if (current()) setLoading(false);
      });
    return () => {
      disposed = true;
    };
  }, [accept, logout, hasSavedSession]);

  const googleLogin = async (googleToken) => {
    const { data } = await api.post('/auth/google', {
      token: googleToken,
    });

    localStorage.setItem('cf_token', data.token);
    accept(data.token, data.user);

    return data;
  };

  useEffect(() => {
    const switchAccount = (e) => {
      if (e.key === 'cf_token' || e.key === null) window.location.reload();
    };
    window.addEventListener('storage', switchAccount);
    return () => window.removeEventListener('storage', switchAccount);
  }, []);
  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('cf_token');
    if (!token) return null;
    const request = generation.current;
    const { data } = await verify(token).catch((error) => {
      if (
        [401, 403].includes(error.response?.status) &&
        localStorage.getItem('cf_token') === token
      )
        logout();
      throw error;
    });
    if (
      request !== generation.current ||
      localStorage.getItem('cf_token') !== token ||
      !data?.user?._id
    )
      return null;

    accept(token, data.user);

    return data.user;
  }, [accept, logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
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
