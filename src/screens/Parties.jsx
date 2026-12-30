// Parties: host a themed party for your friends, arrive in your best look, vote for best dressed.
// All the rules (friends only, who can see it, honest votes, coins) live in the database.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Chibi from '../components/Chibi.jsx';
import { DANCES } from '../lib/constants.js';
import Empty from '../components/Empty.jsx';
import Icon from '../components/Icon.jsx';
import { Group } from '../components/Win.jsx';
import { db, isCloud } from '../lib/db.js';
import { earn, questEvent } from '../lib/economy.js';
import { useLive } from '../lib/live.js';
import { snapshot } from '../lib/native.js';
import { MAX_GUESTS, PARTY_HOURS, PARTY_THEMES, VENUES, bestDressed, themeOf, venueOf } from '../lib/parties.js';
import { cheer, doorbell, fanfare } from '../lib/sfx.js';

const left = (ms) => {
  if (ms <= 0) return 'Over';
  const h = Math.floor(ms / 36e5);
  const m = Math.ceil((ms % 36e5) / 6e4);
  return h ? `${h}h ${m}m left` : `${m}m left`;
};
const collectedKey = (id) => `dresup.party.paid.${id}`;

export default function Parties({ me, avatar, wearing, notify, setStatus, go }) {
  const [list, setList] = useState(null);
  const [friends, setFriends] = useState([]);
  const [hosting, setHosting] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [now, setNow] = useState(Date.now());

  const load = useCallback(async () => {
    try {
      const [l, f] = await Promise.all([db.listParties(), db.listFriends()]);
      setList(l);
      setFriends(f || []);
    } catch (e) {
      notify(e.message);
      setList([]);
    }
  }, [notify]);
  useEffect(() => { load(); }, [load]);
  useLive((e) => e.kind === 'party' || (e.kind === 'notification' && e.note === 'party'), load);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const live = (list || []).filter((p) => p.endsAt > now).length;
    setStatus?.(list ? `${live} part${live === 1 ? 'y' : 'ies'} going on` : 'Loading…');
  }, [list, now, setStatus]);

  if (!isCloud) return <Empty emote="wave" title="Parties need friends">Connect Supabase to throw parties with your friends.</Empty>;
  if (!list) return <p className="muted">Loading the guest list…</p>;

  const party = list.find((p) => p.id === openId);
  if (party) return <PartyView party={party} me={me} avatar={avatar} wearing={wearing} now={now} go={go} notify={notify} onBack={() => setOpenId(null)} reload={load} />;

  const live = list.filter((p) => p.endsAt > now);
  const over = list.filter((p) => p.endsAt <= now);
  return (
    <div className="parties">
      <section className="party-hero">
        <Icon name="party" size={40} />
        <div className="grow">
          <b className="label">Throw a party</b>
          <p className="muted">Pick a theme, invite your friends, and everyone arrives in their best look. The guests vote for best dressed.</p>
        </div>
        <button className="b go" onClick={() => setHosting(true)} disabled={!friends.length}>Host a party</button>
      </section>
      {!friends.length && <p className="muted">Add some friends first, then you can invite them. <button className="b sm" onClick={() => go('friends')}>Find friends</button></p>}
      <p className="muted party-pay"><Icon name="coin" size={14} /> After a party: 15 coins for going, +40 for best dressed, +20 for a host with 2 or more guests.</p>
      <Group label="Going on now">
        {live.length ? live.map((p) => <PartyCard key={p.id} party={p} me={me} now={now} onOpen={() => setOpenId(p.id)} />) : <p className="muted">No parties right now. Be the host!</p>}
      </Group>
      {over.length > 0 && (
        <Group label="Recent parties">
          {over.map((p) => <PartyCard key={p.id} party={p} me={me} now={now} onOpen={() => setOpenId(p.id)} />)}
        </Group>
      )}
      {hosting && <HostDialog friends={friends} notify={notify} onClose={() => setHosting(false)} onDone={async (id) => { setHosting(false); await load(); setOpenId(id); }} />}
    </div>
  );
}

function PartyCard({ party, me, now, onOpen }) {
  const t = themeOf(party.theme);
  const arrived = party.guests.filter((g) => g.image).length;
  const mine = party.guests.find((g) => g.me);
  const host = party.guests.find((g) => g.id === party.hostId);
  return (
    <button className={`party-card venue-${venueOf(party.venue).id}`} onClick={onOpen}>
      <span className="party-card-title">{party.title}</span>
      <span className="party-card-meta">{t.name} · by @{host?.username || '?'}{party.hostId === me.id ? ' (you)' : ''}</span>
      <span className="party-card-meta">{arrived}/{party.guests.length} arrived · {left(party.endsAt - now)}</span>
      {party.endsAt > now && !mine?.image && <span className="party-card-cta">You haven't arrived yet</span>}
    </button>
  );
}

function HostDialog({ friends, notify, onClose, onDone }) {
  const [theme, setTheme] = useState(PARTY_THEMES[0].id);
  const [title, setTitle] = useState(PARTY_THEMES[0].name);
  const [venue, setVenue] = useState(PARTY_THEMES[0].venue);
  const [hours, setHours] = useState(6);
  const [picked, setPicked] = useState([]);
  const [busy, setBusy] = useState(false);

  function pickTheme(t) {
    if (title === themeOf(theme).name || !title.trim()) setTitle(t.name);
    setTheme(t.id);
    setVenue(t.venue);
  }
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= MAX_GUESTS ? p : [...p, id]));

  async function send() {
    setBusy(true);
    try {
      const id = await db.hostParty({ title: title.trim(), theme, venue, hours, guests: picked });
      doorbell();
      notify(`Invites sent to ${picked.length} friend${picked.length === 1 ? '' : 's'} 🎉`);
      await onDone(id);
    } catch (e) {
      notify(e.message);
      setBusy(false);
    }
  }

  return (
    <div className="dlg-backdrop" onClick={() => !busy && onClose()}>
      <div className="dlg win party-dlg" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Host a party">
        <header className="win-title"><Icon name="party" size={18} /><span className="win-title-text">Host a party</span></header>
        <div className="win-body">
          <span className="label">Theme</span>
          <div className="row wrap">
            {PARTY_THEMES.map((t) => <button key={t.id} className={`b sm ${theme === t.id ? 'pink' : ''}`} onClick={() => pickTheme(t)}>{t.name}</button>)}
          </div>
          <p className="muted">Dress code: {themeOf(theme).dress}</p>
          <label className="label" htmlFor="party-title">Party name</label>
          <input id="party-title" className="field" maxLength={40} value={title} onChange={(e) => setTitle(e.target.value)} />
          <span className="label">Venue</span>
          <div className="row wrap">
            {VENUES.map((v) => <button key={v.id} className={`b sm ${venue === v.id ? 'pink' : ''}`} onClick={() => setVenue(v.id)}>{v.name}</button>)}
          </div>
          <span className="label">How long?</span>
          <div className="row">
            {PARTY_HOURS.map((h) => <button key={h} className={`b sm ${hours === h ? 'pink' : ''}`} onClick={() => setHours(h)}>{h} hours</button>)}
          </div>
          <span className="label">Invite friends ({picked.length}/{MAX_GUESTS})</span>
          <div className="bt-friends">
            {friends.map((f) => (
              <button key={f.id} className={`bt-friend ${picked.includes(f.id) ? 'on' : ''}`} onClick={() => toggle(f.id)} aria-pressed={picked.includes(f.id)}>
                <Chibi avatar={f.avatar} size={40} crop="head" still />
                <span>@{f.username}</span>
              </button>
            ))}
          </div>
          <div className="row">
            <button className="b grow" disabled={busy} onClick={onClose}>Cancel</button>
            <button className="b go grow" disabled={busy || !picked.length || !title.trim()} onClick={send}>{busy ? 'Sending…' : 'Send invites'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PartyView({ party, me, avatar, wearing, now, go, notify, onBack, reload }) {
  const t = themeOf(party.theme);
  const v = venueOf(party.venue);
  const over = party.endsAt <= now;
  const mine = party.guests.find((g) => g.me);
  const isHost = party.hostId === me.id;
  const [getReady, setGetReady] = useState(false);
  const [sel, setSel] = useState(null);
  const [busy, setBusy] = useState(false);
  const [paid, setPaid] = useState(() => !!localStorage.getItem(collectedKey(party.id)));
  const winners = useMemo(() => (over ? bestDressed(party) : []), [over, party]);
  const guests = [...party.guests].sort((a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0) || (a.arrivedAt || 0) - (b.arrivedAt || 0));

  useEffect(() => { if (over && winners.includes(me.id)) fanfare(); }, [over]); // eslint-disable-line react-hooks/exhaustive-deps

  async function vote(g) {
    setBusy(true);
    try {
      await db.voteParty(party.id, g.id);
      cheer();
      notify(`You voted @${g.username} best dressed ✦ You can change it until the party ends.`);
      setSel(null);
      await reload();
    } catch (e) { notify(e.message); }
    setBusy(false);
  }
  async function collect() {
    setBusy(true);
    const r = await earn('party', party.id);
    if (r) {
      localStorage.setItem(collectedKey(party.id), '1');
      setPaid(true);
      if (r.already) notify('You already collected coins for this party.');
      else if (r.capped) notify('You collected coins from 3 parties today already. Come back tomorrow.');
    } else {
      notify('No coins for this one: parties that end within an hour don\'t pay.');
      localStorage.setItem(collectedKey(party.id), '1');
      setPaid(true);
    }
    setBusy(false);
  }
  async function lightsOut() {
    if (!window.confirm('End the party now for everyone? Parties shorter than an hour pay no coins.')) return;
    try { await db.endParty(party.id); await reload(); } catch (e) { notify(e.message); }
  }

  return (
    <div className="party">
      <div className="row">
        <button className="b sm" onClick={onBack}><Icon name="back" size={14} /> Parties</button>
        <span className="grow" />
        <span className="muted">{left(party.endsAt - now)}</span>
      </div>
      <section className="party-sign">
        <b>{party.title}</b>
        <small>{t.name} · {v.name}</small>
        <small className="muted">Dress code: {t.dress}</small>
      </section>
      <div className={`party-floor venue-${v.id}`}>
        <VenueDecor id={v.id} />
        <div className="party-guests">
          {guests.map((g) => (
            <button
              key={g.id}
              className={`party-guest ${g.image ? '' : 'away'} ${sel === g.id ? 'sel' : ''} ${party.myPick === g.id ? 'picked' : ''}`}
              onClick={() => g.image && !over && !g.me && mine?.image && setSel(sel === g.id ? null : g.id)}
              aria-label={`@${g.username}${g.image ? '' : ' (on the way)'}`}
            >
              {winners.includes(g.id) && <span className="party-crown" aria-label="Best dressed"><Icon name="crown" size={30} /></span>}
              {g.image ? <img src={g.url} alt="" /> : <span className="party-away"><Chibi avatar={g.avatar} size={44} crop="head" still /><small>on the way</small></span>}
              <span className="party-tag">@{g.username}{g.id === party.hostId ? ' ★' : ''}{over && g.votes != null ? ` · ${g.votes}` : ''}</span>
            </button>
          ))}
        </div>
      </div>
      {mine?.image && !over && <DanceFloor avatar={avatar} wearing={wearing} />}
      {sel && !over && (
        <div className="row">
          <button className="b go grow" disabled={busy} onClick={() => vote(guests.find((g) => g.id === sel))}>
            <Icon name="crown" size={16} /> Vote @{guests.find((g) => g.id === sel)?.username} best dressed
          </button>
        </div>
      )}
      {!over && (
        <div className="row">
          {mine?.image ? (
            <>
              <p className="muted grow">{party.myPick ? 'Tap someone else to change your vote.' : 'Tap a guest to vote for best dressed.'}</p>
              <button className="b sm" onClick={() => setGetReady(true)}>Outfit change</button>
            </>
          ) : (
            <button className="b go grow" onClick={() => setGetReady(true)}><Icon name="party" size={18} /> Get ready and arrive</button>
          )}
          {isHost && <button className="b sm" onClick={lightsOut}>Lights out</button>}
        </div>
      )}
      {over && (
        <section className="party-results">
          <p><b>{winners.length ? `Best dressed: ${winners.map((id) => '@' + party.guests.find((g) => g.id === id)?.username).join(' & ')}` : 'Nobody got a vote this time.'}</b></p>
          {mine?.image ? (
            paid ? <p className="muted">Party coins collected.</p> : <button className="b go" disabled={busy} onClick={collect}><Icon name="coin" size={16} /> Collect party coins</button>
          ) : <p className="muted">You missed this one.</p>}
        </section>
      )}
      {getReady && <ArriveDialog party={party} me={me} avatar={avatar} wearing={wearing} again={!!mine?.image} go={go} notify={notify} onClose={() => setGetReady(false)} onDone={async () => { setGetReady(false); questEvent('party'); await reload(); }} />}
    </div>
  );
}

// Your character, live, on the dance floor. Tap to change moves.
function DanceFloor({ avatar, wearing }) {
  const [act, setAct] = useState({ a: 'dance', k: 1 });
  useEffect(() => {
    const t = setInterval(() => setAct((p) => ({ a: p.a, k: p.k + 1 })), 3000); // keep dancing
    return () => clearInterval(t);
  }, []);
  const next = () => setAct((p) => ({ a: DANCES[(DANCES.findIndex(([d]) => d === p.a) + 1) % DANCES.length][0], k: p.k + 1 }));
  return (
    <div className="dance-floor">
      <button className="dance-me" onClick={next} aria-label="Change dance move">
        <Chibi avatar={avatar} wearing={wearing} size={96} action={act.a} actionKey={act.k} emote={act.a} />
      </button>
      <div className="grow">
        <b>You're dancing: {DANCES.find(([d]) => d === act.a)?.[1]}</b>
        <div className="row" style={{ flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
          {DANCES.map(([d, label]) => <button key={d} className={`b sm ${act.a === d ? 'pink' : ''}`} onClick={() => setAct((p) => ({ a: d, k: p.k + 1 }))}>{label}</button>)}
        </div>
      </div>
    </div>
  );
}

function ArriveDialog({ party, me, avatar, wearing, again, go, notify, onClose, onDone }) {
  const t = themeOf(party.theme);
  const v = venueOf(party.venue);
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  async function send() {
    setBusy(true);
    try {
      const blob = await snapshot(ref.current);
      await db.arriveParty(party.id, blob);
      doorbell();
      notify(again ? 'Outfit change! Everyone saw it ✨' : `You arrived at ${party.title} 🎉`);
      await onDone();
    } catch (e) {
      notify(e.message);
      setBusy(false);
    }
  }
  return (
    <div className="dlg-backdrop" onClick={() => !busy && onClose()}>
      <div className="dlg win party-dlg" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Arrive at the party">
        <header className="win-title"><Icon name="party" size={18} /><span className="win-title-text">{again ? 'Outfit change' : 'Get ready'}</span></header>
        <div className="win-body">
          <p>Dress code: <b>{t.dress}</b></p>
          <div className={`party-mirror venue-${v.id}`}>
            <div ref={ref} className="party-entry">
              <Chibi avatar={avatar} wearing={wearing} size={160} emote="pose" still />
            </div>
          </div>
          <p className="muted">You'll arrive in what you're wearing now.</p>
          <div className="row">
            <button className="b grow" disabled={busy} onClick={() => { onClose(); go('dress'); }}>Change my outfit</button>
            <button className="b go grow" disabled={busy} onClick={send}>{busy ? 'Arriving…' : again ? 'Show the new look' : 'Arrive'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Simple scenery drawn over each venue's background.
function VenueDecor({ id }) {
  const lights = (y, n, colors) => Array.from({ length: n }, (_, i) => <circle key={i} cx={(i + 0.5) * (400 / n)} cy={y + Math.sin(i) * 4} r="4" fill={colors[i % colors.length]} />);
  return (
    <svg className="venue-decor" viewBox="0 0 400 240" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      {id === 'hall' && <>
        <path d="M0 0 Q50 40 100 0 Q150 40 200 0 Q250 40 300 0 Q350 40 400 0 V-10 H0 Z" fill="#e9c46a" />
        <path d="M0 0 Q50 28 100 0 Q150 28 200 0 Q250 28 300 0 Q350 28 400 0" fill="none" stroke="#fff4c2" strokeWidth="3" />
        {[80, 200, 320].map((x) => <g key={x}><path d={`M${x} 0 V30`} stroke="#b9925e" strokeWidth="2" /><path d={`M${x - 18} 34 L${x} 56 L${x + 18} 34 Z`} fill="#fff4c2" stroke="#b9925e" strokeWidth="2" /></g>)}
      </>}
      {id === 'rooftop' && <>
        {[[0, 60, 40], [40, 90, 30], [70, 50, 50], [120, 100, 26], [146, 70, 40], [186, 40, 30], [216, 85, 44], [260, 55, 36], [296, 95, 30], [326, 65, 44], [370, 80, 30]].map(([x, h, w]) => <rect key={x} x={x} y={150 - h} width={w} height={h} fill="#1d1640" />)}
        <path d="M0 30 Q100 60 200 30 T400 30" fill="none" stroke="#2b2238" strokeWidth="1.5" />
        {lights(40, 16, ['#ffe066', '#ff8fbf', '#aeefff'])}
        <circle cx="340" cy="30" r="14" fill="#fff8d6" />
      </>}
      {id === 'club' && <>
        <path d="M200 0 V24" stroke="#cfcfe0" strokeWidth="2" />
        <circle cx="200" cy="40" r="18" fill="#cfd3e6" stroke="#8c8fb0" strokeWidth="2" />
        <path d="M200 40 L40 240 L110 240 Z" fill="#ff8fbf" opacity=".18" /><path d="M200 40 L290 240 L360 240 Z" fill="#7fb8ff" opacity=".18" /><path d="M200 40 L170 240 L230 240 Z" fill="#ffe066" opacity=".15" />
      </>}
      {id === 'stage' && <>
        <rect x="0" y="0" width="400" height="14" fill="#1b1b1f" />
        {[60, 140, 260, 340].map((x, i) => <g key={x}><rect x={x - 8} y="10" width="16" height="10" fill="#444" /><path d={`M${x} 20 L${x - 50} 200 L${x + 50} 200 Z`} fill={['#ff5a6a', '#ffe066', '#7fb8ff', '#9be36a'][i]} opacity=".2" /></g>)}
        <rect x="10" y="80" width="40" height="60" fill="#1b1b1f" rx="3" /><rect x="350" y="80" width="40" height="60" fill="#1b1b1f" rx="3" />
        <circle cx="30" cy="100" r="9" fill="#333" /><circle cx="370" cy="100" r="9" fill="#333" /><circle cx="30" cy="124" r="6" fill="#333" /><circle cx="370" cy="124" r="6" fill="#333" />
      </>}
      {id === 'beach' && <>
        <circle cx="330" cy="40" r="24" fill="#ffe066" />
        <path d="M0 110 Q50 100 100 110 T200 110 T300 110 T400 110 V140 H0 Z" fill="#7fd3f0" />
        <path d="M30 150 L44 70" stroke="#a8744a" strokeWidth="5" /><path d="M44 70 Q20 60 6 76 M44 70 Q60 50 84 60 M44 70 Q70 70 80 90 M44 70 Q30 80 22 98" fill="none" stroke="#2fa77a" strokeWidth="6" strokeLinecap="round" />
      </>}
      {id === 'garden' && <>
        <path d="M0 0 L40 26 L80 0 L120 26 L160 0 L200 26 L240 0 L280 26 L320 0 L360 26 L400 0" fill="none" stroke="#7a5636" strokeWidth="1.5" />
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 40 + 4} 2 L${i * 40 + 20} 22 L${i * 40 + 36} 2 Z`} transform={`translate(0 ${i % 2 ? 0 : 0})`} fill={['#ff8fbf', '#ffe066', '#9be36a', '#7fb8ff'][i % 4]} />)}
        {[0, 70, 330].map((x) => <rect key={x} x={x} y="90" width="70" height="60" rx="30" fill="#2f7a4c" />)}
      </>}
      {id === 'house' && <>
        <rect x="150" y="30" width="100" height="70" fill="#aeefff" stroke="#6b4226" strokeWidth="5" /><path d="M200 30 V100 M150 65 H250" stroke="#6b4226" strokeWidth="3" />
        <path d="M0 20 Q100 50 200 20 T400 20" fill="none" stroke="#2b2238" strokeWidth="1.5" />
        {lights(30, 14, ['#ffe066', '#fff4c2'])}
        <rect x="20" y="110" width="90" height="34" rx="10" fill="#8a6cf0" /><rect x="290" y="110" width="90" height="34" rx="10" fill="#8a6cf0" />
      </>}
    </svg>
  );
}
