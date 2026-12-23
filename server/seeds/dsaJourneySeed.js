const { insertMissing, runSeedCli } = require('./seedSafety');

const Domain = require('../models/Domain');
const Phase = require('../models/Phase');
const Topic = require('../models/Topic');
const lectures = require('./dsaLoveBabbar');

const domainData = {
  name: 'DSA',
  slug: 'dsa',
  shortDescription: 'Study data structures and algorithms with Love Babbar.',
  icon: '🏆',
  color: '#eab308',
  difficultyLevel: 'intermediate',
  estimatedDuration: '4-6 months',
  order: 13
};

const phases = [
  { phaseNumber: 0, name: 'Programming Foundations', description: 'Language basics, Math for DSA, and Logic building.', estimatedDuration: '1 week', icon: '🌱' },
  { phaseNumber: 1, name: 'Arrays Explorer', description: 'Master 1D and 2D arrays with Easy, Medium, and Hard problems.', estimatedDuration: '2 weeks', icon: '🧱' },
  { phaseNumber: 2, name: 'Hashing Hunter', description: 'Frequency counting, Hash Maps, and Set operations.', estimatedDuration: '3 days', icon: '🗺️' },
  { phaseNumber: 3, name: 'Recursion Survivor', description: 'Recursion patterns, Backtracking, and classic recursive problems.', estimatedDuration: '1 week', icon: '🥷' },
  { phaseNumber: 4, name: 'OOPs Master', description: 'Object-Oriented Programming (OOPs) concepts & the 4 pillars.', estimatedDuration: '4 days', icon: '💎' },
  { phaseNumber: 5, name: 'Linked List Warrior', description: 'Singly, Doubly, and Circular Linked Lists with complex operations.', estimatedDuration: '1 week', icon: '⚔️' },
  { phaseNumber: 6, name: 'Stack & Queue Master', description: 'Implementation, Monotonic Stack, and Queue conversions.', estimatedDuration: '1 week', icon: '🛡️' },
  { phaseNumber: 7, name: 'Tree Master', description: 'Binary Trees, BSTs, Traversals, and complex tree algorithms.', estimatedDuration: '2 weeks', icon: '🌳' },
  { phaseNumber: 8, name: 'Graph Adventurer', description: 'BFS/DFS, Topo Sort, Shortest Path, MST, and Disjoint Set.', estimatedDuration: '2 weeks', icon: '⛰️' },
  { phaseNumber: 9, name: 'Dynamic Programming Beast', description: '1D/2D/3D DP, Grids, Subsequences, Strings, Stocks, and LIS.', estimatedDuration: '3 weeks', icon: '👹' },
  { phaseNumber: 10, name: 'Greedy Strategist', description: 'Master Greedy algorithms with real-world problem scenarios.', estimatedDuration: '1 week', icon: '🏹' },
  { phaseNumber: 11, name: 'Placement Challenger', description: 'Bit Manipulation, Heaps, and high-frequency placement problems.', estimatedDuration: '2 weeks', icon: '🏆' }
];

async function seedDSA() {
  const domain = await insertMissing(Domain, { slug: domainData.slug }, { ...domainData, totalPhases: phases.length, totalTopics: Object.values(lectures).flat().length });
  for (const phaseInfo of phases) {
    const phase = await insertMissing(Phase, { domainId: domain._id, phaseNumber: phaseInfo.phaseNumber }, {
      ...phaseInfo,
      domainId: domain._id,
      order: phaseInfo.phaseNumber
    });

    const topicKey = `dsa:${phase.phaseNumber}`;
    const topics = lectures[topicKey] || [];
    let orderIndex = 1;
    for (const topicInfo of topics) {
      await insertMissing(Topic, { domainId: domain._id, phaseId: phase._id, title: topicInfo.title }, { ...topicInfo, phaseId: phase._id, domainId: domain._id, order: orderIndex });
      orderIndex++;
    }

  }
}

module.exports = seedDSA;

if (require.main === module) {
  runSeedCli(seedDSA);
}
