import Icon from '../components/Icon.jsx';
import Chibi from '../components/Chibi.jsx';
import { COLLECTIONS } from '../lib/collections.js';
import { useState } from 'react';
import { BUILTINS } from '../lib/builtins.js';
import { Tabs } from '../components/Win.jsx';

const byId = Object.fromEntries(BUILTINS.map((b) => [b.id, b]));
const piecesOf = (c) => c.pieces.map((id) => byId[`starter-${id}`]).filter(Boolean);

export default function Collections({ avatar, onWear, onHair, notify }) {
  const [tab, setTab] = useState('music');
  const shown = COLLECTIONS.filter((c) => (c.group || 'music') === tab);
  return (
    <>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'music', label: 'Music icons', icon: 'speaker' }, { id: 'screen', label: 'Screen & Runway', icon: 'star' }, { id: 'aesthetic', label: 'Aesthetics', icon: 'sparkle' }, { id: 'roles', label: 'Characters', icon: 'props' }]} />
      <p className="muted">
        {tab === 'music'
          ? "Capsule wardrobes inspired by music stars' signature styles. Tap one to wear the whole look."
          : tab === 'aesthetic'
            ? 'Whole aesthetics: Y2K, grunge, indie, coquette, emo, skater and cottagecore. Tap one to wear it.'
            : tab === 'roles'
              ? 'Characters: gym bro, software engineer, agbero, anime looks and more. Tap "+ hair too" for the hair and eyes.'
              : 'Looks inspired by films, series, runways and fashion magazines. Tap one to wear the whole look.'}
      </p>
      {shown.map((c) => {
        const pieces = piecesOf(c);
        return (
          <article key={c.id} className="collection">
            <div className="col-doll"><Chibi avatar={{ ...avatar, ...c.hair }} wearing={pieces} size={86} still /></div>
            <div className="col-info">
              <b className="label" style={{ fontSize: 18 }}>{c.name}</b>
              <p>{c.vibe}</p>
              <div className="thumbs">{pieces.map((p) => <img key={p.id} src={p.url} alt={p.name} title={p.name} />)}</div>
              <div className="row">
                <button className="b sm pink" onClick={() => onWear(pieces)}><Icon name="dress" size={16} /> Wear the look</button>
                <button className="b sm" onClick={async () => { await onHair(c.hair); notify(`Hair updated to the ${c.name} look ✦`); }}>+ hair too</button>
              </div>
            </div>
          </article>
        );
      })}
    </>
  );
}
