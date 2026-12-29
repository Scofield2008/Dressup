// Style Rush: a random brief, 45 seconds, build the best fit you can.
import { useEffect, useMemo, useRef, useState } from 'react';
import { earn, questEvent } from '../lib/economy.js';
import Icon from '../components/Icon.jsx';
import Chibi from '../components/Chibi.jsx';

const BRIEFS = [
  { text: 'Owambe in 45 seconds — the aunties are watching!', tags: ['afro drip', 'formal'] },
  { text: 'First day at a new job. Look sharp.', tags: ['career', 'formal'] },
  { text: 'Surprise date night. Go!', tags: ['going out', 'soft', 'luxe'] },
  { text: 'Running late for a lecture. Comfy but cute.', tags: ['casual', 'street', 'cozy'] },
  { text: 'Front row at fashion week.', tags: ['luxe', 'going out'] },
  { text: 'Game day at the stadium.', tags: ['sporty', 'street'] },
  { text: '2003 house party. Y2K or go home.', tags: ['y2k', 'going out'] },
  { text: 'Black tie gala. Red carpet ready.', tags: ['formal', 'luxe'] },
  { text: 'Cosy movie night at a friend\'s.', tags: ['cozy', 'casual'] },
  { text: 'Thrift-store treasure hunt.', tags: ['vintage', 'street'] },
  { text: 'Music video shoot in Lagos.', tags: ['afro drip', 'going out'] },
  { text: 'Costume party — be anyone!', tags: ['costume'] },
];
const SLOTS = [
  { id: 'top', label: 'Top', cats: ['tops', 'dresses'] },
  { id: 'bottom', label: 'Bottom', cats: ['bottoms'] },
  { id: 'outerwear', label: 'Layer', cats: ['outerwear'] },
  { id: 'shoes', label: 'Shoes', cats: ['shoes'] },
  { id: 'extra', label: 'Extra', cats: ['accessories', 'bags'] },
  { id: 'jewelry', label: 'Bling', cats: ['jewelry'] },
  { id: 'costume', label: 'Costume', cats: ['costumes'] },
];
const NEUTRAL = new Set(['black', 'white', 'grey', 'cream', 'beige', 'denim', 'navy', 'brown', 'light blue']);
const TIME = 45;

export function scoreFit(fit, brief, secondsLeft) {
  const items = Object.values(fit).filter(Boolean);
  const notes = [];
  const costume = fit.costume;
  const dress = fit.top?.category === 'dresses';
  let complete = 0;
  if (costume) complete = 40;
  else {
    if (fit.top) complete += dress ? 25 : 15;
    if (fit.bottom || dress) complete += dress ? 0 : 10;
    if (fit.shoes) complete += 15;
  }
  if (complete < 40) notes.push('Missing a key piece');
  const tagged = items.filter((i) => (i.tags || []).some((t) => brief.tags.includes(t)) || (brief.tags.includes('costume') && i.category === 'costumes'));
  const vibe = items.length ? Math.round((tagged.length / items.length) * 30) : 0;
  if (vibe >= 20) notes.push('Nailed the brief');
  const pops = new Set(items.filter((i) => i.colorName && !NEUTRAL.has(i.colorName)).map((i) => i.colorName));
  const colour = items.length ? (pops.size <= 2 ? 10 : pops.size === 3 ? 5 : 0) : 0;
  if (pops.size > 3) notes.push('Colours are fighting');
  const extras = (fit.extra ? 5 : 0) + (fit.jewelry ? 5 : 0);
  const speed = items.length ? Math.round((secondsLeft / TIME) * 10) : 0;
  return { total: Math.min(100, complete + vibe + colour + extras + speed), parts: { complete, vibe, colour, extras, speed }, notes };
}

function grade(n) {
  if (n >= 90) return ['S', 'ICONIC!', 'cheer'];
  if (n >= 75) return ['A', 'Serving!', 'pose'];
  if (n >= 60) return ['B', 'Cute!', 'wave'];
  if (n >= 40) return ['C', 'Getting there', 'shy'];
  return ['D', 'Fashion emergency', 'laugh'];
}

export default function StyleRush({ profile, items, onSaveProfile, notify }) {
  const st = profile.avatar.stats || {};
  const [phase, setPhase] = useState('ready'); // ready | play | done
  const [brief, setBrief] = useState(BRIEFS[0]);
  const [left, setLeft] = useState(TIME);
  const [fit, setFit] = useState({});
  const [slot, setSlot] = useState('top');
  const [result, setResult] = useState(null);
  const leftRef = useRef(TIME);

  useEffect(() => {
    if (phase !== 'play') return undefined;
    const t = setInterval(() => {
      leftRef.current -= 1;
      setLeft(leftRef.current);
      if (leftRef.current <= 0) clearInterval(t);
    }, 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => {
    if (phase === 'play' && left <= 0) finish();
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const choices = useMemo(() => {
    const s = SLOTS.find((x) => x.id === slot);
    const list = items.filter((i) => s.cats.includes(i.category));
    // shuffle so every round feels different, keep it to a quick-pick size
    return list.map((i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).slice(0, 24).map((x) => x[1]);
  }, [slot, items, brief]); // eslint-disable-line react-hooks/exhaustive-deps

  function start() {
    setBrief(BRIEFS[Math.floor(Math.random() * BRIEFS.length)]);
    setFit({});
    setSlot('top');
    leftRef.current = TIME;
    setLeft(TIME);
    setResult(null);
    setPhase('play');
  }

  async function finish() {
    if (phase !== 'play') return;
    const r = scoreFit(fit, brief, Math.max(0, leftRef.current));
    setResult(r);
    setPhase('done');
    earn('rush', null, r.total);
    questEvent('rush', { score: r.total });
    const best = Math.max(st.rushBest || 0, r.total);
    try {
      await onSaveProfile({ ...profile, avatar: { ...profile.avatar, stats: { ...st, rushBest: best, rushPlays: (st.rushPlays || 0) + 1 } } });
      if (r.total > (st.rushBest || 0) && st.rushPlays) notify(`New personal best: ${r.total}!`);
    } catch (e) {
      notify(e.message);
    }
  }

  function wear(item) {
    setFit((f) => {
      const next = { ...f, [slot]: f[slot]?.id === item.id ? null : item };
      if (slot === 'costume' && next.costume) return { costume: next.costume };
      if (slot !== 'costume') next.costume = null;
      if (slot === 'top' && item.category === 'dresses') next.bottom = null;
      if (slot === 'bottom' && next.top?.category === 'dresses') next.top = null;
      return next;
    });
  }

  const wearing = Object.values(fit).filter(Boolean);

  if (phase === 'ready') {
    return (
      <section className="challenge-hero">
        <Icon name="timer" size={44} />
        <div>
          <span className="label">Style Rush</span>
          <h3>45 seconds. One brief. Go!</h3>
          <p>You get a random brief. Build a fit fast. You're scored on the full look, the vibe, colours, extras and speed.</p>
          <span className="muted">Best score: {st.rushBest || 0} · Played {st.rushPlays || 0}×</span>
          <div className="row" style={{ marginTop: 8 }}><button className="b pink" onClick={start}><Icon name="timer" size={18} /> Start</button></div>
        </div>
      </section>
    );
  }

  if (phase === 'done' && result) {
    const [g, line, emote] = grade(result.total);
    return (
      <div className="rush-done">
        <Chibi avatar={profile.avatar} wearing={wearing} size={150} emote={emote} />
        <div>
          <span className="rush-grade">{g}</span>
          <h3 className="label" style={{ fontSize: 26 }}>{result.total}/100 · {line}</h3>
          <p className="muted">{brief.text}</p>
          <ul className="rush-parts">
            <li>Full look <b>{result.parts.complete}/40</b></li>
            <li>On the brief <b>{result.parts.vibe}/30</b></li>
            <li>Colours <b>{result.parts.colour}/10</b></li>
            <li>Extras <b>{result.parts.extras}/10</b></li>
            <li>Speed <b>{result.parts.speed}/10</b></li>
          </ul>
          {result.notes.length > 0 && <p>{result.notes.join(' · ')}</p>}
          <p className="muted">Best: {Math.max(st.rushBest || 0, result.total)}</p>
          <button className="b pink" onClick={start}>Play again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="rush">
      <div className="rush-top">
        <b className="grow">{brief.text}</b>
        <span className={`rush-clock ${left <= 10 ? 'hurry' : ''}`}><Icon name="timer" size={18} /> {left}s</span>
      </div>
      <div className="rush-bar"><i style={{ width: `${(left / TIME) * 100}%` }} /></div>
      <div className="rush-body">
        <Chibi avatar={profile.avatar} wearing={wearing} size={130} />
        <div className="grow" style={{ minWidth: 0 }}>
          <div className="row tabs-row">
            {SLOTS.map((s) => (
              <button key={s.id} className={`b sm ${slot === s.id ? 'on' : ''}`} onClick={() => setSlot(s.id)}>{s.label}{fit[s.id] ? ' ✓' : ''}</button>
            ))}
          </div>
          <div className="rush-picks">
            {choices.length === 0 && <span className="muted">Nothing here — skip it!</span>}
            {choices.map((i) => (
              <button key={i.id} className={`rush-pick ${fit[slot]?.id === i.id ? 'on' : ''}`} onClick={() => wear(i)} title={i.name}>
                <img loading="lazy" decoding="async" src={i.url} alt={i.name} />
              </button>
            ))}
          </div>
        </div>
      </div>
      <button className="b go" onClick={finish}>Done — rate my fit!</button>
    </div>
  );
}
