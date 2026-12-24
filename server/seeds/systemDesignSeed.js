const Domain = require('../models/Domain');
const Phase = require('../models/Phase');
const Topic = require('../models/Topic');
const { insertMissing, runSeedCli } = require('./seedSafety');

const playlist = 'PLinedj3B30sBlBWRox2V2tg9QJ2zr4M3o';
const phases = [
  { name: 'System design foundations', lessons: [
    ["lFeYU31TnQ8","System Design for Beginners","47:30"],
    ["YuB3OuF3MUE","System Design Crash Course - Part 2","50:09"]
  ] },
  { name: 'Architecture patterns and scale', lessons: [
    ["JTmgi0vO5Ug","System Design - Event Sourcing","32:46"],
    ["vNplj9LwQSw","CQRS System Design Pattern","33:22"],
    ["DwqTon7ZS_s","Back of Envelope Calculation - System Design Concept","16:40"],
    ["CVItTb_jdkE","Master Rate Limiting - System Design","40:25"],
    ["IC5Y1EE-aj4","Consistent Hashing - System Design","31:00"]
  ] },
  { name: 'Distributed systems in practice', lessons: [
    ["-JtjQ-OA7XE","How Video Streaming Works on Scale - System Design","30:53"],
    ["fqySz1Me2pI","System Design of UPI Payments","25:25"],
    ["vz0QUa4CS3o","What are Bloom Filters? | System Design","20:42"],
    ["Zaz6hYVm-WE","System Design Behind Multi-Conference Video Calls - WebRTC vs SFU vs MCU","24:25"],
    ["TUc_hPtxyf8","Gossip Protocol System Design","34:35"],
    ["2tCfITBVKjA","Master Queues | System Design Interview","31:24"],
    ["OdNpY3WQniQ","System Design Patterns you should Master Right Now","20:24"]
  ] }
];

async function seedSystemDesign() {
  const domain = await Domain.findOneAndUpdate({ slug: 'system-design' }, { $set: {
    name: 'System Design', shortDescription: 'Design scalable services using distributed architecture patterns and real-world case studies.',
    isActive: true, order: 4, totalPhases: phases.length,
    totalTopics: phases.reduce((count, phase) => count + phase.lessons.length, 0)
  } }, { upsert: true, new: true, runValidators: true });
  for (const [phaseNumber, { name, lessons }] of phases.entries()) {
    const phase = await insertMissing(Phase, { domainId: domain._id, phaseNumber }, {
      name, order: phaseNumber, totalTopics: lessons.length, unlockRule: 'Complete the previous level'
    });
    for (const [order, [id, title, duration]] of lessons.entries()) {
      const youtubeLink = 'https://www.youtube.com/watch?v=' + id + '&list=' + playlist;
      await insertMissing(Topic, { domainId: domain._id, youtubeLink }, {
        phaseId: phase._id, title, order, estimatedTime: duration
      });
    }
  }
}

module.exports = seedSystemDesign;
if (require.main === module) {
  runSeedCli(seedSystemDesign);
}
