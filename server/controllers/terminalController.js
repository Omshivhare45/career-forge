const User = require('../models/User');

const sessions = new Map();
const MAX_OUTPUT = 64 * 1024;
const EXECUTION_TIMEOUT_MS = 1000;

const sanitizeLevelKey = (value) => String(value || 'default').replace(/[^a-zA-Z0-9:_-]/g, '').slice(0, 160);
const sessionKey = (userId, levelKey) => `${userId}:${sanitizeLevelKey(levelKey)}`;
const isDevOpsLevel = (levelKey) => sanitizeLevelKey(levelKey).startsWith('devops:');

const createSession = () => ({
  cwd: '/',
  directories: new Set(['/']),
  files: new Map(),
  history: []
});

const normalizePath = (cwd, value) => {
  if (!value) return cwd;
  const parts = (value.startsWith('/') ? value : `${cwd}/${value}`).split('/');
  const resolved = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') resolved.pop();
    else resolved.push(part);
  }
  return `/${resolved.join('/')}`.replace(/\/+/g, '/');
};

const parentPath = (path) => {
  const i = path.lastIndexOf('/');
  return i <= 0 ? '/' : path.slice(0, i);
};

const formatRows = (session) => {
  const target = session.cwd === '/' ? '' : session.cwd.slice(1);
  const names = new Set();
  for (const directory of session.directories) {
    if (directory === '/') continue;
    if (directory.startsWith(session.cwd === '/' ? '/' : `${session.cwd}/`)) {
      const remainder = directory.slice((session.cwd === '/' ? 1 : session.cwd.length + 1));
      const name = remainder.split('/')[0];
      if (name) names.add(name + '/');
    }
  }
  for (const [filePath] of session.files) {
    if (filePath.startsWith(session.cwd === '/' ? '/' : `${session.cwd}/`) && filePath !== session.cwd) {
      const remainder = filePath.slice((session.cwd === '/' ? 1 : session.cwd.length + 1));
      const name = remainder.split('/')[0];
      if (name && !remainder.includes('/') && name) names.add(name);
    }
  }
  return [...names].sort().join('  ') || '';
};

const executeVirtualShell = (session, command) => {
  const trimmed = command.trim();
  if (!trimmed) return '';
  session.history.push(trimmed);

  const blocked = /(^|\s)(sudo|shutdown|reboot|halt|poweroff|kill|pkill|nc|curl|wget)(\s|$)|rm\s+-[^ ]*r[^ ]*\s+\/($|\s)/i;
  if (blocked.test(trimmed)) return 'Permission denied: this command is restricted in the practice sandbox.';

  const argv = trimmed.match(/(?:[^\s"]+|"[^"]*")+/g)?.map((part) => part.replace(/^"|"$/g, '')) || [];
  const name = argv[0];
  const args = argv.slice(1);

  if (name === 'clear') return '\u001b[2J\u001b[H';
  if (name === 'pwd') return session.cwd;
  if (name === 'help') return 'Available: pwd, ls, cd, mkdir, touch, cat, echo, printf, rm, cp, mv, du, df, stat, chmod, sh, bash, history, clear';
  if (name === 'history') return session.history.map((entry, index) => `${index + 1}  ${entry}`).join('\n');
  if (name === 'ls') return formatRows(session);
  if (name === 'cd') {
    const next = normalizePath(session.cwd, args[0] || '/');
    if (!session.directories.has(next)) return `cd: ${args[0] || ''}: No such directory`;
    session.cwd = next;
    return '';
  }
  if (name === 'mkdir') {
    if (!args.length) return 'mkdir: missing operand';
    for (const arg of args) {
      const path = normalizePath(session.cwd, arg);
      if (arg === '-p') continue;
      session.directories.add(path);
    }
    return '';
  }
  if (name === 'touch') {
    if (!args.length) return 'touch: missing file operand';
    for (const arg of args) {
      if (arg.startsWith('-')) continue;
      const path = normalizePath(session.cwd, arg);
      if (!session.files.has(path)) session.files.set(path, '');
    }
    return '';
  }
  if (name === 'cat') {
    if (!args.length) return '';
    return args.map((arg) => session.files.get(normalizePath(session.cwd, arg)) ?? `cat: ${arg}: No such file`).join('\n');
  }
  if (name === 'echo' || name === 'printf') {
    const content = args.join(' ').replace(/^(['"])(.*)\1$/, '$2');
    if (content.includes('>')) {
      const [text, file] = content.split(/\s*>\s*/, 2);
      if (file) {
        const path = normalizePath(session.cwd, file);
        session.files.set(path, text.trim());
        return '';
      }
    }
    return content;
  }
  if (name === 'rm') {
    const targets = args.filter((arg) => !arg.startsWith('-'));
    for (const target of targets) {
      const path = normalizePath(session.cwd, target);
      session.files.delete(path);
      for (const directory of [...session.directories]) if (directory === path || directory.startsWith(path + '/')) session.directories.delete(directory);
    }
    return '';
  }
  if (name === 'cp' || name === 'mv') {
    if (args.length < 2) return `${name}: missing destination operand`;
    const source = normalizePath(session.cwd, args[0]);
    const destination = normalizePath(session.cwd, args[1]);
    if (!session.files.has(source)) return `${name}: ${args[0]}: No such file`;
    session.files.set(destination, session.files.get(source));
    if (name === 'mv') session.files.delete(source);
    return '';
  }
  if (name === 'du') return '4.0K\t.';
  if (name === 'df') return 'Filesystem      Size  Used Avail Use% Mounted on\nsandbox          10G  1.2G  8.8G  13% /';
  if (name === 'stat') {
    const target = normalizePath(session.cwd, args[0] || '');
    if (!session.files.has(target) && !session.directories.has(target)) return `stat: ${args[0] || ''}: No such file`;
    return `  File: ${args[0] || target}\n  Size: ${session.files.has(target) ? String(session.files.get(target).length) : 0}\n  Type: ${session.directories.has(target) ? 'directory' : 'regular file'}`;
  }
  if (name === 'chmod') return args.length >= 2 ? '' : 'chmod: missing operand';
  if (name === 'sh' || name === 'bash') {
    const script = args.find((arg) => arg.endsWith('.sh'));
    if (!script) return '';
    const path = normalizePath(session.cwd, script);
    if (!session.files.has(path)) return `${name}: ${script}: No such file`;
    const content = session.files.get(path);
    const echoMatch = content.match(/(?:^|\n)(?:echo|printf)\s+["']?([^"'\n]+)/);
    return echoMatch ? echoMatch[1].trim() : 'Script completed successfully.';
  }
  return `${name}: command not found`;
};

const validateTask = (session, taskId) => {
  if (taskId === 'make-directory') return [...session.directories].some((path) => path.endsWith('/logs'));
  if (taskId === 'create-file') return [...session.files.keys()].some((path) => path.includes('/logs/') || path.endsWith('/hello.txt'));
  if (taskId === 'disk-usage') return session.history.some((command) => /^(df|du)\b/.test(command));
  if (taskId === 'run-script') return [...session.files.keys()].some((path) => path.endsWith('.sh'))
    && session.history.some((command) => /^(sh|bash)\b/.test(command));
  if (taskId === 'show-permissions') return session.history.some((command) => /^(ls\s+-l|stat)\b/.test(command));
  return false;
};

const getTerminalProgress = (user) => {
  if (!user.terminalProgress) user.terminalProgress = {};
  return user.terminalProgress;
};

exports.getProgress = async (req, res, next) => {
  try {
    const levelKey = sanitizeLevelKey(req.query.levelKey);
    if (!isDevOpsLevel(levelKey)) return res.status(403).json({ success: false, message: 'Terminal practice is available only for DevOps roadmap lessons.' });
    const progress = getTerminalProgress(req.user);
    res.json({ success: true, data: progress[levelKey] || { completedTasks: [], xp: 0 } });
  } catch (error) { next(error); }
};

exports.execute = async (req, res, next) => {
  try {
    const levelKey = sanitizeLevelKey(req.body.levelKey);
    if (!isDevOpsLevel(levelKey)) return res.status(403).json({ success: false, message: 'Terminal practice is available only for DevOps roadmap lessons.' });
    const command = String(req.body.command || '').slice(0, 4096);
    const key = sessionKey(req.user._id, levelKey);
    if (!sessions.has(key)) sessions.set(key, createSession());
    const session = sessions.get(key);
    const started = Date.now();
    let output = executeVirtualShell(session, command);
    if (Date.now() - started > EXECUTION_TIMEOUT_MS) output = 'Command timed out in the practice sandbox.';
    if (output.length > MAX_OUTPUT) output = output.slice(0, MAX_OUTPUT) + '\n[Output truncated]';
    res.json({ success: true, data: { cwd: session.cwd, output, prompt: `${session.cwd}$ ` } });
  } catch (error) { next(error); }
};

exports.reset = async (req, res) => {
  const levelKey = sanitizeLevelKey(req.body.levelKey);
  if (!isDevOpsLevel(levelKey)) return res.status(403).json({ success: false, message: 'Terminal practice is available only for DevOps roadmap lessons.' });
  sessions.set(sessionKey(req.user._id, levelKey), createSession());
  res.json({ success: true, data: { cwd: '/', prompt: '/$ ' } });
};

exports.completeTask = async (req, res, next) => {
  try {
    const levelKey = sanitizeLevelKey(req.body.levelKey);
    if (!isDevOpsLevel(levelKey)) return res.status(403).json({ success: false, message: 'Terminal practice is available only for DevOps roadmap lessons.' });
    const taskId = String(req.body.taskId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
    const key = sessionKey(req.user._id, levelKey);
    const session = sessions.get(key);
    if (!session || !validateTask(session, taskId)) {
      return res.status(200).json({ success: true, data: { completed: false, xp: 0 } });
    }

    const user = await User.findById(req.user._id).populate('activeDomain');
    const progress = getTerminalProgress(user);
    const level = progress[levelKey] || { completedTasks: [], xp: 0 };
    if (!level.completedTasks.includes(taskId)) {
      level.completedTasks.push(taskId);
      level.xp = (level.xp || 0) + 20;
      progress[levelKey] = level;
      user.markModified('terminalProgress');

      const slug = user.activeDomain?.slug?.toLower?.() || '';
      const domainKey = slug.includes('web') ? 'webdev'
        : slug.includes('open') ? 'opensource'
        : slug.includes('devops') ? 'devops'
        : 'dsa';
      if (user.domainsProgress?.[domainKey]) {
        user.domainsProgress[domainKey].xp = (user.domainsProgress[domainKey].xp || 0) + 20;
        user.markModified(`domainsProgress.${domainKey}.xp`);
      }
      await user.save();
    }
    res.json({ success: true, data: { completed: true, xp: level.xp, completedTasks: level.completedTasks } });
  } catch (error) { next(error); }
};
