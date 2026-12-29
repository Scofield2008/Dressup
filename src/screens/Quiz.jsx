// Style DNA quiz: 12 quick questions → one of 16 style types (our own), with a look to try.
import { useMemo, useState } from 'react';
import Chibi from '../components/Chibi.jsx';
import Icon from '../components/Icon.jsx';
import { Progress } from '../components/Win.jsx';
import { earn, questEvent } from '../lib/economy.js';
import { cheer } from '../lib/sfx.js';
import { AXES, QUESTIONS, TYPES, scoreQuiz, suggestLook } from '../lib/styleDNA.js';

export function DnaBadge({ code }) {
  const t = TYPES[code];
  if (!t) return null;
  return <span className="badge-check dna-badge" title={`Style DNA: ${code}`}><Icon name="dna" size={12} /> {t.name}</span>;
}

export default function Quiz({ avatar, wearing, pieces, profile, onSaveProfile, onWear, notify }) {
  const saved = profile.avatar?.styleType;
  const [answers, setAnswers] = useState([]);
  const [retake, setRetake] = useState(!saved);
  const done = answers.length === QUESTIONS.length;
  const code = done ? scoreQuiz(answers) : !retake ? saved : null;
  const type = code && TYPES[code];
  const look = useMemo(() => (type ? suggestLook(type, pieces) : []), [code, pieces]);

  async function answer(v) {
    const next = [...answers, v];
    setAnswers(next);
    if (next.length === QUESTIONS.length) {
      const c = scoreQuiz(next);
      cheer(1);
      try {
        await onSaveProfile({ ...profile, avatar: { ...profile.avatar, styleType: c } });
        earn('quiz', 'dna');
        questEvent('quiz');
      } catch (e) { notify(e.message); }
    }
  }

  if (type) {
    return (
      <>
        <section className="dna-hero" style={{ '--c1': type.colors[0], '--c2': type.colors[1], '--c3': type.colors[2] }}>
          <Chibi avatar={avatar} wearing={wearing} size={110} emote="pose" />
          <div>
            <span className="label">Your Style DNA</span>
            <h3 className="dna-name">{type.name}</h3>
            <span className="dna-code">{code.split('').map((ch, i) => <b key={i} title={ch === AXES[i].a ? AXES[i].aName : AXES[i].bName}>{ch === AXES[i].a ? AXES[i].aName : AXES[i].bName}</b>)}</span>
          </div>
        </section>
        <p>{type.blurb}</p>
        <div className="dna-swatches">{type.colors.map((c) => <i key={c} style={{ background: c }} />)}<span className="muted">your colours</span></div>
        <p className="muted">Your vibes: {type.vibes.join(', ')}</p>
        {look.length > 0 && (
          <div className="dna-look">
            <Chibi avatar={avatar} wearing={look} size={96} still />
            <div className="grow">
              <b className="label">A look for you</b>
              <p className="muted">{look.map((p) => p.name).join(', ')}</p>
              <button className="b sm pink" onClick={() => onWear(look)}><Icon name="dress" size={14} /> Wear this look</button>
            </div>
          </div>
        )}
        <button className="b wide" onClick={() => { setAnswers([]); setRetake(true); }}>Take the quiz again</button>
        <p className="muted">Your type shows on your profile. All 16 types are made up for DressUp.</p>
      </>
    );
  }

  const q = QUESTIONS[answers.length];
  return (
    <>
      <section className="challenge-hero">
        <Icon name="dna" size={44} />
        <div>
          <span className="label">Style DNA</span>
          <h3>What's your style type?</h3>
          <p>12 quick questions. No wrong answers, only fits.</p>
        </div>
      </section>
      <Progress value={(answers.length / QUESTIONS.length) * 100} />
      <div className="quiz-q" key={answers.length}>
        <small className="muted">Question {answers.length + 1} of {QUESTIONS.length}</small>
        <h3>{q.q}</h3>
        <button className="b quiz-a" onClick={() => answer('a')}>{q.a}</button>
        <button className="b quiz-a" onClick={() => answer('b')}>{q.b}</button>
      </div>
      {answers.length > 0 && <button className="b sm" onClick={() => setAnswers(answers.slice(0, -1))}><Icon name="back" size={14} /> Back</button>}
    </>
  );
}
