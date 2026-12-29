// Props your character can hold or wear: instruments, boards, balls and more.
// Each is drawn in the character's own coordinates (the left hand is at 66,214), as SVG markup,
// so the same drawing is used on the character and for the closet thumbnail.
//   at: 'hand' → moves with the left arm; 'body' → slung across the body, under the arms
//   box: [x, y, w, h] the part of the character's space the thumbnail shows
const INK = '#35263a';
const g = (inner) => `<g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${inner}</g>`;

export const PROPS = {
  skateboard: {
    at: 'hand', box: [30, 144, 46, 146],
    svg: (c, c2) => g(`<rect x="44" y="148" width="20" height="138" rx="10" fill="${c}"/><path d="M48 170 L60 186 L48 202 L60 218 L48 234 L60 250" fill="none" stroke="${c2}" stroke-width="3"/><rect x="40" y="166" width="28" height="5" rx="2" fill="#9aa0aa"/><rect x="40" y="262" width="28" height="5" rx="2" fill="#9aa0aa"/><circle cx="39" cy="168" r="4.5" fill="#f5f0e1"/><circle cx="69" cy="168" r="4.5" fill="#f5f0e1"/><circle cx="39" cy="264" r="4.5" fill="#f5f0e1"/><circle cx="69" cy="264" r="4.5" fill="#f5f0e1"/>`),
  },
  eguitar: {
    at: 'body', box: [14, 140, 144, 108],
    svg: (c, c2) => g(`<path d="M140 190 L120 148" stroke="${c2}" stroke-width="5" fill="none"/><g transform="rotate(34 112 206)"><rect x="30" y="202" width="82" height="9" fill="#c69a63"/><rect x="16" y="199" width="18" height="15" rx="3" fill="${c}"/><path d="M34 205 H112 M34 208 H112" stroke="#eeeeee" stroke-width=".8"/></g><path d="M100 196 Q104 184 116 190 Q124 180 136 186 Q150 194 146 210 Q154 228 138 238 Q122 246 108 236 Q94 228 100 214 Q94 204 100 196 Z" fill="${c}"/><path d="M108 204 Q118 198 128 206 Q132 222 118 228 Q106 224 108 204 Z" fill="${c2}"/><rect x="112" y="210" width="16" height="4" fill="${INK}" stroke-width="0"/><rect x="114" y="218" width="14" height="4" fill="${INK}" stroke-width="0"/><circle cx="136" cy="226" r="3" fill="#f2d64b"/>`),
  },
  acoustic: {
    at: 'body', box: [14, 140, 144, 108],
    svg: (c, c2) => g(`<path d="M142 196 L120 148" stroke="${c2}" stroke-width="5" fill="none"/><g transform="rotate(34 106 202)"><rect x="26" y="198" width="82" height="9" fill="#7a4a2c"/><rect x="12" y="195" width="18" height="15" rx="3" fill="#5a3418"/><path d="M30 201 H106 M30 204 H106" stroke="#eeeeee" stroke-width=".8"/></g><ellipse cx="126" cy="222" rx="25" ry="21" fill="${c}"/><ellipse cx="110" cy="203" rx="18" ry="15" fill="${c}"/><path d="M92 204 Q100 214 110 212" fill="none" stroke-width="0"/><circle cx="116" cy="211" r="7" fill="${INK}"/><rect x="126" y="224" width="16" height="5" rx="2" fill="#5a3418"/>`),
  },
  keytar: {
    at: 'body', box: [40, 160, 134, 90],
    svg: (c, c2) => g(`<path d="M150 186 L122 150" stroke="${c2}" stroke-width="5" fill="none"/><g transform="rotate(-24 104 214)"><rect x="52" y="200" width="98" height="28" rx="9" fill="${c}"/><rect x="62" y="207" width="64" height="14" fill="#fff"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${62 + i * 8} 207 V221" stroke-width="1"/>`).join('')}${[0, 1, 3, 4, 5].map((i) => `<rect x="${66.5 + i * 8}" y="207" width="4" height="8" fill="${INK}" stroke-width="0"/>`).join('')}<rect x="146" y="207" width="30" height="10" rx="5" fill="${c}"/><circle cx="138" cy="214" r="3.5" fill="${c2}"/></g>`),
  },
  camera: {
    at: 'body', box: [76, 136, 48, 62],
    svg: (c) => g(`<path d="M86 140 L92 174 M114 140 L108 174" stroke="#1b1b1f" stroke-width="3" fill="none"/><rect x="82" y="172" width="36" height="24" rx="4" fill="${c}"/><rect x="88" y="167" width="10" height="6" fill="${c}"/><circle cx="100" cy="184" r="8" fill="${INK}"/><circle cx="100" cy="184" r="4" fill="#7fb8ff"/><circle cx="112" cy="177" r="2" fill="#ffe066" stroke-width="0"/>`),
  },
  mic: {
    at: 'hand', box: [48, 162, 36, 64],
    svg: (c) => g(`<rect x="61" y="186" width="10" height="34" rx="4" fill="#1b1b1f"/><circle cx="66" cy="178" r="11" fill="${c}"/><path d="M57 173 H75 M56 178 H76 M57 183 H75" stroke="${INK}" stroke-width="1" opacity=".45" fill="none"/>`),
  },
  basketball: {
    at: 'hand', box: [36, 210, 44, 46],
    svg: (c) => g(`<circle cx="58" cy="234" r="16" fill="${c}"/><path d="M42 234 H74 M58 218 V250 M47 222 Q58 234 47 246 M69 222 Q58 234 69 246" fill="none" stroke-width="1.6"/>`),
  },
  racket: {
    at: 'hand', box: [42, 206, 48, 86],
    svg: (c) => g(`<rect x="62" y="210" width="8" height="36" rx="3" fill="${INK}"/><ellipse cx="66" cy="266" rx="18" ry="23" fill="none" stroke="${c}" stroke-width="5"/><path d="M50 266 H82 M51 254 H81 M51 278 H81 M66 245 V288 M57 247 V285 M75 247 V285" stroke="#dddddd" stroke-width="1" fill="none"/>`),
  },
  bouquet: {
    at: 'hand', box: [40, 168, 50, 72],
    svg: (c, c2) => g(`<path d="M60 214 L56 196 M66 214 L66 194 M72 214 L76 196" stroke="#4fae4a" stroke-width="3" fill="none"/><circle cx="56" cy="190" r="8" fill="${c}"/><circle cx="69" cy="186" r="8" fill="${c2}"/><circle cx="79" cy="193" r="7" fill="${c}"/><circle cx="62" cy="179" r="6.5" fill="${c2}"/><circle cx="56" cy="190" r="2.4" fill="#ffe066" stroke-width="0"/><circle cx="69" cy="186" r="2.4" fill="#ffe066" stroke-width="0"/><path d="M52 206 L66 238 L82 206 Z" fill="#fff6c8"/>`),
  },
  handfan: {
    at: 'hand', box: [28, 160, 66, 60],
    svg: (c, c2) => g(`<path d="M66 214 L32 182 A46 46 0 0 1 84 166 Z" fill="${c}"/><path d="M32 182 A46 46 0 0 1 84 166" fill="none" stroke="${c2}" stroke-width="4"/><path d="M66 214 L42 172 M66 214 L56 166 M66 214 L71 164" stroke-width="1.2" opacity=".6" fill="none"/>`),
  },
  laptop: {
    at: 'hand', box: [34, 162, 68, 64],
    svg: (c) => g(`<path d="M40 176 L84 168 L88 206 L44 214 Z" fill="#1b1b1f"/><path d="M45 180 L80 174 L83 200 L48 206 Z" fill="#24305e" stroke-width="0"/><text x="64" y="194" font-family="Courier New, monospace" font-size="10" font-weight="900" fill="#9be36a" stroke-width="0" transform="rotate(-9 64 194)">&lt;/&gt;</text><path d="M44 214 L88 206 L98 214 L52 224 Z" fill="${c}"/>`),
  },
  dumbbell: {
    at: 'hand', box: [32, 196, 68, 36],
    svg: (c) => g(`<path d="M44 214 H88" stroke="#9aa0aa" stroke-width="5" fill="none"/><rect x="36" y="200" width="12" height="28" rx="3" fill="${c}"/><rect x="84" y="200" width="12" height="28" rx="3" fill="${c}"/>`),
  },
  shaker: {
    at: 'hand', box: [48, 168, 36, 58],
    svg: (c) => g(`<rect x="57" y="184" width="18" height="38" rx="4" fill="${c}"/><rect x="57" y="176" width="18" height="9" rx="2" fill="#1b1b1f"/><rect x="62" y="171" width="8" height="6" rx="2" fill="#1b1b1f"/><path d="M60 198 H72 M60 206 H72" stroke="#fff" stroke-width="1.5"/>`),
  },
  cashfan: {
    at: 'hand', box: [24, 162, 64, 60],
    svg: (c, c2) => g([-70, -52, -34, -16, 2].map((r, i) => `<g transform="rotate(${r} 66 214)"><rect x="66" y="207" width="34" height="15" rx="1.5" fill="${i % 2 ? c2 : c}" stroke-width="1.6"/><rect x="71" y="210" width="24" height="9" fill="none" stroke="#fff" stroke-width="1" opacity=".8"/><circle cx="83" cy="214.5" r="3" fill="#fff" opacity=".7" stroke-width="0"/></g>`).join('')),
  },
  wand: {
    at: 'hand', box: [24, 150, 50, 70],
    svg: (c, c2) => g(`<path d="M66 214 L44 174" stroke="${c2}" stroke-width="4.5" fill="none"/><path d="M42 156 L46.5 166.5 L58 168 L49.5 175 L52 186 L42 180 L32 186 L34.5 175 L26 168 L37.5 166.5 Z" fill="${c}"/><path d="M50 182 Q60 190 54 198" stroke="${c2}" stroke-width="2" fill="none"/>`),
  },
  coffee: {
    at: 'hand', box: [50, 180, 34, 46],
    svg: (c, c2) => g(`<path d="M56 194 H78 L75 222 H59 Z" fill="${c}"/><path d="M57.5 200 H76.5 L74.5 218 H59.5 Z" fill="${c2}" stroke-width="0" opacity=".85"/><rect x="54" y="190" width="26" height="6" rx="2" fill="#fff"/><path d="M70 190 L74 180" stroke-width="2.5"/>`),
  },
  umbrella: {
    // closed, hanging from its hook
    at: 'hand', box: [40, 196, 50, 104],
    svg: (c, c2) => g(`<path d="M66 222 Q66 204 76 204 Q84 204 84 212" fill="none" stroke="#5a3418" stroke-width="4"/><path d="M62 222 H70 L74 238 Q76 262 67 292 Q58 262 60 238 Z" fill="${c}"/><path d="M66 224 Q70 254 67 290 M63 228 Q61 258 66 288" fill="none" stroke="${c2}" stroke-width="1.6"/><rect x="61" y="246" width="12" height="4" rx="2" fill="${c2}"/><path d="M67 292 V298" stroke-width="2.5"/>`),
  },
  talkingdrum: {
    at: 'hand', box: [30, 180, 66, 56],
    svg: (c, c2) => g(`<path d="M44 196 Q66 214 88 196 L84 232 Q66 220 48 232 Z" fill="${c}"/><ellipse cx="66" cy="196" rx="22" ry="6" fill="#f2e2c0"/><ellipse cx="66" cy="232" rx="18" ry="5" fill="#f2e2c0"/>` + [48, 56, 64, 72, 80].map((x) => `<path d="M${x - 2} 198 L${x + 2} 230" stroke="${c2}" stroke-width="1.4"/>`).join('') + `<path d="M90 186 Q100 180 104 190" fill="none" stroke-width="3"/>`),
  },
  boombox: {
    at: 'hand', box: [22, 196, 70, 60],
    svg: (c, c2) => g(`<path d="M40 214 Q57 198 74 214" fill="none" stroke-width="4"/><rect x="26" y="212" width="62" height="38" rx="5" fill="${c}"/><circle cx="41" cy="234" r="10" fill="${INK}"/><circle cx="73" cy="234" r="10" fill="${INK}"/><circle cx="41" cy="234" r="4" fill="${c2}"/><circle cx="73" cy="234" r="4" fill="${c2}"/><rect x="51" y="220" width="12" height="8" fill="#aeefff"/>`),
  },
};
export const PROP_SHAPES = Object.keys(PROPS);

/** Closet thumbnail for a prop. */
export function propThumb(shape, color, c2 = '#ffffff') {
  const P = PROPS[shape];
  const [x, y, w, h] = P.box;
  const m = Math.max(w, h);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x - (m - w) / 2 - 4} ${y - (m - h) / 2 - 4} ${m + 8} ${m + 8}" width="${(m + 8) * 2}" height="${(m + 8) * 2}">${P.svg(color, c2)}</svg>`;
}
