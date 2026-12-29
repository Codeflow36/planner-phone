import { esc, noteColor, project, withLinks } from '../html.js';
import { findNotes, sortedNotes } from '../rules/notes.js';

export const noteCards = ({ d, ui }) => findNotes(d, ui.filter, ui.find).map((n) => `<button class="card" style="--c:${noteColor(n.color)}" data-a="note" data-v="${esc(n.id)}">${n.title ? `<b>${esc(n.title)}</b>` : ''}<p>${esc(n.text)}</p></button>`).join('')
  || '<p class="m">No notes match.</p>';

export function notesPage(ctx) {
  const { d, ui } = ctx;
  const used = new Set(sortedNotes(d).map((n) => n.categoryId || ''));
  const chips = [['all', 'All'], ...d.categories.filter((c) => used.has(c.id)).map((c) => [c.id, c.name]), ...(used.has('') ? [['', 'No project']] : [])];
  return `<input class="search" id="find" type="search" placeholder="Search notes" aria-label="Search notes" value="${esc(ui.find)}">
    <div class="chips">${chips.map(([v, l]) => `<button data-a="filter" data-v="${esc(v)}" aria-pressed="${ui.filter === v}">${esc(l)}</button>`).join('')}</div>
    <div class="stick" id="stick">${noteCards(ctx)}</div>`;
}

export function noteReader({ d, ui }) {
  const n = d.stickers.find((x) => x.id === ui.note);
  if (!n) return '';
  const where = [n.categoryId && project(d, n.categoryId).name, n.project].filter(Boolean).join(', ') || 'No project';
  return `<div class="top"><h2>${esc(n.title || 'Note')}</h2><button class="x" data-a="close" aria-label="Close">✕</button></div><p class="m">${esc(where)}</p><p class="full">${withLinks(n.text)}</p>`;
}
