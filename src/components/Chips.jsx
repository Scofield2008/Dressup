export default function Chips({ options, value, onChange, multi = false }) {
  const isOn = (v) => (multi ? value.includes(v) : value === v);
  const toggle = (v) => {
    if (!multi) return onChange(v);
    onChange(isOn(v) ? value.filter((x) => x !== v) : [...value, v]);
  };
  return (
    <div className="chips">
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.value;
        const label = typeof o === 'string' ? o : o.label;
        return (
          <button key={v} type="button" className={`chip ${isOn(v) ? 'on' : ''}`} onClick={() => toggle(v)}>
            {label}
          </button>
        );
      })}
    </div>
  );
}
