import { format, monthName, monthOf, weekStart } from '../dates.js';
import { bar, empty, esc, foldCard, pill, project, segments } from '../html.js';
import { usd } from '../rules/money.js';
import { monthTargets, plannedIncome, progress, STATES, stateOf, targetText, weekTargets } from '../rules/targets.js';

function targetRow(d, t, today) {
  const p = progress(d, t);
  const [label, kind] = STATES[stateOf(d, t, today)];
  return `<div class="goal"><div class="top"><p>${t.project ? `<span class="m">${esc(t.project)}</span><br>` : ''}${esc(targetText(t))}</p>${pill(label, kind)}</div>${p.count ? `<div class="count">${bar(p.done, p.count)}<span>${p.done} of ${p.count}</span></div>` : ''}</div>`;
}

function now({ d, ui, today }) {
  const month = monthOf(today);
  const weeks = weekTargets(d, weekStart(today));
  const months = monthTargets(d, month);
  const headline = d.months[month]?.target;
  const cards = [...d.categories.map((c) => c.id), null].map((id) => {
    const mine = (t) => (d.categories.some((c) => c.id === t.categoryId) ? t.categoryId : null) === id;
    const w = weeks.filter(mine);
    const m = months.filter(mine);
    if (!w.length && !m.length) return '';
    const part = (title, list) => (list.length ? `<h4 class="when">${title}</h4>${list.map((t) => targetRow(d, t, today)).join('')}` : '');
    return foldCard(ui, `plan-${id}`, project(d, id), '', part('This week', w) + part(monthName(month), m));
  }).join('');
  return `${headline ? `<section class="card mint"><span class="when">${monthName(month)}</span><h2>${esc(headline)}</h2></section>` : ''}${cards || empty('No targets for this week or month yet.')}`;
}

function goalCard(d, g) {
  const n = g.goalMonth && d.months[g.goalMonth]?.goal;
  const main = n ? `${usd(n)}/mo` : g.big;
  const by = g.goalMonth ? `By ${format(`${g.goalMonth}-01`, { month: 'long' })}` : g.by;
  return `<li>${main ? `<b class="n">${esc(main)}</b>` : ''}<span>${esc((main && g.short) || g.goal)}</span>${by ? ` <span class="m">${esc(by)}</span>` : ''}</li>`;
}

function year({ d, ui }) {
  const goals = d.yearGoals.filter((g) => g.year === ui.year && (g.goal || g.big));
  const quarters = d.quarterGoals.filter((q) => q.year === ui.year && (q.title || q.goals || q.side)).sort((a, b) => a.q - b.q);
  const months = Array.from({ length: 12 }, (_, i) => `${ui.year}-${String(i + 1).padStart(2, '0')}`);
  const rows = months.map((m) => {
    const targets = monthTargets(d, m);
    const goal = d.months[m]?.goal || 0;
    const planned = plannedIncome(d, m);
    if (!targets.length && !goal && !d.months[m]?.target) return '';
    const money = [goal && `Goal ${usd(goal)}`, planned && `planned ${usd(planned)}`].filter(Boolean).join(', ');
    const open = ui.month === m;
    const body = open ? `${d.months[m]?.target ? `<p>${esc(d.months[m].target)}</p>` : ''}${targets.map((t) => `<div class="line"><i class="dot" style="--c:${project(d, t.categoryId).color}"></i><span>${esc(targetText(t))}</span></div>`).join('') || '<p class="m">No targets yet.</p>'}` : '';
    return `<div class="month"><button class="top" data-a="month" data-v="${m}" aria-expanded="${open}"><h3>${monthName(m)}</h3><span class="m">${money}</span><i class="arr ${open ? '' : 'right'}"></i></button>${body}</div>`;
  }).join('');
  const lines = (s) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean).map((x) => `<li>${esc(x)}</li>`).join('');
  return `${goals.length ? `<section class="card"><h2>Goals for ${ui.year}</h2><ul class="goals">${goals.map((g) => goalCard(d, g)).join('')}</ul></section>` : empty(`No goals written for ${ui.year}.`)}
    ${quarters.map((q) => `<section class="card"><div class="top"><h3>${esc(q.title || `Quarter ${q.q}`)}</h3><span class="m">Q${q.q}</span></div><ul class="dots">${lines(q.goals)}${lines(q.side)}</ul></section>`).join('')}
    ${rows ? `<section class="card"><h2>Month by month</h2>${rows}</section>` : ''}`;
}

// The years that have something in them, always with this year.
export const planYears = (d, today) => [...new Set([today.slice(0, 4), ...d.yearGoals.filter((g) => g.goal || g.big).map((g) => g.year), ...d.monthTargets.map((t) => t.month.slice(0, 4))])].sort();

export function planPage(ctx) {
  const views = [['now', 'Week and month'], ...planYears(ctx.d, ctx.today).map((y) => [y, y])];
  const current = ctx.ui.plan === 'now' ? 'now' : ctx.ui.year;
  return segments('plan', current, views) + (current === 'now' ? now(ctx) : year(ctx));
}
