import { useState } from 'react';
import Chibi from '../components/Chibi.jsx';
import RealStage from '../components/RealStage.jsx';
import { CATEGORIES, LINES, pick } from '../lib/constants.js';

// Builds a random outfit from your closet, sticking to one vibe when it can.
function styleMe(items) {
  const vibes = [...new Set(items.flatMap((i) => i.tags || []))];
  const vibe = vibes.length && Math.random() < 0.75 ? pick(vibes) : null;
  const pool = (cat) => {
    const all = items.filter((i) => i.category === cat);
    const matching = vibe ? all.filter((i) => i.tags?.includes(vibe)) : [];
    return matching.length ? matching : all;
  };
  const out = [];
  const dresses = pool('dresses');
  const tops = pool('tops');
  const bottoms = pool('bottoms');
  if (dresses.length && (Math.random() < 0.35 || !tops.length || !bottoms.length)) out.push(pick(dresses));
  else {
    if (tops.length) out.push(pick(tops));
    if (bottoms.length) out.push(pick(bottoms));
  }
  const extra = { shoes: 1, outerwear: 0.45, bags: 0.5, accessories: 0.4 };
  for (const [cat, chance] of Object.entries(extra)) {
    const p = pool(cat);
    if (p.length && Math.random() < chance) out.push(pick(p));
  }
  return { out, vibe };
}

export default function DressUp({ items, avatar, wearingIds, setWearingIds, onSaveFit, go, notify }) {
  const [mode, setMode] = useState('character');
  const [cat, setCat] = useState('tops');
  const [line, setLine] = useState(pick(items.length ? LINES.hello : LINES.empty));
  const [mood, setMood] = useState('happy');

  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const wearing = wearingIds.map((id) => byId[id]).filter(Boolean);
  const inCat = items.filter((i) => i.category === cat);

  function react(next) {
    const n = next.length;
    setLine(pick(n === 0 ? LINES.hello : n < 3 ? LINES.few : LINES.full));
    setMood(n >= 3 ? 'wow' : 'happy');
  }

  function toggle(item) {
    let next;
    if (wearingIds.includes(item.id)) {
      next = wearing.filter((i) => i.id !== item.id);
    } else {
      next = wearing.filter((i) => i.category !== item.category);
      if (item.category === 'dresses') next = next.filter((i) => i.category !== 'tops' && i.category !== 'bottoms');
      if (item.category === 'tops' || item.category === 'bottoms') next = next.filter((i) => i.category !== 'dresses');
      next = [...next, item];
    }
    setWearingIds(next.map((i) => i.id));
    react(next);
  }

  function shuffle() {
    if (!items.length) return notify('Add some clothes first!');
    const { out, vibe } = styleMe(items);
    setWearingIds(out.map((i) => i.id));
    setLine(vibe ? `A ${vibe} fit, just for me? 😳` : pick(LINES.full));
    setMood('wow');
  }

  async function save() {
    if (!wearing.length) return notify('Put something on first!');
    const name = prompt('Name this fit', `Fit ${new Date().toLocaleDateString()}`);
    if (name === null) return;
    await onSaveFit(name.trim() || 'Untitled fit', wearingIds);
    setLine(pick(['Saved! I feel so good 🥹', 'Into the lookbook it goes!', 'Satisfaction up! ⬆️']));
    setMood('wow');
  }

  return (
    <div className="screen dress">
      <div className="segmented">
        <button className={mode === 'character' ? 'on' : ''} onClick={() => setMode('character')}>🧸 Character</button>
        <button className={mode === 'real' ? 'on' : ''} onClick={() => setMode('real')}>📷 Realistic</button>
      </div>

      <div className="stage-wrap">
        {mode === 'character' ? (
          <div className="room tall">
            <Chibi avatar={avatar} wearing={wearing} size={150} mood={mood} />
            <div className="speech pixel floating">“{line}”</div>
          </div>
        ) : (
          <RealStage wearing={wearing} />
        )}
      </div>

      <div className="cat-tabs" role="tablist">
        {CATEGORIES.map((c) => {
          const count = items.filter((i) => i.category === c.id).length;
          const worn = wearing.some((i) => i.category === c.id);
          return (
            <button key={c.id} role="tab" className={`cat-tab ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)} aria-label={c.label}>
              <span>{c.emoji}</span>
              <small>{count}</small>
              {worn && <i className="dot" />}
            </button>
          );
        })}
      </div>

      <div className="strip">
        {inCat.map((item) => (
          <button
            key={item.id}
            className={`strip-item ${wearingIds.includes(item.id) ? 'on' : ''}`}
            onClick={() => toggle(item)}
            aria-pressed={wearingIds.includes(item.id)}
          >
            <img src={item.url} alt={item.category} />
          </button>
        ))}
        <button className="strip-item add" onClick={() => go('capture')} aria-label="Add a piece">＋</button>
      </div>

      <div className="row gap">
        <button className="btn" onClick={shuffle}>🎲 Style me</button>
        <button className="btn ghost" onClick={() => { setWearingIds([]); react([]); }}>Clear</button>
        <button className="btn primary grow" onClick={save}>💾 Save fit</button>
      </div>
    </div>
  );
}
