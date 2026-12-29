export default function Boot({ out, msg = 'Starting DressUp…' }) {
  return (
    <div className={`boot ${out ? 'out' : ''}`} aria-live="polite">
      <div className="logo">DressUp</div>
      <div className="sub">2000</div>
      <div className="bar"><div><i /><i /><i /></div></div>
      <p>{msg}</p>
    </div>
  );
}
