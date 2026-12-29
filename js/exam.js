import { h, put, fill, clock, num, day, ask, icon } from './ui.js';
import { db, save } from './store.js';
import { record, reward, dueKeys, DAY } from './srs.js';
import { sfx } from './sfx.js';
import { px, scene } from './pix.js';
import { starRow } from './words.js';
import { SKILL_PICS } from '../data/pics.js';
import { EXAMS, PARTS, SKILLS, examById, sessionParts, mixParts, isRight, isBlank, weakSkills } from './bank.js';
import { question, passage, player } from './question.js';
import { openSheet } from './spring.js';
import * as speech from './speech.js';

const go = (p) => { location.hash = p; };

export async function start(id) {
  if (db.session && !(await ask({ title: 'Bỏ bài đang làm?', body: `Bạn đang làm dở ${db.session.title}. Bắt đầu bài mới thì bài đó sẽ mất.`, ok: 'Bắt đầu bài mới', danger: true }))) return;
  const e = examById(id);
  db.session = {
    examId: e ? id : 'mix', title: e ? e.title : 'Đề trộn', answers: {}, left: (e?.minutes || 60) * 60, total: (e?.minutes || 60) * 60,
    parts: e ? e.parts.map((_, i) => [id, i]) : mixParts(), seed: Date.now().toString(36),
  };
  save(); sfx('win'); go('#/thi');
}

export const medal = (score) => (score == null ? 0 : score >= 9 ? 3 : score >= 7 ? 2 : score >= 5 ? 1 : 0);

// Phòng máy: mỗi đề là một máy arcade.
export function hall(main) {
  const s = db.session, weak = weakSkills(3), due = dueKeys('q:').length;
  const cab = (id, title, sub, pics, i) => {
    const tries = db.attempts.filter((a) => a.examId === id), top = tries.length ? Math.max(...tries.map((a) => a.score)) : null, last = tries.at(-1);
    const back = last && top < 9 && Date.now() - last.at > 3 * DAY;
    return h('button', { class: `cab c${i % 5}`, type: 'button', 'aria-label': `${title}. ${sub}. ${top == null ? 'Chưa chơi' : `Điểm cao nhất ${num(top)}`}`, onclick: () => start(id) },
      h('span', { class: 'marquee' }, title), h('span', { class: 'crt' }, scene(pics, { cls: 'bare' }), h('span', { class: 'hi' }, top == null ? h('em', {}, 'CHƯA CHƠI') : ['CAO NHẤT ', h('b', {}, num(top))]), starRow(medal(top))),
      h('span', { class: 'deckbar', 'aria-hidden': 'true' }, h('i', { class: 'stick' }), h('i', { class: 'b1' }), h('i', { class: 'b2' }), h('i', { class: 'b3' })),
      h('span', { class: 'foot' }, h('span', {}, sub), back && h('b', { class: 'flag' }, 'Đến lúc làm lại')));
  };
  put(main, h('header', { class: 'head' }, h('h1', {}, 'Phòng máy luyện đề'), h('p', {}, 'Mỗi máy là một đề 40 câu, 60 phút. Đáp án đổi chỗ mỗi lần chơi.')),
    s && h('section', { class: 'resume' }, h('div', { class: 'grow' }, h('b', {}, `Đang chơi dở: ${s.title}`), h('span', { class: 'muted' }, `Còn ${clock(s.left)}, đã làm ${Object.values(s.answers).filter((a) => a != null && a !== '' && !(Array.isArray(a) && !a.length)).length}/40 câu`)), h('a', { class: 'btn', href: '#/thi' }, 'Chơi tiếp')),
    h('div', { class: 'cabs' }, EXAMS.map((e, i) => cab(e.id, e.title, e.topic, e.pics || '📝 ✏️~', i)), cab('mix', 'Đề trộn', 'Mỗi phần lấy ngẫu nhiên từ các đề', '🎲@ ❓*', 4)),
    (weak.length > 0 || due > 0) && h('section', {}, h('h2', {}, 'Ôn trước khi chơi'), h('div', { class: 'shelf' },
      due > 0 && h('a', { class: 'book', href: '#/luyen/loi-sai' }, scene('🩹* 📝', { unit: 5, cls: 'mini' }), h('b', {}, 'Sổ lỗi sai'), h('small', {}, `${due} câu đến hạn`)),
      weak.map((w) => h('a', { class: 'book', href: `#/on-tap/${w.skill}` }, scene(SKILL_PICS[w.skill][0], { unit: SKILLS[w.skill].unit || 3, cls: 'mini' }), h('b', {}, SKILLS[w.skill].name), h('small', {}, `sai ${w.recentWrong} câu gần đây`))))));
}

export function exam(main) {
  const s = db.session;
  if (!s) { go('#/de'); return; }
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
      p.list.map((q) => { qs.push(q); return question(q, { n: qs.length, base, seed: s.seed, value: s.answers[q.id], showPrompt: !['pron', 'stress', 'order'].includes(q.type), onChange: (v) => { s.answers[q.id] = v; save(); refresh(); } }); })));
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
    db.attempts.push({ id, examId: s.examId, title: s.title, at: Date.now(), secs: s.total - s.left, parts: s.parts, seed: s.seed, answers: s.answers, correct, total: qs.length, score: Math.round(correct / qs.length * 1000) / 100 });
    db.session = null; reward(correct * 5); save(); sfx('win'); go(`#/ket-qua/${id}`);
  };
  count.onclick = () => {
    const box = h('div', { class: 'sheet-in' }); const sh = openSheet(box, 'Bảng câu hỏi');
    box.append(h('h2', {}, 'Bảng câu hỏi'), h('p', { class: 'muted' }, 'Ô đậm là câu đã làm.'), palette(() => sh.close())); refresh();
  };

  put(main, 
    h('div', { class: 'exam-bar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Thoát, bài được lưu lại', onclick: () => go('#/de') }, icon('back')),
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
  if (!a) { go('#/de'); return; }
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
        list.map(([q, k]) => question(q, { n: k, base, seed: a.seed, value: a.answers[q.id], reveal: true })));
    }).filter(Boolean));
    if (!review.childNodes.length) review.append(h('p', { class: 'empty' }, 'Không sai câu nào.'));
  };
  draw(wrong.length > 0);

  put(main, 
    h('section', { class: 'hiscore' },
      h('p', { class: 'tag' }, a.title), h('p', { class: 'big-score' }, h('span', {}, 'ĐIỂM'), h('strong', {}, num(a.score))), starRow(medal(a.score)),
      a.correct > 0 && !db.attempts.some((x) => x !== a && x.examId === a.examId && x.at < a.at && x.score >= a.score) && h('p', { class: 'record' }, 'Kỉ lục mới!'),
      h('p', { class: 'say' }, NOTE.find(([m]) => a.score >= m)[1]),
      h('p', { class: 'tally' }, h('span', { class: 'ok' }, `Đúng ${a.correct}`), h('span', { class: 'no' }, `Sai ${wrong.length - blank.length}`), h('span', {}, `Bỏ trống ${blank.length}`)),
      h('p', { class: 'muted' }, `${day(a.at)}, làm trong ${clock(a.secs)}.`, wrong.length > blank.length && ' Các câu sai đã vào lịch ôn và sẽ tự quay lại.')),
    h('div', { class: 'row wrap' },
      wrong.length > 0 && h('a', { class: 'btn', href: `#/luyen/bai-${a.id}` }, `Làm lại ${wrong.length} câu chưa đúng`),
      h('button', { class: 'btn quiet', onclick: () => start(a.examId) }, 'Làm lại cả đề'),
      h('a', { class: 'btn quiet', href: '#/de' }, 'Chọn đề khác')),
    h('section', {}, h('h2', {}, 'Lỗi sai chính'),
      errs.length ? h('ol', { class: 'errs' }, errs.slice(0, 5).map(([k, r]) => {
        const sk = SKILLS[k], t = sk.traps[0];
        return h('li', {}, scene(SKILL_PICS[k][0], { unit: sk.unit || 3, cls: 'mini' }), h('div', { class: 'row between' }, h('h3', {}, sk.name), h('span', { class: 'muted' }, `sai ${r.wrong}/${r.total} câu`)),
          h('p', { html: sk.rules[0] }),
          t && h('p', { class: 'fix' }, h('s', {}, t[0]), h('span', {}, t[1])),
          h('div', { class: 'row' }, h('a', { class: 'btn small', href: `#/luyen/${k}` }, 'Luyện phần này'), h('a', { href: `#/on-tap/${k}` }, 'Xem quy tắc')));
      })) : h('p', { class: 'empty' }, blank.length === all.length ? 'Bạn chưa làm câu nào nên chưa có gì để phân tích.' : blank.length ? `Các câu đã làm đều đúng. Bạn còn bỏ trống ${blank.length} câu.` : 'Không có lỗi nào. Thử một đề khác xem sao.')),
    h('section', {}, h('div', { class: 'row between wrap' }, h('h2', {}, 'Chữa đề'), tabs), review));
  return () => speech.stop();
}
