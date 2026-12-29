// Turns the planner's file into a copy the pages can show. The file itself is never changed.
import { applyChanges } from './rules/changes.js';
import { rollOver, carryWin } from './rules/tasks.js';
import { addDueCharges } from './rules/money.js';

const LISTS = ['categories', 'tasks', 'archivedTasks', 'timeLogs', 'events', 'yearGoals', 'quarterGoals', 'monthTargets', 'weekTargets', 'stickers', 'habits'];

// changes = what was done on the phone and is not in the laptop's file yet.
export function preparePlan(raw, today, changes = []) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.tasks)) throw new Error('This file is not a Life Planner file.');
  const d = structuredClone(raw);
  LISTS.forEach((k) => { if (!Array.isArray(d[k])) d[k] = []; });
  ['months', 'dayFlags', 'habitLog'].forEach((k) => { d[k] = d[k] || {}; });
  d.money = { entries: [], subs: [], ...d.money };
  d.tasks.forEach((t, i) => { if (typeof t.order !== 'number') t.order = i; });
  applyChanges(d, changes);
  rollOver(d, today);
  carryWin(d, today);
  addDueCharges(d, today);
  return d;
}
