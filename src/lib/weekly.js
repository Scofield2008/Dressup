// Weekly challenges + seasonal drops. Everything is worked out from the date,
// so every phone agrees on this week's theme without a server.

export function weekKey(d = new Date()) {
  // ISO week, e.g. "2026-W47"
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((t - yearStart) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function lastWeekKey(d = new Date()) {
  const x = new Date(d);
  x.setDate(x.getDate() - 7);
  return weekKey(x);
}

export function daysLeftInWeek(d = new Date()) {
  const day = d.getDay() || 7; // Mon=1 … Sun=7
  return 7 - day;
}

export const THEMES = [
  { name: 'Owambe Fits', blurb: 'Party like the aunties are watching. Gele, agbada, aso-oke, full shine.', tags: ['afro drip', 'formal'] },
  { name: 'Y2K Week', blurb: 'Butterfly clips, velour, low-rise everything. Make it 2003 again.', tags: ['y2k'] },
  { name: 'All Black Everything', blurb: 'Head to toe black. Texture is your friend.', tags: ['street', 'luxe'], color: 'black' },
  { name: 'Street Kings & Queens', blurb: 'Hoodies, cargos, high-tops. Pure street.', tags: ['street', 'sporty'] },
  { name: 'Cozy Szn', blurb: 'Knits, sweats, fluffy boots. Comfort is the fit.', tags: ['cozy'] },
  { name: 'Luxe on a Budget', blurb: 'Look expensive without the price tag.', tags: ['luxe', 'formal'] },
  { name: 'Throwback', blurb: 'Vintage, thrifted, your parents\' old photos.', tags: ['vintage'] },
  { name: 'Sporty Spice', blurb: 'Jerseys, tracksuits, sneakers. Game day energy.', tags: ['sporty'] },
  { name: 'Date Night', blurb: 'Dress like someone special is waiting.', tags: ['going out', 'soft'] },
  { name: 'Afro Drip', blurb: 'Ankara, kente, adire. Wear the culture.', tags: ['afro drip'] },
  { name: 'Soft Life', blurb: 'Pastels, bows, pearls. Gentle but expensive.', tags: ['soft', 'luxe'] },
  { name: 'Costume Party', blurb: 'Heroes, monsters, anything goes.', tags: ['costume'] },
];

export function themeFor(key) {
  const [y, w] = key.split('-W').map(Number);
  return THEMES[(y * 53 + w) % THEMES.length];
}

/* ───────── seasonal drops ───────── */
// from/to are MM-DD; a drop can wrap over New Year.
export const DROPS = [
  { id: 'detty-december', name: 'Detty December', from: '11-15', to: '01-07', blurb: 'Sequins, velvet and party shine for the season.' },
  { id: 'valentine', name: "Valentine's", from: '02-01', to: '02-15', blurb: 'Hearts, satin and all things pink and red.' },
  { id: 'summer', name: 'Summer', from: '06-01', to: '08-31', blurb: 'Sundresses, swim shorts and holiday fits.' },
  { id: 'naija-independence', name: 'Naija @ Independence', from: '09-25', to: '10-07', blurb: 'Green-white-green everything.' },
  { id: 'spooky', name: 'Spooky Szn', from: '10-01', to: '11-02', blurb: 'Extra creepy pieces for Halloween.' },
];

function inWindow(d, from, to) {
  const md = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return from <= to ? md >= from && md <= to : md >= from || md <= to;
}

export function activeDrops(d = new Date()) {
  return DROPS.filter((x) => inWindow(d, x.from, x.to));
}
