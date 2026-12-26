export function formatTime(seconds) {
  const parts = [Math.floor(seconds / 60) % 60, seconds % 60];
  if (seconds >= 3600) parts.unshift(Math.floor(seconds / 3600));
  return parts.map((value) => String(value).padStart(2, '0')).join(':');
}

// Anchor to the server snapshot so sleeping tabs catch up on the next tick.
export function clockSeconds(attempt, receivedAt, now) {
  if (!attempt.active) return attempt.seconds;
  const delta = Math.max(0, now - receivedAt);
  return attempt.mode === 'mock'
    ? Math.max(0, Math.ceil((attempt.remaining - delta) / 1000))
    : attempt.seconds + Math.floor(delta / 1000);
}
