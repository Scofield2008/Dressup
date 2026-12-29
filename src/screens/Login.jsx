import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { Window } from '../components/Win.jsx';
import { db } from '../lib/db.js';

// Password rule: 8+ characters with at least one letter and one number.
function passwordProblem(pw) {
  if (pw.length < 8) return 'Password needs at least 8 characters.';
  if (!/[a-z]/i.test(pw) || !/\d/.test(pw)) return 'Use at least one letter and one number.';
  return '';
}
const USERNAME = /^[a-z0-9_.]{3,20}$/;

export default function Login() {
  const [mode, setMode] = useState('signin'); // signin | signup | code | forgot | reset
  const [form, setForm] = useState({ username: '', email: '', password: '', code: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: k === 'username' ? e.target.value.toLowerCase().replace(/\s/g, '') : e.target.value }));
  const go = (m) => { setMode(m); setError(''); setInfo(''); };

  async function run(fn) {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  const submit = (e) => {
    e.preventDefault();
    const email = form.email.trim().toLowerCase();
    if (mode === 'signin') {
      return run(async () => {
        try {
          await db.signIn({ email, password: form.password });
        } catch (err) {
          if (err.code === 'email_not_confirmed') {
            await db.resendCode(email).catch(() => {});
            go('code');
            setInfo(`We sent a new 6-digit code to ${email}.`);
            return;
          }
          throw err;
        }
      });
    }
    if (mode === 'signup') {
      if (!USERNAME.test(form.username)) return setError('Username: 3–20 letters, numbers, _ or . (no spaces).');
      const p = passwordProblem(form.password);
      if (p) return setError(p);
      return run(async () => {
        const r = await db.signUp({ email, password: form.password, username: form.username });
        if (r.needsCode) {
          go('code');
          setInfo(`We sent a 6-digit code to ${email}. Check spam too.`);
        }
      });
    }
    if (mode === 'code') {
      return run(async () => {
        await db.verifyCode(email, form.code, 'signup');
      });
    }
    if (mode === 'forgot') {
      return run(async () => {
        await db.sendPasswordReset(email);
        go('reset');
        setInfo(`If ${email} has an account, a reset code is on its way.`);
      });
    }
    if (mode === 'reset') {
      const p = passwordProblem(form.password);
      if (p) return setError(p);
      return run(async () => {
        await db.verifyCode(email, form.code, 'recovery');
        await db.setNewPassword(form.password);
      });
    }
  };

  const titles = {
    signin: 'Log On to Dres Up',
    signup: 'Create an account',
    code: 'Confirm your email',
    forgot: 'Forgot password',
    reset: 'Choose a new password',
  };
  const intro = {
    signin: 'Type your email and password to log on.',
    signup: 'Make an account so your closet syncs and your friends can find you by @username.',
    code: 'Enter the 6-digit code from the email we sent you.',
    forgot: "Enter your email and we'll send you a reset code.",
    reset: 'Enter the code from your email and a new password.',
  };

  const pwField = (label, auto) => (
    <label className="label">
      {label}
      <div className="row" style={{ flexWrap: 'nowrap' }}>
        <input className="field" type={show ? 'text' : 'password'} value={form.password} onChange={set('password')} required minLength={8} autoComplete={auto} />
        <button type="button" className="b sm" onClick={() => setShow((x) => !x)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>
      </div>
    </label>
  );

  return (
    <div className="login-wrap">
      <Window title={titles[mode]} icon={mode === 'code' || mode === 'reset' ? 'info' : 'me'} className="login-win">
        <form onSubmit={submit} style={{ display: 'grid', gap: 10 }}>
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <Icon name={mode === 'code' || mode === 'reset' || mode === 'forgot' ? 'chat' : 'sparkle'} size={44} />
            <p style={{ fontWeight: 700 }}>{intro[mode]}</p>
          </div>

          {mode === 'signup' && (
            <label className="label">Username
              <input className="field" value={form.username} onChange={set('username')} required maxLength={20} autoCapitalize="none" autoCorrect="off" placeholder="e.g. tosan.fits" />
            </label>
          )}
          {(mode === 'signin' || mode === 'signup' || mode === 'forgot' || ((mode === 'code' || mode === 'reset') && !form.email)) && (
            <label className="label">Email<input className="field" type="email" value={form.email} onChange={set('email')} required autoComplete="email" autoCapitalize="none" /></label>
          )}
          {(mode === 'code' || mode === 'reset') && (
            <label className="label">6-digit code
              <input className="field code-field" inputMode="numeric" autoComplete="one-time-code" maxLength={10} value={form.code} onChange={set('code')} required placeholder="••••••" />
            </label>
          )}
          {mode === 'signin' && pwField('Password', 'current-password')}
          {mode === 'signup' && pwField('Password (8+ characters, a letter and a number)', 'new-password')}
          {mode === 'reset' && pwField('New password', 'new-password')}

          {info && <p className="muted">{info}</p>}
          {mode === 'code' && <p className="muted" style={{ fontSize: 12 }}>Got a link instead of a code? Tap it in the email, then come back and log in.</p>}
          {error && <p className="error">{error}</p>}

          <button className="b go default wide" disabled={busy}>
            {busy ? '…' : { signin: 'OK', signup: 'Create account', code: 'Confirm', forgot: 'Send code', reset: 'Save new password' }[mode]}
          </button>

          <div className="row">
            {mode === 'signin' && (
              <>
                <button type="button" className="b sm grow" onClick={() => go('signup')}>New? Sign up</button>
                <button type="button" className="b sm grow" onClick={() => go('forgot')}>Forgot password?</button>
              </>
            )}
            {mode === 'signup' && <button type="button" className="b sm grow" onClick={() => go('signin')}>I have an account</button>}
            {mode === 'code' && (
              <>
                <button type="button" className="b sm grow" disabled={busy} onClick={() => run(async () => { await db.resendCode(form.email.trim().toLowerCase()); setInfo('New code sent. It can take a minute.'); })}>Send a new code</button>
                <button type="button" className="b sm grow" onClick={() => go('signin')}>Back to log in</button>
              </>
            )}
            {(mode === 'forgot' || mode === 'reset') && <button type="button" className="b sm grow" onClick={() => go('signin')}>Back to log in</button>}
          </div>
          <p className="muted" style={{ fontSize: 12 }}>Your closet and posts are private to you and the friends you accept.</p>
        </form>
      </Window>
    </div>
  );
}
