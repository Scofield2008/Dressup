import { useEffect, useState } from 'react';
import { PRIVACY_URL, TERMS_URL } from '../lib/legal.js';
import Icon from '../components/Icon.jsx';
import { Window } from '../components/Win.jsx';
import { db } from '../lib/db.js';
import { pendingVoteCode } from '../lib/battleShare.js';

// Password rule: 8+ characters with at least one letter and one number.
function passwordProblem(pw) {
  if (pw.length < 8) return 'Password needs at least 8 characters.';
  if (!/[a-z]/i.test(pw) || !/\d/.test(pw)) return 'Use at least one letter and one number.';
  return '';
}
const USERNAME = /^[a-z0-9_.]{3,20}$/;

// Supabase's own wording is technical; say what happened and what to do.
function friendly(err) {
  const m = String(err?.message || err || '');
  const code = err?.code || '';
  if (/failed to fetch|network|load failed|fetch/i.test(m)) return "Can't reach DressUp right now. Check your internet and try again. If it keeps happening, the server may be waking up: give it a minute.";
  if (code === 'over_email_send_rate_limit' || /only request this after|rate limit/i.test(m)) {
    const s = m.match(/after (\d+) seconds?/)?.[1];
    return `Too many emails in a row. Wait ${s ? `${s} seconds` : 'a minute'} and try again.`;
  }
  if (code === 'over_request_rate_limit') return 'Too many tries. Wait a minute and try again.';
  if (code === 'weak_password' || /password should/i.test(m)) return 'That password is too easy to guess. Try a longer one.';
  if (/invalid email|unable to validate email/i.test(m)) return "That email address doesn't look right.";
  return m || 'Something went wrong. Try again.';
}
const COOLDOWN = 60;

export default function Login() {
  const [mode, setMode] = useState('signin'); // signin | signup | code | forgot | reset
  const [voteWaiting] = useState(() => !!pendingVoteCode());
  const [form, setForm] = useState({ username: '', email: '', password: '', code: '' });
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: k === 'username' ? e.target.value.toLowerCase().replace(/\s/g, '') : e.target.value }));
  const go = (m) => { setMode(m); setError(''); setInfo(''); };
  // "send a new code" waits out Supabase's 60-second limit instead of failing
  const [wait, setWait] = useState(0);
  useEffect(() => {
    if (!wait) return;
    const t = setTimeout(() => setWait((w) => Math.max(0, w - 1)), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function run(fn) {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(friendly(err));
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
            setWait(COOLDOWN);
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
      if (!agree) return setError('Tick the box to say you’re 13 or older and agree to the Terms and Privacy Policy.');
      return run(async () => {
        const r = await db.signUp({ email, password: form.password, username: form.username });
        if (r.needsCode) {
          go('code');
          setWait(COOLDOWN);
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
      // Go straight to the code screen: sending the email can take a few seconds on the server,
      // and there's no reason to make you watch a spinner while it does.
      if (!/^\S+@\S+\.\S+$/.test(email)) return setError("That email address doesn't look right.");
      go('reset');
      setWait(COOLDOWN);
      setInfo(`Sending a reset code to ${email}… It usually arrives within a minute. Check spam too.`);
      db.sendPasswordReset(email)
        .then(() => setInfo(`If ${email} has an account, a reset code is on its way. Check spam too.`))
        .catch((err) => { setWait(0); setInfo(''); setError(friendly(err)); });
      return undefined;
    }
    if (mode === 'reset') {
      const p = passwordProblem(form.password);
      if (p) return setError(p);
      return run(async () => {
        setInfo('Checking the code…');
        try {
          await db.verifyCode(email, form.code, 'recovery');
        } catch (err) {
          setInfo('');
          throw new Error(/expired|invalid/i.test(err.message) ? 'That code is wrong or expired. Tap "Send a new code".' : err.message);
        }
        setInfo('Code OK. Saving your new password…');
        await db.setNewPassword(form.password);
      });
    }
  };

  const titles = {
    signin: 'Log On to DressUp',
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
        {voteWaiting && (mode === 'signin' || mode === 'signup') && (
          <div className="vote-banner" role="status"><Icon name="vs" size={22} /><span>A friend wants your vote in a <b>Fit Battle</b> ✦ {mode === 'signup' ? 'Make your account and we’ll take you there.' : 'Log in or sign up and we’ll take you there.'}</span></div>
        )}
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
              <input className="field code-field" inputMode="numeric" autoComplete="one-time-code" maxLength={10} value={form.code} required placeholder="••••••"
                onChange={(e) => {
                  set('code')(e);
                  // the whole code is in: confirm straight away (sign-up only; a reset still needs the new password)
                  if (mode === 'code' && !busy && /^\d{6}$/.test(e.target.value.replace(/\s/g, ''))) {
                    const email = form.email.trim().toLowerCase();
                    run(() => db.verifyCode(email, e.target.value, 'signup'));
                  }
                }} />
            </label>
          )}
          {mode === 'signin' && pwField('Password', 'current-password')}
          {mode === 'signup' && pwField('Password (8+ characters, a letter and a number)', 'new-password')}
          {mode === 'signup' && (
            <label className="check-row agree">
              <input type="checkbox" id="agree" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              <span>I’m 13 or older and I agree to the <a href={TERMS_URL} target="_blank" rel="noopener">Terms</a> and <a href={PRIVACY_URL} target="_blank" rel="noopener">Privacy Policy</a>.</span>
            </label>
          )}
          {mode === 'reset' && pwField('New password', 'new-password')}

          {info && <p className="muted">{info}</p>}
          {mode === 'code' && <p className="muted" style={{ fontSize: 12 }}>Got a link instead of a code? Tap it in the email, then come back and log in.</p>}
          {error && <p className="error">{error}</p>}

          <button className="b go default wide" disabled={busy}>
            {busy
              ? { signin: 'Logging on…', signup: 'Creating your account…', code: 'Checking the code…', forgot: 'Sending…', reset: 'Saving…' }[mode]
              : { signin: 'OK', signup: 'Create account', code: 'Confirm', forgot: 'Send code', reset: 'Save new password' }[mode]}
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
                <button type="button" className="b sm grow" disabled={busy || wait > 0} onClick={() => run(async () => { await db.resendCode(form.email.trim().toLowerCase()); setWait(COOLDOWN); setInfo('New code sent. It can take a minute, so check spam too.'); })}>{wait > 0 ? `New code in ${wait}s` : 'Send a new code'}</button>
                <button type="button" className="b sm grow" onClick={() => go('signin')}>Back to log in</button>
              </>
            )}
            {mode === 'reset' && (
              <button type="button" className="b sm grow" disabled={busy || wait > 0} onClick={() => run(async () => { await db.sendPasswordReset(form.email.trim().toLowerCase()); setWait(COOLDOWN); setInfo('New code sent. It can take a minute, so check spam too.'); })}>{wait > 0 ? `New code in ${wait}s` : 'Send a new code'}</button>
            )}
            {(mode === 'forgot' || mode === 'reset') && <button type="button" className="b sm grow" onClick={() => go('signin')}>Back to log in</button>}
          </div>
          <p className="muted" style={{ fontSize: 12 }}>Your closet and posts are private to you and the friends you accept.</p>
        </form>
      </Window>
    </div>
  );
}
