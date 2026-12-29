// Start-up, taps and drawing. The pages themselves are in js/pages, the planner's rules in js/rules.
import { CONFIG } from './config.js';
import { clock, format, shortDate, toKey } from './dates.js';
import { hasToken, signInReady } from './google/auth.js';
import { drawMountain, isLightSky } from './mountain.js';
import { dayPage } from './pages/day.js';
import { homePage, steps } from './pages/home.js';
import { datesPage, moneyPage, timePage } from './pages/more.js';
import { noteCards, noteReader, notesPage } from './pages/notes.js';
import { planPage } from './pages/plan.js';
import { preparePlan } from './plan.js';
import { chooseAndRead, readPlan } from './reader.js';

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

const ui = { tab: 'home', day: todayKey(), plan: 'now', year: '', month: '', filter: 'all', find: '', note: null, shut: { moved: true } };
let raw = null;          // the file as it was read
let plan = null;         // the prepared copy the pages show
let today = todayKey();
let readAt = 0;
let busy = false;
let message = '';
let mustChoose = false;

function title() {
  if (ui.tab === 'home') return shortDate(today);
  if (ui.tab !== 'day') return TITLES[ui.tab];
  return ui.day === today ? 'Today' : shortDate(ui.day);
}
function savedText() {
  if (busy) return 'Reading...';
  if (!raw?.savedAt) return 'Refresh';
  const k = toKey(new Date(raw.savedAt));
  return `Saved ${k === today ? '' : `${format(k, { month: 'short', day: 'numeric' })}, `}${clock(raw.savedAt)}`;
}

const connectPage = () => `<div class="gap"></div><section class="card"><h2>${mustChoose ? 'Choose your planner file' : 'See your plan'}</h2>
  <p>${mustChoose ? `Pick <b>${CONFIG.fileName}</b> in the next window. You only do this once, and this page can open only that file.` : 'Sign in with the Google account that your planner folder is shared with. This page only reads your plan.'}</p>
  <button class="go" data-a="${mustChoose ? 'choose' : 'read'}" ${busy ? 'disabled' : ''}>${busy ? 'One moment...' : mustChoose ? 'Choose the file' : 'Open my plan'}</button></section><p class="foot"><a href="privacy.html">Privacy</a></p>`;

function draw(toTop) {
  const page = plan ? ui.tab : 'home';
  const main = $('main');
  const y = main.scrollTop;
  document.body.className = `on-${page}${page === 'home' && isLightSky() ? ' lightsky' : ''}`;
  $('title').textContent = plan ? title() : 'Life Planner';
  $('back').hidden = !plan || page in TABS;
  $('sync').hidden = !plan;
  $('sync').disabled = busy;
  $('sync').firstElementChild.textContent = savedText();
  $('message').hidden = !message;
  $('message-text').textContent = message;
  main.innerHTML = plan ? PAGES[page]({ d: plan, ui, today }) : connectPage();
  main.scrollTop = toTop ? 0 : y;
  $('nav').hidden = !plan;
  $('nav').innerHTML = Object.entries(TABS).map(([k, label]) => `<button data-a="tab" data-v="${k}" ${k === page || (k === 'home' && !(page in TABS)) ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>${label}</button>`).join('');
  if (page === 'home') drawMountain($('scene'), ...(plan ? steps(plan, today) : [0, 6]));
  const reader = plan && ui.note ? noteReader({ d: plan, ui }) : '';
  $('sheet').innerHTML = reader;
  $('sheet').hidden = $('shade').hidden = !reader;
}

function prepare() {
  const now = todayKey();
  if (ui.day === today) ui.day = now;      // the day changed while the page was open
  today = now;
  if (raw) plan = preparePlan(raw, today);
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
      raw = data;
      prepare();
      readAt = Date.now();
    } else {
      raw = plan = null;
    }
  } catch (e) {
    message = e.status === 401 ? 'Tap "Saved" at the top or "Open my plan" to sign in again.' : e.message || 'Something went wrong. Try again.';
  } finally {
    busy = false;
    draw();
  }
}

const go = (tab) => { ui.tab = tab; ui.day = today; ui.note = null; };
const actions = {
  read: () => { get(readPlan); },
  choose: () => { get(chooseAndRead); },
  tab: (v) => { if (v !== ui.tab) history[ui.tab === 'home' ? 'pushState' : 'replaceState']({ tab: v }, ''); go(v); draw(true); },
  day: (v) => { ui.day = v; draw(); },
  fold: (v) => { ui.shut[v] = !ui.shut[v]; draw(); },
  plan: (v) => { ui.plan = v === 'now' ? 'now' : 'year'; ui.year = v === 'now' ? '' : v; ui.month = ''; draw(true); },
  month: (v) => { ui.month = ui.month === v ? '' : v; draw(); },
  filter: (v) => { ui.filter = v; draw(); },
  note: (v) => { ui.note = v; draw(); $('sheet').querySelector('.x').focus(); },
  close: () => { ui.note = null; draw(); },
  hush: () => { message = ''; draw(); },
};

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const { a, v } = b.dataset;
  actions[a](v);
  if (!['note', 'close', 'read', 'choose'].includes(a)) {      // drawing again must not lose the keyboard's place
    [...document.querySelectorAll(`[data-a="${a}"]`)].find((x) => x.dataset.v === v)?.focus({ preventScroll: true });
  }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ui.note) actions.close(); });
document.addEventListener('input', (e) => {
  if (e.target.id !== 'find') return;
  ui.find = e.target.value;
  $('stick').innerHTML = noteCards({ d: plan, ui });
});
// The phone's back button goes to Home before it leaves the page.
window.addEventListener('popstate', (e) => { go(e.state?.tab || 'home'); draw(true); });

// Coming back to the page: read again if the Google pass still works (no tap needed), else just fix the date.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || busy) return;
  if (hasToken() && Date.now() - readAt > REFRESH_AFTER && !mustChoose) get(readPlan);
  else { prepare(); draw(); }
});

history.replaceState({ tab: 'home' }, '');
draw(true);
if (hasToken()) get(readPlan);
signInReady().catch((e) => { message = e.message; draw(); });
