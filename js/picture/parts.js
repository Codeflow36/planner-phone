// Drawing helpers for the picture. home() pictures are 412 x 400, back() pictures fill the phone (412 x 892).
export const top = (inner) => `<svg viewBox="0 0 412 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;
export const full = (inner) => `<svg viewBox="0 0 412 892" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;
export const fade = (id, ...stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
export const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
export const stars = (n, h) => `<g fill="#fff">${many(n, (i) => `<circle cx="${(i * 97) % 412}" cy="${(i * 53) % h}" r="${i % 4 ? 1 : 1.8}"/>`)}</g>`;
export const pine = (x, y, k) => `<path d="M${x} ${y}l${-11 * k} ${22 * k}h${5 * k}l${-10 * k} ${20 * k}h${13 * k}v${8 * k}h${6 * k}v${-8 * k}h${13 * k}l${-10 * k} ${-20 * k}h${5 * k}z"/>`;
export const TRAIL = 'M92 348C150 344 214 336 206 312S122 298 142 274 236 262 228 236 168 214 188 194 240 188 234 168 236 120 251 92';
export const flag = (c) => `<path d="M252 90V60" stroke="#2a2030" stroke-width="3" stroke-linecap="round"/><path fill="${c}" d="M253 60c10-6 17 6 28 0v17c-11 6-18-6-28 0z"/>`;
export const hiker = () => `<g id="mover"><circle r="19" cy="-15" fill="#fff" opacity=".28"/><path d="M-3-9l-4 9M3-9l4 9" stroke="#2a2030" stroke-width="3.5" stroke-linecap="round"/><rect x="-12" y="-23" width="8" height="13" rx="3" fill="#2b6f8f"/><rect x="-6" y="-24" width="12" height="17" rx="5" fill="#ffcf3f"/><circle cy="-29" r="6" fill="#f3b48b"/><path d="M-7-30a7 7 0 0 1 14 0z" fill="#ff5d4f"/><path d="M5-18l7 4M12-20V0" stroke="#2a2030" stroke-width="2.2" stroke-linecap="round"/></g>`;
