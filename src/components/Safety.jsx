// Report and block: one small pop-up used on profiles, posts, comments, chats and the market.
// Reports go to the app owner only. The reported person is never told who reported them.
import { useState } from 'react';
import Icon from './Icon.jsx';
import { db } from '../lib/db.js';
import { REPORT_REASONS } from '../lib/legal.js';

const WHAT = { user: 'this account', post: 'this post', comment: 'this comment', message: 'their latest message', design: 'this design' };

export function ReportDialog({ person, kind = 'user', refId = null, onClose, onDone, notify }) {
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [block, setBlock] = useState(kind !== 'user' ? false : true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const send = async (e) => {
    e.preventDefault();
    if (!reason) return setErr('Pick a reason.');
    setBusy(true); setErr('');
    try {
      await db.report({ target: person.id, kind, ref: refId, reason, note: note.trim(), block });
      notify?.(block ? `Reported and blocked @${person.username}` : 'Thanks. We’ll take a look.');
      onDone?.({ blocked: block });
      onClose();
    } catch (e2) {
      setErr(e2.message || 'Could not send the report.');
      setBusy(false);
    }
  };
  return (
    <div className="dlg-backdrop" onClick={onClose}>
      <form className="win dlg report-dlg" onClick={(e) => e.stopPropagation()} onSubmit={send} role="dialog" aria-label="Report">
        <header className="win-title">
          <span className="win-title-text">Report {WHAT[kind]}</span>
          <div className="win-ctrls"><button type="button" className="win-ctrl close" onClick={onClose} aria-label="Close"><Icon name="close" size={14} /></button></div>
        </header>
        <div className="win-body" style={{ display: 'grid', gap: 8 }}>
          <p className="muted" style={{ margin: 0 }}>What’s wrong with {WHAT[kind]} from @{person.username}? They won’t know it was you.</p>
          <div className="report-reasons" role="radiogroup">
            {REPORT_REASONS.map(([id, label]) => (
              <label key={id} className={`report-reason ${reason === id ? 'on' : ''}`}>
                <input type="radio" name="reason" value={id} checked={reason === id} onChange={() => setReason(id)} /> {label}
              </label>
            ))}
          </div>
          <textarea className="field" rows={2} maxLength={500} placeholder="Anything else? (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
          <label className="check-row"><input type="checkbox" checked={block} onChange={(e) => setBlock(e.target.checked)} /> Also block @{person.username}</label>
          {reason === 'self_harm' && <p className="report-help">If they’re in danger right now, contact someone you trust or local emergency services. In Nigeria you can call 112.</p>}
          {err && <p className="err" role="alert">{err}</p>}
        </div>
        <div className="dlg-btns">
          <button className="b default pink" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send report'}</button>
          <button className="b" type="button" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

// A blocked person can't find you, message you, send requests or see your stuff. Unblock any time in Friends.
export async function blockPerson(dialog, person, notify) {
  const ok = await dialog.confirm(`Block @${person.username}? You’ll stop being friends, and they won’t be able to find you, message you or send you requests. You can unblock them later in Friends.`, { icon: 'warn', title: 'Block', ok: 'Block' });
  if (!ok) return false;
  try {
    await db.blockUser(person.id);
    notify?.(`Blocked @${person.username}`);
    return true;
  } catch (e) {
    notify?.(e.message || 'Could not block');
    return false;
  }
}

// The little "⋯" menu: Report, and Block when it makes sense.
export function SafetyMenu({ person, kind = 'user', refId = null, dialog, notify, onBlocked, canBlock = true, small = false }) {
  const [open, setOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  if (!person?.id) return null;
  return (
    <span className="safety">
      <button type="button" className={`b sm icon-only ${small ? 'tiny' : ''}`} aria-label="More: report or block" aria-expanded={open} onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}><Icon name="flag" size={small ? 12 : 16} /></button>
      {open && (
        <>
          <span className="scrim clear" onClick={() => setOpen(false)} />
          <span className="safety-menu" role="menu">
            <button type="button" role="menuitem" onClick={() => { setOpen(false); setReporting(true); }}><Icon name="flag" size={14} /> Report</button>
            {canBlock && (
              <button type="button" role="menuitem" onClick={async () => { setOpen(false); if (await blockPerson(dialog, person, notify)) onBlocked?.(); }}><Icon name="block" size={14} /> Block @{person.username}</button>
            )}
          </span>
        </>
      )}
      {reporting && <ReportDialog person={person} kind={kind} refId={refId} notify={notify} onClose={() => setReporting(false)} onDone={({ blocked }) => blocked && onBlocked?.()} />}
    </span>
  );
}
