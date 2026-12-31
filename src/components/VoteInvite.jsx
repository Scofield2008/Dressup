// What you see after opening someone's battle link.
// Friends of either player go straight to the battle. Anyone else sees only who shared it and the
// theme (the database decides, see battle_invite in setup.sql) and can add the sharer as a friend.
import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import { db } from '../lib/db.js';
import { clearVoteCode } from '../lib/battleShare.js';
import { questEvent } from '../lib/economy.js';

export default function VoteInvite({ code, go, notify, onDone }) {
  const [inv, setInv] = useState(undefined); // undefined = loading, null = not found
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    clearVoteCode(); // one go per link, whatever happens next
    db.battleInvite(code).then((r) => {
      if (r && (r.canSee || r.isMe) && r.state !== 'gone') {
        // straight to the battle; nothing to ask
        onDone();
        go('battle', { focus: r.battleId });
        if (r.state === 'live' && !r.isMe) notify(`@${r.sharer} wants your vote ✦ Pick the better fit`);
        return;
      }
      setInv(r);
    }).catch(() => setInv(null));
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps

  if (inv === undefined) return null;

  async function addFriend() {
    setBusy(true);
    try {
      await db.sendFriendRequest(inv.sharerId);
      questEvent('friend');
      setSent(true);
    } catch (e) {
      notify(e.message);
    }
    setBusy(false);
  }

  let title = 'Battle link';
  let body;
  let actions = <button className="b wide" onClick={onDone}>OK</button>;
  if (!inv || inv.state === 'gone') {
    body = <p>That battle link doesn't work any more. The battle may have been taken back, or the link was copied wrong.</p>;
  } else {
    const ended = inv.state === 'ended';
    const pending = sent || inv.requestSent;
    title = ended ? 'This battle has ended' : `@${inv.sharer} wants your vote`;
    body = (
      <>
        <div className="vi-theme"><Icon name="vs" size={28} /><span><small>Fit Battle</small><b>{inv.theme}</b></span></div>
        <p>
          {ended ? 'Voting is over. ' : ''}
          Battles on DressUp are friends-only, so you can {ended ? 'see' : 'vote in'} <b>@{inv.sharer}</b>&apos;s battles once you&apos;re friends.
        </p>
        {pending && (
          <p className="muted">
            Friend request {sent ? 'sent' : 'waiting'} ✓ {ended ? "You'll see their next battle." : 'Once it’s accepted, open the link again to vote.'}
          </p>
        )}
      </>
    );
    actions = (
      <div className="row">
        <button className="b grow" onClick={onDone}>{pending ? 'Done' : 'Not now'}</button>
        {!pending && <button className="b pink grow" disabled={busy} onClick={addFriend}><Icon name="friends" size={16} /> Add @{inv.sharer}</button>}
      </div>
    );
  }

  return (
    <div className="dlg-backdrop vote-invite-wrap" onClick={onDone}>
      <div className="dlg win vote-invite" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <header className="win-title"><Icon name="vs" size={18} /><span className="win-title-text">{title}</span></header>
        <div className="win-body">
          {body}
          {actions}
        </div>
      </div>
    </div>
  );
}
