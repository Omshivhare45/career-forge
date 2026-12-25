const Domain = require('../models/Domain');
const Phase = require('../models/Phase');
const Topic = require('../models/Topic');
const { insertMissing, runSeedCli } = require('./seedSafety');

const playlistId = 'PLWp9gzNAI45M';
const lessons = [
  ['_oDpUs65OiA', 'Master Spring Boot - Your 1st video to get started with Spring Boot', '1:53:08'],
  ['16X0rONMaWQ', 'Foundation of Spring Boot | Chai aur Springboot', '1:56:48'],
  ['yDF3ZOp0uzQ', 'Building RESTAPI and Database details in springboot | Chai aur Springboot', '3:40:07'],
  ['oXVNXFQDDIM', 'Security in Springboot | Chai aur Springboot', '2:59:46'],
  ['FZjJVuHWOIw', 'Spring Boot to Production: Redis, Kafka, Microservices & Docker | Full Course', '2:50:57'],
  ['R8VBA_KtUo0', 'Complete Java Springboot project with RAG and GenAI', '5:04:18']
];

async function seedSpringBoot() {
  const domain = await insertMissing(Domain, { slug: 'spring-boot' }, {
    name: 'Spring Boot', shortDescription: 'Build Java APIs with Spring Boot, secure them, and deploy a production service.',
    prerequisites: ['Java fundamentals'], color: '#6db33f', estimatedDuration: '18h 25m of video',
    order: 5, totalPhases: 1, totalTopics: lessons.length,
    freeBenefits: [{ title: 'Chai aur springboot', platform: 'YouTube', link: 'https://www.youtube.com/playlist?list=' + playlistId }]
  });
  const phase = await insertMissing(Phase, { domainId: domain._id, phaseNumber: 0 }, {
    name: 'Chai aur springboot', totalTopics: lessons.length, order: 0, estimatedDuration: domain.estimatedDuration
  });
  for (const [order, [videoId, title, estimatedTime]] of lessons.entries()) {
    const youtubeLink = 'https://www.youtube.com/watch?v=' + videoId + '&list=' + playlistId;
    await insertMissing(Topic, { domainId: domain._id, youtubeLink }, { phaseId: phase._id, order, title, estimatedTime });
  }
}

module.exports = seedSpringBoot;
if (require.main === module) runSeedCli(seedSpringBoot);
