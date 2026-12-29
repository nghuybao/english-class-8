// Biến hình thành sprite pixel. Emoji có sẵn trên máy được vẽ nhỏ lại, khoá màu và viền đen, nên không cần tải file ảnh.
import { h } from './ui.js';
import { WORD_PIC } from '../data/pics.js';

const N = 28, INK = [23, 13, 53];
const cv = (w, hh = w) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; return [c, c.getContext('2d', { willReadFrequently: true })]; };

// Hình tự vẽ trên lưới 28 × 28: những thứ emoji không có.
const wood = '#b8703a', dark = '#7a4326', gold = '#ffc83d', red = '#e8433f';
const DRAW = {
  lighthouse(r) { r(11, 7, 7, 18, '#fff'); r(11, 10, 7, 3, red); r(11, 16, 7, 3, red); r(11, 22, 7, 3, red); r(12, 4, 5, 3, gold); r(11, 2, 7, 2, red); r(18, 4, 7, 2, '#ffe98a'); r(8, 24, 13, 3, '#7d86a8'); },
  rong(r, p) { p([[14, 1], [24, 18], [4, 18]], '#d99a3c'); p([[14, 1], [18, 18], [14, 18]], '#b9772c'); r(6, 18, 16, 4, wood); r(12, 18, 4, 4, dark); for (const x of [6, 11, 16, 21]) r(x, 22, 2, 5, dark); },
  stilt(r, p) { p([[6, 5], [22, 5], [26, 13], [2, 13]], '#c98a45'); r(5, 13, 18, 6, wood); r(8, 14, 4, 3, dark); r(16, 14, 4, 5, dark); for (const x of [6, 11, 20]) r(x, 19, 2, 8, dark); r(15, 20, 5, 1, gold); r(16, 22, 5, 1, gold); r(17, 24, 5, 1, gold); },
  flute(r) { for (let i = 0; i < 21; i++) r(3 + i, 23 - i, 4, 3, i % 7 === 0 ? '#8a6a1c' : '#d9b449'); for (const i of [6, 10, 13, 16]) r(5 + i, 23 - i, 1, 1, '#3a2408'); },
  gong(r, p, o) { r(2, 2, 24, 2, wood); r(2, 2, 2, 25, wood); r(24, 2, 2, 25, wood); r(9, 4, 1, 4, '#fff'); r(18, 4, 1, 4, '#fff'); o(14, 15, 9, '#c98a1e'); o(14, 15, 7, gold); o(14, 15, 3, '#fff0a8'); },
  soil(r) { r(2, 12, 24, 14, '#8a5230'); r(2, 12, 24, 3, '#5fbf4a'); for (const [x, y] of [[5, 18], [12, 21], [18, 17], [22, 22], [8, 23]]) r(x, y, 2, 2, '#5e3319'); },
  stairs(r) { for (let i = 0; i < 6; i++) { r(3 + i * 4, 22 - i * 4, 25 - (3 + i * 4), 4 + i * 4, i % 2 ? wood : '#cf8a4e'); r(3 + i * 4, 22 - i * 4, 25 - (3 + i * 4), 1, '#ffd9a0'); } },
  post(r) { r(2, 4, 24, 4, wood); for (const x of [4, 12, 20]) { r(x, 8, 4, 18, '#cf8a4e'); r(x, 8, 1, 18, dark); } },
  terrace(r) { ['#cfe86a', '#a7d94c', '#7cc53f', '#58ad3a', '#3d9238'].forEach((c, i) => { r(10 - i * 2, 6 + i * 4, 16 + (i > 1 ? 0 : i * 2) - (i === 0 ? 2 : 0), 4, c); r(10 - i * 2, 9 + i * 4, 16, 1, '#6b4a22'); }); r(18, 4, 3, 2, '#3d9238'); },
  neu(r) { r(13, 4, 2, 23, '#8fae3a'); for (const y of [9, 15, 21]) r(13, y, 2, 1, '#5e7a1f'); r(15, 2, 7, 1, '#5fbf4a'); r(17, 3, 7, 1, '#5fbf4a'); r(8, 3, 5, 1, '#5fbf4a'); r(21, 4, 1, 4, '#fff'); r(19, 8, 5, 4, red); r(20, 9, 3, 2, gold); r(8, 6, 5, 3, red); r(9, 26, 10, 1, dark); },
  pagoda(r, p) { r(12, 1, 4, 2, gold); p([[14, 2], [22, 9], [6, 9]], red); r(4, 8, 3, 2, red); r(21, 8, 3, 2, red); r(9, 10, 10, 3, '#ffe2b0'); p([[7, 12], [21, 12], [25, 18], [3, 18]], red); r(1, 16, 4, 2, red); r(23, 16, 4, 2, red); r(6, 18, 16, 7, '#ffe2b0'); r(12, 19, 4, 6, dark); r(7, 18, 2, 7, '#c43a2f'); r(19, 18, 2, 7, '#c43a2f'); r(3, 25, 22, 2, '#7d86a8'); },
  igloo(r, p, o, c) { c.save(); c.beginPath(); c.rect(0, 0, 28, 24); c.clip(); o(14, 24, 12, '#e8f6ff'); for (const y of [15, 19, 23]) r(2, y, 24, 1, '#9cc6e8'); for (const [x, y] of [[9, 12], [17, 12], [6, 16], [13, 16], [21, 16], [5, 20], [23, 20]]) r(x, y, 1, 3, '#9cc6e8'); o(14, 24, 5, '#9cc6e8'); o(14, 24, 4, '#24407a'); c.restore(); r(1, 24, 26, 2, '#cfe6f7'); },
  loom(r) { r(3, 3, 2, 23, wood); r(23, 3, 2, 23, wood); r(3, 3, 22, 2, wood); r(3, 23, 22, 2, wood); [red, gold, '#2f9fd0', '#fff', '#e2569b', '#3aa655', red].forEach((c, i) => r(6, 21 - i * 2, 16, 2, c)); for (let x = 7; x < 22; x += 3) r(x, 5, 1, 4, '#fff'); },
  crane(r, p) { p([[14, 15], [27, 4], [18, 18]], '#ffd0e4'); p([[14, 16], [2, 2], [10, 19]], '#ff8fbf'); p([[8, 16], [20, 16], [14, 24]], '#fff'); p([[18, 17], [27, 12], [25, 16], [18, 20]], '#ff8fbf'); },
};

function finish(c, g, w = N, hh = N) {
  const im = g.getImageData(0, 0, w, hh), d = im.data, solid = new Uint8Array(w * hh);
  for (let i = 0; i < w * hh; i++) {
    solid[i] = d[i * 4 + 3] > 110 ? 1 : 0;
    if (solid[i]) { for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.min(255, Math.round(d[i * 4 + k] / 36) * 36.4); d[i * 4 + 3] = 255; } else d[i * 4 + 3] = 0;
  }
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!solid[i] && ((x && solid[i - 1]) || (x < w - 1 && solid[i + 1]) || (y && solid[i - w]) || (y < hh - 1 && solid[i + w]))) { d[i * 4] = INK[0]; d[i * 4 + 1] = INK[1]; d[i * 4 + 2] = INK[2]; d[i * 4 + 3] = 255; }
  }
  g.putImageData(im, 0, 0);
  return c;
}

let tofu;
function glyph(ch) {
  const S = 96, [c, g] = cv(S);
  g.font = '68px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (g.measureText(ch).width > 110) ch = String.fromCodePoint(ch.codePointAt(0)); // máy không ghép được chuỗi emoji
  g.fillStyle = '#fff'; g.fillText(ch, S / 2, S / 2);
  const d = g.getImageData(0, 0, S, S).data; let x0 = S, y0 = S, x1 = 0, y1 = 0, sum = 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 30) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); sum = (sum * 31 + x * 7 + y * 13 + d[(y * S + x) * 4]) | 0; }
  return x1 > x0 ? { c, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, sum } : null;
}

const memo = new Map();
// Trả về canvas 28×28, hoặc null nếu máy không có hình này.
export function sprite(name) {
  if (memo.has(name)) return memo.get(name);
  let out = null; const [c, g] = cv(N);
  if (name[0] === ':') {
    const fn = DRAW[name.slice(1)];
    if (fn) {
      const r = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(x, y, w, hh); };
      const p = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); };
      const o = (x, y, rad, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); };
      fn(r, p, o, g); out = finish(c, g);
    }
  } else {
    tofu ??= glyph('\u{10FFFE}')?.sum ?? 'none';
    const e = glyph(name);
    if (e && e.sum !== tofu) {
      const k = Math.min((N - 2) / e.w, (N - 2) / e.h), w = e.w * k, hh = e.h * k;
      g.imageSmoothingQuality = 'high'; g.drawImage(e.c, e.x0, e.y0, e.w, e.h, (N - w) / 2, N - 1 - hh, w, hh); out = finish(c, g);
    }
  }
  memo.set(name, out);
  return out;
}
const urls = new Map();
export function spriteUrl(name) { if (!urls.has(name)) urls.set(name, sprite(name)?.toDataURL() || ''); return urls.get(name); }
export const px = (name, cls = '') => { const u = spriteUrl(name); return u ? h('img', { class: `px ${cls}`, src: u, alt: '', draggable: 'false' }) : null; };

const MOVE = { '^': 'up', v: 'fall', '>': 'go', '<': 'back', '~': 'sway', '!': 'shake', '*': 'pulse', '@': 'spin', '+': 'grow', '-': 'shrink', '%': 'fold', '=': 'wide' };
export const tokens = (spec) => spec.split(' ').filter(Boolean).map((t) => { const m = t.match(/^(.+?)([\^v><~!*@+\-%=])?$/u); return { name: m[2] && m[1] ? m[1] : t, move: MOVE[m[2]] }; });

// Cảnh nhỏ có nền trời, mặt đất và các hình chuyển động.
export function scene(spec, { unit = 0, label = '', cls = '' } = {}) {
  const list = tokens(spec).map((t) => { const i = px(t.name, t.move ? `m-${t.move}` : ''); return i; }).filter(Boolean);
  return h('div', { class: `scene u${unit} n${list.length} ${cls}`, role: label ? 'img' : null, 'aria-label': label || null, 'aria-hidden': label ? null : 'true' }, list);
}

// Tự tìm tối đa 3 hình hợp với một câu tiếng Anh.
export function picsFor(text, max = 3) {
  const out = [];
  for (const w of String(text).toLowerCase().match(/[a-z]+(?:-[a-z]+)?/g) || []) { const p = WORD_PIC[w]; if (p && !out.includes(p)) out.push(p); if (out.length === max) break; }
  return out;
}

// Nhân vật chính: bạn học sinh đeo khăn quàng đỏ. Dùng chung cho bản đồ và màn ôn tập.
const kids = new Map();
export function kid(pose = 'idle') {
  if (kids.has(pose)) return kids.get(pose);
  const [c, g] = cv(16, 22), r = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(x + 1, y + 1, w, hh); };
  const hair = '#3b2320', skin = '#ffcf9f', navy = '#2f4bb0';
  r(3, 0, 8, 2, hair); r(2, 1, 10, 4, hair); r(4, 3, 8, 5, skin); r(2, 4, 2, 3, hair); r(6, 5, 1, 2, INKH); r(10, 5, 1, 2, INKH); r(5, 7, 1, 1, '#ff9a9a');
  r(1, 9, 3, 6, '#22b8a6'); r(3, 9, 8, 5, '#ffffff'); r(4, 8, 7, 2, red); r(8, 10, 2, 3, red); r(4, 14, 7, 2, navy);
  if (pose === 'jump') { r(11, 6, 2, 4, skin); r(3, 16, 2, 2, navy); r(2, 17, 2, 2, red); r(9, 16, 2, 2, navy); r(10, 17, 3, 2, red); }
  else if (pose === 'run') { r(11, 10, 2, 2, skin); r(3, 16, 2, 2, navy); r(2, 18, 3, 1, red); r(9, 16, 2, 2, navy); r(10, 18, 3, 1, red); }
  else { r(11, 10, 1, 4, skin); r(4, 16, 2, 2, navy); r(8, 16, 2, 2, navy); r(4, 18, 3, 1, red); r(8, 18, 3, 1, red); }
  finish(c, g, 16, 22); kids.set(pose, c);
  return c;
}
const INKH = '#170d35';
