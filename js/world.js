// Hòn đảo 3D ở trang chủ. Dựng từ khối hộp, render ở độ phân giải thấp rồi phóng to để ra chất pixel.
import { reduced, seeded } from './ui.js';
import { tracker } from './spring.js';

const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
// Vị trí (x, z), chiều cao đặt nhãn, bán kính vùng bấm.
const SPOT = { exam: [0, -4.6, 12.4, 3], review: [-8.4, -1.6, 8, 3], vocab: [8.4, -1.2, 7.4, 3], stats: [5.4, 5, 8.6, 2.7], quest: [-4.8, 4.9, 6.8, 2.5] };

export async function createWorld(host, { labels, due = 0, onEnter }) {
  const T = await Promise.race([import(THREE_URL), new Promise((_, no) => setTimeout(() => no(new Error('quá lâu')), 9000))]);
  await document.fonts?.load('700 20px Handjet').catch(() => {});
  const canvas = document.createElement('canvas'); canvas.className = 'world-canvas'; canvas.setAttribute('aria-hidden', 'true');
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.BasicShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 200), island = new T.Group(); scene.add(island);
  scene.add(new T.HemisphereLight('#c9beff', '#7a4aa8', 2.1));
  const sun = new T.DirectionalLight('#fff0d8', 2.6); sun.position.set(9, 18, 12); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 50 }); sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.002; scene.add(sun);
  const neon = (c, i, x, y, z) => { const l = new T.PointLight(c, i, 11); l.position.set(x, y, z); island.add(l); return l; };
  neon('#ff3ebf', 45, 0, 6, 0.5); const portalLight = neon('#63f2b0', 40, -4.8, 3, 6.6);

  const box = new T.BoxGeometry(1, 1, 1), dummy = new T.Object3D(), col = new T.Color(), trash = [box];
  const lambert = new T.MeshLambertMaterial(), basic = new T.MeshBasicMaterial(); trash.push(lambert, basic);
  // Gom khối thành InstancedMesh: [x, y đáy, z, rộng, cao, sâu, màu, phát sáng?, xoay z?, xoay x?]
  const build = (list, parent) => {
    for (const glow of [false, true]) {
      const part = list.filter((b) => !!b[7] === glow); if (!part.length) continue;
      const m = new T.InstancedMesh(box, glow ? basic : lambert, part.length);
      part.forEach(([x, y, z, w, h, d, c, , rz = 0, rx = 0], i) => { dummy.position.set(x, y + h / 2, z); dummy.scale.set(w, h, d); dummy.rotation.set(rx, 0, rz); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); m.setColorAt(i, col.set(c)); });
      m.castShadow = !glow; m.receiveShadow = !glow; parent.add(m);
    }
    return parent;
  };
  const group = (list, x = 0, y = 0, z = 0, parent = island) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return build(list, g); };
  const screenTex = (w, h, paint) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint(g, 0);
    const t = new T.CanvasTexture(c); t.magFilter = t.minFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false;
    const m = new T.MeshBasicMaterial({ map: t }); trash.push(t, m); return { m, redraw: (n) => { paint(g, n); t.needsUpdate = true; } };
  };
  const plane = (tex, w, h, x, y, z, parent, rx = 0) => { const geo = new T.PlaneGeometry(w, h), p = new T.Mesh(geo, tex.m); trash.push(geo); p.position.set(x, y, z); p.rotation.x = rx; parent.add(p); return p; };

  // ── Mặt đất ──
  const rnd = seeded('dao'), land = [], water = [], RX = 14, RZ = 10;
  const edge = (x, z) => Math.hypot(x / RX, z / RZ) + 0.05 * Math.sin(x * 0.9) + 0.05 * Math.cos(z * 1.3 + x * 0.3);
  const near = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
  const river = (x, z) => Math.abs(z - (Math.sin(x * 0.6) * 1.2 + (x - 5) * -1.5 - 0.6)) < 1.15 && x > 1.5;
  for (let x = -15; x <= 15; x++) for (let z = -11; z <= 11; z++) {
    const e = edge(x, z); if (e > 1) continue;
    const path = Object.values(SPOT).some(([sx, sz]) => near(x, z, 0, 0.9, sx, sz + 1.6) < 0.85) || Math.hypot(x, z - 0.9) < 1.9;
    const wet = river(x, z);
    if (wet) { water.push([x, -0.55, z, 1, 0.3, 1, '#2a8df0']); land.push([x, -1.2, z, 1, 0.65, 1, '#5a3470']); if (path) land.push([x, 0, z, 1, 0.22, 1, '#d08a4a'], [x, 0.02, z - 0.5, 1, 0.22, 0.12, '#8a5230']); }
    else land.push([x, -0.8, z, 1, 0.8, 1, path ? ['#f3dca0', '#ecd292'][(rnd() * 2) | 0] : ['#7ddb6a', '#6fd05e', '#8be676'][(rnd() * 3) | 0]]);
    const deep = Math.max(0.6, (1 - e) * 7 + rnd() * 1.4); land.push([x, -1.2 - deep, z, 1, deep, 1, ['#7a3f7e', '#6a3574', '#8a4a86'][(rnd() * 3) | 0]]);
    if (!path && !wet && rnd() < 0.1) land.push([x + rnd() * 0.5, 0, z, 0.18, 0.3, 0.18, ['#ff8fd0', '#ffd24a', '#fff'][(rnd() * 3) | 0]]);
  }
  const free = (x, z) => edge(x, z) < 0.93 && !river(x, z) && Object.values(SPOT).every(([sx, sz, , r]) => Math.hypot(x - sx, z - sz) > r + 0.7 && near(x, z, 0, 0.9, sx, sz + 1.6) > 1.7 && !(Math.abs(x - sx) < r && z > sz && z < sz + r + 2.4)) && Math.hypot(x, z - 0.9) > 2.7;
  const used = [[-11.2, -5, 2], [11.4, -4.6, 1.6], [-10.6, 3.6, 2.4]];
  for (let i = 0, n = 0; i < 400 && n < 24; i++) {
    const x = (rnd() - 0.5) * 27, z = (rnd() - 0.5) * 19; if (!free(x, z) || used.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + 0.6)) continue;
    used.push([x, z, 0.8]); n++;
    if (rnd() < 0.72) { const s = (z > 2 ? 0.55 : 0.75) + rnd() * 0.45, c = ['#2fa84f', '#57c24a', '#1f9a5c', '#ff8fcb'][(rnd() * 3.5) | 0]; land.push([x, 0, z, 0.4, 1.1 * s, 0.4, '#8a4f3a'], [x, 1 * s, z, 1.7 * s, 1.2 * s, 1.7 * s, c], [x, 2.1 * s, z, 1.1 * s, 0.8 * s, 1.1 * s, c]); }
    else land.push([x, 0, z, 0.35, 0.5, 0.35, '#fff1d6'], [x, 0.45, z, 0.95, 0.4, 0.95, '#ff4d6a'], [x + 0.2, 0.84, z + 0.15, 0.2, 0.05, 0.2, '#fff'], [x - 0.22, 0.84, z - 0.1, 0.2, 0.05, 0.2, '#fff']);
  }
  // Cảnh vật từ các Unit: ruộng bậc thang, nhà sàn, hải đăng.
  for (let k = 0; k < 4; k++) land.push([-10.8 - k * 0.35, 0, 3.6 - k * 0.55, 4.4 - k * 0.7, 0.5 * (k + 1), 3.6 - k * 0.8, ['#cfe86a', '#a7d94c', '#7cc53f', '#58ad3a'][k]]);
  for (const [a, b] of [[-1.2, -0.8], [1.2, -0.8], [-1.2, 0.8], [1.2, 0.8]]) land.push([-11 + a, 0, -5 + b, 0.25, 1.4, 0.25, '#7a4326']);
  land.push([-11, 1.4, -5, 3, 1.4, 2.2, '#c98a45'], [-11, 1.7, -3.88, 0.7, 1.1, 0.06, '#3a1f5a'], [-11, 2.8, -5, 3.6, 0.5, 2.8, '#ffb347'], [-11, 3.3, -5, 2.6, 0.5, 2, '#ffb347'], [-11, 3.8, -5, 1.4, 0.4, 1, '#e8923a']);
  for (let k = 0; k < 6; k++) land.push([11.4, k * 0.85, -4.6, 1.5 - k * 0.09, 0.85, 1.5 - k * 0.09, k % 2 ? '#ff4d6a' : '#fff']);
  land.push([11.4, 5.1, -4.6, 0.8, 0.7, 0.8, '#ffe98a', 1], [11.4, 5.8, -4.6, 1.3, 0.35, 1.3, '#ff4d6a']);
  group(land); const sea = group(water).children[0];
  const beam = group([[2.6, 0, 0, 5, 0.25, 0.35, '#fff3b0', 1]], 11.4, 5.3, -4.6); beam.children[0].material = new T.MeshBasicMaterial({ transparent: true, opacity: 0.35 }); trash.push(beam.children[0].material);

  // ── Máy arcade: Luyện đề ──
  const at = (id) => { const g = new T.Group(); g.position.set(SPOT[id][0], 0, SPOT[id][1]); island.add(g); return g; };
  const B = {}; for (const id of Object.keys(SPOT)) B[id] = at(id);
  build([
    [0, 0, -0.4, 5.6, 0.5, 4.6, '#2a1c70'], [0, 0.5, -0.4, 5, 3, 3.6, '#4b3bd6'], [0, 0.9, 1.45, 3.4, 2, 0.1, '#2a1c70'], [-0.7, 1.5, 1.55, 0.5, 0.8, 0.1, '#ff3ebf', 1], [0.7, 1.5, 1.55, 0.5, 0.8, 0.1, '#63f2b0', 1],
    [0, 3.5, 0.5, 5.6, 0.5, 3.4, '#22a7b5'], [0, 3.5, 2.22, 5.6, 0.2, 0.1, '#63f2b0', 1], [-1.6, 4, 1.2, 0.18, 0.8, 0.18, '#fff1d6'], [-1.6, 4.7, 1.2, 0.7, 0.7, 0.7, '#ff3ebf', 1],
    [0.3, 4, 1.4, 0.5, 0.2, 0.5, '#63f2b0', 1], [1.1, 4, 1, 0.5, 0.2, 0.5, '#ff3ebf', 1], [1.9, 4, 1.4, 0.5, 0.2, 0.5, '#ffd24a', 1],
    [0, 4, -1.3, 5, 5.4, 1.8, '#4b3bd6'], [-2.65, 3.5, -0.8, 0.35, 7.6, 3, '#6a5af5'], [2.65, 3.5, -0.8, 0.35, 7.6, 3, '#6a5af5'], [-2.65, 3.5, 0.72, 0.36, 7.6, 0.08, '#63f2b0', 1], [2.65, 3.5, 0.72, 0.36, 7.6, 0.08, '#63f2b0', 1],
    [0, 9.3, -0.6, 5.9, 1.9, 3.1, '#ff3ebf'], [0, 11.2, -0.6, 5.9, 0.2, 3.1, '#ff9ade', 1], [0, 9.1, 0.96, 5.9, 0.18, 0.1, '#ff9ade', 1],
  ], B.exam);
  const marquee = screenTex(96, 28, (g) => { g.fillStyle = '#c81f93'; g.fillRect(0, 0, 96, 28); g.fillStyle = '#ff6fd0'; g.fillRect(3, 3, 90, 22); g.fillStyle = '#fff1d6'; g.font = '700 25px Handjet, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LUYỆN ĐỀ', 48, 15); });
  plane(marquee, 5.4, 1.58, 0, 10.25, 1.0, B.exam);
  const INV = ['00100100', '01111110', '11011011', '11111111', '01011010', '10000001'];
  const tv = screenTex(72, 64, (g, n) => {
    g.fillStyle = '#20146b'; g.fillRect(0, 0, 72, 64); g.fillStyle = '#2d1f8a'; for (let y = 0; y < 64; y += 3) g.fillRect(0, y, 72, 1);
    ['#63f2b0', '#ff3ebf', '#ffd24a'].forEach((c, k) => { g.fillStyle = c; INV.forEach((row, y) => [...row].forEach((b, x) => { if (b === '1') g.fillRect(10 + k * 20 + x + (n % 2 ? 2 : -2), 8 + y + (n + k) % 2, 1, 1); })); });
    g.fillStyle = '#20146b'; g.fillRect(4, 24, 64, 34); g.fillStyle = n % 2 ? '#ffd24a' : '#fff1d6'; g.font = '700 34px Handjet, monospace'; g.textAlign = 'center'; g.fillText('CHƠI', 36, 52);
  });
  plane(tv, 4.6, 4.2, 0, 6.8, -0.32, B.exam);

  // ── Thư viện sách mở: Ôn tập ──
  build([
    [0, 0, 0, 5.4, 0.4, 4.2, '#7a2f55'], [0, 0.4, 0, 4.8, 2.9, 3.6, '#e07a7f'], [0, 3.1, 0, 5.2, 0.4, 4, '#a8445f'], [0, 0.4, 1.82, 1.2, 1.9, 0.1, '#5a1f45'], [-1.6, 1.4, 1.82, 0.7, 0.9, 0.1, '#ffe98a', 1], [1.6, 1.4, 1.82, 0.7, 0.9, 0.1, '#ffe98a', 1],
  ], B.review);
  const book = group([
    [-1.6, -0.3, 0, 3.3, 0.25, 3.8, '#a8445f', 0, -0.2], [1.6, -0.3, 0, 3.3, 0.25, 3.8, '#a8445f', 0, 0.2], [-1.5, 0, 0, 3, 0.45, 3.4, '#fff6e6', 0, -0.2], [1.5, 0, 0, 3, 0.45, 3.4, '#fff6e6', 0, 0.2],
    ...[-1.1, -0.4, 0.3, 1].flatMap((z) => [[-1.55, 0.47, z, 2, 0.06, 0.22, '#e2a98a', 0, -0.2], [1.55, 0.47, z, z > 0.5 ? 1.2 : 2, 0.06, 0.22, '#e2a98a', 0, 0.2]]),
  ], 0, 4.9, 0.1, B.review); book.rotation.x = 0.62;

  // ── Rương báu và khối chữ: Từ vựng ──
  build([
    [0, 0, 0, 5, 2, 3.2, '#c9783a'], [0, 0, 0, 5.1, 0.35, 3.3, '#8a4a22'], [-2.1, 0, 0, 0.4, 2.1, 3.35, '#ffd24a'], [2.1, 0, 0, 0.4, 2.1, 3.35, '#ffd24a'], [0, 1.1, 1.65, 0.9, 1, 0.15, '#ffd24a'], [0, 1.4, 1.74, 0.25, 0.4, 0.06, '#3a1f5a'],
    [0, 1.9, 0, 4.4, 0.25, 2.7, '#ffe98a', 1], [0, 2.4, -1.9, 5, 0.6, 2.8, '#c9783a', 0, 0, 1.15], [-2.1, 2.4, -1.85, 0.4, 0.66, 2.9, '#ffd24a', 0, 0, 1.15], [2.1, 2.4, -1.85, 0.4, 0.66, 2.9, '#ffd24a', 0, 0, 1.15],
  ], B.vocab);
  const cubes = ['A', 'B', 'C'].map((ch, i) => {
    const c = ['#ff3ebf', '#22a7b5', '#ffb02e'][i], t = screenTex(24, 24, (g) => { g.fillStyle = c; g.fillRect(0, 0, 24, 24); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, 24, 2); g.fillRect(0, 0, 2, 24); g.fillStyle = '#fff'; g.font = '700 24px Handjet, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 12, 13); });
    const m = new T.Mesh(box, t.m); m.scale.setScalar(1.5); m.position.set((i - 1) * 1.6, 3.9, 0.2); m.castShadow = true; B.vocab.add(m); return m;
  });

  // ── Lâu đài và cúp vàng: Thành tích ──
  const st = '#8fd8f5', sd = '#5aa9dc', castle = [[0, 0, 0, 4.8, 0.4, 3.8, sd], [0, 0.4, 0, 2.6, 3.4, 2.6, st], [-1.8, 0.4, 0.2, 1.4, 2.5, 1.8, st], [1.8, 0.4, 0.2, 1.4, 2.5, 1.8, st], [0, 0.4, 1.32, 0.9, 1.4, 0.1, '#1c1045'], [0, 2.4, 1.34, 0.8, 0.9, 0.06, '#ff4d6a'], [-1.8, 1.6, 1.12, 0.6, 0.8, 0.06, '#ff4d6a'], [1.8, 1.6, 1.12, 0.6, 0.8, 0.06, '#ff4d6a']];
  for (const [cx, y, w] of [[0, 3.8, 1.1], [-1.8, 2.9, 0.5], [1.8, 2.9, 0.5]]) for (const a of [-w, 0, w]) castle.push([cx + a, y, 1.1, 0.4, 0.4, 0.3, sd], [cx + a, y, -0.8, 0.4, 0.4, 0.3, sd]);
  build(castle, B.stats);
  const cup = group([[0, 0, 0, 1.4, 0.35, 1.4, '#b97a12'], [0, 0.35, 0, 0.5, 0.6, 0.5, '#ffd24a'], [0, 0.95, 0, 1.2, 0.35, 1.2, '#ffc02e'], [0, 1.3, 0, 1.8, 1, 1.8, '#ffd24a'], [0, 2.3, 0, 2, 0.2, 2, '#ffe98a'], [-1.15, 1.45, 0, 0.5, 0.2, 0.3, '#ffc02e'], [-1.35, 1.45, 0, 0.2, 0.8, 0.3, '#ffc02e'], [-1.15, 2.1, 0, 0.5, 0.2, 0.3, '#ffc02e'], [1.15, 1.45, 0, 0.5, 0.2, 0.3, '#ffc02e'], [1.35, 1.45, 0, 0.2, 0.8, 0.3, '#ffc02e'], [1.15, 2.1, 0, 0.5, 0.2, 0.3, '#ffc02e']], 0, 4, 0, B.stats);

  // ── Cổng dịch chuyển: Nhiệm vụ hôm nay ──
  build([[0, 0, 0, 4.4, 0.35, 3, '#6a5af5'], [0, 0.35, -0.1, 3.4, 0.35, 2.2, '#8a7bff']], B.quest);
  const ringList = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [Math.cos(a) * 1.9, Math.sin(a) * 1.9 - 0.3, 0, 0.6, 0.6, 0.6, i % 2 ? '#63f2b0' : '#2fd6c0', 1]; });
  const ring = group(ringList, 0, 2.9, 0, B.quest);
  const swirl = screenTex(40, 40, (g, n) => { g.clearRect(0, 0, 40, 40); for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) { const dx = x - 20, dy = y - 20, d = Math.hypot(dx, dy); if (d > 19) continue; const s = Math.sin(Math.atan2(dy, dx) * 3 + d * 0.5 - n * 0.7); g.fillStyle = s > 0.4 ? '#c9b6ff' : s > -0.3 ? '#7b5cff' : '#3a1fa8'; g.fillRect(x, y, 1, 1); } });
  swirl.m.transparent = true; swirl.m.side = T.DoubleSide; plane(swirl, 3.5, 3.5, 0, 2.9, 0, B.quest);
  const mark = group([[0, 0.9, 0, 0.55, 1.5, 0.55, '#ffd24a', 1], [0, 0, 0, 0.55, 0.5, 0.55, '#ffd24a', 1]], 0, 5.4, 0, B.quest); mark.visible = due > 0;

  // ── Nhân vật ──
  const kid = group([
    [-0.22, 0, 0, 0.3, 0.45, 0.35, '#2f4bb0'], [0.22, 0, 0, 0.3, 0.45, 0.35, '#2f4bb0'], [0, 0.45, 0, 0.85, 0.75, 0.5, '#fff'], [0, 1, 0.05, 0.9, 0.22, 0.56, '#e8433f'], [0, 0.65, 0.28, 0.2, 0.4, 0.06, '#e8433f'], [0, 0.5, -0.38, 0.7, 0.7, 0.3, '#22b8a6'],
    [0, 1.2, 0, 0.95, 0.75, 0.85, '#ffcf9f'], [0, 1.78, -0.05, 1.05, 0.35, 0.98, '#3b2320'], [0, 1.3, -0.4, 1.05, 0.6, 0.25, '#3b2320'], [-0.2, 1.45, 0.44, 0.12, 0.2, 0.04, '#170d35'], [0.2, 1.45, 0.44, 0.12, 0.2, 0.04, '#170d35'], [-0.55, 0.6, 0, 0.2, 0.55, 0.3, '#ffcf9f'], [0.55, 0.6, 0, 0.2, 0.55, 0.3, '#ffcf9f'],
  ], 0, 0, 1.2); kid.scale.setScalar(1.15);
  const clouds = [[-13, 8, -8, 1], [12, 10, -9, 1.3], [15, 2, 6, 0.9], [-16, -2, 6, 1.1]].map(([x, y, z, s]) => { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g); return build([[0, 0, 0, 3.4, 0.9, 1.6, '#fff'], [-0.5, 0.7, 0, 1.6, 0.8, 1.3, '#fff'], [1.5, 0.2, 0.2, 1.4, 0.6, 1.2, '#f3e9ff']], g); });

  // Vùng bấm vô hình
  const hits = Object.entries(SPOT).map(([id, [x, z, h, r]]) => { const m = new T.Mesh(box, basic); m.scale.set(r * 1.9, h - 1, r * 1.6); m.position.set(x, (h - 1) / 2, z); m.visible = false; m.userData.id = id; island.add(m); return m; });

  // ── Máy quay, kéo để xoay ──
  host.prepend(canvas);
  let W = 1, H = 1, dist = 50, yaw = -0.28, spin = 0, held = false, hot = null, trip = null, raf, dead = false;
  // Chỉ xoay trong khoảng còn thấy mặt trước các công trình; kéo quá thì trì lại rồi bật về.
  const LO = -1.05, HI = 0.6, over = (a) => (a < LO ? a - LO : a > HI ? a - HI : 0), soft = (a) => { const o = over(a); return a - o + o * 0.35; };
  const size = () => {
    W = host.clientWidth; H = host.clientHeight; const s = W < 700 ? 1.5 : 2;
    renderer.setSize(Math.ceil(W / s), Math.ceil(H / s), false); cam.aspect = W / H;
    const t = Math.tan(cam.fov * Math.PI / 360); dist = Math.max((W < 700 ? 13.4 : 15.4) / (t * cam.aspect), (W < 700 ? 10.7 : 12) / t); cam.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(size); ro.observe(host); size();
  const ray = new T.Raycaster(), v2 = new T.Vector2();
  const pickAt = (e) => { const r = canvas.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(v2, cam); return ray.intersectObjects(hits)[0]?.object.userData.id || null; };
  const setHot = (id) => { if (hot === id) return; hot = id; canvas.style.cursor = id ? 'pointer' : 'grab'; for (const [k, el] of Object.entries(labels)) el.classList.toggle('hot', k === id); };
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId); const x0 = e.clientX, y0 = e.clientY, yaw0 = yaw, tr = tracker(); tr.add(x0); spin = 0; held = true; let moved = false;
    const move = (m) => { tr.add(m.clientX); if (Math.abs(m.clientX - x0) > 6) moved = true; if (moved) yaw = soft(yaw0 + (m.clientX - x0) / W * 3.4); };
    const up = (u) => {
      canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); held = false;
      if (moved) spin = Math.max(-5, Math.min(5, tr.velocity / W * 3.4)); else if (u.type === 'pointerup' && Math.abs(u.clientY - y0) < 10) { const id = pickAt(u); if (id) enter(id); }
    };
    canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  });
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !e.buttons) setHot(pickAt(e)); });
  canvas.addEventListener('pointerleave', () => setHot(null));

  function enter(id) {
    if (trip) return; if (reduced()) return onEnter(id);
    trip = { id, t: 0, from: kid.position.clone(), to: new T.Vector3(SPOT[id][0], 0, SPOT[id][1] + 2.8) };
    kid.rotation.y = Math.atan2(trip.to.x - trip.from.x, trip.to.z - trip.from.z);
  }
  const p = new T.Vector3(), look = new T.Vector3(), aim = new T.Vector3(); let last = performance.now(), beat = -1;
  const PITCH = 0.56;
  const frame = (now) => {
    if (dead) return; raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05), t = now / 1000, calm = reduced(); last = now;
    if (!held) { const o = over(yaw); if (o) spin += (-o * 70 - spin * 13) * dt; yaw += spin * dt; spin *= Math.exp(-dt * 2.6); }
    island.rotation.y = yaw + (calm || trip ? 0 : Math.sin(t * 0.35) * 0.07);
    if (!calm) {
      island.position.y = Math.sin(t * 0.9) * 0.18; book.position.y = 4.9 + Math.sin(t * 1.6) * 0.18; cup.rotation.y = t * 0.9; ring.rotation.z = t * 0.6; mark.position.y = 5.4 + Math.abs(Math.sin(t * 2.6)) * 0.5; mark.rotation.y = t * 2; beam.rotation.y = t * 0.8;
      cubes.forEach((c, i) => { c.position.y = 3.9 + Math.sin(t * 2 + i * 1.3) * 0.35; c.rotation.y = Math.sin(t * 0.9 + i) * 0.5; }); clouds.forEach((c, i) => { c.position.x += dt * 0.25; if (c.position.x > 24) c.position.x = -24 - i; }); portalLight.intensity = 34 + Math.sin(t * 4) * 12;
      if (!trip) kid.position.y = Math.max(0, Math.sin(t * 3)) * 0.16;
    }
    for (const [id, g] of Object.entries(B)) { const k = hot === id ? 1.07 : 1; g.scale.setScalar(g.scale.x + (k - g.scale.x) * Math.min(1, dt * 14)); }
    const b = Math.floor(t * 2.5); if (b !== beat) { beat = b; tv.redraw(b); if (!calm) { swirl.redraw(b); for (let i = 0; i < 14; i++) sea.setColorAt(Math.random() * sea.count | 0, col.set(['#2a8df0', '#3fa4ff', '#8fd3ff'][Math.random() * 3 | 0])); sea.instanceColor.needsUpdate = true; } }
    let d = dist; aim.set(0, 3.9, 0);
    if (trip) {
      trip.t = Math.min(1, trip.t + dt / 0.75); const e = 1 - (1 - trip.t) ** 3;
      kid.position.lerpVectors(trip.from, trip.to, Math.min(1, trip.t * 1.25)); kid.position.y = Math.abs(Math.sin(trip.t * Math.PI * 3)) * 0.9;
      look.set(SPOT[trip.id][0], 3.5, SPOT[trip.id][1]); island.localToWorld(look); aim.lerp(look, e); d = dist * (1 - 0.62 * e);
      if (trip.t >= 1) { const id = trip.id; dead = true; onEnter(id); return; }
    }
    cam.position.set(aim.x, aim.y + Math.sin(PITCH) * d, aim.z + Math.cos(PITCH) * d); cam.lookAt(aim);
    island.updateMatrixWorld();
    for (const [id, el] of Object.entries(labels)) { const [x, z, h] = SPOT[id], low = z > 2; p.set(x, low ? 0 : h, low ? z + 2.4 : z); island.localToWorld(p); p.project(cam); const lx = Math.min(Math.max((p.x + 1) / 2 * W, 62), W - 62), ly = low ? Math.min((1 - p.y) / 2 * H, H - 62) : Math.max((1 - p.y) / 2 * H, 46); el.classList.toggle('low', low); el.style.transform = `translate(${lx | 0}px, ${ly | 0}px) translate(-50%, ${low ? 12 : -100}${low ? 'px' : '%'})`; el.style.zIndex = Math.round((1 - p.z) * 1e4); }
    renderer.render(scene, cam);
  };
  raf = requestAnimationFrame(frame);
  return { enter, hot: setHot, dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); island.traverse((o) => o.isInstancedMesh && o.dispose()); trash.forEach((x) => x.dispose()); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); } };
}
