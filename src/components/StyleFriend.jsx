// Dress a friend's character using THEIR closet (+ the starter pack), then send it to them.
import { useState } from 'react';
import Icon from './Icon.jsx';
import Chibi from './Chibi.jsx';
import { CATEGORIES } from '../lib/constants.js';
import { visibleStarter } from '../lib/builtins.js';
import { db } from '../lib/db.js';

export default function StyleFriend({ friend, items, onDone, notify }) {
  const starter = visibleStarter(friend?.avatar?.unlocked || []);
  const [cat, setCat] = useState('tops');
  const [ids, setIds] = useState([]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const all = [...items, ...starter];
  const byId = Object.fromEntries(all.map((i) => [i.id, i]));
  const wearing = ids.map((id) => byId[id]).filter(Boolean);
  const theirs = items.filter((i) => i.category === cat);
  const extra = starter.filter((i) => i.category === cat);

  function toggle(item) {
    if (ids.includes(item.id)) return setIds(ids.filter((x) => x !== item.id));
    let next = wearing.filter((i) => i.category !== item.category || (['accessories', 'jewelry'].includes(item.category) && i.shape !== item.shape));
    if (item.category === 'dresses') next = next.filter((i) => i.category !== 'tops' && i.category !== 'bottoms');
    if (item.category === 'tops' || item.category === 'bottoms') next = next.filter((i) => i.category !== 'dresses');
    setIds([...next.map((i) => i.id), item.id]);
  }

  return (
    <>
      <p className="muted">Styling <b>@{friend.username}</b> with their own closet{items.length ? '' : ' (empty, so starter pieces only)'}.</p>
      <div className="paint" style={{ minHeight: 330 }}>
        <div className="toolbox">
          {CATEGORIES.filter((c) => c.id !== 'inspo').map((c) => (
            <button key={c.id} className={cat === c.id ? 'on' : ''} onClick={() => setCat(c.id)} aria-label={c.label} title={c.label}>
              <Icon name={c.id} size={26} />
              {wearing.some((i) => i.category === c.id) && <i className="badge" />}
            </button>
          ))}
        </div>
        <div className="picker">
          {theirs.map((i) => <button key={i.id} className={`pick ${ids.includes(i.id) ? 'on' : ''}`} onClick={() => toggle(i)}><img loading="lazy" decoding="async" src={i.url} alt="" /></button>)}
          {extra.length > 0 && <span className="pick-label">Starter</span>}
          {extra.map((i) => <button key={i.id} className={`pick ${ids.includes(i.id) ? 'on' : ''}`} onClick={() => toggle(i)} title={i.name}><img loading="lazy" decoding="async" src={i.url} alt={i.name} /></button>)}
        </div>
        <div className="canvas" style={{ background: 'radial-gradient(circle at 50% 35%,#ffffff,#d6d0ef)' }}>
          <div className="doll-wrap"><Chibi avatar={friend.avatar} wearing={wearing} size={170} /></div>
        </div>
      </div>
      <input className="field" maxLength={140} placeholder="Add a note (e.g. wear this to the party!)" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="row">
        <button className="b" onClick={onDone}>Cancel</button>
        <button className="b pink grow" disabled={!ids.length || busy} onClick={async () => {
          setBusy(true);
          try {
            await db.sendSuggestion(friend.id, ids, note.trim());
            notify(`Sent to @${friend.username} ✦`);
            onDone();
          } catch (e) {
            notify(e.message);
          }
          setBusy(false);
        }}><Icon name="share" size={18} /> Send fit</button>
      </div>
    </>
  );
}
