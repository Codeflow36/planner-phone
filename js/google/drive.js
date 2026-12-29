// Reads from Google Drive. There is deliberately no function here that writes, moves or deletes.
import { getToken, forgetToken } from './auth.js';

const API = 'https://www.googleapis.com/drive/v3';

export class DriveError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

async function get(path, params) {
  const token = getToken();
  if (!token) throw new DriveError('The Google pass has run out. Tap the button to renew it.', 401);
  const res = await fetch(`${API}${path}?${new URLSearchParams(params)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  }).catch(() => { throw new DriveError('Could not reach Google Drive. Check the internet connection and try again.', 0); });
  if (res.ok) return res.json();
  if (res.status === 401) forgetToken();
  let reason = '';
  try { reason = (await res.json()).error.message; } catch { /* no details given */ }
  throw new DriveError(reason || `Google Drive answered ${res.status}.`, res.status);
}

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
