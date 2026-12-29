import { EXAMS } from '../data/exams/index.js';
import { SKILLS } from '../data/skills.js';
import { EXTRA } from '../data/extra-sets.js';
import { seeded, shuffle } from './ui.js';
import { db } from './store.js';
import { isDue, memory } from './srs.js';

export { EXAMS, SKILLS };

export const PARTS = {
  listening: ['Nghe hiểu', 'Nghe và chọn đáp án đúng.'],
  pron: ['Phát âm', 'Chọn từ có phần gạch chân phát âm khác các từ còn lại.'],
  stress: ['Trọng âm', 'Chọn từ có trọng âm rơi vào vị trí khác các từ còn lại.'],
  grammar: ['Từ vựng và ngữ pháp', 'Chọn đáp án đúng để hoàn thành câu.'],
  synant: ['Đồng nghĩa, trái nghĩa', 'Chú ý đề hỏi CLOSEST (gần nghĩa) hay OPPOSITE (trái nghĩa).'],
  comm: ['Giao tiếp', 'Chọn câu đáp phù hợp.'],
  error: ['Tìm lỗi sai', 'Chọn phần gạch chân cần sửa.'],
  wordform: ['Dạng đúng của từ', 'Viết dạng đúng của từ trong ngoặc.'],
  cloze: ['Điền vào đoạn văn', 'Chọn từ phù hợp cho mỗi chỗ trống.'],
  reading: ['Đọc hiểu', 'Đọc đoạn văn và chọn đáp án đúng.'],
  rewrite: ['Câu đồng nghĩa', 'Chọn câu có nghĩa gần nhất với câu đã cho.'],
  order: ['Sắp xếp câu', 'Chạm vào các từ theo thứ tự để tạo thành câu đúng.'],
};

const Q = new Map();

function build(raw, type, id, ctx) {
  const q = { ...raw, id, type, ctx, kind: 'choice' };
  if (type === 'error') {
    q.o = [...raw.q.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]);
    q.right = raw.wrong; q.perm = q.o.map((_, i) => i);
  } else if (raw.words) {
    q.kind = 'order'; q.end = raw.end || '.';
    q.perm = shuffle(raw.words.map((_, i) => i), seeded(id));
    if (raw.a.some((s) => norm(s) === norm(q.perm.map((i) => raw.words[i]).join(' ')))) q.perm.reverse();
  } else if (raw.o) {
    q.right = 0; q.perm = shuffle(raw.o.map((_, i) => i), seeded(id));
  } else q.kind = 'input';
  if (!q.q) q.q = '';
  Q.set(id, q);
  return q;
}

export const norm = (s) => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[.,?!;:“”"]/g, '').replace(/\s+/g, ' ').trim();

for (const e of EXAMS) {
  let n = 0;
  for (const p of e.parts) p.list = p.qs.map((q) => build(q, p.type, `${e.id}-${++n}`, p));
}
const PRACTICE = {};
for (const [key, s] of Object.entries(SKILLS)) {
  const type = { pron: 'pron', stress: 'stress', wordform: 'wordform', syn: 'synant', comm: 'comm' }[key] || 'grammar';
  PRACTICE[key] = s.practice.map((p, i) => build({
    ...(Array.isArray(p) ? { q: p[0], o: p[1], ex: p[2] } : p), skill: key, unit: s.unit,
  }, type, `${key}-p${i + 1}`));
}
export const SETS = EXTRA.map((s, k) => {
  const list = s.qs.map((q, i) => build({ ...q, skill: s.skill, unit: s.unit }, s.type, `${s.skill}-x${k + 1}-${i + 1}`, s));
  return { ...s, list };
});
for (const s of SETS) PRACTICE[s.skill].push(...s.list);

export const get = (id) => Q.get(id);
export const everyQuestion = () => [...Q.values()];
export const examById = (id) => EXAMS.find((e) => e.id === id);
export const sessionParts = (parts) => parts.map(([ex, i]) => examById(ex)?.parts[i]).filter(Boolean);
export const mixParts = () => {
  const n = Math.min(...EXAMS.map((e) => e.parts.length));
  return Array.from({ length: n }, (_, i) => [EXAMS[Math.floor(Math.random() * EXAMS.length)].id, i]);
};

export function isBlank(q, a) { return a == null || a === '' || (Array.isArray(a) && !a.length) || (typeof a === 'string' && !a.trim()); }
export function isRight(q, a) {
  if (isBlank(q, a)) return false;
  if (q.kind === 'choice') return a === q.right;
  if (q.kind === 'input') return q.a.some((x) => norm(x) === norm(a));
  return q.a.some((x) => norm(x) === norm(a.map((i) => q.words[i]).join(' ')));
}
export const answerText = (q, a) => {
  if (isBlank(q, a)) return '(bỏ trống)';
  if (q.kind === 'choice') return q.o[a];
  if (q.kind === 'input') return a;
  return a.map((i) => q.words[i]).join(' ') + q.end;
};
export const rightText = (q) => (q.kind === 'choice' ? q.o[q.right] : q.a.join(' / ') + (q.kind === 'order' ? q.end : ''));

// Câu tiếng Anh hoàn chỉnh để đọc to sau khi chữa. null: dạng câu không ghép được.
export function spoken(q) {
  const clean = (s) => String(s).replace(/[*[\]“”]/g, '').replace(/Ø|\(không mạo từ\)/g, '').replace(/\s+/g, ' ').trim();
  if (q.type === 'pron' || q.type === 'stress') return clean(q.o.join('. '));
  if (q.kind === 'order') return clean(q.a[0] + q.end);
  if (q.type === 'error' || q.type === 'cloze' || q.type === 'reading' || q.type === 'listening') return null;
  const ans = q.kind === 'input' ? q.a[0] : q.o[q.right];
  if (!/_{3,}/.test(q.q)) return q.type === 'synant' ? clean(`${q.q.match(/\*(.+?)\*/)?.[1] || ''}. ${ans}`) : clean(ans);
  const bits = ans.split(/ [–…] /); let i = 0;
  return clean(q.q.replace(/_{3,}/g, () => bits[Math.min(i++, bits.length - 1)]).replace(/\([A-Z]+\)/g, '').replace(/(^|[–-] ?)“?[A-Z][a-z]+: ?/g, ' ').replace(/ [–-] /g, ' '));
}

// Phần tiếng Anh trong câu đúng ở mục "Cái nào đúng?". null: câu có tiếng Việt, không đọc.
export function trapLine(right) {
  const en = right.replace(/\(.*?\)/g, '').split(/\s*→\s*/).pop().replace(/…/g, '').replace(/[A-Z]{2,}/g, (x) => x.toLowerCase()).trim();
  return /^[\x20-\x7e’‘“”–]+$/.test(en) ? en : null;
}

// ── Thống kê suy ra từ nhật ký trả lời ──
export function skillStats() {
  const by = {};
  for (const [id, ok] of db.log) { const q = Q.get(id); if (q) (by[q.skill] ??= []).push(ok); }
  return Object.entries(by).filter(([k]) => SKILLS[k]).map(([skill, all]) => {
    const recent = all.slice(-20);
    return { skill, total: all.length, wrong: all.filter((x) => !x).length, rate: recent.reduce((s, x) => s + x, 0) / recent.length, recentWrong: recent.filter((x) => !x).length };
  });
}
export function weakSkills(n = 5) {
  return skillStats().filter((s) => s.recentWrong > 0 && s.rate < 0.9).sort((a, b) => b.recentWrong - a.recentWrong || a.rate - b.rate).slice(0, n);
}
export function unitStats() {
  const by = {};
  for (const [id, ok] of db.log) { const u = Q.get(id)?.unit; if (u) { (by[u] ??= [0, 0])[0] += ok; by[u][1]++; } }
  return by;
}
// Sổ lỗi sai: câu từng làm sai, còn trong lịch ôn cho tới khi nhớ lâu (khoảng cách từ 21 ngày).
export function wrongBook() {
  return Object.entries(db.cards).filter(([k, c]) => k.startsWith('q:') && c.i < 21 && Q.has(k.slice(2)))
    .map(([k, c]) => ({ id: k.slice(2), wrong: c.l, due: isDue(k), left: memory(c) })).sort((x, y) => x.left - y.left || y.wrong - x.wrong);
}
export function practiceFor(skill) {
  const missed = new Set(wrongBook().filter((r) => Q.get(r.id).skill === skill).map((r) => r.id));
  if (skill === 'reading' || skill === 'listening') {
    const set = shuffle(SETS.filter((s) => s.skill === skill))[0];
    return set.list;
  }
  const own = PRACTICE[skill] || [];
  const old = [...missed].map(get).filter((q) => !own.includes(q) && !q.ctx?.passage && !q.ctx?.script).slice(0, 4);
  return shuffle([...own, ...old]).slice(0, 10);
}
