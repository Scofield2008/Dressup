import { useEffect, useRef, useState } from 'react';
import Chips from '../components/Chips.jsx';
import { CATEGORIES, catById, VIBES } from '../lib/constants.js';
import { removeBackground, dominantColor, colorName, resize, NAMED_COLORS } from '../lib/image.js';

const STEP_TEXT = {
  fetch: 'Downloading the cut-out magic (first time only)…',
  compute: 'Cutting out your piece…',
};

export default function Capture({ onSave, notify }) {
  const camRef = useRef(null);
  const galRef = useRef(null);
  const [step, setStep] = useState('pick'); // pick | working | review
  const [original, setOriginal] = useState(null); // { blob, url }
  const [cutout, setCutout] = useState(null); // { blob, url }
  const [useOriginal, setUseOriginal] = useState(false);
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('tops');
  const [shape, setShape] = useState('tee');
  const [color, setColor] = useState('#cccccc');
  const [tags, setTags] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => () => original && URL.revokeObjectURL(original.url), [original]);
  useEffect(() => () => cutout && URL.revokeObjectURL(cutout.url), [cutout]);

  const reset = () => {
    setStep('pick');
    setOriginal(null);
    setCutout(null);
    setUseOriginal(false);
    setTags([]);
  };

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const small = await resize(file, 1024, 'image/jpeg');
    const orig = { blob: small, url: URL.createObjectURL(small) };
    setOriginal(orig);
    setStep('working');
    setStatus('Getting ready…');
    try {
      const out = await removeBackground(small, (key, cur, total) => {
        const base = key.startsWith('fetch') ? STEP_TEXT.fetch : STEP_TEXT.compute;
        setStatus(total ? `${base} ${Math.round((cur / total) * 100)}%` : base);
      });
      setCutout({ blob: out, url: URL.createObjectURL(out) });
      setColor(await dominantColor(out));
      setUseOriginal(false);
    } catch (err) {
      console.warn(err);
      notify("Couldn't cut out the background, so the original photo will be used.");
      setUseOriginal(true);
      setColor(await dominantColor(small));
    }
    setStep('review');
  }

  function pickCategory(id) {
    setCategory(id);
    setShape(catById[id].shapes[0]);
  }

  async function save() {
    setSaving(true);
    try {
      const chosen = useOriginal || !cutout ? await resize(original.blob, 800, 'image/png') : cutout.blob;
      await onSave({ blob: chosen, category, shape, color, colorName: colorName(color), tags });
      notify('Saved to your closet ✨');
      reset();
    } catch (err) {
      notify(err.message);
    }
    setSaving(false);
  }

  const shown = useOriginal || !cutout ? original : cutout;

  return (
    <div className="screen capture">
      <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
      <input ref={galRef} type="file" accept="image/*" hidden onChange={onFile} />

      {step === 'pick' && (
        <>
          <p className="hint">
            Lay the piece flat or hang it up against a plain background, and make sure all of it is in the
            photo. You'll get a cleaner cut-out that way!
          </p>
          <div className="viewfinder" onClick={() => camRef.current.click()}>
            <div className="vf-corners" />
            <span className="vf-emoji">👕</span>
            <p>Tap to open the camera</p>
          </div>
          <div className="capture-actions">
            <button className="shutter" onClick={() => camRef.current.click()} aria-label="Take photo" />
            <button className="btn small" onClick={() => galRef.current.click()}>🖼️ From gallery</button>
          </div>
        </>
      )}

      {step === 'working' && (
        <>
          <div className="viewfinder working">
            <img src={original.url} alt="Your photo" />
            <div className="scanline" />
          </div>
          <p className="status pixel">{status}</p>
        </>
      )}

      {step === 'review' && (
        <div className="review">
          <div className="preview checker">
            <img src={shown.url} alt="Your piece" />
          </div>
          {cutout && (
            <label className="toggle">
              <input type="checkbox" checked={useOriginal} onChange={(e) => setUseOriginal(e.target.checked)} />
              Cut-out looks wrong? Use the original photo
            </label>
          )}

          <h4>What is it?</h4>
          <Chips
            options={CATEGORIES.map((c) => ({ value: c.id, label: `${c.emoji} ${c.label}` }))}
            value={category}
            onChange={pickCategory}
          />
          {catById[category].shapes.length > 1 && (
            <>
              <h4>Type</h4>
              <Chips options={catById[category].shapes} value={shape} onChange={setShape} />
            </>
          )}

          <h4>
            Colour <span className="swatch" style={{ background: color }} /> <small>{colorName(color)}</small>
          </h4>
          <div className="swatches">
            {NAMED_COLORS.map(([name, hex]) => (
              <button
                key={name}
                className={`swatch-btn ${colorName(color) === name ? 'on' : ''}`}
                style={{ background: hex }}
                onClick={() => setColor(hex)}
                aria-label={name}
                title={name}
              />
            ))}
          </div>

          <h4>Vibe</h4>
          <Chips options={VIBES} value={tags} onChange={setTags} multi />

          <div className="row gap">
            <button className="btn" onClick={reset} disabled={saving}>Retake</button>
            <button className="btn primary grow" onClick={save} disabled={saving}>
              {saving ? 'Saving…' : 'Add to closet'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
