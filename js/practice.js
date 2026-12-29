import { h, put, fill, icon, shuffle } from './ui.js';
import { db, save, record } from './store.js';
import { SKILLS, PARTS, get, practiceFor, wrongBook, skillStats, sessionParts, isRight, isBlank } from './bank.js';
import { question, passage, player } from './question.js';
import * as speech from './speech.js';

export function hub(main) {
  const stats = Object.fromEntries(skillStats().map((s) => [s.skill, s]));
  const wrongs = wrongBook().length;
  const groups = {};
  for (const [k, s] of Object.entries(SKILLS)) (groups[s.group] ??= []).push([k, s]);
  put(main, 
    h('header', { class: 'head' }, h('h1', {}, 'Ôn tập'), h('p', {}, 'Xem quy tắc, bẫy hay gặp, rồi làm bài luyện ngắn.')),
    h('section', { class: 'resume' }, h('div', { class: 'grow' }, h('b', {}, 'Sổ lỗi sai'),
      h('span', { class: 'muted' }, wrongs ? `${wrongs} câu bạn từng làm sai. Làm đúng 2 lần liên tiếp thì câu đó ra khỏi sổ.` : 'Chưa có câu nào. Những câu bạn làm sai sẽ tự vào đây.')),
      wrongs > 0 && h('a', { class: 'btn', href: '#/luyen/loi-sai' }, 'Làm lại')),
    Object.entries(groups).map(([g, list]) => h('section', {}, h('h2', {}, g),
      h('ul', { class: 'list' }, list.map(([k, s]) => h('li', {}, h('a', { class: 'line', href: `#/on-tap/${k}` },
        h('span', { class: 'grow' }, h('b', {}, s.name), s.unit > 0 && h('span', { class: 'muted' }, `Unit ${s.unit}`)),
        h('span', { class: 'muted' }, stats[k] ? `đúng ${Math.round(stats[k].rate * 100)}%` : 'chưa làm'), icon('next')))))))
  );
}

export function skill(main, key) {
  const s = SKILLS[key];
  if (!s) { location.hash = '#/on-tap'; return; }
  put(main, 
    h('a', { class: 'back', href: '#/on-tap' }, icon('back'), 'Ôn tập'),
    h('header', { class: 'head' }, h('h1', {}, s.name), s.unit > 0 && h('p', {}, `Unit ${s.unit}`)),
    h('section', {}, h('h2', {}, 'Cần nhớ'), h('ul', { class: 'rules' }, s.rules.map((r) => h('li', { html: r })))),
    h('section', {}, h('h2', {}, 'Hay sai'), s.traps.map(([a, b]) => h('p', { class: 'trap' }, h('s', {}, a), h('span', {}, b)))),
    h('a', { class: 'btn big', href: `#/luyen/${key}` }, 'Làm bài luyện'));
}

export function run(main, key) {
  let list, title, back = '#/on-tap';
  if (key === 'loi-sai') { list = shuffle(wrongBook().slice(0, 20)).slice(0, 10).map((r) => get(r.id)); title = 'Sổ lỗi sai'; }
  else if (key.startsWith('bai-')) {
    const a = db.attempts.find((x) => x.id === key.slice(4));
    list = a ? sessionParts(a.parts).flatMap((p) => p.list).filter((q) => !isRight(q, a.answers[q.id])) : [];
    title = 'Làm lại câu sai'; back = `#/ket-qua/${key.slice(4)}`;
  } else if (SKILLS[key]) { list = practiceFor(key); title = SKILLS[key].name; back = `#/on-tap/${key}`; }
  if (!list?.length) {
    put(main, h('a', { class: 'back', href: '#/on-tap' }, icon('back'), 'Ôn tập'), h('p', { class: 'empty' }, 'Không còn câu nào cần làm lại.'));
    return;
  }
  let i = 0, right = 0, val;
  const missed = [];
  const stage = h('div', { class: 'stage' });
  const bar = h('div', { class: 'progress', role: 'progressbar', 'aria-label': 'Tiến độ', 'aria-valuemin': 0, 'aria-valuemax': list.length }, h('i'));
  put(main, h('div', { class: 'row between' }, h('a', { class: 'back', href: back }, icon('back'), title), h('span', { class: 'muted', id: 'at' })), bar, stage);

  const show = () => {
    speech.stop(); val = undefined;
    const q = list[i], local = 0;
    main.querySelector('#at').textContent = `${i + 1}/${list.length}`;
    bar.setAttribute('aria-valuenow', i); bar.firstChild.style.transform = `scaleX(${i / list.length})`;
    const check = h('button', { class: 'btn big', type: 'button', disabled: true, onclick: () => reveal() }, 'Kiểm tra');
    const holder = h('div', {}, question(q, { value: val, base: local, onChange: (v) => { val = v; check.disabled = isBlank(q, v) || (q.kind === 'order' && v.length < q.words.length); } }));
    const foot = h('div', { class: 'row' }, check);
    const reveal = () => {
      const ok = isRight(q, val); if (ok) right++; else missed.push(q);
      record(q.id, ok); save();
      fill(holder, question(q, { value: val, base: local, reveal: true }));
      const nx = h('button', { class: 'btn big', type: 'button', onclick: () => { i++; i < list.length ? show() : done(); } }, i + 1 < list.length ? 'Câu tiếp' : 'Xem kết quả');
      fill(foot, nx); nx.focus({ preventScroll: true }); nx.scrollIntoView({ block: 'nearest' });
    };
    holder.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input') && !check.disabled) { e.preventDefault(); reveal(); } });
    fill(stage, h('p', { class: 'muted' }, PARTS[q.type][0]), q.ctx?.script ? player(q.ctx.script) : '', q.ctx?.passage ? passage(q.ctx, 0) : '', holder, foot);
  };
  const done = () => {
    main.querySelector('#at').textContent = ''; bar.firstChild.style.transform = 'scaleX(1)'; bar.setAttribute('aria-valuenow', list.length);
    fill(stage, h('div', { class: 'finish' }, h('h1', {}, `Đúng ${right}/${list.length} câu`),
      h('p', {}, right === list.length ? 'Không sai câu nào. Bạn nắm chắc phần này rồi.' : `${missed.length} câu sai đã vào sổ lỗi sai để làm lại sau.`),
      h('div', { class: 'row wrap center' }, h('button', { class: 'btn', onclick: () => { main.replaceChildren(); run(main, key); } }, 'Luyện tiếp'), h('a', { class: 'btn quiet', href: back }, 'Xong'))));
  };
  show();
  return () => speech.stop();
}
