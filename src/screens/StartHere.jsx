// A short checklist for new people: six things that show what DressUp is about.
// A step is ticked once you've opened that app; when all are done the desktop icon goes away.
import Icon from '../components/Icon.jsx';

export const GUIDE = [
  { id: 'dress', icon: 'dress', title: 'Get dressed', text: 'Tap pieces to put them on, then tap Save to keep the fit.' },
  { id: 'snap', icon: 'camera', title: 'Snap your own clothes', text: 'Take a photo of a real piece. The background is cut out on your phone and it joins your closet.' },
  { id: 'friends', icon: 'friends', title: 'Add a friend', text: 'Search their exact @username, or share yours so they can add you.' },
  { id: 'jobs', icon: 'jobs', title: 'Do a styling job', text: 'Dress a client for their situation and earn coins.' },
  { id: 'party', icon: 'party', title: 'Go to a party', text: 'Join a friend’s party or host your own. Best dressed gets a crown.' },
  { id: 'studio', icon: 'palette', title: 'Design a piece', text: 'Make your own clothes, wear them, and sell them to friends.' },
];

const KEY = 'dresup.seen';
export const loadSeen = (uid) => { try { return new Set(JSON.parse(localStorage.getItem(`${KEY}:${uid}`)) || []); } catch { return new Set(); } };
export const saveSeen = (set, uid) => { try { if (uid) localStorage.setItem(`${KEY}:${uid}`, JSON.stringify([...set])); } catch { /* private mode */ } };
export const guideLeft = (seen) => GUIDE.filter((g) => !seen.has(g.id)).length;

export default function StartHere({ seen, open, me, onSkip }) {
  const left = guideLeft(seen);
  return (
    <div className="start-here">
      <div className="start-here-head">
        <Icon name="sparkle" size={40} />
        <div>
          <b className="label" style={{ fontSize: 18 }}>{left ? `Welcome${me?.username ? `, @${me.username}` : ''}!` : 'All done ✦'}</b>
          <p className="muted" style={{ margin: 0 }}>{left ? `${GUIDE.length - left} of ${GUIDE.length} done. Tap a step to try it.` : 'You’ve tried everything. The Games and My Stuff folders have even more.'}</p>
        </div>
      </div>
      <div className="guide-bar" aria-hidden="true"><i style={{ width: `${((GUIDE.length - left) / GUIDE.length) * 100}%` }} /></div>
      <ol className="guide-steps">
        {GUIDE.map((g) => {
          const done = seen.has(g.id);
          return (
            <li key={g.id} className={done ? 'done' : ''}>
              <button className="guide-step" onClick={() => open(g.id)}>
                <Icon name={done ? 'check' : g.icon} size={30} />
                <span><b>{g.title}</b><small>{g.text}</small></span>
                <Icon name="back" size={14} className="flip" />
              </button>
            </li>
          );
        })}
      </ol>
      {left > 0 && <button className="b sm" onClick={onSkip}>Hide this guide</button>}
    </div>
  );
}
