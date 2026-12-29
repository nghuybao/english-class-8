import { h, put } from './ui.js';
import { px } from './pix.js';
import { db } from './store.js';
import { dueKeys, freshLeft } from './srs.js';
import { EXAMS } from './bank.js';
import { WORDS, known, NEW_PER_RUN } from './words.js';
import { sfx } from './sfx.js';

export function hub(main) {
  const due = dueKeys().length, met = WORDS.filter(known).length, fresh = Math.min(NEW_PER_RUN, freshLeft(), WORDS.length - met);
  const done = new Set(db.attempts.map((a) => a.examId)).size;
  const task = due ? `${due} thẻ đến hạn` : fresh ? `${fresh} từ mới` : 'Xong hôm nay';
  const PLACES = {
    exam: ['#/de', 'Luyện đề', '🕹️', `${Math.min(done, EXAMS.length)}/${EXAMS.length} đề`], review: ['#/on-tap', 'Ôn tập', '📖', '18 chủ điểm'], vocab: ['#/tu-vung', 'Từ vựng', '🧩', `${met}/${WORDS.length} từ`],
    stats: ['#/thong-ke', 'Thành tích', '🏆', 'Điểm, lỗi sai'], quest: ['#/nhiem-vu', 'Nhiệm vụ', '⭐', task],
  };
  let world, gone = false;
  const labels = Object.fromEntries(Object.entries(PLACES).map(([id, [href, name, pic, sub]]) => [id, h('a', {
    class: 'bubble', href, onclick: (e) => { if (!world || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); sfx('jump'); world.enter(id); }, onfocus: () => world?.hot(id), onblur: () => world?.hot(null),
  }, px(pic), h('span', {}, h('b', {}, name), h('small', {}, sub)))]));
  const load = h('p', { class: 'loading', role: 'status' }, 'Đang dựng đảo…');
  const host = h('div', { class: 'island' }, load, h('nav', { class: 'places', 'aria-label': 'Các khu trên đảo' }, ['quest', 'exam', 'review', 'vocab', 'stats'].map((id) => labels[id])));
  put(main, h('header', { class: 'title' }, h('h1', {}, 'Đảo Tiếng Anh 8')), host,
    h('a', { class: 'btn huge coin', href: '#/nhiem-vu' }, px('🪙') || px('⭐'), due || fresh ? `Vào nhiệm vụ: ${task}` : 'Xem lịch ôn'));
  import('./world.js').then((m) => { if (!gone) return m.createWorld(host, { labels, due, onEnter: (id) => { location.hash = PLACES[id][0]; } }); })
    .then((w) => { if (gone) return w?.dispose(); world = w; if (w) { load.remove(); host.classList.add('live'); } })
    .catch(() => { load.remove(); host.classList.add('flat'); }); // không có WebGL hoặc mất mạng: dùng các ô bấm phẳng
  return () => { gone = true; world?.dispose(); };
}
