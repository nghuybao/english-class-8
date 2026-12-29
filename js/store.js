// Toàn bộ tiến độ lưu trên máy người học (localStorage), không gửi đi đâu.
const KEY = 'ta8';
const empty = () => ({ attempts: [], log: [], vocab: {}, best: {}, session: null });
let data;
try { data = { ...empty(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { data = empty(); }

export const db = data;
export function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* chế độ riêng tư: vẫn dùng được, chỉ không lưu */ } }
export function wipe() { Object.assign(db, empty()); save(); }

export function record(id, ok) {
  db.log.push([id, ok ? 1 : 0, Date.now()]);
  if (db.log.length > 4000) db.log.splice(0, db.log.length - 4000);
}
export function learn(word, ok) {
  db.vocab[word] = ok ? Math.min(3, (db.vocab[word] || 0) + 1) : 0;
  save();
}
