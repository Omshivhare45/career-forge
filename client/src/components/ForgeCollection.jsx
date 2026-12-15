import { useState } from 'react';
import { Flame, Trophy, Medal, Crown, Braces, LockKeyhole } from 'lucide-react';

const symbols = { entry: Medal, solve: Trophy, sweep: Crown };
const colors = { Contests: '#fbbf24', Streaks: '#fb773e', DSA: '#38bdf8' };

export function ForgeMedal({ badge, size = 76, locked }) {
  const Icon = symbols[badge.key] || (badge.group === 'Streaks' ? Flame : Braces);
  const color = colors[badge.group];
  return <svg width={size} height={size} viewBox="0 0 100 110" aria-hidden="true"
    style={{ filter: locked ? 'grayscale(1) opacity(.6)' : 'drop-shadow(0 4px 4px #0004)' }}>
    <path d="M50 3 94 25V73L50 106 6 73V25Z" fill="#101827" stroke={color} strokeWidth="4" />
    <path d="M50 10 87 29V69L50 97 13 69V29Z" fill={color} fillOpacity=".14" stroke={color} />
    <text x="50" y="29" fill={color} textAnchor="middle" fontSize="12" fontWeight="900">CF</text>
    <Icon x="31" y="33" size={38} color={color} />
    <text x="50" y="84" fill="white" textAnchor="middle" fontSize="12" fontWeight="800">
      {badge.group === 'Streaks' ? badge.goal + 'D' : badge.group === 'DSA' ? badge.key.split('-')[1] : 'CUP'}
    </text>
  </svg>;
}

export default function ForgeCollection({ collection, onSelect }) {
  const [group, setGroup] = useState('Contests');
  return <section className="practice-card">
    <h2 className="font-black">CareerForge badges</h2>
    <div className="my-4 flex flex-wrap gap-2">
      {Object.keys(colors).map(name => {
        const items = collection.filter(b => b.badgeId.group === name);
        return <button key={name} type="button" aria-pressed={group === name} onClick={() => setGroup(name)}
          className="rounded-full border border-[var(--border)] px-3 py-2 text-xs font-bold aria-pressed:bg-orange-400 aria-pressed:text-black">
          {name} {items.filter(b => b.earnedAt).length}/{items.length}
        </button>;
      })}
    </div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {collection.filter(b => b.badgeId.group === group).map(({ badgeId: badge, earnedAt }) =>
        <button key={badge.key} type="button" onClick={() => onSelect({ ...badge, earnedAt })}
          className="flex flex-col items-center gap-2 rounded-xl border border-[var(--border)] p-3 text-center hover:border-orange-400">
          <ForgeMedal badge={badge} locked={!earnedAt} />
          <strong className="text-sm">{badge.name}</strong>
          <span className="mt-auto flex items-center gap-1 text-xs">
            {earnedAt ? 'Earned' : <><LockKeyhole size={12} /> {badge.value}/{badge.goal}</>}
          </span>
        </button>)}
    </div>
  </section>;
}
