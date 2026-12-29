// Empty states with your own character in them instead of a blank page.
import { createContext, useContext } from 'react';
import Chibi from './Chibi.jsx';

export const MeContext = createContext(null);

export default function Empty({ emote = 'wave', title, children, style }) {
  const me = useContext(MeContext);
  return (
    <div className="empty empty-me" style={style}>
      {me?.avatar && (
        <div className="empty-stage">
          <Chibi avatar={me.avatar} wearing={me.wearing || []} size={96} emote={emote} />
        </div>
      )}
      {title && <b className="empty-title">{title}</b>}
      {children}
    </div>
  );
}
