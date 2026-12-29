// Runway Rhythm: walk the runway to the beat. Tap left and right steps on the beat and hit the
// pose at the end of each phrase. The notes come from the song itself and run on the audio clock,
// so they stay in time even if the phone is slow. At the end the judges score your walk and your fit.
import { useEffect, useMemo, useRef, useState } from 'react';
import Chibi from '../components/Chibi.jsx';
import Icon from '../components/Icon.jsx';
import JudgePanel from '../components/JudgePanel.jsx';
import { Group } from '../components/Win.jsx';
import { earn, questEvent } from '../lib/economy.js';
import { judge } from '../lib/judges.js';
import { TRACKS, endSong, songClock, startSong } from '../lib/music.js';
import { cheer, shutter } from '../lib/sfx.js';

// every song can be played at every level; Expert opens once you score 80+ on Hard
const SONGS = [3, 0, 2, 4, 7, 1, 6, 5];
export const DIFFS = [
  { id: 'easy', n: 1, label: 'Easy', pay: '½×' },
  { id: 'normal', n: 2, label: 'Normal', pay: '1×' },
  { id: 'hard', n: 3, label: 'Hard', pay: '1½×' },
  { id: 'expert', n: 4, label: 'Expert', pay: '2×' },
];
const UNLOCK = 80;
const BARS = 18; // 2 bars to get ready, then 16 bars of walking
const LANES = [
  { id: 0, label: 'Left', keys: ['ArrowLeft', 'a', 'j'] },
  { id: 1, label: 'POSE', keys: ['ArrowUp', ' ', 's', 'k', 'ArrowDown'] },
  { id: 2, label: 'Right', keys: ['ArrowRight', 'd', 'l'] },
];
const POSES = ['strike', 'spotlight', 'leanback', 'finalform', 'summon', 'objection'];
const WINDOWS = { 1: { perfect: 0.06, good: 0.11, ok: 0.17 }, 2: { perfect: 0.05, good: 0.1, ok: 0.16 }, 3: { perfect: 0.045, good: 0.09, ok: 0.14 }, 4: { perfect: 0.035, good: 0.075, ok: 0.12 } };
const LOOK = 1.6; // seconds of notes you can see coming
const OFFSET_KEY = 'dresup.runway.offset';

/** Build the note chart from the song's own drums and melody. song: { track, diff 1–4 } */
export function chart(song) {
  const tr = TRACKS[song.track];
  const stepDur = 60 / tr.bpm / 4;
  const d = song.diff;
  const fast = tr.bpm > 120;
  const has = (list, i) => (list || []).includes(i);
  const notes = [];
  let foot = 0;
  const step = (t) => { notes.push({ t, lane: foot ? 2 : 0 }); foot ^= 1; };
  for (let b = 2; b < BARS; b++) {
    const bar = b % 4;
    const phraseEnd = b % 4 === 1;
    for (let i = 0; i < 16; i++) {
      const t = (b * 16 + i) * stepDur;
      const lead = Array.isArray(tr.lead) ? tr.lead[bar][i] != null : has(tr.drums.hat, i);
      if (b === BARS - 1) { if (i === 0) notes.push({ t, lane: 1 }); continue; }
      if (phraseEnd && i >= 12) { if (i === 12) notes.push({ t, lane: 1 }); continue; }
      if (d >= 4 && b % 4 === 3 && i === 8) { notes.push({ t, lane: 1 }); continue; } // a pose mid-phrase
      if (d >= 4 && i === 0 && b % 2 === 0) { notes.push({ t, lane: 0 }, { t, lane: 2 }); continue; } // jump: both feet
      let on = i % 4 === 0 && (d >= 2 || i % 8 === 0 || !fast);
      if (!on && i % 2 === 0 && d >= 2) on = lead && (d >= 3 || b % 2 === 1);
      if (!on && i % 2 === 0 && d >= 4 && fast) on = true;
      if (!on && i % 2 === 1 && d >= 3 && has(tr.drums.kick, i)) on = true;
      if (!on && i % 2 === 1 && d >= 4 && !fast && (lead || has(tr.drums.hat, i)) && b % 2 === 0) on = true;
      if (on) step(t);
    }
  }
  return { notes, end: BARS * 16 * stepDur };
}

function grade(n) {
  if (n >= 95) return ['S', 'Supermodel!'];
  if (n >= 85) return ['A', 'Serving!'];
  if (n >= 70) return ['B', 'Strutting!'];
  if (n >= 50) return ['C', 'Finding the beat'];
  return ['D', 'Wobbly walk'];
}

export default function Runway({ avatar, wearing, profile, onSaveProfile, notify, go }) {
  const [track, setTrack] = useState(SONGS[0]);
  const [diffN, setDiffN] = useState(2);
  const song = { track, diff: diffN };
  const diff = DIFFS[diffN - 1];
  const bests = profile.avatar?.stats?.runway || {};
  const bestOf = (t, n) => bests[`${t}-${n}`] || 0;
  const locked = (t, n) => n === 4 && bestOf(t, 3) < UNLOCK;
  const [phase, setPhase] = useState('pick'); // pick | play | done
  const [, setFrame] = useState(0);
  const [result, setResult] = useState(null);
  const [panel, setPanel] = useState(null);
  const [fx, setFx] = useState(null); // { text, k }
  const [pose, setPose] = useState(null);
  const [flash, setFlash] = useState(0);
  const run = useRef(null);
  const st = profile.avatar?.stats || {};

  const offset = () => { try { return Number(localStorage.getItem(OFFSET_KEY)) || 0; } catch { return 0; } };

  function start() {
    const c = chart(song);
    const t0 = startSong(song.track);
    run.current = { ...c, t0, win: WINDOWS[song.diff], key: `${song.track}-${song.diff}`, diffId: diff.id, notes: c.notes.map((n) => ({ ...n, t: n.t + t0, hit: null })), combo: 0, best: 0, counts: { perfect: 0, good: 0, ok: 0, miss: 0 }, dts: [], off: offset() / 1000 };
    setResult(null);
    setPanel(null);
    setPose(null);
    setPhase('play');
  }

  function show(text) { setFx({ text, k: Date.now() }); }
  function hitLane(lane) {
    const r = run.current;
    if (!r || phase !== 'play') return;
    const now = songClock() - r.off;
    let best = null;
    for (const n of r.notes) {
      if (n.hit || n.lane !== lane) continue;
      const dt = now - n.t;
      if (dt < -r.win.ok) break; // the rest are further away
      if (Math.abs(dt) <= r.win.ok && (!best || Math.abs(dt) < Math.abs(best.dt))) best = { n, dt };
    }
    if (!best) return;
    const q = Math.abs(best.dt) <= r.win.perfect ? 'perfect' : Math.abs(best.dt) <= r.win.good ? 'good' : 'ok';
    best.n.hit = q;
    r.counts[q] += 1;
    r.dts.push(best.dt);
    r.combo += 1;
    r.best = Math.max(r.best, r.combo);
    show(q === 'perfect' ? 'PERFECT' : q === 'good' ? 'GOOD' : 'OK');
    if (lane === 1) {
      setPose(POSES[r.counts.perfect % POSES.length]);
      if (q !== 'ok') { shutter(); setFlash((f) => f + 1); }
      setTimeout(() => setPose(null), 900);
    } else if (q === 'perfect' && r.combo % 8 === 0) setFlash((f) => f + 1);
  }

  async function finish() {
    const r = run.current;
    endSong();
    const n = r.notes.length;
    const pts = r.counts.perfect * 3 + r.counts.good * 2 + r.counts.ok;
    const score = Math.round((pts / (n * 3)) * 100);
    const avgDt = r.dts.length ? r.dts.reduce((a, b) => a + b, 0) / r.dts.length : 0;
    const res = { score, counts: r.counts, best: r.best, n, avgDt };
    setResult(res);
    setPanel(judge(wearing, null, { performance: score }));
    setPhase('done');
    run.current = null;
    if (score >= 70) cheer(1.2);
    earn('runway', r.diffId, score);
    questEvent('runway', { score });
    const prev = (st.runway || {})[r.key] || 0;
    if (score > prev || score > (st.runwayBest || 0)) {
      if (r.diffId === 'hard' && score >= UNLOCK && prev < UNLOCK) notify('Expert unlocked for this song!');
      try { await onSaveProfile({ ...profile, avatar: { ...profile.avatar, stats: { ...st, runwayBest: Math.max(score, st.runwayBest || 0), runway: { ...(st.runway || {}), [r.key]: Math.max(score, prev) } } } }); } catch { /* best score only */ }
    }
  }

  // the game loop: move the notes, count misses, end the song
  useEffect(() => {
    if (phase !== 'play') return undefined;
    let raf;
    const loop = () => {
      const r = run.current;
      if (!r) return;
      const now = songClock() - r.off;
      for (const n of r.notes) {
        if (n.hit || n.t > now - r.win.ok) continue;
        n.hit = 'miss';
        r.counts.miss += 1;
        r.combo = 0;
        show('MISS');
      }
      if (now > r.t0 + r.end) { finish(); return; }
      setFrame((f) => (f + 1) % 1e6);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // keyboard
  useEffect(() => {
    if (phase !== 'play') return undefined;
    const onKey = (e) => {
      if (e.repeat) return;
      const lane = LANES.find((l) => l.keys.includes(e.key));
      if (lane) { e.preventDefault(); hitLane(lane.id); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);
  // leaving mid-song stops the music
  useEffect(() => () => { if (run.current) endSong(); }, []);

  const r = run.current;
  const now = r ? songClock() - r.off : 0;
  const ready = r && now < r.notes[0].t - 0.4;
  const visible = r ? r.notes.filter((n) => n.t > now - 0.25 && n.t < now + LOOK && n.hit !== 'perfect' && n.hit !== 'good' && n.hit !== 'ok') : [];
  const [g, gText] = result ? grade(result.score) : [];
  const fixMs = result ? Math.round(result.avgDt * 1000) : 0;

  return (
    <>
      <div className={`rw-stage ${phase}`}>
        <div className="rw-floor" />
        {flash > 0 && <div key={flash} className="rw-flash" />}
        <div className="rw-model">
          <Chibi avatar={avatar} wearing={wearing} size={128} walking={phase === 'play' && !pose && !ready} emote={pose || (phase === 'done' ? (result?.score >= 70 ? 'cheer' : 'shy') : null)} actionKey={pose ? flash : 0} />
        </div>
        {phase === 'play' && <div className="rw-combo">{r?.combo >= 5 ? `${r.combo} combo` : ''}</div>}
        {ready && <div className="rw-ready">Get ready…</div>}
      </div>

      {phase === 'play' && (
        <div className="rw-highway" style={{ '--look': LOOK }}>
          {LANES.map((l) => (
            <button key={l.id} className={`rw-lane l${l.id}`} onPointerDown={(e) => { e.preventDefault(); hitLane(l.id); }} aria-label={l.label}>
              <span className="rw-target">{l.id === 1 ? <Icon name="star" size={22} /> : l.id === 0 ? '◀' : '▶'}</span>
            </button>
          ))}
          {visible.map((n) => (
            <i key={`${n.t}-${n.lane}`} className={`rw-note l${n.lane} ${n.hit === 'miss' ? 'missed' : ''}`} style={{ '--y': (n.t - now) / LOOK }} />
          ))}
          {fx && <b key={fx.k} className={`rw-fx ${fx.text.toLowerCase()}`}>{fx.text}</b>}
        </div>
      )}

      {phase === 'pick' && (
        <>
          <p className="muted">Tap <b>◀ Left</b> and <b>Right ▶</b> on the beat to walk, and <b>★ POSE</b> at the end of each phrase. On a keyboard, use the arrow keys. Turn your sound on!</p>
          <Group label="Pick a song">
            <div className="rw-songs">
              {SONGS.map((t) => (
                <button key={t} className={`rw-song ${track === t ? 'on' : ''}`} onClick={() => { setTrack(t); if (locked(t, diffN)) setDiffN(3); }}>
                  <b>{TRACKS[t].name}</b>
                  <small>{TRACKS[t].bpm} bpm{bestOf(t, diffN) ? ` · best ${bestOf(t, diffN)}` : ''}</small>
                </button>
              ))}
            </div>
          </Group>
          <Group label="Difficulty">
            <div className="rw-diffs">
              {DIFFS.map((x) => {
                const lock = locked(track, x.n);
                return (
                  <button key={x.id} className={`rw-diff d${x.n} ${diffN === x.n ? 'on' : ''}`} disabled={lock} onClick={() => setDiffN(x.n)} title={lock ? `Score ${UNLOCK}+ on Hard to unlock` : undefined}>
                    <b>{lock ? '🔒 ' : ''}{x.label}</b>
                    <small>{lock ? `${UNLOCK}+ on Hard` : `coins ${x.pay}`}</small>
                  </button>
                );
              })}
            </div>
          </Group>
          {!wearing.length && <p className="muted">You're not wearing anything. The judges will notice. <button className="b sm" onClick={() => go('dress')}>Get dressed</button></p>}
          <button className="b go wide" onClick={start}><Icon name="runway" size={18} /> Walk! ({TRACKS[track].name}, {diff.label})</button>
          <p className="muted">Best ever: {st.runwayBest || 0}. Harder levels pay more coins (up to 3 paid walks a day).</p>
        </>
      )}

      {phase === 'done' && result && (
        <>
          <section className="rw-result">
            <span className="rush-grade">{g}</span>
            <div className="grow">
              <h3>{gText} · {result.score}</h3>
              <small className="muted">{TRACKS[track].name} · {diff.label}</small>
              <p className="muted">{result.counts.perfect} perfect · {result.counts.good} good · {result.counts.ok} ok · {result.counts.miss} missed · best combo {result.best}</p>
            </div>
          </section>
          {panel && <JudgePanel result={panel} />}
          {Math.abs(fixMs) >= 30 && result.counts.miss < result.n * 0.6 && (
            <p className="muted">
              You tapped about {Math.abs(fixMs)} ms {fixMs > 0 ? 'late' : 'early'} on average, which can be your speaker's delay.{' '}
              <button className="b sm" onClick={() => { try { localStorage.setItem(OFFSET_KEY, String(offset() + fixMs)); } catch { /* ignore */ } notify('Timing adjusted ✦'); }}>Fix my timing</button>
            </p>
          )}
          <div className="row">
            <button className="b go grow" onClick={start}>Walk again</button>
            <button className="b grow" onClick={() => setPhase('pick')}>Change song</button>
          </div>
        </>
      )}
    </>
  );
}
