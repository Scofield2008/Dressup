// Original chibi character drawn in SVG. It wears cartoon versions of your real
// clothes, coloured with each item's main colour.
import { DEFAULT_AVATAR } from '../lib/constants.js';

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + 255 * amt)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

const LINE = '#3a2a2a';
const sw = { stroke: LINE, strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' };

function HairBack({ style, c }) {
  const d = shade(c, -0.08);
  switch (style) {
    case 'long':
      return <path d="M44 86 Q44 30 100 30 Q156 30 156 86 L160 182 Q130 194 100 190 Q70 194 40 182 Z" fill={d} {...sw} />;
    case 'afro':
      return <circle cx="100" cy="74" r="74" fill={d} {...sw} />;
    case 'bun':
      return <circle cx="100" cy="26" r="21" fill={d} {...sw} />;
    case 'locs':
      return (
        <g>
          {[48, 60, 72, 128, 140, 152].map((x, i) => (
            <rect key={x} x={x - 6} y={70} width={12} height={92 + (i % 3) * 12} rx={6} fill={d} {...sw} />
          ))}
        </g>
      );
    case 'braids':
      return (
        <g>
          {[44, 156].map((x) =>
            [96, 114, 132, 150, 168].map((y) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={9} ry={10} fill={d} {...sw} />)
          )}
        </g>
      );
    default:
      return null;
  }
}

function HairFront({ style, c }) {
  const hi = shade(c, 0.12);
  const cap = 'M44 92 Q40 30 100 28 Q160 30 156 92 Q150 62 128 56 Q112 70 84 64 Q60 64 44 92 Z';
  switch (style) {
    case 'buzz':
      return <path d="M48 80 Q50 34 100 33 Q150 34 152 80 Q130 52 100 52 Q70 52 48 80 Z" fill={c} opacity="0.92" {...sw} />;
    case 'afro':
      return <path d="M46 82 Q46 40 100 36 Q154 40 154 82 Q140 58 100 58 Q60 58 46 82 Z" fill={c} {...sw} />;
    case 'curly':
      return (
        <g fill={c} {...sw}>
          {[[52, 70], [64, 50], [82, 38], [100, 34], [118, 38], [136, 50], [148, 70]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={16} />
          ))}
          <path d="M44 90 Q48 60 100 56 Q152 60 156 90 Q140 66 100 66 Q60 66 44 90 Z" stroke="none" />
        </g>
      );
    case 'long':
      return (
        <g>
          <path d={cap} fill={c} {...sw} />
          <path d="M44 92 L42 150 Q50 120 54 96 Z M156 92 L158 150 Q150 120 146 96 Z" fill={c} {...sw} />
        </g>
      );
    default:
      return (
        <g>
          <path d={cap} fill={c} {...sw} />
          <path d="M70 40 Q90 34 108 38" stroke={hi} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
  }
}

function Top({ item }) {
  const c = item?.color || '#fbfbf8';
  const d = shade(c, -0.12);
  const shape = item?.shape || 'tee';
  const long = shape === 'longsleeve';
  return (
    <g>
      {shape !== 'tank' && (
        <>
          <rect x="53" y="146" width="20" height={long ? 66 : 32} rx="9" fill={d} {...sw} />
          <rect x="127" y="146" width="20" height={long ? 66 : 32} rx="9" fill={d} {...sw} />
        </>
      )}
      <path d={shape === 'tank'
        ? 'M74 146 L86 146 Q100 158 114 146 L126 146 Q130 180 128 214 L72 214 Q70 180 74 146 Z'
        : 'M70 146 Q100 138 130 146 Q133 180 130 214 L70 214 Q67 180 70 146 Z'} fill={c} {...sw} />
      <path d="M88 146 Q100 156 112 146" fill="none" {...sw} />
    </g>
  );
}

function Bottom({ item }) {
  const c = item?.color || '#5a7bb5';
  const d = shade(c, -0.1);
  const shape = item?.shape || 'jeans';
  if (shape === 'skirt') return <path d="M74 202 L126 202 L136 250 Q100 258 64 250 Z" fill={c} {...sw} />;
  const end = shape === 'shorts' ? 240 : 286;
  const flare = shape === 'flares' ? 7 : 0;
  return (
    <g fill={c} {...sw}>
      <path d={`M75 202 L125 202 L124 ${end} L${103 - flare / 2} ${end} L100 226 L${97 + flare / 2} ${end} L76 ${end} Z`} />
      {flare > 0 && (
        <>
          <path d={`M76 262 L${76 - flare} ${end} L99 ${end} L98 262 Z`} />
          <path d={`M102 262 L101 ${end} L${124 + flare} ${end} L124 262 Z`} />
        </>
      )}
      <path d="M100 206 L100 226" stroke={d} fill="none" />
    </g>
  );
}

function Dress({ item }) {
  const c = item.color;
  return (
    <g>
      <rect x="55" y="146" width="18" height="26" rx="8" fill={shade(c, -0.12)} {...sw} />
      <rect x="127" y="146" width="18" height="26" rx="8" fill={shade(c, -0.12)} {...sw} />
      <path d="M72 146 Q100 138 128 146 L130 200 L144 256 Q100 266 56 256 L70 200 Z" fill={c} {...sw} />
      <path d="M72 200 Q100 208 128 200" fill="none" stroke={shade(c, -0.2)} strokeWidth="2" />
    </g>
  );
}

function Outer({ item }) {
  const c = item.color;
  const d = shade(c, -0.12);
  if (item.shape === 'hoodie') {
    return (
      <g>
        <rect x="51" y="144" width="22" height="70" rx="10" fill={d} {...sw} />
        <rect x="127" y="144" width="22" height="70" rx="10" fill={d} {...sw} />
        <path d="M68 145 Q100 136 132 145 Q136 182 132 218 L68 218 Q64 182 68 145 Z" fill={c} {...sw} />
        <path d="M82 190 L118 190 L114 208 L86 208 Z" fill={d} {...sw} />
        <path d="M94 150 L92 172 M106 150 L108 172" {...sw} />
      </g>
    );
  }
  return (
    <g>
      <rect x="51" y="144" width="22" height="70" rx="10" fill={d} {...sw} />
      <rect x="127" y="144" width="22" height="70" rx="10" fill={d} {...sw} />
      <path d="M68 145 Q82 140 92 144 L94 220 L68 220 Q64 182 68 145 Z" fill={c} {...sw} />
      <path d="M132 145 Q118 140 108 144 L106 220 L132 220 Q136 182 132 145 Z" fill={c} {...sw} />
      <path d="M92 144 L84 166 L94 172 M108 144 L116 166 L106 172" fill={d} {...sw} />
    </g>
  );
}

function Shoes({ item }) {
  const c = item?.color || '#3d3d44';
  const shape = item?.shape || 'sneakers';
  if (shape === 'boots') {
    return (
      <g fill={c} {...sw}>
        <path d="M76 264 L98 264 L98 296 L72 296 Q70 286 76 280 Z" />
        <path d="M102 264 L124 264 L124 280 Q130 286 128 296 L102 296 Z" />
      </g>
    );
  }
  if (shape === 'heels') {
    return (
      <g fill={c} {...sw}>
        <path d="M80 286 Q72 296 70 298 L98 296 L98 288 Z" />
        <path d="M120 286 Q128 296 130 298 L102 296 L102 288 Z" />
      </g>
    );
  }
  return (
    <g {...sw}>
      <path d="M76 284 L98 284 L98 298 L68 298 Q66 288 76 284 Z" fill={c} />
      <path d="M102 284 L124 284 Q134 288 132 298 L102 298 Z" fill={c} />
      <path d="M68 296 L98 296 M102 296 L132 296" stroke="#fff" strokeWidth="2.5" />
    </g>
  );
}

function Bag({ item }) {
  const c = item.color;
  if (item.shape === 'tote') {
    return (
      <g {...sw}>
        <path d="M140 212 Q150 186 160 212" fill="none" strokeWidth="3" />
        <rect x="132" y="210" width="38" height="40" rx="5" fill={c} />
      </g>
    );
  }
  return (
    <g {...sw}>
      <path d="M80 146 L148 206" fill="none" strokeWidth="3" stroke={shade(c, -0.3)} />
      <rect x="134" y="200" width="32" height="26" rx="9" fill={c} />
      <path d="M134 210 L166 210" stroke={shade(c, -0.18)} />
    </g>
  );
}

function Accessory({ item }) {
  const c = item.color;
  switch (item.shape) {
    case 'beanie':
      return (
        <g {...sw}>
          <path d="M42 76 Q44 18 100 18 Q156 18 158 76 Z" fill={c} />
          <rect x="40" y="66" width="120" height="16" rx="7" fill={shade(c, -0.12)} />
        </g>
      );
    case 'glasses':
      return (
        <g {...sw} fill="rgba(40,30,40,.25)">
          <circle cx="80" cy="96" r="13" stroke={c} strokeWidth="4" />
          <circle cx="120" cy="96" r="13" stroke={c} strokeWidth="4" />
          <path d="M93 96 L107 96" stroke={c} strokeWidth="4" />
        </g>
      );
    case 'chain':
      return <path d="M82 148 Q100 178 118 148" fill="none" stroke={c} strokeWidth="4" strokeDasharray="3 3" />;
    default:
      return (
        <g {...sw}>
          <path d="M44 74 Q46 24 100 24 Q154 24 156 74 Z" fill={c} />
          <path d="M120 70 Q150 64 176 76 Q150 82 120 78 Z" fill={shade(c, -0.15)} />
        </g>
      );
  }
}

export default function Chibi({ avatar = DEFAULT_AVATAR, wearing = [], size = 200, mood = 'happy', animate = true }) {
  const skin = avatar.skin || DEFAULT_AVATAR.skin;
  const hairColor = avatar.hairColor || DEFAULT_AVATAR.hairColor;
  const hair = avatar.hair || DEFAULT_AVATAR.hair;
  const by = (cat) => wearing.find((i) => i && i.category === cat);
  const top = by('tops');
  const bottom = by('bottoms');
  const dress = by('dresses');
  const outer = by('outerwear');
  const shoes = by('shoes');
  const bag = by('bags');
  const acc = by('accessories');
  const hat = acc && (acc.shape === 'cap' || acc.shape === 'beanie');
  const skinD = shade(skin, -0.08);

  return (
    <svg
      viewBox="0 0 200 320"
      width={size}
      height={size * 1.6}
      className={animate ? 'chibi bob' : 'chibi'}
      role="img"
      aria-label={`${avatar.name || 'Character'}`}
    >
      <ellipse cx="100" cy="304" rx="52" ry="9" fill="rgba(60,30,40,.14)" />
      {!hat && <HairBack style={hair} c={hairColor} />}
      {hat && hair === 'long' && <HairBack style="long" c={hairColor} />}

      {/* arms + legs */}
      <rect x="55" y="148" width="16" height="66" rx="8" fill={skin} {...sw} />
      <rect x="129" y="148" width="16" height="66" rx="8" fill={skin} {...sw} />
      <circle cx="63" cy="219" r="8" fill={skin} {...sw} />
      <circle cx="137" cy="219" r="8" fill={skin} {...sw} />
      <rect x="80" y="206" width="17" height="84" rx="7" fill={skin} {...sw} />
      <rect x="103" y="206" width="17" height="84" rx="7" fill={skin} {...sw} />

      {/* clothes */}
      {dress ? <Dress item={dress} /> : (<><Bottom item={bottom} /><Top item={top} /></>)}
      <Shoes item={shoes} />
      {outer && <Outer item={outer} />}
      {acc?.shape === 'chain' && <Accessory item={acc} />}
      {bag && <Bag item={bag} />}

      {/* head */}
      <rect x="91" y="132" width="18" height="16" fill={skinD} {...sw} />
      <circle cx="100" cy="88" r="54" fill={skin} {...sw} />
      <ellipse cx="46" cy="94" rx="7" ry="10" fill={skin} {...sw} />
      <ellipse cx="154" cy="94" rx="7" ry="10" fill={skin} {...sw} />
      <circle cx="100" cy="88" r="52" fill={skin} />

      {/* face */}
      <ellipse cx="80" cy="96" rx="5.5" ry="8" fill="#2a1d1d" />
      <ellipse cx="120" cy="96" rx="5.5" ry="8" fill="#2a1d1d" />
      <circle cx="82" cy="92" r="2" fill="#fff" />
      <circle cx="122" cy="92" r="2" fill="#fff" />
      <path d="M71 80 L88 79 M112 79 L129 80" stroke={shade(hairColor, 0.05)} strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="68" cy="112" rx="8" ry="4.5" fill="#f28da5" opacity="0.45" />
      <ellipse cx="132" cy="112" rx="8" ry="4.5" fill="#f28da5" opacity="0.45" />
      {mood === 'wow' ? (
        <ellipse cx="100" cy="118" rx="6" ry="7" fill="#7a2a36" />
      ) : mood === 'meh' ? (
        <path d="M92 119 L108 117" stroke={LINE} strokeWidth="2.6" strokeLinecap="round" />
      ) : (
        <path d="M90 114 Q100 124 110 114" fill="none" stroke={LINE} strokeWidth="2.6" strokeLinecap="round" />
      )}

      {!hat && <HairFront style={hair} c={hairColor} />}
      {acc && acc.shape !== 'chain' && <Accessory item={acc} />}
    </svg>
  );
}
