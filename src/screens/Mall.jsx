// The DressUp Mall: designer boutiques (our own fictional houses) and Home & Co. for room decor.
// Prices shown here are the database's prices; buying goes through the database, which checks
// your coins and the price itself.
import { useEffect, useMemo, useState } from 'react';
import Chibi from '../components/Chibi.jsx';
import Icon from '../components/Icon.jsx';
import { useDialog } from '../components/Dialogs.jsx';
import { SHOP_WEAR } from '../lib/builtins.js';
import { Market } from './Studio.jsx';
import { DECOR, ROOM_W, WALL_H, ROOM_H, placeNew } from '../lib/decor.jsx';
import { BOUTIQUES, COIN, questEvent } from '../lib/economy.js';
import { db } from '../lib/db.js';
import { putOn } from '../lib/outfit.js';
import { cheer, kaching } from '../lib/sfx.js';

export function DecorThumb({ d, size = 64 }) {
  if (d.kind === 'wall') return <svg viewBox={`0 0 ${ROOM_W} ${WALL_H}`} width={size} height={size} preserveAspectRatio="xMidYMid slice" aria-hidden="true">{d.draw()}</svg>;
  if (d.kind === 'floor') return <svg viewBox={`0 0 ${ROOM_W} ${ROOM_H - WALL_H}`} width={size} height={size} preserveAspectRatio="xMidYMid slice" aria-hidden="true">{d.draw()}</svg>;
  const m = Math.max(d.w, d.h) + 8;
  return <svg viewBox={`${(d.w - m) / 2} ${(d.h - m) / 2} ${m} ${m}`} width={size} height={size} aria-hidden="true">{d.draw()}</svg>;
}

export default function Mall({ startShop, me, designs, refreshDesigns, avatar, wearing, wallet, owned, refresh, onWear, go, notify }) {
  const [shop, setShop] = useState(startShop || 'lumiere');
  const [deal, setDeal] = useState(null);
  const [pick, setPick] = useState(null);
  const [busy, setBusy] = useState(false);
  const dialog = useDialog();
  useEffect(() => { db.todaysDeal().then(setDeal).catch(() => {}); }, []);

  const b = BOUTIQUES.find((x) => x.id === shop);
  const stock = useMemo(() => (shop === 'home' ? DECOR.filter((d) => d.price > 0) : SHOP_WEAR().filter((w) => w.shop === shop)), [shop]);
  const mine = new Set(owned);
  const priceOf = (id, base) => (deal?.item_id === id ? deal.deal_price : base);
  const dealItem = deal && (SHOP_WEAR().find((w) => w.id === deal.item_id) || DECOR.find((d) => d.id === deal.item_id));
  const dealShop = dealItem && (dealItem.shop || 'home');

  async function buy(it) {
    const cost = priceOf(it.id, it.price);
    if (!(await dialog.confirm(`Buy ${it.name} for ${cost} ${COIN}?`, { ok: 'Buy it' }))) return;
    setBusy(true);
    try {
      await db.buy(it.id);
      kaching(); cheer(0.8);
      questEvent('buy');
      if (it.kind) {
        // decor goes straight into your room
        let placed = false;
        try { const next = placeNew(await db.room(), it); if (next) { await db.saveRoom(next); placed = true; } } catch { /* still bought; place it in My Room */ }
        notify(placed ? `${it.name} is in your room now ✦ Open My Room to move it.` : `${it.name} is yours ✦ Add it in My Room → Edit.`);
      } else {
        notify(`${it.name} is yours ✦ It's in My Closet → Bought, and in Dress Up.`);
      }
      await refresh();
    } catch (e) {
      notify(e.message);
    }
    setBusy(false);
  }

  const sel = pick && stock.find((x) => x.id === pick);
  const tabs = (
    <div className="mall-tabs" role="tablist">
      <button role="tab" aria-selected={shop === 'friends'} className={`mall-tab friends-tab ${shop === 'friends' ? 'on' : ''}`} onClick={() => { setShop('friends'); setPick(null); }}>
        <Icon name="friends" size={14} /> Friends Market
      </button>
      {BOUTIQUES.map((x) => (
        <button key={x.id} role="tab" aria-selected={shop === x.id} className={`mall-tab ${shop === x.id ? 'on' : ''}`} style={{ '--shop': x.color, '--shop-ink': x.ink }} onClick={() => { setShop(x.id); setPick(null); }}>
          {x.name}{dealShop === x.id && <i className="deal-dot" title="Today's deal is here" />}
        </button>
      ))}
    </div>
  );
  if (shop === 'friends') {
    return (
      <>
        {tabs}
        <section className="shop-banner friends-banner">
          <div className="grow">
            <h3 className="shop-name">Friends Market</h3>
            <p>Pieces your friends designed in the Design Studio. Want to sell your own? Make one, then tap Sell.</p>
          </div>
          <button className="b sm pink" onClick={() => go('studio')}><Icon name="palette" size={16} /> Design &amp; sell</button>
        </section>
        {designs ? <Market me={me} designs={designs} refresh={refreshDesigns} refreshEconomy={refresh} wallet={wallet} onWear={onWear} notify={notify} go={go} /> : null}
      </>
    );
  }
  return (
    <>
      {tabs}
      <section className="shop-banner" style={{ '--shop': b.color, '--shop-ink': b.ink }}>
        <div className="grow">
          <h3 className="shop-name">{b.name}</h3>
          <p>{b.blurb}</p>
        </div>
        <button className="coin-pill" onClick={() => go('daily')} title="Earn more coins"><Icon name="coin" size={18} /> {wallet ? wallet.coins : '…'}</button>
      </section>

      {dealItem && (
        <button className="deal-bar" onClick={() => { setShop(dealShop); setPick(dealItem.id); }}>
          <Icon name="flame" size={18} /> <b>Deal of the day:</b> {dealItem.name} <s>{deal.price}</s> <b>{deal.deal_price} {COIN}</b>
        </button>
      )}

      {sel && shop !== 'home' && (
        <div className="try-on">
          <Chibi avatar={avatar} wearing={putOn(wearing, sel)} size={110} emote="pose" still />
          <div className="grow">
            <b className="label">{sel.name}</b>
            <p className="muted">Trying it on with what you're wearing.</p>
            {mine.has(sel.id)
              ? <button className="b sm go" onClick={() => onWear(sel)}><Icon name="dress" size={16} /> Wear it</button>
              : <button className="b sm pink" disabled={busy} onClick={() => buy(sel)}>Buy for {priceOf(sel.id, sel.price)} {COIN}</button>}
          </div>
        </div>
      )}

      <div className="shop-grid">
        {stock.map((it) => {
          const have = mine.has(it.id);
          const cost = priceOf(it.id, it.price);
          const short = wallet && !have && wallet.coins < cost;
          return (
            <div key={it.id} className={`shop-card ${pick === it.id ? 'on' : ''} ${have ? 'owned' : ''}`}>
              <button className="shop-art" onClick={() => setPick(it.id)} aria-label={`Look at ${it.name}`}>
                {shop === 'home' ? <DecorThumb d={it} size={76} /> : <img src={it.url} alt="" />}
                {deal?.item_id === it.id && <span className="deal-tag">-30%</span>}
              </button>
              <span className="shop-item-name">{it.name}</span>
              {have ? (
                shop === 'home'
                  ? <button className="b sm" onClick={() => go('room')}>In your room</button>
                  : <button className="b sm go" onClick={() => onWear(it)}>Owned · Wear</button>
              ) : (
                <button className={`b sm ${short ? '' : 'pink'}`} disabled={busy} onClick={() => (short ? go('daily') : buy(it))} title={short ? 'Earn more coins' : undefined}>
                  {deal?.item_id === it.id && <s>{it.price}</s>} {cost} {COIN}
                </button>
              )}
            </div>
          );
        })}
      </div>
      <p className="muted">Everything here is from our own made-up fashion houses. Earn coins in Daily Rewards.</p>
    </>
  );
}
