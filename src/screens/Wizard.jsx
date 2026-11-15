import { useState } from 'react';
import Chibi from '../components/Chibi.jsx';
import Icon from '../components/Icon.jsx';
import { Group, Options, Swatches, Window } from '../components/Win.jsx';
import { EYES, HAIRS, HAIR_COLORS, SKINS } from '../lib/constants.js';
import { THEMES } from '../lib/theme.js';

const STEPS = ['welcome', 'name', 'face', 'hair', 'theme', 'done'];

export default function Wizard({ profile, theme, setTheme, onFinish }) {
  const [i, setI] = useState(0);
  const [d, setD] = useState({ ...profile.avatar, name: profile.avatar.name === 'Me' ? '' : profile.avatar.name });
  const [act, setAct] = useState({ a: 'wave', k: 1 });
  const set = (k) => (v) => { setD((x) => ({ ...x, [k]: v })); setAct((p) => ({ a: 'jump', k: p.k + 1 })); };
  const step = STEPS[i];
  const next = () => { setI(i + 1); setAct((p) => ({ a: i === STEPS.length - 2 ? 'dance' : 'wave', k: p.k + 1 })); };

  return (
    <div className="login-wrap">
      <Window title="Dres Up Setup Wizard" icon="sparkle" className="login-win" bodyClass="">
        <div className="wizard" style={{ minHeight: 380 }}>
          <div className="wizard-side">
            <Chibi avatar={d} size={104} action={act.a} actionKey={act.k} mood={step === 'done' ? 'love' : 'idle'} />
          </div>
          <div className="wizard-main">
            {step === 'welcome' && (
              <>
                <h3>Welcome to Dres Up</h3>
                <p>This wizard will set up your character, your little digital twin who wears your real clothes.</p>
                <p className="muted">Click Next to continue.</p>
              </>
            )}
            {step === 'name' && (
              <>
                <h3>What's your name?</h3>
                <input className="field" autoFocus value={d.name} maxLength={20} placeholder="Type a name" onChange={(e) => setD({ ...d, name: e.target.value })} />
                <p className="muted">This shows up on your desktop and to your friends.</p>
              </>
            )}
            {step === 'face' && (
              <>
                <h3>Your face</h3>
                <Group label="Skin"><Swatches colors={SKINS} value={d.skin} onChange={set('skin')} label="skin tone" /></Group>
                <Group label="Eyes"><Options options={EYES} value={d.eyes || 'round'} onChange={set('eyes')} /></Group>
                <label className="check"><input type="checkbox" checked={!!d.freckles} onChange={(e) => set('freckles')(e.target.checked)} /> Freckles</label>
              </>
            )}
            {step === 'hair' && (
              <>
                <h3>Your hair</h3>
                <Group label="Style"><Options options={HAIRS} value={d.hair} onChange={set('hair')} /></Group>
                <Group label="Colour"><Swatches colors={HAIR_COLORS} value={d.hairColor} onChange={set('hairColor')} label="hair colour" /></Group>
              </>
            )}
            {step === 'theme' && (
              <>
                <h3>Pick your vibe</h3>
                <div className="theme-list" style={{ gridTemplateColumns: '1fr' }}>
                  {Object.entries(THEMES).map(([id, t]) => (
                    <button key={id} className={`theme-chip ${theme.theme === id ? 'on' : ''}`} onClick={() => setTheme({ ...theme, theme: id, wallColor: null })}>
                      <span className="tc" style={{ background: `linear-gradient(180deg, ${t.titleB}, ${t.titleA} 45%, ${t.face} 46%, ${t.face} 70%, ${t.wall} 71%)` }} />
                      {t.label}
                    </button>
                  ))}
                </div>
                <p className="muted">You can change the wallpaper any time in Display.</p>
              </>
            )}
            {step === 'done' && (
              <>
                <h3>All set, {d.name || 'bestie'}!</h3>
                <p>Next: snap a few clothes, then dress yourself up.</p>
                <p className="muted">Click Finish to go to your desktop.</p>
              </>
            )}
          </div>
        </div>
        <div className="wizard-btns">
          <button className="b" disabled={i === 0} onClick={() => setI(i - 1)}>&lt; Back</button>
          {step === 'done' ? (
            <button className="b go default" onClick={() => onFinish({ ...d, name: d.name || 'Me', setup: true })}><Icon name="check" size={18} /> Finish</button>
          ) : (
            <button className="b go default" disabled={step === 'name' && !d.name.trim()} onClick={next}>Next &gt;</button>
          )}
        </div>
      </Window>
    </div>
  );
}
