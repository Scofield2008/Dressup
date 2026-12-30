// Coins, daily quests and the Mall, on the app side. The database decides what everything pays
// and costs (see "coins, the Mall and rooms" in supabase/setup.sql); this file only asks it,
// then tells the rest of the app through two window events, so any screen can earn or report
// quest progress without passing props around:
//   'dresup:coins'  { coins, amount, why }   the balance changed
//   'dresup:quest'  { type, data }           something quest-worthy happened
import { db } from './db.js';

export const COIN = '¢';
const WHY = { party: 'a party', job: 'a styling job', runway: 'Runway Rhythm', rival: 'beating Roxy', quiz: 'Style DNA', walk: 'Red Carpet walk', rush: 'Style Rush', post: 'posting', battle: 'battle win', vote: 'voting', quest: 'quest', daily: 'daily bonus' };

/** Earn coins for an activity. Never throws: earning is a bonus, not part of the action. */
export async function earn(src, ref = null, score = 0) {
  try {
    const r = await db.earn(src, ref, score);
    window.dispatchEvent(new CustomEvent('dresup:coins', { detail: { coins: r.coins, amount: r.amount, why: WHY[src] || src } }));
    return r;
  } catch {
    return null;
  }
}

/** Tell the quest tracker something happened. */
export function questEvent(type, data = {}) {
  window.dispatchEvent(new CustomEvent('dresup:quest', { detail: { type, data } }));
}

/* ───── daily quests: 3 a day, picked from the pool by your id and the date ───── */
const DRAMA = new Set(['strike', 'menace', 'objection', 'spine', 'summon', 'leanback', 'finalform', 'spotlight']);
export const QUESTS = [
  { id: 'walk-carpet', text: 'Walk the Red Carpet', on: 'walk', app: 'carpet' },
  { id: 'post-fit', text: 'Post a fit to DressUp Net', on: 'post', app: 'feed', social: true },
  { id: 'rush-70', text: 'Score 70+ in Style Rush', on: 'rush', test: (d) => d.score >= 70, app: 'rush' },
  { id: 'vote-battle', text: 'Vote in a Fit Battle', on: 'vote', app: 'battle', social: true },
  { id: 'wear-pink', text: 'Wear something pink', on: 'wear', test: (d) => d.wearing.some((i) => /pink|rose|magenta|fuchsia/.test(i.colorName || '')), app: 'dress' },
  { id: 'wear-6', text: 'Wear 6 or more pieces at once', on: 'wear', test: (d) => d.wearing.length >= 6, app: 'dress' },
  { id: 'wear-look', text: 'Wear a look from Icon Collections', on: 'look', app: 'icons' },
  { id: 'open-box', text: 'Open the Mystery Box', on: 'box', app: 'mystery' },
  { id: 'style-friend', text: 'Style a friend', on: 'suggest', app: 'friends', social: true },
  { id: 'react-3', text: 'React to 3 posts', on: 'react', count: 3, app: 'feed', social: true },
  { id: 'send-dm', text: 'Send a friend a message', on: 'dm', app: 'messenger', social: true },
  { id: 'save-fit', text: 'Save a fit', on: 'save', app: 'dress' },
  { id: 'decorate', text: 'Decorate your room', on: 'room', app: 'room' },
  { id: 'drama-pose', text: 'Strike a dramatic pose', on: 'emote', test: (d) => DRAMA.has(d.id), app: 'dress' },
  { id: 'runway-70', text: 'Score 70+ in Runway Rhythm', on: 'runway', test: (d) => d.score >= 70, app: 'runway' },
  { id: 'beat-roxy', text: 'Beat Roxy Rivet in a showdown', on: 'rival', app: 'rival' },
];
export const QUEST_COINS = 25;
export const questDay = (d = new Date()) => d.toISOString().slice(0, 10); // the database's day (UTC)

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}
export function todaysQuests(uid, { social = true, day = questDay() } = {}) {
  const pool = QUESTS.filter((q) => social || !q.social);
  return [...pool].sort((a, b) => hash(`${uid}${day}${a.id}`) - hash(`${uid}${day}${b.id}`)).slice(0, 3);
}

const key = (uid, day) => `dresup.quests.${uid}.${day}`;
export function questProgress(uid, day = questDay()) {
  try { return JSON.parse(localStorage.getItem(key(uid, day))) || { n: {}, claimed: [] }; } catch { return { n: {}, claimed: [] }; }
}
function saveProgress(uid, p, day = questDay()) {
  try { localStorage.setItem(key(uid, day), JSON.stringify(p)); } catch { /* ignore */ }
}
/** Record an event; returns the quests it just finished. */
export function trackQuest(uid, quests, { type, data }) {
  const p = questProgress(uid);
  const done = [];
  for (const q of quests) {
    if (q.on !== type || (q.test && !q.test(data))) continue;
    const before = p.n[q.id] || 0;
    if (before >= (q.count || 1)) continue;
    p.n[q.id] = before + 1;
    if (p.n[q.id] >= (q.count || 1)) done.push(q);
  }
  saveProgress(uid, p);
  return done;
}
export async function claimQuest(uid, q) {
  const r = await db.earn('quest', q.id);
  const p = questProgress(uid);
  if (!p.claimed.includes(q.id)) p.claimed.push(q.id);
  saveProgress(uid, p);
  window.dispatchEvent(new CustomEvent('dresup:coins', { detail: { coins: r.coins, amount: r.amount, why: 'quest' } }));
  return r;
}

/* ───── the Mall ───── */
export const BOUTIQUES = [
  { id: 'lumiere', name: 'Maison Lumière', blurb: 'Parisian couture: pearls, bouclé and satin. Quiet, expensive, perfect.', color: '#f2e3e8', ink: '#5a3a46' },
  { id: 'oyin', name: 'Atelier Oyin', blurb: 'Lagos luxury: hand-woven aso-oke, lace and beads for every owambe.', color: '#f6e2a8', ink: '#6b4a12' },
  { id: 'kiki', name: 'NEON KIKI', blurb: 'Harajuku-born Y2K: holographic, pixelated and very, very pink.', color: '#e7dcff', ink: '#5a3aa8' },
  { id: 'velour', name: 'House of Velour', blurb: '70s glam: velvet suits, paisley silk and disco gold.', color: '#f3d2dc', ink: '#7a1f3d' },
  { id: 'draft', name: 'Rough Draft', blurb: 'Luxury grunge: distressed leather, tartan and silver.', color: '#d9dde3', ink: '#1b1b1f' },
  { id: 'obliq', name: 'HAUS OBLIQ', blurb: 'Oversized, deconstructed, a little strange. Luxury that looks like it lost a fight.', color: '#e3e3e6', ink: '#1b1b1f' },
  { id: 'fiorelli', name: 'Casa Fiorelli', blurb: 'Italian maximalism: florals, brocade, velvet and our own linked-ring monogram.', color: '#e9dcc0', ink: '#2f5a3a' },
  { id: 'frames', name: 'Frame Theory', blurb: 'Eyewear: cat-eyes, 90s ovals, bold squares, shields and big aviators, with tinted lenses.', color: '#e0f0ff', ink: '#24305e' },
  { id: 'riff', name: 'Riff & Roll', blurb: 'Guitars, keytars, decks and mics. Gear to hold in every photo.', color: '#ffe0d1', ink: '#a8331b' },
  { id: 'home', name: 'Home & Co.', blurb: 'Wallpaper, floors and furniture for your room.', color: '#d8f3e6', ink: '#2a6b4a' },
];
