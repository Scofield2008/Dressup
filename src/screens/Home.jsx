import { useMemo, useState } from 'react';
import Chibi from '../components/Chibi.jsx';
import { LINES, pick } from '../lib/constants.js';

export default function Home({ profile, items, outfits, wearingItems, go }) {
  const avatar = profile.avatar;
  const [line, setLine] = useState(() => pick(items.length ? LINES.hello : LINES.empty));
  const [mood, setMood] = useState('happy');

  const level = 1 + Math.floor(outfits.length / 3);
  const progress = ((outfits.length % 3) / 3) * 100 + 8;

  const favVibe = useMemo(() => {
    const count = {};
    items.forEach((i) => (i.tags || []).forEach((t) => (count[t] = (count[t] || 0) + 1)));
    return Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0];
  }, [items]);

  const favColor = useMemo(() => {
    const count = {};
    items.forEach((i) => i.colorName && (count[i.colorName] = (count[i.colorName] || 0) + 1));
    return Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => c);
  }, [items]);

  const poke = () => {
    const pool = !items.length ? LINES.empty : wearingItems.length >= 3 ? LINES.full : LINES.hello;
    setLine(pick(pool));
    setMood(['happy', 'wow', 'happy', 'meh'][Math.floor(Math.random() * 4)]);
  };

  return (
    <div className="screen home">
      <section className="ds-top">
        <div className="ds-title">
          <span className="star">★</span> {avatar.name || 'Me'}'s data
        </div>
        <div className="ds-row">
          <span className="tag">Satisfaction</span>
        </div>
        <div className="lv">
          <span className="pixel">Lv{String(level).padStart(2, '0')}</span>
          <div className="bar"><div style={{ width: `${Math.min(progress, 100)}%` }} /></div>
        </div>
        <div className="ds-grid">
          <div>
            <span className="tag hot">Favorite vibe</span>
            <div className="field pixel">{favVibe || '???'}</div>
          </div>
          <div>
            <span className="tag">Closet</span>
            <div className="field pixel">{items.length} {items.length === 1 ? "piece" : "pieces"} · {outfits.length} {outfits.length === 1 ? "fit" : "fits"}</div>
          </div>
        </div>
        <span className="tag">Likes</span>
        {[0, 1, 2].map((i) => (
          <div key={i} className="field pixel like">
            <b>{i + 1}</b> {favColor[i] ? `${favColor[i]} pieces` : '???'}
          </div>
        ))}
      </section>

      <section className="ds-bottom">
        <div className="room">
          <button className="chibi-btn" onClick={poke} aria-label="Talk to your character">
            <Chibi avatar={avatar} wearing={wearingItems} size={150} mood={mood} />
          </button>
        </div>
        <div className="speech pixel">“{line}”</div>
      </section>

      <div className="home-actions">
        <button className="btn primary" onClick={() => go('dress')}>👗 Get dressed</button>
        <button className="btn" onClick={() => go('capture')}>📸 Snap a piece</button>
      </div>
    </div>
  );
}
