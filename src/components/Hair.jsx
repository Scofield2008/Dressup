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
    case 'long':
      return <path d="M38 94 C34 26 166 26 162 94 L170 204 Q140 216 100 212 Q60 216 30 204 Z" fill={d} {...sw} />;
    case 'silk-press':
      return (
        <g>
          <path d="M38 94 C34 26 166 26 162 94 L166 226 Q100 236 34 226 Z" fill={d} {...sw} />
          <path d="M60 120 L56 220 M140 120 L144 220" stroke="rgba(255,255,255,.18)" strokeWidth="5" />
        </g>
      );
    case 'afro':
      return <Bumpy cx={100} cy={80} r={70} c={d} n={22} br={13} />;
    case 'afro-puff':
      return (
        <g>
          <Bumpy cx={100} cy={10} r={30} c={d} n={14} br={10} />
          <rect x="82" y="34" width="36" height="9" rx="4" fill={a.beads ? '#e9c46a' : '#ff8fbf'} {...sw} />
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
    case 'twists': {
      const faded = usesSides(h) && a.sides && a.sides !== 'none';
      return <g>{haloStrands({ from: faded ? 214 : 190, to: faded ? 326 : 350, step: 10, len: faded ? 26 : 40, w: 9, c: d, droop: 150, topShort: 0.4, sideLong: 0.8 })}</g>;
    }
    case 'starter-locs': {
      const faded = usesSides(h) && a.sides && a.sides !== 'none';
      return <g>{haloStrands({ from: faded ? 216 : 196, to: faded ? 324 : 344, step: 13, len: 16, w: 12, c: d, droop: 40, Comp: Loc })}</g>;
    }
    case 'space-buns':
      return (
        <g>
          <Bumpy cx={48} cy={30} r={18} c={d} n={10} br={8} />
          <Bumpy cx={152} cy={30} r={18} c={d} n={10} br={8} />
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
  const pieces = [];

  if (faded) pieces.push(<SideFade key="fade" uid={uid} sides={sides} c={c} />);

  switch (h) {
    case 'bald':
      pieces.push(<path key="shine" d="M70 46 Q90 38 112 42" stroke="rgba(255,255,255,.5)" strokeWidth="5" fill="none" strokeLinecap="round" />);
      break;
    case 'buzz':
      pieces.push(<path key="b" d={base} fill={c} opacity=".88" {...sw} strokeWidth="1.6" />);
      pieces.push(<g key="s" fill="rgba(0,0,0,.25)">{grid(56, 144, 30, 62, 7, inCrown).map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r=".9" />)}</g>);
      break;
    case 'waves':
      pieces.push(<path key="b" d={base} fill={c} {...sw} />);
      pieces.push(
        <g key="w" fill="none" stroke={shadeHex(c, 0.22)} strokeWidth="2.2" strokeLinecap="round">
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${62 + i * 8} ${62 - i * 7} Q100 ${44 - i * 7} ${138 - i * 8} ${62 - i * 7}`} />)}
        </g>
      );
      break;
    case 'twa':
      pieces.push(<Bumpy key="t" cx={100} cy={58} r={44} c={c} n={16} br={9} />);
      pieces.push(<path key="cut" d="M44 92 C50 70 72 62 100 62 C128 62 150 70 156 92 L160 120 L40 120 Z" fill="none" />);
      pieces.push(<Coils key="co" c={c} pts={grid(64, 136, 26, 58, 9, inCrown)} />);
      break;
    case 'sponge':
      pieces.push(<path key="b" d={base} fill={c} {...sw} />);
      pieces.push(<Coils key="co" c={c} r={4.2} pts={grid(54, 146, 24, 66, 9, (x, y) => ((x - 100) / 52) ** 2 + ((y - 64) / 42) ** 2 < 1 && y < 68)} />);
      break;
    case 'curly-top':
      pieces.push(<path key="b" d={CROWN} fill={c} {...sw} />);
      pieces.push(
        <g key="cl" fill={c} {...sw} strokeWidth="1.8">
          {[[60, 54], [72, 38], [88, 28], [106, 26], [124, 32], [138, 46], [80, 54], [100, 44], [120, 54], [142, 62]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={11} />)}
        </g>
      );
      pieces.push(<Coils key="co" c={c} r={3} pts={[[72, 38], [106, 26], [124, 32], [88, 28], [60, 54], [138, 46]]} />);
      break;
    case 'high-top':
    case 'flat-top': {
      const top = h === 'high-top' ? -6 : 16;
      pieces.push(<path key="b" d={`M54 76 L52 ${top + 8} Q100 ${top - 4} 148 ${top + 8} L146 76 C136 64 120 59 100 59 C80 59 64 64 54 76 Z`} fill={c} {...sw} />);
      pieces.push(<Coils key="co" c={c} r={3.4} pts={grid(60, 140, top + 12, 54, 9, () => true)} />);
      break;
    }
    case 'frohawk':
      pieces.push(
        <g key="f" fill={c} {...sw} strokeWidth="1.8">
          {[[100, 64], [100, 48], [100, 32], [100, 18], [88, 40], [112, 40], [90, 58], [110, 58]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={13} />)}
        </g>
      );
      pieces.push(<Coils key="co" c={c} pts={[[100, 18], [92, 34], [108, 34], [100, 50], [90, 60], [110, 60]]} />);
      break;
    case 'twists': {
      pieces.push(<path key="b" d={base} fill={c} {...sw} />);
      // fringe: twists hanging forward over the forehead, tilted out from the middle
      const fringe = [[64, 50, 24, 14], [76, 44, 27, 9], [89, 40, 29, 4], [100, 39, 30, 0], [111, 40, 29, -4], [124, 44, 27, -9], [136, 50, 24, -14]];
      pieces.push(
        <g key="tw">
          {fringe.map(([x, y, len, tilt], i) => <Twist key={i} x={x} y={y} len={len} w={9} c={shadeHex(c, i % 2 ? 0.06 : 0)} tilt={tilt} />)}
        </g>
      );
      break;
    }
    case 'starter-locs': {
      pieces.push(<path key="b" d={base} fill={c} {...sw} />);
      // short thick coils standing up all over the crown
      const coils = [[70, 52, 160], [86, 44, 172], [100, 42, 180], [114, 44, 188], [130, 52, 200], [78, 58, 168], [100, 54, 180], [122, 58, 192], [60, 62, 150], [140, 62, 210]];
      pieces.push(
        <g key="sl">
          {coils.map(([x, y, tilt], i) => <Loc key={i} x={x} y={y} len={15} w={11} c={shadeHex(c, i % 2 ? 0.06 : 0)} tilt={tilt} />)}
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
      pieces.push(<path key="b" d={CAP_FULL} fill={c} {...sw} />);
      pieces.push(
        <g key="grid" stroke="rgba(0,0,0,.28)" strokeWidth="1.3" fill="none">
          {[70, 85, 100, 115, 130].map((x) => <path key={x} d={`M${x} ${62 + Math.abs(x - 100) * 0.2} L${100 + (x - 100) * 0.6} 22`} />)}
          {[34, 46].map((y) => <path key={y} d={`M${56 - (y - 34) * 0.4} ${y + 20} Q100 ${y - 4} ${144 + (y - 34) * 0.4} ${y + 20}`} />)}
        </g>
      );
      pieces.push(
        <g key="fb">
          {[38, 47, 153, 162].map((x, i) => <Braid key={x} x={x} y={88} len={h === 'knotless' ? 118 : 106} w={w} c={c} bead={bead && (i % 2 ? bead : '#ffffff')} />)}
        </g>
      );
      break;
    }
    case 'bantu':
      pieces.push(<path key="b" d={CAP_CROP} fill={c} opacity=".55" {...sw} strokeWidth="1.4" />);
      pieces.push(
        <g key="parts" stroke="rgba(255,220,200,.6)" strokeWidth="1.5" fill="none">
          <path d="M70 62 L84 30 M100 60 L100 26 M130 62 L116 30 M56 74 L80 56 M144 74 L120 56" />
        </g>
      );
      pieces.push(
        <g key="k">
          {[[60, 58], [84, 38], [116, 38], [140, 58], [100, 22]].map(([x, y]) => (
            <g key={`${x}${y}`}>
              <circle cx={x} cy={y} r="12" fill={c} {...sw} strokeWidth="1.8" />
              <path d={`M${x - 6} ${y + 2} a6 6 0 1 1 6 6 a3 3 0 1 1 0 -6`} stroke={shadeHex(c, 0.22)} strokeWidth="1.8" fill="none" />
            </g>
          ))}
        </g>
      );
      break;
    case 'afro':
      pieces.push(<path key="b" d="M44 86 C44 46 70 40 100 40 C130 40 156 46 156 86 C144 64 120 60 100 60 C80 60 56 64 44 86 Z" fill={c} {...sw} />);
      pieces.push(<Coils key="co" c={c} pts={grid(58, 142, 40, 60, 10, () => true)} />);
      break;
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
      pieces.push(
        <g key="c" fill={c} {...sw}>
          {[[44, 84], [50, 60], [66, 42], [86, 32], [108, 30], [130, 38], [148, 56], [156, 82]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={17} />)}
          <path d="M40 98 C44 64 70 56 100 56 C130 56 156 64 160 98 C146 74 124 68 100 68 C76 68 54 74 40 98 Z" stroke="none" />
        </g>
      );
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
    case 'locs':
      pieces.push(<path key="f" d={FRINGE} fill={c} {...sw} />);
      pieces.push(<g key="fl">{[[40, 88], [52, 76], [148, 76], [160, 88]].map(([x, y], i) => <Loc key={x} x={x} y={y} len={78 - i * 0} w={12} c={c} tie={a.beads ? '#e9c46a' : null} />)}</g>);
      pieces.push(<path key="hl" d="M66 40 Q90 28 118 33" stroke={HI} strokeWidth="5" fill="none" strokeLinecap="round" />);
      break;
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
