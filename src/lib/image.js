// Photo helpers: shrink, cut out the background, trim, and find the main colour.

function loadImage(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => reject(new Error('Could not read that photo.'));
    img.src = url;
  });
}

function canvasToBlob(canvas, type = 'image/png', quality = 0.9) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function resize(blob, max = 1024, type = 'image/png') {
  const { img, url } = await loadImage(blob);
  const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * scale);
  c.height = Math.round(img.naturalHeight * scale);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return canvasToBlob(c, type);
}

// Background removal.
// • Android app: Google ML Kit on the phone's AI chip (about a second).
// • Web / iPhone: in-browser AI (uses the GPU when the browser allows it). First run downloads ~40 MB.
export async function removeBackground(blob, onProgress) {
  const { platform, nativeCutout } = await import('./native.js');
  if (platform === 'android') {
    try {
      onProgress?.('native', 0, 0);
      const small = await resize(blob, 1280, 'image/jpeg');
      return trim(await nativeCutout(small));
    } catch (e) {
      console.warn('ML Kit cut-out failed, falling back', e);
    }
  }
  const { removeBackground: run } = await import('@imgly/background-removal');
  const small = await resize(blob, 1024, 'image/jpeg');
  const opts = {
    model: 'isnet_quint8',
    output: { format: 'image/png' },
    progress: (key, current, total) => onProgress?.(key, current, total),
  };
  let out;
  if ('gpu' in navigator) {
    try {
      out = await run(small, { ...opts, device: 'gpu', model: 'isnet_fp16' });
    } catch (e) {
      console.warn('GPU cut-out failed, using CPU', e);
    }
  }
  if (!out) out = await run(small, opts);
  return trim(out);
}

// Crop away empty transparent space so the item fills its slot.
export async function trim(blob, max = 800) {
  const { img, url } = await loadImage(blob);
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  URL.revokeObjectURL(url);
  const { data } = ctx.getImageData(0, 0, w, h);
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 12) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return blob; // nothing found, keep as is
  const pad = Math.round(Math.max(w, h) * 0.02);
  x0 = Math.max(0, x0 - pad);
  y0 = Math.max(0, y0 - pad);
  x1 = Math.min(w - 1, x1 + pad);
  y1 = Math.min(h - 1, y1 + pad);
  const cw = x1 - x0 + 1;
  const ch = y1 - y0 + 1;
  const scale = Math.min(1, max / Math.max(cw, ch));
  const out = document.createElement('canvas');
  out.width = Math.round(cw * scale);
  out.height = Math.round(ch * scale);
  out.getContext('2d').drawImage(c, x0, y0, cw, ch, 0, 0, out.width, out.height);
  return canvasToBlob(out, 'image/png');
}

// Most common colour among the visible pixels.
export async function dominantColor(blob) {
  const { img, url } = await loadImage(blob);
  const size = 64;
  const c = document.createElement('canvas');
  const scale = size / Math.max(img.naturalWidth, img.naturalHeight);
  c.width = Math.max(1, Math.round(img.naturalWidth * scale));
  c.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  const { data } = ctx.getImageData(0, 0, c.width, c.height);

  // If the photo has no transparency, only look at the middle (where the item usually is).
  let hasAlpha = false;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 200) { hasAlpha = true; break; }

  const buckets = new Map();
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (!hasAlpha && (x < c.width * 0.25 || x > c.width * 0.75 || y < c.height * 0.25 || y > c.height * 0.75)) continue;
      const i = (y * c.width + x) * 4;
      if (data[i + 3] < 200) continue;
      const key = ((data[i] >> 5) << 6) | ((data[i + 1] >> 5) << 3) | (data[i + 2] >> 5);
      const b = buckets.get(key) || { n: 0, r: 0, g: 0, b: 0 };
      b.n++; b.r += data[i]; b.g += data[i + 1]; b.b += data[i + 2];
      buckets.set(key, b);
    }
  }
  let best = null;
  for (const b of buckets.values()) if (!best || b.n > best.n) best = b;
  if (!best) return '#cccccc';
  const hex = (v) => Math.round(v / best.n).toString(16).padStart(2, '0');
  return `#${hex(best.r)}${hex(best.g)}${hex(best.b)}`;
}

export const NAMED_COLORS = [
  ['black', '#1c1c1f'], ['white', '#f5f5f2'], ['grey', '#9a9a9e'], ['cream', '#efe4cc'],
  ['beige', '#d6bf98'], ['brown', '#6f4a2f'], ['red', '#d23a3a'], ['pink', '#f29bbb'],
  ['orange', '#f08a32'], ['yellow', '#f2d64b'], ['lime', '#b8d94a'], ['green', '#3f9a5a'],
  ['olive', '#77763f'], ['teal', '#2d9c9c'], ['light blue', '#9cc7ea'], ['denim', '#5a7bb5'],
  ['navy', '#22305a'], ['purple', '#8a5cc7'], ['lilac', '#c6b4ea'],
];

export function colorName(hex) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r, g, b] = p(hex);
  let best = NAMED_COLORS[0];
  let bestD = Infinity;
  for (const nc of NAMED_COLORS) {
    const [r2, g2, b2] = p(nc[1]);
    const d = 2 * (r - r2) ** 2 + 4 * (g - g2) ** 2 + 3 * (b - b2) ** 2;
    if (d < bestD) { bestD = d; best = nc; }
  }
  return best[0];
}
