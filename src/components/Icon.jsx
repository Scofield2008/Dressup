import { memo } from 'react';
import { ICONS, PAL } from '../lib/icons.js';

// Turns a 16×16 pixel map into a crisp SVG (horizontal runs merged into one rect).
function build(rows) {
  const rects = [];
  rows.forEach((row, y) => {
    const r = row.padEnd(16, '.').slice(0, 16);
    let x = 0;
    while (x < 16) {
      const ch = r[x];
      if (ch === '.') { x++; continue; }
      let w = 1;
      while (x + w < 16 && r[x + w] === ch) w++;
      rects.push({ x, y, w, fill: PAL[ch] || PAL.k });
      x += w;
    }
  });
  return rects;
}
const cache = {};

function Icon({ name, size = 24, className = '', title }) {
  const rows = ICONS[name];
  if (!rows) return null;
  const rects = (cache[name] ||= build(rows));
  return (
    <svg
      className={`px-icon ${className}`}
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
    >
      {title && <title>{title}</title>}
      {rects.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height="1" fill={r.fill} />)}
    </svg>
  );
}
export default memo(Icon);
