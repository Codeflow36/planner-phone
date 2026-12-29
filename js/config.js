// The page's Google settings. None of these is a password: every web page that uses Google sign-in
// shows them. Google only accepts them from this page's own address (set in the Google Cloud console).
export const CONFIG = {
  clientId: '865133270515-emoicn8oton1rscu6bsev2qucbsjnjvd.apps.googleusercontent.com',        // OAuth client ID, ends in .apps.googleusercontent.com
  apiKey: 'AIzaSyAxON_R0hrc50pAEu6IahEIXZQE0Sd4FUU',          // API key for the file picker, limited to this site
  projectNumber: '865133270515',   // Google Cloud project number (digits only)
  fileName: 'todo-data.json',   // the planner's data file, shared with this Google account as Viewer
  phoneFileName: 'phone-changes.json',   // what is added or ticked here, shared as Editor; the laptop planner brings it in
};

// Per-file access: the page can open only the files chosen in Google's picker.
export const SCOPE = 'https://www.googleapis.com/auth/drive.file';

export const isConfigured = () => Boolean(CONFIG.clientId && CONFIG.apiKey && CONFIG.projectNumber);
