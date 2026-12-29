// Tasks per day, and the planner's "unfinished tasks move to today" rule.
import { addDays } from '../dates.js';
import { relink } from './targets.js';

export const isRest = (d, k) => Boolean(d.dayFlags[k]?.rest);

function nextWorkDay(d, k) {
  let n = 0;
  do { k = addDays(k, 1); n += 1; } while (isRest(d, k) && n < 366);
  return k;
}

// The laptop does this when the planner opens. If it hasn't been opened today yet, the phone does it
// on its own copy, so both show the same day. Nothing is saved.
export function rollOver(d, today) {
  const to = isRest(d, today) ? nextWorkDay(d, today) : today;
  d.tasks.forEach((t) => {
    if (t.status === 'done') return;
    if (t.date < today) {
      if (!t.draft) t.days = [...new Set([...(t.days || []), t.date])];
      t.date = to;
    }
    relink(d, t);
  });
}

// An unfinished must-win that moved to today stays today's must-win.
export function carryWin(d, today) {
  if (d.dayFlags[today]?.win) return;
  const last = Object.keys(d.dayFlags).filter((k) => k < today && d.dayFlags[k].win).sort().pop();
  const t = last && d.tasks.find((x) => x.id === d.dayFlags[last].win);
  if (t && t.status !== 'done' && t.date === today) d.dayFlags[today] = { ...d.dayFlags[today], win: t.id };
}

export const tasksOn = (d, k) => d.tasks.filter((t) => t.date === k && !t.draft).sort((a, b) => a.order - b.order);
export const movedFrom = (d, k) => [...d.tasks, ...d.archivedTasks].filter((t) => !t.draft && t.date !== k && t.days?.includes(k));
export function mustWin(d, k) {
  const t = d.tasks.find((x) => x.id === d.dayFlags[k]?.win);
  return t && t.date === k ? t : null;
}
// Open before done, then High before the rest, then your own order.
export const byNeed = (list) => [...list].sort((a, b) => (a.status === 'done') - (b.status === 'done')
  || (b.priority === 'high') - (a.priority === 'high') || a.order - b.order);
