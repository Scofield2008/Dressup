// Themes + wallpapers. Everything is CSS variables, so switching is instant.
export const THEMES = {
  lilac: {
    label: 'Lilac Dream', dark: false,
    face: '#ece8fb', face2: '#dcd5f6', ink: '#2b2238', muted: '#6d6487',
    hl: '#ffffff', sh: '#9a90bf', dk: '#4b4170',
    titleA: '#6f6ae6', titleB: '#c4b2ff', titleInk: '#ffffff',
    accent: '#8a6cf0', accent2: '#ff8fbf', field: '#ffffff', sel: '#8a6cf0',
    wall: '#d9d0f7', wall2: '#f4efff',
  },
  bubblegum: {
    label: 'Bubblegum', dark: false,
    face: '#fdeaf2', face2: '#f8d3e2', ink: '#3a1f2c', muted: '#8a5f72',
    hl: '#ffffff', sh: '#d197ae', dk: '#7a3b57',
    titleA: '#e2508e', titleB: '#ffb3d1', titleInk: '#ffffff',
    accent: '#e2508e', accent2: '#8a6cf0', field: '#ffffff', sel: '#e2508e',
    wall: '#f7c1d6', wall2: '#ffe9f2',
  },
  mint: {
    label: 'Mint Console', dark: false,
    face: '#e6f7ef', face2: '#cdeedd', ink: '#1d3328', muted: '#557566',
    hl: '#ffffff', sh: '#8cc3a8', dk: '#2f5c47',
    titleA: '#2fa77a', titleB: '#9be3c3', titleInk: '#ffffff',
    accent: '#2fa77a', accent2: '#ff8a5c', field: '#ffffff', sel: '#2fa77a',
    wall: '#bfe8d4', wall2: '#ecfbf3',
  },
  butter: {
    label: 'Butter', dark: false,
    face: '#fff7dc', face2: '#fbeab2', ink: '#3a2f14', muted: '#7d6c3f',
    hl: '#ffffff', sh: '#d6bf76', dk: '#6b5617',
    titleA: '#e0a526', titleB: '#ffe28a', titleInk: '#3a2f14',
    accent: '#e0a526', accent2: '#ff6f91', field: '#ffffff', sel: '#d48f12',
    wall: '#ffe7a3', wall2: '#fff8e0',
  },
  cherry: {
    label: 'Cherry Bomb', dark: false,
    face: '#fbecec', face2: '#f3d3d6', ink: '#2e1216', muted: '#86545b',
    hl: '#ffffff', sh: '#c9919a', dk: '#6d1f2b',
    titleA: '#b5122c', titleB: '#ff5470', titleInk: '#ffffff',
    accent: '#d11a3a', accent2: '#1f1f1f', field: '#ffffff', sel: '#d11a3a',
    wall: '#2a0f14', wall2: '#5a1622',
  },
  chrome: {
    label: 'Chrome 2000', dark: false,
    face: '#e8eaee', face2: '#d3d7de', ink: '#1f2430', muted: '#5f6676',
    hl: '#ffffff', sh: '#9aa1ae', dk: '#454c5a',
    titleA: '#4a5568', titleB: '#c3cbd6', titleInk: '#ffffff',
    accent: '#3d7bf2', accent2: '#ff8fbf', field: '#ffffff', sel: '#3d7bf2',
    wall: '#b9c2cf', wall2: '#eef2f7',
  },
  midnight: {
    label: 'Midnight', dark: true,
    face: '#2a2944', face2: '#36345a', ink: '#ecebff', muted: '#a9a6cf',
    hl: '#4d4a7e', sh: '#15142a', dk: '#0b0a19',
    titleA: '#3b2f8f', titleB: '#8b6cff', titleInk: '#ffffff',
    accent: '#a48bff', accent2: '#ff8fbf', field: '#1d1c33', sel: '#7d62f5',
    wall: '#0d0f24', wall2: '#241a4d',
  },
};

export const PATTERNS = ['sparkles', 'hearts', 'stars', 'checker', 'dots', 'grid', 'clouds', 'plain'];

function svgUrl(svg) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// Draws the repeating wallpaper pattern in a colour that suits the wallpaper.
export function patternCss(pattern, base, alt) {
  const c = alt;
  switch (pattern) {
    case 'sparkles':
      return `${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><g fill='${c}' opacity='.75'><path d='M30 14 L33 27 L46 30 L33 33 L30 46 L27 33 L14 30 L27 27Z'/><path d='M88 70 L90 79 L99 81 L90 83 L88 92 L86 83 L77 81 L86 79Z'/><circle cx='95' cy='22' r='2.5'/><circle cx='18' cy='92' r='2'/><circle cx='60' cy='60' r='1.5'/></g></svg>`)} , linear-gradient(160deg, ${alt}55, ${base} 60%)`;
    case 'hearts':
      return `${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><g fill='${c}' opacity='.6'><path d='M20 30 C20 22 30 22 30 30 C30 22 40 22 40 30 C40 38 30 44 30 46 C30 44 20 38 20 30Z'/><path d='M60 66 C60 61 66 61 66 66 C66 61 72 61 72 66 C72 71 66 74 66 76 C66 74 60 71 60 66Z'/></g></svg>`)}`;
    case 'stars':
      return `${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'><g fill='${c}'><circle cx='10' cy='12' r='1.2'/><circle cx='70' cy='30' r='1.6'/><circle cx='40' cy='80' r='1'/><circle cx='88' cy='88' r='1.3'/><circle cx='25' cy='55' r='.9'/><path d='M60 60 L62 66 L68 68 L62 70 L60 76 L58 70 L52 68 L58 66Z' opacity='.8'/></g></svg>`)}, radial-gradient(ellipse at 30% 0%, ${alt}66, transparent 60%)`;
    case 'checker':
      return `conic-gradient(${alt}88 25%, transparent 0 50%, ${alt}88 0 75%, transparent 0) 0 0 / 44px 44px`;
    case 'dots':
      return `radial-gradient(${alt} 2.2px, transparent 2.6px) 0 0 / 18px 18px`;
    case 'grid':
      return `linear-gradient(${alt}aa 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, ${alt}aa 1px, transparent 1px) 0 0 / 24px 24px`;
    case 'clouds':
      return `${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='220' height='160'><g fill='${c}' opacity='.85'><ellipse cx='50' cy='50' rx='34' ry='14'/><ellipse cx='70' cy='42' rx='22' ry='16'/><ellipse cx='160' cy='120' rx='40' ry='15'/><ellipse cx='140' cy='112' rx='22' ry='16'/></g></svg>`)}, linear-gradient(${base}, ${alt}88)`;
    default:
      return 'none';
  }
}

// Each account keeps its own wallpaper and colours on this device.
const BASE = 'dresup.theme.v1';
let owner = null;
const keyFor = () => (owner ? `${BASE}:${owner}` : BASE);
export function setThemeOwner(uid) { owner = uid || null; }
export const DEFAULT_THEME = { theme: 'lilac', pattern: 'sparkles', wallColor: null, wallPhoto: null };

export function loadTheme() {
  try {
    if (!owner) return { ...DEFAULT_THEME };
    let raw = localStorage.getItem(keyFor());
    if (raw == null) {
      // before 1.15 there was one theme per device: the first account to log in keeps it
      raw = localStorage.getItem(BASE);
      if (raw != null) { localStorage.setItem(keyFor(), raw); localStorage.removeItem(BASE); }
    }
    return { ...DEFAULT_THEME, ...(JSON.parse(raw) || {}) };
  } catch {
    return { ...DEFAULT_THEME };
  }
}

export function saveTheme(t) {
  try {
    if (!owner) return true;
    localStorage.setItem(keyFor(), JSON.stringify(t));
    return true;
  } catch {
    return false; // storage full (big wallpaper photo) — still applies for this session
  }
}

function mix(hex, other, amt) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = p(hex), b = p(other);
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * amt).toString(16).padStart(2, '0')).join('')}`;
}

export function applyTheme(t) {
  const th = THEMES[t.theme] || THEMES.lilac;
  const root = document.documentElement.style;
  const vars = {
    face: th.face, face2: th.face2, ink: th.ink, muted: th.muted, hl: th.hl, sh: th.sh, dk: th.dk,
    'title-a': th.titleA, 'title-b': th.titleB, 'title-ink': th.titleInk,
    accent: th.accent, accent2: th.accent2, field: th.field, sel: th.sel,
  };
  for (const [k, v] of Object.entries(vars)) root.setProperty(`--${k}`, v);

  const base = t.wallColor || th.wall;
  const darkWall = luminance(base) < 0.35;
  const alt = t.wallColor ? (darkWall ? mix(base, '#ffffff', 0.45) : mix(base, '#ffffff', 0.6)) : th.wall2;
  root.setProperty('--wall', base);
  root.setProperty('--wall-image', t.wallPhoto ? `url("${t.wallPhoto}")` : patternCss(t.pattern, base, alt));
  root.setProperty('--wall-size', t.wallPhoto ? 'cover' : 'auto');
  root.setProperty('--desk-ink', darkWall || t.wallPhoto ? '#ffffff' : th.ink);
  document.documentElement.dataset.theme = th.dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', th.titleA);
}

export function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Backdrops for the dress-up canvas (the "paint palette").
export const CANVAS_BGS = [
  '#ffffff', '#f4efff', '#ffe9f2', '#ecfbf3', '#fff8e0', '#e8f3ff', '#1d1c2b', '#2a0f14',
  'linear-gradient(160deg,#ffd6e8,#d9d0f7)', 'linear-gradient(160deg,#c6f1ff,#fff1c1)',
  'linear-gradient(180deg,#0d0f24,#4a2d8f)', 'radial-gradient(circle at 50% 35%,#ffffff,#d6d0ef)',
  'conic-gradient(#f2eefc 25%,#ffffff 0 50%,#f2eefc 0 75%,#ffffff 0) 0 0/28px 28px',
  'repeating-linear-gradient(45deg,#ffe3ef 0 12px,#fff 12px 24px)',
];
