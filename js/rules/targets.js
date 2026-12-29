// Weekly and monthly targets, their progress and their state. Same rules as the laptop planner.
import { addDays, monthEnd, monthOf, weekStart } from '../dates.js';

const LATE_SHARE = 0.15;
export const STATES = {
  hit: ['Hit', 'good'], ontrack: ['On track', 'good'], behind: ['Behind', 'bad'], missed: ['Missed', 'bad'],
  none: ['No tasks linked', 'plain'], upcoming: ['Not started', 'plain'], idle: ['Not planned', 'warn'], ended: ['Ended', 'plain'],
};

const inProjectOrder = (d, list) => {
  const at = (t) => { const i = d.categories.findIndex((c) => c.id === t.categoryId); return i < 0 ? 999 : i; };
  return list.sort((a, b) => at(a) - at(b) || String(a.createdAt).localeCompare(String(b.createdAt)));
};
export const weekTargets = (d, week) => inProjectOrder(d, d.weekTargets.filter((t) => t.week === week));
export const monthTargets = (d, month) => inProjectOrder(d, d.monthTargets.filter((t) => t.month === month));

// The target a task counts toward on a day: that week's for its project, else that month's.
export function autoTarget(d, t) {
  const name = String(t.project || '').trim().toLowerCase();
  const pick = (rows) => {
    const mine = rows.filter((x) => x.categoryId === t.categoryId && x.status !== 'missed');
    return (name && mine.find((x) => String(x.target || '').toLowerCase().includes(name))) || mine[0];
  };
  return t.categoryId ? pick(weekTargets(d, weekStart(t.date))) || pick(monthTargets(d, monthOf(t.date))) : null;
}
export function relink(d, t) {
  if (!t.targetId) return;
  const w = d.weekTargets.find((x) => x.id === t.targetId);
  const m = !w && d.monthTargets.find((x) => x.id === t.targetId);
  const stale = w ? w.week !== weekStart(t.date) : m ? m.month !== monthOf(t.date) : false;
  if (stale) t.targetId = autoTarget(d, t)?.id || t.targetId;
}

function linked(d, id) {
  const ids = new Set([id, ...d.weekTargets.filter((w) => w.monthTargetId === id).map((w) => w.id)]);
  return d.tasks.filter((t) => ids.has(t.targetId) && !t.draft);
}
const firstDay = (t) => [...(t.days || []), t.date].reduce((a, b) => (b < a ? b : a));

export function progress(d, t) {
  if (t.closed && t.final) return t.final;
  const tasks = linked(d, t.id);
  const done = tasks.filter((x) => x.status === 'done').length;
  return { count: tasks.length, done, pct: tasks.length ? Math.round((done * 100) / tasks.length) : 0 };
}

export function stateOf(d, t, today) {
  if (t.status === 'hit' || t.status === 'missed') return t.status;
  const start = t.week || `${t.month}-01`;
  const end = t.week ? addDays(t.week, 6) : monthEnd(t.month);
  if (today < start) return 'upcoming';
  if (today > end) return 'ended';
  const tasks = linked(d, t.id);
  if (!tasks.length) return 'none';
  const late = tasks.filter((x) => x.status !== 'done' && x.date <= today && firstDay(x) < today);
  if (late.length / tasks.length > LATE_SHARE) return 'behind';
  const from = weekStart(today);
  const thisWeek = (k) => k >= from && k <= addDays(from, 6);
  if (t.month && !tasks.some((x) => thisWeek(x.date) || (x.days || []).some(thisWeek))) return 'idle';
  return 'ontrack';
}

// "Earn USD 60 this month | Make the game bigger | Track: visits" -> without the tracking part.
export const targetText = (t) => String(t.target || '').split('|').map((s) => s.trim())
  .filter((s) => s && !/^track:/i.test(s)).join(' · ') || '(no text yet)';

const EARN = /^\s*earn\s+(?:usd|us\$|\$)\s*(\d[\d,]*(?:\.\d+)?)/i;
export const plannedIncome = (d, month) => monthTargets(d, month)
  .reduce((sum, t) => sum + Number((String(t.target || '').match(EARN)?.[1] || '0').replace(/,/g, '')), 0);
