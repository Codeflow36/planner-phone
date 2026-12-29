import { daysBetween, monthOf, weekStart } from '../dates.js';
import { count, esc, project, taskRow } from '../html.js';
import { monthMoney, usd } from '../rules/money.js';
import { sortedNotes } from '../rules/notes.js';
import { openDates } from '../rules/repeat.js';
import { progress, targetText, weekTargets } from '../rules/targets.js';
import { byNeed, mustWin, tasksOn } from '../rules/tasks.js';
import { weekTime } from '../rules/time.js';
import { winCard } from './day.js';

const SHOWN = 7;
export const steps = (d, today) => { const l = tasksOn(d, today); return [l.filter((t) => t.status === 'done').length, l.length]; };

const tile = (page, title, body, wide) => `<button class="card tile ${wide ? 'w' : ''}" data-a="tab" data-v="${page}"><span class="h"><span>${title}</span><i class="arr right"></i></span>${body}</button>`;
const big = (n, text) => `<b class="n">${n}</b><span class="s">${text}</span>`;

const linkCard = '<section class="card linkcard"><p><b>Want to add and tick here?</b><br>Link your phone file once.</p><button class="more" data-a="openlink">Link it</button></section>';

export function homePage({ d, today, linked }) {
  const [done, all] = steps(d, today);
  const list = byNeed(tasksOn(d, today));
  const targets = weekTargets(d, weekStart(today));
  const next = openDates(d, today)[0];
  const left = next && daysBetween(today, next.date);
  const notes = sortedNotes(d);
  const newest = [...notes].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))[0];
  const net = monthMoney(d, monthOf(today)).net;
  return `<div class="gap"><span>${!all ? 'No tasks today' : done === all ? 'You reached the top' : `${done} of ${count(all, 'step')} to the top`}</span></div>${linked ? '' : linkCard}${winCard(mustWin(d, today))}
    <section class="card"><div class="top"><h2>Today</h2><span class="m">${all - done} left</span></div>${list.length ? `<ul class="list">${list.slice(0, SHOWN).map((t) => taskRow(t, { showProject: project(d, t.categoryId) })).join('')}</ul>` : '<p class="m">Nothing planned.</p>'}
      ${list.length > SHOWN ? `<button class="more" data-a="tab" data-v="day">See all ${list.length} tasks</button>` : ''}</section>
    <div class="tiles">${tile('plan', 'This week', targets.length ? targets.slice(0, 5).map((t) => {
      const p = progress(d, t);
      return `<div class="prow"><div><span>${esc(targetText(t))}</span><b>${p.count ? `${p.done} of ${p.count}` : ''}</b></div><div class="bar"><i style="width:${t.status === 'hit' ? 100 : p.pct}%;background:${project(d, t.categoryId).color}"></i></div></div>`;
    }).join('') : '<span class="s">No weekly targets yet.</span>', true)}
    ${tile('dates', 'Next date', next ? big(left < 0 ? `${-left}d late` : left === 0 ? 'Today' : count(left, 'day'), esc(next.title)) : big('0', 'No dates coming up'))}
    ${tile('notes', 'Notes', big(notes.length, newest ? `Latest: ${esc(newest.title || newest.text.slice(0, 40))}` : 'No notes yet'))}
    ${tile('time', 'Time', big(`${Math.round(weekTime(d, weekStart(today)).total / 6) / 10}h`, 'this week'))}
    ${tile('money', 'Money', big(usd(Math.round(net)), 'net this month'))}</div>`;
}
