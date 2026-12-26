import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { status, provision, clear, sync } from './practice';

export default function Storage({ compact = false }) {
  const { user, offlineId } = useAuth();
  const id = offlineId || user?._id;
  const [info, setInfo] = useState({});
  const [message, say] = useState('');
  const [busy, setBusy] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    let alive = true;
    function read() {
      setOnline(navigator.onLine);
      status(id)
        .then(async (data) => {
          const usage = compact ? null : await navigator.storage?.estimate?.();
          if (alive) setInfo({ ...data, usage: usage?.usage });
        })
        .catch(() => {
          if (alive) say('Local storage unavailable.');
        });
    }
    read();
    const events = ['practice-status', 'practice-change', 'online', 'offline'];
    events.forEach((name) => window.addEventListener(name, read));
    navigator.serviceWorker?.addEventListener('controllerchange', read);
    return () => {
      alive = false;
      events.forEach((name) => window.removeEventListener(name, read));
      navigator.serviceWorker?.removeEventListener('controllerchange', read);
    };
  }, [id, compact]);
  if (compact)
    return (
      <small role="status">
        {(offlineId || !online) && 'Offline · '}
        {info.pending > 0 && info.pending + ' pending sync '}
        {info.conflicts > 0 && ' · Sync conflict. Saved locally.'}
      </small>
    );
  async function change(remove) {
    setBusy(true);
    say('');
    try {
      if (remove) {
        const current = await status(id);
        if (
          !window.confirm(
            'Clear local practice and disable downloads for this account? ' +
              current.pending +
              ' unsynchronized records will be lost.',
          )
        )
          return;
        await clear(id);
      } else {
        await provision(id, true);
        await sync(id, true);
      }
      window.dispatchEvent(new Event('practice-status'));
      say(remove ? 'Local practice cleared.' : 'Practice data refreshed.');
    } catch {
      say('Could not update storage. Check connectivity and available space.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="w-full max-w-xl my-6 border border-[var(--border)] rounded-lg p-4 text-sm">
      <h2 className="font-semibold mb-2">Offline Storage</h2>
      <p>
        {info.ready
          ? 'Ready offline'
          : info.count
            ? 'Waiting for the app shell. Reopen after installation.'
            : 'Not ready'}{' '}
        · {info.count ?? 0} / 3,540 questions
      </p>
      <p>
        Bank payload {((info.bytes || 0) / 1048576).toFixed(2)} MiB · Site
        storage{' '}
        {info.usage
          ? (info.usage / 1048576).toFixed(2) + ' MiB'
          : 'unavailable'}
      </p>
      <p>
        {info.pending ?? 0} pending · Last sync{' '}
        {info.last ? new Date(info.last).toLocaleString() : 'None'}
      </p>
      {info.conflicts > 0 && (
        <p>{info.conflicts} records need review. Local copies retained.</p>
      )}
      <div className="flex flex-wrap gap-4 my-2 underline">
        <button
          disabled={busy || !!offlineId || !online}
          onClick={() => change(false)}
        >
          Refresh offline data
        </button>
        <button disabled={busy} onClick={() => change(true)}>
          Clear offline data
        </button>
      </div>
      <p role="status">{message}</p>
    </section>
  );
}
