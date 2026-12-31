// Seasonal desktop decorations: fairy lights for Detty December, hearts for Valentine's week,
// green-and-white bunting for Independence Day (1 October). Switch off in Display → Wallpaper.

export function seasonFor(d = new Date()) {
  const m = d.getMonth() + 1;
  const day = d.getDate();
  if (m === 12 || (m === 1 && day <= 6)) return { id: 'december', label: 'Detty December' };
  if (m === 1) return { id: 'harmattan', label: 'Harmattan' };
  if (m === 3) return { id: 'womens', label: "Women's Month" };
  if (m === 4) return { id: 'bloom', label: 'Bloom' };
  if (m === 5) return { id: 'festival', label: 'Festival Szn' };
  if (m >= 6 && m <= 8) return { id: 'summer', label: 'Summer' };
  if (m === 2 && day >= 7 && day <= 15) return { id: 'valentine', label: "Valentine's week" };
  if ((m === 9 && day >= 28) || (m === 10 && day <= 7)) return { id: 'independence', label: 'Independence Day' };
  if (m === 10 || (m === 11 && day <= 2)) return { id: 'spooky', label: 'Spooky Szn' };
  if (m === 11) return { id: 'cozy', label: 'Cozy Szn' };
  return null;
}

const BULBS = ['#ff5a6a', '#ffe066', '#7fb8ff', '#9be36a', '#ff8fbf', '#c9b6ff'];

function Lights() {
  const n = 14;
  const pts = Array.from({ length: n }, (_, i) => ({ x: (i + 0.5) * (100 / n), y: i % 2 ? 16 : 9 }));
  const wire = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ');
  const bulbs = (set) => (
    <svg className={`season-lights bulbs ${set}`} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      {pts.filter((_, i) => (i % 2 ? 'b' : 'a') === set).map((p) => {
        const i = pts.indexOf(p);
        return (
          <g key={i}>
            <ellipse cx={p.x} cy={p.y + 9} rx="2.3" ry="7" fill={BULBS[i % BULBS.length]} opacity=".25" />
            <ellipse cx={p.x} cy={p.y + 9} rx="1.5" ry="6" fill={BULBS[i % BULBS.length]} />
            <ellipse cx={p.x - 0.4} cy={p.y + 7} rx="0.4" ry="1.8" fill="#fff" opacity=".7" />
          </g>
        );
      })}
    </svg>
  );
  return (
    <>
      <svg className="season-lights" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
        <path d={`M0 6 ${wire.replace('M', 'L')} L100 6`} stroke="#2b2238" strokeWidth="0.5" fill="none" vectorEffect="non-scaling-stroke" />
        {pts.map((p, i) => <rect key={i} x={p.x - 0.9} y={p.y + 0.5} width="1.8" height="3" rx="0.3" fill="#2b2238" />)}
      </svg>
      {bulbs('a')}
      {bulbs('b')}
    </>
  );
}

function Bunting() {
  const n = 16;
  return (
    <svg className="season-bunting" viewBox="0 0 100 18" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 2 Q50 9 100 2" stroke="#2b2238" strokeWidth="0.4" fill="none" vectorEffect="non-scaling-stroke" />
      {Array.from({ length: n }, (_, i) => {
        const x = (i + 0.5) * (100 / n);
        const y = 2 + 7 * (1 - ((x - 50) / 50) ** 2) * 0.98;
        return <path key={i} d={`M${x - 2.6} ${y} L${x + 2.6} ${y} L${x} ${y + 9}Z`} fill={i % 2 ? '#ffffff' : '#008751'} stroke="#2b2238" strokeWidth="0.25" vectorEffect="non-scaling-stroke" />;
      })}
    </svg>
  );
}

// what floats across the desktop each season (null = nothing)
const FALL = { december: '✦', valentine: '♥', harmattan: '•', womens: '✿', bloom: '❀', festival: '■', spooky: '🦇', cozy: '🍂', summer: null };

export default function Season({ on = true }) {
  const s = on ? seasonFor() : null;
  if (!s) return null;
  const fall = FALL[s.id] || null;
  const rise = s.id === 'valentine';
  const drift = s.id === 'harmattan';
  return (
    <div className={`season season-${s.id}`} aria-hidden="true">
      {s.id === 'independence' && <Bunting />}
      {(s.id === 'december' || s.id === 'valentine' || s.id === 'festival') && <Lights />}
      {drift && <div className="haze" />}
      {fall && Array.from({ length: drift ? 22 : 12 }, (_, i) => (
        <i key={i} className={rise ? 'rise' : drift ? 'drift' : 'fall'} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 1.7) % 9}s`, animationDuration: `${9 + (i % 4) * 2}s`, fontSize: `${10 + (i % 3) * 5}px` }}>{fall}</i>
      ))}
    </div>
  );
}
