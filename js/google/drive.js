// Reads from Google Drive, and writes 1 file: the phone's own list of changes. Nothing here moves or deletes.
import { CONFIG } from '../config.js';
import { getToken, forgetToken } from './auth.js';

const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';

export class DriveError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

async function call(url, params, options) {
  const token = getToken();
  if (!token) throw new DriveError('The Google pass has run out. Tap the button to renew it.', 401);
  const res = await fetch(`${url}?${new URLSearchParams(params)}`, {
    ...options,
    headers: { ...options?.headers, Authorization: `Bearer ${token}` },
    cache: 'no-store',
  }).catch(() => { throw new DriveError('Could not reach Google Drive. Check the internet connection and try again.', 0); });
  if (res.ok) return res.json();
  if (res.status === 401) forgetToken();
  let reason = '';
  try { reason = (await res.json()).error.message; } catch { /* no details given */ }
  throw new DriveError(reason || `Google Drive answered ${res.status}.`, res.status);
}

const get = (path, params) => call(API + path, params);

export const whoAmI = async () => (await get('/about', { fields: 'user(emailAddress)' })).user.emailAddress;

export const fileInfo = (id) => get(`/files/${encodeURIComponent(id)}`, {
  fields: 'id,name,modifiedTime,ownedByMe,trashed,capabilities(canEdit)', supportsAllDrives: 'true',
});

// Lists only files already chosen for this app, even when they were chosen on another device.
export async function findByName(name) {
  const safe = name.replace(/[\\']/g, '\\$&');
  const { files } = await get('/files', {
    q: `name = '${safe}' and trashed = false`, orderBy: 'modifiedTime desc', fields: 'files(id)', pageSize: '10',
  });
  return files[0]?.id ?? null;
}

export const readJson = (id) => get(`/files/${encodeURIComponent(id)}`, { alt: 'media', supportsAllDrives: 'true' });

// The name is checked right before writing, so this can never land in the planner's own file.
export async function writeJson(id, data) {
  const info = await fileInfo(id);
  if (info.name !== CONFIG.phoneFileName) throw new Error(`This page only writes to ${CONFIG.phoneFileName}.`);
  await call(`${UPLOAD}/files/${encodeURIComponent(id)}`, { uploadType: 'media', supportsAllDrives: 'true', fields: 'id' }, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data, null, 2),
  });
}
