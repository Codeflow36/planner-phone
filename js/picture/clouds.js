// Above the clouds: the mountain in a sea of clouds. home() is the big picture on Home, back() stands behind the other pages.
import { fade, flag, full, hiker, many, pine, stars, top, TRAIL } from './parts.js';

// sky top, sky bottom, sun, far ridge, near ridge, sunny side, shaded side, clouds back, clouds front, page, meadow, forest
const SKY = {
  dawn: ['#ff9d8a', '#ffe3b8', '#fff3c4', '#e9a59b', '#c27f8c', '#b98397', '#83597a', '#ffc9b8', '#ffe4d6', '#ad4058', '#9cbf8a', '#4f8268'],
  day: ['#2f9df0', '#cdefff', '#fff2a8', '#9ccdea', '#6fa9d2', '#93a9c4', '#637da3', '#cfeaff', '#ffffff', '#1a66b3', '#7fd17f', '#2c9560'],
  sunset: ['#46347f', '#ff9166', '#ffd98a', '#c0628a', '#8d4583', '#8b5690', '#553467', '#ff9f8a', '#ffc7a3', '#6a357f', '#7f9f78', '#3f6f62'],
  night: ['#0a1038', '#4155a3', '#f4f1d6', '#33448a', '#253371', '#5a6aa8', '#37437d', '#5b6fbd', '#8494d6', '#10194a', '#2f7a68', '#1a4f52'],
};
const puffs = (y, c, shift, r) => `<path fill="${c}" d="M-60 ${y + 200}V${y}${many(9, (i) => `a${r + (i * 7) % 13} ${r + (i * 5) % 11} 0 0 1 ${64} ${(i + shift) % 2 ? 7 : -7}`)}V${y + 200}z"/>`;

export const skyTop = (t) => SKY[t][0];
export const pageColor = (t) => SKY[t][9];
export function home(t) {
  const q = SKY[t];
  const sun = { dawn: 178, sunset: 170 }[t] || 112;
  return top(`<defs>${fade('c1', [0, q[0]], [0.85, q[1]])}${fade('c2', [0, q[8]], [0.3, q[8]], [1, q[9]])}</defs>
  <path fill="url(#c1)" d="M0 0H412V400H0z"/>${t === 'night' ? stars(44, 200) : ''}
  <circle cx="86" cy="${sun}" r="50" fill="${q[2]}" opacity=".22"/><circle cx="86" cy="${sun}" r="31" fill="${q[2]}"/>${t === 'night' ? '<circle cx="98" cy="103" r="27" fill="#18225a"/>' : ''}
  <g fill="${q[8]}" opacity=".55"><path d="M300 128a14 14 0 0 1 26-7 18 18 0 0 1 33 3 12 12 0 0 1 5 23h-60a10 10 0 0 1-4-19z"/><path d="M128 158a10 10 0 0 1 19-5 13 13 0 0 1 24 2 9 9 0 0 1 3 17h-43a8 8 0 0 1-3-14z"/></g>
  <path fill="${q[3]}" d="M0 250L40 190 96 232 150 200 220 260 320 186 372 226 412 190V400H0z"/><path fill="${q[4]}" d="M0 262L62 232 120 280 200 300 330 242 412 290V400H0z"/>
  ${puffs(306, q[7], 0, 34)}
  <path fill="${q[5]}" d="M22 372L92 286 122 262 168 196 196 172 238 104 252 88 272 118 300 150 330 204 372 252 440 372z"/><path fill="${q[6]}" d="M252 88L272 118 300 150 330 204 372 252 440 372H268L286 300 256 236 274 182 248 134z"/>
  <path fill="#fff" d="M252 88L272 118 292 141 276 150 266 140 256 158 244 146 232 160 222 148 212 146 238 104z"/><path fill="${q[4]}" opacity=".35" d="M252 88L272 118 292 141 276 150 266 140 256 158 249 134z"/>
  <path fill="${q[10]}" d="M0 292Q44 286 78 318T150 372H0zM412 278Q362 276 326 314T262 372H412z"/><path fill="${q[11]}" d="M0 326Q40 320 70 346L90 380H0zM412 314Q372 312 344 342L322 380H412z"/>
  <g fill="${q[11]}">${pine(16, 262, 1)}${pine(42, 274, 1.05)}${pine(68, 300, 0.7)}${pine(398, 246, 1.05)}${pine(374, 258, 1.15)}${pine(346, 282, 0.8)}</g>
  <path fill="url(#c2)" d="M0 400V348a30 26 0 0 1 52-9 34 30 0 0 1 60 8 30 24 0 0 1 52 8 34 26 0 0 1 60 0 32 28 0 0 1 58-8 34 30 0 0 1 60-4 32 28 0 0 1 58-4 30 26 0 0 1 12-3V400z"/>
  <path id="trail" d="${TRAIL}"/><g id="marks"></g>${flag('#ff5d4f')}${hiker()}`);
}
export function back(t) {
  const q = SKY[t];
  return full(`<defs>${fade('c3', [0, q[9]], [0.55, q[9]], [1, q[4]])}</defs><path fill="url(#c3)" d="M0 0H412V892H0z"/>${t === 'night' ? stars(60, 560) : ''}
  <path fill="${q[5]}" opacity=".55" d="M0 800L70 700 120 746 208 610 236 580 268 624 330 706 370 680 412 740V892H0z"/><path fill="#fff" opacity=".85" d="M208 610L236 580 268 624 252 634 240 622 226 640z"/>
  <path fill="${q[10]}" d="M0 742Q70 700 150 752T300 742 412 716V892H0z"/><g fill="${q[11]}">${pine(26, 690, 1.3)}${pine(62, 706, 1)}${pine(96, 724, 0.8)}${pine(390, 672, 1.4)}${pine(350, 694, 1.1)}${pine(316, 716, 0.8)}<path d="M0 782Q90 742 190 786T412 758V892H0z"/></g>
  <g opacity=".5">${puffs(790, q[7], 0, 34)}</g><g opacity=".9">${puffs(822, q[8], 1, 36)}</g>`);
}
