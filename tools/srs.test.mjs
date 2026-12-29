// node --test tools/
import test from 'node:test';
import assert from 'node:assert/strict';

const mem = {};
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } };
globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
let clock = new Date(2026, 11, 30, 20, 0).getTime();
Date.now = () => clock;
const { db } = await import('../js/store.js');
db.moved = false; db.vocab = { crop: 2 }; db.log = [['de-01-3', 0, 1], ['de-01-4', 0, 1], ['de-01-4', 1, 2], ['de-01-4', 1, 3]];
const S = await import('../js/srs.js');
const at = (d, h = 20) => { clock = new Date(2026, 11, 30 + d, h, 0).getTime(); };

test('chuyển dữ liệu cũ thành thẻ', () => {
  assert.equal(db.cards['w:crop'].i, 3);
  assert.ok(S.isDue('q:de-01-3'), 'câu còn sai phải đến hạn ngay');
  assert.equal(db.cards['q:de-01-4'], undefined, 'câu đã đúng 2 lần liên tiếp thì thôi');
});
test('khoảng cách giãn dần 1, 3, 8, 20 ngày', () => {
  at(0); const seen = []; let day = 0;
  for (let k = 0; k < 4; k++) { at(day); seen.push(S.grade('w:a', 'good').i); day += seen.at(-1); }
  assert.deepEqual(seen, [1, 3, 8, 20]);
});
test('đến hạn từ 4 giờ sáng hôm sau, không phải đủ 24 giờ', () => {
  at(0, 23); S.grade('w:b', 'good');
  at(1, 3); assert.equal(S.isDue('w:b'), false);
  at(1, 5); assert.equal(S.isDue('w:b'), true);
});
test('quên thì quay về đầu và đến hạn ngay', () => {
  at(0); S.grade('w:c', 'good'); at(1); S.grade('w:c', 'good'); at(4); S.grade('w:c', 'again');
  assert.ok(S.isDue('w:c')); assert.equal(S.grade('w:c', 'good').i, 1); assert.equal(db.cards['w:c'].l, 1);
});
test('đúng hẹn thì còn nhớ khoảng 90%', () => {
  at(0); const c = S.grade('w:d', 'good');
  assert.ok(Math.abs(S.memory(c, clock + S.DAY) - 0.9) < 0.001);
});
test('ôn dồn trước hạn không làm giãn lịch', () => {
  at(0); S.grade('w:e', 'good'); const d = db.cards['w:e'].d;
  S.touchWord('e', true); assert.equal(db.cards['w:e'].d, d);
  S.touchWord('e', false); assert.ok(S.isDue('w:e'));
});
test('chuỗi ngày: học liền thì tăng, nghỉ một ngày thì về 1', () => {
  db.streak = { last: '', n: 0 };
  at(0); S.reward(10); S.reward(10); assert.equal(S.streak(), 1);
  at(1); S.reward(10); assert.equal(S.streak(), 2);
  at(2); assert.equal(S.streak(), 2, 'chưa học hôm nay nhưng chuỗi chưa đứt');
  at(3); assert.equal(S.streak(), 0); S.reward(10); assert.equal(S.streak(), 1);
});
test('dự báo 7 ngày đếm đúng thẻ quá hạn và sắp tới', () => {
  at(0); db.cards = {}; S.grade('w:x', 'again'); S.grade('w:y', 'good');
  assert.deepEqual(S.forecast(3), [1, 1, 0]);
});
