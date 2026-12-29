// "New Post" window: share a fit to the feed, or post today's Fit Check.
import { useEffect, useRef, useState } from 'react';
import { earn, questEvent } from '../lib/economy.js';
import Icon from './Icon.jsx';
import { Window } from './Win.jsx';
import { db, todayKey } from '../lib/db.js';
import { resize } from '../lib/image.js';
import { isNative, nativePhoto } from '../lib/native.js';
import { themeFor } from '../lib/weekly.js';

export default function Composer({ initialBlob = null, initialKind = 'fit', itemIds = [], checkedToday, onClose, onPosted, notify, go, challenge = null }) {
  const [blob, setBlob] = useState(initialBlob);
  const [url, setUrl] = useState(null);
  const [kind, setKind] = useState(checkedToday && initialKind === 'check' ? 'fit' : initialKind);
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const camRef = useRef(null);

  useEffect(() => {
    if (!blob) return setUrl(null);
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);

  async function pick(source) {
    if (isNative) {
      try {
        const b = await nativePhoto(source);
        if (b) setBlob(b);
      } catch (e) {
        notify(`Camera problem: ${e.message || e}`);
      }
      return;
    }
    (source === 'camera' ? camRef : fileRef).current.click();
  }

  async function post() {
    if (!blob) return notify('Add a photo first!');
    setBusy(true);
    try {
      const img = await resize(blob, 1080, 'image/jpeg');
      const p = await db.createPost({ blob: img, caption: caption.trim(), kind, itemIds, checkDate: todayKey(), challenge: kind === 'fit' ? challenge : null });
      onPosted(p);
      earn('post', p.id);
      questEvent('post');
      notify(kind === 'check' ? 'Fit Check posted! Streak +1' : challenge ? 'You entered the challenge 👑' : 'Posted to the feed ✦');
      onClose();
    } catch (e) {
      notify(e.message);
    }
    setBusy(false);
  }

  const onFile = (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) setBlob(f);
  };

  return (
    <div className="dlg-backdrop" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(420px,100%)', display: 'flex' }}>
        <Window title={kind === 'check' ? 'Daily Fit Check' : challenge ? `Enter: ${themeFor(challenge).name}` : 'New Post'} icon={kind === 'check' ? 'flame' : 'globe'} onClose={onClose} className="dlg">
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
          <input ref={camRef} type="file" accept="image/*" capture="user" hidden onChange={onFile} />
          {challenge && <p className="muted">👑 This post enters <b>{themeFor(challenge).name}</b>. Friends vote with reactions.</p>}
          <div className="row" style={{ flexWrap: 'nowrap', display: challenge ? 'none' : 'flex' }}>
            <button className={`b sm grow ${kind === 'fit' ? 'go' : ''}`} onClick={() => setKind('fit')}><Icon name="globe" size={16} /> Fit post</button>
            <button className={`b sm grow ${kind === 'check' ? 'pink' : ''}`} disabled={checkedToday} onClick={() => setKind('check')}>
              <Icon name="flame" size={16} /> {checkedToday ? 'Checked in today' : 'Fit Check'}
            </button>
          </div>
          {url ? (
            <div className="preview-box"><img src={url} alt="Your post" /></div>
          ) : (
            <div className="viewfinder" style={{ minHeight: 200 }}>
              <div className="vf-msg">
                <Icon name={kind === 'check' ? 'flame' : 'gallery'} size={48} />
                <span>{kind === 'check' ? "Mirror selfie of today's fit, or post your styled character." : 'Add a photo of your fit.'}</span>
              </div>
            </div>
          )}
          <div className="row">
            <button className="b sm grow" onClick={() => pick('camera')}><Icon name="camera" size={16} /> Camera</button>
            <button className="b sm grow" onClick={() => pick('gallery')}><Icon name="gallery" size={16} /> Gallery</button>
            {go && <button className="b sm grow" onClick={() => { onClose(); go('dress'); }}><Icon name="dress" size={16} /> Style one</button>}
          </div>
          <textarea className="field" rows={2} maxLength={280} placeholder="Say something about the fit…" value={caption} onChange={(e) => setCaption(e.target.value)} />
          <button className={`b ${kind === 'check' ? 'pink' : 'go'} wide`} disabled={busy || !blob} onClick={post}>
            <Icon name="share" size={18} /> {busy ? 'Posting…' : kind === 'check' ? 'Post Fit Check' : 'Post'}
          </button>
        </Window>
      </div>
    </div>
  );
}
