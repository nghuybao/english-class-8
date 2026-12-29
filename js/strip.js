// Dải màn chơi kiểu platformer: mỗi câu đúng, nhân vật nhảy sang bục kế tiếp. Có trùm thì mỗi câu đúng là một phát bắn.
import { h, reduced, seeded } from './ui.js';
import { kid, sprite } from './pix.js';

const H = 72, GAP = 54;
const LOOK = {
  forest: { sky: ['#0d3b4f', '#11505a', '#176b66'], trunk: '#0b2f42', leaf: ['#1c8a6b', '#29a878', '#e06aa8'], grass: '#7ddb4a', grass2: '#4fae3a', soil: '#8a5230', soil2: '#653a22' },
  night: { sky: ['#1c1045', '#2a1660', '#43207a'], trunk: '#150b36', leaf: ['#4b3bd6', '#6a3fd0', '#ff3ebf'], grass: '#63f2b0', grass2: '#22a7b5', soil: '#4b3b8f', soil2: '#342766' },
};

export function createStrip({ total, boss = null }) {
  const L = boss ? LOOK.night : LOOK.forest, c = h('canvas', { class: 'strip-c', 'aria-hidden': 'true' }), g = c.getContext('2d');
  const el = h('div', { class: 'strip' }, c);
  const rnd = seeded(`strip${total}`), n = total + 1;
  const plat = Array.from({ length: n }, (_, i) => ({ x: 34 + i * GAP, y: 50 - [0, 7, 2, 11, 5][i % 5] - (i === total ? 2 : 0), w: 34, deco: ['mush', 'grave', 'bush', 'none'][rnd() * 4 | 0] }));
  const trees = Array.from({ length: Math.ceil(n * GAP / 26) + 14 }, (_, i) => ({ x: i * 26 + rnd() * 14, h: 24 + rnd() * 26, w: 3 + rnd() * 3, leaf: L.leaf[rnd() < 0.16 ? 2 : rnd() * 2 | 0] }));
  let W = 200, at = 0, move = null, cam = 0, bits = [], shake = 0, hp = total, raf, last = 0, wake = true, hit = 0;
  const r = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(hh)); };
  const size = () => { const w = el.clientWidth || 340, s = w < 560 ? 2 : 3; W = Math.ceil(w / s); c.width = W; c.height = H; c.style.height = `${H * s}px`; if (reduced()) draw(0); };
  const burst = (x, y, col, k = 8) => { for (let i = 0; i < k; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 90, vy: -30 - Math.random() * 60, t: 0.6, col }); };

  function draw(t) {
    const kx0 = plat[at].x, ky0 = plat[at].y; let kx = kx0, ky = ky0, pose = 'idle';
    if (move) {
      const e = move.t;
      if (move.ok) { const to = plat[Math.min(at + 1, total)]; kx = kx0 + (to.x - kx0) * e; ky = ky0 + (to.y - ky0) * e - Math.sin(e * Math.PI) * 22; pose = 'jump'; }
      else { ky = ky0 - Math.sin(e * Math.PI) * 5; kx = kx0 + Math.sin(e * 30) * 1.5; pose = 'run'; }
    } else if (at === total && !reduced()) ky -= Math.abs(Math.sin(t * 5)) * 6;
    const want = Math.max(0, kx - W * 0.32); cam += (want - cam) * (reduced() ? 1 : 0.14);
    L.sky.forEach((col, i) => r(0, i * 24, W, 24, col));
    for (const q of trees) { const x = q.x - cam * 0.4; if (x < -30 || x > W + 30) continue; r(x, H - q.h - 14, q.w, q.h + 14, L.trunk); r(x - 9, H - q.h - 22, 20, 9, q.leaf); r(x - 5, H - q.h - 28, 13, 7, q.leaf); }
    for (let i = 0; i < 12; i++) { const x = ((i * 53 + Math.sin(t + i) * 6 - cam * 0.6) % (W + 20) + W + 20) % (W + 20), y = 12 + (i * 17) % 36 + Math.sin(t * 1.3 + i) * 3; r(x, y, 1, 1, i % 3 ? '#d9ff8a' : '#fff'); }
    g.save(); g.translate(-Math.round(cam) + (shake > 0 ? Math.round(Math.sin(t * 70) * 2) : 0), 0);
    for (let x = Math.floor(cam / 6) * 6; x < cam + W + 6; x += 6) { r(x, H - 4, 6, 4, '#5a6a8f'); r(x + 2, H - 7, 2, 3, '#c9d6f2'); r(x + 1, H - 5, 4, 1, '#c9d6f2'); }
    plat.forEach((p, i) => {
      if (p.x < cam - 40 || p.x > cam + W + 40) return; const x = p.x - p.w / 2;
      r(x, p.y, p.w, 13, L.soil); r(x + 2, p.y + 13, p.w - 4, 3, L.soil2); r(x + 5, p.y + 8, 4, 2, L.soil2); r(x + 20, p.y + 6, 5, 2, L.soil2);
      r(x - 1, p.y, p.w + 2, 3, L.grass); for (let k = 0; k < p.w; k += 4) r(x + k, p.y + 3, 2, 2, L.grass2);
      if (p.deco === 'mush') { r(x + 27, p.y - 3, 2, 3, '#fff1d6'); r(x + 25, p.y - 6, 6, 3, '#ff4d6a'); r(x + 27, p.y - 6, 1, 1, '#fff'); }
      else if (p.deco === 'grave') { r(x + 25, p.y - 8, 5, 8, '#9aa6c8'); r(x + 26, p.y - 9, 3, 1, '#9aa6c8'); r(x + 26, p.y - 5, 3, 1, '#6b7699'); }
      else if (p.deco === 'bush') { r(x + 1, p.y - 4, 8, 4, L.grass2); r(x + 3, p.y - 6, 4, 2, L.grass); }
      if (i > at && i < total && !(move?.ok && i === at + 1 && move.t > 0.75)) { const y = p.y - 15 + Math.sin(t * 3 + i) * 1.5, w = [5, 3, 1, 3][Math.floor(t * 6 + i) % 4]; r(p.x - w / 2, y, w, 6, '#ffd24a'); if (w > 2) r(p.x - w / 2 + 1, y + 1, 1, 3, '#fff3b0'); }
      if (i === total && !boss) { r(p.x + 9, p.y - 30, 2, 30, '#fff1d6'); r(p.x + 11, p.y - 30, 12, 8, at === total ? '#63f2b0' : '#ff3ebf'); r(p.x + 13, p.y - 28, 3, 3, '#fff'); }
    });
    g.drawImage(kid(pose), Math.round(kx - 8), Math.round(ky - 21));
    bits = bits.filter((b) => b.t > 0); for (const b of bits) r(b.x, b.y, 2, 2, b.col);
    g.restore();
    if (boss) {
      const s = sprite(boss), x = W - 46, y = 14 + Math.sin(t * 2.2) * 4, dead = hp <= 0;
      if (s && !dead && !(hit > 0 && Math.floor(t * 20) % 2)) { g.imageSmoothingEnabled = false; g.drawImage(s, x, Math.round(y), 36, 36); }
      r(W - 50, 5, 44, 5, '#170d35'); r(W - 49, 6, 42 * Math.max(0, hp) / total, 3, '#ff4d6a');
      if (move?.ok && move.t < 0.7) { const e = move.t / 0.7, sx = kx - cam, sy = ky - 10; r(sx + (x + 14 - sx) * e, sy + (y + 16 - sy) * e, 5, 3, '#63f2b0'); }
    }
  }
  const frame = (now) => {
    if (!wake) return; raf = requestAnimationFrame(frame); const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (move) { move.t += dt / (move.ok ? 0.5 : 0.35); if (move.t >= 1) { if (move.ok && at < total) { at++; burst(plat[at].x, plat[at].y - 12, '#ffd24a'); } move = null; } }
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 220 * dt; b.t -= dt; } shake -= dt; hit -= dt; draw(now / 1000);
  };
  const ro = new ResizeObserver(size); ro.observe(el);
  requestAnimationFrame((t) => { size(); last = t; if (reduced()) draw(0); else raf = requestAnimationFrame(frame); });
  return {
    el,
    step(ok) {
      if (move?.ok) at = Math.min(at + 1, total); // câu trước chưa nhảy xong thì cho đáp luôn
      if (ok) { hp--; hit = 0.6; }
      if (reduced()) { if (ok) at = Math.min(at + 1, total); move = null; draw(0); return; }
      move = { ok, t: 0 }; if (!ok) shake = 0.3;
    },
    stop() { wake = false; cancelAnimationFrame(raf); ro.disconnect(); },
  };
}
