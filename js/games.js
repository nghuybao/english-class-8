import { h, put, fill, icon, shuffle, reduced, num } from './ui.js';
import { db, save, learn } from './store.js';
import { UNITS } from '../data/vocab.js';
import { spring, project, tracker } from './spring.js';
import { say } from './speech.js';

const GAMES = {
  'lat-the': ['Lật thẻ', 'Vuốt phải nếu đã thuộc, vuốt trái để học lại'],
  'mua-tu': ['Mưa từ', 'Chọn nghĩa trước khi từ rơi xuống đất'],
  'ghep-doi': ['Ghép đôi', 'Nối từ với nghĩa, càng nhanh càng tốt'],
  'danh-van': ['Đánh vần', 'Xếp chữ cái thành từ đúng'],
};
const all = UNITS.flatMap((u) => u.words.map(([en, pos, ipa, vi, ex]) => ({ en, pos, ipa, vi, ex, unit: u.unit })));
let picked = new Set([1, 2, 3, 4, 5, 6]);
try { const p = JSON.parse(sessionStorage.getItem('ta8-units')); if (p?.length) picked = new Set(p); } catch { /* bỏ qua */ }
const pool = () => all.filter((w) => picked.has(w.unit));
const level = (w) => db.vocab[w.en] ?? -1;
// Từ chưa thuộc được chọn trước.
const draw = (n, list = pool()) => shuffle(list).sort((a, b) => Math.max(0, level(a)) - Math.max(0, level(b))).slice(0, n);
const speaker = (w) => h('button', { class: 'icon-btn', type: 'button', 'aria-label': `Nghe từ ${w.en}`, onclick: (e) => { e.stopPropagation(); say(w.en); } }, icon('sound'));
const top = (name, right) => h('div', { class: 'row between' }, h('a', { class: 'back', href: '#/tu-vung' }, icon('back'), 'Từ vựng'), h('b', {}, name), right || h('span'));
const best = (k) => db.best[k];

export function vocab(main) {
  const body = h('div');
  const paint = () => {
    const list = pool(), known = list.filter((w) => level(w) >= 2).length;
    body.replaceChildren(
      h('div', { class: 'units', role: 'group', 'aria-label': 'Chọn Unit' }, UNITS.map((u) => h('button', {
        type: 'button', 'aria-pressed': String(picked.has(u.unit)), onclick: () => {
          picked.has(u.unit) ? picked.size > 1 && picked.delete(u.unit) : picked.add(u.unit);
          sessionStorage.setItem('ta8-units', JSON.stringify([...picked])); paint();
        },
      }, h('b', {}, `Unit ${u.unit}`), h('span', {}, u.vi)))),
      h('p', { class: 'muted' }, `Đã thuộc ${known}/${list.length} từ. Một từ tính là thuộc khi bạn trả lời đúng 2 lần liên tiếp.`),
      h('div', { class: 'games' }, Object.entries(GAMES).map(([k, [n, d]]) => h('a', { class: `game g-${k}`, href: `#/tu-vung/${k}` },
        h('span', { class: 'art', 'aria-hidden': 'true', html: ART[k] }), h('b', {}, n), h('span', { class: 'muted' }, d),
        best(k) != null && h('span', { class: 'rec' }, k === 'ghep-doi' ? `Kỉ lục ${num(best(k))} giây` : `Kỉ lục ${best(k)} điểm`)))),
      UNITS.filter((u) => picked.has(u.unit)).map((u) => h('details', { class: 'words', open: picked.size === 1 }, h('summary', {}, `Unit ${u.unit}. ${u.name}`, h('span', { class: 'muted' }, ` ${u.words.length} từ`)),
        h('ul', {}, all.filter((w) => w.unit === u.unit).map((w) => h('li', {}, speaker(w), h('span', { class: 'grow' }, h('b', { lang: 'en' }, w.en), h('span', { class: 'ipa' }, ` /${w.ipa}/ `), h('i', { class: 'muted' }, w.pos), h('span', { class: 'vi' }, w.vi)),
          level(w) >= 2 && h('span', { class: 'known' }, icon('check'), 'Thuộc')))))));
  };
  paint();
  put(main, h('header', { class: 'head' }, h('h1', {}, 'Từ vựng'), h('p', {}, 'Chọn Unit, rồi chọn một trò để học. Từ chưa thuộc sẽ ra trước.')), body);
}
const ART = {
  'lat-the': '<svg viewBox="0 0 80 48"><rect x="14" y="10" width="34" height="30" rx="5" transform="rotate(-10 31 25)" class="a"/><rect x="30" y="8" width="34" height="30" rx="5" transform="rotate(8 47 23)" class="b"/></svg>',
  'mua-tu': '<svg viewBox="0 0 80 48"><rect x="8" y="4" width="20" height="9" rx="4.500" class="a"/><rect x="34" y="17" width="26" height="9" rx="4.500" class="b"/><rect x="56" y="5" width="16" height="9" rx="4.500" class="a"/><path d="M6 43h68" class="l"/></svg>',
  'ghep-doi': '<svg viewBox="0 0 80 48"><rect x="6" y="6" width="22" height="14" rx="4" class="b"/><rect x="6" y="28" width="22" height="14" rx="4" class="a"/><rect x="52" y="6" width="22" height="14" rx="4" class="a"/><rect x="52" y="28" width="22" height="14" rx="4" class="b"/><path d="M29 13C42 13 38 35 51 35" class="l"/></svg>',
  'danh-van': '<svg viewBox="0 0 80 48"><g class="t"><rect x="6" y="14" width="20" height="20" rx="4" class="b"/><rect x="30" y="14" width="20" height="20" rx="4" class="b"/><rect x="54" y="14" width="20" height="20" rx="4" class="d"/></g></svg>',
};

function finish(stage, title, note, again) {
  fill(stage, h('div', { class: 'finish' }, h('h1', {}, title), h('p', {}, note),
    h('div', { class: 'row center wrap' }, h('button', { class: 'btn', onclick: again }, 'Chơi lại'), h('a', { class: 'btn quiet', href: '#/tu-vung' }, 'Xong'))));
}
const record = (k, v, lower) => { const b = best(k); const isNew = b == null || (lower ? v < b : v > b); if (isNew) { db.best[k] = v; save(); } return isNew && b != null; };

// ── Lật thẻ ──
function cards(main) {
  const queue = draw(15), total = queue.length; let known = 0;
  const left = h('span', { class: 'muted' });
  const stage = h('div', { class: 'deck-wrap' });
  put(main, top('Lật thẻ', left), stage);
  let act = () => {};
  const show = () => {
    if (!queue.length) { act = () => {}; left.textContent = ''; return finish(stage, `Xong ${total} thẻ`, `Bạn thuộc ngay ${known} từ. Những từ còn lại đã được nhắc lại tới khi nhớ.`, () => { main.replaceChildren(); cards(main); }); }
    const w = queue[0]; let flipped = false, x = 0, anim, gone = false, moved = false;
    left.textContent = `Còn ${queue.length}`;
    const stampR = h('span', { class: 'stamp yes' }, 'Thuộc'), stampL = h('span', { class: 'stamp no' }, 'Học lại');
    const front = h('div', { class: 'face' }, h('b', { class: 'w', lang: 'en' }, w.en), h('span', { class: 'ipa' }, `/${w.ipa}/`), h('i', { class: 'muted' }, w.pos), speaker(w), h('span', { class: 'hint' }, 'Chạm để xem nghĩa'));
    const back = h('div', { class: 'face back', hidden: true }, h('b', { class: 'w' }, w.vi), h('p', { lang: 'en', html: w.ex.replace(/\*([^*]+)\*/g, '<b class="key">$1</b>') }));
    const card = h('div', { class: 'card', tabindex: '0', role: 'button', 'aria-label': `${w.en}. Nhấn Enter để lật` }, front, back, stampR, stampL);
    const under = queue[1] && h('div', { class: 'card under', 'aria-hidden': 'true' }, h('div', { class: 'face' }, h('b', { class: 'w' }, queue[1].en)));
    const set = (v) => { x = v; card.style.transform = `translateX(${v}px) rotate(${v / 22}deg)`; stampR.style.opacity = Math.min(1, Math.max(0, v / 90)); stampL.style.opacity = Math.min(1, Math.max(0, -v / 90)); };
    const flip = () => { flipped = !flipped; front.hidden = flipped; back.hidden = !flipped; };
    const throwIt = (dir, v = 0) => {
      if (gone) return; gone = true; anim?.stop();
      const ok = dir > 0; if (!w.seen && ok) known++; w.seen = true; learn(w.en, ok);
      queue.shift(); if (!ok) queue.splice(Math.min(3, queue.length), 0, w);
      const next = () => { w.seen = queue.includes(w); show(); };
      if (reduced()) return next();
      anim = spring({ from: x, to: dir * (stage.offsetWidth / 2 + 340), velocity: v, response: 0.36, onUpdate: (p) => { set(p); if (Math.abs(p) > stage.offsetWidth / 2 + 160) { anim.stop(); next(); } }, onDone: next });
    };
    act = throwIt;
    card.addEventListener('pointerdown', (e) => {
      if (gone || e.target.closest('button')) return;
      card.setPointerCapture(e.pointerId); anim?.stop(); moved = false;
      const start = e.clientX - x, x0 = e.clientX, tr = tracker(); tr.add(e.clientX);
      const move = (m) => { tr.add(m.clientX); if (Math.abs(m.clientX - x0) > 8) moved = true; if (moved) set(m.clientX - start); };
      const up = (u) => {
        card.removeEventListener('pointermove', move); card.removeEventListener('pointerup', up); card.removeEventListener('pointercancel', up);
        if (!moved && u.type === 'pointerup') return flip();
        const v = tr.velocity, end = x + project(v, 0.995);
        if (Math.abs(end) > 130 && Math.sign(end) === Math.sign(x || end)) throwIt(Math.sign(end), v);
        else anim = spring({ from: x, to: 0, velocity: v, damping: 0.8, response: 0.35, onUpdate: set });
      };
      card.addEventListener('pointermove', move); card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
    });
    card.addEventListener('keydown', (e) => { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(); } if (e.key === 'ArrowRight') throwIt(1); if (e.key === 'ArrowLeft') throwIt(-1); });
    fill(stage, h('div', { class: 'deck' }, under || '', card), h('div', { class: 'row center' },
      h('button', { class: 'btn quiet', type: 'button', onclick: () => act(-1) }, 'Học lại'), h('button', { class: 'btn', type: 'button', onclick: () => act(1) }, 'Đã thuộc')));
    card.focus({ preventScroll: true });
  };
  show();
}

// ── Mưa từ ──
function rain(main) {
  let lives = 3, score = 0, combo = 0, wordsDone = 0, raf, over = false, cur, y = 0, last = 0;
  const hearts = h('span', { class: 'hearts' }), pts = h('span', { class: 'pts', 'aria-live': 'polite' });
  const sky = h('div', { class: 'sky' }), choices = h('div', { class: 'opts rain-opts' });
  const stage = h('div', {}, h('div', { class: 'row between' }, hearts, pts), sky, choices);
  put(main, top('Mưa từ'), stage);
  const deck = []; const nextWord = () => { if (!deck.length) deck.push(...draw(40)); return deck.shift(); };
  const hud = () => { hearts.replaceChildren(...[0, 1, 2].map((i) => h('span', { class: i < lives ? 'on' : '' }, icon('heart')))); hearts.setAttribute('aria-label', `Còn ${lives} mạng`); hearts.setAttribute('role', 'img'); pts.textContent = combo > 1 ? `${score} điểm, chuỗi ${combo}` : `${score} điểm`; };
  const end = () => { over = true; cancelAnimationFrame(raf); const rec = record('mua-tu', score); finish(stage, `${score} điểm`, `${rec ? 'Kỉ lục mới! ' : ''}Bạn bắt trúng ${wordsDone} từ.`, () => { main.replaceChildren(); clean = rain(main); }); };
  const spawn = () => {
    const w = nextWord(); y = -44; last = performance.now();
    const el = h('div', { class: 'drop', lang: 'en' }, w.en);
    sky.replaceChildren(el); el.style.left = `${8 + Math.random() * Math.max(0, sky.offsetWidth - el.offsetWidth - 16)}px`;
    cur = { w, el, busy: false };
    const others = shuffle(all.filter((o) => o.vi !== w.vi && o.pos === w.pos)); const fill = shuffle(all.filter((o) => o.vi !== w.vi && o.pos !== w.pos));
    choices.replaceChildren(...shuffle([w, ...[...others, ...fill].slice(0, 2)]).map((o) => h('button', { class: 'opt', type: 'button', onclick: (e) => pick(o === w, e.currentTarget) }, o.vi)));
  };
  const pick = (ok, btn) => {
    if (over || cur.busy) return; cur.busy = true;
    learn(cur.w.en, ok);
    if (ok) { combo++; wordsDone++; score += 10 + Math.min(combo - 1, 5) * 2; cur.el.classList.add('pop'); btn.classList.add('right'); }
    else { combo = 0; lives--; btn?.classList.add('wrong'); [...choices.children].find((b) => b.textContent === cur.w.vi)?.classList.add('right'); cur.el.classList.add('miss'); }
    hud(); setTimeout(() => { if (over) return; lives > 0 ? spawn() : end(); }, ok ? 260 : 1100);
  };
  const tick = (now) => {
    if (over) return;
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!cur.busy) {
      const floor = sky.offsetHeight - 44; y += dt * floor / Math.max(3.2, 8 - wordsDone * 0.16);
      if (reduced()) { cur.el.style.transform = `translateY(${floor / 2}px)`; cur.el.style.opacity = Math.max(0.25, 1 - y / floor); } else cur.el.style.transform = `translateY(${y}px)`;
      if (y >= floor) pick(false);
    }
    raf = requestAnimationFrame(tick);
  };
  hud(); spawn(); raf = requestAnimationFrame(tick);
  let clean = () => { over = true; cancelAnimationFrame(raf); };
  return () => clean();
}

// ── Ghép đôi ──
function match(main) {
  const words = draw(6), t = h('span', { class: 'time' }), stage = h('div');
  let sel = null, done = 0, slips = 0, start = 0, timer;
  put(main, top('Ghép đôi', t), stage);
  const secs = () => (start ? (Date.now() - start) / 1000 : 0);
  const tile = (w, side) => {
    const b = h('button', { class: 'tile', type: 'button', lang: side ? 'vi' : 'en', 'aria-pressed': 'false' }, side ? w.vi : w.en);
    b.onclick = () => {
      if (!start) { start = Date.now(); timer = setInterval(() => { t.textContent = `${num(Math.floor(secs() * 10) / 10)} giây`; }, 100); }
      if (sel?.b === b) { b.setAttribute('aria-pressed', 'false'); sel = null; return; }
      if (!sel || sel.side === side) { sel?.b.setAttribute('aria-pressed', 'false'); sel = { b, w, side }; b.setAttribute('aria-pressed', 'true'); if (!side) say(w.en); return; }
      const other = sel; sel = null; other.b.setAttribute('aria-pressed', 'false');
      if (other.w === w) {
        [b, other.b].forEach((x) => { x.classList.add('ok'); x.disabled = true; }); learn(w.en, true); done++;
        if (done === words.length) { clearInterval(timer); const s = Math.round(secs() * 10) / 10; const rec = record('ghep-doi', s, true); setTimeout(() => finish(stage, `${num(s)} giây`, `${rec ? 'Kỉ lục mới! ' : ''}${slips ? `Bạn ghép nhầm ${slips} lần.` : 'Không ghép nhầm lần nào.'}`, () => { main.replaceChildren(); clean = match(main); }), 400); }
      } else { slips++; learn((other.side ? w : other.w).en, false); [b, other.b].forEach((x) => { x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 420); }); }
    };
    return b;
  };
  t.textContent = '0 giây';
  put(stage, h('div', { class: 'pairs' }, h('div', {}, shuffle(words).map((w) => tile(w, 0))), h('div', {}, shuffle(words).map((w) => tile(w, 1)))));
  let clean = () => clearInterval(timer);
  return () => clean();
}

// ── Đánh vần ──
function spell(main) {
  const words = draw(8, pool().filter((w) => /^[a-z]{4,12}$/.test(w.en))); let i = 0, score = 0, cur;
  const at = h('span', { class: 'muted' }), stage = h('div'); put(main, top('Đánh vần', at), stage);
  const show = () => {
    if (i >= words.length) { cur = null; at.textContent = ''; const rec = record('danh-van', score); return finish(stage, `${score} điểm`, `${rec ? 'Kỉ lục mới! ' : ''}Mỗi từ đúng ngay lần đầu được 10 điểm, dùng gợi ý hoặc sai được 5 điểm.`, () => { document.removeEventListener('keydown', key); main.replaceChildren(); clean = spell(main); }); }
    const w = words[i]; let clean1 = true, locked = false; at.textContent = `${i + 1}/${words.length}`;
    let letters = shuffle([...w.en]); if (letters.join('') === w.en) letters = letters.reverse();
    const used = []; const slots = h('div', { class: 'slots', 'aria-live': 'polite' }), keys = h('div', { class: 'keys' }), msg = h('p', { class: 'msg muted' }, 'Chạm chữ cái hoặc gõ bằng bàn phím.');
    const paint = (state = '') => {
      slots.className = `slots ${state}`; slots.setAttribute('aria-label', used.map((k) => letters[k]).join('') || 'chưa có chữ nào');
      slots.replaceChildren(...[...w.en].map((_, k) => h('button', { type: 'button', class: 'slot', disabled: used[k] == null || locked, 'aria-label': used[k] == null ? 'ô trống' : `bỏ chữ ${letters[used[k]]}`, onclick: () => { used.splice(k, 1); paint(); } }, used[k] == null ? '' : letters[used[k]])));
      keys.replaceChildren(...letters.map((c, k) => h('button', { type: 'button', class: 'slot tray', disabled: used.includes(k) || locked, onclick: () => add(k) }, c)));
    };
    const add = (k) => {
      if (locked || used.includes(k)) return; used.push(k); paint();
      if (used.length < letters.length) return;
      if (used.map((x) => letters[x]).join('') === w.en) {
        locked = true; score += clean1 ? 10 : 5; learn(w.en, clean1); say(w.en); paint('ok');
        msg.replaceChildren(h('span', { lang: 'en', html: w.ex.replace(/\*([^*]+)\*/g, '<b class="key">$1</b>') }));
        const n = h('button', { class: 'btn', type: 'button', onclick: () => { i++; show(); } }, 'Từ tiếp theo'); fill(foot, n); n.focus({ preventScroll: true });
      } else { clean1 = false; paint('bad'); msg.textContent = 'Chưa đúng. Chạm vào ô để bỏ chữ ra và xếp lại.'; }
    };
    const hint = () => { clean1 = false; let k = 0; while (k < used.length && letters[used[k]] === w.en[k]) k++; used.length = k; if (k < w.en.length) add(letters.findIndex((c, j) => c === w.en[k] && !used.includes(j))); };
    const foot = h('div', { class: 'row center' }, h('button', { class: 'btn quiet', type: 'button', onclick: hint }, 'Gợi ý một chữ'), h('button', { class: 'btn quiet', type: 'button', onclick: () => { clean1 = false; say(w.en); } }, icon('sound'), 'Nghe'));
    cur = { type: (c) => { const k = letters.findIndex((x, j) => x === c && !used.includes(j)); if (k >= 0) add(k); }, back: () => { if (!locked && used.length) { used.pop(); paint(); } } };
    paint();
    fill(stage, h('div', { class: 'spell' }, h('p', { class: 'muted' }, `Unit ${w.unit}, ${w.pos}`), h('h1', {}, w.vi), slots, keys, msg, foot));
  };
  const key = (e) => { if (!cur || e.ctrlKey || e.metaKey) return; if (/^[a-z]$/i.test(e.key)) cur.type(e.key.toLowerCase()); else if (e.key === 'Backspace') { e.preventDefault(); cur.back(); } };
  document.addEventListener('keydown', key);
  if (!words.length) put(stage, h('p', { class: 'empty' }, 'Unit này chưa có từ phù hợp.')); else show();
  let clean = () => document.removeEventListener('keydown', key);
  return () => clean();
}

export function game(main, k) {
  const f = { 'lat-the': cards, 'mua-tu': rain, 'ghep-doi': match, 'danh-van': spell }[k];
  if (!f) { location.hash = '#/tu-vung'; return; }
  return f(main);
}
