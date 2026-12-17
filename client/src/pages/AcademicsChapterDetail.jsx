import ContentSkeleton from '../components/ContentSkeleton';
import { paths } from '../api/curriculum';
import { useCurriculum } from '../hooks/useCurriculum';
import { useState, useEffect, useEffectEvent, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSignInPrompt } from '../hooks/useSignInPrompt';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiCheck, FiFileText } from 'react-icons/fi';
import CoursePlayer from '../components/CoursePlayer';

const AcademicsChapterWorkspace = ({ user, data }) => {
  const promptSignIn = useSignInPrompt();

  const [params, setParams] = useSearchParams();
  const { chapter, subject } = data;
  const chapters = useCurriculum(paths.chapters(subject._id));
  const [videos, setVideos] = useState(data.data || []);
  const activeVideo = videos.find(v => v._id === params.get('video'))
    || videos.find(v => v._id === data.lastOpenedVideoId) || videos[0];
  const [chapterCompleted, setChapterCompleted] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(activeVideo?.timestamp || 0);
  const clock = useRef(elapsedTime);
  const saves = useRef(Promise.resolve());
  const selection = useRef(null);
  const setActiveVideo = video => {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      next.set('video', video._id);
      return next;
    });
  };

  const resumeTime = useEffectEvent(() => activeVideo?.timestamp || 0);
  useEffect(() => {
    selection.current = activeVideo?._id;
    clock.current = resumeTime();
    setElapsedTime(clock.current);
    return () => { selection.current = null; };
  }, [activeVideo?._id]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s < 10 ? '0' : ''}${s}s`;
  };

  const reportSaveError = () => toast.error('Failed to save watch progress.');
  const saveProgress = (timestamp, watchPercentage, timeSpentDelta, completed) => {
    if (!user || !activeVideo) return Promise.resolve();
    const videoId = activeVideo._id;
    const write = saves.current.then(() => api.post('/academics/progress', {
      subjectId: subject._id, chapterId: chapter._id, videoId, timestamp,
      watchPercentage, timeSpentDelta, completed
    })).then(response => {
      if (response.data.chapterCompleted) setChapterCompleted(true);
      setVideos(previous => previous.map(v => v._id === videoId
        ? { ...v, completed: v.completed || completed, timestamp, watchPercentage } : v));
    });
    saves.current = write.catch(() => {});
    return write;
  };

  const completeVideo = async () => {
    if (!user) return promptSignIn("Sign in to save lecture progress.");
    if (savingProgress || activeVideo.completed) return;
    setSavingProgress(true);
    try {
      await saveProgress(activeVideo.duration || 600, 100, 10, true);
      if (selection.current !== activeVideo._id) return;
      const next = videos[videos.indexOf(activeVideo) + 1];
      toast.success(next ? 'Lecture completed!' : 'You completed the last lecture in this chapter!');
      if (next) setActiveVideo(next);
    } catch {
      reportSaveError();
    } finally {
      setSavingProgress(false);
    }
  };

  const tick = useEffectEvent(() => {
    if (!document.hasFocus()) return;
    const duration = activeVideo.duration || 600;
    const time = Math.min(duration, ++clock.current);
    setElapsedTime(time);
    if (time === duration) completeVideo();
    else if (time % 10 === 0) saveProgress(time, Math.round(time / duration * 100), 10, false).catch(reportSaveError);
  });
  const available = Boolean(activeVideo?.embedLink && !activeVideo.embedLink.includes('TEMP_VIDEO'));
  const watching = Boolean(user && available && !activeVideo.completed && !savingProgress);
  useEffect(() => {
    if (!watching) return;
    const timer = setInterval(() => tick(), 1000);
    return () => clearInterval(timer);
  }, [watching, activeVideo?._id]);

  const selected = videos.indexOf(activeVideo);
  const chapterList = chapters.data?.data || [chapter];
  const sections = chapterList.map((item, index) => {
    const current = item._id === chapter._id;
    const newlyUnlocked = chapterCompleted && chapterList[index - 1]?._id === chapter._id;
    const locked = item.isLocked && !current && !newlyUnlocked;
    return {
      id: item._id, title: item.name, locked,
      href: !current && !locked ? '/academics/chapter/' + item._id : undefined,
    };
  });
  const duration = activeVideo?.duration || 600;

  return (
    <CoursePlayer course={subject.name} backTo={'/academics/subject/' + subject._id} backLabel="Chapters"
      progressLabel="Chapter progress" sections={sections}
      lessons={videos.map(video => ({ id: video._id, group: chapter._id, title: video.title, completed: video.completed }))}
      selected={selected} onSelect={index => setActiveVideo(videos[index])}
      player={available ? <iframe key={activeVideo._id} id="academics-video-iframe" src={activeVideo.embedLink}
        title={activeVideo.title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
        : <p role="status" className="p-5 text-center">{activeVideo ? 'This video is currently unavailable.' : 'No videos are available in this chapter.'}</p>}
      actions={activeVideo && <>
        {activeVideo.notesUrl && <a href={activeVideo.notesUrl} target="_blank" rel="noopener noreferrer"><FiFileText />Download notes</a>}
        <button type="button" onClick={completeVideo} disabled={activeVideo.completed || savingProgress || !available}>
          <FiCheck />{activeVideo.completed ? 'Completed' : savingProgress ? 'Saving…' : selected < videos.length - 1 ? 'Complete & continue' : 'Mark complete'}
        </button>
      </>}>
      {activeVideo?.description && <p className="course-note">{activeVideo.description}</p>}
      {available && user && <details className="course-bookmark">
        <summary>Study progress · {formatTime(elapsedTime)} / {formatTime(duration)}</summary>
        <input type="range" aria-label="Adjust study progress" min="0" max={duration} value={elapsedTime}
          disabled={savingProgress || activeVideo.completed}
          onChange={event => {
            const time = Number(event.target.value);
            clock.current = time;
            setElapsedTime(time);
            saveProgress(time, Math.round(time / duration * 100), 0, time === duration).catch(reportSaveError);
          }} />
      </details>}
    </CoursePlayer>
  );
};

export default function AcademicsChapterDetail() {
  const { user } = useAuth();
  const { chapterId } = useParams();
  const { data, loading } = useCurriculum(paths.videos(chapterId));
  if (loading) return <ContentSkeleton title="Loading your chapter" />;
  if (!data?.chapter || !data.subject) return <p role="alert" className="p-6">Could not load this chapter. <Link className="underline" to="/academics">Back to academics</Link></p>;
  return <AcademicsChapterWorkspace key={chapterId} user={user} data={data} />;
}
