// Little synthesized sound effects (no audio files): camera shutters, crowd cheers, a fanfare.
// They have their own switch (Display → Sound → Sound effects), separate from the music.
import { loadSettings } from './music.js';

let ctx = null;
let out = null;
function ready() {
  const s = loadSettings();
  if (s.fx === false) return false;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    out = ctx.createGain();
    out.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  out.gain.value = 0.5 * (s.fxVolume ?? s.volume ?? 0.6);
  return true;
}

function noiseBurst(t, dur, { freq = 3000, q = 0.8, vol = 0.5, type = 'bandpass' } = {}) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t);
  src.stop(t + dur);
}

function beep(freq, t, dur, vol = 0.15, type = 'square') {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur);
}

/** One camera shutter: a click and a short mechanical whirr. */
export function shutter(delay = 0) {
  if (!ready()) return;
  const t = ctx.currentTime + delay;
  noiseBurst(t, 0.03, { freq: 4200, q: 1.2, vol: 0.9 });
  noiseBurst(t + 0.05, 0.06, { freq: 1800, q: 2, vol: 0.4 });
}

/** A burst of paparazzi: several shutters at random moments. */
export function paparazzi(count = 6, over = 1.2) {
  for (let i = 0; i < count; i++) shutter(Math.random() * over);
}

/** Crowd cheer: a swell of filtered noise. */
export function cheer(dur = 1.6) {
  if (!ready()) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / 900));
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 1100;
  f.Q.value = 0.6;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.001, t);
  g.gain.exponentialRampToValueAtTime(0.35, t + 0.35);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t);
}

/** Short rank-up fanfare. */
export function fanfare() {
  if (!ready()) return;
  const t = ctx.currentTime;
  [523, 659, 784, 1047].forEach((f, i) => beep(f, t + i * 0.11, 0.22, 0.12));
  beep(1047, t + 0.48, 0.5, 0.1, 'triangle');
}

// ── interface sounds: short and quiet, Y2K-desktop style ──
let lastTap = 0;
/** Soft tick when you tap a button. */
export function tap() {
  const n = performance.now();
  if (n - lastTap < 60 || !ready()) return;
  lastTap = n;
  const t = ctx.currentTime;
  beep(1750, t, 0.025, 0.05, 'triangle');
  noiseBurst(t, 0.012, { freq: 5000, q: 1, vol: 0.12 });
}
/** Rising pop when a window opens. */
export function winOpen() {
  if (!ready()) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(420, t);
  o.frequency.exponentialRampToValueAtTime(980, t + 0.09);
  g.gain.setValueAtTime(0.13, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.15);
}
/** Falling pop when a window closes. */
export function winClose() {
  if (!ready()) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(820, t);
  o.frequency.exponentialRampToValueAtTime(330, t + 0.1);
  g.gain.setValueAtTime(0.11, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.14);
}
/** Two-note chime for a pop-up message. */
export function ding() {
  if (!ready()) return;
  const t = ctx.currentTime;
  beep(1318, t, 0.18, 0.07, 'sine');
  beep(1760, t + 0.09, 0.28, 0.06, 'sine');
}

// ── Phase 7: dressing, shopping and visiting sounds ──
function sweep(t, f0, f1, dur, vol = 0.1, type = 'sine') {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.01);
}
/** Hanger clink: two quick metallic pings. */
export function hanger() {
  if (!ready()) return;
  const t = ctx.currentTime;
  beep(2637, t, 0.09, 0.05, 'triangle');
  beep(3520, t + 0.05, 0.12, 0.04, 'triangle');
  noiseBurst(t, 0.02, { freq: 7000, q: 2, vol: 0.08 });
}
/** Zip: a rising scratchy sweep (jackets, hoodies, bags). */
export function zip() {
  if (!ready()) return;
  const t = ctx.currentTime;
  for (let i = 0; i < 9; i++) noiseBurst(t + i * 0.022, 0.016, { freq: 2500 + i * 450, q: 3, vol: 0.12 });
}
/** Heel click: a short hard knock (heels, boots, loafers). */
export function heels() {
  if (!ready()) return;
  const t = ctx.currentTime;
  noiseBurst(t, 0.03, { freq: 1800, q: 4, vol: 0.3 });
  noiseBurst(t + 0.13, 0.03, { freq: 2000, q: 4, vol: 0.25 });
}
/** Sneaker squeak. */
export function squeak() {
  if (!ready()) return;
  sweep(ctx.currentTime, 1800, 2600, 0.09, 0.05, 'sawtooth');
}
/** Jewellery shimmer. */
export function shimmer() {
  if (!ready()) return;
  const t = ctx.currentTime;
  [2093, 2637, 3136, 4186].forEach((f, i) => beep(f, t + i * 0.04, 0.2, 0.035, 'sine'));
}
/** Coin earned: the classic two-tone coin. */
export function coin() {
  if (!ready()) return;
  const t = ctx.currentTime;
  beep(988, t, 0.08, 0.07, 'square');
  beep(1319, t + 0.07, 0.3, 0.07, 'square');
}
/** Till "ka-ching" when you buy something. */
export function kaching() {
  if (!ready()) return;
  const t = ctx.currentTime;
  noiseBurst(t, 0.06, { freq: 1200, q: 1, vol: 0.2 });
  beep(2349, t + 0.06, 0.45, 0.06, 'sine');
  beep(3136, t + 0.06, 0.5, 0.05, 'sine');
  beep(4699, t + 0.09, 0.35, 0.03, 'sine');
}
/** Doorbell when you visit a room. */
export function doorbell() {
  if (!ready()) return;
  const t = ctx.currentTime;
  beep(659, t, 0.6, 0.09, 'sine');
  beep(523, t + 0.35, 0.8, 0.09, 'sine');
}
/** Swoosh when a message sends. */
export function swoosh() {
  if (!ready()) return;
  const t = ctx.currentTime;
  for (let i = 0; i < 6; i++) noiseBurst(t + i * 0.025, 0.05, { freq: 900 + i * 500, q: 0.7, vol: 0.06 });
}
/** Sparkle for unlocks and new seasons. */
export function sparkle() {
  if (!ready()) return;
  const t = ctx.currentTime;
  [1568, 2093, 2637, 3136, 3951].forEach((f, i) => beep(f, t + i * 0.06, 0.25, 0.04, 'triangle'));
}

/** The right sound for putting on a piece. */
export function wearSound(item) {
  const c = item?.category;
  const s = item?.shape;
  if (c === 'shoes') return ['heels', 'boots', 'loafers', 'platform', 'maryjanes', 'flats', 'tabi'].includes(s) ? heels() : squeak();
  if (c === 'outerwear' || c === 'bags') return zip();
  if (c === 'jewelry') return shimmer();
  return hanger();
}
