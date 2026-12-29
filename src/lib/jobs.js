// Jobs: style a client for a situation, the judges score it, the client pays.
// Everything here is our own: made-up clients, made-up situations.
// Pay is the judges' total (out of 30) plus a small bonus for the client's wish; the server caps it
// at 30 coins a gig and 5 paid gigs a day (source 'job' in setup.sql).

export const PAID_GIGS = 5;
export const MAX_PAY = 30;

// Career ladder: gigs done → title. Higher levels unlock harder clients and shorter timers.
export const LEVELS = [
  { at: 0, title: 'Intern', time: 120 },
  { at: 3, title: 'Assistant Stylist', time: 105 },
  { at: 10, title: 'Stylist', time: 90 },
  { at: 25, title: 'Senior Stylist', time: 80 },
  { at: 50, title: 'Creative Director', time: 70 },
];
export function levelFor(done = 0) {
  let i = 0;
  LEVELS.forEach((l, k) => { if (done >= l.at) i = k; });
  return { ...LEVELS[i], n: i, next: LEVELS[i + 1] || null };
}

const skin = ['#5a3423', '#7a4a2e', '#a06a43', '#c68a5e', '#e0b48a'];
const av = (s, hair, frame, extra = {}) => ({ name: '', skin: skin[s], hair, hairColor: '#1b1b1f', eyes: 'round', frame, ...extra });

// wish: a little extra the client asked for; test(items) says if you did it.
const has = (cat, shapes) => (items) => items.some((i) => i.category === cat && (!shapes || shapes.includes(i.shape)));
const GLASSES = ['glasses', 'wireglasses', 'cateye', 'squareframes', 'ovalframes', 'shield', 'aviator', 'heartshades'];

export const CLIENTS = [
  { id: 'tunde-demo', name: 'Tunde', role: 'Software engineer', level: 0, avatar: av(1, 'curly-top', 'masc', { sides: 'taper' }),
    brief: 'Client demo in 10 minutes. He wants to look sharp, but still like a dev.', tags: ['tech', 'career', 'casual'],
    wish: { text: 'He can\'t see without glasses', test: has('accessories', GLASSES) } },
  { id: 'big-sam', name: 'Big Sam', role: 'Gym bro', level: 0, avatar: av(2, 'buzz', 'masc', { build: 'broad' }),
    brief: 'Leg day, then brunch with his mum. A gym fit she won\'t complain about.', tags: ['sporty', 'gym', 'casual'],
    wish: { text: 'Bring the protein shaker or the gym bag', test: (it) => it.some((i) => ['shaker', 'dumbbell'].includes(i.shape) || i.shape === 'duffel') } },
  { id: 'kunle-park', name: 'Kunle', role: 'Agbero', level: 0, avatar: av(0, 'waves', 'masc', { sides: 'low fade', facialHair: 'goatee' }),
    brief: 'Union meeting at the motor park. He wants to look like the boss of the bus stop.', tags: ['street', 'agbero', 'afro drip'],
    wish: { text: 'A cap, always', test: has('accessories', ['cap', 'snapback', 'fila']) } },
  { id: 'zainab-bank', name: 'Zainab', role: 'Bank intern', level: 0, avatar: av(3, 'silk-press', 'femme', { earrings: true }),
    brief: 'First day at a bank on the Island. Neat, polished, nothing loud.', tags: ['career', 'formal', 'old money'],
    wish: { text: 'A proper work bag', test: has('bags') } },
  { id: 'chioma-date', name: 'Chioma', role: 'Nurse, off shift', level: 0, avatar: av(2, 'knotless', 'femme', { earrings: true }),
    brief: 'Date night straight after a 12-hour shift. Comfy, but cute.', tags: ['soft', 'going out', 'casual'],
    wish: { text: 'Flat shoes, her feet hurt', test: has('shoes', ['sneakers', 'flats', 'slides', 'clogs', 'loafers', 'maryjanes', 'chunky', 'hightop']) } },
  { id: 'ada-owambe', name: 'Ada', role: 'Bride\'s sister', level: 1, avatar: av(1, 'box-braids', 'femme', { earrings: true }),
    brief: 'Her sister\'s wedding. She must outshine the guests, but never the bride.', tags: ['afro drip', 'formal', 'luxe'],
    wish: { text: 'Gold jewellery', test: has('jewelry') } },
  { id: 'kemi-tiktok', name: 'Kemi', role: 'Content creator', level: 1, avatar: av(3, 'space-buns', 'femme', { earrings: true }),
    brief: 'Shooting a Y2K transition video. It has to pop on a phone screen.', tags: ['y2k', 'going out'],
    wish: { text: 'Something to hold in the video', test: has('props') } },
  { id: 'tobi-skate', name: 'Tobi', role: 'Skater', level: 1, avatar: av(1, 'locs', 'masc'),
    brief: 'A skate magazine is interviewing him at the park. Effortless, not try-hard.', tags: ['skater', 'street', 'grunge'],
    wish: { text: 'His board, obviously', test: has('props', ['skateboard']) } },
  { id: 'ife-con', name: 'Ife', role: 'Anime fan', level: 1, avatar: av(2, 'twintails', 'femme', { eyes: 'sparkle' }),
    brief: 'Her first anime convention. She wants a look people stop to photograph.', tags: ['anime', 'costume', 'soft'],
    wish: { text: 'Something magical to hold', test: has('props', ['wand', 'handfan', 'bouquet']) } },
  { id: 'emeka-studio', name: 'Emeka', role: 'Afrobeats producer', level: 2, avatar: av(0, 'twists', 'masc', { sides: 'low fade' }),
    brief: 'Studio session with a big artist tonight. Money, but relaxed.', tags: ['street', 'luxe', 'going out'],
    wish: { text: 'A chain, for the photos', test: has('jewelry', ['cuban', 'chain', 'cross']) } },
  { id: 'mama-okafor', name: 'Mrs Okafor', role: 'CEO', level: 2, avatar: av(1, 'bun', 'femme', { earrings: true }),
    brief: 'Board meeting, then a gala. One look that does both.', tags: ['career', 'luxe', 'formal'],
    wish: { text: 'A structured designer bag', test: (it) => it.some((i) => i.category === 'bags' && (i.shop || ['padlock', 'clutch'].includes(i.shape))) } },
  { id: 'yinka-openmic', name: 'Yinka', role: 'Singer-songwriter', level: 2, avatar: av(2, 'afro', 'masc'),
    brief: 'Open-mic night at a small bar. Soft grunge, a bit vintage.', tags: ['indie', 'grunge', 'vintage'],
    wish: { text: 'A guitar or a mic', test: has('props', ['eguitar', 'acoustic', 'mic']) } },
  { id: 'harmattan-walk', name: 'Bisi', role: 'Early riser', level: 2, avatar: av(3, 'afro-puff', 'femme'),
    brief: 'A dusty Harmattan morning walk, then coffee with friends. Warm and cosy.', tags: ['cozy', 'soft', 'casual'],
    wish: { text: 'Something warm around the neck', test: has('accessories', ['scarf']) } },
  { id: 'coach-femi', name: 'Coach Femi', role: 'Sports teacher', level: 3, avatar: av(0, 'flat-top', 'masc'),
    brief: 'Inter-house sports day. He has to look like the coach, not a student.', tags: ['sporty', 'preppy', 'career'],
    wish: { text: 'A cap or a visor for the sun', test: has('accessories', ['cap', 'visor', 'snapback']) } },
  { id: 'rooftop-dec', name: 'Funmi', role: 'Party girl', level: 3, avatar: av(2, 'long', 'femme', { earrings: true }),
    brief: 'Detty December rooftop party. She wants the best fit in every photo.', tags: ['going out', 'luxe', 'afro drip'],
    wish: { text: 'Shades at night (it\'s a vibe)', test: has('accessories', GLASSES) } },
  { id: 'dev-conf', name: 'Halima', role: 'Tech speaker', level: 3, avatar: av(3, 'hime', 'femme', { eyes: 'anime' }),
    brief: 'Speaking at a tech conference. Smart enough for the stage, cool enough for the after-party.', tags: ['tech', 'office siren', 'career'],
    wish: { text: 'A laptop for the talk', test: has('props', ['laptop']) } },
  { id: 'old-money-gran', name: 'Grandma Toyin', role: 'Turning 80', level: 4, avatar: av(1, 'curly', 'femme', { hairColor: '#eeeeee', earrings: true }),
    brief: 'Her 80th birthday lunch. Elegant, timeless, a little bit fabulous.', tags: ['old money', 'formal', 'vintage'],
    wish: { text: 'Pearls, darling', test: (it) => it.some((i) => ['pearls'].includes(i.shape) || /pearl/.test(i.name || '')) } },
  { id: 'festival-crew', name: 'Dayo', role: 'Festival headliner fan', level: 4, avatar: av(2, 'frohawk', 'masc'),
    brief: 'Three days at a music festival. Bold, comfy, ready for rain or sun.', tags: ['boho', 'going out', 'y2k', 'gorpcore'],
    wish: { text: 'A bucket hat', test: has('accessories', ['bucket']) } },
];

// A small seeded random so every phone shows the same 3 gigs to the same person on the same day.
function rng(seed) {
  let h = 2166136261;
  for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
}

/** Today's three gigs for this person, from the clients their level allows. */
export function todaysGigs(userId, level, d = new Date()) {
  const day = d.toISOString().slice(0, 10);
  const r = rng(`${userId}:${day}`);
  const pool = CLIENTS.filter((c) => c.level <= level);
  const picks = [];
  while (picks.length < 3 && pool.length) picks.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  return picks;
}

/** What the client pays: the judges' total plus 3 for the wish, never more than MAX_PAY. */
export function payFor(total, wishMet) {
  return Math.min(MAX_PAY, total + (wishMet ? 3 : 0));
}
