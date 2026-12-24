import { paths, prefetch } from '../../../api/curriculum';
import { useState } from 'react';
import { FiChevronDown, FiCheckCircle, FiPlayCircle, FiBookOpen, FiChevronsLeft } from 'react-icons/fi';

export const WorkspaceSidebar = ({
  controls, sections, title = 'DSA course outline',
  loading,
  activeVideoKey,
  videoDone,
  activeTopicId,
  completedTopicIds = [],
  onSelectTopic,
  onSelectLesson,
  isMobile,
  onClose,
  open
}) => {
  const [expandedPhases, setExpandedPhases] = useState({});
  const selectedPhase = sections.find((section) => section.topics.some((topic) =>
    topic._id === activeTopicId && topic.videos.some((video) => video.key === activeVideoKey))) ||
    sections.find((section) => section.topics.some((topic) => topic._id === activeTopicId));
  const defaultPhase = selectedPhase?._id || sections[0]?._id;
  const isPhaseOpen = (phaseId) => expandedPhases[phaseId] ?? (phaseId === defaultPhase);

  const togglePhase = (phaseId) => {
    setExpandedPhases((prev) => ({ ...prev, [phaseId]: !(prev[phaseId] ?? (phaseId === defaultPhase)) }));
  };
  const topicIds = new Set(sections.flatMap((section) => section.topics.map((topic) => topic._id)));
  const totalTopics = topicIds.size;
  const doneTopics = completedTopicIds.filter((id) => topicIds.has(id)).length;
  return (
    <aside
      className={`bg-[var(--bg-card)] flex flex-col h-full overflow-hidden shrink-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
        ${isMobile
          ? `absolute top-0 left-0 bottom-0 z-50 shadow-2xl ${open ? 'w-72 max-w-[85vw] translate-x-0' : 'w-72 max-w-[85vw] -translate-x-full'}`
          : `${open ? 'w-[clamp(16rem,23vw,22rem)] border-r border-[var(--border)]' : 'w-0 border-r-0'}`
        }`}
    >
      {open && (
        <>
          {/* Header */}
          <div className="p-4 border-b border-[var(--border)] bg-[var(--bg-card)] shrink-0">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 mb-3 [&>label]:col-span-2 [&>label]:row-start-2">{controls}
              <button
                type="button"
                aria-label="Close roadmap sidebar"
                title="Close roadmap sidebar"
                onClick={onClose}
                className="col-start-2 row-start-1 grid size-11 place-items-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-sub)] hover:text-[var(--primary)] cursor-pointer"
              >
                <FiChevronsLeft size={18} />
              </button>
            </div>
            <h2 className="text-xl font-semibold mb-3">{title}</h2>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-[var(--bg-sub)] rounded-full overflow-hidden border border-[var(--border)]">
                <div
                  className="h-full bg-gradient-to-r from-[var(--primary)] to-emerald-500 rounded-full transition-all duration-700"
                  style={{ width: totalTopics > 0 ? `${Math.round((doneTopics / totalTopics) * 100)}%` : '0%' }}
                />
              </div>
              <span className="text-[9px] font-black text-[var(--text-light)] shrink-0">{totalTopics ? Math.round(doneTopics / totalTopics * 100) : 0}%</span>
            </div>
          </div>

          {/* Scrollable accordion */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain custom-scrollbar">
            {loading && (
              <div className="p-6 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-[var(--primary)] border-t-transparent mx-auto" />
              </div>
            )}

            {!loading && sections.length === 0 && <p className="p-6 text-xs text-[var(--text-muted)]">No topics are available for this track.</p>}
            {sections.map((phase, index) => {
              const phaseId = phase._id;
              const topics = phase.topics;
              const isOpen = !phase.locked && isPhaseOpen(phaseId);


              return (
                <div key={phaseId} className="border-b border-[var(--border)]">
                  <button
                    type="button"
                    disabled={phase.locked}
                    onClick={() => togglePhase(phaseId)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[var(--bg-sub)] transition-colors cursor-pointer text-left"
                  >
                    <span className="flex-1 py-2 text-sm font-semibold">{index + 1}. {phase.name}{phase.locked && ' ? Locked'}</span><FiChevronDown className={isOpen ? "rotate-180" : ""} />
                  </button>

                  {isOpen && (
                    <ul aria-label={phase.name + ' lessons'} className="bg-[var(--bg-main)]">
                      {topics.flatMap(topic => {
                        const rows = topic.videos.length ? topic.videos : [null];
                        return rows.map(video => {
                          const active = topic._id === activeTopicId && (video ? video.key === activeVideoKey : !activeVideoKey);
                          const done = video ? videoDone(topic._id, video) : completedTopicIds.includes(topic._id);
                          const Icon = done ? FiCheckCircle : video?.embedUrl ? FiPlayCircle : FiBookOpen;
                          return <li key={topic._id + '/' + (video?.key || 'topic')} className="border-t border-[var(--border-light)]">
                            <button type="button" aria-current={active ? 'step' : undefined}
                              onPointerEnter={() => prefetch(paths.topic(topic._id))}
                              onFocus={() => prefetch(paths.topic(topic._id))}
                              onClick={() => video ? onSelectLesson(topic, video) : onSelectTopic(topic)}
                              className="flex w-full items-start gap-3 px-5 py-3 text-left hover:bg-[var(--bg-sub)] aria-[current=step]:bg-[var(--primary-light)]">
                              <Icon aria-hidden="true" size={19} className="mt-0.5 shrink-0 text-[var(--primary)]" />
                              <span>
                                <span className="block text-sm font-medium">{video?.title || topic.title}</span>
                                <span className="block text-xs text-[var(--text-muted)] mt-1">
                                  {video?.embedUrl ? 'Video' : video ? 'Video unavailable' : 'Practice'}
                                  {done && ' · Completed'}
                                </span>
                              </span>
                            </button>
                          </li>;
                        });
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </aside>
  );
};

export default WorkspaceSidebar;
