import PathwayCard from '../components/PathwayCard';
import { partitionDomains } from '../utils/domainAvailability';
import './dashboardPathways.css';
import SystemDesignLesson from './SystemDesignLesson';
import WebDevPlaylist from '../components/WebDevPlaylist';
import ContentSkeleton from '../components/ContentSkeleton';
import { useCurriculum } from '../hooks/useCurriculum';
import React, { useState, useEffect } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { paths, prefetch } from '../api/curriculum';
import { useSignInPrompt } from '../hooks/useSignInPrompt';
import { useAuth } from '../context/AuthContext';
import { 
  FiLock, FiUnlock, FiCheckCircle, FiPlayCircle, FiZap, FiStar, 
  FiTrendingUp, FiAward, FiClock, FiCode, FiInfo, FiSearch 
} from 'react-icons/fi';

const SHEET_QUESTIONS = [
  { id: 'sheet_cp1', title: 'Two Sum', difficulty: 'Easy', topic: 'Arrays/Hashing', companies: ['Google', 'Amazon', 'Meta', 'Microsoft'] },
  { id: 'sheet_cp2', title: 'Best Time to Buy and Sell Stock', difficulty: 'Easy', topic: 'Arrays/Hashing', companies: ['Amazon', 'Microsoft', 'Google', 'Apple'] },
  { id: 'sheet_cp3', title: 'Contains Duplicate', difficulty: 'Easy', topic: 'Arrays/Hashing', companies: ['Amazon', 'Adobe', 'Microsoft'] },
  { id: 'sheet_cp4', title: 'Product of Array Except Self', difficulty: 'Medium', topic: 'Arrays/Hashing', companies: ['Amazon', 'Microsoft', 'Meta'] },
  { id: 'sheet_cp5', title: 'Maximum Subarray (Kadane)', difficulty: 'Medium', topic: 'Arrays/Hashing', companies: ['Amazon', 'Microsoft', 'Google'] },
  { id: 'sheet_cp6', title: 'Reverse a Linked List', difficulty: 'Easy', topic: 'Linked Lists', companies: ['Amazon', 'Microsoft', 'Adobe'] },
  { id: 'sheet_cp7', title: 'Detect Cycle in Linked List', difficulty: 'Easy', topic: 'Linked Lists', companies: ['Amazon', 'Microsoft'] },
  { id: 'sheet_cp8', title: 'Merge Two Sorted Lists', difficulty: 'Easy', topic: 'Linked Lists', companies: ['Amazon', 'Microsoft'] },
  { id: 'sheet_cp9', title: 'Valid Parentheses', difficulty: 'Easy', topic: 'Stacks/Queues', companies: ['Amazon', 'Meta', 'Microsoft'] },
  { id: 'sheet_cp10', title: 'Next Greater Element', difficulty: 'Medium', topic: 'Stacks/Queues', companies: ['Amazon', 'Microsoft'] },
  { id: 'sheet_cp11', title: 'Invert a Binary Tree', difficulty: 'Easy', topic: 'Trees', companies: ['Google', 'Amazon'] },
  { id: 'sheet_cp12', title: 'Maximum Depth of Binary Tree', difficulty: 'Easy', topic: 'Trees', companies: ['Amazon', 'Goldman Sachs'] },
  { id: 'sheet_cp13', title: 'Lowest Common Ancestor BST', difficulty: 'Easy', topic: 'Trees', companies: ['Amazon', 'Microsoft', 'Meta'] },
  { id: 'sheet_cp14', title: 'Tree Level Order', difficulty: 'Medium', topic: 'Trees', companies: ['Amazon', 'Microsoft', 'Bloomberg'] },
  { id: 'sheet_cp15', title: 'Number of Islands', difficulty: 'Medium', topic: 'Graphs', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'] },
  { id: 'sheet_cp16', title: 'Path in Graph', difficulty: 'Easy', topic: 'Graphs', companies: ['Meta', 'Google'] },
  { id: 'sheet_cp17', title: 'Climbing Stairs', difficulty: 'Easy', topic: 'DP', companies: ['Amazon', 'Adobe', 'Google'] },
  { id: 'sheet_cp18', title: 'Coin Change', difficulty: 'Medium', topic: 'DP', companies: ['Amazon', 'Microsoft', 'Goldman Sachs'] },
  { id: 'sheet_cp19', title: 'Longest Common Subseq', difficulty: 'Medium', topic: 'DP', companies: ['Amazon', 'Microsoft', 'Honeywell'] },
  { id: 'sheet_cp20', title: 'N Meetings in One Room', difficulty: 'Easy', topic: 'Greedy', companies: ['Amazon', 'Microsoft'] }
];
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import LinuxTerminal from '../components/LinuxTerminal';
import { analyzeDsaProfile, DSA_LEVELS, DSA_LANGUAGE_LABELS, getStreakRank, normalizeDsaLanguage } from '../utils/dsaPersonalization';
import { STRIVER_A2Z_SHEET } from '../utils/striverA2ZContent';
import { DSAWorkspacePage } from '../features/dsa/components/DSAWorkspacePage';
import './devopsRoadmap.css';

// Beautiful gamified icons for DSA and Generic roadmaps
const getLevelIcon = (index, domainSlug) => {
  if (domainSlug === 'dsa') {
    const dsaIcons = ["🌱", "🧱", "🗺️", "🥷", "⚔️", "🛡️", "🌳", "⛰️", "👹", "🏹", "🏆"];
    return dsaIcons[index] || "🔥";
  }
  const icons = ["🌐", "🧱", "🎨", "🧟", "🐙", "⚛️", "⚙️", "🗄️", "🏗️"];
  return icons[index] || "⭐️";
};

const getLevelThreshold = (index) => {
  return index * 300;
};

// DSA specific gamified level titles
const dsaLevelNames = DSA_LEVELS;

const Roadmap = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const promptSignIn = useSignInPrompt();
  const select = (name, value) => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (value == null) next.delete(name);
    else next.set(name, String(value));
    return next;
  }, { state: location.state });
  const [sheetSearch, setSheetSearch] = useState('');
  const [sheetCompany, setSheetCompany] = useState('All');
  const [sheetTopic, setSheetTopic] = useState('All');
  const [sheetCompletions, setSheetCompletions] = useState([]);
  const [devopsPhaseFilter, setDevopsPhaseFilter] = useState('all');
  const [devopsStatusFilter, setDevopsStatusFilter] = useState('All Levels');
  const [terminalOpen, setTerminalOpen] = useState(true);

  // Striver A2Z Sheet state
  const [a2zSearch, setA2zSearch] = useState('');
  const [a2zDifficulty, setA2zDifficulty] = useState('All');
  const [a2zCompletions, setA2zCompletions] = useState([]);
  const expandedA2zStep = params.get('step');

  const getProgressKey = (slug) => {
    if (!slug) return 'dsa';
    const lowercaseSlug = slug.toLowerCase();
    if (lowercaseSlug === 'web-development' || lowercaseSlug === 'webdev') return 'webdev';
    if (lowercaseSlug === 'open-source' || lowercaseSlug === 'opensource') return 'opensource';
    if (['devops', 'system-design', 'spring-boot'].includes(lowercaseSlug)) return lowercaseSlug;
    if (lowercaseSlug === 'dsa') return 'dsa';
    return 'dsa';
  };

  const activeDomainId = user?.activeDomain?._id || user?.activeDomain || user?.selectedDomain?._id || user?.selectedDomain;
  const requested = params.get('domain') || location.state?.domainId;
  const requestedId = /^[a-f\d]{24}$/i.test(String(requested || '')) ? String(requested) : null;
  const requestedSlug = requested && !requestedId ? String(requested).toLowerCase() : null;
  const directory = useCurriculum(requestedId ? null : '/domains');
  const domains = directory.data?.data;
  const requestedBySlug = requestedSlug && domains?.find(d => d.slug === requestedSlug);
  const requestedDomainId = requestedId || requestedBySlug?._id;
  const explicitDomain = requested !== undefined && requested !== null ? requestedDomainId : activeDomainId;
  const domainId = explicitDomain || (domains?.find(d => d.slug === 'dsa') || domains?.[0])?._id;
  const roadmap = useCurriculum(domainId ? paths.domain(domainId) : null);
  const domainData = roadmap.data?.data;
  const dsaIndex = useCurriculum(domainData?.domain.slug === 'dsa' ? paths.domainTopics(domainId) : null);
  const dsaSheetTopicId = dsaIndex.data?.data.find(t => t.title.includes('DSA Cheat Sheet'))?._id;
  const canSave = Boolean(user && activeDomainId === domainId);
  const activeDomainSlug = domainData?.domain?.slug || user?.activeDomain?.slug || user?.selectedDomain?.slug || 'dsa';
  const activeDomainKey = getProgressKey(activeDomainSlug);
  const activeDomainProgress = user?.domainsProgress?.[activeDomainKey] || {
    xp: 0,
    currentPhase: 0,
    overallProgress: 0,
    completedTopics: []
  };

  const phaseParam = params.get('level');
  const selectedPhase = domainData?.phases.find(phase => String(phase.phaseNumber) === phaseParam
    && (!canSave || phase.phaseNumber <= activeDomainProgress.currentPhase));
  const currentLevel = domainData?.domain.slug === 'system-design' && domainData.phases.length
    ? Math.min(activeDomainProgress.currentPhase, domainData.phases.at(-1).phaseNumber)
    : activeDomainProgress.currentPhase;
  const activeLevel = selectedPhase?.phaseNumber ?? (canSave ? currentLevel : null)
    ?? domainData?.phases[0]?.phaseNumber ?? 0;
  const requestedView = params.get('view');
  const roadmapView = domainData?.domain.slug === 'dsa' && ['sheet', 'a2z'].includes(requestedView) ? requestedView : 'path';

  useEffect(() => {
    if (!user) { setSheetCompletions([]); return; }
    if (dsaSheetTopicId) {
      try {
        const completed = JSON.parse(localStorage.getItem(`dsa_cp_done_${dsaSheetTopicId}`) || '[]');
        setSheetCompletions(completed);
      } catch (e) {
        setSheetCompletions([]);
      }
    }
  }, [dsaSheetTopicId, user?._id]);

  const handleToggleCheckpoint = (cpId) => {
    if (!user) return promptSignIn();
    if (!dsaSheetTopicId) return;
    const isDone = sheetCompletions.includes(cpId);
    let updated;
    if (isDone) {
      updated = sheetCompletions.filter(id => id !== cpId);
    } else {
      updated = [...sheetCompletions, cpId];
    }
    setSheetCompletions(updated);
    localStorage.setItem(`dsa_cp_done_${dsaSheetTopicId}`, JSON.stringify(updated));
    toast.success(isDone ? 'Marked question as unsolved' : 'Marked question as solved! 🎉');
  };

  const handleSolveChallenge = (cpId) => {
    if (!dsaSheetTopicId) return;
    if (user) localStorage.setItem(`dsa_checkpoint_${dsaSheetTopicId}`, cpId);
    navigate(`/topic/${dsaSheetTopicId}?cp=${cpId}`);
  };

  useEffect(() => {
    try {
      const completed = user ? JSON.parse(localStorage.getItem('a2z_cp_done') || '[]') : [];
      setA2zCompletions(completed);
    } catch (e) {
      setA2zCompletions([]);
    }
  }, [user?._id]);

  const handleToggleA2zProblem = (problemId) => {
    if (!user) return promptSignIn();
    const isDone = a2zCompletions.includes(problemId);
    let updated;
    if (isDone) {
      updated = a2zCompletions.filter(id => id !== problemId);
    } else {
      updated = [...a2zCompletions, problemId];
    }
    setA2zCompletions(updated);
    localStorage.setItem('a2z_cp_done', JSON.stringify(updated));
    toast.success(isDone ? 'Marked problem as unsolved' : 'Marked problem as solved! 🚀');
  };

  const isTopicCompleted = (topicId) => {
    return canSave && activeDomainProgress.completedTopics?.some(t => t.topicId === topicId || t.topicId?._id === topicId);
  };

  if (directory.loading || roadmap.loading) return <ContentSkeleton title="Loading your roadmap" />;
  if (requestedSlug && !requestedBySlug) return <p className="px-6 py-12 text-center">Roadmap not found. <Link className="underline" to="/domains">Browse domains</Link></p>;
  
  if (!domainData) return <p className="px-6 py-12 text-center">Roadmap unavailable. <Link className="underline" to="/domains">Browse domains</Link></p>;

  const { domain, phases } = domainData;
  const activePhase = phases.find(p => p.phaseNumber === activeLevel);
  const currentXP = activeDomainProgress.xp || 0;
  const currentStreak = user?.dailyStreak || 0;
  const isDSA = domain.slug === 'dsa';
  const dsaAnswers = user?.profile?.onboardingAnswers || {};
  const dsaAnalysis = isDSA ? (dsaAnswers.dsaAnalysis || analyzeDsaProfile(dsaAnswers)) : null;
  const streakRank = getStreakRank(currentStreak);

  const langNames = DSA_LANGUAGE_LABELS;

  const handleSkipLevel = async () => {
    if (!user) return promptSignIn();
    if (!canSave) return;
    const levelName = isDSA ? (dsaLevelNames[activeLevel] || activePhase?.name || 'Level') : (activePhase?.name || 'Level');
    if (window.confirm(`Are you sure you want to skip the entire "${levelName}" (Level ${activeLevel}) and mark all its topics as completed?`)) {
      try {
        if (!activePhase) return;
        
        toast.loading('Processing skip...', { id: 'skip-level' });
        const res = await api.post('/progress/skip-phase', { phaseId: activePhase._id });
        
        if (res.data.success) {
          toast.success('Level skipped successfully! 🚀', { id: 'skip-level' });
          await refreshUser();

        }
      } catch (err) {
        console.error(err);
        toast.error(err.response?.data?.message || 'Failed to skip level', { id: 'skip-level' });
      }
    }
  };

  const solvedCount = sheetCompletions.length;
  const totalQuestions = SHEET_QUESTIONS.length;
  const percentCompleted = totalQuestions > 0 ? Math.round((solvedCount / totalQuestions) * 100) : 0;

  const filteredQuestions = SHEET_QUESTIONS.filter(q => {
    // 1. Search Query
    const searchLower = sheetSearch.toLowerCase();
    const matchesSearch = 
      q.title.toLowerCase().includes(searchLower) ||
      q.topic.toLowerCase().includes(searchLower) ||
      q.companies.some(c => c.toLowerCase().includes(searchLower));

    // 2. Company Filter
    let matchesCompany = true;
    if (sheetCompany !== 'All') {
      if (sheetCompany === 'Others') {
        matchesCompany = q.companies.some(c => c !== 'Google' && c !== 'Amazon' && c !== 'Microsoft' && c !== 'Meta');
      } else {
        matchesCompany = q.companies.includes(sheetCompany);
      }
    }

    // 3. Topic Filter
    let matchesTopic = true;
    if (sheetTopic !== 'All') {
      matchesTopic = q.topic === sheetTopic;
    }

    return matchesSearch && matchesCompany && matchesTopic;
  });

  // Striver A2Z Statistics
  const allA2zProblems = [];
  STRIVER_A2Z_SHEET.forEach(step => {
    step.subcategories.forEach(sub => {
      sub.problems.forEach(p => {
        allA2zProblems.push(p);
      });
    });
  });

  const totalA2zCount = allA2zProblems.length;
  const solvedA2zCount = allA2zProblems.filter(p => a2zCompletions.includes(p.id)).length;
  const percentA2zCompleted = totalA2zCount > 0 ? Math.round((solvedA2zCount / totalA2zCount) * 100) : 0;

  const easyA2zTotal = allA2zProblems.filter(p => p.difficulty === 'Easy').length;
  const easyA2zSolved = allA2zProblems.filter(p => p.difficulty === 'Easy' && a2zCompletions.includes(p.id)).length;

  const mediumA2zTotal = allA2zProblems.filter(p => p.difficulty === 'Medium').length;
  const mediumA2zSolved = allA2zProblems.filter(p => p.difficulty === 'Medium' && a2zCompletions.includes(p.id)).length;

  const hardA2zTotal = allA2zProblems.filter(p => p.difficulty === 'Hard').length;
  const hardA2zSolved = allA2zProblems.filter(p => p.difficulty === 'Hard' && a2zCompletions.includes(p.id)).length;

  const getFilteredStepProblems = (stepObj) => {
    const searchLower = a2zSearch.trim().toLowerCase();
    return stepObj.subcategories.flatMap((sub) =>
      sub.problems
        .filter((p) =>
          (p.name.toLowerCase().includes(searchLower) || sub.title.toLowerCase().includes(searchLower)) &&
          (a2zDifficulty === 'All' || p.difficulty === a2zDifficulty)
        )
        .map((p) => ({ ...p, subcategoryTitle: sub.title }))
    );
  };

  if (domain.slug === 'system-design') return user ? <SystemDesignLesson domain={domain} phases={phases} /> : <Navigate replace to="/explore/roadmap/system-design" />;
  if (domain.slug === 'web-development') {
    return <WebDevPlaylist domainId={domainId} />;
  }

  return (
    <div className={'pb-20 max-w-6xl mx-auto px-6 pt-10 transition-colors duration-300' + ((domain.slug === 'devops') ? ' roadmap-devops' : '')}>
      {(domain.slug === 'devops') && (
        <header className="roadmap-devops__summary">
          <div className="roadmap-devops__header-copy">
            <p className="roadmap-devops__eyebrow">Learning Roadmap</p>
            <h1>{domain.name}</h1>
            <p className="roadmap-devops__description">Automate, deploy, and scale software with CI/CD.</p>
          </div>
          <div className="roadmap-devops__header-actions">
            <div className="roadmap-devops__stats" aria-label="Roadmap progress">
              <span>{activeDomainProgress.currentPhase ?? 0} / {phases.length} Levels Completed</span>
              <span>{currentXP.toLocaleString()} XP</span>
            </div>
            <div className="roadmap-devops__jump-actions">
              <button
                type="button"
                onClick={() => {
                  select('level', activeDomainProgress.currentPhase ?? phases[0]?.phaseNumber);
                  document.querySelector('.roadmap-devops__stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                Jump to Active Level
              </button>
              <button type="button" onClick={() => setTerminalOpen(true)}>Open Linux Terminal</button>
            </div>
          </div>
        </header>
      )}

      {/* Segmented View Switcher */}
      {isDSA && (
        <div className="flex justify-center mb-10">
          <div className="bg-[var(--bg-sub)] p-1.5 rounded-2xl border border-[var(--border)] flex flex-wrap justify-center gap-2 shadow-inner">
            <button
              onClick={() => select('view', 'path')}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 ${
                roadmapView === 'path'
                  ? 'bg-[var(--primary)] text-[var(--dashboard-on-accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card)]/50'
              }`}
            >
              Journey Roadmap
            </button>
            <button
              onClick={() => select('view', 'sheet')}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 ${
                roadmapView === 'sheet'
                  ? 'bg-[var(--primary)] text-[var(--dashboard-on-accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card)]/50'
              }`}
            >
              Company DSA Sheet
            </button>
            <button
              onClick={() => select('view', 'a2z')}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 ${
                roadmapView === 'a2z'
                  ? 'bg-[var(--primary)] text-[var(--dashboard-on-accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card)]/50'
              }`}
            >
              Striver A2Z Sheet
            </button>
          </div>
        </div>
      )}

      {roadmapView === 'path' ? (
        isDSA ? (
          /* DSA: the roadmap path IS the unified learning workspace */
          <div className="h-[min(780px,calc(100svh-220px))] min-h-[420px] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-card)]">
            <DSAWorkspacePage roadmapDomainId={domainId} />
          </div>
        ) : (
        <>
          <nav className="roadmap-devops__filters" aria-label="Roadmap filters">
            <div className="roadmap-devops__phase-tabs">
              {[
                ['all', 'All Phases'],
                ['foundations', 'Phase 1: Foundations'],
                ['containers', 'Phase 2: Containers & Orchestration'],
                ['automation', 'Phase 3: Automation & Cloud']
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={devopsPhaseFilter === value ? 'active' : ''}
                  onClick={() => setDevopsPhaseFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="roadmap-devops__status-pills" aria-label="Level status filters">
              {['All Levels', 'Completed', 'Active', 'Locked'].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={devopsStatusFilter === status ? 'active' : ''}
                  onClick={() => setDevopsStatusFilter(status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </nav>

          {/* Connected Progression Level Path */}
          <section className="roadmap-devops__stage relative py-6 overflow-x-auto no-scrollbar scroll-smooth" aria-labelledby="devops-stage-title">
            <div className="roadmap-devops__active-phase">
              <span id="devops-stage-title">Active Phase</span>
              <strong>{devopsPhaseFilter === 'all'
                ? 'Phase 1: Foundations'
                : devopsPhaseFilter === 'containers'
                  ? 'Phase 2: Containers & Orchestration'
                  : devopsPhaseFilter === 'automation'
                    ? 'Phase 3: Automation & Cloud'
                    : 'Phase 1: Foundations'}</strong>
            </div>
            <div className="flex items-start gap-12 min-w-max px-10 pb-10 relative">
              
              {phases.map((phase, index) => {
                const phaseNum = phase.phaseNumber;
                const isUnlocked = !canSave || phaseNum <= (activeDomainProgress.currentPhase ?? 0);
                const isCompleted = phaseNum < (activeDomainProgress.currentPhase ?? 0);
                const isCurrent = phaseNum === (activeDomainProgress.currentPhase ?? 0);
                const phaseGroup = index < 3 ? 'foundations' : index < 6 ? 'containers' : 'automation';
                const statusName = isCompleted ? 'Completed' : isCurrent ? 'Active' : 'Locked';
                if (devopsPhaseFilter !== 'all' && phaseGroup !== devopsPhaseFilter) return null;
                if (devopsStatusFilter !== 'All Levels' && devopsStatusFilter !== statusName) return null;
                
                // Override title if domain is DSA
                const levelName = isDSA ? (dsaLevelNames[phaseNum] || phase.name) : phase.name;

                let nodeClass = "locked";
                if (isCompleted) nodeClass = "completed";
                else if (isCurrent) nodeClass = "active";

                return (
                  <div key={phase._id} className="flex flex-col items-center relative z-10">
                    {/* Level Node with custom states */}
                    <motion.div
                      whileHover={isUnlocked ? { scale: 1.08, y: -4 } : {}}
                      onPointerEnter={() => isUnlocked && prefetch(paths.phase(phase._id))}
                      onClick={() => isUnlocked && select('level', phaseNum)}
                      className={`level-node w-24 h-24 cursor-pointer relative ${nodeClass}`}
                    >
                      <span className="text-4xl mb-1 filter drop-shadow-sm">{getLevelIcon(index, domain.slug)}</span>
                      <span className="text-[8px] font-black uppercase tracking-widest mt-0.5">LVL {phaseNum}</span>
                      {isDSA && index < dsaAnalysis.startingLevel && (
                        <div className="absolute -bottom-3 bg-sky-500 text-white text-[7px] px-2 py-0.5 rounded-full font-black shadow-sm">
                          AI SKIP
                        </div>
                      )}
                      
                      {isCurrent && (
                        <div className="roadmap-devops__active-pill absolute -top-3 -right-3 text-[8px] px-2 py-0.5 rounded-full font-black shadow-md">
                          CURRENT ACTIVE
                        </div>
                      )}
                      {!isUnlocked && (
                        <div className="absolute inset-0 bg-black/30 dark:bg-black/50 rounded-full flex items-center justify-center backdrop-blur-[1px]">
                          <FiLock className="text-white text-lg" />
                        </div>
                      )}
                      {isCompleted && (
                        <FiCheckCircle className="absolute -bottom-1 -right-1 text-emerald-500 bg-[var(--bg-card)] dark:bg-zinc-900 rounded-full text-xl shadow" />
                      )}
                    </motion.div>

                    {/* Level Title */}
                    <div className="mt-4 text-center max-w-[130px]">
                      <div className={`text-xs font-black leading-tight ${isUnlocked ? 'text-[var(--text-main)]' : 'text-[var(--text-light)]'}`}>{levelName}</div>
                      <div className="text-[8px] font-bold text-[var(--text-light)] uppercase mt-1 tracking-widest">{getLevelThreshold(index)} XP</div>
                    </div>

                    {/* Connection Line */}
                    {index < phases.length - 1 && (
                      <div 
                        className={`roadmap-devops__connector absolute top-[48px] left-[106px] w-[50px] h-1 rounded-full transition-colors duration-1000 ${
                          isUnlocked && (phases[index + 1]?.phaseNumber <= (activeDomainProgress.currentPhase ?? 0)) 
                            ? 'completed' 
                            : 'locked'
                        }`}
                      ></div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Level Details Expedition Panel */}
          {activeLevel !== null && phases.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="roadmap-devops__workspace mt-8 card p-6 md:p-8 relative overflow-hidden"
            >
              <div className="absolute top-[-20%] left-[-20%] w-64 h-64 bg-[var(--primary)]/5 rounded-full blur-[100px] pointer-events-none"></div>

              <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-8 lg:gap-12 relative z-10">
                {/* Left Side: Title and Rewards */}
                <div className="flex flex-col gap-6 lg:border-r border-[var(--border)] lg:pr-8">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-4">
                      <span className="roadmap-devops__module-icon text-5xl w-16 h-16 flex items-center justify-center rounded-2xl shrink-0">
                        {getLevelIcon(activePhase ? phases.indexOf(activePhase) : 0, domain.slug)}
                      </span>
                      <div>
                        <h2 className="text-3xl font-black text-[var(--text-main)] tracking-tight">
                          {isDSA ? (dsaLevelNames[activeLevel] || activePhase?.name || 'Level') : (activePhase?.name || 'Level')}
                        </h2>
                        <div className="roadmap-devops__level-label font-black text-xs tracking-widest uppercase mt-0.5">Level {activeLevel} Expedition</div>
                      </div>
                    </div>
                    <p className="text-[var(--text-muted)] leading-relaxed max-w-2xl font-semibold text-sm">
                      {activePhase?.description || "Complete these challenges to master this level and earn massive XP rewards."}
                    </p>
                    <div className="roadmap-devops__meta mt-4">
                      <span><FiClock /> {activePhase?.estimatedDuration || '2-3 hours'}</span>
                      <span><FiZap /> +500 XP</span>
                    </div>
                  </div>
                  
                  {/* Rewards Pill & Skip Level Actions */}
                  <div className="flex flex-col gap-4 w-full">
                    <div className="roadmap-devops__rewards p-5 rounded-2xl w-full">
                      <div className="text-[9px] font-black text-[var(--primary)] uppercase tracking-widest mb-3">Completion Rewards</div>
                      <div className="roadmap-devops__reward-pills">
                        <span><FiZap /> +500 XP</span>
                      </div>
                    </div>
                    <div className="roadmap-devops__lesson-actions">
                      <button
                        type="button"
                        onClick={() => {
                          document.querySelector('.roadmap-devops__lesson-card')?.click();
                        }}
                      >
                        Continue Lesson
                      </button>
                      <button type="button" onClick={() => setTerminalOpen(true)}>
                        Practice in Terminal
                      </button>
                    </div>

                    {canSave && activeLevel === (activeDomainProgress.currentPhase ?? 0) && (
                      <button
                        onClick={handleSkipLevel}
                        className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[var(--bg-card)] hover:bg-[var(--bg-sub)] border-2 border-[var(--border)] text-[var(--text-main)] font-black text-xs tracking-wider uppercase transition duration-300 shadow-sm w-full"
                      >
                        ⏭️ Skip Whole Level
                      </button>
                    )}
                  </div>
                </div>

                {/* Right Side: Topics List */}
                <div className="flex flex-col">
                  <TopicsList
                    phaseId={activePhase?._id} 
                    isTopicCompleted={isTopicCompleted}
                    activeLevel={activeLevel}
                    isDSA={isDSA}
                  />
                  <nav className="roadmap-devops__level-navigation" aria-label="Level navigation">
                    <button
                      type="button"
                      disabled={activeLevel <= (phases[0]?.phaseNumber ?? 0)}
                      onClick={() => select('level', Math.max(phases[0]?.phaseNumber ?? 0, activeLevel - 1))}
                    >
                      ← Previous
                    </button>
                    <button
                      type="button"
                      disabled={activeLevel >= (phases.at(-1)?.phaseNumber ?? activeLevel)}
                      onClick={() => {
                        const next = phases.find((phase) => phase.phaseNumber > activeLevel);
                        if (next && (!canSave || next.phaseNumber <= (activeDomainProgress.currentPhase ?? 0))) {
                          select('level', next.phaseNumber);
                        }
                      }}
                    >
                      Next →
                    </button>
                  </nav>
                </div>
              </div>
            </motion.div>
          )}
          {terminalOpen && (
            <section className="roadmap-devops__terminal-drawer" aria-label="Linux terminal drawer">
              <div className="roadmap-devops__terminal-bar">
                <div className="roadmap-devops__terminal-status">
                  <span className="status-dot" />
                  <div>
                    <strong>Linux Terminal</strong>
                    <small>VM READY</small>
                  </div>
                </div>
                <button type="button" onClick={() => setTerminalOpen(false)}>Collapse</button>
              </div>
              <LinuxTerminal
                levelKey={`devops-level-${activeLevel}`}
                title={`Linux practice • Level ${activeLevel}`}
                tasks={[]}
                storageKey={`devops-terminal-${activeLevel}`}
                className="roadmap-devops__terminal"
              />
            </section>
          )}
        </>
        )
      ) : roadmapView === 'sheet' ? (
        <div className="animate-fade-in space-y-8">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="card p-6 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-light)]">Sheet Progress</span>
                <h3 className="text-3xl font-black text-[var(--text-main)] mt-1">{solvedCount} / {totalQuestions}</h3>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-[10px] font-bold text-[var(--text-muted)] mb-1">
                  <span>{percentCompleted}% Completed</span>
                  <span>{totalQuestions - solvedCount} Remaining</span>
                </div>
                <div className="h-2.5 bg-[var(--bg-sub)] rounded-full overflow-hidden border border-[var(--border)]">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                    style={{ width: `${percentCompleted}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="card p-6 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-light)]">XP Claimed</span>
                <h3 className="text-3xl font-black text-amber-500 mt-1">+{solvedCount * 100} XP</h3>
                <p className="text-[10px] font-bold text-[var(--text-muted)] mt-1">100 XP per accepted challenge</p>
              </div>
              <div className="text-4xl bg-amber-500/10 text-amber-500 w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner">
                🏆
              </div>
            </div>

            <div className="card p-6 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-light)]">Preparation Level</span>
                <h3 className="text-xl font-black text-[var(--primary)] mt-2">
                  {percentCompleted === 100 ? '👑 Master' : percentCompleted >= 75 ? '🥷 Expert' : percentCompleted >= 50 ? '⚔️ Challenger' : percentCompleted >= 25 ? '🛡️ Explorer' : '🌱 Initiate'}
                </h3>
                <p className="text-[10px] font-bold text-[var(--text-muted)] mt-1">Instantly visual corporate readiness</p>
              </div>
              <div className="text-4xl bg-[var(--primary-light)] text-[var(--primary)] w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner">
                🎓
              </div>
            </div>
          </div>

          {/* Filters and Search Bar Container */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] p-6 rounded-2xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--text-muted)]">
                  <FiSearch />
                </span>
                <input
                  type="text"
                  placeholder="Search by challenge title, company, or concept..."
                  value={sheetSearch}
                  onChange={(e) => setSheetSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[var(--bg-sub)] border border-[var(--border)] rounded-xl text-xs font-semibold text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] transition duration-200"
                />
              </div>

              {(sheetCompany !== 'All' || sheetTopic !== 'All' || sheetSearch !== '') && (
                <button
                  onClick={() => {
                    setSheetCompany('All');
                    setSheetTopic('All');
                    setSheetSearch('');
                  }}
                  className="px-4 py-2.5 bg-[var(--bg-sub)] hover:bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-main)] rounded-xl text-[10px] font-black uppercase tracking-wider transition duration-200 shrink-0"
                >
                  Reset Filters
                </button>
              )}
            </div>

            {/* Company Filter Row */}
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-light)]">Filter by Target Company</span>
              <div className="flex flex-wrap gap-2">
                {['All', 'Google', 'Amazon', 'Microsoft', 'Meta', 'Others'].map((comp) => (
                  <button
                    key={comp}
                    onClick={() => setSheetCompany(comp)}
                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-200 border ${
                      sheetCompany === comp
                        ? 'bg-[var(--primary)] border-[var(--primary)] text-white shadow-md'
                        : 'bg-[var(--bg-sub)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card)]'
                    }`}
                  >
                    {comp === 'All' ? '🌐 All Companies' : comp}
                  </button>
                ))}
              </div>
            </div>

            {/* Topic Filter Row */}
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-light)]">Filter by Concept / Topic</span>
              <div className="flex flex-wrap gap-2">
                {['All', 'Arrays/Hashing', 'Linked Lists', 'Stacks/Queues', 'Trees', 'Graphs', 'DP', 'Greedy'].map((top) => (
                  <button
                    key={top}
                    onClick={() => setSheetTopic(top)}
                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-200 border ${
                      sheetTopic === top
                        ? 'bg-amber-500 border-amber-500 text-white shadow-md'
                        : 'bg-[var(--bg-sub)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card)]'
                    }`}
                  >
                    {top === 'All' ? '📚 All Topics' : top}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Questions List Grid */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-[var(--border)] bg-[var(--bg-sub)]/50 flex items-center justify-between">
              <span className="text-xs font-black text-[var(--text-main)] tracking-wider">
                Showing {filteredQuestions.length} Coding Challenges
              </span>
            </div>

            {filteredQuestions.length === 0 ? (
              <div className="p-16 text-center text-[var(--text-muted)] italic">
                No matching questions found matching your filter criteria. Try resetting filters.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {filteredQuestions.map((q) => {
                  const isDone = sheetCompletions.includes(q.id);
                  const displayIndex = SHEET_QUESTIONS.indexOf(q) + 1;

                  return (
                    <div 
                      key={q.id} 
                      className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-150 ${
                        isDone 
                          ? 'bg-emerald-500/5 hover:bg-emerald-500/10' 
                          : 'hover:bg-[var(--bg-sub)]/30'
                      }`}
                    >
                      {/* Checkbox + Title block */}
                      <div className="flex items-start gap-4">
                        <button
                          onClick={() => handleToggleCheckpoint(q.id)}
                          className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all shrink-0 mt-0.5 ${
                            isDone 
                              ? 'bg-emerald-500 border-emerald-500 text-white' 
                              : 'border-[var(--border)] hover:border-[var(--primary)] bg-[var(--bg-sub)]'
                          }`}
                        >
                          {isDone && <span className="text-xs font-black">✓</span>}
                        </button>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-black text-[var(--text-light)]">#{displayIndex}</span>
                            <h4 className={`font-black text-sm transition-all ${
                              isDone 
                                ? 'text-[var(--text-muted)] line-through' 
                                : 'text-[var(--text-main)]'
                            }`}>
                              {q.title}
                            </h4>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                              q.difficulty === 'Easy' 
                                ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                                : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                            }`}>
                              {q.difficulty}
                            </span>
                            <span className="px-2 py-0.5 bg-[var(--primary-light)] text-[var(--primary)] rounded-full text-[9px] font-black uppercase tracking-wider border border-[var(--border)]">
                              {q.topic}
                            </span>
                          </div>

                          {/* Company Tags */}
                          <div className="flex flex-wrap items-center gap-1.5 mt-2">
                            {q.companies.map((company) => {
                              let styleClass = 'bg-zinc-500/10 text-zinc-500 border border-zinc-500/20';
                              if (company === 'Google') styleClass = 'bg-blue-500/10 text-blue-500 border border-blue-500/20';
                              else if (company === 'Amazon') styleClass = 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
                              else if (company === 'Microsoft') styleClass = 'bg-sky-500/10 text-sky-500 border border-sky-500/20';
                              else if (company === 'Meta' || company === 'Facebook') styleClass = 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20';
                              
                              return (
                                <span key={company} className={`px-2 py-0.5 rounded-md text-[8px] font-bold tracking-wide ${styleClass}`}>
                                  {company}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Solve Challenge / Video Actions */}
                      <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
                        <button
                          onClick={() => handleSolveChallenge(q.id)}
                          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[var(--primary)] to-amber-500 hover:from-[var(--primary)] hover:to-amber-600 text-white font-black text-xs uppercase tracking-wider rounded-xl transition duration-200 shadow hover:shadow-md hover:scale-[1.01]"
                        >
                          Solve Challenge ⚡
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="animate-fade-in space-y-8">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="card p-6 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-light)]">A2Z Progress</span>
                <h3 className="text-3xl font-black text-[var(--text-main)] mt-1">{solvedA2zCount} / {totalA2zCount}</h3>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-[10px] font-bold text-[var(--text-muted)] mb-1">
                  <span>{percentA2zCompleted}% Completed</span>
                  <span>{totalA2zCount - solvedA2zCount} Remaining</span>
                </div>
                <div className="h-2.5 bg-[var(--bg-sub)] rounded-full overflow-hidden border border-[var(--border)]">
                  <div 
                    className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-500"
                    style={{ width: `${percentA2zCompleted}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="card p-6 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-light)]">By Difficulty</span>
                <div className="space-y-1 mt-2 text-xs font-bold text-[var(--text-muted)]">
                  <div className="flex justify-between gap-8">
                    <span className="text-emerald-500">🟢 Easy</span>
                    <span className="text-[var(--text-main)]">{easyA2zSolved} / {easyA2zTotal}</span>
                  </div>
                  <div className="flex justify-between gap-8">
                    <span className="text-amber-500">🟡 Medium</span>
                    <span className="text-[var(--text-main)]">{mediumA2zSolved} / {mediumA2zTotal}</span>
                  </div>
                  <div className="flex justify-between gap-8">
                    <span className="text-rose-500">🔴 Hard</span>
                    <span className="text-[var(--text-main)]">{hardA2zSolved} / {hardA2zTotal}</span>
                  </div>
                </div>
              </div>
              <div className="text-4xl bg-orange-500/10 text-orange-500 w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                📚
              </div>
            </div>

            <div className="card p-6 bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-light)]">Preparation Level</span>
                <h3 className="text-xl font-black text-orange-500 mt-2">
                  {percentA2zCompleted === 100 ? '👑 A2Z Legend' : percentA2zCompleted >= 75 ? '🥷 Master' : percentA2zCompleted >= 50 ? '⚔️ Challenger' : percentA2zCompleted >= 25 ? '🛡️ Explorer' : '🌱 Initiate'}
                </h3>
                <p className="text-[10px] font-bold text-[var(--text-muted)] mt-1">Complete steps to unlock coding mastery</p>
              </div>
              <div className="text-4xl bg-[var(--primary-light)] text-[var(--primary)] w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                ⚡
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] p-6 rounded-2xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--text-muted)]">
                  <FiSearch />
                </span>
                <input
                  type="text"
                  placeholder="Search Striver A2Z problems or concepts..."
                  value={a2zSearch}
                  onChange={(e) => setA2zSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[var(--bg-sub)] border border-[var(--border)] rounded-xl text-xs font-semibold text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] transition duration-200"
                />
              </div>

              {(a2zSearch !== '' || a2zDifficulty !== 'All') && (
                <button
                  onClick={() => {
                    setA2zSearch('');
                    setA2zDifficulty('All');
                  }}
                  className="px-4 py-2.5 bg-[var(--bg-sub)] hover:bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-main)] rounded-xl text-[10px] font-black uppercase tracking-wider transition duration-200 shrink-0"
                >
                  Reset Filters
                </button>
              )}
            </div>

            {/* Difficulty Filter */}
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--text-light)]">Filter by Difficulty</span>
              <div className="flex flex-wrap gap-2">
                {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setA2zDifficulty(diff)}
                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-200 border ${
                      a2zDifficulty === diff
                        ? 'bg-orange-500 border-orange-500 text-white shadow-md'
                        : 'bg-[var(--bg-sub)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card)]'
                    }`}
                  >
                    {diff === 'All' ? '🌐 All Difficulties' : diff}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Collapsible Steps list */}
          <div className="space-y-4">
            {STRIVER_A2Z_SHEET.map((step) => {
              const matchedProblems = getFilteredStepProblems(step);
              if (matchedProblems.length === 0 && (a2zSearch !== '' || a2zDifficulty !== 'All')) {
                return null;
              }

              const isExpanded = expandedA2zStep === String(step.step);
              
              const stepProblemsList = [];
              step.subcategories.forEach(sub => {
                sub.problems.forEach(p => stepProblemsList.push(p));
              });
              const stepTotal = stepProblemsList.length;
              const stepSolved = stepProblemsList.filter(p => a2zCompletions.includes(p.id)).length;
              const stepPercent = stepTotal > 0 ? Math.round((stepSolved / stepTotal) * 100) : 0;

              return (
                <div 
                  key={step.step}
                  className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-sm animate-fade-in"
                >
                  <button
                    onClick={() => select('step', isExpanded ? null : step.step)}
                    className="w-full p-5 flex items-center justify-between text-left hover:bg-[var(--bg-sub)]/10 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center font-black text-sm shrink-0">
                        {step.step}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-black text-sm text-[var(--text-main)] leading-snug truncate">
                          {step.title}
                        </h3>
                        <div className="flex items-center gap-3 mt-1 flex-wrap">
                          <span className="text-[10px] font-bold text-[var(--text-muted)]">
                            {stepSolved} / {stepTotal} Completed
                          </span>
                          <span className="w-1.5 h-1.5 bg-[var(--border)] rounded-full" />
                          <span className="text-[10px] font-bold text-orange-500">
                            {stepPercent}% Finished
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pl-4">
                      <div className="w-20 hidden sm:block h-1.5 bg-[var(--bg-sub)] rounded-full overflow-hidden border border-[var(--border)]">
                        <div 
                          className="h-full bg-orange-500 rounded-full transition-all duration-300"
                          style={{ width: `${stepPercent}%` }}
                        />
                      </div>
                      <span className="text-lg text-[var(--text-muted)]">
                        {isExpanded ? '▲' : '▼'}
                      </span>
                    </div>
                  </button>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        {/* Flat problem list: no nested subcategory panels. */}
                        <div className="p-4 border-t border-[var(--border)] bg-[var(--bg-sub)]/20">
                          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl overflow-hidden divide-y divide-[var(--border)]">
                            {matchedProblems.map((p) => {
                              const isDone = a2zCompletions.includes(p.id);
                              return (
                                      <div 
                                        key={p.id} 
                                        className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-150 ${
                                          isDone 
                                            ? 'bg-emerald-500/5 hover:bg-emerald-500/10' 
                                            : 'hover:bg-[var(--bg-sub)]/30'
                                        }`}
                                      >
                                        <div className="flex items-center gap-3">
                                          <button
                                            onClick={() => handleToggleA2zProblem(p.id)}
                                            className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all shrink-0 ${
                                              isDone 
                                                ? 'bg-emerald-500 border-emerald-500 text-white' 
                                                : 'border-[var(--border)] hover:border-[var(--primary)] bg-[var(--bg-sub)]'
                                            }`}
                                          >
                                            {isDone && <span className="text-xs font-black">✓</span>}
                                          </button>
                                          <div>
                                            <span className={`text-xs font-black transition-all ${
                                              isDone 
                                                ? 'text-[var(--text-muted)] line-through' 
                                                : 'text-[var(--text-main)]'
                                            }`}>
                                              {p.name}
                                            </span>
                                            <span className="block mt-1 text-[10px] text-[var(--text-muted)] font-medium">
                                              {p.subcategoryTitle}
                                            </span>
                                          </div>
                                        </div>

                                        <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
                                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                                            p.difficulty === 'Easy' 
                                              ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                                              : p.difficulty === 'Medium'
                                              ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                              : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                                          }`}>
                                            {p.difficulty}
                                          </span>

                                          {p.leetcode && (
                                            <a
                                              href={p.leetcode}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="px-3.5 py-1.5 rounded-xl bg-orange-500/10 text-orange-500 border border-orange-500/20 hover:bg-orange-500 hover:text-white text-[9px] font-black uppercase tracking-wider transition-all duration-150"
                                            >
                                              LeetCode 🍊
                                            </a>
                                          )}

                                          {p.gfg && (
                                            <a
                                              href={p.gfg}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white text-[9px] font-black uppercase tracking-wider transition-all duration-150"
                                            >
                                              GFG 🟢
                                            </a>
                                          )}
                                        </div>
                                      </div>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const TopicsList = ({ phaseId, isTopicCompleted, activeLevel, isDSA }) => {
  const { data, loading, error } = useCurriculum(phaseId ? paths.phase(phaseId) : null);
  const topics = data?.data || [];
  if (loading) return <ContentSkeleton title="Loading topics" />;
  if (error) return <p role="alert" className="p-4">Could not load topics.</p>;
  if (!phaseId) return <div className="text-center py-10">No missions defined for this level yet.</div>;

  // Show every topic in the phase. The server advances a phase only once ALL topics
  // in it are completed, so filtering by instructor here would make progression
  // impossible for phases whose topics span multiple instructors.
  const filteredTopics = topics;

  if (filteredTopics.length === 0) return <div className="text-center py-10 text-[var(--text-light)] italic">No missions found for this instructor in this level.</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
      {filteredTopics.map((topic, i) => {
        const completed = isTopicCompleted(topic._id);

        return (
          <Link 
            key={topic._id}
            onPointerEnter={() => prefetch(paths.topic(topic._id))}
            onFocus={() => prefetch(paths.topic(topic._id))}
            to={`/topic/${topic._id}`}
            className={`roadmap-devops__lesson-card group p-5 rounded-2xl transition-all flex items-center justify-between ${
              completed 
                ? 'completed' 
                : 'hover:-translate-y-0.5'
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="roadmap-devops__module-number">{String(i + 1).padStart(2, '0')}</span>
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl transition-all duration-500 shrink-0 ${
                completed 
                  ? 'bg-green-100 text-[var(--brand-green)] shadow-[var(--shadow-soft)]' 
                  : 'bg-rose-500 text-white shadow-lg shadow-rose-500/30 group-hover:bg-rose-600 group-hover:scale-110 group-hover:rotate-6'
              }`}>
                {completed ? <FiCheckCircle /> : <FiPlayCircle />}
              </div>
              <div>
                <h4 className={`font-black text-sm transition-colors leading-snug ${completed ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--text-main)] group-hover:text-[var(--primary)]'}`}>{topic.title}</h4>
                <div className="text-[9px] font-black text-[var(--text-light)] uppercase mt-1 tracking-widest flex items-center gap-2.5">
                  <span className="flex items-center gap-1"><FiClock /> {topic.estimatedTime}</span>
                  <span className="w-1 h-1 bg-[var(--border)] rounded-full"></span>
                  <span className="text-amber-500 font-black">+50 XP</span>
                  {isDSA && <span className="text-[var(--primary)] font-black">Watch • Quiz • Code</span>}
                </div>
              </div>
            </div>
            
            <span className={`roadmap-devops__module-action ${completed ? 'completed' : ''}`}>
              {completed ? <><FiCheckCircle /> Completed</> : i === 0 ? <><FiPlayCircle /> Start Lab</> : <><FiLock /> Locked</>}
            </span>
          </Link>
        );
      })}
    </div>
  );
};

function RoadmapDirectory() {
  const { data, loading, error } = useCurriculum('/domains?view=directory');
  if (loading) return <ContentSkeleton title="Loading roadmaps" />;
  if (error) return <p role="alert" className="p-6">Could not load roadmaps.</p>;
  const { available, upcoming } = partitionDomains(data?.data || []);
  return <div className="dashboard-content mx-auto max-w-6xl space-y-6 px-5 py-8">
    <h1 className="dashboard-title text-3xl font-bold">Roadmaps</h1>
    {available.length > 0 && <div className="pathway-grid">
      {available.map(domain => <PathwayCard key={domain._id} domain={domain} />)}
    </div>}
    {upcoming.length > 0 && <section>
      <h2 className="mb-4 text-xl font-semibold">Upcoming roadmaps</h2>
      <div className="pathway-grid">{upcoming.map(domain => <PathwayCard key={domain._id} domain={domain} comingSoon />)}</div>
    </section>}
    {!available.length && !upcoming.length && <p>No roadmaps are available yet.</p>}
  </div>;
}

export default function RoadmapsPage() {
  const location = useLocation();
  return location.search || location.state?.domainId ? <Roadmap /> : <RoadmapDirectory />;
}
