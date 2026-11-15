import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import Chibi from '../components/Chibi.jsx';
import { db, isCloud } from '../lib/db.js';
import { Files } from './Closet.jsx';

export default function Friends({ setStatus }) {
  const [friends, setFriends] = useState(null);
  const [open, setOpen] = useState(null);
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!isCloud) return setFriends([]);
    db.listFriends().then(setFriends).catch(() => setFriends([]));
  }, []);
  useEffect(() => {
    setStatus(open ? `${open.username}'s closet` : `${friends?.length || 0} friend(s) online`);
  }, [open, friends, setStatus]);
  useEffect(() => {
    if (!open) return;
    setItems([]);
    db.listItems(open.id).then(setItems).catch(() => setItems([]));
  }, [open]);

  if (!isCloud) {
    return (
      <div className="empty">
        <Icon name="friends" size={48} />
        Friends need the cloud closet. Connect Supabase (see SETUP.md), then send your friends the app.
      </div>
    );
  }
  if (open) {
    const wearing = (open.avatar?.wearing || []).map((id) => items.find((i) => i.id === id)).filter(Boolean);
    return (
      <>
        <button className="b sm" style={{ alignSelf: 'flex-start' }} onClick={() => setOpen(null)}><Icon name="back" size={16} /> Back</button>
        <div className="char-stage"><Chibi avatar={open.avatar} wearing={wearing} size={110} /></div>
        <Files items={items} onOpen={() => {}} />
      </>
    );
  }
  if (friends === null) return <p className="muted">Loading…</p>;
  if (!friends.length) return <div className="empty"><Icon name="friends" size={48} />No friends here yet. Send them the app so they can sign up!</div>;
  return (
    <div className="files">
      {friends.map((f) => (
        <button key={f.id} className="file" onClick={() => setOpen(f)}>
          <div className="thumb"><Chibi avatar={f.avatar} size={56} still /></div>
          <span>{f.username}</span>
        </button>
      ))}
    </div>
  );
}
