// DressUp Messenger: friends-only 1:1 chat, live, with fit sharing.
import { useEffect, useRef, useState } from 'react';
import { swoosh } from '../lib/sfx.js';
import { questEvent } from '../lib/economy.js';
import Empty from '../components/Empty.jsx';
import Icon from '../components/Icon.jsx';
import Chibi from '../components/Chibi.jsx';
import { useDialog } from '../components/Dialogs.jsx';
import { SafetyMenu } from '../components/Safety.jsx';
import { db, isCloud } from '../lib/db.js';
import { BUILTINS } from '../lib/builtins.js';
import { timeAgo } from '../lib/social.js';

const STARTER = Object.fromEntries(BUILTINS.map((b) => [b.id, b]));

export function chime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [660, 880].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.05, ctx.currentTime + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.09 + 0.12);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.09);
      o.stop(ctx.currentTime + i * 0.09 + 0.13);
    });
    setTimeout(() => ctx.close(), 600);
  } catch { /* no audio */ }
}

function FitCard({ ids, owner, myItems, theirItems }) {
  const pool = { ...STARTER };
  for (const i of [...myItems, ...theirItems]) pool[i.id] = i;
  const pieces = ids.map((id) => pool[id]).filter(Boolean);
  return (
    <div className="fit-card">
      <Chibi avatar={owner?.avatar} wearing={pieces} size={70} still />
      <div className="thumbs">{pieces.map((p) => <img key={p.id} src={p.url} alt="" />)}</div>
    </div>
  );
}

function Chat({ me, friend, online, myItems, wearingIds, onBack, setStatus, notify }) {
  const dialog = useDialog();
  const [msgs, setMsgs] = useState(null);
  const [text, setText] = useState('');
  const [theirItems, setTheirItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    db.listMessages(friend.id).then((m) => { setMsgs(m); db.markChatRead(friend.id).catch(() => {}); }).catch((e) => { notify(e.message); setMsgs([]); });
    db.listItems(friend.id).then(setTheirItems).catch(() => {});
    const onDm = (e) => {
      const m = e.detail;
      if (m.sender !== friend.id) return;
      setMsgs((xs) => [...(xs || []), m]);
      db.markChatRead(friend.id).catch(() => {});
    };
    window.addEventListener('dresup:dm', onDm);
    return () => window.removeEventListener('dresup:dm', onDm);
  }, [friend.id]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [msgs?.length]);
  useEffect(() => { setStatus(`Chatting with @${friend.username}${online ? ' · online' : ''}`); }, [friend.username, online, setStatus]);

  async function send(payload) {
    setBusy(true);
    try {
      const m = await db.sendMessage(friend.id, payload);
      setMsgs((xs) => [...(xs || []), m]);
      swoosh();
      setText('');
      questEvent('dm');
    } catch (e) {
      notify(e.message);
    }
    setBusy(false);
  }

  return (
    <div className="chat">
      <header className="chat-head">
        <button className="b sm icon-only" onClick={onBack} aria-label="Back to buddy list"><Icon name="back" size={16} /></button>
        <Chibi avatar={friend.avatar} size={36} crop="head" still />
        <span className="grow">
          <b>{friend.avatar?.name || friend.username}</b> <i className={`dot ${online ? 'on' : ''}`} />
          <small>{friend.mood ? `“${friend.mood}”` : `@${friend.username}`}</small>
        </span>
        {(() => {
          const last = [...(msgs || [])].reverse().find((m) => m.sender === friend.id && m.id);
          return <SafetyMenu person={friend} kind={last ? 'message' : 'user'} refId={last?.id || null} dialog={dialog} notify={notify} onBlocked={onBack} />;
        })()}
      </header>
      <div className="msgs">
        {msgs === null && <p className="muted">Loading…</p>}
        {msgs?.length === 0 && <p className="muted" style={{ textAlign: 'center' }}>Say hi to @{friend.username} 👋</p>}
        {msgs?.map((m) => {
          const mine = m.sender === me.id;
          return (
            <div key={m.id} className={`msg ${mine ? 'mine' : ''}`}>
              {m.itemIds.length > 0 && <FitCard ids={m.itemIds} owner={mine ? me : friend} myItems={myItems} theirItems={theirItems} />}
              {m.body && <p>{m.body}</p>}
              <small>
                {timeAgo(m.createdAt)}{mine && m.read ? ' · seen' : ''}
                {mine && (
                  <button className="x" aria-label="Unsend" onClick={async () => {
                    if (!(await dialog.confirm('Unsend this message?', { ok: 'Unsend' }))) return;
                    await db.deleteMessage(m.id);
                    setMsgs((xs) => xs.filter((x) => x.id !== m.id));
                  }}>unsend</button>
                )}
              </small>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); if (text.trim()) send({ body: text.trim() }); }}>
        <button type="button" className="b sm icon-only" title="Send my current fit" aria-label="Send my current fit" disabled={busy || !wearingIds.length} onClick={() => send({ body: text.trim(), itemIds: wearingIds })}>
          <Icon name="dress" size={18} />
        </button>
        <input className="field" placeholder="Type a message…" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="b sm go" disabled={busy || !text.trim()}>Send</button>
      </form>
    </div>
  );
}

export default function Messenger({ go, me, online, myItems, wearingIds, pendingShare, clearShare, openWith, clearOpenWith, onUnreadChange, onSaveProfile, profile, setStatus, notify }) {
  const [convos, setConvos] = useState(null);
  const [open, setOpen] = useState(null);
  const [away, setAway] = useState(profile.mood || '');

  const load = () => db.listConversations().then((c) => { setConvos(c); onUnreadChange?.(c.reduce((n, x) => n + x.unread, 0)); }).catch((e) => { notify(e.message); setConvos([]); });
  useEffect(() => { if (isCloud) load(); }, [open]);
  useEffect(() => {
    if (openWith) { setOpen(openWith); clearOpenWith?.(); }
  }, [openWith, clearOpenWith]);
  useEffect(() => {
    const onDm = () => { if (!open) load(); };
    window.addEventListener('dresup:dm', onDm);
    return () => window.removeEventListener('dresup:dm', onDm);
  }, [open]);
  useEffect(() => {
    if (!open) setStatus(convos ? `${convos.filter((c) => online.has(c.friend.id)).length} buddy(s) online` : 'Signing on…');
  }, [convos, online, open, setStatus]);

  if (!isCloud) return <div className="empty"><Icon name="mail" size={48} />Messenger needs the cloud closet (Supabase).</div>;
  if (open) return <Chat me={me} friend={open} online={online.has(open.id)} myItems={myItems} wearingIds={wearingIds} onBack={() => setOpen(null)} setStatus={setStatus} notify={notify} />;

  const on = (convos || []).filter((c) => online.has(c.friend.id));
  const off = (convos || []).filter((c) => !online.has(c.friend.id));
  const row = (c) => (
    <button key={c.friend.id} className="buddy" onClick={async () => {
      if (pendingShare) {
        try {
          await db.sendMessage(c.friend.id, { body: pendingShare.body || 'Rate my fit 👀', itemIds: pendingShare.itemIds });
          notify(`Fit sent to @${c.friend.username} ✦`);
          clearShare();
        } catch (e) {
          return notify(e.message);
        }
      }
      setOpen(c.friend);
    }}>
      <Chibi avatar={c.friend.avatar} size={36} crop="head" still />
      <span className="grow">
        <b>{c.friend.avatar?.name || c.friend.username}</b> <i className={`dot ${online.has(c.friend.id) ? 'on' : ''}`} />
        <small>{c.last ? `${c.last.sender === me.id ? 'You: ' : ''}${c.last.body || 'sent a fit ✦'} · ${timeAgo(c.last.createdAt)}` : c.friend.mood ? `“${c.friend.mood}”` : `@${c.friend.username}`}</small>
      </span>
      {c.unread > 0 && <i className="unread">{c.unread}</i>}
    </button>
  );

  return (
    <>
      <section className="me-bar">
        <Chibi avatar={me.avatar} size={40} crop="head" still />
        <form className="grow" onSubmit={(e) => { e.preventDefault(); onSaveProfile({ ...profile, mood: away.trim() }).then(() => notify('Away message saved')); }}>
          <span className="label">My away message</span>
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <input className="field" maxLength={40} placeholder="brb thrifting…" value={away} onChange={(e) => setAway(e.target.value)} />
            <button className="b sm" disabled={away === (profile.mood || '')}>Set</button>
          </div>
        </form>
      </section>
      {pendingShare && (
        <div className="checkin">
          <Icon name="dress" size={32} />
          <span className="grow"><b>Send your fit</b><span className="muted">Tap a buddy to send it.</span></span>
          <button className="b sm" onClick={clearShare}>Cancel</button>
        </div>
      )}
      {convos === null && <p className="muted">Signing on…</p>}
      {convos?.length === 0 && (
        <Empty emote="chill" title="No chats yet">
          Add a friend and you can chat, send fits and trade style tips here.
          {go && <div style={{ marginTop: 8 }}><button className="b sm pink" onClick={() => go('friends')}><Icon name="friends" size={16} /> Find friends</button></div>}
        </Empty>
      )}
      {convos && convos.length > 0 && (
        <div className="buddies">
          <span className="group-title">▾ Online ({on.length})</span>
          {on.map(row)}
          <span className="group-title">▾ Offline ({off.length})</span>
          {off.map(row)}
        </div>
      )}
    </>
  );
}
