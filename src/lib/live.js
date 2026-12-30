// Live updates: the app keeps one connection open (see App.jsx) and re-broadcasts what it hears
// as a 'dresup:live' event, so any open window can refresh itself.
import { useEffect, useRef } from 'react';

export const emitLive = (detail) => window.dispatchEvent(new CustomEvent('dresup:live', { detail }));

/** Run `fn` (debounced) whenever a live event matching `match(detail)` arrives, or the app wakes up. */
export function useLive(match, fn, delay = 400) {
  const fnRef = useRef(fn);
  const matchRef = useRef(match);
  fnRef.current = fn;
  matchRef.current = match;
  useEffect(() => {
    let t;
    const on = (e) => {
      if (e.detail.kind !== 'resume' && !matchRef.current(e.detail)) return;
      clearTimeout(t);
      t = setTimeout(() => fnRef.current(e.detail), delay);
    };
    window.addEventListener('dresup:live', on);
    return () => { window.removeEventListener('dresup:live', on); clearTimeout(t); };
  }, [delay]);
}

export const NOTE_TEXT = {
  reaction: 'New reaction on your fit ✨',
  comment: 'New comment on your fit 💬',
  friend_request: 'New friend request 👋',
  friend_accept: 'Friend request accepted 💕',
  styled: 'A friend styled a look for you 🎀',
  battle: "You've been challenged to a Fit Battle ⚔️",
  battle_live: 'Your Fit Battle is live: votes are open',
  gift: 'A friend sent you coins 🪙',
  party: "You're invited to a party 🎉",
  sale: 'Someone bought your design 🛍️',
  listing: 'A friend has a new design in the Friends Market 🛍️',
};
