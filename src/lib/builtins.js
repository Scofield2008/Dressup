// Built-in "Starter Pack" wardrobe: drawn clothes everyone has, so you can play before snapping anything.
// Each item gets a flat-lay SVG image, which is also used as the fabric on the character.
import { colorName } from './image.js';

const INK = '#2b2238';

function patternDef(pattern, c, c2, c3) {
  switch (pattern) {
    case 'stripes':
      return `<pattern id="p" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="${c}"/><rect width="20" height="8" fill="${c2}"/></pattern>`;
    case 'plaid':
      return `<pattern id="p" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="${c}"/><rect width="36" height="10" fill="${c2}" opacity=".55"/><rect width="10" height="36" fill="${c2}" opacity=".55"/><rect y="20" width="36" height="3" fill="${c3}" opacity=".7"/><rect x="20" width="3" height="36" fill="${c3}" opacity=".7"/></pattern>`;
    case 'ankara':
      return `<pattern id="p" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="${c}"/><circle cx="22" cy="22" r="13" fill="${c2}"/><circle cx="22" cy="22" r="6.5" fill="${c3}"/><circle cx="22" cy="22" r="2.5" fill="${c}"/><path d="M0 0 L7 0 L0 7Z M44 0 L37 0 L44 7Z M0 44 L7 44 L0 37Z M44 44 L37 44 L44 37Z" fill="${c3}"/><circle cx="0" cy="22" r="4" fill="${c3}"/><circle cx="44" cy="22" r="4" fill="${c3}"/><circle cx="22" cy="0" r="4" fill="${c3}"/><circle cx="22" cy="44" r="4" fill="${c3}"/></pattern>`;
    case 'denim':
      return `<pattern id="p" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="8" height="8" fill="${c}"/><rect width="8" height="2" fill="#000" opacity=".08"/><rect y="4" width="8" height="1" fill="#fff" opacity=".08"/></pattern>`;
    case 'camo':
      return `<pattern id="p" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${c}"/><path d="M5 10 q12 -8 20 4 q6 10 -6 14 q-14 2 -14 -18z" fill="${c2}"/><path d="M34 30 q14 -6 22 6 q2 12 -12 12 q-14 -2 -10 -18z" fill="${c3}"/><path d="M8 40 q8 -4 12 4 q2 8 -8 8 q-8 -2 -4 -12z" fill="${c3}"/><path d="M40 4 q10 -2 12 8 q-4 8 -12 2z" fill="${c2}"/></pattern>`;
    default:
      return '';
  }
}

const shading = `<linearGradient id="sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>`;

function svg(w, h, body, defs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 ${w + 8} ${h + 8}" width="${(w + 8) * 2}" height="${(h + 8) * 2}"><defs>${shading}${defs}</defs>${body}</svg>`;
}
const part = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" ${extra}/><path d="${d}" fill="url(#sh)"/>`;
const line = (d, color = INK, w = 2.5, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

const SHAPES = {
  tee: { w: 200, h: 180, d: 'M60 10 L80 4 Q100 22 120 4 L140 10 L196 46 L176 82 L150 68 L150 176 L50 176 L50 68 L24 82 L4 46 Z', extra: line('M80 4 Q100 22 120 4') },
  longsleeve: { w: 200, h: 190, d: 'M60 10 L80 4 Q100 22 120 4 L140 10 L172 30 L198 170 L172 178 L150 84 L150 186 L50 186 L50 84 L28 178 L2 170 L28 30 Z', extra: line('M80 4 Q100 22 120 4') },
  tank: { w: 160, h: 180, d: 'M44 4 L62 4 Q80 44 98 4 L116 4 L118 40 Q136 60 136 80 L136 176 L24 176 L24 80 Q24 60 42 40 Z' },
  hoodie: { w: 210, h: 200, d: 'M62 26 Q105 -10 148 26 L180 40 L206 180 L180 188 L158 96 L158 196 L52 196 L52 96 L30 188 L4 180 L30 40 Z', extra: line('M70 26 Q105 64 140 26') + line('M96 44 L94 82 M114 44 L116 82') + line('M70 150 L140 150 L134 186 L76 186 Z', INK, 2.5) },
  jacket: { w: 210, h: 200, d: 'M64 14 L84 6 L105 30 L126 6 L146 14 L180 34 L206 180 L180 188 L158 96 L158 196 L52 196 L52 96 L30 188 L4 180 L30 34 Z', extra: line('M105 30 L105 196') + line('M84 6 L92 52 L105 30 M126 6 L118 52 L105 30') + line('M66 130 L88 130 M122 130 L144 130') },
  jeans: { w: 120, h: 220, d: 'M8 4 L112 4 L116 216 L68 216 L60 64 L52 216 L4 216 Z', extra: line('M8 18 L112 18') + line('M20 18 Q24 40 40 42 M100 18 Q96 40 80 42') + line('M60 18 L60 54', INK, 2) },
  flares: { w: 132, h: 220, d: 'M16 4 L116 4 L118 124 L130 216 L72 216 L66 70 L60 216 L2 216 L14 124 Z', extra: line('M16 18 L116 18') + line('M26 18 Q30 40 46 42 M106 18 Q102 40 86 42') },
  cargo: { w: 128, h: 220, d: 'M10 4 L118 4 L122 216 L72 216 L64 64 L56 216 L6 216 Z', extra: line('M10 18 L118 18') + `<rect x="10" y="96" width="30" height="36" rx="4" fill="none" stroke="${INK}" stroke-width="2.5"/><rect x="88" y="96" width="30" height="36" rx="4" fill="none" stroke="${INK}" stroke-width="2.5"/>` + line('M10 106 L40 106 M88 106 L118 106', INK, 2) },
  shorts: { w: 132, h: 110, d: 'M8 4 L124 4 L130 104 L72 104 L66 40 L60 104 L2 104 Z', extra: line('M8 16 L124 16') },
  skirt: { w: 150, h: 112, d: 'M30 4 L120 4 L146 106 L4 106 Z', extra: line('M30 16 L120 16') + line('M52 16 L40 104 M75 16 L75 104 M98 16 L110 104', INK, 1.5, 'opacity=".4"') },
  dress: { w: 170, h: 220, d: 'M50 4 L64 4 Q85 32 106 4 L120 4 L124 72 L166 214 L4 214 L46 72 Z', extra: line('M46 72 Q85 80 124 72') },
  sneakers: { w: 220, h: 110, d: 'M10 62 Q12 30 42 26 L80 22 Q96 50 132 58 L190 70 Q214 76 212 92 L212 100 L10 100 Z', extra: `<path d="M10 88 L212 88 L212 100 L10 100 Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` + line('M84 34 L100 30 M92 42 L108 38 M100 50 L116 46', INK, 2.5) },
  boots: { w: 180, h: 200, d: 'M40 4 L112 4 L114 128 Q170 138 176 176 L176 196 L36 196 Z', extra: `<path d="M36 184 L176 184 L176 196 L36 196 Z" fill="#3a2a2a"/>` + line('M40 18 L112 18', INK, 2) },
  heels: { w: 200, h: 120, d: 'M8 72 Q20 50 62 56 Q122 70 190 86 Q198 96 186 102 L64 98 L56 118 L46 118 L42 96 Q10 94 8 72 Z' },
  shoulder: { w: 200, h: 176, d: 'M24 70 Q24 56 40 56 L160 56 Q176 56 176 70 L176 156 Q176 172 160 172 L40 172 Q24 172 24 156 Z', extra: line('M44 58 Q100 -30 156 58', INK, 7) + line('M44 58 Q100 -30 156 58', '#00000000', 3) + `<path d="M24 70 Q24 56 40 56 L160 56 Q176 56 176 70 L176 104 L24 104 Z" fill="#000" opacity=".12"/>` + `<circle cx="100" cy="104" r="7" fill="#e9c46a" stroke="${INK}" stroke-width="2.5"/>` },
  tote: { w: 180, h: 200, d: 'M20 70 L160 70 L172 196 L8 196 Z', extra: line('M50 70 Q50 10 90 10 Q130 10 130 70', INK, 6) },
  cap: { w: 210, h: 120, d: 'M30 92 Q30 10 110 10 Q180 12 182 92 Z', extra: `<path d="M150 88 Q196 82 208 104 Q170 112 128 100 Z" fill="#000" opacity=".25" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` + `<circle cx="106" cy="12" r="6" fill="#000" opacity=".3"/>` + line('M106 12 L106 92 M60 26 Q80 50 74 92 M152 26 Q132 50 138 92', INK, 1.6, 'opacity=".5"') },
  beanie: { w: 180, h: 160, d: 'M20 112 Q14 20 90 18 Q166 20 160 112 Z', extra: `<rect x="12" y="104" width="156" height="40" rx="10" fill="#000" opacity=".18" stroke="${INK}" stroke-width="3"/>` + `<circle cx="90" cy="16" r="16" fill="#fff" opacity=".85" stroke="${INK}" stroke-width="3"/>` + line('M40 112 L40 144 M70 112 L70 144 M100 112 L100 144 M130 112 L130 144', INK, 1.5, 'opacity=".4"') },
  glasses: { w: 200, h: 80, d: 'M10 24 Q10 14 22 14 L80 14 Q90 14 90 24 L88 52 Q84 70 60 70 L36 70 Q12 70 10 50 Z M110 24 Q110 14 120 14 L178 14 Q190 14 190 24 L188 50 Q186 70 164 70 L140 70 Q116 70 112 52 Z', extra: line('M90 28 Q100 20 110 28', INK, 4) + line('M24 24 L46 46', '#fff', 3, 'opacity=".5"') + line('M124 24 L146 46', '#fff', 3, 'opacity=".5"') },
  chain: { w: 180, h: 160, d: '', extra: '' },
};

function draw({ shape, color, pattern, c2 = '#ffffff', c3 = '#1b1b1f', graphic, number }) {
  const S = SHAPES[shape] || SHAPES.tee;
  const defs = patternDef(pattern, color, c2, c3);
  const fill = defs ? 'url(#p)' : color;
  if (shape === 'chain') {
    const links = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const x = 20 + t * 140;
      const y = 10 + Math.sin(t * Math.PI) * 110;
      links.push(`<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="none" stroke="${color}" stroke-width="5" transform="rotate(${(t - 0.5) * 120} ${x} ${y})"/>`);
    }
    return svg(180, 160, links.join('') + `<circle cx="90" cy="136" r="16" fill="${color}" stroke="${INK}" stroke-width="3"/><path d="M84 132 L90 126 L96 132 L90 146Z" fill="#fff" opacity=".7"/>`);
  }
  let body = part(S.d, fill) + (S.extra || '');
  if (graphic === 'star') body += `<path d="M100 76 L109 100 L134 100 L114 115 L121 140 L100 125 L79 140 L86 115 L66 100 L91 100 Z" fill="${c2}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (graphic === 'heart') body += `<path d="M100 132 C70 112 66 92 80 84 C90 78 98 84 100 92 C102 84 110 78 120 84 C134 92 130 112 100 132Z" fill="${c2}" stroke="${INK}" stroke-width="2.5"/>`;
  if (graphic === 'sleeves') body += line('M8 52 L28 62 M192 52 L172 62', c2, 8) + line('M60 10 L80 4 Q100 22 120 4 L140 10', c2, 6);
  if (number) body += `<text x="100" y="128" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="56" fill="${c2}" stroke="${INK}" stroke-width="2.5">${number}</text>`;
  if (graphic === 'varsity') body += `<path d="M28 34 L4 180 L30 188 L52 96 Z M182 34 L206 180 L180 188 L158 96 Z" fill="${c2}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><text x="74" y="98" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="40" fill="${c2}" stroke="${INK}" stroke-width="2">D</text>`;
  return svg(S.w, S.h, body, defs);
}

const url = (spec) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(draw(spec))}`;

const CATALOG = [
  // tops
  ['white-tee', 'tops', 'tee', '#fbfbf8', {}, ['casual']],
  ['black-tee', 'tops', 'tee', '#232228', {}, ['casual', 'street']],
  ['star-tee', 'tops', 'tee', '#f2d64b', { graphic: 'star', c2: '#ff5c93' }, ['y2k', 'casual']],
  ['baby-tee', 'tops', 'tee', '#c9b6ff', { graphic: 'heart', c2: '#ff8fbf' }, ['y2k', 'soft']],
  ['green-jersey', 'tops', 'tee', '#1f8a4c', { graphic: 'sleeves', number: '10', c2: '#ffffff' }, ['sporty', 'street', 'afro drip']],
  ['stripe-long', 'tops', 'longsleeve', '#22305a', { pattern: 'stripes', c2: '#f5f5f2' }, ['vintage', 'casual']],
  ['ankara-shirt', 'tops', 'tee', '#e0622c', { pattern: 'ankara', c2: '#1d4fa8', c3: '#f2c94c' }, ['afro drip', 'going out']],
  ['pink-tank', 'tops', 'tank', '#ff8fbf', {}, ['soft', 'going out']],
  // bottoms
  ['blue-jeans', 'bottoms', 'jeans', '#5a7bb5', { pattern: 'denim' }, ['casual', 'street']],
  ['light-flares', 'bottoms', 'flares', '#9cc0e6', { pattern: 'denim' }, ['y2k', 'vintage']],
  ['black-cargo', 'bottoms', 'cargo', '#2b2b30', {}, ['street']],
  ['camo-cargo', 'bottoms', 'cargo', '#77763f', { pattern: 'camo', c2: '#4b5a2a', c3: '#a39a6a' }, ['street', 'sporty']],
  ['denim-shorts', 'bottoms', 'shorts', '#6e96cd', { pattern: 'denim' }, ['casual']],
  ['plaid-skirt', 'bottoms', 'skirt', '#b5122c', { pattern: 'plaid', c2: '#1b1b1f', c3: '#f2d64b' }, ['y2k', 'vintage']],
  ['black-skirt', 'bottoms', 'skirt', '#1b1b1f', {}, ['going out']],
  // dresses
  ['ankara-dress', 'dresses', 'dress', '#2fa77a', { pattern: 'ankara', c2: '#f2c94c', c3: '#8a2be2' }, ['afro drip', 'going out']],
  ['slip-dress', 'dresses', 'dress', '#1b1b1f', {}, ['going out', 'formal']],
  ['pink-dress', 'dresses', 'dress', '#ffb3d1', {}, ['soft', 'y2k']],
  // outerwear
  ['grey-hoodie', 'outerwear', 'hoodie', '#9a9aa2', {}, ['cozy', 'street']],
  ['leather-jacket', 'outerwear', 'jacket', '#1d1c22', {}, ['street', 'going out']],
  ['varsity', 'outerwear', 'jacket', '#b5122c', { graphic: 'varsity', c2: '#f5f5f2' }, ['vintage', 'sporty']],
  ['denim-jacket', 'outerwear', 'jacket', '#5a7bb5', { pattern: 'denim' }, ['casual', 'vintage']],
  // shoes
  ['white-sneakers', 'shoes', 'sneakers', '#f5f5f2', {}, ['casual', 'street']],
  ['red-sneakers', 'shoes', 'sneakers', '#d23a3a', {}, ['sporty', 'street']],
  ['lime-heels', 'shoes', 'heels', '#b8d94a', {}, ['going out', 'y2k']],
  ['black-boots', 'shoes', 'boots', '#2b2228', {}, ['street', 'cozy']],
  // bags
  ['red-bag', 'bags', 'shoulder', '#d23a3a', {}, ['y2k', 'going out']],
  ['canvas-tote', 'bags', 'tote', '#efe4cc', {}, ['casual']],
  // extras
  ['black-cap', 'accessories', 'cap', '#1b1b1f', {}, ['street', 'sporty']],
  ['lilac-beanie', 'accessories', 'beanie', '#8a6cf0', {}, ['cozy']],
  ['gold-chain', 'accessories', 'chain', '#e9c46a', {}, ['street', 'afro drip']],
  ['shades', 'accessories', 'glasses', '#1b1b1f', {}, ['going out', 'street']],
];

export const BUILTINS = CATALOG.map(([id, category, shape, color, spec, tags]) => ({
  id: `starter-${id}`,
  builtin: true,
  category,
  shape: ['cargo'].includes(shape) ? 'jeans' : shape === 'hoodie' || shape === 'jacket' ? shape : shape,
  color,
  colorName: colorName(color),
  tags,
  name: id.replace(/-/g, ' '),
  url: url({ shape, color, ...spec }),
  createdAt: 0,
}));

export const isBuiltin = (id) => typeof id === 'string' && id.startsWith('starter-');
