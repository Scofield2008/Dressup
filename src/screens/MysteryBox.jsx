// Daily Mystery Box: one free box a day with a rare piece you can't get anywhere else.
import { useEffect, useState } from 'react';
import { questEvent } from '../lib/economy.js';
import Icon from '../components/Icon.jsx';
import Chibi from '../components/Chibi.jsx';
import { RARE_POOL } from '../lib/builtins.js';
import { db, isCloud, todayKey } from '../lib/db.js';

export default function MysteryBox({ profile, unlocked: unlockedProp, refreshOwned, onSaveProfile, onWear, notify }) {
  const st = profile.avatar.stats || {};
  const unlocked = unlockedProp || profile.avatar.unlocked || [];
  const pool = RARE_POOL();
  const [serverOpened, setServerOpened] = useState(null); // online: did the server record a box today?
  useEffect(() => { if (isCloud) db.boxOpenedToday().then(setServerOpened).catch(() => setServerOpened(false)); }, []);
  const openedToday = isCloud ? serverOpened !== false : st.lastBox === todayKey();
  const [phase, setPhase] = useState('idle'); // idle | shaking | reveal
  const [prize, setPrize] = useState(null);

  async function open() {
    setPhase('shaking');
    let pick = null;
    try {
      if (isCloud) {
        const [r] = await Promise.all([db.openBox(), new Promise((ok) => setTimeout(ok, 1300))]);
        pick = r?.item ? pool.find((p) => p.id === r.item) || null : null;
        setServerOpened(true);
        await refreshOwned?.();
      } else {
        const left = pool.filter((p) => !unlocked.includes(p.id));
        const legendary = left.filter((p) => p.rare === 'legendary');
        const rare = left.filter((p) => p.rare !== 'legendary');
        if (left.length) {
          const wantLegend = legendary.length && (Math.random() < 0.2 || !rare.length);
          const from = wantLegend ? legendary : rare;
          pick = from[Math.floor(Math.random() * from.length)];
        }
        await new Promise((r) => setTimeout(r, 1300));
      }
    } catch (e) {
      notify(e.message);
      setPhase('idle');
      if (isCloud) setServerOpened(true);
      return;
    }
    setPrize(pick);
    setPhase('reveal');
    // stats only (counts for badges); online the prize itself is already stored by the server
    const avatar = {
      ...profile.avatar,
      unlocked: isCloud ? profile.avatar.unlocked || [] : pick ? [...unlocked, pick.id] : unlocked,
      stats: { ...st, boxes: (st.boxes || 0) + 1, lastBox: todayKey() },
    };
    try {
      await onSaveProfile({ ...profile, avatar });
      questEvent('box');
    } catch (e) {
      notify(e.message);
    }
  }

  // boxes reset at midnight UTC (1am in Lagos)
  const now = new Date();
  const hours = Math.max(1, Math.ceil((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - now.getTime()) / 36e5));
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
          <button className={`mystery ${phase === 'shaking' ? 'shake' : ''}`} disabled={openedToday || phase !== 'idle' || (isCloud && serverOpened === null)} onClick={open} aria-label="Open the mystery box">
            <Icon name="gift" size={120} />
            <span>{isCloud && serverOpened === null ? 'Checking…' : openedToday ? `Come back in ~${hours}h` : phase === 'shaking' ? '…' : 'Tap to open!'}</span>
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
