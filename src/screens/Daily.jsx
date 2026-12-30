// Daily Rewards: the login streak bonus, today's three quests, and how else to earn coins.
import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { Group } from '../components/Win.jsx';
import { COIN, QUEST_COINS, claimQuest, questProgress } from '../lib/economy.js';
import { db } from '../lib/db.js';
import { fanfare } from '../lib/sfx.js';

const streakPay = (d) => 20 + 10 * Math.min(d, 7) + (d % 7 === 0 ? 50 : 0);
const WAYS = [
  { src: 'walk', icon: 'carpet', text: 'Walk the Red Carpet', pay: '10', cap: 5, app: 'carpet' },
  { src: 'rush', icon: 'timer', text: 'Play Style Rush', pay: 'score ÷ 5', cap: 3, app: 'rush' },
  { src: 'party', icon: 'party', text: "Go to a friend's party (best dressed gets +40)", pay: 'up to 75', cap: 3, app: 'party' },
  { src: 'job', icon: 'jobs', text: 'Style a client in Jobs (the judges set your pay)', pay: 'up to 30', cap: 5, app: 'jobs' },
  { src: 'runway', icon: 'runway', text: 'Walk to the beat in Runway Rhythm (harder pays more)', pay: 'up to 40', cap: 3, app: 'runway' },
  { src: 'rival', icon: 'vs', text: 'Beat Roxy Rivet', pay: '30', cap: 3, app: 'rival' },
  { src: 'post', icon: 'globe', text: 'Post a fit (Fit Check 15, challenge entry 25)', pay: '5', cap: 6, app: 'feed' },
  { src: 'vote', icon: 'vs', text: "Vote in friends' battles", pay: '3', cap: 5, app: 'battle' },
  { src: 'battle', icon: 'crown', text: 'Win a Fit Battle (a draw pays 20)', pay: '60', cap: null, app: 'battle' },
];

export default function Daily({ me, wallet, quests, refresh, go, notify }) {
  const [busy, setBusy] = useState(null);
  const [, bump] = useState(0);
  const progress = questProgress(me.id);
  const streak = wallet?.streak || 0;
  // where today sits in the 7-day track: tomorrow's day if you've claimed, today's if not
  const today = wallet?.dailyClaimed ? streak : streak + 1;
  const week = Math.floor((Math.max(today, 1) - 1) / 7) * 7;

  async function claimDaily() {
    setBusy('daily');
    try {
      const r = await db.claimDaily();
      fanfare();
      notify(`Day ${r.streak} bonus: +${r.amount} ${COIN}`);
      await refresh();
    } catch (e) {
      notify(e.message);
    }
    setBusy(null);
  }
  async function claim(q) {
    setBusy(q.id);
    try {
      const r = await claimQuest(me.id, q);
      notify(r.amount ? `Quest done: +${r.amount} ${COIN}` : 'Already claimed');
      bump((n) => n + 1);
      await refresh();
    } catch (e) {
      notify(e.message);
    }
    setBusy(null);
  }

  return (
    <>
      <section className="challenge-hero coin-hero">
        <Icon name="coin" size={44} />
        <div>
          <span className="label">Daily Rewards</span>
          <h3><span className="coin-big">{wallet ? wallet.coins : '…'}</span> coins</h3>
          <p>{streak ? `${streak}-day streak. Come back tomorrow to keep it going.` : 'Log in every day to build a streak.'}</p>
        </div>
      </section>

      <Group label="Login streak">
        <div className="streak-track">
          {Array.from({ length: 7 }, (_, i) => {
            const d = week + i + 1;
            const done = d < today || (d === today && wallet?.dailyClaimed);
            return (
              <div key={d} className={`streak-day ${done ? 'done' : ''} ${d === today ? 'now' : ''} ${d % 7 === 0 ? 'big' : ''}`}>
                <small>Day {d}</small>
                <Icon name={d % 7 === 0 ? 'gift' : 'coin'} size={22} />
                <b>{streakPay(d)}</b>
              </div>
            );
          })}
        </div>
        <button className="b pink wide" disabled={!wallet || wallet.dailyClaimed || busy === 'daily'} onClick={claimDaily}>
          {wallet?.dailyClaimed ? "Today's bonus collected ✓" : busy === 'daily' ? 'Collecting…' : `Collect today's ${streakPay(today)} ${COIN}`}
        </button>
      </Group>

      <Group label={`Today's quests · ${QUEST_COINS} ${COIN} each`}>
        {quests.map((q) => {
          const n = Math.min(progress.n[q.id] || 0, q.count || 1);
          const done = n >= (q.count || 1);
          const claimed = progress.claimed.includes(q.id);
          return (
            <div key={q.id} className={`quest ${done ? 'done' : ''}`}>
              <Icon name={claimed ? 'check' : 'star'} size={22} />
              <div className="grow">
                <b>{q.text}</b>
                {q.count > 1 && <span className="muted"> {n}/{q.count}</span>}
              </div>
              {claimed ? <span className="muted">Claimed</span>
                : done ? <button className="b sm go" disabled={busy === q.id} onClick={() => claim(q)}>Claim {QUEST_COINS} {COIN}</button>
                  : <button className="b sm" onClick={() => go(q.app)}>Go</button>}
            </div>
          );
        })}
        <p className="muted">New quests every day at midnight UTC (1am in Lagos).</p>
      </Group>

      <Group label="More ways to earn">
        {WAYS.map((w) => {
          const n = wallet?.today?.[w.src] || 0;
          return (
            <button key={w.src} className="earn-way" onClick={() => go(w.app)}>
              <Icon name={w.icon} size={22} />
              <span className="grow">{w.text}</span>
              <b>+{w.pay}</b>
              {w.cap && <small className="muted">{Math.min(n, w.cap)}/{w.cap} today</small>}
            </button>
          );
        })}
      </Group>
      <button className="b go wide" onClick={() => go('mall')}><Icon name="mall" size={18} /> Go shopping at the Mall</button>
    </>
  );
}
