import { useState } from 'react';
import Chips from '../components/Chips.jsx';
import Sheet from '../components/Sheet.jsx';
import Chibi from '../components/Chibi.jsx';
import { CATEGORIES, catById } from '../lib/constants.js';

export default function Closet({ items, outfits, avatar, onDeleteItem, onDeleteOutfit, onWear, onLoadOutfit, go, readOnly = false }) {
  const [view, setView] = useState('pieces');
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null);

  const shown = filter === 'all' ? items : items.filter((i) => i.category === filter);
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const filters = [{ value: 'all', label: 'All' }, ...CATEGORIES.filter((c) => items.some((i) => i.category === c.id)).map((c) => ({ value: c.id, label: c.label }))];

  return (
    <div className="screen closet">
      {!readOnly && (
        <div className="segmented">
          <button className={view === 'pieces' ? 'on' : ''} onClick={() => setView('pieces')}>Pieces ({items.length})</button>
          <button className={view === 'fits' ? 'on' : ''} onClick={() => setView('fits')}>Fits ({outfits.length})</button>
        </div>
      )}

      {view === 'pieces' && (
        <>
          {items.length > 0 && <Chips options={filters} value={filter} onChange={setFilter} />}
          {items.length === 0 ? (
            <div className="empty">
              <p>No clothes yet.</p>
              {!readOnly && <button className="btn primary" onClick={() => go('capture')}>📸 Snap your first piece</button>}
            </div>
          ) : (
            <div className="grid">
              {shown.map((item) => (
                <button key={item.id} className="card" onClick={() => setOpen(item)}>
                  <img src={item.url} alt={item.category} loading="lazy" />
                  <span className="card-tags">
                    <i>#{item.category}</i>
                    {item.tags?.[0] && <i className="alt">#{item.tags[0]}</i>}
                  </span>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {view === 'fits' && (
        outfits.length === 0 ? (
          <div className="empty">
            <p>No saved fits yet.</p>
            <button className="btn primary" onClick={() => go('dress')}>👗 Style one now</button>
          </div>
        ) : (
          <div className="fits">
            {outfits.map((o) => {
              const pieces = o.itemIds.map((id) => byId[id]).filter(Boolean);
              return (
                <div key={o.id} className="fit-card">
                  <Chibi avatar={avatar} wearing={pieces} size={64} animate={false} />
                  <div className="fit-info">
                    <b>{o.name}</b>
                    <small>{new Date(o.createdAt).toLocaleDateString()}</small>
                    <div className="fit-thumbs">
                      {pieces.map((p) => <img key={p.id} src={p.url} alt="" />)}
                    </div>
                    <div className="row gap">
                      <button className="btn small primary" onClick={() => onLoadOutfit(pieces)}>Wear</button>
                      <button className="btn small ghost" onClick={() => confirm(`Delete "${o.name}"?`) && onDeleteOutfit(o.id)}>Delete</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {open && (
        <Sheet title={`${catById[open.category]?.emoji || ''} ${open.shape || open.category}`} onClose={() => setOpen(null)}>
          <div className="preview checker big"><img src={open.url} alt="" /></div>
          <p className="meta">
            <span className="swatch" style={{ background: open.color }} /> {open.colorName}
            {open.tags?.map((t) => <span key={t} className="chip on mini">{t}</span>)}
          </p>
          {!readOnly && (
            <div className="row gap">
              <button
                className="btn ghost"
                onClick={async () => {
                  if (!confirm('Delete this piece?')) return;
                  await onDeleteItem(open);
                  setOpen(null);
                }}
              >
                🗑️ Delete
              </button>
              <button className="btn primary grow" onClick={() => { onWear(open); setOpen(null); }}>Wear it</button>
            </div>
          )}
        </Sheet>
      )}
    </div>
  );
}
