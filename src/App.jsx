import { putOn } from './lib/outfit.js';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { db, isCloud } from './lib/db.js';
import { DEFAULT_AVATAR } from './lib/constants.js';
import { BUILTINS, designItem, visibleStarter } from './lib/builtins.js';
const RARE_IDS = new Set(BUILTINS.filter((b) => b.rare).map((b) => b.id));
import { activeDrops } from './lib/weekly.js';
import { planReminders } from './lib/reminders.js';
import { streakFrom } from './lib/social.js';
import { applyTheme, loadTheme, saveTheme, setThemeOwner, THEMES } from './lib/theme.js';
import { DialogProvider } from './components/Dialogs.jsx';
import Icon from './components/Icon.jsx';
import { Window } from './components/Win.jsx';
import Consent from './components/Consent.jsx';
import { TERMS_VERSION, PRIVACY_URL, TERMS_URL } from './lib/legal.js';
import Desktop, { APPS, FolderView } from './screens/Desktop.jsx';
import StartHere, { GUIDE, guideLeft, loadSteps, nextStep, saveSteps, stepFor } from './screens/StartHere.jsx';
import Closet, { Fits } from './screens/Closet.jsx';
import DressUp from './screens/DressUp.jsx';
import Friends from './screens/Friends.jsx';
import Feed from './screens/Feed.jsx';
import Inbox from './screens/Inbox.jsx';
import Messenger, { chime } from './screens/Messenger.jsx';
import InstallHint from './components/InstallHint.jsx';
import Wizard from './screens/Wizard.jsx';
import VoteInvite from './components/VoteInvite.jsx';
import { listenForAppLinks, pendingVoteCode } from './lib/battleShare.js';
import Login from './screens/Login.jsx';
import Boot from './screens/Boot.jsx';
import { MeContext } from './components/Empty.jsx';
import { UpdateBanner, WhatsNew } from './components/Updates.jsx';
import { applySettings, loadSettings, subscribeMusic } from './lib/music.js';
import { tap, winOpen, winClose, ding, coin, doorbell } from './lib/sfx.js';
import { emitLive, NOTE_TEXT, useLive } from './lib/live.js';
import { COIN, QUEST_COINS, questDay, questEvent, todaysQuests, trackQuest } from './lib/economy.js';
import { arcadePlayed } from './lib/arcade.js';

// Screens you don't need the moment the app opens load separately, so the first load is lighter.
// They're fetched in the background once the app is idle, so they're cached for offline use too.
const LAZY = [];
function screen(load) {
  // after an update, an old open copy of the app may ask for a file that no longer exists: reload once
  const safe = () => load().catch((e) => {
    if (!sessionStorage.getItem('dresup.reloaded')) { sessionStorage.setItem('dresup.reloaded', '1'); location.reload(); }
    throw e;
  });
  LAZY.push(load);
  return lazy(safe);
}
const Snap = screen(() => import('./screens/Snap.jsx'));
const Character = screen(() => import('./screens/Character.jsx'));
const Challenges = screen(() => import('./screens/Challenges.jsx'));
const Display = screen(() => import('./screens/Display.jsx'));
const MysteryBox = screen(() => import('./screens/MysteryBox.jsx'));
const StyleRush = screen(() => import('./screens/StyleRush.jsx'));
const RedCarpet = screen(() => import('./screens/RedCarpet.jsx'));
const Battles = screen(() => import('./screens/Battles.jsx'));
const Collections = screen(() => import('./screens/Collections.jsx'));
const Daily = screen(() => import('./screens/Daily.jsx'));
const Mall = screen(() => import('./screens/Mall.jsx'));
const Room = screen(() => import('./screens/Room.jsx'));
const Runway = screen(() => import('./screens/Runway.jsx'));
const Jobs = screen(() => import('./screens/Jobs.jsx'));
const Parties = screen(() => import('./screens/Parties.jsx'));
const Studio = screen(() => import('./screens/Studio.jsx'));
const Rival = screen(() => import('./screens/Rival.jsx'));
const Quiz = screen(() => import('./screens/Quiz.jsx'));
const Arcade = screen(() => import('./screens/Arcade.jsx'));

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
  const profileRef = useRef(null);
  const saveRef = useRef(null);
  profileRef.current = profile;
  const [items, setItems] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [wearingIds, setWearingIds] = useState([]);
  const [designs, setDesigns] = useState({ mine: [], bought: [] });
  const [layout, setLayout] = useState({});
  const [bg, setBg] = useState('radial-gradient(circle at 50% 35%,#ffffff,#d6d0ef)');
  const [win, setWin] = useState(null);
  const [startOpen, setStartOpen] = useState(false);
  const [status, setStatus] = useState('');
  const [toast, setToast] = useState('');
  const [loadError, setLoadError] = useState('');
  const [requests, setRequests] = useState(0);
  const [friendCount, setFriendCount] = useState(null); // null until known
  // Friend-only quests (react, vote, DM…) are dead ends with no friends. Decide once per day, so the
  // list doesn't change under you when your first friend says yes; remember the last count for next time.
  const questSocial = (() => {
    if (!isCloud || !user) return false;
    const day = `dresup.questSocial:${user.id}:${questDay()}`;
    try {
      const locked = localStorage.getItem(day);
      if (locked !== null) return locked === '1';
      const known = friendCount ?? Number(localStorage.getItem(`dresup.friendCount:${user.id}`) || 0);
      if (friendCount !== null) localStorage.setItem(day, known > 0 ? '1' : '0');
      return known > 0;
    } catch { return true; }
  })();
  useEffect(() => { if (user && friendCount !== null) try { localStorage.setItem(`dresup.friendCount:${user.id}`, String(friendCount)); } catch { /* ignore */ } }, [friendCount, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [unread, setUnread] = useState(0);
  const [dmUnread, setDmUnread] = useState(0);
  const [online, setOnline] = useState(() => new Set());
  const [dmShare, setDmShare] = useState(null);
  const [chatWith, setChatWith] = useState(null);
  const winRef = useRef(null);
  const [challengeReq, setChallengeReq] = useState(null);
  const [dropShown, setDropShown] = useState(null);
  const closeDrop = () => {
    try { localStorage.setItem(`dresup.drop.${dropShown?.id}`, '1'); } catch { /* ignore */ }
    setDropShown(null);
  };
  useEffect(() => {
    if (!dropShown) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeDrop();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const [openPerson, setOpenPerson] = useState(null);
  const [composeRequest, setComposeRequest] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [owned, setOwned] = useState([]);
  const [roomVisit, setRoomVisit] = useState(null);
  const [coinPop, setCoinPop] = useState(null);
  const [dailyAsk, setDailyAsk] = useState(false);

  useEffect(() => applyTheme(theme), [theme]);
  // switch wallpaper when a different account logs in (or out)
  useEffect(() => { if (user === undefined) return; setThemeOwner(isCloud ? user?.id : 'local'); setThemeState(loadTheme()); }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const setTheme = useCallback((t) => {
    setThemeState(t);
    return saveTheme(t);
  }, []);

  // The loading screen stays until the app is really ready (at least a short hello), then fades
  // once. Before, it faded on a timer, showed a half-built desktop, then came back.
  const [bootMin, setBootMin] = useState(false);
  useEffect(() => { const a = setTimeout(() => setBootMin(true), 650); return () => clearTimeout(a); }, []);

  const clearOpenPerson = useCallback(() => setOpenPerson(null), []);
  const clearCompose = useCallback(() => setComposeRequest(null), []);
  const notify = useCallback((msg) => {
    setToast(msg);
    if (msg) ding();
    clearTimeout(notify.t);
    notify.t = setTimeout(() => setToast(''), 3000);
  }, []);

  // windows + phone back button
  const userRef = useRef(null);
  userRef.current = user?.id || null;
  const [steps, setStepsState] = useState({ done: GUIDE.map((g) => g.id), claimed: true });
  useEffect(() => { if (user) setStepsState(loadSteps(user.id)); }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const setSteps = useCallback((fn) => setStepsState((s) => { const n = fn(s); if (n !== s) saveSteps(n, userRef.current); return n; }), []);
  // first steps tick when you actually do the thing (the same events the daily quests use)
  useEffect(() => {
    const on = (e) => {
      const id = stepFor(e.detail?.type);
      if (id) setSteps((s) => (s.done.includes(id) ? s : { ...s, done: [...s.done, id] }));
    };
    window.addEventListener('dresup:quest', on);
    return () => window.removeEventListener('dresup:quest', on);
  }, [setSteps]);
  const [openOpts, setOpenOpts] = useState({});
  const open = useCallback((id, opts) => {
    winOpen();
    setOpenOpts(opts && typeof opts === 'object' && !opts.nativeEvent ? opts : {});
    setStartOpen(false);
    setStatus('');
    if (history.state?.win) history.replaceState({ win: id }, '');
    else history.pushState({ win: id }, '');
    setWin(id);
  }, []);
  const close = useCallback(() => {
    winClose();
    if (history.state?.win) history.back();
    else setWin(null);
  }, []);
  // a soft tick on every button tap
  useEffect(() => {
    const onDown = (e) => { if (e.target.closest?.('button, .desk-icon, [role=tab]')) tap(); };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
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
      setWearingIds((avatar.wearing || []).filter((id) => its.some((i) => i.id === id) || BUILTINS.some((b) => b.id === id) || String(id).startsWith('design-')));
    })().catch((e) => setLoadError(e.message));
  }, [user?.id]);

  useEffect(() => {
    if (!isCloud || !user) return;
    const poll = () => {
      db.getFriendships().then((d) => { setRequests(d.incoming.length); setFriendCount(d.friends.length); }).catch(() => {});
      db.listNotifications().then((l) => setUnread(l.filter((n) => !n.read).length)).catch(() => {});
      db.unreadMessageCount().then(setDmUnread).catch(() => {});
    };
    poll();
    const id = setInterval(poll, 45000);
    return () => clearInterval(id);
  }, [user?.id]);

  // live chat: new messages + who's online
  useEffect(() => { winRef.current = win; }, [win]);
  useEffect(() => {
    if (!isCloud || !user) return;
    const offMsgs = db.subscribeMessages(user.id, (m) => {
      window.dispatchEvent(new CustomEvent('dresup:dm', { detail: m }));
      chime();
      if (winRef.current !== 'messenger') {
        setDmUnread((x) => x + 1);
        notify('New message 💬 Open Messenger');
      }
    });
    const offPresence = db.joinPresence(user.id, setOnline);
    // everything else live: notifications, friends' posts and comments, battles
    const offLive = db.subscribeLive(user.id, (ev) => {
      emitLive(ev);
      if (ev.kind !== 'notification') return;
      if (ev.note === 'friend_request') setRequests((x) => x + 1);
      if (winRef.current !== 'inbox') {
        setUnread((x) => x + 1);
        notify(NOTE_TEXT[ev.note] || 'New notification');
      }
    });
    // a sleeping phone drops the live connection: catch up when the app comes back
    const wake = () => { if (document.visibilityState === 'visible') emitLive({ kind: 'resume' }); };
    document.addEventListener('visibilitychange', wake);
    return () => { offMsgs(); offPresence(); offLive(); document.removeEventListener('visibilitychange', wake); };
  }, [user?.id]);

  // phone reminders: re-plan whenever you come back to the desktop
  useEffect(() => {
    if (!user || win) return;
    db.myCheckDates().then((d) => planReminders(streakFrom(d))).catch(() => {});
  }, [user?.id, win]);

  // seasonal drop pop-up (once per drop)
  useEffect(() => {
    if (!profile?.avatar?.setup) return;
    const drop = activeDrops()[0];
    if (!drop) return;
    let seen = false;
    try { seen = localStorage.getItem(`dresup.drop.${drop.id}`) === '1'; } catch { /* ignore */ }
    if (!seen) setTimeout(() => setDropShown(drop), 2200);
  }, [profile?.avatar?.setup]);

  // a friend sent coins: show the new balance
  useLive((e) => e.kind === 'notification' && (e.note === 'gift' || e.note === 'sale'), () => { refreshEconomy().catch(() => {}); });
  // your own designs and the ones you bought from friends, wearable everywhere
  // Terms + 13+ check for people who signed up before it existed. A network error never locks anyone out.
  const [consent, setConsent] = useState('ok');
  const [voteCode, setVoteCode] = useState(pendingVoteCode);
  // Android app: a tapped vote link opens the app and lands here
  useEffect(() => { listenForAppLinks(setVoteCode); }, []);
  // Battle results you haven't seen: the desktop pet tells you. Checked once after opening, then again
  // when your next live battle is due to end (no polling).
  const [battleNews, setBattleNews] = useState(0);
  useEffect(() => {
    if (!isCloud || !user) return undefined;
    let timer; let gone = false;
    const check = async () => {
      try {
        const list = await db.listBattles();
        if (gone) return;
        let seen = [];
        try { seen = JSON.parse(localStorage.getItem(`dresup.battleSeen:${user.id}`)) || []; } catch { /* ignore */ }
        const now = Date.now();
        setBattleNews(list.filter((b) => b.mySide && b.status === 'live' && b.endsAt <= now && !seen.includes(b.id)).length);
        const next = Math.min(...list.filter((b) => b.mySide && b.status === 'live' && b.endsAt > now).map((b) => b.endsAt));
        clearTimeout(timer);
        if (Number.isFinite(next)) timer = setTimeout(check, Math.min(next - now + 5000, 2 ** 31 - 1));
      } catch { /* offline: try again next time the app opens */ }
    };
    const first = setTimeout(check, 4000);
    const again = () => check();
    window.addEventListener('dresup:battles-seen', again);
    return () => { gone = true; clearTimeout(first); clearTimeout(timer); window.removeEventListener('dresup:battles-seen', again); };
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useLive((e) => e.kind === 'battle', () => window.dispatchEvent(new Event('dresup:battles-seen')));
  useEffect(() => {
    if (!isCloud || !user) return;
    db.myConsent().then((c) => setConsent(c && c.version >= TERMS_VERSION ? 'ok' : 'need')).catch(() => setConsent('ok'));
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const refreshDesigns = useCallback(async () => { try { setDesigns(await db.myDesigns()); } catch { /* keep what we have */ } }, []);
  useEffect(() => { if (user) refreshDesigns(); }, [user?.id, refreshDesigns]); // eslint-disable-line react-hooks/exhaustive-deps
  // quest: wearing something (checked whenever the outfit changes)
  const wearKey = wearingIds.join();
  useEffect(() => {
    if (!user || !wearingIds.length) return;
    const all = [...items, ...BUILTINS, ...[...designs.mine, ...designs.bought].map(designItem)];
    questEvent('wear', { wearing: wearingIds.map((id) => all.find((i) => i.id === id)).filter(Boolean) });
  }, [wearKey]);
  // coins: load the wallet, and listen for earnings and quest progress from any screen
  const refreshEconomy = useCallback(async () => {
    const [w, o] = await Promise.all([db.wallet(), db.owned()]);
    setWallet(w);
    setOwned(o);
    return w;
  }, []);
  useEffect(() => {
    if (!user) return;
    refreshEconomy().then((w) => {
      let asked = false;
      try { asked = localStorage.getItem(`dresup.dailyAsk:${user.id}`) === questDay(); } catch { /* ignore */ }
      if (!w.dailyClaimed && !asked) setTimeout(() => setDailyAsk(true), 3200);
    }).catch(() => {});
  }, [user?.id, refreshEconomy]);
  useEffect(() => {
    if (!user) return undefined;
    const quests = todaysQuests(user.id, { social: questSocial });
    const onCoins = (e) => {
      const { coins, amount } = e.detail;
      setWallet((w) => (w ? { ...w, coins } : w));
      if (amount > 0) {
        setCoinPop({ amount, k: Date.now() });
        coin();
        db.wallet().then(setWallet).catch(() => {});
      }
    };
    const onQuest = (e) => {
      for (const q of trackQuest(user.id, quests, e.detail)) notify(`Quest done: ${q.text}! Claim ${QUEST_COINS} ${COIN} in Daily Rewards`);
      // the Arcade's Game of the Day: first round today keeps your streak going and earns fame
      const a = arcadePlayed(user.id, e.detail?.type);
      if (a) {
        setTimeout(() => {
          notify(`🔥 Game of the Day done! ${a.streak}-day streak · +${a.bonus} fame`);
          const p = profileRef.current; // the latest profile, after the game has saved its own score
          if (!p) return;
          const st = p.avatar?.stats || {};
          saveRef.current({ ...p, avatar: { ...p.avatar, stats: { ...st, fame: (st.fame || 0) + a.bonus } } }).catch(() => {});
        }, 3000);
      }
    };
    window.addEventListener('dresup:coins', onCoins);
    window.addEventListener('dresup:quest', onQuest);
    return () => { window.removeEventListener('dresup:coins', onCoins); window.removeEventListener('dresup:quest', onQuest); };
  }, [user?.id, questSocial]); // eslint-disable-line react-hooks/exhaustive-deps
  const dailyShown = dailyAsk && !dropShown && !win && !!profile?.avatar?.setup;
  const skipDaily = () => {
    try { localStorage.setItem(`dresup.dailyAsk:${user.id}`, questDay()); } catch { /* ignore */ }
    setDailyAsk(false);
  };
  useEffect(() => {
    if (!dailyShown) return undefined;
    const onKey = (e) => e.key === 'Escape' && skipDaily();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dailyShown]);
  useEffect(() => {
    if (!coinPop) return undefined;
    const t = setTimeout(() => setCoinPop(null), 1800);
    return () => clearTimeout(t);
  }, [coinPop]);

  const saveProfile = async (next) => {
    const saved = await db.saveProfile(next);
    const merged = { ...next, ...saved, avatar: { ...next.avatar, ...(saved?.avatar || {}) } };
    profileRef.current = merged;
    setProfile(merged);
  };
  saveRef.current = saveProfile;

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
      questEvent('save');
      notify('Fit saved to C:\\My Fits ✦');
    },
    deleteOutfit: async (id) => {
      await db.deleteOutfit(id);
      setOutfits((xs) => xs.filter((x) => x.id !== id));
    },
    wear: (item) => {
      const byId = Object.fromEntries([...items, ...BUILTINS, ...[...designs.mine, ...designs.bought].map(designItem)].map((i) => [i.id, i]));
      setWearingIds((ids) => putOn(ids.map((id) => byId[id]).filter(Boolean), item).map((i) => i.id));
      open('dress');
    },
    loadFit: (o, pieces) => {
      setWearingIds(pieces.map((p) => p.id));
      setLayout(o.layout?.boxes || {});
      if (o.layout?.bg) setBg(o.layout.bg);
      open('dress');
    },
  };

  useEffect(() => {
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 2500));
    const h = idle(() => LAZY.forEach((load) => load().catch(() => {})));
    return () => (window.cancelIdleCallback || clearTimeout)(h);
  }, []);

  const appReady = user !== undefined && !(user && !profile && !loadError);
  useEffect(() => { if (boot === 2 && bootMin && appReady) setBoot(1); }, [boot, bootMin, appReady]);
  useEffect(() => { if (boot !== 1) return undefined; const b = setTimeout(() => setBoot(0), 380); return () => clearTimeout(b); }, [boot]);
  const showBoot = boot > 0 && <Boot first out={boot === 1} />;

  if (user === undefined || (user && !profile && !loadError)) {
    return <><div className="desktop" />{showBoot || <Boot />}</>;
  }
  if (isCloud && !user) return <><div className="desktop" /><Login />{showBoot}</>;
  if (isCloud && consent === 'need') return <><div className="desktop" /><Consent onDone={() => setConsent('ok')} />{showBoot}</>;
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

  const designItems = [...designs.mine, ...designs.bought].map(designItem);
  const allItems = [...items, ...BUILTINS, ...designItems];
  // rares: online the server's owned list is the truth (the box is opened there); offline the profile keeps them
  const unlockedNow = isCloud ? owned.filter((id) => RARE_IDS.has(id)) : profile.avatar?.unlocked || [];
  const starterNow = [...visibleStarter([...unlockedNow, ...owned]), ...designItems];
  const wearPieces = (pieces) => { setWearingIds(pieces.map((p) => p.id)); setLayout({}); questEvent('look'); open('dress'); };
  const byId = Object.fromEntries(allItems.map((i) => [i.id, i]));
  const wearing = wearingIds.map((id) => byId[id]).filter(Boolean);
  const avatar = profile.avatar;
  // the desktop pet points new people at their next step
  const nxt = avatar.setup ? nextStep(steps) : null;
  const hint = nxt ? { key: nxt.id, text: nxt.hint, go: () => open(nxt.app) }
    : !steps.claimed && avatar.setup ? { key: 'claim', text: 'You did it! Tap me for your welcome coins', go: () => open('start') }
      : battleNews > 0 ? { key: `battle-${battleNews}`, text: battleNews > 1 ? `${battleNews} battle results are in 👑 Tap me!` : 'Your battle result is in 👑 Tap me!', go: () => open('battle') }
        : null;
  const me = { ...profile, id: user.id };
  const deskBadges = { friends: requests, messenger: dmUnread };
  const app = win && appById[win];
  const darkWall = THEMES[theme.theme]?.dark || !!theme.wallPhoto;

  const content = {
    closet: <Closet items={items} starter={starterNow} onAdd={async (d) => { await actions.addItem(d); notify('Your version is in My Closet ✦'); }} onUpdate={actions.updateItem} onDelete={actions.deleteItem} onWear={actions.wear} go={open} setStatus={setStatus} />,
    snap: <Snap onSave={actions.addItem} notify={notify} setStatus={setStatus} />,
    dress: (
      <DressUp
        username={profile.username}
        items={items}
        starter={starterNow}
        avatar={avatar}
        wearingIds={wearingIds}
        setWearingIds={setWearingIds}
        layout={layout}
        setLayout={setLayout}
        bg={bg}
        setBg={setBg}
        onSaveFit={actions.saveFit}
        onPost={(req) => { if (req.kind === 'dm') { setDmShare(req); open('messenger'); } else if (req.kind === 'challenge') { setChallengeReq(req); open('challenge'); } else { setComposeRequest(req); open('feed'); } }}
        go={open}
        notify={notify}
        setStatus={setStatus}
      />
    ),
    fits: <Fits items={allItems} outfits={outfits} avatar={avatar} onLoad={actions.loadFit} onDelete={actions.deleteOutfit} go={open} />,
    me: <Character profile={isCloud ? { ...profile, avatar: { ...profile.avatar, unlocked: unlockedNow } } : profile} items={items} outfits={outfits} wearing={wearing} user={user} onSaveProfile={saveProfile} notify={notify} setStatus={setStatus} />,
    friends: (
      <Friends
        me={me}
        notify={notify}
        setStatus={setStatus}
        onCounts={setRequests}
        openPerson={openPerson}
        clearOpenPerson={clearOpenPerson}
        openChat={(person) => { setChatWith(person); open('messenger'); }}
        onVisitRoom={(person) => { doorbell(); setRoomVisit(person); open('room'); }}
      />
    ),
    daily: <Daily me={me} wallet={wallet} quests={todaysQuests(user.id, { social: questSocial })} refresh={refreshEconomy} go={open} notify={notify} />,
    mall: <Mall key={openOpts.shop || 'mall'} startShop={openOpts.shop} me={me} designs={designs} refreshDesigns={refreshDesigns} avatar={avatar} wearing={wearing} wallet={wallet} owned={owned} refresh={refreshEconomy} onWear={actions.wear} go={open} notify={notify} />,
    room: <Room me={me} avatar={avatar} wearing={wearing} owned={owned} visit={roomVisit} clearVisit={() => setRoomVisit(null)} go={open} notify={notify} setStatus={setStatus} />,
    messenger: (
      <Messenger
        go={open}
        me={me}
        profile={profile}
        online={online}
        myItems={items}
        wearingIds={wearingIds}
        pendingShare={dmShare}
        clearShare={() => setDmShare(null)}
        openWith={chatWith}
        clearOpenWith={() => setChatWith(null)}
        onUnreadChange={setDmUnread}
        onSaveProfile={saveProfile}
        setStatus={setStatus}
        notify={notify}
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
    battle: <Battles key={openOpts.focus || 'battles'} focus={openOpts.focus} me={me} profile={profile} avatar={avatar} wearing={wearing} onSaveProfile={saveProfile} notify={notify} setStatus={setStatus} go={open} />,
    carpet: (
      <RedCarpet
        profile={profile}
        avatar={avatar}
        wearing={wearing}
        onSaveProfile={saveProfile}
        onPostCover={(blob, itemIds) => { setComposeRequest({ kind: 'fit', blob, itemIds }); open('feed'); }}
        go={open}
        notify={notify}
      />
    ),
    mystery: <MysteryBox profile={profile} unlocked={unlockedNow} refreshOwned={refreshEconomy} onSaveProfile={saveProfile} onWear={actions.wear} notify={notify} />,
    rush: <StyleRush profile={profile} items={[...items, ...starterNow]} onSaveProfile={saveProfile} notify={notify} />,
    runway: <Runway avatar={avatar} wearing={wearing} profile={profile} onSaveProfile={saveProfile} notify={notify} go={open} />,
    studio: <Studio key={openOpts.tab || 'studio'} startTab={openOpts.tab} me={me} avatar={avatar} wearing={wearing} designs={designs} refresh={refreshDesigns} refreshEconomy={refreshEconomy} wallet={wallet} onWear={actions.wear} notify={notify} setStatus={setStatus} go={open} />,
    party: <Parties me={me} avatar={avatar} wearing={wearing} notify={notify} setStatus={setStatus} go={open} />,
    jobs: <Jobs me={me} profile={profile} items={[...items, ...starterNow]} onSaveProfile={saveProfile} notify={notify} setStatus={setStatus} />,
    rival: <Rival avatar={avatar} wearing={wearing} profile={profile} onSaveProfile={saveProfile} notify={notify} go={open} />,
    quiz: <Quiz avatar={avatar} wearing={wearing} pieces={[...items, ...starterNow]} profile={profile} onSaveProfile={saveProfile} onWear={wearPieces} notify={notify} />,
    icons: <Collections avatar={avatar} onWear={wearPieces} onHair={(hair) => saveProfile({ ...profile, avatar: { ...profile.avatar, ...hair } })} notify={notify} />,
    games: <Arcade me={me} avatar={avatar} badges={{ ...deskBadges, battle: battleNews }} go={open} />,
    stuff: <FolderView folder="stuff" open={open} badges={{ ...deskBadges }} />,
    start: <StartHere steps={steps} open={open} me={me} notify={notify}
      onClaimed={() => { setSteps((s) => ({ ...s, claimed: true })); refreshEconomy().catch(() => {}); }}
      onSkip={() => { setSteps(() => ({ done: GUIDE.map((g) => g.id), claimed: true })); close(); }} />,
    display: <Display theme={theme} setTheme={setTheme} notify={notify} setStatus={setStatus} />,
    challenge: (
      <Challenges
        me={me}
        profile={profile}
        onSaveProfile={saveProfile}
        notify={notify}
        setStatus={setStatus}
        go={open}
        openProfile={(person) => {
          if (!person || person.id === me.id) return open('me');
          setOpenPerson(person);
          open('friends');
        }}
        request={challengeReq}
        clearRequest={() => setChallengeReq(null)}
      />
    ),
    inbox: (
      <Inbox
        me={me}
        allItems={allItems}
        go={open}
        onRead={() => setUnread(0)}
        onWear={(pieces) => { setWearingIds(pieces.map((p) => p.id)); setLayout({}); open('dress'); }}
        onSaveFit={(name, ids) => actions.saveFit(name, ids, { boxes: {}, bg })}
        notify={notify}
        setStatus={setStatus}
      />
    ),
  };

  return (
    <DialogProvider>
      <MeContext.Provider value={{ avatar, wearing }}>
      <Desktop covered={!!app} avatar={avatar} wearing={wearing} items={items} open={open} dark={darkWall} badges={deskBadges} seasonal={theme.seasonal !== false} flat={theme.desk === 'all'} guideLeft={guideLeft(steps)} hint={hint} />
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
          <Suspense fallback={<p className="muted" style={{ padding: 12 }}>Loading…</p>}>{content[win]}</Suspense>
        </Window>
      )}

      {startOpen && <div className="scrim" onClick={() => setStartOpen(false)} />}
      {startOpen && (
        <div className="start-menu" role="menu">
          <div className="start-side">Dress<b>Up</b> 2000</div>
          <div className="start-items">
            {APPS.filter((a) => !a.hidden && !a.isFolder).map((a) => (
              <button key={a.id} className="start-item" role="menuitem" onClick={() => open(a.id)}>
                <Icon name={a.icon} size={24} /> {a.label}
              </button>
            ))}
            <div className="start-sep" />
            <a className="start-item" role="menuitem" href={PRIVACY_URL} target="_blank" rel="noopener"><Icon name="info" size={24} /> Privacy</a>
            <a className="start-item" role="menuitem" href={TERMS_URL} target="_blank" rel="noopener"><Icon name="info" size={24} /> Terms</a>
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
          <button className="tray-btn coin-btn" onClick={() => open('daily')} aria-label={`${wallet?.coins ?? 0} coins. Daily Rewards`} title="Daily Rewards">
            <Icon name="coin" size={18} /><span>{wallet ? wallet.coins : '…'}</span>
            {wallet && !wallet.dailyClaimed && <i className="coin-ready" />}
            {coinPop && <em key={coinPop.k} className="coin-pop">+{coinPop.amount}</em>}
          </button>
          <button className="tray-btn" onClick={() => open('inbox')} aria-label={`Notifications${unread ? `: ${unread} new` : ''}`}>
            <Icon name="chat" size={18} />
            {unread > 0 && <i>{unread > 9 ? '9+' : unread}</i>}
          </button>
          <MusicButton />
          <Clock />
        </div>
      </footer>

      {dropShown && !win && !voteCode && (
        <div className="dlg-backdrop" onClick={closeDrop}>
          <div className="win dlg" role="dialog" aria-modal="true" aria-label="New drop" onClick={(e) => e.stopPropagation()}>
            <header className="win-title"><Icon name="sparkle" size={18} /><span className="win-title-text">New drop!</span>
              <div className="win-ctrls"><button className="win-ctrl close" onClick={closeDrop} aria-label="Close"><Icon name="close" size={14} /></button></div>
            </header>
            <div className="dlg-body" style={{ display: 'grid', gap: 8 }}>
              <h3 className="label" style={{ fontSize: 22, margin: 0 }}>{dropShown.name} ✦</h3>
              <p>{dropShown.blurb} Only here for a limited time.</p>
              <div className="drop-art">{BUILTINS.filter((b) => b.season === dropShown.id).map((b) => <img key={b.id} src={b.url} alt={b.name} title={b.name} />)}</div>
              <button className="b pink wide" onClick={() => { closeDrop(); open('dress'); }}>Try it on</button>
              <button className="b wide" onClick={closeDrop}>Maybe later</button>
            </div>
          </div>
        </div>
      )}

      {dailyShown && !voteCode && (
        <div className="dlg-backdrop" onClick={skipDaily}>
          <div className="win dlg" role="dialog" aria-modal="true" aria-label="Daily bonus" onClick={(e) => e.stopPropagation()}>
            <header className="win-title"><Icon name="coin" size={18} /><span className="win-title-text">Daily bonus!</span><div className="win-ctrls"><button className="win-ctrl close" onClick={skipDaily} aria-label="Close"><Icon name="close" size={14} /></button></div></header>
            <div className="dlg-body" style={{ display: 'grid', gap: 8, justifyItems: 'center', textAlign: 'center' }}>
              <Icon name="coin" size={56} />
              <p>{wallet?.streak ? `Day ${wallet.streak + 1} in a row. Keep the streak going!` : 'Your coins for today are waiting.'}</p>
              <button className="b pink wide" onClick={() => { skipDaily(); open('daily'); }}>Collect</button>
            </div>
          </div>
        </div>
      )}

      {!avatar.setup && (
        <Wizard
          profile={profile}
          theme={theme}
          setTheme={setTheme}
          onFinish={async (a) => { await saveProfile({ ...profile, username: a.name, avatar: { ...avatar, ...a } }); if (guideLeft(steps) > 0) setTimeout(() => open('start'), 600); }}
        />
      )}

      {isCloud && avatar.setup && voteCode && <VoteInvite code={voteCode} go={open} notify={notify} onDone={() => setVoteCode(null)} />}
      <UpdateBanner />
      <WhatsNew setupDone={!!avatar.setup && !voteCode} />
      {toast && <div className="toast" role="status"><Icon name="info" size={20} />{toast}</div>}
      {showBoot}
      </MeContext.Provider>
    </DialogProvider>
  );
}

function MusicButton() {
  const [m, setM] = useState(loadSettings);
  useEffect(() => subscribeMusic(setM), []);
  return (
    <button className="tray-btn" onClick={() => applySettings({ ...m, on: !m.on })} aria-label={m.on ? 'Mute music' : 'Play music'} title={m.on ? 'Music on' : 'Music off'}>
      <Icon name={m.on ? 'speaker' : 'mute'} size={18} />
    </button>
  );
}
