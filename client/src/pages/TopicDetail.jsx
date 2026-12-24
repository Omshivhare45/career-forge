import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { getDsaCatalog, getDsaVideoList, resolveDsaLesson } from '../features/dsa/utils/dsaVideoCatalog';
import { normalizeDsaTutor, readStoredDsaTutor } from '../utils/dsaPersonalization';
import { useAuth } from '../context/AuthContext';
import GuestLearningMaterial from '../pipelines/guestExplore/GuestLearningMaterial';
import { paths } from '../api/curriculum';
import { useCurriculum } from '../hooks/useCurriculum';

import ContentSkeleton from '../components/ContentSkeleton';
import DSAWorkspacePage from '../features/dsa/components/DSAWorkspacePage';

const loadLesson = () => import('../features/dsa/components/TopicLesson');
const TopicLesson = lazy(loadLesson);

export default function TopicDetail() {
  const { id: legacyId, category, lesson } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const domains = useCurriculum(category || !user ? '/domains' : null);
  const domain = domains.data?.data?.find(item => item.slug === 'dsa');
  const course = useCurriculum(domain && paths.domain(domain._id));
  const index = useCurriculum(domain && paths.domainTopics(domain._id));
  const catalog = useMemo(() => {
    if (!course.data || !index.data) return null;
    const grouped = {};
    for (const topic of index.data.data) (grouped[topic.phaseId] ||= []).push(topic);
    return getDsaCatalog(course.data.data.phases, grouped);
  }, [course.data, index.data]);
  const entry = catalog?.routes.get('/dsa/' + category + '/' + lesson);
  const id = legacyId || entry?.topic._id;
  const signedIn = Boolean(user);
  useEffect(() => { if (signedIn) loadLesson().catch(() => {}); }, [signedIn]);
  const { data, error } = useCurriculum(user && id ? paths.topic(id) : null);
  const topic = data?.data;
  const dsaDomain = topic?.domainId?.slug === 'dsa' ? topic.domainId._id : null;
  const [lastDomain, setLastDomain] = useState(null);
  if (topic && lastDomain !== dsaDomain) setLastDomain(dsaDomain);

  if (category && !entry) {
    if (domains.loading || course.loading || index.loading) return <ContentSkeleton title="Loading lesson" />;
    return <p role="alert" className="p-6">Could not find this DSA lesson. <Link to="/roadmap">Back to roadmap</Link></p>;
  }
  if (!user && legacyId && catalog) {
    const topic = index.data.data.find(item => item._id === legacyId);
    if (topic) {
      const params = new URLSearchParams(location.search);
      const tutor = normalizeDsaTutor(params.get('track'), readStoredDsaTutor());
      const video = resolveDsaLesson(topic, getDsaVideoList(topic, tutor), params, tutor);
      const rows = [...catalog.routes.values()];
      const match = rows.find(row => row.topic._id === legacyId && row.video?.key === video?.key && row.tutor === tutor)
        || rows.find(row => video?.videoId && row.video?.videoId === video.videoId)
        || rows.find(row => row.topic._id === legacyId);
      if (match) return <Navigate replace to={match.video?.path || match.topic.path} />;
    }
  }
  if (!user) return <div className="h-full overflow-y-auto"><GuestLearningMaterial resolvedId={id} video={entry?.video} /></div>;
  if (error) return <p role="alert" className="p-6">Could not load this topic. <Link to="/roadmap" className="underline">Back to roadmap</Link></p>;
  if (topic?.domainId?.slug === 'system-design') return <Navigate replace to={'/roadmap?domain=system-design&topic=' + encodeURIComponent(id)} />;
  if (dsaDomain || (!topic && lastDomain)) {
    return <DSAWorkspacePage activeTopic={topic} entry={entry} roadmapDomainId={dsaDomain || lastDomain} pending={!topic}
      renderLesson={props => <Suspense fallback={<ContentSkeleton title="Loading lesson" />}>
        <TopicLesson key={id} topic={topic} {...props} />
      </Suspense>} />;
  }
  return topic ? <TopicLesson key={id} topic={topic} /> : <ContentSkeleton title="Loading topic" />;
}
