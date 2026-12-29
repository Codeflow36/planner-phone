// Dates are "YYYY-MM-DD" text keys in local time, the same as in the planner's file.
const pad = (n) => String(n).padStart(2, '0');
export const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return toKey(d); };
export const addMonths = (month, n) => { const [y, m] = month.split('-').map(Number); return toKey(new Date(y, m - 1 + n, 1)).slice(0, 7); };
export const daysBetween = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 864e5);
export const weekday = (k) => (parseKey(k).getDay() + 6) % 7;            // Monday = 0
export const weekStart = (k) => addDays(k, -weekday(k));
export const monthOf = (k) => k.slice(0, 7);
export const monthEnd = (month) => addDays(`${addMonths(month, 1)}-01`, -1);

export const format = (k, options) => parseKey(k).toLocaleDateString('en-US', options);
export const shortDate = (k) => format(k, { weekday: 'short', month: 'short', day: 'numeric' });
export const monthName = (month, style = 'long') => format(`${month}-01`, { month: style });
export const clock = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
// "23:30" -> "11:30 PM"
export const clock12 = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`; };
