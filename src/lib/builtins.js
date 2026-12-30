// Built-in "Starter Pack" wardrobe: drawn clothes everyone has, so you can play before snapping anything.
// Each item gets a flat-lay SVG image, which is also used as the fabric on the character.
import { colorName } from './image.js';
import { PROPS, propThumb } from './props.js';
import { activeDrops } from './weekly.js';

const INK = '#2b2238';

function patternDef(pattern, c, c2, c3) {
  switch (pattern) {
    case 'stripes':
      return `<pattern id="p" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="${c}"/><rect width="20" height="8" fill="${c2}"/></pattern>`;
    case 'cord':
      return `<pattern id="p" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${c}"/><rect width="3" height="8" fill="#000" opacity=".16"/><rect x="5" width="1" height="8" fill="#fff" opacity=".12"/></pattern>`;
    case 'plaid':
      return `<pattern id="p" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="${c}"/><rect width="36" height="10" fill="${c2}" opacity=".55"/><rect width="10" height="36" fill="${c2}" opacity=".55"/><rect y="20" width="36" height="3" fill="${c3}" opacity=".7"/><rect x="20" width="3" height="36" fill="${c3}" opacity=".7"/></pattern>`;
    case 'ankara':
      return `<pattern id="p" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="${c}"/><circle cx="22" cy="22" r="13" fill="${c2}"/><circle cx="22" cy="22" r="6.5" fill="${c3}"/><circle cx="22" cy="22" r="2.5" fill="${c}"/><path d="M0 0 L7 0 L0 7Z M44 0 L37 0 L44 7Z M0 44 L7 44 L0 37Z M44 44 L37 44 L44 37Z" fill="${c3}"/><circle cx="0" cy="22" r="4" fill="${c3}"/><circle cx="44" cy="22" r="4" fill="${c3}"/><circle cx="22" cy="0" r="4" fill="${c3}"/><circle cx="22" cy="44" r="4" fill="${c3}"/></pattern>`;
    case 'denim':
      return `<pattern id="p" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="8" height="8" fill="${c}"/><rect width="8" height="2" fill="#000" opacity=".08"/><rect y="4" width="8" height="1" fill="#fff" opacity=".08"/></pattern>`;
    case 'camo':
      return `<pattern id="p" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${c}"/><path d="M5 10 q12 -8 20 4 q6 10 -6 14 q-14 2 -14 -18z" fill="${c2}"/><path d="M34 30 q14 -6 22 6 q2 12 -12 12 q-14 -2 -10 -18z" fill="${c3}"/><path d="M8 40 q8 -4 12 4 q2 8 -8 8 q-8 -2 -4 -12z" fill="${c3}"/><path d="M40 4 q10 -2 12 8 q-4 8 -12 2z" fill="${c2}"/></pattern>`;
    case 'tweed':
      return `<pattern id="p" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${c}"/><path d="M0 3 h5 M7 3 h5 M2 8 h4 M8 9 h4" stroke="${c2}" stroke-width="2"/><path d="M3 0 v4 M9 5 v5 M5 7 v5" stroke="${c3}" stroke-width="1.4" opacity=".7"/></pattern>`;
    case 'quilted':
      return `<pattern id="p" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="${c}"/><path d="M0 0 L20 20 M20 0 L0 20" stroke="#fff" stroke-opacity=".22" stroke-width="1.6"/><path d="M0 0 L20 20 M20 0 L0 20" stroke="#000" stroke-opacity=".25" stroke-width="1" transform="translate(1 1)"/></pattern>`;
    case 'leopard':
      return `<pattern id="p" width="34" height="34" patternUnits="userSpaceOnUse"><rect width="34" height="34" fill="${c}"/><g fill="none" stroke="${c3}" stroke-width="3" stroke-linecap="round"><path d="M4 6 q4 -4 8 0 M6 14 q-3 3 0 6"/><path d="M20 20 q4 -4 8 0 M22 28 q-3 3 0 5"/><path d="M24 4 q3 3 0 6"/></g><g fill="${c2}"><circle cx="8" cy="10" r="2.6"/><circle cx="24" cy="24" r="2.6"/><circle cx="27" cy="7" r="2"/></g></pattern>`;
    case 'zebra':
      return `<pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${c}"/><path d="M0 4 Q14 10 24 2 Q30 -1 40 4 L40 8 Q30 4 24 8 Q12 16 0 9Z M0 22 Q10 18 20 26 Q30 32 40 22 L40 27 Q30 36 18 30 Q10 26 0 28Z" fill="${c2}"/></pattern>`;
    case 'houndstooth':
      return `<pattern id="p" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${c}"/><path d="M0 0 h8 v8 h-8z M8 8 l4 -4 l0 4z M8 8 h8 v8 h-8z" fill="${c2}"/></pattern>`;
    case 'argyle':
      return `<pattern id="p" width="40" height="52" patternUnits="userSpaceOnUse"><rect width="40" height="52" fill="${c}"/><path d="M20 0 L40 26 L20 52 L0 26Z" fill="${c2}"/><path d="M0 0 L40 52 M40 0 L0 52" stroke="${c3}" stroke-width="1.4" stroke-dasharray="3 3"/></pattern>`;
    case 'polka':
      return `<pattern id="p" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${c}"/><circle cx="6" cy="6" r="3.6" fill="${c2}"/><circle cx="18" cy="18" r="3.6" fill="${c2}"/></pattern>`;
    case 'gingham':
      return `<pattern id="p" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#fff"/><rect width="10" height="20" fill="${c}" opacity=".5"/><rect width="20" height="10" fill="${c}" opacity=".5"/></pattern>`;
    case 'tiedye':
      return `<radialGradient id="p" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="${c}"/><stop offset=".3" stop-color="${c2}"/><stop offset=".55" stop-color="${c3}"/><stop offset=".8" stop-color="${c}"/><stop offset="1" stop-color="${c2}"/></radialGradient>`;
    case 'kente':
      return `<pattern id="p" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="${c}"/><rect width="24" height="24" fill="${c2}"/><rect x="24" y="24" width="24" height="24" fill="${c2}"/><rect y="9" width="24" height="6" fill="${c3}"/><rect x="33" y="24" width="6" height="24" fill="${c3}"/><rect x="24" y="4" width="24" height="3" fill="#1b1b1f"/><rect x="24" y="17" width="24" height="3" fill="#1b1b1f"/><rect x="4" y="24" width="3" height="24" fill="#1b1b1f"/><rect x="17" y="24" width="3" height="24" fill="#1b1b1f"/><path d="M28 10 L32 14 L28 18 M44 10 L40 14 L44 18" stroke="#1b1b1f" stroke-width="1.5" fill="none"/></pattern>`;
    case 'adire':
      return `<pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${c}"/><circle cx="20" cy="20" r="11" fill="none" stroke="${c2}" stroke-width="3" stroke-dasharray="2 3"/><circle cx="20" cy="20" r="4" fill="${c2}" opacity=".8"/><path d="M0 0 L8 8 M40 0 L32 8 M0 40 L8 32 M40 40 L32 32" stroke="${c2}" stroke-width="2.4"/><circle cx="0" cy="20" r="3" fill="${c2}" opacity=".7"/><circle cx="40" cy="20" r="3" fill="${c2}" opacity=".7"/></pattern>`;
    case 'asooke':
      return `<pattern id="p" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="${c}"/><rect width="14" height="3" fill="${c2}" opacity=".85"/><rect y="7" width="14" height="1.5" fill="${c3}" opacity=".9"/><rect x="0" y="3" width="1" height="11" fill="#fff" opacity=".18"/></pattern>`;
    case 'dashiki':
      return `<pattern id="p" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" fill="${c}"/><path d="M60 10 L100 70 L140 10 Z" fill="${c2}" stroke="#1b1b1f" stroke-width="3"/><path d="M76 14 L100 50 L124 14" fill="none" stroke="${c3}" stroke-width="5"/><g fill="${c3}">${[20, 50, 150, 180].map((x) => `<path d="M${x} 6 l6 10 l-6 10 l-6 -10z"/>`).join('')}</g><rect y="150" width="200" height="10" fill="${c2}"/><g fill="#1b1b1f">${[10, 40, 70, 100, 130, 160, 190].map((x) => `<path d="M${x} 150 l6 5 l-6 5 l-6 -5z"/>`).join('')}</g></pattern>`;
    case 'velour':
      return `<linearGradient id="p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c}"/><stop offset=".25" stop-color="#ffffff" stop-opacity=".35"/><stop offset=".5" stop-color="${c}"/><stop offset=".8" stop-color="#000000" stop-opacity=".15"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
    case 'cable':
      return `<pattern id="p" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${c}"/><path d="M6 0 Q12 6 6 12 Q0 18 6 24 M18 0 Q12 6 18 12 Q24 18 18 24" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="3"/><path d="M6 0 Q12 6 6 12 Q0 18 6 24 M18 0 Q12 6 18 12 Q24 18 18 24" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.2"/></pattern>`;
    case 'hearts':
      return `<pattern id="p" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="${c}"/><path d="M8 12 C3 8 4 3 8 4 C9 4 10 5 10 6 C10 5 11 4 12 4 C16 3 17 8 12 12 L10 14Z" fill="${c2}"/><path d="M22 26 C18 23 19 19 22 20 C23 20 23 21 23 21 C23 21 24 20 25 20 C28 19 28 23 24 26Z" fill="${c2}"/></pattern>`;
    case 'stars':
      return `<pattern id="p" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="${c}"/><path d="M8 3 L9.8 7 L14 7.4 L10.8 10 L11.8 14 L8 11.8 L4.2 14 L5.2 10 L2 7.4 L6.2 7Z" fill="${c2}"/><circle cx="23" cy="22" r="2" fill="${c2}"/></pattern>`;
    case 'sequin':
      return `<pattern id="p" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${c}"/><circle cx="2.5" cy="2.5" r="2.2" fill="#fff" opacity=".55"/><circle cx="7.5" cy="7.5" r="2.2" fill="${c2}" opacity=".7"/><circle cx="7.5" cy="2.5" r="1.4" fill="#000" opacity=".15"/></pattern>`;
    case 'satin':
      return `<linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset=".45" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
    case 'net':
      return `<pattern id="p" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#f3e3d6"/><path d="M0 0 H12 M0 0 V12" stroke="${c}" stroke-width="2.4"/></pattern>`;
    case 'floral':
      return `<pattern id="p" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="${c}"/>${[[9, 9], [27, 27]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="3.4" cx="0" cy="-5" fill="${c2}"/><circle r="3.4" cx="5" cy="0" fill="${c2}"/><circle r="3.4" cx="0" cy="5" fill="${c2}"/><circle r="3.4" cx="-5" cy="0" fill="${c2}"/><circle r="2.4" fill="${c3}"/></g>`).join('')}<path d="M24 6 q4 2 6 -2 M6 26 q4 2 6 -2" stroke="#2fa77a" stroke-width="2" fill="none"/></pattern>`;
    case 'snake':
      return `<pattern id="p" width="18" height="14" patternUnits="userSpaceOnUse"><rect width="18" height="14" fill="${c}"/><g fill="${c2}" stroke="${c3}" stroke-width=".8" opacity=".9"><path d="M0 7 Q4.5 0 9 7 Q4.5 14 0 7Z"/><path d="M9 7 Q13.5 0 18 7 Q13.5 14 9 7Z" opacity=".6"/><path d="M4.5 0 Q9 -7 13.5 0 Q9 7 4.5 0Z M4.5 14 Q9 7 13.5 14 Q9 21 4.5 14Z" opacity=".75"/></g></pattern>`;
    case 'croc':
      return `<pattern id="p" width="30" height="24" patternUnits="userSpaceOnUse"><rect width="30" height="24" fill="${c3}"/><g fill="${c}"><rect x="1" y="1" width="13" height="10" rx="3"/><rect x="16" y="1" width="13" height="10" rx="4"/><rect x="-6" y="13" width="13" height="10" rx="3"/><rect x="9" y="13" width="13" height="10" rx="4"/><rect x="24" y="13" width="13" height="10" rx="3"/></g><g fill="#fff" opacity=".18"><rect x="3" y="2" width="6" height="2" rx="1"/><rect x="18" y="2" width="6" height="2" rx="1"/><rect x="11" y="14" width="6" height="2" rx="1"/></g></pattern>`;
    case 'paisley':
      return `<pattern id="p" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="${c}"/>${[[12, 14, 0], [34, 34, 180]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 -10 C10 -10 12 4 4 9 C-4 13 -10 6 -6 0 C-3 -4 2 -3 2 0" fill="${c2}" stroke="${c3}" stroke-width="1.4"/><circle cx="-1" cy="2" r="2.4" fill="${c3}"/><circle cx="-1" cy="2" r="1" fill="${c}"/></g>`).join('')}<g fill="${c2}"><circle cx="34" cy="10" r="2"/><circle cx="10" cy="34" r="2"/><circle cx="22" cy="22" r="1.4"/></g></pattern>`;
    case 'mono': // our own monogram: two linked rings and a little four-point star
      return `<pattern id="p" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="${c}"/><g fill="none" stroke="${c2}" stroke-width="1.6"><circle cx="5.5" cy="7" r="3.6"/><circle cx="9.5" cy="7" r="3.6"/></g><path d="M20 15 L21.3 18.7 L25 20 L21.3 21.3 L20 25 L18.7 21.3 L15 20 L18.7 18.7 Z" fill="${c2}"/></pattern>`;
    case 'baroque':
      return `<pattern id="p" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="${c}"/><g fill="none" stroke="${c2}" stroke-width="2.4" stroke-linecap="round"><path d="M24 8 C14 8 10 18 18 22 C24 25 26 16 20 16"/><path d="M24 8 C34 8 38 18 30 22 C24 25 22 16 28 16"/><path d="M24 40 C14 40 10 30 18 26 M24 40 C34 40 38 30 30 26"/><path d="M0 0 C6 6 6 10 0 14 M48 0 C42 6 42 10 48 14 M0 48 C6 42 6 38 0 34 M48 48 C42 42 42 38 48 34"/></g><path d="M24 20 L28 24 L24 28 L20 24Z" fill="${c3}"/><rect x="0" y="0" width="48" height="48" fill="none" stroke="${c2}" stroke-width="1.2" opacity=".6"/></pattern>`;
    case 'lace':
      return `<pattern id="p" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="${c}"/><g fill="none" stroke="${c2}" stroke-width="1.3" opacity=".9"><circle cx="10" cy="10" r="6"/><circle cx="10" cy="10" r="2.4"/><path d="M0 0 L4 4 M20 0 L16 4 M0 20 L4 16 M20 20 L16 16"/></g><g fill="${c2}" opacity=".9"><circle cx="10" cy="3" r="1"/><circle cx="10" cy="17" r="1"/><circle cx="3" cy="10" r="1"/><circle cx="17" cy="10" r="1"/></g></pattern>`;
    case 'chainmail':
      return `<pattern id="p" width="10" height="8" patternUnits="userSpaceOnUse"><rect width="10" height="8" fill="${c3}"/><g fill="none" stroke="${c}" stroke-width="1.6"><circle cx="5" cy="4" r="3"/><circle cx="0" cy="0" r="3"/><circle cx="10" cy="0" r="3"/><circle cx="0" cy="8" r="3"/><circle cx="10" cy="8" r="3"/></g><circle cx="4" cy="2.6" r=".8" fill="#fff" opacity=".7"/></pattern>`;
    case 'metallic':
      return `<linearGradient id="p" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${c}"/><stop offset=".22" stop-color="#ffffff"/><stop offset=".38" stop-color="${c}"/><stop offset=".55" stop-color="${c2}"/><stop offset=".7" stop-color="#ffffff" stop-opacity=".85"/><stop offset=".86" stop-color="${c}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
    case 'pixel':
      return `<pattern id="p" width="32" height="32" patternUnits="userSpaceOnUse"><rect width="32" height="32" fill="${c}"/>${[[0, 0, 2], [8, 8, 2], [16, 0, 3], [24, 16, 2], [0, 24, 3], [16, 24, 2], [8, 16, 3], [24, 0, 3]].map(([x, y, k]) => `<rect x="${x}" y="${y}" width="8" height="8" fill="${k === 2 ? c2 : c3}"/>`).join('')}</pattern>`;
    case 'glitch':
      return `<pattern id="p" width="60" height="40" patternUnits="userSpaceOnUse"><rect width="60" height="40" fill="${c}"/><rect x="6" y="4" width="34" height="3" fill="${c2}"/><rect x="22" y="12" width="38" height="5" fill="${c3}" opacity=".85"/><rect x="0" y="22" width="24" height="2" fill="${c2}"/><rect x="30" y="27" width="22" height="6" fill="${c2}" opacity=".7"/><rect x="10" y="34" width="12" height="2" fill="${c3}"/></pattern>`;
    case 'code':
      return `<pattern id="p" width="36" height="48" patternUnits="userSpaceOnUse"><rect width="36" height="48" fill="${c}"/><g font-family="monospace" font-size="9" font-weight="700" fill="${c2}">${[[2, '17'], [14, '0Z'], [26, '1X']].map(([x, t], i) => `<text x="${x}" y="${10 + i * 6}" opacity=".95">${t[0]}</text><text x="${x}" y="${22 + i * 6}" opacity=".6">${t[1]}</text><text x="${x}" y="${34 + i * 6}" opacity=".35">${t[0]}</text>`).join('')}</g></pattern>`;
    case 'monogram':
      return `<pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${c}"/><g fill="${c2}" font-family="Georgia, serif" font-weight="700" font-size="11"><text x="4" y="14">DU</text><text x="24" y="34">DU</text></g><path d="M30 6 l3 4 l-3 4 l-3 -4z M10 26 l3 4 l-3 4 l-3 -4z" fill="${c3}"/></pattern>`;
    case 'flames':
      return `<pattern id="p" width="60" height="200" patternUnits="userSpaceOnUse"><rect width="60" height="200" fill="${c}"/><path d="M0 200 L0 150 Q8 120 14 140 Q18 100 30 120 Q38 90 44 130 Q52 110 60 140 L60 200 Z" fill="${c2}"/><path d="M6 200 L6 168 Q14 150 20 164 Q26 136 34 156 Q42 140 48 164 Q54 158 56 176 L56 200 Z" fill="${c3}"/></pattern>`;
    case 'checker':
      return `<pattern id="p" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${c}"/><rect width="12" height="12" fill="${c2}"/><rect x="12" y="12" width="12" height="12" fill="${c2}"/></pattern>`;
    case 'pinstripe':
      return `<pattern id="p" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${c}"/><rect width="1.4" height="12" fill="${c2}" opacity=".7"/></pattern>`;
    case 'fur':
      return `<pattern id="p" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="${c}"/><path d="M2 12 q2 -8 4 -10 M8 13 q1 -7 4 -9" stroke="#fff" stroke-opacity=".3" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M5 13 q1 -6 3 -8" stroke="#000" stroke-opacity=".15" stroke-width="2" fill="none" stroke-linecap="round"/></pattern>`;
    case 'galaxy':
      return `<pattern id="p" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${c}"/><circle cx="20" cy="22" r="18" fill="${c2}" opacity=".35"/><circle cx="46" cy="44" r="14" fill="${c3}" opacity=".3"/>${[[6, 8], [30, 6], [52, 18], [14, 40], [40, 30], [26, 52], [54, 54]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.2 : 2}" fill="#fff"/>`).join('')}</pattern>`;
    case 'holo':
      return `<linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc6f0"/><stop offset=".3" stop-color="#c6f4ff"/><stop offset=".55" stop-color="#e8d6ff"/><stop offset=".8" stop-color="#d6ffe8"/><stop offset="1" stop-color="#ffe6c6"/></linearGradient>`;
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
  crop: { w: 200, h: 124, d: 'M60 10 L80 4 Q100 22 120 4 L140 10 L196 46 L176 82 L150 68 L150 120 L50 120 L50 68 L24 82 L4 46 Z', extra: line('M80 4 Q100 22 120 4') },
  corset: { w: 160, h: 156, d: 'M26 10 Q80 32 134 10 L138 62 L128 152 L32 152 L22 62 Z', extra: line('M74 30 L86 42 M86 30 L74 42 M74 52 L86 64 M86 52 L74 64 M74 74 L86 86 M86 74 L74 86 M74 96 L86 108 M86 96 L74 108', INK, 1.8) + line('M50 40 L52 148 M110 40 L108 148', INK, 1.2, 'opacity=".4"') },
  shirt: { w: 200, h: 190, d: 'M60 10 L80 4 L100 20 L120 4 L140 10 L172 30 L198 170 L172 178 L150 84 L150 186 L50 186 L50 84 L28 178 L2 170 L28 30 Z', extra: line('M80 4 L92 26 L100 20 L108 26 L120 4') + line('M100 20 L100 186', INK, 2) + [44, 76, 108, 140, 172].map((y) => `<circle cx="106" cy="${y}" r="2.6" fill="#fff" stroke="${INK}" stroke-width="1.2"/>`).join('') },
  polo: { w: 200, h: 180, d: 'M60 10 L80 4 L100 18 L120 4 L140 10 L196 46 L176 82 L150 68 L150 176 L50 176 L50 68 L24 82 L4 46 Z', extra: `<path d="M80 4 L90 24 L100 18 L110 24 L120 4" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` + line('M100 18 L100 52', INK, 2) + `<circle cx="100" cy="30" r="2.4" fill="#fff"/><circle cx="100" cy="44" r="2.4" fill="#fff"/>` },
  vest: { w: 160, h: 180, d: 'M40 4 L64 4 L80 54 L96 4 L120 4 L126 40 Q140 60 140 80 L140 176 L20 176 L20 80 Q20 60 34 40 Z', extra: line('M20 164 L140 164', INK, 2) },
  puffer: { w: 230, h: 200, d: 'M64 16 Q115 -4 166 16 L194 40 L226 176 L196 188 L172 104 L172 196 L58 196 L58 104 L34 188 L4 176 L36 40 Z', extra: line('M58 64 Q115 72 172 64 M58 104 Q115 112 172 104 M58 146 Q115 154 172 146 M115 16 L115 196', INK, 2) + line('M20 110 L44 104 M210 110 L186 104', INK, 2) },
  coat: { w: 210, h: 260, d: 'M64 14 L84 6 L105 34 L126 6 L146 14 L180 34 L206 196 L180 204 L158 100 L164 256 L46 256 L52 100 L30 204 L4 196 L30 34 Z', extra: line('M84 6 L90 60 L105 34 M126 6 L120 60 L105 34') + line('M105 34 L105 256') + `<rect x="50" y="128" width="110" height="12" fill="#000" opacity=".2" stroke="${INK}" stroke-width="2"/>` + [70, 98, 150].map((y) => `<circle cx="92" cy="${y}" r="3.4" fill="#3a2a2a"/><circle cx="118" cy="${y}" r="3.4" fill="#3a2a2a"/>`).join('') },
  tracktop: { w: 210, h: 200, d: 'M64 14 L84 6 L105 26 L126 6 L146 14 L180 34 L206 180 L180 188 L158 96 L158 196 L52 196 L52 96 L30 188 L4 180 L30 34 Z', extra: line('M105 26 L105 196') + line('M32 40 L8 176 M40 44 L18 182 M178 40 L202 176 M170 44 L192 182', '#fff', 4) },
  wide: { w: 150, h: 220, d: 'M18 4 L132 4 L136 40 L148 216 L82 216 L75 60 L68 216 L2 216 L14 40 Z', extra: line('M18 18 L132 18') },
  pleated: { w: 150, h: 112, d: 'M30 4 L120 4 L146 106 L4 106 Z', extra: line('M30 16 L120 16') + line('M40 16 L20 106 M52 16 L38 106 M64 16 L56 106 M75 16 L75 106 M86 16 L94 106 M98 16 L112 106 M110 16 L130 106', INK, 1.4, 'opacity=".45"') },
  trackpants: { w: 120, h: 220, d: 'M8 4 L112 4 L116 216 L68 216 L60 64 L52 216 L4 216 Z', extra: line('M8 18 L112 18') + line('M10 30 L6 210 M16 30 L12 210 M110 30 L114 210 M104 30 L108 210', '#fff', 3.5) },
  jorts: { w: 136, h: 150, d: 'M8 4 L128 4 L134 144 L74 144 L68 48 L62 144 L2 144 Z', extra: line('M8 16 L128 16') + line('M4 136 L60 136 M76 136 L132 136', '#fff', 2, 'stroke-dasharray="3 3" opacity=".7"') },
  tabi: { w: 180, h: 200, d: 'M40 4 L112 4 L114 128 Q150 132 170 156 Q178 168 172 180 L176 196 L36 196 Z', extra: line('M150 150 L148 196', INK, 3) + `<path d="M36 186 L176 186 L176 196 L36 196 Z" fill="#000" opacity=".5"/>` },
  loafers: { w: 210, h: 100, d: 'M10 62 Q14 40 44 40 L120 44 Q180 52 200 70 Q206 82 196 88 L10 88 Z', extra: `<path d="M10 82 L202 82 L200 92 L10 92 Z" fill="#3a2a2a"/>` + line('M88 46 Q110 58 140 52', INK, 2) + `<rect x="100" y="48" width="30" height="7" rx="3.5" fill="#e9c46a" stroke="${INK}" stroke-width="2"/>` },
  chunky: { w: 230, h: 120, d: 'M10 64 Q12 30 42 26 L80 22 Q96 50 132 58 L196 70 Q222 76 220 94 L220 98 L10 98 Z', extra: `<path d="M8 84 L222 84 L222 112 L8 112 Z" fill="#f5f5f2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M8 98 L222 98" stroke="#c9b6ff" stroke-width="5"/>` + line('M84 34 L100 30 M92 42 L108 38 M100 50 L116 46', INK, 2.5) + `<path d="M30 40 Q60 60 70 70" stroke="#fff" stroke-width="6" fill="none" opacity=".5"/>` },
  platform: { w: 180, h: 210, d: 'M40 4 L112 4 L114 126 Q170 136 176 170 L176 180 L36 180 Z', extra: `<path d="M30 178 L180 178 L180 206 L30 206 Z" fill="#1b1b1f" stroke="${INK}" stroke-width="3"/>` + [24, 44, 64, 84, 104].map((y) => `<circle cx="104" cy="${y}" r="2.4" fill="#ccc"/>`).join('') },
  flats: { w: 200, h: 90, d: 'M8 60 Q20 34 70 40 Q140 46 190 62 Q198 74 186 80 L20 80 Q6 76 8 60 Z', extra: `<path d="M60 44 l-12 -8 l2 14 z M60 44 l12 -8 l-2 14 z" fill="#fff" stroke="${INK}" stroke-width="2"/>` },
  henley: { w: 200, h: 190, d: 'M60 10 L80 4 Q100 22 120 4 L140 10 L172 30 L198 170 L172 178 L150 84 L150 186 L50 186 L50 84 L28 178 L2 170 L28 30 Z', extra: line('M80 4 Q100 22 120 4') + line('M100 16 L100 62', INK, 2.4) + [26, 40, 54].map((y) => `<circle cx="100" cy="${y}" r="3.6" fill="#fbf6ea" stroke="${INK}" stroke-width="1.6"/>`).join('') },
  quarterzip: { w: 200, h: 194, d: 'M64 16 L74 2 L126 2 L136 16 L172 34 L198 174 L172 182 L150 88 L150 190 L50 190 L50 88 L28 182 L2 174 L28 34 Z', extra: line('M74 2 L126 2', INK, 2.5) + line('M100 2 L100 64', '#c9ced8', 4) + `<rect x="95" y="58" width="10" height="14" rx="2" fill="#c9ced8" stroke="${INK}" stroke-width="2"/>` },
  rugby: { w: 200, h: 190, d: 'M60 10 L80 4 L100 18 L120 4 L140 10 L172 30 L198 170 L172 178 L150 84 L150 186 L50 186 L50 84 L28 178 L2 170 L28 30 Z', extra: `<path d="M80 4 L88 28 L100 18 L112 28 L120 4" fill="#fbf6ea" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` + line('M100 18 L100 50', INK, 2.4) },
  fringebag: { w: 200, h: 190, d: 'M30 60 Q30 46 46 46 L154 46 Q170 46 170 60 L170 130 L30 130 Z', extra: line('M44 48 Q100 -34 156 48', INK, 6) + Array.from({ length: 15 }, (_, i) => `<path d="M${36 + i * 9} 130 L${34 + i * 9} 184" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`).join('') + `<path d="M30 60 Q30 46 46 46 L154 46 Q170 46 170 60 L170 92 L30 92 Z" fill="#000" opacity=".14"/>` },
  padlock: { w: 200, h: 180, d: 'M30 70 L170 70 L182 172 L18 172 Z', extra: line('M68 70 Q68 26 100 26 Q132 26 132 70', INK, 7) + `<path d="M26 70 L174 70 L168 106 L32 106 Z" fill="#000" opacity=".16" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` + line('M62 72 L62 116 M138 72 L138 116', INK, 5) + `<path d="M92 112 Q92 100 100 100 Q108 100 108 112" fill="none" stroke="#e9c46a" stroke-width="4"/><rect x="86" y="110" width="28" height="22" rx="3" fill="#e9c46a" stroke="${INK}" stroke-width="2.5"/><circle cx="100" cy="121" r="3" fill="${INK}"/>` },
  microbag: { w: 200, h: 180, d: 'M68 104 L132 104 L136 166 L64 166 Z', extra: line('M80 104 Q80 70 100 70 Q120 70 120 104', INK, 4) + `<path d="M66 104 L134 104 L132 124 L68 124 Z" fill="#000" opacity=".16"/><circle cx="100" cy="126" r="4" fill="#e9c46a" stroke="${INK}" stroke-width="1.5"/>` },
  saddle: { w: 200, h: 176, d: 'M30 62 L170 62 Q190 124 152 162 Q100 180 48 162 Q10 124 30 62 Z', extra: line('M40 64 Q100 -24 160 64', INK, 6) + `<path d="M30 62 L170 62 Q168 112 100 120 Q32 112 30 62 Z" fill="#000" opacity=".15" stroke="${INK}" stroke-width="2.5"/><rect x="90" y="108" width="20" height="16" rx="3" fill="#e9c46a" stroke="${INK}" stroke-width="2"/>` },
  clutch: { w: 210, h: 110, d: 'M10 34 Q10 20 26 20 L184 20 Q200 20 200 34 L200 90 Q200 104 184 104 L26 104 Q10 104 10 90 Z', extra: Array.from({ length: 14 }, (_, i) => `<circle cx="${22 + i * 12.4}" cy="22" r="6" fill="#fbf6ea" stroke="${INK}" stroke-width="1.5"/>`).join('') + `<rect x="92" y="52" width="26" height="16" rx="8" fill="#e9c46a" stroke="${INK}" stroke-width="2"/>` },
  duffel: { w: 220, h: 130, d: 'M20 52 Q20 36 40 36 L180 36 Q200 36 200 52 L200 120 L20 120 Z', extra: line('M72 36 Q72 4 110 4 Q148 4 148 36', INK, 6) + line('M30 50 L190 50', '#e9c46a', 3, 'stroke-dasharray="6 4"') + `<rect x="20" y="80" width="180" height="14" fill="${'#ffffff'}" opacity=".85" stroke="${INK}" stroke-width="2"/>` },
  clogs: { w: 210, h: 110, d: 'M10 96 Q4 58 40 46 Q92 30 150 44 Q200 56 204 96 Z', extra: line('M10 96 L204 96', INK, 5) + [[70, 54], [96, 48], [122, 50], [148, 56], [84, 68], [110, 64], [136, 68]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#000" opacity=".28"/>`).join('') + `<path d="M18 74 Q6 96 30 98" fill="none" stroke="${INK}" stroke-width="5"/>` + [[88, 58, '#ffe066'], [116, 56, '#ff8fbf'], [140, 62, '#7fb8ff']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="8" fill="${c}" stroke="${INK}" stroke-width="2"/><circle cx="${x - 2}" cy="${y - 2}" r="2.4" fill="#fff"/>`).join('') },
  slides: { w: 210, h: 90, d: 'M8 66 Q8 56 20 56 L190 56 Q204 56 204 66 L204 78 L8 78 Z', extra: `<path d="M40 56 Q40 22 100 22 Q160 22 160 56 Z" fill="#000" opacity=".25" stroke="${INK}" stroke-width="3"/>` },
  cowboy: { w: 190, h: 210, d: 'M40 4 L118 4 L112 130 Q170 140 186 186 L186 196 L36 196 L34 160 Z', extra: line('M52 24 Q78 60 104 24 M56 50 Q78 84 100 50', '#e9c46a', 2) + `<path d="M36 186 L186 186 L186 196 L36 196 Z" fill="#000" opacity=".4"/><path d="M36 196 L52 196 L48 208 L36 208 Z" fill="#3a2a2a"/>` },
  chainbag: { w: 200, h: 176, d: 'M24 76 Q24 62 40 62 L160 62 Q176 62 176 76 L176 158 Q176 172 160 172 L40 172 Q24 172 24 158 Z', extra: `<path d="M44 64 Q100 -24 156 64" fill="none" stroke="#e9c46a" stroke-width="5" stroke-dasharray="6 3"/>` + `<path d="M24 76 Q24 62 40 62 L160 62 Q176 62 176 76 L176 108 Q100 124 24 108 Z" fill="#000" opacity=".15"/>` + `<rect x="88" y="104" width="24" height="16" rx="4" fill="#e9c46a" stroke="${INK}" stroke-width="2"/>` },
  baguette: { w: 220, h: 120, d: 'M14 54 Q14 40 30 40 L190 40 Q206 40 206 54 L206 100 Q206 114 190 114 L30 114 Q14 114 14 100 Z', extra: line('M40 42 Q110 -6 180 42', INK, 6) + `<path d="M14 54 Q14 40 30 40 L190 40 Q206 40 206 54 L206 76 L14 76 Z" fill="#000" opacity=".14"/>` + `<rect x="94" y="66" width="32" height="18" rx="4" fill="#e9c46a" stroke="${INK}" stroke-width="2"/>` },
  backpack: { w: 170, h: 200, d: 'M30 60 Q30 20 85 20 Q140 20 140 60 L144 180 Q144 196 128 196 L42 196 Q26 196 26 180 Z', extra: line('M64 20 Q85 0 106 20', INK, 5) + `<rect x="46" y="120" width="78" height="56" rx="12" fill="#000" opacity=".16" stroke="${INK}" stroke-width="2.5"/>` + line('M46 120 Q85 140 124 120', INK, 2) },
  bucketbag: { w: 170, h: 190, d: 'M28 60 L142 60 L150 172 Q85 196 20 172 Z', extra: line('M40 62 Q85 0 130 62', INK, 4) + `<ellipse cx="85" cy="60" rx="57" ry="10" fill="#000" opacity=".25" stroke="${INK}" stroke-width="2.5"/>` + line('M70 66 L64 96 M100 66 L106 96', '#e9c46a', 2.5) },
  bucket: { w: 210, h: 120, d: 'M48 78 Q48 14 105 14 Q162 14 162 78 Z', extra: `<path d="M18 78 Q105 102 192 78 Q180 104 105 110 Q30 104 18 78 Z" fill="#000" opacity=".12" stroke="${INK}" stroke-width="3"/>` + line('M50 66 Q105 78 160 66', INK, 1.6, 'opacity=".6"') },
  beret: { w: 200, h: 110, d: 'M8 66 Q20 18 100 16 Q186 18 192 60 Q190 90 100 92 Q20 92 8 66 Z', extra: line('M100 16 L104 2', INK, 4) },
  headphones: { w: 200, h: 180, d: 'M26 110 Q26 120 34 120 L52 120 Q60 120 60 110 L60 82 Q60 74 52 74 L34 74 Q26 74 26 82 Z M140 110 Q140 120 148 120 L166 120 Q174 120 174 110 L174 82 Q174 74 166 74 L148 74 Q140 74 140 82 Z', extra: line('M40 76 Q40 8 100 8 Q160 8 160 76', INK, 10) },
  bow: { w: 200, h: 120, d: 'M100 60 L20 14 Q8 60 20 106 Z M100 60 L180 14 Q192 60 180 106 Z', extra: `<rect x="86" y="44" width="28" height="32" rx="8" fill="#000" opacity=".2" stroke="${INK}" stroke-width="3"/>` },
  clips: { w: 200, h: 120, d: 'M50 60 L14 30 L18 92 Z M50 60 L86 30 L82 92 Z M150 60 L114 30 L118 92 Z M150 60 L186 30 L182 92 Z', extra: `<circle cx="50" cy="60" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="150" cy="60" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/>` },
  scarf: { w: 200, h: 180, d: 'M20 20 Q100 70 180 20 L184 50 Q100 104 16 50 Z M110 70 L136 176 L106 176 L94 76 Z' },
  pearls: { w: 180, h: 160, d: '', extra: '' },
  heartshades: { w: 210, h: 90, d: 'M56 84 C10 60 8 18 34 14 C46 12 54 22 56 30 C58 22 66 12 78 14 C104 18 102 60 56 84 Z M154 84 C108 60 106 18 132 14 C144 12 152 22 154 30 C156 22 164 12 176 14 C202 18 200 60 154 84 Z', extra: line('M98 34 Q105 26 112 34', INK, 4) },
  tiara: { w: 200, h: 100, d: 'M14 88 L28 40 L56 72 L80 20 L100 60 L120 20 L144 72 L172 40 L186 88 Q100 76 14 88 Z', extra: `<circle cx="100" cy="66" r="7" fill="#ff8fbf" stroke="${INK}" stroke-width="2"/><circle cx="56" cy="76" r="4.5" fill="#8fd3ff"/><circle cx="144" cy="76" r="4.5" fill="#8fd3ff"/>` },
  kaftan: { w: 200, h: 240, d: 'M60 10 L80 4 Q100 22 120 4 L140 10 L176 34 L198 166 L172 174 L152 84 L156 236 L44 236 L48 84 L28 174 L2 166 L24 34 Z', extra: line('M80 4 Q100 22 120 4') + line('M100 18 L100 70', INK, 2) + `<path d="M84 22 L100 70 L116 22" fill="none" stroke="#e9c46a" stroke-width="3"/>` },
  agbada: { w: 260, h: 250, d: 'M100 10 L118 4 Q130 22 142 4 L160 10 L256 90 L238 150 L196 120 L198 246 L62 246 L64 120 L22 150 L4 90 Z', extra: line('M118 4 Q130 22 142 4') + `<path d="M108 30 Q130 90 152 30" fill="none" stroke="#e9c46a" stroke-width="4"/><path d="M114 40 Q130 80 146 40" fill="none" stroke="#e9c46a" stroke-width="2"/>` },
  gown: { w: 180, h: 260, d: 'M54 4 L68 4 Q90 32 112 4 L126 4 L130 72 L176 254 L4 254 L50 72 Z', extra: line('M50 72 Q90 82 130 72') + line('M60 120 L40 250 M90 120 L90 254 M120 120 L140 250', INK, 1.4, 'opacity=".3"') },
  maxi: { w: 150, h: 200, d: 'M36 4 L114 4 L146 196 L4 196 Z', extra: line('M36 16 L114 16') },
  cardigan: { w: 200, h: 130, d: 'M60 10 L80 4 L100 30 L120 4 L140 10 L196 46 L176 82 L150 68 L150 126 L50 126 L50 68 L24 82 L4 46 Z', extra: line('M100 30 L100 126', INK, 2) + [50, 78, 106].map((y) => `<circle cx="106" cy="${y}" r="3.4" fill="#fff" stroke="${INK}" stroke-width="1.4"/>`).join('') },
  blazer: { w: 210, h: 210, d: 'M64 14 L84 6 L105 70 L126 6 L146 14 L180 34 L206 186 L180 194 L158 100 L158 206 L52 206 L52 100 L30 194 L4 186 L30 34 Z', extra: `<path d="M84 6 L74 54 L96 60 L105 70 Z M126 6 L136 54 L114 60 L105 70 Z" fill="#000" opacity=".22" stroke="${INK}" stroke-width="2.5"/>` + `<circle cx="105" cy="120" r="4" fill="#3a2a2a"/><circle cx="105" cy="150" r="4" fill="#3a2a2a"/>` + line('M66 150 L90 150 M120 150 L144 150', INK, 2) },
  bballtank: { w: 160, h: 180, d: 'M40 4 L58 4 Q80 34 102 4 L120 4 L124 40 Q140 60 140 80 L140 176 L20 176 L20 80 Q20 60 36 40 Z', extra: line('M58 4 Q80 34 102 4', '#fff', 5) + line('M36 40 Q24 60 20 80 M124 40 Q136 60 140 80', '#fff', 5) },
  hightop: { w: 200, h: 150, d: 'M30 20 L96 14 L100 80 Q160 86 190 104 Q200 112 196 124 L10 124 Q8 70 30 20 Z', extra: `<path d="M8 116 L198 116 L198 134 L8 134 Z" fill="#fff" stroke="${INK}" stroke-width="3"/>` + line('M60 30 L84 26 M60 46 L86 42 M60 62 L88 58', INK, 2.5) + `<circle cx="40" cy="84" r="9" fill="#000" opacity=".2"/>` },
  fluffy: { w: 180, h: 190, d: 'M40 30 L112 30 L114 130 Q170 140 176 170 L176 184 L36 184 Z', extra: `<path d="M30 30 Q34 6 76 10 Q118 6 122 30 Q118 46 76 44 Q34 46 30 30 Z" fill="#f5f0e6" stroke="${INK}" stroke-width="3"/>` },
  slippers: { w: 210, h: 100, d: 'M8 70 Q8 54 30 52 L180 52 Q204 54 204 70 L204 84 L8 84 Z', extra: `<path d="M50 52 Q50 20 110 18 Q170 20 170 52 Z" fill="#fff" opacity=".85" stroke="${INK}" stroke-width="3"/><circle cx="110" cy="22" r="10" fill="#ff8fbf" stroke="${INK}" stroke-width="2"/>` },
  gele: { w: 240, h: 140, d: 'M20 120 Q10 40 70 20 Q120 0 170 20 Q230 40 220 120 Q170 96 120 96 Q70 96 20 120 Z', extra: line('M40 60 Q120 30 200 60 M30 90 Q120 64 210 90 M70 24 Q100 70 90 100 M170 24 Q140 70 150 100', INK, 2, 'opacity=".5"') },
  fila: { w: 200, h: 110, d: 'M20 96 Q20 30 100 26 Q170 24 186 70 Q190 86 176 96 Z', extra: `<path d="M100 26 Q150 10 170 40 Q140 40 120 54 Z" fill="#000" opacity=".2" stroke="${INK}" stroke-width="2.5"/>` },
  tie: { w: 80, h: 220, d: 'M28 4 L52 4 L56 30 L44 40 L62 190 L40 216 L18 190 L36 40 L24 30 Z', extra: line('M24 30 L56 30', INK, 2) },
  balaclava: { w: 180, h: 200, d: 'M90 6 C30 6 14 60 16 110 C18 160 40 196 90 196 C140 196 162 160 164 110 C166 60 150 6 90 6 Z', extra: `<path d="M40 86 Q90 70 140 86 L136 118 Q90 128 44 118 Z" fill="#c98a62" stroke="${INK}" stroke-width="3"/>` },
  chef: { w: 200, h: 190, d: 'M62 12 L84 6 L116 6 L138 12 L172 30 L198 170 L172 178 L150 84 L150 186 L50 186 L50 84 L28 178 L2 170 L28 30 Z', extra: `<rect x="80" y="4" width="40" height="14" rx="5" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` + [44, 74, 104, 134].map((y) => `<circle cx="86" cy="${y}" r="3.6" fill="#fff" stroke="${INK}" stroke-width="1.6"/><circle cx="114" cy="${y}" r="3.6" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`).join('') + line('M100 18 L100 186', INK, 1.4, 'opacity=".35"') },
  hivis: { w: 160, h: 180, d: 'M40 4 L64 4 L80 60 L96 4 L120 4 L126 40 Q140 60 140 80 L140 176 L20 176 L20 80 Q20 60 34 40 Z', extra: line('M20 112 L76 112 M84 112 L140 112 M20 146 L76 146 M84 146 L140 146', '#e8e8f0', 9) + line('M52 4 L54 104 M108 4 L106 104', '#e8e8f0', 8) + line('M80 60 L80 176', INK, 2.5) },
  jumpsuit: { w: 200, h: 244, d: 'M60 10 L80 4 L100 24 L120 4 L140 10 L176 30 L160 112 L146 92 L146 240 L108 240 L100 140 L92 240 L54 240 L54 92 L40 112 L24 30 Z', extra: line('M100 24 L100 140', INK, 2.5) + `<rect x="54" y="126" width="92" height="10" fill="#000" opacity=".25"/>` + `<rect x="64" y="40" width="24" height="20" rx="3" fill="none" stroke="${INK}" stroke-width="2"/><rect x="112" y="40" width="24" height="20" rx="3" fill="none" stroke="${INK}" stroke-width="2"/>` },
  hardhat: { w: 210, h: 120, d: 'M44 86 Q46 18 105 16 Q164 18 166 86 Z', extra: `<path d="M20 84 L190 84 L186 100 L24 100 Z" fill="#000" opacity=".15" stroke="${INK}" stroke-width="3"/>` + line('M105 16 L105 84 M78 22 Q72 50 74 84 M132 22 Q138 50 136 84', INK, 2, 'opacity=".45"') },
  chefhat: { w: 200, h: 170, d: 'M40 120 L40 92 Q14 70 40 48 Q46 14 84 22 Q100 0 120 22 Q156 12 162 48 Q188 70 160 92 L160 120 Z', extra: `<rect x="40" y="110" width="120" height="44" rx="4" fill="#000" opacity=".06" stroke="${INK}" stroke-width="3"/>` + line('M70 60 L72 110 M100 50 L100 110 M130 60 L128 110', INK, 1.6, 'opacity=".35"') },
  pilotcap: { w: 210, h: 130, d: 'M30 74 Q34 20 105 16 Q176 20 180 74 Z', extra: `<rect x="40" y="70" width="130" height="20" fill="#1b1b1f" stroke="${INK}" stroke-width="3"/><path d="M60 90 Q105 124 150 90 Z" fill="#1b1b1f" stroke="${INK}" stroke-width="3"/><circle cx="105" cy="46" r="11" fill="#e9c46a" stroke="${INK}" stroke-width="2.5"/>` + line('M84 46 L94 46 M116 46 L126 46', '#e9c46a', 5) },
  gradcap: { w: 220, h: 150, d: 'M60 90 Q60 54 110 52 Q160 54 160 90 Z', extra: `<path d="M110 6 L210 40 L110 74 L10 40 Z" fill="${'#1b1b1f'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="110" cy="40" r="5" fill="#e9c46a"/><path d="M110 40 L178 54 L180 112" fill="none" stroke="#e9c46a" stroke-width="4"/><rect x="172" y="108" width="16" height="22" rx="3" fill="#e9c46a"/>` },
  stethoscope: { w: 180, h: 180, d: '', extra: '' },
  lanyard: { w: 160, h: 200, d: '', extra: '' },
  turtleneck: { w: 200, h: 194, d: 'M64 16 L74 2 L126 2 L136 16 L172 34 L198 174 L172 182 L150 88 L150 190 L50 190 L50 88 L28 182 L2 174 L28 34 Z', extra: `<path d="M72 2 L128 2 L130 24 Q100 32 70 24 Z" fill="#000" opacity=".12" stroke="${INK}" stroke-width="2.5"/>` + line('M80 4 L80 26 M90 4 L90 28 M100 4 L100 29 M110 4 L110 28 M120 4 L120 26', INK, 1.2, 'opacity=".35"') },
  waistcoat: { w: 160, h: 190, d: 'M40 4 L62 4 L80 82 L98 4 L120 4 L126 40 Q140 60 140 80 L140 170 L100 186 L80 170 L60 186 L20 170 L20 80 Q20 60 34 40 Z', extra: line('M80 82 L80 172', INK, 2) + [100, 122, 144].map((y) => `<circle cx="88" cy="${y}" r="3.6" fill="#e9c46a" stroke="${INK}" stroke-width="1.4"/>`).join('') + line('M34 116 L58 116 M102 116 L126 116', INK, 2) },
  bomber: { w: 210, h: 196, d: 'M64 14 L84 6 L105 22 L126 6 L146 14 L180 34 L204 168 L180 176 L158 96 L158 182 L52 182 L52 96 L30 176 L6 168 L30 34 Z', extra: `<path d="M52 170 L158 170 L158 192 L52 192 Z M6 160 L30 166 L28 182 L4 176 Z M204 160 L180 166 L182 182 L206 176 Z" fill="#000" opacity=".22" stroke="${INK}" stroke-width="2.5"/>` + line('M105 22 L105 170') + `<path d="M84 6 Q105 30 126 6" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="7"/>` + `<rect x="128" y="40" width="14" height="10" rx="2" fill="#f08a32" stroke="${INK}" stroke-width="1.6"/>` },
  oxford: { w: 210, h: 100, d: 'M10 62 Q14 40 44 40 L120 44 Q180 52 200 70 Q206 82 196 88 L10 88 Z', extra: `<path d="M10 82 L202 82 L200 92 L10 92 Z" fill="#1b1b1f"/>` + line('M70 44 Q86 64 120 50', INK, 2) + line('M84 50 L96 46 M88 56 L102 52 M94 60 L108 56', '#f5f5f2', 2) + line('M150 54 Q170 62 184 72', '#fff', 2.5, 'opacity=".35"') },
  bowtie: { w: 180, h: 90, d: 'M90 45 L18 12 Q8 45 18 78 Z M90 45 L162 12 Q172 45 162 78 Z', extra: `<rect x="78" y="30" width="24" height="30" rx="7" fill="#000" opacity=".22" stroke="${INK}" stroke-width="3"/>` + line('M30 30 L56 40 M30 60 L56 50 M150 30 L124 40 M150 60 L124 50', INK, 1.4, 'opacity=".4"') },
  ushanka: { w: 220, h: 170, d: 'M46 86 Q46 14 110 12 Q174 14 174 86 Z', extra: `<path d="M24 74 Q110 46 196 74 L198 100 Q110 78 22 100 Z" fill="#efe4cc" stroke="${INK}" stroke-width="3"/><path d="M24 92 Q16 136 34 162 Q58 166 62 140 L62 96 Z M196 92 Q204 136 186 162 Q162 166 158 140 L158 96 Z" fill="#efe4cc" stroke="${INK}" stroke-width="3"/>` + line('M32 104 L34 150 M46 104 L46 150 M188 104 L186 150 M174 104 L174 150 M50 84 L52 94 M80 76 L80 88 M110 72 L110 84 M140 76 L140 88 M170 84 L168 94', INK, 1.2, 'opacity=".3"') + line('M110 14 L110 70', INK, 1.6, 'opacity=".35"') },
  fedora: { w: 220, h: 110, d: 'M60 76 Q60 22 110 18 Q160 22 160 76 Z', extra: `<path d="M8 80 Q110 60 212 80 Q200 100 110 102 Q20 100 8 80 Z" fill="#000" opacity=".18" stroke="${INK}" stroke-width="3"/><path d="M62 60 Q110 70 158 60 L160 76 Q110 84 60 76 Z" fill="#1b1b1f" stroke="${INK}" stroke-width="2.5"/>` + line('M90 22 Q110 38 130 22', INK, 2, 'opacity=".5"') },
  tophat: { w: 200, h: 170, d: 'M54 8 L146 8 L142 136 L58 136 Z', extra: `<path d="M8 138 Q100 118 192 138 Q186 158 100 160 Q14 158 8 138 Z" fill="#000" opacity=".2" stroke="${INK}" stroke-width="3"/><path d="M57 112 L143 112 L142 132 L58 132 Z" fill="#b5122c" stroke="${INK}" stroke-width="2.5"/>` + `<ellipse cx="100" cy="8" rx="46" ry="6" fill="#000" opacity=".25" stroke="${INK}" stroke-width="2.5"/>` },
  cowboyhat: { w: 230, h: 120, d: 'M66 86 Q60 18 88 20 Q115 34 142 20 Q170 18 164 86 Z', extra: `<path d="M6 70 Q30 100 115 96 Q200 100 224 70 Q212 110 115 114 Q18 110 6 70 Z" fill="#000" opacity=".15" stroke="${INK}" stroke-width="3"/><path d="M66 70 Q115 80 164 70 L164 84 Q115 94 66 84 Z" fill="#3a2a2a" stroke="${INK}" stroke-width="2"/>` + line('M88 22 Q115 52 142 22', INK, 2, 'opacity=".45"') },
  newsboy: { w: 210, h: 110, d: 'M14 66 Q22 16 105 14 Q190 16 196 60 Q192 80 105 80 Q22 80 14 66 Z', extra: `<path d="M50 72 Q105 64 160 72 Q150 98 105 100 Q60 98 50 72 Z" fill="#000" opacity=".22" stroke="${INK}" stroke-width="3"/><circle cx="105" cy="16" r="6" fill="#000" opacity=".3"/>` + line('M105 16 L60 70 M105 16 L105 72 M105 16 L150 70 M105 16 L30 52 M105 16 L180 52', INK, 1.4, 'opacity=".35"') },
  snapback: { w: 210, h: 120, d: 'M30 92 Q30 10 110 10 Q180 12 182 92 Z', extra: `<path d="M140 86 L210 86 L210 100 L132 100 Z" fill="#000" opacity=".3" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` + `<rect x="80" y="40" width="54" height="30" rx="4" fill="#fff" opacity=".85" stroke="${INK}" stroke-width="2"/><path d="M90 56 h34" stroke="${INK}" stroke-width="4"/>` + line('M106 12 L106 40', INK, 1.6, 'opacity=".5"') },
  visor: { w: 210, h: 100, d: 'M20 40 Q105 14 190 40 L190 56 Q105 30 20 56 Z', extra: `<path d="M44 52 Q105 30 166 52 Q156 92 105 94 Q54 92 44 52 Z" fill="#000" opacity=".2" stroke="${INK}" stroke-width="3"/>` },
  headwrap: { w: 220, h: 150, d: 'M26 126 Q10 34 110 22 Q210 34 194 126 Q150 104 110 106 Q70 104 26 126 Z', extra: `<path d="M92 26 Q110 -4 128 26 Q146 50 110 56 Q74 50 92 26 Z" stroke="${INK}" stroke-width="3" fill="#000" fill-opacity=".14"/>` + line('M40 80 Q110 50 180 80 M34 104 Q110 76 186 104', INK, 2, 'opacity=".35"') },
  crown: { w: 200, h: 130, d: 'M20 120 L14 30 L56 74 L100 10 L144 74 L186 30 L180 120 Z', extra: `<rect x="18" y="100" width="164" height="22" fill="#000" opacity=".12" stroke="${INK}" stroke-width="2.5"/>` + `<circle cx="100" cy="111" r="8" fill="#d23a3a" stroke="${INK}" stroke-width="2"/><circle cx="56" cy="111" r="6" fill="#3f6fd8" stroke="${INK}" stroke-width="2"/><circle cx="144" cy="111" r="6" fill="#2fa77a" stroke="${INK}" stroke-width="2"/>` + `<circle cx="14" cy="28" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="100" cy="8" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="186" cy="28" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>` },
  halo: { w: 200, h: 80, d: 'M100 14 C150 14 190 26 190 40 C190 54 150 66 100 66 C50 66 10 54 10 40 C10 26 50 14 100 14 Z M100 28 C64 28 34 34 34 40 C34 46 64 52 100 52 C136 52 166 46 166 40 C166 34 136 28 100 28 Z', extra: '' },
  tights: { w: 140, h: 220, d: 'M14 4 L126 4 L124 40 L114 214 L80 214 L72 62 L68 62 L60 214 L26 214 L16 40 Z', extra: line('M14 18 L126 18', INK, 2) },
  fishnets: { w: 140, h: 220, d: 'M14 4 L126 4 L124 40 L114 214 L80 214 L72 62 L68 62 L60 214 L26 214 L16 40 Z', extra: line('M14 18 L126 18', INK, 2) },
  kneesocks: { w: 150, h: 190, d: 'M18 4 L60 4 L60 150 Q62 178 40 182 L6 182 Q2 160 18 152 Z M90 4 L132 4 L132 152 Q148 160 144 182 L110 182 Q88 178 90 150 Z', extra: line('M18 20 L60 20 M90 20 L132 20', '#ffffff', 5) },
  legwarmers: { w: 160, h: 190, d: 'M10 10 Q38 0 66 10 L70 178 Q38 188 6 178 Z M94 10 Q122 0 150 10 L154 178 Q122 188 90 178 Z', extra: line('M12 50 Q38 58 66 50 M10 94 Q38 102 68 94 M8 138 Q38 146 70 138 M96 50 Q122 58 150 50 M94 94 Q122 102 152 94 M92 138 Q122 146 154 138', INK, 1.6, 'opacity=".45"') },
  belt: { w: 230, h: 80, d: 'M6 28 L224 28 L224 54 L6 54 Z', extra: '' },
  chainbelt: { w: 230, h: 120, d: '', extra: '' },
  halter: { w: 170, h: 176, d: 'M64 6 L106 6 L156 84 L160 172 L10 172 L14 84 Z', extra: line('M64 6 L58 1 M106 6 L112 1', INK, 3) + line('M14 84 Q85 96 156 84', INK, 1.5, 'opacity=".35"') },
  maryjanes: { w: 210, h: 100, d: 'M8 66 Q20 40 70 44 Q140 50 192 66 Q200 78 188 86 L20 86 Q6 82 8 66 Z', extra: `<path d="M8 82 L194 82 L190 94 L14 94 Z" fill="#1b1b1f"/>` + line('M60 48 L112 44', INK, 7) + `<circle cx="112" cy="45" r="5" fill="#e9c46a" stroke="${INK}" stroke-width="2"/>` },
  platformflops: { w: 210, h: 110, d: 'M8 66 Q8 54 22 54 L188 54 Q204 54 204 66 L204 98 L8 98 Z', extra: `<path d="M8 74 L204 74" stroke="${INK}" stroke-width="2" opacity=".4"/>` + line('M60 56 L106 28 L150 56', '#ffffff', 7) + line('M60 56 L106 28 L150 56', INK, 1.5) },
  sweatervest: { w: 160, h: 180, d: 'M40 4 L62 4 L80 56 L98 4 L120 4 L126 40 Q140 60 140 80 L140 176 L20 176 L20 80 Q20 60 34 40 Z', extra: line('M20 160 L140 160', INK, 2) + line('M62 4 L80 56 L98 4', INK, 4, 'opacity=".35"') },
  cardi: { w: 200, h: 214, d: 'M60 10 L80 4 L100 44 L120 4 L140 10 L172 30 L198 176 L172 184 L150 88 L150 210 L50 210 L50 88 L28 184 L2 176 L28 30 Z', extra: line('M100 44 L100 210', INK, 2.5) + [70, 102, 134, 166].map((y) => `<circle cx="108" cy="${y}" r="4" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`).join('') + line('M50 196 L150 196 M4 166 L26 172 M196 166 L174 172', INK, 1.6, 'opacity=".4"') },
  wireglasses: { w: 210, h: 80, d: '', extra: '' },
  catears: { w: 210, h: 110, d: 'M20 100 L28 10 L92 70 Z M190 100 L182 10 L118 70 Z', extra: `<path d="M34 84 L38 34 L74 70 Z M176 84 L172 34 L136 70 Z" fill="#ffb3d1"/>` + line('M20 100 Q105 70 190 100', INK, 6) },
};

// eyewear thumbnails (the character draws its own in Chibi.jsx); lens = tint colour
const EYEWEAR = {
  cateye: (c, lens = 'rgba(60,40,80,.2)') => [[52, -1], [158, 1]].map(([x, m]) => `<path d="M${x - 40 * m} 34 Q${x - 14 * m} 20 ${x + 34 * m} 18 L${x + 50 * m} 8 Q${x + 44 * m} 70 ${x + 4 * m} 78 Q${x - 34 * m} 78 ${x - 40 * m} 34 Z" fill="${lens}" stroke="${c}" stroke-width="9" stroke-linejoin="round"/>`).join('') + `<path d="M92 38 Q105 28 118 38" fill="none" stroke="${c}" stroke-width="7"/>`,
  squareframes: (c, lens = 'rgba(60,40,80,.16)') => `<rect x="14" y="14" width="78" height="60" rx="6" fill="${lens}" stroke="${c}" stroke-width="11"/><rect x="118" y="14" width="78" height="60" rx="6" fill="${lens}" stroke="${c}" stroke-width="11"/><path d="M92 36 L118 36" stroke="${c}" stroke-width="9"/>`,
  ovalframes: (c, lens = 'rgba(60,40,80,.14)') => `<ellipse cx="54" cy="45" rx="40" ry="26" fill="${lens}" stroke="${c}" stroke-width="5"/><ellipse cx="156" cy="45" rx="40" ry="26" fill="${lens}" stroke="${c}" stroke-width="5"/><path d="M94 42 Q105 34 116 42" fill="none" stroke="${c}" stroke-width="5"/>`,
  shield: (c, lens) => `<path d="M6 34 Q105 -6 204 34 Q200 80 158 80 Q122 80 105 60 Q88 80 52 80 Q10 80 6 34 Z" fill="${lens || c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M28 32 Q105 6 182 32" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/>`,
  aviator: (c, lens = '#3a2a4a') => [54, 156].map((x) => `<path d="M${x - 44} 12 L${x + 44} 12 Q${x + 46} 80 ${x} 82 Q${x - 46} 80 ${x - 44} 12 Z" fill="${lens}" opacity=".9" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`).join('') + `<path d="M98 18 Q105 12 112 18 M98 8 L112 8" fill="none" stroke="${c}" stroke-width="5"/><path d="M24 30 L46 24" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>`,
};

function draw(spec) {
  const { shape, color, pattern, c2 = '#ffffff', c3 = '#1b1b1f', graphic, number } = spec;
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
  if (shape === 'pearls') {
    const beads = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      beads.push(`<circle cx="${20 + t * 140}" cy="${16 + Math.sin(t * Math.PI) * 110}" r="9" fill="#fffaf0" stroke="#b8a98a" stroke-width="2"/><circle cx="${17 + t * 140}" cy="${13 + Math.sin(t * Math.PI) * 110}" r="3" fill="#fff"/>`);
    }
    return svg(180, 160, beads.join(''));
  }
  if (shape === 'costume') return costumeCard(spec.costume);
  if (PROPS[shape]) return propThumb(shape, color, c2);
  if (shape === 'chainbelt') {
    const links = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20; const x = 14 + t * 202; const y = 24 + Math.sin(t * Math.PI) * 50; links.push(`<ellipse cx="${x}" cy="${y}" rx="7" ry="4.5" fill="none" stroke="${color}" stroke-width="4" transform="rotate(${(t - 0.5) * 70} ${x} ${y})"/>`); }
    return svg(230, 120, links.join('') + `<path d="M160 70 L164 106" stroke="${color}" stroke-width="4" stroke-dasharray="5 3"/><circle cx="165" cy="110" r="7" fill="${color}" stroke="${INK}" stroke-width="2.5"/>`);
  }
  if (EYEWEAR[shape]) return svg(210, 90, EYEWEAR[shape](color, spec.c3));
  if (shape === 'wireglasses') {
    return svg(210, 80, `<circle cx="62" cy="42" r="30" fill="rgba(200,230,255,.25)" stroke="${color}" stroke-width="5"/><circle cx="148" cy="42" r="30" fill="rgba(200,230,255,.25)" stroke="${color}" stroke-width="5"/><path d="M92 38 Q105 28 118 38 M32 36 L4 28 M178 36 L206 28" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`);
  }
  if (JEWEL[shape]) return svg(160, 160, JEWEL[shape](color, c2));
  if (shape === 'stethoscope') {
    return svg(180, 180, `<path d="M40 10 Q40 110 90 112 Q140 110 140 10" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"/><path d="M90 112 Q92 150 120 152" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"/><circle cx="132" cy="152" r="18" fill="#c9ced8" stroke="${INK}" stroke-width="3"/><circle cx="132" cy="152" r="8" fill="#9aa1ae"/><circle cx="40" cy="10" r="7" fill="#c9ced8" stroke="${INK}" stroke-width="2"/><circle cx="140" cy="10" r="7" fill="#c9ced8" stroke="${INK}" stroke-width="2"/>`);
  }
  if (shape === 'lanyard') {
    return svg(160, 200, `<path d="M30 4 L80 110 L130 4" fill="none" stroke="${color}" stroke-width="12" stroke-linejoin="round"/><rect x="50" y="110" width="60" height="84" rx="6" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="50" y="110" width="60" height="18" rx="6" fill="${color}"/><circle cx="80" cy="152" r="14" fill="#c9b6ff" stroke="${INK}" stroke-width="2"/><path d="M62 180 L98 180" stroke="${INK}" stroke-width="3"/>`);
  }
  let body = part(S.d, fill) + (S.extra || '');
  if (graphic === 'napoleon') body += `<path d="M84 6 L105 30 L126 6" fill="none" stroke="#e9c46a" stroke-width="4"/>` + [56, 82, 108, 134].map((y) => `<circle cx="88" cy="${y}" r="4.5" fill="#e9c46a" stroke="${INK}" stroke-width="1.5"/><circle cx="122" cy="${y}" r="4.5" fill="#e9c46a" stroke="${INK}" stroke-width="1.5"/>`).join('') + line('M30 170 L8 166 M180 170 L202 166', '#e9c46a', 5);
  if (graphic === 'sailor') body += `<path d="M64 8 L100 58 L136 8 L164 26 L152 52 L118 48 L100 70 L82 48 L48 52 L36 26 Z" fill="${c2}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M44 34 L80 42 M156 34 L120 42" stroke="#fff" stroke-width="3"/><path d="M90 56 L110 56 L116 84 L100 74 L84 84 Z" fill="${c3}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (graphic === 'code') body += `<text x="100" y="${S.h > 150 ? 110 : 84}" text-anchor="middle" font-family="Courier New, monospace" font-weight="900" font-size="34" fill="${c2}" stroke="${INK}" stroke-width="1">&lt;/&gt;</text>`;
  // sign-out day tee: friends' signatures and doodles all over it
  if (graphic === 'signout') body += `<g fill="none" stroke-width="2.2" stroke-linecap="round">` + [['M50 60 q8 -10 14 0 t14 0 t14 0', '#3f6fd8'], ['M118 50 q6 8 12 0 q6 -8 12 0 q4 6 10 2', '#e2508e'], ['M60 110 l10 -12 l6 12 l8 -10 l6 10', '#1f8a4c'], ['M112 104 c10 -14 26 -6 18 6 c-8 10 -22 2 -12 -6', '#d23a3a'], ['M58 150 q20 -8 40 0', '#8a6cf0'], ['M116 146 h30 M120 154 h22', '#ffad4a'], ['M84 82 l4 8 l9 1 l-7 6 l2 9 l-8 -5 l-8 5 l2 -9 l-7 -6 l9 -1 z', '#e9c46a']].map(([d, c]) => `<path d="${d}" stroke="${c}"/>`).join('') + `<text x="104" y="186" font-size="13" font-family="sans-serif" font-weight="700" fill="#35263a" text-anchor="middle" stroke="none">SO&apos;27</text></g>`;
  if (graphic === 'dumbbell') body += `<g transform="translate(100 ${S.h > 150 ? 100 : 76})" stroke="${INK}" stroke-width="2.5"><path d="M-22 0 H22" stroke="${c2}" stroke-width="5"/><rect x="-32" y="-12" width="10" height="24" rx="2" fill="${c2}"/><rect x="22" y="-12" width="10" height="24" rx="2" fill="${c2}"/></g>`;
  if (graphic === 'bigbow') body += `<g transform="translate(${S.w / 2} 46)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M0 0 L-34 -18 Q-40 0 -34 18 Z M0 0 L34 -18 Q40 0 34 18 Z" fill="${c2}"/><path d="M-4 4 L-14 40 L-4 34 Z M4 4 L14 40 L4 34 Z" fill="${c2}"/><circle r="8" fill="${c3}"/></g>`;
  if (graphic === 'gakuran') body += `<path d="M84 4 L126 4 L124 22 L86 22 Z" fill="${color}" stroke="${INK}" stroke-width="2.5"/>` + [52, 84, 116, 148].map((y) => `<circle cx="105" cy="${y}" r="5" fill="#e9c46a" stroke="${INK}" stroke-width="1.5"/>`).join('');
  if (graphic === 'collar') body += `<path d="M74 6 Q70 30 98 28 L100 16 Z M126 6 Q130 30 102 28 L100 16 Z" fill="#ffffff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (graphic === 'chestnum') body += `<text x="100" y="${S.h > 150 ? 112 : 84}" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="30" fill="${c2}" stroke="${INK}" stroke-width="1.5">${number || '01'}</text>`;
  if (graphic === 'crest') body += `<path d="M126 70 L146 70 L146 86 Q136 98 126 86 Z" fill="${c2}" stroke="${INK}" stroke-width="2"/><path d="M130 78 L142 78" stroke="${INK}" stroke-width="2"/>`;
  if (graphic === 'patches') body += `<circle cx="70" cy="90" r="13" fill="${c2}" stroke="${INK}" stroke-width="2"/><path d="M64 90 L76 90 M70 84 L70 96" stroke="${INK}" stroke-width="2"/><rect x="118" y="80" width="28" height="18" rx="3" fill="${c3 || '#d23a3a'}" stroke="${INK}" stroke-width="2"/><path d="M124 89 L140 89" stroke="#fff" stroke-width="2"/>`;
  if (graphic === 'star') body += `<path d="M100 76 L109 100 L134 100 L114 115 L121 140 L100 125 L79 140 L86 115 L66 100 L91 100 Z" fill="${c2}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (graphic === 'butterfly') body += `<g transform="translate(100 ${S.h > 150 ? 100 : 72})" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M0 0 C-10 -24 -36 -22 -30 -2 C-26 8 -10 6 0 0 Z M0 0 C10 -24 36 -22 30 -2 C26 8 10 6 0 0 Z" fill="${c2}"/><path d="M0 0 C-8 14 -26 20 -22 8 C-20 2 -8 2 0 0 Z M0 0 C8 14 26 20 22 8 C20 2 8 2 0 0 Z" fill="${c3}"/><path d="M0 -10 L0 12" stroke-width="3.5"/></g>`;
  if (graphic === 'epaulets') body += `<rect x="58" y="14" width="26" height="10" rx="2" fill="#1b1b1f"/><rect x="116" y="14" width="26" height="10" rx="2" fill="#1b1b1f"/>` + line('M62 19 L80 19 M120 19 L138 19', '#e9c46a', 2.5) + `<rect x="58" y="44" width="22" height="6" fill="#e9c46a"/>`;
  if (shape === 'belt') body += spec.buckle === 'butterfly'
    ? `<g transform="translate(115 41) scale(1.9)" fill="${c2}" stroke="${INK}" stroke-width="1.3"><path d="M0 0 C-3 -8 -10 -7 -9 -1 C-9 3 -4 5 0 0 Z M0 0 C3 -8 10 -7 9 -1 C9 3 4 5 0 0 Z"/></g>`
    : spec.buckle === 'oval'
      ? `<ellipse cx="115" cy="41" rx="24" ry="19" fill="${c2}" stroke="${INK}" stroke-width="2.5"/><ellipse cx="115" cy="41" rx="15" ry="11" fill="none" stroke="${INK}" stroke-width="1.6"/><path d="M106 41 h18 M115 34 v14" stroke="${INK}" stroke-width="1.4"/>`
    : spec.buckle === 'gem'
      ? `<rect x="96" y="22" width="38" height="38" rx="8" fill="${c2}" stroke="${INK}" stroke-width="2.5"/>` + [[108, 33], [122, 33], [108, 49], [122, 49], [115, 41]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 4 ? 5 : 3.4}" fill="${spec.c3 || '#aeefff'}" stroke="${INK}" stroke-width="1.2"/>`).join('')
    : spec.buckle === 'star'
      ? `<path d="M115 20 L121 34 L136 35 L125 45 L129 60 L115 52 L101 60 L105 45 L94 35 L109 34 Z" fill="${c2}" stroke="${INK}" stroke-width="2.5"/>`
      : `<rect x="98" y="20" width="34" height="42" rx="6" fill="none" stroke="${c2}" stroke-width="7"/><rect x="98" y="20" width="34" height="42" rx="6" fill="none" stroke="${INK}" stroke-width="1.5"/>` + (spec.buckle === 'studs' ? [24, 46, 68, 162, 184, 206].map((x) => `<circle cx="${x}" cy="41" r="5" fill="${c2}" stroke="${INK}" stroke-width="1.5"/>`).join('') : '');
  if (graphic === 'pocket') body += `<path d="M60 74 L84 74 L84 96 Q72 102 60 96 Z" fill="none" stroke="${INK}" stroke-width="2"/>`;
  if (graphic === 'heart') body += `<path d="M100 132 C70 112 66 92 80 84 C90 78 98 84 100 92 C102 84 110 78 120 84 C134 92 130 112 100 132Z" fill="${c2}" stroke="${INK}" stroke-width="2.5"/>`;
  if (graphic === 'sleeves') body += line('M8 52 L28 62 M192 52 L172 62', c2, 8) + line('M60 10 L80 4 Q100 22 120 4 L140 10', c2, 6);
  if (graphic === 'smiley') body += `<circle cx="100" cy="104" r="30" fill="${c2}" stroke="${INK}" stroke-width="2.5"/><circle cx="90" cy="96" r="3.6" fill="${INK}"/><circle cx="110" cy="96" r="3.6" fill="${INK}"/><path d="M84 110 Q100 128 116 110" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  if (graphic === 'skull') body += `<path d="M100 74 C78 74 72 92 74 106 C76 116 84 118 84 126 L116 126 C116 118 124 116 126 106 C128 92 122 74 100 74 Z" fill="${c2}" stroke="${INK}" stroke-width="2.5"/><circle cx="90" cy="102" r="6" fill="${INK}"/><circle cx="110" cy="102" r="6" fill="${INK}"/><path d="M100 110 l-3 6 h6 z M90 126 v6 M100 126 v6 M110 126 v6" fill="${INK}" stroke="${INK}" stroke-width="2"/>`;
  if (graphic === 'satinlapel') body += `<path d="M84 6 L74 54 L96 60 L105 70 Z M126 6 L136 54 L114 60 L105 70 Z" fill="#000" opacity=".55" stroke="${INK}" stroke-width="2.5"/>`;
  if (graphic === 'buttons6') body += [100, 128, 156].map((y) => `<circle cx="92" cy="${y}" r="3.6" fill="#e9c46a" stroke="${INK}" stroke-width="1.4"/><circle cx="118" cy="${y}" r="3.6" fill="#e9c46a" stroke="${INK}" stroke-width="1.4"/>`).join('');
  if (number) body += `<text x="100" y="128" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="56" fill="${c2}" stroke="${INK}" stroke-width="2.5">${number}</text>`;
  if (graphic === 'varsity') body += `<path d="M28 34 L4 180 L30 188 L52 96 Z M182 34 L206 180 L180 188 L158 96 Z" fill="${c2}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><text x="74" y="98" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="40" fill="${c2}" stroke="${INK}" stroke-width="2">D</text>`;
  return svg(S.w, S.h, body, defs);
}


// Costume thumbnail: a little costume "box art".
const COSTUME_ART = {
  hero: (c) => `<path d="M40 50 Q100 40 160 50 L190 230 Q100 246 10 230 Z" fill="${c.c3 || c.c2}" stroke="${INK}" stroke-width="3"/>` + suit(c) + emblem(c.emblem || 'star', c.c2),
  speedster: (c) => suit(c) + emblem('bolt', c.c2),
  armor: (c) => suit(c) + `<circle cx="100" cy="90" r="16" fill="${c.c2}" stroke="${INK}" stroke-width="3"/><path d="M70 70 L130 70 M66 120 L134 120" stroke="#000" stroke-opacity=".3" stroke-width="3"/>`,
  ninja: (c) => suit(c) + `<rect x="58" y="130" width="84" height="12" fill="${c.c2}"/>`,
  clown: (c) => suit(c) + `<g fill="${c.c2}"><circle cx="80" cy="100" r="8"/><circle cx="120" cy="130" r="8"/><circle cx="96" cy="160" r="8"/></g><g fill="#fff" stroke="${INK}" stroke-width="2.5">${[60, 80, 100, 120, 140].map((x) => `<circle cx="${x}" cy="56" r="12"/>`).join('')}</g>`,
  vampire: (c) => `<path d="M40 50 Q100 40 160 50 L190 230 Q100 246 10 230 Z" fill="#1b1b1f" stroke="${INK}" stroke-width="3"/><path d="M52 56 Q100 48 148 56 L172 220 Q100 234 28 220 Z" fill="${c.c2}"/>` + suit(c) + `<path d="M60 52 L36 14 L80 46 Z M140 52 L164 14 L120 46 Z" fill="#1b1b1f" stroke="${INK}" stroke-width="3"/>`,
  ghost: (c) => `<path d="M100 20 C40 20 34 90 36 150 C38 200 34 226 28 244 Q46 232 60 246 Q76 232 92 246 Q108 232 124 246 Q140 232 156 246 Q166 232 172 244 C166 226 162 200 164 150 C166 90 160 20 100 20 Z" fill="#fff" stroke="${INK}" stroke-width="3"/><ellipse cx="80" cy="96" rx="10" ry="15" fill="#1b1b1f"/><ellipse cx="120" cy="96" rx="10" ry="15" fill="#1b1b1f"/><ellipse cx="100" cy="128" rx="8" ry="10" fill="#1b1b1f"/>`,
  skeleton: (c) => suit(c) + `<g stroke="#f5f5f2" stroke-width="7" stroke-linecap="round" fill="none"><path d="M100 60 L100 150"/><path d="M70 80 Q100 90 130 80 M70 100 Q100 110 130 100 M70 120 Q100 130 130 120"/><path d="M84 160 L80 230 M116 160 L120 230"/></g>`,
  zombie: (c) => suit(c) + `<path d="M50 150 L60 166 L74 150 L88 170 L100 150 L114 168 L128 150 L142 166 L150 150 L150 170 L50 170Z" fill="#9cbf7a"/>`,
  mummy: (c) => suit(c) + `<g stroke="#b8a98a" stroke-width="3">${[60, 85, 110, 135, 160, 185, 210].map((y) => `<path d="M50 ${y} L150 ${y - 14}"/>`).join('')}</g>`,
  witch: (c) => `<path d="M60 70 L140 70 L176 236 L24 236 Z" fill="${c.c1}" stroke="${INK}" stroke-width="3"/><ellipse cx="100" cy="64" rx="80" ry="14" fill="${c.c1}" stroke="${INK}" stroke-width="3"/><path d="M60 62 Q84 30 100 -6 Q116 30 140 62 Z" fill="${c.c1}" stroke="${INK}" stroke-width="3"/><rect x="62" y="52" width="76" height="9" fill="${c.c2}"/>`,
  devil: (c) => suit(c) + `<path d="M64 40 Q52 6 66 -4 Q74 22 86 34Z M136 40 Q148 6 134 -4 Q126 22 114 34Z" fill="${c.c1}" stroke="${INK}" stroke-width="3"/><path d="M140 200 Q190 210 180 160 L196 150" fill="none" stroke="${c.c1}" stroke-width="6"/>`,
  angel: (c) => `<path d="M60 90 Q0 50 -4 120 Q30 140 60 130Z M140 90 Q200 50 204 120 Q170 140 140 130Z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M60 60 L140 60 L170 236 L30 236 Z" fill="#fff" stroke="${INK}" stroke-width="3"/><ellipse cx="100" cy="24" rx="36" ry="9" fill="none" stroke="${c.c2}" stroke-width="7"/>`,
  pumpkin: (c) => `<ellipse cx="100" cy="128" rx="92" ry="84" fill="${c.c1}" stroke="${INK}" stroke-width="3"/><path d="M66 120 L84 98 L102 120Z M98 120 L116 98 L134 120Z M56 150 L72 166 L88 150 L104 170 L120 150 L136 166 L148 150 Q130 190 100 190 Q70 190 56 150Z" fill="#ffd34d"/><path d="M96 46 Q98 24 112 18" stroke="#2fa77a" stroke-width="8" fill="none"/>`,
  astronaut: (c) => suit(c) + `<circle cx="100" cy="40" r="38" fill="rgba(180,230,255,.6)" stroke="${INK}" stroke-width="3"/><rect x="80" y="90" width="40" height="28" rx="4" fill="#dcdce4" stroke="${INK}" stroke-width="2.5"/>`,
  werewolf: (c) => suit(c) + `<path d="M50 40 L44 0 L78 28Z M150 40 L156 0 L122 28Z" fill="${c.c1}" stroke="${INK}" stroke-width="3"/>`,
};
function suit(c) {
  return `<path d="M60 50 L80 44 Q100 58 120 44 L140 50 L176 70 L160 140 L146 120 L146 236 L108 236 L100 160 L92 236 L54 236 L54 120 L40 140 L24 70 Z" fill="${c.c1}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M60 50 L80 44 Q100 58 120 44 L140 50 L176 70 L160 140 L146 120 L146 236 L108 236 L100 160 L92 236 L54 236 L54 120 L40 140 L24 70 Z" fill="url(#sh)"/><rect x="54" y="214" width="38" height="22" fill="${c.c2}"/><rect x="108" y="214" width="38" height="22" fill="${c.c2}"/>`;
}
function emblem(kind, c) {
  const P = { star: 'M0 -20 L6 -6 L20 -6 L9 3 L13 18 L0 9 L-13 18 L-9 3 L-20 -6 L-6 -6Z', bolt: 'M5 -22 L-12 3 L-2 3 L-6 22 L12 -4 L2 -4Z', heart: 'M0 16 C-20 4 -20 -14 -8 -15 C-3 -15 0 -11 0 -8 C0 -11 3 -15 8 -15 C20 -14 20 4 0 16Z', moon: 'M6 -18 A18 18 0 1 0 6 18 A13 13 0 1 1 6 -18Z', diamond: 'M0 -20 L16 0 L0 20 L-16 0Z' };
  return `<circle cx="100" cy="100" r="26" fill="${c}" opacity=".25"/><path transform="translate(100 100)" d="${P[kind] || P.star}" fill="${c}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
}
function costumeCard(c) {
  const art = (COSTUME_ART[c.type] || COSTUME_ART.hero)(c);
  return svg(200, 250, art);
}

// Jewelry flat-lays (c = metal, g = stone colour).
const gem = (x, y, r, g) => `<path d="M${x} ${y - r} L${x + r} ${y} L${x} ${y + r} L${x - r} ${y} Z" fill="${g}" stroke="${INK}" stroke-width="1.8"/><path d="M${x - r * 0.4} ${y - r * 0.3} L${x} ${y - r * 0.7}" stroke="#fff" stroke-width="1.6" opacity=".8"/>`;
const JEWEL = {
  hoops: (c) => `<circle cx="50" cy="84" r="34" fill="none" stroke="${INK}" stroke-width="10"/><circle cx="50" cy="84" r="34" fill="none" stroke="${c}" stroke-width="6"/><circle cx="112" cy="84" r="34" fill="none" stroke="${INK}" stroke-width="10"/><circle cx="112" cy="84" r="34" fill="none" stroke="${c}" stroke-width="6"/>`,
  studs: (c, g) => gem(50, 80, 18, g) + gem(110, 80, 18, g) + `<circle cx="50" cy="80" r="22" fill="none" stroke="${c}" stroke-width="3"/><circle cx="110" cy="80" r="22" fill="none" stroke="${c}" stroke-width="3"/>`,
  drops: (c, g) => [50, 110].map((x) => `<circle cx="${x}" cy="24" r="7" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M${x} 30 L${x} 84" stroke="${c}" stroke-width="3"/><path d="M${x} 84 C${x - 18} 108 ${x - 14} 136 ${x} 136 C${x + 14} 136 ${x + 18} 108 ${x} 84 Z" fill="${g}" stroke="${INK}" stroke-width="2.5"/>`).join(''),
  nosering: (c) => `<path d="M80 40 C40 40 40 120 80 120 C120 120 120 52 92 42" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M80 40 C40 40 40 120 80 120 C120 120 120 52 92 42" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`,
  grillz: (c, g) => `<path d="M14 60 Q80 40 146 60 L140 104 Q80 120 20 104 Z" fill="${c}" stroke="${INK}" stroke-width="3"/>` + [32, 56, 80, 104, 128].map((x) => `<path d="M${x} 56 L${x} 108" stroke="${INK}" stroke-width="2" opacity=".5"/>`).join('') + gem(44, 82, 7, g) + gem(116, 82, 7, g) + `<path d="M24 68 Q80 54 136 68" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>`,
  watch: (c, g) => `<rect x="62" y="6" width="36" height="148" rx="8" fill="${shade2(c)}" stroke="${INK}" stroke-width="3"/><circle cx="80" cy="80" r="34" fill="${c}" stroke="${INK}" stroke-width="3"/><circle cx="80" cy="80" r="25" fill="${g}" stroke="${INK}" stroke-width="2"/><path d="M80 80 L80 62 M80 80 L94 86" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` + [0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${80 + Math.cos((a * Math.PI) / 180) * 30}" cy="${80 + Math.sin((a * Math.PI) / 180) * 30}" r="2.6" fill="#fff"/>`).join(''),
  bracelet: (c, g) => `<ellipse cx="80" cy="80" rx="58" ry="30" fill="none" stroke="${INK}" stroke-width="12"/><ellipse cx="80" cy="80" rx="58" ry="30" fill="none" stroke="${c}" stroke-width="8"/>` + [[30, 70], [80, 50], [130, 70], [55, 106], [105, 106]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${g}" stroke="${INK}" stroke-width="2"/>`).join(''),
  rings: (c, g) => [[44, 96], [116, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${INK}" stroke-width="10"/><circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${c}" stroke-width="6"/>`).join('') + gem(44, 66, 13, g) + gem(116, 66, 13, g),
  cuban: (c) => {
    const links = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const x = 16 + t * 128;
      const y = 12 + Math.sin(t * Math.PI) * 120;
      links.push(`<rect x="${x - 9}" y="${y - 6}" width="18" height="12" rx="6" fill="${c}" stroke="${INK}" stroke-width="2" transform="rotate(${(t - 0.5) * 140} ${x} ${y})"/>`);
    }
    return links.join('');
  },
  cross: (c, g) => {
    const beads = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      beads.push(`<circle cx="${16 + t * 128}" cy="${8 + Math.sin(t * Math.PI) * 92}" r="2.6" fill="${c}"/>`);
    }
    return beads.join('') + `<path d="M74 98 h12 v14 h14 v12 h-14 v30 h-12 v-30 h-14 v-12 h14 z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>` + gem(80, 118, 4, g);
  },
  choker: (c, g) => `<path d="M14 50 Q80 96 146 50" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M14 50 Q80 96 146 50" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/>` + gem(80, 86, 12, g),
};
function shade2(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.round(v * 0.72));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('')}`;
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

  // ── luxe edit (designer-inspired, no logos) ──
  ['tweed-jacket', 'outerwear', 'jacket', '#f3c6d6', { pattern: 'tweed', c2: '#ffffff', c3: '#1b1b1f' }, ['luxe', 'formal'], 'tweed jacket'],
  ['black-tweed', 'outerwear', 'jacket', '#232228', { pattern: 'tweed', c2: '#f5f5f2', c3: '#e9c46a' }, ['luxe', 'formal'], 'black tweed jacket'],
  ['quilted-bag', 'bags', 'chainbag', '#1b1b1f', { pattern: 'quilted' }, ['luxe', 'going out'], 'quilted chain bag'],
  ['pink-quilted', 'bags', 'chainbag', '#ff9ec4', { pattern: 'quilted' }, ['luxe', 'soft'], 'pink quilted bag'],
  ['split-toe-boots', 'shoes', 'tabi', '#1b1b1f', {}, ['luxe', 'street'], 'split-toe boots'],
  ['white-split-toe', 'shoes', 'tabi', '#f2efe6', {}, ['luxe'], 'white split-toe boots'],
  ['horsebit-loafers', 'shoes', 'loafers', '#2b1d18', {}, ['luxe', 'formal'], 'horsebit loafers'],
  ['chunky-sneakers', 'shoes', 'chunky', '#b9b6c0', {}, ['luxe', 'street'], 'chunky dad sneakers'],
  ['leather-pants', 'bottoms', 'jeans', '#1d1c22', { pattern: 'satin' }, ['luxe', 'going out'], 'leather pants'],
  ['trench', 'outerwear', 'coat', '#c8a87a', {}, ['luxe', 'formal'], 'trench coat'],
  ['leopard-coat', 'outerwear', 'coat', '#d9a95c', { pattern: 'leopard', c2: '#7a4a2c', c3: '#1b1b1f' }, ['luxe', 'going out'], 'faux fur leopard coat'],
  ['black-puffer', 'outerwear', 'puffer', '#1d1c22', { pattern: 'satin' }, ['street', 'cozy'], 'black puffer'],
  ['silver-puffer', 'outerwear', 'puffer', '#c9ced8', { pattern: 'satin' }, ['y2k', 'street'], 'silver puffer'],
  ['baguette-bag', 'bags', 'baguette', '#8a6cf0', { pattern: 'satin' }, ['y2k', 'luxe'], 'baguette bag'],
  ['mini-backpack', 'bags', 'backpack', '#1b1b1f', {}, ['y2k', 'street'], 'mini backpack'],
  ['bucket-bag', 'bags', 'bucketbag', '#a5602f', {}, ['vintage'], 'bucket bag'],
  ['satin-corset', 'tops', 'corset', '#b5122c', { pattern: 'satin' }, ['going out', 'luxe'], 'satin corset'],
  ['zebra-corset', 'tops', 'corset', '#f5f5f2', { pattern: 'zebra', c2: '#1b1b1f' }, ['going out', 'y2k'], 'zebra corset'],
  ['leopard-skirt', 'bottoms', 'skirt', '#d9a95c', { pattern: 'leopard', c2: '#7a4a2c', c3: '#1b1b1f' }, ['going out'], 'leopard mini'],
  ['houndstooth-pants', 'bottoms', 'wide', '#f5f5f2', { pattern: 'houndstooth', c2: '#1b1b1f' }, ['luxe', 'formal'], 'houndstooth trousers'],
  ['pleated-mini', 'bottoms', 'pleated', '#c9ced8', {}, ['y2k', 'formal'], 'pleated mini'],
  ['wide-leg-jeans', 'bottoms', 'wide', '#4a6aa8', { pattern: 'denim' }, ['street', 'y2k'], 'wide-leg jeans'],

  // ── everyday cute ──
  ['crop-top', 'tops', 'crop', '#ffffff', { graphic: 'heart', c2: '#ff5c93' }, ['y2k', 'soft'], 'baby crop top'],
  ['tie-dye-tee', 'tops', 'tee', '#ff8fbf', { pattern: 'tiedye', c2: '#8fd3ff', c3: '#ffe066' }, ['y2k', 'casual'], 'tie-dye tee'],
  ['striped-shirt', 'tops', 'shirt', '#9cc7ea', { pattern: 'stripes', c2: '#ffffff' }, ['formal', 'casual'], 'striped button-up'],
  ['green-polo', 'tops', 'polo', '#2fa77a', {}, ['sporty', 'casual'], 'polo'],
  ['argyle-vest', 'tops', 'vest', '#efe4cc', { pattern: 'argyle', c2: '#8a6cf0', c3: '#1b1b1f' }, ['vintage', 'soft'], 'argyle vest'],
  ['track-jacket', 'outerwear', 'tracktop', '#7a1f35', {}, ['sporty', 'street'], 'track jacket'],
  ['track-pants', 'bottoms', 'trackpants', '#7a1f35', {}, ['sporty', 'street'], 'track pants'],
  ['jorts', 'bottoms', 'jorts', '#5a7bb5', { pattern: 'denim' }, ['street', 'casual'], 'baggy jorts'],
  ['gingham-dress', 'dresses', 'dress', '#ff8fbf', { pattern: 'gingham' }, ['soft', 'vintage'], 'gingham dress'],
  ['polka-dress', 'dresses', 'dress', '#1b1b1f', { pattern: 'polka', c2: '#ffffff' }, ['vintage', 'going out'], 'polka dot dress'],
  ['cowboy-boots', 'shoes', 'cowboy', '#8a5a34', {}, ['vintage', 'going out'], 'cowboy boots'],
  ['platform-boots', 'shoes', 'platform', '#1b1b1f', {}, ['y2k', 'street'], 'platform boots'],
  ['ballet-flats', 'shoes', 'flats', '#ffb3d1', {}, ['soft'], 'ballet flats'],
  ['slides', 'shoes', 'slides', '#1b1b1f', {}, ['cozy', 'sporty'], 'slides'],
  ['bucket-hat', 'accessories', 'bucket', '#efe4cc', {}, ['street', 'y2k'], 'bucket hat'],
  ['beret', 'accessories', 'beret', '#b5122c', {}, ['vintage', 'luxe'], 'beret'],
  ['headphones', 'accessories', 'headphones', '#f5f5f2', {}, ['street', 'cozy'], 'headphones'],
  ['hair-bow', 'accessories', 'bow', '#ff8fbf', {}, ['soft', 'y2k'], 'hair bow'],
  ['butterfly-clips', 'accessories', 'clips', '#c9b6ff', {}, ['y2k', 'soft'], 'butterfly clips'],
  ['silk-scarf', 'accessories', 'scarf', '#f2c94c', {}, ['luxe', 'vintage'], 'silk scarf'],
  ['pearl-strand', 'accessories', 'pearls', '#fffaf0', {}, ['luxe', 'soft'], 'pearl strand'],
  ['heart-shades', 'accessories', 'heartshades', '#ff5c93', {}, ['y2k', 'going out'], 'heart shades'],
  ['tiara', 'accessories', 'tiara', '#e9c46a', {}, ['y2k', 'going out'], 'tiara'],
  ['cat-ears', 'accessories', 'catears', '#1b1b1f', {}, ['y2k', 'soft'], 'cat ears'],

  // ── naija pack ──
  ['white-agbada', 'outerwear', 'agbada', '#f5f0e6', { pattern: 'asooke', c2: '#e9c46a', c3: '#c9b6ff' }, ['afro drip', 'formal'], 'white agbada'],
  ['royal-agbada', 'outerwear', 'agbada', '#2f3f8f', { pattern: 'asooke', c2: '#e9c46a', c3: '#8fd3ff' }, ['afro drip', 'formal'], 'royal blue agbada'],
  ['cream-kaftan', 'tops', 'kaftan', '#efe4cc', {}, ['afro drip', 'formal'], 'cream kaftan'],
  ['black-kaftan', 'tops', 'kaftan', '#1d1c22', {}, ['afro drip', 'formal'], 'black kaftan'],
  ['green-senator', 'tops', 'kaftan', '#1f8a4c', {}, ['afro drip', 'formal'], 'senator top'],
  ['dashiki', 'tops', 'tee', '#f2c94c', { pattern: 'dashiki', c2: '#d23a3a', c3: '#2fa77a' }, ['afro drip', 'casual'], 'dashiki'],
  ['kente-shirt', 'tops', 'shirt', '#f2c94c', { pattern: 'kente', c2: '#2fa77a', c3: '#d23a3a' }, ['afro drip', 'going out'], 'kente shirt'],
  ['adire-tee', 'tops', 'tee', '#1d3f8f', { pattern: 'adire', c2: '#bcd4ff' }, ['afro drip', 'casual'], 'adire tee'],
  ['buba', 'tops', 'tee', '#8a6cf0', { pattern: 'asooke', c2: '#e9c46a', c3: '#ffffff' }, ['afro drip', 'formal'], 'aso-oke buba'],
  ['iro', 'bottoms', 'maxi', '#8a6cf0', { pattern: 'asooke', c2: '#e9c46a', c3: '#ffffff' }, ['afro drip', 'formal'], 'iro wrap skirt'],
  ['ankara-maxi', 'bottoms', 'maxi', '#e0622c', { pattern: 'ankara', c2: '#1d4fa8', c3: '#f2c94c' }, ['afro drip'], 'ankara maxi skirt'],
  ['sokoto', 'bottoms', 'jeans', '#efe4cc', {}, ['afro drip', 'formal'], 'sokoto trousers'],
  ['kente-gown', 'dresses', 'gown', '#f2c94c', { pattern: 'kente', c2: '#2fa77a', c3: '#d23a3a' }, ['afro drip', 'formal'], 'kente gown'],
  ['adire-gown', 'dresses', 'gown', '#1d3f8f', { pattern: 'adire', c2: '#bcd4ff' }, ['afro drip', 'going out'], 'adire gown'],
  ['gold-gele', 'accessories', 'gele', '#e9c46a', { pattern: 'asooke', c2: '#fff4c2', c3: '#c99a5b' }, ['afro drip', 'formal'], 'gold gele'],
  ['pink-gele', 'accessories', 'gele', '#ff8fbf', { pattern: 'asooke', c2: '#ffe0ee', c3: '#e9c46a' }, ['afro drip', 'formal'], 'pink gele'],
  ['fila', 'accessories', 'fila', '#2f3f8f', { pattern: 'asooke', c2: '#e9c46a', c3: '#8fd3ff' }, ['afro drip'], 'fila cap'],

  // ── street ──
  ['black-hoodie', 'outerwear', 'hoodie', '#1d1c22', {}, ['street', 'cozy'], 'oversized black hoodie'],
  ['camo-hoodie', 'outerwear', 'hoodie', '#77763f', { pattern: 'camo', c2: '#4b5a2a', c3: '#a39a6a' }, ['street'], 'camo hoodie'],
  ['bball-jersey', 'tops', 'bballtank', '#7a1f35', { number: '23', c2: '#f2d64b' }, ['sporty', 'street'], 'basketball jersey'],
  ['away-jersey', 'tops', 'tee', '#f5f5f2', { graphic: 'sleeves', number: '9', c2: '#1f8a4c' }, ['sporty', 'afro drip'], 'away jersey'],
  ['denim-overalls', 'bottoms', 'overalls', '#5a7bb5', { pattern: 'denim' }, ['casual', 'y2k', 'cute'], 'denim overalls'],
  ['pink-overalls', 'bottoms', 'overalls', '#f6a5c0', {}, ['cute', 'y2k'], 'bubblegum overalls'],
  ['cord-overalls', 'bottoms', 'overalls', '#7a5136', { pattern: 'cord' }, ['grunge', 'vintage'], 'corduroy overalls'],
  ['bball-shorts', 'bottoms', 'jorts', '#7a1f35', {}, ['sporty'], 'basketball shorts'],
  ['cargo-shorts', 'bottoms', 'shorts', '#77763f', {}, ['street', 'casual'], 'cargo shorts'],
  ['grey-sweats', 'bottoms', 'jeans', '#9a9aa2', {}, ['cozy', 'sporty'], 'grey sweatpants'],
  ['white-hightops', 'shoes', 'hightop', '#f5f5f2', {}, ['street', 'casual'], 'white high-tops'],
  ['black-hightops', 'shoes', 'hightop', '#1d1c22', {}, ['street'], 'black high-tops'],
  ['balaclava', 'accessories', 'balaclava', '#1b1b1f', {}, ['street', 'cozy'], 'balaclava'],

  // ── y2k ──
  ['velour-jacket', 'outerwear', 'tracktop', '#ff8fbf', { pattern: 'velour' }, ['y2k', 'cozy'], 'pink velour jacket'],
  ['velour-pants', 'bottoms', 'trackpants', '#ff8fbf', { pattern: 'velour' }, ['y2k', 'cozy'], 'pink velour pants'],
  ['butterfly-top', 'tops', 'crop', '#8fd3ff', { graphic: 'butterfly', c2: '#ff8fbf', c3: '#c9b6ff' }, ['y2k', 'soft'], 'butterfly crop'],
  ['mini-cardigan', 'tops', 'cardigan', '#c9b6ff', {}, ['y2k', 'soft'], 'mini cardigan'],
  ['star-flares', 'bottoms', 'flares', '#22305a', { pattern: 'stars', c2: '#f2d64b' }, ['y2k'], 'star print flares'],
  ['fluffy-boots', 'shoes', 'fluffy', '#c8a87a', {}, ['cozy', 'y2k'], 'fluffy boots'],

  // ── formal ──
  ['black-blazer', 'outerwear', 'blazer', '#1d1c22', {}, ['formal', 'luxe'], 'black blazer'],
  ['cream-blazer', 'outerwear', 'blazer', '#efe4cc', {}, ['formal', 'luxe'], 'cream blazer'],
  ['white-shirt', 'tops', 'shirt', '#ffffff', {}, ['formal'], 'white shirt'],
  ['suit-trousers', 'bottoms', 'wide', '#1d1c22', {}, ['formal'], 'suit trousers'],
  ['red-tie', 'accessories', 'tie', '#b5122c', {}, ['formal'], 'tie'],
  ['red-gown', 'dresses', 'gown', '#b5122c', { pattern: 'satin' }, ['formal', 'going out'], 'red satin gown'],
  ['silver-gown', 'dresses', 'gown', '#c9ced8', { pattern: 'satin' }, ['formal', 'y2k'], 'silver gown'],

  // ── cozy ──
  ['cable-sweater', 'tops', 'longsleeve', '#efe4cc', { pattern: 'cable' }, ['cozy', 'vintage'], 'cable knit sweater'],
  ['green-sweater', 'tops', 'longsleeve', '#3f9a5a', { pattern: 'cable' }, ['cozy'], 'green knit sweater'],
  ['heart-pj-top', 'tops', 'shirt', '#ffd6e8', { pattern: 'hearts', c2: '#ff5c93' }, ['cozy', 'soft'], 'heart pj shirt'],
  ['heart-pj-pants', 'bottoms', 'jeans', '#ffd6e8', { pattern: 'hearts', c2: '#ff5c93' }, ['cozy', 'soft'], 'heart pj pants'],
  ['bunny-slippers', 'shoes', 'slippers', '#ffb3d1', {}, ['cozy', 'soft'], 'fluffy slippers'],
  ['raincoat', 'outerwear', 'coat', '#f2d64b', {}, ['casual'], 'yellow raincoat'],

  // ── career pack ──
  ['teal-scrubs-top', 'tops', 'tee', '#2d9c9c', { graphic: 'pocket' }, ['career'], 'scrubs top (teal)'],
  ['teal-scrubs-pants', 'bottoms', 'jeans', '#2d9c9c', {}, ['career'], 'scrubs pants (teal)'],
  ['navy-scrubs-top', 'tops', 'tee', '#22305a', { graphic: 'pocket' }, ['career'], 'scrubs top (navy)'],
  ['navy-scrubs-pants', 'bottoms', 'jeans', '#22305a', {}, ['career'], 'scrubs pants (navy)'],
  ['lab-coat', 'outerwear', 'coat', '#ffffff', {}, ['career', 'formal'], 'lab coat'],
  ['stethoscope', 'accessories', 'stethoscope', '#3a3a44', {}, ['career'], 'stethoscope'],
  ['chef-jacket', 'tops', 'chef', '#ffffff', {}, ['career'], 'chef jacket'],
  ['chef-pants', 'bottoms', 'jeans', '#f5f5f2', { pattern: 'houndstooth', c2: '#1b1b1f' }, ['career'], 'chef pants'],
  ['chef-hat', 'accessories', 'chefhat', '#ffffff', {}, ['career'], 'chef hat'],
  ['hi-vis-vest', 'outerwear', 'hivis', '#f08a32', {}, ['career'], 'hi-vis vest'],
  ['hard-hat', 'accessories', 'hardhat', '#f2d64b', {}, ['career'], 'hard hat'],
  ['work-boots', 'shoes', 'boots', '#a5602f', {}, ['career', 'street'], 'work boots'],
  ['pilot-shirt', 'tops', 'shirt', '#ffffff', { graphic: 'epaulets' }, ['career', 'formal'], 'pilot shirt'],
  ['pilot-cap', 'accessories', 'pilotcap', '#22305a', {}, ['career', 'formal'], 'pilot cap'],
  ['navy-trousers', 'bottoms', 'wide', '#22305a', {}, ['career', 'formal'], 'navy trousers'],
  ['coverall', 'dresses', 'jumpsuit', '#3f6fd8', {}, ['career'], 'mechanic coverall'],
  ['grad-gown', 'dresses', 'gown', '#1b1b1f', {}, ['career', 'formal'], 'graduation gown'],
  ['grad-cap', 'accessories', 'gradcap', '#1b1b1f', {}, ['career', 'formal'], 'graduation cap'],
  ['navy-blazer', 'outerwear', 'blazer', '#22305a', {}, ['career', 'formal'], 'navy suit blazer'],
  ['pencil-skirt', 'bottoms', 'skirt', '#6b6b75', {}, ['career', 'formal'], 'pencil skirt'],
  ['blouse', 'tops', 'shirt', '#f5e6ee', {}, ['career', 'formal'], 'blouse'],
  ['office-lanyard', 'accessories', 'lanyard', '#3f6fd8', {}, ['career'], 'work lanyard'],

  // ── formal ++ ──
  ['tux-jacket', 'outerwear', 'blazer', '#1b1b1f', { graphic: 'satinlapel' }, ['formal', 'luxe'], 'tuxedo jacket'],
  ['tux-trousers', 'bottoms', 'wide', '#1b1b1f', { pattern: 'satin' }, ['formal', 'luxe'], 'tuxedo trousers'],
  ['pinstripe-blazer', 'outerwear', 'blazer', '#22305a', { pattern: 'pinstripe', c2: '#e9e6f2' }, ['formal', 'career'], 'pinstripe blazer'],
  ['pinstripe-trousers', 'bottoms', 'wide', '#22305a', { pattern: 'pinstripe', c2: '#e9e6f2' }, ['formal', 'career'], 'pinstripe trousers'],
  ['grey-suit-trousers', 'bottoms', 'jeans', '#6b6b75', {}, ['formal', 'career'], 'grey suit trousers'],
  ['grey-waistcoat', 'outerwear', 'waistcoat', '#6b6b75', {}, ['formal', 'vintage'], 'grey waistcoat'],
  ['tweed-waistcoat', 'outerwear', 'waistcoat', '#8a6a4a', { pattern: 'tweed', c2: '#c8a87a', c3: '#3a2a2a' }, ['formal', 'vintage'], 'tweed waistcoat'],
  ['blue-shirt', 'tops', 'shirt', '#bcd4ff', {}, ['formal', 'career'], 'light blue shirt'],
  ['cream-turtleneck', 'tops', 'turtleneck', '#efe4cc', {}, ['formal', 'luxe', 'cozy'], 'cream turtleneck'],
  ['black-turtleneck', 'tops', 'turtleneck', '#1d1c22', {}, ['formal', 'luxe'], 'black turtleneck'],
  ['black-bowtie', 'accessories', 'bowtie', '#1b1b1f', {}, ['formal', 'luxe'], 'black bow tie'],
  ['velvet-bowtie', 'accessories', 'bowtie', '#8b0f24', { pattern: 'velour' }, ['formal', 'going out'], 'velvet bow tie'],
  ['navy-tie', 'accessories', 'tie', '#22305a', {}, ['formal', 'career'], 'navy tie'],
  ['stripe-tie', 'accessories', 'tie', '#1f5c3a', { pattern: 'stripes', c2: '#e9c46a' }, ['formal', 'vintage'], 'striped tie'],
  ['black-oxfords', 'shoes', 'oxford', '#1b1b1f', {}, ['formal', 'career'], 'black oxfords'],
  ['brown-oxfords', 'shoes', 'oxford', '#6b4226', {}, ['formal', 'vintage'], 'brown oxfords'],
  ['camel-coat', 'outerwear', 'coat', '#c8a87a', { graphic: 'buttons6' }, ['formal', 'luxe'], 'camel overcoat'],
  ['cocktail-dress', 'dresses', 'dress', '#1b1b1f', { pattern: 'satin' }, ['formal', 'going out'], 'little black dress'],
  ['emerald-gown', 'dresses', 'gown', '#1f7a52', { pattern: 'satin' }, ['formal', 'luxe'], 'emerald gown'],
  ['linen-trousers', 'bottoms', 'wide', '#efe4cc', {}, ['formal', 'luxe', 'casual'], 'linen trousers'],

  // ── streetwear ──
  ['black-bomber', 'outerwear', 'bomber', '#1d1c22', { pattern: 'satin' }, ['street', 'going out'], 'black bomber'],
  ['olive-bomber', 'outerwear', 'bomber', '#5a6b3a', {}, ['street', 'casual'], 'olive bomber'],
  ['flannel', 'tops', 'shirt', '#b5122c', { pattern: 'plaid', c2: '#1b1b1f', c3: '#f5f5f2' }, ['street', 'vintage', 'cozy'], 'flannel shirt'],
  ['hawaiian-shirt', 'tops', 'shirt', '#2d9c9c', { pattern: 'floral', c2: '#ffb3d1', c3: '#f2d64b' }, ['vintage', 'going out'], 'hawaiian shirt'],
  ['smiley-tee', 'tops', 'tee', '#1b1b1f', { graphic: 'smiley', c2: '#f2d64b' }, ['street', 'y2k'], 'smiley tee'],
  ['skull-tee', 'tops', 'tee', '#1b1b1f', { graphic: 'skull', c2: '#f5f5f2' }, ['street', 'going out'], 'skull tee'],
  ['flame-tee', 'tops', 'tee', '#1b1b1f', { pattern: 'flames', c2: '#f08a32', c3: '#f2d64b' }, ['street', 'y2k'], 'flame tee'],
  ['carpenter-pants', 'bottoms', 'cargo', '#c8a87a', {}, ['street', 'casual'], 'carpenter pants'],
  ['checker-sneakers', 'shoes', 'sneakers', '#f5f5f2', { pattern: 'checker', c2: '#1b1b1f' }, ['street', 'y2k'], 'checker sneakers'],
  ['neon-hoodie', 'outerwear', 'hoodie', '#b8f23a', {}, ['street', 'y2k'], 'neon hoodie'],

  // ── headwear ──
  ['brown-ushanka', 'accessories', 'ushanka', '#6b4226', { pattern: 'fur' }, ['cozy', 'vintage'], 'fur ushanka'],
  ['black-ushanka', 'accessories', 'ushanka', '#1d1c22', { pattern: 'fur' }, ['cozy', 'street'], 'black ushanka'],
  ['grey-fedora', 'accessories', 'fedora', '#6b6b75', {}, ['formal', 'vintage'], 'fedora'],
  ['top-hat', 'accessories', 'tophat', '#1b1b1f', {}, ['formal', 'luxe'], 'top hat'],
  ['cowboy-hat', 'accessories', 'cowboyhat', '#c8a87a', {}, ['vintage', 'going out'], 'cowboy hat'],
  ['newsboy-cap', 'accessories', 'newsboy', '#8a7a6a', { pattern: 'tweed', c2: '#c8a87a', c3: '#3a2a2a' }, ['vintage'], 'newsboy cap'],
  ['snapback', 'accessories', 'snapback', '#1b1b1f', {}, ['street', 'sporty'], 'snapback'],
  ['red-snapback', 'accessories', 'snapback', '#d23a3a', {}, ['street', 'sporty'], 'red snapback'],
  ['white-visor', 'accessories', 'visor', '#f5f5f2', {}, ['sporty', 'y2k'], 'visor'],
  ['ankara-headwrap', 'accessories', 'headwrap', '#e0622c', { pattern: 'ankara', c2: '#1d4fa8', c3: '#f2c94c' }, ['afro drip', 'soft'], 'ankara headwrap'],
  ['gold-crown', 'accessories', 'crown', '#e9c46a', {}, ['luxe', 'going out'], 'crown'],

  // ── jewelry ──
  ['gold-hoops', 'jewelry', 'hoops', '#e9c46a', {}, ['going out', 'afro drip'], 'gold hoops'],
  ['silver-hoops', 'jewelry', 'hoops', '#c9ced8', {}, ['street', 'going out'], 'silver hoops'],
  ['diamond-studs', 'jewelry', 'studs', '#e9e6f2', { c2: '#aeefff' }, ['luxe', 'formal'], 'diamond studs'],
  ['pearl-drops', 'jewelry', 'drops', '#e9c46a', { c2: '#fffaf0' }, ['soft', 'formal'], 'pearl drop earrings'],
  ['gold-nosering', 'jewelry', 'nosering', '#e9c46a', {}, ['afro drip', 'street'], 'nose ring'],
  ['gold-grillz', 'jewelry', 'grillz', '#e9c46a', { c2: '#aeefff' }, ['street', 'luxe'], 'gold grillz'],
  ['iced-watch', 'jewelry', 'watch', '#c9ced8', { c2: '#aeefff' }, ['luxe', 'street'], 'iced watch'],
  ['gold-watch', 'jewelry', 'watch', '#e9c46a', { c2: '#1d3f8f' }, ['luxe', 'career'], 'gold watch'],
  ['charm-bracelet', 'jewelry', 'bracelet', '#e9c46a', { c2: '#ff8fbf' }, ['soft', 'y2k'], 'charm bracelet'],
  ['gold-rings', 'jewelry', 'rings', '#e9c46a', { c2: '#d23a3a' }, ['luxe', 'going out'], 'stacked rings'],
  ['cuban-link', 'jewelry', 'cuban', '#e9c46a', {}, ['street', 'luxe'], 'gold cuban link'],
  ['silver-cuban', 'jewelry', 'cuban', '#c9ced8', {}, ['street', 'luxe'], 'silver cuban link'],
  ['cross-chain', 'jewelry', 'cross', '#c9ced8', { c2: '#aeefff' }, ['street', 'going out'], 'cross chain'],
  ['black-choker', 'jewelry', 'choker', '#1b1b1f', { c2: '#c9b6ff' }, ['y2k', 'going out'], 'choker'],

  // ── Mystery Box rares (only unlocked from the daily box) ──
  ['pixel-shades', 'accessories', 'glasses', '#1b1b1f', { rare: 'rare' }, ['y2k', 'street'], 'pixel shades'],
  ['galaxy-hoodie', 'outerwear', 'hoodie', '#2b1d5c', { pattern: 'galaxy', c2: '#8a6cf0', c3: '#ff8fbf', rare: 'rare' }, ['y2k', 'street'], 'galaxy hoodie'],
  ['holo-puffer', 'outerwear', 'puffer', '#e8d6ff', { pattern: 'holo', rare: 'rare' }, ['y2k', 'luxe'], 'holographic puffer'],
  ['flame-jeans', 'bottoms', 'jeans', '#1d1c22', { pattern: 'flames', c2: '#d23a3a', c3: '#f2d64b', rare: 'rare' }, ['street', 'y2k'], 'flame jeans'],
  ['snow-ushanka', 'accessories', 'ushanka', '#f5f5f2', { pattern: 'fur', rare: 'rare' }, ['cozy', 'luxe'], 'snow ushanka'],
  ['angel-halo', 'accessories', 'halo', '#f2d64b', { rare: 'rare' }, ['soft', 'y2k'], 'halo'],
  ['holo-sneakers', 'shoes', 'chunky', '#e8d6ff', { pattern: 'holo', rare: 'rare' }, ['y2k', 'street'], 'holo sneakers'],
  ['leopard-ushanka', 'accessories', 'ushanka', '#d9a95c', { pattern: 'leopard', c2: '#7a4a2c', c3: '#1b1b1f', rare: 'rare' }, ['luxe', 'going out'], 'leopard ushanka'],
  ['diamond-crown', 'accessories', 'crown', '#c9ced8', { rare: 'legendary' }, ['luxe', 'formal'], 'diamond crown'],
  ['diamond-grillz', 'jewelry', 'grillz', '#e9e6f2', { c2: '#aeefff', rare: 'legendary' }, ['luxe', 'street'], 'diamond grillz'],
  ['holo-gown', 'dresses', 'gown', '#e8d6ff', { pattern: 'holo', rare: 'legendary' }, ['luxe', 'y2k'], 'holographic gown'],
  ['galaxy-tux', 'outerwear', 'blazer', '#2b1d5c', { pattern: 'galaxy', c2: '#8a6cf0', c3: '#5fe0ff', rare: 'legendary' }, ['luxe', 'formal'], 'galaxy tux'],

  // ── seasonal drops (only visible during their dates) ──
  ['sequin-mini', 'dresses', 'dress', '#c9a227', { pattern: 'sequin', c2: '#fff4c2', season: 'detty-december' }, ['going out', 'luxe'], 'gold sequin mini'],
  ['silver-sequin-top', 'tops', 'crop', '#c9ced8', { pattern: 'sequin', c2: '#ffffff', season: 'detty-december' }, ['going out', 'y2k'], 'silver sequin top'],
  ['red-velvet-blazer', 'outerwear', 'blazer', '#8b0f24', { pattern: 'velour', season: 'detty-december' }, ['going out', 'luxe'], 'red velvet blazer'],
  ['green-velvet-pants', 'bottoms', 'wide', '#1f5c3a', { pattern: 'velour', season: 'detty-december' }, ['going out', 'luxe'], 'green velvet trousers'],
  ['party-kaftan', 'tops', 'kaftan', '#ffffff', { pattern: 'sequin', c2: '#e9c46a', season: 'detty-december' }, ['afro drip', 'going out'], 'white party kaftan'],
  ['gold-heels', 'shoes', 'heels', '#d4af37', { season: 'detty-december' }, ['going out', 'luxe'], 'gold party heels'],
  ['festive-beanie', 'accessories', 'beanie', '#c0182f', { season: 'detty-december' }, ['cozy'], 'festive beanie'],
  ['gold-shades', 'accessories', 'heartshades', '#d4af37', { season: 'detty-december' }, ['going out', 'y2k'], 'gold heart shades'],
  ['heart-sweater', 'tops', 'longsleeve', '#d23a3a', { pattern: 'hearts', c2: '#ffb3d1', season: 'valentine' }, ['soft', 'cozy'], 'heart sweater'],
  ['pink-satin-dress', 'dresses', 'dress', '#ff8fbf', { pattern: 'satin', season: 'valentine' }, ['soft', 'going out'], 'pink satin dress'],
  ['heart-skirt', 'bottoms', 'skirt', '#ffd6e8', { pattern: 'hearts', c2: '#d23a3a', season: 'valentine' }, ['soft'], 'heart mini'],
  ['sundress', 'dresses', 'dress', '#ffe066', { pattern: 'gingham', season: 'summer' }, ['soft', 'casual'], 'yellow sundress'],
  ['swim-shorts', 'bottoms', 'shorts', '#2d9c9c', { pattern: 'tiedye', c2: '#8fd3ff', c3: '#ffe066', season: 'summer' }, ['sporty', 'casual'], 'tie-dye swim shorts'],
  ['naija-agbada', 'outerwear', 'agbada', '#1f8a4c', { pattern: 'asooke', c2: '#ffffff', c3: '#1f8a4c', season: 'naija-independence' }, ['afro drip', 'formal'], 'green-white agbada'],
  ['naija-jersey', 'tops', 'tee', '#1f8a4c', { graphic: 'sleeves', number: '01', c2: '#ffffff', season: 'naija-independence' }, ['sporty', 'afro drip'], 'independence jersey'],
  ['spooky-cardigan', 'tops', 'cardigan', '#1b1b1f', { pattern: 'stars', c2: '#f08a32', season: 'spooky' }, ['cozy'], 'spooky cardigan'],

  // ── Screen & Runway (inspired by films, series, runways, magazines and pop culture; original designs) ──
  // sci-fi hacker
  ['code-runner-coat', 'outerwear', 'coat', '#121214', {}, ['street', 'going out', 'screen'], 'long leather coat'],
  ['code-rain-tee', 'tops', 'tee', '#0b0f0c', { pattern: 'code', c2: '#3cff7a' }, ['street', 'screen'], 'code rain tee'],
  ['tiny-shades', 'accessories', 'glasses', '#0b0b0d', {}, ['going out', 'screen', 'runway'], 'tiny shades'],
  ['combat-boots', 'shoes', 'boots', '#141416', {}, ['street', 'screen'], 'combat boots'],
  // 90s teen comedy
  ['yellow-plaid-blazer', 'outerwear', 'blazer', '#f2c230', { pattern: 'plaid', c2: '#1b1b1f', c3: '#ffffff' }, ['y2k', 'vintage', 'screen'], 'yellow plaid blazer'],
  ['yellow-plaid-skirt', 'bottoms', 'skirt', '#f2c230', { pattern: 'plaid', c2: '#1b1b1f', c3: '#ffffff' }, ['y2k', 'vintage', 'screen'], 'yellow plaid skirt'],
  ['white-knee-socks-loafers', 'shoes', 'loafers', '#1b1b1f', {}, ['vintage', 'screen'], 'school loafers'],
  // 2000s teen comedy
  ['pink-tweed-blazer', 'outerwear', 'blazer', '#ff8fbf', { pattern: 'tweed', c2: '#ffffff', c3: '#e2508e' }, ['soft', 'y2k', 'screen'], 'pink tweed blazer'],
  ['pink-tweed-skirt', 'bottoms', 'skirt', '#ff8fbf', { pattern: 'tweed', c2: '#ffffff', c3: '#e2508e' }, ['soft', 'y2k', 'screen'], 'pink tweed skirt'],
  ['pink-pumps', 'shoes', 'heels', '#ff5fa2', {}, ['soft', 'going out', 'screen'], 'pink pumps'],
  ['pink-chain-bag', 'bags', 'chainbag', '#ff8fbf', { pattern: 'quilted' }, ['soft', 'y2k', 'screen'], 'pink chain bag'],
  // gothic series
  ['gloom-collar-dress', 'dresses', 'dress', '#141416', { graphic: 'collar' }, ['vintage', 'screen', 'horror'], 'white-collar black dress'],
  ['gloom-oxfords', 'shoes', 'oxford', '#141416', {}, ['vintage', 'screen'], 'platform oxfords'],
  // survival game show drama
  ['player-tracktop', 'outerwear', 'tracktop', '#1f7a6a', { graphic: 'chestnum', number: '067', c2: '#ffffff' }, ['sporty', 'screen'], 'player tracksuit top'],
  ['player-trackpants', 'bottoms', 'trackpants', '#1f7a6a', {}, ['sporty', 'screen'], 'player tracksuit bottoms'],
  ['white-slipons', 'shoes', 'flats', '#f5f5f2', {}, ['casual', 'screen'], 'white slip-ons'],
  ['pink-guard-suit', 'dresses', 'jumpsuit', '#e8457c', {}, ['costume', 'screen'], 'pink guard jumpsuit'],
  // heist series
  ['red-heist-jumpsuit', 'dresses', 'jumpsuit', '#c8102e', {}, ['street', 'screen'], 'red heist jumpsuit'],
  // 1920s gang series
  ['tweed-flat-cap', 'accessories', 'newsboy', '#5b4a3a', { pattern: 'tweed', c2: '#3a2f25', c3: '#8a7560' }, ['vintage', 'formal', 'screen'], 'tweed flat cap'],
  ['gang-overcoat', 'outerwear', 'coat', '#2a2a2e', { pattern: 'houndstooth', c2: '#1b1b1f' }, ['vintage', 'formal', 'screen'], 'herringbone overcoat'],
  ['collarless-shirt', 'tops', 'shirt', '#f1ede4', {}, ['vintage', 'formal', 'screen'], 'collarless shirt'],
  // doll movie
  ['doll-gingham-dress', 'dresses', 'dress', '#ff5fa2', { pattern: 'gingham' }, ['soft', 'y2k', 'screen'], 'pink gingham dress'],
  ['pink-cowboy-hat', 'accessories', 'cowboyhat', '#ff8fbf', {}, ['soft', 'y2k', 'screen'], 'pink cowboy hat'],
  ['pink-cowboy-boots', 'shoes', 'cowboy', '#ff8fbf', {}, ['soft', 'y2k', 'screen'], 'pink cowboy boots'],
  // period romance series
  ['regency-gown', 'dresses', 'gown', '#bcd8f2', { pattern: 'satin' }, ['formal', 'soft', 'screen'], 'regency ball gown'],
  ['lavender-gown', 'dresses', 'gown', '#c9b6ff', { pattern: 'satin' }, ['formal', 'soft', 'screen'], 'lavender ball gown'],
  ['silk-flats', 'shoes', 'flats', '#f6e2ea', {}, ['formal', 'soft', 'screen'], 'silk slippers'],
  // desert sci-fi epic
  ['desert-robe', 'tops', 'kaftan', '#c9a878', {}, ['cozy', 'screen'], 'desert robe'],
  ['desert-trousers', 'bottoms', 'wide', '#a88a60', {}, ['cozy', 'screen'], 'sand wide trousers'],
  ['desert-wrap', 'accessories', 'scarf', '#8a6e4a', {}, ['cozy', 'screen'], 'desert wrap scarf'],
  // 80s flight movie
  ['flight-bomber', 'outerwear', 'bomber', '#5c5a3c', { graphic: 'patches', c2: '#e9c46a', c3: '#d23a3a' }, ['vintage', 'street', 'screen'], 'patched flight jacket'],
  ['aviators', 'accessories', 'glasses', '#c9a24a', {}, ['vintage', 'screen'], 'gold aviators'],
  // 70s dance movie
  ['disco-white-blazer', 'outerwear', 'blazer', '#f7f5ef', {}, ['going out', 'vintage', 'screen'], 'white disco blazer'],
  ['disco-white-flares', 'bottoms', 'flares', '#f7f5ef', {}, ['going out', 'vintage', 'screen'], 'white disco flares'],
  ['disco-black-shirt', 'tops', 'shirt', '#1b1b1f', { pattern: 'satin' }, ['going out', 'vintage', 'screen'], 'black satin shirt'],
  // 80s sci-fi kids series
  ['ringer-tee', 'tops', 'tee', '#f2ede0', { graphic: 'sleeves', c2: '#c8102e' }, ['vintage', 'casual', 'screen'], 'ringer tee'],
  ['mom-jeans', 'bottoms', 'jeans', '#7da0c8', { pattern: 'denim' }, ['vintage', 'casual', 'screen'], 'mom jeans'],
  ['retro-windbreaker', 'outerwear', 'tracktop', '#3a62c8', { pattern: 'glitch', c2: '#ff5fa2', c3: '#f2d64b' }, ['vintage', 'sporty', 'screen'], 'retro windbreaker'],
  // fashion-magazine film
  ['editor-trench', 'outerwear', 'coat', '#b9925e', {}, ['formal', 'runway', 'screen'], "editor's trench"],
  ['editor-skirt', 'bottoms', 'skirt', '#141416', {}, ['formal', 'runway', 'screen'], 'black pencil skirt'],
  ['kitten-heels', 'shoes', 'heels', '#141416', {}, ['formal', 'runway', 'screen'], 'pointy kitten heels'],
  ['editor-bag', 'bags', 'baguette', '#7a1c2c', { pattern: 'croc', c3: '#4a0e18' }, ['formal', 'runway'], 'croc top-handle bag'],
  // Nollywood premiere
  ['asoebi-lace-gown', 'dresses', 'gown', '#2f9a8a', { pattern: 'lace', c2: '#e9c46a' }, ['formal', 'afro drip', 'screen'], 'aso-ebi lace gown'],
  ['coral-gele', 'accessories', 'gele', '#e8705a', { pattern: 'asooke', c2: '#e9c46a', c3: '#b5122c' }, ['formal', 'afro drip', 'screen'], 'coral gele'],
  ['lace-agbada', 'outerwear', 'agbada', '#f2ede0', { pattern: 'lace', c2: '#b9a77a' }, ['formal', 'afro drip', 'screen'], 'lace agbada'],

  // runway: quiet luxury
  ['camel-knit', 'tops', 'turtleneck', '#c69c6d', { pattern: 'cable' }, ['formal', 'runway', 'cozy'], 'camel cashmere knit'],
  ['oat-wide-trousers', 'bottoms', 'wide', '#d9cbb2', {}, ['formal', 'runway'], 'oat wide trousers'],
  ['suede-loafers', 'shoes', 'loafers', '#7a5636', {}, ['formal', 'runway'], 'suede loafers'],
  // runway: power and drama
  ['oversized-blazer', 'outerwear', 'blazer', '#6e6e74', {}, ['formal', 'runway'], 'oversized blazer'],
  ['hot-pink-blazer', 'outerwear', 'blazer', '#ff2f92', {}, ['going out', 'runway'], 'hot pink suit blazer'],
  ['hot-pink-trousers', 'bottoms', 'wide', '#ff2f92', {}, ['going out', 'runway'], 'hot pink suit trousers'],
  ['baroque-shirt', 'tops', 'shirt', '#141416', { pattern: 'baroque', c2: '#e9c46a', c3: '#b5122c' }, ['going out', 'runway'], 'baroque silk shirt'],
  ['paisley-shirt', 'tops', 'shirt', '#b5122c', { pattern: 'paisley', c2: '#f2ede0', c3: '#141416' }, ['vintage', 'runway'], 'paisley shirt'],
  ['lace-corset', 'tops', 'corset', '#141416', { pattern: 'lace', c2: '#3a3a40' }, ['going out', 'runway'], 'black lace corset'],
  ['chainmail-top', 'tops', 'tank', '#d9dbe2', { pattern: 'chainmail', c3: '#5a5d66' }, ['going out', 'runway'], 'chainmail top'],
  ['liquid-metal-dress', 'dresses', 'dress', '#c9ced8', { pattern: 'metallic', c2: '#8a93a6', rare: 'rare' }, ['going out', 'runway'], 'liquid metal dress'],
  ['metallic-puffer', 'outerwear', 'puffer', '#d0b26a', { pattern: 'metallic', c2: '#9a7a2e' }, ['street', 'runway'], 'gold metallic puffer'],
  ['faux-fur-coat', 'outerwear', 'coat', '#2a2220', { pattern: 'fur', c2: '#3a302c' }, ['going out', 'runway', 'cozy'], 'faux fur coat'],
  ['leopard-fur-coat', 'outerwear', 'coat', '#c89a5a', { pattern: 'leopard', c2: '#6b4226', c3: '#2b1d14' }, ['going out', 'runway'], 'leopard faux fur coat'],
  ['cherry-heels', 'shoes', 'heels', '#b5122c', {}, ['going out', 'runway'], 'cherry heels'],
  ['snake-boots', 'shoes', 'boots', '#d8c9a8', { pattern: 'snake', c2: '#a8946a', c3: '#5a4a32' }, ['going out', 'runway'], 'snakeskin boots'],
  ['silver-thigh-boots', 'shoes', 'platform', '#cfd3dc', { pattern: 'metallic', c2: '#8a93a6' }, ['going out', 'runway'], 'silver platform boots'],
  ['croc-bag', 'bags', 'chainbag', '#2f6b3a', { pattern: 'croc', c3: '#17391e', rare: 'rare' }, ['going out', 'runway'], 'green croc bag'],
  ['monogram-bag', 'bags', 'tote', '#6b4a2e', { pattern: 'monogram', c2: '#e9c46a', c3: '#e9c46a' }, ['runway', 'going out'], 'DressUp monogram tote'],
  ['monogram-tracktop', 'outerwear', 'tracktop', '#2b1f17', { pattern: 'monogram', c2: '#c9a24a', c3: '#c9a24a' }, ['street', 'runway'], 'monogram track jacket'],
  // runway: core aesthetics
  ['tennis-polo', 'tops', 'polo', '#fbfbf8', {}, ['sporty', 'runway'], 'tennis whites polo'],
  ['tennis-skirt', 'bottoms', 'pleated', '#fbfbf8', {}, ['sporty', 'runway'], 'pleated tennis skirt'],
  ['ballet-wrap', 'tops', 'cardigan', '#f6c6d6', {}, ['soft', 'runway'], 'ballet wrap top'],
  ['tulle-skirt', 'bottoms', 'maxi', '#f8dbe6', {}, ['soft', 'runway'], 'tulle maxi skirt'],
  ['trail-fleece', 'outerwear', 'puffer', '#e8703a', { pattern: 'quilted' }, ['sporty', 'cozy', 'runway'], 'trail fleece'],
  ['punk-tartan-trousers', 'bottoms', 'jeans', '#b5122c', { pattern: 'plaid', c2: '#141416', c3: '#f2d64b' }, ['street', 'runway'], 'punk tartan trousers'],
  ['pixel-tee', 'tops', 'tee', '#8a6cf0', { pattern: 'pixel', c2: '#ff8fbf', c3: '#5fe0ff' }, ['y2k', 'street'], '8-bit tee'],
  ['glitch-hoodie', 'outerwear', 'hoodie', '#141416', { pattern: 'glitch', c2: '#ff2f92', c3: '#3cffe6' }, ['street', 'y2k'], 'glitch hoodie'],
  ['glitter-crop', 'tops', 'crop', '#c9b6ff', { pattern: 'sequin', c2: '#ff8fbf' }, ['going out', 'y2k'], 'glitter crop top'],
  // pop stage
  ['stage-sequin-suit', 'dresses', 'jumpsuit', '#d6b04a', { pattern: 'sequin', c2: '#fff1b0' }, ['going out', 'runway'], 'gold sequin stage suit'],
  ['crystal-jumpsuit', 'dresses', 'jumpsuit', '#bfe3ff', { pattern: 'sequin', c2: '#ffffff', rare: 'rare' }, ['going out', 'runway'], 'crystal stage jumpsuit'],
  ['gold-sequin-agbada', 'outerwear', 'agbada', '#d6b04a', { pattern: 'sequin', c2: '#fff1b0', rare: 'legendary' }, ['formal', 'afro drip'], 'gold sequin agbada'],
  ['stage-shades', 'accessories', 'heartshades', '#d23a3a', {}, ['going out', 'y2k'], 'red heart shades'],

  // ── Y2K, grunge, indie, coquette, emo, skater, cottagecore (v1.4) ──
  ['butterfly-halter', 'tops', 'halter', '#ff8fbf', { graphic: 'butterfly', c2: '#c9b6ff' }, ['y2k', 'going out'], 'butterfly halter top'],
  ['heart-halter', 'tops', 'halter', '#d23a3a', { graphic: 'heart', c2: '#ffffff' }, ['y2k', 'going out'], 'heart halter top'],
  ['star-babytee', 'tops', 'crop', '#aed8ff', { graphic: 'star', c2: '#ff8fbf' }, ['y2k', 'soft'], 'star baby tee'],
  ['lowrise-flares', 'bottoms', 'flares', '#3d5a8c', { pattern: 'denim' }, ['y2k'], 'low-rise flares'],
  ['velour-flares', 'bottoms', 'flares', '#ff8fbf', { pattern: 'velour' }, ['y2k', 'cozy'], 'velour track flares'],
  ['denim-mini', 'bottoms', 'skirt', '#6f92c8', { pattern: 'denim' }, ['y2k'], 'denim mini skirt'],
  ['platform-flops', 'shoes', 'platformflops', '#ff8fbf', {}, ['y2k', 'soft'], 'platform flip-flops'],
  ['fluffy-bag', 'bags', 'shoulder', '#ffb3d1', { pattern: 'velour' }, ['y2k', 'soft'], 'fluffy shoulder bag'],
  ['star-belt', 'belts', 'belt', '#1b1b1f', { buckle: 'star', c2: '#f2d64b' }, ['y2k'], 'star buckle belt'],
  ['butterfly-belt', 'belts', 'belt', '#ff8fbf', { buckle: 'butterfly', c2: '#c9ced8' }, ['y2k', 'soft'], 'butterfly belt'],
  ['silver-chain-belt', 'belts', 'chainbelt', '#c9ced8', {}, ['y2k', 'going out'], 'silver chain belt'],
  ['pink-legwarmers', 'legwear', 'legwarmers', '#ff8fbf', {}, ['y2k', 'soft'], 'pink leg warmers'],

  ['plaid-ruffle-top', 'tops', 'longsleeve', '#b5122c', { pattern: 'plaid', c2: '#1b1b1f', c3: '#f2d64b' }, ['grunge', 'vintage'], 'plaid ruffle top'],
  ['band-tee', 'tops', 'tee', '#1b1b1f', { graphic: 'skull', c2: '#f5f5f2' }, ['grunge', 'emo'], 'band-style tee'],
  ['red-stripe-longsleeve', 'tops', 'longsleeve', '#1b1b1f', { pattern: 'stripes', c2: '#b5122c' }, ['grunge', 'emo'], 'red striped long sleeve'],
  ['cord-vest', 'outerwear', 'waistcoat', '#8a5a34', { pattern: 'cord', c2: '#6e4526' }, ['grunge', 'vintage'], 'corduroy vest'],
  ['flannel-overshirt', 'outerwear', 'jacket', '#2f6b45', { pattern: 'plaid', c2: '#1b1b1f', c3: '#b5122c' }, ['grunge', 'cozy'], 'flannel overshirt'],
  ['baggy-jorts', 'bottoms', 'jorts', '#4a5f86', { pattern: 'denim' }, ['grunge', 'skater'], 'baggy jorts'],
  ['black-tights', 'legwear', 'tights', '#1b1b1f', {}, ['grunge', 'emo', 'formal'], 'black tights'],
  ['fishnet-tights', 'legwear', 'fishnets', '#1b1b1f', { pattern: 'net' }, ['grunge', 'emo', 'going out'], 'fishnet tights'],
  ['chunky-maryjanes', 'shoes', 'maryjanes', '#1b1b1f', {}, ['grunge', 'emo'], 'chunky black mary janes'],
  ['studded-belt', 'belts', 'belt', '#1b1b1f', { buckle: 'studs', c2: '#c9ced8' }, ['grunge', 'emo', 'skater'], 'studded belt'],
  ['cord-newsboy', 'accessories', 'newsboy', '#8a5a34', { pattern: 'cord', c2: '#6e4526' }, ['grunge', 'indie'], 'corduroy newsboy cap'],
  ['wire-glasses', 'accessories', 'wireglasses', '#c9a24a', {}, ['indie', 'grunge'], 'wire-frame glasses'],

  ['argyle-sweatervest', 'outerwear', 'sweatervest', '#8f9a5a', { pattern: 'argyle', c2: '#efe4cc', c3: '#5a3a2a' }, ['indie', 'vintage'], 'argyle sweater vest'],
  ['knit-cardi', 'outerwear', 'cardi', '#c46a4a', { pattern: 'cable' }, ['indie', 'cozy', 'cottagecore'], 'chunky knit cardigan'],
  ['cord-flares', 'bottoms', 'flares', '#b07a3a', { pattern: 'cord', c2: '#8a5a2a' }, ['indie', 'vintage'], 'corduroy flares'],
  ['mustard-kneesocks', 'legwear', 'kneesocks', '#e0b23a', { c2: '#ffffff' }, ['indie'], 'mustard knee socks'],
  ['brown-maryjanes', 'shoes', 'maryjanes', '#6b4226', {}, ['indie', 'cottagecore'], 'brown mary janes'],
  ['beaded-bracelet', 'jewelry', 'bracelet', '#ff8fbf', { c2: '#8fd3ff' }, ['indie', 'y2k'], 'beaded bracelet'],

  ['lace-cami', 'tops', 'halter', '#fff4f0', { pattern: 'lace', c2: '#f6c6d6' }, ['coquette', 'soft'], 'lace cami'],
  ['pastel-cardi', 'outerwear', 'cardi', '#ffd6e6', {}, ['coquette', 'soft'], 'pastel cardigan'],
  ['white-pleated-mini', 'bottoms', 'pleated', '#fbfbf8', {}, ['coquette', 'soft'], 'white pleated mini'],
  ['frilly-socks', 'legwear', 'kneesocks', '#fbfbf8', { c2: '#ff8fbf' }, ['coquette', 'soft'], 'frilly white socks'],
  ['pink-maryjanes', 'shoes', 'maryjanes', '#ff8fbf', {}, ['coquette', 'soft'], 'pink mary janes'],
  ['satin-bow', 'accessories', 'bow', '#ffb3d1', { pattern: 'satin' }, ['coquette'], 'satin hair bow'],
  ['pearl-chain-belt', 'belts', 'chainbelt', '#fffaf0', {}, ['coquette', 'formal'], 'pearl chain belt'],

  ['stripe-kneesocks', 'legwear', 'kneesocks', '#1b1b1f', { pattern: 'stripes', c2: '#d23a3a' }, ['emo', 'grunge'], 'striped knee socks'],
  ['black-skinny-jeans', 'bottoms', 'jeans', '#1b1b1f', {}, ['emo'], 'black skinny jeans'],
  ['purple-legwarmers', 'legwear', 'legwarmers', '#8a6cf0', {}, ['emo', 'y2k'], 'purple leg warmers'],
  ['checker-belt', 'belts', 'belt', '#1b1b1f', { pattern: 'checker', c2: '#f5f5f2' }, ['emo', 'skater'], 'checkerboard belt'],

  ['baggy-jeans', 'bottoms', 'wide', '#6f92c8', { pattern: 'denim' }, ['skater', 'street'], 'baggy jeans'],
  ['smiley-skate-tee', 'tops', 'tee', '#f2d64b', { graphic: 'smiley', c2: '#1b1b1f' }, ['skater'], 'smiley skate tee'],
  ['flame-bowling-shirt', 'tops', 'shirt', '#1b1b1f', { pattern: 'flames', c2: '#f08a32' }, ['skater', 'street'], 'flame bowling shirt'],
  ['red-skate-beanie', 'accessories', 'beanie', '#d23a3a', {}, ['skater', 'street'], 'red skate beanie'],

  ['gingham-halter', 'tops', 'halter', '#f6c6d6', { pattern: 'gingham', c2: '#ffffff' }, ['cottagecore', 'soft'], 'gingham top'],
  ['floral-maxi', 'bottoms', 'maxi', '#fff4e0', { pattern: 'floral', c2: '#ff8fbf', c3: '#f2c94c' }, ['cottagecore'], 'floral maxi skirt'],
  ['prairie-dress', 'dresses', 'dress', '#cfe3c0', { pattern: 'floral', c2: '#ffffff', c3: '#f2c94c' }, ['cottagecore', 'soft'], 'prairie dress'],
  ['basket-bag', 'bags', 'tote', '#e8c98a', { pattern: 'tweed', c2: '#c8a060', c3: '#a07840' }, ['cottagecore'], 'straw basket bag'],

  // ── DressUp Mall: designer pieces, bought with coins (our own fictional houses) ──
  ['lumiere-pearl-gown', 'dresses', 'gown', '#f7f1e6', { pattern: 'satin', c2: '#ffffff', shop: 'lumiere', price: 900 }, ['formal', 'luxe', 'runway'], 'pearl satin gown'],
  ['lumiere-boucle-jacket', 'outerwear', 'blazer', '#f2e3e8', { pattern: 'tweed', c2: '#1b1b1f', c3: '#ffffff', shop: 'lumiere', price: 650 }, ['luxe', 'formal'], 'bouclé jacket'],
  ['lumiere-boucle-mini', 'bottoms', 'skirt', '#f2e3e8', { pattern: 'tweed', c2: '#1b1b1f', c3: '#ffffff', shop: 'lumiere', price: 380 }, ['luxe', 'soft'], 'bouclé mini skirt'],
  ['lumiere-quilted-bag', 'bags', 'chainbag', '#1b1b1f', { pattern: 'quilted', c2: '#3a3a44', shop: 'lumiere', price: 520 }, ['luxe', 'going out'], 'quilted chain bag'],
  ['lumiere-ballet-flats', 'shoes', 'maryjanes', '#f7f1e6', { shop: 'lumiere', price: 240 }, ['luxe', 'coquette'], 'satin ballet flats'],
  ['lumiere-pearl-choker', 'jewelry', 'choker', '#fffaf0', { c2: '#e9c46a', shop: 'lumiere', price: 300 }, ['luxe', 'formal'], 'pearl choker'],

  ['oyin-gold-agbada', 'outerwear', 'agbada', '#d6b04a', { pattern: 'asooke', c2: '#7a1f3d', c3: '#fff1b0', shop: 'oyin', price: 850 }, ['afro drip', 'formal', 'luxe'], 'gold aso-oke agbada'],
  ['oyin-ruby-gele', 'accessories', 'gele', '#b5122c', { pattern: 'sequin', c2: '#ffb3c0', shop: 'oyin', price: 420 }, ['afro drip', 'formal'], 'ruby sequin gele'],
  ['oyin-adire-kaftan', 'tops', 'kaftan', '#1d3f8f', { pattern: 'adire', c2: '#8fb6ff', shop: 'oyin', price: 480 }, ['afro drip', 'luxe'], 'adire silk kaftan'],
  ['oyin-lace-gown', 'dresses', 'gown', '#f2c94c', { pattern: 'lace', c2: '#fff1b0', shop: 'oyin', price: 780 }, ['afro drip', 'formal', 'runway'], 'gold lace gown'],
  ['oyin-coral-beads', 'accessories', 'pearls', '#e0622c', { shop: 'oyin', price: 360 }, ['afro drip', 'formal'], 'coral beads'],
  ['oyin-beaded-clutch', 'bags', 'baguette', '#e9c46a', { pattern: 'sequin', c2: '#fff1b0', shop: 'oyin', price: 300 }, ['afro drip', 'going out'], 'beaded clutch'],

  ['kiki-holo-puffer', 'outerwear', 'puffer', '#c9b6ff', { pattern: 'metallic', c2: '#aeefff', shop: 'kiki', price: 700 }, ['y2k', 'street'], 'holographic puffer'],
  ['kiki-candy-platforms', 'shoes', 'platform', '#ff8fbf', { shop: 'kiki', price: 450 }, ['y2k', 'going out'], 'candy platform boots'],
  ['kiki-pixel-tee', 'tops', 'crop', '#ff5c93', { pattern: 'pixel', c2: '#5fe0ff', shop: 'kiki', price: 260 }, ['y2k', 'street'], 'pixel crop tee'],
  ['kiki-vinyl-skirt', 'bottoms', 'pleated', '#8a6cf0', { pattern: 'satin', c2: '#c9b6ff', shop: 'kiki', price: 320 }, ['y2k', 'going out'], 'vinyl pleated skirt'],
  ['kiki-cyber-shades', 'accessories', 'glasses', '#5fe0ff', { shop: 'kiki', price: 220 }, ['y2k', 'street'], 'cyber shades'],
  ['kiki-star-clips', 'accessories', 'clips', '#f2d64b', { shop: 'kiki', price: 150 }, ['y2k', 'soft'], 'star hair clips'],

  ['velour-suit-jacket', 'outerwear', 'blazer', '#7a1f3d', { pattern: 'velour', c2: '#a8325a', shop: 'velour', price: 600 }, ['vintage', 'luxe', 'going out'], 'wine velvet jacket'],
  ['velour-suit-flares', 'bottoms', 'flares', '#7a1f3d', { pattern: 'velour', c2: '#a8325a', shop: 'velour', price: 360 }, ['vintage', 'luxe'], 'wine velvet flares'],
  ['velour-paisley-shirt', 'tops', 'shirt', '#e9c46a', { pattern: 'paisley', c2: '#7a1f3d', c3: '#f5f0e6', shop: 'velour', price: 320 }, ['vintage', 'going out'], 'paisley silk shirt'],
  ['velour-cream-fur', 'outerwear', 'coat', '#f5f0e6', { pattern: 'velour', c2: '#ffffff', shop: 'velour', price: 950 }, ['luxe', 'vintage', 'runway'], 'cream faux fur coat'],
  ['velour-gold-heels', 'shoes', 'heels', '#e9c46a', { pattern: 'metallic', c2: '#fff1b0', shop: 'velour', price: 400 }, ['luxe', 'going out'], 'gold disco heels'],

  ['draft-biker-jacket', 'outerwear', 'jacket', '#1b1b1f', { graphic: 'patches', c2: '#d23a3a', shop: 'draft', price: 640 }, ['grunge', 'street'], 'distressed biker jacket'],
  ['draft-studded-boots', 'shoes', 'boots', '#1b1b1f', { shop: 'draft', price: 420 }, ['grunge', 'emo'], 'studded combat boots'],
  ['draft-mohair-cardi', 'outerwear', 'cardi', '#4f7a4a', { pattern: 'cable', shop: 'draft', price: 380 }, ['grunge', 'indie', 'cozy'], 'mohair cardigan'],
  ['draft-tartan-kilt', 'bottoms', 'pleated', '#2f6b45', { pattern: 'plaid', c2: '#1b1b1f', c3: '#f2d64b', shop: 'draft', price: 300 }, ['grunge', 'emo'], 'tartan kilt'],
  ['draft-skull-tee', 'tops', 'tee', '#f5f5f2', { graphic: 'skull', c2: '#1b1b1f', shop: 'draft', price: 220 }, ['grunge', 'street'], 'bleached skull tee'],
  ['draft-heavy-chain', 'jewelry', 'cuban', '#c9ced8', { shop: 'draft', price: 350 }, ['grunge', 'street'], 'heavy silver chain'],
  // HAUS OBLIQ: oversized, deconstructed luxury streetwear (our own house)
  ['obliq-giant-hoodie', 'outerwear', 'hoodie', '#1b1b1f', { shop: 'obliq', price: 620 }, ['street', 'luxe'], 'oversized hoodie'],
  ['obliq-shrug-puffer', 'outerwear', 'puffer', '#e8e8ec', { pattern: 'metallic', c2: '#9aa0aa', shop: 'obliq', price: 880 }, ['street', 'luxe'], 'giant shrug puffer'],
  ['obliq-runners', 'shoes', 'chunky', '#d8d2c4', { shop: 'obliq', price: 560 }, ['street', 'luxe'], 'distressed chunky runners'],
  ['obliq-sock-boots', 'shoes', 'boots', '#1b1b1f', { shop: 'obliq', price: 520 }, ['luxe', 'going out'], 'knit sock boots'],
  ['obliq-puddle-jeans', 'bottoms', 'wide', '#4a6a9a', { pattern: 'denim', shop: 'obliq', price: 420 }, ['street', 'grunge'], 'puddle-hem baggy jeans'],
  ['obliq-track-jacket', 'outerwear', 'tracktop', '#2b2238', { c2: '#c9ced8', shop: 'obliq', price: 480 }, ['street', 'sporty'], 'oversized track jacket'],
  ['obliq-shield-shades', 'accessories', 'glasses', '#1b1b1f', { shop: 'obliq', price: 300 }, ['luxe', 'street'], 'shield wrap shades'],
  ['obliq-bin-bag-tote', 'bags', 'tote', '#1b1b1f', { pattern: 'satin', c2: '#3a3a46', shop: 'obliq', price: 390 }, ['luxe', 'street'], 'shiny bin-bag tote'],
  ['obliq-utility-maxi', 'bottoms', 'maxi', '#5b5b4a', { shop: 'obliq', price: 380 }, ['street', 'grunge'], 'utility maxi skirt'],
  ['obliq-00-tee', 'tops', 'tee', '#f5f5f2', { graphic: 'chestnum', number: '00', c2: '#1b1b1f', shop: 'obliq', price: 280 }, ['street', 'luxe'], 'boxy "00" tee'],
  ['obliq-worn-cap', 'accessories', 'cap', '#1b1b1f', { shop: 'obliq', price: 200 }, ['street', 'skater'], 'worn-in cap'],
  // Casa Fiorelli: Italian maximalism, florals, brocade and our own monogram (our own house)
  ['fiorelli-floral-blazer', 'outerwear', 'blazer', '#2f5a3a', { pattern: 'floral', c2: '#ff8fbf', c3: '#f2d64b', shop: 'fiorelli', price: 760 }, ['luxe', 'formal'], 'floral brocade blazer'],
  ['fiorelli-baroque-shirt', 'tops', 'shirt', '#f2e3c6', { pattern: 'baroque', c2: '#c9a24a', c3: '#7a1f3d', shop: 'fiorelli', price: 420 }, ['luxe', 'going out'], 'baroque silk shirt'],
  ['fiorelli-mono-tote', 'bags', 'tote', '#6b4a2c', { pattern: 'mono', c2: '#e9d7b0', shop: 'fiorelli', price: 640 }, ['luxe'], 'monogram canvas tote'],
  ['fiorelli-mono-flares', 'bottoms', 'flares', '#e9d7b0', { pattern: 'mono', c2: '#6b4a2c', shop: 'fiorelli', price: 520 }, ['luxe', 'vintage'], 'monogram flares'],
  ['fiorelli-velvet-loafers', 'shoes', 'loafers', '#7a1f3d', { pattern: 'velour', shop: 'fiorelli', price: 460 }, ['luxe', 'formal'], 'velvet loafers'],
  ['fiorelli-jacquard-gown', 'dresses', 'gown', '#c9b6ff', { pattern: 'floral', c2: '#ff8fbf', c3: '#4fae4a', shop: 'fiorelli', price: 980 }, ['luxe', 'formal'], 'floral jacquard gown'],
  ['fiorelli-pearl-hoops', 'jewelry', 'hoops', '#f2d64b', { shop: 'fiorelli', price: 280 }, ['luxe'], 'gold pearl hoops'],
  ['fiorelli-paisley-scarf', 'accessories', 'scarf', '#e2508e', { pattern: 'paisley', c2: '#f2d64b', shop: 'fiorelli', price: 300 }, ['luxe', 'vintage'], 'paisley silk scarf'],
  ['fiorelli-round-shades', 'accessories', 'wireglasses', '#c9a24a', { shop: 'fiorelli', price: 260 }, ['luxe', 'vintage'], 'tinted round shades'],
  ['fiorelli-pastel-blazer', 'outerwear', 'blazer', '#ffd6e6', { shop: 'fiorelli', price: 600 }, ['luxe', 'career'], 'pastel tailored blazer'],
  // Riff & Roll: instruments, boards and gear to hold
  ['riff-electric-guitar', 'props', 'eguitar', '#e2508e', { c2: '#fff6f9', shop: 'riff', price: 650 }, ['grunge', 'emo', 'going out'], 'electric guitar'],
  ['riff-acoustic-guitar', 'props', 'acoustic', '#d9a066', { c2: '#7a4a2c', shop: 'riff', price: 480 }, ['indie', 'cottagecore', 'vintage'], 'acoustic guitar'],
  ['riff-keytar', 'props', 'keytar', '#5fe0ff', { c2: '#ff5cc8', shop: 'riff', price: 520 }, ['y2k', 'going out'], 'keytar'],
  ['riff-gold-mic', 'props', 'mic', '#f2d64b', { shop: 'riff', price: 260 }, ['going out', 'luxe'], 'gold mic'],
  ['riff-boombox', 'props', 'boombox', '#c9ced8', { c2: '#ff5cc8', shop: 'riff', price: 340 }, ['street', 'y2k'], 'boombox'],
  ['riff-film-camera', 'props', 'camera', '#1b1b1f', { shop: 'riff', price: 300 }, ['indie', 'vintage'], 'film camera'],
  ['riff-pro-deck', 'props', 'skateboard', '#1b1b1f', { c2: '#5fe0ff', shop: 'riff', price: 360 }, ['skater', 'grunge'], 'pro skate deck'],
  ['riff-racket', 'props', 'racket', '#9be36a', { shop: 'riff', price: 220 }, ['sporty'], 'tennis racket'],
  ['oyin-aso-ebi-fan', 'props', 'handfan', '#d4a017', { c2: '#7a1f3d', shop: 'oyin', price: 240 }, ['afro drip', 'formal'], 'aso-ebi hand fan'],
  // ─── trend drop: eyewear, polos, henleys and what's big right now ───
  ['gold-oval-frames', 'accessories', 'ovalframes', '#c9a24a', {}, ['vintage', 'indie', 'office siren'], '90s oval frames'],
  ['black-square-frames', 'accessories', 'squareframes', '#1b1b1f', {}, ['tech', 'career', 'office siren'], 'bold square frames'],
  ['brown-aviators', 'accessories', 'aviator', '#c9a24a', { c3: '#6b4226' }, ['vintage', 'street'], 'big aviators'],
  ['frames-black-cateye', 'accessories', 'cateye', '#1b1b1f', { shop: 'frames', price: 260 }, ['office siren', 'luxe', 'vintage'], 'black cat-eye'],
  ['frames-tort-cateye', 'accessories', 'cateye', '#7a4a2c', { c3: 'rgba(122,74,44,.35)', shop: 'frames', price: 280 }, ['vintage', 'luxe'], 'tortoise cat-eye'],
  ['frames-red-cateye', 'accessories', 'cateye', '#d23a3a', { c3: 'rgba(40,20,30,.7)', shop: 'frames', price: 300 }, ['going out', 'coquette'], 'red cat-eye shades'],
  ['frames-rose-oval', 'accessories', 'ovalframes', '#c9ced8', { c3: 'rgba(255,143,191,.5)', shop: 'frames', price: 220 }, ['y2k', 'soft'], 'rose-tint ovals'],
  ['frames-espresso-oval', 'accessories', 'ovalframes', '#4a2c1a', { c3: 'rgba(74,44,26,.6)', shop: 'frames', price: 220 }, ['vintage', 'old money'], 'espresso ovals'],
  ['frames-clear-square', 'accessories', 'squareframes', '#dfe6ee', { shop: 'frames', price: 200 }, ['tech', 'indie'], 'clear square frames'],
  ['frames-chrome-shield', 'accessories', 'shield', '#c9ced8', { c3: '#9aa6c4', shop: 'frames', price: 380 }, ['street', 'luxe', 'y2k'], 'chrome shield shades'],
  ['frames-rainbow-shield', 'accessories', 'shield', '#ff8fbf', { c3: '#b98cff', shop: 'frames', price: 360 }, ['y2k', 'going out'], 'rainbow shield shades'],
  ['frames-olive-aviator', 'accessories', 'aviator', '#1b1b1f', { c3: '#4f6b3a', shop: 'frames', price: 320 }, ['street', 'vintage'], 'olive-lens aviators'],
  ['frames-blue-aviator', 'accessories', 'aviator', '#c9ced8', { c3: '#3a6fc4', shop: 'frames', price: 320 }, ['sporty', 'going out'], 'blue mirror aviators'],
  ['white-henley', 'tops', 'henley', '#fbf6ea', {}, ['casual', 'old money'], 'white henley'],
  ['sage-henley', 'tops', 'henley', '#9cab8a', {}, ['casual', 'indie'], 'sage henley'],
  ['black-henley', 'tops', 'henley', '#1b1b1f', {}, ['casual', 'grunge'], 'black henley'],
  ['stripe-polo', 'tops', 'polo', '#24305e', { pattern: 'stripes', c2: '#fbf6ea' }, ['preppy', 'casual'], 'striped polo'],
  ['butter-polo', 'tops', 'polo', '#f6e7a1', {}, ['preppy', 'soft'], 'butter yellow polo'],
  ['navy-rugby', 'tops', 'rugby', '#24305e', { pattern: 'stripes', c2: '#2f5a3a' }, ['preppy', 'sporty', 'blokette'], 'rugby shirt'],
  ['grey-quarter-zip', 'tops', 'quarterzip', '#8a8f9c', {}, ['casual', 'tech', 'career'], 'grey quarter-zip'],
  ['fleece-quarter-zip', 'tops', 'quarterzip', '#5b6b4a', {}, ['gorpcore', 'cozy'], 'trail fleece quarter-zip'],
  ['butter-cardigan', 'tops', 'cardigan', '#f6e7a1', {}, ['soft', 'coquette'], 'butter yellow cardigan'],
  ['striped-trousers', 'bottoms', 'wide', '#efe4cc', { pattern: 'stripes', c2: '#24305e' }, ['casual', 'preppy'], 'striped trousers'],
  ['plaid-overshirt', 'outerwear', 'jacket', '#8b1e2d', { pattern: 'plaid', c2: '#1b1b1f' }, ['grunge', 'cozy'], 'plaid overshirt'],
  ['suede-fringe-bag', 'bags', 'fringebag', '#a5713f', {}, ['boho', 'vintage'], 'suede fringe bag'],
  ['terry-bucket-hat', 'accessories', 'bucket', '#f5f0e1', { pattern: 'cable' }, ['vintage', 'street'], 'terry bucket hat'],
  ['retro-trainers', 'shoes', 'sneakers', '#e8dcc0', {}, ['sporty', 'vintage'], 'retro trainers'],
  ['velour-butter-slip', 'dresses', 'dress', '#f6e7a1', { pattern: 'satin', c2: '#fff6cc', shop: 'velour', price: 480 }, ['soft', 'going out'], 'butter satin slip dress'],
  ['velour-faux-fur', 'outerwear', 'coat', '#c8a27a', { pattern: 'fur', shop: 'velour', price: 860 }, ['luxe', 'cozy'], 'faux fur coat'],
  ['fiorelli-knit-polo', 'tops', 'polo', '#efe4cc', { pattern: 'cable', shop: 'fiorelli', price: 360 }, ['old money', 'luxe'], 'cream knit polo'],
  ['fiorelli-napoleon', 'outerwear', 'jacket', '#1b1b2a', { graphic: 'napoleon', shop: 'fiorelli', price: 720 }, ['luxe', 'boho'], 'Napoleon jacket'],
  ['obliq-leather-wide', 'bottoms', 'wide', '#4a2c1a', { shop: 'obliq', price: 540 }, ['luxe', 'street'], 'brown leather trousers'],
  ['draft-plaid-henley', 'tops', 'henley', '#5a2a3a', { pattern: 'plaid', c2: '#1b1b1f', shop: 'draft', price: 260 }, ['grunge'], 'plaid henley'],
  ['lumiere-butter-blazer', 'outerwear', 'blazer', '#f6e7a1', { shop: 'lumiere', price: 640 }, ['luxe', 'office siren'], 'butter yellow blazer'],
  // ─── 1.15 trend drop: sorbet polos, sheer shirts, floor-length skirts, ties & statement belts ───
  // free in everyone's closet
  ['sky-polo', 'tops', 'polo', '#9fd3ff', {}, ['preppy', 'soft'], 'sky blue polo'],
  ['lilac-polo', 'tops', 'polo', '#c9b6ff', {}, ['soft', 'casual'], 'lilac polo'],
  ['tipped-polo', 'tops', 'polo', '#1b1b1f', { graphic: 'sleeves', c2: '#fbfbf8' }, ['preppy', 'old money'], 'tipped black polo'],
  ['gingham-polo', 'tops', 'polo', '#ff8fbf', { pattern: 'gingham', c2: '#ffffff' }, ['coquette', 'preppy'], 'pink gingham polo'],
  ['crochet-polo', 'tops', 'polo', '#f5f0e6', { pattern: 'cable', c2: '#e9dcc4' }, ['boho', 'old money'], 'crochet knit polo'],
  ['sheer-white-shirt', 'tops', 'shirt', '#e8eef6', {}, ['going out', 'soft'], 'sheer white shirt'],
  ['sunny-smiley-tee', 'tops', 'tee', '#ffad4a', { graphic: 'smiley', c2: '#f2c94c' }, ['casual', 'y2k'], 'sun orange smiley tee'],
  ['aqua-tank', 'tops', 'tank', '#2ab3c9', {}, ['sporty', 'casual'], 'aqua tank'],
  ['black-maxi-skirt', 'bottoms', 'maxi', '#1b1b1f', {}, ['formal', 'grunge'], 'floor-length black skirt'],
  ['plaid-maxi-skirt', 'bottoms', 'maxi', '#8b1e2d', { pattern: 'plaid', c2: '#1b1b1f' }, ['grunge', 'cozy'], 'plaid maxi skirt'],
  ['straight-dark-jeans', 'bottoms', 'jeans', '#24305e', { pattern: 'denim' }, ['casual', 'career'], 'straight dark jeans'],
  ['boxer-shorts', 'bottoms', 'shorts', '#fbfbf8', { pattern: 'stripes', c2: '#7fb8ff' }, ['casual', 'street'], 'striped boxer shorts'],
  ['western-belt', 'belts', 'belt', '#6b4226', { buckle: 'oval', c2: '#c9ced8' }, ['boho', 'vintage'], 'western oval-buckle belt'],
  ['wide-gold-belt', 'belts', 'belt', '#1b1b1f', { c2: '#e9c46a' }, ['formal', 'luxe'], 'wide gold-buckle belt'],
  ['tan-belt', 'belts', 'belt', '#a8744a', { c2: '#e9c46a' }, ['casual', 'old money'], 'everyday tan belt'],
  ['woven-belt', 'belts', 'belt', '#d9cbb2', { pattern: 'cable', c2: '#a8744a' }, ['boho', 'casual'], 'woven raffia belt'],
  ['gold-chain-belt', 'belts', 'chainbelt', '#e9c46a', {}, ['going out', 'luxe'], 'gold chain belt'],
  ['burgundy-tie', 'accessories', 'tie', '#8b1e2d', {}, ['career', 'preppy'], 'burgundy tie'],
  ['crochet-beanie', 'accessories', 'beanie', '#f6e7a1', { pattern: 'cable' }, ['cozy', 'boho'], 'crochet beanie'],
  ['tan-penny-loafers', 'shoes', 'loafers', '#c08a5a', {}, ['old money', 'career'], 'tan penny loafers'],
  // in the Mall
  ['lumiere-snake-maxi', 'bottoms', 'maxi', '#d9cbb2', { pattern: 'snake', c2: '#6b4226', shop: 'lumiere', price: 420 }, ['luxe', 'going out'], 'snake print maxi skirt'],
  ['lumiere-gem-belt', 'belts', 'belt', '#1b1b1f', { buckle: 'gem', c2: '#e9c46a', c3: '#fffaf0', shop: 'lumiere', price: 360 }, ['luxe', 'formal'], 'pearl-set buckle belt'],
  ['lumiere-tailored-coat', 'outerwear', 'coat', '#d9cbb2', { shop: 'lumiere', price: 780 }, ['old money', 'career'], 'sharp-shoulder tailored coat'],
  ['oyin-adire-polo', 'tops', 'polo', '#1d3f8f', { pattern: 'adire', c2: '#aeefff', shop: 'oyin', price: 300 }, ['afro drip', 'naija'], 'adire polo'],
  ['oyin-kente-belt', 'belts', 'belt', '#f2c94c', { pattern: 'kente', c2: '#1f8a4c', shop: 'oyin', price: 260 }, ['afro drip', 'naija'], 'kente sash belt'],
  ['oyin-asooke-maxi', 'bottoms', 'maxi', '#7a1f3d', { pattern: 'asooke', c2: '#e9c46a', shop: 'oyin', price: 440 }, ['afro drip', 'formal'], 'aso-oke maxi skirt'],
  ['oyin-lace-shirt', 'tops', 'shirt', '#fbf6ea', { pattern: 'lace', c2: '#e9dcc4', shop: 'oyin', price: 340 }, ['naija', 'formal'], 'lace shirt'],
  ['kiki-holo-belt', 'belts', 'belt', '#c9b6ff', { pattern: 'holo', buckle: 'star', c2: '#ffffff', shop: 'kiki', price: 240 }, ['y2k', 'going out'], 'holo star belt'],
  ['kiki-pixel-polo', 'tops', 'polo', '#ff8fbf', { pattern: 'pixel', c2: '#7fb8ff', shop: 'kiki', price: 220 }, ['y2k', 'tech'], 'pixel polo'],
  ['kiki-candy-chain', 'belts', 'chainbelt', '#ff8fbf', { shop: 'kiki', price: 200 }, ['y2k', 'soft'], 'candy chain belt'],
  ['velour-western-belt', 'belts', 'belt', '#a5713f', { buckle: 'oval', c2: '#e9c46a', shop: 'velour', price: 300 }, ['boho', 'vintage'], 'gold western suede belt'],
  ['velour-paisley-silk', 'tops', 'shirt', '#7a1f3d', { pattern: 'paisley', c2: '#e9c46a', shop: 'velour', price: 360 }, ['boho', 'going out'], 'paisley silk shirt'],
  ['velour-velvet-coat', 'outerwear', 'coat', '#5a1a3a', { pattern: 'velour', shop: 'velour', price: 680 }, ['luxe', 'going out'], 'plum velvet coat'],
  ['draft-studded-belt', 'belts', 'belt', '#1b1b1f', { buckle: 'studs', c2: '#e9c46a', shop: 'draft', price: 220 }, ['grunge', 'emo'], 'gold studded wide belt'],
  ['draft-tartan-maxi', 'bottoms', 'maxi', '#24305e', { pattern: 'plaid', c2: '#2f5a3a', shop: 'draft', price: 300 }, ['grunge', 'preppy'], 'tartan maxi skirt'],
  ['draft-skull-polo', 'tops', 'polo', '#1b1b1f', { graphic: 'skull', c2: '#fbfbf8', shop: 'draft', price: 240 }, ['grunge', 'street'], 'skull polo'],
  ['obliq-stone-belt', 'belts', 'belt', '#4a2c1a', { buckle: 'gem', c2: '#c9ced8', c3: '#9be36a', shop: 'obliq', price: 340 }, ['luxe', 'street'], 'stone-set leather belt'],
  ['obliq-sheer-shirt', 'tops', 'shirt', '#2a2a33', { shop: 'obliq', price: 380 }, ['going out', 'luxe'], 'sheer black shirt'],
  ['obliq-croc-trousers', 'bottoms', 'wide', '#2f3a2a', { pattern: 'croc', c2: '#4f6b3a', shop: 'obliq', price: 520 }, ['luxe', 'street'], 'croc-effect trousers'],
  ['obliq-utility-jacket', 'outerwear', 'jacket', '#5b6b4a', { graphic: 'pocket', shop: 'obliq', price: 560 }, ['gorpcore', 'street'], 'utility jacket'],
  ['fiorelli-tipped-polo', 'tops', 'polo', '#24305e', { graphic: 'sleeves', c2: '#efe4cc', shop: 'fiorelli', price: 340 }, ['old money', 'preppy'], 'navy tipped polo'],
  ['fiorelli-sorbet-polo', 'tops', 'polo', '#ffc8a8', { shop: 'fiorelli', price: 300 }, ['old money', 'soft'], 'peach sorbet polo'],
  ['fiorelli-croc-belt', 'belts', 'belt', '#6b4226', { pattern: 'croc', c2: '#e9c46a', shop: 'fiorelli', price: 380 }, ['old money', 'luxe'], 'croc leather belt'],
  ['fiorelli-silk-tie', 'accessories', 'tie', '#24305e', { pattern: 'polka', c2: '#efe4cc', shop: 'fiorelli', price: 260 }, ['old money', 'career'], 'polka silk tie'],
  ['riff-aqua-polo', 'tops', 'polo', '#2ab3c9', { graphic: 'chestnum', c2: '#fbfbf8', number: '27', shop: 'riff', price: 240 }, ['sporty', 'street'], 'aqua sport polo'],
  ['riff-track-shorts', 'bottoms', 'shorts', '#1d3f8f', { pattern: 'stripes', c2: '#fbfbf8', shop: 'riff', price: 200 }, ['sporty', 'casual'], 'striped track shorts'],
  ['riff-utility-belt', 'belts', 'belt', '#1b1b1f', { c2: '#9aa6c4', shop: 'riff', price: 180 }, ['gorpcore', 'sporty'], 'utility belt'],
  ['frames-snake-cateye', 'accessories', 'cateye', '#6b4226', { c3: 'rgba(107,66,38,.45)', shop: 'frames', price: 300 }, ['luxe', 'vintage'], 'snake cat-eye shades'],
  ['frames-gold-oval', 'accessories', 'ovalframes', '#e9c46a', { c3: 'rgba(242,201,76,.4)', shop: 'frames', price: 260 }, ['luxe', 'going out'], 'gold-tint ovals'],
  ['frames-sorbet-shield', 'accessories', 'shield', '#ffad4a', { c3: '#ff8fbf', shop: 'frames', price: 340 }, ['y2k', 'sporty'], 'sorbet shield shades'],
  // ─── more seasons ───
  ['harmattan-shawl', 'accessories', 'scarf', '#c46a2b', { pattern: 'cable', season: 'harmattan' }, ['cozy', 'afro drip'], 'harmattan shawl'],
  ['dust-knit-cardi', 'tops', 'cardigan', '#d9b98a', { pattern: 'cable', season: 'harmattan' }, ['cozy', 'soft'], 'sand knit cardigan'],
  ['earth-kaftan', 'tops', 'kaftan', '#b5532b', { season: 'harmattan' }, ['afro drip', 'cozy'], 'terracotta kaftan'],
  ['oat-cable-socks', 'legwear', 'kneesocks', '#e9dcc0', { pattern: 'cable', season: 'harmattan' }, ['cozy'], 'oat cable socks'],
  ['suede-ankle-boots', 'shoes', 'boots', '#a5713f', { season: 'harmattan' }, ['cozy', 'vintage'], 'suede boots'],
  ['power-blazer', 'outerwear', 'blazer', '#5a2a8a', { season: 'womens-month' }, ['career', 'luxe'], 'purple power blazer'],
  ['purple-wide-trousers', 'bottoms', 'wide', '#5a2a8a', { season: 'womens-month' }, ['career'], 'purple trousers'],
  ['her-star-tee', 'tops', 'tee', '#efe4ff', { graphic: 'star', c2: '#e9c46a', season: 'womens-month' }, ['casual'], 'gold star tee'],
  ['floral-sundress', 'dresses', 'dress', '#ffd6e6', { pattern: 'floral', c2: '#ff5c93', c3: '#4fae4a', season: 'bloom' }, ['soft', 'cottagecore'], 'floral sundress'],
  ['petal-cardi', 'tops', 'cardigan', '#ffc2da', { season: 'bloom' }, ['soft'], 'petal cardigan'],
  ['petal-flats', 'shoes', 'flats', '#ff9ec4', { season: 'bloom' }, ['soft', 'coquette'], 'petal flats'],
  ['crochet-top', 'tops', 'crop', '#f5e6c8', { pattern: 'net', c2: '#c69a63', season: 'festival' }, ['boho', 'going out'], 'crochet top'],
  ['glitter-shorts', 'bottoms', 'shorts', '#c9b6ff', { pattern: 'sequin', c2: '#ffffff', season: 'festival' }, ['going out', 'y2k'], 'glitter shorts'],
  ['tiedye-bucket', 'accessories', 'bucket', '#ff8fbf', { pattern: 'tiedye', c2: '#7fb8ff', season: 'festival' }, ['y2k', 'boho'], 'tie-dye bucket hat'],
  ['school-sweatervest', 'outerwear', 'sweatervest', '#24305e', { season: 'back-to-school' }, ['preppy'], 'navy sweater vest'],
  ['school-plaid-skirt', 'bottoms', 'pleated', '#8b1e2d', { pattern: 'plaid', c2: '#24305e', season: 'back-to-school' }, ['preppy', 'anime'], 'plaid school skirt'],
  ['school-backpack', 'bags', 'backpack', '#e8475b', { season: 'back-to-school' }, ['preppy', 'casual'], 'school backpack'],
  ['cable-turtleneck', 'tops', 'turtleneck', '#8a6a4a', { pattern: 'cable', season: 'cozy' }, ['cozy'], 'cable turtleneck'],
  ['cord-wide-pants', 'bottoms', 'wide', '#a8744a', { pattern: 'cord', season: 'cozy' }, ['cozy', 'vintage'], 'corduroy trousers'],
  ['cozy-fluffy-boots', 'shoes', 'fluffy', '#d8c3a5', { season: 'cozy' }, ['cozy'], 'fluffy boots'],
  // ─── Phase 7: bags ───
  ['tan-padlock-bag', 'bags', 'padlock', '#c68a4e', {}, ['luxe', 'old money'], 'tan padlock bag'],
  ['black-micro-bag', 'bags', 'microbag', '#1b1b1f', {}, ['luxe', 'going out'], 'micro bag'],
  ['denim-saddle-bag', 'bags', 'saddle', '#4a6a9a', { pattern: 'denim' }, ['y2k', 'casual'], 'denim saddle bag'],
  ['gym-duffel', 'bags', 'duffel', '#1b1b1f', {}, ['sporty'], 'gym duffel'],
  ['lumiere-croc-padlock', 'bags', 'padlock', '#7a1f3d', { pattern: 'croc', c2: '#4e1227', shop: 'lumiere', price: 950 }, ['luxe', 'old money'], 'croc padlock bag'],
  ['lumiere-pearl-clutch', 'bags', 'clutch', '#f5efe2', { shop: 'lumiere', price: 520 }, ['luxe', 'formal'], 'pearl clutch'],
  ['velour-black-padlock', 'bags', 'padlock', '#1b1b1f', { shop: 'velour', price: 780 }, ['luxe', 'going out'], 'black padlock bag'],
  ['velour-gold-micro', 'bags', 'microbag', '#e9c46a', { pattern: 'metallic', c2: '#fff1b0', shop: 'velour', price: 420 }, ['luxe', 'going out'], 'gold micro bag'],
  ['fiorelli-mono-saddle', 'bags', 'saddle', '#6b4a2c', { pattern: 'mono', c2: '#e9d7b0', shop: 'fiorelli', price: 680 }, ['luxe', 'vintage'], 'monogram saddle bag'],
  ['kiki-holo-micro', 'bags', 'microbag', '#c9b6ff', { pattern: 'metallic', c2: '#aeefff', shop: 'kiki', price: 360 }, ['y2k'], 'holo micro bag'],
  ['oyin-ankara-clutch', 'bags', 'clutch', '#d4a017', { pattern: 'ankara', c2: '#7a1f3d', c3: '#2f5a3a', shop: 'oyin', price: 400 }, ['afro drip', 'formal'], 'ankara clutch'],
  ['obliq-croc-duffel', 'bags', 'duffel', '#2b2238', { pattern: 'croc', c2: '#1b1b1f', shop: 'obliq', price: 640 }, ['luxe', 'street'], 'croc weekender'],
  // foam clogs
  ['lilac-clogs', 'shoes', 'clogs', '#c9b6ff', {}, ['casual', 'y2k'], 'lilac foam clogs'],
  ['black-clogs', 'shoes', 'clogs', '#2b2b33', {}, ['casual', 'street'], 'black foam clogs'],
  ['mint-clogs', 'shoes', 'clogs', '#9ee6c4', {}, ['casual', 'soft'], 'mint foam clogs'],
  ['kiki-glitter-clogs', 'shoes', 'clogs', '#ff8fbf', { pattern: 'sequin', c2: '#ffd1f0', shop: 'kiki', price: 300 }, ['y2k', 'going out'], 'glitter clogs'],
  ['obliq-platform-clogs', 'shoes', 'clogs', '#e8e8ec', { shop: 'obliq', price: 420 }, ['street', 'luxe'], 'platform foam clogs'],
  // anime (our own designs)
  ['sailor-top', 'tops', 'shirt', '#fbfbf8', { graphic: 'sailor', c2: '#24305e', c3: '#d23a3a' }, ['anime', 'soft'], 'sailor-collar top'],
  ['navy-pleated', 'bottoms', 'pleated', '#24305e', {}, ['anime', 'preppy'], 'navy pleated skirt'],
  ['magical-dress', 'dresses', 'dress', '#ffb3d1', { graphic: 'bigbow', c2: '#ffe066', c3: '#ff5c93' }, ['anime', 'soft', 'costume'], 'magical girl dress'],
  ['gakuran-jacket', 'outerwear', 'jacket', '#1b1b2a', { graphic: 'gakuran' }, ['anime', 'formal'], 'high-collar school jacket'],
  ['hero-jumpsuit', 'dresses', 'jumpsuit', '#2f5fd0', { c2: '#ffe066' }, ['anime', 'sporty', 'costume'], 'hero training suit'],
  ['star-wand', 'props', 'wand', '#ffe066', { c2: '#ff8fbf' }, ['anime', 'soft'], 'magic star wand'],
  // gym bro
  ['gym-stringer', 'tops', 'tank', '#2b2b33', { graphic: 'dumbbell', c2: '#e8475b' }, ['sporty', 'gym'], 'gym stringer'],
  ['gym-shorts', 'bottoms', 'shorts', '#1b1b1f', {}, ['sporty', 'gym'], 'gym shorts'],
  ['lifting-belt', 'belts', 'belt', '#1b1b1f', {}, ['sporty', 'gym'], 'lifting belt'],
  ['protein-shaker', 'props', 'shaker', '#7fb8ff', {}, ['sporty', 'gym'], 'protein shaker'],
  ['dumbbell', 'props', 'dumbbell', '#6b6b78', {}, ['sporty', 'gym'], 'dumbbell'],
  // ─── naija jobs kit ───
  ['khaki-camp-jacket', 'outerwear', 'jacket', '#b59a6a', {}, ['naija', 'career', 'street'], 'khaki camp jacket'],
  ['khaki-trousers', 'bottoms', 'jeans', '#b59a6a', {}, ['naija', 'career', 'street'], 'khaki trousers'],
  ['jungle-boots', 'shoes', 'boots', '#2e2a22', {}, ['naija', 'street', 'grunge'], 'jungle boots'],
  ['red-chief-cap', 'accessories', 'fila', '#b5122c', {}, ['afro drip', 'formal', 'naija'], 'red chief cap'],
  ['hula-cap', 'accessories', 'fila', '#f5f0e6', { pattern: 'lace', c2: '#b9a77a' }, ['afro drip', 'formal', 'naija'], 'embroidered cap'],
  ['george-wrapper', 'bottoms', 'maxi', '#7a1f3d', { pattern: 'sequin', c2: '#e9c46a' }, ['afro drip', 'formal', 'luxe', 'naija'], 'george wrapper'],
  ['signout-tee', 'tops', 'tee', '#fbfbf8', { graphic: 'signout' }, ['casual', 'naija', 'going out'], 'sign-out tee'],
  ['rain-umbrella', 'props', 'umbrella', '#2f5aa8', { c2: '#f2c94c' }, ['casual', 'naija'], 'big umbrella'],
  ['talking-drum', 'props', 'talkingdrum', '#a8744a', { c2: '#e9c46a' }, ['afro drip', 'naija'], 'talking drum'],
  ['owambe-fan', 'props', 'handfan', '#e9c46a', { c2: '#1f8a4c' }, ['afro drip', 'formal', 'naija'], 'owambe hand fan'],
  ['naira-spray', 'props', 'cashfan', '#d98aa8', { c2: '#8fc7a0' }, ['afro drip', 'going out', 'naija'], 'cash to spray'],
  // software engineer
  ['dev-hoodie', 'outerwear', 'hoodie', '#3a3a46', { c2: '#9be36a' }, ['casual', 'tech'], 'dev hoodie'],
  ['code-tee', 'tops', 'tee', '#1b1b1f', { graphic: 'code', c2: '#9be36a' }, ['casual', 'tech'], 'code tee'],
  ['laptop', 'props', 'laptop', '#c9ced8', {}, ['tech', 'career'], 'laptop'],
  ['coffee-cup', 'props', 'coffee', '#fbfbf8', { c2: '#a5602f' }, ['tech', 'casual'], 'iced coffee'],
  // agbero (Lagos motor park energy)
  ['agbero-singlet', 'tops', 'tank', '#f5f0e1', {}, ['street', 'agbero'], 'white singlet'],
  ['agbero-cap', 'accessories', 'cap', '#d4a017', { pattern: 'ankara', c2: '#2f5a3a', c3: '#7a1f3d' }, ['street', 'agbero'], 'ankara cap'],
  ['agbero-towel', 'accessories', 'scarf', '#fbfbf8', { pattern: 'stripes', c2: '#e8475b' }, ['street', 'agbero'], 'shoulder towel'],
  ['cash-fan', 'props', 'cashfan', '#7fbf6a', { c2: '#8a6cf0' }, ['street', 'agbero', 'going out'], 'fan of cash'],
  // free props for everyone
  ['street-skateboard', 'props', 'skateboard', '#ff5a6a', { c2: '#ffe066' }, ['skater', 'street'], 'skateboard'],
  ['karaoke-mic', 'props', 'mic', '#c9ced8', {}, ['going out'], 'microphone'],
  ['basketball', 'props', 'basketball', '#ff7a1a', {}, ['sporty', 'street'], 'basketball'],
  ['flower-bouquet', 'props', 'bouquet', '#ff8fbf', { c2: '#ffffff' }, ['soft', 'coquette', 'cottagecore'], 'flower bouquet'],

  // ── costumes (original designs) ──
  ['star-captain', 'costumes', 'costume', '#2f5fd0', { costume: { type: 'hero', c1: '#2f5fd0', c2: '#d23a3a', c3: '#d23a3a', emblem: 'star' } }, ['costume', 'hero'], 'Star Captain'],
  ['night-watch', 'costumes', 'costume', '#2b2b33', { costume: { type: 'hero', c1: '#2b2b33', c2: '#f2d64b', c3: '#1b1b1f', emblem: 'moon', mask: true } }, ['costume', 'hero'], 'Night Watch'],
  ['heart-guardian', 'costumes', 'costume', '#d23a3a', { costume: { type: 'hero', c1: '#d23a3a', c2: '#f2c94c', c3: '#2f5fd0', emblem: 'heart' } }, ['costume', 'hero'], 'Heart Guardian'],
  ['lightning-kid', 'costumes', 'costume', '#d23a3a', { costume: { type: 'speedster', c1: '#d23a3a', c2: '#f2d64b', emblem: 'bolt' } }, ['costume', 'hero'], 'Lightning Kid'],
  ['diamond-girl', 'costumes', 'costume', '#8a6cf0', { costume: { type: 'hero', c1: '#8a6cf0', c2: '#8fd3ff', c3: '#ff8fbf', emblem: 'diamond', mask: true } }, ['costume', 'hero'], 'Diamond Girl'],
  ['mecha-suit', 'costumes', 'costume', '#9aa7b8', { costume: { type: 'armor', c1: '#9aa7b8', c2: '#5fe0ff' } }, ['costume', 'hero'], 'Mecha Suit'],
  ['shadow-ninja', 'costumes', 'costume', '#2b2b33', { costume: { type: 'ninja', c1: '#2b2b33', c2: '#8a6cf0' } }, ['costume', 'hero'], 'Shadow Ninja'],
  ['astronaut', 'costumes', 'costume', '#f5f5f2', { costume: { type: 'astronaut', c1: '#f5f5f2', c2: '#ff8fbf' } }, ['costume'], 'Astronaut'],
  ['creepy-clown', 'costumes', 'costume', '#d9d6cc', { costume: { type: 'clown', c1: '#d9d6cc', c2: '#2fa77a', c3: '#8a6cf0' } }, ['costume', 'horror'], 'Creepy Clown'],
  ['vampire', 'costumes', 'costume', '#1b1b1f', { costume: { type: 'vampire', c1: '#1b1b1f', c2: '#b5122c' } }, ['costume', 'horror'], 'Vampire'],
  ['lil-ghost', 'costumes', 'costume', '#ffffff', { costume: { type: 'ghost', c1: '#ffffff' } }, ['costume', 'horror'], 'Lil Ghost'],
  ['skeleton', 'costumes', 'costume', '#1b1b1f', { costume: { type: 'skeleton', c1: '#1b1b1f', c2: '#f5f5f2' } }, ['costume', 'horror'], 'Skeleton'],
  ['zombie', 'costumes', 'costume', '#6f7d5a', { costume: { type: 'zombie', c1: '#6f7d5a', c2: '#3a3a2a' } }, ['costume', 'horror'], 'Zombie'],
  ['mummy', 'costumes', 'costume', '#e8dcc0', { costume: { type: 'mummy', c1: '#e8dcc0', c2: '#b8a98a' } }, ['costume', 'horror'], 'Mummy'],
  ['werewolf', 'costumes', 'costume', '#6b4226', { costume: { type: 'werewolf', c1: '#6b4226', c2: '#3a2a2a' } }, ['costume', 'horror'], 'Werewolf'],
  ['pumpkin-head', 'costumes', 'costume', '#f08a32', { costume: { type: 'pumpkin', c1: '#f08a32', c2: '#2b2238' } }, ['costume', 'horror'], 'Pumpkin Head'],
  ['witch', 'costumes', 'costume', '#2b2238', { costume: { type: 'witch', c1: '#2b2238', c2: '#8a6cf0' } }, ['costume', 'horror'], 'Witch'],
  ['lil-devil', 'costumes', 'costume', '#d23a3a', { costume: { type: 'devil', c1: '#d23a3a', c2: '#1b1b1f' } }, ['costume'], 'Lil Devil'],
  ['angel', 'costumes', 'costume', '#ffffff', { costume: { type: 'angel', c1: '#ffffff', c2: '#f2d64b' } }, ['costume'], 'Angel'],
];

// draw shape → the closest shape the character knows how to wear
const WEAR_AS = {
  cargo: 'jeans', vest: 'tank', tracktop: 'jacket', pleated: 'skirt', trackpants: 'jeans', cowboy: 'boots',
  henley: 'longsleeve', quarterzip: 'turtleneck', rugby: 'longsleeve',
  chainbag: 'shoulder', baguette: 'shoulder', backpack: 'shoulder', bucketbag: 'tote', costume: 'costume',
  kaftan: 'longtop', agbada: 'coat', cardigan: 'crop', blazer: 'jacket', bballtank: 'tank', slippers: 'slides', chef: 'shirt', bomber: 'jacket', oxford: 'loafers', snapback: 'cap', newsboy: 'beret', platformflops: 'slides',
};

export const BUILTINS = CATALOG.map(([id, category, shape, color, spec, tags, label]) => ({
  id: `starter-${id}`,
  builtin: true,
  category,
  shape: WEAR_AS[shape] || shape,
  color,
  colorName: colorName(color),
  tags,
  name: label || id.replace(/-/g, ' '),
  costume: spec.costume || null,
  draw: spec.costume ? null : { shape, color, ...spec },
  season: spec.season || null,
  rare: spec.rare || null, // 'rare' | 'legendary' → only from the Mystery Box
  shop: spec.shop || null, // a Mall boutique: only yours once you've bought it
  price: spec.price || 0,
  url: url({ shape, color, ...spec }),
  createdAt: 0,
}));

// "Make it mine": redraw a starter piece in your own colours / print.
export const VARIANT_PATTERNS = ['solid', 'stripes', 'plaid', 'ankara', 'kente', 'adire', 'asooke', 'denim', 'camo', 'leopard', 'zebra', 'houndstooth', 'argyle', 'polka', 'gingham', 'hearts', 'stars', 'tweed', 'quilted', 'tiedye', 'satin', 'velour', 'cable'];
export function variantUrl(item, { color, pattern, c2, c3 }) {
  if (!item.draw) return item.url;
  return url({ ...item.draw, color, pattern: pattern === 'solid' ? undefined : pattern, c2: c2 || item.draw.c2 || '#ffffff', c3: c3 || item.draw.c3 || '#1b1b1f' });
}

// Starter pieces you can pick right now (seasonal drop pieces only show during their window).
// Rare pieces only show once you've unlocked them from the Mystery Box, Mall pieces once you've bought them.
export function visibleStarter(unlocked = [], d = new Date()) {
  const live = new Set(activeDrops(d).map((x) => x.id));
  const mine = new Set(unlocked);
  return BUILTINS.filter((b) => (!b.season || live.has(b.season)) && ((!b.rare && !b.shop) || mine.has(b.id)));
}
export const SHOP_WEAR = () => BUILTINS.filter((b) => b.shop);
export const RARE_POOL = () => BUILTINS.filter((b) => b.rare);

export const isBuiltin = (id) => typeof id === 'string' && id.startsWith('starter-');

// ─── Design Studio ───
// A design is stored as a small spec (no pictures), drawn here like the built-in pieces.
export const STUDIO_CATEGORIES = ['tops', 'bottoms', 'dresses', 'outerwear', 'legwear', 'belts', 'shoes', 'bags', 'accessories', 'jewelry'];
export const STUDIO_PATTERNS = ['solid', 'stripes', 'pinstripe', 'plaid', 'gingham', 'checker', 'houndstooth', 'argyle', 'polka', 'hearts', 'stars', 'floral', 'paisley', 'ankara', 'kente', 'adire', 'asooke', 'dashiki', 'lace', 'denim', 'camo', 'leopard', 'zebra', 'snake', 'croc', 'tiedye', 'tweed', 'quilted', 'cable', 'velour', 'satin', 'sequin', 'metallic', 'holo', 'galaxy', 'flames', 'fur', 'pixel'];
export const STUDIO_GRAPHICS = ['none', 'star', 'heart', 'smiley', 'skull', 'butterfly', 'bigbow', 'varsity', 'crest', 'pocket', 'collar', 'patches', 'buttons6', 'epaulets', 'satinlapel', 'napoleon', 'sailor'];
export const STUDIO_VIBES = ['casual', 'street', 'y2k', 'formal', 'luxe', 'afro drip', 'naija', 'sporty', 'soft', 'coquette', 'grunge', 'going out', 'career', 'cozy', 'boho', 'old money'];

/** The base shapes you can design on, per category (every shape some built-in piece is drawn with). */
export const BASE_SHAPES = (() => {
  const out = {};
  for (const b of BUILTINS) {
    if (!b.draw || !STUDIO_CATEGORIES.includes(b.category) || EYEWEAR[b.draw.shape]) continue;
    (out[b.category] ||= []);
    if (!out[b.category].includes(b.draw.shape)) out[b.category].push(b.draw.shape);
  }
  // glasses get their own frames (the lens colour is the detail colour)
  out.accessories = [...(out.accessories || []), ...Object.keys(EYEWEAR)];
  return out;
})();

const HEX = /^#[0-9a-f]{6}$/;
const WORD = /^[a-z0-9-]{1,20}$/;
/** Keep only what a design may contain. Used before saving and before drawing anyone's design. */
export function cleanDesign(d) {
  const s = d?.spec || {};
  const hex = (v, f) => (typeof v === 'string' && HEX.test(v.toLowerCase()) ? v.toLowerCase() : f);
  const category = STUDIO_CATEGORIES.includes(d?.category) ? d.category : 'tops';
  const shapes = BASE_SHAPES[category] || [];
  return {
    ...d,
    name: String(d?.name || '').slice(0, 30),
    category,
    shape: shapes.includes(d?.shape) ? d.shape : shapes[0],
    spec: {
      color: hex(s.color, '#ff8fbf'),
      c2: hex(s.c2, '#ffffff'),
      c3: hex(s.c3, '#1b1b1f'),
      pattern: STUDIO_PATTERNS.includes(s.pattern) && s.pattern !== 'solid' ? s.pattern : null,
      graphic: STUDIO_GRAPHICS.includes(s.graphic) && s.graphic !== 'none' ? s.graphic : null,
      tags: (Array.isArray(s.tags) ? s.tags : []).filter((t) => STUDIO_VIBES.includes(t)).slice(0, 3),
    },
  };
}
export const designSpecWord = (v) => typeof v === 'string' && WORD.test(v);

/** A saved design as a wearable piece. */
export function designItem(raw) {
  const d = cleanDesign(raw);
  const { color, c2, c3, pattern, graphic, tags } = d.spec;
  const spec = { shape: d.shape, color, c2, c3, ...(pattern ? { pattern } : {}), ...(graphic ? { graphic } : {}) };
  return {
    id: `design-${d.id || 'draft'}`,
    designId: d.id || null,
    designed: true,
    category: d.category,
    shape: WEAR_AS[d.shape] || d.shape,
    color,
    colorName: colorName(color),
    tags: [...tags, 'designed'],
    name: d.name || 'my design',
    draw: spec,
    url: url(spec),
    owner: d.owner || null,
    createdAt: d.createdAt || 0,
  };
}
