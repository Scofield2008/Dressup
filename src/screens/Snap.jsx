import { useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { Group, Options, Progress, Swatches } from '../components/Win.jsx';
import { CATEGORIES, catById, VIBES } from '../lib/constants.js';
import { removeBackground, dominantColor, colorName, resize, NAMED_COLORS } from '../lib/image.js';
import { isNative, nativePhoto } from '../lib/native.js';

// Rough first guess from the cut-out's shape — you can always change it.
async function guessCategory(blob) {
  const url = URL.createObjectURL(blob);
  const img = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = url; });
  URL.revokeObjectURL(url);
  if (!img) return 'tops';
  const r = img.naturalHeight / img.naturalWidth;
  if (r > 1.55) return 'bottoms';
  if (r < 0.62) return 'shoes';
  return 'tops';
}

export default function Snap({ onSave, notify, setStatus }) {
  const camRef = useRef(null);
  const galRef = useRef(null);
  const [step, setStep] = useState('pick');
  const [original, setOriginal] = useState(null);
  const [cutout, setCutout] = useState(null);
  const [useOriginal, setUseOriginal] = useState(false);
  const [progress, setProgress] = useState({ text: '', pct: 0, busy: true });
  const [category, setCategory] = useState('tops');
  const [shape, setShape] = useState('tee');
  const [color, setColor] = useState('#cccccc');
  const [tags, setTags] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => () => original && URL.revokeObjectURL(original.url), [original]);
  useEffect(() => () => cutout && URL.revokeObjectURL(cutout.url), [cutout]);
  useEffect(() => {
    setStatus(step === 'pick' ? 'Tip: lay it flat on a plain background' : step === 'working' ? 'Working…' : 'Check the details, then save');
  }, [step, setStatus]);

  const reset = () => { setStep('pick'); setOriginal(null); setCutout(null); setUseOriginal(false); setTags([]); };

  async function open(source) {
    if (isNative) {
      try {
        const blob = await nativePhoto(source);
        if (blob) await process(blob);
      } catch (e) {
        notify(`Camera problem: ${e.message || e}`);
      }
      return;
    }
    (source === 'camera' ? camRef : galRef).current.click();
  }

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) await process(file);
  }

  async function process(file) {
    const small = await resize(file, 1024, file.type === 'image/png' ? 'image/png' : 'image/jpeg');
    setOriginal({ blob: small, url: URL.createObjectURL(small) });
    setStep('working');
    setProgress({ text: 'Starting cut-out…', pct: 0, busy: true });
    let result = small;
    try {
      const out = await removeBackground(small, (key, cur, total) => {
        const fetching = key.startsWith('fetch');
        setProgress({
          text: fetching ? 'Downloading cut-out magic (first time only)…' : 'Cutting out your piece…',
          pct: total ? (cur / total) * 100 : 0,
          busy: !total || !fetching,
        });
      });
      setCutout({ blob: out, url: URL.createObjectURL(out) });
      setUseOriginal(false);
      result = out;
    } catch (err) {
      console.warn(err);
      notify("Couldn't cut out the background — using the original photo.");
      setUseOriginal(true);
    }
    const [c, cat] = await Promise.all([dominantColor(result), guessCategory(result)]);
    setColor(c);
    setCategory(cat);
    setShape(catById[cat].shapes[0]);
    setStep('review');
  }

  async function save() {
    setSaving(true);
    try {
      const chosen = useOriginal || !cutout ? await resize(original.blob, 800, 'image/png') : cutout.blob;
      await onSave({ blob: chosen, category, shape, color, colorName: colorName(color), tags });
      notify('Saved to My Closet ✦');
      reset();
    } catch (err) {
      notify(err.message);
    }
    setSaving(false);
  }

  const shown = useOriginal || !cutout ? original : cutout;

  return (
    <>
      <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
      <input ref={galRef} type="file" accept="image/*" hidden onChange={onFile} />

      {step === 'pick' && (
        <>
          <button className="viewfinder" onClick={() => open('camera')}>
            <i className="corner c1" /><i className="corner c2" /><i className="corner c3" /><i className="corner c4" />
            <span className="rec">● REC</span>
            <div className="vf-msg">
              <Icon name="tops" size={64} />
              <span>Tap to snap a piece of clothing</span>
            </div>
          </button>
          <div className="shutter-row">
            <button className="b" onClick={() => open('gallery')}><Icon name="gallery" size={20} /> Gallery</button>
            <button className="shutter" onClick={() => open('camera')} aria-label="Take photo" />
            <span style={{ width: 96 }} />
          </div>
        </>
      )}

      {step === 'working' && (
        <>
          <div className="viewfinder">
            <img src={original.url} alt="Your photo" />
            <div className="scan" />
          </div>
          <Group label="Please wait">
            <span className="label">{progress.text}</span>
            <Progress value={progress.pct} busy={progress.busy} />
          </Group>
        </>
      )}

      {step === 'review' && (
        <>
          <div className="preview-box"><img src={shown.url} alt="Your piece" /></div>
          {cutout && (
            <label className="check">
              <input type="checkbox" checked={useOriginal} onChange={(e) => setUseOriginal(e.target.checked)} />
              Cut-out looks off? Use the original photo
            </label>
          )}
          <Group label="What is it?">
            <Options
              options={CATEGORIES.map((c) => ({ value: c.id, label: c.label, icon: c.id }))}
              value={category}
              onChange={(id) => { setCategory(id); setShape(catById[id].shapes[0]); }}
            />
            {catById[category].shapes.length > 1 && <Options options={catById[category].shapes} value={shape} onChange={setShape} />}
          </Group>
          <Group label={`Colour — ${colorName(color)}`}>
            <div className="row">
              <span className="dot-sw" style={{ background: color, width: 30, height: 30 }} />
              <span className="muted">Detected. Tap another if it's wrong:</span>
            </div>
            <Swatches colors={NAMED_COLORS.map((c) => c[1])} value={color} onChange={setColor} />
          </Group>
          <Group label="Vibe">
            <Options options={VIBES} value={tags} onChange={setTags} multi />
          </Group>
          <div className="row">
            <button className="b" onClick={reset} disabled={saving}>Retake</button>
            <button className="b go grow" onClick={save} disabled={saving}><Icon name="save" size={18} /> {saving ? 'Saving…' : 'Save to closet'}</button>
          </div>
        </>
      )}
    </>
  );
}
