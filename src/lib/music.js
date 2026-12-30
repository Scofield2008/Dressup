// Original background music, synthesised live with Web Audio (no audio files, no copyrighted songs).
// Each track = 4 bars × 16 steps of lead / bass / drums, looped.

const midi = (m) => 440 * 2 ** ((m - 69) / 12);
const _ = null;

export const TRACKS = [
  {
    name: 'Desktop Dreams',
    blurb: 'Dreamy synthwave: glassy bells, big echo.',
    voice: 'bell', bassVoice: 'sub', kit: 'gated', echo: 0.45, verb: 0.5, padVoice: 'warm',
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
    blurb: 'Y2K mall pop: bright chip lead, claps and cowbell.',
    voice: 'chip', bassVoice: 'pluck', kit: 'pop', echo: 0.15, verb: 0.15, extras: ['clap', 'cowbell', 'openhat'],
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
    blurb: 'Afrobeats: marimba, log drum, congas and shaker.',
    voice: 'marimba', bassVoice: 'logdrum', kit: 'afro', echo: 0.2, verb: 0.25, extras: ['conga'],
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
    blurb: 'Lo-fi: warm keys, swung drums and vinyl crackle.',
    voice: 'keys', bassVoice: 'walk', kit: 'lofi', echo: 0.12, verb: 0.35, swing: 0.1, extras: ['vinyl'], padVoice: 'keys',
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
    blurb: 'Amapiano: deep log drum, piano stabs and a breathy flute.',
    voice: 'flute', bassVoice: 'logdrum', kit: 'afro', echo: 0.3, verb: 0.4, extras: ['stabs', 'conga'], padVoice: 'warm',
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
    blurb: 'Hyperpop: supersaw lead, distorted 808 and hat rolls.',
    voice: 'supersaw', bassVoice: '808', kit: 'trap', echo: 0.2, verb: 0.2, extras: ['rolls', 'clap'],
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
    blurb: 'Drill: sliding 808, triplet hats and a dark choir.',
    voice: 'choir', bassVoice: 'slide', kit: 'drill', echo: 0.25, verb: 0.45, extras: ['rolls'], padVoice: 'choir',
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
    blurb: 'Space disco: octave bass, strings that pump and funky stabs.',
    voice: 'saw', bassVoice: 'disco', kit: 'disco', echo: 0.25, verb: 0.3, extras: ['clap', 'openhat', 'stabs'], padVoice: 'strings', pump: true,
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
let compOut = null; // the mix before the volume knob, for recording clips
let bus = null; // everything goes through here, then a gentle compressor
let fxEcho = null;
let fxVerb = null;
let echoSend = null;
let verbSend = null;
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
  master.gain.value = 0.14 * loadSettings().volume;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 3; comp.attack.value = 0.005; comp.release.value = 0.2;
  bus = ctx.createGain();
  bus.connect(comp).connect(master).connect(ctx.destination);
  compOut = comp;
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // echo (tempo-synced in applyTrack) and a small room reverb made from decaying noise
  fxEcho = ctx.createDelay(1.5);
  const fb = ctx.createGain(); fb.gain.value = 0.38;
  const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2600;
  fxEcho.connect(tone).connect(fb).connect(fxEcho);
  tone.connect(bus);
  echoSend = ctx.createGain(); echoSend.connect(fxEcho);
  fxVerb = ctx.createConvolver();
  const len = Math.floor(ctx.sampleRate * 1.9);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const ch = ir.getChannelData(c); for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6; }
  fxVerb.buffer = ir;
  verbSend = ctx.createGain(); verbSend.connect(fxVerb).connect(bus);
  applyTrack();
}
function applyTrack() {
  if (!ctx) return;
  const tr = TRACKS[current];
  const now = ctx.currentTime;
  fxEcho.delayTime.setValueAtTime((60 / tr.bpm / 4) * 3, now);
  echoSend.gain.setTargetAtTime(tr.echo ?? 0.2, now, 0.05);
  verbSend.gain.setTargetAtTime(tr.verb ?? 0.2, now, 0.05);
}

// ── instruments ──
const cents = (f, c) => f * 2 ** (c / 1200);
function env(g, t, { attack = 0.005, peak = 0.3, dur = 0.3, sustain = 0 }) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  if (sustain) g.gain.setTargetAtTime(peak * sustain, t + attack, dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + dur);
}
function oscs(list, t, end, out) {
  list.forEach(([type, freq, vol = 1, det = 0]) => {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.detune.value = det;
    const g = ctx.createGain(); g.gain.value = vol;
    o.connect(g).connect(out); o.start(t); o.stop(end);
    out._o = (out._o || []).concat(o);
  });
}
function vibrato(out, t, rate, depth) {
  const l = ctx.createOscillator(); const lg = ctx.createGain();
  l.frequency.value = rate; lg.gain.value = depth;
  l.connect(lg); (out._o || []).forEach((o) => lg.connect(o.detune));
  l.start(t); return l;
}
function send(node, fx = 1) {
  node.connect(bus);
  if (fx) { const a = ctx.createGain(); a.gain.value = fx; node.connect(a); a.connect(echoSend); a.connect(verbSend); }
}
/** One melody/chord note in the track's own sound. */
function voice(kind, freq, t, dur, vol = 0.2, fx = 1) {
  const f = ctx.createBiquadFilter(); f.type = 'lowpass';
  const g = ctx.createGain();
  const end = t + dur + 0.6;
  f.connect(g); send(g, fx);
  switch (kind) {
    case 'bell': // glassy FM-ish bell
      f.frequency.value = 6000;
      oscs([['sine', freq, 1], ['sine', freq * 2.01, 0.35], ['sine', freq * 3.99, 0.12]], t, end, f);
      env(g, t, { attack: 0.003, peak: vol * 1.2, dur: dur * 2.2 });
      break;
    case 'chip': // bright square with a wobble after it starts
      f.frequency.value = 3600;
      oscs([['square', freq, 0.8], ['square', freq * 2, 0.15]], t, end, f);
      vibrato(f, t + 0.08, 6, 18).stop(end);
      env(g, t, { attack: 0.004, peak: vol * 0.9, dur, sustain: 0.6 });
      break;
    case 'marimba':
      f.frequency.value = 4200;
      oscs([['sine', freq, 1], ['sine', freq * 4, 0.25], ['triangle', freq * 10, 0.04]], t, t + 0.6, f);
      env(g, t, { attack: 0.002, peak: vol * 1.6, dur: 0.28 });
      break;
    case 'keys': { // warm electric piano with a little tremolo
      f.frequency.value = 1800;
      oscs([['triangle', freq, 1], ['sine', freq * 2, 0.3, 4], ['sine', freq, 0.5, -6]], t, end, f);
      env(g, t, { attack: 0.006, peak: vol * 1.4, dur: dur * 1.8, sustain: 0.5 });
      break;
    }
    case 'flute': { // breathy sine with vibrato
      f.frequency.value = 3000;
      oscs([['sine', freq, 1], ['triangle', freq * 2, 0.08]], t, end, f);
      vibrato(f, t + 0.12, 5, 14).stop(end);
      env(g, t, { attack: 0.05, peak: vol * 1.5, dur: dur * 1.3, sustain: 0.8 });
      hiss(t, { hp: freq * 2, dur: 0.07, vol: vol * 0.25, bp: true, fx: 0.5 });
      break;
    }
    case 'supersaw': // wide detuned saws, pitch drops in like hyperpop
      f.frequency.setValueAtTime(7000, t); f.frequency.exponentialRampToValueAtTime(2600, t + dur);
      oscs([['sawtooth', freq, 0.5, -16], ['sawtooth', freq, 0.5, 0], ['sawtooth', freq, 0.5, 15], ['square', freq / 2, 0.2]], t, end, f);
      (f._o || []).forEach((o) => { o.frequency.setValueAtTime(freq * 1.06, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.05); });
      env(g, t, { attack: 0.004, peak: vol * 0.75, dur, sustain: 0.7 });
      break;
    case 'choir': // slow, dark "ooh"
      f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.8;
      oscs([['sawtooth', freq, 0.6, -9], ['sawtooth', freq, 0.6, 8], ['triangle', freq / 2, 0.4]], t, end, f);
      env(g, t, { attack: 0.09, peak: vol * 1.6, dur: dur * 1.6, sustain: 0.8 });
      break;
    case 'saw': // disco synth lead
      f.frequency.setValueAtTime(5200, t); f.frequency.exponentialRampToValueAtTime(1500, t + dur);
      oscs([['sawtooth', freq, 0.6, -7], ['sawtooth', freq, 0.6, 7]], t, end, f);
      vibrato(f, t + 0.15, 5.5, 10).stop(end);
      env(g, t, { attack: 0.006, peak: vol * 0.8, dur, sustain: 0.6 });
      break;
    case 'strings': // soft string pad
      f.frequency.value = 2200;
      oscs([['sawtooth', freq, 0.4, -12], ['sawtooth', freq, 0.4, 11]], t, end, f);
      env(g, t, { attack: 0.18, peak: vol, dur, sustain: 0.9 });
      break;
    case 'warm': // round pad
      f.frequency.value = 1100;
      oscs([['triangle', freq, 1, -5], ['sine', freq, 0.8, 6]], t, end, f);
      env(g, t, { attack: 0.35, peak: vol, dur, sustain: 0.9 });
      break;
    case 'stab': // short chord hit
      f.frequency.setValueAtTime(3800, t); f.frequency.exponentialRampToValueAtTime(700, t + 0.15);
      oscs([['sawtooth', freq, 0.5], ['square', freq, 0.25, 7]], t, t + 0.35, f);
      env(g, t, { attack: 0.003, peak: vol, dur: 0.16 });
      break;
    default: // plain tone
      f.frequency.value = 2400;
      oscs([[kind === 'sine' ? 'sine' : 'triangle', freq, 1]], t, end, f);
      env(g, t, { attack: 0.005, peak: vol, dur });
  }
}

// ── bass ──
const shaper = (() => { let c = null; return () => { if (c) return c; c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = (i / 1023) * 2 - 1; c[i] = Math.tanh(x * 3.2); } return c; }; })();
function bassNote(kind, freq, t, dur, glideTo) {
  const g = ctx.createGain(); const f = ctx.createBiquadFilter(); f.type = 'lowpass';
  const end = t + dur + 0.1;
  f.connect(g); send(g, 0);
  if (kind === 'logdrum') {
    f.frequency.value = 900;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(freq * 1.7, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.06);
    const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 2, t);
    const g2 = ctx.createGain(); g2.gain.value = 0.25;
    o.connect(f); o2.connect(g2).connect(f); o.start(t); o2.start(t); o.stop(t + 0.5); o2.stop(t + 0.5);
    env(g, t, { attack: 0.006, peak: 0.75, dur: 0.42 });
    return;
  }
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(freq, t);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur * 0.8);
  if (kind === '808' || kind === 'slide') {
    o.type = 'sine';
    const ws = ctx.createWaveShaper(); ws.curve = shaper();
    o.connect(ws).connect(f); f.frequency.value = kind === '808' ? 2400 : 900;
    env(g, t, { attack: 0.004, peak: 0.55, dur: dur * 1.1, sustain: 0.7 });
  } else if (kind === 'pluck' || kind === 'disco') {
    o.type = kind === 'disco' ? 'sawtooth' : 'square';
    f.frequency.setValueAtTime(kind === 'disco' ? 1600 : 1200, t); f.frequency.exponentialRampToValueAtTime(220, t + 0.18); f.Q.value = 4;
    o.connect(f);
    env(g, t, { attack: 0.003, peak: 0.42, dur: Math.min(dur, 0.25) });
  } else if (kind === 'walk') {
    o.type = 'triangle'; f.frequency.value = 700; o.connect(f);
    env(g, t, { attack: 0.01, peak: 0.5, dur: dur * 0.9 });
  } else { // 'sub'
    o.type = 'sine'; f.frequency.value = 500; o.connect(f);
    const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 2, t);
    const g2 = ctx.createGain(); g2.gain.value = 0.15; o2.connect(g2).connect(f); o2.start(t); o2.stop(end);
    env(g, t, { attack: 0.01, peak: 0.55, dur, sustain: 0.6 });
  }
  o.start(t); o.stop(end);
}

// ── drums ──
function kick(t, vol = 0.9, boom = false) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(boom ? 110 : 150, t);
  o.frequency.exponentialRampToValueAtTime(boom ? 38 : 48, t + (boom ? 0.3 : 0.12));
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + (boom ? 0.7 : 0.22));
  o.connect(g); send(g, 0);
  o.start(t);
  o.stop(t + (boom ? 0.75 : 0.25));
  hiss(t, { hp: 3000, dur: 0.01, vol: vol * 0.12, fx: 0 }); // click
}
function hiss(t, { hp = 6000, dur = 0.05, vol = 0.15, bp = false, fx = 0.2 } = {}) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = 0.8 + Math.random() * 0.4;
  const f = ctx.createBiquadFilter();
  f.type = bp ? 'bandpass' : 'highpass';
  f.frequency.value = hp;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g); send(g, fx);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.01);
}
function snare(t, vol, kind) {
  if (kind === 'lofi') { hiss(t, { hp: 1800, dur: 0.09, vol: vol * 0.6, bp: true, fx: 0.4 }); voice('tri', 200, t, 0.06, vol * 0.4, 0); return; }
  if (kind === 'gated') { hiss(t, { hp: 1200, dur: 0.22, vol: vol * 0.9, fx: 1.4 }); voice('tri', 180, t, 0.08, vol * 0.5, 0); return; }
  hiss(t, { hp: 1500, dur: 0.13, vol: vol * 0.9, fx: 0.4 });
  voice('tri', 190, t, 0.07, vol * 0.55, 0);
}
function clap(t, vol = 0.22) {
  [0, 0.011, 0.023].forEach((d, k) => hiss(t + d, { hp: 1300, dur: k === 2 ? 0.14 : 0.02, vol, bp: true, fx: 0.6 }));
}
function conga(t, high) {
  const o = ctx.createOscillator(); const g = ctx.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(high ? 330 : 220, t); o.frequency.exponentialRampToValueAtTime(high ? 290 : 190, t + 0.1);
  env(g, t, { attack: 0.002, peak: 0.28, dur: 0.18 }); o.connect(g); send(g, 0.3); o.start(t); o.stop(t + 0.25);
}
function cowbell(t) {
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 800; f.Q.value = 2;
  const g = ctx.createGain(); f.connect(g); send(g, 0.3);
  oscs([['square', 540, 0.6], ['square', 800, 0.6]], t, t + 0.3, f);
  env(g, t, { attack: 0.002, peak: 0.12, dur: 0.22 });
}

const KITS = {
  // kick style, snare style, hat brightness
  gated: { boom: false, snare: 'gated', hat: 8500, soft: 0.8 },
  pop: { boom: false, snare: 'pop', hat: 9000, soft: 1 },
  afro: { boom: false, snare: 'pop', hat: 7000, soft: 0.8 },
  lofi: { boom: false, snare: 'lofi', hat: 5200, soft: 0.6 },
  trap: { boom: true, snare: 'pop', hat: 9500, soft: 1 },
  drill: { boom: true, snare: 'pop', hat: 9000, soft: 0.9 },
  disco: { boom: false, snare: 'pop', hat: 8000, soft: 1 },
};

function playStep(tr, s, t0) {
  const bar = Math.floor(s / 16) % 8; // 8 bars: A (0–3) and B (4–7)
  const i = s % 16;
  const B = bar >= 4;
  const chord = tr.chords[bar % 4];
  const stepDur = 60 / tr.bpm / 4;
  const t = t0 + (i % 2 ? (tr.swing || 0) * stepDur : 0);
  const ex = new Set(tr.extras || []);
  const kit = KITS[tr.kit] || KITS.pop;
  const v = tr.voice || tr.leadWave;
  // lead
  if (tr.lead === 'arp') {
    if (i % 2 === 0) {
      const order = B ? [3, 2, 1, 2, 0, 1, 2, 3] : [0, 1, 2, 3, 2, 1, 2, 3];
      voice(v, midi(chord[order[(i / 2) % 8] % chord.length] + 12 + (B && i >= 8 ? 12 : 0)), t, stepDur * 1.8, 0.16);
    }
  } else {
    const n = tr.lead[bar % 4][i];
    if (n != null) {
      voice(v, midi(n), t, stepDur * 2.4, 0.17);
      // second half: a harmony a sixth below, so the loop doesn't feel like it's repeating
      if (B) voice(v, midi(n - 9), t, stepDur * 2.4, 0.07, 0.6);
    }
  }
  // pad / chords
  const pv = tr.padVoice || (tr.pad ? 'warm' : null);
  if (pv) {
    if (tr.pump && i % 4 === 0) chord.forEach((m) => voice(pv, midi(m), t, stepDur * 3.4, 0.045, 0.5)); // pumps with the kick
    else if (!tr.pump && i === 0) chord.forEach((m) => voice(pv, midi(m), t, stepDur * 15, pv === 'keys' ? 0.07 : 0.05, 0.6));
  }
  if (ex.has('stabs') && (B || tr.kit === 'disco') && [3, 6, 11, 14].includes(i)) chord.slice(0, 3).forEach((m) => voice('stab', midi(m), t, 0.12, 0.05, 0.4));
  // bass
  const root = chord[0] - 24;
  const bv = tr.bassVoice || 'sub';
  if (tr.bass === 'logdrum' || bv === 'logdrum') {
    const pat = B ? [0, 3, 6, 9, 10, 13] : [0, 3, 6, 10, 13];
    if (pat.includes(i)) bassNote('logdrum', midi(root + (i === 6 ? 7 : i === 13 ? 12 : i === 9 ? 5 : 0) + 12), t, 0.4);
  } else if (bv === 'disco') {
    if (i % 2 === 0) bassNote('disco', midi(root + (i % 4 === 2 ? 12 : 0)), t, stepDur * 1.6);
  } else if (bv === 'slide') {
    const pat = { 0: 0, 3: 0, 6: 7, 10: 3, 11: 3, 14: -2 };
    if (pat[i] != null) bassNote('slide', midi(root + pat[i]), t, stepDur * 2.8, i === 6 ? midi(root + 3) : null);
  } else if (bv === '808') {
    if ([0, 3, 8, 11, 14].includes(i)) bassNote('808', midi(root + (i === 14 ? 7 : 0)), t, stepDur * 2.6, i === 11 ? midi(root - 5) : null);
  } else if (bv === 'walk') {
    const steps = [0, 4, 7, 9];
    if (i % 4 === 0) bassNote('walk', midi(root + steps[i / 4]), t, stepDur * 3.6);
  } else if (tr.bass === 'eighths') {
    if (i % 2 === 0) bassNote(bv, midi(root + (i === 6 || i === 14 ? 7 : 0)), t, stepDur * 1.6);
  } else if (i === 0 || i === 8 || (B && i === 14)) bassNote(bv, midi(root), t, stepDur * 6);
  // drums
  const dr = tr.drums;
  const soft = (dr.soft ? 0.5 : 1) * kit.soft;
  const fill = bar === 7 && i >= 12;
  if (dr.kick?.includes(i)) kick(t, 0.9 * soft, kit.boom);
  if (dr.snare?.includes(i) && !ex.has('clap')) snare(t, 0.24 * soft, kit.snare);
  if (dr.snare?.includes(i) && ex.has('clap')) { clap(t, 0.2 * soft); if (kit.snare !== 'pop') snare(t, 0.12 * soft, kit.snare); }
  if (fill && !dr.snare?.includes(i)) snare(t, 0.12 * soft, kit.snare);
  if (dr.hat?.includes(i)) hiss(t, { hp: kit.hat, dur: 0.035, vol: 0.08 * soft });
  if (ex.has('openhat') && i % 4 === 2) hiss(t, { hp: 7000, dur: 0.16, vol: 0.06 * soft, fx: 0.3 });
  if (ex.has('rolls') && (i === 7 || i === 15) && (B || bar % 2 === 1)) for (let k = 1; k < (tr.kit === 'drill' ? 3 : 4); k++) hiss(t + (stepDur * k) / (tr.kit === 'drill' ? 3 : 4), { hp: kit.hat, dur: 0.02, vol: 0.05 });
  if (dr.rim?.includes(i)) voice('tri', 820, t, 0.03, 0.1, 0.2);
  if (dr.shaker === 'all') hiss(t, { hp: 5200, dur: 0.04, vol: i % 2 ? 0.045 : 0.08, bp: true, fx: 0 });
  if (ex.has('conga') && [2, 5, 7, 11, 15].includes(i)) conga(t, i === 7 || i === 15);
  if (ex.has('cowbell') && B && (i === 2 || i === 10)) cowbell(t);
  if (ex.has('vinyl') && i % 4 === 0) for (let k = 0; k < 3; k++) hiss(t + Math.random() * stepDur * 4, { hp: 2500 + Math.random() * 4000, dur: 0.008, vol: 0.03, fx: 0 });
}

function schedule() {
  const tr = TRACKS[current];
  const stepDur = 60 / tr.bpm / 4;
  while (nextTime < ctx.currentTime + 0.12) {
    playStep(tr, step, nextTime);
    step = (step + 1) % 128;
    nextTime += stepDur;
  }
}
// iPhone: Web Audio is muted by the ringer switch unless the page says it's playing music.
// Only while music the person turned on is playing; back to normal when it stops.
function audioSession(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch { /* older Safari */ } }
export function play(track = loadSettings().track) {
  ensure();
  audioSession('playback');
  if (ctx.state === 'suspended') ctx.resume();
  current = track % TRACKS.length;
  applyTrack();
  if (playing) return;
  playing = true;
  step = 0;
  nextTime = ctx.currentTime + 0.05;
  timer = setInterval(schedule, 25);
}
export function stop() {
  audioSession('auto');
  playing = false;
  clearInterval(timer);
}
export function isPlaying() {
  return playing;
}
export function setTrack(i) {
  current = i % TRACKS.length;
  step = 0;
  applyTrack();
}
export function setVolume(v) {
  if (master) master.gain.value = 0.14 * v;
}

/* ───── Runway Rhythm: play one song from the top, on a clock the game can read ───── */
// The game needs to know exactly when each beat is heard, so it uses the same audio clock.
export function startSong(track, lead = 1.2) {
  ensure();
  audioSession('playback');
  if (ctx.state === 'suspended') ctx.resume();
  clearInterval(timer);
  current = track % TRACKS.length;
  applyTrack();
  step = 0;
  nextTime = ctx.currentTime + lead; // a short breath before the first beat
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

/** For video clips: the music as a MediaStream at a fixed level (whatever the volume knob says). */
export function recordTap() {
  ensure();
  if (ctx.state === 'suspended') ctx.resume();
  const dest = ctx.createMediaStreamDestination();
  const g = ctx.createGain();
  g.gain.value = 0.5;
  compOut.connect(g).connect(dest);
  return { stream: dest.stream, stop: () => { try { compOut.disconnect(g); g.disconnect(); } catch { /* already gone */ } } };
}
