import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaAndroid, FaApple, FaLinkedinIn, FaWhatsapp, FaXTwitter, FaTelegram } from 'react-icons/fa6';
import { FiArrowUp, FiMail, FiX } from 'react-icons/fi';
import './LandingFooter.css';

const groups = [
  ['Learn', [
    ['DSA roadmap', '/explore/roadmap/dsa'],
    ['Web development', '/explore/roadmap/web-development'],
    ['Cloud & DevOps', '/explore/roadmap/devops'],
    ['Core subjects', '/academics'],
    ['All roadmaps', '#roadmaps'],
  ]],
  ['Practice', [
    ["Striver's A2Z sheet", '/striver-a2z'],
    ['Coding contests', '/contest'],
    ['Binary search', '#try-it'],
    ['Online compiler', '/ide'],
  ]],
  ['Features', [
    ['Dashboard', '/dashboard'],
    ['Code Guru', '/code-guru'],
    ['Career guide', '/career-guide'],
    ['Badges & streaks', '/profile'],
  ]],
  ['Company & support', [
    ['About us', '/about'],
    ['Careers', '/careers'],
    ['Contact us', '/contact'],
    ['Send feedback', '/feedback'],
  ]],
];

const platforms = {
  Android: { icon: FaAndroid, steps: 'Open CareerForge in Chrome. Tap the three-dot menu, choose Add to Home screen, then follow the prompts.' },
  'iPhone & iPad': { icon: FaApple, steps: 'Open CareerForge in Safari. Tap Share, choose Add to Home Screen, then tap Add.' },
};

function ShareLinks() {
  const url = encodeURIComponent(new URL('/', globalThis.location?.origin || 'http://localhost').href);
  const links = [
    ['WhatsApp', FaWhatsapp, '#138452', 'https://wa.me/?text=' + url],
    ['X', FaXTwitter, '#f2f2f2', 'https://twitter.com/intent/tweet?url=' + url],
    ['LinkedIn', FaLinkedinIn, '#0969ba', 'https://www.linkedin.com/sharing/share-offsite/?url=' + url],
    ['Telegram', FaTelegram, '#167cae', 'https://t.me/share/url?url=' + url],
    ['email', FiMail, '#b54d2f', 'mailto:?subject=CareerForge&body=' + url],
  ];
  return <div className="cf-share">
    {links.map(([name, Icon, color, href]) => <a key={name} href={href} target="_blank" rel="noopener noreferrer"
      style={{ backgroundColor: color }} aria-label={'Share CareerForge via ' + name} title={'Share via ' + name}>
      <Icon aria-hidden="true" />
    </a>)}
  </div>;
}

export default function LandingFooter() {
  const dialog = useRef(null);
  const [device, setDevice] = useState('Android');
  return <footer className="cf-landing-footer">
    <div className="cf-foot-wrap">
      <div className="cf-foot-grid">
        {groups.map(([label, links]) => <nav key={label} aria-label={label}>
          <h2>{label}</h2>
          {links.map(([name, to]) => to.startsWith('#')
            ? <a key={name} href={to}>{name}</a>
            : <Link key={name} to={to}>{name}</Link>)}
        </nav>)}
        <div className="cf-mobile-apps">
          {Object.entries(platforms).map(([name, { icon: Icon }]) =>
            <button type="button" key={name} aria-haspopup="dialog"
              onClick={() => { setDevice(name); dialog.current.showModal(); }}>
              <Icon aria-hidden="true" />
              <span><small>Add to home screen</small>{name}</span>
            </button>)}
          <small>&copy; {new Date().getFullYear()} CareerForge<br />All rights reserved.</small>
        </div>
      </div>
      <div className="cf-foot-base">
        <div>
          <ShareLinks />
          <div className="cf-legal">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <span aria-hidden="true">&middot;</span>
            <Link to="/terms">Terms of Service</Link>
          </div>
        </div>
        <a href="#home" className="cf-to-top" aria-label="Back to top"><FiArrowUp /></a>
      </div>
    </div>
    <svg className="cf-foot-type" viewBox="0 0 1000 158" aria-hidden="true">
      <text x="5" y="140" textLength="980" lengthAdjust="spacingAndGlyphs">CareerForge</text>
    </svg>
    <dialog ref={dialog} aria-labelledby="cf-install-title" onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
      <article>
        <button type="button" aria-label="Close instructions" onClick={() => dialog.current.close()}><FiX /></button>
        <h2 id="cf-install-title">CareerForge on {device}</h2>
        <p>{platforms[device].steps}</p>
      </article>
    </dialog>
  </footer>;
}
