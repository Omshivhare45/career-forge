// OnlineCompiler.io migration table, verified 2026-12-15.
const languages = {
  'C++': { key: 'cpp', id: 105, compiler: 'g++-15', aliases: ['cpp', 'cplusplus'] },
  Java: { key: 'java', id: 91, compiler: 'openjdk-25', aliases: [] },
  Python: { key: 'python', id: 113, compiler: 'python-3.14', aliases: ['py', 'python3'] },
  JavaScript: { key: 'javascript', id: 102, compiler: 'nodejs-24', aliases: ['js', 'node', 'nodejs'] }
};

function normalizeLanguage(value) {
  if (typeof value !== 'string') return null;
  const name = value.trim().toLowerCase();
  return Object.keys(languages).find(key => key.toLowerCase() === name || languages[key].aliases.includes(name)) || null;
}

module.exports = { languages, normalizeLanguage };
