// "Realistic" mode: your real cut-out photos arranged like a flat-lay moodboard.
const SLOTS = {
  accessories: { top: 1, left: 36, w: 28, h: 13, z: 6 },
  outerwear: { top: 13, left: 4, w: 50, h: 36, z: 1 },
  tops: { top: 13, left: 26, w: 48, h: 30, z: 3 },
  dresses: { top: 12, left: 22, w: 56, h: 58, z: 3 },
  bottoms: { top: 41, left: 27, w: 46, h: 42, z: 2 },
  shoes: { top: 83, left: 30, w: 40, h: 15, z: 4 },
  bags: { top: 44, left: 64, w: 33, h: 27, z: 5 },
};

export default function RealStage({ wearing = [], empty = 'Tap your clothes below to style a fit ✨' }) {
  const hasOuter = wearing.some((i) => i.category === 'outerwear');
  return (
    <div className="real-stage">
      <span className="sparkle s1">✦</span>
      <span className="sparkle s2">✧</span>
      <span className="sparkle s3">✦</span>
      {wearing.length === 0 && <p className="stage-empty">{empty}</p>}
      {wearing.map((item) => {
        let s = SLOTS[item.category] || SLOTS.accessories;
        if (hasOuter && (item.category === 'tops' || item.category === 'dresses')) s = { ...s, left: s.left + 14 };
        return (
          <img
            key={item.id}
            src={item.url}
            alt={item.category}
            className="real-piece"
            style={{ top: `${s.top}%`, left: `${s.left}%`, width: `${s.w}%`, height: `${s.h}%`, zIndex: s.z }}
          />
        );
      })}
    </div>
  );
}
