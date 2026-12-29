// What was done on the phone: new tasks, notes and deadlines, and ticks. The phone keeps them as a list of changes.
// The laptop planner brings each one in once (its js/state-phone.js has the same rules: change both together) and
// lists it in "phoneApplied". Until then the phone puts them on its own copy, so both show the same thing.
import { autoTarget, relink } from './targets.js';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const byId = (list, id) => list.find((x) => x.id === id);
const projectId = (d, id) => (id && byId(d.categories, id) ? id : null);
const lastOrder = (d) => d.tasks.reduce((m, t) => Math.max(m, t.order || 0), 0) + 1;

// A week or month that already ended keeps a saved score: a late tick for one of its tasks still counts there.
function lateScore(d, t) {
  const w = byId(d.monthTargets, t.targetId) || byId(d.weekTargets, t.targetId);
  const m = w?.monthTargetId && byId(d.monthTargets, w.monthTargetId);
  [w, m].forEach((g) => {
    if (!g?.closed || !g.final || g.final.done >= g.final.count) return;
    g.final.done += 1;
    g.final.pct = Math.round((g.final.done * 100) / g.final.count);
    if (g.status === 'active' && g.final.done === g.final.count) g.status = 'hit';
  });
}

const DO = {
  task(d, c) {
    const title = String(c.title || '').trim();
    if (!title || !c.taskId || byId(d.tasks, c.taskId) || !DAY.test(c.date)) return;
    const t = { id: c.taskId, title, notes: '', project: '', categoryId: projectId(d, c.categoryId), priority: c.priority === 'high' ? 'high' : 'med', estMin: 0, status: 'todo', date: c.date, days: [], order: lastOrder(d), createdAt: c.at, doneAt: null };
    t.targetId = autoTarget(d, t)?.id || null;
    d.tasks.push(t);
  },
  note(d, c) {
    const title = String(c.title || '').trim();
    const text = String(c.text || '').trimEnd();
    if ((!title && !text) || !c.noteId || byId(d.stickers, c.noteId)) return;
    const order = d.stickers.reduce((m, n) => Math.min(m, n.order || 0), 0) - 1;
    d.stickers.push({ id: c.noteId, title, text, color: '#FFF3A6', pinned: false, categoryId: projectId(d, c.categoryId), project: '', order, deletedAt: null, createdAt: c.at, updatedAt: c.at });
  },
  date(d, c) {
    const title = String(c.title || '').trim();
    if (!title || !c.eventId || byId(d.events, c.eventId) || !DAY.test(c.date)) return;
    d.events.push({ id: c.eventId, title, date: c.date, time: '', note: '', remindDays: 1, done: false, color: '', kind: 'deadline', categoryId: projectId(d, c.categoryId), createdAt: c.at });
  },
  habit(d, c) {
    if (!byId(d.habits, c.habitId) || !DAY.test(c.date)) return;
    const others = (d.habitLog[c.date] || []).filter((id) => id !== c.habitId);
    d.habitLog[c.date] = c.done ? [...others, c.habitId] : others;
  },
  status(d, c) {
    const t = byId(d.tasks, c.taskId);
    if (!t || !DAY.test(c.date) || !['todo', 'doing', 'done'].includes(c.status)) return;
    if (c.status !== 'done') {
      if (t.status !== 'done' || (t.doneAt && t.doneAt > c.at)) return;      // finished on the laptop after this un-tick
      t.status = c.status;
      t.doneAt = null;
      return;
    }
    if (t.status === 'done') return;
    if (t.date < c.date && !t.draft) t.days = [...new Set([...(t.days || []), t.date])];
    else if (t.date > c.date) t.days = (t.days || []).filter((k) => k < c.date);     // back to the day it was finished
    Object.assign(t, { date: c.date, status: 'done', doneAt: c.at });
    relink(d, t);
    lateScore(d, t);
    if (c.win && !d.dayFlags[c.date]?.win) d.dayFlags[c.date] = { ...d.dayFlags[c.date], win: t.id };
  },
};

export const isApplied = (raw, c) => Object.hasOwn(raw?.phoneApplied || {}, c.id);

// Every change once, oldest first. 2 lists: what the shared file holds and what this phone still keeps.
export function merge(...lists) {
  const all = new Map();
  lists.flat().forEach((c) => { if (c && typeof c.id === 'string' && !Number.isNaN(Date.parse(c.at))) all.set(c.id, c); });
  return [...all.values()].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
}

export const applyChanges = (d, changes) => changes.forEach((c) => DO[c.type]?.(d, c));
