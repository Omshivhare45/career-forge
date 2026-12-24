import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { paths } from '../api/curriculum';
import { useCurriculum } from '../hooks/useCurriculum';
import { useAuth } from '../context/AuthContext';
import WorkspaceSidebar from '../features/dsa/components/WorkspaceSidebar';
import { getYouTubeEmbedUrl } from '../features/dsa/utils/dsaExecutor';
import ContentSkeleton from '../components/ContentSkeleton';

export default function SystemDesignLesson({ domain, phases, guestTopics }) {
  const { user, refreshUser } = useAuth();
  const [params, setParams] = useSearchParams();
  const preview = guestTopics !== undefined;
  const index = useCurriculum(preview ? null : paths.domainTopics(domain._id));
  const activeDomain = user?.activeDomain || user?.selectedDomain;
  const enrolled = !preview && (activeDomain?._id || activeDomain) === domain._id;
  const progress = user?.domainsProgress?.['system-design'];
  const completed = (progress?.completedTopics || []).map(entry => entry.topicId?._id || entry.topicId);
  const [saving, setSaving] = useState(false);
  const [mobile, setMobile] = useState(() => !window.matchMedia('(min-width: 1024px)').matches);
  const [open, setOpen] = useState(!mobile);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const resize = ({ matches }) => { setMobile(!matches); setOpen(matches); };
    desktop.addEventListener('change', resize);
    return () => desktop.removeEventListener('change', resize);
  }, []);

  const rows = preview ? guestTopics : index.data?.data || [];
  const sections = phases.map((phase, i) => {
    const locked = preview ? i > 0 : enrolled && phase.phaseNumber > Math.max(0, progress?.currentPhase ?? 0);
    const topics = rows.filter(topic => preview ? i === 0 : topic.phaseId === phase._id).map(topic => {
      const url = preview ? topic.videos?.[0]?.url : topic.youtubeLink;
      return { ...topic, phase, url, videos: [{ key: topic._id, title: topic.title, embedUrl: getYouTubeEmbedUrl(url) }] };
    });
    return { ...phase, topics, locked };
  });
  const accessible = sections.filter(section => !section.locked).flatMap(section => section.topics);
  const topic = accessible.find(row => row._id === params.get('topic'))
    || accessible.find(row => String(row.phase.phaseNumber) === params.get('level'))
    || accessible.find(row => !completed.includes(row._id)) || accessible[0];

  function select(row) {
    const next = new URLSearchParams(params);
    next.set('topic', row._id);
    next.set('level', row.phase.phaseNumber);
    setParams(next);
    if (mobile) setOpen(false);
  }
  async function complete() {
    if (!params.has('topic')) select(topic);
    setSaving(true);
    try {
      await api.post('/progress/complete-topic', { topicId: topic._id });
      await refreshUser();
    } catch {
      toast.error('Could not sync lesson progress. Please try again.');
    } finally {
      setSaving(false);
    }
  }
  const position = accessible.indexOf(topic);
  return (
    <div className="dsa-player relative flex h-[min(820px,calc(100dvh-6rem))] min-h-[25rem] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-main)]">
      {mobile && open && <button aria-label="Dismiss course outline" onClick={() => setOpen(false)} className="absolute inset-0 z-40 bg-black/60" />}
      <WorkspaceSidebar title="System Design course outline" controls={<Link className="text-sm text-[var(--text-muted)]" to="/dashboard#domains">Back to paths</Link>}
        sections={sections} loading={index.loading} activeTopicId={topic?._id} activeVideoKey={topic?._id}
        completedTopicIds={preview ? [] : completed} videoDone={id => !preview && completed.includes(id)}
        onSelectLesson={select} open={open} isMobile={mobile} onClose={() => setOpen(false)} />
      <main className="flex min-w-0 flex-1 flex-col">
        <nav aria-label="Video navigation" className="flex flex-wrap items-center gap-3 border-b border-[var(--border)] bg-[var(--bg-card)] px-4 py-2 text-xs font-bold">
          {!open && <button onClick={() => setOpen(true)} className="px-2 py-2">Course outline</button>}
          {[-1, 1].map(offset => <button key={offset} disabled={!accessible[position + offset]} onClick={() => select(accessible[position + offset])}
            className="px-2 py-2 disabled:opacity-40">{offset < 0 ? 'Previous' : 'Next'}</button>)}
        </nav>
        {index.loading ? <ContentSkeleton title="Loading lessons" /> : index.error ? <p role="alert" className="p-5">Could not load the course outline.</p> : topic ? <>
          <header className="px-5 py-3"><p className="text-xs text-[var(--text-muted)]">{topic.phase.name}</p><h1 className="text-lg font-semibold">{topic.title}</h1></header>
          <section className="dsa-preview min-h-0 flex-1">
            {topic.videos[0].embedUrl ? <iframe key={topic._id} src={topic.videos[0].embedUrl} title={topic.title}
              allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen /> : <p>Video unavailable</p>}
          </section>
          <footer className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
            {topic.url && <a href={topic.url} target="_blank" rel="noreferrer" className="underline">Watch on YouTube</a>}
            {enrolled ? <button disabled={saving || completed.includes(topic._id)} onClick={complete}
              className="rounded-lg bg-[var(--brand-green)] px-4 py-2 font-bold text-white disabled:opacity-60">
              {completed.includes(topic._id) ? 'Completed' : saving ? 'Saving...' : 'Mark lesson complete'}
            </button> : <Link to={user ? '/domains' : '/login?next=%2Froadmap%3Fdomain%3Dsystem-design'}>{user ? 'Select track' : 'Sign in'} to save progress</Link>}
          </footer>
        </> : <p role="status" className="p-5">No lessons available.</p>}
      </main>
    </div>
  );
}
