import { useLive } from '../lib/live.js';
import { earn, questEvent } from '../lib/economy.js';
// Fit Battles: challenge a friend on a theme, both enter a look, and your friends vote for 24 hours.
// The database counts the votes, keeps them secret until the end, and stops players voting for themselves.
import { useCallback, useEffect, useRef, useState } from 'react';
import Chibi from '../components/Chibi.jsx';
import Empty from '../components/Empty.jsx';
import Icon from '../components/Icon.jsx';
import { Group } from '../components/Win.jsx';
import { db, isCloud } from '../lib/db.js';
import { copyText, shareFile, snapshot } from '../lib/native.js';
import { SITE_URL, battleCard, voteLink } from '../lib/battleShare.js';
import ClipMaker from '../components/ClipMaker.jsx';
import { cheer, fanfare, shutter } from '../lib/sfx.js';

export const BATTLE_THEMES = [
  'Owambe guest', 'Detty December night out', 'First date', 'Job interview', 'Y2K throwback', 'Festival fit',
  'All black everything', 'One colour, head to toe', 'Rainy day drip', 'Sunday best', 'Campus fit', 'Beach day',
  'Red carpet', 'Airport fit', 'Old money', 'Streetwear king', 'Cosy at home', 'Concert night', 'Wedding guest',
  'Gym but make it fashion', 'Graduation day', 'Business casual', 'Clash the prints', 'Dress like your favourite song',
];
const WIN_FAME = 50;
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);

function left(ms) {
  if (ms <= 0) return 'ended';
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h ? `${h}h ${m}m left` : `${m}m left`;
}

export default function Battles({ me, profile, avatar, wearing, onSaveProfile, notify, setStatus, go, focus }) {
  const [list, setList] = useState(null);
  const [record, setRecord] = useState(null);
  const [friends, setFriends] = useState([]);
  const [entryFor, setEntryFor] = useState(null); // { mode: 'start' } | { mode: 'answer', battle }
  const [now, setNow] = useState(Date.now());
  const [busyId, setBusyId] = useState(null);
  const [sharing, setSharing] = useState(null);
  const [reveal, setReveal] = useState(null); // a finished battle of yours you haven't seen the result of
  const [clipFor, setClipFor] = useState(null);
  const seenKey = `dresup.battleSeen:${me.id}`;
  const seenList = () => { try { return JSON.parse(localStorage.getItem(seenKey)) || []; } catch { return []; } };
  const markSeen = (id) => { try { localStorage.setItem(seenKey, JSON.stringify([...seenList(), id].slice(-200))); } catch { /* ignore */ } window.dispatchEvent(new Event('dresup:battles-seen')); };
  // opened from a share link: bring that battle into view and make it glow for a moment
  const [glow, setGlow] = useState(focus || null);
  useEffect(() => {
    if (!glow || !list) return undefined;
    const el = document.querySelector(`[data-battle="${glow}"]`);
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const t = setTimeout(() => setGlow(null), 4000);
    return () => clearTimeout(t);
  }, [glow, list]);

  const load = useCallback(async () => {
    try {
      const [l, r, f] = await Promise.all([db.listBattles(), db.battleRecord(), db.listFriends()]);
      setList(l);
      setRecord(r);
      setFriends(f || []);
    } catch (e) {
      notify(e.message);
      setList([]);
    }
  }, [notify]);
  useEffect(() => { load(); }, [load]);
  useLive((e) => e.kind === 'battle' || (e.kind === 'notification' && String(e.note).startsWith('battle')), load);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const ended = (b) => b.status === 'live' && b.endsAt <= now;
  const requests = (list || []).filter((b) => b.status === 'pending' && b.mySide === 'b');
  const waiting = (list || []).filter((b) => b.status === 'pending' && b.mySide === 'a');
  const live = (list || []).filter((b) => b.status === 'live' && !ended(b));
  const results = (list || []).filter(ended);
  const toVote = live.filter((b) => !b.mySide && !b.myVote).length;

  // the moment a battle you were in ends: show the result properly, once
  useEffect(() => {
    if (reveal || sharing || entryFor) return;
    const seen = seenList();
    const next = results.find((b) => b.mySide && b.votesA != null && !seen.includes(b.id));
    if (next) setReveal(next);
  }, [results.map((b) => b.id).join(), reveal, sharing, entryFor]);
  const opponent = (b) => b[b.mySide === 'a' ? 'b' : 'a'];
  const canRematch = (b) => b.mySide && friends.some((f) => f.id === opponent(b).id);
  const rematch = (b) => setEntryFor({ mode: 'start', friendId: opponent(b).id, theme: b.theme });

  useEffect(() => {
    setStatus(list ? `${live.length} live · ${toVote} to vote on · ${requests.length} challenge(s) for you` : 'Loading battles…');
  }, [list, live.length, toVote, requests.length, setStatus]);

  // Coins for finished battles you won or drew: the database checks the result and pays each once.
  useEffect(() => {
    let paid = [];
    try { paid = JSON.parse(localStorage.getItem(`dresup.battleCoins:${me.id}`)) || []; } catch { /* ignore */ }
    const due = results.filter((b) => b.mySide && b.votesA != null && winner(b) !== (b.mySide === 'a' ? 'b' : 'a') && !paid.includes(b.id));
    if (!due.length) return;
    Promise.all(due.map((b) => earn('battle', b.id))).finally(() => {
      try { localStorage.setItem(`dresup.battleCoins:${me.id}`, JSON.stringify([...paid, ...due.map((b) => b.id)].slice(-200))); } catch { /* ignore */ }
    });
  }, [results.map((b) => b.id).join()]);

  // Fame for battles you won (the win itself is counted by the database).
  const claimed = avatar.stats?.battleClaims || [];
  useEffect(() => {
    const won = results.filter((b) => b.mySide && b.votesA != null && winner(b) === b.mySide && !claimed.includes(b.id));
    if (!won.length) return;
    const st = avatar.stats || {};
    onSaveProfile({ ...profile, avatar: { ...avatar, stats: { ...st, fame: (st.fame || 0) + WIN_FAME * won.length, battleClaims: [...claimed, ...won.map((b) => b.id)].slice(-100) } } })
      .then(() => { fanfare(); notify(`You won ${won.length > 1 ? `${won.length} battles` : `"${won[0].theme}"`}! +${WIN_FAME * won.length} fame`); })
      .catch(() => {});
  }, [results.map((b) => b.id).join()]);

  async function vote(b, side) {
    setBusyId(b.id);
    try {
      await db.voteBattle(b.id, side);
      shutter();
      if (!b.myVote) { earn('vote', b.id); questEvent('vote'); }
      setList((xs) => xs.map((x) => (x.id === b.id ? { ...x, myVote: side } : x)));
    } catch (e) {
      notify(e.message);
    }
    setBusyId(null);
  }
  async function drop(b) {
    setBusyId(b.id);
    try {
      await db.dropBattle(b);
      setList((xs) => xs.filter((x) => x.id !== b.id));
      notify(b.mySide === 'a' ? 'Challenge taken back' : 'Challenge declined');
    } catch (e) {
      notify(e.message);
    }
    setBusyId(null);
  }

  const rivalCard = (
    <button className="rival-card" onClick={() => go('rival')}>
      <Icon name="vs" size={28} />
      <span className="grow"><b>Rival Showdown</b><br /><small>Face Roxy Rivet in front of the judges. Works offline.</small></span>
      <b className="rival-go">Play ›</b>
    </button>
  );
  if (!isCloud) return <>{rivalCard}<div className="empty"><Icon name="vs" size={48} />Battles with friends need Supabase. Roxy is always ready, though.</div></>;

  return (
    <>
      {rivalCard}
      <section className="challenge-hero battle-hero">
        <Icon name="vs" size={44} />
        <div>
          <span className="label">Fit Battles</span>
          <h3>Your look vs theirs</h3>
          <p>Challenge a friend on a theme. Your friends vote for 24 hours, in secret.</p>
          {record && <span className="muted"><b>{record.wins}</b> won · <b>{record.losses}</b> lost · <b>{record.draws}</b> drawn</span>}
        </div>
      </section>
      <div className="row">
        <button className="b pink grow" onClick={() => (friends.length ? setEntryFor({ mode: 'start' }) : go('friends'))}>
          <Icon name="vs" size={18} /> {friends.length ? 'Start a battle' : 'Add friends to battle'}
        </button>
        <button className="b grow" onClick={() => go('dress')}><Icon name="dress" size={18} /> Change my fit</button>
      </div>

      {list === null && <p className="muted">Loading battles…</p>}

      {requests.length > 0 && (
        <Group label="Challenged you">
          {requests.map((b) => (
            <div key={b.id} className="battle-req">
              <img src={b.a.url} alt="" />
              <div className="grow">
                <b>@{b.a.username}</b> wants to battle
                <div className="battle-theme">{b.theme}</div>
              </div>
              <div className="col">
                <button className="b sm go" disabled={busyId === b.id} onClick={() => setEntryFor({ mode: 'answer', battle: b })}>Accept</button>
                <button className="b sm" disabled={busyId === b.id} onClick={() => drop(b)}>Decline</button>
              </div>
            </div>
          ))}
        </Group>
      )}

      {live.length > 0 && (
        <Group label={`Live now${toVote ? ` · ${toVote} to vote on` : ''}`}>
          {live.map((b) => (
            <BattleCard key={b.id} b={b} now={now} busy={busyId === b.id} glow={glow === b.id} onVote={(side) => vote(b, side)} onShare={() => setSharing(b)} />
          ))}
        </Group>
      )}

      {waiting.length > 0 && (
        <Group label="Waiting for an answer">
          {waiting.map((b) => (
            <div key={b.id} className="battle-wait">
              <span className="grow"><b>{b.theme}</b> vs @{b.b.username}</span>
              <button className="b sm" disabled={busyId === b.id} onClick={() => drop(b)}>Take back</button>
            </div>
          ))}
        </Group>
      )}

      {results.length > 0 && (
        <Group label="Results">
          {results.map((b) => (
            <BattleCard key={b.id} b={b} now={now} glow={glow === b.id} done
              onShare={b.votesA != null ? () => setSharing(b) : null}
              onRematch={canRematch(b) ? () => rematch(b) : null}
              onClip={b.mySide && winner(b) === b.mySide ? () => setClipFor(b) : null} />
          ))}
        </Group>
      )}

      {list?.length === 0 && <Empty emote="flex" title="No battles yet">Start one. Who's got the best fit?</Empty>}

      {sharing && <ShareDialog b={sharing} me={me} notify={notify} ended={ended(sharing)} onClose={() => setSharing(null)} />}
      {reveal && (
        <ResultReveal b={reveal} onClose={() => { markSeen(reveal.id); setReveal(null); }}
          onShare={() => { markSeen(reveal.id); setSharing(reveal); setReveal(null); }}
          onRematch={canRematch(reveal) ? () => { markSeen(reveal.id); rematch(reveal); setReveal(null); } : null}
          onClip={winner(reveal) === reveal.mySide ? () => { markSeen(reveal.id); setClipFor(reveal); setReveal(null); } : null} />
      )}
      {clipFor && (
        <ClipMaker avatar={avatar} wearing={wearing} username={me.username} notify={notify} onClose={() => setClipFor(null)}
          startMove="disco" startCaption={`I won: ${clipFor.theme}`.slice(0, 28)} />
      )}
      {entryFor && (
        <EntryDialog
          mode={entryFor.mode}
          battle={entryFor.battle}
          startFriend={entryFor.friendId}
          startTheme={entryFor.theme}
          friends={friends}
          me={me}
          avatar={avatar}
          wearing={wearing}
          go={go}
          notify={notify}
          onClose={() => setEntryFor(null)}
          onDone={async (msg) => { setEntryFor(null); notify(msg); await load(); }}
        />
      )}
    </>
  );
}

const winner = (b) => (b.votesA == null ? null : b.votesA > b.votesB ? 'a' : b.votesB > b.votesA ? 'b' : 'draw');

function BattleCard({ b, now, busy, onVote, onShare, onRematch, onClip, done, glow }) {
  const w = done ? winner(b) : null;
  const total = (b.votesA || 0) + (b.votesB || 0);
  const pct = (n) => (total ? Math.round((n / total) * 100) : 50);
  const side = (s) => {
    const p = b[s];
    const votes = s === 'a' ? b.votesA : b.votesB;
    const picked = b.myVote === s;
    return (
      <div className={`bt-side ${picked ? 'picked' : ''} ${w === s ? 'won' : ''} ${w && w !== s && w !== 'draw' ? 'lost' : ''}`}>
        {w === s && <span className="bt-crown"><Icon name="crown" size={22} /></span>}
        <img loading="lazy" decoding="async" src={p.url} alt={`@${p.username}'s look`} />
        <span className="bt-name">@{p.username}{b.mySide === s ? ' (you)' : ''}</span>
        {done && votes != null && (
          <span className="bt-bar"><i style={{ width: `${pct(votes)}%` }} /><em>{votes} vote{votes === 1 ? '' : 's'} · {pct(votes)}%</em></span>
        )}
        {!done && !b.mySide && (
          <button className={`b sm ${picked ? 'go' : ''}`} disabled={busy} onClick={() => onVote(s)}>
            {picked ? 'Your vote ✓' : 'Vote'}
          </button>
        )}
      </div>
    );
  };
  return (
    <div className={`battle ${glow ? 'glow' : ''}`} data-battle={b.id}>
      <div className="bt-head">
        <span className="battle-theme">{b.theme}</span>
        <span className="muted">
          {done ? (w === 'draw' ? "It's a draw" : w ? `@${b[w].username} won` : 'Counting votes…') : left(b.endsAt - now)}
        </span>
      </div>
      <div className="bt-row">
        {side('a')}
        <span className="bt-vs">VS</span>
        {side('b')}
      </div>
      {!done && b.mySide && <p className="muted bt-note">Your battle. Votes are secret and revealed when it ends.</p>}
      {!done && onShare && (
        <button className="b sm wide bt-share" onClick={onShare}>
          <Icon name="share" size={16} /> {b.mySide ? 'Get votes: share this battle' : 'Share this battle'}
        </button>
      )}
      {!done && !b.mySide && b.myVote && <p className="muted bt-note">You can change your vote until it ends.</p>}
      {done && (onShare || onRematch || onClip) && (
        <div className="row bt-after">
          {onShare && <button className="b sm grow" onClick={onShare}><Icon name="share" size={15} /> Share result</button>}
          {onClip && <button className="b sm grow" onClick={onClip}><Icon name="camera" size={15} /> Victory video</button>}
          {onRematch && <button className="b sm pink grow" onClick={onRematch}><Icon name="vs" size={15} /> Rematch</button>}
        </div>
      )}
    </div>
  );
}

function EntryDialog({ mode, battle, friends, me, avatar, wearing, go, notify, onClose, onDone, startFriend, startTheme }) {
  const [themes, setThemes] = useState(() => {
    const t = shuffle(BATTLE_THEMES).slice(0, 3);
    return startTheme && !t.includes(startTheme) ? [startTheme, ...t.slice(0, 2)] : t;
  });
  const [theme, setTheme] = useState(battle?.theme || startTheme || themes[0]);
  const [friendId, setFriendId] = useState(startFriend && friends.some((f) => f.id === startFriend) ? startFriend : friends[0]?.id || null);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);

  async function send() {
    setBusy(true);
    try {
      const blob = await snapshot(ref.current);
      if (mode === 'start') {
        await db.startBattle(friendId, theme, blob);
        await onDone(`Challenge sent to @${friends.find((f) => f.id === friendId)?.username} ✦`);
      } else {
        await db.answerBattle(battle.id, blob);
        cheer();
        await onDone('Battle on! Voting is open for 24 hours');
      }
    } catch (e) {
      notify(e.message);
      setBusy(false);
    }
  }

  return (
    <div className="dlg-backdrop" onClick={() => !busy && onClose()}>
      <div className="dlg win battle-dlg" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Battle entry">
        <header className="win-title"><Icon name="vs" size={18} /><span className="win-title-text">{mode === 'start' ? 'New battle' : `vs @${battle.a.username}`}</span></header>
        <div className="win-body">
          {mode === 'start' && (
            <>
              <span className="label">Who are you battling?</span>
              <div className="bt-friends">
                {friends.map((f) => (
                  <button key={f.id} className={`bt-friend ${friendId === f.id ? 'on' : ''}`} onClick={() => setFriendId(f.id)}>
                    <Chibi avatar={f.avatar} size={40} crop="head" still />
                    <span>@{f.username}</span>
                  </button>
                ))}
              </div>
              <span className="label">Theme</span>
              <div className="row">
                {themes.map((t) => <button key={t} className={`b sm ${theme === t ? 'pink' : ''}`} onClick={() => setTheme(t)}>{t}</button>)}
                <button className="b sm" onClick={() => { const n = shuffle(BATTLE_THEMES).slice(0, 3); setThemes(n); setTheme(n[0]); }}>Shuffle</button>
              </div>
            </>
          )}
          {mode === 'answer' && <p>Theme: <b>{battle.theme}</b>. Here's their look. Your entry is your current fit.</p>}
          <div className="bt-entry-row">
            {mode === 'answer' && <img className="bt-their" src={battle.a.url} alt="Their entry" />}
            <div ref={ref} className="bt-entry">
              <span className="bt-entry-theme">{theme}</span>
              <Chibi avatar={avatar} wearing={wearing} size={150} emote="pose" still />
              <span className="bt-entry-name">@{me.username}</span>
            </div>
          </div>
          {!wearing.length && <p className="muted">You're in your basics. <button className="b sm" onClick={() => { onClose(); go('dress'); }}>Get dressed first</button></p>}
          <div className="row">
            <button className="b grow" disabled={busy} onClick={onClose}>Cancel</button>
            <button className="b go grow" disabled={busy || (mode === 'start' && !friendId)} onClick={send}>
              <Icon name="vs" size={18} /> {busy ? 'Sending…' : mode === 'start' ? 'Send challenge' : 'Enter the battle'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Share a live battle outside the app: a picture of both looks plus a link.
// Friends who open the link land on the battle and can vote; anyone else can only add the sharer as a friend.
function ShareDialog({ b, me, notify, onClose, ended = false }) {
  const [link, setLink] = useState('');
  const [card, setCard] = useState(null);
  const [preview, setPreview] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let url = '';
    let gone = false;
    (async () => {
      try {
        // a finished battle can't be voted on, so its card links to the app instead of to a vote
        if (ended) setLink(SITE_URL);
        else {
          const token = await db.shareBattle(b.id);
          if (gone) return;
          setLink(voteLink(token));
        }
        const blob = await battleCard(b, { ended });
        if (gone) return;
        url = URL.createObjectURL(blob);
        setCard(blob); setPreview(url);
      } catch (e) {
        if (!gone) setErr(/share_battle|schema cache|does not exist/i.test(e.message || '') ? "Battle links aren't switched on yet. Try again a bit later." : e.message || 'Could not make the link');
      }
    })();
    return () => { gone = true; if (url) URL.revokeObjectURL(url); };
  }, [b.id, ended]);

  const mine = b.mySide;
  const w = ended ? winner(b) : null;
  const text = ended
    ? (mine && w === mine ? `I won the DressUp Fit Battle "${b.theme}" 👑 ${link}` : w === 'draw' ? `A draw in the DressUp Fit Battle "${b.theme}" ✦ ${link}` : `The votes are in: "${b.theme}" on DressUp ✦ ${link}`)
    : mine
    ? `Vote for me in this DressUp Fit Battle: "${b.theme}" ✦ ${link}`
    : `Who wore it better? "${b.theme}" on DressUp ✦ ${link}`;
  async function share() {
    setBusy(true);
    try {
      const r = await shareFile(card, `dressup-battle-${b.id.slice(0, 8)}.png`, 'DressUp Fit Battle', text);
      if (r === 'downloaded') { await copyText(link); notify('Picture saved and link copied ✦ Paste it with the picture'); }
      else if (r === 'shared') notify('Shared ✦');
    } catch (e) {
      if (!/cancel/i.test(e?.message || '')) notify(e.message);
    }
    setBusy(false);
  }
  async function copy() {
    notify((await copyText(link)) ? 'Link copied ✦' : link);
  }

  return (
    <div className="dlg-backdrop" onClick={onClose}>
      <div className="dlg win share-battle-dlg" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Share battle">
        <header className="win-title"><Icon name="share" size={18} /><span className="win-title-text">{ended ? 'Share the result' : 'Share this battle'}</span></header>
        <div className="win-body">
          {err ? <p className="err">{err}</p> : (
            <>
              <div className="sb-preview">
                {preview ? <img src={preview} alt={`Fit Battle card: ${b.theme}`} /> : <span className="muted">Making your card…</span>}
              </div>
              <p className="muted sb-note">
                {ended ? 'The picture shows both looks and the result. Only share it where you\u2019d both be happy to see it.' : 'Friends of either of you can open the link and vote. Anyone else only sees who shared it and can add you as a friend. The pictures stay friends-only.'}
              </p>
              <div className="sb-link"><code>{link || '…'}</code></div>
            </>
          )}
          <button className="b pink wide" disabled={!card || busy} onClick={share}><Icon name="share" size={18} /> Share picture + link</button>
          <div className="row">
            <button className="b grow" onClick={onClose}>Close</button>
            <button className="b grow" disabled={!link} onClick={copy}><Icon name="globe" size={16} /> Copy link</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// The result, shown once when a battle you were in ends: the votes count up, the crown lands on the winner.
function ResultReveal({ b, onClose, onShare, onRematch, onClip }) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setGo(true), 350);
    const w = winner(b);
    const f = setTimeout(() => (w === b.mySide ? fanfare() : w === 'draw' ? shutter() : null), 1500);
    return () => { clearTimeout(t); clearTimeout(f); };
  }, [b.id]);
  const w = winner(b);
  const total = b.votesA + b.votesB;
  const pct = (n) => (total ? Math.round((n / total) * 100) : 50);
  const won = w === b.mySide;
  const title = w === 'draw' ? "It's a draw!" : won ? 'You won! 👑' : 'So close…';
  const sub = w === 'draw' ? 'Perfectly matched. Rematch to settle it?' : won ? `Your "${b.theme}" look took the crown.` : `@${b[w].username} took this one. Run it back?`;
  const side = (s) => (
    <div className={`rr-side ${go && w === s ? 'won' : ''} ${go && w !== s && w !== 'draw' ? 'lost' : ''}`}>
      <span className="rr-crown" aria-hidden="true"><Icon name="crown" size={30} /></span>
      <img src={b[s].url} alt={`@${b[s].username}'s look`} />
      <span className="bt-name">@{b[s].username}{b.mySide === s ? ' (you)' : ''}</span>
      <span className="bt-bar rr-bar"><i style={{ width: go ? `${pct(s === 'a' ? b.votesA : b.votesB)}%` : '0%' }} /><em>{go ? `${pct(s === 'a' ? b.votesA : b.votesB)}%` : '…'}</em></span>
    </div>
  );
  return (
    <div className="dlg-backdrop" onClick={onClose}>
      <div className={`dlg win rr-dlg ${won ? 'rr-win' : ''}`} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Battle result">
        <header className="win-title"><Icon name="vs" size={18} /><span className="win-title-text">The votes are in</span></header>
        <div className="win-body">
          {won && go && <div className="rr-confetti" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 6) * 0.12}s`, background: ['#ff5cc8', '#ffe36e', '#5fe0ff', '#9be36a'][i % 4] }} />)}</div>}
          <span className="battle-theme">{b.theme}</span>
          <div className="bt-row rr-row">{side('a')}<span className="bt-vs">VS</span>{side('b')}</div>
          <h3 className={`rr-title ${go ? 'in' : ''}`}>{title}</h3>
          <p className="muted rr-sub">{sub} {total} vote{total === 1 ? '' : 's'} in all.</p>
          <div className="row">
            <button className="b grow" onClick={onShare}><Icon name="share" size={16} /> Share</button>
            {onClip && <button className="b grow" onClick={onClip}><Icon name="camera" size={16} /> Victory video</button>}
          </div>
          <div className="row">
            <button className="b grow" onClick={onClose}>Close</button>
            {onRematch && <button className="b pink grow" onClick={onRematch}><Icon name="vs" size={16} /> Rematch</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
