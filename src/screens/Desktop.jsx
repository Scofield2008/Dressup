import Season from '../components/Season.jsx';
import Icon from '../components/Icon.jsx';
import Pet from '../components/Pet.jsx';
import { LINES, pick } from '../lib/constants.js';

export const APPS = [
  { id: 'feed', icon: 'globe', label: 'DressUp Net', file: 'dressup.net — Feed' },
  { id: 'challenge', icon: 'crown', label: 'Challenges', file: 'challenge.exe', folder: 'games' },
  { id: 'messenger', icon: 'mail', label: 'Messenger', file: 'DressUp Messenger' },
  { id: 'closet', icon: 'closet', label: 'My Closet', file: 'closet.exe' },
  { id: 'snap', icon: 'camera', label: 'Snap', file: 'snap.exe', folder: 'stuff' },
  { id: 'dress', icon: 'dress', label: 'Dress Up', file: 'dressup - untitled' },
  { id: 'fits', icon: 'folder', label: 'My Fits', file: 'C:\\My Fits', folder: 'stuff' },
  { id: 'battle', icon: 'vs', label: 'Fit Battles', file: 'fit_battle.exe', folder: 'games' },
  { id: 'carpet', icon: 'carpet', label: 'Red Carpet', file: 'red_carpet.exe', folder: 'games' },
  { id: 'mystery', icon: 'gift', label: 'Mystery Box', file: 'mystery_box.exe', folder: 'games' },
  { id: 'rush', icon: 'timer', label: 'Style Rush', file: 'style_rush.exe', folder: 'games' },
  { id: 'runway', icon: 'runway', label: 'Runway Rhythm', file: 'runway_rhythm.exe', folder: 'games' },
  { id: 'jobs', icon: 'jobs', label: 'Jobs', file: 'jobs.exe' },
  { id: 'party', icon: 'party', label: 'Parties', file: 'parties.exe' },
  { id: 'studio', icon: 'palette', label: 'Design Studio', file: 'design_studio.exe' },
  { id: 'quiz', icon: 'dna', label: 'Style DNA', file: 'style_dna.exe', folder: 'games' },
  { id: 'icons', icon: 'star', label: 'Icon Collections', file: 'C:\\Icon Collections', folder: 'stuff' },
  { id: 'mall', icon: 'mall', label: 'DressUp Mall', file: 'mall.exe — DressUp Mall' },
  { id: 'room', icon: 'home', label: 'My Room', file: 'C:\\My Room', folder: 'stuff' },
  { id: 'daily', icon: 'coin', label: 'Daily Rewards', file: 'daily_rewards.exe', folder: 'stuff' },
  { id: 'me', icon: 'me', label: 'Character', file: 'character.exe', folder: 'stuff' },
  { id: 'friends', icon: 'friends', label: 'Friends', file: 'friends.exe' },
  { id: 'display', icon: 'monitor', label: 'Display', file: 'Display Properties', folder: 'stuff' },
  { id: 'games', icon: 'games', label: 'Arcade', file: 'arcade.exe', isFolder: true },
  { id: 'stuff', icon: 'folder', label: 'My Stuff', file: 'C:\\My Stuff', isFolder: true },
  { id: 'start', icon: 'sparkle', label: 'Start Here', file: 'start_here.txt', guide: true },
  { id: 'inbox', icon: 'chat', label: 'Notifications', file: 'Notifications', hidden: true },
  { id: 'rival', icon: 'vs', label: 'Rival Showdown', file: 'rival_showdown.exe', hidden: true },
];

// The phone screen only fits about 12 icons, so games and personal stuff live in two folders.
// Display → Desktop can show everything flat instead.
export const FOLDERS = { games: 'Arcade', stuff: 'My Stuff' };
export const desktopApps = (flat, guideLeft) => APPS.filter((a) => !a.hidden && (a.guide ? guideLeft > 0 : flat ? !a.isFolder : !a.folder)).sort((x, y) => (y.guide ? 1 : 0) - (x.guide ? 1 : 0));
const badgeFor = (a, badges) => (a.isFolder ? APPS.filter((x) => x.folder === a.id).reduce((n, x) => n + (badges[x.id] || 0), 0) : badges[a.id] || 0);

export function FolderView({ folder, open, badges = {} }) {
  return (
    <div className="folder-view">
      {APPS.filter((a) => a.folder === folder && !a.hidden).map((a) => (
        <button key={a.id} className="desk-icon folder-icon" style={{ position: 'relative' }} onClick={() => open(a.id)}>
          <Icon name={a.icon} size={42} />
          {badges[a.id] > 0 && <i className="desk-badge">{badges[a.id]}</i>}
          <span>{a.label}</span>
        </button>
      ))}
    </div>
  );
}

export default function Desktop({ avatar, wearing, items, open, dark, badges = {}, seasonal = true, covered = false, flat = false, guideLeft = 0, hint = null }) {
  return (
    <div className={`desktop ${dark ? 'desk-dark' : ''} ${covered ? 'covered' : ''}`}>
      <Season on={seasonal} />
      <div className="desk-icons">
        {desktopApps(flat, guideLeft).map((a) => (
          <button key={a.id} className="desk-icon" style={{ position: 'relative' }} onClick={() => open(a.id)}>
            <Icon name={a.icon} size={42} />
            {(a.guide ? guideLeft : badgeFor(a, badges)) > 0 && <i className="desk-badge">{a.guide ? guideLeft : badgeFor(a, badges)}</i>}
            <span>{a.label}</span>
          </button>
        ))}
      </div>
      <Pet paused={covered} avatar={avatar} wearing={wearing} hint={hint} greeting={items.length ? pick(LINES.hello) : pick(LINES.empty)} />
    </div>
  );
}
