// Make a short video of your character dancing to the app's music, then share or save it.
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import Chibi from './Chibi.jsx';
import { DANCES } from '../lib/constants.js';
import { TRACKS } from '../lib/music.js';
import { BACKDROPS, captureFrames, clipExt, clipSupported, recordClip } from '../lib/clip.js';
import { saveFile, shareFile } from '../lib/native.js';
import { questEvent } from '../lib/economy.js';

const MOVES = [...DANCES, ['walk', 'Runway walk']];
const CAPTIONS = ['fit check ✦', 'POV: I ate', 'rate it 1-10', 'outfit of the day', 'Detty December fit', 'no caption'];
// which track suits which move, as a starting point
const SUGGEST = { zanku: 2, shaku: 2, legwork: 4, robot: 5, disco: 7, twirl: 0, walk: 6, dance: 4, groove: 3 };

export default function ClipMaker({ avatar, wearing, username, notify, onClose, startMove = 'zanku', startCaption = '' }) {
  const [move, setMove] = useState(startMove);
  const [track, setTrack] = useState(SUGGEST[startMove] ?? SUGGEST.zanku);
  const [backdrop, setBackdrop] = useState('lilac');
  const [caption, setCaption] = useState(startCaption ? 'custom' : CAPTIONS[0]);
  const [custom, setCustom] = useState(startCaption);
  const [showHandle, setShowHandle] = useState(false); // off by default: your @ only goes out if you say so
  const [phase, setPhase] = useState('setup'); // setup | capture | record | done
  const [progress, setProgress] = useState(0);
  const [clip, setClip] = useState(null); // { blob, url }
  const [k, setK] = useState(0);
  const stage = useRef(null);
  const ok = clipSupported();

  // keep the preview dancing
  useEffect(() => {
    if (move === 'walk' || phase !== 'setup') return undefined;
    const t = setInterval(() => setK((x) => x + 1), 3000);
    return () => clearInterval(t);
  }, [move, phase]);
  useEffect(() => () => { if (clip) URL.revokeObjectURL(clip.url); }, [clip]);

  const text = caption === 'custom' ? custom.trim().slice(0, 28) : caption === 'no caption' ? '' : caption;

  async function make() {
    try {
      setPhase('capture'); setProgress(0);
      setK((x) => x + 1); // start the move from the top
      await new Promise((r) => setTimeout(r, 80));
      const svg = stage.current?.querySelector('svg.chibi');
      if (!svg) throw new Error('Could not find your character');
      const shot = await captureFrames(svg, { fps: 15, cycleMs: 1000, onProgress: setProgress });
      setPhase('record'); setProgress(0);
      const blob = await recordClip(shot, { backdrop, caption: text, handle: showHandle ? username : '', track, durationMs: 8000, walk: move === 'walk', onProgress: setProgress });
      setClip({ blob, url: URL.createObjectURL(blob) });
      setPhase('done');
      questEvent('clip');
    } catch (e) {
      notify(e.message || 'The clip didn\u2019t work this time');
      setPhase('setup');
    }
  }
  const name = () => `dressup-${move}-${Date.now().toString(36)}.${clipExt(clip.blob)}`;
  async function share() {
    try {
      const r = await shareFile(clip.blob, name(), 'My DressUp clip');
      if (r === 'downloaded') notify('Saved your clip ✦ Post it from your gallery or Files.');
    } catch (e) { notify(e.message); }
  }
  async function save() {
    try { await saveFile(clip.blob, name()); notify('Saved your clip ✦'); } catch (e) { notify(e.message); }
  }

  const busy = phase === 'capture' || phase === 'record';
  return (
    <div className="dlg-backdrop" onClick={() => !busy && onClose()}>
      <div className="dlg win clip-dlg" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Make a clip">
        <header className="win-title"><Icon name="camera" size={18} /><span className="win-title-text">Make a clip</span></header>
        <div className="win-body clip-body">
          {!ok && <p className="muted">This browser can’t record videos. Open DressUp in Chrome (Android) or Safari (iPhone, iOS 16+), or use the app.</p>}
          {phase === 'done' && clip ? (
            <>
              <video className="clip-video" src={clip.url} controls playsInline autoPlay loop />
              <p className="muted">8 seconds, ready for WhatsApp Status, TikTok and Reels.</p>
              <div className="clip-actions">
                <button className="b go wide" onClick={share}><Icon name="share" size={16} /> Share</button>
                <button className="b wide" onClick={save}><Icon name="save" size={16} /> Save</button>
                <button className="b wide" onClick={() => { URL.revokeObjectURL(clip.url); setClip(null); setPhase('setup'); }}><Icon name="plus" size={16} /> Make another</button>
                <button className="b wide" onClick={onClose}>Done</button>
              </div>
            </>
          ) : (
            <>
              <div className="clip-stage" ref={stage} style={{ background: `linear-gradient(${BACKDROPS[backdrop][0]}, ${BACKDROPS[backdrop][1]})` }}>
                {text && <span className="clip-cap">{text}</span>}
                <Chibi key={move} avatar={avatar} wearing={wearing} size={150} walking={move === 'walk'} action={move === 'walk' ? null : move} actionKey={k} />
                {busy && (
                  <div className="clip-busy">
                    <b>{phase === 'capture' ? 'Getting your moves…' : 'Recording 🎬'}</b>
                    <div className="meter"><i style={{ width: `${Math.round(progress * 100)}%` }} /></div>
                  </div>
                )}
              </div>
              <fieldset className="clip-field" disabled={busy}>
                <span className="label">Move</span>
                <div className="row wrap">{MOVES.map(([id, label]) => <button key={id} className={`b sm ${move === id ? 'pink' : ''}`} onClick={() => { setMove(id); setTrack(SUGGEST[id] ?? track); }}>{label}</button>)}</div>
                <label className="label" htmlFor="clip-track">Song</label>
                <select id="clip-track" value={track} onChange={(e) => setTrack(Number(e.target.value))}>
                  {TRACKS.map((t, i) => <option key={t.name} value={i}>{t.name}</option>)}
                </select>
                <span className="label">Backdrop</span>
                <div className="row wrap">{Object.entries(BACKDROPS).map(([id, [a, b]]) => <button key={id} className={`clip-sw ${backdrop === id ? 'on' : ''}`} style={{ background: `linear-gradient(${a}, ${b})` }} onClick={() => setBackdrop(id)} aria-label={`${id} backdrop`} />)}</div>
                <span className="label">Caption</span>
                <div className="row wrap">
                  {CAPTIONS.map((c) => <button key={c} className={`b sm ${caption === c ? 'pink' : ''}`} onClick={() => setCaption(c)}>{c}</button>)}
                  <button className={`b sm ${caption === 'custom' ? 'pink' : ''}`} onClick={() => setCaption('custom')}>Write my own</button>
                </div>
                {caption === 'custom' && <input aria-label="Your caption" maxLength={28} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="up to 28 letters" />}
                {username && <label className="check"><input type="checkbox" checked={showHandle} onChange={(e) => setShowHandle(e.target.checked)} /> Show my @{username} on the clip</label>}
              </fieldset>
              <div className="row">
                <button className="b grow" disabled={busy} onClick={onClose}>Cancel</button>
                <button className="b go grow" disabled={busy || !ok} onClick={make}><Icon name="camera" size={16} /> {busy ? 'Working…' : 'Make my clip'}</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
