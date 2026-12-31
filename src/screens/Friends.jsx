import { useLive } from '../lib/live.js';
import { useEffect, useState } from 'react';
import Empty from '../components/Empty.jsx';
import Icon from '../components/Icon.jsx';
import Chibi from '../components/Chibi.jsx';
import { Tabs } from '../components/Win.jsx';
import { useDialog } from '../components/Dialogs.jsx';
import { db, isCloud } from '../lib/db.js';
import { questEvent } from '../lib/economy.js';
import { Files } from './Closet.jsx';
import { PostCard } from './Feed.jsx';
import StyleFriend from '../components/StyleFriend.jsx';
import { DnaBadge } from './Quiz.jsx';
import { SafetyMenu } from '../components/Safety.jsx';

function Person({ p, children, onOpen }) {
  return (
    <div className="person">
      <button className="who" onClick={onOpen} disabled={!onOpen}>
        <Chibi avatar={p.avatar} size={40} crop="head" still />
        <span><b>{p.avatar?.name || p.username}</b><small>@{p.username}</small></span>
      </button>
      <div className="row" style={{ flexWrap: 'nowrap' }}>{children}</div>
    </div>
  );
}

function GiftCoins({ friend, notify, onDone }) {
  const [amount, setAmount] = useState(25);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  async function send() {
    setBusy(true);
    try {
      const r = await db.giftCoins(friend.id, amount, note.trim());
      window.dispatchEvent(new CustomEvent('dresup:coins', { detail: { coins: r.coins, amount: 0 } }));
      notify(`Sent ${amount} coins to @${friend.username} 🪙`);
      onDone();
    } catch (e) {
      notify(e.message);
    }
    setBusy(false);
  }
  return (
    <div className="gift-box">
      <b className="label">Send coins to @{friend.username}</b>
      <div className="row">
        {[10, 25, 50, 100, 200].map((n) => <button key={n} className={`b sm ${amount === n ? 'pink' : ''}`} onClick={() => setAmount(n)}>{n}</button>)}
      </div>
      <input className="field" maxLength={60} placeholder="Add a note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="row">
        <button className="b grow" onClick={onDone}>Cancel</button>
        <button className="b go grow" disabled={busy} onClick={send}>{busy ? 'Sending…' : `Send ${amount} coins`}</button>
      </div>
      <small className="muted">Up to 3 gifts and 300 coins a day.</small>
    </div>
  );
}

export function Profile({ person, me, friendship, onBack, onUnfriend, onBlocked, notify, onMessage, onVisitRoom }) {
  const dialog = useDialog();
  const [tab, setTab] = useState('posts');
  const [styling, setStyling] = useState(false);
  const [gifting, setGifting] = useState(false);
  const [items, setItems] = useState(null);
  const [posts, setPosts] = useState(null);
  useEffect(() => {
    db.listItems(person.id).then(setItems).catch(() => setItems([]));
    db.listFeed({ userId: person.id }).then(setPosts).catch(() => setPosts([]));
  }, [person.id]);
  const wearing = (person.avatar?.wearing || []).map((id) => items?.find((i) => i.id === id)).filter(Boolean);
  if (styling) return <StyleFriend friend={person} items={items || []} notify={notify} onDone={() => setStyling(false)} />;
  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button className="b sm" onClick={onBack}><Icon name="back" size={16} /> Back</button>
        {person.id !== me?.id && <SafetyMenu person={person} kind="user" dialog={dialog} notify={notify} onBlocked={onBlocked || onBack} />}
      </div>
      {gifting && <GiftCoins friend={person} notify={notify} onDone={() => setGifting(false)} />}
      <section className="profile-card">
        <div className="char-stage"><Chibi avatar={person.avatar} wearing={wearing} size={110} /></div>
        <div className="profile-info">
          <b className="label" style={{ fontSize: 20 }}>{person.avatar?.name || person.username}</b>
          <span className="muted">@{person.username}</span>
          {person.mood && <span className="mood">Mood: {person.mood}</span>}
          {person.avatar?.styleType && <div className="row"><DnaBadge code={person.avatar.styleType} /></div>}
          {person.bio && <p>{person.bio}</p>}
          {(person.avatar?.badges || []).length > 0 && <div className="row">{person.avatar.badges.map((b) => <span key={b.key} className="badge-check"><Icon name="crown" size={12} /> {b.name}</span>)}</div>}
          {friendship && onMessage && <button className="b sm go" onClick={() => onMessage(person)}><Icon name="mail" size={16} /> Message</button>}
          {friendship && <button className="b sm pink" onClick={() => setStyling(true)}><Icon name="dress" size={16} /> Style them</button>}
          {friendship && <button className="b sm" onClick={() => setGifting((g) => !g)}><Icon name="coin" size={16} /> Send coins</button>}
          {friendship && onVisitRoom && <button className="b sm" onClick={() => onVisitRoom({ ...person, wearingItems: wearing })}><Icon name="home" size={16} /> Visit room</button>}
          {friendship && onUnfriend && (
            <button className="b sm" onClick={onUnfriend}>Unfriend</button>
          )}
        </div>
      </section>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'posts', label: `Posts${posts ? ` (${posts.length})` : ''}`, icon: 'globe' }, { id: 'closet', label: `Closet${items ? ` (${items.length})` : ''}`, icon: 'closet' }]} />
      <div className="tab-panel">
        {tab === 'posts' && (posts === null ? <span className="muted">Loading…</span> : posts.length ? posts.map((p) => (
          <PostCard key={p.id} post={p} me={me} notify={notify} onChange={(np) => setPosts((xs) => xs.map((x) => (x.id === np.id ? np : x)))} onDelete={(id) => setPosts((xs) => xs.filter((x) => x.id !== id))} />
        )) : <span className="muted">No posts yet.</span>)}
        {tab === 'closet' && (items === null ? <span className="muted">Loading…</span> : items.length ? <Files items={items} onOpen={() => {}} /> : <span className="muted">Closet is empty.</span>)}
      </div>
    </>
  );
}

export default function Friends({ me, notify, setStatus, onCounts, openPerson, clearOpenPerson, openChat, onVisitRoom }) {
  const dialog = useDialog();
  const [tab, setTab] = useState('friends');
  const [data, setData] = useState({ friends: [], incoming: [], outgoing: [] });
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(null);

  const load = () => db.getFriendships().then((d) => { setData(d); onCounts?.(d.incoming.length); }).catch((e) => notify(e.message));
  useEffect(() => { if (isCloud) load(); }, []);
  useLive((e) => e.kind === 'notification' && String(e.note).startsWith('friend'), load);
  useEffect(() => {
    if (openPerson) { setOpen(openPerson); clearOpenPerson?.(); }
  }, [openPerson, clearOpenPerson]);
  useEffect(() => {
    setStatus(open ? `@${open.username}` : `${data.friends.length} friend(s) · ${data.incoming.length} request(s)`);
  }, [open, data, setStatus]);
  useEffect(() => {
    if (!isCloud || q.trim().length < 2) return setResults([]);
    const t = setTimeout(() => db.searchUsers(q).then(setResults).catch(() => setResults([])), 250);
    return () => clearTimeout(t);
  }, [q]);

  if (!isCloud) {
    return (
      <div className="empty">
        <Icon name="friends" size={48} />
        Friends need the cloud closet. Connect Supabase (see SETUP.md), then everyone signs up in the app and adds each other by @username.
      </div>
    );
  }

  const relation = (id) => {
    if (data.friends.some((f) => f.profile.id === id)) return 'friend';
    if (data.incoming.some((f) => f.profile.id === id)) return 'incoming';
    if (data.outgoing.some((f) => f.profile.id === id)) return 'outgoing';
    return 'none';
  };
  const fidOf = (id) => [...data.friends, ...data.incoming, ...data.outgoing].find((f) => f.profile.id === id)?.fid;
  const act = async (fn, msg, quest) => {
    try {
      await fn();
      if (quest) questEvent(quest);
      if (msg) notify(msg);
      await load();
    } catch (e) {
      notify(e.message);
    }
  };

  if (open) {
    const fid = fidOf(open.id);
    return (
      <Profile
        person={open}
        me={me}
        friendship={relation(open.id) === 'friend'}
        notify={notify}
        onMessage={openChat}
        onVisitRoom={onVisitRoom}
        onBack={() => setOpen(null)}
        onBlocked={() => { setOpen(null); load(); }}
        onUnfriend={async () => {
          if (await dialog.confirm(`Unfriend @${open.username}?`, { icon: 'warn', ok: 'Unfriend' })) {
            await act(() => db.removeFriendship(fid), 'Unfriended');
            setOpen(null);
          }
        }}
      />
    );
  }

  return (
    <>
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'friends', label: `Friends (${data.friends.length})`, icon: 'friends' },
          { id: 'requests', label: `Requests${data.incoming.length ? ` (${data.incoming.length})` : ''}`, icon: 'heart' },
          { id: 'add', label: 'Add', icon: 'search' },
          { id: 'blocked', label: 'Blocked', icon: 'block' },
        ]}
      />
      <div className="tab-panel">
        {tab === 'friends' && (data.friends.length ? data.friends.map((f) => (
          <Person key={f.fid} p={f.profile} onOpen={() => setOpen(f.profile)}>
            <button className="b sm" onClick={() => setOpen(f.profile)}>View</button>
          </Person>
        )) : (
          <Empty emote="wave" title="No friends yet" style={{ padding: 16 }}>
            <button className="b go" onClick={() => setTab('add')}><Icon name="search" size={18} /> Find by @username</button>
            <span className="muted">Your username: @{me.username}</span>
          </Empty>
        ))}

        {tab === 'requests' && (
          <>
            {data.incoming.length === 0 && data.outgoing.length === 0 && <span className="muted">No requests right now.</span>}
            {data.incoming.map((f) => (
              <Person key={f.fid} p={f.profile}>
                <button className="b sm go" onClick={() => act(() => db.acceptFriend(f.fid), `You and @${f.profile.username} are friends now ✦`, 'friend')}>Accept</button>
                <button className="b sm" onClick={() => act(() => db.removeFriendship(f.fid))}>Decline</button>
              </Person>
            ))}
            {data.outgoing.length > 0 && <span className="label">Sent</span>}
            {data.outgoing.map((f) => (
              <Person key={f.fid} p={f.profile}>
                <span className="muted">Pending</span>
                <button className="b sm" onClick={() => act(() => db.removeFriendship(f.fid))}>Cancel</button>
              </Person>
            ))}
          </>
        )}

        {tab === 'blocked' && <BlockedList notify={notify} />}

        {tab === 'add' && (
          <>
            <input className="field" placeholder="Their exact @username" value={q} autoCapitalize="none" autoCorrect="off" onChange={(e) => setQ(e.target.value)} />
            <span className="muted">Your username is @{me.username}. Share it so friends can add you.</span>
            {q.trim().length >= 3 && results.length === 0 && <span className="muted">No one with that exact username yet.</span>}
            {results.map((p) => {
              const rel = relation(p.id);
              return (
                <Person key={p.id} p={p}>
                  {rel === 'friend' && <span className="muted">Friends ✓</span>}
                  {rel === 'outgoing' && <span className="muted">Requested</span>}
                  {rel === 'incoming' && <button className="b sm go" onClick={() => act(() => db.acceptFriend(fidOf(p.id)), 'Friend added ✦', 'friend')}>Accept</button>}
                  {rel === 'none' && <button className="b sm go" onClick={() => act(() => db.sendFriendRequest(p.id), `Request sent to @${p.username}`, 'friend')}>Add friend</button>}
                </Person>
              );
            })}
          </>
        )}
      </div>
    </>
  );
}

function BlockedList({ notify }) {
  const [list, setList] = useState(null);
  const load = () => db.myBlocks().then(setList).catch(() => setList([]));
  useEffect(() => { load(); }, []);
  if (list === null) return <span className="muted">Loading…</span>;
  return (
    <>
      <span className="muted">Blocked people can’t find you, message you or send you requests. They aren’t told they’re blocked.</span>
      {list.length === 0 && <span className="muted">You haven’t blocked anyone.</span>}
      {list.map((p) => (
        <div key={p.id} className="person">
          <Icon name="block" size={26} />
          <span className="grow"><b>@{p.username}</b></span>
          <button className="b sm" onClick={async () => { try { await db.unblockUser(p.id); notify(`Unblocked @${p.username}`); load(); } catch (e) { notify(e.message); } }}>Unblock</button>
        </div>
      ))}
    </>
  );
}
