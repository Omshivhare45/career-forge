import { practiceByVideo } from '../features/dsa/babbarPractice';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDomain, getDomains, getDomainTopics } from '../api/curriculum';
import { getDsaTrackSections, getDsaTopicPath } from '../features/dsa/utils/dsaVideoCatalog';

async function loadSheet() {
  const domain = (await getDomains()).find((d) => d.slug === 'dsa');
  if (!domain) return [];
  const [course, topics] = await Promise.all([getDomain(domain._id), getDomainTopics(domain._id)]);
  const grouped = {};
  for (const topic of topics) (grouped[topic.phaseId?._id || topic.phaseId] ||= []).push(topic);
  return getDsaTrackSections(course.phases, grouped, 'babbar');
}

export default function BabbarSheet() {
  const [sections, setSections] = useState(null);
  useEffect(() => {
    loadSheet()
      .then(setSections)
      .catch(() => setSections([]));
  }, []);
  return (
    <section className="mx-auto max-w-4xl p-5">
      <h1 className="mb-5 text-2xl">Love Babbar Sheet</h1>
      {!sections
        ? 'Loading lessons…'
        : !sections.length
          ? 'Lessons are currently unavailable.'
          : sections.map((section, i) => (
              <details
                key={section.name + i}
                open={i === 0}
                className="mb-3 rounded-md border border-[var(--border)] bg-[var(--bg-card)]"
              >
                <summary className="cursor-pointer p-3 font-semibold">{section.name}</summary>
                {section.topics.flatMap((topic) =>
                  topic.videos
                    .filter((video) => video.embedUrl)
                    .map((video) => {
                      const path = getDsaTopicPath(topic, video);
                      return (
                        <div key={path}>
                          <Link
                            className="block border-t border-[var(--border)] px-4 py-3 text-sm hover:bg-[var(--bg-sub)]"
                            to={path}
                          >
                            {video.title || topic.title}
                          </Link>
                          {practiceByVideo[video.videoId]?.map((id, i, ids) => (
                            <Link
                              key={id}
                              className="inline-block px-4 pb-2 text-xs underline"
                              to={'/striver-a2z/a2z-' + id + '?sheet=babbar'}
                            >
                              Practice{ids.length > 1 ? ' ' + (i + 1) : ''}
                            </Link>
                          ))}
                        </div>
                      );
                    }),
                )}
              </details>
            ))}
    </section>
  );
}
