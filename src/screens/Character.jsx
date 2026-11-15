import { useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icon.jsx';
import Chibi from '../components/Chibi.jsx';
import { Group, Options, Swatches, Tabs } from '../components/Win.jsx';
import { EYES, HAIRS, HAIR_COLORS, SKINS } from '../lib/constants.js';
import { db, isCloud } from '../lib/db.js';

export function LookEditor({ draft, set, compact = false }) {
  return (
    <>
      {!compact && (
        <label className="label" style={{ display: 'grid', gap: 4 }}>
          Name
          <input className="field" value={draft.name || ''} maxLength={20} onChange={(e) => set('name')(e.target.value)} />
        </label>
      )}
      <Group label="Skin">
        <Swatches colors={SKINS} value={draft.skin} onChange={set('skin')} label="skin tone" />
      </Group>
      <Group label="Eyes">
        <Options options={EYES} value={draft.eyes || 'round'} onChange={set('eyes')} />
      </Group>
      <Group label="Hair">
        <Options options={HAIRS} value={draft.hair} onChange={set('hair')} />
        <div className="row">
          <Swatches colors={HAIR_COLORS} value={draft.hairColor} onChange={set('hairColor')} label="hair colour" />
          <input type="color" className="sw" value={draft.hairColor} onChange={(e) => set('hairColor')(e.target.value)} aria-label="Custom hair colour" />
        </div>
      </Group>
      <Group label="Extras">
        <label className="check"><input type="checkbox" checked={!!draft.freckles} onChange={(e) => set('freckles')(e.target.checked)} /> Freckles</label>
        <label className="check"><input type="checkbox" checked={!!draft.earrings} onChange={(e) => set('earrings')(e.target.checked)} /> Gold earrings</label>
      </Group>
    </>
  );
}

export default function Character({ profile, items, outfits, wearing, user, onSaveProfile, notify, setStatus }) {
  const [tab, setTab] = useState('look');
  const [draft, setDraft] = useState(profile.avatar);
  const [act, setAct] = useState({ a: 'wave', k: 1 });
  const [mood, setMood] = useState('idle');
  const dirty = JSON.stringify(draft) !== JSON.stringify(profile.avatar);
  const set = (k) => (v) => setDraft((d) => ({ ...d, [k]: v }));

  useEffect(() => setDraft(profile.avatar), [profile.avatar]);
  useEffect(() => setStatus(dirty ? 'Unsaved changes' : 'Ready'), [dirty, setStatus]);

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

  return (
    <>
      <div className="char-stage" style={{ background: 'radial-gradient(circle at 50% 30%, #fff, var(--face2))' }}>
        <Chibi avatar={draft} wearing={wearing} size={128} action={act.a} actionKey={act.k} mood={mood} />
      </div>
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="b sm" onClick={() => play('jump', 'happy')}>Jump</button>
        <button className="b sm" onClick={() => play('spin', 'wow')}>Spin</button>
        <button className="b sm" onClick={() => play('dance', 'love')}>Dance</button>
        <button className="b sm" onClick={() => play('wave', 'wink')}>Wave</button>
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
          </>
        )}
        {tab === 'account' && (
          isCloud ? (
            <>
              <p className="muted">Logged in as {user.email}</p>
              <button className="b" onClick={() => db.signOut()}><Icon name="logout" size={18} /> Log off</button>
            </>
          ) : (
            <p className="muted">Phone-only mode: everything is saved on this device. Connect Supabase (see SETUP.md) to share closets with friends.</p>
          )
        )}
      </div>
    </>
  );
}
