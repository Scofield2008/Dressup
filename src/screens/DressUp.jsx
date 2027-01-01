import { tapItem } from '../lib/outfit.js';
import { wearSound } from '../lib/sfx.js';
import { questEvent } from '../lib/economy.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import Chibi, { EMOTES, EMOTE_IDS } from '../components/Chibi.jsx';
import { useDialog } from '../components/Dialogs.jsx';
import { ACTIONS, CATEGORIES, LINES, pick } from '../lib/constants.js';
import { CANVAS_BGS } from '../lib/theme.js';
import { shareImage, snapshot } from '../lib/native.js';
import { BUILTINS } from '../lib/builtins.js';
import { OCCASIONS, getWeather, styleOutfit, weatherLabel } from '../lib/stylist.js';
import { themeFor, weekKey } from '../lib/weekly.js';
import { Options } from '../components/Win.jsx';
import ClipMaker from '../components/ClipMaker.jsx';
import { judge } from '../lib/judges.js';

// 3 to 30 points from the judges → 0.5 to 5 stars
const starsFor = (total) => Math.max(0.5, Math.min(5, Math.round(((total - 6) / 4.2) * 2) / 2));
function Stars({ n }) {
  return <span className="stars" aria-label={`${n} out of 5 stars`}>{[1, 2, 3, 4, 5].map((i) => <i key={i} className={n >= i ? 'full' : n >= i - 0.5 ? 'half' : ''}>★</i>)}</span>;
}

// Where each piece sits on the "Real" canvas (percent of canvas), lined up with the mannequin.
export function defaultBox(item) {
  const s = item.shape;
  switch (item.category) {
    case 'accessories':
      if (s === 'glasses') return { x: 38, y: 9, w: 24, h: 7, z: 7 };
      if (s === 'chain') return { x: 39, y: 22, w: 22, h: 12, z: 7 };
      return { x: 35, y: 1, w: 30, h: 13, z: 7 };
    case 'jewelry':
      if (['hoops', 'studs', 'drops'].includes(s)) return { x: 30, y: 10, w: 40, h: 10, z: 8 };
      if (['watch', 'bracelet', 'rings'].includes(s)) return { x: 64, y: 44, w: 14, h: 10, z: 8 };
      if (['nosering', 'grillz'].includes(s)) return { x: 44, y: 14, w: 12, h: 6, z: 8 };
      return { x: 40, y: 22, w: 20, h: 12, z: 8 };
    case 'outerwear': return { x: 17, y: 18, w: 66, h: 38, z: 5 };
    case 'tops': return { x: 23, y: 19, w: 54, h: 30, z: 4 };
    case 'dresses': return { x: 21, y: 18, w: 58, h: 54, z: 4 };
    case 'bottoms':
      if (s === 'shorts') return { x: 27, y: 44, w: 46, h: 24, z: 2 };
      if (s === 'skirt') return { x: 25, y: 44, w: 50, h: 28, z: 2 };
      return { x: 27, y: 44, w: 46, h: 43, z: 2 };
    case 'shoes': return { x: 29, y: 85, w: 42, h: 13, z: 3 };
    case 'legwear': return { x: 30, y: 62, w: 40, h: 26, z: 1 };
    case 'belts': return { x: 28, y: 44, w: 44, h: 6, z: 4 };
    case 'bags': return { x: 62, y: 44, w: 33, h: 25, z: 6 };
    case 'props': return { x: 4, y: 40, w: 36, h: 40, z: 7 };
    case 'inspo': return { x: 3, y: 3, w: 30, h: 30, z: 9 };
    case 'costumes': return { x: 14, y: 4, w: 72, h: 92, z: 8 };
    default: return { x: 30, y: 30, w: 40, h: 30, z: 1 };
  }
}


function Mannequin() {
  return (
    <svg className="mannequin" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <g fill="rgba(120,100,170,.10)" stroke="rgba(120,100,170,.28)" strokeWidth=".4" strokeDasharray="1.2 1">
        <ellipse cx="50" cy="10" rx="7.5" ry="8" />
        <path d="M47 18 h6 v3 h-6z" />
        <path d="M35 22 Q50 18 65 22 L68 44 Q50 47 32 44 Z" />
        <path d="M33 23 L26 48 L29 49 L37 30Z M67 23 L74 48 L71 49 L63 30Z" />
        <path d="M33 44 L67 44 L66 86 L54 86 L50 52 L46 86 L34 86 Z" />
      </g>
    </svg>
  );
}

export default function DressUp({ items, starter = [], username, avatar, wearingIds, setWearingIds, layout, setLayout, bg, setBg, onSaveFit, onPost, go, notify, setStatus }) {
  const dialog = useDialog();
  const [view, setView] = useState('doll');
  const [cat, setCat] = useState('tops');
  const [mannequin, setMannequin] = useState(true);
  const [sel, setSel] = useState(null);
  const [say, setSay] = useState(null);
  const [act, setAct] = useState({ a: 'wave', k: 1 });
  const [mood, setMood] = useState('idle');
  const [shareOpen, setShareOpen] = useState(false);
  const [clipOpen, setClipOpen] = useState(false);
  const [emote, setEmote] = useState(null);
  const [emoteOpen, setEmoteOpen] = useState(false);
  const emoteTimer = useRef(null);
  const canvasRef = useRef(null);
  const drag = useRef(null);
  const sayTimer = useRef(null);
  const [undo, setUndo] = useState(null); // { ids, layout, label } for a few seconds after Clear or Style me
  const undoTimer = useRef(null);
  const [tip, setTip] = useState(null);
  const tipTimer = useRef(null);
  const lastStars = useRef(null);
  const stripRef = useRef(null);
  const [dollSize, setDollSize] = useState(210);
  // make the character as big as the canvas allows (it's 1.47× taller than wide), leaving room for the side buttons
  useEffect(() => {
    const el = canvasRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setDollSize(Math.max(150, Math.round(Math.min(width - 56, (height * 0.9) / 1.47))));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const all = [...items, ...BUILTINS, ...starter.filter((i) => i.designed)]; // every piece, even out-of-season ones you already wear, and your designs
  const byId = Object.fromEntries(all.map((i) => [i.id, i]));
  const wearing = wearingIds.map((id) => byId[id]).filter(Boolean);
  const inCat = items.filter((i) => i.category === cat);
  const designsInCat = starter.filter((i) => i.designed && i.category === cat);
  const boughtInCat = starter.filter((i) => !i.designed && (i.shop || i.rare) && i.category === cat);
  const starterInCat = starter.filter((i) => !i.designed && !i.shop && !i.rare && i.category === cat);
  const boxOf = (item) => layout[item.id] || defaultBox(item);

  useEffect(() => {
    setStatus(view === 'doll' ? 'Tap a piece to wear it · 🎲 styles you · tap your character' : 'Drag to move · corner to resize · palette = backdrop');
  }, [view, setStatus]);
  useEffect(() => () => { clearTimeout(sayTimer.current); clearTimeout(undoTimer.current); clearTimeout(tipTimer.current); }, []);

  // live rating from the three judges; after a change, the judge with the most to say gives a line
  const ratingKey = wearingIds.join();
  const rating = useMemo(() => (wearing.length ? judge(wearing) : null), [ratingKey, items.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const stars = rating ? starsFor(rating.total) : 0;
  useEffect(() => {
    if (!rating) { lastStars.current = null; setTip(null); return; }
    const prev = lastStars.current;
    lastStars.current = stars;
    if (prev === null && wearing.length < 2) return; // let the first piece land quietly
    const sorted = [...rating.judges].sort((a, b) => a.score - b.score);
    const j = stars >= 3.5 ? sorted[sorted.length - 1] : sorted[0]; // praise when it's good, a tip when it isn't
    setTip({ name: j.name.split(' ').pop(), line: j.line, up: prev !== null && stars > prev, down: prev !== null && stars < prev, k: Date.now() });
    clearTimeout(tipTimer.current);
    tipTimer.current = setTimeout(() => setTip(null), 4200);
  }, [ratingKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { stripRef.current?.querySelector('.on')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); }, [cat]);

  function offerUndo(label) {
    setUndo({ ids: wearingIds, layout, label });
    clearTimeout(undoTimer.current);
    undoTimer.current = setTimeout(() => setUndo(null), 6000);
  }
  function doUndo() {
    if (!undo) return;
    setWearingIds(undo.ids);
    setLayout(undo.layout);
    setUndo(null);
    speak('Phew, got it back ✦', 'happy', 'jump');
  }
  function clearAll() {
    if (!wearing.length) return;
    offerUndo('Cleared');
    setWearingIds([]);
    setLayout({});
    speak(pick(LINES.hello), 'idle');
  }

  function doEmote(e) {
    setEmoteOpen(false);
    if (view !== 'doll') setView('doll');
    setEmote(e);
    setAct((p) => ({ ...p, k: p.k + 1 }));
    questEvent('emote', { id: e });
    clearTimeout(emoteTimer.current);
    emoteTimer.current = setTimeout(() => setEmote(null), e === 'sleep' || EMOTES[e]?.pose || EMOTES[e]?.group === 'dance' ? 3300 : 2400);
  }

  function speak(line, m = 'happy', a = null) {
    setSay(line);
    setMood(m);
    if (a) setAct((p) => ({ a, k: p.k + 1 }));
    clearTimeout(sayTimer.current);
    sayTimer.current = setTimeout(() => { setSay(null); setMood('idle'); }, 2600);
  }

  function toggle(item) {
    const next = tapItem(wearing, item);
    setWearingIds(next.map((i) => i.id));
    if (next.includes(item)) wearSound(item);
    const n = next.length;
    if (item.category === 'inspo' && next.includes(item)) return speak('Ooh, inspo! Let me hold that for you 📸', 'wow', 'jump');
    speak(pick(n === 0 ? LINES.hello : n < 3 ? LINES.few : LINES.full), n >= 3 ? 'wow' : 'happy', n >= 3 ? 'spin' : 'jump');
  }

  const [styleOpen, setStyleOpen] = useState(false);
  const [occasion, setOccasion] = useState('any');
  const [weather, setWeather] = useState(null);
  const [wxState, setWxState] = useState('idle'); // idle | loading | ok | off

  async function loadWeather() {
    setWxState('loading');
    try {
      setWeather(await getWeather());
      setWxState('ok');
    } catch {
      setWxState('off');
    }
  }

  function shuffle() {
    if (wearing.length) offerUndo('Restyled');
    const extraTags = occasion === 'challenge' ? themeFor(weekKey()).tags : [];
    const { out, why } = styleOutfit(items, starter, { occasion: occasion === 'challenge' ? 'any' : occasion, weather, extraTags });
    setWearingIds(out.map((i) => i.id));
    setLayout({});
    setStyleOpen(false); // show off the result
    speak(why ? `Styled for ${why} ✦` : pick(LINES.full), 'love', 'dance');
  }

  async function save() {
    if (!wearing.length) return notify('Put something on first!');
    const name = await dialog.prompt('Name this fit:', `Fit ${new Date().toLocaleDateString()}`, { title: 'Save As', icon: 'save' });
    if (name === null) return;
    const boxes = Object.fromEntries(wearingIds.filter((id) => layout[id]).map((id) => [id, layout[id]]));
    await onSaveFit(name.trim() || 'Untitled fit', wearingIds, { boxes, bg });
    speak(pick(['Saved! I feel so good 🥹', 'Into the lookbook it goes!', 'Satisfaction up! ⬆']), 'love', 'jump');
  }

  async function capture() {
    setSel(null);
    await new Promise((r) => setTimeout(r, 60));
    return snapshot(canvasRef.current);
  }

  async function share(where) {
    setShareOpen(false);
    if (!wearing.length) return notify('Put something on first!');
    try {
      const blob = await capture();
      if (where === 'outside') {
        const res = await shareImage(blob, `dresup-fit-${Date.now()}.png`);
        if (res === 'downloaded') notify('Fit image downloaded ✦');
      } else {
        onPost({ kind: where, blob, itemIds: wearingIds });
      }
    } catch (e) {
      notify(`Couldn't share: ${e.message || e}`);
    }
  }

  // ── drag + resize on the Real canvas
  function down(e, item, mode) {
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setSel(item.id);
    const maxZ = Math.max(0, ...wearing.map((i) => boxOf(i).z || 0));
    const start = { ...boxOf(item), z: mode === 'move' ? maxZ + 1 : boxOf(item).z };
    drag.current = { id: item.id, mode, sx: e.clientX, sy: e.clientY, start, r: canvasRef.current.getBoundingClientRect() };
    setLayout((l) => ({ ...l, [item.id]: start }));
  }
  function move(e) {
    const d = drag.current;
    if (!d) return;
    const dx = ((e.clientX - d.sx) / d.r.width) * 100;
    const dy = ((e.clientY - d.sy) / d.r.height) * 100;
    let b;
    if (d.mode === 'move') b = { ...d.start, x: d.start.x + dx, y: d.start.y + dy };
    else {
      const f = Math.max(0.25, Math.min(3, (d.start.w + dx) / d.start.w));
      b = { ...d.start, w: d.start.w * f, h: d.start.h * f };
    }
    setLayout((l) => ({ ...l, [d.id]: b }));
  }
  const up = () => { drag.current = null; };

  const sparkles = [[8, 10, 0], [84, 16, 0.8], [12, 70, 1.6], [88, 78, 0.4], [50, 4, 2]];

  return (
    <>
      <div className="paint">
        <div className="toolbox" role="tablist" aria-label="Categories" ref={stripRef}>
          {CATEGORIES.map((c) => (
            <button key={c.id} role="tab" aria-selected={cat === c.id} className={cat === c.id ? 'on' : ''} onClick={() => setCat(c.id)} aria-label={c.label} title={c.label}>
              <Icon name={c.id} size={24} />
              <span>{c.label}</span>
              {wearing.some((i) => i.category === c.id) && <i className="badge" />}
            </button>
          ))}
        </div>

        <div className="picker">
          {inCat.map((item) => (
            <button key={item.id} className={`pick ${wearingIds.includes(item.id) ? 'on' : ''}`} onClick={() => toggle(item)} aria-pressed={wearingIds.includes(item.id)}>
              <img loading="lazy" decoding="async" src={item.url} alt={item.shape || item.category} />
              {(item.tags || []).includes('wishlist') && <i className="wish" title="Wishlist"><Icon name="star" size={14} /></i>}
            </button>
          ))}
          <button className="pick add" onClick={() => go('snap')} aria-label="Snap a new piece"><Icon name="plus" size={26} /></button>
          {boughtInCat.length > 0 && <span className="pick-label">Bought</span>}
          {boughtInCat.map((item) => (
            <button key={item.id} className={`pick ${wearingIds.includes(item.id) ? 'on' : ''}`} onClick={() => toggle(item)} aria-pressed={wearingIds.includes(item.id)} title={item.name}>
              <img loading="lazy" decoding="async" src={item.url} alt={item.name} />
            </button>
          ))}
          {designsInCat.length > 0 && <span className="pick-label">My designs</span>}
          {designsInCat.map((item) => (
            <button key={item.id} className={`pick ${wearingIds.includes(item.id) ? 'on' : ''}`} onClick={() => toggle(item)} aria-pressed={wearingIds.includes(item.id)} title={item.name}>
              <img loading="lazy" decoding="async" src={item.url} alt={item.name} />
            </button>
          ))}
          {starterInCat.length > 0 && <span className="pick-label">Starter</span>}
          {starterInCat.map((item) => (
            <button key={item.id} className={`pick ${wearingIds.includes(item.id) ? 'on' : ''}`} onClick={() => toggle(item)} aria-pressed={wearingIds.includes(item.id)} title={item.name}>
              <img loading="lazy" decoding="async" src={item.url} alt={item.name} />
            </button>
          ))}
        </div>

        <div
          ref={canvasRef}
          className="canvas"
          style={{ background: bg }}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onPointerDown={() => setSel(null)}
        >
          {sparkles.map(([x, y, d], i) => <span key={i} className="sparkle" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }}>✦</span>)}
          {view === 'doll' ? (
            <button className="doll-wrap" onClick={() => { speak(pick(LINES.poke), 'happy'); doEmote(pick(EMOTE_IDS.filter((e) => !['sleep', 'cry', 'angry'].includes(e)))); }} aria-label="Play with your character">
              <Chibi avatar={avatar} wearing={wearing} size={dollSize} mood={mood} action={act.a} actionKey={act.k} emote={emote} />
            </button>
          ) : (
            <>
              {mannequin && <Mannequin />}
              {!wearing.length && <div className="hint-c">Tap clothes on the left to put them on the canvas ✦</div>}
              {[...wearing].sort((a, b) => (boxOf(a).z || 0) - (boxOf(b).z || 0)).map((item) => {
                const b = boxOf(item);
                return (
                  <div
                    key={item.id}
                    className={`piece ${sel === item.id ? 'sel' : ''}`}
                    style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`, zIndex: b.z }}
                    onPointerDown={(e) => down(e, item, 'move')}
                  >
                    <img loading="lazy" decoding="async" src={item.url} alt={item.category} draggable={false} />
                    {sel === item.id && <span className="handle" onPointerDown={(e) => down(e, item, 'resize')} />}
                  </div>
                );
              })}
            </>
          )}
          {say && <div className="say">“{say}”</div>}
          <div className="du-fab" onPointerDown={(e) => e.stopPropagation()}>
            <button className={`fab dice ${styleOpen ? 'on' : ''}`} onClick={() => { setStyleOpen((o) => !o); setEmoteOpen(false); if (wxState === 'idle') loadWeather(); }} aria-label="Style me" title="Style me"><Icon name="dice" size={22} /></button>
            <button className={`fab ${emoteOpen ? 'on' : ''}`} onClick={() => { setEmoteOpen((o) => !o); setStyleOpen(false); }} aria-label="Emotes" title="Emotes"><Icon name="heart" size={22} /></button>
            <button className="fab" onClick={clearAll} disabled={!wearing.length} aria-label="Clear" title="Take everything off"><Icon name="trash" size={22} /></button>
          </div>
          {rating && (
            <div className="fit-meter" key={tip?.up ? `u${tip.k}` : 'm'} aria-live="polite">
              <small>FIT</small> <Stars n={stars} />
              {tip?.up && <b className="fit-up">▲</b>}
            </div>
          )}
          {tip && !undo && <div className={`fit-tip ${tip.up ? 'up' : ''}`} key={tip.k}><b>{tip.name}:</b> {tip.line}</div>}
          {undo && <button className="du-undo" onPointerDown={(e) => e.stopPropagation()} onClick={doUndo}>{undo.label} · <u>Undo</u></button>}
          {styleOpen && (
            <div className="du-sheet" onPointerDown={(e) => e.stopPropagation()}>
              <div className="row" style={{ flexWrap: 'nowrap' }}>
                <span className="label grow">
                  {wxState === 'ok' ? `Weather: ${weatherLabel(weather)}` : wxState === 'loading' ? 'Checking the weather…' : wxState === 'off' ? 'Styling for any weather' : ''}
                </span>
                {wxState === 'off' && <button className="b sm" onClick={loadWeather} title="Use your location for weather tips">Use weather</button>}
                <button className="b sm" onClick={() => setStyleOpen(false)} aria-label="Close"><Icon name="close" size={14} /></button>
              </div>
              <Options
                options={[...OCCASIONS.map((o) => ({ value: o.id, label: o.label })), { value: 'challenge', label: `👑 ${themeFor(weekKey()).name}` }]}
                value={occasion}
                onChange={setOccasion}
              />
              <button className="b pink wide" onClick={shuffle}><Icon name="dice" size={18} /> {wearing.length ? 'Style me again' : 'Style me'}</button>
            </div>
          )}
          {emoteOpen && (
            <div className="emotes du-sheet" role="group" aria-label="Emotes" onPointerDown={(e) => e.stopPropagation()}>
              {Object.entries(EMOTES).map(([id, e]) => <button key={id} className={`b sm ${e.group === 'drama' ? 'drama' : ''}`} onClick={() => doEmote(id)}>{e.label}</button>)}
            </div>
          )}
          <div className="wm">made in dres up ✦</div>
        </div>
      </div>

      <div className="palette">
        <div className="cur" style={{ background: bg }} />
        <div className="colors">
          {CANVAS_BGS.map((c) => <button key={c} className={bg === c ? 'on' : ''} style={{ background: c }} onClick={() => setBg(c)} aria-label="Backdrop colour" />)}
        </div>
        <input type="color" className="sw" aria-label="Custom backdrop colour" onChange={(e) => setBg(e.target.value)} />
      </div>

      <div className="action-row">
        <button className={`b sm ${view === 'doll' ? 'go' : ''}`} onClick={() => setView('doll')}><Icon name="me" size={18} /> Doll</button>
        <button className={`b sm ${view === 'real' ? 'go' : ''}`} onClick={() => setView('real')}><Icon name="gallery" size={18} /> Real</button>
        <button className="b sm" onClick={() => (wearing.length ? setShareOpen(true) : notify('Put something on first!'))}><Icon name="share" size={18} /> Share</button>
        <button className="b sm pink" onClick={save}><Icon name="save" size={18} /> Save</button>
      </div>
      {shareOpen && (
        <div className="dlg-backdrop" onClick={() => setShareOpen(false)}>
          <div className="win dlg" onClick={(e) => e.stopPropagation()}>
            <header className="win-title"><Icon name="share" size={18} /><span className="win-title-text">Share this fit</span></header>
            <div className="dlg-body" style={{ display: 'grid', gap: 8 }}>
              <button className="b go wide" onClick={() => share('fit')}><Icon name="globe" size={18} /> Post to DressUp Net</button>
              <button className="b pink wide" onClick={() => share('check')}><Icon name="flame" size={18} /> Post as today's Fit Check</button>
              <button className="b wide" onClick={() => { setShareOpen(false); onPost({ kind: 'dm', itemIds: wearingIds }); }}><Icon name="mail" size={18} /> Send to a friend</button>
              <button className="b wide" onClick={() => share('challenge')}><Icon name="crown" size={18} /> Enter {themeFor(weekKey()).name}</button>
              <button className="b pink wide" onClick={() => { setShareOpen(false); setClipOpen(true); }}><Icon name="camera" size={18} /> Make a dance video 🎬</button>
              <button className="b wide" onClick={() => share('outside')}><Icon name="share" size={18} /> Share outside (story, chats…)</button>
              <button className="b wide" onClick={() => setShareOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      {clipOpen && <ClipMaker avatar={avatar} wearing={wearing} username={username} notify={notify} onClose={() => setClipOpen(false)} />}
      {view === 'real' && (
        <label className="check" style={{ flex: 'none' }}>
          <input type="checkbox" checked={mannequin} onChange={(e) => setMannequin(e.target.checked)} /> Show mannequin guide
        </label>
      )}
    </>
  );
}
