// Phone reminders (Android app only): Fit Check streak nudges + last-day-of-challenge nudge.
// These are local notifications scheduled on the phone — no server needed.
import { isNative } from './native.js';
import { themeFor, weekKey } from './weekly.js';

const KEY = 'dresup.reminders';
export function remindersOn() {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

async function plugin() {
  if (!isNative) return null;
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  return LocalNotifications;
}

export async function setReminders(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* ignore */ }
  const LN = await plugin();
  if (!LN) return false;
  if (!on) {
    const { notifications } = await LN.getPending();
    if (notifications.length) await LN.cancel({ notifications: notifications.map((n) => ({ id: n.id })) });
    return true;
  }
  const perm = await LN.requestPermissions();
  return perm.display === 'granted';
}

// Re-plan the next 7 evenings. Call on app open and after posting a Fit Check.
export async function planReminders({ checkedToday, streak }) {
  if (!remindersOn()) return;
  const LN = await plugin();
  if (!LN) return;
  try {
    const perm = await LN.checkPermissions();
    if (perm.display !== 'granted') return;
    const { notifications } = await LN.getPending();
    if (notifications.length) await LN.cancel({ notifications: notifications.map((n) => ({ id: n.id })) });

    const list = [];
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      if (i === 0 && checkedToday) continue;
      const at = new Date(now);
      at.setDate(now.getDate() + i);
      at.setHours(19, 30, 0, 0);
      if (at <= now) continue;
      const keep = i === 0 && streak > 0;
      list.push({
        id: 1100 + i,
        title: keep ? `Don't lose your ${streak}-day streak 🔥` : 'Fit Check time ✦',
        body: keep ? "Post today's Fit Check before midnight." : 'What are you wearing today? Post it to DressUp Net.',
        schedule: { at, allowWhileIdle: true },
      });
    }
    // Sunday noon: last day to enter this week's challenge
    const sun = new Date(now);
    sun.setDate(now.getDate() + ((7 - now.getDay()) % 7));
    sun.setHours(12, 0, 0, 0);
    if (sun > now) {
      list.push({
        id: 1200,
        title: `Last day: ${themeFor(weekKey(sun)).name} 👑`,
        body: "Enter this week's challenge before it closes tonight.",
        schedule: { at: sun, allowWhileIdle: true },
      });
    }
    if (list.length) await LN.schedule({ notifications: list });
  } catch (e) {
    console.warn('reminders', e);
  }
}
