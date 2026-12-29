import { useCallback, useEffect, useState } from 'react';
import Empty from '../components/Empty.jsx';
import Icon from '../components/Icon.jsx';
import Chibi from '../components/Chibi.jsx';
import Composer from '../components/Composer.jsx';
import { Group } from '../components/Win.jsx';
import { db, isCloud } from '../lib/db.js';
import { daysLeftInWeek, lastWeekKey, themeFor, weekKey } from '../lib/weekly.js';
import { PostCard } from './Feed.jsx';

const votes = (p) => Object.values(p.reactions || {}).reduce((n, r) => n + (r.count || 0), 0);
const MEDALS = ['🥇', '🥈', '🥉'];

export default function Challenges({ me, profile, onSaveProfile, notify, setStatus, go, openProfile, request, clearRequest }) {
  const key = weekKey();
  const prevKey = lastWeekKey();
  const theme = themeFor(key);
  const prevTheme = themeFor(prevKey);
  const [entries, setEntries] = useState(null);
  const [prev, setPrev] = useState([]);
  const [compose, setCompose] = useState(null);

  const load = useCallback(async () => {
    try {
      const [now, before] = await Promise.all([db.listChallenge(key), db.listChallenge(prevKey)]);
      setEntries(now.sort((a, b) => votes(b) - votes(a)));
      setPrev(before.sort((a, b) => votes(b) - votes(a)));
    } catch (e) {
      notify(e.message);
      setEntries([]);
    }
  }, [key, prevKey, notify]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (request) { setCompose(request); clearRequest?.(); }
  }, [request, clearRequest]);
  useEffect(() => {
    setStatus(`${theme.name} · ${entries ? entries.length : '…'} entr${entries?.length === 1 ? 'y' : 'ies'} · ${daysLeftInWeek()} day(s) left`);
  }, [theme.name, entries, setStatus]);

  // Last week's winner gets a crown badge (claimed when the winner opens this window).
  const winner = prev.find((p) => votes(p) > 0);
  const badges = profile.avatar?.badges || [];
  useEffect(() => {
    if (winner && winner.userId === me.id && !badges.some((b) => b.key === prevKey)) {
      onSaveProfile({ ...profile, avatar: { ...profile.avatar, badges: [...badges, { key: prevKey, name: prevTheme.name }] } });
      notify(`You won ${prevTheme.name}! 👑 Badge added to your profile`);
    }
  }, [winner?.id]);

  const entered = entries?.some((p) => p.userId === me.id);

  return (
    <>
      <section className="challenge-hero">
        <Icon name="crown" size={44} />
        <div>
          <span className="label">This week's challenge</span>
          <h3>{theme.name}</h3>
          <p>{theme.blurb}</p>
          <span className="muted">{daysLeftInWeek() === 0 ? 'Last day!' : `${daysLeftInWeek()} day(s) left`} · winner = most reactions</span>
        </div>
      </section>
      <div className="row">
        <button className="b pink grow" disabled={entered} onClick={() => setCompose({ kind: 'fit' })}>
          <Icon name="crown" size={18} /> {entered ? "You're in! Share to get votes" : 'Enter with a photo'}
        </button>
        <button className="b grow" onClick={() => go('dress')}><Icon name="dress" size={18} /> Style one</button>
      </div>
      {!isCloud && <p className="muted">Solo mode: only your own entries show. Connect Supabase so friends can enter and vote.</p>}

      {badges.length > 0 && (
        <Group label="Your crowns">
          <div className="row">{badges.map((b) => <span key={b.key} className="badge-check"><Icon name="crown" size={14} /> {b.name}</span>)}</div>
        </Group>
      )}

      {winner && (
        <Group label={`Last week: ${prevTheme.name}`}>
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <Chibi avatar={winner.author?.avatar} size={44} crop="head" still />
            <span className="grow"><b>👑 @{winner.author?.username}</b> won with {votes(winner)} vote(s)</span>
          </div>
        </Group>
      )}

      {entries === null && <p className="muted">Loading entries…</p>}
      {entries?.length === 0 && <Empty emote="cheer" title="No entries yet">Be the first!</Empty>}
      {entries?.map((p, i) => (
        <div key={p.id} className="entry">
          <span className="rank">{MEDALS[i] || `#${i + 1}`} <small>{votes(p)} vote(s)</small></span>
          <PostCard
            post={p}
            me={me}
            notify={notify}
            openProfile={openProfile}
            onChange={(np) => setEntries((xs) => xs.map((x) => (x.id === np.id ? np : x)).sort((a, b) => votes(b) - votes(a)))}
            onDelete={(id) => setEntries((xs) => xs.filter((x) => x.id !== id))}
          />
        </div>
      ))}

      {compose && (
        <Composer
          initialKind="fit"
          initialBlob={compose.blob || null}
          itemIds={compose.itemIds || []}
          checkedToday
          challenge={key}
          notify={notify}
          go={compose.blob ? null : go}
          onClose={() => setCompose(null)}
          onPosted={(p) => {
            setEntries((xs) => [...(xs || []), p]);
            const st = profile.avatar?.stats || {};
            onSaveProfile({ ...profile, avatar: { ...profile.avatar, stats: { ...st, challenges: (st.challenges || 0) + 1 } } }).catch(() => {});
          }}
        />
      )}
    </>
  );
}
