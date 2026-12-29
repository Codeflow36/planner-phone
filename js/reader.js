// Gets the planner's file from Google Drive: which file, and what is in it.
import { CONFIG } from './config.js';
import { hasToken, signIn } from './google/auth.js';
import { fileInfo, findByName, readJson, whoAmI } from './google/drive.js';
import { pickFile } from './google/picker.js';
import { load, save } from './store.js';

async function findFile() {
  const known = load('fileId');
  if (known) {
    try {
      const info = await fileInfo(known);
      if (!info.trashed && info.name === CONFIG.fileName) return info.id;
    } catch (e) {
      if (e.status !== 404) throw e;
    }
    save('fileId', null);            // gone, no longer shared, or an old test file: look again
  }
  return findByName(CONFIG.fileName);
}

async function read(id) {
  save('fileId', id);
  return readJson(id);
}

// Returns the file's contents, or null when the file hasn't been chosen yet.
export async function readPlan() {
  if (!hasToken()) await signIn();
  if (!load('email')) save('email', await whoAmI());
  const id = await findFile();
  return id ? read(id) : null;
}

export async function chooseAndRead() {
  if (!hasToken()) await signIn();
  const id = await pickFile();
  if (!id) throw new Error('No file was chosen.');
  const info = await fileInfo(id);
  if (info.name !== CONFIG.fileName) throw new Error(`That is ${info.name}. Please choose ${CONFIG.fileName}.`);
  return read(id);
}
