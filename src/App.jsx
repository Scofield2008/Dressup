import { useCallback, useEffect, useState } from 'react';
import { db, isCloud } from './lib/db.js';
import { DEFAULT_AVATAR } from './lib/constants.js';
import { BUILTINS } from './lib/builtins.js';
import { applyTheme, loadTheme, saveTheme, THEMES } from './lib/theme.js';
import { DialogProvider } from './components/Dialogs.jsx';
import Icon from './components/Icon.jsx';
import { Window } from './components/Win.jsx';
import Desktop, { APPS } from './screens/Desktop.jsx';
import Closet, { Fits } from './screens/Closet.jsx';
import Snap from './screens/Snap.jsx';
import DressUp from './screens/DressUp.jsx';
import Character from './screens/Character.jsx';
import Friends from './screens/Friends.jsx';
import Feed from './screens/Feed.jsx';
import InstallHint from './components/InstallHint.jsx';
import Display from './screens/Display.jsx';
import Wizard from './screens/Wizard.jsx';
import Login from './screens/Login.jsx';
import Boot from './screens/Boot.jsx';

const appById = Object.fromEntries(APPS.map((a) => [a.id, a]));

function Clock() {
  const [t, setT] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 15000);
    return () => clearInterval(id);
  }, []);
  return <span>{t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>;
}

export default function App() {
  const [theme, setThemeState] = useState(loadTheme);
  const [boot, setBoot] = useState(2); // 2 = showing, 1 = fading, 0 = gone
  const [user, setUser] = useState(undefined);
  const [profile, setProfile] = useState(null);
  const [items, setItems] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [wearingIds, setWearingIds] = useState([]);
  const [layout, setLayout] = useState({});
  const [bg, setBg] = useState('radial-gradient(circle at 50% 35%,#ffffff,#d6d0ef)');
  const [win, setWin] = useState(null);
  const [startOpen, setStartOpen] = useState(false);
  const [status, setStatus] = useState('');
  const [toast, setToast] = useState('');
  const [loadError, setLoadError] = useState('');
  const [requests, setRequests] = useState(0);
  const [openPerson, setOpenPerson] = useState(null);
  const [composeRequest, setComposeRequest] = useState(null);

  useEffect(() => applyTheme(theme), [theme]);
  const setTheme = useCallback((t) => {
    setThemeState(t);
    return saveTheme(t);
  }, []);

  useEffect(() => {
    const a = setTimeout(() => setBoot(1), 1500);
    const b = setTimeout(() => setBoot(0), 1900);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);

  const clearOpenPerson = useCallback(() => setOpenPerson(null), []);
  const clearCompose = useCallback(() => setComposeRequest(null), []);
  const notify = useCallback((msg) => {
    setToast(msg);
    clearTimeout(notify.t);
    notify.t = setTimeout(() => setToast(''), 3000);
  }, []);

  // windows + phone back button
  const open = useCallback((id) => {
    setStartOpen(false);
    setStatus('');
    if (history.state?.win) history.replaceState({ win: id }, '');
    else history.pushState({ win: id }, '');
    setWin(id);
  }, []);
  const close = useCallback(() => {
    if (history.state?.win) history.back();
    else setWin(null);
  }, []);
  useEffect(() => {
    const onPop = (e) => setWin(e.state?.win || null);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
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
      const avatar = { ...DEFAULT_AVATAR, ...(p?.avatar || {}) };
      if (!p?.avatar?.name && p?.username) avatar.name = p.username;
      const prof = { id: user.id, username: p?.username || avatar.name, avatar, bio: p?.bio || '', mood: p?.mood || '' };
      setProfile(prof);
      setItems(its);
      setOutfits(ofs);
      setWearingIds((avatar.wearing || []).filter((id) => its.some((i) => i.id === id) || BUILTINS.some((b) => b.id === id)));
    })().catch((e) => setLoadError(e.message));
  }, [user?.id]);

  useEffect(() => {
    if (!isCloud || !user) return;
    const poll = () => db.getFriendships().then((d) => setRequests(d.incoming.length)).catch(() => {});
    poll();
    const id = setInterval(poll, 60000);
    return () => clearInterval(id);
  }, [user?.id]);

  const saveProfile = async (next) => {
    const saved = await db.saveProfile(next);
    setProfile({ ...next, ...saved, avatar: { ...next.avatar, ...(saved?.avatar || {}) } });
  };

  const actions = {
    addItem: async (data) => {
      const item = await db.addItem(data);
      setItems((xs) => [item, ...xs]);
    },
    updateItem: async (item, patch) => {
      const next = await db.updateItem(item, patch);
      setItems((xs) => xs.map((x) => (x.id === item.id ? next : x)));
      notify('Changes applied');
    },
    deleteItem: async (item) => {
      await db.deleteItem(item);
      setItems((xs) => xs.filter((x) => x.id !== item.id));
      setWearingIds((ids) => ids.filter((id) => id !== item.id));
      notify('Moved to the Recycle Bin… jk, it\'s gone');
    },
    saveFit: async (name, itemIds, meta) => {
      const o = await db.saveOutfit({ name, itemIds, layout: meta });
      setOutfits((xs) => [o, ...xs]);
      await saveProfile({ ...profile, avatar: { ...profile.avatar, wearing: itemIds } });
      notify('Fit saved to C:\\My Fits ✦');
    },
    deleteOutfit: async (id) => {
      await db.deleteOutfit(id);
      setOutfits((xs) => xs.filter((x) => x.id !== id));
    },
    wear: (item) => {
      const byId = Object.fromEntries([...items, ...BUILTINS].map((i) => [i.id, i]));
      setWearingIds((ids) => [...ids.filter((id) => byId[id]?.category !== item.category), item.id]);
      open('dress');
    },
    loadFit: (o, pieces) => {
      setWearingIds(pieces.map((p) => p.id));
      setLayout(o.layout?.boxes || {});
      if (o.layout?.bg) setBg(o.layout.bg);
      open('dress');
    },
  };

  const showBoot = boot > 0 && <Boot out={boot === 1} />;

  if (user === undefined || (user && !profile && !loadError)) {
    return <><div className="desktop" />{showBoot || <Boot />}</>;
  }
  if (isCloud && !user) return <><div className="desktop" /><Login />{showBoot}</>;
  if (loadError) {
    return (
      <>
        <div className="desktop" />
        <div className="login-wrap">
          <Window title="Error" icon="warn" className="login-win">
            <p>Couldn't load your closet: {loadError}</p>
            <button className="b" onClick={() => location.reload()}>Try again</button>
          </Window>
        </div>
      </>
    );
  }

  const allItems = [...items, ...BUILTINS];
  const byId = Object.fromEntries(allItems.map((i) => [i.id, i]));
  const wearing = wearingIds.map((id) => byId[id]).filter(Boolean);
  const avatar = profile.avatar;
  const me = { ...profile, id: user.id };
  const app = win && appById[win];
  const darkWall = THEMES[theme.theme]?.dark || !!theme.wallPhoto;

  const content = {
    closet: <Closet items={items} starter={BUILTINS} onAdd={async (d) => { await actions.addItem(d); notify('Your version is in My Closet ✦'); }} onUpdate={actions.updateItem} onDelete={actions.deleteItem} onWear={actions.wear} go={open} setStatus={setStatus} />,
    snap: <Snap onSave={actions.addItem} notify={notify} setStatus={setStatus} />,
    dress: (
      <DressUp
        items={items}
        starter={BUILTINS}
        avatar={avatar}
        wearingIds={wearingIds}
        setWearingIds={setWearingIds}
        layout={layout}
        setLayout={setLayout}
        bg={bg}
        setBg={setBg}
        onSaveFit={actions.saveFit}
        onPost={(req) => { setComposeRequest(req); open('feed'); }}
        go={open}
        notify={notify}
        setStatus={setStatus}
      />
    ),
    fits: <Fits items={allItems} outfits={outfits} avatar={avatar} onLoad={actions.loadFit} onDelete={actions.deleteOutfit} go={open} />,
    me: <Character profile={profile} items={items} outfits={outfits} wearing={wearing} user={user} onSaveProfile={saveProfile} notify={notify} setStatus={setStatus} />,
    friends: (
      <Friends
        me={me}
        notify={notify}
        setStatus={setStatus}
        onCounts={setRequests}
        openPerson={openPerson}
        clearOpenPerson={clearOpenPerson}
      />
    ),
    feed: (
      <Feed
        me={me}
        notify={notify}
        setStatus={setStatus}
        go={open}
        openProfile={(person) => {
          if (!person || person.id === me.id) return open('me');
          setOpenPerson(person);
          open('friends');
        }}
        composeRequest={composeRequest}
        clearCompose={clearCompose}
      />
    ),
    display: <Display theme={theme} setTheme={setTheme} notify={notify} setStatus={setStatus} />,
  };

  return (
    <DialogProvider>
      <Desktop avatar={avatar} wearing={wearing} items={items} open={open} dark={darkWall} badges={{ friends: requests }} />
      <InstallHint />

      {app && (
        <Window
          key={win}
          title={win === 'fits' ? `${app.file} — ${outfits.length} fit(s)` : app.file}
          icon={app.icon}
          onClose={close}
          className="app-win"
          bodyClass={win === 'dress' ? 'fill' : ''}
          status={status || 'Ready'}
          menu={[{ label: 'File' }, { label: 'Edit' }, { label: 'View' }, { label: 'Help' }]}
        >
          {content[win]}
        </Window>
      )}

      {startOpen && <div className="scrim" onClick={() => setStartOpen(false)} />}
      {startOpen && (
        <div className="start-menu" role="menu">
          <div className="start-side">Dres<b>Up</b> 2000</div>
          <div className="start-items">
            {APPS.map((a) => (
              <button key={a.id} className="start-item" role="menuitem" onClick={() => open(a.id)}>
                <Icon name={a.icon} size={24} /> {a.label}
              </button>
            ))}
            {isCloud && (
              <>
                <div className="start-sep" />
                <button className="start-item" role="menuitem" onClick={() => db.signOut()}><Icon name="logout" size={24} /> Log off {profile.username}</button>
              </>
            )}
          </div>
        </div>
      )}

      <footer className="taskbar">
        <button className={`start ${startOpen ? 'on' : ''}`} onClick={() => setStartOpen((s) => !s)} aria-expanded={startOpen}>
          <Icon name="sparkle" size={22} /> start
        </button>
        <div className="task-btns">
          {app && (
            <button className="task-btn on" onClick={close}>
              <Icon name={app.icon} size={18} /><span>{app.label}</span>
            </button>
          )}
        </div>
        <div className="tray">
          <Icon name="heart" size={16} />
          <Clock />
        </div>
      </footer>

      {!avatar.setup && (
        <Wizard
          profile={profile}
          theme={theme}
          setTheme={setTheme}
          onFinish={(a) => saveProfile({ ...profile, username: a.name, avatar: { ...avatar, ...a } })}
        />
      )}

      {toast && <div className="toast" role="status"><Icon name="info" size={20} />{toast}</div>}
      {showBoot}
    </DialogProvider>
  );
}
