import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/600.css';
import '@fontsource/pixelify-sans/700.css';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import App from './App.jsx';
import './styles.css';
import { isNative, prepareCutout } from './lib/native.js';
import { initMusic } from './lib/music.js';
import { appStarted, prepareUpdate } from './lib/appUpdate.js';

createRoot(document.getElementById('root')).render(<App />);

// Android app: confirm this version started (or it rolls back), then fetch any newer one in the background.
if (isNative && import.meta.env.PROD) {
  appStarted();
  setTimeout(() => prepareUpdate().catch(() => {}), 3000);
}

// Android: start downloading Google's cut-out model in the background so the first scan is quick.
prepareCutout();
initMusic();

if (!isNative && 'serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
