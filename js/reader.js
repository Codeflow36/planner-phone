// Finds the 2 files in Google Drive: the planner's file (only ever read) and the phone's small file of changes.
import { CONFIG } from './config.js';
import { hasToken, signIn } from './google/auth.js';
import { fileInfo, findByName, readJson, whoAmI } from './google/drive.js';
import { pickFile } from './google/picker.js';
import { load, save } from './store.js';

// key = where this phone remembers which file it is.
async function find(key, name) {
  const known = load(key);
  if (known) {
    try {
      const info = await fileInfo(known);
      if (!info.trashed && info.name === name) return info.id;
    } catch (e) {
      if (e.status !== 404) throw e;
    }
    save(key, null);                 // gone, no longer shared, or an old test file: look again
  }
  const id = await findByName(name);
  if (id) save(key, id);
  return id;
}

async function choose(key, name) {
  if (!hasToken()) await signIn();
  const id = await pickFile(name);
  if (!id) throw new Error('No file was chosen.');
  const info = await fileInfo(id);
  if (info.name !== name) throw new Error(`That is ${info.name}. Please choose ${name}.`);
  save(key, id);
  return info;
}

// The planner's data, or null when the file hasn't been chosen yet.
export async function readPlan() {
  if (!hasToken()) await signIn();
  if (!load('email')) save('email', await whoAmI());
  const id = await find('fileId', CONFIG.fileName);
  return id ? readJson(id) : null;
}
export const chooseAndRead = async () => readJson((await choose('fileId', CONFIG.fileName)).id);

export const findPhoneFile = () => find('phoneFileId', CONFIG.phoneFileName);
export async function choosePhoneFile() {
  const info = await choose('phoneFileId', CONFIG.phoneFileName);
  if (info.capabilities?.canEdit) return info.id;
  save('phoneFileId', null);
  throw new Error(`${CONFIG.phoneFileName} is shared as Viewer. In the planner account's Drive, change it to Editor, then try again.`);
}
