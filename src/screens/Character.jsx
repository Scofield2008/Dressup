import { useEffect, useMemo, useRef, useState } from 'react';
import { TYPES } from '../lib/styleDNA.js';
import { VERSION, BUILD } from '../lib/version.js';
import Icon from '../components/Icon.jsx';
import { useDialog } from '../components/Dialogs.jsx';
import Chibi from '../components/Chibi.jsx';
import { Group, Options, Swatches, Tabs } from '../components/Win.jsx';
import { BROW_COLORS, BROWS, BUILDS, EYES, FRAMES, HAIR_COLORS, JAWS, SKINS } from '../lib/constants.js';
import { HAIR_STYLES, HEADWEAR, PARTS, SIDES, normHair, usesBeads, usesSides } from '../components/Hair.jsx';
import { EMOTES, FACIAL_HAIR } from '../components/Chibi.jsx';
import { db, isCloud } from '../lib/db.js';
import { remindersOn, setReminders } from '../lib/reminders.js';
import { isNative } from '../lib/native.js';
import { ACHIEVEMENTS, achievementContext } from '../lib/achievements.js';

export const PRESETS = {
  masc: { frame: 'masc', build: 'regular', jaw: 'square', brows: 'thick', hair: 'waves', sides: 'low fade', lineup: true, facialHair: 'stubble', eyes: 'sharp', blush: false, earrings: false, edges: false },
  femme: { frame: 'femme', build: 'slim', jaw: 'soft', brows: 'thin', hair: 'knotless', sides: 'none', facialHair: 'none', eyes: 'lashes', blush: true, edges: true, earrings: true },
  neutral: { frame: 'neutral', build: 'regular', jaw: 'round', brows: 'regular', hair: 'twists', sides: 'mid fade', facialHair: 'none', eyes: 'round', blush: true },
};

export function LookEditor({ draft, set, compact = false }) {
  const hairOpts = HAIR_STYLES.map((h) => ({ value: h.id, label: h.label }));
  const hair = normHair(draft.hair);
  return (
    <>
      {!compact && (
        <label className="label" style={{ display: 'grid', gap: 4 }}>
          Name
          <input className="field" value={draft.name || ''} maxLength={20} onChange={(e) => set('name')(e.target.value)} />
        </label>
      )}
      <Group label="Quick start">
        <div className="row">
          {Object.keys(PRESETS).map((k) => (
            <button key={k} className="b sm grow" style={{ textTransform: 'capitalize' }} onClick={() => set('__preset')(PRESETS[k])}>{k}</button>
          ))}
        </div>
      </Group>
      <Group label="Body">
        <Options options={FRAMES.map((f) => ({ value: f, label: f === 'masc' ? 'Masc frame' : f === 'femme' ? 'Femme frame' : 'Neutral frame' }))} value={draft.frame || 'neutral'} onChange={set('frame')} />
        <Options options={BUILDS} value={draft.build || 'regular'} onChange={set('build')} />
        <Options options={JAWS.map((j) => ({ value: j, label: `${j} face` }))} value={draft.jaw || 'round'} onChange={set('jaw')} />
      </Group>
      <Group label="Skin">
        <Swatches colors={SKINS} value={draft.skin} onChange={set('skin')} label="skin tone" />
      </Group>
      <Group label="Eyes & brows">
        <Options options={EYES} value={draft.eyes || 'round'} onChange={set('eyes')} />
        <Options options={BROWS.map((b) => ({ value: b, label: `${b} brows` }))} value={draft.brows || 'regular'} onChange={set('brows')} />
      </Group>
      <Group label="Facial hair">
        <Options options={FACIAL_HAIR} value={draft.facialHair || 'none'} onChange={set('facialHair')} />
      </Group>
      <Group label="Brow & beard colour">
        <div className="row">
          <Swatches colors={BROW_COLORS} value={draft.browColor || BROW_COLORS[0]} onChange={set('browColor')} label="brow colour" />
          <button className="b sm" onClick={() => set('browColor')(draft.hairColor)}>Match hair</button>
        </div>
      </Group>
      <Group label="Hairstyle">
        <Options options={hairOpts} value={hair} onChange={set('hair')} />
      </Group>
      {usesSides(hair) && (
        <Group label="Sides">
          <Options options={SIDES} value={draft.sides || 'none'} onChange={set('sides')} />
        </Group>
      )}
      <Group label="Hair details">
        <Options options={PARTS.map((p) => ({ value: p, label: p === 'none' ? 'no part' : p === 'design' ? 'shaved design' : `${p} part` }))} value={draft.part || 'none'} onChange={set('part')} />
        {usesSides(hair) && <label className="check"><input type="checkbox" checked={!!draft.lineup} onChange={(e) => set('lineup')(e.target.checked)} /> Line-up (crisp edge)</label>}
        <label className="check"><input type="checkbox" checked={!!draft.edges} onChange={(e) => set('edges')(e.target.checked)} /> Laid edges / baby hair</label>
        {usesBeads(hair) && <label className="check"><input type="checkbox" checked={!!draft.beads} onChange={(e) => set('beads')(e.target.checked)} /> Gold beads & cuffs</label>}
      </Group>
      <Group label="Hair colour">
        <div className="row">
          <Swatches colors={HAIR_COLORS} value={draft.hairColor} onChange={set('hairColor')} label="hair colour" />
          <input type="color" className="sw" value={draft.hairColor} onChange={(e) => set('hairColor')(e.target.value)} aria-label="Custom hair colour" />
        </div>
      </Group>
      <Group label="Headwear">
        <Options options={HEADWEAR} value={draft.headwear || 'none'} onChange={set('headwear')} />
        {draft.headwear && draft.headwear !== 'none' && (
          <Swatches colors={['#1b1b1f', '#ffffff', '#8a6cf0', '#ff8fbf', '#d23a3a', '#3f6fd8', '#2fa77a', '#e0a526']} value={draft.headwearColor} onChange={set('headwearColor')} label="headwear colour" />
        )}
      </Group>
      <Group label="Extras">
        <label className="check"><input type="checkbox" checked={!!draft.freckles} onChange={(e) => set('freckles')(e.target.checked)} /> Freckles</label>
        <label className="check"><input type="checkbox" checked={draft.blush ?? draft.frame !== 'masc'} onChange={(e) => set('blush')(e.target.checked)} /> Rosy cheeks</label>
        <label className="check"><input type="checkbox" checked={!!draft.earrings} onChange={(e) => set('earrings')(e.target.checked)} /> Gold earrings</label>
      </Group>
    </>
  );
}

export default function Character({ profile, items, outfits, wearing, user, onSaveProfile, notify, setStatus }) {
  const dialog = useDialog();
  const [tab, setTab] = useState('look');
  const [draft, setDraft] = useState(profile.avatar);
  const [act, setAct] = useState({ a: 'wave', k: 1 });
  const [emote, setEmote] = useState(null);
  const emoteTimer = useRef(null);
  const [mood, setMood] = useState('idle');
  const dirty = JSON.stringify(draft) !== JSON.stringify(profile.avatar);
  const set = (k) => (v) => setDraft((d) => (k === '__preset' ? { ...d, ...v } : { ...d, [k]: v }));
  const [bio, setBio] = useState(profile.bio || '');
  const [remind, setRemind] = useState(remindersOn());
  const [moodText, setMoodText] = useState(profile.mood || '');

  useEffect(() => setDraft(profile.avatar), [profile.avatar]);
  useEffect(() => setStatus(dirty ? 'Unsaved changes' : 'Ready'), [dirty, setStatus]);

  const [checkDates, setCheckDates] = useState([]);
  useEffect(() => { db.myCheckDates().then(setCheckDates).catch(() => {}); }, []);
  const ach = useMemo(() => {
    const c = achievementContext({ items, outfits, checkDates, avatar: profile.avatar || {} });
    return ACHIEVEMENTS.map((a) => ({ ...a, got: a.test(c) }));
  }, [items, outfits, checkDates, profile.avatar]);
  const stats = useMemo(() => {
    const count = (fn) => {
      const c = {};
      items.forEach((i) => fn(i).forEach((v) => v && (c[v] = (c[v] || 0) + 1)));
      return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k]) => k);
    };
    return { vibes: count((i) => i.tags || []), colors: count((i) => [i.colorName]), cats: count((i) => [i.category]) };
  }, [items]);
  const level = 1 + Math.floor(outfits.length / 3);
  const xp = ((outfits.length % 3) / 3) * 100;

  const play = (a, m) => { setAct((p) => ({ a, k: p.k + 1 })); setMood(m); setTimeout(() => setMood('idle'), 1400); };
  const doEmote = (e) => {
    setEmote(e);
    setAct((p) => ({ ...p, k: p.k + 1 }));
    clearTimeout(emoteTimer.current);
    emoteTimer.current = setTimeout(() => setEmote(null), e === 'sleep' || EMOTES[e]?.pose ? 3300 : 2400);
  };

  return (
    <>
      <div className="char-stage" style={{ background: 'radial-gradient(circle at 50% 30%, #fff, var(--face2))' }}>
        <Chibi avatar={draft} wearing={wearing} size={128} action={act.a} actionKey={act.k} mood={mood} emote={emote} />
      </div>
      <div className="emotes" role="group" aria-label="Emotes">
        {Object.entries(EMOTES).map(([id, e]) => (
          <button key={id} className={`b sm ${emote === id ? 'go' : ''}`} onClick={() => doEmote(id)}>{e.label}</button>
        ))}
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[{ id: 'look', label: 'Look', icon: 'me' }, { id: 'stats', label: 'Stats', icon: 'star' }, { id: 'account', label: 'Account', icon: 'info' }]}
      />
      <div className="tab-panel">
        {tab === 'look' && (
          <>
            <LookEditor draft={draft} set={set} />
            <button className="b go wide" disabled={!dirty} onClick={async () => {
              await onSaveProfile({ ...profile, username: draft.name || profile.username, avatar: draft });
              play('jump', 'love');
              notify('Character saved ✦');
            }}><Icon name="save" size={18} /> Save character</button>
          </>
        )}
        {tab === 'stats' && (
          <>
            <div className="stat"><span>Satisfaction</span><span className="v">Lv{String(level).padStart(2, '0')}</span></div>
            <div className="meter"><i style={{ width: `${Math.max(6, xp)}%` }} /></div>
            <p className="muted">Save {3 - (outfits.length % 3)} more fit(s) to level up.</p>
            <div className="stat"><span>Closet</span><span className="v">{items.length} pieces</span></div>
            <div className="stat"><span>Saved fits</span><span className="v">{outfits.length}</span></div>
            <div className="stat"><span>Favourite vibe</span><span className="v">{stats.vibes[0] || '???'}</span></div>
            <div className="stat"><span>Likes</span><span className="v">{stats.colors.slice(0, 3).join(', ') || '???'}</span></div>
            <div className="stat"><span>Collects</span><span className="v">{stats.cats[0] || '???'}</span></div>
            <Group label={`Achievements ${ach.filter((a) => a.got).length}/${ach.length}`}>
              <div className="ach-grid">
                {ach.map((a) => (
                  <div key={a.id} className={`ach ${a.got ? '' : 'locked'}`} title={a.desc}>
                    <Icon name={a.icon} size={24} />
                    <span><b>{a.name}</b>{a.desc}</span>
                  </div>
                ))}
              </div>
            </Group>
            <div className="stat"><span>Style DNA</span><span className="v">{TYPES[profile.avatar?.styleType]?.name || 'Take the quiz!'}</span></div>
            <div className="stat"><span>Style Rush best</span><span className="v">{profile.avatar?.stats?.rushBest || 0}</span></div>
            <div className="stat"><span>Runway Rhythm best</span><span className="v">{profile.avatar?.stats?.runwayBest || 0}</span></div>
            <div className="stat"><span>vs Roxy</span><span className="v">{profile.avatar?.stats?.rival ? `${profile.avatar.stats.rival.w || 0} won · ${profile.avatar.stats.rival.l || 0} lost` : 'Not yet!'}</span></div>
            <div className="stat"><span>Rare pieces</span><span className="v">{(profile.avatar?.unlocked || []).length}</span></div>
            <div className="stat"><span>Crowns</span><span className="v">{(profile.avatar?.badges || []).length ? profile.avatar.badges.map((b) => `👑 ${b.name}`).join(', ') : 'Win a weekly challenge!'}</span></div>
          </>
        )}
        {tab === 'account' && <p className="muted" style={{ margin: 0, fontSize: 12 }}>DressUp {VERSION} · build {BUILD}</p>}
        {tab === 'account' && isNative && (
          <label className="check">
            <input type="checkbox" checked={remind} onChange={async (e) => {
              const on = e.target.checked;
              const ok = await setReminders(on);
              setRemind(on);
              notify(on ? (ok ? 'Reminders on: 7:30pm Fit Check nudges 🔔' : 'Allow notifications in phone settings to get reminders') : 'Reminders off');
            }} /> Fit Check & challenge reminders
          </label>
        )}
        {tab === 'account' && (
          isCloud ? (
            <>
              <div className="stat"><span>Username</span><span className="v" style={{ textTransform: "none" }}>@{profile.username}</span></div>
              <label className="label" style={{ display: 'grid', gap: 4 }}>Mood
                <input className="field" maxLength={40} placeholder="e.g. thrifting all weekend" value={moodText} onChange={(e) => setMoodText(e.target.value)} />
              </label>
              <label className="label" style={{ display: 'grid', gap: 4 }}>About me
                <textarea className="field" rows={3} maxLength={160} value={bio} onChange={(e) => setBio(e.target.value)} />
              </label>
              <button className="b go" disabled={bio === (profile.bio || '') && moodText === (profile.mood || '')} onClick={async () => {
                await onSaveProfile({ ...profile, bio, mood: moodText });
                notify('Profile updated ✦');
              }}><Icon name="save" size={18} /> Save profile</button>
              <p className="muted">Logged in as {user.email}</p>
              <div className="row">
                <button className="b grow" onClick={() => db.signOut()}><Icon name="logout" size={18} /> Log off</button>
                <button className="b grow" onClick={async () => {
                  if (await dialog.confirm('Log out of DressUp on every phone and browser?', { ok: 'Log out all' })) await db.signOut(true);
                }}>Log out everywhere</button>
              </div>
              <Group label="Danger zone">
                <p className="muted">Deletes your account, closet photos, fits, posts, comments and friends for good.</p>
                <button className="b danger" onClick={async () => {
                  const typed = await dialog.prompt('This cannot be undone. Type DELETE to permanently delete your account and all your data.', '', { title: 'Delete account', icon: 'warn', ok: 'Delete forever' });
                  if (typed?.trim().toUpperCase() !== 'DELETE') return;
                  try {
                    await db.deleteAccount();
                    notify('Account deleted. Bye for now 👋');
                  } catch (e) {
                    notify(`Couldn't delete: ${e.message}`);
                  }
                }}><Icon name="trash" size={18} /> Delete my account</button>
              </Group>
            </>
          ) : (
            <p className="muted">Phone-only mode: everything is saved on this device. Connect Supabase (see SETUP.md) to share closets with friends.</p>
          )
        )}
      </div>
    </>
  );
}
