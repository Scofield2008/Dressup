// Battle share links: "vote for me!" links you can post anywhere, and the picture that goes with them.
// A link carries a random code the database made (see share_battle in setup.sql), never the battle id.
// Opening it only tells a logged-in person the theme and who shared it; the pictures stay friends-only.

const SITE = (window.DRESUP_CONFIG?.SITE_URL || 'https://dressupy2k.netlify.app').replace(/\/$/, '');
const KEY = 'dresup.voteLink';
const CODE = /^[0-9a-f]{20}$/;
const KEEP_MS = 3 * 24 * 3600 * 1000; // long enough to sign up and confirm your email

export const voteLink = (token) => `${SITE}/?vote=${token}`;

// Take a ?vote= code off the address (so a reload or a screenshot doesn't repeat it) and keep it
// until the person is logged in. Runs once when the app loads.
export function takeVoteCode() {
  try {
    const u = new URL(location.href);
    const code = u.searchParams.get('vote');
    if (code !== null) {
      u.searchParams.delete('vote');
      history.replaceState(history.state, '', u.pathname + (u.search || '') + u.hash);
      if (CODE.test(code)) localStorage.setItem(KEY, JSON.stringify({ code, at: Date.now() }));
    }
  } catch { /* old browser: links just open the app */ }
}
takeVoteCode();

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

export async function battleCard(b, { ended = false } = {}) {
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
  const side = (img, x, name, tilt) => {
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
    g.restore();
  };
  side(ia, 50, b.a.username, -0.03);
  side(ib, 50 + w + gap, b.b.username, 0.03);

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
  g.fillStyle = '#ffe36e'; roundRect(g, 240, 1120, CARD_W - 480, 100, 50); g.fill();
  g.fillStyle = '#35263a'; fitText(g, ended ? 'See the result' : 'Tap the link to vote', CARD_W - 560, 46);
  g.fillText(ended ? 'See the result' : 'Tap the link to vote', CARD_W / 2, 1172);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = "700 34px 'Pixelify Sans', ui-monospace, monospace";
  g.fillText('✦ DressUp ✦ friends-only fashion', CARD_W / 2, 1282);

  ia.close?.(); ib.close?.();
  return new Promise((ok, no) => c.toBlob((x) => (x ? ok(x) : no(new Error('Could not make the picture'))), 'image/png'));
}
