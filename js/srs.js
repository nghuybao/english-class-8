// Lặp lại ngắt quãng (spaced repetition), theo hướng SM-2.
// Mỗi thẻ có: i khoảng cách (ngày), e độ dễ, n số lần nhớ liên tiếp, l số lần quên, d lúc đến hạn, t lần ôn gần nhất.
// Khoá thẻ: "w:từ" cho từ vựng, "q:mã câu" cho câu từng làm sai.
import { db, save } from './store.js';

export const DAY = 864e5;
export const FRESH_PER_DAY = 10;
const FOUR = 4 * 36e5; // ngày mới bắt đầu lúc 4 giờ sáng, học khuya vẫn tính cho hôm đó

export const dayStart = (t = Date.now()) => { const d = new Date(t - FOUR); d.setHours(0, 0, 0, 0); return d.getTime() + FOUR; };
const stamp = (t = Date.now()) => { const d = new Date(dayStart(t)); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
// Cộng ngày theo lịch để không lệch giờ ở nơi có đổi giờ mùa hè.
const plusDays = (n) => { const d = new Date(dayStart()); d.setDate(d.getDate() + n); return d.getTime(); };

export const card = (key) => db.cards[key];
export const isDue = (key, now = Date.now()) => { const c = db.cards[key]; return !!c && c.d <= now; };

// again: quên · hard: nhớ nhưng cần gợi ý · good: tự nhớ ra
export function grade(key, g) {
  const c = (db.cards[key] ??= { i: 0, e: 2.5, n: 0, l: 0, d: 0, t: 0 });
  if (g === 'again') {
    c.l++; c.n = 0; c.i = 0; c.e = Math.max(1.3, c.e - 0.2); c.d = Date.now();
  } else {
    if (g === 'hard') { c.e = Math.max(1.3, c.e - 0.15); c.i = c.n ? Math.max(1, Math.round(c.i * 1.2)) : 1; }
    else c.i = c.n === 0 ? 1 : c.n === 1 ? Math.max(3, c.i + 1) : Math.max(c.i + 1, Math.round(c.i * c.e));
    c.i = Math.min(c.i, 180); c.n++; c.d = plusDays(c.i);
  }
  c.t = Date.now();
  return c;
}

// Xác suất còn nhớ, theo đường cong quên: đúng hẹn thì còn khoảng 90%.
export const memory = (c, now = Date.now()) => (c?.i ? Math.exp(Math.log(0.9) * (now - c.t) / (c.i * DAY)) : 0);
export const stars = (key) => { const c = db.cards[key]; return !c || !c.i ? 0 : c.i >= 21 ? 3 : c.i >= 7 ? 2 : 1; };

export function dueKeys(prefix = '') {
  const now = Date.now();
  return Object.keys(db.cards).filter((k) => k.startsWith(prefix) && db.cards[k].d <= now).sort((a, b) => memory(db.cards[a]) - memory(db.cards[b]));
}
export function forecast(days = 7) {
  const out = Array(days).fill(0), edges = Array.from({ length: days }, (_, k) => plusDays(k + 1));
  for (const c of Object.values(db.cards)) { const k = edges.findIndex((x) => c.d < x); if (k >= 0) out[k]++; }
  return out;
}

export function today() {
  const s = stamp();
  if (db.day.date !== s) db.day = { date: s, fresh: 0, done: 0 };
  return db.day;
}
export const freshLeft = () => Math.max(0, FRESH_PER_DAY - today().fresh);
export const streak = () => (db.streak.last === stamp() || db.streak.last === stamp(dayStart() - DAY / 2) ? db.streak.n : 0);

export const level = (xp = db.xp) => Math.floor(Math.sqrt(xp / 60)) + 1;
export const levelFloor = (lv) => 60 * (lv - 1) ** 2;

// Một lần trả lời có suy nghĩ: cộng xu, giữ chuỗi ngày.
export function reward(xp) {
  const before = level(); today().done++;
  const s = stamp();
  if (db.streak.last !== s) { db.streak.n = streak() + 1; db.streak.last = s; }
  db.xp += xp; save();
  dispatchEvent(new CustomEvent('hud', { detail: { up: level() > before, xp } }));
}

// Trả lời câu hỏi thi/luyện tập. Sai thì câu vào lịch ôn; đúng khi đến hạn thì giãn lịch.
export function record(id, ok) {
  db.log.push([id, ok ? 1 : 0, Date.now()]);
  if (db.log.length > 4000) db.log.splice(0, db.log.length - 4000);
  const key = `q:${id}`;
  if (!ok) grade(key, 'again'); else if (isDue(key)) grade(key, 'good');
}
// Từ gặp trong trò chơi: sai thì hẹn ôn lại ngay; đúng mà chưa đến hạn thì giữ nguyên lịch (ôn dồn không giúp nhớ lâu hơn).
export function touchWord(en, ok) {
  const key = `w:${en}`;
  if (!ok) { if (db.cards[key]) grade(key, 'again'); } else if (isDue(key)) grade(key, 'good');
  save();
}

// Chuyển tiến độ từ phiên bản cũ sang thẻ.
if (!db.moved) {
  const now = Date.now();
  for (const [w, box] of Object.entries(db.vocab)) if (box > 0) { const i = [0, 1, 3, 7][box] || 1; db.cards[`w:${w}`] ??= { i, e: 2.5, n: box, l: 0, t: now, d: plusDays(i) }; }
  const last = new Map();
  for (const [id, ok] of db.log) { const r = last.get(id) || { l: 0, s: 0 }; if (ok) r.s++; else { r.l++; r.s = 0; } last.set(id, r); }
  for (const [id, r] of last) if (r.l && r.s < 2) db.cards[`q:${id}`] ??= { i: 0, e: 2.3, n: 0, l: r.l, t: now, d: now };
  db.moved = true; save();
}
