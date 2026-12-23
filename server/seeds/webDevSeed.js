const { insertMissing, runSeedCli } = require('./seedSafety');
const Domain = require('../models/Domain');
const Phase = require('../models/Phase');
const Topic = require('../models/Topic');

const domainData = {
    name: 'Web Development',
    slug: 'web-development',
    shortDescription: 'Build modern, responsive websites and full-stack web applications.',
    icon: '🌐',
    color: '#6366f1',
    difficultyLevel: 'beginner',
    estimatedDuration: '4-6 months',
    order: 1
  };

const phases = [
    { phaseNumber: 0, name: 'Web Foundations & Responsive Layouts', description: 'Master the fundamentals of web pages (HTML, CSS, basic JS) and construct highly responsive layouts.', estimatedDuration: '1 week' },
    { phaseNumber: 1, name: 'JavaScript Mastery', description: 'Deep dive into JS fundamentals, scoping, asynchronous behavior, and preparation for placement interviews.', estimatedDuration: '3 weeks' },
    { phaseNumber: 2, name: 'Modern Frontend (React, Redux & TS)', description: 'Master component-driven development using React.js, global state using Redux Toolkit, and type safety with TypeScript.', estimatedDuration: '3 weeks' },
    { phaseNumber: 3, name: 'Backend Engineering & APIs', description: 'Learn servers, databases, advanced transactions, and production-grade auth systems using Node, Express, and MongoDB.', estimatedDuration: '4 weeks' },
    { phaseNumber: 4, name: 'Full Stack Integration & AI', description: 'Connect frontend and backend, secure your stack, and integrate Gemini AI APIs into a complete full stack project.', estimatedDuration: '2 weeks' }
];

const topics = {
  'web-development:0': [
    {
      title: 'HTML, CSS and JavaScript Basics',
      description: 'Get started with the fundamentals of HTML, CSS, and Javascript. Learn how the MERN stack coordinates frontend structure and basic interactivity.',
      instructor: 'Sheryians Coding School',
      difficulty: 'beginner',
      estimatedTime: '2 hours',
      order: 1,
      youtubeLink: 'https://www.youtube.com/watch?v=kkOuRJ69BRY'
    },
    {
      title: 'Responsive Web Design & Layouts',
      description: 'Master media queries, CSS Flexbox, CSS Grid, and responsive layout patterns by building a complete responsive landing page project from scratch.',
      instructor: 'Sheryians Coding School',
      difficulty: 'beginner',
      estimatedTime: '4 hours',
      order: 2,
      youtubeLink: 'https://www.youtube.com/watch?v=J_r6hBo9lO4'
    }
  ],
  'web-development:1': [
    {
      title: 'JavaScript Fundamentals & Basics',
      description: 'Deep dive into JS syntax, variable scopes, objects, arrays, loops, functions, and core programming structures.',
      instructor: 'Sheryians Coding School',
      difficulty: 'beginner',
      estimatedTime: '6 hours',
      order: 1,
      youtubeLink: 'https://www.youtube.com/watch?v=a-wVHL0lpb0'
    },
    {
      title: 'Core JavaScript & Developer Fundamentals',
      description: 'Master prototype inheritance, scopes, call stacks, context matching, execution cycles, and developer logic patterns.',
      instructor: 'Sheryians Coding School',
      difficulty: 'intermediate',
      estimatedTime: '4 hours',
      order: 2,
      youtubeLink: 'https://www.youtube.com/watch?v=1aR7tcmWo_w'
    },
    {
      title: 'Advanced JavaScript & Dynamic Projects',
      description: 'Learn event loops, asynchronous programming, closures, APIs integration, and build multiple dynamic vanilla JavaScript projects.',
      instructor: 'Sheryians Coding School',
      difficulty: 'advanced',
      estimatedTime: '5 hours',
      order: 3,
      youtubeLink: 'https://www.youtube.com/watch?v=wH6uf20dpAo'
    },
    {
      title: 'JavaScript Interview Prep & Placement Challenges',
      description: 'Prepare for technical placement interviews. Deep dive into standard JS interview questions, algorithmic problem solving in JS, and optimization tricks.',
      instructor: 'Sheryians Coding School',
      difficulty: 'advanced',
      estimatedTime: '4 hours',
      order: 4,
      youtubeLink: 'https://www.youtube.com/watch?v=GVdBPJzmwQg'
    }
  ],
  'web-development:2': [
    {
      title: 'ReactJS Fundamentals & Component Architecture',
      description: 'Master React components, state, props, JSX syntax, hooks (useState, useEffect, useRef), and virtual DOM reconciliation.',
      instructor: 'Sheryians Coding School',
      difficulty: 'intermediate',
      estimatedTime: '10 hours',
      order: 1,
      youtubeLink: 'https://www.youtube.com/watch?v=3LRZRSIh_KE'
    },
    {
      title: 'State Management with Redux Toolkit',
      description: 'Learn modern global state management using Redux Toolkit (RTK). Implement stores, slices, reducers, and selectors in a real-world project.',
      instructor: 'Sheryians Coding School',
      difficulty: 'intermediate',
      estimatedTime: '3 hours',
      order: 2,
      youtubeLink: 'https://www.youtube.com/watch?v=Q5TqsetwCoE'
    },
    {
      title: 'TypeScript Domination',
      description: 'Master TypeScript features including types, interfaces, generics, TS configuration, and integrating strict typing with React.',
      instructor: 'Sheryians Coding School',
      difficulty: 'intermediate',
      estimatedTime: '4 hours',
      order: 3,
      youtubeLink: 'https://www.youtube.com/watch?v=lVzb6pmel_E'
    }
  ],
  'web-development:3': [
    {
      title: 'Node.js, Express & MongoDB Foundations',
      description: 'Build scalable backend servers using Node.js, Express.js routing, and document-based data persistence with MongoDB/Mongoose schemas.',
      instructor: 'Sheryians Coding School',
      difficulty: 'intermediate',
      estimatedTime: '8 hours',
      order: 1,
      youtubeLink: 'https://www.youtube.com/watch?v=0IciwnJ6PJI'
    },
    {
      title: 'Bank Transaction System Backend Project',
      description: 'Build a secure and reliable backend for a banking transaction system. Learn concurrent db transactions, account schemas, and routing logic.',
      instructor: 'Sheryians Coding School',
      difficulty: 'advanced',
      estimatedTime: '5 hours',
      order: 2,
      youtubeLink: 'https://www.youtube.com/watch?v=NQOAQP0mow0'
    },
    {
      title: 'Production Authentication & Security',
      description: 'Implement professional authentication: JSON Web Tokens (JWT), refresh tokens rotation, secure HTTP-only cookies, OTP systems, and multi-device logouts.',
      instructor: 'Sheryians Coding School',
      difficulty: 'advanced',
      estimatedTime: '4 hours',
      order: 3,
      youtubeLink: 'https://www.youtube.com/watch?v=pkKn8q5AvsY'
    }
  ],
  'web-development:4': [
    {
      title: 'GenAI + Full Stack Integration with Gemini',
      description: 'Connect frontend React and backend Node.js with Gemini AI APIs. Build a production-ready application integrating artificial intelligence features.',
      instructor: 'Sheryians Coding School',
      difficulty: 'advanced',
      estimatedTime: '6 hours',
      order: 1,
      youtubeLink: 'https://www.youtube.com/watch?v=zG3hNL08Dro'
    }
  ],
};

async function seedWebDev() {
  const domain = await insertMissing(Domain, { slug: domainData.slug }, {
    ...domainData, totalPhases: phases.length, totalTopics: Object.values(topics).flat().length
  });
  for (const data of phases) {
    const phase = await insertMissing(Phase, { domainId: domain._id, phaseNumber: data.phaseNumber }, {
      ...data, order: data.phaseNumber
    });
    for (const topic of topics['web-development:' + data.phaseNumber]) {
      await insertMissing(Topic, { domainId: domain._id, phaseId: phase._id, title: topic.title }, topic);
    }
  }
}

module.exports = seedWebDev;

if (require.main === module) {
  runSeedCli(seedWebDev);
}
