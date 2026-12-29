// Small building blocks shared by the pages. Everything typed by a person goes through esc().
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const safeColor = (c) => (/^#[0-9a-f]{3,8}$/i.test(c || '') ? c : 'var(--soft)');

export const project = (d, id) => {
  const c = d.categories.find((x) => x.id === id);
  return { name: c ? c.name : 'No project', color: safeColor(c?.color) };
};
export const noteColor = safeColor;
export const bar = (part, whole, color) => `<div class="bar"><i style="width:${whole ? Math.min(100, Math.round((part / whole) * 100)) : 0}%${color ? `;background:${color}` : ''}"></i></div>`;
export const pill = (text, kind = 'plain') => `<span class="pill ${kind}">${esc(text)}</span>`;
export const segments = (action, current, list) => `<div class="seg">${list.map(([v, l]) => `<button type="button" data-a="${action}" data-v="${v}" aria-pressed="${v === current}">${l}</button>`).join('')}</div>`;
export const empty = (text) => `<p class="card m">${text}</p>`;
export const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// A card with a project's name that folds open and shut.
export function foldCard(ui, key, { name, color }, right, body) {
  const shut = ui.shut[key];
  return `<section class="card proj ${shut ? 'shut' : ''}" style="--c:${color}"><button class="top" data-a="fold" data-v="${esc(key)}" aria-expanded="${!shut}"><h3>${esc(name)}</h3><span class="m">${right}</span><i class="arr"></i></button>${shut ? '' : body}</section>`;
}

// A round tick you can tap. what = the action, id = the task or habit.
export const tick = (what, id, done, label) => `<button class="tick" data-a="${what}" data-v="${esc(id)}" aria-pressed="${done}" aria-label="Done: ${esc(label)}"></button>`;

export function taskRow(t, { showProject } = {}) {
  const done = t.status === 'done';
  const tags = [t.priority === 'high' && pill('High', 'bad'), t.status === 'doing' && pill('Doing', 'warn'),
    showProject && `<span><i class="dot" style="--c:${showProject.color}"></i> ${esc(showProject.name)}</span>`,
    t.project && `<span>${esc(t.project)}</span>`, t.estMin ? `<span>${t.estMin} min</span>` : ''].filter(Boolean).join('');
  return `<li class="task ${done ? 'on' : ''}">${tick('tick', t.id, done, t.title)}<div class="t"><span>${esc(t.title)}</span>${tags ? `<div class="tags">${tags}</div>` : ''}</div></li>`;
}

// Web addresses in notes become links. The text is escaped first, so nothing else can turn into HTML.
export const withLinks = (text) => String(text ?? '').split(/(https?:\/\/[^\s<>"]+)/).map((part, i) => (i % 2
  ? `<a href="${esc(part)}" target="_blank" rel="noopener noreferrer">${esc(part)}</a>` : esc(part))).join('');
