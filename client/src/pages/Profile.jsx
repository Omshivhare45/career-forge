import GlobalLoader from '../components/GlobalLoader';
import React, { useState, useEffect } from 'react';

import api from '../api/axios';
import { FiEdit2,  FiStar, FiAward, FiActivity, FiEye, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import BadgeVisual, { getBadgeMetadata } from '../components/BadgeVisual';

const profileFields = user => ({
  fullName: user.fullName || '', phone: user.phone || '', avatar: user.avatar || '',
  about: user.profile?.about || '', collegeName: user.profile?.collegeName || ''
});

const Profile = () => {
  const [brokenPhoto, setBrokenPhoto] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ fullName: '', phone: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState(null);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      // Reusing dashboard progress API as it contains user stats, activity log, and badges
      const res = await api.get('/progress/dashboard?view=profile');
      setData(res.data.data);
      setEditForm(profileFields(res.data.data.user));
    } catch (err) {
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);
      const { about, collegeName, ...identity } = editForm;
      const res = await api.put('/auth/profile', { ...identity, profile: { about, collegeName } });
      setData(prev => ({
        ...prev,
        user: { ...prev.user, ...res.data.user }
      }));
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <GlobalLoader fullScreen={false} title="Loading your profile" />;

  if (!data || !data.user) return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-6">
      <h2 className="text-2xl font-black text-[var(--text-main)] mb-2">Profile Not Found</h2>
    </div>
  );

  const { user, learningDays = [], totalBadges } = data;
  
  const activeDates = new Set(learningDays);
  const today = new Date();
  const heatmapDays = Array.from({ length: 84 }, (_, index) => {
    const date = new Date(today);
    date.setUTCDate(today.getUTCDate() - 83 + index);
    return date.toISOString().slice(0, 10);
  });

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* LEFT COLUMN: User Card */}
        <div className="w-full lg:w-1/3 flex flex-col gap-4">
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-20 h-20 rounded-2xl bg-[var(--primary-light)] text-[var(--primary)] flex items-center justify-center text-3xl font-black shrink-0 border border-[var(--border)]">
                {user.avatar && brokenPhoto !== user.avatar
                  ? <img src={user.avatar} alt={user.fullName} onError={() => setBrokenPhoto(user.avatar)} className="w-full h-full rounded-2xl object-cover" />
                  : user.fullName?.charAt(0).toUpperCase()}
              </div>
              <div>
                {isEditing ? (
                  <div className="space-y-2 mt-2">
                    <input 
                      type="text" 
                      value={editForm.fullName}
                      onChange={(e) => setEditForm({...editForm, fullName: e.target.value})}
                      className="w-full bg-[var(--bg-sub)] border border-[var(--border)] rounded-lg px-3 py-1.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
                      placeholder="Full Name"
                    />
                    <input 
                      type="tel" 
                      value={editForm.phone}
                      onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                      className="w-full bg-[var(--bg-sub)] border border-[var(--border)] rounded-lg px-3 py-1.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
                      placeholder="Phone Number"
                    />
                  </div>
                ) : (
                  <>
                    <h1 className="text-xl font-black text-[var(--text-main)]">{user.fullName}</h1>
                    <p className="text-sm text-[var(--text-muted)] font-semibold mb-2">@{user.fullName.split(' ')[0].toLowerCase()}</p>
                    {user.phone && <p className="text-xs text-[var(--text-muted)] font-semibold mb-2">📞 {user.phone}</p>}
                  </>
                )}
              </div>
            </div>

            {isEditing && <div className="space-y-3 mb-4">
              {['avatar', 'collegeName', 'about'].map(field => <label key={field} className="block text-sm font-semibold text-[var(--text-main)]">
                {{ avatar: 'Photo URL (HTTPS)', collegeName: 'College', about: 'About' }[field]}
                {field === 'about'
                  ? <textarea className="input-field" rows={3} maxLength={600} value={editForm.about} onChange={e => setEditForm({ ...editForm, about: e.target.value })} />
                  : <input className="input-field" type={field === 'avatar' ? 'url' : 'text'} value={editForm[field]} onChange={e => setEditForm({ ...editForm, [field]: e.target.value })} />}
              </label>)}
            </div>}

            {isEditing ? (
              <div className="flex gap-2 mb-6">
                <button 
                  onClick={handleSaveProfile}
                  disabled={isSaving}
                  className="flex-1 py-2 bg-[var(--brand-green)] hover:bg-green-600 text-white rounded-xl text-xs font-black transition-colors disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
                <button 
                  onClick={() => {
                    setIsEditing(false);
                    setEditForm(profileFields(user));
                  }}
                  className="px-4 py-2 bg-[var(--bg-sub)] hover:bg-[var(--border)] text-[var(--text-main)] rounded-xl text-xs font-black transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button onClick={() => setIsEditing(true)} className="w-full flex items-center justify-center gap-2 py-2 bg-[var(--bg-sub)] hover:bg-[var(--border)] text-[var(--text-main)] rounded-xl text-xs font-black transition-colors mb-6 border border-[var(--border)]">
                <FiEdit2 size={12} /> Edit Profile
              </button>
            )}

            <dl className="space-y-4 mb-6 text-sm">
              <div><dt className="font-bold">College</dt><dd className="text-[var(--text-muted)] break-words">{user.profile?.collegeName || 'Add your college'}</dd></div>
              <div><dt className="font-bold">About</dt><dd className="text-[var(--text-muted)] whitespace-pre-wrap break-words">{user.profile?.about || 'Introduce yourself'}</dd></div>
            </dl>

            <div className="border-t border-[var(--border)] pt-4">
              <h3 className="text-xs font-black text-[var(--text-main)] uppercase tracking-widest mb-3">Community Stats</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2 text-[var(--text-muted)] font-semibold"><FiEye /> Views</div>
                  <div className="font-black text-[var(--text-main)]">{user.xp ? Math.floor(user.xp * 1.5) : 0}</div>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2 text-[var(--text-muted)] font-semibold"><FiStar /> Reputation</div>
                  <div className="font-black text-[var(--text-main)]">{user.xp || 0}</div>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2 text-[var(--text-muted)] font-semibold"><FiActivity /> Streak</div>
                  <div className="font-black text-[var(--text-main)]">{user.dailyStreak || 0} Days</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Stats & Progress */}
        <div className="w-full lg:w-2/3 flex flex-col gap-6">
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Domain Completion Ring */}
            <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
              <h2 className="text-sm font-black text-[var(--text-main)] mb-6">Domain Completion</h2>
              <div className="flex items-center justify-between">
                
                {/* Progress Ring */}
                <div className="relative w-28 h-28 shrink-0">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="56" cy="56" r="48" fill="none" stroke="var(--bg-sub)" strokeWidth="6" />
                    <circle cx="56" cy="56" r="48" fill="none" stroke="var(--primary)" strokeWidth="6" strokeDasharray="301.59" strokeDashoffset={301.59 - ((user.overallProgress || 0) / 100 * 301.59)} />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-black text-[var(--text-main)] leading-none">{user.overallProgress || 0}%</span>
                    <span className="text-[9px] text-[var(--text-light)] font-bold uppercase mt-1">Completed</span>
                  </div>
                </div>

                <div className="flex-1 ml-6 space-y-4">
                  <div>
                    <div className="flex justify-between items-end mb-1">
                      <span className="text-xs font-bold text-[var(--primary)]">Learned</span>
                      <span className="text-xs font-black text-[var(--text-main)]">{user.overallProgress || 0}%</span>
                    </div>
                    <div className="h-1.5 bg-[var(--bg-sub)] rounded-full overflow-hidden">
                      <div className="h-full bg-[var(--primary)]" style={{ width: `${user.overallProgress || 0}%` }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between items-end mb-1">
                      <span className="text-xs font-bold text-[var(--text-muted)]">Remaining</span>
                      <span className="text-xs font-black text-[var(--text-main)]">{100 - (user.overallProgress || 0)}%</span>
                    </div>
                    <div className="h-1.5 bg-[var(--bg-sub)] rounded-full overflow-hidden">
                      <div className="h-full bg-[var(--text-muted)] opacity-50" style={{ width: `${100 - (user.overallProgress || 0)}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Badges Box */}
            <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-sm font-black text-[var(--text-main)]">Badges</h2>
                <span className="text-xs font-bold text-[var(--text-light)]">{totalBadges}</span>
              </div>
              {totalBadges > 0 ? (
                <div className="flex flex-wrap gap-4">
                  {user.earnedBadges?.slice(0, 3).map((b, i) => (
                    <div 
                      key={i} 
                      onClick={() => setSelectedBadge({ ...b.badgeId, earnedAt: b.earnedAt })}
                      className="flex flex-col items-center group cursor-pointer" 
                      title={b.badgeId?.description}
                    >
                      <BadgeVisual badge={b.badgeId} size="sm" />
                      <span className="text-[9px] font-bold text-slate-400 group-hover:text-white transition-colors text-center w-16 truncate mt-1">{b.badgeId?.name}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-[var(--text-light)] opacity-60 mt-4">
                  <div className="text-3xl mb-2 grayscale">🏆</div>
                  <span className="text-xs font-bold">No badges yet</span>
                </div>
              )}
            </div>
          </div>

          {/* Activity Heatmap */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-sm font-black text-[var(--text-main)]">Learning Activity Heatmap</h2>
            </div>
            
            <div className="flex flex-col gap-2">
              {/* Responsive Grid container for the heatmap */}
              <div className="flex gap-1 overflow-x-auto custom-scrollbar pb-2">
                {/* Group days into weeks (7 rows) */}
                {Array.from({ length: 12 }).map((_, weekIdx) => (
                  <div key={weekIdx} className="flex flex-col gap-1 shrink-0">
                    {Array.from({ length: 7 }).map((_, dayIdx) => {
                      const day = heatmapDays[weekIdx * 7 + dayIdx];
                      if (!day) return <div key={dayIdx} className="w-3 h-3 md:w-4 md:h-4"></div>;
                      
                      const bgClass = activeDates.has(day) ? 'bg-green-600' : 'bg-[var(--bg-sub)]';

                      return (
                        <div 
                          key={day} 
                          className={`w-3 h-3 md:w-4 md:h-4 rounded-[2px] md:rounded-sm ${bgClass} transition-colors hover:ring-2 hover:ring-[var(--border)]`}
                          role="img" aria-label={day + (activeDates.has(day) ? ", active" : ", no activity")} title={day + (activeDates.has(day) ? ", active" : ", no activity")}
                        ></div>
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="flex justify-end items-center gap-2 text-[10px] text-[var(--text-light)] font-bold mt-2">
                <span className="w-3 h-3 rounded-sm bg-green-600" />
                Watched a video or submitted a question | Last 84 days (UTC)
              </div>
            </div>
          </div>

        </div>

        {/* Badge Showcase Modal */}
        <AnimatePresence>
          {selectedBadge && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[110] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-slate-950/90 border border-white/5 rounded-3xl p-8 max-w-sm w-full shadow-2xl relative text-center space-y-6 overflow-hidden"
              >
                {/* Outer decorative glowing background */}
                {(() => {
                  const metadata = getBadgeMetadata(selectedBadge);
                  return (
                    <div 
                      className="absolute -inset-10 rounded-full blur-3xl opacity-30 pointer-events-none"
                      style={{
                        background: `radial-gradient(circle, ${metadata.rarity.ringColor} 0%, transparent 65%)`
                      }}
                    />
                  );
                })()}

                <button 
                  onClick={() => setSelectedBadge(null)}
                  className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-slate-900 border border-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer z-20"
                >
                  <FiX />
                </button>

                <div className="flex flex-col items-center gap-2 relative z-10 pt-4">
                  <div className="animate-[bounce_3s_ease-in-out_infinite]">
                    <BadgeVisual badge={selectedBadge} size="lg" locked={!selectedBadge.earnedAt} />
                  </div>
                  
                  {/* Rarity & Category Pill */}
                  {(() => {
                    const metadata = getBadgeMetadata(selectedBadge);
                    return (
                      <div className="flex flex-col items-center gap-1.5 mt-4">
                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest uppercase border ${metadata.rarity.borderClass} ${metadata.rarity.textColor} ${metadata.rarity.badgeBg}`}>
                          ✨ {metadata.rarity.name} Rank
                        </span>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                          Category: {metadata.category}
                        </span>
                      </div>
                    );
                  })()}
                </div>

                <div className="space-y-2 relative z-10">
                  <h3 className="text-xl font-black text-white tracking-tight uppercase">{selectedBadge.name}</h3>
                  <p className="text-slate-300 text-xs font-semibold leading-relaxed max-w-[280px] mx-auto">
                    {selectedBadge.description || 'No description available for this achievement.'}
                  </p>

                  {selectedBadge.unlockCondition && !selectedBadge.earnedAt && (
                    <div className="mt-4 p-3 rounded-xl bg-slate-900/60 border border-white/5 text-[10px] text-slate-400 font-semibold leading-relaxed max-w-[280px] mx-auto">
                      <span className="text-amber-500 font-black uppercase tracking-wider block mb-0.5">Required to Unlock:</span>
                      {selectedBadge.unlockCondition}
                    </div>
                  )}

                  {selectedBadge.earnedAt && (
                    <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest pt-2">
                      Earned on {new Date(selectedBadge.earnedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  )}
                </div>

                <div className="pt-2 relative z-10">
                  <button
                    onClick={() => setSelectedBadge(null)}
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 border border-white/5 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer"
                  >
                    Close Detail View
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Profile;
