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
export async function nativePhoto(source, multiple = false) {
  const { Camera } = await import('@capacitor/camera');
  const toBlob = async (res) => {
    const src = res?.webPath || (res?.uri && Capacitor.convertFileSrc(res.uri));
    return src ? (await fetch(src)).blob() : null;
  };
  try {
    if (source === 'camera') {
      const res = await Camera.takePhoto({ quality: 85, targetWidth: 1400, targetHeight: 1400, correctOrientation: true });
      return toBlob(res);
    }
    const r = await Camera.chooseFromGallery({ quality: 85, targetWidth: 1400, targetHeight: 1400, correctOrientation: true, allowMultipleSelection: multiple, limit: multiple ? 20 : 1 });
    const blobs = (await Promise.all((r.results || []).map(toBlob))).filter(Boolean);
    return multiple ? blobs : blobs[0] || null;
  } catch (e) {
    if (/cancel/i.test(String(e?.message || e))) return multiple ? [] : null;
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
  return shareFile(blob, filename, 'My DressUp fit');
}

/** Share a picture or video: the phone's share sheet (WhatsApp, TikTok, IG…), or a download. */
export async function shareFile(blob, filename, title = 'DressUp', text = '') {
  if (isNative) {
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const data = await blobToBase64(blob);
    const file = await Filesystem.writeFile({ path: filename, data, directory: Directory.Cache });
    await Share.share(text ? { title, text, files: [file.uri] } : { title, files: [file.uri] });
    return 'shared';
  }
  const file = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share(text ? { files: [file], title, text } : { files: [file], title });
      return 'shared';
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled';
    }
  }
  return saveFile(blob, filename);
}

/** Copy text (a link) to the clipboard. Returns true when it worked. */
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back below */ }
  try {
    const t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    const ok = document.execCommand('copy');
    t.remove();
    return ok;
  } catch { return false; }
}

/** Save to the phone / computer. */
export async function saveFile(blob, filename) {
  // in the Android app the share sheet has "Save to device" / Files, which needs no storage permission
  if (isNative) return shareFile(blob, filename, 'Save your clip');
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
