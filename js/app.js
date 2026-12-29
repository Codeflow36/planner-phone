// The connection test: sign in, find the shared file, read it, and show what happened.
import { CONFIG, isConfigured } from './config.js';
import { hasToken, signIn, signInReady } from './auth.js';
import { fileInfo, findByName, readJson, whoAmI } from './drive.js';
import { pickFile } from './picker.js';
import { load, save } from './store.js';

const $ = (id) => document.getElementById(id);
const time = (d) => new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' });

const checks = {
  signIn: { label: 'Signed in to Google', state: '', detail: '' },
  file: { label: 'Found the shared file', state: '', detail: '' },
  read: { label: 'Read what is inside', state: '', detail: '' },
};

function setCheck(name, state, detail = '') {
  Object.assign(checks[name], { state, detail });
  $('checks').replaceChildren(...Object.values(checks).map((c) => {
    const li = document.createElement('li');
    li.className = c.state;
    const mark = Object.assign(document.createElement('span'), { className: 'mark', textContent: c.state === 'ok' ? '✓' : c.state === 'bad' ? '!' : '' });
    const text = document.createElement('span');
    text.append(c.label, Object.assign(document.createElement('span'), { className: 'detail', textContent: c.detail }));
    li.append(mark, text);
    return li;
  }));
}

function say(text) { $('message').textContent = text; $('message').hidden = !text; }

function showHistory() {
  const list = load('history', []);
  $('history-box').hidden = !list.length;
  $('history').replaceChildren(...list.map((h) => Object.assign(document.createElement('li'), { textContent: `${time(h.at)}: read save number ${h.save}` })));
}

async function findFile() {
  const known = load('fileId');
  if (known) {
    try {
      const info = await fileInfo(known);
      if (!info.trashed) return info;
    } catch (e) {
      if (e.status !== 404) throw e;
    }
    save('fileId', null);          // gone, or no longer shared: look again below
  }
  const id = await findByName(CONFIG.fileName);
  return id ? fileInfo(id) : null;
}

async function readFile(info) {
  save('fileId', info.id);
  setCheck('file', 'ok', `${info.name}, ${info.ownedByMe ? 'your own file' : 'shared with you'}, ${info.capabilities?.canEdit ? 'can edit' : 'view only'}`);
  const data = await readJson(info.id);
  const count = Array.isArray(data.tasks) ? data.tasks.length : 0;
  setCheck('read', 'ok', `Save number ${data.testSave ?? 'none'}, ${count} tasks, saved ${data.savedAt ? time(data.savedAt) : 'at an unknown time'}`);
  save('history', [{ at: Date.now(), save: data.testSave ?? 'none' }, ...load('history', [])].slice(0, 10));
  showHistory();
}

// Runs 1 action at a time, with the buttons off, and puts any problem into plain words.
async function run(action) {
  $('go').disabled = $('pick').disabled = true;
  say('');
  try {
    await action();
  } catch (e) {
    if (e.status === 401) setCheck('signIn', 'bad', 'Needs a tap to renew');
    say(e.message || 'Something went wrong. Try again.');
  } finally {
    $('go').disabled = $('pick').disabled = false;
    $('go').textContent = hasToken() ? 'Read the file again' : 'Connect to Google';
  }
}

async function connectAndRead() {
  if (!hasToken()) await signIn();
  const email = load('email') || await whoAmI();
  save('email', email);
  setCheck('signIn', 'ok', email);
  setCheck('read', '');
  const info = await findFile();
  $('pick').hidden = Boolean(info);
  if (info) return readFile(info);
  setCheck('file', '', 'Not chosen yet');
  say(`Tap "Choose the file" and pick ${CONFIG.fileName}. You only do this once.`);
}

async function chooseAndRead() {
  if (!hasToken()) await signIn();
  const id = await pickFile();
  if (!id) return say('No file was chosen.');
  const info = await fileInfo(id);
  $('pick').hidden = true;
  await readFile(info);
}

$('go').addEventListener('click', () => run(connectAndRead));
$('pick').addEventListener('click', () => run(chooseAndRead));
setCheck('signIn', '');
showHistory();

if (!isConfigured()) {
  $('go').disabled = true;
  say('This page is not linked to Google yet.');
} else {
  $('go').disabled = true;
  signInReady().then(() => { $('go').disabled = false; }, (e) => say(e.message));
}
