// Achievements: worked out from what you've done; counters live in profile.avatar.stats.
import { BUILTINS } from './builtins.js';

function bestStreak(dates) {
  const days = [...new Set(dates)].sort();
  let best = 0, run = 0, prev = null;
  for (const d of days) {
    const t = new Date(`${d}T12:00:00`).getTime();
    run = prev != null && Math.round((t - prev) / 86400000) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  return best;
}

export const ACHIEVEMENTS = [
  { id: 'red-carpet', icon: 'carpet', name: 'Red Carpet Debut', desc: 'Walk the red carpet', test: (c) => c.walks >= 1 },
  { id: 'cover-star', icon: 'star', name: 'Cover Star', desc: 'Post a magazine cover', test: (c) => c.covers >= 1 },
  { id: 'battle-win', icon: 'vs', name: 'Undefeated?', desc: 'Win a fit battle', test: (c) => c.battleWins >= 1 },
  { id: 'a-list', icon: 'crown', name: 'A-List', desc: 'Reach 400 fame on the red carpet', test: (c) => c.fame >= 400 },
  { id: 'first-snap', icon: 'camera', name: 'First Snap', desc: 'Add your first piece', test: (c) => c.items >= 1 },
  { id: 'closet-10', icon: 'closet', name: 'Closet Builder', desc: '10 pieces in your closet', test: (c) => c.items >= 10 },
  { id: 'closet-30', icon: 'folder', name: 'Hoarder', desc: '30 pieces in your closet', test: (c) => c.items >= 30 },
  { id: 'first-fit', icon: 'save', name: 'Fit Saved', desc: 'Save your first fit', test: (c) => c.fits >= 1 },
  { id: 'fits-10', icon: 'star', name: 'Lookbook', desc: 'Save 10 fits', test: (c) => c.fits >= 10 },
  { id: 'costume', icon: 'costumes', name: 'Dress-Up Party', desc: 'Save a fit with a costume', test: (c) => c.costumeFit },
  { id: 'check-1', icon: 'flame', name: 'Fit Check', desc: 'Post your first Fit Check', test: (c) => c.checks >= 1 },
  { id: 'streak-3', icon: 'flame', name: 'On Fire', desc: '3-day Fit Check streak', test: (c) => c.streak >= 3 },
  { id: 'streak-7', icon: 'crown', name: 'Unstoppable', desc: '7-day Fit Check streak', test: (c) => c.streak >= 7 },
  { id: 'box-1', icon: 'gift', name: 'Lucky Dip', desc: 'Open a Mystery Box', test: (c) => c.boxes >= 1 },
  { id: 'box-6', icon: 'gift', name: 'Collector', desc: 'Unlock 6 rare pieces', test: (c) => c.unlocked >= 6 },
  { id: 'legend', icon: 'sparkle', name: 'Legendary', desc: 'Pull a legendary piece', test: (c) => c.legendary },
  { id: 'rush-70', icon: 'timer', name: 'Speed Stylist', desc: 'Score 70+ in Style Rush', test: (c) => c.rushBest >= 70 },
  { id: 'rush-90', icon: 'crown', name: 'Rush Royalty', desc: 'Score 90+ in Style Rush', test: (c) => c.rushBest >= 90 },
  { id: 'challenger', icon: 'crown', name: 'Challenger', desc: 'Enter a weekly challenge', test: (c) => c.challenges >= 1 },
  { id: 'champion', icon: 'crown', name: 'Champion', desc: 'Win a weekly challenge', test: (c) => c.crowns >= 1 },
];

export function achievementContext({ items, outfits, checkDates = [], avatar = {} }) {
  const st = avatar.stats || {};
  const unlocked = avatar.unlocked || [];
  const rare = Object.fromEntries(BUILTINS.filter((b) => b.rare).map((b) => [b.id, b.rare]));
  const costumeIds = new Set(BUILTINS.filter((b) => b.category === 'costumes').map((b) => b.id));
  return {
    items: items.length,
    fits: outfits.length,
    costumeFit: outfits.some((o) => (o.itemIds || []).some((id) => costumeIds.has(id))),
    checks: new Set(checkDates).size,
    streak: bestStreak(checkDates),
    boxes: st.boxes || 0,
    unlocked: unlocked.length,
    legendary: unlocked.some((id) => rare[id] === 'legendary'),
    rushBest: st.rushBest || 0,
    challenges: st.challenges || 0,
    crowns: (avatar.badges || []).length,
    walks: st.walks || 0,
    covers: st.covers || 0,
    fame: st.fame || 0,
    battleWins: (st.battleClaims || []).length,
  };
}
