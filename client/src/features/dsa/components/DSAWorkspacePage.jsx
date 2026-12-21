import { useYouTubePlayer } from '../hooks/useYouTubePlayer';
import { useState, useEffect, useMemo } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { paths, prefetch } from '../../../api/curriculum';
import { useCurriculum } from '../../../hooks/useCurriculum';
import { useDsaSelection } from '../hooks/useDsaSelection';
import ContentSkeleton from '../../../components/ContentSkeleton';
import { roadmapPath } from '../../../utils/guestNavigation';
import { useAuth } from '../../../context/AuthContext';

import { getDsaTopicNeighbors, getDsaTopicPath, getDsaCatalog } from '../utils/dsaVideoCatalog';
import { DSA_TUTOR_OPTIONS, readDsaVideoDone, getDsaVideoDoneKey } from '../../../utils/dsaPersonalization';
import { rememberLesson, readPosition, savePosition } from '../utils/resume';
import WorkspaceSidebar from './WorkspaceSidebar';

// Course navigation outlives the active lesson, including cold detail reads.
export const DSAWorkspacePage = ({ activeTopic, entry, pending, roadmapDomainId, renderLesson }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [editorOpen, setEditorOpen] = useState(() => Boolean(location.state?.editorOpen) || new URLSearchParams(location.search).get('view') === 'editor');

  const { user } = useAuth();
  const [, progressChanged] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1024);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 1024);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onChange = ({ matches }) => {
      setIsMobile(!matches);
      setSidebarOpen(matches);
    };
    desktop.addEventListener('change', onChange);
    return () => desktop.removeEventListener('change', onChange);
  }, []);

  const domainId = roadmapDomainId;
  const course = useCurriculum(domainId && paths.domain(domainId));
  const index = useCurriculum(domainId && paths.domainTopics(domainId));
  const courseTopics = useMemo(() => {
    const grouped = {};
    for (const topic of index.data?.data || []) (grouped[topic.phaseId] ||= []).push(topic);
    return grouped;
  }, [index.data]);
  const activeTopicId = activeTopic?._id;
  const completedTopicIds = useMemo(() => (user?.domainsProgress?.dsa?.completedTopics || [])
    .map(t => t.topicId?._id || t.topicId), [user]);
  const catalog = useMemo(() => getDsaCatalog(course.data?.data?.phases || [], courseTopics), [course.data, courseTopics]);
  const selection = useDsaSelection(activeTopic, catalog, entry);
  const { dsaTutor: tutor, selectDsaTutor: selectTutor, activeVideo, activeVideoKey } = selection;
  const sections = catalog.tracks[tutor];
  const watchOnly = !editorOpen && Boolean(activeVideo?.embedUrl || !activeTopic);
  const firstTopic = !activeTopic && sections.flatMap(section => section.topics)
    .find(topic => topic.videos.some(video => video.embedUrl));
  const firstLecture = firstTopic && firstTopic.videos.find(video => video.embedUrl);
  const previewSrc = firstLecture?.embedUrl && firstLecture.embedUrl + (firstLecture.embedUrl.includes('?') ? '&' : '?') + 'enablejsapi=1';
  const enrolledDomain = user?.activeDomain || user?.selectedDomain;
  const previewUser = (enrolledDomain?._id || enrolledDomain) === domainId ? user?._id : null;
  const previewKey = getDsaVideoDoneKey(firstTopic?._id, firstLecture);
  useYouTubePlayer({
    iframeId: 'roadmap-preview-video', enabled: Boolean(previewSrc), identity: previewSrc,
    resumeTime: readPosition(previewUser, previewKey),
    onStateChange: ({ data, target }) => {
      if (data === 1) rememberLesson(previewUser, domainId, firstTopic._id, tutor, firstLecture.key, firstLecture.path);
      if (data === 2) savePosition(previewUser, previewKey, target.getCurrentTime());
    },
    onProgress: seconds => savePosition(previewUser, previewKey, seconds),
    onBeforeDestroy: player => savePosition(previewUser, previewKey, player.getCurrentTime()),
  });
  const videoDone = (enrolledDomain?._id || enrolledDomain) === domainId ? readDsaVideoDone : () => false;
  const { next } = getDsaTopicNeighbors(sections, activeTopicId, activeVideo);
  const lectures = useMemo(() => sections.flatMap(section => section.topics.flatMap(topic =>
    topic.videos.filter(video => video.embedUrl).map(video => ({ topic, video })))), [sections]);
  const lectureIndex = lectures.findIndex(({ topic, video }) => topic._id === (activeTopicId || firstTopic?._id) && video.key === (activeVideoKey || firstLecture?.key));

  const handleSelectTopic = (topic, video) => {
    const path = getDsaTopicPath(topic, video);
    navigate(path, { state: { editorOpen } });
    if (isMobile) setSidebarOpen(false);
  };

  const nextId = next?._id;
  useEffect(() => {
    if (!activeTopicId || !nextId || nextId === activeTopicId) return;
    const timer = setTimeout(() => prefetch(paths.topic(nextId)), 350);
    return () => clearTimeout(timer);
  }, [activeTopicId, nextId]);

  if (!entry && activeTopic && location.pathname.startsWith('/topic/')) {
    const checkpoint = activeVideo?.checkpointId;
    const rows = [...catalog.routes.values()];
    const match = rows.find(row => activeVideo?.videoId && row.video?.videoId === activeVideo.videoId && row.tutor === tutor)
      || rows.find(row => row.topic._id === activeTopicId && (!checkpoint || row.video?.checkpointId === checkpoint));
    const path = activeVideo?.path || match?.video?.path || match?.topic.path;
    if (path) return <Navigate replace to={path} state={{ editorOpen }} />;
  }

  return (
    <div data-video-view={activeTopic ? true : undefined} className="dsa-player flex h-full min-h-0 w-full overflow-hidden bg-[var(--bg-main)] relative">
      {/* Mobile backdrop */}
      {isMobile && sidebarOpen && (
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity duration-300 cursor-pointer"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <WorkspaceSidebar
        controls={<><Link className="text-sm text-[var(--text-muted)]" to={activeTopic ? roadmapPath(domainId) : '/domains'}>← Back to {activeTopic ? 'roadmap' : 'paths'}</Link>
          <label className="flex flex-wrap items-center gap-2 text-xs">
          Learning track
          <select value={tutor} onChange={(event) => selectTutor(event.target.value)}
            className="rounded-lg px-2 py-1 border border-[var(--border)] bg-[var(--bg-sub)] text-[var(--text-main)]">
            {DSA_TUTOR_OPTIONS.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
          </select>
          </label></>}
        sections={sections}
        loading={course.loading || index.loading}
        activeVideoKey={activeVideoKey || firstLecture?.key}
        videoDone={videoDone}
        activeTopicId={activeTopicId || firstTopic?._id}
        completedTopicIds={completedTopicIds}
        onSelectTopic={handleSelectTopic}
        onSelectLesson={handleSelectTopic}
        isMobile={isMobile}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* MAIN AREA */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {(course.error || index.error) && <p role="alert" className="p-3">Could not load the course navigation.</p>}
        <div className="flex flex-wrap items-center gap-3 px-4 py-2 shrink-0 bg-[var(--bg-card)] border-b border-[var(--border)] text-xs font-bold text-[var(--text-main)]">
          {!sidebarOpen && <button onClick={() => setSidebarOpen(true)} className="px-2 py-2">Course outline</button>}
          {(activeTopic || firstLecture) && <nav aria-label="Video navigation" className="mr-auto flex gap-3">
            {[-1, 1].map(offset => {
              const neighbor = lectureIndex >= 0 && lectures[lectureIndex + offset];
              return <button key={offset} disabled={!neighbor} className="px-2 py-2 disabled:opacity-40"
                onClick={() => handleSelectTopic(neighbor.topic, neighbor.video)}>{offset < 0 ? 'Previous' : 'Next'}</button>;
            })}
          </nav>}
          {!activeTopic && firstLecture && <button className="px-3 py-2" onClick={() => navigate(firstLecture.path, { state: { editorOpen: true } })}>Open code editor</button>}
          {activeTopic && activeVideo?.embedUrl && <button type="button" aria-expanded={!watchOnly}
            className="rounded-lg border border-[var(--border)] px-3 py-2 aria-pressed:bg-[var(--primary-light)]"
            onClick={() => setEditorOpen(open => !open)}>{watchOnly ? 'Open code editor' : 'Close code editor'}</button>}

        </div>
        {(pending || ((course.loading || index.loading) && !activeTopic)) ? (
          <ContentSkeleton title="Loading lesson" />
        ) : !activeTopic ? (
          firstLecture ? (
            <section className="min-h-0 flex-1 bg-black">
              <iframe className="h-full w-full bg-black"
                id="roadmap-preview-video" key={previewSrc} src={previewSrc} title={firstLecture.title}
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
            </section>
          ) : !(course.error || index.error) && <p role="status" className="p-5">No videos are available for this track yet.</p>
        ) : (
          <>
            {renderLesson?.({ selection: { ...selection, onProgressChange: () => progressChanged(n => n + 1) }, next, watchOnly })}
          </>
        )}
      </div>
    </div>
  );
};

export default DSAWorkspacePage;
