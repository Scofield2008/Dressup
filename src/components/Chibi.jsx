// Dres Up character — original chibi design.
// • idle life: breathing, head sway, blinking, looking around, arm swing
// • walking + reactions: jump / spin / dance / wave (via `action`)
// • clothes use your REAL photos, clipped into the garment shape
import { useId } from 'react';
import { DEFAULT_AVATAR } from '../lib/constants.js';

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

/* ─────────────── hair ─────────────── */
const FRINGE = 'M40 100 C34 40 70 24 100 24 C132 24 166 40 160 100 C154 76 142 62 126 57 C116 70 96 74 80 67 C64 70 50 82 40 100 Z';

function HairBack({ style, c }) {
  const d = shade(c, -0.07);
  switch (style) {
    case 'long':
      return <path d="M38 94 C34 26 166 26 162 94 L170 204 Q140 216 100 212 Q60 216 30 204 Z" fill={d} {...sw} />;
    case 'afro':
      return (
        <g fill={d} {...sw}>
          <circle cx="100" cy="80" r="78" />
        </g>
      );
    case 'bun':
      return <circle cx="100" cy="22" r="22" fill={d} {...sw} />;
    case 'puffs':
      return (
        <g fill={d} {...sw}>
          <circle cx="46" cy="34" r="25" />
          <circle cx="154" cy="34" r="25" />
        </g>
      );
    case 'locs':
      return (
        <g {...sw}>
          {[40, 54, 68, 132, 146, 160].map((x, i) => (
            <g key={x}>
              <rect x={x - 7} y={74} width={14} height={104 + (i % 3) * 14} rx={7} fill={d} />
              <path d={`M${x - 7} ${120 + (i % 2) * 10} h14`} stroke="#e9c46a" strokeWidth="3" />
            </g>
          ))}
        </g>
      );
    case 'braids':
      return (
        <g fill={d} {...sw}>
          {[38, 162].map((x) => [104, 122, 140, 158, 176, 194].map((y) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={9} ry={10} />))}
        </g>
      );
    default:
      return null;
  }
}

function HairFront({ style, c }) {
  const hi = 'rgba(255,255,255,.42)';
  switch (style) {
    case 'buzz':
      return (
        <g>
          <path d="M44 86 C46 36 154 36 156 86 C140 58 60 58 44 86 Z" fill={c} opacity="0.9" {...sw} />
          <path d="M64 50 Q100 38 136 50" stroke={hi} strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'afro':
      return <path d="M44 86 C44 46 70 40 100 40 C130 40 156 46 156 86 C144 64 120 60 100 60 C80 60 56 64 44 86 Z" fill={c} {...sw} />;
    case 'curly':
      return (
        <g fill={c} {...sw}>
          {[[44, 84], [50, 60], [66, 42], [86, 32], [108, 30], [130, 38], [148, 56], [156, 82]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={17} />)}
          <path d="M40 98 C44 64 70 56 100 56 C130 56 156 64 160 98 C146 74 124 68 100 68 C76 68 54 74 40 98 Z" stroke="none" />
          <path d="M76 34 Q96 26 116 30" stroke={hi} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'bun':
    case 'puffs':
      return (
        <g>
          <path d="M42 98 C36 8 164 8 158 98 C150 66 126 58 100 58 C74 58 50 66 42 98 Z" fill={c} {...sw} />
          <path d="M100 32 L100 58" {...sw} />
          <path d="M66 46 Q82 36 96 36" stroke={hi} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'braids':
      return (
        <g>
          <path d="M42 98 C36 8 164 8 158 98 C150 66 126 56 100 54 C74 56 50 66 42 98 Z" fill={c} {...sw} />
          <path d="M100 32 L100 54" {...sw} />
          <path d="M60 52 Q74 40 92 38" stroke={hi} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'long':
      return (
        <g>
          <path d="M40 100 L34 168 Q44 132 52 104 Z M160 100 L166 168 Q156 132 148 104 Z" fill={c} {...sw} />
          <path d={FRINGE} fill={c} {...sw} />
          <path d="M66 40 Q90 28 118 33" stroke={hi} strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'locs':
      return (
        <g>
          <path d={FRINGE} fill={c} {...sw} />
          {[34, 153].map((x) => (
            <g key={x}>
              <rect x={x} y="88" width="13" height="70" rx="6.5" fill={c} {...sw} />
              {[100, 112, 124, 136, 148].map((y) => <path key={y} d={`M${x + 2} ${y} h9`} stroke="rgba(0,0,0,.28)" strokeWidth="1.6" />)}
              <path d={`M${x} 128 h13`} stroke="#e9c46a" strokeWidth="3" />
            </g>
          ))}
          <path d="M66 40 Q90 28 118 33" stroke={hi} strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g>
          <path d={FRINGE} fill={c} {...sw} />
          <path d="M66 40 Q90 28 118 33" stroke={hi} strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      );
  }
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
  if (mood === 'happy') {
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
      case 'sleepy':
        return (
          <g>
            <ellipse cx={x} cy="104" rx="7" ry="6" fill={dark} />
            <path d={`M${x - 9} 100 Q${x} 96 ${x + 9} 100`} stroke={dark} strokeWidth="3" fill="none" strokeLinecap="round" />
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
const TANK = 'M78 150 L88 150 Q100 160 112 150 L122 150 L127 208 L73 208 Z';
const sleeve = (x, long) => `M${x} 150 h18 v${long ? 56 : 26} a9 9 0 0 1 -18 0 Z`;

function topBox(item) {
  return item?.shape === 'tank' ? { x: 70, y: 144, w: 60, h: 66 } : { x: 56, y: 144, w: 88, h: item?.shape === 'longsleeve' ? 72 : 66 };
}
function bottomBox(item) {
  const sh = item?.shape;
  if (sh === 'shorts') return { x: 74, y: 192, w: 52, h: 48 };
  if (sh === 'skirt') return { x: 66, y: 192, w: 68, h: 60 };
  if (sh === 'flares') return { x: 68, y: 192, w: 64, h: 92 };
  return { x: 76, y: 192, w: 48, h: 92 };
}
const legEnd = (item) => (item?.shape === 'shorts' ? 238 : 280);
function legPant(side, item) {
  const end = legEnd(item);
  const fl = item?.shape === 'flares' ? 7 : 0;
  return side === 'l'
    ? `M77 200 L100 200 L99 ${end - 18} L${100 + fl * 0.2} ${end} L${77 - fl} ${end} L77 ${end - 18} Z`
    : `M100 200 L123 200 L123 ${end - 18} L${123 + fl} ${end} L${100 - fl * 0.2} ${end} L101 ${end - 18} Z`;
}

function Shoe({ side, item }) {
  const c = item?.color || '#4a4458';
  const shape = item?.shape || 'sneakers';
  const x = side === 'l' ? 89 : 111;
  const flip = side === 'l' ? `translate(${2 * x},0) scale(-1,1)` : undefined;
  let body;
  if (shape === 'boots') {
    body = <path d={`M${x - 10} 258 h20 v24 q11 1 12 10 h-32 z`} fill={c} />;
  } else if (shape === 'heels') {
    body = (
      <>
        <path d={`M${x - 10} 280 Q${x + 10} 278 ${x + 16} 292 L${x - 6} 292 Z`} fill={c} />
        <path d={`M${x - 9} 286 L${x - 9} 294`} />
      </>
    );
  } else {
    body = (
      <>
        <path d={`M${x - 11} 277 h19 q13 2 14 13 h-33 z`} fill={c} />
        <path d={`M${x - 11} 288 h33`} stroke="#fff" strokeWidth="2.8" />
        <path d={`M${x - 2} 280 l5 0`} stroke="#fff" strokeWidth="1.8" />
      </>
    );
  }
  return <g transform={flip} {...sw}>{body}</g>;
}

function Accessory({ item }) {
  const c = item.color;
  switch (item.shape) {
    case 'beanie':
      return (
        <g {...sw}>
          <path d="M38 84 C36 14 164 14 162 84 Z" fill={c} />
          <rect x="34" y="72" width="132" height="18" rx="8" fill={shade(c, -0.12)} />
          <circle cx="100" cy="16" r="10" fill={shade(c, 0.1)} />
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
    case 'chain':
      return null;
    default:
      return (
        <g {...sw}>
          <path d="M38 80 C38 18 162 18 162 80 Z" fill={c} />
          <path d="M120 74 Q156 66 184 82 Q156 90 120 84 Z" fill={shade(c, -0.15)} />
          <circle cx="100" cy="22" r="5" fill={shade(c, -0.2)} />
        </g>
      );
  }
}

/* ─────────────── character ─────────────── */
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
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const skin = avatar.skin || DEFAULT_AVATAR.skin;
  const skinD = shade(skin, -0.09);
  const hairColor = avatar.hairColor || DEFAULT_AVATAR.hairColor;
  const hair = avatar.hair || DEFAULT_AVATAR.hair;
  const eyes = avatar.eyes || 'round';
  const by = (cat) => wearing.find((i) => i && i.category === cat);
  const top = by('tops');
  const bottom = by('bottoms');
  const dress = by('dresses');
  const outer = by('outerwear');
  const shoes = by('shoes');
  const bag = by('bags');
  const acc = by('accessories');
  const hat = acc && (acc.shape === 'cap' || acc.shape === 'beanie');
  const defaultTop = !top && !dress ? { color: '#fbfbf8', shape: 'tee' } : null;
  const defaultBottom = !bottom && !dress ? { color: '#5a7bb5', shape: 'jeans' } : null;
  const T = top || defaultTop;
  const Bt = bottom || defaultBottom;
  const long = T?.shape === 'longsleeve';
  const cls = ['chibi', still ? 'still' : '', walking ? 'walking' : '', className].join(' ');

  const arm = (side) => {
    const x = side === 'l' ? 57 : 125;
    const hx = side === 'l' ? 66 : 134;
    return (
      <g className={`c-arm-${side}`}>
        <rect x={x} y="150" width="18" height="60" rx="9" fill={skin} {...sw} />
        {!dress && T && T.shape !== 'tank' && (
          <Fabric uid={uid} name={`sl${side}`} d={sleeve(x, long)} item={top} box={topBox(T)} color={T.color} />
        )}
        {dress && <Fabric uid={uid} name={`dsl${side}`} d={sleeve(x, false)} item={dress} box={{ x: 56, y: 144, w: 88, h: 114 }} />}
        {outer && <Fabric uid={uid} name={`osl${side}`} d={`M${x - 2} 148 h22 v60 a11 11 0 0 1 -22 0 Z`} item={outer} box={{ x: 52, y: 144, w: 96, h: 80 }} />}
        <circle cx={hx} cy="214" r="8.5" fill={skin} {...sw} />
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
    );
  };

  const leg = (side) => {
    const x = side === 'l' ? 81 : 102;
    return (
      <g className={`c-leg-${side}`}>
        <rect x={x} y="198" width="17" height="86" rx="7" fill={skin} {...sw} />
        {!dress && Bt && Bt.shape !== 'skirt' && (
          <Fabric uid={uid} name={`leg${side}`} d={legPant(side, Bt)} item={bottom} box={bottomBox(Bt)} color={Bt.color} />
        )}
        <Shoe side={side} item={shoes} />
      </g>
    );
  };

  return (
    <svg viewBox="-6 -8 212 312" width={size} height={size * 1.47} className={cls} role="img" aria-label={avatar.name || 'Character'}>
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
        <filter id={`${uid}-drop`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#35263a" floodOpacity="0.35" />
        </filter>
      </defs>

      <ellipse className="c-shadow" cx="100" cy="294" rx="48" ry="7" fill="rgba(40,20,60,.18)" />

      <g className="c-root" key={actionKey} data-action={action || undefined}>
        <g className="c-bob">
          <g className="c-head-back">{!hat && <HairBack style={hair} c={hairColor} />}{hat && hair === 'long' && <HairBack style="long" c={hairColor} />}</g>

          {leg('l')}
          {leg('r')}

          <g className="c-body">
            <path d={TORSO} fill={skin} {...sw} />
            {dress ? (
              <Fabric uid={uid} name="dress" d="M73 148 Q100 140 127 148 L130 202 L146 258 Q100 270 54 258 L70 202 Z" item={dress} box={{ x: 52, y: 144, w: 96, h: 120 }} />
            ) : (
              <>
                {Bt?.shape === 'skirt' && <Fabric uid={uid} name="skirt" d="M74 198 L126 198 L138 250 Q100 258 62 250 Z" item={bottom} box={bottomBox(Bt)} />}
                {Bt && Bt.shape !== 'skirt' && <Fabric uid={uid} name="hip" d="M75 196 L125 196 L124 214 L76 214 Z" item={bottom} box={bottomBox(Bt)} color={Bt.color} />}
                {T && <Fabric uid={uid} name="top" d={T.shape === 'tank' ? TANK : TORSO} item={top} box={topBox(T)} color={T.color} />}
                {T && T.shape !== 'tank' && <path d="M88 147 Q100 157 112 147" fill="none" {...sw} />}
              </>
            )}
            {acc?.shape === 'chain' && (
              <g fill="none" stroke={acc.color} strokeWidth="3.2" strokeLinecap="round">
                <path d="M84 150 Q100 180 116 150" strokeDasharray="1 4.5" />
                <circle cx="100" cy="171" r="4" fill={acc.color} />
              </g>
            )}
            {outer && (
              <>
                <Fabric uid={uid} name="outL" d={outer.shape === 'hoodie' ? 'M70 148 Q100 138 130 148 L132 220 L68 220 Z' : 'M70 148 Q84 142 94 146 L96 220 L68 220 Z'} item={outer} box={{ x: 52, y: 144, w: 96, h: 80 }} />
                {outer.shape !== 'hoodie' && <Fabric uid={uid} name="outR" d="M130 148 Q116 142 106 146 L104 220 L132 220 Z" item={outer} box={{ x: 52, y: 144, w: 96, h: 80 }} />}
                {outer.shape === 'hoodie' && <path d="M93 152 L91 176 M107 152 L109 176" {...sw} />}
              </>
            )}
          </g>

          {arm('l')}
          {arm('r')}

          <g className="c-head">
            <rect x="91" y="134" width="18" height="18" fill={skinD} {...sw} />
            <ellipse cx="40" cy="104" rx="9" ry="12" fill={skin} {...sw} />
            <ellipse cx="160" cy="104" rx="9" ry="12" fill={skin} {...sw} />
            <ellipse cx="100" cy="92" rx="61" ry="57" fill={`url(#${uid}-face)`} {...sw} />
            <ellipse cx="66" cy="120" rx="10" ry="5.5" fill="#ff7fa0" opacity={mood === 'love' || mood === 'happy' ? 0.7 : 0.38} className="c-blush" />
            <ellipse cx="134" cy="120" rx="10" ry="5.5" fill="#ff7fa0" opacity={mood === 'love' || mood === 'happy' ? 0.7 : 0.38} className="c-blush" />
            {avatar.freckles && (
              <g fill={shade(skin, -0.28)}>
                {[[62, 112], [70, 115], [66, 108], [134, 112], [130, 115], [138, 108]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.4" />)}
              </g>
            )}
            <path d="M68 84 Q78 80 88 84 M112 84 Q122 80 132 84" stroke={shade(hairColor, 0.04)} strokeWidth="3.6" fill="none" strokeLinecap="round" className="c-brows" />
            <Eyes style={eyes} mood={mood} />
            <Mouth mood={mood} />
            {!hat && <HairFront style={hair} c={hairColor} />}
            {acc && acc.shape !== 'chain' && <Accessory item={acc} />}
            {avatar.earrings && !hat && (
              <g {...sw} strokeWidth="1.6"><circle cx="38" cy="122" r="4.5" fill="#ffd34d" /><circle cx="162" cy="122" r="4.5" fill="#ffd34d" /></g>
            )}
          </g>
        </g>
      </g>
    </svg>
  );
}
