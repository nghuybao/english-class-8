// Đọc tiếng Anh bằng giọng có sẵn trên máy (Web Speech API), không cần file mp3.
const synth = window.speechSynthesis;
let voices = [];
let token = 0;
const broken = new Set(); // giọng từng báo lỗi trên máy này
const load = () => { voices = synth ? synth.getVoices().filter((v) => /^en[-_]/i.test(v.lang)) : []; };
load();
synth?.addEventListener?.('voiceschanged', load);

const rank = (v) => (/en[-_]GB/i.test(v.lang) ? 0 : /en[-_]US/i.test(v.lang) ? 1 : 2) + (/natural|google|siri|enhanced/i.test(v.name) ? -0.5 : 0);

export const ready = () => new Promise((ok) => {
  if (!synth) return ok(false);
  load();
  if (voices.length) return ok(true);
  setTimeout(() => { load(); ok(voices.length > 0); }, 1500);
});

export function stop() { token++; if (synth && (synth.speaking || synth.pending)) synth.cancel(); }

function utter(text, who, rate) {
  const u = new SpeechSynthesisUtterance(text);
  const ok = voices.filter((x) => !broken.has(x.name));
  const list = (ok.length ? ok : voices).slice().sort((a, b) => rank(a) - rank(b));
  const v = who === 'B' ? (list.find((x) => x !== list[0] && x.lang === list[0]?.lang) || list[0]) : list[0];
  if (v) u.voice = v;
  u.lang = v?.lang || 'en-GB'; u.rate = rate;
  if (who === 'B' && v === list[0]) u.pitch = 1.35;
  return u;
}

export function say(word) { if (!synth) return; stop(); synth.speak(utter(word, 'A', 0.9)); }

// Tách theo câu vì Chrome hay ngắt đoạn dài.
// Một số trình duyệt báo có giọng nhưng không phát tiếng: câu nào cũng "xong" ngay lập tức. Khi đó gọi onFail.
export function play(script, { onDone, onFail }) {
  stop();
  const mine = token;
  const parts = script.flatMap(([who, t]) => (t.match(/[^.!?]+[.!?]+["”’]?|[^.!?]+$/g) || [t]).map((s) => [who, s.trim()])).filter(([, s]) => s);
  let i = 0, silent = 0, retries = 0;
  const next = () => {
    if (mine !== token) return;
    if (i >= parts.length) return onDone();
    const u = utter(parts[i][1], parts[i][0], 0.88); i++;
    let started = 0;
    u.onstart = () => { started = Date.now(); };
    u.onend = () => {
      if (mine !== token) return;
      silent = started && Date.now() - started > 150 ? 0 : silent + 1;
      if (silent >= 2) { stop(); return onFail(); }
      setTimeout(next, 180);
    };
    u.onerror = () => {
      if (mine !== token) return;
      if (u.voice && retries++ < 3) { broken.add(u.voice.name); i--; return setTimeout(next, 120); }
      stop(); onFail();
    };
    synth.speak(u);
  };
  next();
}
