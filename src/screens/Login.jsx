import { useState } from 'react';
import Chibi from '../components/Chibi.jsx';
import { db } from '../lib/db.js';
import { DEFAULT_AVATAR } from '../lib/constants.js';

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
    <div className="login">
      <h1 className="logo">Dres Up</h1>
      <div className="room small">
        <Chibi avatar={{ ...DEFAULT_AVATAR, hair: 'afro' }} size={100} />
      </div>
      <form className="panel" onSubmit={submit}>
        <div className="segmented">
          <button type="button" className={mode === 'signin' ? 'on' : ''} onClick={() => setMode('signin')}>Log in</button>
          <button type="button" className={mode === 'signup' ? 'on' : ''} onClick={() => setMode('signup')}>Sign up</button>
        </div>
        {mode === 'signup' && (
          <input className="input" placeholder="Username" value={form.username} onChange={set('username')} required maxLength={20} />
        )}
        <input className="input" type="email" placeholder="Email" value={form.email} onChange={set('email')} required autoComplete="email" />
        <input className="input" type="password" placeholder="Password (6+ characters)" value={form.password} onChange={set('password')} required minLength={6} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
        {error && <p className="error">{error}</p>}
        <button className="btn primary wide" disabled={busy}>{busy ? '…' : mode === 'signup' ? 'Create account' : 'Log in'}</button>
      </form>
    </div>
  );
}
