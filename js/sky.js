// Bầu trời đêm và thành phố neon phía sau mọi trang, vẽ một lần ở độ phân giải thấp.
import { seeded } from './ui.js';
export function sky(canvas) {
  const draw = () => {
    const S = 4, W = Math.ceil(innerWidth / S), H = Math.ceil(innerHeight / S), g = canvas.getContext('2d'), rnd = seeded('neon');
    canvas.width = W; canvas.height = H;
    const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
    ['#170d35', '#1a0f3d', '#1f1247', '#261552', '#2f185e', '#3a1b69'].forEach((c, i, a) => {
      const y = H * i / a.length, hh = H / a.length + 1; r(0, y, W, hh, c);
      if (i) for (let x = 0; x < W; x += 2) { r(x, y - 1, 1, 1, c); r(x + 1, y - 3, 1, 1, c); }
    });
    for (let i = 0; i < W * H / 420; i++) r(rnd() * W, rnd() * H * 0.7, 1, 1, ['#b9add9', '#6a58c8', '#3f9c86', '#a8649c'][rnd() * 4 | 0]);
    for (let i = 0; i < 5; i++) { const x = rnd() * W, y = rnd() * H * 0.5; r(x - 1, y, 3, 1, '#3f9c86'); r(x, y - 1, 1, 3, '#3f9c86'); }
    const layer = (color, edge, lit, low, high, step) => { for (let x = -4; x < W;) {
      const w = step + rnd() * step, h = H * (low + rnd() * (high - low)), y = H - h; r(x, y, w, h, color); r(x, y, w, 1, edge); r(x, y, 1, h, edge);
      for (let yy = y + 4; yy < H - 2; yy += 4) for (let xx = x + 3; xx < x + w - 2; xx += 3) if (rnd() < 0.3) r(xx, yy, 1, 2, lit[rnd() * lit.length | 0]);
      if (rnd() < 0.4) r(x + w / 2, y - 6, 1, 6, edge);
      x += w + rnd() * 3;
    } };
    layer('#24154f', '#3a2a8f', ['#4b3bd6'], 0.16, 0.34, 12);
    layer('#1c1045', '#4b3bd6', ['#22a7b5', '#63f2b0', '#ff3ebf'], 0.05, 0.2, 16);
  };
  draw(); let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 150); });
}
