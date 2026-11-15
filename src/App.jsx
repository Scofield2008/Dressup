import { useCallback, useEffect, useState } from 'react';
import { db, isCloud } from './lib/db.js';
import { DEFAULT_AVATAR } from './lib/constants.js';
import Home from './screens/Home.jsx';
import Capture from './screens/Capture.jsx';
import Closet from './screens/Closet.jsx';
import DressUp from './screens/DressUp.jsx';
import Me from './screens/Me.jsx';
import Login from './screens/Login.jsx';

const TABS = [
  { id: 'home', icon: '🏠', label: 'Home' },
  { id: 'closet', icon: '👚', label: 'Closet' },
  { id: 'capture', icon: '＋', label: 'Snap' },
  { id: 'dress', icon: '👗', label: 'Dress up' },
  { id: 'me', icon: '🧸', label: 'Me' },
];
const TITLES = { home: 'Dres Up', closet: 'My Closet', capture: 'Snap a piece', dress: 'Dress Up', me: 'My Character' };

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = still checking
  const [profile, setProfile] = useState(null);
  const [items, setItems] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [wearingIds, setWearingIds] = useState([]);
  const [tab, setTab] = useState('home');
  const [toast, setToast] = useState('');
  const [loadError, setLoadError] = useState('');

  const notify = useCallback((msg) => {
    setToast(msg);
    clearTimeout(notify.t);
    notify.t = setTimeout(() => setToast(''), 2800);
  }, []);

  useEffect(() => {
    db.getUser().then(setUser);
    return db.onAuthChange(setUser);
  }, []);

  useEffect(() => {
    if (!user) return;
    setLoadError('');
    (async () => {
      const [p, its, ofs] = await Promise.all([db.getProfile(), db.listItems(), db.listOutfits()]);
      const prof = { username: p?.username || 'Me', avatar: { ...DEFAULT_AVATAR, ...(p?.avatar || {}) } };
      if (!p?.avatar?.name && p?.username) prof.avatar.name = p.username;
      setProfile(prof);
      setItems(its);
      setOutfits(ofs);
      setWearingIds((prof.avatar.wearing || []).filter((id) => its.some((i) => i.id === id)));
    })().catch((e) => setLoadError(e.message));
  }, [user?.id]);

  const saveProfile = async (next) => setProfile(await db.saveProfile(next));

  const actions = {
    addItem: async (data) => {
      const item = await db.addItem(data);
      setItems((xs) => [item, ...xs]);
    },
    deleteItem: async (item) => {
      await db.deleteItem(item);
      setItems((xs) => xs.filter((x) => x.id !== item.id));
      setWearingIds((ids) => ids.filter((id) => id !== item.id));
      notify('Deleted');
    },
    saveFit: async (name, itemIds) => {
      const o = await db.saveOutfit({ name, itemIds });
      setOutfits((xs) => [o, ...xs]);
      await saveProfile({ ...profile, avatar: { ...profile.avatar, wearing: itemIds } });
      notify('Fit saved 💾');
    },
    deleteOutfit: async (id) => {
      await db.deleteOutfit(id);
      setOutfits((xs) => xs.filter((x) => x.id !== id));
    },
  };

  if (user === undefined) return <div className="splash"><h1 className="logo">Dres Up</h1></div>;
  if (isCloud && !user) return <Login />;
  if (loadError) {
    return (
      <div className="splash">
        <h1 className="logo">Dres Up</h1>
        <p className="error">Couldn't load your closet: {loadError}</p>
        <button className="btn" onClick={() => location.reload()}>Try again</button>
      </div>
    );
  }
  if (!profile) return <div className="splash"><h1 className="logo">Dres Up</h1></div>;

  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const wearingItems = wearingIds.map((id) => byId[id]).filter(Boolean);

  return (
    <div className="app">
      <header className="topbar">
        <h2>{TITLES[tab]}</h2>
        {!isCloud && <span className="pill" title="Saved on this phone only">📱 local</span>}
      </header>

      <main>
        {tab === 'home' && <Home profile={profile} items={items} outfits={outfits} wearingItems={wearingItems} go={setTab} />}
        {tab === 'capture' && <Capture onSave={actions.addItem} notify={notify} />}
        {tab === 'closet' && (
          <Closet
            items={items}
            outfits={outfits}
            avatar={profile.avatar}
            onDeleteItem={actions.deleteItem}
            onDeleteOutfit={actions.deleteOutfit}
            onWear={(item) => {
              setWearingIds((ids) => [...ids.filter((id) => byId[id]?.category !== item.category), item.id]);
              setTab('dress');
            }}
            onLoadOutfit={(pieces) => { setWearingIds(pieces.map((p) => p.id)); setTab('dress'); }}
            go={setTab}
          />
        )}
        {tab === 'dress' && (
          <DressUp
            items={items}
            avatar={profile.avatar}
            wearingIds={wearingIds}
            setWearingIds={setWearingIds}
            onSaveFit={actions.saveFit}
            go={setTab}
            notify={notify}
          />
        )}
        {tab === 'me' && <Me profile={profile} user={user} onSaveProfile={saveProfile} notify={notify} />}
      </main>

      <nav className="tabbar">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`tab ${tab === t.id ? 'on' : ''} ${t.id === 'capture' ? 'big' : ''}`}
            onClick={() => setTab(t.id)}
            aria-label={t.label}
          >
            <span>{t.icon}</span>
          </button>
        ))}
      </nav>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
