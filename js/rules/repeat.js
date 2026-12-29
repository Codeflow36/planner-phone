// Important dates and deadlines, including repeating ones (stored once; their days are worked out here).
import { addDays, daysBetween, parseKey, weekday } from '../dates.js';

const dayNumber = (k) => Number(k.slice(8));
const daysInMonth = (k) => { const d = parseKey(k); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
const repeats = (e) => Boolean(e.repeat?.freq);

export function occursOn(e, k) {
  if (!repeats(e)) return e.date === k;
  const r = e.repeat;
  const s = e.date;
  const every = r.every || 1;
  if (k < s || (r.until && k > r.until) || e.skip?.includes(k)) return false;
  const sameDay = dayNumber(k) === Math.min(dayNumber(s), daysInMonth(k));
  const years = Number(k.slice(0, 4)) - Number(s.slice(0, 4));
  const months = years * 12 + Number(k.slice(5, 7)) - Number(s.slice(5, 7));
  if (r.freq === 'day') return daysBetween(s, k) % every === 0;
  if (r.freq === 'week') {
    const days = r.days?.length ? r.days : [weekday(s)];
    const weeks = Math.floor(daysBetween(addDays(s, -weekday(s)), addDays(k, -weekday(k))) / 7);
    return days.includes(weekday(k)) && weeks % every === 0;
  }
  if (r.freq === 'month') {
    if (months % every) return false;
    if (r.monthBy !== 'nth') return sameDay;
    const last = dayNumber(k) + 7 > daysInMonth(k);
    return weekday(k) === weekday(s) && (r.nth === -1 ? last : Math.ceil(dayNumber(k) / 7) === r.nth);
  }
  return r.freq === 'year' && years % every === 0 && k.slice(5, 7) === s.slice(5, 7) && sameDay;
}
const occurrence = (e, k) => (repeats(e) ? { ...e, date: k, done: Boolean(e.doneDates?.includes(k)) } : e);
const byDate = (a, b) => (a.date + (a.time || '99')).localeCompare(b.date + (b.time || '99'));

export const eventsOn = (d, k) => d.events.filter((e) => occursOn(e, k)).map((e) => occurrence(e, k)).sort(byDate);

// First open day of an item from today on.
function nextOpen(e, today) {
  if (!repeats(e)) return e.done ? null : e;            // a missed one-off stays until you tick it on the laptop
  const span = { day: 1, week: 7, month: 31, year: 366 }[e.repeat.freq] * (e.repeat.every || 1) + 366;
  let k = today < e.date ? e.date : today;
  for (let i = 0; i < span; i += 1, k = addDays(k, 1)) {
    if (e.repeat.until && k > e.repeat.until) return null;
    if (occursOn(e, k) && !e.doneDates?.includes(k)) return occurrence(e, k);
  }
  return null;
}
export const openDates = (d, today) => d.events.map((e) => nextOpen(e, today)).filter(Boolean).sort(byDate);
