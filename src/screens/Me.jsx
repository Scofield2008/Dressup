import { useEffect, useState } from 'react';
import Chibi from '../components/Chibi.jsx';
import Chips from '../components/Chips.jsx';
import Sheet from '../components/Sheet.jsx';
import Closet from './Closet.jsx';
import { HAIRS, HAIR_COLORS, SKINS } from '../lib/constants.js';
import { db, isCloud } from '../lib/db.js';

function FriendView({ friend, onClose }) {
  const [items, setItems] = useState(null);
  const [outfits, setOutfits] = useState([]);
  useEffect(() => {
    db.listItems(friend.id).then(setItems).catch(() => setItems([]));
    db.listOutfits(friend.id).then(setOutfits).catch(() => {});
  }, [friend.id]);
  const wearing = (friend.avatar?.wearing || []).map((id) => items?.find((i) => i.id === id)).filter(Boolean);
  return (
    <Sheet title={`${friend.username}'s closet`} onClose={onClose}>
      <div className="room small">
        <Chibi avatar={friend.avatar} wearing={wearing} size={110} />
      </div>
      <p className="meta center">{items ? `${items.length} pieces · ${outfits.length} fits` : 'Loading…'}</p>
      {items && <Closet items={items} outfits={[]} avatar={friend.avatar} readOnly go={() => {}} />}
    </Sheet>
  );
}

export default function Me({ profile, user, onSaveProfile, notify }) {
  const [draft, setDraft] = useState(profile.avatar);
  const [friends, setFriends] = useState([]);
  const [openFriend, setOpenFriend] = useState(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(profile.avatar);

  useEffect(() => setDraft(profile.avatar), [profile.avatar]);
  useEffect(() => {
    if (isCloud) db.listFriends().then(setFriends).catch(() => {});
  }, []);

  const set = (k) => (v) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <div className="screen me">
      <div className="room small">
        <Chibi avatar={draft} size={110} />
      </div>

      <label className="field-label">
        Name
        <input className="input" value={draft.name || ''} maxLength={20} onChange={(e) => set('name')(e.target.value)} />
      </label>

      <h4>Skin</h4>
      <div className="swatches">
        {SKINS.map((c) => (
          <button key={c} className={`swatch-btn ${draft.skin === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set('skin')(c)} aria-label="skin tone" />
        ))}
      </div>

      <h4>Hair</h4>
      <Chips options={HAIRS} value={draft.hair} onChange={set('hair')} />

      <h4>Hair colour</h4>
      <div className="swatches">
        {HAIR_COLORS.map((c) => (
          <button key={c} className={`swatch-btn ${draft.hairColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set('hairColor')(c)} aria-label="hair colour" />
        ))}
      </div>

      <button
        className="btn primary wide"
        disabled={!dirty}
        onClick={async () => {
          await onSaveProfile({ ...profile, username: draft.name || profile.username, avatar: draft });
          notify('Character saved 💖');
        }}
      >
        Save character
      </button>

      <section className="panel">
        <h4>👯 Friends</h4>
        {!isCloud && <p className="muted">You're in phone-only mode. Connect Supabase (see SETUP.md) to see your friends' closets.</p>}
        {isCloud && friends.length === 0 && <p className="muted">No friends here yet. Send them the app link so they can sign up!</p>}
        <div className="friends">
          {friends.map((f) => (
            <button key={f.id} className="friend" onClick={() => setOpenFriend(f)}>
              <Chibi avatar={f.avatar} size={52} animate={false} />
              <span>{f.username}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h4>⚙️ Account</h4>
        {isCloud ? (
          <>
            <p className="muted">Logged in as {user.email}</p>
            <button className="btn ghost" onClick={() => db.signOut()}>Log out</button>
          </>
        ) : (
          <p className="muted">Phone-only mode: everything is saved on this device.</p>
        )}
      </section>

      {openFriend && <FriendView friend={openFriend} onClose={() => setOpenFriend(null)} />}
    </div>
  );
}
