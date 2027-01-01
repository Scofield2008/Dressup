// My Room: wallpaper, a floor and furniture you drag into place, with your character in it.
// Friends can visit (read only). Saving goes through the database, which only accepts decor you own.
import { useEffect, useRef, useState } from 'react';
import Chibi from '../components/Chibi.jsx';
import Icon from '../components/Icon.jsx';
import { Tabs } from '../components/Win.jsx';
import { DEFAULT_ROOM, DECOR, ROOM_H, ROOM_W, WALL_H, decorById, placeLimits, placeNew } from '../lib/decor.jsx';
import { COIN, questEvent } from '../lib/economy.js';
import { db } from '../lib/db.js';
import { DecorThumb } from './Mall.jsx';
import { DANCES } from '../lib/constants.js';
import { LIFE, clockLine, dayPart, windowLine } from '../lib/roomLife.js';
import { applySettings, loadSettings, subscribeMusic } from '../lib/music.js';
import { tap as tapSound } from '../lib/sfx.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ME = '__me';

// where an item may sit (as % of the room): wall pieces on the wall, floor pieces on the floor
const limits = placeLimits;
// floor pieces get a little smaller further back, so the room has depth
const depth = (d, y) => (d.place === 'floor' ? 0.78 + 0.22 * clamp(((y / 100) * ROOM_H - WALL_H) / (ROOM_H - WALL_H), 0, 1) : 1);

const FLOOR = { place: 'floor' };
const MIN_Y = ((WALL_H + 20) / ROOM_H) * 100; // the back of the floor, as % of the room
const DOOR = { x: 5, y: 96 };

// where a piece is on screen (room units), for glows and little effects drawn on top of everything
const at = (x, lx, ly) => {
  const s = depth(x.d, x.y);
  return [(x.x / 100) * ROOM_W + (lx - x.d.w / 2) * s * (x.f ? -1 : 1), (x.y / 100) * ROOM_H + (ly - x.d.h) * s, s];
};

// a character standing in the room: walks with a smooth move (the phone slides it, nothing is redrawn)
function Actor({ a, edit, selected, onDown, onTap }) {
  const s = depth(FLOOR, a.y);
  const X = (a.x / 100) * ROOM_W, Y = (a.y / 100) * ROOM_H;
  return (
    <g className={`room-actor ${edit ? 'room-grab' : 'room-tap'}`} data-actor={a.key} style={{ transform: `translate(${X}px, ${Y}px) scale(${s})`, transition: a.dur ? `transform ${a.dur}s linear` : 'none' }} onPointerDown={onDown} onClick={onTap}>
      <g transform={`translate(-34 -98)${a.face === 'l' ? ' translate(68 0) scale(-1 1)' : ''}`}>
        {selected && <rect x="-2" y="-2" width="72" height="104" rx="6" className="room-sel" />}
        <Chibi avatar={a.avatar} wearing={a.wearing} size={68} still={!a.walking && !a.emote && !a.action} walking={a.walking} emote={a.emote} action={a.action} actionKey={a.k || 0} className="blinky" />
      </g>
    </g>
  );
}

function Say({ x, y, text }) {
  const w = Math.min(170, [...text].length * 5.3 + 14);
  const bx = clamp(x - w / 2, 3, ROOM_W - w - 3);
  const tx = clamp(x, bx + 8, bx + w - 8);
  return (
    <g className="room-say" pointerEvents="none">
      <rect x={bx} y={y - 19} width={w} height={16} rx="6" />
      <path d={`M${tx - 4} ${y - 3.5} L${tx} ${y + 2} L${tx + 4} ${y - 3.5}`} />
      <text x={bx + w / 2} y={y - 10.5}>{text}</text>
    </g>
  );
}

export function RoomView({ room, edit = false, selected, onSelect, onMove, svgRef, actors = [], life = {}, onFloor, onItem, onActor }) {
  const wall = decorById[room.wall] || decorById[DEFAULT_ROOM.wall];
  const floor = decorById[room.floor] || decorById[DEFAULT_ROOM.floor];
  const drag = useRef(null);
  const part = life.part || 'day';
  const items = (room.items || []).map((it, i) => ({ ...it, i, d: decorById[it.id] })).filter((x) => x.d);
  const order = (x) => (x.d.place === 'ceiling' ? 3 : x.d.place === 'wall' ? 0 : x.d.flat ? 1 : 2);
  const sorted = [...items].sort((a, b) => order(a) - order(b) || (order(a) === 2 ? a.y - b.y : a.i - b.i));
  const lit = (x) => LIFE[x.id]?.t === 'light' && (part !== 'day') !== !!life.flipped?.has(x.i);

  const toRoom = (e) => {
    const pt = svgRef.current.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svgRef.current.getScreenCTM().inverse());
    return { x: (p.x / ROOM_W) * 100, y: (p.y / ROOM_H) * 100 };
  };
  const down = (e, key, pos) => {
    if (!edit) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const p = toRoom(e);
    drag.current = { key, dx: pos.x - p.x, dy: pos.y - p.y };
    onSelect(key);
  };
  const move = (e) => {
    if (!drag.current) return;
    const p = toRoom(e);
    onMove(drag.current.key, p.x + drag.current.dx, p.y + drag.current.dy);
  };
  const up = () => { drag.current = null; };

  // characters stand among the floor pieces by depth (further back = drawn first)
  const people = [...actors].sort((a, b) => a.y - b.y);
  const actorNode = (a) => (
    <Actor key={`actor-${a.key}`} a={a} edit={edit} selected={selected === a.key}
      onDown={(e) => down(e, a.key, a)}
      onTap={(e) => { if (edit) return; e.stopPropagation(); onActor?.(a); }} />
  );
  const nodes = [];
  let p = 0;
  for (const x of sorted) {
    while (p < people.length && ((order(x) === 2 && x.y > people[p].y) || order(x) === 3)) nodes.push(actorNode(people[p++]));
    const s = depth(x.d, x.y);
    const px = (x.x / 100) * ROOM_W, py = (x.y / 100) * ROOM_H;
    const L = LIFE[x.id];
    nodes.push(
      <g key={`${x.id}-${x.i}`} data-id={x.id} transform={`translate(${px} ${py}) scale(${x.f ? -s : s} ${s}) translate(${-x.d.w / 2} ${-x.d.h})`}
        onPointerDown={(e) => down(e, x.i, x)}
        onClick={(e) => { if (edit || !onItem) return; e.stopPropagation(); onItem(x); }}
        className={edit ? 'room-grab' : L ? 'room-tap' : ''}>
        {selected === x.i && <rect x="-3" y="-3" width={x.d.w + 6} height={x.d.h + 6} rx="5" className="room-sel" />}
        {x.d.draw()}
        {x.id === 'decor-window' && part !== 'day' && (
          <g pointerEvents="none">
            <rect x="15" y="5" width="40" height="60" fill={part === 'night' ? '#232a63' : '#ffae7a'} opacity={part === 'night' ? 0.92 : 0.6} />
            {part === 'night' && <><circle cx="45" cy="18" r="5" fill="#fff6c8" /><circle cx="47.5" cy="16.5" r="4" fill="#232a63" /><circle cx="24" cy="14" r="1" fill="#fff" /><circle cx="30" cy="48" r="1" fill="#fff" /><circle cx="48" cy="40" r="1" fill="#fff" /></>}
            <path d="M35 5 V65 M15 35 H55" stroke="#35263a" strokeWidth="3" />
          </g>
        )}
        {L?.t === 'screen' && life.screens?.has(x.i) && <rect className="room-screen" x={L.screen[0]} y={L.screen[1]} width={L.screen[2]} height={L.screen[3]} rx="3" pointerEvents="none" />}
      </g>,
    );
  }
  while (p < people.length) nodes.push(actorNode(people[p++]));

  const disco = items.find((x) => x.id === 'decor-disco');
  const discoAt = disco && at(disco, disco.d.w / 2, 42);
  return (
    <svg ref={svgRef} className={`room ${edit ? 'editing' : ''}`} viewBox={`0 0 ${ROOM_W} ${ROOM_H}`} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onPointerDown={() => edit && onSelect(null)}
      onClick={(e) => { if (edit || !onFloor) return; onFloor(toRoom(e)); }}
      role="img" aria-label="Room">
      <defs>
        <radialGradient id="room-glow"><stop offset="0" stopColor="#fff4c2" stopOpacity=".95" /><stop offset=".45" stopColor="#ffd778" stopOpacity=".45" /><stop offset="1" stopColor="#ffd778" stopOpacity="0" /></radialGradient>
        <radialGradient id="room-glow-b"><stop offset="0" stopColor="#d4f1ff" stopOpacity=".9" /><stop offset="1" stopColor="#8fd3ff" stopOpacity="0" /></radialGradient>
      </defs>
      <g>{wall.draw()}</g>
      <g transform={`translate(0 ${WALL_H})`}>{floor.draw()}</g>
      <path d={`M0 ${WALL_H} H${ROOM_W}`} stroke="#35263a" strokeWidth="3" />
      <rect x="0" y={WALL_H - 6} width={ROOM_W} height="6" fill="#fff" opacity=".55" />
      {nodes}

      <g pointerEvents="none">
        {!edit && part !== 'day' && <rect width={ROOM_W} height={ROOM_H} fill={part === 'night' ? '#1d1646' : '#ff8a4a'} opacity={part === 'night' ? (life.party ? 0.5 : 0.42) : 0.14} style={{ mixBlendMode: 'multiply' }} className="room-tint" />}
        {!edit && items.filter(lit).map((x) => LIFE[x.id].lights.map(([lx, ly, r], k) => {
          const [gx, gy, s] = at(x, lx, ly);
          return <circle key={`${x.i}-${k}`} className="room-glow" cx={gx} cy={gy} r={r * s} fill="url(#room-glow)" opacity={part === 'day' ? 0.55 : 0.95} style={{ mixBlendMode: 'screen' }} />;
        }))}
        {!edit && items.filter((x) => LIFE[x.id]?.t === 'screen' && life.screens?.has(x.i)).map((x) => {
          const [sx, sy, sw, sh] = LIFE[x.id].screen;
          const [gx, gy, s] = at(x, sx + sw / 2, sy + sh / 2);
          return <circle key={`tv${x.i}`} cx={gx} cy={gy} r={34 * s} fill="url(#room-glow-b)" style={{ mixBlendMode: 'screen' }} />;
        })}
        {!edit && life.party && discoAt && (
          <g className="room-party" style={{ transformOrigin: `${discoAt[0]}px ${discoAt[1]}px`, transformBox: 'view-box' }}>
            {[['#ff5cc8', 70, 0], ['#5fe0ff', 110, 60], ['#ffe066', 90, 130], ['#9be36a', 130, 190], ['#c9a2ff', 80, 250], ['#ff8a4a', 120, 310]].map(([c, d, ang]) => (
              <circle key={ang} cx={discoAt[0] + d * Math.cos((ang * Math.PI) / 180)} cy={discoAt[1] + d * Math.sin((ang * Math.PI) / 180) * 0.8} r="24" fill={c} opacity={part === 'night' ? 0.55 : 0.32} style={{ mixBlendMode: part === 'night' ? 'screen' : 'normal' }} />
            ))}
          </g>
        )}
        {!edit && life.music && items.filter((x) => LIFE[x.id]?.t === 'music').map((x) => {
          const [nx, ny] = at(x, ...LIFE[x.id].at);
          return ['♪', '♫', '♪'].map((n, k) => <text key={`n${x.i}-${k}`} className="room-note" x={nx + (k - 1) * 9} y={ny} style={{ animationDelay: `${k * 0.6}s` }}>{n}</text>);
        })}
        {!edit && life.fx && (() => {
          const x = items.find((it) => it.i === life.fx.i);
          if (!x) return null;
          if (life.fx.kind === 'bubbles') {
            return [10, 24, 40, 56, 66].map((bx, k) => { const [cx, cy, s] = at(x, bx, 38); return <circle key={`${life.fx.k}-${k}`} className="room-rise" cx={cx} cy={cy} r={(1.6 + (k % 3)) * s} fill="#fff" stroke="#5fb8e0" strokeWidth=".8" style={{ animationDelay: `${k * 0.18}s` }} />; });
          }
          const [hx, hy] = at(x, ...(LIFE[x.id].at || [x.d.w / 2, 4]));
          return [-10, 0, 10].map((dx, k) => <text key={`${life.fx.k}-${k}`} className="room-rise room-heart" x={hx + dx} y={hy} style={{ animationDelay: `${k * 0.2}s` }}>♥</text>);
        })()}
        {!edit && people.filter((a) => a.say).map((a) => {
          const s = depth(FLOOR, a.y);
          return <Say key={`say-${a.key}-${a.sayK}`} x={(a.x / 100) * ROOM_W} y={(a.y / 100) * ROOM_H - 92 * s} text={a.say} />;
        })}
      </g>
    </svg>
  );
}

export default function Room({ me, avatar, wearing, owned, visit, clearVisit, go, notify, setStatus }) {
  const [room, setRoom] = useState(null);
  const [saved, setSaved] = useState(null);
  const [edit, setEdit] = useState(false);
  const [sel, setSel] = useState(null);
  const [tab, setTab] = useState('item');
  const [busy, setBusy] = useState(false);
  const svgRef = useRef(null);
  // living in the room: who's walking where, which lights and screens are on, the disco, little effects
  const [walker, setWalker] = useState(null); // you (or you, visiting a friend)
  const [host, setHost] = useState(null); // the friend whose room you're visiting
  const [flipped, setFlipped] = useState(() => new Set());
  const [screens, setScreens] = useState(() => new Set());
  const [party, setParty] = useState(false);
  const [fx, setFx] = useState(null);
  const [music, setMusic] = useState(() => !!loadSettings().on);
  const [part, setPart] = useState(dayPart);
  const [hint, setHint] = useState(() => !localStorage.getItem('dresup.roomHint'));
  const walkerRef = useRef(null);
  walkerRef.current = walker;
  const timers = useRef({});
  const later = (name, fn, ms) => { clearTimeout(timers.current[name]); timers.current[name] = setTimeout(fn, ms); };
  const mine = new Set(owned);
  const have = (d) => d.price === 0 || mine.has(d.id);

  useEffect(() => {
    setRoom(null);
    (visit ? db.room(visit.id) : db.room()).then((r) => {
      const v = r && typeof r === 'object' ? { ...DEFAULT_ROOM, ...r } : DEFAULT_ROOM;
      setRoom(v);
      setSaved(JSON.stringify(v));
    }).catch((e) => { notify(e.message); setRoom(DEFAULT_ROOM); });
  }, [visit?.id]);
  useEffect(() => subscribeMusic((m) => setMusic(!!m.on)), []);
  useEffect(() => { const t = setInterval(() => setPart(dayPart()), 60000); return () => clearInterval(t); }, []);
  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);
  // put the people in once the room has loaded: you in your room, or you at your friend's door
  useEffect(() => {
    if (!room) return;
    setFlipped(new Set()); setScreens(new Set()); setParty(false); setFx(null);
    const spot = room.me || { x: 56, y: 92 };
    if (visit) {
      setHost({ key: 'host', avatar: visit.avatar, wearing: visit.wearingItems || [], ...spot, face: 'l', k: 0 });
      setWalker({ key: ME, avatar, wearing, ...DOOR, face: 'r', k: 0 });
      later('enter', () => {
        walkTo(clamp(spot.x - 22, 14, 80), clamp(spot.y, MIN_Y, 99), () => say(ME, 'Hiii!'));
        later('hostwave', () => setHost((h) => h && { ...h, face: 'l', emote: 'wave', k: h.k + 1, say: 'Welcome in ✦', sayK: (h.sayK || 0) + 1 }), 900);
        later('hostcalm', () => setHost((h) => h && { ...h, emote: null, say: null }), 3600);
      }, 350);
    } else {
      setHost(null);
      setWalker({ key: ME, avatar, wearing, ...spot, face: 'r', k: 0 });
    }
  }, [room === null, visit?.id]);

  useEffect(() => {
    setStatus(visit ? `@${visit.username}'s room` : edit ? 'Drag things around. Tap one for more options.' : `${room?.items?.length || 0} things in your room`);
  }, [visit, edit, room, setStatus]);

  if (!room) return <p className="muted">Opening the door…</p>;
  const dirty = JSON.stringify(room) !== saved;
  // things you bought that aren't out yet (bought before auto-placing, or the room was full)
  const inRoom = new Set([room.wall, room.floor, ...room.items.map((it) => it.id)]);
  const waiting = visit ? [] : DECOR.filter((d) => d.price > 0 && mine.has(d.id) && !inRoom.has(d.id) && d.kind !== 'wall' && d.kind !== 'floor');
  async function unpack() {
    let next = room; let n = 0;
    for (const d of waiting) { const r = placeNew(next, d); if (!r) break; next = r; n++; }
    if (!n) return notify('Your room is full (40 things max). Take something out in Decorate first.');
    setBusy(true);
    try {
      const clean = { wall: next.wall, floor: next.floor, me: next.me, items: next.items.map(({ id, x, y, f }) => (f ? { id, x, y, f: true } : { id, x, y })) };
      await db.saveRoom(clean);
      setRoom(next); setSaved(JSON.stringify(next));
      notify(n === waiting.length ? `Unpacked ✦ ${n === 1 ? 'It\'s' : 'They\'re'} in your room. Tap Decorate to move ${n === 1 ? 'it' : 'them'}.` : `Unpacked ${n}. Your room is full now.`);
    } catch (e) { notify(e.message); }
    setBusy(false);
  }

  const moveTo = (key, x, y) => setRoom((r) => {
    if (key === ME) return { ...r, me: { x: clamp(x, 6, 94), y: clamp(y, ((WALL_H + 20) / ROOM_H) * 100, 99) } };
    const items = r.items.map((it, i) => {
      if (i !== key) return it;
      const d = decorById[it.id];
      const lim = limits(d);
      return { ...it, x: Math.round(clamp(x, 4, 96) * 10) / 10, y: Math.round(clamp(y, lim.y0, lim.y1) * 10) / 10 };
    });
    return { ...r, items };
  });
  const add = (d) => {
    if (d.kind === 'wall') return setRoom((r) => ({ ...r, wall: d.id }));
    if (d.kind === 'floor') return setRoom((r) => ({ ...r, floor: d.id }));
    if (room.items.length >= 40) return notify('Your room is full (40 things max)');
    const lim = limits(d);
    setRoom((r) => ({ ...r, items: [...r.items, { id: d.id, x: 50, y: Math.round(((lim.y0 + lim.y1) / 2) * 10) / 10 }] }));
    setSel(room.items.length);
  };
  const selItem = typeof sel === 'number' ? room.items[sel] : null;
  const patchSel = (fn) => setRoom((r) => ({ ...r, items: fn([...r.items]) }));

  async function save() {
    setBusy(true);
    try {
      const clean = { wall: room.wall, floor: room.floor, me: room.me, items: room.items.map(({ id, x, y, f }) => (f ? { id, x, y, f: true } : { id, x, y })) };
      await db.saveRoom(clean);
      setSaved(JSON.stringify(room));
      setEdit(false);
      setWalker((w) => w && { ...w, ...(room.me || {}), dur: 0, walking: false });
      setSel(null);
      questEvent('room');
      notify('Room saved ✦');
    } catch (e) {
      notify(e.message);
    }
    setBusy(false);
  }

  // ── walking and tapping things ──
  function say(who, text) {
    const set = who === 'host' ? setHost : setWalker;
    set((a) => a && { ...a, say: text, sayK: (a.sayK || 0) + 1 });
    later(`say-${who}`, () => set((a) => a && { ...a, say: null }), 2800);
  }
  function emote(e, hold = false) {
    setWalker((a) => a && { ...a, emote: e, action: null, k: (a.k || 0) + 1 });
    if (!hold) later('emote', () => setWalker((a) => a && { ...a, emote: null }), 2600);
  }
  function walkTo(x, y, then) {
    const w = walkerRef.current;
    if (!w) return;
    clearTimeout(timers.current.emote); clearTimeout(timers.current.arrive);
    const dx = ((x - w.x) / 100) * ROOM_W, dy = ((y - w.y) / 100) * ROOM_H;
    const dist = Math.hypot(dx, dy);
    if (dist < 5) { setWalker((a) => ({ ...a, emote: null, action: null })); then?.(); return; }
    const dur = Math.min(2.4, Math.max(0.35, dist / 95));
    setWalker((a) => ({ ...a, x, y, face: dx < -1 ? 'l' : dx > 1 ? 'r' : a.face, walking: true, dur, emote: null, action: null, say: null }));
    later('arrive', () => { setWalker((a) => ({ ...a, walking: false, dur: 0 })); then?.(); }, dur * 1000 + 30);
  }
  function seen() {
    if (!hint) return;
    setHint(false);
    localStorage.setItem('dresup.roomHint', '1');
  }
  function floorTap(pt) {
    if (!walker) return;
    seen();
    walkTo(clamp(pt.x, 6, 94), clamp(pt.y, MIN_Y, 99));
  }
  function spotFor(x) {
    const d = x.d;
    if (d.place !== 'floor') return { x: clamp(x.x, 8, 92), y: 84 };
    if (LIFE[x.id]?.t === 'rest' || d.flat) return { x: clamp(x.x, 6, 94), y: clamp(x.y + (d.flat ? 0 : 1.5), MIN_Y, 99) };
    const half = (d.w / ROOM_W) * 50 * depth(d, x.y);
    const side = x.x > 50 ? -1 : 1;
    return { x: clamp(x.x + side * (half + 5), 6, 94), y: clamp(x.y + 2, MIN_Y, 99) };
  }
  function itemTap(x) {
    if (!walker) return;
    seen();
    const L = LIFE[x.id];
    const to = spotFor(x);
    walkTo(to.x, to.y, () => {
      setWalker((a) => ({ ...a, face: x.x < a.x - 1 ? 'l' : x.x > a.x + 1 ? 'r' : a.face }));
      if (!L) return;
      tapSound();
      if (L.t === 'light') {
        const on = !((part !== 'day') !== flipped.has(x.i));
        setFlipped((f) => { const n = new Set(f); if (n.has(x.i)) n.delete(x.i); else n.add(x.i); return n; });
        say(ME, on ? L.say : 'Lights off');
      } else if (L.t === 'music') {
        const on = !loadSettings().on;
        applySettings({ ...loadSettings(), on });
        if (on) { emote(L.emote || 'groove'); say(ME, L.say); } else say(ME, 'Shh…');
      } else if (L.t === 'screen') {
        const on = !screens.has(x.i);
        setScreens((f) => { const n = new Set(f); if (on) n.add(x.i); else n.delete(x.i); return n; });
        if (on) { emote(L.emote || 'chill'); say(ME, L.say); } else say(ME, 'Screen off');
      } else if (L.t === 'party') {
        const on = !party;
        setParty(on);
        if (on) { if (!loadSettings().on) applySettings({ ...loadSettings(), on: true }); emote('disco', true); say(ME, L.say); } else { emote(null); say(ME, 'Party’s over'); }
      } else if (L.t === 'fx') {
        setFx((f) => ({ i: x.i, kind: L.fx, k: (f?.k || 0) + 1 }));
        emote(L.emote); say(ME, L.say);
      } else if (L.t === 'rest') {
        emote(L.emote, true); say(ME, L.say);
      } else if (L.t === 'dress') {
        emote(L.emote); say(ME, visit ? 'Nice collection!' : L.say);
        if (!visit) later('dress', () => go('dress'), 1300);
      } else if (L.t === 'window') {
        say(ME, windowLine(part));
      } else if (L.t === 'clock') {
        say(ME, clockLine());
      } else {
        emote(L.emote); say(ME, L.say);
      }
    });
  }
  function actorTap(a) {
    seen();
    if (a.key === 'host') {
      setHost((h) => ({ ...h, emote: 'heart', k: h.k + 1 }));
      say('host', 'Thanks for visiting!');
      later('hostcalm', () => setHost((h) => h && { ...h, emote: null }), 2600);
      return;
    }
    const moves = ['wave', 'jump', 'heart', 'spin'];
    emote(moves[((a.k || 0) + 1) % moves.length]);
    say(ME, ['Hi!', 'Wheee', '💗', 'Ta-da!'][((a.k || 0) + 1) % moves.length]);
  }
  function danceNext() {
    seen();
    setWalker((a) => {
      if (!a) return a;
      const i = a.action ? (DANCES.findIndex(([d]) => d === a.action) + 1) % DANCES.length : 0;
      return { ...a, emote: null, action: DANCES[i][0], k: (a.k || 0) + 1, walking: false };
    });
    clearTimeout(timers.current.emote);
  }
  const actors = edit
    ? [{ key: ME, avatar, wearing, ...(room.me || { x: 56, y: 92 }), face: 'r' }]
    : [host, walker && { ...walker, avatar, wearing }].filter(Boolean);
  const life = { part, flipped, screens, party, fx, music };

  const shelf = DECOR.filter((d) => d.kind === tab);
  return (
    <>
      {visit && (
        <div className="row room-visit">
          <span className="grow">Visiting <b>@{visit.username}</b></span>
          <button className="b sm" onClick={clearVisit}><Icon name="back" size={14} /> My room</button>
        </div>
      )}
      <div className="room-wrap">
        <RoomView room={room} edit={edit} selected={sel} onSelect={setSel} onMove={moveTo} svgRef={svgRef} actors={actors} life={life} onFloor={floorTap} onItem={itemTap} onActor={actorTap} />
      </div>
      {!edit && hint && <p className="room-hint"><Icon name="info" size={14} /> Tap the floor to walk. Tap things to use them.</p>}

      {!visit && !edit && waiting.length > 0 && (
        <div className="delivery">
          <span className="delivery-box" aria-hidden="true">📦</span>
          <span className="grow"><b>Delivery!</b> {waiting.length === 1 ? `Your ${waiting[0].name.toLowerCase()} is` : `${waiting.length} things you bought are`} waiting to go in your room.</span>
          <button className="b sm pink" disabled={busy} onClick={unpack}>Unpack</button>
        </div>
      )}
      {!visit && !edit && (
        <div className="row">
          <button className="b pink grow" onClick={() => setEdit(true)}><Icon name="palette" size={18} /> Decorate</button>
          <button className="b grow" onClick={() => go('mall')}><Icon name="mall" size={18} /> Shop decor</button>
        </div>
      )}
      {!edit && (
        <div className="row">
          <button className="b grow dance-btn" onClick={danceNext}>
            <Icon name="sparkle" size={18} /> {walker?.action ? `Next move (now: ${DANCES.find(([d]) => d === walker.action)?.[1]})` : 'Dance'}
          </button>
        </div>
      )}

      {edit && (
        <>
          <div className="row room-tools">
            {selItem ? (
              <>
                <span className="grow"><b>{decorById[selItem.id]?.name}</b></span>
                <button className="b sm" onClick={() => patchSel((xs) => { xs[sel] = { ...xs[sel], f: !xs[sel].f }; return xs; })}>Flip</button>
                <button className="b sm" onClick={() => { patchSel((xs) => { const [x] = xs.splice(sel, 1); xs.push(x); return xs; }); setSel(room.items.length - 1); }}>To front</button>
                <button className="b sm" onClick={() => { patchSel((xs) => xs.filter((_, i) => i !== sel)); setSel(null); }}><Icon name="trash" size={14} /> Remove</button>
              </>
            ) : <span className="muted grow">{sel === ME ? "That's you. Drag to move." : 'Tap something to move, flip or remove it.'}</span>}
          </div>
          <Tabs value={tab} onChange={setTab} tabs={[{ id: 'item', label: 'Furniture', icon: 'home' }, { id: 'wall', label: 'Walls', icon: 'palette' }, { id: 'floor', label: 'Floors', icon: 'folder' }]} />
          <div className="decor-shelf">
            {shelf.map((d) => {
              const ok = have(d);
              const on = room.wall === d.id || room.floor === d.id;
              return (
                <button key={d.id} className={`decor-pick ${ok ? '' : 'locked'} ${on ? 'on' : ''}`} onClick={() => (ok ? add(d) : go('mall'))} title={ok ? `Add ${d.name}` : `${d.name}: ${d.price} ${COIN} at Home & Co.`}>
                  <DecorThumb d={d} size={52} />
                  <span>{ok ? d.name : `${d.price} ${COIN}`}</span>
                </button>
              );
            })}
          </div>
          <div className="row">
            <button className="b grow" disabled={busy} onClick={() => { setRoom(JSON.parse(saved)); setEdit(false); setSel(null); }}>Cancel</button>
            <button className="b go grow" disabled={busy || !dirty} onClick={save}>{busy ? 'Saving…' : 'Save room'}</button>
          </div>
        </>
      )}
    </>
  );
}
