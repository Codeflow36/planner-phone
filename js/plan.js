// Turns the planner's file into a copy the pages can show. The file itself is never changed.
import { rollOver, carryWin } from './rules/tasks.js';
import { addDueCharges } from './rules/money.js';

const LISTS = ['categories', 'tasks', 'archivedTasks', 'timeLogs', 'events', 'yearGoals', 'quarterGoals', 'monthTargets', 'weekTargets', 'stickers', 'habits'];

export function preparePlan(raw, today) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.tasks)) throw new Error('This file is not a Life Planner file.');
  const d = structuredClone(raw);
  LISTS.forEach((k) => { if (!Array.isArray(d[k])) d[k] = []; });
  ['months', 'dayFlags', 'habitLog'].forEach((k) => { d[k] = d[k] || {}; });
  d.money = { entries: [], subs: [], ...d.money };
  d.tasks.forEach((t, i) => { if (typeof t.order !== 'number') t.order = i; });
  rollOver(d, today);
  carryWin(d, today);
  addDueCharges(d, today);
  return d;
}
