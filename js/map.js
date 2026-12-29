// Bản đồ từ vựng: mỗi Unit là một vùng đất, gồm vài chặng và một trùm. Vẽ ở độ phân giải thấp rồi phóng to.
import { h, put, fill, seeded } from './ui.js';
import { db } from './store.js';
import { UNITS, WORDS, PER_STAGE, STAGES, stageWords, stagePlan, stageLabel, stageState, nextStage, unitWords, known, pic, starRow } from './words.js';
import { stars } from './srs.js';
import { px, sprite, kid } from './pix.js';
import { speaker } from './question.js';
import { openSheet } from './spring.js';
import { GAMES, bestText } from './games.js';
import { BOSS } from './mission.js';

const S = 3, STEP = 42, HEAD = 40, STOPS = STAGES + 1, ZONE = HEAD + STEP * STOPS + 14; // STOPS: các chặng và trùm
const LAND = {
  1: { g: ['#6fc24f', '#63b546', '#7ccf5a'], tree: ['#2f9a4a', '#ff9ecb'], deco: ['🧩', '🎧', '⚽', '🛹'] },
  2: { g: ['#c9c24a', '#bbb43f', '#d8d15a'], tree: ['#5fa83a', '#e8a53a'], deco: ['🌾', ':lighthouse', '🐃', '🚜'] },
  3: { g: ['#5a48b8', '#5140a8', '#6654c8'], tree: ['#22a7b5', '#ff3ebf'], deco: ['💻', '📱', '📚', '🎮'] },
  4: { g: ['#3f9a72', '#388c67', '#49a97f'], tree: ['#1f7a5a', '#c98a45'], deco: [':stilt', ':rong', ':gong', ':terrace'] },
  5: { g: ['#d98a5a', '#cc7d4e', '#e59868'], tree: ['#ff7fb0', '#e8433f'], deco: ['🏮', ':pagoda', ':neu', '🌸'] },
  6: { g: ['#cfe3f7', '#c0d7f0', '#deeeff'], tree: ['#6fa8d8', '#8fc4ec'], deco: [':igloo', '🐕', '⛺', '❄️'] },
};
const nodeAt = (i, k, w) => ({ x: w / 2 + Math.sin((i * STOPS + k) * 1.15) * Math.min(w * 0.3, 78), y: i * ZONE + HEAD + STEP * (k + 0.5) });

function paint(c, W) {
  const H = ZONE * UNITS.length, g = c.getContext('2d'), rnd = seeded(`map${W}`); c.width = W; c.height = H;
  const r = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(hh)); };
  const pts = UNITS.flatMap((_, i) => Array.from({ length: STOPS }, (_, k) => nodeAt(i, k, W))), ends = [{ x: W / 2, y: -10 }, ...pts, { x: W / 2, y: H + 10 }];
  UNITS.forEach((u, i) => {
    const l = LAND[u.unit], y0 = i * ZONE; r(0, y0, W, ZONE, l.g[0]);
    for (let k = 0; k < W * ZONE / 60; k++) r(rnd() * W, y0 + rnd() * ZONE, 1 + rnd() * 3, 1, l.g[1 + (rnd() * 2 | 0)]);
    for (let k = 0; k < W / 9; k++) { const x = rnd() * W, y = y0 + 12 + rnd() * (ZONE - 20); r(x, y, 1, 2, l.g[1]); r(x + 1, y - 1, 1, 2, l.tree[1]); }
  });
  // Đường đi: đường cong Catmull-Rom qua các chặng.
  const way = []; for (let i = 0; i < ends.length - 1; i++) { const [a, b, d, e] = [ends[i - 1] || ends[i], ends[i], ends[i + 1], ends[i + 2] || ends[i + 1]];
    for (let t = 0; t < 1; t += 0.04) { const f = (p, q, s, o) => 0.5 * (2 * q + (s - p) * t + (2 * p - 5 * q + 4 * s - o) * t * t + (3 * q - p - 3 * s + o) * t ** 3); way.push([f(a.x, b.x, d.x, e.x), f(a.y, b.y, d.y, e.y)]); } }
  const blob = (x, y, rad, col) => { for (let dy = -rad; dy <= rad; dy++) { const w = Math.floor(Math.sqrt(rad * rad - dy * dy + rad * 0.6)); r(x - w, y + dy, w * 2 + 1, 1, col); } };
  // Sông ngăn giữa hai vùng, có cầu gỗ.
  const riverY = (i, x) => i * ZONE + Math.sin(x * 0.09 + i) * 3;
  for (let i = 1; i < UNITS.length; i++) for (let x = 0; x < W; x++) { const y = riverY(i, x); r(x, y - 7, 1, 15, '#8a6a3a'); r(x, y - 6, 1, 12, '#2f7fd0'); r(x, y - 5, 1, 2, '#59a8ee'); if ((x + i * 7) % 11 < 4) r(x, y + 1, 1, 1, '#a5d6ff'); }
  for (const [x, y] of way) blob(x, y + 1, 7, 'rgb(60 30 30 / .5)'); for (const [x, y] of way) blob(x, y, 7, '#c08a52'); for (const [x, y] of way) blob(x, y, 5, '#f0d49a');
  way.forEach(([x, y], i) => { if (i % 5 === 0) r(x + rnd() * 6 - 3, y + rnd() * 4 - 2, 2, 1, '#d9b577'); });
  for (let i = 1; i < UNITS.length; i++) { const p = way.reduce((a, b) => (Math.abs(b[1] - i * ZONE) < Math.abs(a[1] - i * ZONE) ? b : a)), y = i * ZONE - 11; r(p[0] - 10, y, 20, 23, '#5b3216'); for (let k = 0; k < 6; k++) r(p[0] - 9, y + 1 + k * 4, 18, 3, k % 2 ? '#b06f35' : '#c9843f'); r(p[0] - 11, y - 2, 3, 26, '#7a4326'); r(p[0] + 9, y - 2, 3, 26, '#7a4326'); }
  // Cây cối, nấm và cảnh vật theo chủ đề.
  const taken = [], clear = (x, y, rad) => x > 6 && x < W - 6 && way.every(([a, b]) => Math.hypot(a - x, b - y) > rad + 9) && taken.every(([a, b, q]) => Math.hypot(a - x, b - y) > rad + q) && UNITS.every((_, i) => Math.abs(y - i * ZONE) > rad + 8 && !(y > i * ZONE && y < i * ZONE + HEAD));
  const things = []; g.imageSmoothingEnabled = false;
  UNITS.forEach((u, i) => {
    const l = LAND[u.unit]; let left = l.deco.slice();
    for (let k = 0; k < 260 && left.length; k++) { const x = 15 + rnd() * (W - 30), y = i * ZONE + HEAD + 14 + rnd() * (ZONE - HEAD - 26); if (!clear(x, y, 13)) continue; taken.push([x, y, 13]); things.push([y, 'pic', x, left.shift()]); }
    for (let k = 0, n = 0; k < 500 && n < W / 9; k++) { const x = 4 + rnd() * (W - 8), y = i * ZONE + HEAD + rnd() * (ZONE - HEAD - 10); if (!clear(x, y, 7)) continue; n++; taken.push([x, y, 6]); things.push([y, rnd() < 0.72 ? 'tree' : 'mush', x, l.tree[rnd() < 0.7 ? 0 : 1]]); }
  });
  things.sort((a, b) => a[0] - b[0]).forEach(([y, kind, x, v]) => {
    if (kind === 'pic') { const s = sprite(v); r(x - 9, y + 11, 18, 3, 'rgb(20 10 50 / .3)'); if (s) g.drawImage(s, Math.round(x - 14), Math.round(y - 15)); }
    else if (kind === 'tree') { r(x - 6, y + 4, 13, 3, 'rgb(20 10 50 / .3)'); r(x - 1, y - 1, 3, 7, '#6b3d1f'); r(x - 7, y - 9, 15, 9, v); r(x - 5, y - 13, 11, 5, v); r(x - 5, y - 11, 4, 2, 'rgb(255 255 255 / .28)'); r(x - 7, y - 2, 15, 2, 'rgb(0 0 0 / .18)'); }
    else { r(x - 1, y, 3, 4, '#fff1d6'); r(x - 3, y - 3, 7, 4, '#ff4d6a'); r(x - 1, y - 2, 1, 1, '#fff'); r(x + 2, y - 3, 1, 1, '#fff'); }
  });
}

export function saga(main) {
  const next = nextStage(), met = WORDS.filter(known).length;
  const sheetFor = (u, s) => {
    const list = stageWords(u.unit, s), box = h('div', { class: 'sheet-in' });
    const sh = openSheet(box, `Unit ${u.unit}, chặng ${s}`);
    put(box, h('h2', {}, `Unit ${u.unit}, chặng ${s}`), h('ul', { class: 'mini-words' }, list.map((w) => h('li', {}, pic(w, { cls: 'mini' }), h('span', { class: 'grow' }, h('b', { lang: 'en' }, w.en), h('span', { class: 'muted' }, w.vi)), known(w) && starRow(stars(w.key)), speaker(w.en)))),
      h('a', { class: 'btn huge', href: `#/hoc/${u.unit}-${s}`, onclick: () => sh.close() }, stageLabel(stagePlan(u.unit, s))));
  };
  const art = h('canvas', { class: 'saga-art', 'aria-hidden': 'true' }), spots = h('div', { class: 'spots' }), map = h('div', { class: 'saga' }, art, spots);
  let drawn = 0;
  const layout = () => {
    const w = Math.ceil(map.clientWidth / S); if (!w || w === drawn) return; drawn = w; paint(art, w); map.style.height = `${ZONE * UNITS.length * S}px`;
    const place = (el, p) => { el.style.left = `${p.x * S}px`; el.style.top = `${p.y * S}px`; return el; };
    fill(spots, UNITS.map((u, i) => {
      const list = unitWords(u.unit), got = list.filter(known).length, boss = db.best[`trum-${u.unit}`];
      return h('section', { class: 'zone', 'aria-label': `Unit ${u.unit}` },
        place(h('div', { class: 'sign' }, h('b', {}, `Unit ${u.unit}`), h('span', { lang: 'en' }, u.name), h('small', {}, `${got}/${list.length} từ`)), { x: w / 2, y: i * ZONE + HEAD / 2 + 4 }),
        Array.from({ length: STAGES }, (_, k) => k + 1).map((s) => { const st = stageState(u.unit, s), here = next?.unit === u.unit && next.stage === s;
          return place(h('button', { class: `node ${st.met === st.total ? 'done' : st.met ? 'some' : ''} ${here ? 'here' : ''}`, type: 'button', 'aria-label': `Unit ${u.unit}, chặng ${s}, đã học ${st.met} trên ${st.total} từ${st.due ? `, ${st.due} từ cần ôn` : ''}`, onclick: () => sheetFor(u, s) },
            h('b', {}, `${s}`), st.met > 0 && (st.met < st.total ? h('small', {}, `${st.met}/${st.total}`) : starRow(st.stars)), st.due > 0 && h('i', { class: 'dot' }, `${st.due}`), here && h('span', { class: 'hero', 'aria-hidden': 'true' }, h('img', { src: kid().toDataURL(), alt: '', class: 'px' }))), nodeAt(i, s - 1, w)); }),
        place(h('a', { class: `node boss ${boss >= 80 ? 'done' : ''}`, href: `#/hoc/${u.unit}-boss`, 'aria-label': `Trùm Unit ${u.unit}${boss != null ? `, tốt nhất ${boss}%` : ''}` }, px(BOSS[u.unit]), boss != null && h('small', {}, `${boss}%`)), nodeAt(i, STAGES, w)));
    }));
  };
  put(main, h('header', { class: 'head' }, h('h1', {}, 'Từ vựng'), h('p', {}, `Đi hết ${UNITS.length} vùng đất, mỗi chặng ${PER_STAGE} từ. Bạn đã gặp ${met}/${WORDS.length} từ.`)),
    next && h('a', { class: 'btn huge', href: `#/hoc/${next.unit}-${next.stage}` }, `Đi tiếp: Unit ${next.unit}, chặng ${next.stage}`),
    h('section', {}, h('h2', {}, 'Trò chơi'), h('div', { class: 'games' }, Object.entries(GAMES).map(([k, [name, note, p]]) => h('a', { class: 'cart', href: `#/tu-vung/${k}` }, h('span', { class: 'cart-art' }, p.split(' ').map((x) => px(x))), h('b', {}, name), h('small', {}, bestText(k) || note))))),
    h('section', {}, h('h2', {}, 'Bản đồ'), map));
  layout(); const ro = new ResizeObserver(layout); ro.observe(map);
  return () => ro.disconnect();
}
