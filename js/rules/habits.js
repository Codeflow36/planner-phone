// Life habits: ticks, streaks, and the bedtime that moves earlier step by step.
import { addDays, daysBetween } from '../dates.js';
import { isRest } from './tasks.js';

const minutes = (t) => { const [h, m] = t.split(':').map(Number); const all = h * 60 + m; return all < 720 ? all + 1440 : all; };   // after midnight counts as later
const text = (m) => `${String(Math.floor((m % 1440) / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export const isDone = (d, h, k) => Boolean(d.habitLog[k]?.includes(h.id));

export function streak(d, h, today) {
  let k = isDone(d, h, today) ? today : addDays(today, -1);
  let n = 0;
  for (let guard = 0; guard < 3660; guard += 1, k = addDays(k, -1)) {
    if (isDone(d, h, k)) n += 1;
    else if (!isRest(d, k)) break;
  }
  return n;
}

export function bedtime(h, today) {
  const p = h.step;
  if (!p?.from || !p.to || !p.start) return null;
  const steps = Math.max(0, Math.floor(daysBetween(p.start, today) / (Number(p.every) || 7)));
  return text(Math.max(minutes(p.to), minutes(p.from) - steps * (Number(p.mins) || 15)));
}
