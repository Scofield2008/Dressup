// Original costume designs (heroes + horror), drawn in layers around the character.
// Not copies of any studio's characters: own names, emblems and colours.
const INK = '#35263a';
const sw = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' };

export const COSTUME_TYPES = {
  hero: { suit: true, cape: true },
  speedster: { suit: true },
  armor: { suit: true },
  ninja: { suit: true },
  clown: { suit: true },
  vampire: { suit: true, cape: true },
  ghost: {},
  skeleton: { suit: true },
  zombie: { suit: true, skin: '#9cbf7a' },
  mummy: { suit: true },
  witch: { dress: true },
  devil: { suit: true },
  angel: { dress: true },
  pumpkin: { suit: true },
  astronaut: { suit: true },
  werewolf: { suit: true },
};

function Emblem({ kind, c, cx = 100, cy = 172 }) {
  const t = `translate(${cx} ${cy})`;
  switch (kind) {
    case 'star':
      return <path transform={t} d="M0 -12 L3.5 -4 L12 -3.5 L5.5 2.5 L7.5 11 L0 6.5 L-7.5 11 L-5.5 2.5 L-12 -3.5 L-3.5 -4 Z" fill={c} {...sw} strokeWidth="1.6" />;
    case 'bolt':
      return <path transform={t} d="M3 -14 L-8 2 L-1 2 L-4 14 L8 -3 L1 -3 Z" fill={c} {...sw} strokeWidth="1.6" />;
    case 'heart':
      return <path transform={t} d="M0 10 C-12 2 -12 -8 -5 -9 C-2 -9.5 0 -7 0 -5 C0 -7 2 -9.5 5 -9 C12 -8 12 2 0 10Z" fill={c} {...sw} strokeWidth="1.6" />;
    case 'moon':
      return <path transform={t} d="M4 -11 A11 11 0 1 0 4 11 A8 8 0 1 1 4 -11Z" fill={c} {...sw} strokeWidth="1.6" />;
    case 'diamond':
      return <path transform={t} d="M0 -12 L10 0 L0 12 L-10 0Z" fill={c} {...sw} strokeWidth="1.6" />;
    default:
      return null;
  }
}

/* behind the body: capes, wings, tails, jetpacks */
export function CostumeBack({ c }) {
  const { type, c1, c2, c3 } = c;
  if (COSTUME_TYPES[type]?.cape) {
    const capeC = type === 'vampire' ? '#1b1b1f' : c3 || c2;
    return (
      <g>
        <path d="M72 150 Q100 144 128 150 L156 272 Q100 286 44 272 Z" fill={capeC} {...sw} />
        {type === 'vampire' && <path d="M78 152 Q100 148 122 152 L146 266 Q100 278 54 266 Z" fill={c2} opacity=".9" />}
        <path d="M100 160 L100 270" stroke="rgba(0,0,0,.15)" strokeWidth="6" />
      </g>
    );
  }
  if (type === 'angel') {
    return (
      <g fill="#ffffff" {...sw} strokeWidth="2">
        <path d="M76 162 Q30 118 14 168 Q24 176 34 174 Q22 190 40 194 Q48 202 76 186 Z" />
        <path d="M124 162 Q170 118 186 168 Q176 176 166 174 Q178 190 160 194 Q152 202 124 186 Z" />
      </g>
    );
  }
  if (type === 'devil') {
    return (
      <g>
        <path d="M112 236 Q160 250 156 210 Q154 196 168 190" fill="none" stroke={c1} strokeWidth="5" strokeLinecap="round" />
        <path d="M168 180 L176 196 L160 196 Z" fill={c1} {...sw} strokeWidth="1.6" />
      </g>
    );
  }
  if (type === 'astronaut') return <rect x="64" y="146" width="72" height="72" rx="10" fill="#dcdce4" {...sw} />;
  if (type === 'werewolf') return <path d="M112 240 Q150 252 160 228 Q150 236 140 232 Q150 224 142 214" fill={c1} {...sw} />;
  return null;
}

/* on the chest, over the suit */
export function CostumeChest({ c }) {
  const { type, c1, c2, emblem } = c;
  switch (type) {
    case 'hero':
    case 'speedster':
      return (
        <g>
          <circle cx="100" cy="172" r="15" fill={c2} opacity=".25" />
          <Emblem kind={emblem || (type === 'speedster' ? 'bolt' : 'star')} c={c2} />
          <rect x="72" y="198" width="56" height="8" fill={c2} {...sw} strokeWidth="1.8" />
        </g>
      );
    case 'armor':
      return (
        <g>
          <path d="M80 160 L120 160 M76 182 L124 182 M100 196 L100 208" stroke="rgba(0,0,0,.25)" strokeWidth="2" />
          <circle cx="100" cy="172" r="9" fill={c2} stroke={INK} strokeWidth="2" />
          <circle cx="100" cy="172" r="15" fill={c2} opacity=".3" className="c-glow" />
        </g>
      );
    case 'ninja':
      return <path d="M74 194 L126 194 L126 202 L74 202 Z" fill={c2} {...sw} strokeWidth="1.6" />;
    case 'clown':
      return (
        <g>
          {[[86, 172], [112, 180], [94, 196], [118, 162]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.5" fill={c2} />)}
          <g fill="#ffffff" {...sw} strokeWidth="1.6">
            {[70, 80, 90, 100, 110, 120, 130].map((x) => <circle key={x} cx={x} cy="152" r="7" />)}
          </g>
          <circle cx="100" cy="176" r="3.5" fill={c.c3} stroke={INK} strokeWidth="1.2" />
          <circle cx="100" cy="190" r="3.5" fill={c.c3} stroke={INK} strokeWidth="1.2" />
        </g>
      );
    case 'vampire':
      return (
        <g {...sw}>
          <path d="M74 150 L60 126 L86 146 Z M126 150 L140 126 L114 146 Z" fill="#1b1b1f" />
          <path d="M92 152 L100 166 L108 152 Z" fill="#ffffff" strokeWidth="1.6" />
          <circle cx="100" cy="158" r="3" fill={c2} strokeWidth="1.2" />
        </g>
      );
    case 'skeleton':
      return (
        <g stroke={c2} strokeWidth="3.4" strokeLinecap="round" fill="none">
          <path d="M100 156 L100 204" />
          {[164, 174, 184].map((y) => <path key={y} d={`M84 ${y} Q100 ${y + 5} 116 ${y}`} />)}
        </g>
      );
    case 'zombie':
      return (
        <g>
          <path d="M71 196 L78 206 L86 196 L94 208 L102 196 L110 206 L118 196 L129 206 L129 210 L71 210 Z" fill="#9cbf7a" />
          <path d="M84 166 l10 6 M88 164 l-2 10" stroke={INK} strokeWidth="1.6" />
        </g>
      );
    case 'mummy':
      return (
        <g stroke="rgba(120,100,70,.45)" strokeWidth="2.2">
          {[156, 166, 176, 186, 196].map((y, i) => <path key={y} d={`M72 ${y + (i % 2) * 4} L128 ${y - 6 + (i % 2) * 4}`} />)}
        </g>
      );
    case 'pumpkin':
      return <path d="M86 166 L114 166 L108 196 L92 196 Z" fill="#2fa77a" opacity=".85" />;
    case 'astronaut':
      return (
        <g>
          <rect x="86" y="164" width="28" height="20" rx="3" fill="#dcdce4" {...sw} strokeWidth="1.6" />
          <circle cx="94" cy="174" r="3" fill="#e8475b" /><circle cx="106" cy="174" r="3" fill="#2fa77a" />
          <path d="M60 160 L74 160" stroke={c2} strokeWidth="5" />
        </g>
      );
    case 'werewolf':
      return <path d="M71 198 L80 208 L88 196 L96 210 L106 196 L116 208 L129 198 L129 210 L71 210Z" fill={c.c1} />;
    default:
      return null;
  }
}

/* on the face, under the eyes: masks + face paint */
export function CostumeFace({ c }) {
  const { type, c1, c2, mask } = c;
  if (mask || type === 'hero' || type === 'speedster') {
    if (!mask && type === 'hero') return null;
    return <path d="M56 98 Q78 84 98 96 L102 96 Q122 84 144 98 Q142 114 122 114 Q108 114 100 106 Q92 114 78 114 Q58 114 56 98Z" fill={type === 'speedster' ? c1 : c2 || '#1b1b1f'} {...sw} strokeWidth="2" />;
  }
  switch (type) {
    case 'clown':
      return (
        <g>
          <ellipse cx="100" cy="98" rx="56" ry="50" fill="#f7f5ef" opacity=".92" />
          <path d="M78 86 L84 104 L78 122 L72 104 Z M122 86 L128 104 L122 122 L116 104 Z" fill={c2} opacity=".85" />
          <path d="M84 126 Q100 142 116 126" stroke="#d23a3a" strokeWidth="6" fill="none" strokeLinecap="round" opacity=".8" />
        </g>
      );
    case 'skeleton':
      return (
        <g>
          <ellipse cx="100" cy="98" rx="56" ry="50" fill="#f5f5f2" opacity=".9" />
          <circle cx="78" cy="102" r="14" fill="#1b1b1f" />
          <circle cx="122" cy="102" r="14" fill="#1b1b1f" />
          <path d="M96 116 L100 110 L104 116 Z" fill="#1b1b1f" />
          <path d="M84 132 L116 132 M90 128 L90 136 M100 128 L100 136 M110 128 L110 136" stroke="#1b1b1f" strokeWidth="2" />
        </g>
      );
    case 'ninja':
      return <path d="M40 110 Q100 124 160 110 L156 142 Q100 160 44 142 Z" fill={c1} {...sw} strokeWidth="2" />;
    case 'zombie':
      return <path d="M128 112 l12 8 M132 110 l-2 12 M136 112 l-2 12" stroke={INK} strokeWidth="1.6" />;
    case 'mummy':
      return (
        <g stroke="#e8dcc0" strokeWidth="9" opacity=".95" strokeLinecap="round">
          <path d="M44 74 L156 90" />
          <path d="M42 126 L158 116" />
          <path d="M60 140 L140 132" />
        </g>
      );
    default:
      return null;
  }
}

/* over the mouth: fangs, clown nose */
export function CostumeMouth({ c }) {
  if (c.type === 'vampire') return <path d="M92 124 L95 132 L98 124 Z M102 124 L105 132 L108 124 Z" fill="#fff" stroke={INK} strokeWidth="1" />;
  if (c.type === 'clown') return <circle cx="100" cy="114" r="7" fill="#e8475b" stroke={INK} strokeWidth="1.6" />;
  if (c.type === 'werewolf') return <path d="M92 124 L95 131 L98 124 Z M102 124 L105 131 L108 124 Z" fill="#fff" stroke={INK} strokeWidth="1" />;
  return null;
}

/* on top of the head: hats, horns, halos, helmets */
export function CostumeHead({ c }) {
  const { type, c1, c2, c3 } = c;
  switch (type) {
    case 'speedster':
      return (
        <g fill={c2} {...sw} strokeWidth="1.8">
          <path d="M42 70 L26 50 L38 54 L30 36 L50 62 L40 60 Z" />
          <path d="M158 70 L174 50 L162 54 L170 36 L150 62 L160 60 Z" />
        </g>
      );
    case 'ninja':
      return (
        <g {...sw}>
          <path d="M40 70 Q100 52 160 70 L160 82 Q100 64 40 82 Z" fill={c2} />
          <path d="M160 74 Q176 82 182 100 M160 78 Q172 92 172 108" stroke={c2} strokeWidth="5" fill="none" />
        </g>
      );
    case 'clown':
      return (
        <g fill={c3} {...sw}>
          {[[38, 70], [30, 90], [44, 54], [162, 70], [170, 90], [156, 54]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="14" />)}
        </g>
      );
    case 'witch':
      return (
        <g {...sw}>
          <ellipse cx="100" cy="52" rx="82" ry="14" fill={c1} />
          <path d="M58 50 Q78 20 96 -30 Q104 -42 116 -34 Q108 -20 118 0 Q130 30 144 50 Z" fill={c1} />
          <path d="M60 46 L142 46 L142 54 Q100 60 60 54 Z" fill={c2} />
        </g>
      );
    case 'devil':
      return (
        <g fill={c1} {...sw} strokeWidth="2">
          <path d="M62 50 Q54 26 64 14 Q70 32 80 42 Z" />
          <path d="M138 50 Q146 26 136 14 Q130 32 120 42 Z" />
        </g>
      );
    case 'angel':
      return <ellipse cx="100" cy="14" rx="34" ry="8" fill="none" stroke={c2} strokeWidth="6" className="c-glow" />;
    case 'astronaut':
      return (
        <g>
          <circle cx="100" cy="92" r="76" fill="rgba(180,230,255,.22)" stroke="#f5f5f2" strokeWidth="7" />
          <circle cx="100" cy="92" r="76" fill="none" stroke={INK} strokeWidth="1.6" />
          <path d="M50 52 Q66 30 92 24" stroke="rgba(255,255,255,.8)" strokeWidth="6" fill="none" strokeLinecap="round" />
          <circle cx="160" cy="40" r="6" fill={c2} stroke={INK} strokeWidth="1.6" />
        </g>
      );
    case 'pumpkin':
      return (
        <g {...sw}>
          <path d="M96 30 Q98 14 108 8" fill="none" stroke="#2fa77a" strokeWidth="6" />
          <ellipse cx="100" cy="92" rx="66" ry="60" fill={c1} />
          <path d="M70 34 Q60 92 70 150 M100 32 L100 152 M130 34 Q140 92 130 150" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="3" />
          <path d="M66 96 L80 80 L94 96 Z M106 96 L120 80 L134 96 Z" fill="#ffd34d" />
          <path d="M66 118 L76 128 L86 118 L96 130 L106 118 L116 130 L126 118 L136 128 Q120 146 100 146 Q80 146 66 118 Z" fill="#ffd34d" />
        </g>
      );
    case 'werewolf':
      return (
        <g fill={c1} {...sw} strokeWidth="2">
          <path d="M50 64 L44 22 L76 48 Z" />
          <path d="M150 64 L156 22 L124 48 Z" />
          <path d="M40 112 L30 118 L42 124 L34 132 L48 132 Z M160 112 L170 118 L158 124 L166 132 L152 132 Z" />
        </g>
      );
    case 'mummy':
      return (
        <g stroke="#e8dcc0" strokeWidth="10" strokeLinecap="round" opacity=".97">
          <path d="M46 56 L154 40" /><path d="M42 72 L158 62" /><path d="M60 34 L140 28" />
        </g>
      );
    default:
      return null;
  }
}

/* drawn over everything: the ghost sheet */
export function CostumeOver({ c }) {
  if (c.type !== 'ghost') return null;
  return (
    <g>
      <path d="M100 26 C40 26 34 90 36 150 C38 210 36 250 30 286 Q46 274 58 288 Q72 274 86 288 Q100 274 114 288 Q128 274 142 288 Q156 274 170 286 C164 250 162 210 164 150 C166 90 160 26 100 26 Z" fill={c.c1} {...sw} />
      <ellipse cx="80" cy="100" rx="9" ry="13" fill="#1b1b1f" />
      <ellipse cx="120" cy="100" rx="9" ry="13" fill="#1b1b1f" />
      <ellipse cx="100" cy="128" rx="7" ry="9" fill="#1b1b1f" />
      <ellipse cx="64" cy="122" rx="9" ry="5" fill="#ff7fa0" opacity=".45" />
      <ellipse cx="136" cy="122" rx="9" ry="5" fill="#ff7fa0" opacity=".45" />
    </g>
  );
}
