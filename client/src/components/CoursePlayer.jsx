import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiCheck, FiChevronDown, FiChevronLeft, FiChevronRight, FiLock, FiPlay, FiSidebar } from 'react-icons/fi';
import './coursePlayer.css';

export default function CoursePlayer({
  course, backTo, backLabel, sections, lessons, selected, onSelect,
  progressLabel, player, actions, children,
}) {
  const current = lessons[selected];
  const currentGroup = current?.group ?? sections[0]?.id;
  const [expanded, setExpanded] = useState(currentGroup);
  const [lastGroup, setLastGroup] = useState(currentGroup);
  if (currentGroup !== lastGroup) {
    setLastGroup(currentGroup);
    setExpanded(currentGroup);
  }
  const [outlineOpen, setOutlineOpen] = useState(() => window.matchMedia('(min-width: 900px)').matches);
  const outlineId = useId();
  const outlineButton = useRef(null);
  const activeRow = useRef(null);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 900px)');
    const resize = () => setOutlineOpen(desktop.matches);
    desktop.addEventListener('change', resize);
    return () => desktop.removeEventListener('change', resize);
  }, []);
  useEffect(() => {
    if (outlineOpen && window.matchMedia('(min-width: 900px)').matches) {
      activeRow.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [current?.id, outlineOpen, expanded]);

  function chooseLesson(index) {
    onSelect(index);
    if (!window.matchMedia('(min-width: 900px)').matches) {
      setOutlineOpen(false);
      outlineButton.current?.focus();
    }
  }
  const completed = lessons.filter(lesson => lesson.completed).length;
  const percent = lessons.length ? Math.round(completed / lessons.length * 100) : 0;

  return <section className="course-player" data-video-view aria-label={course}>
    <header className="course-toolbar">
      <Link className="course-back" to={backTo}><FiArrowLeft />{backLabel}</Link>
      <button type="button" ref={outlineButton} aria-controls={outlineId} aria-expanded={outlineOpen}
        onClick={() => setOutlineOpen(open => !open)}><FiSidebar />Outline</button>
      <nav aria-label="Lesson navigation">
        <button type="button" disabled={selected <= 0} onClick={() => onSelect(selected - 1)}>
          <FiChevronLeft />Previous
        </button>
        <button type="button" disabled={!current || selected === lessons.length - 1} onClick={() => onSelect(selected + 1)}>
          Next<FiChevronRight />
        </button>
      </nav>
    </header>
    <div className="course-body">
      <aside id={outlineId} hidden={!outlineOpen} className="course-outline" aria-label="Course outline">
        <div className="course-summary">
          <p className="course-kicker">Course outline</p>
          <h2>{course}</h2>
          <div className="course-progress-label"><span>{progressLabel}</span><strong>{percent}%</strong></div>
          <progress aria-label={progressLabel} max="100" value={percent} />
          <p className="course-count">{completed} of {lessons.length} lessons complete</p>
        </div>
        <div className="course-sections">
          {sections.map(section => {
            const open = expanded === section.id;
            return <div className="course-group" key={section.id}>
              {section.href ? <Link className="course-group-title" to={section.href}>{section.title}<FiChevronRight /></Link>
                : <button type="button" className="course-group-title" disabled={section.locked} aria-expanded={open}
                  onClick={() => setExpanded(open ? null : section.id)}>
                  {section.title}{section.locked ? <FiLock /> : <FiChevronDown className={open ? 'course-chevron-open' : ''} />}
                </button>}
              {open && <ol aria-label={section.title}>
                {lessons.map((lesson, index) => lesson.group === section.id && <li key={lesson.id}>
                  <button type="button" ref={index === selected ? activeRow : null}
                    aria-current={index === selected ? 'step' : undefined} onClick={() => chooseLesson(index)}>
                    <span className="course-lesson-icon" aria-hidden="true">{lesson.completed ? <FiCheck /> : index === selected ? <FiPlay /> : String(index + 1).padStart(2, '0')}</span>
                    <span>{lesson.title}{lesson.completed && <span className="sr-only"> (completed)</span>}</span>
                  </button>
                </li>)}
              </ol>}
            </div>;
          })}
        </div>
      </aside>
      <div className="course-watch">
        <div className="course-screen">{player}</div>
        {current && <div className="course-details">
          <div className="course-heading">
            <div><p className="course-kicker">Lesson {selected + 1} of {lessons.length}</p><h1>{current.title}</h1></div>
            <div className="course-actions">{actions}</div>
          </div>
          {children}
        </div>}
      </div>
    </div>
  </section>;
}
