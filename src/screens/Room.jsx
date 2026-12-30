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

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ME = '__me';

// where an item may sit (as % of the room): wall pieces on the wall, floor pieces on the floor
const limits = placeLimits;
// floor pieces get a little smaller further back, so the room has depth
const depth = (d, y) => (d.place === 'floor' ? 0.78 + 0.22 * clamp(((y / 100) * ROOM_H - WALL_H) / (ROOM_H - WALL_H), 0, 1) : 1);

export function RoomView({ room, avatar, wearing, edit = false, selected, onSelect, onMove, svgRef, act = null }) {
  const wall = decorById[room.wall] || decorById[DEFAULT_ROOM.wall];
  const floor = decorById[room.floor] || decorById[DEFAULT_ROOM.floor];
  const drag = useRef(null);
  const items = (room.items || []).map((it, i) => ({ ...it, i, d: decorById[it.id] })).filter((x) => x.d);
  const order = (x) => (x.d.place === 'ceiling' ? 3 : x.d.place === 'wall' ? 0 : x.d.flat ? 1 : 2);
  const sorted = [...items].sort((a, b) => order(a) - order(b) || (order(a) === 2 ? a.y - b.y : a.i - b.i));
  const me = room.me || { x: 56, y: 92 };

  const toRoom = (e) => {
    const pt = svgRef.current.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svgRef.current.getScreenCTM().inverse());
    return { x: (p.x / ROOM_W) * 100, y: (p.y / ROOM_H) * 100 };
  };
  const down = (e, key, at) => {
    if (!edit) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const p = toRoom(e);
    drag.current = { key, dx: at.x - p.x, dy: at.y - p.y };
    onSelect(key);
  };
  const move = (e) => {
    if (!drag.current) return;
    const p = toRoom(e);
    onMove(drag.current.key, p.x + drag.current.dx, p.y + drag.current.dy);
  };
  const up = () => { drag.current = null; };

  const meNode = (
    <g key="me" transform={`translate(${(me.x / 100) * ROOM_W - 34} ${(me.y / 100) * ROOM_H - 98})`} onPointerDown={(e) => down(e, ME, me)} className={edit ? 'room-grab' : ''}>
      {selected === ME && <rect x="-2" y="-2" width="72" height="104" rx="6" className="room-sel" />}
      <Chibi avatar={avatar} wearing={wearing} size={68} still={!act} action={act?.a} actionKey={act?.k || 0} />
    </g>
  );
  let meDrawn = false;
  const nodes = [];
  for (const x of sorted) {
    if (!meDrawn && order(x) === 2 && x.y > me.y) { nodes.push(meNode); meDrawn = true; }
    if (!meDrawn && order(x) === 3) { nodes.push(meNode); meDrawn = true; }
    const s = depth(x.d, x.y);
    const px = (x.x / 100) * ROOM_W, py = (x.y / 100) * ROOM_H;
    nodes.push(
      <g key={`${x.id}-${x.i}`} data-id={x.id} transform={`translate(${px} ${py}) scale(${x.f ? -s : s} ${s}) translate(${-x.d.w / 2} ${-x.d.h})`} onPointerDown={(e) => down(e, x.i, x)} className={edit ? 'room-grab' : ''}>
        {selected === x.i && <rect x="-3" y="-3" width={x.d.w + 6} height={x.d.h + 6} rx="5" className="room-sel" />}
        {x.d.draw()}
      </g>,
    );
  }
  if (!meDrawn) nodes.push(meNode);

  return (
    <svg ref={svgRef} className={`room ${edit ? 'editing' : ''}`} viewBox={`0 0 ${ROOM_W} ${ROOM_H}`} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerDown={() => edit && onSelect(null)} role="img" aria-label="Room">
      <g>{wall.draw()}</g>
      <g transform={`translate(0 ${WALL_H})`}>{floor.draw()}</g>
      <path d={`M0 ${WALL_H} H${ROOM_W}`} stroke="#35263a" strokeWidth="3" />
      <rect x="0" y={WALL_H - 6} width={ROOM_W} height="6" fill="#fff" opacity=".55" />
      {nodes}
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
  const [act, setAct] = useState(null);
  const svgRef = useRef(null);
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
      setSel(null);
      questEvent('room');
      notify('Room saved ✦');
    } catch (e) {
      notify(e.message);
    }
    setBusy(false);
  }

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
        <RoomView room={room} avatar={visit ? visit.avatar : avatar} wearing={visit ? visit.wearingItems || [] : wearing} edit={edit} selected={sel} onSelect={setSel} onMove={moveTo} svgRef={svgRef} act={edit ? null : act} />
      </div>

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
          <button className="b grow dance-btn" onClick={() => setAct((p) => { const i = p ? (DANCES.findIndex(([d]) => d === p.a) + 1) % DANCES.length : 0; return { a: DANCES[i][0], k: (p?.k || 0) + 1 }; })}>
            <Icon name="sparkle" size={18} /> {act ? `Next move (now: ${DANCES.find(([d]) => d === act.a)?.[1]})` : 'Dance'}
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
