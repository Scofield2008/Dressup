import { useLive } from '../lib/live.js';
import { questEvent } from '../lib/economy.js';
import { useCallback, useEffect, useState } from 'react';
import Empty from '../components/Empty.jsx';
import Icon from '../components/Icon.jsx';
import Chibi from '../components/Chibi.jsx';
import Composer from '../components/Composer.jsx';
import { useDialog } from '../components/Dialogs.jsx';
import { SafetyMenu } from '../components/Safety.jsx';
import { db, isCloud, REACTIONS } from '../lib/db.js';
import { REACTION_META, streakFrom, timeAgo } from '../lib/social.js';
import { dailyPrompt, themeFor } from '../lib/weekly.js';

function Comments({ post, me, onCount, notify }) {
  const dialog = useDialog();
  const [list, setList] = useState(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    db.listComments(post.id).then(setList).catch((e) => { notify(e.message); setList([]); });
  }, [post.id, notify]);

  async function send(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setBusy(true);
    try {
      const c = await db.addComment(post.id, body);
      const next = [...(list || []), { ...c, author: { id: me.id, username: me.username, avatar: me.avatar } }];
      setList(next);
      onCount(next.length);
      setText('');
    } catch (err) {
      notify(err.message);
    }
    setBusy(false);
  }

  return (
    <div className="comments">
      {list === null && <span className="muted">Loading…</span>}
      {list?.map((c) => (
        <div key={c.id} className="comment">
          <Chibi avatar={c.author?.avatar} size={26} crop="head" still />
          <p><b>@{c.author?.username || 'someone'}</b> {c.body}</p>
          {isCloud && c.userId !== me.id && c.author?.id && <SafetyMenu small person={c.author} kind="comment" refId={c.id} dialog={dialog} notify={notify} onBlocked={() => setList((xs) => xs.filter((x) => x.userId !== c.userId))} />}
          {(c.userId === me.id || post.userId === me.id) && (
            <button className="x" aria-label="Delete comment" onClick={async () => {
              await db.deleteComment(post.id, c.id);
              const next = list.filter((x) => x.id !== c.id);
              setList(next);
              onCount(next.length);
            }}><Icon name="close" size={12} /></button>
          )}
        </div>
      ))}
      <form className="row" style={{ flexWrap: 'nowrap' }} onSubmit={send}>
        <input className="field" placeholder="Add a comment…" maxLength={300} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="b sm go" disabled={busy || !text.trim()}>Send</button>
      </form>
    </div>
  );
}

export function PostCard({ post, me, onChange, onDelete, notify, openProfile }) {
  const dialog = useDialog();
  const [open, setOpen] = useState(false);
  const mine = post.userId === me.id;

  async function toggle(emoji) {
    const r = post.reactions[emoji];
    const on = !r.mine;
    onChange({ ...post, reactions: { ...post.reactions, [emoji]: { count: r.count + (on ? 1 : -1), mine: on } } });
    try {
      await db.react(post.id, emoji, on);
      if (on) questEvent('react');
    } catch (e) {
      notify(e.message);
      onChange(post);
    }
  }

  return (
    <article className={`post ${post.kind === 'check' ? 'is-check' : ''}`}>
      <header className="post-head">
        <button className="who" onClick={() => openProfile?.(post.author)}>
          <Chibi avatar={post.author?.avatar} size={38} crop="head" still />
          <span>
            <b>{post.author?.avatar?.name || post.author?.username}</b>
            <small>@{post.author?.username} · {timeAgo(post.createdAt)}</small>
          </span>
        </button>
        {post.kind === 'check' && <span className="badge-check"><Icon name="flame" size={14} /> FIT CHECK</span>}
        {post.challenge && <span className="badge-check"><Icon name="crown" size={14} /> {themeFor(post.challenge).name}</span>}
        {!mine && isCloud && post.author?.id && <SafetyMenu person={post.author} kind="post" refId={post.id} dialog={dialog} notify={notify} onBlocked={() => onDelete(post.id)} />}
        {mine && (
          <button className="b sm icon-only" aria-label="Delete post" onClick={async () => {
            if (await dialog.confirm('Delete this post?', { icon: 'warn', ok: 'Delete' })) {
              await db.deletePost(post);
              onDelete(post.id);
            }
          }}><Icon name="trash" size={16} /></button>
        )}
      </header>
      <img className="post-img" src={post.url} alt={post.caption || 'Fit'} loading="lazy" onDoubleClick={() => !post.reactions.fire.mine && toggle('fire')} />
      {post.caption && <p className="caption">{post.caption}</p>}
      <div className="reacts">
        {REACTIONS.map((r) => (
          <button key={r} className={`react ${post.reactions[r].mine ? 'on' : ''}`} onClick={() => toggle(r)} aria-pressed={post.reactions[r].mine} title={REACTION_META[r].label}>
            <Icon name={REACTION_META[r].icon} size={18} />
            <span>{post.reactions[r].count || REACTION_META[r].label}</span>
          </button>
        ))}
        <button className={`react ${open ? 'on' : ''}`} onClick={() => setOpen((o) => !o)}>
          <Icon name="chat" size={18} /><span>{post.commentCount}</span>
        </button>
      </div>
      {open && <Comments post={post} me={me} notify={notify} onCount={(n) => onChange({ ...post, commentCount: n })} />}
    </article>
  );
}

export default function Feed({ me, notify, setStatus, go, openProfile, composeRequest, clearCompose }) {
  const [posts, setPosts] = useState(null);
  const [more, setMore] = useState(false);
  const [checkins, setCheckins] = useState({ streak: 0, checkedToday: false });
  const [compose, setCompose] = useState(null);

  const load = useCallback(async () => {
    try {
      const [list, dates] = await Promise.all([db.listFeed(), db.myCheckDates()]);
      setPosts(list);
      setMore(isCloud && list.length === 20);
      setCheckins(streakFrom(dates));
    } catch (e) {
      notify(e.message);
      setPosts([]);
    }
  }, [notify]);

  useEffect(() => { load(); }, [load]);
  // live: friends' new fits and comments, and reactions on mine, appear without reopening
  useLive((e) => e.kind === 'feed' || (e.kind === 'notification' && ['reaction', 'comment'].includes(e.note)), async () => {
    try {
      const fresh = await db.listFeed();
      const ids = new Set(fresh.map((p) => p.id));
      const last = fresh[fresh.length - 1]?.createdAt;
      setPosts((old) => [...fresh, ...(old || []).filter((p) => !ids.has(p.id) && (!last || p.createdAt < last))]);
    } catch { /* keep what we have */ }
  });
  useEffect(() => {
    if (composeRequest) {
      setCompose(composeRequest);
      clearCompose?.();
    }
  }, [composeRequest, clearCompose]);
  useEffect(() => {
    setStatus(posts ? `${posts.length} post(s) · ${isCloud ? 'you + friends' : 'solo mode (connect Supabase for friends)'}` : 'Connecting…');
  }, [posts, setStatus]);

  const update = (p) => setPosts((xs) => xs.map((x) => (x.id === p.id ? p : x)));
  const remove = (id) => {
    setPosts((xs) => xs.filter((x) => x.id !== id));
    db.myCheckDates().then((d) => setCheckins(streakFrom(d)));
  };

  return (
    <>
      <section className={`checkin ${checkins.checkedToday ? 'done' : ''}`}>
        <Icon name="flame" size={40} />
        <div className="grow">
          <b>{checkins.checkedToday ? "Today's Fit Check: posted ✓" : "Today's Fit Check"}</b>
          <span className="muted">
            {checkins.streak ? `${checkins.streak}-day streak${checkins.checkedToday ? '' : ' — post today to keep it!'}` : 'Post what you wore today and start a streak.'}
          </span>
          <span className="muted" style={{ fontStyle: 'italic' }}>Today's prompt: {dailyPrompt()}</span>
        </div>
        {!checkins.checkedToday && <button className="b sm pink" onClick={() => setCompose({ kind: 'check' })}>Check in</button>}
      </section>

      <div className="row">
        <button className="b go grow" onClick={() => setCompose({ kind: 'fit' })}><Icon name="plus" size={18} /> New post</button>
        <button className="b icon-only" aria-label="Refresh" onClick={() => { setPosts(null); load(); }}><Icon name="globe" size={20} /></button>
      </div>

      {posts === null && <p className="muted">Loading the feed…</p>}
      {posts?.length === 0 && (
        <Empty emote="shy" title="It's quiet in here…">
          {isCloud ? 'Your friends’ fits show up here. Post your first, or bring your people in.' : 'Post your first fit! (Connect Supabase to see friends here too.)'}
          {isCloud && (
            <div className="row" style={{ justifyContent: 'center', marginTop: 8 }}>
              <button className="b sm pink" onClick={() => go('dress')}><Icon name="dress" size={16} /> Get dressed</button>
              <button className="b sm" onClick={() => go('friends')}><Icon name="friends" size={16} /> Find friends</button>
            </div>
          )}
        </Empty>
      )}
      {posts?.map((p) => <PostCard key={p.id} post={p} me={me} onChange={update} onDelete={remove} notify={notify} openProfile={openProfile} />)}
      {more && (
        <button className="b" onClick={async () => {
          const next = await db.listFeed({ before: posts[posts.length - 1].createdAt });
          setPosts((xs) => [...xs, ...next]);
          setMore(next.length === 20);
        }}>Load more</button>
      )}

      {compose && (
        <Composer
          initialKind={compose.kind}
          initialBlob={compose.blob || null}
          itemIds={compose.itemIds || []}
          checkedToday={checkins.checkedToday}
          notify={notify}
          go={compose.blob ? null : go}
          onClose={() => setCompose(null)}
          onPosted={(p) => {
            setPosts((xs) => [p, ...(xs || [])]);
            if (p.kind === 'check') db.myCheckDates().then((d) => setCheckins(streakFrom(d)));
          }}
        />
      )}
    </>
  );
}
