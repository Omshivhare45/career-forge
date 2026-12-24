import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { FiArrowLeft, FiBookOpen, FiClock, FiLock } from 'react-icons/fi';
import { paths, prefetch } from '../../api/curriculum';
import { useCurriculum } from '../../hooks/useCurriculum';
import ContentSkeleton from '../../components/ContentSkeleton';
import SystemDesignLesson from '../../pages/SystemDesignLesson';
import SignInPrompt from './SignInPrompt';

const GuestExploreRoadmap = () => {
  const { domainSlug } = useParams();
  const [params, setParams] = useSearchParams();
  const { data, loading } = useCurriculum('/guest-explore/roadmaps/' + encodeURIComponent(domainSlug));
  const roadmap = data?.data;
  const [signInPrompt, setSignInPrompt] = useState(false);

  const handleSelectPhase = (phase, index) => {
    if (index !== 0) {
      setSignInPrompt(true);
      return;
    }
    setParams({ phase: phase._id });
  };

  if (loading) return <ContentSkeleton title="Loading roadmap" />;

  if (!roadmap) {
    return <main className="mx-auto max-w-4xl px-6 py-16 text-center"><h1 className="text-2xl font-black">Roadmap unavailable</h1><Link to="/" className="mt-5 inline-block font-bold text-[var(--brand-green)]">Return to CareerForge</Link></main>;
  }

  const { domain, phases, freeTopics } = roadmap;
  if (domain.slug === 'system-design') return <SystemDesignLesson domain={domain} phases={phases} guestTopics={freeTopics} />;
  const selectedFreePhase = params.get('phase') === phases[0]?._id ? phases[0] : null;
  const isSelectedFreePhase = selectedFreePhase && selectedFreePhase.phaseNumber === phases[0]?.phaseNumber;

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-10 sm:px-8">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-600 transition hover:text-[var(--brand-green)]">
        <FiArrowLeft /> Back to home
      </Link>
      <header className="mb-10 mt-7 guest-roadmap-cover rounded-2xl p-7 sm:p-10">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-slate-950 text-3xl shadow-sm">
            {domain.profilePicture || domain.slug === 'devops'
              ? <img src={domain.profilePicture || '/images/devops-profile.png'} alt={`${domain.name} profile`} className="h-full w-full object-cover" />
              : domain.icon}
          </span>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[var(--brand-green)]">Guest roadmap</p>
            <h1 className="text-3xl font-black text-slate-900 sm:text-4xl">{domain.name}</h1>
          </div>
        </div>
        <p className="mt-5 max-w-3xl font-semibold leading-relaxed text-slate-600">{domain.shortDescription}</p>
      </header>

      <section aria-labelledby="roadmap-levels-title">
        <div className="mb-5">
          <h2 id="roadmap-levels-title" className="text-2xl font-black text-slate-900">Complete roadmap</h2>
          <p className="mt-1 text-sm font-semibold text-slate-500">The first level is open to explore. Sign in to unlock the rest.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {phases.map((phase, index) => {
            const isFree = index === 0;
            const isSelected = selectedFreePhase?._id === phase._id;

            return (
              <button
                key={phase._id}
                type="button"
                onClick={() => handleSelectPhase(phase, index)}
                aria-pressed={isSelected}
                className={`rounded-2xl border-2 p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                  isSelected ? 'border-[var(--brand-green)] bg-emerald-50' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black uppercase tracking-wider text-slate-600">
                    Level {index + 1}
                  </span>
                  {isFree ? <FiBookOpen className="text-xl text-[var(--brand-green)]" /> : <FiLock className="text-lg text-slate-400" />}
                </div>
                <h3 className="font-black text-slate-900">{phase.name}</h3>
                <p className="mt-2 line-clamp-3 text-sm font-semibold leading-relaxed text-slate-600">{phase.description}</p>
                {phase.estimatedDuration && <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-slate-500"><FiClock /> {phase.estimatedDuration}</span>}
                <span className={`mt-4 block text-xs font-black uppercase tracking-wider ${isFree ? 'text-[var(--brand-green)]' : 'text-slate-400'}`}>
                  {isFree ? 'Free preview' : 'Sign in to unlock'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {isSelectedFreePhase && (
        <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8" aria-labelledby="free-level-title">
          <div className="mb-6">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[var(--brand-green)]">Free level</p>
            <h2 id="free-level-title" className="mt-1 text-2xl font-black text-slate-900">{selectedFreePhase.name}</h2>
            <p className="mt-2 font-semibold leading-relaxed text-slate-600">{selectedFreePhase.description}</p>
          </div>
          {freeTopics.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {freeTopics.map((topic) => (
                <Link
                  key={topic._id}
                  to={`/explore/lesson/${topic._id}`}
                  onPointerEnter={() => prefetch(paths.guestTopic(topic._id))}
                  onFocus={() => prefetch(paths.guestTopic(topic._id))}
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-5 transition hover:border-[var(--brand-green)] hover:shadow-md"
                >
                  <span>
                    <span className="block font-black text-slate-900 transition group-hover:text-[var(--brand-green)]">{topic.title}</span>
                    <span className="mt-1 block text-xs font-semibold text-slate-500">{topic.estimatedTime || 'Learning material'}</span>
                  </span>
                  <FiBookOpen className="shrink-0 text-xl text-[var(--brand-green)]" />
                </Link>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl bg-slate-50 p-5 text-sm font-semibold text-slate-600">Learning material for this level is coming soon.</p>
          )}
        </section>
      )}

      {signInPrompt && (
        <SignInPrompt
          onClose={() => setSignInPrompt(false)}
          title="Unlock the full roadmap"
          message="Create a free account or sign in to explore this level and continue your learning journey."
        />
      )}
    </main>
  );
};

export default GuestExploreRoadmap;
