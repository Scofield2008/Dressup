// Video clips: your character dancing (or walking) to the app's music, as a 9:16 video for
// WhatsApp Status, TikTok and Reels. Everything happens on the phone; nothing is uploaded.
//
// 1. captureFrames(): the character is an SVG animated with CSS. We pause its animations, step
//    them through one loop, copy each moving part's transform into a clone of the SVG and turn
//    each step into a picture.
// 2. recordClip(): draws those pictures onto a 720×1280 canvas with a backdrop, caption and
//    sparkles, and records the canvas plus the music with MediaRecorder.
import { startSong, endSong, recordTap } from './music.js';

export const CLIP_W = 720;
export const CLIP_H = 1280;

export function clipSupported() {
  return typeof window !== 'undefined' && typeof window.MediaRecorder === 'function'
    && typeof HTMLCanvasElement.prototype.captureStream === 'function' && Boolean(pickMime());
}

// MP4 first: it's what Instagram, TikTok and iPhones want. Chrome makes WebM if it must.
function pickMime() {
  if (typeof MediaRecorder === 'undefined') return '';
  for (const m of ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']) {
    if (MediaRecorder.isTypeSupported(m)) return m;
  }
  return '';
}
export const clipExt = (blob) => (/mp4/.test(blob?.type || '') ? 'mp4' : 'webm');

const blobToDataUrl = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });

async function inlineImages(clone) {
  // an SVG drawn as a picture can't load anything from outside, so photos become data: URLs
  for (const img of clone.querySelectorAll('image')) {
    const href = img.getAttribute('href') || img.getAttribute('xlink:href') || '';
    if (!href || href.startsWith('data:')) continue;
    try {
      const r = await fetch(href, { mode: 'cors', credentials: 'omit' });
      img.setAttribute('href', await blobToDataUrl(await r.blob()));
    } catch {
      img.remove();
    }
  }
}

function loadImage(url) {
  return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Could not draw a frame')); i.src = url; });
}

/**
 * Picture of every step of one animation loop of a live <svg class="chibi">.
 * cycleMs: loop length when nothing finite is playing (e.g. walking).
 */
export async function captureFrames(svg, { fps = 15, cycleMs = 1000, maxMs = 4200, width = 520, onProgress } = {}) {
  const anims = (svg.getAnimations ? svg.getAnimations({ subtree: true }) : document.getAnimations().filter((a) => svg.contains(a.effect?.target)))
    .filter((a) => a.effect?.target && a.effect.target !== svg);
  const finite = anims.map((a) => a.effect.getComputedTiming().endTime).filter((t) => Number.isFinite(t) && t > 0);
  const loop = Math.min(maxMs, finite.length ? Math.max(...finite) : cycleMs);
  const n = Math.max(2, Math.round((loop / 1000) * fps));

  const clone = svg.cloneNode(true);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(Math.round(width * 1.47)));
  clone.removeAttribute('class');
  await inlineImages(clone);

  const live = [...svg.querySelectorAll('*')];
  const copy = [...clone.querySelectorAll('*')];
  // the moving parts, plus anything the stylesheet turns (it doesn't come along into the clone)
  const parts = [];
  live.forEach((el, i) => {
    const cs = getComputedStyle(el);
    if (copy[i] && ((cs.animationName && cs.animationName !== 'none') || (cs.transform && cs.transform !== 'none' && !el.hasAttribute('transform')))) parts.push([el, copy[i]]);
  });

  anims.forEach((a) => a.pause());
  const frames = [];
  const ser = new XMLSerializer();
  try {
    for (let f = 0; f < n; f++) {
      const t = (f / n) * loop;
      anims.forEach((a) => { a.currentTime = t; });
      for (const [el, c] of parts) {
        const cs = getComputedStyle(el);
        c.style.transform = cs.transform === 'none' ? '' : cs.transform;
        c.style.transformOrigin = cs.transformOrigin;
        c.style.transformBox = cs.transformBox;
        c.style.opacity = cs.opacity;
      }
      const url = URL.createObjectURL(new Blob([ser.serializeToString(clone)], { type: 'image/svg+xml' }));
      try {
        const img = await loadImage(url);
        let bmp = img;
        // Safari can refuse to make a bitmap from an SVG picture; the picture itself draws fine
        if (typeof createImageBitmap === 'function') { try { bmp = await createImageBitmap(img); } catch { bmp = img; } }
        frames.push(bmp);
      } finally {
        URL.revokeObjectURL(url);
      }
      onProgress?.((f + 1) / n);
      if (f % 4 === 3) await new Promise((r) => setTimeout(r, 0)); // keep the screen responsive
    }
  } finally {
    anims.forEach((a) => { try { a.play(); } catch { /* finished */ } });
  }
  return { frames, loop, fps };
}

export const BACKDROPS = {
  lilac: ['#c9b6ff', '#ffd1e8'],
  sunset: ['#ff8a5b', '#ffd36b'],
  night: ['#1b1230', '#4b2a7a'],
  mint: ['#9be3c8', '#e8fff5'],
  naija: ['#1f8a4c', '#e9f7ee'],
};

const rnd = (i) => { const x = Math.sin(i * 999.7) * 43758.5453; return x - Math.floor(x); };

function drawScene(g, { t, frame, backdrop, caption, handle, durationMs, walk = false }) {
  const [c1, c2] = BACKDROPS[backdrop] || BACKDROPS.lilac;
  const dark = backdrop === 'night';
  // backdrop with a slowly turning spotlight
  const bg = g.createLinearGradient(0, 0, 0, CLIP_H);
  bg.addColorStop(0, c1); bg.addColorStop(1, c2);
  g.fillStyle = bg; g.fillRect(0, 0, CLIP_W, CLIP_H);
  const sx = CLIP_W / 2 + Math.sin(t / 900) * 160;
  const spot = g.createRadialGradient(sx, 360, 20, sx, 520, 620);
  spot.addColorStop(0, 'rgba(255,255,255,.55)'); spot.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = spot; g.fillRect(0, 0, CLIP_W, CLIP_H);
  // floor
  g.fillStyle = dark ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.35)';
  g.fillRect(0, CLIP_H - 300, CLIP_W, 300);
  // twinkles
  for (let i = 0; i < 26; i++) {
    const x = rnd(i) * CLIP_W, y = (rnd(i + 50) * (CLIP_H - 300) + t * (0.02 + rnd(i + 9) * 0.04)) % (CLIP_H - 300);
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t / 400 + i));
    const s = 6 + rnd(i + 3) * 10;
    g.fillStyle = `rgba(255,255,255,${a})`;
    g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.3, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.3, y); g.closePath(); g.fill();
  }
  // shadow + character (a little pop-in at the start)
  const intro = Math.min(1, t / 450);
  const scale = 0.86 + 0.14 * (1 - Math.pow(1 - intro, 3));
  const cw = 540 * scale, ch = cw * 1.47;
  const cx = (CLIP_W - cw) / 2, cy = CLIP_H - 190 - ch + Math.sin(t / 260) * 4;
  g.fillStyle = 'rgba(40,20,70,.22)';
  const phase = (t / 3200) * Math.PI * 2;
  const dx = walk ? Math.sin(phase) * 150 : 0;
  g.beginPath(); g.ellipse(CLIP_W / 2 + dx, CLIP_H - 205, 190 * scale, 30 * scale, 0, 0, Math.PI * 2); g.fill();
  if (frame) {
    if (walk) {
      // up and down the runway, turning at each end
      const left = Math.cos(phase) < 0;
      g.save();
      g.translate(CLIP_W / 2 + dx, 0);
      if (left) g.scale(-1, 1);
      g.drawImage(frame, -cw / 2, cy, cw, ch);
      g.restore();
    } else g.drawImage(frame, cx, cy, cw, ch);
  }
  // flash at the start, like a camera
  if (t < 260) { g.fillStyle = `rgba(255,255,255,${1 - t / 260})`; g.fillRect(0, 0, CLIP_W, CLIP_H); }
  // caption
  g.textAlign = 'center';
  if (caption) {
    const cap = caption.toUpperCase();
    g.font = "700 60px 'Pixelify Sans', ui-monospace, monospace";
    const w = Math.min(CLIP_W - 60, g.measureText(cap).width + 60);
    g.fillStyle = 'rgba(255,255,255,.88)';
    roundRect(g, (CLIP_W - w) / 2, 120, w, 96, 22); g.fill();
    g.fillStyle = '#35263a';
    g.fillText(cap, CLIP_W / 2, 190, CLIP_W - 90);
  }
  if (handle) {
    g.font = "800 34px 'Nunito', system-ui, sans-serif";
    g.fillStyle = dark ? '#fff' : '#35263a';
    g.fillText('@' + handle, CLIP_W / 2, 268);
  }
  // brand
  g.font = "700 34px 'Pixelify Sans', ui-monospace, monospace";
  g.fillStyle = 'rgba(53,38,58,.82)';
  roundRect(g, CLIP_W / 2 - 200, CLIP_H - 118, 400, 66, 33); g.fill();
  g.fillStyle = '#fff';
  g.fillText('✦ made on DressUp ✦', CLIP_W / 2, CLIP_H - 74);
  // progress hairline (looks nice on Status, which loops)
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.fillRect(0, CLIP_H - 6, (t / durationMs) * CLIP_W, 6);
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

/** Record the clip. Resolves to a video Blob. */
export async function recordClip({ frames, loop }, { backdrop = 'lilac', caption = '', handle = '', track = 0, durationMs = 8000, walk = false, onProgress } = {}) {
  const mime = pickMime();
  if (!mime) throw new Error('This browser can\u2019t make videos. Try Chrome, or update your phone.');
  try { await document.fonts?.ready; } catch { /* fonts are a nice-to-have */ }
  const canvas = document.createElement('canvas');
  canvas.width = CLIP_W; canvas.height = CLIP_H;
  const g = canvas.getContext('2d');
  drawScene(g, { t: 0, frame: frames[0], backdrop, caption, handle, durationMs });
  const stream = canvas.captureStream(30);
  const audio = recordTap();
  audio.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4_000_000, audioBitsPerSecond: 128_000 });
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data?.size) chunks.push(e.data); };
  const done = new Promise((ok) => { rec.onstop = ok; });
  startSong(track, 0.05);
  rec.start(250);
  const t0 = performance.now();
  await new Promise((finish) => {
    const tick = () => {
      const t = performance.now() - t0;
      const i = Math.floor(((t % loop) / loop) * frames.length) % frames.length;
      drawScene(g, { t, frame: frames[i], backdrop, caption, handle, durationMs, walk });
      onProgress?.(Math.min(1, t / durationMs));
      if (t >= durationMs) finish(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  rec.stop();
  await done;
  endSong();
  audio.stop();
  stream.getTracks().forEach((tr) => tr.stop());
  frames.forEach((f) => f.close?.());
  return new Blob(chunks, { type: mime.split(';')[0] });
}
