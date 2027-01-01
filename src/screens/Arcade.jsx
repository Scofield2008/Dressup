// The DressUp Arcade: all the games as cabinets, what's waiting for you today, and the Game of the Day.
import Icon from '../components/Icon.jsx';
import { todayKey } from '../lib/db.js';
import { GAMES, gameOfDay, loadArcade, streakBonus } from '../lib/arcade.js';
import { TYPES } from '../lib/styleDNA.js';
import { rivalLevel } from '../lib/judges.js';

const fmt = (n) => Number(n || 0).toLocaleString();

// one line per game about you: your best, your record, or whether today's go is still waiting
function statusFor(id, st, avatar, badges, today) {
  switch (id) {
    case 'rush': return st.rushBest ? { text: `Best ${fmt(st.rushBest)}` } : { text: 'No score yet', fresh: true };
    case 'runway': return st.runwayBest ? { text: `Best ${fmt(st.runwayBest)}` } : { text: 'No score yet', fresh: true };
    case 'rival': { const r = st.rival || {}; return r.w || r.l || r.d ? { text: `${r.w || 0}W ${r.l || 0}L · Roxy lv ${rivalLevel(r.w || 0)}` } : { text: 'Roxy is waiting', fresh: true }; }
    case 'carpet': return st.lastWalk === today ? { text: 'Walked today ✓', done: true } : { text: 'Your walk is ready', ready: true };
    case 'mystery': return st.lastBox === today ? { text: 'Opened today ✓', done: true } : { text: 'Today’s box is ready', ready: true };
    case 'battle': return badges.battle ? { text: `${badges.battle} waiting for you`, ready: true } : { text: 'Challenge a friend' };
    case 'challenge': return st.challenges ? { text: `${st.challenges} entered` } : { text: 'Enter your first', fresh: true };
    case 'quiz': { const t = avatar.styleType && TYPES[avatar.styleType]; return t ? { text: t.name } : { text: 'Take the quiz', fresh: true }; }
    default: return { text: '' };
  }
}

export default function Arcade({ me, avatar, badges = {}, go }) {
  const st = avatar.stats || {};
  const today = todayKey();
  const daily = gameOfDay();
  const arc = loadArcade(me.id);
  const ready = GAMES.filter((g) => statusFor(g.id, st, avatar, badges, today).ready);
  const nextBonus = streakBonus(arc.streak + 1);

  return (
    <div className="arcade">
      <div className="arc-marquee" aria-label="DressUp Arcade">
        <span className="arc-bulbs a" aria-hidden="true" />
        <span className="arc-bulbs b" aria-hidden="true" />
        <small>DRESSUP</small>
        <b>ARCADE</b>
        <span className="arc-fame"><Icon name="star" size={14} /> {fmt(st.fame)} fame</span>
      </div>

      <button className={`arc-gotd ${arc.playedToday ? 'done' : ''}`} style={{ '--c1': daily.c1, '--c2': daily.c2 }} onClick={() => go(daily.id)}>
        <span className="arc-tag">★ GAME OF THE DAY ★</span>
        <span className="arc-gotd-body">
          <span className="arc-screen big"><Icon name={daily.icon} size={52} /></span>
          <span className="arc-gotd-text">
            <b>{daily.name}</b>
            <small>{daily.tag}</small>
            <span className="arc-streak">
              <span className={`arc-flame ${arc.streak ? 'lit' : ''}`} aria-hidden="true">🔥</span>
              {arc.playedToday
                ? `${arc.streak}-day streak · done today ✓`
                : arc.streak ? `${arc.streak}-day streak · play for +${nextBonus} fame` : `Play today: +${nextBonus} fame`}
            </span>
          </span>
        </span>
        <span className="arc-play">{arc.playedToday ? 'Play again ›' : 'PLAY ›'}</span>
      </button>

      {ready.length > 0 && (
        <div className="arc-ready" role="list" aria-label="Waiting for you today">
          <span className="label">Waiting for you</span>
          {ready.map((g) => (
            <button key={g.id} role="listitem" className="arc-chip" style={{ '--c1': g.c1 }} onClick={() => go(g.id)}>
              <Icon name={g.icon} size={16} /> {g.name}
            </button>
          ))}
        </div>
      )}

      <div className="arc-grid">
        {GAMES.map((g) => {
          const s = statusFor(g.id, st, avatar, badges, today);
          return (
            <button key={g.id} className={`arc-cab ${s.ready ? 'ready' : ''} ${g.id === daily.id ? 'daily' : ''}`} style={{ '--c1': g.c1, '--c2': g.c2 }} onClick={() => go(g.id)}>
              {s.ready && <span className="arc-sticker">READY</span>}
              {g.id === daily.id && <span className="arc-sticker daily">TODAY</span>}
              <span className="arc-screen"><Icon name={g.icon} size={36} /></span>
              <b>{g.name}</b>
              <small className="arc-desc">{g.tag}</small>
              <span className={`arc-stat ${s.done ? 'done' : ''}`}>{s.text}</span>
            </button>
          );
        })}
      </div>
      {arc.best > 1 && <p className="muted arc-best">Longest streak: {arc.best} days</p>}
    </div>
  );
}
