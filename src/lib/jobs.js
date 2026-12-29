// Jobs: style a client for a situation, the judges score it, the client pays.
// Everything here is our own: made-up clients, made-up situations.
// Pay is the judges' total (out of 30) plus a small bonus for the client's wish; the server caps it
// at 30 coins a gig and 5 paid gigs a day (source 'job' in setup.sql).

export const PAID_GIGS = 5;
export const MAX_PAY = 30;
export const GIGS_A_DAY = 4;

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
const named = (re) => (items) => items.some((i) => re.test(i.name || i.label || ''));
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
    wish: { text: 'A chain, for the photos', test: (it) => has('jewelry', ['cuban', 'cross'])(it) || has('accessories', ['chain'])(it) } },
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

  // ─── Naija gigs ───
  { id: 'chief-60', name: 'Chief Adebayo', role: 'Celebrant', level: 0, naija: true, avatar: av(1, 'buzz', 'masc', { build: 'chubby', facialHair: 'mustache' }),
    brief: 'His 60th birthday owambe in Ibadan. Everyone is in aso-ebi, but he must look like the man of the day.', tags: ['afro drip', 'formal', 'luxe', 'naija'],
    wish: { text: 'Cash to spray, of course', test: has('props', ['cashfan']) } },
  { id: 'corper-seun', name: 'Seun', role: 'Corper', level: 0, naija: true, avatar: av(2, 'twa', 'masc', { sides: 'low fade' }),
    brief: 'Camp is over! Passing-out parade, then photos with his family. Khaki must be clean and correct.', tags: ['naija', 'career', 'street'],
    wish: { text: 'Full khaki, abeg', test: named(/khaki/) } },
  { id: 'ngozi-signout', name: 'Ngozi', role: 'Final-year student', level: 0, naija: true, avatar: av(2, 'fulani', 'femme', { earrings: true }),
    brief: 'Sign-out day on campus! Everyone writes on her shirt, then the whole class goes out to eat.', tags: ['casual', 'going out', 'y2k', 'naija'],
    wish: { text: 'A white tee people can sign', test: (it) => it.some((i) => i.category === 'tops' && /white|sign-out/.test(i.name || '')) } },
  { id: 'iya-amala', name: 'Iya Bisola', role: 'Amala spot owner', level: 0, naija: true, avatar: av(0, 'bun', 'femme', { build: 'chubby', earrings: true }),
    brief: 'A food vlogger is filming her buka today. She wants to look clean, proud and ready for camera.', tags: ['afro drip', 'casual', 'naija'],
    wish: { text: 'Her head must be tied', test: has('accessories', ['headwrap', 'gele']) } },
  { id: 'viewing-centre', name: 'Obinna', role: 'Football fan', level: 0, naija: true, avatar: av(1, 'curly-top', 'masc', { facialHair: 'stubble' }),
    brief: 'Super Eagles match at the viewing centre tonight. He wants to look like the loudest fan in the room.', tags: ['sporty', 'street', 'afro drip', 'naija'],
    wish: { text: 'Green and white on the body', test: (it) => it.some((i) => i.category === 'tops' && /green|jersey|independence/.test(i.name || '')) } },
  { id: 'aunty-nkechi', name: 'Aunty Nkechi', role: 'Igbo wedding guest', level: 1, naija: true, avatar: av(1, 'silk-press', 'femme', { earrings: true }),
    brief: 'Traditional wine-carrying in Enugu. She is the groom\'s aunty, so she must shine in George.', tags: ['afro drip', 'formal', 'luxe', 'naija'],
    wish: { text: 'A George wrapper or coral beads', test: (it) => it.some((i) => /george|coral/.test(i.name || '')) } },
  { id: 'alhaji-sallah', name: 'Alhaji Musa', role: 'Sallah visitor', level: 1, naija: true, avatar: av(0, 'buzz', 'masc', { facialHair: 'beard' }),
    brief: 'Sallah morning in Kano, then visiting family. Calm, rich, flowing.', tags: ['afro drip', 'formal', 'naija'],
    wish: { text: 'A cap on his head', test: has('accessories', ['fila']) } },
  { id: 'hauwa-kamu', name: 'Hauwa', role: 'Bride\'s best friend', level: 1, naija: true, avatar: av(2, 'long', 'femme', { earrings: true }),
    brief: 'Her best friend\'s kamu in Kaduna. Elegant and graceful, with a bit of sparkle.', tags: ['afro drip', 'formal', 'soft', 'naija'],
    wish: { text: 'A gele or a headwrap', test: has('accessories', ['gele', 'headwrap']) } },
  { id: 'banker-friday', name: 'Tosin', role: 'Banker', level: 1, naija: true, avatar: av(3, 'short', 'masc', { sides: 'taper' }),
    brief: 'It\'s Friday: native day at the bank. Still corporate, but in something from home.', tags: ['afro drip', 'career', 'formal', 'naija'],
    wish: { text: 'A watch, he has meetings', test: has('jewelry', ['watch']) } },
  { id: 'ijgb-tolu', name: 'Tolu', role: 'Just got back', level: 2, naija: true, avatar: av(3, 'twists', 'masc'),
    brief: 'Landed from London for Detty December. Beach party in Lekki tonight, and he wants to look like he never left Lagos.', tags: ['afro drip', 'going out', 'street', 'naija'],
    wish: { text: 'Something ankara, adire or aso-oke', test: (it) => it.some((i) => ['ankara', 'adire', 'asooke', 'kente', 'dashiki'].includes(i.draw?.pattern)) } },
  { id: 'computer-village', name: 'Uche', role: 'Phone dealer', level: 2, naija: true, avatar: av(1, 'waves', 'masc', { sides: 'low fade' }),
    brief: 'A big customer is coming to his shop at Computer Village. He must look rich and trustworthy.', tags: ['street', 'luxe', 'afro drip', 'naija'],
    wish: { text: 'A shiny watch or chain', test: (it) => has('jewelry', ['watch', 'cuban'])(it) || has('accessories', ['chain'])(it) } },
  { id: 'lagos-rain', name: 'Damilola', role: 'Office worker', level: 2, naija: true, avatar: av(2, 'knotless', 'femme', { earrings: true }),
    brief: 'Lagos rain, a danfo to the office, then a client meeting. She can\'t arrive soaked or rough.', tags: ['career', 'casual', 'gorpcore', 'naija'],
    wish: { text: 'An umbrella, obviously', test: has('props', ['umbrella']) } },
  { id: 'gangan-drummer', name: 'Ayan', role: 'Talking drummer', level: 2, naija: true, avatar: av(0, 'sponge', 'masc', { facialHair: 'goatee' }),
    brief: 'He is playing at a big owambe. The drummer must look as good as the guests he is praising.', tags: ['afro drip', 'formal', 'naija'],
    wish: { text: 'His talking drum', test: has('props', ['talkingdrum']) } },
  { id: 'nolly-premiere', name: 'Adaeze', role: 'Nollywood actress', level: 3, naija: true, avatar: av(2, 'silk-press', 'femme', { earrings: true }),
    brief: 'Her movie premieres tonight in Lagos. Bloggers are waiting at the red carpet.', tags: ['luxe', 'going out', 'formal', 'naija'],
    wish: { text: 'A clutch for the carpet', test: has('bags', ['clutch', 'microbag']) } },
  { id: 'chief-title', name: 'Chief Okeke', role: 'New titled chief', level: 3, naija: true, avatar: av(0, 'buzz', 'masc', { facialHair: 'beard', build: 'chubby' }),
    brief: 'He is taking a chieftaincy title in his village today. Respect, culture and authority.', tags: ['afro drip', 'formal', 'luxe', 'naija'],
    wish: { text: 'The red chief cap', test: named(/red chief cap/) } },
  { id: 'calabar-carnival', name: 'Eno', role: 'Carnival dancer', level: 4, naija: true, avatar: av(3, 'afro-puff', 'femme', { earrings: true }),
    brief: 'Calabar Carnival on the 27th. She wants the brightest, boldest look on the whole route.', tags: ['costume', 'going out', 'y2k', 'naija'],
    wish: { text: 'Sequins or sparkle', test: (it) => it.some((i) => ['sequin', 'holo', 'metallic', 'galaxy'].includes(i.draw?.pattern)) } },
];

// What clients say when they see the look. Naija clients speak pidgin.
const SAYS = {
  en: { great: ['I love it. You\'re booked again!', 'This is exactly what I wanted.'], ok: ['Not bad, I can work with this.', 'It\'s fine. Thank you.'], bad: ['Hmm… this isn\'t it.', 'I expected more, honestly.'] },
  naija: { great: ['Ehen! This one sweet me die!', 'You try well well. I go call you again!', 'Na you be the stylist o!'], ok: ['E dey alright sha.', 'No wahala, e go do.'], bad: ['Ah ah, wetin be this?', 'My money no go waste like this o!', 'Abeg, try again.'] },
};
export function clientSays(client, total) {
  const set = SAYS[client.naija ? 'naija' : 'en'];
  const mood = total >= 22 ? 'great' : total >= 15 ? 'ok' : 'bad';
  const lines = set[mood];
  return lines[(total + client.id.length) % lines.length];
}

// A small seeded random so every phone shows the same 3 gigs to the same person on the same day.
function rng(seed) {
  let h = 2166136261;
  for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
}

/** Today's gigs for this person, from the clients their level allows. */
export function todaysGigs(userId, level, d = new Date()) {
  const day = d.toISOString().slice(0, 10);
  const r = rng(`${userId}:${day}`);
  const pool = CLIENTS.filter((c) => c.level <= level);
  const picks = [];
  while (picks.length < GIGS_A_DAY && pool.length) picks.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  return picks;
}

/** What the client pays: the judges' total plus 3 for the wish, never more than MAX_PAY. */
export function payFor(total, wishMet) {
  return Math.min(MAX_PAY, total + (wishMet ? 3 : 0));
}
