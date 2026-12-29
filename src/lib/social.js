import { todayKey } from './db.js';

export function timeAgo(ts) {
  const s = Math.max(1, Math.round((Date.now() - ts) / 1000));
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(ts).toLocaleDateString();
}

// Consecutive days with a Fit Check, ending today (or yesterday if today isn't posted yet).
export function streakFrom(dates) {
  const set = new Set(dates);
  const day = new Date();
  const today = todayKey(day);
  if (!set.has(today)) day.setDate(day.getDate() - 1);
  let n = 0;
  while (set.has(todayKey(day))) {
    n++;
    day.setDate(day.getDate() - 1);
  }
  return { streak: n, checkedToday: set.has(today) };
}

export const REACTION_META = {
  fire: { icon: 'flame', label: 'drip' },
  check: { icon: 'check', label: 'fit check' },
  ate: { icon: 'skull', label: 'ate' },
  crown: { icon: 'crown', label: 'slay' },
  love: { icon: 'heart', label: 'love' },
};
