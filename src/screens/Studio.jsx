// Design Studio: make your own pieces from a base shape, colours, a print and a graphic.
// Friends Market: put a design on sale and your friends can buy their own copy with coins.
// Designs are small descriptions (never pictures) and every rule is checked by the database.
import { useEffect, useMemo, useState } from 'react';
import Chibi from '../components/Chibi.jsx';
import Icon from '../components/Icon.jsx';
import { Group, Options } from '../components/Win.jsx';
import { useDialog } from '../components/Dialogs.jsx';
import { SafetyMenu } from '../components/Safety.jsx';
import { BASE_SHAPES, STUDIO_CATEGORIES, STUDIO_GRAPHICS, STUDIO_PATTERNS, STUDIO_VIBES, cleanDesign, designItem } from '../lib/builtins.js';
import { CATEGORIES } from '../lib/constants.js';
import { db, isCloud } from '../lib/db.js';
import { useLive } from '../lib/live.js';
import { putOn } from '../lib/outfit.js';
import { kaching, shimmer } from '../lib/sfx.js';

const SWATCHES = ['#fbfbf8', '#1b1b1f', '#7a7590', '#e9c46a', '#f2c94c', '#ffad4a', '#e0622c', '#d23a3a', '#b5122c', '#ff8fbf', '#e2508e', '#c9b6ff', '#8a6cf0', '#7fb8ff', '#3f6fd8', '#1d3f8f', '#aeefff', '#2fa77a', '#1f8a4c', '#9be36a', '#a8744a', '#6b4226', '#d9cbb2', '#f5f0e6'];
const label = (id) => CATEGORIES.find((c) => c.id === id)?.label || id;
const nice = (s) => String(s).replace(/([a-z])([0-9])/g, '$1 $2').replace(/-/g, ' ');
const blank = (category = 'tops') => cleanDesign({ name: '', category, shape: BASE_SHAPES[category]?.[0], spec: { color: '#ff8fbf', c2: '#ffffff', c3: '#1b1b1f', tags: [] } });

export default function Studio({ startTab, me, avatar, wearing, designs, refresh, refreshEconomy, wallet, onWear, notify, setStatus, go }) {
  const [tab, setTab] = useState(startTab || 'design');
  const [draft, setDraft] = useState(() => blank());
  useEffect(() => {
    setStatus?.(`${designs.mine.length}/40 designs · ${designs.mine.reduce((n, d) => n + d.sold, 0)} sold${wallet ? ` · ${wallet.coins} coins` : ''}`);
  }, [designs, wallet, setStatus]);
  useEffect(() => { refresh(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useLive((e) => e.kind === 'notification' && e.note === 'sale', refresh);
  const edit = (d) => { setDraft(cleanDesign(d)); setTab('design'); };
  const [justSaved, setJustSaved] = useState(null); // the design you just saved: offer Wear / Sell
  const [selling, setSelling] = useState(null);
  return (
    <div className="studio">
      <div className="mall-tabs" role="tablist">
        {[['design', '1. Design'], ['mine', '2. My designs & sell'], ['market', '3. Friends Market']].map(([id, name]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`mall-tab ${tab === id ? 'on' : ''}`} onClick={() => setTab(id)}>{name}</button>
        ))}
      </div>
      {tab !== 'market' && !designs.mine.some((d) => d.price || d.sold) && <HowItWorks onMarket={() => setTab('market')} />}
      {tab === 'design' && <Designer draft={draft} setDraft={setDraft} avatar={avatar} wearing={wearing} notify={notify} onSaved={async (saved) => { await refresh(); setJustSaved(saved); }} />}
      {justSaved && (
        <div className="dlg-backdrop" onClick={() => setJustSaved(null)}>
          <div className="dlg win" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Design saved">
            <header className="win-title"><Icon name="sparkle" size={18} /><span className="win-title-text">Saved “{designItem(justSaved).name}” ✦</span></header>
            <div className="win-body saved-body">
              <img className="studio-thumb sm" src={designItem(justSaved).url} alt="" />
              <p>It’s in your closet and in Dress Up under <b>My designs</b>.{isCloud ? ' Want friends to wear it too? Put it on sale: it shows up in their Friends Market and you get 90% of the price.' : ''}</p>
              <div className="saved-actions">
                {isCloud && <button className="b go wide" onClick={() => { setSelling(justSaved); setJustSaved(null); }}><Icon name="coin" size={16} /> Sell it to friends</button>}
                <button className="b wide" onClick={() => { onWear(designItem(justSaved)); setJustSaved(null); }}><Icon name="dress" size={16} /> Wear it now</button>
                <button className="b wide" onClick={() => setJustSaved(null)}><Icon name="plus" size={16} /> Make another</button>
              </div>
            </div>
          </div>
        </div>
      )}
      {selling && <SellDialog design={selling} notify={notify} onClose={() => setSelling(null)} onDone={async () => { setSelling(null); await refresh(); setTab('mine'); }} />}
      {tab === 'mine' && <MyDesigns designs={designs} refresh={refresh} onWear={onWear} onEdit={edit} onNew={() => { setDraft(blank()); setTab('design'); }} notify={notify} />}
      {tab === 'market' && <Market me={me} designs={designs} refresh={refresh} refreshEconomy={refreshEconomy} wallet={wallet} onWear={onWear} notify={notify} go={go} />}
    </div>
  );
}

function Designer({ draft, setDraft, avatar, wearing, notify, onSaved }) {
  const [busy, setBusy] = useState(false);
  const d = draft;
  const set = (patch) => setDraft((x) => cleanDesign({ ...x, ...patch }));
  const setSpec = (patch) => setDraft((x) => cleanDesign({ ...x, spec: { ...x.spec, ...patch } }));
  const item = useMemo(() => designItem(d), [d]);
  const preview = useMemo(() => putOn(wearing.filter((w) => w.id !== item.id), item), [wearing, item]);
  const locked = d.id && d.sold > 0;

  async function save(asNew = false) {
    if (!d.name.trim()) { notify('Give your design a name first'); return; }
    setBusy(true);
    try {
      const id = await db.saveDesign({ ...d, id: asNew ? null : d.id, name: d.name.trim() });
      shimmer();
      const saved = { ...d, id: id || d.id, name: d.name.trim(), price: asNew ? null : d.price, sold: asNew ? 0 : d.sold || 0 };
      setDraft(blank(d.category));
      await onSaved(saved);
    } catch (e) { notify(e.message); }
    setBusy(false);
  }

  return (
    <div className="designer">
      <div className="studio-preview">
        <img className="studio-thumb" src={item.url} alt="Your design" />
        <Chibi avatar={avatar} wearing={preview} size={150} still />
      </div>
      <Group label="1. What are you making?">
        <Options options={STUDIO_CATEGORIES.map((c) => ({ value: c, label: label(c) }))} value={d.category} onChange={(c) => set({ category: c, shape: BASE_SHAPES[c]?.[0] })} />
        <div className="studio-shapes">
          {(BASE_SHAPES[d.category] || []).map((sh) => {
            const thumb = designItem({ ...d, shape: sh });
            return (
              <button key={sh} className={`pick ${d.shape === sh ? 'on' : ''}`} onClick={() => set({ shape: sh })} title={nice(sh)} aria-label={nice(sh)} aria-pressed={d.shape === sh}>
                <img src={thumb.url} alt="" loading="lazy" />
              </button>
            );
          })}
        </div>
      </Group>
      <Group label="2. Colours">
        {[['color', 'Main'], ['c2', 'Accent'], ['c3', d.category === 'accessories' ? 'Detail / lenses' : 'Detail']].map(([k, name]) => (
          <div key={k} className="studio-colour">
            <span className="label">{name}</span>
            <div className="studio-swatches">
              {SWATCHES.map((c) => <button key={c} className={`swatch ${d.spec[k] === c ? 'on' : ''}`} style={{ background: c }} onClick={() => setSpec({ [k]: c })} aria-label={`${name} ${c}`} />)}
              <input type="color" value={d.spec[k]} onChange={(e) => setSpec({ [k]: e.target.value })} aria-label={`Any ${name.toLowerCase()} colour`} />
            </div>
          </div>
        ))}
      </Group>
      <Group label="3. Print">
        <div className="studio-prints">
          {STUDIO_PATTERNS.map((p) => {
            const thumb = designItem({ ...d, spec: { ...d.spec, pattern: p } });
            return (
              <button key={p} className={`studio-print ${(d.spec.pattern || 'solid') === p ? 'on' : ''}`} onClick={() => setSpec({ pattern: p })} aria-pressed={(d.spec.pattern || 'solid') === p}>
                <img src={thumb.url} alt="" loading="lazy" /><span>{nice(p)}</span>
              </button>
            );
          })}
        </div>
      </Group>
      {['tops', 'outerwear', 'dresses'].includes(d.category) && (
        <Group label="4. Graphic">
          <div className="row wrap">
            {STUDIO_GRAPHICS.map((g) => <button key={g} className={`b sm ${(d.spec.graphic || 'none') === g ? 'pink' : ''}`} onClick={() => setSpec({ graphic: g })}>{nice(g)}</button>)}
          </div>
        </Group>
      )}
      <Group label="Vibe (up to 3, the judges notice)">
        <Options multi options={STUDIO_VIBES} value={d.spec.tags} onChange={(tags) => setSpec({ tags: tags.slice(0, 3) })} />
      </Group>
      <label className="label" htmlFor="design-name">Name</label>
      <input id="design-name" className="field" maxLength={30} placeholder="e.g. Lagos sunset tee" value={d.name} onChange={(e) => setDraft((x) => ({ ...x, name: e.target.value.slice(0, 30) }))} />
      {locked && <p className="muted">Someone bought this design, so it can't change. You can save your edits as a new design.</p>}
      <div className="row">
        {d.id && <button className="b grow" disabled={busy} onClick={() => setDraft(blank(d.category))}>Start over</button>}
        {d.id && !locked && <button className="b grow" disabled={busy} onClick={() => save(true)}>Save as new</button>}
        <button className="b go grow" disabled={busy} onClick={() => save(locked)}><Icon name="save" size={16} /> {busy ? 'Saving…' : d.id && !locked ? 'Save changes' : 'Save design'}</button>
      </div>
    </div>
  );
}

function MyDesigns({ designs, refresh, onWear, onEdit, onNew, notify }) {
  const [pricing, setPricing] = useState(null); // design being priced
  async function act(fn, ok) {
    try { await fn(); if (ok) notify(ok); await refresh(); } catch (e) { notify(e.message); }
  }
  return (
    <div className="my-designs">
      <div className="row"><p className="muted grow">Tap <b>Sell</b> on a design to put it in your friends’ Friends Market (in the Mall and here). You get 90% of every sale.</p><button className="b go sm" onClick={onNew}><Icon name="plus" size={14} /> New</button></div>
      <Group label={`Mine (${designs.mine.length}/40)`}>
        {!designs.mine.length && <p className="muted">Nothing yet. Make your first piece in the Design tab!</p>}
        <div className="design-grid">
          {designs.mine.map((d) => {
            const it = designItem(d);
            return (
              <div key={d.id} className="design-card">
                <img src={it.url} alt="" />
                <b>{it.name}</b>
                <small className="muted">{d.price ? `On sale · ${d.price} coins` : 'Not on sale'}{d.sold ? ` · ${d.sold} sold` : ''}</small>
                <div className="row wrap">
                  <button className="b sm" onClick={() => onWear(it)}>Wear</button>
                  <button className="b sm" onClick={() => onEdit(d)}>Edit</button>
                  {isCloud && (d.price
                    ? <button className="b sm" onClick={() => act(() => db.listDesign(d.id, null), 'Taken off sale')}>Take off sale</button>
                    : <button className="b sm pink" onClick={() => setPricing(d)}><Icon name="coin" size={14} /> Sell</button>)}
                  {!d.sold && <button className="b sm" onClick={() => window.confirm(`Delete “${it.name}”?`) && act(() => db.deleteDesign(d.id), 'Design deleted')} aria-label="Delete"><Icon name="trash" size={14} /></button>}
                </div>
              </div>
            );
          })}
        </div>
      </Group>
      {designs.bought.length > 0 && (
        <Group label="Bought from friends">
          <div className="design-grid">
            {designs.bought.map((d) => {
              const it = designItem(d);
              return (
                <div key={d.id} className="design-card">
                  <img src={it.url} alt="" />
                  <b>{it.name}</b>
                  <small className="muted">by @{d.designer?.username || 'a friend'}</small>
                  <button className="b sm" onClick={() => onWear(it)}>Wear</button>
                </div>
              );
            })}
          </div>
        </Group>
      )}
      {pricing && <SellDialog design={pricing} notify={notify} onClose={() => setPricing(null)} onDone={async () => { setPricing(null); await refresh(); }} />}
    </div>
  );
}

export function Market({ designs, refresh, refreshEconomy, wallet, onWear, notify, go }) {
  const dialog = useDialog();
  const [list, setList] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const have = new Set(designs.bought.map((d) => d.id));
  const load = async () => { try { setList(await db.market()); } catch (e) { notify(e.message); setList([]); } };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function buy(d) {
    setBusy(true);
    try {
      await db.buyDesign(d);
      kaching();
      notify(`You bought “${d.name}” by @${d.designer?.username} ✦ It's in your closet.`);
      setConfirm(null);
      await Promise.all([refresh(), refreshEconomy(), load()]);
    } catch (e) {
      notify(e.message);
      if (/just changed|isn.t for sale/.test(e.message)) { setConfirm(null); await load(); }
    }
    setBusy(false);
  }

  if (!isCloud) return <p className="muted">The Friends Market needs friends: connect Supabase first.</p>;
  if (!list) return <p className="muted">Opening the market…</p>;
  return (
    <div className="market">
      <p className="muted">Pieces your friends designed. Buy one and it's yours to wear forever, and the designer gets the coins.</p>
      {!list.length && <p className="muted">None of your friends have anything on sale yet. Make something and be the first! <button className="b sm" onClick={() => go('friends')}>Friends</button></p>}
      <div className="design-grid">
        {list.map((d) => {
          const it = designItem(d);
          const owned = have.has(d.id);
          return (
            <div key={d.id} className="design-card">
              {d.designer?.id && <span className="card-flag"><SafetyMenu small person={d.designer} kind="design" refId={d.id} dialog={dialog} notify={notify} onBlocked={load} /></span>}
              <img src={it.url} alt="" />
              <b>{it.name}</b>
              <small className="muted">by @{d.designer?.username}{d.sold ? ` · ${d.sold} sold` : ''}</small>
              {owned ? <button className="b sm" onClick={() => onWear(it)}>Owned · Wear</button>
                : <button className="b sm go" onClick={() => setConfirm(d)}><Icon name="coin" size={14} /> {d.price}</button>}
            </div>
          );
        })}
      </div>
      {confirm && (
        <div className="dlg-backdrop" onClick={() => !busy && setConfirm(null)}>
          <div className="dlg win" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Buy design">
            <header className="win-title"><Icon name="mall" size={18} /><span className="win-title-text">Buy “{designItem(confirm).name}”?</span></header>
            <div className="win-body">
              <img className="studio-thumb sm" src={designItem(confirm).url} alt="" />
              <p>By @{confirm.designer?.username} for <b>{confirm.price} coins</b>. You have {wallet ? wallet.coins : '…'}.</p>
              <div className="row">
                <button className="b grow" disabled={busy} onClick={() => setConfirm(null)}>Not now</button>
                <button className="b go grow" disabled={busy || (wallet && wallet.coins < confirm.price)} onClick={() => buy(confirm)}>{wallet && wallet.coins < confirm.price ? 'Not enough coins' : busy ? 'Buying…' : 'Buy it'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function HowItWorks({ onMarket }) {
  return (
    <ol className="how-it-works" aria-label="How selling works">
      <li><Icon name="palette" size={22} /><span><b>Design</b>Pick a shape, colours and print, then Save.</span></li>
      <li><Icon name="coin" size={22} /><span><b>Sell</b>Tap Sell and choose a price (20–500 coins).</span></li>
      <li><button onClick={onMarket}><Icon name="friends" size={22} /><span><b>Friends buy it</b>It appears in their Friends Market (Mall → Friends Market). You get 90%.</span></button></li>
    </ol>
  );
}

function SellDialog({ design, notify, onClose, onDone }) {
  const [price, setPrice] = useState(100);
  const [busy, setBusy] = useState(false);
  const it = designItem(design);
  async function list() {
    setBusy(true);
    try {
      await db.listDesign(design.id, price);
      kaching();
      notify(`“${it.name}” is on sale for ${price} coins 🛍️ Your friends can find it in the Friends Market.`);
      await onDone();
    } catch (e) { notify(e.message); setBusy(false); }
  }
  return (
    <div className="dlg-backdrop" onClick={() => !busy && onClose()}>
      <div className="dlg win" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Sell your design">
        <header className="win-title"><Icon name="coin" size={18} /><span className="win-title-text">Sell “{it.name}”</span></header>
        <div className="win-body">
          <img className="studio-thumb sm" src={it.url} alt="" />
          <label className="label" htmlFor="design-price">Price: {price} coins</label>
          <input id="design-price" type="range" min={20} max={500} step={10} value={price} onChange={(e) => setPrice(Number(e.target.value))} />
          <div className="row wrap">{[50, 100, 200, 350].map((p) => <button key={p} className={`b sm ${price === p ? 'pink' : ''}`} onClick={() => setPrice(p)}>{p}</button>)}</div>
          <ul className="sell-notes">
            <li>You get <b>{price - Math.max(2, Math.floor(price / 10))} coins</b> for every friend who buys it (the Market keeps 10%).</li>
            <li>Only your friends can see it. We’ll let them know it’s there.</li>
            <li>Once someone buys it, the design is locked so it can’t be swapped.</li>
          </ul>
          <div className="row">
            <button className="b grow" disabled={busy} onClick={onClose}>Cancel</button>
            <button className="b go grow" disabled={busy} onClick={list}>{busy ? 'Listing…' : 'Put on sale'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
