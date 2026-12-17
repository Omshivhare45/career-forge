import { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { FiCheck, FiExternalLink } from 'react-icons/fi';
import { useYouTubePlayer } from '../features/dsa/hooks/useYouTubePlayer';
import { useAuth } from '../context/AuthContext';
import CoursePlayer from './CoursePlayer';

const playlist = 'PLbtI3_MArDOk_A-GnYHPOiHSxlK2Vd3Zn';
const sections = [
  { id: 'foundations', title: 'HTML & CSS foundations' },
  { id: 'javascript', title: 'JavaScript' },
  { id: 'frontend', title: 'Frontend development' },
  { id: 'backend', title: 'Backend & full-stack projects' },
];
const lessons = [
  ['kkOuRJ69BRY', 'HTML, CSS and JavaScript foundations', 'foundations'],
  ['J_r6hBo9lO4', 'Responsive web development and project', 'foundations'],
  ['a-wVHL0lpb0', 'JavaScript full course', 'javascript'],
  ['1aR7tcmWo_w', 'Master JavaScript: part 2', 'javascript'],
  ['wH6uf20dpAo', 'Advanced JavaScript and projects: part 3', 'javascript'],
  ['GVdBPJzmwQg', 'JavaScript for placements: part 4', 'javascript'],
  ['3LRZRSIh_KE', 'React fundamentals', 'frontend'],
  ['Q5TqsetwCoE', 'Redux Toolkit with a project', 'frontend'],
  ['lVzb6pmel_E', 'TypeScript full course', 'frontend'],
  ['0IciwnJ6PJI', 'Backend development with Node.js, Express and MongoDB', 'backend'],
  ['NQOAQP0mow0', 'Build a bank transaction system', 'backend'],
  ['pkKn8q5AvsY', 'Build an authentication system', 'backend'],
  ['zG3hNL08Dro', 'Build a full-stack generative AI project', 'backend'],
].map(([id, title, group]) => ({ id, title, group }));

export default function WebDevPlaylist({ domainId }) {
  const { user } = useAuth();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const selected = Math.max(0, lessons.findIndex(lesson => lesson.id === params.get('video')));
  const { id, title } = lessons[selected];
  const storageKey = user?._id && 'cf:mern:completed:' + user._id;
  const [completed, setCompleted] = useState(() => {
    try {
      return storageKey ? lessons.filter(lesson => localStorage.getItem(storageKey + ':' + lesson.id) === '1').map(lesson => lesson.id) : [];
    } catch { return []; }
  });

  function selectLesson(index) {
    setParams(previous => {
      const query = new URLSearchParams(previous);
      query.set('domain', domainId);
      query.set('video', lessons[index].id);
      return query;
    }, { state: location.state });
  }
  function markComplete() {
    if (storageKey) {
      try { localStorage.setItem(storageKey + ':' + id, '1'); } catch { /* Keep progress for this session. */ }
    }
    setCompleted(previous => previous.includes(id) ? previous : [...previous, id]);
  }
  useYouTubePlayer({
    iframeId: 'webdev-course-video', identity: id,
    onStateChange: event => {
      if (event.data !== 0) return;
      markComplete();
      if (selected < lessons.length - 1) selectLesson(selected + 1);
    },
  });

  return <CoursePlayer course="MERN stack video course" backTo="/domains" backLabel="All paths"
    sections={sections} lessons={lessons.map(lesson => ({ ...lesson, completed: completed.includes(lesson.id) }))}
    selected={selected} onSelect={selectLesson} progressLabel={storageKey ? 'Course progress' : 'Session progress'}
    player={<iframe key={id} id="webdev-course-video" src={'https://www.youtube.com/embed/' + id + '?enablejsapi=1'}
      title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />}
    actions={<>
      <a href={'https://www.youtube.com/playlist?list=' + playlist} target="_blank" rel="noreferrer">YouTube playlist <FiExternalLink /></a>
      <button type="button" disabled={completed.includes(id)} onClick={markComplete}><FiCheck />
        {completed.includes(id) ? 'Completed' : 'Mark complete'}
      </button>
    </>}>
    <p className="course-note">Sheryians Coding School</p>
  </CoursePlayer>;
}
