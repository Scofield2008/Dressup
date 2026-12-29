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
  out.gain.value = 0.5 * (s.volume ?? 0.6);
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
