import { addDays, clock12, format, shortDate, weekStart } from '../dates.js';
import { bar, count, empty, esc, foldCard, pill, project, taskRow } from '../html.js';
import { bedtime, isDone, streak } from '../rules/habits.js';
import { eventsOn } from '../rules/repeat.js';
import { byNeed, isRest, movedFrom, mustWin, tasksOn } from '../rules/tasks.js';

export const winCard = (t) => (t ? `<section class="card win ${t.status === 'done' ? 'on' : ''}"><span class="tick" role="img" aria-label="${t.status === 'done' ? 'Done' : 'Not done'}"></span><div><p>Today's must-win</p><h2>${esc(t.title)}</h2></div></section>` : '');

function week(ui, today) {
  const from = weekStart(ui.day);
  const days = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const k = addDays(from, i);
    return `<button data-a="day" data-v="${k}" class="${k === today ? 'now' : ''}" aria-pressed="${k === ui.day}" aria-label="${shortDate(k)}">${format(k, { weekday: 'short' })}<b>${Number(k.slice(8))}</b></button>`;
  }).join('');
  const span = `${format(from, { month: 'short', day: 'numeric' })} to ${format(addDays(from, 6), { month: 'short', day: 'numeric' })}`;
  return `<div class="weekbar"><button data-a="day" data-v="${addDays(ui.day, -7)}" aria-label="Week before"><i class="arr left"></i></button><span>${span}</span><button data-a="day" data-v="${addDays(ui.day, 7)}" aria-label="Week after"><i class="arr right"></i></button></div><div class="days">${days}</div>`;
}

const events = (d, k) => {
  const list = eventsOn(d, k);
  return list.length ? `<section class="card"><h3>On this day</h3>${list.map((e) => `<div class="line"><span class="${e.done ? 'struck' : ''}">${esc(e.title)}</span><b>${e.time ? clock12(e.time) : ''}</b></div>`).join('')}</section>` : '';
};

const habits = (d, k) => (d.habits.length ? `<div class="habits">${d.habits.map((h) => {
  const bed = bedtime(h, k);
  const n = streak(d, h, k);
  const note = bed ? `Bed by ${clock12(bed)}` : n ? `${n} day streak` : h.time ? clock12(h.time) : '';
  return `<div class="card ${isDone(d, h, k) ? 'on' : ''}"><span class="tick" role="img" aria-label="${isDone(d, h, k) ? 'Done' : 'Not done'}"></span><span><b>${esc(h.name)}</b><span class="m">${note}</span></span></div>`;
}).join('')}</div>` : '');

export function dayPage({ d, ui, today }) {
  const list = tasksOn(d, ui.day);
  const done = list.filter((t) => t.status === 'done').length;
  const ids = [...d.categories.map((c) => c.id), null];
  const known = new Set(ids);
  const groups = ids.map((id) => {
    const mine = byNeed(list.filter((t) => (known.has(t.categoryId) ? t.categoryId : null) === id));
    return mine.length ? foldCard(ui, `day-${id}`, project(d, id), `${mine.filter((t) => t.status === 'done').length} of ${mine.length}`, `<ul class="list">${mine.map((t) => taskRow(t)).join('')}</ul>`) : '';
  }).join('');
  const moved = movedFrom(d, ui.day);
  const movedCard = moved.length ? foldCard(ui, 'moved', { name: 'Moved to another day', color: 'var(--soft)' }, String(moved.length),
    `${moved.map((t) => `<div class="line"><span>${esc(t.title)}</span><span class="m">${t.status === 'done' ? 'done ' : ''}${format(t.date, { month: 'short', day: 'numeric' })}</span></div>`).join('')}`) : '';
  const rest = isRest(d, ui.day) ? pill('Rest day', 'good') : '';
  return `${week(ui, today)}${winCard(mustWin(d, ui.day)).replace("Today's must-win", ui.day === today ? "Today's must-win" : 'Must-win')}
    <div class="count"><span>${list.length ? `${done} of ${list.length} done` : count(0, 'task')}</span>${rest}${bar(done, list.length)}</div>
    ${events(d, ui.day)}${groups || empty('Nothing planned for this day.')}${movedCard}${ui.day <= today ? habits(d, ui.day) : ''}`;
}
