const LEVEL_BADGES = {
  1: { topic: 'Linux', master: 'Linux Master', accent: '#84cc16', rarity: 'EPIC' },
  2: { topic: 'Git & GitHub', master: 'Git & GitHub Master', accent: '#f97316', rarity: 'EPIC' },
  3: { topic: 'Docker', master: 'Docker Master', accent: '#38bdf8', rarity: 'EPIC' },
  4: { topic: 'CI/CD', master: 'CI/CD Master', accent: '#8b5cf6', rarity: 'EPIC' },
  5: { topic: 'Kubernetes', master: 'Kubernetes Master', accent: '#2563eb', rarity: 'LEGENDARY' },
  6: { topic: 'AWS & Terraform', master: 'Cloud Infrastructure Master', accent: '#f59e0b', rarity: 'LEGENDARY' }
};

const LESSON_TITLES = {
  'Linux CLI, Permissions & Process Management': 'Linux Explorer',
  'DNS, HTTP, SSH & Reverse Proxies': 'Linux Networking Navigator',
  'DNS, HTTP, SSH & Reverse Proxy Fundamentals': 'Linux Networking Navigator',
  'Git Branching & History Management': 'Git Branch Explorer',
  'Pull Requests, Reviews & Protected Workflows': 'GitHub Collaboration Pro',
  'Docker Architecture & Optimized Multi-Stage Builds': 'Docker Builder',
  'Docker Volumes, Networks & Compose': 'Docker Compose Pro',
  'CI/CD Concepts & GitHub Actions': 'CI/CD Automation Explorer',
  'Jenkins Pipelines & Secure Delivery': 'Jenkins Pipeline Pro',
  'Kubernetes Architecture & Core Workloads': 'Kubernetes Workload Explorer',
  'Helm, Rollouts & Autoscaling': 'Kubernetes Helm Operator',
  'AWS Core Services & Cloud Networking': 'AWS Cloud Explorer',
  'Terraform IaC, Observability & Final Deployment': 'Infrastructure as Code Master'
};

const FALLBACK_BADGE_TITLES = [
  'Explorer',
  'Fundamentals Pro',
  'Automation Specialist',
  'Advanced Practitioner'
];

const getBadgeVisual = (phaseNumber, topicTitle = '', lessonOrder = 1, mastery = false) => {
  const level = LEVEL_BADGES[phaseNumber] || { topic: 'DevOps', master: 'DevOps Master', accent: '#22c55e', rarity: 'RARE' };
  let lessonTitle = LESSON_TITLES[topicTitle];
  if (!lessonTitle) {
    const lowerTitle = topicTitle.toLowerCase();
    if (lowerTitle.includes('linux')) lessonTitle = lessonOrder === 1 ? 'Linux Explorer' : 'Linux Networking Navigator';
    else if (lowerTitle.includes('git') && lowerTitle.includes('branch')) lessonTitle = 'Git Branch Explorer';
    else if (lowerTitle.includes('pull request') || lowerTitle.includes('github')) lessonTitle = 'GitHub Collaboration Pro';
    else if (lowerTitle.includes('docker') && lowerTitle.includes('volume')) lessonTitle = 'Docker Compose Pro';
    else if (lowerTitle.includes('docker')) lessonTitle = 'Docker Builder';
    else if (lowerTitle.includes('github actions') || lowerTitle.includes('ci/cd')) lessonTitle = 'CI/CD Automation Explorer';
    else if (lowerTitle.includes('jenkins')) lessonTitle = 'Jenkins Pipeline Pro';
    else if (lowerTitle.includes('kubernetes') && lowerTitle.includes('helm')) lessonTitle = 'Kubernetes Helm Operator';
    else if (lowerTitle.includes('kubernetes')) lessonTitle = 'Kubernetes Workload Explorer';
    else if (lowerTitle.includes('aws')) lessonTitle = 'AWS Cloud Explorer';
    else if (lowerTitle.includes('terraform') || lowerTitle.includes('observability')) lessonTitle = 'Infrastructure as Code Master';
  }
  lessonTitle ||= `${level.topic} ${FALLBACK_BADGE_TITLES[Math.min(lessonOrder - 1, FALLBACK_BADGE_TITLES.length - 1)]}`;
  return {
    name: mastery ? level.master : lessonTitle,
    color: level.accent,
    accent: level.accent,
    rarity: mastery ? level.rarity : (lessonOrder === 1 ? 'RARE' : 'EPIC'),
    lessonNumber: mastery ? null : lessonOrder,
    levelMastery: mastery
  };
};

module.exports = { LEVEL_BADGES, getBadgeVisual };
