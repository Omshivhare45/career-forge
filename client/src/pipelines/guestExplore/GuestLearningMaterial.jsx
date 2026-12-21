import { useState } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { FiArrowLeft, FiBookOpen, FiExternalLink } from 'react-icons/fi';
import { paths } from '../../api/curriculum';
import { useCurriculum } from '../../hooks/useCurriculum';
import ContentSkeleton from '../../components/ContentSkeleton';
import { loginPath } from '../../utils/guestNavigation';
import SignInPrompt from './SignInPrompt';

import { getYouTubeEmbedUrl } from '../../features/dsa/utils/dsaExecutor';

function embedSource(url) {
  const { hostname, pathname, searchParams } = new URL(url);
  if (hostname.endsWith('vimeo.com')) {
    const id = pathname.match(/[/](\d+)\/?$/)?.[1];
    return id ? 'https://player.vimeo.com/video/' + id : null;
  }
  const source = getYouTubeEmbedUrl(url);
  if (!source) return null;
  const embed = new URL(source);
  const start = searchParams.get('t')?.match(/^(\d+)s?$/)?.[1];
  if (start) embed.searchParams.set('start', start);
  return embed.href;
}

function GuestVideos({ videos }) {
  const [selected, setSelected] = useState(0);
  const { url, label } = videos[selected];
  const src = embedSource(url);
  return (
    <section className="mt-8" aria-label="Video lesson">
      {src && (
        <iframe key={src} className="aspect-video w-full rounded-xl bg-black" src={src}
          title={label} allow="encrypted-media; picture-in-picture" allowFullScreen />
      )}
      <a href={url} target="_blank" rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-2 font-bold text-slate-700">
        Watch {label} in a new tab <FiExternalLink />
      </a>
      {videos.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {videos.map((video, index) => (
            <button key={video.url} type="button" aria-pressed={selected === index}
              onClick={() => setSelected(index)}
              className="rounded-lg border px-3 py-2 text-sm font-bold text-slate-700 aria-pressed:bg-slate-900 aria-pressed:text-white">
              {index + 1}. {video.label}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

const GuestLearningMaterial = ({ resolvedId, video }) => {
  const { topicId, id = resolvedId } = useParams();
  const Container = id ? 'section' : 'main';
  const location = useLocation();
  const signIn = loginPath({ ...location, pathname: location.pathname.startsWith('/dsa/') ? location.pathname : '/topic/' + (topicId || id) });
  const navigate = useNavigate();
  const { data, loading, error } = useCurriculum(paths.guestTopic(topicId || id));
  const topic = data?.data;
  if (loading) return <ContentSkeleton title="Loading learning material" />;

  if (!topic) {
    return (
      <Container className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h1 className="text-2xl font-black text-slate-900">This learning material needs an account</h1>
        <p className="mt-3 font-semibold text-slate-600">Sign in to access material outside the guest preview.</p>
        <Link to={signIn} className="mt-6 inline-flex rounded-xl bg-[var(--brand-green)] px-6 py-3 font-extrabold text-white">Sign In</Link>
        {error?.response?.status === 403 && (
          <SignInPrompt
            signIn={signIn}
            onClose={() => navigate(signIn)}
            title="Sign in to continue"
            message="This level is available after you sign in or create a free account."
          />
        )}
      </Container>
    );
  }

  return (
    <Container className="mx-auto min-h-screen max-w-4xl px-5 py-10 sm:px-8">
      <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-600 transition hover:text-[var(--brand-green)]">
        <FiArrowLeft /> Back to roadmap
      </button>
      <article className="guest-lesson mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="mb-7 flex items-center gap-3 text-[var(--brand-green)]">
          <FiBookOpen size={22} />
          <span className="text-xs font-black uppercase tracking-[0.2em]">Guest learning material</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900">{topic.title}</h1>
        {topic.description && <p className="mt-4 text-base font-semibold leading-relaxed text-slate-600">{topic.description}</p>}

        {video?.embedUrl ? <GuestVideos key={video.path} videos={[{ url: video.embedUrl, label: video.title }]} />
          : topic.videos?.length > 0 && <GuestVideos key={topic._id} videos={topic.videos} />}

        {topic.theoryNotes ? (
          <section className="mt-8 rounded-2xl bg-slate-50 p-5 sm:p-7" aria-label="Written lesson">
            <h2 className="mb-4 text-lg font-black text-slate-900">Written lesson</h2>
            <div className="whitespace-pre-wrap break-words text-sm font-medium leading-7 text-slate-700">{topic.theoryNotes}</div>
          </section>
        ) : (
          <p className="mt-8 rounded-2xl bg-slate-50 p-5 text-sm font-semibold text-slate-600">There are no written notes for this topic yet.</p>
        )}

        {topic.textResources?.length > 0 && (
          <section className="mt-8" aria-labelledby="guest-text-resources">
            <h2 id="guest-text-resources" className="mb-3 text-lg font-black text-slate-900">Text resources</h2>
            <div className="flex flex-wrap gap-3">
              {topic.textResources.map((resource) => (
                <a
                  key={`${resource.label}-${resource.url}`}
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-extrabold text-slate-700 transition hover:border-[var(--brand-green)] hover:text-[var(--brand-green)]"
                >
                  {resource.label} <FiExternalLink />
                </a>
              ))}
            </div>
          </section>
        )}
      </article>
    </Container>
  );
};

export default GuestLearningMaterial;
