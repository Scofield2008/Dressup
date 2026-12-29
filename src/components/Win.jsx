// Y2K desktop building blocks: windows, tabs, group boxes, progress bars.
import Icon from './Icon.jsx';

export function Window({ title, icon, onClose, onMin, menu, status, children, className = '', bodyClass = '' }) {
  return (
    <section className={`win ${className}`} aria-label={title}>
      <header className="win-title">
        {icon && <Icon name={icon} size={18} />}
        <span className="win-title-text">{title}</span>
        <div className="win-ctrls">
          <button className="win-ctrl" onClick={onMin || onClose} aria-label="Minimize"><Icon name="min" size={14} /></button>
          <button className="win-ctrl" tabIndex={-1} aria-hidden="true"><Icon name="max" size={14} /></button>
          {onClose && <button className="win-ctrl close" onClick={onClose} aria-label="Close"><Icon name="close" size={14} /></button>}
        </div>
      </header>
      {menu && (
        <nav className="win-menu">
          {menu.map((m) => (
            <button key={m.label} className={m.on ? 'on' : ''} onClick={m.onClick} disabled={!m.onClick}>
              <u>{m.label[0]}</u>{m.label.slice(1)}
            </button>
          ))}
        </nav>
      )}
      <div className={`win-body ${bodyClass}`}>{children}</div>
      {status && <footer className="win-status"><span>{status}</span><i className="grip" /></footer>}
    </section>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} className={`tab-x ${value === t.id ? 'on' : ''}`} onClick={() => onChange(t.id)}>
          {t.icon && <Icon name={t.icon} size={14} />} {t.label}
        </button>
      ))}
    </div>
  );
}

export function Group({ label, children, className = '' }) {
  return (
    <fieldset className={`group ${className}`}>
      {label && <legend>{label}</legend>}
      {children}
    </fieldset>
  );
}

export function Progress({ value = 0, busy = false }) {
  const blocks = 18;
  const on = busy ? null : Math.round((value / 100) * blocks);
  return (
    <div className={`progress ${busy ? 'busy' : ''}`} role="progressbar" aria-valuenow={busy ? undefined : Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      {busy ? <div className="progress-run">{Array.from({ length: 4 }, (_, i) => <i key={i} />)}</div>
        : Array.from({ length: blocks }, (_, i) => <i key={i} className={i < on ? 'on' : ''} />)}
    </div>
  );
}

export function Swatches({ colors, value, onChange, label = 'colour' }) {
  return (
    <div className="swatches">
      {colors.map((c) => (
        <button key={c} type="button" className={`sw ${value === c ? 'on' : ''}`} style={{ background: c }} onClick={() => onChange(c)} aria-label={`${label} ${c}`} />
      ))}
    </div>
  );
}

export function Options({ options, value, onChange, multi = false }) {
  const isOn = (v) => (multi ? value.includes(v) : value === v);
  const toggle = (v) => (!multi ? onChange(v) : onChange(isOn(v) ? value.filter((x) => x !== v) : [...value, v]));
  return (
    <div className="opts">
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.value;
        return (
          <button key={v} type="button" className={`opt ${isOn(v) ? 'on' : ''}`} onClick={() => toggle(v)} aria-pressed={isOn(v)}>
            {typeof o !== 'string' && o.icon && <Icon name={o.icon} size={16} />}
            {typeof o === 'string' ? o : o.label}
          </button>
        );
      })}
    </div>
  );
}
