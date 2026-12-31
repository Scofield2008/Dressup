// One shared timer for the characters' blinks and glances. Each one is a short burst set by a class on
// <html>, so between bursts nothing redraws. Pauses while the app is hidden; off with reduced motion.
let started = false;

export function startIdle() {
  if (started || typeof window === 'undefined') return;
  started = true;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  const later = (fn, ms) => setTimeout(() => (document.hidden ? later(fn, 1500) : fn()), ms);
  const blink = () => {
    root.classList.add('i-blink');
    setTimeout(() => root.classList.remove('i-blink'), 130);
    later(blink, 3200 + Math.random() * 2800);
  };
  const looks = ['l', '', 'r', ''];
  let n = 0;
  const look = () => {
    const v = looks[n++ % looks.length];
    if (v) root.dataset.look = v; else delete root.dataset.look;
    later(look, v ? 1100 + Math.random() * 600 : 2600 + Math.random() * 2500);
  };
  later(blink, 1800);
  later(look, 3500);
}
