// Room decor: wallpapers, floors and furniture for "My Room". Price 0 = free for everyone.
// Each piece draws itself in its own w×h box; in the room it stands on its (x, y) anchor (bottom centre).
// Ids and prices feed the database price list (scripts/shop-sql.mjs), so the server knows them too.

const INK = '#35263a';
const s = { stroke: INK, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' };

export const ROOM_W = 320;
export const ROOM_H = 260;
export const WALL_H = 170;

/* ───── wallpapers (draw the 320×170 back wall) ───── */
const stripes = (a, b, w = 20) => (
  <>
    <rect width={ROOM_W} height={WALL_H} fill={a} />
    {Array.from({ length: Math.ceil(ROOM_W / (w * 2)) }, (_, i) => <rect key={i} x={i * w * 2} width={w} height={WALL_H} fill={b} />)}
  </>
);
const dots = (bg, fg, step, node) => (
  <>
    <rect width={ROOM_W} height={WALL_H} fill={bg} />
    {Array.from({ length: Math.ceil(WALL_H / step) }, (_, r) => Array.from({ length: Math.ceil(ROOM_W / step) + 1 }, (_, c) => (
      <g key={`${r}-${c}`} transform={`translate(${c * step + (r % 2 ? step / 2 : 0)} ${r * step + step / 2})`} fill={fg}>{node}</g>
    )))}
  </>
);
const star = <path d="M0 -6 L1.8 -1.8 L6 0 L1.8 1.8 L0 6 L-1.8 1.8 L-6 0 L-1.8 -1.8 Z" />;
const heart = <path d="M0 4 C-6 0 -6 -5 -2.6 -5.2 C-1.2 -5.3 0 -4 0 -3 C0 -4 1.2 -5.3 2.6 -5.2 C6 -5 6 0 0 4Z" />;
const butterfly = <path d="M0 0 C-2 -6 -8 -6 -7 -1 C-7 2 -3 3 0 0 Z M0 0 C2 -6 8 -6 7 -1 C7 2 3 3 0 0 Z" />;

export const WALLS = [
  { id: 'decor-wall-lilac', name: 'Lilac paint', price: 0, draw: () => <rect width={ROOM_W} height={WALL_H} fill="#d9ccf5" /> },
  { id: 'decor-wall-cream', name: 'Cream paint', price: 0, draw: () => <rect width={ROOM_W} height={WALL_H} fill="#f6eedd" /> },
  { id: 'decor-wall-candy', name: 'Candy stripes', price: 120, draw: () => stripes('#ffd6e6', '#ffc2da') },
  { id: 'decor-wall-mint', name: 'Mint stripes', price: 120, draw: () => stripes('#d8f3e6', '#c3ead8', 14) },
  { id: 'decor-wall-hearts', name: 'Heart print', price: 160, draw: () => dots('#ffe4ef', '#ff9cc4', 28, heart) },
  { id: 'decor-wall-stars', name: 'Night stars', price: 180, draw: () => dots('#2b2f63', '#f2d64b', 30, star) },
  { id: 'decor-wall-butterfly', name: 'Y2K butterflies', price: 220, draw: () => dots('#e7dcff', '#a88bf0', 34, butterfly) },
  {
    id: 'decor-wall-checker', name: 'Checkerboard', price: 150,
    draw: () => (
      <>
        <rect width={ROOM_W} height={WALL_H} fill="#fbfbf8" />
        {Array.from({ length: 9 }, (_, r) => Array.from({ length: 16 }, (_, c) => ((r + c) % 2 ? <rect key={`${r}-${c}`} x={c * 20} y={r * 20} width="20" height="20" fill="#ffb3d1" /> : null)))}
      </>
    ),
  },
  {
    id: 'decor-wall-brick', name: 'Loft brick', price: 160,
    draw: () => (
      <>
        <rect width={ROOM_W} height={WALL_H} fill="#c7705a" />
        {Array.from({ length: 12 }, (_, r) => (
          <g key={r}>
            <path d={`M0 ${r * 15} H${ROOM_W}`} stroke="#e8c7b8" strokeWidth="2" />
            {Array.from({ length: 11 }, (_, c) => <path key={c} d={`M${c * 32 + (r % 2 ? 16 : 0)} ${r * 15} v15`} stroke="#e8c7b8" strokeWidth="2" />)}
          </g>
        ))}
      </>
    ),
  },
  {
    id: 'decor-wall-wood', name: 'Wood panels', price: 140,
    draw: () => (
      <>
        <rect width={ROOM_W} height={WALL_H} fill="#c99a6b" />
        {Array.from({ length: 17 }, (_, i) => <path key={i} d={`M${i * 20} 0 V${WALL_H}`} stroke="#a87a4e" strokeWidth="2" />)}
      </>
    ),
  },
  {
    id: 'decor-wall-clouds', name: 'Dreamy clouds', price: 200,
    draw: () => (
      <>
        <rect width={ROOM_W} height={WALL_H} fill="#bfe3ff" />
        {[[40, 40], [150, 24], [250, 56], [90, 110], [220, 128], [300, 100]].map(([x, y]) => (
          <path key={`${x}${y}`} d={`M${x - 22} ${y} a10 10 0 0 1 12 -10 a12 12 0 0 1 22 -2 a10 10 0 0 1 12 12 Z`} fill="#fff" opacity=".9" />
        ))}
      </>
    ),
  },
  {
    id: 'decor-wall-ankara', name: 'Ankara print', price: 240,
    draw: () => (
      <>
        <rect width={ROOM_W} height={WALL_H} fill="#e0622c" />
        {Array.from({ length: 6 }, (_, r) => Array.from({ length: 9 }, (_, c) => (
          <g key={`${r}-${c}`} transform={`translate(${c * 38 + (r % 2 ? 19 : 0)} ${r * 32 + 10})`}>
            <circle r="11" fill="#1d4fa8" /><circle r="6" fill="#f2c94c" /><circle r="2.5" fill="#e0622c" />
          </g>
        )))}
      </>
    ),
  },
];

/* ───── floors (draw the 320×90 band under the wall) ───── */
const boards = (a, b) => (
  <>
    <rect width={ROOM_W} height={ROOM_H - WALL_H} fill={a} />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M0 ${i * 16 + 8} H${ROOM_W}`} stroke={b} strokeWidth="2" />)}
    {Array.from({ length: 30 }, (_, i) => <path key={`v${i}`} d={`M${(i * 53) % ROOM_W} ${Math.floor(i / 6) * 16 + 8} v16`} stroke={b} strokeWidth="2" />)}
  </>
);
const tiles = (a, b, n = 20) => (
  <>
    <rect width={ROOM_W} height={ROOM_H - WALL_H} fill={a} />
    {Array.from({ length: 5 }, (_, r) => Array.from({ length: 17 }, (_, c) => ((r + c) % 2 ? <rect key={`${r}-${c}`} x={c * n} y={r * n} width={n} height={n} fill={b} /> : null)))}
  </>
);
export const FLOORS = [
  { id: 'decor-floor-wood', name: 'Oak floor', price: 0, draw: () => boards('#d7a874', '#b98652') },
  { id: 'decor-floor-grey', name: 'Grey carpet', price: 0, draw: () => <rect width={ROOM_W} height={ROOM_H - WALL_H} fill="#b8b4c6" /> },
  { id: 'decor-floor-pink', name: 'Pink tiles', price: 100, draw: () => tiles('#ffd6e6', '#ffc2da') },
  { id: 'decor-floor-checker', name: 'Checker floor', price: 140, draw: () => tiles('#fbfbf8', '#1b1b1f', 22) },
  { id: 'decor-floor-dark', name: 'Dark wood', price: 120, draw: () => boards('#6b4226', '#4f2f1a') },
  {
    id: 'decor-floor-marble', name: 'Marble', price: 220,
    draw: () => (
      <>
        <rect width={ROOM_W} height={ROOM_H - WALL_H} fill="#f3f1f6" />
        <path d="M0 30 Q60 10 110 40 T230 30 T320 50 M40 90 Q90 60 150 70 T300 80" stroke="#cfc9dc" strokeWidth="2" fill="none" />
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${i * 40} 0 V90`} stroke="#e2dee9" strokeWidth="1.5" />)}
      </>
    ),
  },
];

/* ───── furniture and wall pieces ───── */
// place: 'floor' (stands on the floor), 'wall' (hangs on the wall), 'ceiling' (hangs from the top)
export const ITEMS = [
  {
    id: 'decor-bed', name: 'Comfy bed', price: 0, place: 'floor', w: 110, h: 62,
    draw: () => (
      <g {...s}>
        <rect x="2" y="4" width="16" height="56" rx="4" fill="#c99a6b" />
        <rect x="12" y="26" width="94" height="26" rx="6" fill="#fbfbf8" />
        <path d="M40 26 H106 V46 Q74 54 40 46 Z" fill="#c9b6ff" />
        <rect x="18" y="20" width="24" height="12" rx="6" fill="#fff" />
        <rect x="8" y="50" width="98" height="8" rx="3" fill="#a87a4e" />
      </g>
    ),
  },
  {
    id: 'decor-plant', name: 'Little plant', price: 0, place: 'floor', w: 30, h: 44,
    draw: () => (
      <g {...s}>
        <path d="M15 22 Q2 14 6 2 Q16 8 15 22 Q20 6 28 6 Q28 18 15 22" fill="#5cbf6e" />
        <path d="M6 22 H24 L21 42 H9 Z" fill="#e07a52" />
      </g>
    ),
  },
  {
    id: 'decor-rug', name: 'Round rug', price: 0, place: 'floor', w: 100, h: 26, flat: true,
    draw: () => <g {...s}><ellipse cx="50" cy="13" rx="48" ry="11" fill="#ffb3d1" /><ellipse cx="50" cy="13" rx="32" ry="6.5" fill="none" stroke="#fff" strokeWidth="2.5" /></g>,
  },
  {
    id: 'decor-fluffy-rug', name: 'Fluffy rug', price: 140, place: 'floor', w: 110, h: 28, flat: true,
    draw: () => (
      <g {...s}>
        <path d="M6 14 Q2 4 14 4 Q24 0 34 4 Q46 0 56 4 Q68 0 78 4 Q90 0 98 4 Q110 4 104 14 Q110 24 98 24 Q88 28 78 24 Q66 28 56 24 Q44 28 34 24 Q22 28 14 24 Q2 24 6 14 Z" fill="#f5f0e6" />
      </g>
    ),
  },
  {
    id: 'decor-beanbag', name: 'Bean bag', price: 150, place: 'floor', w: 56, h: 40,
    draw: () => <g {...s}><path d="M6 38 Q0 12 24 6 Q46 2 52 22 Q56 34 48 38 Z" fill="#8a6cf0" /><path d="M16 20 Q26 14 38 20" fill="none" stroke="#c9b6ff" /></g>,
  },
  {
    id: 'decor-lamp', name: 'Floor lamp', price: 120, place: 'floor', w: 34, h: 96,
    draw: () => (
      <g {...s}>
        <path d="M17 30 V90" strokeWidth="3" />
        <ellipse cx="17" cy="92" rx="12" ry="3.5" fill="#35263a" />
        <path d="M5 30 L10 4 H24 L29 30 Z" fill="#ffe7a6" />
        <ellipse cx="17" cy="32" rx="16" ry="5" fill="#fff6c8" opacity=".55" stroke="none" />
      </g>
    ),
  },
  {
    id: 'decor-rack', name: 'Clothes rail', price: 260, place: 'floor', w: 90, h: 92,
    draw: () => (
      <g {...s}>
        <path d="M6 8 H84 M10 8 V86 M80 8 V86 M4 86 H16 M74 86 H86" strokeWidth="3" fill="none" />
        {[['#ff8fbf', 18], ['#7fb8ff', 34], ['#f2d64b', 50], ['#1b1b1f', 66]].map(([c, x]) => (
          <g key={x}><path d={`M${x + 6} 8 v6`} /><path d={`M${x} 14 L${x + 12} 14 L${x + 15} 54 L${x - 3} 54 Z`} fill={c} /></g>
        ))}
      </g>
    ),
  },
  {
    id: 'decor-vanity', name: 'Vanity', price: 320, place: 'floor', w: 76, h: 96,
    draw: () => (
      <g {...s}>
        <ellipse cx="38" cy="28" rx="22" ry="26" fill="#f6eedd" />
        <ellipse cx="38" cy="28" rx="16" ry="20" fill="#cfeeff" />
        <path d="M30 18 L40 12 M32 26 L44 18" stroke="#fff" strokeWidth="2.5" />
        {[14, 26, 38, 50, 62].map((x) => <circle key={x} cx={x} cy={x === 38 ? 2 : 6 + Math.abs(38 - x) / 3} r="2.6" fill="#ffe066" />)}
        <rect x="4" y="54" width="68" height="12" rx="3" fill="#ffd6e6" />
        <path d="M10 66 V94 M66 66 V94" strokeWidth="3" />
        <rect x="16" y="46" width="8" height="8" rx="2" fill="#ff8fbf" /><rect x="50" y="44" width="6" height="10" rx="2" fill="#c9b6ff" />
      </g>
    ),
  },
  {
    id: 'decor-armchair', name: 'Velvet armchair', price: 240, place: 'floor', w: 64, h: 58,
    draw: () => (
      <g {...s}>
        <path d="M10 30 Q8 4 32 4 Q56 4 54 30 Z" fill="#7a1f3d" />
        <rect x="2" y="26" width="14" height="24" rx="6" fill="#a8325a" />
        <rect x="48" y="26" width="14" height="24" rx="6" fill="#a8325a" />
        <rect x="12" y="34" width="40" height="16" rx="5" fill="#a8325a" />
        <path d="M10 50 V56 M54 50 V56" strokeWidth="3" />
      </g>
    ),
  },
  {
    id: 'decor-butterfly-chair', name: 'Butterfly chair', price: 280, place: 'floor', w: 60, h: 64,
    draw: () => (
      <g {...s}>
        <path d="M4 62 L56 10 M56 62 L4 10" strokeWidth="2.5" />
        <path d="M6 10 Q30 0 54 10 Q50 40 30 46 Q10 40 6 10 Z" fill="#ff8fbf" />
        <path d="M18 18 Q30 26 42 18" fill="none" stroke="#fff" />
      </g>
    ),
  },
  {
    id: 'decor-side-table', name: 'Side table', price: 90, place: 'floor', w: 40, h: 46,
    draw: () => (
      <g {...s}>
        <rect x="4" y="18" width="32" height="6" rx="2" fill="#c99a6b" /><path d="M10 24 V44 M30 24 V44" strokeWidth="3" />
        <path d="M14 18 Q12 4 20 2 Q28 4 26 18 Z" fill="#aeefff" /><path d="M20 2 V-6 M16 -2 L20 -6 L24 -2" stroke="#5cbf6e" strokeWidth="2.5" />
      </g>
    ),
  },
  {
    id: 'decor-record-player', name: 'Record player', price: 200, place: 'floor', w: 58, h: 54,
    draw: () => (
      <g {...s}>
        <rect x="4" y="22" width="50" height="30" rx="3" fill="#c99a6b" />
        <ellipse cx="29" cy="20" rx="24" ry="7" fill="#e8c98a" />
        <ellipse cx="27" cy="19" rx="17" ry="5" fill="#1b1b1f" /><ellipse cx="27" cy="19" rx="5" ry="1.6" fill="#ff5a6a" stroke="none" />
        <path d="M48 12 L40 18" strokeWidth="2.5" />
        <path d="M14 36 H44" stroke="#a87a4e" />
      </g>
    ),
  },
  {
    id: 'decor-crt', name: 'Retro TV', price: 240, place: 'floor', w: 58, h: 60,
    draw: () => (
      <g {...s}>
        <path d="M18 8 L26 16 M40 8 L32 16" />
        <rect x="4" y="16" width="50" height="38" rx="6" fill="#e9e6f2" />
        <rect x="9" y="21" width="34" height="27" rx="5" fill="#8fd3ff" />
        <path d="M14 30 Q26 24 36 30" stroke="#fff" fill="none" />
        <circle cx="48" cy="28" r="2.4" fill="#ff5a6a" /><circle cx="48" cy="38" r="2.4" fill="#9be36a" />
        <path d="M12 54 V58 M46 54 V58" strokeWidth="3" />
      </g>
    ),
  },
  {
    id: 'decor-cat-bed', name: 'Cat bed', price: 130, place: 'floor', w: 54, h: 34,
    draw: () => (
      <g {...s}>
        <path d="M2 30 Q2 12 27 12 Q52 12 52 30 Z" fill="#ffb3d1" />
        <path d="M12 26 Q14 14 24 16 L26 10 L30 16 L34 10 L35 17 Q44 18 42 26 Z" fill="#f2a94a" />
        <path d="M28 21 h0 M34 21 h0" strokeWidth="3" />
      </g>
    ),
  },
  {
    id: 'decor-monstera', name: 'Big monstera', price: 90, place: 'floor', w: 50, h: 76,
    draw: () => (
      <g {...s}>
        <path d="M24 50 Q4 46 2 26 Q14 20 24 34 Q14 12 26 2 Q38 14 28 34 Q38 18 48 24 Q46 44 26 50" fill="#3f9e5a" />
        <path d="M26 50 V58" />
        <path d="M12 56 H40 L36 74 H16 Z" fill="#f6eedd" />
      </g>
    ),
  },
  {
    id: 'decor-shoe-shelf', name: 'Sneaker shelf', price: 220, place: 'floor', w: 70, h: 80,
    draw: () => (
      <g {...s}>
        <rect x="2" y="2" width="66" height="76" rx="3" fill="#fbfbf8" />
        {[26, 52].map((y) => <path key={y} d={`M2 ${y} H68`} />)}
        {[[8, 20, '#ff5a6a'], [38, 20, '#7fb8ff'], [8, 46, '#f2d64b'], [38, 46, '#1b1b1f'], [8, 72, '#ff8fbf'], [38, 72, '#9be36a']].map(([x, y, c]) => (
          <path key={`${x}${y}`} d={`M${x} ${y} Q${x} ${y - 12} ${x + 10} ${y - 12} L${x + 14} ${y - 6} L${x + 24} ${y - 4} Q${x + 26} ${y} ${x + 24} ${y} Z`} fill={c} />
        ))}
      </g>
    ),
  },
  {
    id: 'decor-canopy-bed', name: 'Princess canopy bed', price: 480, place: 'floor', w: 120, h: 110,
    draw: () => (
      <g {...s}>
        <path d="M10 108 V10 M110 108 V10" strokeWidth="3" />
        <path d="M6 10 Q60 -6 114 10 Q100 40 104 78 L90 80 Q86 40 60 22 Q34 40 30 80 L16 78 Q20 40 6 10 Z" fill="#ffd6e6" opacity=".9" />
        <rect x="14" y="74" width="92" height="26" rx="6" fill="#fbfbf8" />
        <path d="M40 74 H106 V94 Q72 102 40 94 Z" fill="#ff8fbf" />
        <rect x="18" y="68" width="24" height="12" rx="6" fill="#fff" />
        <rect x="10" y="98" width="100" height="8" rx="3" fill="#e9c46a" />
      </g>
    ),
  },
  // on the wall
  {
    id: 'decor-window', name: 'Window', price: 140, place: 'wall', w: 70, h: 76,
    draw: () => (
      <g {...s}>
        <rect x="4" y="4" width="62" height="62" rx="3" fill="#bfe3ff" />
        <path d="M35 4 V66 M4 35 H66" strokeWidth="3" />
        <circle cx="50" cy="20" r="6" fill="#ffe066" stroke="none" />
        <path d="M0 4 Q12 40 4 74 L14 74 Q20 40 16 4 Z M70 4 Q58 40 66 74 L56 74 Q50 40 54 4 Z" fill="#ff8fbf" />
      </g>
    ),
  },
  {
    id: 'decor-mirror', name: 'Wavy mirror', price: 180, place: 'wall', w: 46, h: 76,
    draw: () => (
      <g {...s}>
        <path d="M23 2 Q40 6 42 20 Q34 30 42 42 Q34 54 42 64 Q36 76 23 74 Q10 76 4 64 Q12 54 4 42 Q12 30 4 20 Q6 6 23 2 Z" fill="#c9b6ff" />
        <path d="M23 10 Q34 12 34 24 Q28 32 34 42 Q28 54 34 62 Q30 68 23 66 Q16 68 12 62 Q18 54 12 42 Q18 32 12 24 Q12 12 23 10 Z" fill="#e6f6ff" />
        <path d="M18 22 L26 16 M18 30 L28 22" stroke="#fff" strokeWidth="2.5" />
      </g>
    ),
  },
  {
    id: 'decor-poster-star', name: 'Star poster', price: 60, place: 'wall', w: 40, h: 54,
    draw: () => <g {...s}><rect x="2" y="2" width="36" height="50" fill="#2b2f63" /><path d="M20 12 L24 22 L34 23 L26 30 L29 40 L20 34 L11 40 L14 30 L6 23 L16 22 Z" fill="#f2d64b" /><path d="M8 46 H32" stroke="#fff" /></g>,
  },
  {
    id: 'decor-poster-heart', name: 'Heart poster', price: 60, place: 'wall', w: 40, h: 54,
    draw: () => <g {...s}><rect x="2" y="2" width="36" height="50" fill="#ffd6e6" /><path d="M20 40 C4 30 6 16 14 15 C18 15 20 18 20 21 C20 18 22 15 26 15 C34 16 36 30 20 40Z" fill="#ff5c93" /></g>,
  },
  {
    id: 'decor-neon', name: 'Neon "DRIP" sign', price: 300, place: 'wall', w: 86, h: 40,
    draw: () => (
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="82" height="36" rx="8" fill="#2b2238" stroke={INK} strokeWidth="2" />
        <g stroke="#ff5cc8" strokeWidth="3.4">
          <path d="M12 12 V28 Q22 28 22 20 Q22 12 12 12" />
          <path d="M28 28 V12 H34 Q38 12 38 16 Q38 20 34 20 H28 M33 20 L38 28" />
          <path d="M45 12 V28" />
          <path d="M52 28 V12 H58 Q63 12 63 16 Q63 20 58 20 H52" />
        </g>
        <path d="M70 14 L74 22 L70 30 M76 14 L80 22 L76 30" stroke="#5fe0ff" strokeWidth="2.6" />
      </g>
    ),
  },
  {
    id: 'decor-shelf', name: 'Wall shelf', price: 110, place: 'wall', w: 70, h: 40,
    draw: () => (
      <g {...s}>
        <rect x="2" y="30" width="66" height="6" rx="2" fill="#c99a6b" />
        <rect x="8" y="12" width="8" height="18" fill="#ff8fbf" /><rect x="16" y="8" width="7" height="22" fill="#7fb8ff" /><rect x="23" y="14" width="8" height="16" fill="#f2d64b" />
        <circle cx="46" cy="22" r="8" fill="#aeefff" /><path d="M58 30 Q54 18 62 14 Q66 22 62 30" fill="#5cbf6e" />
      </g>
    ),
  },
  {
    id: 'decor-clock', name: 'Kitty clock', price: 70, place: 'wall', w: 36, h: 42,
    draw: () => <g {...s}><path d="M6 10 L8 0 L14 6 M30 10 L28 0 L22 6" fill="#1b1b1f" /><circle cx="18" cy="24" r="16" fill="#fbfbf8" /><path d="M18 24 V14 M18 24 L25 28" strokeWidth="2.5" /></g>,
  },
  {
    id: 'decor-frames', name: 'Photo wall', price: 80, place: 'wall', w: 70, h: 50,
    draw: () => (
      <g {...s}>
        <rect x="2" y="2" width="30" height="24" fill="#fff" /><rect x="6" y="6" width="22" height="16" fill="#c9b6ff" />
        <rect x="38" y="8" width="28" height="34" fill="#fff" /><rect x="42" y="12" width="20" height="26" fill="#ffd6e6" />
        <rect x="8" y="30" width="24" height="18" fill="#fff" /><rect x="12" y="34" width="16" height="10" fill="#aeefff" />
      </g>
    ),
  },
  {
    id: 'decor-records', name: 'Vinyl wall', price: 150, place: 'wall', w: 80, h: 34,
    draw: () => (
      <g {...s}>
        {[[16, '#ff5a6a'], [40, '#f2d64b'], [64, '#7fb8ff']].map(([x, c]) => (
          <g key={x}><circle cx={x} cy="17" r="15" fill="#1b1b1f" /><circle cx={x} cy="17" r="5" fill={c} /><circle cx={x} cy="17" r="10" fill="none" stroke="#4a4458" strokeWidth="1" /></g>
        ))}
      </g>
    ),
  },
  // from the ceiling
  {
    id: 'decor-fairy-lights', name: 'Fairy lights', price: 110, place: 'ceiling', w: 300, h: 26,
    draw: () => (
      <g>
        <path d="M0 4 Q75 26 150 6 Q225 26 300 4" fill="none" stroke={INK} strokeWidth="1.5" />
        {Array.from({ length: 15 }, (_, i) => {
          const t = i / 14; const x = t * 300; const y = 4 + Math.sin(((t * 2) % 1) * Math.PI) * 18;
          return <circle key={i} cx={x} cy={y + 3} r="3.4" fill={['#ffe066', '#ff8fbf', '#7fb8ff', '#9be36a'][i % 4]} stroke={INK} strokeWidth="1" />;
        })}
      </g>
    ),
  },
  {
    id: 'decor-disco', name: 'Disco ball', price: 260, place: 'ceiling', w: 40, h: 64,
    draw: () => (
      <g {...s}>
        <path d="M20 0 V22" strokeWidth="1.5" />
        <circle cx="20" cy="42" r="18" fill="#c9ced8" />
        <path d="M2 42 H38 M6 32 H34 M6 52 H34 M20 24 V60 M10 27 Q6 42 10 57 M30 27 Q34 42 30 57" stroke="#8a8f9c" strokeWidth="1" fill="none" />
        <path d="M12 34 L16 30 M26 46 L30 44" stroke="#fff" strokeWidth="2.5" />
      </g>
    ),
  },
];

export const DECOR = [...WALLS.map((d) => ({ ...d, kind: 'wall' })), ...FLOORS.map((d) => ({ ...d, kind: 'floor' })), ...ITEMS.map((d) => ({ ...d, kind: 'item' }))];
export const decorById = Object.fromEntries(DECOR.map((d) => [d.id, d]));
export const DEFAULT_ROOM = {
  wall: 'decor-wall-lilac',
  floor: 'decor-floor-wood',
  items: [
    { id: 'decor-rug', x: 50, y: 86 },
    { id: 'decor-bed', x: 24, y: 82 },
    { id: 'decor-plant', x: 88, y: 76 },
  ],
};
