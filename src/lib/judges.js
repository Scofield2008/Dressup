// The judges' panel: three of our own characters who score a look out of 10 each.
// It all runs on the phone from what you're wearing (pieces, colours, vibes, the theme), so it's
// free, works offline and sends nothing anywhere. The same look always gets the same scores.
import { BUILTINS } from './builtins.js';
import { putOn } from './outfit.js';

export const JUDGES = [
  {
    id: 'celeste', name: 'Madame Céleste', title: 'Couture legend',
    avatar: { name: 'Céleste', skin: '#f6cba6', hair: 'bun', hairColor: '#eeeeee', eyes: 'sharp', frame: 'femme', brows: 'thin', earrings: true },
    wearing: ['starter-lumiere-pearl-gown', 'starter-lumiere-pearl-choker'],
  },
  {
    id: 'pixel', name: 'DJ Pixel', title: 'Trend scout',
    avatar: { name: 'Pixel', skin: '#c98a62', hair: 'frohawk', hairColor: '#8a6cf0', eyes: 'round', frame: 'neutral', sides: 'low fade' },
    wearing: ['starter-kiki-holo-puffer', 'starter-kiki-cyber-shades'],
  },
  {
    id: 'bisi', name: 'Auntie Bisi', title: 'Owambe royalty',
    avatar: { name: 'Bisi', skin: '#7a4a2c', hair: 'bun', hairColor: '#1b1b1f', eyes: 'lashes', frame: 'femme', build: 'chubby', earrings: true },
    wearing: ['starter-oyin-lace-gown', 'starter-oyin-ruby-gele', 'starter-oyin-coral-beads'],
  },
];

// Battle themes, with the vibes that fit them
export const THEMES = [
  { name: 'Owambe guest', tags: ['afro drip', 'formal', 'luxe'] },
  { name: 'Detty December night out', tags: ['going out', 'afro drip', 'luxe'] },
  { name: 'First date', tags: ['soft', 'going out', 'coquette'] },
  { name: 'Job interview', tags: ['career', 'formal'] },
  { name: 'Y2K throwback', tags: ['y2k', 'going out'] },
  { name: 'Festival fit', tags: ['indie', 'going out', 'y2k'] },
  { name: 'Old money', tags: ['luxe', 'formal', 'career'] },
  { name: 'Streetwear king', tags: ['street', 'sporty', 'skater'] },
  { name: 'Cosy at home', tags: ['cozy', 'casual'] },
  { name: 'Concert night', tags: ['grunge', 'emo', 'going out'] },
  { name: 'Campus fit', tags: ['casual', 'street', 'indie'] },
  { name: 'Gym but make it fashion', tags: ['sporty', 'street'] },
  { name: 'Cottage picnic', tags: ['cottagecore', 'soft', 'vintage'] },
  { name: 'Thrift-store treasure', tags: ['vintage', 'grunge', 'indie'] },
  { name: 'Red carpet', tags: ['formal', 'luxe', 'going out'] },
  { name: 'Skate park', tags: ['skater', 'street', 'grunge'] },
];

const NEUTRAL = new Set(['black', 'white', 'grey', 'cream', 'beige', 'denim', 'navy', 'brown', 'light blue']);
const TREND = new Set(['y2k', 'street', 'grunge', 'emo', 'skater', 'indie', 'coquette']);
const POLISH = new Set(['formal', 'luxe', 'career']);
const EXTRAS = new Set(['accessories', 'bags', 'jewelry', 'belts', 'legwear']);

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}
const choose = (arr, seed) => arr[seed % arr.length];

/** What the judges look at. */
export function readLook(items, theme) {
  const cats = (c) => items.filter((i) => i.category === c);
  const costume = cats('costumes').length > 0;
  const dress = cats('dresses').length > 0;
  const top = cats('tops').length > 0 || dress;
  const bottom = cats('bottoms').length > 0 || dress;
  const shoes = cats('shoes').length > 0;
  const pops = new Set(items.filter((i) => i.colorName && !NEUTRAL.has(i.colorName)).map((i) => i.colorName));
  const tagCount = {};
  for (const i of items) for (const t of i.tags || []) tagCount[t] = (tagCount[t] || 0) + 1;
  const topTag = Object.entries(tagCount).sort((a, b) => b[1] - a[1])[0];
  const match = theme && items.length ? items.filter((i) => (i.tags || []).some((t) => theme.tags.includes(t)) || (theme.tags.includes('costume') && i.category === 'costumes')).length / items.length : null;
  return {
    n: items.length,
    complete: costume || (top && bottom && shoes),
    costume,
    pops: pops.size,
    mono: items.length >= 3 && new Set(items.map((i) => i.colorName)).size <= 2,
    extras: items.filter((i) => EXTRAS.has(i.category)).length,
    jewelry: cats('jewelry').length,
    layer: cats('outerwear').length > 0,
    prints: items.filter((i) => i.draw?.pattern).length,
    trend: items.filter((i) => (i.tags || []).some((t) => TREND.has(t))).length,
    polish: items.filter((i) => (i.tags || []).some((t) => POLISH.has(t))).length,
    afro: items.filter((i) => (i.tags || []).includes('afro drip')).length,
    designer: items.filter((i) => i.shop || i.rare).length,
    coherence: topTag && items.length ? topTag[1] / items.length : 0,
    match,
  };
}

const LINES = {
  celeste: {
    empty: ['Darling, there is nothing here to judge.', 'I came all this way for… this?'],
    incomplete: ['Where are the shoes? A look is head to toe.', 'Unfinished. Like a sketch left on the table.'],
    clash: ['Too many colours shouting at once. Edit, darling.', 'The colours are fighting. Pick one to lead.'],
    over: ['Coco would remove one thing. Remove three.', 'So many pieces. Elegance is refusal.'],
    mono: ['One colour, perfectly controlled. Très chic.', 'Tonal dressing. I approve.'],
    polish: ['Now THAT is polish. Sit up straight, everyone.', 'Clean lines, real tailoring energy. Bravo.'],
    designer: ['Ah, you know the good ateliers.', 'Quality you can see from the back row.'],
    theme: ['Exactly what the brief asked for. Discipline!', 'On theme, on point.'],
    off: ['Lovely, but did you read the brief?', 'Pretty. Wrong party.'],
    ok: ['Acceptable. I have seen worse in Milan.', 'Not bad. Not yet couture.'],
  },
  pixel: {
    empty: ['Bro is dressed in loading screens.', 'Where is the fit? I see no fit.'],
    incomplete: ["It's giving… unfinished side quest.", 'Half a fit is still half a fit.'],
    safe: ["Safe. Too safe. Where's the risk?", 'Clean, sure. But will it trend? No.'],
    bold: ['THE COLOURS. Instant repost.', 'Loud in the best way. My feed needs this.'],
    trend: ['This is so now it hurts.', 'Main character on the timeline. Certified.'],
    extras: ['The accessories are doing cardio. Love.', 'Stacked details, zero notes.'],
    prints: ['Print on print? Fearless.', 'That pattern is going viral.'],
    theme: ['Brief understood. Vibe delivered.', 'You read the room AND the brief.'],
    off: ['Cool fit, wrong lobby.', 'The vibe is lost but the fit is cute.'],
    ok: ['Mid-high. Solid 7 energy.', "Lowkey cute. I'd like it."],
  },
  bisi: {
    empty: ['Ehn? You came out like this?', 'My dear, go back inside and dress.'],
    incomplete: ['Where are your shoes? Are we in the village?', 'You forgot something. I can see it.'],
    bare: ['No jewellery? No bag? You want them to think we are poor?', 'Add small gold, my dear. Just small.'],
    jewelry: ['See shine! The gold is talking.', 'Correct jewellery. Somebody raised you well.'],
    afro: ['Ah! Our own fabric! You have honoured us.', 'Aso-ebi energy. The MC will call your name.'],
    effort: ['You put effort. I can see the effort.', 'Everything matching. Who did your styling?'],
    theme: ['Correct for the occasion. Well done.', 'You understood the assignment, my daughter.'],
    off: ['Fine, but is this what the invitation said?', 'Fine, but not for this occasion.'],
    ok: ['It is okay. Next time, more.', 'Not bad. Add one more thing.'],
  },
};

/** Score a look. items: pieces worn; theme: {name, tags} or null; extra: { performance 0..100 }. */
export function judge(items, theme = null, { performance = null } = {}) {
  const L = readLook(items, theme);
  const seedBase = items.map((i) => i.id).sort().join() + (theme?.name || '');
  const out = JUDGES.map((j) => {
    let s = 4;
    let why = 'ok';
    const reasons = [];
    const add = (v, k) => { s += v; reasons.push([v, k]); };
    if (!L.n) { s = 1; why = 'empty'; } else {
      if (!L.complete) add(-2.5, 'incomplete');
      if (L.match != null) add(L.match >= 0.7 ? 2.5 : L.match >= 0.45 ? 1 : L.match >= 0.25 ? -0.5 : -2, L.match >= 0.45 ? 'theme' : 'off');
      if (j.id === 'celeste') {
        if (L.pops > 3) add(-2, 'clash');
        if (L.n > 9) add(-1.5, 'over');
        if (L.mono) add(1.5, 'mono');
        if (L.polish >= 2) add(1.5, 'polish');
        if (L.designer) add(Math.min(L.designer, 2) * 0.75, 'designer');
        if (L.pops <= 2 && L.complete) s += 0.5;
        if (L.coherence >= 0.6) s += 0.5;
      } else if (j.id === 'pixel') {
        if (L.pops >= 2 && L.pops <= 4) add(1, 'bold'); else if (L.pops < 2) add(-1, 'safe');
        if (L.trend >= 2 && L.trend >= L.n / 2) add(1.5, 'trend');
        if (L.extras >= 2) add(1, 'extras');
        if (L.prints) add(1, 'prints');
        if (L.layer) s += 0.5;
      } else {
        if (L.jewelry) add(0.5 + Math.min(L.jewelry, 2) * 0.5, 'jewelry'); else add(-1.5, 'bare');
        if (L.afro) add(Math.min(L.afro, 2), 'afro');
        if (L.extras >= 3 && L.complete && L.coherence >= 0.5) add(1.5, 'effort');
        if (L.polish) s += 0.5;
      }
      if (performance != null) s += (performance - 50) / 35; // walking well matters too
      const best = [...reasons].sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))[0];
      if (best) why = best[1];
    }
    s += ((hash(seedBase + j.id) % 11) - 5) / 10; // a little personal taste
    const score = Math.max(1, Math.min(10, Math.round(s)));
    const lines = LINES[j.id][why] || LINES[j.id].ok;
    return { ...j, score, line: choose(lines, hash(seedBase + j.id + why)) };
  });
  return { judges: out, total: out.reduce((n, j) => n + j.score, 0) };
}

/* ───── Roxy Rivet, your rival ───── */
export const RIVAL = {
  name: 'Roxy Rivet',
  avatar: { name: 'Roxy', skin: '#e2ab82', hair: 'space-buns', hairColor: '#f49ac1', eyes: 'sharp', frame: 'femme', brows: 'thin', earrings: true, blush: true },
  taunts: ['Cute. Mine is cuter.', 'Try to keep up, babe.', "I've been dressed since yesterday.", 'Judges, please be honest.', 'Hope you stretched. This is a runway.'],
  win: ['As expected. Rematch whenever.', 'Better luck next fit!', 'The crown stays with me.'],
  lose: ['Ugh. FINE. You win this one.', 'Okay… that was actually iconic.', "Rematch. Now. I'm not upset."],
};
export const rivalLevel = (wins = 0) => Math.min(5, 1 + Math.floor(wins / 2));

const SLOTS = [['dresses', 'tops'], ['bottoms'], ['shoes'], ['outerwear'], ['jewelry'], ['bags'], ['accessories'], ['jewelry'], ['belts'], ['legwear']];
/** Roxy dresses for the theme. Higher levels mean better-matching picks and more finishing pieces. */
export function rivalOutfit(theme, level = 1, seed = Date.now()) {
  let r = seed >>> 0;
  const rand = () => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return r / 4294967296; };
  const pool = BUILTINS.filter((b) => b.category !== 'costumes' && b.category !== 'inspo' && !b.season);
  const fits = (b) => (b.tags || []).some((t) => theme.tags.includes(t));
  const slots = SLOTS.slice(0, 2 + level + (level >= 4 ? 1 : 0));
  let wearing = [];
  let skipBottom = false;
  for (const cats of slots) {
    if (cats[0] === 'bottoms' && skipBottom) continue;
    const cands = pool.filter((b) => cats.includes(b.category) && !wearing.some((w) => w.id === b.id));
    const good = cands.filter(fits);
    const usePerfect = good.length && rand() < 0.04 + level * 0.11;
    const list = usePerfect ? good : cands;
    if (!list.length) continue;
    const it = list[Math.floor(rand() * list.length)];
    if (it.category === 'dresses') skipBottom = true;
    wearing = putOn(wearing, it);
  }
  return wearing;
}
