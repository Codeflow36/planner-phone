// Google's own file chooser. Choosing a file here is what gives the page access to that 1 file.
import { CONFIG } from './config.js';
import { getToken } from './auth.js';
import { waitFor } from './google.js';

export async function pickFile() {
  await waitFor(() => window.gapi?.load, 'Google file chooser');
  await new Promise((resolve, reject) => window.gapi.load('picker', { callback: resolve, onerror: () => reject(new Error('The file chooser did not load.')) }));
  const { picker } = window.google;
  const shared = new picker.DocsView(picker.ViewId.DOCS)
    .setOwnedByMe(false)
    .setMode(picker.DocsViewMode.LIST)
    .setQuery(CONFIG.fileName);

  return new Promise((resolve, reject) => {
    const box = new picker.PickerBuilder()
      .addView(shared)
      .enableFeature(picker.Feature.NAV_HIDDEN)
      .setOAuthToken(getToken())
      .setDeveloperKey(CONFIG.apiKey)
      .setAppId(CONFIG.projectNumber)
      .setTitle(`Choose ${CONFIG.fileName}`)
      .setSize(Math.min(window.innerWidth - 16, 900), Math.min(window.innerHeight - 32, 650))
      .setCallback((data) => {
        const action = data[picker.Response.ACTION];
        if (action === picker.Action.PICKED) resolve(data[picker.Response.DOCUMENTS][0][picker.Document.ID]);
        else if (action === picker.Action.CANCEL) resolve(null);
        else if (action === picker.Action.ERROR) reject(new Error('The file chooser stopped with an error.'));
      })
      .build();
    box.setVisible(true);
  });
}
