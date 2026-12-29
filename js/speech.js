// Đọc tiếng Anh: ưu tiên file giọng Anh-Anh tạo sẵn (audio/*.mp3), thiếu file hoặc mất mạng mới dùng giọng của máy.
import { audio } from './sfx.js';
import { clipsFor } from './clips.js';

const synth = window.speechSynthesis;
let voices = [];
let token = 0, live = []; // live: các đoạn file đang phát hoặc đã hẹn giờ phát
const fails = new Map(); // giọng máy từng báo lỗi: lỗi 2 lần thì bỏ qua
const flop = (v) => v && fails.set(v.name, (fails.get(v.name) || 0) + 1);
const RATE = 1.1, EXAM_RATE = 1; // tốc độ giọng máy: từ và câu ngắn / bài nghe trong đề
const load = () => { voices = synth ? synth.getVoices().filter((v) => /^en[-_]/i.test(v.lang)) : []; };
load();
synth?.addEventListener?.('voiceschanged', load);

// Giọng máy dự phòng: chọn giọng Anh trước, không có mới tới giọng Mỹ.
const GIRL = ['Sonia Online', 'Libby Online', 'Google UK English Female', 'Kate', 'Serena', 'Martha', 'Hazel', 'Emma Online', 'Ava Online', 'Samantha', 'Zira'], BOY = ['Ryan Online', 'Thomas Online', 'Google UK English Male', 'Daniel', 'Arthur', 'Oliver', 'George', 'Andrew Online', 'Brian Online', 'Aaron', 'Mark', 'David'];
const spot = (list, v) => { const i = list.findIndex((n) => v.name.includes(n)); return i < 0 ? list.length : i; };
const rank = (v, first, second) => (/en[-_]GB/i.test(v.lang) ? 0 : /en[-_](AU|IE|NZ)/i.test(v.lang) ? 100 : 200) + (/natural|google|siri|enhanced|premium/i.test(v.name) ? 0 : 20) + spot(first, v) + (spot(second, v) < second.length ? 10 : 0);

// ── File tạo sẵn ──
const cache = new Map();
const clip = (url) => {
  if (!cache.has(url)) {
    const p = fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.arrayBuffer(); }).then((b) => audio().decodeAudioData(b));
    p.catch(() => cache.delete(url)); cache.set(url, p); if (cache.size > 80) cache.delete(cache.keys().next().value);
  }
  return cache.get(url);
};
const lines = (texts) => texts.filter(Boolean).map((t) => ['A', t]);
export const warm = (...texts) => clipsFor(lines(texts))?.forEach(clip); // tải trước để bấm là nghe ngay
const awake = (c) => c.state === 'running' || Promise.race([c.resume().then(() => true, () => false), new Promise((ok) => setTimeout(ok, 400, false))]);
// iPhone chặn tiếng cho tới lần chạm đầu, và chặn lại sau khi có cuộc gọi.
addEventListener('pointerup', () => { try { audio(); } catch { /* máy không có Web Audio */ } }, { capture: true });

async function playClips(urls, gap, { onDone, onFail, onMissing }) {
  const mine = token; let t = 0, i = 0, last, c;
  try {
    c = audio(); if (navigator.audioSession) navigator.audioSession.type = 'playback'; // gạt nút im lặng trên iPhone vẫn nghe được bài
    const bufs = urls.map(clip); bufs.forEach((p) => p.catch(() => {}));
    if (!(await awake(c))) return mine === token && onFail('not-allowed');
    for (; i < bufs.length; i++) {
      const buffer = await bufs[i]; if (mine !== token) return;
      last = c.createBufferSource(); last.buffer = buffer; last.connect(c.destination);
      t = Math.max(t, c.currentTime + 0.02); last.start(t); t += buffer.duration + gap; live.push(last);
    }
    last.onended = () => { if (mine === token) { live = []; onDone(); } };
  } catch { if (mine === token) setTimeout(() => mine === token && onMissing(i), c ? Math.max(0, t - c.currentTime) * 1000 : 0); }
}

// ── Giọng của máy ──
export const ready = (script) => new Promise((ok) => {
  if (clipsFor(script)) return ok(true);
  if (!synth) return ok(false);
  load();
  if (voices.length) return ok(true);
  setTimeout(() => { load(); ok(voices.length > 0); }, 1500);
});

let dead = false; // trình duyệt báo có giọng nhưng không phát ra tiếng
export const alive = () => !dead;
export function stop() { token++; for (const s of live) { s.onended = null; try { s.stop(); } catch { /* chưa kịp phát */ } } live = []; if (synth && (synth.speaking || synth.pending)) synth.cancel(); }

function utter(text, who, rate) {
  const u = new SpeechSynthesisUtterance(text), ok = voices.filter((x) => (fails.get(x.name) || 0) < 2), all = ok.length ? ok : voices;
  const best = (first, second, not) => all.filter((x) => x !== not).sort((x, y) => rank(x, first, second) - rank(y, first, second))[0];
  const girl = best(GIRL, BOY), v = who === 'B' ? best(BOY, GIRL, girl) || girl : girl;
  if (v) u.voice = v;
  u.lang = v?.lang || 'en-GB'; u.rate = rate; u.pitch = who === 'B' && v === girl ? 0.8 : 1.05;
  return u;
}

// Đọc từ rồi tới câu ví dụ, cách nhau một nhịp ngắn.
// Chưa chạm màn hình thì trình duyệt cấm phát tiếng (not-allowed), không phải máy thiếu giọng.
export function read(...texts) {
  const script = lines(texts); if (!script.length) return;
  play(script, { gap: 0.18, rate: RATE, onDone() { dead = false; }, onFail(why) { if (why !== 'not-allowed') dead = true; } });
}
export const say = (word) => read(word);

export function play(script, { onDone, onFail, rate = EXAM_RATE, gap = 0.25 }) {
  stop();
  const urls = clipsFor(script), machine = (from) => (synth ? speakAll(script.slice(from), { onDone, onFail, rate }) : onFail());
  if (urls) playClips(urls, gap, { onDone, onFail, onMissing: machine }); else machine(0);
}

// Gộp câu của cùng người nói thành đoạn ngắn: Chrome hay ngắt đoạn quá dài, còn tách từng câu thì nghe rời rạc.
// Một số trình duyệt báo có giọng nhưng không phát tiếng: câu nào cũng "xong" ngay lập tức. Khi đó gọi onFail.
function speakAll(script, { onDone, onFail, rate }) {
  const mine = token;
  const parts = [];
  for (const [who, t] of script) for (const s of (t.match(/[^.!?]+[.!?]+["”’]?|[^.!?]+$/g) || [t]).map((x) => x.trim()).filter(Boolean)) {
    const end = /[.!?]["”’]?$/.test(s) ? s : `${s}.`, last = parts.at(-1); if (last?.[0] === who && last[1].length + end.length < 160) last[1] += ` ${end}`; else parts.push([who, end]);
  }
  let i = 0, silent = 0, retries = 0;
  const next = () => {
    if (mine !== token) return;
    if (i >= parts.length) return onDone();
    const u = utter(parts[i][1], parts[i][0], rate); i++;
    let started = 0, settled = false;
    // Giọng mạng đôi khi treo ở lần đọc đầu: quá 5 giây chưa phát ra tiếng thì đổi giọng khác.
    const hung = setTimeout(() => { if (mine !== token || started || settled) return; settled = true; flop(u.voice); flop(u.voice); synth.cancel(); if (retries++ < 3) { i--; setTimeout(next, 120); } else onFail(); }, 5000);
    u.onstart = () => { started = Date.now(); clearTimeout(hung); };
    u.onend = () => {
      clearTimeout(hung); if (mine !== token || settled) return; settled = true;
      silent = started && Date.now() - started > 150 ? 0 : silent + 1;
      if (silent >= Math.min(2, parts.length)) { stop(); return onFail(); }
      setTimeout(next, 60);
    };
    u.onerror = (e) => {
      clearTimeout(hung); if (mine !== token || settled) return; settled = true;
      if (e.error === 'not-allowed') { stop(); return onFail(e.error); }
      if (u.voice && retries++ < 3) { flop(u.voice); i--; return setTimeout(next, 120); }
      stop(); onFail();
    };
    synth.speak(u);
  };
  next();
}
