// Waits until one of Google's own scripts (loaded in index.html) is ready to use.
export function waitFor(ready, what, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    (function check() {
      if (ready()) return resolve();
      if (Date.now() - started > timeoutMs) return reject(new Error(`${what} did not load. Check the internet connection.`));
      setTimeout(check, 100);
    })();
  });
}
