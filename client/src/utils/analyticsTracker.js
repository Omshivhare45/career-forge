
import api from '../api/axios';

const DEVICE_KEY = 'careerforge_device_id';
const INSTALL_KEY = 'careerforge_install_recorded';
let heartbeatTimer = null;
let sessionStarted = false;

export const getDeviceId = () => {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
};

export const getInstallationId = () => getDeviceId();

export const getDeviceMetadata = () => ({
  deviceName: navigator.userAgent,
  operatingSystem: navigator.platform || 'Web',
  browser: navigator.userAgent,
  appVersion: '1.0.0',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'
});

export const registerDevice = async (userId) => {
  const installationId = getInstallationId();
  const deviceId = getDeviceId();
  const metadata = getDeviceMetadata();
  await api.post('/device/register', {
    installationId,
    deviceId,
    userId,
    ...metadata,
    installSource: 'pwa-web'
  });
  localStorage.setItem(INSTALL_KEY, '1');
  return installationId;
};

export const startSession = async (userId) => {
  if (sessionStarted) return;
  sessionStarted = true;
  const installationId = getInstallationId();
  const sessionId = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  await api.post('/device/session/start', {
    installationId,
    sessionId,
    ...getDeviceMetadata()
  });
  return sessionId;
};

export const endSession = async (sessionId) => {
  if (!sessionId) return;
  await api.post('/device/session/end', { sessionId }).catch(() => {});
};

export const startAnalyticsTracking = (userId) => {
  const deviceId = getDeviceId();
  const sendHeartbeat = () => {
    if (document.visibilityState !== 'visible') return;
    api.post('/analytics/heartbeat', {
      deviceId,
      installationId: deviceId,
      userId
    }).catch(() => {});
  };

  registerDevice(userId).catch(() => {});
  sendHeartbeat();
  if (heartbeatTimer) window.clearInterval(heartbeatTimer);
  if (!heartbeatTimer) heartbeatTimer = window.setInterval(sendHeartbeat, 45000);

  const onVisibility = () => {
    if (document.visibilityState === 'visible') sendHeartbeat();
  };
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('focus', sendHeartbeat);

  return () => {
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('focus', sendHeartbeat);
    if (heartbeatTimer) {
      window.clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  };
};
