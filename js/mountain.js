// The Summit picture: a hiker climbs as today's tasks get done, under a sky that follows the clock.
// Per time of day: sky top, sky bottom, sun, far ridge, near ridge, sunny side, shaded side, hill, light sky?, star opacity
const SKY = [
  ['#ff9d8a','#ffe3b8','#fff3c4','#e9a59b','#c27f8c','#a9788c','#7c5876','#4d6b58',1,0],
  ['#3fa9ee','#d2f1ff','#fff2a8','#a5d3e6','#6fafc4','#8ea3b5','#647b91','#2f7d5b',1,0],
  ['#46347f','#ff9166','#ffd98a','#a45f86','#6d4379','#7b5283','#503566','#2b4f4a',0,.4],
  ['#0a1038','#4155a3','#f4f1d6','#33448a','#253371','#5a6aa8','#37437d','#143c37',0,1],
];
const skyNow = (h) => (h >= 5 && h < 8 ? 0 : h >= 8 && h < 17 ? 1 : h >= 17 && h < 20 ? 2 : 3);
const pine = (x,y,k) => `<path d="M${x} ${y}l${-11*k} ${22*k}h${5*k}l${-10*k} ${20*k}h${13*k}v${8*k}h${6*k}v${-8*k}h${13*k}l${-10*k} ${-20*k}h${5*k}z"/>`;

const picture = (q, k, star) => `<svg viewBox="0 0 412 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${q[0]}"/><stop offset=".8" stop-color="${q[1]}"/></linearGradient></defs>
 <path fill="url(#g1)" d="M-300 0H712V400H-300z"/><g fill="#fff" opacity="${q[9]}">${star}</g><circle cx="86" cy="${[190,110,180,112][k]}" r="50" fill="${q[2]}" opacity=".22"/><circle cx="86" cy="${[190,110,180,112][k]}" r="31" fill="${q[2]}"/>${k===3?`<circle cx="98" cy="103" r="27" fill="#1a2459"/>`:''}
 <g fill="#fff" opacity="${k===3?.12:.6}"><path d="M300 128a14 14 0 0 1 26-7 18 18 0 0 1 33 3 12 12 0 0 1 5 23h-60a10 10 0 0 1-4-19z"/><path d="M128 158a10 10 0 0 1 19-5 13 13 0 0 1 24 2 9 9 0 0 1 3 17h-43a8 8 0 0 1-3-14z"/></g>
 <path fill="${q[3]}" d="M-300 300L-40 230 40 190 96 232 150 200 220 260 320 186 372 226 430 180 712 300V400H-300z"/><path fill="${q[4]}" d="M-300 340L0 262 62 232 120 280 200 300 330 242 412 290 712 340V400H-300z"/>
 <path fill="${q[5]}" d="M22 372L92 286 122 262 168 196 196 172 238 104 252 88 272 118 300 150 330 204 372 252 440 372z"/><path fill="${q[6]}" d="M252 88L272 118 300 150 330 204 372 252 440 372H268L286 300 256 236 274 182 248 134z"/>
 <path fill="#fff" d="M252 88L272 118 292 141 276 150 266 140 256 158 244 146 232 160 222 148 212 146 238 104z"/><path fill="${q[4]}" opacity=".35" d="M252 88L272 118 292 141 276 150 266 140 256 158 249 134z"/>
 <path fill="${q[7]}" d="M-300 350C-60 300 60 322 160 344S360 352 440 318 712 340 712 340V400H-300z"/><g fill="var(--paper)">${pine(24,296,1)}${pine(54,312,.8)}${pine(352,292,1.15)}${pine(388,304,.9)}${pine(322,316,.7)}<path d="M-300 372C-100 340 90 350 206 364S420 366 712 344V400H-300z"/></g>
 <path id="trail" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round" d="M92 348C150 344 214 336 206 312S122 298 142 274 236 262 228 236 168 214 188 194 240 188 234 168 236 120 251 92"/><g id="marks"></g>
 <path d="M252 90V60" stroke="#2a2030" stroke-width="3" stroke-linecap="round"/><path id="flag" fill="#ff5d4f" d="M253 60c10-6 17 6 28 0v17c-11 6-18-6-28 0z"/>
 <g id="hiker"><circle r="19" cy="-15" fill="#fff" opacity=".28"/><path d="M-3-9l-4 9M3-9l4 9" stroke="#2a2030" stroke-width="3.5" stroke-linecap="round"/><rect x="-12" y="-23" width="8" height="13" rx="3" fill="#2b6f8f"/><rect x="-6" y="-24" width="12" height="17" rx="5" fill="#ffcf3f"/><circle cy="-29" r="6" fill="#f3b48b"/><path d="M-7-30a7 7 0 0 1 14 0z" fill="#ff5d4f"/><path d="M5-18l7 4M12-20V0" stroke="#2a2030" stroke-width="2.2" stroke-linecap="round"/></g></svg>`;

let drawn = -1;
let at = null;
let frame;

export const isLightSky = () => Boolean(SKY[skyNow(new Date().getHours())][8]);

export function drawMountain(box, done, all) {
  const k = skyNow(new Date().getHours());
  if (drawn !== k) {
    drawn = k;
    const star = Array.from({ length: 44 }, (_, i) => `<circle cx="${(i * 97) % 412}" cy="${(i * 53) % 190}" r="${i % 4 ? 1 : 1.8}"/>`).join('');
    box.innerHTML = picture(SKY[k], k, star);
  }
  const $ = (id) => box.querySelector(id);
  const trail = $('#trail');
  const length = trail.getTotalLength();
  const point = (x) => trail.getPointAtLength(length * x);
  const to = all ? done / all : 0;
  $('#marks').innerHTML = Array.from({ length: Math.max(0, all - 1) }, (_, i) => {
    const p = point((i + 1) / all);
    return `<circle cx="${p.x}" cy="${p.y}" r="${all > 14 ? 4 : 5.5}" fill="${i < done ? '#ffcf3f' : '#fff'}" stroke="#2a2030" stroke-width="2"/>`;
  }).join('');
  $('#flag').style.fill = all && done === all ? '#ffcf3f' : '#ff5d4f';
  const put = (x) => { const p = point(x); $('#hiker').setAttribute('transform', `translate(${p.x} ${p.y})`); };
  cancelAnimationFrame(frame);
  const from = at;
  at = to;
  if (from === null || from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { put(to); return; }
  const start = performance.now();
  const step = (t) => {
    const x = Math.min(1, (t - start) / 900);
    put(from + (to - from) * (1 - (1 - x) ** 3));
    if (x < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}
