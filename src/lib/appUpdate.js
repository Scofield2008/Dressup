// Updates for the installed Android app, without downloading an APK each time.
// The app checks the live website's version.json; if there's a newer build it can run, it downloads
// that build's bundle in the background, checks its SHA-256, and switches to it on the next restart
// (or straight away from the "Restart" button). Only the APK's native parts need a new APK, which is
// rare: bump "dressup.minNative" in package.json when they change, and older apps skip those updates.
// If a new bundle fails to start, the plugin rolls back to the previous one by itself.
import { CapacitorUpdater } from '@capgo/capacitor-updater';
import { BUILD, VERSION } from './version.js';

const SITE = (window.DRESUP_CONFIG?.SITE_URL || 'https://dressupy2k.netlify.app').replace(/\/$/, '');

/** "1.10.0" > "1.9.2" */
export function newer(a, b) {
  const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) { if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0); }
  return false;
}

/** Tell the plugin this bundle started fine (otherwise it rolls back). Call once at startup. */
export function appStarted() {
  return CapacitorUpdater.notifyAppReady().catch(() => {});
}

let pending = null; // a downloaded bundle waiting to be switched to
/** Check for, download and stage an update. Resolves to true when one is ready to switch to. */
export async function prepareUpdate() {
  if (pending) return true;
  const r = await fetch(`${SITE}/version.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) return false;
  const v = await r.json();
  if (!v.bundle || !v.sha256 || v.build === BUILD) return false;
  if (newer(VERSION, v.version)) return false; // never go backwards
  const { native } = await CapacitorUpdater.current();
  if (newer(v.minNative || '0', native)) return false; // needs a newer APK first
  const have = (await CapacitorUpdater.list()).bundles.find((b) => b.version === v.build && b.status !== 'error');
  const bundle = have || await CapacitorUpdater.download({ url: `${SITE}${v.bundle}`, version: v.build, checksum: v.sha256 });
  await CapacitorUpdater.next({ id: bundle.id }); // used on the next launch even if they tap "Later"
  pending = bundle;
  return true;
}

/** Switch to the staged update now (reloads the app). */
export function applyUpdate() {
  return pending ? CapacitorUpdater.set({ id: pending.id }) : Promise.resolve();
}
