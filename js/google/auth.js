// Google sign-in. Google gives a short pass ("access token", about 1 hour) and never a password.
// The pass is remembered on this phone until it runs out, so opening the page again within the hour needs no tap.
// It only works for the files chosen in this page.
import { CONFIG, SCOPE } from '../config.js';
import { waitFor } from './wait.js';
import { load, save } from '../store.js';

let { token, expiresAt } = load('pass') || { token: null, expiresAt: 0 };

export const hasToken = () => Boolean(token) && Date.now() < expiresAt;
export const getToken = () => (hasToken() ? token : null);
export function forgetToken() { token = null; expiresAt = 0; save('pass', null); }

export const signInReady = () => waitFor(() => window.google?.accounts?.oauth2, 'Google sign-in');

// Call this straight from a tap: phones block the Google window otherwise.
export function signIn() {
  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: CONFIG.clientId,
      scope: SCOPE,
      prompt: '',                        // ask for approval only the first time
      login_hint: load('email') || undefined,
      callback: (res) => {
        if (res.error) return reject(new Error(`Google said: ${res.error_description || res.error}`));
        if (!window.google.accounts.oauth2.hasGrantedAllScopes(res, SCOPE)) {
          return reject(new Error('The Drive permission was not ticked. Tap Connect again and allow it.'));
        }
        token = res.access_token;
        expiresAt = Date.now() + (Number(res.expires_in) - 60) * 1000;
        save('pass', { token, expiresAt });
        resolve();
      },
      error_callback: (err) => reject(new Error(
        err.type === 'popup_failed_to_open' ? 'The Google window was blocked. Allow pop-ups for this page and try again.'
          : err.type === 'popup_closed' ? 'The Google window was closed before it finished.'
            : 'Google sign-in did not finish. Try again.')),
    });
    client.requestAccessToken();
  });
}
