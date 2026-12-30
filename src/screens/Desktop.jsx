import Season from '../components/Season.jsx';
import Icon from '../components/Icon.jsx';
import Pet from '../components/Pet.jsx';
import { LINES, pick } from '../lib/constants.js';

export const APPS = [
  { id: 'feed', icon: 'globe', label: 'DressUp Net', file: 'dressup.net — Feed' },
  { id: 'challenge', icon: 'crown', label: 'Challenges', file: 'challenge.exe' },
  { id: 'messenger', icon: 'mail', label: 'Messenger', file: 'DressUp Messenger' },
  { id: 'closet', icon: 'closet', label: 'My Closet', file: 'closet.exe' },
  { id: 'snap', icon: 'camera', label: 'Snap', file: 'snap.exe' },
  { id: 'dress', icon: 'dress', label: 'Dress Up', file: 'dressup - untitled' },
  { id: 'fits', icon: 'folder', label: 'My Fits', file: 'C:\\My Fits' },
  { id: 'battle', icon: 'vs', label: 'Fit Battles', file: 'fit_battle.exe' },
  { id: 'carpet', icon: 'carpet', label: 'Red Carpet', file: 'red_carpet.exe' },
  { id: 'mystery', icon: 'gift', label: 'Mystery Box', file: 'mystery_box.exe' },
  { id: 'rush', icon: 'timer', label: 'Style Rush', file: 'style_rush.exe' },
  { id: 'runway', icon: 'runway', label: 'Runway Rhythm', file: 'runway_rhythm.exe' },
  { id: 'jobs', icon: 'jobs', label: 'Jobs', file: 'jobs.exe' },
  { id: 'party', icon: 'party', label: 'Parties', file: 'parties.exe' },
  { id: 'studio', icon: 'palette', label: 'Design Studio', file: 'design_studio.exe' },
  { id: 'quiz', icon: 'dna', label: 'Style DNA', file: 'style_dna.exe' },
  { id: 'icons', icon: 'star', label: 'Icon Collections', file: 'C:\\Icon Collections' },
  { id: 'mall', icon: 'mall', label: 'DressUp Mall', file: 'mall.exe — DressUp Mall' },
  { id: 'room', icon: 'home', label: 'My Room', file: 'C:\\My Room' },
  { id: 'daily', icon: 'coin', label: 'Daily Rewards', file: 'daily_rewards.exe' },
  { id: 'me', icon: 'me', label: 'Character', file: 'character.exe' },
  { id: 'friends', icon: 'friends', label: 'Friends', file: 'friends.exe' },
  { id: 'display', icon: 'monitor', label: 'Display', file: 'Display Properties' },
  { id: 'inbox', icon: 'chat', label: 'Notifications', file: 'Notifications', hidden: true },
  { id: 'rival', icon: 'vs', label: 'Rival Showdown', file: 'rival_showdown.exe', hidden: true },
];

export default function Desktop({ avatar, wearing, items, open, dark, badges = {}, seasonal = true, covered = false }) {
  return (
    <div className={`desktop ${dark ? 'desk-dark' : ''} ${covered ? 'covered' : ''}`}>
      <Season on={seasonal} />
      <div className="desk-icons">
        {APPS.filter((a) => !a.hidden).map((a) => (
          <button key={a.id} className="desk-icon" style={{ position: 'relative' }} onClick={() => open(a.id)}>
            <Icon name={a.icon} size={42} />
            {badges[a.id] > 0 && <i className="desk-badge">{badges[a.id]}</i>}
            <span>{a.label}</span>
          </button>
        ))}
      </div>
      <Pet paused={covered} avatar={avatar} wearing={wearing} greeting={items.length ? pick(LINES.hello) : pick(LINES.empty)} />
    </div>
  );
}
