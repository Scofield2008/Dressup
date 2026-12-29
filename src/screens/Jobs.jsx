// Jobs: take a gig, read the client's situation, dress them before the timer runs out,
// and the judges decide what you get paid. More gigs done = a better title and harder clients.
import { useEffect, useMemo, useRef, useState } from 'react';
import Chibi from '../components/Chibi.jsx';
import Icon from '../components/Icon.jsx';
import JudgePanel from '../components/JudgePanel.jsx';
import { Group, Options } from '../components/Win.jsx';
import { CATEGORIES } from '../lib/constants.js';
import { earn, questEvent } from '../lib/economy.js';
import { judge } from '../lib/judges.js';
import { LEVELS, PAID_GIGS, clientSays, levelFor, payFor, todaysGigs } from '../lib/jobs.js';
import { tapItem } from '../lib/outfit.js';
import { cheer, kaching, wearSound } from '../lib/sfx.js';

const today = () => new Date().toISOString().slice(0, 10);
const doneKey = (uid) => `dresup.jobs.${uid}.${today()}`;
const loadDone = (uid) => { try { return JSON.parse(localStorage.getItem(doneKey(uid))) || {}; } catch { return {}; } };

export default function Jobs({ me, profile, items, onSaveProfile, notify, setStatus }) {
  const st = profile.avatar?.stats || {};
  const jobStats = st.jobs || { done: 0, best: 0 };
  const lvl = levelFor(jobStats.done);
  const gigs = useMemo(() => todaysGigs(me?.id || 'local', lvl.n), [me?.id, lvl.n]);
  const [done, setDone] = useState(() => loadDone(me?.id || 'local'));
  const [gig, setGig] = useState(null);
  const [outfit, setOutfit] = useState([]);
  const [cat, setCat] = useState('tops');
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const timer = useRef(null);
  const paidToday = Object.values(done).filter((d) => d.paid > 0).length;

  useEffect(() => { setStatus?.(`${lvl.title} · ${paidToday}/${PAID_GIGS} paid gigs today`); }, [lvl.title, paidToday, setStatus]);
  useEffect(() => () => clearInterval(timer.current), []);

  const usable = useMemo(() => items.filter((i) => i.category !== 'inspo'), [items]);
  const shown = usable.filter((i) => i.category === cat);
  const cats = CATEGORIES.filter((c) => c.id !== 'inspo' && usable.some((i) => i.category === c.id));

  function start(g) {
    setGig(g); setOutfit([]); setResult(null); setRevealed(false); setCat('tops');
    setLeft(lvl.time);
    clearInterval(timer.current);
    timer.current = setInterval(() => setLeft((s) => s - 1), 1000);
  }
  // time's up: hand in whatever they're wearing
  useEffect(() => { if (gig && !result && left <= 0 && timer.current) finish(); }, [left]); // eslint-disable-line react-hooks/exhaustive-deps

  function tap(item) {
    const next = tapItem(outfit, item);
    if (next.includes(item)) wearSound(item);
    setOutfit(next);
  }

  async function finish() {
    clearInterval(timer.current); timer.current = null;
    const res = judge(outfit, { name: gig.brief, tags: gig.tags });
    const wishMet = !!gig.wish?.test(outfit);
    const pay = payFor(res.total, wishMet);
    setResult({ ...res, wishMet, pay, paid: null });
    const r = await earn('job', null, pay);
    const paid = r?.amount || 0;
    setResult((x) => x && { ...x, paid, capped: !!r?.capped });
    const nextDone = { ...done, [gig.id]: { score: res.total, paid } };
    setDone(nextDone);
    try { localStorage.setItem(doneKey(me?.id || 'local'), JSON.stringify(nextDone)); } catch { /* private mode */ }
    questEvent('job', { score: res.total });
    const count = jobStats.done + 1;
    const up = levelFor(count);
    try {
      await onSaveProfile({ ...profile, avatar: { ...profile.avatar, stats: { ...st, jobs: { done: count, best: Math.max(jobStats.best || 0, res.total) } } } });
    } catch { /* stats only */ }
    if (up.n > lvl.n) notify(`Promoted! You're now a ${up.title} ✦ Harder clients are calling.`);
  }

  if (gig) {
    const pct = Math.max(0, left / lvl.time) * 100;
    return (
      <div className="jobs">
        <section className="job-brief">
          <b>{gig.name} · {gig.role}</b>
          <p>“{gig.brief}”</p>
          <small className="job-hint">Think: {gig.tags.join(' · ')}</small>
          {gig.wish && <small><Icon name="star" size={14} /> Wish: {gig.wish.text} (+3)</small>}
        </section>
        {!result && (
          <div className="job-timer" aria-label={`${left} seconds left`}><i style={{ width: `${pct}%` }} className={left <= 15 ? 'low' : ''} /><span>{left}s</span></div>
        )}
        <div className="job-stage">
          <Chibi avatar={gig.avatar} wearing={outfit} size={result ? 150 : 170} emote={result ? 'pose' : undefined} still={!result} />
        </div>
        {result ? (
          <>
            <JudgePanel result={result} onDone={() => { setRevealed(true); if (result.total >= 20) cheer(1); }} />
            {revealed && (
              <section className="job-pay">
                <p className="job-says"><b>{gig.name}:</b> “{clientSays(gig, result.total)}”</p>
                <p>{result.wishMet ? 'Wish granted (+3). ' : ''}{result.total >= 22 ? 'Five-star client review!' : result.total >= 15 ? 'The client is happy.' : 'The client expected more…'}</p>
                <p className="big">
                  {result.paid == null ? 'Getting paid…' : result.paid > 0 ? <><Icon name="coin" size={20} /> +{result.paid} coins</> : result.capped ? `That was practice: all ${PAID_GIGS} paid gigs are used up today.` : 'No pay this time.'}
                </p>
                <div className="row">
                  <button className="b grow" onClick={() => setGig(null)}>Back to gigs</button>
                </div>
              </section>
            )}
          </>
        ) : (
          <>
            <Options options={cats.map((c) => ({ value: c.id, label: c.label, icon: c.id }))} value={cat} onChange={setCat} />
            <div className="job-picks">
              {shown.map((i) => (
                <button key={i.id} className={`pick ${outfit.includes(i) ? 'on' : ''}`} onClick={() => tap(i)} aria-pressed={outfit.includes(i)} title={i.name}>
                  <img src={i.url} alt={i.name || ''} loading="lazy" />
                </button>
              ))}
            </div>
            <div className="row">
              <button className="b grow" onClick={() => { clearInterval(timer.current); timer.current = null; setGig(null); }}>Quit</button>
              <button className="b go grow" disabled={!outfit.length} onClick={() => { kaching(); finish(); }}>Done, show the client</button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="jobs">
      <section className="job-career">
        <Icon name="jobs" size={36} />
        <div className="grow">
          <b className="label">{lvl.title}</b>
          <div className="job-xp"><i style={{ width: `${lvl.next ? ((jobStats.done - lvl.at) / (lvl.next.at - lvl.at)) * 100 : 100}%` }} /></div>
          <small className="muted">{jobStats.done} gigs done{lvl.next ? ` · ${lvl.next.at - jobStats.done} more to ${lvl.next.title}` : ' · top of the ladder'} · best {jobStats.best || 0}/30</small>
        </div>
      </section>
      <p className="muted">Read the situation, dress the client before time runs out, and the judges decide your pay (up to 30 coins). {PAID_GIGS} paid gigs a day; {paidToday} used.</p>
      <Group label="Today's gigs">
        <div className="gig-list">
          {gigs.map((g) => {
            const d = done[g.id];
            return (
              <div key={g.id} className={`gig ${d ? 'done' : ''}`}>
                <div className="gig-doll"><Chibi avatar={g.avatar} wearing={[]} size={64} still /></div>
                <div className="grow">
                  <b>{g.name}</b> <small className="muted">{g.role}</small>
                  <p>{g.brief}</p>
                  {d && <small className="gig-done"><Icon name="check" size={14} /> Done · {d.score}/30{d.paid ? ` · +${d.paid} coins` : ''}</small>}
                  <button className={`b sm ${d ? '' : 'go'}`} onClick={() => start(g)}>{d ? 'Style again' : 'Take the job'} · {lvl.time}s</button>
                </div>
              </div>
            );
          })}
        </div>
      </Group>
      <Group label="Career ladder">
        <ol className="job-ladder">
          {LEVELS.map((l, i) => <li key={l.title} className={i === lvl.n ? 'on' : i < lvl.n ? 'past' : ''}>{l.title} <small className="muted">{l.at}+ gigs · {l.time}s</small></li>)}
        </ol>
      </Group>
    </div>
  );
}
