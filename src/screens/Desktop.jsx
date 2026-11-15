import Icon from '../components/Icon.jsx';
import Pet from '../components/Pet.jsx';
import { LINES, pick } from '../lib/constants.js';

export const APPS = [
  { id: 'closet', icon: 'closet', label: 'My Closet', file: 'closet.exe' },
  { id: 'snap', icon: 'camera', label: 'Snap', file: 'snap.exe' },
  { id: 'dress', icon: 'dress', label: 'Dress Up', file: 'dressup - untitled' },
  { id: 'fits', icon: 'folder', label: 'My Fits', file: 'C:\\My Fits' },
  { id: 'me', icon: 'me', label: 'Character', file: 'character.exe' },
  { id: 'friends', icon: 'friends', label: 'Friends', file: 'friends.exe' },
  { id: 'display', icon: 'monitor', label: 'Display', file: 'Display Properties' },
];

export default function Desktop({ avatar, wearing, items, open, dark }) {
  return (
    <div className={`desktop ${dark ? 'desk-dark' : ''}`}>
      <div className="desk-icons">
        {APPS.map((a) => (
          <button key={a.id} className="desk-icon" onClick={() => open(a.id)}>
            <Icon name={a.icon} size={42} />
            <span>{a.label}</span>
          </button>
        ))}
      </div>
      <Pet avatar={avatar} wearing={wearing} greeting={items.length ? pick(LINES.hello) : pick(LINES.empty)} />
    </div>
  );
}
