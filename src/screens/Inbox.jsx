import { useLive } from '../lib/live.js';
import { useEffect, useState } from 'react';
import Empty from '../components/Empty.jsx';
import Icon from '../components/Icon.jsx';
import Chibi from '../components/Chibi.jsx';
import { db, isCloud } from '../lib/db.js';
import { REACTION_META, timeAgo } from '../lib/social.js';

function text(n) {
  const who = <b>@{n.actor?.username || 'someone'}</b>;
  switch (n.kind) {
    case 'reaction': return <>{who} reacted <i>{REACTION_META[n.emoji]?.label || n.emoji}</i> to your post</>;
    case 'comment': return <>{who} commented: “{n.body}”</>;
    case 'friend_request': return <>{who} sent you a friend request</>;
    case 'friend_accept': return <>{who} accepted your friend request ✦</>;
    case 'gift': { const [amt, ...note] = String(n.body || '').split(' · '); return <>{who} sent you <b>{amt} coins</b>{note.length ? <>: “{note.join(' · ')}”</> : ''} 🪙</>; }
    case 'battle': return <>{who} challenged you to a fit battle: “{n.body}”</>;
    case 'listing': { const [pr, ...nm] = String(n.body || '').split(' · '); return <>{who} put “{nm.join(' · ')}” in the Friends Market for {pr} coins 🛍️</>; }
    case 'sale': { const [amt, ...nm] = String(n.body || '').split(' · '); return <>{who} bought your design “{nm.join(' · ')}” (+{amt} coins) 🛍️</>; }
    case 'party': return <>{who} invited you to a party: “{n.body}” 🎉</>;
    case 'battle_live': return <>{who} accepted your fit battle “{n.body}”. Voting is open!</>;
    case 'styled': return <>{who} styled a fit for you{n.body ? `: “${n.body}”` : ''}</>;
    default: return who;
  }
}

function StyledView({ n, me, allItems, onWear, onSaveFit, onBack, notify }) {
  const [s, setS] = useState(undefined);
  useEffect(() => { db.getSuggestion(n.suggestionId).then(setS).catch(() => setS(null)); }, [n.suggestionId]);
  if (s === undefined) return <p className="muted">Loading…</p>;
  if (!s) return <><button className="b sm" onClick={onBack}><Icon name="back" size={16} /> Back</button><p className="muted">This style was deleted.</p></>;
  const byId = Object.fromEntries(allItems.map((i) => [i.id, i]));
  const pieces = s.itemIds.map((id) => byId[id]).filter(Boolean);
  return (
    <>
      <button className="b sm" style={{ alignSelf: 'flex-start' }} onClick={onBack}><Icon name="back" size={16} /> Back</button>
      <p><b>@{n.actor?.username}</b> put this together for you{s.note ? `: “${s.note}”` : ''}</p>
      <div className="char-stage"><Chibi avatar={me.avatar} wearing={pieces} size={130} emote="heart" /></div>
      <div className="thumbs" style={{ justifyContent: 'center' }}>{pieces.map((p) => <img key={p.id} src={p.url} alt="" />)}</div>
      {pieces.length < s.itemIds.length && <p className="muted">Some pieces were deleted from your closet.</p>}
      <div className="row">
        <button className="b pink grow" onClick={() => onWear(pieces)}><Icon name="dress" size={18} /> Wear it</button>
        <button className="b go grow" onClick={async () => { await onSaveFit(`Styled by @${n.actor?.username}`, pieces.map((p) => p.id)); }}><Icon name="save" size={18} /> Save fit</button>
        <button className="b icon-only" aria-label="Delete" onClick={async () => { await db.deleteSuggestion(s.id); notify('Deleted'); onBack(); }}><Icon name="trash" size={18} /></button>
      </div>
    </>
  );
}

export default function Inbox({ me, allItems, go, onWear, onSaveFit, onRead, notify, setStatus }) {
  const [list, setList] = useState(null);
  const [open, setOpen] = useState(null);
  const load = () => db.listNotifications().then((l) => {
    setList(l);
    if (l.some((n) => !n.read)) setTimeout(() => db.markNotificationsRead().then(onRead).catch(() => {}), 1200);
  }).catch((e) => { notify(e.message); setList((x) => x || []); });
  useEffect(() => { load(); }, []);
  useLive((e) => e.kind === 'notification', load);
  useEffect(() => { setStatus(list ? `${list.filter((n) => !n.read).length} new` : 'Loading…'); }, [list, setStatus]);

  if (!isCloud) return <div className="empty"><Icon name="chat" size={48} />Notifications need the cloud closet (Supabase). Daily Fit Check reminders still work on the Android app.</div>;
  if (open) return <StyledView n={open} me={me} allItems={allItems} onWear={onWear} onSaveFit={onSaveFit} onBack={() => setOpen(null)} notify={notify} />;
  if (list === null) return <p className="muted">Loading…</p>;
  if (!list.length) return <Empty emote="sleep" title="All quiet">No notifications yet. Post a fit and add friends!</Empty>;
  return list.map((n) => (
    <div key={n.id} className={`notif ${n.read ? '' : 'unread'}`}>
      <Chibi avatar={n.actor?.avatar} size={36} crop="head" still />
      <p>{text(n)}<small>{timeAgo(n.createdAt)}</small></p>
      {n.kind === 'styled' && <button className="b sm pink" onClick={() => setOpen(n)}>View</button>}
      {(n.kind === 'battle' || n.kind === 'battle_live') && <button className="b sm pink" onClick={() => go('battle')}>Open</button>}
      {n.kind === 'sale' && <button className="b sm pink" onClick={() => go('studio')}>Open</button>}
      {n.kind === 'listing' && <button className="b sm pink" onClick={() => go('mall', { shop: 'friends' })}>See it</button>}
      {n.kind === 'party' && <button className="b sm pink" onClick={() => go('party')}>Open</button>}
      {n.kind === 'friend_request' && <button className="b sm go" onClick={() => go('friends')}>Open</button>}
      {(n.kind === 'reaction' || n.kind === 'comment') && <button className="b sm" onClick={() => go('feed')}>See</button>}
    </div>
  ));
}
