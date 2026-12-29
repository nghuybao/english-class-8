// Âm thanh 8-bit tạo trực tiếp bằng Web Audio, không cần file nhạc.
let ctx, noiseBuf;
export const sound = {
  get on() { try { return localStorage.getItem('ta8-sound') !== 'off'; } catch { return true; } },
  set on(v) { try { localStorage.setItem('ta8-sound', v ? 'on' : 'off'); } catch { /* bỏ qua */ } },
};
export function audio() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
}
function tone(f, at, dur, { type = 'square', v = 0.05, to } = {}) {
  const c = audio(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(at, dur, v = 0.08, freq = 1200) {
  const c = audio(), t = c.currentTime + at;
  if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate * 0.6, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
  s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(120, t + dur);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + dur);
}
const seq = (list, step, o) => list.forEach((f, i) => tone(f, i * step, step * 1.5, o));
const S = {
  tap: () => tone(520, 0, 0.05, { v: 0.03 }),
  coin: () => { tone(988, 0, 0.07); tone(1319, 0.07, 0.28); },
  ok: (combo = 1) => { const k = 2 ** (Math.min(combo - 1, 8) / 12); seq([523 * k, 784 * k], 0.08); },
  no: () => { tone(220, 0, 0.14, { to: 150 }); tone(160, 0.13, 0.22, { to: 90 }); },
  jump: () => tone(300, 0, 0.16, { to: 720, v: 0.035 }),
  flip: () => tone(400, 0, 0.06, { type: 'triangle', to: 900, v: 0.08 }),
  laser: () => tone(1400, 0, 0.13, { type: 'sawtooth', to: 180, v: 0.035 }),
  boom: () => noise(0, 0.32, 0.14, 1800),
  star: (i = 0) => seq([[659, 880], [784, 1047], [988, 1319]][i] || [988, 1319], 0.09, { v: 0.05 }),
  open: () => seq([392, 523, 659], 0.06, { type: 'triangle', v: 0.08 }),
  win: () => { seq([523, 659, 784, 1047, 784, 1047], 0.1); seq([262, 330, 392, 523], 0.15, { type: 'triangle', v: 0.09 }); },
  level: () => seq([523, 659, 784, 1047, 1319, 1568], 0.075),
};
export function sfx(name, arg) { if (sound.on) try { S[name](arg); } catch { /* trình duyệt chặn âm thanh */ } }
