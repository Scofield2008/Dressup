// Shown once to people who signed up before the Terms existed (or after the Terms change).
import { useState } from 'react';
import Icon from './Icon.jsx';
import { Window } from './Win.jsx';
import { db } from '../lib/db.js';
import { PRIVACY_URL, TERMS_URL } from '../lib/legal.js';

export default function Consent({ onDone }) {
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const accept = async (e) => {
    e.preventDefault();
    if (!agree) return setErr('Tick the box to carry on.');
    setBusy(true); setErr('');
    try { await db.acceptTerms(); onDone(); } catch (e2) { setErr(e2.message || 'Could not save. Try again.'); setBusy(false); }
  };
  return (
    <div className="login-wrap">
      <Window title="Before you carry on" icon="info" className="login-win">
        <form onSubmit={accept} style={{ display: 'grid', gap: 10 }}>
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <Icon name="sparkle" size={44} />
            <p style={{ fontWeight: 700 }}>DressUp now has Terms and a Privacy Policy. They’re short and in plain English.</p>
          </div>
          <ul className="consent-points">
            <li>DressUp is for ages 13 and up.</li>
            <li>Only your friends see your closet, posts and room. We don’t sell your data or show ads.</li>
            <li>Be kind. You can report or block anyone, from their profile, post or chat.</li>
            <li>Coins are just for fun. They can’t be bought or turned into real money.</li>
          </ul>
          <label className="check-row agree">
            <input type="checkbox" id="agree" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>I’m 13 or older and I agree to the <a href={TERMS_URL} target="_blank" rel="noopener">Terms</a> and <a href={PRIVACY_URL} target="_blank" rel="noopener">Privacy Policy</a>.</span>
          </label>
          {err && <p className="error">{err}</p>}
          <button className="b go default wide" disabled={busy}>{busy ? 'Saving…' : 'Continue'}</button>
          <button type="button" className="b sm" onClick={() => db.signOut()}>Log off</button>
        </form>
      </Window>
    </div>
  );
}
