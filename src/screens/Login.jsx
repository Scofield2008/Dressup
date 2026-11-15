import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { Window } from '../components/Win.jsx';
import { db } from '../lib/db.js';

export default function Login() {
  const [mode, setMode] = useState('signin');
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'signup') await db.signUp(form);
      else await db.signIn(form);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <div className="login-wrap">
      <Window title={mode === 'signup' ? 'Create an account' : 'Log On to Dres Up'} icon="me" className="login-win">
        <form onSubmit={submit} style={{ display: 'grid', gap: 10 }}>
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <Icon name="sparkle" size={44} />
            <p style={{ fontWeight: 700 }}>{mode === 'signup' ? 'Make an account so your closet syncs and your friends can see your fits.' : 'Type your email and password to log on.'}</p>
          </div>
          {mode === 'signup' && (
            <label className="label">Username<input className="field" value={form.username} onChange={set('username')} required maxLength={20} /></label>
          )}
          <label className="label">Email<input className="field" type="email" value={form.email} onChange={set('email')} required autoComplete="email" /></label>
          <label className="label">Password<input className="field" type="password" value={form.password} onChange={set('password')} required minLength={6} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></label>
          {error && <p className="error">{error}</p>}
          <div className="row">
            <button type="button" className="b grow" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setError(''); }}>
              {mode === 'signup' ? 'I have an account' : 'New? Sign up'}
            </button>
            <button className="b go default grow" disabled={busy}>{busy ? '…' : 'OK'}</button>
          </div>
        </form>
      </Window>
    </div>
  );
}
