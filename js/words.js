import { UNITS } from '../data/vocab.js';
import { PICS } from '../data/pics.js';
import { db } from './store.js';
import { stars, isDue } from './srs.js';
import { speaker } from './question.js';
import { scene } from './pix.js';
import { h } from './ui.js';

export { UNITS };
export const PER_STAGE = 10;
export const NEW_PER_RUN = 5; // nhiệm vụ còn có thẻ đến hạn nên chỉ thêm ít từ mới mỗi lượt
export const STAGES = Math.ceil(Math.max(...UNITS.map((u) => u.words.length)) / PER_STAGE); // số chặng mỗi Unit
export const WORDS = UNITS.flatMap((u) => u.words.map(([en, pos, ipa, vi, ex], i) => ({ en, pos, ipa, vi, ex, unit: u.unit, stage: Math.floor(i / PER_STAGE) + 1, key: `w:${en}`, pics: PICS[en] || '📖' })));
const byKey = new Map(WORDS.map((w) => [w.key, w]));
export const wordOf = (key) => byKey.get(key);
export const known = (w) => !!db.cards[w.key];
export const form = (w) => w.ex.match(/\*([^*]+)\*/)[1];       // dạng của từ trong câu ví dụ
export const sentence = (w) => w.ex.replace(/\*/g, '');
export const stageWords = (u, s) => WORDS.filter((w) => w.unit === u && w.stage === s);
export const unitWords = (u) => WORDS.filter((w) => w.unit === u);

export function stageState(u, s) {
  const list = stageWords(u, s), got = list.filter(known);
  return { met: got.length, total: list.length, due: got.filter((w) => isDue(w.key)).length, stars: got.length === list.length ? Math.min(...list.map((w) => stars(w.key))) : 0 };
}
// Chặng học dở thì chỉ học tiếp từ còn lại và từ đến hạn; học hết rồi thì ôn cả chặng.
export function stagePlan(u, s) {
  const list = stageWords(u, s), left = list.filter((w) => !known(w));
  return { left: left.length, total: list.length, words: left.length ? list.filter((w) => !known(w) || isDue(w.key)) : list };
}
export const stageLabel = ({ left, total }) => (!left ? `Ôn lại ${total} từ này` : left === total ? `Học ${total} từ này` : `Học tiếp ${left} từ còn lại`);
// Chặng đầu tiên còn từ chưa gặp.
export const nextStage = () => { const w = WORDS.find((x) => !known(x)); return w && { unit: w.unit, stage: w.stage }; };

export const pic = (w, o = {}) => scene(w.pics, { unit: w.unit, ...o });
export const starRow = (n, of = 3) => h('span', { class: 'stars', role: 'img', 'aria-label': `${n} trên ${of} sao` }, Array.from({ length: of }, (_, i) => h('i', { class: i < n ? 'on' : '' })));
export const wordCard = (w) => h('div', { class: 'word-card' }, pic(w), h('div', { class: 'word-info' },
  h('p', { class: 'word-en', lang: 'en' }, w.en, speaker(w.en)), h('p', { class: 'ipa' }, `/${w.ipa}/ `, h('i', {}, w.pos)), h('p', { class: 'word-vi' }, w.vi),
  h('p', { class: 'word-ex', lang: 'en' }, h('span', { html: w.ex.replace(/\*([^*]+)\*/g, '<b class="key">$1</b>') }), speaker(sentence(w), 'Nghe câu ví dụ'))));
