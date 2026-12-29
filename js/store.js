// Toàn bộ tiến độ lưu trên máy người học (localStorage), không gửi đi đâu.
const KEY = 'ta8';
const empty = () => ({ attempts: [], log: [], vocab: {}, best: {}, session: null, cards: {}, xp: 0, streak: { last: '', n: 0 }, day: { date: '', fresh: 0, done: 0 }, moved: false });
let data;
try { data = { ...empty(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { data = empty(); }

export const db = data;
export function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* chế độ riêng tư: vẫn dùng được, chỉ không lưu */ } }
export function wipe() { Object.assign(db, empty(), { moved: true }); save(); }
