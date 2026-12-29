import { h, put, fill, icon, shuffle } from './ui.js';
import { db } from './store.js';
import { SKILLS, get, practiceFor, wrongBook, skillStats, sessionParts, isRight, trapLine } from './bank.js';
import { SKILL_PICS } from '../data/pics.js';
import { scene, px } from './pix.js';
import { speaker } from './question.js';
import { play, askItem, when } from './mission.js';
import { dueKeys, forecast } from './srs.js';
import { sfx, sound } from './sfx.js';
import * as speech from './speech.js';

export function hub(main) {
  const stats = Object.fromEntries(skillStats().map((s) => [s.skill, s])), wrongs = wrongBook(), due = dueKeys().length, soon = forecast(7).findIndex((n, i) => i > 0 && n);
  const groups = {}; for (const [k, s] of Object.entries(SKILLS)) (groups[s.group] ??= []).push([k, s]);
  put(main, h('header', { class: 'head' }, h('h1', {}, 'Ôn tập'), h('p', {}, 'Nhớ lại trước, xem đáp án sau. Web tự hẹn ngày gặp lại từng thẻ.')),
    h('div', { class: 'duo' },
      h('a', { class: 'gate', href: '#/nhiem-vu' }, px('⭐'), h('span', { class: 'grow' }, h('b', {}, 'Nhiệm vụ hôm nay'), h('span', {}, due ? `${due} thẻ đến hạn` : soon > 0 ? `Không có thẻ đến hạn, thẻ kế tiếp ${when(soon)}` : 'Học vài từ mới để bắt đầu')), icon('next')),
      h('a', { class: 'gate red', href: '#/luyen/loi-sai' }, px('🩹'), h('span', { class: 'grow' }, h('b', {}, 'Sổ lỗi sai'), h('span', {}, wrongs.length ? `${wrongs.length} câu, ${wrongs.filter((r) => r.due).length} câu đến hạn` : 'Câu làm sai sẽ tự vào đây')), icon('next'))),
    Object.entries(groups).map(([g, list]) => h('section', {}, h('h2', {}, g), h('div', { class: 'shelf' }, list.map(([k, s]) => h('a', { class: 'book', href: `#/on-tap/${k}` },
      scene(SKILL_PICS[k][0], { unit: s.unit || 3, cls: 'mini' }), h('b', {}, s.name), h('small', {}, stats[k] ? `đúng ${Math.round(stats[k].rate * 100)}%` : 'chưa làm'), stats[k] && h('span', { class: 'gauge', 'aria-hidden': 'true' }, h('i', { style: `width:${stats[k].rate * 100}%` }))))))));
}

export function skill(main, key) {
  const s = SKILLS[key]; if (!s) { location.hash = '#/on-tap'; return; }
  const [pics, line] = SKILL_PICS[key];
  // Phần in đậm trong quy tắc bị che, bấm để lật: nhớ lại trước rồi mới xem.
  const rules = h('ul', { class: 'rules' }, s.rules.map((r) => h('li', { html: r.replace(/<b>(.*?)<\/b>/g, '<button type="button" class="veil" data-mute aria-label="Bấm để xem"><span>$1</span></button>') })));
  const lift = (b) => { b.classList.add('up'); b.removeAttribute('aria-label'); };
  rules.addEventListener('click', (e) => { const b = e.target.closest('.veil'); if (b && !b.classList.contains('up')) { sfx('flip'); lift(b); } });
  const traps = s.traps.map(([wrong, right]) => {
    const box = h('div', { class: 'trap' });
    const btns = shuffle([wrong, right]).map((t) => h('button', { class: 'opt', type: 'button', 'data-mute': true, onclick: () => {
      const ok = t === right; sfx(ok ? 'coin' : 'no'); btns.forEach((b) => { b.disabled = true; const good = b.dataset.t === right; if (good) { b.classList.add('right'); b.append(icon('check', 'Câu đúng')); } else if (b.dataset.t === t) { b.classList.add('wrong'); b.append(icon('cross', 'Câu sai')); } });
      const en = trapLine(right); if (en) { put(box, h('div', { class: 'aloud' }, speaker(en, 'Nghe câu đúng'), h('span', { lang: 'en' }, en))); if (sound.on) speech.read(en); }
    }, 'data-t': t }, h('span', {}, t)));
    put(box, btns); return box;
  });
  put(main, h('a', { class: 'back', href: '#/on-tap' }, icon('back'), 'Ôn tập'), h('header', { class: 'head' }, h('h1', {}, s.name), s.unit > 0 && h('p', {}, `Unit ${s.unit}`)),
    h('section', { class: 'poster' }, scene(pics, { unit: s.unit || 3, cls: 'wide' }), h('p', { class: 'aloud' }, speaker(line, 'Nghe câu mẫu'), h('span', { lang: 'en' }, line))),
    h('section', {}, h('div', { class: 'row between wrap' }, h('h2', {}, 'Thử nhớ lại'), rules.querySelector('.veil') && h('button', { class: 'linky', type: 'button', onclick: () => rules.querySelectorAll('.veil').forEach(lift) }, 'Lật hết')), h('p', { class: 'muted' }, rules.querySelector('.veil') ? 'Đoán phần bị che trước, rồi bấm để kiểm tra.' : 'Đọc, che lại rồi tự nói ra.'), rules),
    traps.length > 0 && h('section', {}, h('h2', {}, 'Cái nào đúng?'), h('p', { class: 'muted' }, 'Mỗi cặp có một câu là bẫy hay gặp.'), traps),
    h('a', { class: 'btn huge', href: `#/luyen/${key}` }, 'Vào luyện tập'));
}

export function run(main, key) {
  let list, title, back = '#/on-tap', clean;
  if (key === 'loi-sai') { const all = wrongBook(), due = all.filter((r) => r.due); list = shuffle((due.length ? due : all).slice(0, 12)).map((r) => get(r.id)); title = 'Sổ lỗi sai'; }
  else if (key.startsWith('bai-')) {
    const a = db.attempts.find((x) => x.id === key.slice(4)); title = 'Làm lại câu sai'; back = `#/ket-qua/${key.slice(4)}`;
    list = a ? sessionParts(a.parts).flatMap((p) => p.list).filter((q) => !isRight(q, a.answers[q.id])) : [];
  } else if (SKILLS[key]) { list = practiceFor(key); title = SKILLS[key].name; back = `#/on-tap/${key}`; }
  if (!list?.length) { put(main, h('a', { class: 'back', href: '#/on-tap' }, icon('back'), 'Ôn tập'), h('section', { class: 'brief' }, px('✨', 'boss-pic'), h('h1', {}, 'Sổ đang trống'), h('p', {}, 'Không còn câu nào cần làm lại. Thử một đề mới xem sao.'), h('a', { class: 'btn', href: '#/de' }, 'Chọn đề'))); return; }
  clean = play(main, { title, back, items: list.map(askItem), again: () => { clean?.(); fill(main); clean = run(main, key); } });
  return () => clean?.();
}
