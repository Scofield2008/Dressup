// Three judges hold up their scores one after another, each with a comment.
import { useEffect, useState } from 'react';
import Chibi from './Chibi.jsx';
import { BUILTINS } from '../lib/builtins.js';
import { ding } from '../lib/sfx.js';

const byId = Object.fromEntries(BUILTINS.map((b) => [b.id, b]));
export const judgeWearing = (j) => j.wearing.map((id) => byId[id]).filter(Boolean);

/** result: from judge(); vs: optional second result (the rival's) shown beside each score. */
export default function JudgePanel({ result, vs = null, vsLabel = '', onDone }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    setShown(0);
    let n = 0;
    const t = setInterval(() => {
      n += 1;
      setShown(n);
      ding();
      if (n >= result.judges.length) { clearInterval(t); onDone?.(); }
    }, 900);
    return () => clearInterval(t);
  }, [result]);

  return (
    <div className="judges">
      {result.judges.map((j, i) => {
        const on = i < shown;
        return (
          <div key={j.id} className={`judge ${on ? 'on' : ''}`}>
            <div className="judge-face"><Chibi avatar={j.avatar} wearing={judgeWearing(j)} size={64} crop="head" still={!on} emote={on ? (j.score >= 8 ? 'cheer' : j.score <= 4 ? 'confused' : 'nod') : null} /></div>
            <div className="judge-card">
              <b className="judge-score">{on ? j.score : '?'}</b>
              {vs && <small className="judge-vs">{vsLabel} {on ? vs.judges[i].score : '?'}</small>}
            </div>
            <div className="judge-say">
              <span className="label">{j.name}</span>
              <small className="muted"> · {j.title}</small>
              <p>{on ? `“${j.line}”` : '…'}</p>
            </div>
          </div>
        );
      })}
      <div className="judge-total">
        Total <b>{shown >= result.judges.length ? result.total : '…'}</b>/30
        {vs && shown >= result.judges.length && <span> · {vsLabel} {vs.total}/30</span>}
      </div>
    </div>
  );
}
