const lessonKey = id => 'cf:dsa:last:' + id;

export function rememberLesson(userId, domainId, topicId, track, video, path) {
  if (!userId || !domainId || !topicId) return;
  try {
    localStorage.setItem(lessonKey(userId), JSON.stringify({ domainId, topicId, track, video, path }));
  } catch { /* Storage may be disabled. */ }
}

export function resumePath(user, location) {
  if (!user?._id || location.search || location.hash ||
      !['/', '/dashboard', '/roadmap'].includes(location.pathname)) return null;
  const domain = user.activeDomain || user.selectedDomain;
  try {
    const saved = JSON.parse(localStorage.getItem(lessonKey(user._id)));
    if (!saved || saved.domainId !== (domain?._id || domain) ||
        !/^[\w-]+$/.test(saved.topicId || '')) return null;
    if (/^\/dsa\/[a-z0-9-]+\/[a-z0-9-]+$/.test(saved.path)) return saved.path;
    const params = new URLSearchParams();
    if (saved.track) params.set('track', saved.track);
    if (saved.video) params.set('v', saved.video);
    return '/topic/' + saved.topicId + (params.size ? '?' + params : '');
  } catch { return null; }
}

export function savePosition(userId, key, seconds) {
  if (!userId || !key || !Number.isFinite(seconds) || seconds < 0) return;
  try {
    localStorage.setItem('cf:time:' + userId + ':' + key, String(Math.floor(seconds)));
  } catch { /* Server progress remains available. */ }
}

export function readPosition(userId, key, server) {
  try {
    const value = localStorage.getItem('cf:time:' + userId + ':' + key);
    if (userId && value !== null && /^\d+$/.test(value)) return Number(value);
  } catch { /* Fall back to server progress. */ }
  return server?.checkpointId === key ? Number(server.timestamp) || 0 : 0;
}
