import { reduced } from './ui.js';

// Lò xo theo damping + response (giây). Bắt đầu từ giá trị và vận tốc hiện tại nên ngắt giữa chừng vẫn mượt.
export function spring({ from, to, velocity = 0, damping = 1, response = 0.35, onUpdate, onDone }) {
  if (reduced()) { onUpdate(to); onDone?.(); return { stop() {}, get value() { return to; }, get velocity() { return 0; } }; }
  const k = (2 * Math.PI / response) ** 2, c = 4 * Math.PI * damping / response;
  let x = from, v = velocity, last = performance.now(), raf;
  const tick = (now) => {
    let dt = Math.min((now - last) / 1000, 0.05); last = now;
    while (dt > 0) { const s = Math.min(dt, 0.004); v += (-k * (x - to) - c * v) * s; x += v * s; dt -= s; }
    if (Math.abs(x - to) < 0.3 && Math.abs(v) < 5) { x = to; v = 0; onUpdate(x); onDone?.(); return; }
    onUpdate(x);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return { stop() { cancelAnimationFrame(raf); }, get value() { return x; }, get velocity() { return v; } };
}

export const project = (v, d = 0.998) => (v / 1000) * d / (1 - d);
export const rubber = (over, dim, c = 0.55) => (over * dim * c) / (dim + c * Math.abs(over));

// Theo dõi vận tốc con trỏ từ vài điểm gần nhất.
export function tracker() {
  let pts = [];
  return {
    add(p) { const t = performance.now(); pts.push([t, p]); pts = pts.filter(([u]) => t - u < 100); },
    get velocity() {
      if (pts.length < 2) return 0;
      const [t0, a] = pts[0], [t1, b] = pts[pts.length - 1];
      return t1 - t0 < 1 || performance.now() - t1 > 80 ? 0 : (b - a) / (t1 - t0) * 1000;
    },
  };
}

// Tấm trượt từ dưới lên: kéo 1:1, hất để đóng, chụp lại được khi đang chạy.
export function openSheet(content, label) {
  const scrim = document.createElement('div'); scrim.className = 'scrim';
  const sheet = document.createElement('div'); sheet.className = 'sheet';
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', label); sheet.tabIndex = -1;
  const grab = document.createElement('div'); grab.className = 'grab';
  sheet.append(grab, content); document.body.append(scrim, sheet);
  const opener = document.activeElement;
  const H = () => sheet.offsetHeight;
  let y = H(), anim, closed = false;
  const set = (v) => { y = v; sheet.style.transform = `translateY(${v}px)`; scrim.style.opacity = Math.max(0, 1 - v / H()); };
  const go = (to, velocity = 0, damping = 1, done) => { anim?.stop(); anim = spring({ from: y, to, velocity, damping, response: 0.32, onUpdate: set, onDone: done }); };
  const close = (v = 0) => { if (closed) return; closed = true; scrim.style.pointerEvents = 'none'; document.removeEventListener('keydown', key); go(H(), v, 1, () => { sheet.remove(); scrim.remove(); opener?.focus?.({ preventScroll: true }); }); };
  const key = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', key);
  scrim.addEventListener('click', () => close());
  grab.addEventListener('pointerdown', (e) => {
    if (closed) return;
    grab.setPointerCapture(e.pointerId); anim?.stop();
    const start = e.clientY - y, tr = tracker(); tr.add(e.clientY);
    const move = (m) => { tr.add(m.clientY); const v = m.clientY - start; set(v < 0 ? rubber(v, H()) : v); };
    const up = () => {
      grab.removeEventListener('pointermove', move); grab.removeEventListener('pointerup', up); grab.removeEventListener('pointercancel', up);
      const v = tr.velocity;
      if (y + project(v) > H() / 2) close(v); else go(0, v, 0.85);
    };
    grab.addEventListener('pointermove', move); grab.addEventListener('pointerup', up); grab.addEventListener('pointercancel', up);
  });
  set(H()); go(0); sheet.focus({ preventScroll: true });
  return { close };
}
