// Income, costs and subscriptions, in USD (the planner's base currency).
import { monthOf } from '../dates.js';

const subUsd = (s) => (s.currency === 'MYR' ? s.amount / s.rate : s.amount);

function chargeDate(s, i) {
  if (!i) return s.start;
  const [y, m] = s.start.split('-').map(Number);
  const at = m - 1 + i * (s.every === 'year' ? 12 : 1);
  return `${y + Math.floor(at / 12)}-${String((at % 12) + 1).padStart(2, '0')}-${String(s.day).padStart(2, '0')}`;
}
function charges(s, until) {
  const out = [];
  for (let i = 0, k = s.start; k <= until && !(s.end && k > s.end) && i < 600; i += 1, k = chargeDate(s, i)) out.push(k);
  return out;
}
// The laptop adds a cost when a subscription renews. Do the same on the phone's copy if it hasn't yet.
export function addDueCharges(d, today) {
  d.money.subs.filter((s) => s.amount).forEach((s) => {
    const have = new Set(d.money.entries.filter((e) => e.subId === s.id).map((e) => e.subDate || e.date));
    charges(s, today).filter((k) => !have.has(k)).forEach((k) => d.money.entries.push({
      date: k, type: 'cost', usd: Math.round(subUsd(s) * 100) / 100, categoryId: s.categoryId || null, subId: s.id, subDate: k,
    }));
  });
}

export function monthMoney(d, month) {
  const out = { income: 0, cost: 0, net: 0, projects: [] };
  const by = new Map();
  d.money.entries.filter((e) => monthOf(e.date) === month).forEach((e) => {
    out[e.type] += e.usd;
    const id = e.categoryId || null;
    by.set(id, (by.get(id) || 0) + (e.type === 'income' ? e.usd : -e.usd));
  });
  out.net = out.income - out.cost;
  out.projects = [...by].map(([id, net]) => ({ id, net })).sort((a, b) => b.net - a.net);
  return out;
}

export const subsPerMonth = (d) => d.money.subs.filter((s) => !s.end)
  .reduce((sum, s) => sum + (s.every === 'year' ? subUsd(s) / 12 : subUsd(s)), 0);

export const nextCharges = (d, today) => d.money.subs.filter((s) => s.amount).map((s) => {
  let i = 0;
  let k = s.start;
  while (k <= today && i < 600) { i += 1; k = chargeDate(s, i); }
  return s.end && k > s.end ? null : { name: s.name, usd: subUsd(s), date: k };
}).filter(Boolean).sort((a, b) => a.date.localeCompare(b.date));

export function usd(n) {
  const value = Math.abs(n);
  const cents = Math.abs(value - Math.round(value)) > 0.004;
  return `${n < -0.004 ? '-' : ''}$${value.toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })}`;
}
