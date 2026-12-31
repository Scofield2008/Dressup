// Your character wanders around the desktop like a Y2K desktop pet.
import { useEffect, useRef, useState } from 'react';
import Chibi from './Chibi.jsx';
import { LINES, pick } from '../lib/constants.js';
import { EMOTE_IDS } from './Chibi.jsx';

const SIZE = 104;
// keep the speech bubble on screen when the pet is near an edge (the bubble is up to 200px wide)
const bubbleShift = (x, w) => {
  const c = x + SIZE / 2, half = 104, pad = 8;
  if (c - half < pad) return pad - (c - half);
  if (c + half > w - pad) return (w - pad) - (c + half);
  return 0;
};

export default function Pet({ avatar, wearing, greeting, paused = false, hint = null }) {
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const zone = useRef(null);
  const [x, setX] = useState(null);
  const [left, setLeft] = useState(false);
  const [walking, setWalking] = useState(false);
  const [act, setAct] = useState({ a: null, k: 0 });
  const [mood, setMood] = useState('idle');
  const [say, setSay] = useState(greeting);
  const [hearts, setHearts] = useState([]);
  const timers = useRef([]);

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  // a new person's next step: say it now, and again every so often while the desktop is showing
  const hintRef = useRef(hint);
  hintRef.current = hint;
  useEffect(() => {
    if (!hint || paused) return undefined;
    setSay(hint.text);
    const again = setInterval(() => { if (!pausedRef.current && hintRef.current) setSay(hintRef.current.text); }, 25000);
    const quiet = setTimeout(() => setSay(null), 9000);
    return () => { clearInterval(again); clearTimeout(quiet); };
  }, [hint?.key, paused]); // eslint-disable-line react-hooks/exhaustive-deps
  const width = () => zone.current?.parentElement?.clientWidth || 360;

  useEffect(() => {
    setX(Math.round(width() / 2 - SIZE / 2));
    later(() => setSay(null), 4200);
    let alive = true;
    const tick = () => {
      if (!alive) return;
      if (pausedRef.current) return later(tick, 4000); // hidden behind a window: no need to wander
      const w = width();
      if (Math.random() < 0.6) {
        setX((cur) => {
          const target = Math.round(10 + Math.random() * Math.max(0, w - SIZE - 20));
          setLeft(target < cur);
          setWalking(true);
          later(() => setWalking(false), 3000);
          return target;
        });
      } else {
        setAct((p) => ({ a: pick(['wave', 'jump', 'dance', 'groove', 'pose', 'sleep', 'heart', 'confused', 'zanku', 'shaku', 'disco', 'robot', 'twirl']), k: p.k + 1 }));
        later(() => setAct((p) => ({ ...p, a: null })), 2600);
      }
      later(tick, 5000 + Math.random() * 5000);
    };
    later(tick, 3500);
    return () => {
      alive = false;
      timers.current.forEach(clearTimeout);
    };
  }, []);

  const poke = () => {
    if (hintRef.current) {
      setAct((p) => ({ a: 'jump', k: p.k + 1 }));
      const go = hintRef.current.go;
      later(go, 350);
      return;
    }
    setAct((p) => ({ a: pick(EMOTE_IDS.filter((e) => e !== 'sleep' && e !== 'cry' && e !== 'angry')), k: p.k + 1 }));
    later(() => setAct((p) => ({ ...p, a: null })), 2600);
    setSay(pick(wearing.length >= 3 ? [...LINES.poke, ...LINES.full] : LINES.poke));
    const burst = Array.from({ length: 5 }, (_, i) => ({ id: Date.now() + i, dx: `${(Math.random() - 0.5) * 80}px`, d: Math.random() * 0.3 }));
    setHearts(burst);
    later(() => setMood('idle'), 1600);
    later(() => setSay(null), 3200);
    later(() => setHearts([]), 1400);
  };

  if (x === null) return <div className="pet-zone" ref={zone} />;
  return (
    <div className="pet-zone" ref={zone}>
      <button className={`pet ${left ? 'face-left' : ''}`} style={{ '--pet-x': `${x}px` }} onClick={poke} aria-label={hint ? hint.text : `Play with ${avatar.name}`}>
        {say && <div className="balloon" style={{ '--bx': `${bubbleShift(x, width())}px` }}>{say}</div>}
        <div className="hearts">
          {hearts.map((h) => (
            <i key={h.id} style={{ '--dx': h.dx, animationDelay: `${h.d}s` }}>
              <svg width="18" height="16" viewBox="0 0 16 14"><path d="M8 13 C2 9 0 6 0 3.6 C0 1.6 1.6 0 3.6 0 C5.4 0 6.6 1 8 2.6 C9.4 1 10.6 0 12.4 0 C14.4 0 16 1.6 16 3.6 C16 6 14 9 8 13Z" fill="#ff5c93" stroke="#2b2238" strokeWidth="1" /></svg>
            </i>
          ))}
        </div>
        <div className="flip">
          <Chibi avatar={avatar} wearing={wearing} size={SIZE} walking={walking} emote={act.a} actionKey={act.k} mood={mood} />
        </div>
      </button>
    </div>
  );
}
