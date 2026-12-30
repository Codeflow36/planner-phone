// Puts the picture on the page. On Home a hiker climbs along #trail as today's tasks get done.
import { back, home, pageColor, skyTop } from './clouds.js';

let drawn = '';
let at = null;
let frame;

// The colour the phone shows around the page (status bar).
export const edgeColor = (time, onHome) => (onHome ? skyTop(time) : pageColor(time));

export function drawScene(box, time, onHome, done, all) {
  const key = `${time} ${onHome}`;
  if (drawn !== key) {
    drawn = key;
    at = null;
    box.innerHTML = onHome ? home(time) : back(time);
  }
  cancelAnimationFrame(frame);
  if (!onHome) return;
  const $ = (id) => box.querySelector(id);
  const trail = $('#trail');
  const length = trail.getTotalLength();
  const point = (x) => trail.getPointAtLength(length * x);
  const to = all ? done / all : 0;
  $('#marks').innerHTML = Array.from({ length: Math.max(0, all - 1) }, (_, i) => {
    const p = point((i + 1) / all);
    return `<circle cx="${p.x}" cy="${p.y}" r="${all > 14 ? 4 : 5.5}" class="${i < done ? 'past' : ''}"/>`;
  }).join('');
  const put = (x) => {
    const p = point(x);
    $('#mover').setAttribute('transform', `translate(${p.x} ${p.y})`);
  };
  const from = at;
  at = to;
  if (from === null || from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { put(to); return; }
  const start = performance.now();
  const step = (t) => {
    const x = Math.max(0, Math.min(1, (t - start) / 900));
    put(from + (to - from) * (1 - (1 - x) ** 3));
    if (x < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}
