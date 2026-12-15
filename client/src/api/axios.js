import axios from 'axios';
import { academicProgress, memberTopics, publicCurriculum } from './readCache';

const getBaseURL = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // Use Vite's proxy in development; local preview uses the backend directly.
  const isLocal = typeof window !== 'undefined' && (
    window.location.hostname === 'localhost' || 
    window.location.hostname === '127.0.0.1' || 
    window.location.hostname.startsWith('192.168.')
  );

  if (isLocal && import.meta.env.DEV) {
    return '/api';
  }

  return isLocal
    ? `http://${window.location.hostname}:5000`
    : 'https://careerforge-nkf0.onrender.com';
};

const rawApiUrl = getBaseURL();
const baseURL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl.replace(/\/$/, '')}/api`;

console.log('🔌 Axios API baseURL:', baseURL);

const api = axios.create({ baseURL });
export const submissionActivityEvent = 'careerforge:submission-recorded';

let sessionToken = null;

export const hasApiSession = () => Boolean(sessionToken);

export const setApiSessionToken = (token) => {
  if (sessionToken !== token) {
    academicProgress.clear();
    memberTopics.clear();
  }
  sessionToken = token;
};

api.interceptors.request.use((config) => {
  if (!config.skipAuth && sessionToken && !config.headers.has("Authorization")) {
    config.headers.set("Authorization", "Bearer " + sessionToken);
  }
  if (config.method === 'post' && (config.url.startsWith('/code/') || config.url === '/progress/sheet-attempt' || config.url === '/submissions')) {
    config.headers.set('Prefer', 'respond-async');
  }
  return config;
});

// Long-poll a private result, never re-POST source on a slow connection.
api.interceptors.response.use(async response => {
  if (response.config.method === 'post' && response.status === 202 && response.data?.executionId) {
    const id = response.data.executionId;
    if (!/^[a-f0-9]{24}$/.test(id)) throw new Error('Invalid execution receipt.');
    const token = sessionToken;
    while (response.status === 202) {
      if (token !== sessionToken) throw new Error('Session changed during execution.');
      const poll = await api.get('/code/executions/' + id, { signal: response.config.signal });
      if (token !== sessionToken) throw new Error('Session changed during execution.');
      response.data = poll.data;
      response.status = poll.status;
    }
  }
  const { method, url } = response.config;
  if (method !== 'get' && method !== 'head') {
    if (method === 'post' && ['/progress/sheet-attempt', '/progress/submit-code', '/code/submit', '/submissions'].includes(url)) {
      window.dispatchEvent(new Event(submissionActivityEvent));
      try {
        localStorage.setItem(submissionActivityEvent, String(Date.now()));
      } catch { /* Same-tab updates still work when storage is unavailable. */ }
    }
    if (url === '/academics/progress' || url.startsWith('/admin/academics/')) academicProgress.clear();
    if (/^\/(admin\/academics|topics|domains|phases|badges|assessments)(\/|$)/.test(url)) {
      publicCurriculum.clear();
      memberTopics.clear();
    }
  }
  return response;
});

export default api;
