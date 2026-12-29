// Web only: tells iPhone users how to install from Safari, and offers Android users the APK.
import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import { isNative } from '../lib/native.js';

const KEY = 'dresup.installHint.dismissed';
const ua = navigator.userAgent;
const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(ua);
const standalone = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone;

export default function InstallHint() {
  const [show, setShow] = useState(false);
  const [prompt, setPrompt] = useState(null);

  useEffect(() => {
    if (isNative || standalone || !(isIOS || isAndroid)) return;
    let dismissed = false;
    try { dismissed = localStorage.getItem(KEY) === '1'; } catch { /* private mode */ }
    if (dismissed) return;
    const t = setTimeout(() => setShow(true), 2600);
    const onPrompt = (e) => { e.preventDefault(); setPrompt(e); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => { clearTimeout(t); window.removeEventListener('beforeinstallprompt', onPrompt); };
  }, []);

  const close = () => {
    setShow(false);
    try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ }
  };
  if (!show) return null;

  return (
    <div className="dlg-backdrop" onClick={close}>
      <div className="win dlg" onClick={(e) => e.stopPropagation()}>
        <header className="win-title">
          <Icon name="sparkle" size={18} /><span className="win-title-text">Install DressUp</span>
          <div className="win-ctrls"><button className="win-ctrl close" onClick={close} aria-label="Close"><Icon name="close" size={14} /></button></div>
        </header>
        <div className="dlg-body" style={{ display: 'grid', gap: 10 }}>
          {isIOS ? (
            <>
              <p><b>Put DressUp on your Home Screen</b> so it opens like a real app:</p>
              <ol className="steps">
                <li>Open this page in <b>Safari</b></li>
                <li>Tap the <b>Share</b> button (square with arrow ↑)</li>
                <li>Scroll and tap <b>Add to Home Screen</b></li>
                <li>Tap <b>Add</b></li>
              </ol>
            </>
          ) : (
            <>
              <p><b>Get the Android app</b>: faster scanning with Google's on-device AI.</p>
              <a className="b go wide" href="https://github.com/Scofield2008/Dressup/releases/latest/download/DressUp.apk" target="_blank" rel="noopener noreferrer"><Icon name="save" size={18} /> Download the app (APK)</a>
              {prompt && <button className="b wide" onClick={async () => { await prompt.prompt(); close(); }}>Or install the web version</button>}
              <p className="muted">After downloading, tap the file and allow installs from your browser.</p>
            </>
          )}
          <button className="b wide" onClick={close}>Maybe later</button>
        </div>
      </div>
    </div>
  );
}
