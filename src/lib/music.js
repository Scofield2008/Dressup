// Original background music, synthesised live with Web Audio (no audio files, no copyrighted songs).
// Each track = 4 bars × 16 steps of lead / bass / drums, looped.

const midi = (m) => 440 * 2 ** ((m - 69) / 12);
const _ = null;

export const TRACKS = [
  {
    name: 'Desktop Dreams',
    bpm: 96,
    chords: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]],
    lead: 'arp',
    leadWave: 'square',
    bass: 'roots',
    drums: { kick: [0, 8], snare: [4, 12], hat: [2, 6, 10, 14] },
    pad: false,
  },
  {
    name: 'Mall Rat 2003',
    bpm: 122,
    chords: [[65, 69, 72], [67, 71, 74], [64, 67, 71], [69, 72, 76]],
    lead: [
      [72, _, 74, _, 76, _, 74, 72, _, _, 69, _, 72, _, _, _],
      [74, _, 76, _, 79, _, 76, 74, _, _, 71, _, 74, _, _, _],
      [76, _, 74, _, 72, _, 71, _, 72, _, 74, _, 71, _, 67, _],
      [69, _, 72, _, 76, _, 79, _, 76, _, 74, _, 72, _, _, _],
    ],
    leadWave: 'square',
    bass: 'eighths',
    drums: { kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14] },
    pad: false,
  },
  {
    name: 'Lagos Pixel',
    bpm: 104,
    chords: [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]],
    lead: [
      [76, _, _, 74, _, 72, _, 69, _, _, 72, _, 74, _, _, _],
      [72, _, _, 69, _, 67, _, 69, _, _, 72, _, 69, _, _, _],
      [76, _, _, 79, _, 76, _, 74, _, _, 72, _, 74, _, 76, _],
      [74, _, _, 72, _, 69, _, 67, _, _, 69, _, _, _, _, _],
    ],
    leadWave: 'triangle',
    bass: 'logdrum',
    drums: { kick: [0, 7, 10], rim: [4, 12], shaker: 'all' },
    pad: false,
  },
  {
    name: 'Cozy Room',
    bpm: 78,
    chords: [[62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71], [57, 61, 64, 67]],
    lead: [
      [_, _, 76, _, _, _, 74, _, _, _, 72, _, _, _, _, _],
      [_, _, 74, _, _, _, 71, _, _, _, 69, _, _, _, _, _],
      [_, _, 72, _, _, _, 76, _, _, _, 79, _, _, _, 76, _],
      [_, _, 73, _, _, _, 76, _, _, _, 73, _, _, _, _, _],
    ],
    leadWave: 'sine',
    bass: 'roots',
    drums: { kick: [0, 10], snare: [4, 12], hat: [2, 6, 10, 14], soft: true },
    pad: true,
  },
  {
    name: 'Amapiano Sunset',
    bpm: 112,
    chords: [[57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71]],
    lead: [
      [76, _, _, 72, _, _, 74, _, _, _, 72, _, 69, _, _, _],
      [77, _, _, 74, _, _, 72, _, _, _, 69, _, 72, _, _, _],
      [74, _, _, 71, _, _, 67, _, _, _, 71, _, 74, _, _, _],
      [72, _, _, 76, _, _, 79, _, _, _, 76, _, _, _, _, _],
    ],
    leadWave: 'triangle',
    bass: 'logdrum',
    drums: { kick: [0, 8], rim: [6, 14], shaker: 'all' },
    pad: true,
  },
  {
    name: 'Hyperpop Heart',
    bpm: 150,
    chords: [[72, 76, 79], [71, 74, 79], [69, 72, 76], [65, 69, 72]],
    lead: [
      [84, _, 83, _, 79, _, 76, _, 79, _, 83, _, 84, _, 86, _],
      [83, _, 79, _, 74, _, 79, _, 83, _, 86, _, 83, _, _, _],
      [81, _, 79, _, 76, _, 72, _, 76, _, 79, _, 81, _, 84, _],
      [77, _, 81, _, 84, _, 81, _, 77, _, 76, _, 77, _, 79, _],
    ],
    leadWave: 'square',
    bass: 'eighths',
    drums: { kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14] },
    pad: false,
  },
  {
    name: 'Catwalk Drill',
    bpm: 140,
    chords: [[60, 63, 67], [56, 60, 63], [63, 67, 70], [58, 62, 65]],
    lead: [
      [_, _, 75, _, _, _, 74, _, _, _, 72, _, _, _, _, _],
      [_, _, 72, _, _, _, 71, _, _, _, 68, _, _, _, _, _],
      [_, _, 75, _, _, _, 79, _, _, _, 77, _, _, _, 75, _],
      [_, _, 74, _, _, _, 70, _, _, _, _, _, _, _, _, _],
    ],
    leadWave: 'triangle',
    bass: 'roots',
    drums: { kick: [0, 7, 10], snare: [8], hat: [0, 2, 4, 5, 6, 8, 10, 12, 13, 14] },
    pad: true,
  },
  {
    name: 'Disco 2049',
    bpm: 118,
    chords: [[62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71], [57, 61, 64, 67]],
    lead: [
      [74, _, 77, _, 81, _, _, 79, _, 77, _, 74, _, _, _, _],
      [71, _, 74, _, 79, _, _, 77, _, 74, _, 71, _, _, _, _],
      [72, _, 76, _, 79, _, _, 83, _, 81, _, 79, _, 76, _, _],
      [73, _, 76, _, 79, _, _, 76, _, 73, _, 69, _, _, _, _],
    ],
    leadWave: 'square',
    bass: 'eighths',
    drums: { kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14] },
    pad: false,
  },
];

let ctx = null;
let master = null;
let noise = null;
let timer = null;
let step = 0;
let nextTime = 0;
let current = 0;
let playing = false;

const KEY = 'dresup.music.v1';
export function loadSettings() {
  try {
    return { on: true, track: 0, volume: 0.6, ...(JSON.parse(localStorage.getItem(KEY)) || {}) };
  } catch {
    return { on: true, track: 0, volume: 0.6 };
  }
}
export function saveSettings(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ }
}

function ensure() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = 0.12 * loadSettings().volume;
  master.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

function tone(freq, t, dur, { type = 'square', vol = 0.3, cutoff = 2400, attack = 0.005 } = {}) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  f.type = 'lowpass';
  f.frequency.value = cutoff;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f).connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}
function logDrum(freq, t) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq * 1.6, t);
  o.frequency.exponentialRampToValueAtTime(freq, t + 0.07);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.7, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.4);
}
function kick(t, vol = 0.9) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(130, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.24);
}
function hiss(t, { hp = 6000, dur = 0.05, vol = 0.15, bp = false } = {}) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = bp ? 'bandpass' : 'highpass';
  f.frequency.value = hp;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
  src.stop(t + dur + 0.01);
}

function playStep(tr, s, t) {
  const bar = Math.floor(s / 16) % 4;
  const i = s % 16;
  const chord = tr.chords[bar];
  const stepDur = 60 / tr.bpm / 4;
  // lead
  if (tr.lead === 'arp') {
    if (i % 2 === 0) {
      const order = [0, 1, 2, 3, 2, 1, 2, 3];
      tone(midi(chord[order[(i / 2) % 8] % chord.length] + 12), t, stepDur * 1.8, { type: tr.leadWave, vol: 0.16, cutoff: 1800 });
    }
  } else {
    const n = tr.lead[bar][i];
    if (n != null) tone(midi(n), t, stepDur * 2.4, { type: tr.leadWave, vol: tr.leadWave === 'sine' ? 0.28 : 0.16, cutoff: 2200 });
  }
  // bass
  const root = chord[0] - 24;
  if (tr.bass === 'roots' && (i === 0 || i === 8)) tone(midi(root), t, stepDur * 6, { type: 'triangle', vol: 0.5, cutoff: 600 });
  if (tr.bass === 'eighths' && i % 2 === 0) tone(midi(root + (i === 6 || i === 14 ? 7 : 0)), t, stepDur * 1.6, { type: 'triangle', vol: 0.45, cutoff: 700 });
  if (tr.bass === 'logdrum' && [0, 3, 6, 10, 13].includes(i)) logDrum(midi(root + (i === 6 ? 7 : i === 13 ? 12 : 0) + 12), t);
  // pad
  if (tr.pad && i === 0) chord.forEach((m) => tone(midi(m), t, stepDur * 15, { type: 'sine', vol: 0.06, attack: 0.3, cutoff: 1200 }));
  // drums
  const dr = tr.drums;
  const soft = dr.soft ? 0.5 : 1;
  if (dr.kick?.includes(i)) kick(t, 0.9 * soft);
  if (dr.snare?.includes(i)) { hiss(t, { hp: 1500, dur: 0.12, vol: 0.22 * soft }); tone(190, t, 0.08, { type: 'triangle', vol: 0.15 * soft }); }
  if (dr.hat?.includes(i)) hiss(t, { hp: 7500, dur: 0.035, vol: 0.09 * soft });
  if (dr.rim?.includes(i)) tone(820, t, 0.04, { type: 'square', vol: 0.12, cutoff: 3000 });
  if (dr.shaker === 'all') hiss(t, { hp: 5200, dur: 0.04, vol: i % 2 ? 0.05 : 0.09, bp: true });
}

function schedule() {
  const tr = TRACKS[current];
  const stepDur = 60 / tr.bpm / 4;
  while (nextTime < ctx.currentTime + 0.12) {
    playStep(tr, step, nextTime);
    step = (step + 1) % 64;
    nextTime += stepDur;
  }
}

export function play(track = loadSettings().track) {
  ensure();
  if (ctx.state === 'suspended') ctx.resume();
  current = track % TRACKS.length;
  if (playing) return;
  playing = true;
  step = 0;
  nextTime = ctx.currentTime + 0.05;
  timer = setInterval(schedule, 25);
}
export function stop() {
  playing = false;
  clearInterval(timer);
}
export function isPlaying() {
  return playing;
}
export function setTrack(i) {
  current = i % TRACKS.length;
  step = 0;
}
export function setVolume(v) {
  if (master) master.gain.value = 0.12 * v;
}

/* ───── Runway Rhythm: play one song from the top, on a clock the game can read ───── */
// The game needs to know exactly when each beat is heard, so it uses the same audio clock.
export function startSong(track) {
  ensure();
  if (ctx.state === 'suspended') ctx.resume();
  clearInterval(timer);
  current = track % TRACKS.length;
  step = 0;
  nextTime = ctx.currentTime + 1.2; // a short breath before the first beat
  playing = true;
  timer = setInterval(schedule, 25);
  return nextTime;
}
/** Seconds on the audio clock, shifted for the speaker's delay (what you actually hear). */
export function songClock() {
  if (!ctx) return 0;
  return ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0);
}
/** Stop the song and go back to the background music (if it's switched on). */
export function endSong() {
  stop();
  const s = loadSettings();
  if (s.on) play(s.track);
}

// Start music on the first tap (browsers block sound until you touch the screen),
// and pause it when the app goes to the background.
export function initMusic() {
  const kick0 = () => {
    if (loadSettings().on && !playing) play();
    window.removeEventListener('pointerdown', kick0);
  };
  window.addEventListener('pointerdown', kick0);
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (playing) ctx.resume();
  });
}

// One place to change music settings so the tray button and the Display window stay in sync.
const listeners = new Set();
export function subscribeMusic(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function applySettings(s) {
  saveSettings(s);
  setVolume(s.volume);
  if (s.on) {
    if (playing) setTrack(s.track);
    else play(s.track);
  } else stop();
  listeners.forEach((fn) => fn(s));
}
