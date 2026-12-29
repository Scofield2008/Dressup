// Rival Showdown: you vs Roxy Rivet, our own bot rival. She dresses for a theme, the judges score
// you both. She gets sharper every time you beat her (5 levels). Works offline too.
import { useMemo, useState } from 'react';
import Chibi from '../components/Chibi.jsx';
import Icon from '../components/Icon.jsx';
import JudgePanel from '../components/JudgePanel.jsx';
import { earn, questEvent } from '../lib/economy.js';
import { RIVAL, THEMES, judge, rivalLevel, rivalOutfit } from '../lib/judges.js';
import { cheer, fanfare } from '../lib/sfx.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];

export default function Rival({ avatar, wearing, profile, onSaveProfile, notify, go }) {
  const st = profile.avatar?.stats || {};
  const rec = st.rival || { w: 0, l: 0, d: 0 };
  const level = rivalLevel(rec.w);
  const [theme, setTheme] = useState(() => pick(THEMES));
  const [seed, setSeed] = useState(() => Date.now());
  const [rerolls, setRerolls] = useState(2);
  const [phase, setPhase] = useState('intro'); // intro | judging | done
  const [taunt] = useState(() => pick(RIVAL.taunts));
  const roxy = useMemo(() => rivalOutfit(theme, level, seed), [theme, level, seed]);
  const [res, setRes] = useState(null);

  function battle() {
    if (!wearing.length) return notify('Put something on first!');
    setRes({ me: judge(wearing, theme), her: judge(roxy, theme) });
    setPhase('judging');
  }
  async function reveal() {
    const out = res.me.total > res.her.total ? 'w' : res.me.total < res.her.total ? 'l' : 'd';
    setRes((r) => ({ ...r, out }));
    setPhase('done');
    if (out === 'w') { fanfare(); cheer(1.4); earn('rival'); questEvent('rival'); }
    const next = { ...rec, [out]: (rec[out] || 0) + 1 };
    try { await onSaveProfile({ ...profile, avatar: { ...profile.avatar, stats: { ...st, rival: next } } }); } catch (e) { notify(e.message); }
    if (out === 'w' && rivalLevel(next.w) > level) notify(`Roxy is now level ${rivalLevel(next.w)}. She's taking this personally.`);
  }
  function again() {
    setTheme(pick(THEMES));
    setSeed(Date.now());
    setRerolls(2);
    setRes(null);
    setPhase('intro');
  }

  return (
    <>
      <section className="rival-hero">
        <div className="rival-side">
          <Chibi avatar={avatar} wearing={wearing} size={110} emote={res?.out === 'w' ? 'cheer' : res?.out === 'l' ? 'cry' : null} />
          <b>You</b>
        </div>
        <div className="rival-mid">
          <span className="label">Theme</span>
          <b className="rival-theme">{theme.name}</b>
          <span className="rival-vs">VS</span>
          <small className="muted">Level {level} · {rec.w}W {rec.l}L{rec.d ? ` ${rec.d}D` : ''}</small>
        </div>
        <div className="rival-side">
          <Chibi avatar={RIVAL.avatar} wearing={roxy} size={110} emote={res?.out === 'w' ? 'angry' : res?.out === 'l' ? 'flex' : 'fingerguns'} />
          <b>{RIVAL.name}</b>
        </div>
      </section>
      <p className="rival-say">
        <b>Roxy:</b> “{phase === 'done' ? (res.out === 'w' ? pick(RIVAL.lose) : res.out === 'l' ? pick(RIVAL.win) : 'A tie?! The judges need glasses.') : taunt}”
      </p>

      {phase === 'intro' && (
        <>
          <p className="muted">Dress for <b>{theme.name}</b> ({theme.tags.join(', ')}). Three judges score you both out of 10.</p>
          <div className="row">
            <button className="b grow" onClick={() => go('dress')}><Icon name="dress" size={16} /> Change my fit</button>
            <button className="b grow" disabled={!rerolls} onClick={() => { setTheme(pick(THEMES.filter((t) => t !== theme))); setSeed(Date.now()); setRerolls((n) => n - 1); }}>
              <Icon name="dice" size={16} /> New theme ({rerolls})
            </button>
          </div>
          <button className="b pink wide" onClick={battle}><Icon name="vs" size={18} /> Face the judges</button>
        </>
      )}

      {phase !== 'intro' && res && <JudgePanel result={res.me} vs={res.her} vsLabel="Roxy" onDone={phase === 'judging' ? reveal : undefined} />}

      {phase === 'done' && (
        <>
          <div className={`rival-banner ${res.out}`}>
            {res.out === 'w' ? 'You win!' : res.out === 'l' ? 'Roxy wins this round' : "It's a tie!"}
          </div>
          <button className="b go wide" onClick={again}>Rematch</button>
        </>
      )}
    </>
  );
}
