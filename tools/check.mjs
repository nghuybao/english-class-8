// Kiểm tra dữ liệu đề: node tools/check.mjs
import fs from 'fs';
import { EXAMS } from '../data/exams/index.js';
import { SKILLS } from '../data/skills.js';
import { EXTRA } from '../data/extra-sets.js';
import { UNITS } from '../data/vocab.js';
import { PICS, SKILL_PICS } from '../data/pics.js';
import { CLIPS } from '../data/clips.js';
import { voiceLines } from './voice/lines.mjs';

const bad = [];
const SHAPE = ['listening', 'pron', 'stress', 'grammar', 'synant', 'comm', 'error', 'wordform', 'cloze', 'reading', 'rewrite', 'order'];
const norm = (s) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[.,?!]/g, '').replace(/\s+/g, ' ').trim();
const sorted = (s) => norm(s).split(' ').sort().join(' ');

function check(q, type, where, passage) {
  const say = (m) => bad.push(`${where}: ${m}`);
  if (!q.ex?.trim()) say('thiếu lời giải (ex)');
  if (/đáp án [A-D]\b/.test(q.ex || '')) say('lời giải nhắc chữ cái A–D, nhưng web xáo thứ tự đáp án');
  if (type === 'error') {
    const n = (q.q.match(/\[[^\]]+\]/g) || []).length;
    if (n !== 4) say(`cần 4 phần gạch chân [..], đang có ${n}`);
    if (!(q.wrong >= 0 && q.wrong < 4)) say('wrong phải từ 0 đến 3');
  } else if (type === 'order') {
    for (const a of q.a) if (sorted(a) !== sorted(q.words.join(' '))) say(`câu đáp án không khớp các từ đã cho: ${a}`);
  } else if (q.o) {
    if (q.o.length !== 4) say(`cần 4 lựa chọn, đang có ${q.o.length}`);
    if (new Set(q.o.map((x) => x.trim())).size !== q.o.length) say('có lựa chọn trùng nhau');
    if (type === 'pron' && !q.o.every((x) => /\[.+\]/.test(x))) say('thiếu phần gạch chân [..]');
  } else if (!q.a?.length) say('thiếu đáp án');
  if (type === 'cloze' && !passage.includes(q.q.match(/\{\d\}/)?.[0] ?? '!!')) say('không thấy chỗ trống tương ứng trong đoạn văn');
}

const ids = new Set();
for (const e of EXAMS) {
  if (ids.has(e.id)) bad.push(`${e.id}: trùng id`); ids.add(e.id);
  const total = e.parts.reduce((s, p) => s + p.qs.length, 0);
  if (total !== 40) bad.push(`${e.id}: có ${total} câu, cần 40`);
  if (e.parts.map((p) => p.type).join() !== SHAPE.join()) bad.push(`${e.id}: thứ tự phần khác mẫu (Đề trộn cần các đề cùng cấu trúc)`);
  let n = 0;
  for (const p of e.parts) for (const q of p.qs) {
    const w = `${e.id} câu ${++n}`;
    if (!SKILLS[q.skill]) bad.push(`${w}: skill "${q.skill}" không tồn tại`);
    if (!(q.unit >= 1 && q.unit <= 6)) bad.push(`${w}: unit sai`);
    check(q, p.type, w, p.passage);
  }
}
for (const [k, s] of Object.entries(SKILLS)) s.practice.forEach((p, i) => check(Array.isArray(p) ? { q: p[0], o: p[1], ex: p[2] } : p, k, `luyện ${k} ${i + 1}`));
EXTRA.forEach((s, i) => s.qs.forEach((q, j) => check(q, s.type, `bài thêm ${i + 1}.${j + 1}`)));
const seen = new Set(), meanings = new Map();
for (const u of UNITS) for (const w of u.words) {
  if (w.length !== 5 || w.some((x) => !x)) bad.push(`từ ${w[0]}: thiếu cột`);
  if (seen.has(w[0])) bad.push(`từ ${w[0]}: trùng`); seen.add(w[0]);
  if (meanings.has(w[3])) bad.push(`từ ${w[0]}: trùng nghĩa với ${meanings.get(w[3])}, trò Ghép đôi sẽ nhập nhằng`); meanings.set(w[3], w[0]);
  if (!/\*[^*]+\*/.test(w[4])) bad.push(`từ ${w[0]}: câu ví dụ thiếu *từ*`);
}
for (const w of seen) if (!PICS[w]) bad.push(`từ ${w}: chưa có hình trong data/pics.js`);
for (const w of Object.keys(PICS)) if (!seen.has(w)) bad.push(`hình "${w}": không có từ tương ứng trong data/vocab.js`);
for (const k of Object.keys(SKILLS)) if (!SKILL_PICS[k]?.[1]) bad.push(`kĩ năng ${k}: thiếu hình hoặc câu mẫu trong data/pics.js`);
if (UNITS.some((u) => u.words.length !== 20)) bad.push('mỗi Unit cần đúng 20 từ (2 chặng, mỗi chặng 10 từ)');
const files = new Set(fs.readdirSync(new URL('../audio/', import.meta.url)).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4))), listed = new Set(CLIPS.split(' ')), lines = voiceLines();
const mute = lines.filter((l) => !files.has(l.id) || !listed.has(l.id)), used = new Set(lines.map((l) => l.id)), spare = [...files].filter((f) => !used.has(f));
if (mute.length) bad.push(`${mute.length} từ/câu chưa có giọng đọc, chạy tools/voice/make.mjs. Ví dụ: ${mute.slice(0, 3).map((l) => l.text).join(' | ')}`);
if (spare.length) bad.push(`${spare.length} file trong audio/ không còn dùng, chạy tools/voice/make.mjs để dọn`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`Ổn: ${EXAMS.length} đề, ${EXAMS.length * 40} câu, ${Object.values(SKILLS).reduce((s, x) => s + x.practice.length, 0) + EXTRA.reduce((s, x) => s + x.qs.length, 0)} câu luyện thêm, ${seen.size} từ, ${lines.length} đoạn có giọng đọc.`);
