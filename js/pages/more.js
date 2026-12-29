// Dates, Time and Money: reached from the tiles on Home.
import { addMonths, clock12, clock, daysBetween, format, monthName, monthOf, shortDate, weekday, weekStart } from '../dates.js';
import { empty, esc, pill, project } from '../html.js';
import { monthMoney, nextCharges, subsPerMonth, usd } from '../rules/money.js';
import { openDates } from '../rules/repeat.js';
import { hours, weekTime } from '../rules/time.js';

export function datesPage({ d, today }) {
  return openDates(d, today).map((e) => {
    const n = daysBetween(today, e.date);
    const near = n <= Math.max(7, e.remindDays || 0);
    const big = n === 0 ? '<b>Today</b>' : `<b>${Math.abs(n)}</b>${Math.abs(n) === 1 ? 'day' : 'days'}${n < 0 ? ' late' : ''}`;
    const facts = [shortDate(e.date) + (e.date.slice(0, 4) === today.slice(0, 4) ? '' : `, ${e.date.slice(0, 4)}`), e.time && clock12(e.time), e.categoryId && project(d, e.categoryId).name].filter(Boolean).join(', ');
    return `<section class="card date"><div class="left ${near ? 'near' : ''}">${big}</div><div><p>${esc(e.title)} ${e.kind === 'deadline' ? pill('Deadline') : ''}</p><span class="m">${esc(facts)}</span>${e.note ? `<p class="note">${esc(e.note)}</p>` : ''}</div></section>`;
  }).join('') || empty('No dates coming up.');
}

const onLaptop = '<p class="m hint">To view only. Changes stay on your laptop.</p>';
const column = (label, value, height, kind) => `<div class="${kind}">${value}<i style="height:${height}px"></i>${label}</div>`;

export function timePage({ d, today }) {
  const t = weekTime(d, weekStart(today));
  const at = weekday(today);
  const max = Math.max(...t.days, 1);
  const running = d.timer ? `<section class="card"><h3>Timer was running</h3><p>${esc(d.timer.title)}</p><span class="m">Since ${clock(d.timer.start)}</span></section>` : '';
  return `<section class="card mint"><p class="m">This week</p><p class="big">${hours(t.total)}</p><div class="trio"><span><b>${hours(t.days[at])}</b>Today</span><span><b>${hours(t.total / (at + 1))}</b>A day</span><span><b>${t.projects.length ? esc(project(d, t.projects[0].id).name) : 'None yet'}</b>Most time</span></div></section>${running}
    <section class="card"><h2>By day</h2><div class="cols">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((n, i) => column(n, i > at ? '' : `${(t.days[i] / 60).toFixed(1)}h`, Math.max(3, Math.round((t.days[i] / max) * 78)), i === at ? 'hot' : i > at ? 'nil' : '')).join('')}</div></section>
    ${t.projects.length ? `<section class="card"><h2>By project</h2>${t.projects.map((p) => `<div class="prow"><div><span>${esc(project(d, p.id).name)}</span><b>${hours(p.min)}</b></div><div class="bar"><i style="width:${Math.round((p.min / t.total) * 100)}%;background:${project(d, p.id).color}"></i></div></div>`).join('')}</section>` : ''}${onLaptop}`;
}

export function moneyPage({ d, today }) {
  const month = monthOf(today);
  const m = monthMoney(d, month);
  const last = [-2, -1, 0].map((n) => ({ month: addMonths(month, n), net: monthMoney(d, addMonths(month, n)).net }));
  const max = Math.max(...last.map((x) => Math.abs(x.net)), 1);
  const next = nextCharges(d, today).slice(0, 6);
  const known = (id) => d.categories.some((c) => c.id === id);
  const general = (id) => (known(id) ? project(d, id) : { name: id ? 'Removed project' : 'General', color: 'var(--soft)' });
  const money = (n) => `<b class="${n < 0 ? 'minus' : ''}">${usd(n)}</b>`;
  return `<section class="card mint"><p class="m">Net in ${monthName(month)}</p><p class="big">${usd(m.net)}</p><div class="trio"><span><b>${usd(m.income)}</b>Income</span><span><b>${usd(m.cost)}</b>Costs</span><span><b>${usd(subsPerMonth(d))}</b>Subscriptions a month</span></div></section>
    ${m.projects.length ? `<section class="card"><h2>By project</h2>${m.projects.map((p) => `<div class="line"><i class="dot" style="--c:${general(p.id).color}"></i><span>${esc(general(p.id).name)}</span>${money(p.net)}</div>`).join('')}</section>` : ''}
    <section class="card"><h2>Net per month</h2><div class="cols three">${last.map((x, i) => column(monthName(x.month, 'short'), usd(x.net), Math.max(3, Math.round((Math.abs(x.net) / max) * 78)), x.net < 0 ? 'loss' : i === 2 ? 'hot' : '')).join('')}</div></section>
    ${next.length ? `<section class="card"><h2>Next subscriptions</h2>${next.map((s) => `<div class="line"><span>${esc(s.name)}</span><span class="m">${format(s.date, { month: 'short', day: 'numeric' })}</span><b>${usd(s.usd)}</b></div>`).join('')}</section>` : ''}${onLaptop}`;
}
