import { useEffect, useRef, useState } from 'react';
import { hanger } from '../lib/sfx.js';
import { seasonFor } from '../components/Season.jsx';
import Icon from '../components/Icon.jsx';
import { Group, Tabs } from '../components/Win.jsx';
import { PATTERNS, THEMES, patternCss } from '../lib/theme.js';
import { resize } from '../lib/image.js';
import { TRACKS, applySettings, loadSettings, subscribeMusic } from '../lib/music.js';

const WALL_COLORS = ['#d9d0f7', '#f7c1d6', '#bfe8d4', '#ffe7a3', '#a9d6ff', '#ffd1b3', '#2a0f14', '#0d0f24', '#1d1c2b', '#ffffff', '#b9c2cf', '#c6f1ff'];

export default function Display({ theme, setTheme, notify, setStatus }) {
  const [tab, setTab] = useState('themes');
  const [music, setMusic] = useState(loadSettings);
  useEffect(() => subscribeMusic(setMusic), []);
  const setM = (patch) => applySettings({ ...music, ...patch });
  const fileRef = useRef(null);
  useEffect(() => { setStatus?.(`Theme: ${THEMES[theme.theme]?.label || ''}`); }, [theme.theme, setStatus]);
  const th = THEMES[theme.theme] || THEMES.lilac;
  const base = theme.wallColor || th.wall;

  async function usePhoto(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const small = await resize(f, 1280, 'image/jpeg');
    const url = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(small); });
    const ok = setTheme({ ...theme, wallPhoto: url });
    if (ok === false) notify('Photo is too big to remember after closing, but it works for now.');
  }

  return (
    <>
      <div className="monitor" aria-hidden="true">
        <div className="scr"><div><div className="mini-win" /><div className="mini-task" /></div></div>
        <div className="stand" /><div className="base" />
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'themes', label: 'Themes', icon: 'palette' }, { id: 'wall', label: 'Wallpaper', icon: 'gallery' }, { id: 'sound', label: 'Sound', icon: 'speaker' }]} />
      <div className="tab-panel">
        {tab === 'themes' && (
          <div className="theme-list">
            {Object.entries(THEMES).map(([id, t]) => (
              <button key={id} className={`theme-chip ${theme.theme === id ? 'on' : ''}`} onClick={() => setTheme({ ...theme, theme: id, wallColor: null })}>
                <span className="tc" style={{ background: `linear-gradient(180deg, ${t.titleB}, ${t.titleA} 45%, ${t.face} 46%, ${t.face} 70%, ${t.wall} 71%)` }} />
                {t.label}
              </button>
            ))}
          </div>
        )}
        {tab === 'sound' && (
          <>
            <label className="check">
              <input type="checkbox" checked={music.on} onChange={(e) => setM({ on: e.target.checked })} /> Background music
            </label>
            <label className="check">
              <input type="checkbox" checked={music.fx !== false} onChange={(e) => setM({ fx: e.target.checked })} /> Sound effects (taps, clothes, coins, cameras, doorbell)
            </label>
            <Group label="Track">
              <div className="theme-list">
                {TRACKS.map((t, i) => (
                  <button key={t.name} className={`theme-chip ${music.track === i ? 'on' : ''}`} onClick={() => setM({ track: i, on: true })}>
                    <Icon name="speaker" size={18} /> {t.name}
                  </button>
                ))}
              </div>
              {TRACKS[music.track]?.blurb && <p className="muted" style={{ margin: '6px 0 0' }}>Now: {TRACKS[music.track].name}, {TRACKS[music.track].blurb.charAt(0).toLowerCase() + TRACKS[music.track].blurb.slice(1)}</p>}
            </Group>
            <Group label="Music volume">
              <input type="range" min="0" max="1" step="0.05" value={music.volume} onChange={(e) => setM({ volume: Number(e.target.value) })} style={{ width: '100%' }} aria-label="Music volume" />
            </Group>
            <Group label="Sound effects volume">
              <input type="range" min="0" max="1" step="0.05" value={music.fxVolume ?? music.volume} disabled={music.fx === false} onChange={(e) => setM({ fxVolume: Number(e.target.value) })} onPointerUp={() => hanger()} onKeyUp={() => hanger()} style={{ width: '100%' }} aria-label="Sound effects volume" />
            </Group>
            <p className="muted">All tracks are original DressUp chiptunes, made for the app.</p>
          </>
        )}
        {tab === 'wall' && (
          <>
            <label className="check">
              <input type="checkbox" checked={theme.desk === 'all'} onChange={(e) => setTheme({ ...theme, desk: e.target.checked ? 'all' : 'tidy' })} />
              Show every app on the desktop (no Arcade and My Stuff folders)
            </label>
            <label className="check">
              <input type="checkbox" checked={theme.seasonal !== false} onChange={(e) => setTheme({ ...theme, seasonal: e.target.checked })} />
              Seasonal decorations{seasonFor() ? ` (now: ${seasonFor().label})` : ' (a new look most months: Harmattan dust, spring petals, festival confetti, fairy lights in December)'}
            </label>
            <Group label="Pattern">
              <div className="pattern-list">
                {PATTERNS.map((p) => (
                  <button
                    key={p}
                    className={`pattern ${!theme.wallPhoto && theme.pattern === p ? 'on' : ''}`}
                    style={{ backgroundColor: base, backgroundImage: patternCss(p, base, th.wall2) }}
                    onClick={() => setTheme({ ...theme, pattern: p, wallPhoto: null })}
                  >
                    <span>{p}</span>
                  </button>
                ))}
              </div>
            </Group>
            <Group label="Colour">
              <div className="swatches">
                {WALL_COLORS.map((c) => (
                  <button key={c} className={`sw ${theme.wallColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => setTheme({ ...theme, wallColor: c, wallPhoto: null })} aria-label={`Wallpaper ${c}`} />
                ))}
                <input type="color" className="sw" value={base} onChange={(e) => setTheme({ ...theme, wallColor: e.target.value, wallPhoto: null })} aria-label="Custom wallpaper colour" />
              </div>
              {theme.wallColor && <button className="b sm" onClick={() => setTheme({ ...theme, wallColor: null })}>Use theme colour</button>}
            </Group>
            <Group label="Photo">
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={usePhoto} />
              <div className="row">
                <button className="b grow" onClick={() => fileRef.current.click()}><Icon name="gallery" size={18} /> Use my photo</button>
                {theme.wallPhoto && <button className="b" onClick={() => setTheme({ ...theme, wallPhoto: null })}>Remove</button>}
              </div>
            </Group>
          </>
        )}
      </div>
    </>
  );
}
