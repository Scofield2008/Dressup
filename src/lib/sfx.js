// Little synthesized sound effects (no audio files): camera shutters, crowd cheers, a fanfare.
// They follow the music mute switch in the tray.
import { loadSettings } from './music.js';

let ctx = null;
let out = null;
function ready() {
  const s = loadSettings();
  if (!s.on) return false;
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
