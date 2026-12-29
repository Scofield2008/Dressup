// Layered hair system: top style + sides (fades) + details (line-up, part, edges, beads) + headwear.
// Head = ellipse centred (100,92), rx 61, ry 57. Hairline ≈ y 60.

export const HAIR_STYLES = [
  { id: 'short', label: 'Short' },
  { id: 'buzz', label: 'Buzz' },
  { id: 'waves', label: '360 Waves' },
  { id: 'twa', label: 'Short Fro' },
  { id: 'sponge', label: 'Sponge Twists' },
  { id: 'twists', label: 'Twists' },
  { id: 'starter-locs', label: 'Starter Locs' },
  { id: 'locs', label: 'Locs' },
  { id: 'loc-bun', label: 'Loc Bun' },
  { id: 'curly-top', label: 'Curly Top' },
  { id: 'high-top', label: 'High-Top' },
  { id: 'flat-top', label: 'Flat Top' },
  { id: 'frohawk', label: 'Frohawk' },
  { id: 'cornrows', label: 'Cornrows' },
  { id: 'fulani', label: 'Fulani Braids' },
  { id: 'box-braids', label: 'Box Braids' },
  { id: 'knotless', label: 'Knotless' },
  { id: 'bantu', label: 'Bantu Knots' },
  { id: 'afro', label: 'Afro' },
  { id: 'afro-puff', label: 'Afro Puff' },
  { id: 'space-buns', label: 'Space Buns' },
  { id: 'bun', label: 'Bun' },
  { id: 'ponytail', label: 'Ponytail' },
  { id: 'curly', label: 'Curly' },
  { id: 'long', label: 'Long' },
  { id: 'silk-press', label: 'Silk Press' },
  { id: 'bald', label: 'Bald' },
  { id: 'anime-spiky', label: 'Anime Spikes' },
  { id: 'twintails', label: 'Twin Tails' },
  { id: 'hime', label: 'Hime Cut' },
];
export const SIDES = ['none', 'low fade', 'mid fade', 'high fade', 'taper', 'shaved'];
export const PARTS = ['none', 'side', 'middle', 'design'];
export const HEADWEAR = ['none', 'durag', 'bonnet', 'bandana'];

const ALIAS = { braids: 'box-braids', puffs: 'space-buns' };
export const normHair = (h) => ALIAS[h] || h || 'short';

// styles where the sides/fade setting applies
const CROP = new Set(['short', 'buzz', 'waves', 'twa', 'sponge', 'twists', 'starter-locs', 'curly-top', 'high-top', 'flat-top', 'frohawk', 'cornrows', 'bantu']);
const LONG_BACK = new Set(['long', 'silk-press', 'box-braids', 'knotless', 'fulani', 'locs']);
export const usesSides = (h) => CROP.has(normHair(h));
export const usesBeads = (h) => ['box-braids', 'knotless', 'fulani', 'cornrows', 'locs'].includes(normHair(h));

const INK = '#35263a';
const sw = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' };
const HI = 'rgba(255,255,255,.4)';

export function shadeHex(hex, amt) {
  const n = parseInt((hex || '#000000').slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + 255 * amt)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

const CAP_FULL = 'M40 98 C36 6 164 6 160 98 C152 66 128 58 100 58 C72 58 48 66 40 98 Z';
const CAP_CROP = 'M42 90 C40 16 160 16 158 90 C148 66 126 60 100 60 C74 60 52 66 42 90 Z';
const CROWN = 'M52 76 C48 16 152 16 148 76 C138 64 120 59 100 59 C80 59 62 64 52 76 Z';
const FRINGE = 'M40 100 C34 40 70 24 100 24 C132 24 166 40 160 100 C154 76 142 62 126 57 C116 70 96 74 80 67 C64 70 50 82 40 100 Z';
const HAIRLINE = 'M47 86 C51 68 70 60 100 60 C130 60 149 68 153 86';

const FADES = {
  'low fade': [[0, 0.95], [0.55, 0.7], [1, 0.1]],
  'mid fade': [[0, 1], [0.35, 0.6], [0.75, 0.12], [1, 0.05]],
  'high fade': [[0, 0.55], [0.3, 0.15], [1, 0.04]],
  taper: [[0, 1], [0.78, 0.9], [1, 0.25]],
  shaved: [[0, 0.24], [1, 0.18]],
};

/* ---------- strand helpers ---------- */
function Twist({ x, y, len, w = 9, c, tilt = 0 }) {
  const lines = [];
  for (let i = 5; i < len - 2; i += 5) lines.push(<path key={i} d={`M${x - w / 2 + 1} ${y + i} l${w - 2} -3`} stroke="rgba(0,0,0,.3)" strokeWidth="1.4" />);
  return (
    <g transform={`rotate(${tilt} ${x} ${y})`}>
      <rect x={x - w / 2} y={y} width={w} height={len} rx={w / 2} fill={c} {...sw} strokeWidth="1.8" />
      {lines}
    </g>
  );
}
function Braid({ x, y, len, w = 8, c, bead, tilt = 0 }) {
  const segs = [];
  for (let i = 0; i < len; i += w * 0.95) segs.push(<ellipse key={i} cx={x} cy={y + i + w / 2} rx={w / 2 + 0.6} ry={w / 2 + 0.4} fill={c} {...sw} strokeWidth="1.5" />);
  return (
    <g transform={`rotate(${tilt} ${x} ${y})`}>
      {segs}
      {bead && <circle cx={x} cy={y + len + w * 0.6} r={w * 0.62} fill={bead} stroke={INK} strokeWidth="1.4" />}
    </g>
  );
}
function Loc({ x, y, len, w = 12, c, tilt = 0, tie }) {
  const lines = [];
  for (let i = 8; i < len - 4; i += 9) lines.push(<path key={i} d={`M${x - w / 2 + 2} ${y + i} q${w / 2 - 2} 3 ${w - 4} 0`} stroke="rgba(0,0,0,.25)" strokeWidth="1.5" fill="none" />);
  return (
    <g transform={`rotate(${tilt} ${x} ${y})`}>
      <rect x={x - w / 2} y={y} width={w} height={len} rx={w / 2} fill={c} {...sw} strokeWidth="2" />
      {lines}
      {tie && <path d={`M${x - w / 2} ${y + len * 0.55} h${w}`} stroke={tie} strokeWidth="3.2" />}
    </g>
  );
}
function Bumpy({ cx, cy, r, c, n = 18, br = 12 }) {
  return (
    <g fill={c} {...sw}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return <circle key={i} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={br} />;
      })}
      <circle cx={cx} cy={cy} r={r + 2} stroke="none" />
    </g>
  );
}
function Coils({ pts, c, r = 3.4 }) {
  return (
    <g>
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={shadeHex(c, 0.08)} stroke="rgba(0,0,0,.35)" strokeWidth="1" />
          <path d={`M${x - 1.5} ${y} a1.5 1.5 0 1 1 1.5 1.5`} stroke="rgba(0,0,0,.35)" strokeWidth=".9" fill="none" />
        </g>
      ))}
    </g>
  );
}
// Strands that grow out from the edge of the scalp (drawn behind the face).
// Top strands stand up for volume; side strands droop down around the face.
function haloStrands({ from = 196, to = 344, step = 11, len, w, c, droop = 70, Comp = Twist, extra = {}, topShort = 0.85, sideLong = 0.3 }) {
  const out = [];
  for (let deg = from; deg <= to + 0.1; deg += step) {
    const t = (deg * Math.PI) / 180;
    const x = 100 + 54 * Math.cos(t);
    const y = 92 + 50 * Math.sin(t);
    const dir = deg < 270 ? Math.max(104, deg - (droop * (270 - deg)) / 90) : Math.min(76, deg + (droop * (deg - 270)) / 90 - 360) + (deg + (droop * (deg - 270)) / 90 - 360 > 76 ? 0 : 0);
    const l = len * (topShort + sideLong * Math.abs(Math.cos(t)));
    out.push(<Comp key={deg} x={x} y={y} len={l} w={w} c={shadeHex(c, (Math.round(deg / step) % 2) * 0.05)} tilt={dir - 90} {...extra} />);
  }
  return out;
}

const grid = (x0, x1, y0, y1, step, inside) => {
  const out = [];
  for (let y = y0; y <= y1; y += step) for (let x = x0 + ((y / step) % 2 ? step / 2 : 0); x <= x1; x += step) if (inside(x, y)) out.push([x, y]);
  return out;
};
const inCrown = (x, y) => ((x - 100) / 50) ** 2 + ((y - 62) / 40) ** 2 < 1 && y < 66;

/* ---------- scalp-hugging shapes ---------- */
// Seeded random so a style looks the same every render.
function rng(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const f1 = (n) => Math.round(n * 10) / 10;

// Hair that sits ON the skull: an outer edge t px above the head (bumpy for coily textures)
// and a real hairline across the forehead that dips to the temples.
function capPath({ t = 6, hairline = 62, templeY = 96, bumpy = 0, seed = 7, narrow = 0 }) {
  const rx = 61 + t * 0.55 - narrow;
  const ry = 57 + t;
  const r = rng(seed);
  const a0 = Math.PI - Math.asin(Math.min(0.95, (templeY - 92) / ry));
  const a1 = 3 * Math.PI - a0;
  const N = 44;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const a = a0 + ((a1 - a0) * i) / N;
    const k = bumpy ? bumpy * (0.55 + 0.45 * Math.sin(i * 2.1 + r() * 0.8)) * (i % 2 ? 0.35 : 1) : 0;
    pts.push([100 + (rx + k * 0.6) * Math.cos(a), 92 + (ry + k) * Math.sin(a)]);
  }
  const [lx, ly] = pts[0];
  const [qx, qy] = pts[N];
  const ix = 100 - (rx - 6);
  const jx = 100 + (rx - 6);
  let d = `M${f1(lx)} ${f1(ly)}`;
  for (let i = 1; i <= N; i++) d += ` L${f1(pts[i][0])} ${f1(pts[i][1])}`;
  d += ` L${f1(qx)} ${f1(qy)} L${f1(jx)} ${templeY} C${f1(jx - 2)} ${hairline + 18} ${f1(jx - 18)} ${hairline + 3} 112 ${hairline} Q100 ${hairline - 2} 88 ${hairline} C${f1(ix + 18)} ${hairline + 3} ${f1(ix + 2)} ${hairline + 18} ${f1(ix)} ${templeY} Z`;
  return d;
}
// Same hairline, but a straight-sided "box" top (high-top / flat-top).
function boxTop({ top, templeY = 82, hairline = 62, bumpy = 1.6, seed = 3 }) {
  const r = rng(seed);
  let d = `M50 ${templeY} L48 ${top + 10} Q49 ${top} 60 ${top}`;
  for (let x = 66; x <= 140; x += 6) d += ` L${x} ${f1(top - bumpy * (0.4 + r()))}`;
  d += ` Q151 ${top} 152 ${top + 10} L150 ${templeY} C146 ${hairline + 12} 128 ${hairline + 2} 112 ${hairline} Q100 ${hairline - 2} 88 ${hairline} C72 ${hairline + 2} 54 ${hairline + 12} 50 ${templeY} Z`;
  return d;
}
function bumpyCircle(cx, cy, r, n, amp, seed = 5) {
  const g = rng(seed);
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    const am = (a0 + a1) / 2;
    const R = r + amp * (0.7 + g() * 0.6);
    const p0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)];
    const p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
    const c = [cx + R * 1.06 * Math.cos(am), cy + R * 1.06 * Math.sin(am)];
    d += `${i ? '' : `M${f1(p0[0])} ${f1(p0[1])}`} Q${f1(c[0])} ${f1(c[1])} ${f1(p1[0])} ${f1(p1[1])}`;
  }
  return `${d} Z`;
}
// Highlight colour that still shows on black hair.
const lift = (c, amt = 0.16) => shadeHex(c, amt);
// Tiny curl marks scattered inside a shape (coily texture).
function CurlTexture({ id, d, c, size = 2.6, gap = 7, seed = 11, y0 = -20, y1 = 110 }) {
  const r = rng(seed);
  const marks = [];
  for (let y = y0; y <= y1; y += gap) {
    for (let x = 24 + ((y / gap) % 2) * (gap / 2); x <= 176; x += gap) {
      const jx = x + (r() - 0.5) * gap * 0.7;
      const jy = y + (r() - 0.5) * gap * 0.7;
      const s2 = size * (0.75 + r() * 0.5);
      marks.push(`M${f1(jx - s2)} ${f1(jy)} a${f1(s2)} ${f1(s2)} 0 1 1 ${f1(s2 * 0.9)} ${f1(s2 * 0.9)}`);
    }
  }
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={marks.join(' ')} fill="none" stroke={lift(c, 0.2)} strokeWidth="1.3" strokeLinecap="round" opacity=".75" />
        <path d={marks.join(' ')} fill="none" stroke="rgba(0,0,0,.35)" strokeWidth="1.1" strokeLinecap="round" transform="translate(1.2 1.4)" opacity=".6" />
      </g>
    </g>
  );
}
// Soft shine across the top of the head.
function Sheen({ id, d, strength = 0.22 }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-g`} cx="40%" cy="22%" r="55%">
          <stop offset="0" stopColor="#fff" stopOpacity={strength} />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={d} fill={`url(#${id}-g)`} />
    </g>
  );
}
// Hair with a texture: base fill + texture + sheen + outline.
function TexturedCap({ uid, name, d, c, texture = 'curl', size, gap, seed, strokeOuter = true }) {
  const id = `${uid}-${name}`;
  return (
    <g>
      <path d={d} fill={c} />
      {texture === 'curl' && <CurlTexture id={`${id}-t`} d={d} c={c} size={size} gap={gap} seed={seed} />}
      <Sheen id={id} d={d} strength={0.16} />
      <path d={d} fill="none" {...sw} strokeWidth={strokeOuter ? 2.4 : 0} />
    </g>
  );
}

/* ---------- fade gradient ---------- */
function SideFade({ uid, sides, c }) {
  const stops = FADES[sides];
  if (!stops) return null;
  const id = `${uid}-fade`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {stops.map(([o, a]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a} />)}
        </linearGradient>
      </defs>
      <path d="M38 102 C34 80 41 64 54 57 L52 102 Z" fill={`url(#${id})`} />
      <path d="M162 102 C166 80 159 64 146 57 L148 102 Z" fill={`url(#${id})`} />
    </g>
  );
}

/* ---------- back layer (behind body) ---------- */
export function HairBack({ a, uid }) {
  const h = normHair(a.hair);
  const c = a.hairColor;
  const d = shadeHex(c, -0.07);
  const bead = a.beads ? '#e9c46a' : null;
  const hw = a.headwear;
  if (hw === 'durag') {
    const col = a.headwearColor || '#1b1b1f';
    return (
      <g {...sw}>
        <path d="M138 64 Q176 92 170 150 Q166 186 176 214 L160 216 Q150 180 150 140 Q148 100 130 80 Z" fill={shadeHex(col, -0.08)} />
        <path d="M120 62 Q160 96 152 160 Q148 196 158 222 L142 222 Q132 190 134 150 Q136 104 112 76 Z" fill={col} />
      </g>
    );
  }
  if (hw === 'bonnet') return <circle cx="100" cy="64" r="72" fill={a.headwearColor || '#c9b6ff'} {...sw} />;
  switch (h) {
    case 'anime-spiky':
      return <path d="M40 100 L18 86 L36 74 L16 52 L44 50 L40 100 Z M160 100 L182 86 L164 74 L184 52 L156 50 L160 100 Z" fill={d} {...sw} />;
    case 'twintails':
      return (
        <g>
          <path d="M46 54 Q6 72 12 142 Q16 192 34 222 Q34 176 40 142 Q46 100 58 64 Z" fill={d} {...sw} />
          <path d="M154 54 Q194 72 188 142 Q184 192 166 222 Q166 176 160 142 Q154 100 142 64 Z" fill={d} {...sw} />
        </g>
      );
    case 'hime':
      return <path d="M38 94 C34 26 166 26 162 94 L166 210 L34 210 Z" fill={d} {...sw} />;
    case 'long':
      return <path d="M38 94 C34 26 166 26 162 94 L170 204 Q140 216 100 212 Q60 216 30 204 Z" fill={d} {...sw} />;
    case 'silk-press':
      return (
        <g>
          <path d="M38 94 C34 26 166 26 162 94 L166 226 Q100 236 34 226 Z" fill={d} {...sw} />
          <path d="M60 120 L56 220 M140 120 L144 220" stroke="rgba(255,255,255,.18)" strokeWidth="5" />
        </g>
      );
    case 'afro': {
      const shape = bumpyCircle(100, 74, 76, 30, 5, 21);
      return (
        <g>
          <path d={shape} fill={c} />
          <CurlTexture id={`${uid}-afb`} d={shape} c={c} size={3.2} gap={8} seed={4} y0={-12} y1={164} />
          <path d={shape} fill="none" {...sw} />
        </g>
      );
    }
    case 'afro-puff':
      return (
        <g>
          <path d={bumpyCircle(100, 12, 30, 16, 3.5, 9)} fill={c} {...sw} />
          <CurlTexture id={`${uid}-pf`} d={bumpyCircle(100, 12, 30, 16, 3.5, 9)} c={c} size={2.8} gap={7} seed={8} y0={-24} y1={46} />
          <rect x="84" y="36" width="32" height="8" rx="4" fill={a.beads ? '#e9c46a' : '#ff8fbf'} {...sw} />
        </g>
      );
    case 'bun':
      return <circle cx="100" cy="22" r="22" fill={d} {...sw} />;
    case 'loc-bun':
      return (
        <g>
          <circle cx="100" cy="18" r="26" fill={d} {...sw} />
          {[-14, -5, 4, 13].map((o) => <path key={o} d={`M${100 + o} -4 q${o * 0.3} 22 0 44`} stroke="rgba(0,0,0,.28)" strokeWidth="2" fill="none" />)}
        </g>
      );
    case 'twists':
    case 'starter-locs': {
      // strands hang DOWN behind the ears (gravity), never sticking out like rays
      const faded = usesSides(h) && a.sides && a.sides !== 'none';
      if (faded) return null;
      const loc = h === 'starter-locs';
      const xs = loc ? [40, 50, 150, 160] : [39, 46, 53, 147, 154, 161];
      return (
        <g>
          {xs.map((x, i) => {
            const left = x < 100;
            const Comp = loc ? Loc : Twist;
            return <Comp key={x} x={x} y={left ? 66 + i * 3 : 66 + (xs.length - 1 - i) * 3} len={loc ? 40 : 46} w={loc ? 12 : 9} c={shadeHex(d, i % 2 ? 0.05 : 0)} tilt={left ? 3 : -3} />;
          })}
        </g>
      );
    }
    case 'space-buns':
      return (
        <g>
          {[[50, 34], [150, 34]].map(([x, y], i) => {
            const shape = bumpyCircle(x, y, 20, 12, 3, 30 + i);
            return (
              <g key={x}>
                <path d={shape} fill={c} />
                <CurlTexture id={`${uid}-sb${i}`} d={shape} c={c} size={2.6} gap={6.5} seed={9 + i} y0={0} y1={70} />
                <path d={shape} fill="none" {...sw} />
              </g>
            );
          })}
        </g>
      );
    case 'ponytail':
      return <path d="M118 36 Q182 46 174 124 Q170 174 152 200 Q150 150 142 112 Q134 70 112 44 Z" fill={d} {...sw} />;
    case 'locs':
      return (
        <g>
          {[38, 52, 66, 134, 148, 162].map((x, i) => <Loc key={x} x={x} y={70} len={112 + (i % 3) * 14} c={d} tie={i % 2 ? '#e9c46a' : null} />)}
        </g>
      );
    case 'box-braids':
    case 'fulani':
      return (
        <g>
          {[34, 44, 54, 64, 136, 146, 156, 166].map((x, i) => <Braid key={x} x={x} y={74} len={128 + (i % 3) * 10} w={8} c={d} bead={bead && (i % 2 ? bead : '#ffffff')} />)}
        </g>
      );
    case 'knotless':
      return (
        <g>
          {[33, 41, 49, 57, 65, 135, 143, 151, 159, 167].map((x, i) => <Braid key={x} x={x} y={74} len={140 + (i % 3) * 8} w={6.5} c={d} bead={bead} />)}
        </g>
      );
    default:
      return null;
  }
}

/* ---------- front layer (over face) ---------- */
export function HairFront({ a, uid, hat }) {
  const h = normHair(a.hair);
  const c = a.hairColor;
  const sides = usesSides(h) ? a.sides || 'none' : 'none';
  const faded = sides !== 'none';
  const hw = a.headwear;
  const bead = a.beads ? '#e9c46a' : null;

  if (hat) return null;
  if (hw === 'durag') return <Durag col={a.headwearColor || '#1b1b1f'} />;
  if (hw === 'bonnet') return <Bonnet col={a.headwearColor || '#c9b6ff'} />;

  const base = faded ? CROWN : CAP_CROP;
  const tY = faded ? 76 : 96; // with a fade, the hair stops higher up the temples
  const pieces = [];

  if (faded) pieces.push(<SideFade key="fade" uid={uid} sides={sides} c={c} />);

  switch (h) {
    case 'bald':
      pieces.push(<path key="shine" d="M70 46 Q90 38 112 42" stroke="rgba(255,255,255,.5)" strokeWidth="5" fill="none" strokeLinecap="round" />);
      break;
    case 'buzz': {
      const d = capPath({ t: 1.5, hairline: 62, templeY: tY, seed: 2 });
      pieces.push(<path key="b" d={d} fill={c} opacity=".9" />);
      pieces.push(<CurlTexture key="t" id={`${uid}-bz`} d={d} c={c} size={0.9} gap={4} seed={3} />);
      pieces.push(<path key="o" d={d} fill="none" {...sw} strokeWidth="1.6" />);
      break;
    }
    case 'waves': {
      const d = capPath({ t: 3, hairline: 62, templeY: tY, seed: 5 });
      const id = `${uid}-wv`;
      pieces.push(<path key="b" d={d} fill={c} />);
      pieces.push(
        <g key="w">
          <clipPath id={id}><path d={d} /></clipPath>
          <g clipPath={`url(#${id})`} fill="none" strokeLinecap="round">
            {[10, 18, 26, 34, 42, 50, 58, 66, 74].map((r, i) => (
              <g key={r}>
                <ellipse cx="100" cy="40" rx={r * 1.25} ry={r} stroke="rgba(0,0,0,.4)" strokeWidth="2.6" strokeDasharray={`${10 + i} 4`} />
                <ellipse cx="100" cy="38.6" rx={r * 1.25} ry={r} stroke={lift(c, 0.24)} strokeWidth="1.6" strokeDasharray={`${10 + i} 4`} />
              </g>
            ))}
          </g>
        </g>
      );
      pieces.push(<Sheen key="sh" id={`${uid}-wvs`} d={d} strength={0.2} />);
      pieces.push(<path key="o" d={d} fill="none" {...sw} />);
      break;
    }
    case 'twa':
      pieces.push(<TexturedCap key="t" uid={uid} name="twa" d={capPath({ t: 13, hairline: 62, templeY: tY, bumpy: 3.2, seed: 9 })} c={c} size={2.7} gap={6.5} seed={12} />);
      break;
    case 'sponge': {
      const d = capPath({ t: 11, hairline: 62, templeY: tY, bumpy: 2.4, seed: 4 });
      const r = rng(31);
      const nubs = grid(46, 154, 26, 64, 8.5, (x, y) => ((x - 100) / 60) ** 2 + ((y - 92) / 66) ** 2 < 1 && y < 64 - Math.abs(x - 100) * 0.04 + (Math.abs(x - 100) > 40 ? 14 : 0));
      pieces.push(<path key="b" d={d} fill={c} />);
      pieces.push(
        <g key="n">
          {nubs.map(([x, y], i) => {
            const jx = x + (r() - 0.5) * 3;
            const jy = y + (r() - 0.5) * 3;
            return (
              <g key={i}>
                <circle cx={jx + 0.8} cy={jy + 1} r="3.6" fill="rgba(0,0,0,.35)" />
                <circle cx={jx} cy={jy} r="3.4" fill={lift(c, 0.1)} />
                <path d={`M${f1(jx - 1.6)} ${f1(jy)} a1.6 1.6 0 1 1 1.6 1.6`} stroke={lift(c, 0.3)} strokeWidth=".9" fill="none" />
              </g>
            );
          })}
        </g>
      );
      pieces.push(<path key="o" d={d} fill="none" {...sw} />);
      break;
    }
    case 'curly-top':
      pieces.push(<TexturedCap key="t" uid={uid} name="ct" d={capPath({ t: 20, hairline: 62, templeY: faded ? 74 : tY, bumpy: 5, seed: 14, narrow: 6 })} c={c} size={3.6} gap={8} seed={5} />);
      break;
    case 'high-top':
    case 'flat-top':
      pieces.push(<TexturedCap key="t" uid={uid} name="ht" d={boxTop({ top: h === 'high-top' ? -8 : 18, templeY: faded ? 80 : tY, hairline: 62 })} c={c} size={2.6} gap={6.5} seed={6} />);
      break;
    case 'frohawk': {
      const d = 'M74 64 C70 40 74 8 86 -2 Q100 -10 114 -2 C126 8 130 40 126 64 Q113 60 100 61 Q87 60 74 64 Z';
      pieces.push(<path key="sc" d={capPath({ t: 1, hairline: 62, templeY: 82, seed: 2 })} fill={c} opacity=".35" />);
      pieces.push(<TexturedCap key="t" uid={uid} name="fh" d={bumpyCircle(100, 30, 1, 1, 0) && d} c={c} size={3} gap={7} seed={8} />);
      break;
    }
    case 'twists':
    case 'starter-locs': {
      const loc = h === 'starter-locs';
      const d = capPath({ t: loc ? 10 : 8, hairline: 60, templeY: tY, bumpy: 2.6, seed: 17 });
      pieces.push(<TexturedCap key="b" uid={uid} name="tw" d={d} c={c} texture="none" />);
      // strands start up on the crown and fall forward/outward, ending just over the hairline
      const r = rng(loc ? 41 : 23);
      const Comp = loc ? Loc : Twist;
      const row = loc ? [58, 72, 86, 100, 114, 128, 142] : [54, 64, 74, 84, 94, 106, 116, 126, 136, 146];
      pieces.push(
        <g key="st">
          {row.map((x, i) => {
            const off = (x - 100) / 50;
            const y = 34 + Math.abs(off) ** 2 * 22 - (loc ? 4 : 0);
            const len = (loc ? 28 : 34) - Math.abs(off) * 6 + r() * 4;
            return <Comp key={x} x={x} y={y} len={len} w={loc ? 12 : 9} c={shadeHex(c, i % 2 ? 0.07 : 0)} tilt={-off * 18} />;
          })}
        </g>
      );
      break;
    }
    case 'cornrows': {
      const rows = [52, 63, 74, 86, 100, 114, 126, 137, 148];
      pieces.push(
        <g key="rows" fill="none" strokeLinecap="round">
          {rows.map((x) => {
            const y0 = 64 + Math.abs(x - 100) * 0.42;
            const d = `M${x} ${y0} Q${x + (x - 100) * 0.08} 44 ${100 + (x - 100) * 0.5} 30`;
            return (
              <g key={x}>
                <path d={d} stroke={INK} strokeWidth="10.5" />
                <path d={d} stroke={c} strokeWidth="8" />
                <path d={d} stroke={shadeHex(c, 0.2)} strokeWidth="3" strokeDasharray="2.5 3.5" />
              </g>
            );
          })}
        </g>
      );
      break;
    }
    case 'fulani':
      pieces.push(<FulaniTop key="fu" c={c} />);
      pieces.push(<Braid key="l" x={44} y={92} len={96} w={8} c={c} bead={bead || '#e9c46a'} />);
      pieces.push(<Braid key="r" x={156} y={92} len={96} w={8} c={c} bead={bead || '#e9c46a'} />);
      break;
    case 'box-braids':
    case 'knotless': {
      const w = h === 'knotless' ? 6.5 : 8;
      const d = capPath({ t: 5, hairline: 60, templeY: 100, seed: 3 });
      const id = `${uid}-bg`;
      pieces.push(<path key="b" d={d} fill={c} />);
      // parted sections that follow the curve of the head, each braid root a little raised
      pieces.push(
        <g key="grid">
          <clipPath id={id}><path d={d} /></clipPath>
          <g clipPath={`url(#${id})`} fill="none">
            {[-48, -34, -20, -7, 7, 20, 34, 48].map((o) => <path key={o} d={`M${100 + o * 1.25} 108 Q${100 + o * 1.05} 62 ${100 + o * 0.4} 22`} stroke={lift(c, 0.12)} strokeWidth={w * 0.95} strokeLinecap="round" />)}
            {[-48, -34, -20, -7, 7, 20, 34, 48].map((o) => <path key={`p${o}`} d={`M${100 + o * 1.25} 108 Q${100 + o * 1.05} 62 ${100 + o * 0.4} 22`} stroke="rgba(0,0,0,.4)" strokeWidth="1.2" strokeDasharray="3 3" />)}
            {[-41, -27, -13, 0, 13, 27, 41].map((o) => <path key={`l${o}`} d={`M${100 + o * 1.25} 108 Q${100 + o * 1.05} 62 ${100 + o * 0.4} 22`} stroke="rgba(255,225,205,.35)" strokeWidth="1.2" />)}
          </g>
        </g>
      );
      pieces.push(<Sheen key="sh" id={`${uid}-bgs`} d={d} strength={0.16} />);
      pieces.push(<path key="o" d={d} fill="none" {...sw} />);
      pieces.push(
        <g key="fb">
          {[38, 47, 153, 162].map((x, i) => <Braid key={x} x={x} y={88} len={h === 'knotless' ? 118 : 106} w={w} c={c} bead={bead && (i % 2 ? bead : '#ffffff')} />)}
        </g>
      );
      break;
    }
    case 'bantu': {
      const d = capPath({ t: 2, hairline: 62, templeY: tY, seed: 2 });
      pieces.push(<path key="b" d={d} fill={c} />);
      pieces.push(<path key="parts" d="M74 64 L86 40 M100 61 L100 34 M126 64 L114 40 M54 80 L76 58 M146 80 L124 58" stroke="rgba(255,220,200,.55)" strokeWidth="1.5" fill="none" />);
      pieces.push(<path key="o" d={d} fill="none" {...sw} strokeWidth="1.8" />);
      // knots sit ON the scalp (head top is y≈35), each a spiral of hair
      pieces.push(
        <g key="k">
          {[[58, 66, 10], [80, 46, 11], [120, 46, 11], [142, 66, 10], [100, 36, 12]].map(([x, y, r]) => (
            <g key={`${x}${y}`}>
              <ellipse cx={x + 1} cy={y + 4} rx={r} ry={r * 0.55} fill="rgba(0,0,0,.25)" />
              <circle cx={x} cy={y} r={r} fill={c} {...sw} strokeWidth="1.8" />
              <path d={`M${x - r * 0.55} ${y + 1} a${r * 0.55} ${r * 0.55} 0 1 1 ${r * 0.55} ${r * 0.55} a${r * 0.28} ${r * 0.28} 0 1 1 0 -${r * 0.55}`} stroke={lift(c, 0.26)} strokeWidth="1.8" fill="none" />
            </g>
          ))}
        </g>
      );
      break;
    }
    case 'afro': {
      // only the hairline sits in front of the face; the volume is the back layer, same texture
      const d = capPath({ t: 0, hairline: 60, templeY: 100, seed: 2 });
      pieces.push(<path key="b" d={d} fill={c} />);
      pieces.push(<CurlTexture key="t" id={`${uid}-aff`} d={d} c={c} size={3.2} gap={8} seed={4} y0={-12} y1={164} />);
      pieces.push(<path key="hl" d="M44 100 C46 80 66 63 88 61 Q100 59 112 61 C134 63 154 80 156 100" fill="none" {...sw} />);
      break;
    }
    case 'afro-puff':
    case 'bun':
    case 'space-buns':
    case 'ponytail':
    case 'loc-bun':
      pieces.push(<path key="b" d="M42 98 C36 8 164 8 158 98 C150 66 126 58 100 58 C74 58 50 66 42 98 Z" fill={c} {...sw} />);
      pieces.push(<path key="hl" d="M66 40 Q84 30 98 30" stroke={HI} strokeWidth="4" fill="none" strokeLinecap="round" />);
      if (h === 'loc-bun') {
        pieces.push(<g key="lt" stroke="rgba(0,0,0,.25)" strokeWidth="1.8" fill="none">{[64, 80, 100, 120, 136].map((x) => <path key={x} d={`M${x} ${62 + Math.abs(x - 100) * 0.3} Q${x + (100 - x) * 0.2} 40 ${100 + (x - 100) * 0.4} 20`} />)}</g>);
      }
      break;
    case 'curly':
      pieces.push(<TexturedCap key="t" uid={uid} name="cu" d={capPath({ t: 16, hairline: 60, templeY: 112, bumpy: 6, seed: 19 })} c={c} size={4} gap={8.5} seed={21} />);
      break;
    case 'anime-spiky':
      pieces.push(<path key="b" d="M40 100 C34 62 42 44 52 36 L42 8 L68 26 L74 -6 L92 20 L104 -12 L116 18 L134 -6 L136 26 L162 10 L150 42 C164 60 164 80 160 100 C154 76 142 66 130 61 L124 86 L112 64 L100 88 L90 64 L78 84 L72 62 C58 68 46 80 40 100 Z" fill={c} {...sw} />);
      pieces.push(<path key="hl" d="M62 34 L72 18 M96 22 L104 4 M126 24 L132 10" stroke={HI} strokeWidth="4" fill="none" strokeLinecap="round" />);
      break;
    case 'twintails':
      pieces.push(<path key="f" d={FRINGE} fill={c} {...sw} />);
      pieces.push(<path key="hl" d="M66 40 Q90 28 118 33" stroke={HI} strokeWidth="5" fill="none" strokeLinecap="round" />);
      pieces.push(<g key="ties">{[48, 152].map((x) => <circle key={x} cx={x} cy="58" r="6.5" fill="#ff5c93" {...sw} strokeWidth="2" />)}</g>);
      break;
    case 'hime':
      pieces.push(<path key="b" d="M40 98 C34 10 166 10 160 98 L160 84 L40 84 Z" fill={c} {...sw} />);
      pieces.push(<path key="s" d="M38 84 L36 140 L56 140 L56 86 Z M162 84 L164 140 L144 140 L144 86 Z" fill={c} {...sw} />);
      pieces.push(<path key="hl" d="M60 44 Q82 30 112 32" stroke={HI} strokeWidth="5" fill="none" strokeLinecap="round" />);
      break;
    case 'long':
      pieces.push(<path key="s" d="M40 100 L34 168 Q44 132 52 104 Z M160 100 L166 168 Q156 132 148 104 Z" fill={c} {...sw} />);
      pieces.push(<path key="f" d={FRINGE} fill={c} {...sw} />);
      pieces.push(<path key="hl" d="M66 40 Q90 28 118 33" stroke={HI} strokeWidth="5" fill="none" strokeLinecap="round" />);
      break;
    case 'silk-press':
      pieces.push(<path key="b" d="M40 108 C34 10 166 10 160 108 C154 78 132 60 104 58 L100 34 L96 58 C68 60 46 78 40 108 Z" fill={c} {...sw} />);
      pieces.push(<path key="s" d="M40 104 L36 182 Q44 150 54 106 Z M160 104 L164 182 Q156 150 146 106 Z" fill={c} {...sw} />);
      pieces.push(<path key="hl" d="M58 52 Q74 36 92 34 M108 34 Q128 36 142 52" stroke={HI} strokeWidth="5" fill="none" strokeLinecap="round" />);
      break;
    case 'locs': {
      const d = capPath({ t: 8, hairline: 58, templeY: 102, bumpy: 1.4, seed: 6 });
      const id = `${uid}-lc`;
      pieces.push(<path key="b" d={d} fill={c} />);
      pieces.push(
        <g key="parts">
          <clipPath id={id}><path d={d} /></clipPath>
          <g clipPath={`url(#${id})`} fill="none">
            {[-44, -30, -16, -3, 10, 24, 38].map((o) => <path key={o} d={`M${100 + o * 1.3} 110 Q${100 + o * 1.1} 64 ${100 + o * 0.5} 24`} stroke={lift(c, 0.1)} strokeWidth="11" strokeLinecap="round" />)}
            {[-37, -23, -10, 3, 17, 31].map((o) => <path key={`p${o}`} d={`M${100 + o * 1.3} 110 Q${100 + o * 1.1} 64 ${100 + o * 0.5} 24`} stroke="rgba(0,0,0,.4)" strokeWidth="1.4" />)}
          </g>
        </g>
      );
      pieces.push(<Sheen key="sh" id={`${uid}-lcs`} d={d} strength={0.15} />);
      pieces.push(<path key="o" d={d} fill="none" {...sw} />);
      // a few locs fall in front, framing the face
      pieces.push(<g key="fl">{[[42, 92, 4], [54, 84, 2], [146, 84, -2], [158, 92, -4]].map(([x, y, t]) => <Loc key={x} x={x} y={y} len={76} w={11} c={shadeHex(c, x % 2 ? 0.05 : 0)} tilt={t} tie={a.beads ? '#e9c46a' : null} />)}</g>);
      break;
    }
    default: // short
      pieces.push(<path key="f" d={faded ? CROWN : FRINGE} fill={c} {...sw} />);
      pieces.push(<path key="hl" d="M68 40 Q90 30 116 34" stroke={HI} strokeWidth="5" fill="none" strokeLinecap="round" />);
  }

  // details
  if (a.lineup && usesSides(h) && !['cornrows', 'bald', 'twists'].includes(h)) {
    pieces.push(<path key="lu" d={HAIRLINE} fill="none" stroke={shadeHex(c, -0.2)} strokeWidth="2.6" strokeLinecap="round" />);
  }
  if (a.part === 'side' && h !== 'bald') pieces.push(<path key="pt" d="M78 60 L70 30" stroke="rgba(255,225,205,.75)" strokeWidth="2.4" strokeLinecap="round" />);
  if (a.part === 'middle' && h !== 'bald') pieces.push(<path key="pt" d="M100 60 L100 26" stroke="rgba(255,225,205,.75)" strokeWidth="2.4" strokeLinecap="round" />);
  if (a.part === 'design') pieces.push(<path key="ds" d="M146 62 l7 6 l-7 6 l7 6 M54 62 l-7 6 l7 6 l-7 6" stroke="rgba(255,225,205,.85)" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />);
  if (a.edges && h !== 'bald') {
    pieces.push(
      <g key="edges" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round">
        <path d="M52 76 q-7 5 -2 11 q5 3 7 -2" />
        <path d="M148 76 q7 5 2 11 q-5 3 -7 -2" />
        <path d="M90 62 q4 6 10 2 M100 64 q6 5 11 0" />
      </g>
    );
  }
  if (hw === 'bandana') pieces.push(<Bandana key="bd" col={a.headwearColor || '#d23a3a'} />);
  return <g>{pieces}</g>;
}

function FulaniTop({ c }) {
  const rows = [56, 70, 130, 144];
  return (
    <g fill="none" strokeLinecap="round">
      {rows.map((x) => {
        const d = `M${x} ${66 + Math.abs(x - 100) * 0.4} Q${x + (100 - x) * 0.25} 46 ${100 + (x - 100) * 0.3} 28`;
        return (
          <g key={x}>
            <path d={d} stroke={INK} strokeWidth="10.5" />
            <path d={d} stroke={c} strokeWidth="8" />
            <path d={d} stroke={shadeHex(c, 0.2)} strokeWidth="3" strokeDasharray="2.5 3.5" />
          </g>
        );
      })}
      <path d="M100 62 L100 22" stroke={INK} strokeWidth="11" />
      <path d="M100 62 L100 22" stroke={c} strokeWidth="8.5" />
      <path d="M100 62 L100 22" stroke={shadeHex(c, 0.2)} strokeWidth="3" strokeDasharray="2.5 3.5" />
      <circle cx="100" cy="58" r="4" fill="#e9c46a" stroke={INK} strokeWidth="1.2" />
    </g>
  );
}

function Durag({ col }) {
  return (
    <g>
      <path d="M38 96 C32 2 168 2 162 96 C152 72 128 64 100 64 C72 64 48 72 38 96 Z" fill={col} {...sw} />
      <path d="M100 8 L100 64" stroke={shadeHex(col, 0.18)} strokeWidth="2.4" />
      <path d="M40 92 C48 72 72 66 100 66 C128 66 152 72 160 92" stroke={shadeHex(col, -0.15)} strokeWidth="5" fill="none" />
      <path d="M64 26 Q84 14 100 14" stroke="rgba(255,255,255,.45)" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M118 18 Q138 24 146 40" stroke="rgba(255,255,255,.3)" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  );
}
function Bonnet({ col }) {
  const scal = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const x = 36 + t * 128;
    const y = 96 - Math.sin(t * Math.PI) * 36;
    scal.push(<circle key={i} cx={x} cy={y} r="8" />);
  }
  return (
    <g>
      <path d="M36 92 C30 -10 170 -10 164 92 C150 64 126 58 100 58 C74 58 50 64 36 92 Z" fill={col} {...sw} />
      <g fill={shadeHex(col, -0.08)} {...sw} strokeWidth="1.6">{scal}</g>
      <path d="M62 24 Q84 10 104 12" stroke="rgba(255,255,255,.5)" strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>
  );
}
function Bandana({ col }) {
  return (
    <g {...sw}>
      <path d="M40 74 C52 52 76 46 100 46 C124 46 148 52 160 74 L158 88 C146 68 124 62 100 62 C76 62 54 68 42 88 Z" fill={col} />
      <path d="M156 80 l18 -6 l-4 12 l12 8 l-18 2 z" fill={shadeHex(col, -0.1)} />
      <g fill="#fff" stroke="none" opacity=".8">
        {[60, 80, 100, 120, 140].map((x) => <circle key={x} cx={x} cy={58 + Math.abs(x - 100) * 0.18} r="1.8" />)}
      </g>
    </g>
  );
}
