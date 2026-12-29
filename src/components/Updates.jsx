// "A new version is ready" banner (website and Android app), and a one-time "What's new" pop-up after an update.
import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import { isNative } from '../lib/native.js';
import { VERSION, WHATS_NEW, checkForUpdate } from '../lib/version.js';
import { applyUpdate, prepareUpdate } from '../lib/appUpdate.js';

const SEEN = 'dresup.seen.version';

export function UpdateBanner() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    // web: a newer site is live. app: a newer bundle has downloaded and is ready to switch to.
    const check = () => (isNative ? prepareUpdate().catch(() => false) : checkForUpdate()).then((b) => b && setReady(true));
    const t = setInterval(check, 20 * 60 * 1000);
    const onShow = () => document.visibilityState === 'visible' && check();
    document.addEventListener('visibilitychange', onShow);
    check();
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', onShow); };
  }, []);
  if (!ready) return null;
  return (
    <div className="update-banner" role="status">
      <Icon name="star" size={18} />
      <span className="grow">A new version of DressUp is ready.</span>
      <button className="b sm go" onClick={() => (isNative ? applyUpdate() : location.reload())}>Restart</button>
      <button className="b sm" aria-label="Later" onClick={() => setReady(false)}>Later</button>
    </div>
  );
}

/** A brand-new player has nothing to compare with, so skip "what's new" for them. */
export function markWhatsNewSeen() {
  try { localStorage.setItem(SEEN, VERSION); } catch { /* ignore */ }
}

export function WhatsNew({ setupDone }) {
  const [show, setShow] = useState(null);
  useEffect(() => {
    if (!setupDone) return;
    let seen = null;
    try { seen = localStorage.getItem(SEEN); } catch { /* ignore */ }
    const note = WHATS_NEW.find((n) => n.version === VERSION);
    if (note && seen !== VERSION) setTimeout(() => setShow(note), 1500);
    else if (!seen) try { localStorage.setItem(SEEN, VERSION); } catch { /* ignore */ }
  }, [setupDone]);
  if (!show) return null;
  const close = () => { try { localStorage.setItem(SEEN, VERSION); } catch { /* ignore */ } setShow(null); };
  return (
    <div className="dlg-backdrop" onClick={close}>
      <div className="dlg win" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={show.title}>
        <header className="win-title"><Icon name="star" size={18} /><span className="win-title-text">whats_new.txt</span></header>
        <div className="win-body">
          <b className="empty-title">{show.title}</b>
          {show.items.map(([icon, name, text]) => (
            <div key={name} className="wn-item">
              <Icon name={icon} size={32} />
              <div><b>{name}</b><p>{text}</p></div>
            </div>
          ))}
          <button className="b go wide" onClick={close}>Let's go</button>
        </div>
      </div>
    </div>
  );
}
