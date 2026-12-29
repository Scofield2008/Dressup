// Fame from walking the red carpet, the ranks it unlocks, and magazine cover lines.
// Fame is a for-fun score kept on your own profile.

export const RANKS = [
  { min: 0, name: 'Local Star' },
  { min: 60, name: 'Rising Star' },
  { min: 180, name: 'It', it: true },
  { min: 400, name: 'A-List' },
  { min: 800, name: 'Icon' },
];

const itName = (frame) => (frame === 'femme' ? 'It Girl' : frame === 'masc' ? 'It Boy' : 'It Kid');

export function rankFor(fame = 0, frame) {
  let i = 0;
  for (let k = 0; k < RANKS.length; k++) if (fame >= RANKS[k].min) i = k;
  const r = RANKS[i];
  const next = RANKS[i + 1] || null;
  return {
    index: i,
    name: r.it ? itName(frame) : r.name,
    next: next ? { name: next.it ? itName(frame) : next.name, at: next.min } : null,
    progress: next ? (fame - r.min) / (next.min - r.min) : 1,
  };
}

/** Fame for one walk: more for a fuller fit and rare pieces, bonus for the first walk of the day. */
export function walkFame(wearing, { firstToday }) {
  let f = 8 + Math.min(wearing.length, 8) * 2;
  for (const w of wearing) f += w.rare === 'legendary' ? 25 : w.rare ? 12 : 0;
  if (firstToday) f += 20;
  return f;
}

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const up = (s) => String(s || '').toUpperCase();
export const pieceName = (w) => w.name || [w.colorName, w.shape].filter(Boolean).join(' ') || '';

/** Who are you wearing? A spoken answer built from the actual pieces. */
export function wearingLine(wearing) {
  const names = wearing.filter((w) => w.category !== 'costumes').map(pieceName).filter(Boolean);
  if (!names.length) return pick(["Oh this? It's my own design.", 'Head to toe? Me. Obviously.', 'Custom. One of one.']);
  const shown = names.slice(0, 3).join(', ');
  return pick([`I'm wearing ${shown}.`, `Tonight? ${shown}.`, `It's ${shown}, darling.`]) + (names.length > 3 ? ' And more.' : '');
}

export const SHOUTS = ['OVER HERE!', 'WHO ARE YOU WEARING?!', 'ICONIC!', 'SERVE!', 'ONE MORE!', 'TO THE LEFT!', 'GORGEOUS!', 'THIS WAY!', 'STUNNING!', 'LOOK HERE!'];

/** Three different cover lines for a magazine cover. */
export function coverLines({ name, username, rank, wearing }) {
  const piece = pick(wearing.filter((w) => w.category !== 'costumes').map(pieceName).filter(Boolean));
  const color = pick(wearing.map((w) => w.colorName).filter(Boolean));
  const pool = [
    'THE FIT THAT BROKE THE GROUP CHAT',
    `"I DON'T DO BASIC" — @${up(username)}`,
    `${up(rank)}: HOW ${up(name)} GOT HERE`,
    'EXCLUSIVE: INSIDE THE CLOSET',
    'OWAMBE SEASON: WHO WORE IT BEST?',
    'DETTY DECEMBER: THE LOOKS',
    'SPOTTED: SERVING AGAIN',
    '10 FITS YOUR EX WISHES THEY SAW',
    'STREET STYLE, BUT MAKE IT COUTURE',
    'THE NEW RULES OF DRIP',
    piece && `WHY EVERYONE WANTS THE ${up(piece)}`,
    color && `${up(color)} IS THE NEW BLACK`,
  ].filter(Boolean);
  const out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return out;
}
