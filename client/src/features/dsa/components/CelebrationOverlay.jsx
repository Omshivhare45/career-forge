import { FiAward as FiTrophy, FiAward, FiZap } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

// Premium Gamified Celebration Overlay — shown when a coding challenge is
// conquered (code submitted / topic completed). Faithful port of the original.
export const CelebrationOverlay = ({ ctx }) => {
  const { celebrationData, setCelebrationData, activeDifficulty, navigate } = ctx;

  return (
    <AnimatePresence>
      {celebrationData && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 180 }}
            className="bg-[var(--bg-card)] border-2 border-[var(--primary)]/30 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative p-8 text-center flex flex-col items-center gap-6"
          >
            {/* Leveled Up Banner */}
            {celebrationData.leveledUp && (
              <div className="absolute top-4 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-[9px] uppercase tracking-widest px-4 py-1 rounded-full shadow-lg animate-pulse">
                🏆 Rank Promoted!
              </div>
            )}

            {/* Success Badge Icon */}
            <div className="w-20 h-20 bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] rounded-full flex items-center justify-center text-[var(--text-main)] shadow-xl relative animate-bounce">
              <FiTrophy className="text-3xl" />
              <div className="absolute -bottom-2 bg-emerald-500 text-[var(--text-main)] font-black text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-white">
                Passed
              </div>
            </div>

            {/* Milestone Details */}
            <div className="space-y-1">
              <h2 className="text-xl font-black text-[var(--text-main)] tracking-tight">Challenge Conquered!</h2>
              <p className="text-[10px] text-[var(--text-light)] font-black uppercase tracking-wider">
                Quest completed in {activeDifficulty.toUpperCase()} difficulty
              </p>
            </div>

            {/* XP and Streak stats */}
            <div className="flex gap-4 w-full mt-2">
              <div className="flex-1 p-4 bg-[var(--bg-sub)] border border-[var(--border)] rounded-2xl flex flex-col items-center justify-center gap-0.5 shadow-inner">
                <FiZap className="text-amber-500 text-lg animate-pulse" />
                <span className="text-[8px] font-black text-[var(--text-light)] uppercase tracking-wider">Quest XP</span>
                <span className="text-lg font-black text-emerald-500">+{celebrationData.xpEarned} XP</span>
              </div>

              <div className="flex-1 p-4 bg-[var(--bg-sub)] border border-[var(--border)] rounded-2xl flex flex-col items-center justify-center gap-0.5 shadow-inner">
                <span className="text-lg animate-bounce">🔥</span>
                <span className="text-[8px] font-black text-[var(--text-light)] uppercase tracking-wider">Active Streak</span>
                <span className="text-lg font-black text-amber-500">{celebrationData.streak} Days</span>
              </div>
            </div>

            {/* Curated Celebration Quote Box */}
            <div className="p-4 bg-[var(--bg-sub)] border border-[var(--border)] rounded-2xl relative w-full text-center">
              <div className="absolute -top-2 left-6 bg-[var(--primary)] text-[var(--text-main)] text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded">
                Milestone Note
              </div>
              <p className="italic text-xs text-[var(--text-muted)] font-medium leading-relaxed mt-1 select-text">
                "{celebrationData.quote}"
              </p>
            </div>

            <div className="w-full py-2 border-y border-[var(--border)] flex justify-between items-center text-[10px] font-black text-[var(--text-light)] uppercase tracking-wider px-2">
              <span>Rank</span>
              <span className={`flex items-center gap-1.5 ${celebrationData.rank.style}`}>
                <FiAward /> {celebrationData.rank.title}
              </span>
            </div>

            {/* Action Button */}
            <button
              onClick={() => {
                const dest = celebrationData.navigateOnClose;
                setCelebrationData(null);
                if (dest) {
                  navigate(dest);
                }
              }}
              className="w-full py-3.5 bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] hover:shadow-lg text-[var(--text-main)] font-black text-xs uppercase tracking-widest rounded-2xl shadow-md transition-all active:scale-[0.98] cursor-pointer"
            >
              {celebrationData.actionLabel || 'Move to the next lesson'}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
