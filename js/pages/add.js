// The Add box (task, note or deadline) and the box that links the phone's file.
import { CONFIG } from '../config.js';
import { addDays } from '../dates.js';
import { esc, project, segments } from '../html.js';

export const newForm = (kind, day, today) => ({ kind, title: '', text: '', project: '', high: '', error: '',
  when: day > addDays(today, 1) ? 'other' : day === addDays(today, 1) ? 'tomorrow' : 'today', date: day > today ? day : '' });

const LABEL = { task: 'What needs doing?', note: 'Title (optional)', date: 'What is due?' };
const NOUN = { task: 'task', note: 'note', date: 'deadline' };
const picks = (key, now, list) => `<div class="pick">${list.map(([v, label, color]) => `<button type="button" data-a="set" data-v="${key}:${esc(v)}" aria-pressed="${now === v}" ${color ? `style="--c:${color}"` : ''}>${esc(label)}</button>`).join('')}</div>`;

export function addBox({ d, form: f, today }) {
  const dateBox = `<input class="box" id="f-date" type="date" min="${today}" aria-label="Date" value="${f.date}">`;
  return `<form id="add" novalidate><div class="top"><h2>Add</h2><button type="button" class="x" data-a="close" aria-label="Close">✕</button></div>
    ${segments('kind', f.kind, [['task', 'Task'], ['note', 'Note'], ['date', 'Deadline']])}
    <label>${LABEL[f.kind]}<input class="box" id="f-title" autocomplete="off" enterkeyhint="${f.kind === 'note' ? 'next' : 'done'}" value="${esc(f.title)}"></label>
    ${f.kind === 'note' ? `<label>Note<textarea class="box" id="f-text" rows="5">${esc(f.text)}</textarea></label>` : ''}
    ${f.kind === 'task' ? `<div><b class="lab">Day</b>${picks('when', f.when, [['today', 'Today'], ['tomorrow', 'Tomorrow'], ['other', 'Other day']])}${f.when === 'other' ? dateBox : ''}</div>` : ''}
    ${f.kind === 'date' ? `<label>Date${dateBox}</label>` : ''}
    <div><b class="lab">Project</b>${picks('project', f.project, [...d.categories.map((c) => [c.id, c.name, project(d, c.id).color]), ['', 'None']])}</div>
    ${f.kind === 'task' ? `<div><b class="lab">Priority</b>${picks('high', f.high, [['', 'Normal'], ['1', 'High', 'var(--pink)']])}</div>` : ''}
    <p class="error" role="alert">${esc(f.error)}</p><button class="go">Add ${NOUN[f.kind]}</button></form>`;
}

// Turns the form into a change, or gives the reason why it can't be added yet.
export function formChange(f, today, itemId) {
  const title = f.title.trim();
  if (!title && !(f.kind === 'note' && f.text.trim())) return { error: 'Write something first.' };
  const categoryId = f.project || null;
  if (f.kind === 'note') return { change: { type: 'note', noteId: itemId('note'), title, text: f.text.trim(), categoryId } };
  const date = f.kind === 'date' || f.when === 'other' ? f.date : f.when === 'tomorrow' ? addDays(today, 1) : today;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: 'Choose a date.' };
  if (date < today) return { error: 'That date has passed.' };
  if (f.kind === 'date') return { change: { type: 'date', eventId: itemId('evt'), title, date, categoryId } };
  return { change: { type: 'task', taskId: itemId('task'), title, date, categoryId, priority: f.high ? 'high' : 'med' } };
}

export const linkBox = () => `<div class="top"><h2>Link your phone file</h2><button class="x" data-a="close" aria-label="Close">✕</button></div>
  <p>To add and tick here, this phone needs 1 small file to write in: <b>${CONFIG.phoneFileName}</b>. Your laptop planner makes it and brings the changes in. This phone never changes your planner file.</p>
  <ol class="steps"><li><b>Laptop:</b> in the planner, open Settings, then Data &amp; backup, and press <b>Link phone</b>.</li>
  <li><b>Laptop:</b> in Google Drive, share that file with this phone's Google account as <b>Editor</b>.</li>
  <li><b>Here:</b> choose the file. A newly shared file can take a few minutes to show.</li></ol>
  <button class="go" data-a="link">Choose the file</button>`;
