import ForgeCollection, { ForgeMedal } from '../components/ForgeCollection';
import SheetProfileStats from '../components/SheetProfileStats';
import './Profile.css';
import SubmissionCalendar from '../components/SubmissionCalendar';
import GlobalLoader from '../components/GlobalLoader';
import { useState, useEffect } from 'react';

import { useParams } from 'react-router-dom';
import api, { submissionActivityEvent } from '../api/axios';
import { FiEdit2,  FiStar, FiAward, FiActivity, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import BadgeVisual, { getBadgeMetadata } from '../components/BadgeVisual';

const profileFields = user => ({
  username: user.username || '', fullName: user.fullName || '', phone: user.phone || '', avatar: user.avatar || '',
  about: user.profile?.about || '', collegeName: user.profile?.collegeName || ''
});

const ProfileView = ({ username }) => {
  const [brokenPhoto, setBrokenPhoto] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ fullName: '', phone: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState(null);

  useEffect(() => {
    let controller;
    const params = { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone };
    if (!username) params.view = 'profile';
    const path = username ? '/progress/public-profile/' + encodeURIComponent(username) : '/progress/dashboard';
    const load = async () => {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      try {
        const { data } = await api.get(path, { params, signal, skipAuth: Boolean(username) });
        if (!signal.aborted) setData(data.data);
      } catch (err) {
        if (!signal.aborted && err.response?.status !== 404) toast.error('Failed to load profile data');
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    };
    const onStorage = event => { if (event.key === submissionActivityEvent) load(); };
    load();
    window.addEventListener(submissionActivityEvent, load);
    window.addEventListener('storage', onStorage);
    return () => {
      controller.abort();
      window.removeEventListener(submissionActivityEvent, load);
      window.removeEventListener('storage', onStorage);
    };
  }, [username]);

  const startEditing = () => {
    setEditForm(profileFields(data.user));
    setIsEditing(true);
  };

  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);
      const { about, collegeName, username: handle, ...identity } = editForm;
      if (handle || data.user.username) identity.username = handle.trim().toLowerCase();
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

  const { user, submissionCounts = {}, sheetStatuses = {}, totalBadges } = data;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* LEFT COLUMN: User Card */}
        <div className="w-full lg:w-1/4 flex flex-col gap-4">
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
                    {user.publicId && <p className="text-xs font-mono">User ID · {user.publicId}</p>}
                    {user.username && <p className="text-sm text-[var(--text-muted)] font-semibold mb-2">@{user.username}</p>}
                    {user.phone && <p className="text-xs text-[var(--text-muted)] font-semibold mb-2">📞 {user.phone}</p>}
                  </>
                )}
              </div>
            </div>

            {isEditing && <div className="space-y-3 mb-4">
              <label className="block text-sm font-semibold">Public username
                <input className="input-field" value={editForm.username} maxLength={24}
                  placeholder="e.g. om_shivhare" autoCapitalize="none" spellCheck={false}
                  onChange={e => setEditForm({ ...editForm, username: e.target.value.toLowerCase() })} />
                <small className="block text-[var(--text-muted)]">Use 3 to 24 letters, numbers, or underscores. Saving a username publishes your profile at /u/username.</small>
              </label>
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
              !username && <button onClick={startEditing} className="w-full flex items-center justify-center gap-2 py-2 bg-[var(--bg-sub)] hover:bg-[var(--border)] text-[var(--text-main)] rounded-xl text-xs font-black transition-colors mb-6 border border-[var(--border)]">
                <FiEdit2 size={12} /> Edit Profile
              </button>
            )}

            {!isEditing && user.username && <div className="mb-5 space-y-2">
              <a className="block break-all text-sm underline" href={'/u/' + user.username}>/u/{user.username}</a>
              <button type="button" className="text-sm font-semibold" onClick={async () => {
                try {
                  await navigator.clipboard.writeText(new URL('/u/' + user.username, window.location.origin).href);
                  toast.success('Profile link copied');
                } catch { toast.error('Copy the profile link shown above.'); }
              }}>Copy profile link</button>
            </div>}
            {!username && !user.username && !isEditing && <button type="button" className="mb-5 text-sm underline" onClick={startEditing}>Choose a username to share your profile</button>}
            <dl className="space-y-4 mb-6 text-sm">
              <div><dt className="font-bold">College</dt><dd className="text-[var(--text-muted)] break-words">{user.profile?.collegeName || (username ? 'Not listed' : 'Add your college')}</dd></div>
              <div><dt className="font-bold">About</dt><dd className="text-[var(--text-muted)] whitespace-pre-wrap break-words">{user.profile?.about || (username ? 'Not listed' : 'Introduce yourself')}</dd></div>
            </dl>

            <div className="border-t border-[var(--border)] pt-4">
              <h3 className="text-xs font-black text-[var(--text-main)] uppercase tracking-widest mb-3">Community Stats</h3>
              <div className="space-y-4">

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
        <div className="w-full min-w-0 lg:w-3/4 flex flex-col gap-6">
          <div className="profile-practice-summary">
            <SheetProfileStats statuses={sheetStatuses} />
            {/* Badges Box */}
            <div className="practice-card">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-sm font-black text-[var(--text-main)]">Badges</h2>
                <span className="text-xs font-bold text-[var(--text-light)]">{totalBadges}</span>
              </div>
              {totalBadges > 0 ? (
                <div className="flex flex-wrap gap-4">
                  {[...(user.earnedBadges || [])].sort((a,b) => new Date(b.earnedAt) - new Date(a.earnedAt)).slice(0, 3).map((b, i) => (
                    <div 
                      key={i} 
                      onClick={() => setSelectedBadge({ ...b.badgeId, earnedAt: b.earnedAt })}
                      className="flex flex-col items-center group cursor-pointer" 
                      title={b.badgeId?.description}
                    >
<<<<<<< HEAD
                      {b.badgeId?.group ? <ForgeMedal badge={b.badgeId} size={48} /> : <BadgeVisual badge={b.badgeId} size="sm" />}
                      <span className="text-[9px] font-bold text-slate-400 group-hover:text-white transition-colors text-center w-16 truncate mt-1">{b.badgeId?.name}</span>
=======
                      <BadgeVisual badge={b.badgeId} size="sm" />
                      <span className="text-[9px] font-bold text-slate-400 group-hover:text-white transition-colors text-center w-20 break-words leading-tight mt-1">{b.badgeId?.name}</span>
>>>>>>> 041594e65f9fbf310d4d12de9d0eea47bdf21ec6
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-[var(--text-light)] opacity-60 mt-4">
                  <FiAward size={28} className="mb-2" />
                  <span className="text-xs font-bold">No badges yet</span>
                </div>
              )}
            </div>
          </div>
          {data.collection?.length > 0 && <ForgeCollection collection={data.collection} onSelect={setSelectedBadge} />}
          <SubmissionCalendar counts={submissionCounts} />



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
                    {selectedBadge.group ? <ForgeMedal badge={selectedBadge} size={120} locked={!selectedBadge.earnedAt} /> : <BadgeVisual badge={selectedBadge} size="lg" locked={!selectedBadge.earnedAt} />}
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
                          Category: {selectedBadge.group || metadata.category}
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
                      Earned on {new Date(selectedBadge.earnedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', ...(selectedBadge.type === 'streak' && { timeZone: 'UTC' }) })}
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

export default function Profile() {
  const { username } = useParams();
  return <ProfileView key={username ? 'public/' + username : 'owner'} username={username} />;
}
