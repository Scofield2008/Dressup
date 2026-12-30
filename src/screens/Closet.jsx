import { useEffect, useState } from 'react';
import Empty from '../components/Empty.jsx';
import Icon from '../components/Icon.jsx';
import Chibi from '../components/Chibi.jsx';
import { Group, Options, Swatches, Window } from '../components/Win.jsx';
import { useDialog } from '../components/Dialogs.jsx';
import { CATEGORIES, catById, VIBES } from '../lib/constants.js';
import { NAMED_COLORS, colorName } from '../lib/image.js';
import { VARIANT_PATTERNS, variantUrl } from '../lib/builtins.js';

export const fileName = (i) => (i.builtin ? `${i.name.replace(/\s+/g, '_')}.png` : `${(i.colorName || 'piece').replace(/\s+/g, '_')}_${i.shape || i.category}.png`);

// Turn an SVG data URL into a PNG file so it saves like a normal closet photo.
async function svgToPng(url) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const c = document.createElement('canvas');
  c.width = img.naturalWidth || 400;
  c.height = img.naturalHeight || 400;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob(res, 'image/png'));
}

function MakeItMine({ item, onAdd, onDone }) {
  const [color, setColor] = useState(item.color);
  const [pattern, setPattern] = useState(item.draw?.pattern || 'solid');
  const [c2, setC2] = useState(item.draw?.c2 || '#ffffff');
  const [busy, setBusy] = useState(false);
  const preview = variantUrl(item, { color, pattern, c2 });
  const swatches = NAMED_COLORS.map((c) => c[1]);
  return (
    <Group label="✦ Make it mine">
      <div className="preview-box" style={{ padding: 6 }}><img src={preview} alt="Your version" style={{ maxHeight: 150 }} /></div>
      <span className="label">Colour</span>
      <div className="row">
        <Swatches colors={swatches} value={color} onChange={setColor} />
        <input type="color" className="sw" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Custom colour" />
      </div>
      <span className="label">Print</span>
      <Options options={VARIANT_PATTERNS} value={pattern} onChange={setPattern} />
      {pattern !== 'solid' && (
        <>
          <span className="label">Print colour</span>
          <div className="row">
            <Swatches colors={swatches} value={c2} onChange={setC2} />
            <input type="color" className="sw" value={c2} onChange={(e) => setC2(e.target.value)} aria-label="Custom print colour" />
          </div>
        </>
      )}
      <button className="b go wide" disabled={busy} onClick={async () => {
        setBusy(true);
        try {
          const blob = await svgToPng(preview);
          await onAdd({ blob, category: item.category, shape: item.shape, color, colorName: colorName(color), tags: item.tags || [] });
          onDone();
        } finally {
          setBusy(false);
        }
      }}><Icon name="save" size={18} /> {busy ? 'Saving…' : 'Add my version to closet'}</button>
    </Group>
  );
}

function Properties({ item, onClose, onUpdate, onDelete, onWear, onAdd, readOnly }) {
  const [making, setMaking] = useState(false);
  const dialog = useDialog();
  const [d, setD] = useState({ category: item.category, shape: item.shape, color: item.color, tags: item.tags || [] });
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(d) !== JSON.stringify({ category: item.category, shape: item.shape, color: item.color, tags: item.tags || [] });
  return (
    <div className="dlg-backdrop" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(420px,100%)', maxHeight: '100%', display: 'flex' }}>
        <Window title={`${fileName(item)} Properties`} icon="tops" onClose={onClose} className="dlg" bodyClass="">
          <div className="preview-box"><img loading="lazy" decoding="async" src={item.url} alt="" /></div>
          {readOnly ? (
            <>
              <p className="muted" style={{ textTransform: 'capitalize' }}>{item.builtin ? 'Starter pack · ' : ''}{item.category} · {item.shape} · {item.colorName} {item.tags?.length ? `· ${item.tags.join(', ')}` : ''}</p>
              {item.builtin && onWear && <button className="b pink wide" onClick={() => { onWear(item); onClose(); }}><Icon name="dress" size={18} /> Wear it</button>}
              {item.builtin && item.draw && onAdd && !making && <button className="b wide" onClick={() => setMaking(true)}><Icon name="palette" size={18} /> Make it mine (recolour)</button>}
              {making && <MakeItMine item={item} onAdd={onAdd} onDone={onClose} />}
            </>
          ) : (
            <>
              <Group label="Type">
                <Options options={CATEGORIES.filter((c) => !c.builtinOnly).map((c) => ({ value: c.id, label: c.label, icon: c.id }))} value={d.category} onChange={(c) => setD({ ...d, category: c, shape: catById[c].shapes[0] })} />
                {catById[d.category].shapes.length > 1 && <Options options={catById[d.category].shapes} value={d.shape} onChange={(s) => setD({ ...d, shape: s })} />}
              </Group>
              <Group label={`Colour — ${colorName(d.color)}`}>
                <Swatches colors={NAMED_COLORS.map((c) => c[1])} value={d.color} onChange={(c) => setD({ ...d, color: c })} />
              </Group>
              <Group label="Vibe">
                <Options options={VIBES} value={d.tags} onChange={(t) => setD({ ...d, tags: t })} multi />
              </Group>
              <div className="row">
                <button className="b icon-only" aria-label="Delete" onClick={async () => {
                  if (await dialog.confirm(`Delete ${fileName(item)}? This can't be undone.`, { title: 'Confirm File Delete', icon: 'warn', ok: 'Yes' })) {
                    await onDelete(item);
                    onClose();
                  }
                }}><Icon name="trash" size={20} /></button>
                {dirty ? (
                  <button className="b go grow" disabled={busy} onClick={async () => {
                    setBusy(true);
                    await onUpdate(item, { ...d, colorName: colorName(d.color) });
                    setBusy(false);
                    onClose();
                  }}><Icon name="save" size={18} /> Apply</button>
                ) : (
                  <button className="b pink grow" onClick={() => { onWear(item); onClose(); }}><Icon name="dress" size={18} /> Wear it</button>
                )}
              </div>
            </>
          )}
        </Window>
      </div>
    </div>
  );
}

export function Files({ items, onOpen }) {
  return (
    <div className="files">
      {items.map((item) => (
        <button key={item.id} className="file" onClick={() => onOpen(item)}>
          <div className="thumb"><img loading="lazy" decoding="async" src={item.url} alt="" loading="lazy" /></div>
          <span>{fileName(item)}</span>
        </button>
      ))}
    </div>
  );
}

// Five ways to get more clothes, shown while a closet is still small (and any time from the toolbar).
const FILL_WAYS = [
  { app: 'snap', icon: 'camera', title: 'Snap your real clothes', text: 'Take a photo of something you own. The background is cut out and it becomes a piece you can wear.' },
  { app: 'mall', icon: 'mall', title: 'Shop the Mall', text: 'Spend coins at the designer boutiques. Earn coins from games and Daily Rewards.' },
  { app: 'mystery', icon: 'gift', title: 'Open a Mystery Box', text: 'Win rare pieces nobody else has yet.' },
  { app: 'icons', icon: 'star', title: 'Wear a whole look', text: 'Icon Collections has ready-made fits: music icons, anime, gym bro, agbero and more.' },
  { filter: 'starter', icon: 'sparkle', title: 'Remix a starter piece', text: 'Open any starter piece and tap "Make it mine" to change its colour or print.' },
];
function FillGuide({ go, onFilter, onClose }) {
  return (
    <section className="fill-guide">
      <div className="row"><b className="label grow">How to fill your closet</b><button className="b sm" onClick={onClose} aria-label="Hide the guide">Hide</button></div>
      <div className="fill-ways">
        {FILL_WAYS.map((w) => (
          <button key={w.title} className="fill-way" onClick={() => (w.app ? go?.(w.app) : onFilter(w.filter))}>
            <Icon name={w.icon} size={28} />
            <span><b>{w.title}</b><small>{w.text}</small></span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default function Closet({ items, starter = [], onUpdate, onDelete, onWear, onAdd, go, readOnly = false, setStatus }) {
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null);
  const [starterCat, setStarterCat] = useState('all');
  const [guide, setGuide] = useState(() => !readOnly && items.length < 6 && localStorage.getItem('dresup.closetGuide') !== 'hidden');
  const hideGuide = () => { localStorage.setItem('dresup.closetGuide', 'hidden'); setGuide(false); };
  const bought = starter.filter((i) => i.shop || i.rare || i.designed);
  const shown =
    filter === 'all' ? [...bought, ...items]
      : filter === 'bought' ? bought
      : filter === 'drop' ? starter.filter((i) => i.season)
      : filter === 'starter' ? (starterCat === 'all' ? starter : starter.filter((i) => i.category === starterCat))
        : filter === 'wishlist' ? items.filter((i) => (i.tags || []).includes('wishlist'))
          : items.filter((i) => i.category === filter);
  useEffect(() => { setStatus?.(`${shown.length} object(s)`); }, [shown.length, setStatus]);

  return (
    <>
      <div className="toolbar">
        <button className={`tool ${filter === 'all' ? 'on' : ''}`} onClick={() => setFilter('all')}><Icon name="closet" size={24} />All</button>
        {CATEGORIES.filter((c) => !c.builtinOnly).map((c) => (
          <button key={c.id} className={`tool ${filter === c.id ? 'on' : ''}`} onClick={() => setFilter(c.id)}>
            <Icon name={c.id} size={24} />{c.label}
          </button>
        ))}
        {!readOnly && <button className={`tool ${filter === 'wishlist' ? 'on' : ''}`} onClick={() => setFilter('wishlist')}><Icon name="star" size={24} />Wishlist</button>}
        {!readOnly && bought.length > 0 && <button className={`tool ${filter === 'bought' ? 'on' : ''}`} onClick={() => setFilter('bought')}><Icon name="mall" size={24} />Bought</button>}
        {!readOnly && starter.some((i) => i.season) && <button className={`tool ${filter === 'drop' ? 'on' : ''}`} onClick={() => setFilter('drop')}><Icon name="star" size={24} />Drop</button>}
        {!readOnly && starter.length > 0 && <button className={`tool ${filter === 'starter' ? 'on' : ''}`} onClick={() => setFilter('starter')}><Icon name="sparkle" size={24} />Starter</button>}
        {!readOnly && <button className={`tool ${guide ? 'on' : ''}`} onClick={() => setGuide((g) => !g)}><Icon name="question" size={24} />Fill it</button>}
      </div>
      {guide && <FillGuide go={go} onFilter={(f) => { setFilter(f); hideGuide(); }} onClose={hideGuide} />}
      {filter === 'starter' && (
        <Options
          options={[{ value: 'all', label: 'All' }, ...CATEGORIES.filter((c) => c.id !== 'inspo').map((c) => ({ value: c.id, label: c.label, icon: c.id }))]}
          value={starterCat}
          onChange={setStarterCat}
        />
      )}
      <div className="addr">
        <span>Address</span>
        <div className="field">C:\My Closet\{filter === 'all' ? '' : filter === 'starter' ? 'Starter Pack' : filter === 'bought' ? 'Bought & Designed' : filter === 'drop' ? 'Limited Drop' : filter === 'wishlist' ? 'Wishlist' : catById[filter].label}</div>
      </div>
      {shown.length === 0 && filter !== 'starter' && filter !== 'drop' ? (
        <div className="files">
          <Empty emote="shrug" title="This folder is empty">
            {!readOnly && <button className="b go" onClick={() => go('snap')}><Icon name="camera" size={18} /> Snap your first piece</button>}
          </Empty>
        </div>
      ) : (
        <Files items={shown} onOpen={setOpen} />
      )}
      {open && <Properties item={open} readOnly={readOnly || open.builtin} onClose={() => setOpen(null)} onUpdate={onUpdate} onDelete={onDelete} onWear={onWear} onAdd={onAdd} />}
    </>
  );
}

export function Fits({ items, outfits, avatar, onLoad, onDelete, go }) {
  const dialog = useDialog();
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  if (!outfits.length) {
    return (
      <Empty emote="pose" title="No saved fits yet">
        <button className="b go" onClick={() => go('dress')}><Icon name="dress" size={18} /> Style one now</button>
      </Empty>
    );
  }
  return outfits.map((o) => {
    const pieces = o.itemIds.map((id) => byId[id]).filter(Boolean);
    return (
      <div key={o.id} className="fit-row">
        <div className="mini" style={{ background: o.layout?.bg || '#fff' }}>
          <Chibi avatar={avatar} wearing={pieces} size={58} still />
        </div>
        <div className="info">
          <b>{o.name}</b>
          <span className="muted">{new Date(o.createdAt).toLocaleDateString()} · {pieces.length} pieces</span>
          <div className="thumbs">{pieces.map((p) => <img key={p.id} src={p.url} alt="" />)}</div>
          <div className="row">
            <button className="b sm go" onClick={() => onLoad(o, pieces)}>Wear</button>
            <button className="b sm icon-only" aria-label="Delete fit" onClick={async () => {
              if (await dialog.confirm(`Delete the fit "${o.name}"?`, { icon: 'warn', ok: 'Delete' })) onDelete(o.id);
            }}><Icon name="trash" size={18} /></button>
          </div>
        </div>
      </div>
    );
  });
}
