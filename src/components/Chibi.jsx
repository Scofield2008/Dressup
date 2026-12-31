// DressUp character — original chibi design.
// • idle life: breathing, head sway, blinking, looking around, arm swing
// • walking + reactions: jump / spin / dance / wave (via `action`)
// • clothes use your REAL photos, clipped into the garment shape
import { useId } from 'react';
import { startIdle } from '../lib/idle.js';
import { PROPS } from '../lib/props.js';
import { DEFAULT_AVATAR } from '../lib/constants.js';
import { HairBack, HairFront, normHair } from './Hair.jsx';
import { COSTUME_TYPES, CostumeBack, CostumeChest, CostumeFace, CostumeHead, CostumeMouth, CostumeOver } from './Costume.jsx';

export const EMOTES = {
  wave: { label: 'Wave', mood: 'wink', action: 'wave' },
  jump: { label: 'Jump', mood: 'happy', action: 'jump' },
  spin: { label: 'Spin', mood: 'wow', action: 'spin' },
  dance: { label: 'Dance', mood: 'happy', action: 'dance', bubble: 'notes', group: 'dance' },
  groove: { label: 'Groove', mood: 'happy', action: 'groove', bubble: 'notes' },
  cheer: { label: 'Cheer', mood: 'laugh', action: 'cheer', bubble: 'sparkle' },
  heart: { label: 'Heart', mood: 'love', action: 'heart', bubble: 'heart' },
  pose: { label: 'Pose', mood: 'wink', action: 'pose', bubble: 'sparkle' },
  laugh: { label: 'Laugh', mood: 'laugh', action: 'laugh', bubble: 'haha' },
  shy: { label: 'Shy', mood: 'shy', action: 'shy', bubble: 'sweat' },
  cry: { label: 'Cry', mood: 'cry', action: 'cry' },
  angry: { label: 'Angry', mood: 'angry', action: 'angry', bubble: 'anger' },
  shock: { label: 'Shook', mood: 'shock', action: 'shock', bubble: 'bang' },
  confused: { label: 'Huh?', mood: 'meh', action: 'confused', bubble: 'question' },
  sleep: { label: 'Sleep', mood: 'sleep', action: 'sleep', bubble: 'zzz' },
  dab: { label: 'Dab', mood: 'cool', action: 'dab', bubble: 'sparkle', group: 'swag' },
  flex: { label: 'Flex', mood: 'cool', action: 'flex', bubble: 'bang', group: 'swag' },
  chill: { label: 'Chill', mood: 'cool', action: 'chill', group: 'swag' },
  nod: { label: 'Nod', mood: 'cool', action: 'nod', group: 'swag' },
  shrug: { label: 'Shrug', mood: 'meh', action: 'shrug', bubble: 'question', group: 'swag' },
  salute: { label: 'Salute', mood: 'idle', action: 'salute', group: 'swag' },
  fingerguns: { label: 'Finger guns', mood: 'wink', action: 'fingerguns', bubble: 'sparkle', group: 'swag' },
  legwork: { label: 'Legwork', mood: 'cool', action: 'legwork', bubble: 'notes', group: 'swag' },
  zanku: { label: 'Zanku', mood: 'laugh', action: 'zanku', bubble: 'notes', group: 'dance' },
  shaku: { label: 'Shaku Shaku', mood: 'cool', action: 'shaku', bubble: 'notes', group: 'dance' },
  disco: { label: 'Disco', mood: 'wink', action: 'disco', bubble: 'sparkle', group: 'dance' },
  robot: { label: 'Robot', mood: 'idle', action: 'robot', bubble: 'notes', group: 'dance' },
  twirl: { label: 'Twirl', mood: 'happy', action: 'twirl', bubble: 'sparkle', group: 'dance' },
  // dramatic, over-the-top stances with a rumbling ゴゴゴ (our own poses).
  // al/ar: arm angles, b: body tilt, h: head tilt, ll/lr: legs, y: rise
  strike: { label: 'Strike a Pose', mood: 'cool', action: 'drama', group: 'drama', pose: { al: 150, ar: -28, b: 7, h: -12, ll: 14, lr: 0 } },
  menace: { label: 'Menacing', mood: 'angry', action: 'drama', group: 'drama', pose: { al: 14, ar: -14, b: -9, h: 14, ll: 6, lr: -6 } },
  objection: { label: 'Objection!', mood: 'shock', action: 'drama', group: 'drama', pose: { al: 22, ar: -96, b: -6, h: 8, ll: 0, lr: -10 } },
  spine: { label: 'Twisted Spine', mood: 'wink', action: 'drama', group: 'drama', pose: { al: 122, ar: 40, b: 14, h: -26, ll: -8, lr: -18 } },
  summon: { label: 'Summon', mood: 'cool', action: 'drama', group: 'drama', pose: { al: 38, ar: -128, b: -4, h: -6, ll: 14, lr: -14 } },
  leanback: { label: 'Lean Back', mood: 'laugh', action: 'drama', group: 'drama', pose: { al: 70, ar: -112, b: -15, h: -12, ll: -10, lr: 8 } },
  finalform: { label: 'Final Form', mood: 'angry', action: 'drama', group: 'drama', pose: { al: 92, ar: -92, b: 0, h: 0, ll: 15, lr: -15, y: -8 } },
  spotlight: { label: 'Spotlight', mood: 'love', action: 'drama', group: 'drama', pose: { al: 138, ar: -138, b: 0, h: -10, ll: 0, lr: 0, y: -5 } },
};

// The rumbling katakana ゴ, drawn as shapes so it shows on phones without Japanese fonts.
const GO = 'M0 0 H13 V17 H0 M15 -6 L18 -1 M20 -7 L23 -2';
function Menace() {
  const spots = [[2, 44, -8, 1], [14, 92, 6, 0.85], [0, 140, -4, 0.7], [176, 30, 8, 1], [190, 80, -6, 0.85], [182, 128, 6, 0.7]];
  return (
    <g className="c-menace" aria-hidden="true">
      {spots.map(([x, y, r, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s}) skewX(-12)`} style={{ animationDelay: `${0.15 + i * 0.12}s` }}>
          <path d={GO} fill="none" stroke="#35263a" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d={GO} fill="none" stroke="#a34be0" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
    </g>
  );
}
export const EMOTE_IDS = Object.keys(EMOTES);

function Bubble({ kind }) {
  if (!kind) return null;
  const icon = {
    heart: <path d="M0 9 C-11 2 -11 -8 -4.5 -8.5 C-2 -9 0 -6.5 0 -4.5 C0 -6.5 2 -9 4.5 -8.5 C11 -8 11 2 0 9Z" fill="#ff4f86" />,
    notes: <g fill="#8a6cf0"><circle cx="-5" cy="6" r="4" /><circle cx="6" cy="3" r="4" /><path d="M-1.5 6 V-9 L9.5 -12 V3" stroke="#8a6cf0" strokeWidth="2.4" fill="none" /></g>,
    sparkle: <path d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z" fill="#ffcc33" stroke="#35263a" strokeWidth="1.2" />,
    sweat: <path d="M0 -11 Q9 2 0 9 Q-9 2 0 -11Z" fill="#7cc8ff" stroke="#3a7bd5" strokeWidth="1.4" />,
    anger: <g stroke="#e8475b" strokeWidth="3" fill="none" strokeLinecap="round"><path d="M-9 -3 Q-3 -3 -3 -9 M9 -3 Q3 -3 3 -9 M-9 3 Q-3 3 -3 9 M9 3 Q3 3 3 9" /></g>,
    bang: <text x="0" y="7" textAnchor="middle" fontSize="20" fontWeight="900" fill="#e8475b" fontFamily="Pixelify Sans, monospace">!!</text>,
    question: <text x="0" y="8" textAnchor="middle" fontSize="22" fontWeight="900" fill="#8a6cf0" fontFamily="Pixelify Sans, monospace">?</text>,
    zzz: <text x="0" y="6" textAnchor="middle" fontSize="14" fontWeight="700" fill="#6f6ae6" fontFamily="Pixelify Sans, monospace">Zzz</text>,
    haha: <text x="0" y="5" textAnchor="middle" fontSize="11" fontWeight="900" fill="#e0a526" fontFamily="Pixelify Sans, monospace">HAHA</text>,
  }[kind];
  return (
    <g transform="translate(166 22)"><g className="c-emote">
      <path d="M-20 -14 Q-20 -22 -12 -22 L12 -22 Q20 -22 20 -14 L20 10 Q20 18 12 18 L-2 18 L-12 28 L-8 18 L-12 18 Q-20 18 -20 10Z" fill="#fff" stroke="#35263a" strokeWidth="2" strokeLinejoin="round" />
      <g transform="translate(0 -2)">{icon}</g>
    </g></g>
  );
}

export function shade(hex, amt) {
  const n = parseInt((hex || '#cccccc').slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + 255 * amt)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

const INK = '#35263a';
const sw = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' };

/* A garment part: base colour + your photo stretched over `box`, clipped to `d`. */
function Fabric({ uid, name, d, item, box, color }) {
  const id = `${uid}-${name}`;
  const fill = color || item?.color || '#ffffff';
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={d} fill={fill} />
        {item?.url && (
          <image href={item.url} x={box.x} y={box.y} width={box.w} height={box.h} preserveAspectRatio="none" />
        )}
        <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={`url(#${uid}-fold)`} />
      </g>
      <path d={d} fill="none" {...sw} />
    </g>
  );
}

/* ─────────────── face ─────────────── */
function Eyes({ style, mood }) {
  const dark = '#2a1d2e';
  if (mood === 'love') {
    const h = (x) => `M${x} 108 C${x - 12} 98 ${x - 9} 88 ${x} 95 C${x + 9} 88 ${x + 12} 98 ${x} 108 Z`;
    return <g className="c-pop"><path d={h(78)} fill="#ff4f86" /><path d={h(122)} fill="#ff4f86" /></g>;
  }
  if (mood === 'wow') {
    const s = (x) => `M${x} 89 L${x + 3} ${99} L${x + 12} 102 L${x + 3} 105 L${x} 115 L${x - 3} 105 L${x - 12} 102 L${x - 3} 99 Z`;
    return <g className="c-pop"><path d={s(78)} fill="#ffcc33" stroke={dark} strokeWidth="1.6" /><path d={s(122)} fill="#ffcc33" stroke={dark} strokeWidth="1.6" /></g>;
  }
  if (mood === 'cry') {
    return (
      <g>
        <g fill="none" stroke={dark} strokeWidth="3.4" strokeLinecap="round">
          <path d="M70 100 Q78 107 86 100" /><path d="M114 100 Q122 107 130 100" />
        </g>
        <g className="c-tears" fill="#8fd3ff" stroke="#3a7bd5" strokeWidth="1">
          <path d="M72 106 q-5 9 0 14 q5 -5 0 -14z" /><path d="M128 106 q-5 9 0 14 q5 -5 0 -14z" />
        </g>
      </g>
    );
  }
  if (mood === 'sleep') {
    return (
      <g fill="none" stroke={dark} strokeWidth="3.2" strokeLinecap="round">
        <path d="M70 104 Q78 108 86 104" /><path d="M114 104 Q122 108 130 104" />
      </g>
    );
  }
  if (mood === 'laugh') {
    return (
      <g fill="none" stroke={dark} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M71 96 L85 103 L71 110" /><path d="M129 96 L115 103 L129 110" />
      </g>
    );
  }
  if (mood === 'shock') {
    return (
      <g className="c-pop">
        <circle cx="78" cy="102" r="10" fill="#fff" stroke={dark} strokeWidth="2.4" /><circle cx="78" cy="102" r="3.2" fill={dark} />
        <circle cx="122" cy="102" r="10" fill="#fff" stroke={dark} strokeWidth="2.4" /><circle cx="122" cy="102" r="3.2" fill={dark} />
      </g>
    );
  }
  if (mood === 'cool') {
    return (
      <g>
        {[78, 122].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="104" rx="6.4" ry="5.6" fill={dark} />
            <path d={`M${x - 9} 100 L${x + 9} 100`} stroke={dark} strokeWidth="3.2" strokeLinecap="round" />
          </g>
        ))}
      </g>
    );
  }
  if (mood === 'happy' || mood === 'shy') {
    return (
      <g fill="none" stroke={dark} strokeWidth="3.4" strokeLinecap="round">
        <path d="M70 104 Q78 94 86 104" />
        <path d="M114 104 Q122 94 130 104" />
      </g>
    );
  }
  if (mood === 'wink') {
    return (
      <g>
        <ellipse cx="78" cy="102" rx="6.5" ry="9" fill={dark} />
        <circle cx="80.5" cy="98" r="2.4" fill="#fff" />
        <path d="M114 104 Q122 96 130 104" fill="none" stroke={dark} strokeWidth="3.4" strokeLinecap="round" />
      </g>
    );
  }
  const eye = (x) => {
    switch (style) {
      case 'dot':
        return <circle cx={x} cy="103" r="4.6" fill={dark} />;
      case 'sharp':
        return (
          <g>
            <ellipse cx={x} cy="103" rx="6.2" ry="6.6" fill={dark} />
            <circle cx={x + 2} cy="100.5" r="1.7" fill="#fff" />
            <path d={`M${x - 9} 98.5 Q${x} 94 ${x + 9} 98.5`} stroke={dark} strokeWidth="2.8" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'sleepy':
        return (
          <g>
            <ellipse cx={x} cy="104" rx="7" ry="6" fill={dark} />
            <path d={`M${x - 9} 100 Q${x} 96 ${x + 9} 100`} stroke={dark} strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'anime': // tall, glossy anime eyes (our own drawing)
        return (
          <g>
            <ellipse cx={x} cy="101" rx="9" ry="12.5" fill="#fff" stroke={dark} strokeWidth="2" />
            <ellipse cx={x} cy="103" rx="7" ry="10" fill="#6b4ab8" />
            <ellipse cx={x} cy="106" rx="5.4" ry="5" fill="#9b7ef0" />
            <ellipse cx={x} cy="103" rx="3.4" ry="5.2" fill={dark} />
            <ellipse cx={x + 3} cy="97" rx="3" ry="3.8" fill="#fff" />
            <circle cx={x - 3} cy="108" r="1.6" fill="#fff" />
            <path d={`M${x - 11} 94 Q${x} 84 ${x + 11} 94 L${x + 13} 91`} stroke={dark} strokeWidth="3.4" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'sparkle':
        return (
          <g>
            <ellipse cx={x} cy="102" rx="8" ry="10.5" fill={dark} />
            <path d={`M${x + 2} 93 L${x + 3.4} 97 L${x + 7.4} 98.4 L${x + 3.4} 99.8 L${x + 2} 104 L${x + 0.6} 99.8 L${x - 3.4} 98.4 L${x + 0.6} 97 Z`} fill="#fff" />
            <circle cx={x - 3} cy="107" r="1.8" fill="#fff" />
            <circle cx={x + 3} cy="108" r="1" fill="#fff" opacity=".8" />
          </g>
        );
      case 'lashes':
        return (
          <g>
            <ellipse cx={x} cy="102" rx="7.5" ry="10" fill={dark} />
            <circle cx={x + 2.5} cy="98" r="2.8" fill="#fff" />
            <circle cx={x - 2.5} cy="106" r="1.3" fill="#fff" opacity=".8" />
            <path d={`M${x - 8} 94 l-5 -4 M${x + 8} 94 l5 -4 M${x} 91 l0 -5`} stroke={dark} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
      default:
        return (
          <g>
            <ellipse cx={x} cy="102" rx="7" ry="9.5" fill={dark} />
            <circle cx={x + 2.4} cy="98" r="2.7" fill="#fff" />
            <circle cx={x - 2.2} cy="106" r="1.3" fill="#fff" opacity=".8" />
          </g>
        );
    }
  };
  return (
    <g className="c-eyes">
      <g className="c-look">{eye(78)}{eye(122)}</g>
    </g>
  );
}

function Mouth({ mood }) {
  switch (mood) {
    case 'wow':
    case 'love':
      return (
        <g>
          <path d="M88 122 Q100 140 112 122 Z" fill="#7a2a3e" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M94 130 Q100 136 106 130" fill="#ff8fa6" />
        </g>
      );
    case 'meh':
      return <path d="M92 127 L108 125" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />;
    case 'cry':
      return <path d="M88 132 Q100 118 112 132 Q100 127 88 132 Z" fill="#7a2a3e" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />;
    case 'angry':
      return <path d="M90 130 Q100 121 110 130" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />;
    case 'sleep':
      return <ellipse cx="100" cy="127" rx="3.5" ry="3" fill="#7a2a3e" />;
    case 'cool':
      return <path d="M91 125 Q102 129 111 121" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />;
    case 'shy':
      return <path d="M91 126 q4.5 -4 9 0 q4.5 4 9 0" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />;
    case 'shock':
      return <ellipse cx="100" cy="128" rx="8" ry="10" fill="#7a2a3e" stroke={INK} strokeWidth="2.2" />;
    case 'laugh':
      return (
        <g>
          <path d="M84 120 Q100 146 116 120 Z" fill="#7a2a3e" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M92 132 Q100 140 108 132" fill="#ff8fa6" />
        </g>
      );
    case 'o':
      return <ellipse cx="100" cy="127" rx="5" ry="6" fill="#7a2a3e" stroke={INK} strokeWidth="2" />;
    case 'happy':
    case 'wink':
      return <path d="M88 122 Q100 138 112 122 Q100 128 88 122 Z" fill="#7a2a3e" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />;
    default:
      return <path d="M91 123 Q100 131 109 123" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />;
  }
}

/* ─────────────── clothes ─────────────── */
const TORSO = 'M74 150 Q100 141 126 150 L129 208 L71 208 Z';
// masculine frame: broad shoulders tapering to the waist (V-shape)
const MASC_TORSO = 'M66 151 Q100 139 134 151 L128 208 L72 208 Z';
const TANK = 'M78 150 L88 150 Q100 160 112 150 L122 150 L127 208 L73 208 Z';
const CROP = 'M74 150 Q100 141 126 150 L127 188 L73 188 Z';
const HALTER = 'M90 147 L110 147 L125 172 L127 208 L73 208 L75 172 Z';
const LONGTOP = 'M74 150 Q100 141 126 150 L133 250 L67 250 Z';
const sleeve = (x, long) => `M${x} 150 h18 v${long ? 56 : 26} a9 9 0 0 1 -18 0 Z`;

function topBox(item) {
  if (item?.shape === 'longtop') return { x: 56, y: 144, w: 88, h: 110 };
  return item?.shape === 'tank' ? { x: 70, y: 144, w: 60, h: 66 } : { x: 56, y: 144, w: 88, h: ['longsleeve', 'turtleneck'].includes(item?.shape) ? 72 : 66 };
}
function bottomBox(item) {
  const sh = item?.shape;
  if (sh === 'shorts') return { x: 74, y: 192, w: 52, h: 48 };
  if (sh === 'skirt') return { x: 66, y: 192, w: 68, h: 60 };
  if (sh === 'maxi') return { x: 56, y: 192, w: 88, h: 96 };
  if (sh === 'flares' || sh === 'wide') return { x: 66, y: 192, w: 68, h: 92 };
  if (sh === 'jorts') return { x: 74, y: 192, w: 52, h: 62 };
  return { x: 76, y: 192, w: 48, h: 92 };
}
const legEnd = (item) => (item?.shape === 'shorts' ? 238 : item?.shape === 'jorts' ? 252 : 280);
function legPant(side, item) {
  const end = legEnd(item);
  const fl = item?.shape === 'flares' ? 7 : item?.shape === 'wide' ? 11 : 0;
  return side === 'l'
    ? `M77 200 L100 200 L99 ${end - 18} L${100 + fl * 0.2} ${end} L${77 - fl} ${end} L77 ${end - 18} Z`
    : `M100 200 L123 200 L123 ${end - 18} L${123 + fl} ${end} L${100 - fl * 0.2} ${end} L101 ${end - 18} Z`;
}

function Shoe({ side, item }) {
  const c = item?.color || '#4a4458';
  const shape = item?.shape || 'sneakers';
  const x = side === 'l' ? 87 : 113; // feet sit apart so the two shoes never overlap
  const flip = side === 'l' ? `translate(${2 * x},0) scale(-1,1)` : undefined;
  let body;
  if (shape === 'boots' || shape === 'tabi' || shape === 'platform') {
    const sole = shape === 'platform' ? 8 : 0;
    body = (
      <>
        <path d={`M${x - 10} 258 h20 v24 q11 1 12 10 v${sole} h-32 z`} fill={c} />
        {sole > 0 && <path d={`M${x - 10} 292 h32`} stroke="#1b1b1f" strokeWidth="8" />}
        {shape === 'tabi' && <path d={`M${x + 12} 284 L${x + 12} 292`} />}
      </>
    );
  } else if (shape === 'fluffy') {
    body = (
      <>
        <path d={`M${x - 10} 262 h20 v20 q11 1 12 10 h-32 z`} fill={c} />
        <ellipse cx={x} cy="262" rx="12" ry="6" fill="#f5f0e6" />
      </>
    );
  } else if (shape === 'hightop') {
    body = (
      <>
        <path d={`M${x - 11} 264 h17 v12 q15 2 16 14 h-33 z`} fill={c} />
        <path d={`M${x - 11} 288 h33`} stroke="#fff" strokeWidth="3" />
        <circle cx={x - 4} cy="276" r="2.4" fill="rgba(0,0,0,.25)" stroke="none" />
      </>
    );
  } else if (shape === 'heels' || shape === 'flats') {
    body = (
      <>
        <path d={`M${x - 10} 280 Q${x + 10} 278 ${x + 16} ${shape === 'flats' ? 290 : 292} L${x - 6} 292 Z`} fill={c} />
        {shape === 'heels' && <path d={`M${x - 9} 286 L${x - 9} 294`} />}
      </>
    );
  } else if (shape === 'maryjanes') {
    body = (
      <>
        <path d={`M${x - 10} 279 Q${x + 10} 277 ${x + 16} 288 L${x + 16} 292 L${x - 10} 292 Z`} fill={c} />
        <path d={`M${x - 10} 292 h26`} stroke="#1b1b1f" strokeWidth="3" />
        <path d={`M${x - 6} 281 L${x + 9} 279`} stroke={shade(c, -0.25)} strokeWidth="3" />
        <circle cx={x + 9} cy="279.5" r="1.8" fill="#e9c46a" strokeWidth="1" />
      </>
    );
  } else if (shape === 'clogs') {
    body = (
      <>
        <path d={`M${x - 11} 292 L${x - 11} 280 Q${x - 10} 270 ${x + 1} 270 Q${x + 18} 270 ${x + 23} 286 L${x + 23} 292 Z`} fill={c} />
        <path d={`M${x - 11} 292 h34`} stroke={shade(c, -0.3)} strokeWidth="3" />
        {[[x - 2, 276], [x + 5, 275], [x + 12, 279], [x + 2, 282]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.3" fill="rgba(0,0,0,.3)" stroke="none" />)}
        <circle cx={x + 8} cy="283" r="2.6" fill="#ffe066" strokeWidth="1.2" />
        <path d={`M${x - 11} 280 q-3 7 3 10`} fill="none" />
      </>
    );
  } else if (shape === 'slides') {
    body = (
      <>
        <path d={`M${x - 11} 288 h33 v4 h-33 z`} fill="#f5f5f2" />
        <path d={`M${x - 4} 280 h16 q4 0 4 8 h-20 z`} fill={c} />
      </>
    );
  } else if (shape === 'loafers') {
    body = (
      <>
        <path d={`M${x - 11} 280 h18 q14 2 15 12 h-33 z`} fill={c} />
        <path d={`M${x + 2} 283 h8`} stroke="#e9c46a" strokeWidth="2.4" />
      </>
    );
  } else {
    const chunky = shape === 'chunky';
    body = (
      <>
        <path d={`M${x - 11} ${chunky ? 274 : 277} h19 q13 2 14 13 h-33 z`} fill={c} />
        <path d={`M${x - 11} 288 h33`} stroke="#fff" strokeWidth={chunky ? 7 : 2.8} />
        <path d={`M${x - 2} 280 l5 0`} stroke="#fff" strokeWidth="1.8" />
      </>
    );
  }
  return <g transform={flip} {...sw}>{body}</g>;
}

const HATS = ['cap', 'beanie', 'bucket', 'gele', 'fila', 'balaclava', 'hardhat', 'chefhat', 'pilotcap', 'gradcap', 'ushanka', 'fedora', 'tophat', 'cowboyhat', 'headwrap'];
const NECK = ['chain', 'pearls', 'scarf', 'tie', 'stethoscope', 'lanyard', 'bowtie'];

function NeckPiece({ item }) {
  const c = item.color;
  if (item.shape === 'pearls') {
    return <g fill="#fffaf0" stroke="#b8a98a" strokeWidth="1">{[84, 88, 92, 96, 100, 104, 108, 112, 116].map((x, i) => <circle key={x} cx={x} cy={152 + Math.sin((i / 8) * Math.PI) * 14} r="3" />)}</g>;
  }
  if (item.shape === 'stethoscope') {
    return (
      <g fill="none" stroke={c} strokeWidth="3" strokeLinecap="round">
        <path d="M84 147 Q86 174 100 176 Q114 174 116 147" />
        <path d="M100 176 Q101 190 110 194" />
        <circle cx="113" cy="196" r="5" fill="#c9ced8" stroke="#35263a" strokeWidth="1.5" />
      </g>
    );
  }
  if (item.shape === 'lanyard') {
    return (
      <g>
        <path d="M86 148 L100 178 L114 148" fill="none" stroke={c} strokeWidth="3.5" strokeLinejoin="round" />
        <rect x="92" y="178" width="16" height="20" rx="2" fill="#fff" stroke="#35263a" strokeWidth="1.5" />
        <rect x="92" y="178" width="16" height="5" fill={c} />
      </g>
    );
  }
  if (item.shape === 'bowtie') {
    return (
      <g {...sw} strokeWidth="1.8">
        <path d="M100 151 L86 144 Q83 151 86 158 Z M100 151 L114 144 Q117 151 114 158 Z" fill={c} />
        <rect x="96" y="147" width="8" height="8" rx="2.4" fill={shade(c, -0.15)} />
      </g>
    );
  }
  if (item.shape === 'tie') {
    return <path d="M96 150 L104 150 L106 158 L102 162 L108 196 L100 206 L92 196 L98 162 L94 158 Z" fill={c} {...sw} strokeWidth="1.8" />;
  }
  if (item.shape === 'scarf') {
    return (
      <g {...sw}>
        <path d="M74 146 Q100 160 126 146 L127 160 Q100 174 73 160 Z" fill={c} />
        <path d="M108 160 L114 196 L102 198 L98 164 Z" fill={c} />
      </g>
    );
  }
  return (
    <g fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round">
      <path d="M84 150 Q100 180 116 150" strokeDasharray="1 4.5" />
      <circle cx="100" cy="171" r="4" fill={c} />
    </g>
  );
}

function Accessory({ item, uid }) {
  const c = item.color;
  switch (item.shape) {
    case 'ushanka': {
      const fur = item.draw?.pattern === 'fur' ? shade(c, 0.18) : c;
      return (
        <g {...sw}>
          <path d="M30 80 Q24 118 36 136 Q50 140 56 124 L56 82 Z" fill={fur} />
          <path d="M170 80 Q176 118 164 136 Q150 140 144 124 L144 82 Z" fill={fur} />
          <path d="M40 78 C38 10 162 10 160 78 Z" fill={shade(c, -0.1)} />
          <path d="M100 22 L100 60" strokeWidth="1.4" opacity=".35" />
          <path d="M34 66 Q100 48 166 66 L168 86 Q100 70 32 86 Z" fill={fur} />
          <path d="M44 70 L46 80 M70 62 L70 74 M100 58 L100 70 M130 62 L130 74 M156 70 L154 80" strokeWidth="1.2" opacity=".35" />
        </g>
      );
    }
    case 'fedora':
      return (
        <g {...sw}>
          <path d="M18 66 Q100 46 182 66 Q172 82 100 84 Q28 82 18 66 Z" fill={shade(c, -0.08)} />
          <path d="M54 64 Q54 16 100 14 Q146 16 146 64 Q100 72 54 64 Z" fill={c} />
          <path d="M56 52 Q100 62 144 52 L146 64 Q100 72 54 64 Z" fill="#1b1b1f" />
          <path d="M84 18 Q100 30 116 18" fill="none" strokeWidth="1.6" opacity=".5" />
        </g>
      );
    case 'tophat':
      return (
        <g {...sw}>
          <path d="M28 62 Q100 46 172 62 Q166 76 100 78 Q34 76 28 62 Z" fill={shade(c, -0.05)} />
          <path d="M64 -10 L136 -10 L134 62 Q100 68 66 62 Z" fill={c} />
          <path d="M65 44 L135 44 L134 60 Q100 66 66 60 Z" fill="#b5122c" />
          <ellipse cx="100" cy="-10" rx="36" ry="5" fill={shade(c, 0.12)} />
        </g>
      );
    case 'cowboyhat':
      return (
        <g {...sw}>
          <path d="M6 54 Q26 80 100 76 Q174 80 194 54 Q186 90 100 92 Q14 90 6 54 Z" fill={shade(c, -0.08)} />
          <path d="M58 72 Q52 14 78 16 Q100 28 122 16 Q148 14 142 72 Q100 80 58 72 Z" fill={c} />
          <path d="M58 60 Q100 70 142 60 L142 72 Q100 80 58 72 Z" fill="#3a2a2a" />
          <path d="M78 18 Q100 44 122 18" fill="none" strokeWidth="1.6" opacity=".45" />
        </g>
      );
    case 'visor':
      return (
        <g {...sw}>
          <path d="M40 66 Q100 50 160 66 L160 76 Q100 60 40 76 Z" fill={c} />
          <path d="M56 72 Q100 56 144 72 Q138 92 100 94 Q62 92 56 72 Z" fill={shade(c, -0.12)} />
        </g>
      );
    case 'headwrap':
      return (
        <g {...sw}>
          <Fabric uid={uid} name="wrap" d="M36 84 Q24 14 100 10 Q176 14 164 84 Q132 66 100 68 Q68 66 36 84 Z" item={item} box={{ x: 24, y: -2, w: 152, h: 104 }} />
          <path d="M84 14 Q100 -12 116 14 Q128 34 100 38 Q72 34 84 14 Z" fill={c} />
          <path d="M84 14 Q100 -12 116 14 Q128 34 100 38 Q72 34 84 14 Z" fill="rgba(0,0,0,.12)" stroke="none" />
        </g>
      );
    case 'crown':
      return (
        <g {...sw} strokeWidth="2">
          <path d="M58 42 L54 4 L76 24 L100 -6 L124 24 L146 4 L142 42 Q100 34 58 42 Z" fill={c} />
          <circle cx="100" cy="32" r="4.5" fill="#d23a3a" strokeWidth="1.4" /><circle cx="76" cy="35" r="3.4" fill="#3f6fd8" strokeWidth="1.4" /><circle cx="124" cy="35" r="3.4" fill="#2fa77a" strokeWidth="1.4" />
          <circle cx="54" cy="3" r="3.2" fill="#fff" strokeWidth="1.2" /><circle cx="100" cy="-7" r="3.2" fill="#fff" strokeWidth="1.2" /><circle cx="146" cy="3" r="3.2" fill="#fff" strokeWidth="1.2" />
        </g>
      );
    case 'halo':
      return (
        <g className="c-halo">
          <ellipse cx="100" cy="6" rx="40" ry="9" fill="none" stroke={c} strokeWidth="7" opacity=".35" />
          <ellipse cx="100" cy="6" rx="40" ry="9" fill="none" stroke={c} strokeWidth="4" />
        </g>
      );
    case 'beanie':
      return (
        <g {...sw}>
          <path d="M38 84 C36 14 164 14 162 84 Z" fill={c} />
          <rect x="34" y="72" width="132" height="18" rx="8" fill={shade(c, -0.12)} />
          <circle cx="100" cy="16" r="10" fill={shade(c, 0.1)} />
        </g>
      );
    case 'bucket':
      return (
        <g {...sw}>
          <path d="M46 78 Q46 22 100 22 Q154 22 154 78 Z" fill={c} />
          <path d="M26 78 Q100 98 174 78 Q164 96 100 100 Q36 96 26 78 Z" fill={shade(c, -0.1)} />
          <path d="M48 66 Q100 76 152 66" fill="none" strokeWidth="1.4" opacity=".6" />
        </g>
      );
    case 'gele':
      return (
        <g {...sw}>
          <path d="M30 74 Q14 6 70 6 Q100 -10 130 6 Q186 6 170 74 Q140 54 100 56 Q60 54 30 74 Z" fill={c} />
          <path d="M44 40 Q100 14 156 40 M38 58 Q100 34 162 58 M72 10 Q92 40 84 56 M128 10 Q108 40 116 56" fill="none" stroke="rgba(0,0,0,.25)" strokeWidth="2" />
          <path d="M150 20 Q182 8 186 34 Q170 30 160 40 Z" fill={shade(c, -0.08)} />
        </g>
      );
    case 'fila':
      return (
        <g {...sw}>
          <path d="M40 76 Q40 20 100 18 Q156 18 164 62 Q166 74 160 78 Z" fill={c} />
          <path d="M100 18 Q150 4 166 38 Q138 36 122 50 Z" fill={shade(c, -0.12)} />
          <path d="M42 70 Q100 84 160 72" fill="none" strokeWidth="1.6" />
        </g>
      );
    case 'balaclava':
      return (
        <path
          d="M100 24 C46 24 32 70 34 110 C36 150 60 160 100 160 C140 160 164 150 166 110 C168 70 154 24 100 24 Z M62 84 L138 84 Q142 84 142 90 L142 128 Q142 134 136 134 L64 134 Q58 134 58 128 L58 90 Q58 84 62 84 Z"
          fill={c}
          fillRule="evenodd"
          {...sw}
        />
      );
    case 'hardhat':
      return (
        <g {...sw}>
          <path d="M42 76 Q44 18 100 16 Q156 18 158 76 Z" fill={c} />
          <path d="M30 74 L170 74 L166 86 L34 86 Z" fill={shade(c, -0.12)} />
          <path d="M100 16 L100 74" strokeWidth="1.6" opacity=".5" />
        </g>
      );
    case 'chefhat':
      return (
        <g {...sw}>
          <rect x="48" y="52" width="104" height="26" rx="4" fill={c} />
          <circle cx="68" cy="38" r="20" fill={c} /><circle cx="132" cy="38" r="20" fill={c} /><circle cx="100" cy="24" r="24" fill={c} />
          <path d="M50 54 L150 54" stroke={c} strokeWidth="8" />
        </g>
      );
    case 'pilotcap':
      return (
        <g {...sw}>
          <path d="M36 70 Q38 22 100 18 Q162 22 164 70 Z" fill={c} />
          <rect x="44" y="64" width="112" height="14" fill="#1b1b1f" />
          <path d="M60 78 Q100 98 140 78 Z" fill="#1b1b1f" />
          <circle cx="100" cy="44" r="8" fill="#e9c46a" strokeWidth="1.6" />
        </g>
      );
    case 'gradcap':
      return (
        <g {...sw}>
          <path d="M50 70 Q50 38 100 36 Q150 38 150 70 Z" fill={c} />
          <path d="M100 4 L176 26 L100 48 L24 26 Z" fill={c} />
          <path d="M100 26 L156 36 L158 74" fill="none" stroke="#e9c46a" strokeWidth="3" />
          <rect x="152" y="72" width="12" height="14" rx="2" fill="#e9c46a" strokeWidth="1.4" />
        </g>
      );
    case 'beret':
      return (
        <g {...sw}>
          <ellipse cx="90" cy="38" rx="54" ry="18" fill={c} transform="rotate(-12 90 38)" />
          <path d="M92 20 L96 10" strokeWidth="3" />
        </g>
      );
    case 'headphones':
      return (
        <g {...sw}>
          <path d="M40 98 Q38 16 100 16 Q162 16 160 98" fill="none" stroke={INK} strokeWidth="9" />
          <path d="M40 98 Q38 16 100 16 Q162 16 160 98" fill="none" stroke={c} strokeWidth="5.5" />
          <rect x="26" y="84" width="20" height="36" rx="9" fill={c} />
          <rect x="154" y="84" width="20" height="36" rx="9" fill={c} />
        </g>
      );
    case 'bow':
      return (
        <g {...sw} transform="rotate(14 132 40)">
          <path d="M132 40 L108 26 L110 54 Z" fill={c} />
          <path d="M132 40 L156 26 L154 54 Z" fill={c} />
          <circle cx="132" cy="40" r="6" fill={shade(c, -0.12)} />
        </g>
      );
    case 'clips':
      return (
        <g {...sw} strokeWidth="1.6">
          {[[64, 60, -20], [138, 58, 20]].map(([x, y, r]) => (
            <g key={x} transform={`rotate(${r} ${x} ${y})`}>
              <path d={`M${x} ${y} l-10 -7 l1 14 z M${x} ${y} l10 -7 l-1 14 z`} fill={c} />
              <circle cx={x} cy={y} r="2.4" fill="#fff" />
            </g>
          ))}
        </g>
      );
    case 'heartshades': {
      const h = (x) => `M${x} 114 C${x - 18} 102 ${x - 16} 88 ${x - 7} 88 C${x - 3} 88 ${x} 92 ${x} 95 C${x} 92 ${x + 3} 88 ${x + 7} 88 C${x + 16} 88 ${x + 18} 102 ${x} 114 Z`;
      return (
        <g {...sw} strokeWidth="2">
          <path d={h(78)} fill={c} opacity=".9" />
          <path d={h(122)} fill={c} opacity=".9" />
          <path d="M92 96 L108 96" />
        </g>
      );
    }
    case 'tiara':
      return (
        <g {...sw} strokeWidth="1.8">
          <path d="M66 46 L72 30 L82 42 L92 22 L100 38 L108 22 L118 42 L128 30 L134 46 Q100 40 66 46 Z" fill={c} />
          <circle cx="100" cy="34" r="3.4" fill="#ff8fbf" /><circle cx="82" cy="40" r="2.4" fill="#8fd3ff" /><circle cx="118" cy="40" r="2.4" fill="#8fd3ff" />
        </g>
      );
    case 'catears':
      return (
        <g {...sw} strokeWidth="2">
          <path d="M52 58 L50 18 L82 42 Z" fill={c} /><path d="M58 50 L57 30 L74 43 Z" fill="#ffb3d1" stroke="none" />
          <path d="M148 58 L150 18 L118 42 Z" fill={c} /><path d="M142 50 L143 30 L126 43 Z" fill="#ffb3d1" stroke="none" />
        </g>
      );
    case 'glasses':
      return (
        <g {...sw} fill="rgba(60,40,80,.18)">
          <rect x="62" y="90" width="32" height="24" rx="10" stroke={c} strokeWidth="4" />
          <rect x="106" y="90" width="32" height="24" rx="10" stroke={c} strokeWidth="4" />
          <path d="M94 100 L106 100" stroke={c} strokeWidth="4" />
        </g>
      );
    case 'cateye': {
      const L = item.draw?.c3 || 'rgba(60,40,80,.18)';
      const e = (x, m) => `M${x - 16 * m} 94 Q${x - 6 * m} 88 ${x + 14 * m} 88 L${x + 20 * m} 84 Q${x + 18 * m} 108 ${x + 2 * m} 112 Q${x - 14 * m} 112 ${x - 16 * m} 94 Z`;
      return (
        <g {...sw} strokeWidth="2">
          <path d={e(78, -1)} fill={L} stroke={c} strokeWidth="4" opacity=".95" />
          <path d={e(122, 1)} fill={L} stroke={c} strokeWidth="4" opacity=".95" />
          <path d="M94 98 Q100 94 106 98" stroke={c} strokeWidth="3.4" fill="none" />
        </g>
      );
    }
    case 'squareframes':
    case 'ovalframes': {
      const L = item.draw?.c3 || 'rgba(60,40,80,.14)';
      const sq = item.shape === 'squareframes';
      return (
        <g fill={L}>
          {sq ? <><rect x="60" y="89" width="35" height="26" rx="3" stroke={c} strokeWidth="5" /><rect x="105" y="89" width="35" height="26" rx="3" stroke={c} strokeWidth="5" /></>
            : <><ellipse cx="78" cy="102" rx="15" ry="10" stroke={c} strokeWidth="2.4" /><ellipse cx="122" cy="102" rx="15" ry="10" stroke={c} strokeWidth="2.4" /></>}
          <path d={sq ? 'M95 99 L105 99' : 'M93 100 Q100 96 107 100'} stroke={c} strokeWidth={sq ? 4 : 2.2} fill="none" />
        </g>
      );
    }
    case 'shield':
      return (
        <g {...sw} strokeWidth="2.2">
          <path d="M50 96 Q100 80 150 96 Q148 114 128 114 Q110 114 100 106 Q90 114 72 114 Q52 114 50 96 Z" fill={item.draw?.c3 || c} opacity=".92" />
          <path d="M60 96 Q100 86 140 96" stroke="rgba(255,255,255,.6)" strokeWidth="2.6" fill="none" />
        </g>
      );
    case 'aviator': {
      const L = item.draw?.c3 || '#3a2a4a';
      const d = (x) => `M${x - 17} 92 L${x + 17} 92 Q${x + 18} 116 ${x} 117 Q${x - 18} 116 ${x - 17} 92 Z`;
      return (
        <g>
          <path d={d(78)} fill={L} opacity=".88" stroke={c} strokeWidth="2.6" strokeLinejoin="round" />
          <path d={d(122)} fill={L} opacity=".88" stroke={c} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M95 94 Q100 91 105 94 M95 90 L105 90" stroke={c} strokeWidth="2.4" fill="none" />
          <path d="M66 98 L76 96" stroke="rgba(255,255,255,.55)" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    }
    case 'wireglasses':
      return (
        <g fill="rgba(255,255,255,.12)">
          <circle cx="78" cy="101" r="13" stroke={c} strokeWidth="2.2" />
          <circle cx="122" cy="101" r="13" stroke={c} strokeWidth="2.2" />
          <path d="M91 99 Q100 94 109 99 M65 98 L44 94 M135 98 L156 94" stroke={c} strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'chain':
    case 'pearls':
    case 'scarf':
    case 'tie':
    case 'stethoscope':
    case 'lanyard':
    case 'bowtie':
      return null;
    default:
      return (
        <g {...sw}>
          <path d="M38 80 C38 18 162 18 162 80 Z" fill={c} />
          <path d="M120 74 Q156 66 184 82 Q156 90 120 84 Z" fill={shade(c, -0.15)} />
          <circle cx="100" cy="34" r="4.5" fill={shade(c, -0.2)} />
        </g>
      );
  }
}

/* ─────────────── jewelry ─────────────── */
const EAR_JEWELS = ['hoops', 'studs', 'drops'];
function Earrings({ item }) {
  const c = item.color;
  const g = item.draw?.c2 || '#aeefff';
  return [40, 160].map((x) => {
    if (item.shape === 'hoops') return <circle key={x} cx={x} cy="124" r="7.5" fill="none" stroke={c} strokeWidth="2.6" />;
    if (item.shape === 'studs') return <path key={x} d={`M${x} 112 l4 4 l-4 4 l-4 -4 z`} fill={g} stroke={INK} strokeWidth="1.2" />;
    return (
      <g key={x}>
        <path d={`M${x} 114 L${x} 124`} stroke={c} strokeWidth="1.6" />
        <circle cx={x} cy="127" r="3.6" fill={g} stroke={INK} strokeWidth="1.2" />
      </g>
    );
  });
}
function FaceJewel({ item }) {
  const c = item.color;
  if (item.shape === 'nosering') return <path d="M104 108 a3.6 3.6 0 1 1 -3 -1.2" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" />;
  if (item.shape === 'grillz') {
    return (
      <g stroke={INK} strokeWidth="1">
        <rect x="91" y="121" width="18" height="5" rx="1.6" fill={c} />
        <path d="M95.5 121 v5 M100 121 v5 M104.5 121 v5" opacity=".5" />
        <circle cx="93" cy="123.5" r="1" fill={item.draw?.c2 || '#fff'} stroke="none" />
      </g>
    );
  }
  return null;
}
function NeckJewel({ item }) {
  const c = item.color;
  if (item.shape === 'choker') {
    return (
      <g>
        <path d="M89 142 Q100 149 111 142" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <path d="M89 142 Q100 149 111 142" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" />
        <path d="M100 145 l3 3 l-3 3 l-3 -3 z" fill={item.draw?.c2 || '#c9b6ff'} stroke={INK} strokeWidth="1" />
      </g>
    );
  }
  if (item.shape === 'cuban') {
    return (
      <g>
        <path d="M82 150 Q100 174 118 150" fill="none" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
        <path d="M82 150 Q100 174 118 150" fill="none" stroke={c} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M82 150 Q100 174 118 150" fill="none" stroke={INK} strokeWidth="4.5" strokeDasharray=".8 3.2" opacity=".55" />
      </g>
    );
  }
  if (item.shape === 'cross') {
    return (
      <g>
        <path d="M84 150 Q100 182 116 150" fill="none" stroke={c} strokeWidth="1.6" />
        <path d="M98 172 h4 v4 h4 v4 h-4 v10 h-4 v-10 h-4 v-4 h4 z" fill={c} stroke={INK} strokeWidth="1.2" />
      </g>
    );
  }
  return null;
}
function WristJewel({ item, hx }) {
  const c = item.color;
  if (item.shape === 'watch') {
    return (
      <g {...sw} strokeWidth="1.4">
        <rect x={hx - 10} y="195" width="20" height="7" rx="2" fill={shade(c, -0.15)} />
        <circle cx={hx} cy="198.5" r="5.5" fill={c} />
        <circle cx={hx} cy="198.5" r="3.2" fill={item.draw?.c2 || '#aeefff'} />
      </g>
    );
  }
  if (item.shape === 'bracelet') return <rect x={hx - 10} y="197" width="20" height="5" rx="2.5" fill={c} stroke={INK} strokeWidth="1.2" />;
  if (item.shape === 'rings') {
    return (
      <g stroke={INK} strokeWidth="1">
        <rect x={hx - 7} y="218" width="5" height="3" rx="1.2" fill={c} />
        <rect x={hx + 1} y="218" width="5" height="3" rx="1.2" fill={c} />
        <circle cx={hx - 4.5} cy="217.5" r="1.6" fill={item.draw?.c2 || '#d23a3a'} />
      </g>
    );
  }
  return null;
}

/* ─────────────── facial hair ─────────────── */
export const FACIAL_HAIR = ['none', 'stubble', 'mustache', 'goatee', 'chin strap', 'beard'];

function FacialHair({ kind, c, jaw }) {
  if (!kind || kind === 'none' || kind === 'mustache') return null;
  const chinY = jaw === 'square' ? 150 : jaw === 'soft' ? 152 : 149;
  if (kind === 'stubble') {
    // soft "5 o'clock shadow" along the jaw, chin and upper lip
    return (
      <g fill={c} opacity=".26">
        <path d={`M44 104 Q46 ${chinY - 4} 100 ${chinY + 3} Q154 ${chinY - 4} 156 104 Q150 128 128 134 Q114 128 100 130 Q86 128 72 134 Q50 128 44 104 Z`} />
        <path d="M84 120 Q100 112 116 120 Q100 117 84 120 Z" />
      </g>
    );
  }
  if (kind === 'chin strap') {
    return <path d={`M42 100 Q46 ${chinY - 4} 100 ${chinY + 2} Q154 ${chinY - 4} 158 100`} fill="none" stroke={c} strokeWidth="6.5" strokeLinecap="round" />;
  }
  if (kind === 'goatee') {
    return <path d={`M91 135 Q100 132 109 135 L106 ${chinY - 2} Q100 ${chinY + 3} 94 ${chinY - 2} Z`} fill={c} stroke="#35263a" strokeWidth="1.6" strokeLinejoin="round" />;
  }
  return (
    <path
      d={`M41 98 Q42 ${chinY - 6} 100 ${chinY + 6} Q158 ${chinY - 6} 159 98 Q154 128 130 136 Q116 130 100 132 Q84 130 70 136 Q46 128 41 98 Z`}
      fill={c} stroke="#35263a" strokeWidth="2" strokeLinejoin="round"
    />
  );
}

function Mustache({ kind, c }) {
  if (!['mustache', 'goatee', 'beard'].includes(kind)) return null;
  return <path d="M83 121 Q91 112 100 116 Q109 112 117 121 Q109 118 100 120 Q91 118 83 121 Z" fill={c} stroke="#35263a" strokeWidth="1.4" strokeLinejoin="round" />;
}

/* ─────────────── character ─────────────── */
/* ─────────────── legwear & belts ─────────────── */
// tights / fishnets / socks sit on the skin under trousers; leg warmers bunch up over everything.
function Legwear({ item, side, uid, over }) {
  if (!item) return null;
  const x = side === 'l' ? 81 : 102;
  const c = item.color || '#1b1b1f';
  const c2 = item.draw?.c2 || '#ffffff';
  const striped = item.draw?.pattern === 'stripes';
  if (item.shape === 'legwarmers') {
    if (!over) return null;
    return (
      <g {...sw} strokeWidth="2">
        <path d={`M${x - 2} 246 Q${x + 8.5} 242 ${x + 19} 246 L${x + 20} 280 Q${x + 8.5} 284 ${x - 3} 280 Z`} fill={c} />
        <path d={`M${x - 1} 256 Q${x + 8.5} 260 ${x + 19} 256 M${x - 2} 268 Q${x + 8.5} 272 ${x + 20} 268`} fill="none" stroke={shade(c, -0.2)} strokeWidth="1.6" />
      </g>
    );
  }
  if (over) return null;
  const top = item.shape === 'kneesocks' ? 242 : 200;
  const fill = item.shape === 'fishnets' ? `url(#${uid}-net)` : striped ? `url(#${uid}-sock)` : c;
  return (
    <g>
      <rect x={x} y={top} width="17" height={284 - top} rx={top > 200 ? 3 : 7} fill={fill} opacity={item.shape === 'tights' ? 0.88 : 1} {...sw} />
      {item.shape === 'kneesocks' && <path d={`M${x + 1} ${top + 5} h15`} stroke={striped ? c : c2} strokeWidth="3" />}
    </g>
  );
}

function Belt({ item }) {
  const c = item.color || '#1b1b1f';
  const c2 = item.draw?.c2 || '#c9ced8';
  const buckle = item.draw?.buckle;
  if (item.shape === 'chainbelt') {
    return (
      <g fill="none" strokeLinecap="round">
        <path d="M74 202 Q100 216 126 202" stroke={c} strokeWidth="3.4" strokeDasharray="4 2.5" />
        <path d="M112 209 L114 224" stroke={c} strokeWidth="2.6" strokeDasharray="3 2" />
        <circle cx="114" cy="226" r="2.8" fill={c} stroke={INK} strokeWidth="1" />
      </g>
    );
  }
  return (
    <g>
      <path d="M74 199 L126 199 L126 207 L74 207 Z" fill={c} {...sw} strokeWidth="1.8" />
      {buckle === 'studs' && [80, 88, 112, 120].map((bx) => <circle key={bx} cx={bx} cy="203" r="1.6" fill={c2} />)}
      {buckle === 'butterfly' ? (
        <g transform="translate(100 203)" fill={c2} stroke={INK} strokeWidth="1.2"><path d="M0 0 C-3 -8 -10 -7 -9 -1 C-9 3 -4 5 0 0 Z M0 0 C3 -8 10 -7 9 -1 C9 3 4 5 0 0 Z" /></g>
      ) : buckle === 'star' ? (
        <path d="M100 196.5 L102 201 L107 201.5 L103 204.5 L104.5 209.5 L100 206.8 L95.5 209.5 L97 204.5 L93 201.5 L98 201 Z" fill={c2} stroke={INK} strokeWidth="1.2" />
      ) : (
        <rect x="94" y="197.5" width="12" height="11" rx="2" fill="none" stroke={c2} strokeWidth="2.6" />
      )}
    </g>
  );
}

startIdle();

export default function Chibi({
  avatar = DEFAULT_AVATAR,
  wearing = [],
  size = 200,
  mood = 'idle',
  action = null, // 'jump' | 'spin' | 'dance' | 'wave' | null
  actionKey = 0,
  walking = false,
  still = false,
  className = '',
  crop = null, // 'head' = profile-picture crop
  emote = null, // key of EMOTES — sets mood + animation + bubble
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const E = emote ? EMOTES[emote] : null;
  if (E) {
    mood = E.mood;
    action = E.action;
  }
  const costume = wearing.find((i) => i && i.category === 'costumes');
  const C = costume?.costume || null;
  const CT = C ? COSTUME_TYPES[C.type] || {} : null;
  const skin = CT?.skin || avatar.skin || DEFAULT_AVATAR.skin;
  const skinD = shade(skin, -0.09);
  const hairColor = avatar.hairColor || DEFAULT_AVATAR.hairColor;
  const hair = normHair(avatar.hair || DEFAULT_AVATAR.hair);
  const A = { ...avatar, hair, hairColor };
  const BUILD = { slim: 0.88, regular: 1, broad: 1.14, chubby: 1.22 };
  const sx = BUILD[avatar.build] || 1;
  const buildT = sx === 1 ? undefined : `translate(100 0) scale(${sx} 1) translate(-100 0)`;
  const browW = { thin: 2.4, regular: 3.6, thick: 5.6 }[avatar.brows] || 3.6;
  const browC = avatar.browColor || '#2b1d18'; // brows + beard have their own colour (dyed hair ≠ dyed brows)
  const eyes = avatar.eyes || 'round';
  const by = (cat) => wearing.find((i) => i && i.category === cat);
  let top = by('tops');
  let bottom = by('bottoms');
  let dress = by('dresses');
  let outer = by('outerwear');
  let shoes = by('shoes');
  if (dress?.shape === 'jumpsuit') {
    // a coverall is a long-sleeve top + trousers in one piece
    top = top || { ...dress, shape: 'longsleeve' };
    bottom = { ...dress, shape: 'jeans' };
    dress = null;
  }
  const bag = by('bags');
  const prop = by('props');
  const PR = prop && PROPS[prop.shape];
  const propSvg = PR ? { __html: PR.svg(prop.color, prop.draw?.c2 || '#ffffff') } : null;
  const legwear = by('legwear');
  const belt = by('belts');
  const accs = wearing.filter((i) => i && i.category === 'accessories');
  const jewels = wearing.filter((i) => i && i.category === 'jewelry');
  const J = (...shapes) => jewels.filter((j) => shapes.includes(j.shape));
  const inspo = by('inspo');
  if (C) {
    // a costume replaces the outfit, but layers (jacket, shoes, bag, extras, overalls) still go on top
    top = null;
    bottom = bottom?.shape === 'overalls' ? bottom : null;
    dress = CT.dress && !bottom ? { category: 'dresses', color: C.c1 } : null;
    if (!shoes && C.type !== 'ghost') shoes = { color: C.c2 || '#1b1b1f', shape: 'boots' };
  }
  const hat = accs.some((a) => HATS.includes(a.shape));
  const earFlaps = accs.some((a) => a.shape === 'ushanka');
  const hideHair = C && (C.type === 'ghost' || C.type === 'pumpkin');
  const suit = C && CT.suit ? { color: C.c1 } : null;
  const defaultTop = !top && !dress ? (suit ? { ...suit, shape: 'longsleeve' } : { color: '#fbfbf8', shape: 'tee' }) : null;
  const defaultBottom = !bottom && !dress ? (suit ? { ...suit, shape: 'jeans' } : { color: '#5a7bb5', shape: 'jeans' }) : null;
  const T = top || defaultTop;
  const Bt = bottom || defaultBottom;
  const long = ['longsleeve', 'shirt', 'longtop', 'turtleneck'].includes(T?.shape);
  const skirtLike = Bt?.shape === 'skirt' || Bt?.shape === 'maxi';
  const noSleeves = T?.shape === 'tank' || T?.shape === 'corset' || T?.shape === 'halter';
  const masc = avatar.frame === 'masc';
  const torso = masc ? MASC_TORSO : TORSO;
  const armOut = masc ? 6 : 0; // arms sit wider on broad shoulders
  const blush = avatar.blush ?? !masc;
  const cls = ['chibi', crop === 'head' ? 'head-only' : '', still ? 'still' : '', walking ? 'walking' : '', className].join(' ');

  const arm = (side) => {
    const x = side === 'l' ? 57 : 125;
    const hx = side === 'l' ? 66 : 134;
    return (
      <g transform={armOut ? `translate(${side === 'l' ? -armOut : armOut} 0)` : undefined}>
      <g className={`c-arm-${side}`}>
        <rect x={masc ? x - 1 : x} y="150" width={masc ? 20 : 18} height="60" rx="9" fill={skin} {...sw} />
        {!dress && T && !noSleeves && (
          <Fabric uid={uid} name={`sl${side}`} d={sleeve(x, long)} item={top} box={topBox(T)} color={T.color} />
        )}
        {dress && <Fabric uid={uid} name={`dsl${side}`} d={sleeve(x, false)} item={dress} box={{ x: 56, y: 144, w: 88, h: 114 }} />}
        {outer && !['hivis', 'waistcoat', 'sweatervest'].includes(outer.shape) && <Fabric uid={uid} name={`osl${side}`} d={outer.shape === 'puffer' ? `M${x - 5} 146 h28 v60 a14 14 0 0 1 -28 0 Z` : `M${x - 2} 148 h22 v60 a11 11 0 0 1 -22 0 Z`} item={outer} box={{ x: 52, y: 144, w: 96, h: 80 }} />}
        {side === 'l' && inspo && (
          <g transform="rotate(-10 66 230)" className="c-polaroid">
            <rect x="38" y="200" width="50" height="60" rx="2" fill="#fffdf6" {...sw} strokeWidth="1.8" />
            <image href={inspo.url} x="42" y="204" width="42" height="44" preserveAspectRatio="xMidYMid slice" />
            <rect x="42" y="204" width="42" height="44" fill="none" stroke="#35263a" strokeWidth=".8" />
            <path d="M50 254 h26" stroke="#c9b6ff" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
        {J('watch', 'bracelet').filter((_, i) => i === (side === 'l' ? 0 : 1)).map((j) => <WristJewel key={j.id || j.shape} item={j} hx={hx} />)}
        {side === 'l' && PR?.at === 'hand' && <g className="c-prop" dangerouslySetInnerHTML={propSvg} />}
        <circle cx={hx} cy="214" r={masc ? 9.5 : 8.5} fill={skin} {...sw} />
        {side === 'r' && J('rings').map((j) => <WristJewel key={j.id || j.shape} item={j} hx={hx} />)}
        {side === 'r' && bag && (
          bag.url ? (
            <g className="c-bag">
              <path d="M134 208 L140 222" {...sw} fill="none" />
              <image href={bag.url} x="122" y="214" width="44" height="44" preserveAspectRatio="xMidYMid meet" filter={`url(#${uid}-drop)`} />
            </g>
          ) : (
            <g {...sw}>
              <path d="M128 214 Q138 196 148 214" fill="none" />
              <rect x="124" y="212" width="32" height="28" rx="8" fill={bag.color} />
            </g>
          )
        )}
      </g>
      </g>
    );
  };

  const leg = (side) => {
    const x = side === 'l' ? 81 : 102;
    return (
      <g className={`c-leg-${side}`}>
        <rect x={masc ? (side === 'l' ? x - 1 : x) : x} y="198" width={masc ? 18 : 17} height="86" rx="7" fill={skin} {...sw} />
        <Legwear item={legwear} side={side} uid={uid} />
        {!dress && Bt && !skirtLike && (
          <Fabric uid={uid} name={`leg${side}`} d={legPant(side, Bt)} item={bottom} box={bottomBox(Bt)} color={Bt.color} />
        )}
        <Legwear item={legwear} side={side} uid={uid} over />
        <Shoe side={side} item={shoes} />
      </g>
    );
  };

  return (
    <svg viewBox={crop === 'head' ? '18 -14 164 164' : '-6 -8 212 312'} width={size} height={crop === 'head' ? size : size * 1.47} className={cls} role="img" aria-label={avatar.name || 'Character'}>
      <defs>
        <radialGradient id={`${uid}-face`} cx="42%" cy="36%" r="70%">
          <stop offset="0" stopColor={shade(skin, 0.06)} />
          <stop offset="0.7" stopColor={skin} />
          <stop offset="1" stopColor={skinD} />
        </radialGradient>
        <linearGradient id={`${uid}-fold`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.14" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.16" />
        </linearGradient>
        {legwear && (
          <>
            <pattern id={`${uid}-net`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="5" height="5" fill={skin} />
              <path d="M0 0 H5 M0 0 V5" stroke={legwear.color || '#1b1b1f'} strokeWidth="1.1" />
            </pattern>
            <pattern id={`${uid}-sock`} width="6" height="7" patternUnits="userSpaceOnUse">
              <rect width="6" height="7" fill={legwear.color || '#1b1b1f'} />
              <rect y="3.5" width="6" height="3.5" fill={legwear.draw?.c2 || '#ffffff'} />
            </pattern>
          </>
        )}
        <filter id={`${uid}-drop`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#35263a" floodOpacity="0.35" />
        </filter>
      </defs>

      <ellipse className="c-shadow" cx="100" cy="294" rx="48" ry="7" fill="rgba(40,20,60,.18)" />

      {E?.pose && <Menace key={`m${actionKey}`} />}
      <g className="c-root" key={actionKey} data-action={action || undefined} style={E?.pose ? Object.fromEntries(Object.entries(E.pose).map(([k, v]) => [`--${k}`, k === 'y' ? `${v}px` : `${v}deg`])) : undefined}>
        <g className="c-bob">
          <g className="c-head-back">
            {!hideHair && !(hat && ['afro', 'afro-puff', 'bun', 'space-buns', 'loc-bun', 'high-top', 'flat-top', 'frohawk'].includes(hair)) && !(hat && avatar.headwear === 'bonnet') && <HairBack a={A} uid={uid} />}
          </g>

          <g transform={buildT}>
          {C && <CostumeBack c={C} />}
          {leg('l')}
          {leg('r')}

          <g className="c-body">
            <path d={torso} fill={skin} {...sw} />
            {dress ? (
              dress.shape === 'gown' ? (
                <Fabric uid={uid} name="dress" d="M73 148 Q100 140 127 148 L130 202 L152 288 Q100 298 48 288 L70 202 Z" item={dress} box={{ x: 46, y: 144, w: 108, h: 150 }} />
              ) : (
                <Fabric uid={uid} name="dress" d="M73 148 Q100 140 127 148 L130 202 L146 258 Q100 270 54 258 L70 202 Z" item={dress} box={{ x: 52, y: 144, w: 96, h: 120 }} />
              )
            ) : (
              <>
                {Bt?.shape === 'skirt' && <Fabric uid={uid} name="skirt" d="M74 198 L126 198 L138 250 Q100 258 62 250 Z" item={bottom} box={bottomBox(Bt)} />}
                {Bt?.shape === 'maxi' && <Fabric uid={uid} name="skirt" d="M74 198 L126 198 L144 282 Q100 290 56 282 Z" item={bottom} box={bottomBox(Bt)} color={Bt.color} />}
                {Bt && !skirtLike && <Fabric uid={uid} name="hip" d="M75 196 L125 196 L124 214 L76 214 Z" item={bottom} box={bottomBox(Bt)} color={Bt.color} />}
                {T && <Fabric uid={uid} name="top" d={T.shape === 'halter' ? HALTER : noSleeves ? TANK : T.shape === 'crop' ? CROP : T.shape === 'longtop' ? LONGTOP : torso} item={top} box={topBox(T)} color={T.color} />}
                {T && !noSleeves && <path d="M88 147 Q100 157 112 147" fill="none" {...sw} />}
                {T?.shape === 'halter' && <path d="M90 148 L96 138 M110 148 L104 138" stroke={T.color} strokeWidth="4" strokeLinecap="round" />}
                {T?.shape === 'corset' && <path d="M96 160 L104 168 M104 160 L96 168 M96 172 L104 180 M104 172 L96 180 M96 184 L104 192 M104 184 L96 192" stroke={INK} strokeWidth="1.6" />}
                {T?.shape === 'shirt' && <path d="M100 152 L100 208 M96 164 h0 M96 178 h0 M96 192 h0" stroke={INK} strokeWidth="2" strokeLinecap="round" />}
                {T?.shape === 'polo' && <path d="M88 147 L94 160 L100 152 L106 160 L112 147" fill="#fff" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />}
              </>
            )}
            {C && <CostumeChest c={C} />}
            {!dress && Bt?.shape === 'overalls' && (
              <>
                <Fabric uid={uid} name="bib" d="M83 166 L117 166 L119 212 L81 212 Z" item={bottom} box={bottomBox(Bt)} color={Bt.color} />
                <path d="M84 168 L78 147 M116 168 L122 147" stroke={Bt.color} strokeWidth="5" strokeLinecap="round" />
                <path d="M84 168 L78 147 M116 168 L122 147" stroke={INK} strokeWidth="1.2" strokeLinecap="round" opacity=".5" />
                <path d="M92 176 h16 v12 h-16 Z" fill="none" stroke={INK} strokeWidth="1.4" opacity=".6" />
                {[86, 114].map((x) => <circle key={x} cx={x} cy="170" r="2.6" fill="#e9c46a" stroke={INK} strokeWidth="1" />)}
              </>
            )}
            {belt && <Belt item={belt} />}
            {accs.filter((a) => NECK.includes(a.shape)).map((a) => <NeckPiece key={a.id || a.shape} item={a} />)}
            {J('cuban', 'cross').map((j) => <NeckJewel key={j.id || j.shape} item={j} />)}
            {outer && (
              <>
                {(() => {
                  const closed = outer.shape === 'hoodie' || outer.shape === 'puffer';
                  if (outer.shape === 'sweatervest') {
                    return (
                      <>
                        <Fabric uid={uid} name="outL" d="M73 148 L89 146 L100 170 L111 146 L127 148 L128 212 L72 212 Z" item={outer} box={{ x: 66, y: 144, w: 68, h: 72 }} />
                        <path d="M73 206 L127 206" stroke={INK} strokeWidth="1.4" opacity=".5" />
                      </>
                    );
                  }
                  const end = outer.shape === 'coat' ? 258 : outer.shape === 'cardi' ? 236 : outer.shape === 'waistcoat' ? 212 : 220;
                  if (outer.shape === 'waistcoat') {
                    const box = { x: 66, y: 144, w: 68, h: 72 };
                    return (
                      <>
                        <Fabric uid={uid} name="outL" d="M72 148 L86 146 L100 180 L100 212 L71 210 Z" item={outer} box={box} />
                        <Fabric uid={uid} name="outR" d="M128 148 L114 146 L100 180 L100 212 L129 210 Z" item={outer} box={box} />
                        {[188, 198, 207].map((y) => <circle key={y} cx="104" cy={y} r="2.2" fill="#e9c46a" stroke={INK} strokeWidth="1" />)}
                      </>
                    );
                  }
                  const box = { x: 52, y: 144, w: 96, h: end - 140 };
                  if (closed) {
                    return (
                      <>
                        <Fabric uid={uid} name="outL" d={outer.shape === 'puffer' ? 'M64 146 Q100 134 136 146 L140 222 L60 222 Z' : 'M70 148 Q100 138 130 148 L132 220 L68 220 Z'} item={outer} box={box} />
                        {outer.shape === 'puffer' && <path d="M62 170 Q100 176 138 170 M61 196 Q100 202 139 196 M100 146 L100 222" fill="none" stroke={INK} strokeWidth="1.8" />}
                      </>
                    );
                  }
                  return (
                    <>
                      <Fabric uid={uid} name="outL" d={`M70 148 Q84 142 94 146 L96 ${end} L${end > 230 ? 62 : 68} ${end} Z`} item={outer} box={box} />
                      <Fabric uid={uid} name="outR" d={`M130 148 Q116 142 106 146 L104 ${end} L${end > 230 ? 138 : 132} ${end} Z`} item={outer} box={box} />
                      {outer.shape === 'hivis' && <path d="M69 182 L95 182 M105 182 L131 182 M68 202 L96 202 M104 202 L132 202" stroke="#e8e8f0" strokeWidth="5" />}
                    </>
                  );
                })()}
                {outer.shape === 'hoodie' && <path d="M93 152 L91 176 M107 152 L109 176" {...sw} />}
              </>
            )}
          </g>

          {PR?.at === 'body' && <g className="c-prop" dangerouslySetInnerHTML={propSvg} />}
          {!E?.pose && arm('l')}
          {!E?.pose && arm('r')}
          </g>

          <g className="c-head">
            <rect x={masc ? 88 : 91} y="134" width={masc ? 24 : 18} height="18" fill={skinD} {...sw} />
            {!dress && T?.shape === 'turtleneck' && <Fabric uid={uid} name="collar" d={masc ? 'M84 136 L116 136 L118 153 Q100 160 82 153 Z' : 'M87 136 L113 136 L115 153 Q100 160 85 153 Z'} item={top} box={topBox(T)} color={T.color} />}
            {J('choker').map((j) => <NeckJewel key={j.id || j.shape} item={j} />)}
            <ellipse cx="40" cy="104" rx="9" ry="12" fill={skin} {...sw} />
            <ellipse cx="160" cy="104" rx="9" ry="12" fill={skin} {...sw} />
            {avatar.jaw === 'square' ? (
              <path d="M39 92 C39 48 66 35 100 35 C134 35 161 48 161 92 L159 120 Q156 146 126 149 L74 149 Q44 146 41 120 Z" fill={`url(#${uid}-face)`} {...sw} />
            ) : avatar.jaw === 'soft' ? (
              <path d="M39 90 C39 46 66 35 100 35 C134 35 161 46 161 90 C161 124 130 151 100 151 C70 151 39 124 39 90 Z" fill={`url(#${uid}-face)`} {...sw} />
            ) : (
              <ellipse cx="100" cy="92" rx="61" ry="57" fill={`url(#${uid}-face)`} {...sw} />
            )}
            <ellipse cx="66" cy="120" rx="10" ry="5.5" fill="#ff7fa0" opacity={mood === 'shy' ? 0.95 : mood === 'love' || mood === 'happy' || mood === 'laugh' ? 0.7 : 0.38} className="c-blush" display={blush || ['shy', 'love'].includes(mood) ? undefined : 'none'} />
            <ellipse cx="134" cy="120" rx="10" ry="5.5" fill="#ff7fa0" opacity={mood === 'shy' ? 0.95 : mood === 'love' || mood === 'happy' || mood === 'laugh' ? 0.7 : 0.38} className="c-blush" display={blush || ['shy', 'love'].includes(mood) ? undefined : 'none'} />
            {avatar.freckles && (
              <g fill={shade(skin, -0.28)}>
                {[[62, 112], [70, 115], [66, 108], [134, 112], [130, 115], [138, 108]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.4" />)}
              </g>
            )}
            <FacialHair kind={avatar.facialHair} c={browC} jaw={avatar.jaw} />
            <path d={mood === 'angry' ? 'M68 79 L88 88 M112 88 L132 79' : mood === 'cry' || mood === 'shy' ? 'M68 88 Q78 80 88 80 M112 80 Q122 80 132 88' : mood === 'shock' ? 'M68 78 Q78 72 88 78 M112 78 Q122 72 132 78' : avatar.brows === 'thick' ? 'M65 84 Q78 80 91 82 M109 82 Q122 80 135 84' : 'M68 84 Q78 80 88 84 M112 84 Q122 80 132 84'} stroke={browC} strokeWidth={browW} fill="none" strokeLinecap="round" className="c-brows" />
            {C && <CostumeFace c={C} />}
            <Eyes style={eyes} mood={mood} />
            <Mouth mood={mood} />
            {C && <CostumeMouth c={C} />}
            <Mustache kind={avatar.facialHair} c={browC} />
            {J('nosering', 'grillz').map((j) => <FaceJewel key={j.id || j.shape} item={j} />)}
            {!hideHair && <HairFront a={A} uid={uid} hat={hat} />}
            {accs.filter((a) => !NECK.includes(a.shape)).map((a) => <Accessory key={a.id || a.shape} item={a} uid={uid} />)}
            {!earFlaps && J(...EAR_JEWELS).slice(0, 1).map((j) => <Earrings key={j.id || j.shape} item={j} />)}
            {C && <CostumeHead c={C} />}
            {avatar.earrings && !hat && !J(...EAR_JEWELS).length && (
              <g {...sw} strokeWidth="1.6"><circle cx="38" cy="122" r="4.5" fill="#ffd34d" /><circle cx="162" cy="122" r="4.5" fill="#ffd34d" /></g>
            )}
          </g>
          {C && <CostumeOver c={C} />}
          {/* in a dramatic pose, raised arms go in front of the hair */}
          {E?.pose && <g transform={buildT}>{arm('l')}{arm('r')}</g>}
        </g>
        <Bubble kind={E?.bubble} />
      </g>
    </svg>
  );
}
