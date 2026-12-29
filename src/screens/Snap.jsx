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
  const [cutting, setCutting] = useState(false);
  const touched = useRef({ category: false, color: false });
  const jobId = useRef(0);
  const [queue, setQueue] = useState([]); // more photos waiting after this one
  const [wish, setWish] = useState(false);
  const inspoRef = useRef(null);
  const isInspo = category === 'inspo';

  useEffect(() => () => original && URL.revokeObjectURL(original.url), [original]);
  useEffect(() => () => cutout && URL.revokeObjectURL(cutout.url), [cutout]);
  useEffect(() => {
    setStatus(step === 'pick' ? 'Tip: lay it flat on a plain background' : cutting ? 'Cutting out in the background — fill in the details' : 'Check the details, then save');
  }, [step, cutting, setStatus]);

  const reset = () => { jobId.current++; setStep('pick'); setOriginal(null); setCutout(null); setUseOriginal(false); setTags([]); setCutting(false); setWish(false); };

  async function open(source, mode = 'piece') {
    if (isNative) {
      try {
        const blobs = await nativePhoto(source, source === 'gallery' && mode === 'piece');
        const list = Array.isArray(blobs) ? blobs : blobs ? [blobs] : [];
        if (list.length) start(list, mode);
      } catch (e) {
        notify(`Camera problem: ${e.message || e}`);
      }
      return;
    }
    (mode === 'inspo' ? inspoRef : source === 'camera' ? camRef : galRef).current.click();
  }

  function start(files, mode = 'piece') {
    const [first, ...rest] = files;
    setQueue(rest.map((f) => ({ f, mode })));
    if (rest.length) notify(`${files.length} photos queued, one at a time ✦`);
    process(first, mode);
  }

  async function onFile(e, mode = 'piece') {
    const files = [...(e.target.files || [])].slice(0, 20);
    e.target.value = '';
    if (files.length) start(files, mode);
  }

  // Shows your photo straight away; the cut-out runs in the background while you fill in the details.
  async function process(file, mode = 'piece') {
    const small = await resize(file, 1024, file.type === 'image/png' ? 'image/png' : 'image/jpeg');
    touched.current = { category: false, color: false };
    setCutout(null);
    setUseOriginal(false);
    setOriginal({ blob: small, url: URL.createObjectURL(small) });
    setStep('review');
    if (mode === 'inspo') {
      // whole-fit inspiration photo: keep it as is
      jobId.current++;
      touched.current = { category: true, color: false };
      setCategory('inspo');
      setShape('photo');
      setUseOriginal(true);
      setCutting(false);
      setColor(await dominantColor(small));
      return;
    }
    setCutting(true);
    setProgress({ text: 'Cutting out…', pct: 0, busy: true });
    const job = ++jobId.current;
    let result = small;
    try {
      const out = await removeBackground(small, (key, cur, total) => {
        const fetching = key.startsWith('fetch');
        setProgress({
          text: fetching ? 'Downloading cut-out magic (first time only)…' : 'Cutting out…',
          pct: total ? (cur / total) * 100 : 0,
          busy: !total || !fetching,
        });
      });
      if (job !== jobId.current) return;
      setCutout({ blob: out, url: URL.createObjectURL(out) });
      result = out;
    } catch (err) {
      console.warn(err);
      if (job !== jobId.current) return;
      notify("Couldn't cut out the background — using the original photo.");
      setUseOriginal(true);
    }
    const [c, cat] = await Promise.all([dominantColor(result), guessCategory(result)]);
    if (job !== jobId.current) return;
    if (!touched.current.color) setColor(c);
    if (!touched.current.category) {
      setCategory(cat);
      setShape(catById[cat].shapes[0]);
    }
    setCutting(false);
  }

  async function save() {
    setSaving(true);
    try {
      const chosen = useOriginal || !cutout ? await resize(original.blob, 800, 'image/png') : cutout.blob;
      const t = wish && !isInspo ? [...tags.filter((x) => x !== 'wishlist'), 'wishlist'] : tags;
      const blobToSave = isInspo ? await resize(original.blob, 900, 'image/jpeg') : chosen;
      await onSave({ blob: blobToSave, category, shape, color, colorName: colorName(color), tags: t });
      notify(isInspo ? 'Inspo saved ✦ Your character can hold it in Dress Up' : wish ? 'Added to your Wishlist ⭐' : 'Saved to My Closet ✦');
      if (queue.length) {
        const [next, ...rest] = queue;
        setQueue(rest);
        setTags([]);
        setWish(false);
        process(next.f, next.mode);
      } else reset();
    } catch (err) {
      notify(err.message);
    }
    setSaving(false);
  }

  const shown = useOriginal || !cutout ? original : cutout;

  return (
    <>
      <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e)} />
      <input ref={galRef} type="file" accept="image/*" multiple hidden onChange={(e) => onFile(e)} />
      <input ref={inspoRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e, 'inspo')} />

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
            <button className="shutter" onClick={() => open('camera')} aria-label="Take photo" />
          </div>
          <div className="row">
            <button className="b grow" onClick={() => open('gallery')}><Icon name="gallery" size={20} /> Upload photos</button>
            <button className="b grow" onClick={() => open('gallery', 'inspo')}><Icon name="star" size={20} /> Upload inspo pic</button>
          </div>
          <p className="muted" style={{ textAlign: 'center' }}>
            Upload several clothes at once (screenshots from shops work too). Inspo = a whole fit you love (a celeb, a friend, Pinterest) for your character to hold.
          </p>
        </>
      )}

      {step === 'review' && (
        <>
          <div className="preview-box" style={{ position: 'relative' }}>
            <img loading="lazy" decoding="async" src={shown.url} alt="Your piece" style={cutting ? { opacity: 0.55 } : undefined} />
            {cutting && <div className="scan" />}
          </div>
          {queue.length > 0 && <span className="muted" style={{ textAlign: 'center' }}>{queue.length} more photo(s) waiting after this one</span>}
          {cutting && <Progress value={progress.pct} busy={progress.busy} />}
          {cutting && <span className="label" style={{ textAlign: 'center' }}>{progress.text}</span>}
          {cutout && !cutting && !isInspo && (
            <label className="check">
              <input type="checkbox" checked={useOriginal} onChange={(e) => setUseOriginal(e.target.checked)} />
              Cut-out looks off? Use the original photo
            </label>
          )}
          <Group label="What is it?">
            <Options
              options={CATEGORIES.filter((c) => !c.builtinOnly).map((c) => ({ value: c.id, label: c.label, icon: c.id }))}
              value={category}
              onChange={(id) => { touched.current.category = true; setCategory(id); setShape(catById[id].shapes[0]); }}
            />
            {catById[category].shapes.length > 1 && <Options options={catById[category].shapes} value={shape} onChange={setShape} />}
            {!isInspo && (
              <label className="check"><input type="checkbox" checked={wish} onChange={(e) => setWish(e.target.checked)} /> ⭐ Wishlist: I don't own this yet</label>
            )}
          </Group>
          {!isInspo && <Group label={`Colour — ${colorName(color)}`}>
            <div className="row">
              <span className="dot-sw" style={{ background: color, width: 30, height: 30 }} />
              <span className="muted">{cutting ? 'Detecting…' : "Detected. Tap another if it's wrong:"}</span>
            </div>
            <Swatches colors={NAMED_COLORS.map((c) => c[1])} value={color} onChange={(c) => { touched.current.color = true; setColor(c); }} />
          </Group>}
          <Group label="Vibe">
            <Options options={VIBES} value={tags} onChange={setTags} multi />
          </Group>
          <div className="row">
            <button className="b" onClick={() => { setQueue([]); reset(); }} disabled={saving}>{queue.length ? 'Stop' : 'Retake'}</button>
            <button className="b go grow" onClick={save} disabled={saving || cutting}><Icon name="save" size={18} /> {saving ? 'Saving…' : cutting ? 'Cutting out…' : queue.length ? 'Save & next' : 'Save to closet'}</button>
          </div>
        </>
      )}
    </>
  );
}
