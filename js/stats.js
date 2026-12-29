import { h, put, num, day, ask, icon } from './ui.js';
import { db, wipe } from './store.js';
import { SKILLS, skillStats, unitStats, wrongBook, get, rightText } from './bank.js';
import { UNITS } from '../data/vocab.js';

const bar = (label, value, max, text, href) => h('li', {}, h(href ? 'a' : 'div', { class: 'bar-row', href },
  h('span', { class: 'bar-l' }, label), h('span', { class: 'bar-t' }, h('i', { style: `width:${Math.max(value / max * 100, value ? 2 : 0)}%` })), h('span', { class: 'bar-v' }, text)));

function trend(list) {
  const W = Math.min(880, document.documentElement.clientWidth - 64), H = 200, L = 30, R = 16, T = 14, B = 26;
  const x = (i) => L + (list.length === 1 ? 0.5 : i / (list.length - 1)) * (W - L - R), y = (v) => T + (1 - v / 10) * (H - T - B);
  const pts = list.map((a, i) => [x(i), y(a.score)]);
  const tip = h('div', { class: 'tip', hidden: true });
  const wrap = h('div', { class: 'chart' }, h('div', { html: `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Điểm các lần thi gần đây: ${list.map((a) => num(a.score)).join('; ')}">
    ${[0, 5, 10].map((v) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    <polyline points="${pts.map((p) => p.join()).join(' ')}"/>
    ${pts.map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="5" data-i="${i}"/>`).join('')}
    <text x="${pts.at(-1)[0]}" y="${pts.at(-1)[1] - 12 < 12 ? pts.at(-1)[1] + 22 : pts.at(-1)[1] - 12}" text-anchor="end" class="last">${num(list.at(-1).score)}</text></svg>` }), tip);
  const svg = wrap.querySelector('svg');
  const hover = (e) => {
    const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W;
    let i = 0; pts.forEach((p, k) => { if (Math.abs(p[0] - px) < Math.abs(pts[i][0] - px)) i = k; });
    svg.querySelectorAll('circle').forEach((c, k) => c.classList.toggle('on', k === i));
    tip.hidden = false; tip.replaceChildren(h('b', {}, num(list[i].score)), ` ${list[i].title}, ${day(list[i].at)}`);
    const left = pts[i][0] / W * r.width; tip.style.left = `${Math.min(Math.max(left, 80), r.width - 80)}px`; tip.style.top = `${pts[i][1] / H * r.height - 10}px`;
  };
  svg.addEventListener('pointermove', hover); svg.addEventListener('pointerdown', hover);
  svg.addEventListener('pointerleave', () => { tip.hidden = true; svg.querySelectorAll('circle').forEach((c) => c.classList.remove('on')); });
  return wrap;
}

export function stats(main) {
  const at = db.attempts, sk = skillStats();
  put(main, h('header', { class: 'head' }, h('h1', {}, 'Thống kê'), h('p', {}, 'Tính từ mọi đề và bài luyện bạn đã làm trên máy này.')));
  if (!db.log.length && !at.length) {
    put(main, h('p', { class: 'empty' }, 'Chưa có dữ liệu. Làm một đề, bạn sẽ thấy điểm qua từng lần thi và những lỗi hay gặp.'), h('a', { class: 'btn', href: '#/' }, 'Chọn đề'));
    return;
  }
  const ok = db.log.filter((l) => l[1]).length;
  const words = UNITS.reduce((s, u) => s + u.words.length, 0), known = Object.values(db.vocab).filter((v) => v >= 2).length;
  const freq = sk.filter((s) => s.wrong).sort((a, b) => b.wrong - a.wrong || a.rate - b.rate).slice(0, 8);
  const max = Math.max(1, ...freq.map((f) => f.wrong));
  const units = unitStats();
  const again = wrongBook().filter((r) => r.wrong >= 2).slice(0, 6);
  put(main, 
    h('dl', { class: 'tiles' }, [
      ['Đề đã làm', at.length], ['Điểm trung bình', at.length ? num(at.reduce((s, a) => s + a.score, 0) / at.length) : '–'],
      ['Tỉ lệ trả lời đúng', db.log.length ? `${Math.round(ok / db.log.length * 100)}%` : '–'], ['Từ đã thuộc', `${known}/${words}`],
    ].map(([t, v]) => h('div', {}, h('dt', {}, t), h('dd', {}, v)))),
    at.length > 1 && h('section', {}, h('h2', {}, 'Điểm qua các lần thi'), trend(at.slice(-15))),
    h('section', {}, h('h2', {}, 'Lỗi hay gặp'),
      freq.length ? [h('p', { class: 'muted' }, 'Số câu sai theo từng phần kiến thức. Chạm vào để ôn.'), h('ul', { class: 'bars' }, freq.map((f) => bar(SKILLS[f.skill].name, f.wrong, max, `${f.wrong} câu`, `#/on-tap/${f.skill}`)))] : h('p', { class: 'empty' }, 'Chưa sai câu nào.')),
    again.length > 0 && h('section', {}, h('h2', {}, 'Câu sai nhiều lần'),
      h('ul', { class: 'again' }, again.map((r) => { const q = get(r.id); return h('li', {}, h('span', {}, q.type === 'pron' || q.type === 'stress' ? q.o.join(' / ').replace(/[\[\]]/g, '') : q.kind === 'order' ? q.words.join(' / ') : q.q.replace(/[*[\]]/g, '')), h('b', {}, rightText(q).replace(/[\[\]]/g, '')), h('span', { class: 'muted' }, `sai ${r.wrong} lần`)); })),
      h('a', { class: 'btn', href: '#/luyen/loi-sai' }, 'Làm lại các câu này')),
    h('section', {}, h('h2', {}, 'Tỉ lệ đúng theo Unit'),
      h('ul', { class: 'bars' }, UNITS.map(({ unit, name }) => { const [a, b] = units[unit] || [0, 0]; return bar(`Unit ${unit}. ${name}`, b ? a / b : 0, 1, b ? `${Math.round(a / b * 100)}% (${a}/${b})` : 'chưa làm'); }))),
    at.length > 0 && h('section', {}, h('h2', {}, 'Các bài đã làm'),
      h('ul', { class: 'list' }, at.slice().reverse().slice(0, 20).map((a) => h('li', {}, h('a', { class: 'line', href: `#/ket-qua/${a.id}` },
        h('span', { class: 'grow' }, h('b', {}, a.title), h('span', { class: 'muted' }, `${day(a.at)}, đúng ${a.correct}/${a.total}`)), h('span', { class: 'mark' }, num(a.score)), icon('next')))))),
    h('button', { class: 'link-danger', onclick: async () => { if (await ask({ title: 'Xoá toàn bộ tiến độ?', body: 'Điểm, sổ lỗi sai và từ vựng đã học trên máy này sẽ mất, không khôi phục được.', ok: 'Xoá hết', danger: true })) { wipe(); main.replaceChildren(); stats(main); } } }, 'Xoá toàn bộ tiến độ'));
}
