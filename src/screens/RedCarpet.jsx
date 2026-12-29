// Red Carpet mode: walk the carpet in your current fit, pose for the paparazzi, earn fame,
// then turn the moment into a magazine cover you can save or post to DressUp Net.
import { useEffect, useRef, useState } from 'react';
import { earn, questEvent } from '../lib/economy.js';
import Chibi, { EMOTES } from '../components/Chibi.jsx';
import Icon from '../components/Icon.jsx';
import { RANKS, rankFor, walkFame, wearingLine, SHOUTS, coverLines } from '../lib/fame.js';
import { paparazzi, shutter, cheer, fanfare } from '../lib/sfx.js';
import { shareImage, snapshot } from '../lib/native.js';
import { todayKey } from '../lib/db.js';

const POSES = ['pose', 'fingerguns', 'flex', 'heart', 'wave', 'dab', 'spin', 'chill'];
const COVER_STYLES = [
  { id: 'pink', label: 'Hot pink' },
  { id: 'night', label: 'Midnight' },
  { id: 'gold', label: 'Gold' },
  { id: 'chrome', label: 'Chrome' },
];
const rnd = (a, b) => a + Math.random() * (b - a);
let flashId = 0;

export default function RedCarpet({ profile, avatar, wearing, onSaveProfile, onPostCover, go, notify }) {
  const st = avatar.stats || {};
  const fame = st.fame || 0;
  const rank = rankFor(fame, avatar.frame);
  const name = avatar.name || profile.username || 'You';

  const [phase, setPhase] = useState('ready'); // ready | walking | posing
  const [walkKey, setWalkKey] = useState(0);
  const [pose, setPose] = useState(null);
  const [poseKey, setPoseKey] = useState(0);
  const [flashes, setFlashes] = useState([]);
  const [shouts, setShouts] = useState([]);
  const [host, setHost] = useState(null);
  const [gain, setGain] = useState(null);
  const [cover, setCover] = useState(null);
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const burst = (n = 5) => {
    const add = Array.from({ length: n }, () => ({ id: ++flashId, x: rnd(4, 96), y: rnd(58, 96), d: rnd(0, 0.5), s: rnd(0.7, 1.4) }));
    setFlashes((f) => [...f, ...add].slice(-24));
    later(() => setFlashes((f) => f.filter((x) => !add.includes(x))), 1400);
    paparazzi(n, 0.5);
  };
  const shout = () => {
    const s = { id: ++flashId, text: SHOUTS[Math.floor(Math.random() * SHOUTS.length)], x: rnd(6, 64), y: rnd(56, 80) };
    setShouts((a) => [...a, s].slice(-4));
    later(() => setShouts((a) => a.filter((x) => x !== s)), 1600);
  };

  async function walk() {
    if (phase === 'walking') return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPhase('walking');
    setPose(null);
    setHost(null);
    setGain(null);
    setWalkKey((k) => k + 1);
    for (let i = 0; i < 7; i++) later(() => { burst(3); if (i % 2 === 0) shout(); }, 300 + i * 480);
    later(() => { setHost('Who are you wearing?!'); shutter(); }, 3700);
    later(() => { setHost(wearingLine(wearing)); }, 5200);
    later(async () => {
      setPhase('posing');
      setPose('pose');
      setPoseKey((k) => k + 1);
      burst(8);
      cheer();
      const firstToday = st.lastWalk !== todayKey();
      const add = walkFame(wearing, { firstToday });
      const next = fame + add;
      setGain({ add, firstToday });
      const before = rankFor(fame, avatar.frame).index;
      const after = rankFor(next, avatar.frame);
      if (after.index > before) later(() => { fanfare(); notify(`You're ${after.name} now ✦`); }, 900);
      try {
        await onSaveProfile({ ...profile, avatar: { ...avatar, stats: { ...st, fame: next, walks: (st.walks || 0) + 1, lastWalk: todayKey() } } });
        earn('walk');
        questEvent('walk');
      } catch (e) {
        notify(e.message);
      }
    }, 3600);
  }

  function strike() {
    const i = (POSES.indexOf(pose) + 1) % POSES.length;
    setPose(POSES[i]);
    setPoseKey((k) => k + 1);
    burst(6);
    if (Math.random() < 0.5) shout();
  }

  return (
    <div className="carpet-wrap">
      <div className="carpet-stage" data-phase={phase}>
        <div className="cs-wall" />
        <div className="cs-spot l" />
        <div className="cs-spot r" />
        <div className="cs-live"><i /> LIVE · RED CARPET</div>
        <div className="cs-rank" title={`${fame} fame`}>
          <span>{rank.name}</span>
          <b style={{ '--p': `${Math.round(rank.progress * 100)}%` }} />
        </div>
        <div className="cs-floor">
          <div className="cs-rug" />
          <Ropes side="l" />
          <Ropes side="r" />
        </div>
        <div className={`cs-star ${phase}`} key={walkKey}>
          <Chibi avatar={avatar} wearing={wearing} size={150} walking={phase === 'walking'} emote={phase === 'posing' ? pose : null} actionKey={poseKey} />
        </div>
        {host && <div className="cs-host">{host}</div>}
        {shouts.map((s) => <span key={s.id} className="cs-shout" style={{ left: `${s.x}%`, top: `${s.y}%` }}>{s.text}</span>)}
        <Paparazzi />
        {flashes.map((f) => <i key={f.id} className="cs-flash" style={{ left: `${f.x}%`, top: `${f.y}%`, animationDelay: `${f.d}s`, '--s': f.s }} />)}
        {flashes.length > 0 && <div className="cs-white" key={flashes[flashes.length - 1].id} />}
        {gain && (
          <div className="cs-gain">
            +{gain.add} fame{gain.firstToday ? ' · first walk today bonus' : ''}
          </div>
        )}
        {phase === 'ready' && (
          <div className="cs-intro">
            <b>Your car has arrived.</b>
            <span>{wearing.length ? 'The cameras are waiting.' : "You're in your basics. Dress up first for more fame."}</span>
          </div>
        )}
      </div>

      <div className="carpet-bar">
        <button className="b go grow" onClick={walk} disabled={phase === 'walking'}>
          <Icon name="star" size={18} /> {phase === 'ready' ? 'Walk the carpet' : 'Walk again'}
        </button>
        <button className="b grow" onClick={strike} disabled={phase !== 'posing'}>
          <Icon name="camera" size={18} /> Pose
        </button>
        <button className="b pink grow" onClick={() => setCover({ style: 0, lines: coverLines({ name, username: profile.username || name, rank: rank.name, wearing }), pose: pose || 'pose' })}>
          <Icon name="share" size={18} /> Make the cover
        </button>
      </div>
      <div className="carpet-meta">
        <span><b>{fame}</b> fame · {st.walks || 0} walks</span>
        <span>{rank.next ? `${rank.next.at - fame} to ${rank.next.name}` : 'Top of the A-list'}</span>
        {!wearing.length && <button className="b sm" onClick={() => go('dress')}><Icon name="dress" size={16} /> Get dressed</button>}
      </div>

      {cover && (
        <CoverDialog
          cover={cover}
          setCover={setCover}
          name={name}
          username={profile.username}
          rank={rank.name}
          avatar={avatar}
          wearing={wearing}
          onSave={async (blob) => {
            const r = await shareImage(blob, 'dresup-cover.png');
            if (r !== 'cancelled') notify(r === 'downloaded' ? 'Cover saved to your downloads ✦' : 'Cover shared ✦');
          }}
          onPost={async (blob) => {
            await onSaveProfile({ ...profile, avatar: { ...avatar, stats: { ...st, covers: (st.covers || 0) + 1 } } }).catch(() => {});
            setCover(null);
            onPostCover(blob, wearing.map((w) => w.id));
          }}
          notify={notify}
        />
      )}
    </div>
  );
}

function Ropes({ side }) {
  return (
    <svg className={`cs-ropes ${side}`} viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true">
      {[0, 1, 2].map((i) => {
        const x = 20 + i * 30;
        const y = 10 + i * 34;
        const h = 22 + i * 10;
        return (
          <g key={i}>
            {i < 2 && <path d={`M${x} ${y + 4} Q${x + 15} ${y + 26} ${x + 30} ${y + 38}`} stroke="#b0123b" strokeWidth={2.6 + i} fill="none" />}
            <rect x={x - 1.6 - i * 0.5} y={y} width={3.2 + i} height={h} rx="1" fill="#e9c46a" />
            <circle cx={x} cy={y} r={2.6 + i * 0.7} fill="#ffe08a" />
            <ellipse cx={x} cy={y + h} rx={5 + i * 2} ry={1.6 + i * 0.6} fill="#b8902e" />
          </g>
        );
      })}
    </svg>
  );
}

function Paparazzi() {
  return (
    <svg className="cs-paps" viewBox="0 0 400 60" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => {
        const x = 20 + i * 45 + (i % 2 ? 6 : 0);
        const y = i % 2 ? 22 : 30;
        return (
          <g key={i} fill="#0b0714">
            <circle cx={x} cy={y} r="11" />
            <rect x={x - 18} y={y + 9} width="36" height="40" rx="12" />
            <rect x={x - 9 + (i % 2 ? 8 : -8)} y={y - 6} width="16" height="11" rx="2" fill="#1d1630" />
            <circle cx={x + (i % 2 ? 9 : -7)} cy={y - 0.5} r="3.2" fill="#3a2f55" />
          </g>
        );
      })}
    </svg>
  );
}

function CoverDialog({ cover, setCover, name, username, rank, avatar, wearing, onSave, onPost, notify }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const style = COVER_STYLES[cover.style];
  const issue = new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }).toUpperCase();
  const run = async (fn) => {
    setBusy(true);
    try {
      const blob = await snapshot(ref.current);
      await fn(blob);
    } catch (e) {
      notify(e.message || 'Could not make the cover');
    }
    setBusy(false);
  };
  return (
    <div className="dlg-backdrop" onClick={() => !busy && setCover(null)}>
      <div className="dlg win cover-dlg" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Magazine cover">
        <header className="win-title"><Icon name="star" size={18} /><span className="win-title-text">cover_story.exe</span></header>
        <div className="cover-scroll">
          <div ref={ref} className={`mag mag-${style.id}`}>
            <div className="mag-top"><span>THE FIT ISSUE</span><span>{issue}</span></div>
            <div className="mag-mast">DRESSUP</div>
            <div className="mag-rank">{rank.toUpperCase()}</div>
            <div className="mag-star"><Chibi avatar={avatar} wearing={wearing} size={196} mood={EMOTES[cover.pose]?.mood} action={EMOTES[cover.pose]?.action} still /></div>
            <ul className="mag-lines">{cover.lines.map((l) => <li key={l}>{l}</li>)}</ul>
            <div className="mag-name">
              <small>COVER STAR</small>
              <b>{name.toUpperCase()}</b>
              {username && <span>@{username}</span>}
            </div>
            <div className="mag-code"><i /><span>₦2,000</span></div>
          </div>
        </div>
        <div className="row cover-tools">
          <button className="b sm grow" disabled={busy} onClick={() => setCover({ ...cover, style: (cover.style + 1) % COVER_STYLES.length })}>Style: {style.label}</button>
          <button className="b sm grow" disabled={busy} onClick={() => setCover({ ...cover, lines: coverLines({ name, username: username || name, rank, wearing }) })}>New headlines</button>
          <button className="b sm grow" disabled={busy} onClick={() => setCover({ ...cover, pose: POSES[(POSES.indexOf(cover.pose) + 1) % POSES.length] })}>New pose</button>
        </div>
        <div className="row cover-tools">
          <button className="b grow" disabled={busy} onClick={() => run(onSave)}><Icon name="save" size={18} /> Save</button>
          <button className="b go grow" disabled={busy} onClick={() => run(onPost)}><Icon name="globe" size={18} /> {busy ? 'Printing…' : 'Post to DressUp Net'}</button>
        </div>
      </div>
    </div>
  );
}

export { RANKS };
