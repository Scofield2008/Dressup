// The Arcade: every game in one place, a Game of the Day, and a streak for playing it on consecutive days.
// The streak lives on this device (a missed day only costs bragging rights); the fame bonus is saved to
// your profile a moment later so it never races a game saving its own score.
import { todayKey } from './db.js';

// `on` is the quest event a game sends when you finish a round (see questEvent in economy.js)
export const GAMES = [
  { id: 'rush', name: 'Style Rush', icon: 'timer', tag: '45 seconds. One brief. Go!', on: 'rush', c1: '#ff5cc8', c2: '#7b3fb8' },
  { id: 'runway', name: 'Runway Rhythm', icon: 'runway', tag: 'Strut to the beat', on: 'runway', c1: '#5fe0ff', c2: '#2b3f9e' },
  { id: 'rival', name: 'Rival Showdown', icon: 'flame', tag: 'Out-style Roxy for the judges', on: 'rival', c1: '#ff8a4a', c2: '#a8265a' },
  { id: 'carpet', name: 'Red Carpet', icon: 'carpet', tag: 'Cameras flashing, every day', on: 'walk', c1: '#ff5a6a', c2: '#5a1f3d' },
  { id: 'battle', name: 'Fit Battles', icon: 'vs', tag: 'Your look vs a friend’s', on: 'vote', c1: '#ffe36e', c2: '#b8621f' },
  { id: 'mystery', name: 'Mystery Box', icon: 'gift', tag: 'A free surprise a day', on: 'box', c1: '#9be36a', c2: '#2f7a4a' },
  { id: 'challenge', name: 'Challenges', icon: 'crown', tag: 'Style the brief, win the crown', on: null, c1: '#c9a2ff', c2: '#5a3aa8' },
  { id: 'quiz', name: 'Style DNA', icon: 'dna', tag: 'What’s your style type?', on: 'quiz', c1: '#8fd3ff', c2: '#35608a' },
];
export const gameById = Object.fromEntries(GAMES.map((g) => [g.id, g]));

// games that make a good daily pick (replayable, scored)
const DAILY = ['rush', 'runway', 'rival', 'carpet'];
const dayNumber = (d) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
export const gameOfDay = (d = new Date()) => gameById[DAILY[dayNumber(d) % DAILY.length]];
export const streakBonus = (streak) => 10 * Math.min(Math.max(streak, 1), 5); // 10 fame, up to 50 on day 5+

const key = (uid) => `dresup.arcade:${uid}`;
export function loadArcade(uid, d = new Date()) {
  let a = {};
  try { a = JSON.parse(localStorage.getItem(key(uid))) || {}; } catch { /* ignore */ }
  const today = todayKey(d);
  const yesterday = todayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
  // a streak is alive if you played today or yesterday
  const alive = a.last === today || a.last === yesterday;
  return { streak: alive ? a.streak || 0 : 0, best: a.best || 0, playedToday: a.last === today };
}

// Called for every finished round. Returns the new streak the first time today's game is played.
export function arcadePlayed(uid, type, d = new Date()) {
  const g = gameOfDay(d);
  if (!uid || type !== g.on) return null;
  const now = loadArcade(uid, d);
  if (now.playedToday) return null;
  const streak = now.streak + 1;
  const next = { streak, best: Math.max(now.best, streak), last: todayKey(d) };
  try { localStorage.setItem(key(uid), JSON.stringify(next)); } catch { /* private mode */ }
  return { ...next, game: g, bonus: streakBonus(streak) };
}
