import { compareDomainOrder } from '../utils/domainAvailability';
import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import PathArtwork from './PathArtwork';
import './LandingPathways.css';

const pathways = [
  {
    title: 'Data Structures & Algorithms', slug: 'dsa', art: 'Tree', accent: '#aaa2ff',
    description: 'Solve problems with arrays, trees, graphs, and dynamic programming.',
  },
  {
    title: 'Full Stack Web Development', slug: 'web-development', art: 'Browser', accent: '#ff9d68',
    description: 'Build a web app from the first HTML page to a working API.',
  },
  {
    title: 'Data Science & ML', art: 'Chart', accent: '#69d5ff',
    description: 'Explore datasets, visualize patterns, and train your first model.',
  },
  {
    title: 'Cloud & DevOps', slug: 'devops', art: 'Cloud', accent: '#65dfb9',
    description: 'Deploy services with Linux, Docker, Kubernetes, and CI/CD pipelines.',
  },
  {
    title: 'System Design', slug: 'system-design', art: 'Layers', accent: '#efa3e1',
    description: 'Design distributed systems with caches, queues, and load balancers.',
  },
  {
    title: 'Spring Boot', slug: 'spring-boot', art: 'Layers', accent: '#9cdb78',
    description: 'Build, secure, and deploy backend services in Java.',
  },
  {
    title: 'Cybersecurity', art: 'Security', accent: '#f5c56f',
    description: 'Learn how encryption, authentication, and network security protect data.',
  },
].sort(compareDomainOrder);

export default function LandingPathways() {
  return (
    <section className="cf-paths" id="roadmaps" aria-labelledby="cf-paths-title">
      <div className="forge-wrap">
        <p className="cf-paths__eyebrow">Learning paths</p>
        <h2 id="cf-paths-title">Choose your <em>path.</em></h2>
        <div className="cf-paths__grid">
          {pathways.map(({ title, slug, description, art, accent }) => (
            <Link key={title} to={slug ? '/explore/roadmap/' + slug : '/dashboard#domains'}
              className="cf-path" style={{ '--path-accent': accent }}>
              <div className="cf-path__art"><PathArtwork name={art} /></div>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="cf-path__action">
                {slug ? 'View roadmap' : 'Browse domains'}
                <FiArrowUpRight aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
