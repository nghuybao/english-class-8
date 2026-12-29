import { h, put, fill, clock, num, day, ask, icon } from './ui.js';
import { db, save, record } from './store.js';
import { EXAMS, PARTS, SKILLS, examById, sessionParts, mixParts, isRight, isBlank, weakSkills, wrongBook } from './bank.js';
import { question, passage, player } from './question.js';
import { openSheet } from './spring.js';
import * as speech from './speech.js';

const go = (p) => { location.hash = p; };

export async function start(id) {
  if (db.session && !(await ask({ title: 'Bỏ bài đang làm?', body: `Bạn đang làm dở ${db.session.title}. Bắt đầu bài mới thì bài đó sẽ mất.`, ok: 'Bắt đầu bài mới', danger: true }))) return;
  const e = examById(id);
  db.session = {
    examId: e ? id : 'mix', title: e ? e.title : 'Đề trộn', answers: {}, left: (e?.minutes || 60) * 60, total: (e?.minutes || 60) * 60,
    parts: e ? e.parts.map((_, i) => [id, i]) : mixParts(),
  };
  save(); go('#/thi');
}

export function home(main) {
  const s = db.session;
  const weak = weakSkills(3);
  const wrongs = wrongBook().length;
  const best = (id) => { const l = db.attempts.filter((a) => a.examId === id); return l.length ? Math.max(...l.map((a) => a.score)) : null; };
  const row = (id, title, sub) => {
    const b = best(id);
    return h('li', {}, h('button', { class: 'line', onclick: () => start(id) },
      h('span', { class: 'grow' }, h('b', {}, title), h('span', { class: 'muted' }, sub)),
      b != null ? h('span', { class: 'mark', title: 'Điểm cao nhất' }, num(b)) : h('span', { class: 'muted' }, 'Chưa làm'), icon('next')));
  };
  put(main, 
    h('header', { class: 'head' }, h('h1', {}, 'Luyện đề Tiếng Anh 8'),
      h('p', {}, 'Cuối học kì 1, sách Global Success, Unit 1 đến 6. Mỗi đề 40 câu, 60 phút.')),
    s && h('section', { class: 'resume' },
      h('div', { class: 'grow' }, h('b', {}, `Đang làm dở: ${s.title}`), h('span', { class: 'muted' }, `Còn ${clock(s.left)}, đã làm ${Object.values(s.answers).filter((a) => a != null && a !== '' && !(Array.isArray(a) && !a.length)).length}/40 câu`)),
      h('a', { class: 'btn', href: '#/thi' }, 'Làm tiếp')),
    h('div', { class: 'cols' },
      h('section', {}, h('h2', {}, 'Chọn đề'),
        h('ul', { class: 'list' }, EXAMS.map((e) => row(e.id, e.title, e.topic)),
          row('mix', 'Đề trộn', 'Mỗi phần lấy ngẫu nhiên từ các đề trên'))),
      h('aside', {}, h('h2', {}, 'Nên ôn hôm nay'),
        weak.length || wrongs ? h('ul', { class: 'list' },
          wrongs > 0 && h('li', {}, h('a', { class: 'line', href: '#/luyen/loi-sai' }, h('span', { class: 'grow' }, h('b', {}, 'Sổ lỗi sai'), h('span', { class: 'muted' }, `${wrongs} câu chờ làm lại`)), icon('next'))),
          weak.map((w) => h('li', {}, h('a', { class: 'line', href: `#/on-tap/${w.skill}` }, h('span', { class: 'grow' }, h('b', {}, SKILLS[w.skill].name), h('span', { class: 'muted' }, `Sai ${w.recentWrong} câu gần đây`)), icon('next')))))
          : h('p', { class: 'empty' }, 'Làm xong một đề, chỗ này sẽ chỉ ra phần bạn hay sai để ôn trước.'))));
}

export function exam(main) {
  const s = db.session;
  if (!s) { go('#/'); return; }
  document.body.classList.add('in-exam');
  const parts = sessionParts(s.parts);
  const qs = [];
  const paper = h('div', { class: 'paper' });
  const cells = [];
  const count = h('button', { class: 'btn quiet count', type: 'button' });
  const time = h('span', { class: 'time', role: 'timer' });

  const refresh = () => {
    const done = qs.filter((q) => !isBlank(q, s.answers[q.id])).length;
    count.textContent = `${done}/${qs.length} câu`;
    for (const { q, el } of cells) { const d = !isBlank(q, s.answers[q.id]); el.classList.toggle('done', d); el.setAttribute('aria-label', `Câu ${el.textContent}${d ? ', đã làm' : ', chưa làm'}`); }
  };
  parts.forEach((p, pi) => {
    const base = qs.length;
    const [name, guide] = PARTS[p.type];
    paper.append(h('section', { class: 'part' },
      h('header', {}, h('h2', {}, `Phần ${pi + 1}. ${name}`), h('p', { class: 'muted' }, guide)),
      p.script && player(p.script), p.passage && passage(p, base),
      p.list.map((q) => { qs.push(q); return question(q, { n: qs.length, base, value: s.answers[q.id], showPrompt: !['pron', 'stress', 'order'].includes(q.type), onChange: (v) => { s.answers[q.id] = v; save(); refresh(); } }); })));
  });

  const jump = (n) => { const el = document.getElementById(`cau-${n}`); el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 900); };
  const palette = (after) => h('div', { class: 'palette' }, qs.map((q, i) => { const el = h('button', { type: 'button', onclick: () => { after?.(); jump(i + 1); } }, `${i + 1}`); cells.push({ q, el }); return el; }));

  let over = false;
  const submit = async (force) => {
    if (over) return;
    const blank = qs.filter((q) => isBlank(q, s.answers[q.id])).length;
    if (!force && !(await ask({ title: 'Nộp bài?', body: blank ? `Còn ${blank} câu chưa làm. Nộp rồi thì không sửa được nữa.` : 'Bạn đã làm đủ các câu. Nộp rồi thì không sửa được nữa.', ok: 'Nộp bài', cancel: 'Làm tiếp' }))) return;
    if (over) return;
    over = true;
    let correct = 0;
    for (const q of qs) { const a = s.answers[q.id], ok = isRight(q, a); if (ok) correct++; if (!isBlank(q, a)) record(q.id, ok); }
    const id = Date.now().toString(36);
    db.attempts.push({ id, examId: s.examId, title: s.title, at: Date.now(), secs: s.total - s.left, parts: s.parts, answers: s.answers, correct, total: qs.length, score: Math.round(correct / qs.length * 1000) / 100 });
    db.session = null; save(); go(`#/ket-qua/${id}`);
  };
  count.onclick = () => {
    const box = h('div', { class: 'sheet-in' }); const sh = openSheet(box, 'Bảng câu hỏi');
    box.append(h('h2', {}, 'Bảng câu hỏi'), h('p', { class: 'muted' }, 'Ô đậm là câu đã làm.'), palette(() => sh.close())); refresh();
  };

  put(main, 
    h('div', { class: 'exam-bar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Thoát, bài được lưu lại', onclick: () => go('#/') }, icon('back')),
      h('span', { class: 'grow ellipsis' }, h('b', {}, s.title)), time, count,
      h('button', { class: 'btn', type: 'button', onclick: () => submit() }, 'Nộp bài')),
    h('div', { class: 'exam-cols' }, paper, h('aside', { class: 'side' }, h('h2', {}, 'Bảng câu hỏi'), palette(), h('p', { class: 'muted' }, 'Bài tự lưu, thoát ra vào lại vẫn còn.'))),
    h('div', { class: 'row center' }, h('button', { class: 'btn big', type: 'button', onclick: () => submit() }, 'Nộp bài')));
  refresh();

  let last = Date.now(), beat = 0;
  const tick = () => {
    const now = Date.now(); s.left = Math.max(0, s.left - (now - last) / 1000); last = now;
    time.textContent = clock(Math.ceil(s.left)); time.classList.toggle('low', s.left < 300);
    if (++beat % 5 === 0 && !over) save();
    if (s.left <= 0) { document.querySelector('dialog.ask')?.close(''); submit(true); }
  };
  tick(); const timer = setInterval(tick, 1000);
  return () => { clearInterval(timer); if (!over) save(); speech.stop(); document.body.classList.remove('in-exam'); document.querySelectorAll('.sheet,.scrim').forEach((x) => x.remove()); };
}

const NOTE = [[9, 'Bài làm rất tốt. Giữ vững phong độ nhé!'], [8, 'Giỏi! Xem lại vài câu sai là chắc điểm 9.'], [6.5, 'Khá. Nắm được bài, cần cẩn thận hơn.'], [5, 'Đạt. Ôn kĩ các phần sai bên dưới rồi làm lại.'], [0, 'Cần cố gắng thêm. Học lại quy tắc rồi thử lần nữa, em làm được.']];

export function result(main, id) {
  const a = db.attempts.find((x) => x.id === id);
  if (!a) { go('#/'); return; }
  const parts = sessionParts(a.parts), all = parts.flatMap((p) => p.list);
  const wrong = all.filter((q) => !isRight(q, a.answers[q.id])), blank = wrong.filter((q) => isBlank(q, a.answers[q.id]));
  const by = {};
  for (const q of all) { const r = (by[q.skill] ??= { wrong: 0, total: 0 }); r.total++; if (wrong.includes(q) && !blank.includes(q)) r.wrong++; }
  const errs = Object.entries(by).filter(([, r]) => r.wrong).sort((x, y) => y[1].wrong - x[1].wrong || y[1].wrong / y[1].total - x[1].wrong / x[1].total);

  const review = h('div', { class: 'paper' });
  const tabs = h('div', { class: 'seg', role: 'group', 'aria-label': 'Lọc câu hỏi' });
  const draw = (only) => {
    tabs.replaceChildren(...[[true, `Chưa đúng (${wrong.length})`], [false, `Tất cả (${all.length})`]].map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(v === only), onclick: () => draw(v) }, t)));
    let n = 0;
    fill(review, ...parts.map((p, pi) => {
      const base = n; const list = p.list.map((q) => [q, ++n]).filter(([q]) => !only || wrong.includes(q));
      if (!list.length) return '';
      return h('section', { class: 'part' }, h('header', {}, h('h3', {}, `Phần ${pi + 1}. ${PARTS[p.type][0]}`)),
        p.script && player(p.script, { transcript: true }), p.passage && passage(p, base),
        list.map(([q, k]) => question(q, { n: k, base, value: a.answers[q.id], reveal: true })));
    }).filter(Boolean));
    if (!review.childNodes.length) review.append(h('p', { class: 'empty' }, 'Không sai câu nào.'));
  };
  draw(wrong.length > 0);

  put(main, 
    h('section', { class: 'score-sheet' },
      h('p', { class: 'sheet-line' }, h('b', {}, a.title), h('span', {}, `${day(a.at)}, làm trong ${clock(a.secs)}`)),
      h('div', { class: 'score-box' },
        h('div', { class: 'cell' }, h('span', { class: 'cap' }, 'Điểm'),
          h('div', { class: 'score', html: '<svg viewBox="0 0 200 130" aria-hidden="true"><path pathLength="1" d="M150 18C105 2 38 14 20 52c-16 36 24 66 84 65 56-1 88-30 80-62-7-28-52-44-98-41"/></svg>' }, h('strong', {}, num(a.score)))),
        h('div', { class: 'cell' }, h('span', { class: 'cap' }, 'Lời phê'), h('p', { class: 'hand' }, NOTE.find(([m]) => a.score >= m)[1]))),
      h('p', { class: 'tally' }, h('span', {}, `Đúng ${a.correct}`), h('span', {}, `Sai ${wrong.length - blank.length}`), h('span', {}, `Bỏ trống ${blank.length}`))),
    h('div', { class: 'row wrap' },
      wrong.length > 0 && h('a', { class: 'btn', href: `#/luyen/bai-${a.id}` }, `Làm lại ${wrong.length} câu chưa đúng`),
      h('button', { class: 'btn quiet', onclick: () => start(a.examId) }, 'Làm lại cả đề'),
      h('a', { class: 'btn quiet', href: '#/' }, 'Chọn đề khác')),
    h('section', {}, h('h2', {}, 'Lỗi sai chính'),
      errs.length ? h('ol', { class: 'errs' }, errs.slice(0, 5).map(([k, r]) => {
        const sk = SKILLS[k], t = sk.traps[0];
        return h('li', {}, h('div', { class: 'row between' }, h('h3', {}, sk.name), h('span', { class: 'muted' }, `sai ${r.wrong}/${r.total} câu`)),
          h('p', { html: sk.rules[0] }),
          t && h('p', { class: 'trap' }, h('s', {}, t[0]), h('span', {}, t[1])),
          h('div', { class: 'row' }, h('a', { class: 'btn small', href: `#/luyen/${k}` }, 'Luyện phần này'), h('a', { href: `#/on-tap/${k}` }, 'Xem quy tắc')));
      })) : h('p', { class: 'empty' }, blank.length === all.length ? 'Bạn chưa làm câu nào nên chưa có gì để phân tích.' : blank.length ? `Các câu đã làm đều đúng. Bạn còn bỏ trống ${blank.length} câu.` : 'Không có lỗi nào. Thử một đề khác xem sao.')),
    h('section', {}, h('div', { class: 'row between wrap' }, h('h2', {}, 'Chữa đề'), tabs), review));
  return () => speech.stop();
}
