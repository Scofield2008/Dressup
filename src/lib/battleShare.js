// Battle share links: "vote for me!" links you can post anywhere, and the picture that goes with them.
// A link carries a random code the database made (see share_battle in setup.sql), never the battle id.
// Opening it only tells a logged-in person the theme and who shared it; the pictures stay friends-only.

const SITE = (window.DRESUP_CONFIG?.SITE_URL || 'https://dressupy2k.netlify.app').replace(/\/$/, '');
const KEY = 'dresup.voteLink';
const CODE = /^[0-9a-f]{20}$/;
const KEEP_MS = 3 * 24 * 3600 * 1000; // long enough to sign up and confirm your email

// Links look like https://…/vote/<code>. On Android, the app opens these itself (App Links: only /vote/,
// so password-reset and email links still open in the browser). Older ?vote=<code> links still work.
export const voteLink = (token) => `${SITE}/vote/${token}`;

export function codeFromUrl(href) {
  try {
    const u = new URL(href);
    const m = u.pathname.match(/^\/vote\/([0-9a-f]{20})\/?$/);
    const code = m ? m[1] : u.searchParams.get('vote');
    return code && CODE.test(code) ? code : null;
  } catch { return null; }
}
function keep(code) {
  try { localStorage.setItem(KEY, JSON.stringify({ code, at: Date.now() })); } catch { /* private mode */ }
}

// Take the code off the address (so a reload or a screenshot doesn't repeat it) and keep it until the
// person is logged in. Runs once when the app loads.
export function takeVoteCode() {
  try {
    const u = new URL(location.href);
    const isPath = /^\/vote\//.test(u.pathname);
    if (!isPath && !u.searchParams.has('vote')) return;
    const code = codeFromUrl(location.href);
    u.searchParams.delete('vote');
    history.replaceState(history.state, '', (isPath ? '/' : u.pathname) + (u.search || '') + u.hash);
    if (code) keep(code);
  } catch { /* old browser: links just open the app */ }
}
takeVoteCode();

// In the Android app, a tapped vote link arrives as an "app URL" instead of a page load.
export async function listenForAppLinks(onCode) {
  try {
    const { Capacitor } = await import('@capacitor/core');
    if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable('App')) return; // older APKs: links open the browser
    const { App } = await import('@capacitor/app');
    const take = (url) => { const code = url && codeFromUrl(url); if (code) { keep(code); onCode(code); } };
    App.addListener('appUrlOpen', (e) => take(e.url));
    take((await App.getLaunchUrl())?.url);
  } catch { /* no plugin: nothing to do */ }
}

export function pendingVoteCode() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    if (v && CODE.test(v.code) && Date.now() - v.at < KEEP_MS) return v.code;
  } catch { /* ignore */ }
  return null;
}
export function clearVoteCode() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}

// ── the share card: both looks side by side, the theme, and a nudge to vote ──
async function loadImage(url) {
  // fetch + bitmap keeps the canvas exportable (a plain <img> from storage would taint it)
  const blob = await (await fetch(url)).blob();
  if (typeof createImageBitmap === 'function') {
    try { return await createImageBitmap(blob); } catch { /* fall through */ }
  }
  const img = new Image();
  img.src = URL.createObjectURL(blob);
  await img.decode();
  return img;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function fitText(g, text, max, size, weight = 700) {
  let s = size;
  do { g.font = `${weight} ${s}px 'Pixelify Sans', ui-monospace, monospace`; s -= 2; } while (g.measureText(text).width > max && s > 20);
}

export const CARD_W = 1080;
export const CARD_H = 1350;

export const SITE_URL = SITE;

// For a finished battle the card shows the result: a crown on the winner, everyone's share of the votes.
export async function battleCard(b, { ended = false } = {}) {
  const total = (b.votesA || 0) + (b.votesB || 0);
  const result = ended && b.votesA != null ? {
    w: b.votesA > b.votesB ? 'a' : b.votesB > b.votesA ? 'b' : 'draw',
    pa: total ? Math.round((b.votesA / total) * 100) : 50,
  } : null;
  try { await document.fonts?.load("700 64px 'Pixelify Sans'"); } catch { /* system font is fine */ }
  const [ia, ib] = await Promise.all([loadImage(b.a.url), loadImage(b.b.url)]);
  const c = document.createElement('canvas');
  c.width = CARD_W; c.height = CARD_H;
  const g = c.getContext('2d');

  // backdrop
  const bg = g.createLinearGradient(0, 0, CARD_W, CARD_H);
  bg.addColorStop(0, '#2b1a5e'); bg.addColorStop(0.55, '#7b3fb8'); bg.addColorStop(1, '#ff7ab6');
  g.fillStyle = bg; g.fillRect(0, 0, CARD_W, CARD_H);
  g.globalAlpha = 0.18; g.fillStyle = '#fff';
  for (let i = 0; i < 60; i++) { const x = (i * 197) % CARD_W, y = (i * 331) % CARD_H, r = 2 + (i % 3) * 2; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  g.globalAlpha = 1;

  // header
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffe36e'; fitText(g, 'FIT BATTLE', CARD_W - 120, 104);
  g.fillText('FIT BATTLE', CARD_W / 2, 120);
  g.fillStyle = 'rgba(255,255,255,.95)';
  roundRect(g, 120, 196, CARD_W - 240, 92, 46); g.fill();
  g.fillStyle = '#35263a'; fitText(g, b.theme, CARD_W - 300, 52);
  g.fillText(b.theme, CARD_W / 2, 243);

  // the two looks
  const top = 340, w = 450, h = 640, gap = CARD_W - 2 * w - 2 * 50;
  const crown = (cx, cy, size) => {
    g.save(); g.translate(cx, cy);
    g.fillStyle = '#ffe36e'; g.strokeStyle = '#35263a'; g.lineWidth = 7; g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(-size, size * 0.5); g.lineTo(-size, -size * 0.45); g.lineTo(-size * 0.5, 0); g.lineTo(0, -size * 0.7);
    g.lineTo(size * 0.5, 0); g.lineTo(size, -size * 0.45); g.lineTo(size, size * 0.5); g.closePath();
    g.fill(); g.stroke();
    g.fillStyle = '#ff5c8a'; [-size * 0.55, 0, size * 0.55].forEach((x) => { g.beginPath(); g.arc(x, size * 0.2, size * 0.12, 0, Math.PI * 2); g.fill(); });
    g.restore();
  };
  const side = (img, x, name, tilt, key) => {
    g.save();
    g.translate(x + w / 2, top + h / 2); g.rotate(tilt); g.translate(-w / 2, -h / 2);
    g.fillStyle = 'rgba(0,0,0,.28)'; roundRect(g, 10, 14, w, h, 28); g.fill();
    g.fillStyle = '#fff'; roundRect(g, 0, 0, w, h, 28); g.fill();
    g.save(); roundRect(g, 16, 16, w - 32, h - 100, 20); g.clip();
    g.fillStyle = '#f3eefc'; g.fillRect(16, 16, w - 32, h - 100);
    const s = Math.min((w - 32) / img.width, (h - 100) / img.height);
    g.drawImage(img, 16 + (w - 32 - img.width * s) / 2, 16 + (h - 100 - img.height * s) / 2, img.width * s, img.height * s);
    g.restore();
    g.fillStyle = '#35263a'; fitText(g, `@${name}`, w - 40, 40);
    g.fillText(`@${name}`, w / 2, h - 42);
    if (result && result.w !== 'draw' && result.w !== key) { g.fillStyle = 'rgba(43,26,94,.38)'; roundRect(g, 0, 0, w, h, 28); g.fill(); }
    if (result) {
      const pct = key === 'a' ? result.pa : 100 - result.pa;
      const win = result.w === key;
      g.fillStyle = win ? '#ffe36e' : '#fff'; roundRect(g, w / 2 - 110, h - 150, 220, 74, 37); g.fill();
      g.lineWidth = 5; g.strokeStyle = '#35263a'; g.stroke();
      g.fillStyle = '#35263a'; g.font = "700 46px 'Pixelify Sans', ui-monospace, monospace"; g.fillText(`${pct}%`, w / 2, h - 112);
    }
    g.restore();
    if (result && result.w === key) crown(x + w / 2, top - 8, 62);
  };
  side(ia, 50, b.a.username, -0.03, 'a');
  side(ib, 50 + w + gap, b.b.username, 0.03, 'b');

  // VS badge
  g.save(); g.translate(CARD_W / 2, top + h / 2);
  g.fillStyle = '#ffe36e'; g.beginPath();
  for (let i = 0; i < 20; i++) { const r = i % 2 ? 70 : 96, a = (i / 20) * Math.PI * 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = '#35263a'; g.stroke();
  g.fillStyle = '#35263a'; g.font = "700 60px 'Pixelify Sans', ui-monospace, monospace"; g.fillText('VS', 0, 4);
  g.restore();

  // call to action
  g.fillStyle = '#fff'; fitText(g, ended ? 'The votes are in ✦' : 'Who wore it better?', CARD_W - 120, 70);
  g.fillText(ended ? 'The votes are in ✦' : 'Who wore it better?', CARD_W / 2, 1060);
  const pill = result ? (result.w === 'draw' ? "It's a draw!" : `@${b[result.w].username} wins!`) : ended ? 'See the result' : 'Tap the link to vote';
  g.fillStyle = '#ffe36e'; roundRect(g, 200, 1120, CARD_W - 400, 100, 50); g.fill();
  g.fillStyle = '#35263a'; fitText(g, pill, CARD_W - 480, 46);
  g.fillText(pill, CARD_W / 2, 1172);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = "700 34px 'Pixelify Sans', ui-monospace, monospace";
  g.fillText('✦ DressUp ✦ friends-only fashion', CARD_W / 2, 1282);

  ia.close?.(); ib.close?.();
  return new Promise((ok, no) => c.toBlob((x) => (x ? ok(x) : no(new Error('Could not make the picture'))), 'image/png'));
}
