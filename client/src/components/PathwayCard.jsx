import { getDomain, getDomainTopics } from '../api/curriculum';
import { getDsaTrackSections, getDsaTopicPath } from '../features/dsa/utils/dsaVideoCatalog';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { DSA_TUTOR_OPTIONS, writeStoredDsaTutor } from '../utils/dsaPersonalization';
import { Link, useNavigate } from 'react-router-dom';
import { FiCheck, FiLock, FiGitBranch, FiCode, FiServer, FiLayers, FiCloud, FiDatabase, FiShield, FiSmartphone, FiBarChart2, FiCpu, FiPenTool, FiBox, FiCheckSquare } from 'react-icons/fi';
import {
  GiArtificialIntelligence, GiCircuitry, GiCloudRing, GiCyberEye, GiDatabase,
  GiHistogram, GiLightningTree, GiLinkedRings, GiMaterialsScience, GiMeshNetwork,
  GiMicroscope, GiPaintBrush, GiRadarSweep, GiRocketFlight, GiSpiderWeb, GiVibratingSmartphone,
} from 'react-icons/gi';
import { roadmapPath } from '../utils/guestNavigation';

const posters = {
  dsa: [GiLightningTree, '#ffb447', '#90222f', 'rings'],
  'web-development': [GiSpiderWeb, '#78ffef', '#404699', 'grid'],
  devops: [GiRocketFlight, '#ffcf74', '#a22d67', 'streaks'],
  'data-science': [GiMaterialsScience, '#a5ff75', '#235e67', 'rings'],
  'data-analytics': [GiHistogram, '#ff94dc', '#5d308d', 'grid'],
  'cloud-computing': [GiCloudRing, '#8debff', '#3055ae', 'streaks'],
  cybersecurity: [GiCyberEye, '#ccff64', '#42654e', 'grid'],
  'app-development': [GiVibratingSmartphone, '#ffad80', '#833768', 'streaks'],
  'ai-ml': [GiArtificialIntelligence, '#c4a8ff', '#50469f', 'rings'],
  blockchain: [GiLinkedRings, '#79ffb9', '#186b80', 'grid'],
  'ui-ux': [GiPaintBrush, '#ffcf5e', '#af376d', 'streaks'],
  'database-administration': [GiDatabase, '#8fbdff', '#364898', 'rings'],
  'qa-testing': [GiMicroscope, '#ffabaf', '#883c43', 'grid'],
  'system-design': [GiMeshNetwork, '#a6e9ff', '#415587', 'grid'],
  'open-source': [GiRadarSweep, '#9dffd5', '#236a65', 'rings'],
};

function DomainArt({ domain }) {
  const [Icon, ink, glow, pattern] = posters[domain.slug] || [GiCircuitry, '#ffba82', '#794766', 'grid'];
  return <div aria-hidden="true" className={'domain-poster domain-poster--' + pattern}
    style={{ '--poster-ink': ink, '--poster-glow': glow }}>
    <Icon className="domain-poster__echo" />
    <Icon className="domain-poster__mark" />
  </div>;
}

const pathIcons = {
  dsa: FiGitBranch, 'web-development': FiCode, devops: FiServer,
  'data-science': FiBarChart2, 'data-analytics': FiBarChart2, 'cloud-computing': FiCloud,
  cybersecurity: FiShield, 'app-development': FiSmartphone, 'ai-ml': FiCpu,
  blockchain: FiBox, 'ui-ux': FiPenTool, 'database-administration': FiDatabase, 'qa-testing': FiCheckSquare,
};

export default function PathwayCard({ compact = false, domain, selected, progress, selection, onSelect, comingSoon = false }) {
  const [choice, setChoice] = useState(null);
  const navigate = useNavigate();
  const isDsa = domain.slug === 'dsa';
  const isDevops = !compact && domain.slug === 'devops';
  const Icon = pathIcons[domain.slug] || FiLayers;
  const [opening, setOpening] = useState(false);
  async function chooseTutor(key) {
    if (opening) return;
    setOpening(true);
    try {
      const [course, topics] = await Promise.all([getDomain(domain._id), getDomainTopics(domain._id)]);
      const grouped = {};
      for (const topic of topics) (grouped[topic.phaseId?._id || topic.phaseId] ||= []).push(topic);
      const lessons = getDsaTrackSections(course.phases, grouped, key)
        .flatMap(section => section.topics.flatMap(topic => topic.videos.filter(video => video.embedUrl).map(video => ({ topic, video }))));
      const entry = (key === 'babbar' && lessons.find(({ video }) => video.videoId === 't6zLJOCVqD0')) || lessons[0];
      if (!entry) { toast.error('No playable lessons are available for this track.'); return; }
      const destination = getDsaTopicPath(entry.topic, entry.video);
      writeStoredDsaTutor(key);
      if (choice === 'select') await onSelect(domain._id, destination);
      else navigate(destination);
      setChoice(null);
    } catch {
      toast.error('Could not open the track. Please try again.');
    } finally { setOpening(false); }
  }
  return (
    <article className={'pathway-card' + (comingSoon ? ' pathway-card--upcoming' : '') + (isDevops ? ' pathway-card--devops' : '')}>
      {compact ? <div className="dash-path-heading">
        <span className="dash-path-icon" data-path={domain.slug}><Icon aria-hidden="true" /></span>
        {selected && <span className="pathway-card__status"><FiCheck aria-hidden="true" />Current path</span>}
      </div> : <DomainArt domain={domain} />}
      {!compact && comingSoon && <span className="pathway-card__status"><FiLock aria-hidden="true" />Coming soon</span>}
      <div className="pathway-card__body">
        {!compact && !comingSoon && selected && <span className="pathway-card__status"><FiCheck aria-hidden="true" />Current path</span>}
        <h3>{domain.name}</h3>
        <p className="pathway-card__description">{domain.shortDescription}</p>
        {!comingSoon && progress !== undefined && (
          <div className="pathway-card__progress">
            <span>{progress}% complete</span>
            <progress aria-label={domain.name + ' progress'} value={progress} max="100" />
          </div>
        )}
        {comingSoon ? (
          !compact && <p className="pathway-card__notice">This track is not open for enrollment yet.</p>
        ) : (
          choice ? <div className="pathway-card__actions" role="group" aria-label="Choose your DSA instructor">
            <strong style={{ width: '100%' }}>Choose your instructor</strong>
            {DSA_TUTOR_OPTIONS.map(tutor => <button key={tutor.key} disabled={opening} type="button" className="pathway-card__explore" onClick={() => chooseTutor(tutor.key)}>{tutor.label}</button>)}
            <button type="button" className="pathway-card__select" disabled={opening} onClick={() => setChoice(null)}>Cancel</button>
          </div> : <div className="pathway-card__actions">
            {isDsa ? <button type="button" className="pathway-card__explore" onClick={() => setChoice('explore')}>{compact ? 'Choose instructor' : 'Explore track'}</button> : <Link to={roadmapPath(domain._id)} aria-label={(compact ? 'View roadmap for ' : 'Explore track: ') + domain.name} className="pathway-card__explore">
              {compact ? 'View roadmap' : 'Explore track'}
            </Link>}
            {onSelect && (
              <button type="button" disabled={Boolean(selection)} onClick={() => isDsa ? setChoice('select') : onSelect(domain._id)} className="pathway-card__select">
                {selection === domain._id ? 'Selecting…' : 'Select path'}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
