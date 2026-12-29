// Daily Mystery Box: one free box a day with a rare piece you can't get anywhere else.
import { useState } from 'react';
import { questEvent } from '../lib/economy.js';
import Icon from '../components/Icon.jsx';
import Chibi from '../components/Chibi.jsx';
import { RARE_POOL } from '../lib/builtins.js';
import { todayKey } from '../lib/db.js';

export default function MysteryBox({ profile, onSaveProfile, onWear, notify }) {
  const st = profile.avatar.stats || {};
  const unlocked = profile.avatar.unlocked || [];
  const pool = RARE_POOL();
  const openedToday = st.lastBox === todayKey();
  const [phase, setPhase] = useState('idle'); // idle | shaking | reveal
  const [prize, setPrize] = useState(null);

  async function open() {
    setPhase('shaking');
    const left = pool.filter((p) => !unlocked.includes(p.id));
    const legendary = left.filter((p) => p.rare === 'legendary');
    const rare = left.filter((p) => p.rare !== 'legendary');
    let pick = null;
    if (left.length) {
      const wantLegend = legendary.length && (Math.random() < 0.2 || !rare.length);
      const from = wantLegend ? legendary : rare;
      pick = from[Math.floor(Math.random() * from.length)];
    }
    await new Promise((r) => setTimeout(r, 1300));
    setPrize(pick);
    setPhase('reveal');
    const avatar = {
      ...profile.avatar,
      unlocked: pick ? [...unlocked, pick.id] : unlocked,
      stats: { ...st, boxes: (st.boxes || 0) + 1, lastBox: todayKey() },
    };
    try {
      await onSaveProfile({ ...profile, avatar });
      questEvent('box');
    } catch (e) {
      notify(e.message);
    }
  }

  const hours = 24 - new Date().getHours();
  return (
    <>
      <section className="challenge-hero">
        <Icon name="gift" size={44} />
        <div>
          <span className="label">Daily Mystery Box</span>
          <h3>{pool.length - unlocked.length} rare pieces left</h3>
          <p>One free box every day. Rare and legendary pieces only drop from here.</p>
          <span className="muted">Collected {unlocked.length}/{pool.length}</span>
        </div>
      </section>

      <div className="box-stage">
        {phase === 'reveal' ? (
          prize ? (
            <div className={`prize ${prize.rare}`}>
              <span className="rarity">{prize.rare === 'legendary' ? '★ LEGENDARY ★' : 'RARE'}</span>
              <img loading="lazy" decoding="async" src={prize.url} alt={prize.name} />
              <b>{prize.name}</b>
              <Chibi avatar={profile.avatar} wearing={[prize]} size={90} emote="cheer" />
              <button className="b pink" onClick={() => onWear(prize)}><Icon name="dress" size={18} /> Wear it now</button>
            </div>
          ) : (
            <p className="muted">You've collected every rare piece. Legend! New ones drop with updates.</p>
          )
        ) : (
          <button className={`mystery ${phase === 'shaking' ? 'shake' : ''}`} disabled={openedToday || phase !== 'idle'} onClick={open} aria-label="Open the mystery box">
            <Icon name="gift" size={120} />
            <span>{openedToday ? `Come back in ~${hours}h` : phase === 'shaking' ? '…' : 'Tap to open!'}</span>
          </button>
        )}
      </div>

      {unlocked.length > 0 && (
        <div className="files">
          {pool.filter((p) => unlocked.includes(p.id)).map((p) => (
            <button key={p.id} className="file" onClick={() => onWear(p)}>
              <div className="thumb"><img loading="lazy" decoding="async" src={p.url} alt="" /></div>
              <span>{p.rare === 'legendary' ? '★ ' : ''}{p.name}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
