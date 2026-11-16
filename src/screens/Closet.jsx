import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import Chibi from '../components/Chibi.jsx';
import { Group, Options, Swatches, Window } from '../components/Win.jsx';
import { useDialog } from '../components/Dialogs.jsx';
import { CATEGORIES, catById, VIBES } from '../lib/constants.js';
import { NAMED_COLORS, colorName } from '../lib/image.js';

export const fileName = (i) => (i.builtin ? `${i.name.replace(/\s+/g, '_')}.png` : `${(i.colorName || 'piece').replace(/\s+/g, '_')}_${i.shape || i.category}.png`);

function Properties({ item, onClose, onUpdate, onDelete, onWear, readOnly }) {
  const dialog = useDialog();
  const [d, setD] = useState({ category: item.category, shape: item.shape, color: item.color, tags: item.tags || [] });
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(d) !== JSON.stringify({ category: item.category, shape: item.shape, color: item.color, tags: item.tags || [] });
  return (
    <div className="dlg-backdrop" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(420px,100%)', maxHeight: '100%', display: 'flex' }}>
        <Window title={`${fileName(item)} Properties`} icon="tops" onClose={onClose} className="dlg" bodyClass="">
          <div className="preview-box"><img src={item.url} alt="" /></div>
          {readOnly ? (
            <>
              <p className="muted" style={{ textTransform: 'capitalize' }}>{item.builtin ? 'Starter pack · ' : ''}{item.category} · {item.shape} · {item.colorName} {item.tags?.length ? `· ${item.tags.join(', ')}` : ''}</p>
              {item.builtin && onWear && <button className="b pink wide" onClick={() => { onWear(item); onClose(); }}><Icon name="dress" size={18} /> Wear it</button>}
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
          <div className="thumb"><img src={item.url} alt="" loading="lazy" /></div>
          <span>{fileName(item)}</span>
        </button>
      ))}
    </div>
  );
}

export default function Closet({ items, starter = [], onUpdate, onDelete, onWear, go, readOnly = false, setStatus }) {
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null);
  const shown =
    filter === 'all' ? items
      : filter === 'starter' ? starter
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
        {!readOnly && starter.length > 0 && <button className={`tool ${filter === 'starter' ? 'on' : ''}`} onClick={() => setFilter('starter')}><Icon name="sparkle" size={24} />Starter</button>}
      </div>
      <div className="addr">
        <span>Address</span>
        <div className="field">C:\My Closet\{filter === 'all' ? '' : filter === 'starter' ? 'Starter Pack' : filter === 'wishlist' ? 'Wishlist' : catById[filter].label}</div>
      </div>
      {items.length === 0 && filter !== 'starter' ? (
        <div className="files">
          <div className="empty">
            <Icon name="folder" size={48} />
            This folder is empty.
            {!readOnly && <button className="b go" onClick={() => go('snap')}><Icon name="camera" size={18} /> Snap your first piece</button>}
          </div>
        </div>
      ) : (
        <Files items={shown} onOpen={setOpen} />
      )}
      {open && <Properties item={open} readOnly={readOnly || open.builtin} onClose={() => setOpen(null)} onUpdate={onUpdate} onDelete={onDelete} onWear={onWear} />}
    </>
  );
}

export function Fits({ items, outfits, avatar, onLoad, onDelete, go }) {
  const dialog = useDialog();
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  if (!outfits.length) {
    return (
      <div className="empty">
        <Icon name="folder" size={48} />
        No saved fits yet.
        <button className="b go" onClick={() => go('dress')}><Icon name="dress" size={18} /> Style one now</button>
      </div>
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
