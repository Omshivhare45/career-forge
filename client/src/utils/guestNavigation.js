import { onlinePlacementRoles } from './practiceRoles.js';
const browsePaths = [
  /^\/dsa\/[a-z0-9-]+\/[a-z0-9-]+\/?$/,
  /^\/contest(?:\/[\w-]+)?\/?$/,
  /^\/(?:dashboard|domains|roadmap|ide)\/?$/,
  /^\/topic\/[\w-]+\/?$/,
];
const accountPaths = /^\/(?:daily-challenge|problems\/[a-z0-9-]+|setup-profile|assessments|code-guru|resources|zero-to-coding|profile|feedback)\/?$/;
const adminPaths = /^\/admin(?:\/(?:users|submissions|topics|problems(?:\/create|\/(?:edit|test-cases)\/[\w-]+)?))?\/?$/;

export function validatedReturnPath(path, role) {
  if (typeof path !== 'string' || !path.startsWith('/')) return null;
  if (Array.from(path).some(char => char === '\\' || char <= ' ' || char.charCodeAt(0) === 127)) return null;
  const pathname = path.split(/[?#]/, 1)[0];
  if (browsePaths.some((pattern) => pattern.test(pathname))) return path;
  if (onlinePlacementRoles.includes(role) && /^\/(?:placement\/(?:aptitude|reasoning|verbal)|setup-profile)\/?$/.test(pathname)) return path;
  if (['student', 'admin'].includes(role) && accountPaths.test(pathname)) return path;
  if (role === 'mentor' && /^\/mentor\/?$/.test(pathname)) return path;
  if (role === 'admin' && adminPaths.test(pathname)) return path;
  return null;
}

export function loginPath({ pathname, search = '', hash = '' }) {
  return '/login?' + new URLSearchParams({ next: pathname + search + hash });
}

export function loginDestination(next, user) {
  if (user.role === 'mentor' && (!next || next === '/dashboard')) return '/mentor';
  return validatedReturnPath(next, user.role) ||
    (user.role === 'admin' ? '/admin' : user.role === 'mentor' ? '/mentor' : user.activeDomain || user.selectedDomain ? '/dashboard' : '/domains');
}

export function roadmapPath(domainId) {
  return domainId ? '/roadmap?' + new URLSearchParams({ domain: domainId }) : '/roadmap';
}
