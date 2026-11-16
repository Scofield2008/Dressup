// Works both as a website and inside the Android app (Capacitor).
import { Capacitor, registerPlugin } from '@capacitor/core';

export const isNative = Capacitor.isNativePlatform();
export const platform = Capacitor.getPlatform(); // 'android' | 'ios' | 'web'

// Native fast cut-out (Google ML Kit, Android only — see CutoutPlugin.java)
const Cutout = registerPlugin('Cutout');
let cutoutReady = null;
export function prepareCutout() {
  if (platform !== 'android') return Promise.resolve(false);
  if (!cutoutReady) cutoutReady = Cutout.prepare().then(() => true).catch(() => false);
  return cutoutReady;
}
export async function nativeCutout(blob) {
  const r = await Cutout.remove({ data: await blobToBase64(blob) });
  const bin = atob(r.data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: 'image/png' });
}

// Opens the real camera / gallery inside the app. Returns a Blob, or null if cancelled.
export async function nativePhoto(source) {
  const { Camera } = await import('@capacitor/camera');
  try {
    let res;
    if (source === 'camera') {
      res = await Camera.takePhoto({ quality: 85, targetWidth: 1400, targetHeight: 1400, correctOrientation: true });
    } else {
      const r = await Camera.chooseFromGallery({ quality: 85, targetWidth: 1400, targetHeight: 1400, correctOrientation: true, allowMultipleSelection: false });
      res = r.results?.[0];
    }
    if (!res) return null;
    const src = res.webPath || (res.uri && Capacitor.convertFileSrc(res.uri));
    if (!src) return null;
    return await (await fetch(src)).blob();
  } catch (e) {
    if (/cancel/i.test(String(e?.message || e))) return null;
    throw e;
  }
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

// Share an image (story, WhatsApp, save…). Falls back to a download on desktop browsers.
export async function shareImage(blob, filename = 'dresup-fit.png') {
  if (isNative) {
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const data = await blobToBase64(blob);
    const file = await Filesystem.writeFile({ path: filename, data, directory: Directory.Cache });
    await Share.share({ title: 'My Dres Up fit', files: [file.uri] });
    return 'shared';
  }
  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'My Dres Up fit' });
      return 'shared';
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled';
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'downloaded';
}

export async function snapshot(node) {
  const { toBlob } = await import('html-to-image');
  node.classList.add('capturing');
  try {
    return await toBlob(node, { pixelRatio: 3, cacheBust: false });
  } finally {
    node.classList.remove('capturing');
  }
}
