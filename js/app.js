// Start-up, taps and drawing. The pages themselves are in js/pages, the planner's rules in js/rules.
import { CONFIG } from './config.js';
import { clock, format, shortDate, toKey } from './dates.js';
import { hasToken, signIn, signInReady } from './google/auth.js';
import { timeOfDay } from './picture/clock.js';
import { drawScene, edgeColor } from './picture/scene.js';
import { addBox, formChange, linkBox, newForm } from './pages/add.js';
import { dayPage } from './pages/day.js';
import { homePage, steps } from './pages/home.js';
import { datesPage, moneyPage, timePage } from './pages/more.js';
import { noteCards, noteReader, notesPage } from './pages/notes.js';
import { planPage } from './pages/plan.js';
import { preparePlan } from './plan.js';
import { chooseAndRead, choosePhoneFile, findPhoneFile, readPlan } from './reader.js';
import { itemId, readShared, record, send, settle, unsent, waiting } from './outbox.js';
import { isDone } from './rules/habits.js';
import { mustWin } from './rules/tasks.js';

const $ = (id) => document.getElementById(id);
const todayKey = () => toKey(new Date());
const REFRESH_AFTER = 60 * 1000;

const ICONS = {
  home: '<path d="M4 11l8-7 8 7v9h-6v-6h-4v6H4z"/>',
  day: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M8 13l3 3 5-5"/>',
  plan: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
  notes: '<path d="M5 4h14v11l-5 5H5zM14 20v-5h5M9 9h6"/>',
};
const TABS = { home: 'Home', day: 'Today', plan: 'Plan', notes: 'Notes' };
const PAGES = { home: homePage, day: dayPage, plan: planPage, notes: notesPage, dates: datesPage, time: timePage, money: moneyPage };
const TITLES = { plan: 'My plan', notes: 'Notes', dates: 'Dates', time: 'Time', money: 'Money' };

const ui = { tab: 'home', day: todayKey(), plan: 'now', year: '', month: '', filter: 'all', find: '', note: null, form: null, link: false, shut: { moved: true } };
let raw = null;          // the file as it was read
let plan = null;         // the prepared copy the pages show
let today = todayKey();
let readAt = 0;
let busy = false;
let message = '';
let mustChoose = false;
let phoneFile = null;    // the id of the phone's file of changes, once linked
let sending = null;

function title() {
  if (ui.tab === 'home') return shortDate(today);
  if (ui.tab !== 'day') return TITLES[ui.tab];
  return ui.day === today ? 'Today' : shortDate(ui.day);
}
function savedText() {
  if (busy) return 'Reading...';
  if (sending) return 'Sending...';
  if (raw && unsent().length) return `${unsent().length} not sent yet`;
  const left = raw ? waiting(raw).length : 0;
  if (left) return `${left} waiting for laptop`;
  if (!raw?.savedAt) return 'Refresh';
  const k = toKey(new Date(raw.savedAt));
  return `Saved ${k === today ? '' : `${format(k, { month: 'short', day: 'numeric' })}, `}${clock(raw.savedAt)}`;
}

const connectPage = () => `<div class="gap"></div><section class="card"><h2>${mustChoose ? 'Choose your planner file' : 'See your plan'}</h2>
  <p>${mustChoose ? `Pick <b>${CONFIG.fileName}</b> in the next window. You only do this once, and this page can open only that file.` : 'Sign in with the Google account that your planner folder is shared with. '}${!mustChoose && unsent().length ? ` ${unsent().length} of your changes will be sent then.` : ''}</p>
  <button class="go" data-a="${mustChoose ? 'choose' : 'read'}" ${busy ? 'disabled' : ''}>${busy ? 'One moment...' : mustChoose ? 'Choose the file' : 'Open my plan'}</button></section><p class="foot"><a href="privacy.html">Privacy</a></p>`;

function draw(toTop) {
  const page = plan ? ui.tab : 'home';
  const main = $('main');
  const y = main.scrollTop;
  const time = timeOfDay();
  document.body.className = `on-${page}`;
  document.documentElement.dataset.time = time;
  document.querySelector('meta[name=theme-color]').content = edgeColor(time, page === 'home');
  $('title').textContent = plan ? title() : 'Life Planner';
  $('back').hidden = !plan || page in TABS;
  $('sync').hidden = !plan;
  $('sync').disabled = busy;
  $('sync').firstElementChild.textContent = savedText();
  $('message').hidden = !message;
  $('message-text').textContent = message;
  main.innerHTML = plan ? PAGES[page]({ d: plan, ui, today, linked: Boolean(phoneFile) }) : connectPage();
  main.scrollTop = toTop ? 0 : y;
  $('nav').hidden = !plan;
  const tabs = Object.entries(TABS).map(([k, label]) => `<button data-a="tab" data-v="${k}" ${k === page || (k === 'home' && !(page in TABS)) ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>${label}</button>`);
  tabs.splice(2, 0, '<button id="plus" data-a="add" aria-label="Add"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg></button>');
  $('nav').innerHTML = tabs.join('');
  drawScene($('scene'), time, page === 'home', ...(plan ? steps(plan, today) : [0, 6]));
  drawSheet();
}

// The box at the bottom: a note, the Add form or the link steps. A form is left alone while the page behind it changes.
let sheetNow = '';
function drawSheet(again) {
  const want = !plan ? '' : ui.form ? 'form' : ui.link ? 'link' : ui.note ? `note:${ui.note}` : '';
  if (want === sheetNow && want === 'form' && !again) return;
  const opened = want && want !== sheetNow;
  sheetNow = want;
  $('sheet').innerHTML = want === 'form' ? addBox({ d: plan, form: ui.form, today }) : want === 'link' ? linkBox() : want ? noteReader({ d: plan, ui }) : '';
  $('sheet').setAttribute('aria-label', want === 'form' ? 'Add' : want === 'link' ? 'Link your phone file' : 'Note');
  $('sheet').hidden = $('shade').hidden = !$('sheet').innerHTML;
  if (opened) $('sheet').querySelector(want === 'form' ? '#f-title' : '.x')?.focus();
}

function prepare() {
  const now = todayKey();
  if (ui.day === today) ui.day = now;      // the day changed while the page was open
  today = now;
  if (raw) plan = preparePlan(raw, today, waiting(raw));
}

// Runs 1 read at a time and puts any problem into plain words. An older plan stays on screen if it fails.
async function get(reader) {
  if (busy) return;
  busy = true;
  message = '';
  draw();
  try {
    const data = await reader();
    mustChoose = !data;
    if (data) {
      preparePlan(data, todayKey());      // the right kind of file? (if not, the older plan stays)
      let trouble = '';
      try { await readPhoneFile(); } catch (e) { if (e.status === 401) throw e; trouble = e.message; }   // the plan still shows
      raw = data;
      settle(raw);
      prepare();
      readAt = Date.now();
      message = trouble;
    } else {
      raw = plan = null;
    }
  } catch (e) {
    message = e.status === 401 ? 'Tap "Saved" at the top or "Open my plan" to sign in again.' : e.message || 'Something went wrong. Try again.';
  } finally {
    busy = false;
    draw();
  }
  if (raw && phoneFile && hasToken() && unsent().length) await sendChanges();
}

async function readPhoneFile() {
  phoneFile = await findPhoneFile();
  if (phoneFile) await readShared(phoneFile);
}

// Sends what is new. 1 send at a time; anything ticked meanwhile goes in the next round.
function sendChanges() {
  sending ||= (async () => {
    try {
      await (hasToken() ? null : signIn());     // sign-in must come straight from a tap, so nothing may be awaited before it
      do { draw(); await send(phoneFile, raw); } while (unsent().length);
      message = '';
    } catch (e) {
      message = `${e.message || 'Sending did not work.'} Your changes are kept on this phone and are sent the next time you open or refresh.`;
    } finally {
      sending = null;
      draw();
    }
  })();
  return sending;
}

// Everything done on the phone goes through here: shown at once, then sent.
function change(c) {
  record(c);
  prepare();
  draw();
  sendChanges();
}
const canChange = () => {
  if (!phoneFile) { ui.link = true; draw(); }
  return Boolean(phoneFile);
};

function submitForm() {
  const f = ui.form;
  const { error, change: c } = formChange(f, today, itemId);
  if (error) { f.error = error; drawSheet(true); return; }
  ui.form = null;
  const tab = { task: 'day', note: 'notes', date: 'dates' }[f.kind];
  actions.tab(tab);
  if (f.kind === 'task') { ui.day = c.date; ui.shut[`day-${c.categoryId}`] = false; }
  if (f.kind === 'note') { ui.filter = 'all'; ui.find = ''; }
  change(c);
}

const go = (tab) => { ui.tab = tab; ui.day = today; ui.note = ui.form = null; ui.link = false; };
const actions = {
  read: () => { get(readPlan); },
  choose: () => { get(chooseAndRead); },
  tab: (v) => { if (v !== ui.tab) history[ui.tab === 'home' ? 'pushState' : 'replaceState']({ tab: v }, ''); go(v); draw(true); },
  day: (v) => { ui.day = v; draw(); },
  fold: (v) => { ui.shut[v] = !ui.shut[v]; draw(); },
  plan: (v) => { ui.plan = v === 'now' ? 'now' : 'year'; ui.year = v === 'now' ? '' : v; ui.month = ''; draw(true); },
  month: (v) => { ui.month = ui.month === v ? '' : v; draw(); },
  filter: (v) => { ui.filter = v; draw(); },
  note: (v) => { ui.note = v; draw(); },
  close: () => { ui.note = ui.form = null; ui.link = false; draw(); },
  tick: (v) => {
    const t = plan.tasks.find((x) => x.id === v);
    if (!t || !canChange()) return;
    const before = raw.tasks.find((x) => x.id === v)?.status;
    const status = t.status !== 'done' ? 'done' : before === 'doing' ? 'doing' : 'todo';
    change({ type: 'status', taskId: v, status, date: t.date, win: mustWin(plan, t.date)?.id === v });
  },
  habit: (v) => { if (canChange()) change({ type: 'habit', habitId: v, date: ui.day, done: !isDone(plan, { id: v }, ui.day) }); },
  add: () => { if (canChange()) { ui.form = newForm({ notes: 'note', dates: 'date' }[ui.tab] || 'task', ui.tab === 'day' ? ui.day : today, today); draw(); } },
  kind: (v) => { ui.form.kind = v; ui.form.error = ''; drawSheet(true); },
  set: (v) => { const at = v.indexOf(':'); ui.form[v.slice(0, at)] = v.slice(at + 1); drawSheet(true); },
  openlink: () => { ui.link = true; draw(); },
  link: async () => {
    try {
      phoneFile = await choosePhoneFile();
      await readShared(phoneFile);
      message = '';
      ui.link = false;
    } catch (e) { phoneFile = null; message = e.message; }
    prepare();
    draw();
  },
  hush: () => { message = ''; draw(); },
};

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const { a, v } = b.dataset;
  actions[a](v);
  if (!['note', 'close', 'read', 'choose', 'add', 'link', 'openlink'].includes(a)) {      // drawing again must not lose the keyboard's place
    [...document.querySelectorAll(`[data-a="${a}"]`)].find((x) => x.dataset.v === v)?.focus({ preventScroll: true });
  }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheetNow) actions.close(); });
document.addEventListener('submit', (e) => { e.preventDefault(); submitForm(); });
document.addEventListener('input', (e) => {
  const field = { 'f-title': 'title', 'f-text': 'text', 'f-date': 'date' }[e.target.id];
  if (field && ui.form) { ui.form[field] = e.target.value; ui.form.error = ''; $('sheet').querySelector('.error').textContent = ''; }
  if (e.target.id !== 'find') return;
  ui.find = e.target.value;
  $('stick').innerHTML = noteCards({ d: plan, ui });
});
// The phone's back button goes to Home before it leaves the page.
window.addEventListener('popstate', (e) => { go(e.state?.tab || 'home'); draw(true); });

// Coming back to the page: read again if the Google pass still works (no tap needed), else just fix the date.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || busy || sending) return;
  if (hasToken() && Date.now() - readAt > REFRESH_AFTER && !mustChoose) get(readPlan);
  else { prepare(); draw(); }
});

history.replaceState({ tab: 'home' }, '');
draw(true);
if (hasToken()) get(readPlan);
signInReady().catch((e) => { message = e.message; draw(); });
