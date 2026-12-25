import { profilePath } from '../utils/profilePath';
import SheetProfileStats from '../components/SheetProfileStats';
import './Profile.css';
import SubmissionCalendar from '../components/SubmissionCalendar';
import GlobalLoader from '../components/GlobalLoader';
import { useState, useEffect } from 'react';

import { useAuth } from '../context/AuthContext';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import api, { submissionActivityEvent } from '../api/axios';
import { FiEdit2, FiStar, FiActivity } from 'react-icons/fi';
import toast from 'react-hot-toast';

const profileFields = user => ({
  username: user.username || '', fullName: user.fullName || '', phone: user.phone || '', avatar: user.avatar || '',
  about: user.profile?.about || '', collegeName: user.profile?.collegeName || ''
});

const ProfileView = ({ username }) => {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [brokenPhoto, setBrokenPhoto] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ fullName: '', phone: '' });
  const [isSaving, setIsSaving] = useState(false);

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
      setUser(prev => prev && ({ ...prev, username: res.data.user.username }));
      navigate(profilePath(res.data.user.username), { replace: true });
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

  const { user, submissionCounts = {}, sheetStatuses = {} } = data;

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
                <small className="block text-[var(--text-muted)]">Use 3 to 24 letters, numbers, or underscores. Saving a username publishes your profile at /profile/username.</small>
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
              <a className="block break-all text-sm underline" href={profilePath(user.username)}>{profilePath(user.username)}</a>
              <button type="button" className="text-sm font-semibold" onClick={async () => {
                try {
                  await navigator.clipboard.writeText(new URL(profilePath(user.username), window.location.origin).href);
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
          <SheetProfileStats statuses={sheetStatuses} />
          <SubmissionCalendar counts={submissionCounts} />
        </div>

      </div>
    </div>
  );
};

export default function Profile() {
  const { username } = useParams();
  const { user } = useAuth();
  if (!username && user?.username) return <Navigate replace to={profilePath(user.username)} />;
  const publicUsername = username && username.toLowerCase() !== user?.username ? username : undefined;
  return <ProfileView key={publicUsername ? 'public/' + publicUsername : 'owner/' + user?._id} username={publicUsername} />;
}
