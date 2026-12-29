// Retro pop-up dialogs (replace the phone's built-in alert/confirm/prompt).
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import Icon from './Icon.jsx';

const Ctx = createContext(null);
export const useDialog = () => useContext(Ctx);

export function DialogProvider({ children }) {
  const [dlg, setDlg] = useState(null);
  const inputRef = useRef(null);

  const open = useCallback((opts) => new Promise((resolve) => setDlg({ ...opts, resolve })), []);
  const api = useMemo(() => ({
    alert: (message, o = {}) => open({ kind: 'alert', icon: 'info', title: 'Dres Up', message, ...o }),
    confirm: (message, o = {}) => open({ kind: 'confirm', icon: 'question', title: 'Confirm', message, ...o }),
    prompt: (message, def = '', o = {}) => open({ kind: 'prompt', icon: 'question', title: 'Dres Up', message, def, ...o }),
  }), [open]);

  const close = (value) => {
    dlg?.resolve(value);
    setDlg(null);
  };

  return (
    <Ctx.Provider value={api}>
      {children}
      {dlg && (
        <div className="dlg-backdrop" onClick={() => close(dlg.kind === 'confirm' ? false : null)}>
          <form
            className="win dlg"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              close(dlg.kind === 'prompt' ? inputRef.current.value : true);
            }}
            role="alertdialog"
            aria-label={dlg.title}
          >
            <header className="win-title">
              <span className="win-title-text">{dlg.title}</span>
              <div className="win-ctrls">
                <button type="button" className="win-ctrl close" onClick={() => close(dlg.kind === 'confirm' ? false : null)} aria-label="Close"><Icon name="close" size={14} /></button>
              </div>
            </header>
            <div className="dlg-body">
              <Icon name={dlg.icon} size={36} />
              <div className="dlg-msg">
                <p>{dlg.message}</p>
                {dlg.kind === 'prompt' && <input ref={inputRef} className="field" defaultValue={dlg.def} autoFocus maxLength={40} />}
              </div>
            </div>
            <div className="dlg-btns">
              <button className="b default" type="submit">{dlg.ok || 'OK'}</button>
              {dlg.kind !== 'alert' && <button className="b" type="button" onClick={() => close(dlg.kind === 'confirm' ? false : null)}>{dlg.cancel || 'Cancel'}</button>}
            </div>
          </form>
        </div>
      )}
    </Ctx.Provider>
  );
}
