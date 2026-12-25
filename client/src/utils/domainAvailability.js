// Launch lineup only. Curriculum IDs and stored progress remain unchanged.
const domainOrder = ['dsa', 'web-development', 'system-design', 'devops', 'spring-boot'];

export function compareDomainOrder(a, b) {
  const rank = slug => domainOrder.includes(slug) ? domainOrder.indexOf(slug) : domainOrder.length;
  return rank(a.slug) - rank(b.slug);
}
export function isDomainAvailable(domain) {
  return Boolean(domain?._id && domainOrder.includes(domain.slug) && domain.isActive !== false);
}
export function partitionDomains(domains) {
  return {
    available: domains.filter(isDomainAvailable).sort(compareDomainOrder),
    upcoming: domains.filter((domain) => !isDomainAvailable(domain)),
  };
}
