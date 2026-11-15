export default function Boot({ out, msg = 'Starting Dres Up…' }) {
  return (
    <div className={`boot ${out ? 'out' : ''}`} aria-live="polite">
      <div className="logo">Dres Up</div>
      <div className="sub">2000</div>
      <div className="bar"><div><i /><i /><i /></div></div>
      <p>{msg}</p>
    </div>
  );
}
