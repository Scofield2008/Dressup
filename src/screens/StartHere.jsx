// First steps for new people: six things that show what DressUp is about, fun first.
// A step ticks when you actually do it (the app's quest events), not when you open an app.
// Finishing them all unlocks a one-time welcome bonus that the database checks for itself
// (claim_welcome in setup.sql), so it can't be faked by ticking boxes.
import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { db } from '../lib/db.js';
import { fanfare } from '../lib/sfx.js';

export const GUIDE = [
  { id: 'fit', app: 'dress', on: 'save', icon: 'dress', title: 'Get dressed', text: 'Put a few pieces on, then tap Save to keep the fit.', hint: 'Dress me up! Tap me to start ✦' },
  { id: 'clip', app: 'dress', on: 'clip', icon: 'camera', title: 'Make a dance video', text: 'In Dress Up, tap Share → Make a dance video. Perfect for your Status.', hint: "Let's make a dance video! Tap me" },
  { id: 'job', app: 'jobs', on: 'job', icon: 'jobs', title: 'Do a styling job', text: 'Dress a client for their situation. You get paid in coins.', hint: 'A client needs styling. Tap me to earn coins' },
  { id: 'buy', app: 'mall', on: 'buy', icon: 'mall', title: 'Go shopping', text: 'Spend your coins on clothes or room decor at the Mall.', hint: 'Coins burning a hole? Tap me, let’s shop' },
  { id: 'room', app: 'room', on: 'room', icon: 'home', title: 'Decorate your room', text: 'Tap Decorate in My Room, move things around and Save.', hint: 'My room looks bare… tap me to decorate' },
  { id: 'friend', app: 'friends', on: 'friend', icon: 'friends', title: 'Add a friend', text: 'Search their exact @username, or share yours. Battles, parties and the market open up with friends.', hint: 'Battles are better with friends. Tap me' },
];
export const WELCOME_COINS = 200;
const STEP_FOR = Object.fromEntries(GUIDE.map((g) => [g.on, g.id]));
export const stepFor = (questType) => STEP_FOR[questType] || null;

// progress lives on the device, per account
const KEY = 'dresup.steps';
const OLD = 'dresup.seen'; // before 1.18 the guide ticked on opening apps
export function loadSteps(uid) {
  try {
    const raw = localStorage.getItem(`${KEY}:${uid}`);
    if (raw) return JSON.parse(raw);
    // someone who used the old guide already knows their way around: no new guide for them
    if (localStorage.getItem(`${OLD}:${uid}`) != null) return { done: GUIDE.map((g) => g.id), claimed: true };
  } catch { /* ignore */ }
  return { done: [], claimed: false };
}
export function saveSteps(st, uid) {
  try { if (uid) localStorage.setItem(`${KEY}:${uid}`, JSON.stringify(st)); } catch { /* private mode */ }
}
export const stepsLeft = (st) => GUIDE.filter((g) => !st.done.includes(g.id)).length;
// what the desktop badge counts: steps, then the bonus waiting to be claimed
export const guideLeft = (st) => stepsLeft(st) + (st.claimed ? 0 : 1);
export const nextStep = (st) => GUIDE.find((g) => !st.done.includes(g.id)) || null;

export default function StartHere({ steps, open, me, onClaimed, onSkip, notify }) {
  const left = stepsLeft(steps);
  const [busy, setBusy] = useState(false);
  const next = nextStep(steps);

  async function claim() {
    setBusy(true);
    try {
      await db.claimWelcome();
      fanfare();
      notify(`+${WELCOME_COINS} coins ✦ Welcome to DressUp!`);
      onClaimed();
    } catch (e) {
      notify(/already/i.test(e.message) ? 'You got your welcome bonus already ✦' : e.message);
      if (/already/i.test(e.message)) onClaimed();
    }
    setBusy(false);
  }

  return (
    <div className="start-here">
      <div className="start-here-head">
        <Icon name="sparkle" size={40} />
        <div>
          <b className="label" style={{ fontSize: 18 }}>{left ? `Welcome${me?.username ? `, @${me.username}` : ''}!` : 'All done ✦'}</b>
          <p className="muted" style={{ margin: 0 }}>
            {left ? `${GUIDE.length - left} of ${GUIDE.length} done. Finish them all for ${WELCOME_COINS} coins.` : steps.claimed ? 'You’ve tried the best bits. The Games and My Stuff folders have even more.' : 'You did it! Your welcome bonus is ready.'}
          </p>
        </div>
      </div>
      <div className="guide-bar" aria-hidden="true"><i style={{ width: `${((GUIDE.length - left) / GUIDE.length) * 100}%` }} /></div>

      {!left && !steps.claimed && (
        <button className="b pink wide guide-claim" disabled={busy} onClick={claim}>
          <Icon name="coin" size={20} /> {busy ? 'Checking…' : `Claim ${WELCOME_COINS} coins`}
        </button>
      )}

      <ol className="guide-steps">
        {GUIDE.map((g) => {
          const done = steps.done.includes(g.id);
          const isNext = next?.id === g.id;
          return (
            <li key={g.id} className={`${done ? 'done' : ''} ${isNext ? 'next' : ''}`}>
              <button className="guide-step" onClick={() => open(g.app)}>
                <Icon name={done ? 'check' : g.icon} size={30} />
                <span><b>{g.title}</b>{isNext && <em className="guide-next">Next</em>}<small>{g.text}</small></span>
                <Icon name="back" size={14} className="flip" />
              </button>
            </li>
          );
        })}
      </ol>
      {left > 0 && <button className="b sm" onClick={onSkip}>Hide this guide</button>}
    </div>
  );
}
