import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { getDsaVideoList, resolveDsaLesson } from '../utils/dsaVideoCatalog';
import { normalizeDsaTutor, readStoredDsaTutor, writeStoredDsaTutor } from '../../../utils/dsaPersonalization';

export function useDsaSelection(topic, catalog, entry) {
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [preference, setPreference] = useState(readStoredDsaTutor);
  const dsaTutor = entry?.tutor || normalizeDsaTutor(params.get('track'), preference);
  const rows = tutor => catalog.tracks[tutor].flatMap(section => section.topics);
  const catalogVideos = rows(dsaTutor).filter(row => row._id === topic?._id).flatMap(row => row.videos);
  const topicVideos = catalogVideos.length ? catalogVideos : getDsaVideoList(topic, dsaTutor);
  const activeVideo = entry ? entry.video : resolveDsaLesson(topic, topicVideos, params, dsaTutor);

  function selectDsaTutor(value) {
    const tutor = writeStoredDsaTutor(value);
    setPreference(tutor);
    if (!topic) return;
    const choices = rows(tutor);
    const row = choices.find(item => item._id === topic._id) || choices[0];
    const video = row?.videos.find(item => item.checkpointId && item.checkpointId === activeVideo?.checkpointId);
    if (row) navigate(video?.path || row.path, { state: location.state });
  }

  function setActiveVideoKey(key) {
    const video = topicVideos.find(item => item.key === key);
    if (video) navigate(video.path, { state: location.state });
  }
  return { dsaTutor, topicVideos, activeVideo, activeVideoKey: activeVideo?.key, selectDsaTutor, setActiveVideoKey };
}
