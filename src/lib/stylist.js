// "Style me": picks an outfit using the occasion, today's weather and colour matching.

export const OCCASIONS = [
  { id: 'any', label: 'Anything', tags: [] },
  { id: 'school', label: 'School', tags: ['casual', 'street', 'sporty'] },
  { id: 'date', label: 'Date', tags: ['going out', 'soft', 'luxe'] },
  { id: 'owambe', label: 'Owambe', tags: ['afro drip', 'formal'] },
  { id: 'party', label: 'Party', tags: ['going out', 'y2k', 'luxe'] },
  { id: 'work', label: 'Work', tags: ['career', 'formal'] },
  { id: 'gym', label: 'Gym', tags: ['sporty'] },
  { id: 'chill', label: 'Chill', tags: ['cozy', 'casual'] },
];

/* ───────── weather (free Open-Meteo, no key) ───────── */
const WKEY = 'dresup.weather.v1';
export async function getWeather() {
  try {
    const cached = JSON.parse(localStorage.getItem(WKEY) || 'null');
    if (cached && Date.now() - cached.at < 30 * 60 * 1000) return cached.w;
  } catch { /* ignore */ }
  const pos = await new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('no location'));
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000, maximumAge: 3600000, enableHighAccuracy: false });
  });
  const { latitude, longitude } = pos.coords;
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude.toFixed(2)}&longitude=${longitude.toFixed(2)}&current=temperature_2m,precipitation,weather_code`);
  const j = await r.json();
  const code = j.current?.weather_code ?? 0;
  const w = {
    temp: Math.round(j.current?.temperature_2m ?? 25),
    rain: (j.current?.precipitation ?? 0) > 0.1 || (code >= 51 && code <= 99),
  };
  try { localStorage.setItem(WKEY, JSON.stringify({ at: Date.now(), w })); } catch { /* ignore */ }
  return w;
}

export function weatherLabel(w) {
  if (!w) return '';
  const feel = w.temp < 16 ? 'cold' : w.temp < 22 ? 'cool' : w.temp > 29 ? 'hot' : 'warm';
  return `${w.temp}°C · ${w.rain ? 'rainy' : feel}`;
}

/* ───────── colour harmony ───────── */
const NEUTRAL = new Set(['black', 'white', 'grey', 'cream', 'beige', 'denim', 'navy', 'brown', 'light blue']);
function hue(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt((hex || '#888888').slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  if (max === min) return null;
  const d = max - min;
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return h * 60;
}
function harmony(a, b) {
  if (!a || !b) return 0;
  if (NEUTRAL.has(a.colorName) || NEUTRAL.has(b.colorName)) return 1.5;
  const h1 = hue(a.color), h2 = hue(b.color);
  if (h1 == null || h2 == null) return 1;
  const d = Math.abs(h1 - h2) % 360;
  const diff = d > 180 ? 360 - d : d;
  if (diff < 25) return 1.2; // tonal / monochrome
  if (diff > 150) return 1; // complementary
  if (diff > 60 && diff < 120) return -1.5; // clashy
  return 0;
}

/* ───────── weather fit ───────── */
function weatherScore(item, w) {
  if (!w) return 0;
  const s = item.shape;
  const cold = w.temp < 18, hot = w.temp > 28;
  let x = 0;
  if (cold) {
    if (['longsleeve', 'shirt', 'longtop'].includes(s)) x += 2;
    if (['tank', 'crop', 'corset'].includes(s)) x -= 1.5;
    if (['shorts', 'jorts', 'skirt'].includes(s)) x -= 2;
    if (['boots', 'fluffy', 'hightop', 'platform'].includes(s)) x += 2;
    if (['slides', 'flats'].includes(s)) x -= 2;
    if (['puffer', 'coat', 'hoodie'].includes(s)) x += 3;
  }
  if (hot) {
    if (['tee', 'tank', 'crop'].includes(s)) x += 2;
    if (['longsleeve', 'longtop'].includes(s)) x -= 1;
    if (['shorts', 'jorts', 'skirt'].includes(s)) x += 2;
    if (['slides', 'sneakers'].includes(s)) x += 1;
    if (['boots', 'fluffy', 'puffer', 'coat'].includes(s)) x -= 3;
  }
  if (w.rain) {
    if (['coat', 'hoodie', 'boots'].includes(s)) x += 2;
    if (['slides', 'flats', 'heels'].includes(s)) x -= 3;
  }
  return x;
}

function pickBest(cands, scoreFn) {
  if (!cands.length) return null;
  const scored = cands.map((c) => ({ c, s: scoreFn(c) + Math.random() * 2 })).sort((a, b) => b.s - a.s);
  // a little randomness among the top few so "again" gives something new
  const top = scored.slice(0, Math.min(4, scored.length));
  return top[Math.floor(Math.random() * top.length)].c;
}

export function styleOutfit(own, starter, { occasion = 'any', weather = null, extraTags = [] } = {}) {
  const occ = OCCASIONS.find((o) => o.id === occasion) || OCCASIONS[0];
  const wanted = [...occ.tags, ...extraTags];
  const ownIds = new Set(own.map((i) => i.id));
  const all = [...own, ...starter].filter((i) => !['inspo', 'costumes'].includes(i.category));
  const base = (i) => {
    let x = 0;
    for (const t of i.tags || []) if (wanted.includes(t)) x += 3;
    if (ownIds.has(i.id)) x += 1.5; // prefer your real clothes
    if ((i.tags || []).includes('wishlist')) x -= 1;
    return x + weatherScore(i, weather);
  };
  const of = (cat) => all.filter((i) => i.category === cat);
  const out = [];

  const dressy = ['date', 'owambe', 'party'].includes(occasion);
  const useDress = of('dresses').length && Math.random() < (dressy ? 0.4 : 0.15) && !(weather && weather.temp < 14);
  if (useDress) {
    out.push(pickBest(of('dresses'), base));
  } else {
    const top = pickBest(of('tops'), base);
    if (top) out.push(top);
    const bottom = pickBest(of('bottoms'), (b) => base(b) + harmony(top, b) * 1.5);
    if (bottom) out.push(bottom);
  }
  const anchor = out[0];
  const needLayer = weather && (weather.temp < 18 || weather.rain);
  const skipLayer = weather && weather.temp > 28;
  if (!skipLayer && (needLayer || Math.random() < 0.35)) {
    const o = pickBest(of('outerwear'), (x) => base(x) + harmony(anchor, x));
    if (o) out.push(o);
  }
  const shoes = pickBest(of('shoes'), (x) => base(x) + harmony(anchor, x));
  if (shoes) out.push(shoes);
  if (Math.random() < 0.5) {
    const bag = pickBest(of('bags'), (x) => base(x) + harmony(anchor, x));
    if (bag) out.push(bag);
  }
  if (Math.random() < 0.55 || occasion === 'owambe') {
    const acc = pickBest(of('accessories'), (x) => base(x) + (occasion === 'owambe' && ['gele', 'fila'].includes(x.shape) ? 4 : 0));
    if (acc) out.push(acc);
  }
  if (Math.random() < 0.45 || ['party', 'date', 'owambe'].includes(occasion)) {
    const bling = pickBest(of('jewelry'), (x) => base(x));
    if (bling) out.push(bling);
  }
  const why = [occ.id !== 'any' ? occ.label : null, weather ? weatherLabel(weather) : null].filter(Boolean).join(' · ');
  return { out: out.filter(Boolean), why };
}
