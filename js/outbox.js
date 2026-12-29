// Changes made on this phone. Each one is kept here until the laptop planner has brought it in, so nothing is lost
// without internet or when a send fails. The shared file is only the way they travel.
import { CONFIG } from './config.js';
import { readJson, writeJson } from './google/drive.js';
import { isApplied, merge } from './rules/changes.js';
import { load, save } from './store.js';

const KEEP_SENT = 7 * 24 * 60 * 60 * 1000;      // brought-in changes stay in the shared file for a week, just in case
let mine = load('changes', []);
let shared = [];                                // what the shared file held the last time it was read or written

const newId = (word) => `${word}_p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
export const itemId = newId;

export function record(change) {
  const last = mine.length ? Date.parse(mine[mine.length - 1].at) : 0;
  mine = [...mine, { ...change, id: newId('chg'), at: new Date(Math.max(Date.now(), last + 1)).toISOString() }];
  save('changes', mine);
}

export const unsent = () => { const there = new Set(shared.map((c) => c.id)); return mine.filter((c) => !there.has(c.id)); };
// Everything the laptop doesn't have yet: goes on top of the plan that was read.
export const waiting = (raw) => merge(shared, mine).filter((c) => !isApplied(raw, c));

function listIn(file) {
  if (file?.kind !== 'life-planner-phone' || !Array.isArray(file.changes)) throw new Error(`${CONFIG.phoneFileName} is not the file your laptop planner made. Link it again.`);
  return file.changes;
}
export async function readShared(id) { shared = listIn(await readJson(id)); }

// The laptop has these now, so the phone can forget them.
export function settle(raw) {
  const left = mine.filter((c) => !isApplied(raw, c));
  if (left.length !== mine.length) { mine = left; save('changes', mine); }
}

export async function send(id, raw) {
  await readShared(id);
  if (!unsent().length) return;
  const all = merge(shared, mine).filter((c) => !isApplied(raw, c) || Date.now() - Date.parse(c.at) < KEEP_SENT);
  await writeJson(id, { kind: 'life-planner-phone', version: 1, savedAt: new Date().toISOString(), changes: all });
  shared = all;
}
