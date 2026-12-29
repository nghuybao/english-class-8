import { h, put, fill, icon, shuffle, reduced } from './ui.js';
import { db, save } from './store.js';
import { spring, project, tracker } from './spring.js';
import * as speech from './speech.js';
import { sfx, sound } from './sfx.js';
import { px } from './pix.js';
import { touchWord, isDue, memory, reward } from './srs.js';
import { WORDS, UNITS, known, pic, sentence, wordCard } from './words.js';
import { speaker } from './question.js';

export const GAMES = {
  'mua-tu': ['Bắn từ', 'Bắn trúng từ của hình đang rơi', '🚀 👾'],
  'tim-cap': ['Tìm cặp', 'Lật thẻ, ghép hình với từ', '🎴 🃏'],
  'danh-van': ['Đánh vần', 'Nhìn hình, xếp chữ cái', '🔤 🧱'],
  'lat-the': ['Lật thẻ', 'Tự nhớ nghĩa rồi vuốt', '👈 👉'],
};
export const bestText = (k) => (db.best[k] == null ? '' : k === 'tim-cap' ? `Kỉ lục ${db.best[k]} lượt lật` : k === 'lat-the' ? '' : `Kỉ lục ${db.best[k]} điểm`);

let picked = null;
try { const p = JSON.parse(sessionStorage.getItem('ta8-units')); if (p?.length) picked = new Set(p); } catch { /* bỏ qua */ }
// Mặc định chơi với những từ đã gặp; chưa gặp đủ thì lấy từ Unit 1.
const pool = () => { const units = picked || new Set(UNITS.map((u) => u.unit)); let l = WORDS.filter((w) => units.has(w.unit)); if (!picked) { const met = l.filter(known); l = met.length >= 12 ? met : l.slice(0, Math.max(20, met.length)); } return l; };
// Từ đến hạn và từ sắp quên ra trước.
const draw = (n, list = pool()) => shuffle(list).sort((a, b) => isDue(b.key) - isDue(a.key) || known(b) - known(a) || memory(db.cards[a.key]) - memory(db.cards[b.key])).slice(0, n);
const say = (w) => { if (sound.on) speech.say(w.en); };
const record = (k, v, lower) => { const b = db.best[k], isNew = b == null || (lower ? v < b : v > b); if (isNew) { db.best[k] = v; save(); } return isNew && b != null; };

function finish(stage, title, note, again, xp) {
  if (xp) reward(xp); sfx('win');
  fill(stage, h('div', { class: 'finish' }, h('h1', {}, title), h('p', {}, note), xp > 0 && h('p', { class: 'purse' }, px('🪙') || px('⭐'), h('b', {}, `+${xp} xu`)),
    h('div', { class: 'row center wrap' }, h('button', { class: 'btn', type: 'button', onclick: again }, 'Chơi lại'), h('a', { class: 'btn quiet', href: '#/tu-vung' }, 'Xong'))));
}

// ── Bắn từ: hình rơi xuống, chọn đúng từ tiếng Anh thì bắn trúng ──
function shoot(main, top, again) {
  let lives = 3, score = 0, combo = 0, got = 0, raf, over = false, cur, y = 0, last = 0, wait;
  const hearts = h('span', { class: 'hearts', role: 'img' }), pts = h('b', { class: 'pts', 'aria-live': 'polite' });
  const ship = h('span', { class: 'ship' }, px('🚀')), sky = h('div', { class: 'space' }, ship), keys = h('div', { class: 'opts guns' }), stage = h('div', {}, sky, keys);
  top.append(h('span', { class: 'row' }, hearts, pts)); put(main, stage);
  let deck = []; const nextWord = () => { if (!deck.length) deck = draw(40); return deck.shift(); };
  const hud = () => { fill(hearts, [0, 1, 2].map((i) => px('❤️', i < lives ? '' : 'off'))); hearts.setAttribute('aria-label', `Còn ${lives} mạng`); pts.textContent = combo > 1 ? `${score} ×${combo}` : `${score}`; };
  const spawn = () => {
    const w = nextWord(); y = 0; last = performance.now();
    const el = h('div', { class: 'ufo' }, pic(w), h('span', {}, w.vi)); sky.querySelectorAll('.ufo').forEach((x) => x.remove()); sky.append(el);
    const x = 8 + Math.random() * Math.max(0, sky.clientWidth - el.offsetWidth - 16); el.style.left = `${x}px`; cur = { w, el, x: x + el.offsetWidth / 2, busy: false };
    const near = shuffle(WORDS.filter((o) => o !== w && o.pos === w.pos)), rest = shuffle(WORDS.filter((o) => o !== w && o.pos !== w.pos)), list = shuffle([w, ...[...near, ...rest].slice(0, 2)]);
    cur.list = list; fill(keys, list.map((o, i) => h('button', { class: 'opt', type: 'button', lang: 'en', onclick: () => pick(o) }, h('kbd', {}, `${i + 1}`), o.en)));
  };
  const boom = () => { for (let i = 0; i < 10; i++) { const b = h('i', { class: 'bit', style: `left:${cur.x}px;top:${y + 50}px;--dx:${(Math.random() - 0.5) * 180 | 0}px;--dy:${(Math.random() - 0.5) * 160 | 0}px;background:${['#ffd24a', '#ff3ebf', '#63f2b0'][i % 3]}` }); sky.append(b); setTimeout(() => b.remove(), 520); } };
  const pick = (o) => {
    if (over || cur.busy) return; cur.busy = true; const w = cur.w, ok = o === w, btns = [...keys.children]; touchWord(w.en, ok);
    btns[cur.list.indexOf(w)].classList.add('right'); if (o && !ok) btns[cur.list.indexOf(o)].classList.add('wrong');
    if (ok) {
      combo++; got++; score += 10 + Math.min(combo - 1, 5) * 2; sfx('laser'); setTimeout(() => sfx('boom'), 110); ship.style.left = `${cur.x}px`;
      const beam = h('i', { class: 'beam', style: `left:${cur.x}px;top:${y + 60}px` }); sky.append(beam); setTimeout(() => beam.remove(), 160); boom(); cur.el.classList.add('pop'); say(w);
    } else { combo = 0; lives--; sfx('no'); cur.el.classList.add('miss'); say(w); }
    hud(); wait = setTimeout(() => { if (over) return; if (lives > 0) spawn(); else { over = true; cancelAnimationFrame(raf); const rec = record('mua-tu', score); finish(stage, `${score} điểm`, `${rec ? 'Kỉ lục mới! ' : ''}Bạn bắn trúng ${got} từ.`, again, got * 4); } }, ok ? 750 : 1700);
  };
  const tick = (now) => {
    if (over) return; const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!cur.busy) { const floor = sky.clientHeight - cur.el.offsetHeight - 40; y += dt * floor / Math.max(4, 10 - got * 0.18); cur.el.style.transform = `translateY(${reduced() ? floor / 3 : y}px)`; if (reduced()) cur.el.style.opacity = Math.max(0.3, 1 - y / floor); if (y >= floor) pick(null); }
    raf = requestAnimationFrame(tick);
  };
  const key = (e) => { const i = '123'.indexOf(e.key); if (e.key && i >= 0 && cur?.list) pick(cur.list[i]); };
  document.addEventListener('keydown', key); hud(); spawn(); raf = requestAnimationFrame(tick);
  return () => { over = true; clearTimeout(wait); cancelAnimationFrame(raf); document.removeEventListener('keydown', key); };
}

// ── Tìm cặp: lật thẻ 3D, ghép hình với từ ──
function pairs(main, top, again) {
  const words = draw(6), count = h('b', { class: 'pts' }, '0 lượt'), stage = h('div'); let open = [], turns = 0, done = 0, lock = false, timer;
  top.append(count); put(main, stage);
  const tile = (w, side) => {
    const b = h('button', { class: 'flip', type: 'button', 'data-mute': true, 'aria-label': 'Thẻ úp' }, h('span', { class: 'flip-in' }, h('span', { class: 'pane down', 'aria-hidden': 'true' }, '?'), h('span', { class: 'pane up' }, side ? h('b', { lang: 'en' }, w.en) : [pic(w, { cls: 'mini' }), h('small', {}, w.vi)])));
    b.onclick = () => {
      if (lock || b.classList.contains('up')) return; sfx('flip'); b.classList.add('up'); b.setAttribute('aria-label', side ? w.en : w.vi); if (side) say(w); open.push({ b, w });
      if (open.length < 2) return; count.textContent = `${++turns} lượt`; const [p, q] = open; open = [];
      if (p.w === q.w) { [p.b, q.b].forEach((x) => { x.classList.add('ok'); x.disabled = true; }); touchWord(w.en, true); done++; setTimeout(() => sfx('coin'), 180); if (!side) say(w);
        if (done === words.length) { const rec = record('tim-cap', turns, true); timer = setTimeout(() => finish(stage, `Xong sau ${turns} lượt`, rec ? 'Kỉ lục mới!' : 'Lật càng ít lượt càng giỏi.', again, Math.max(12, 48 - turns)), 900); } }
      else { lock = true; timer = setTimeout(() => { sfx('no'); [p.b, q.b].forEach((x) => { x.classList.remove('up'); x.setAttribute('aria-label', 'Thẻ úp'); }); lock = false; }, 1100); }
    };
    return b;
  };
  put(stage, h('div', { class: 'flips' }, shuffle(words.flatMap((w) => [tile(w, 0), tile(w, 1)]))));
  return () => clearTimeout(timer);
}

// ── Đánh vần ──
function spell(main, top, again) {
  const words = draw(8, pool().filter((w) => /^[a-z]{4,12}$/.test(w.en))), at = h('b', { class: 'pts' }), stage = h('div'); let i = 0, score = 0, cur;
  top.append(at); put(main, stage);
  const show = () => {
    if (i >= words.length) { cur = null; at.textContent = ''; const rec = record('danh-van', score); return finish(stage, `${score} điểm`, `${rec ? 'Kỉ lục mới! ' : ''}Đúng ngay lần đầu được 10 điểm, dùng gợi ý hoặc sai được 5 điểm.`, again, score >> 1); }
    const w = words[i], used = []; let clean = true, locked = false; at.textContent = `${i + 1}/${words.length}`;
    let letters = shuffle([...w.en]); if (letters.join('') === w.en) letters = letters.reverse();
    const slots = h('div', { class: 'slots', 'aria-live': 'polite' }), keys = h('div', { class: 'keys' }), msg = h('div', { class: 'msg' }, h('p', { class: 'muted' }, 'Chạm chữ cái hoặc gõ bằng bàn phím.'));
    const paint = (state = '') => {
      slots.className = `slots ${state}`; slots.setAttribute('aria-label', used.map((k) => letters[k]).join('') || 'chưa có chữ nào');
      slots.replaceChildren(...[...w.en].map((_, k) => h('button', { type: 'button', class: 'slot', disabled: used[k] == null || locked, 'aria-label': used[k] == null ? 'ô trống' : `bỏ chữ ${letters[used[k]]}`, onclick: () => { used.splice(k, 1); paint(); } }, used[k] == null ? '' : letters[used[k]])));
      keys.replaceChildren(...letters.map((c, k) => h('button', { type: 'button', class: 'slot tray', disabled: used.includes(k) || locked, onclick: () => add(k) }, c)));
    };
    const add = (k) => {
      if (locked || used.includes(k)) return; used.push(k); sfx('tap'); paint();
      if (used.length < letters.length) return;
      if (used.map((x) => letters[x]).join('') === w.en) {
        locked = true; score += clean ? 10 : 5; touchWord(w.en, clean); sfx('coin'); if (sound.on) speech.read(w.en, sentence(w)); paint('ok');
        const n = h('button', { class: 'btn big', type: 'button', onclick: () => { i++; show(); } }, 'Từ tiếp theo'); fill(msg, wordCard(w)); keys.hidden = true; fill(foot, n); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' });
      } else { clean = false; sfx('no'); paint('bad'); fill(msg, h('p', {}, 'Chưa đúng. Chạm vào ô để bỏ chữ ra và xếp lại.')); }
    };
    const hint = () => { clean = false; let k = 0; while (k < used.length && letters[used[k]] === w.en[k]) k++; used.length = k; if (k < w.en.length) add(letters.findIndex((c, j) => c === w.en[k] && !used.includes(j))); };
    const foot = h('div', { class: 'row center wrap' }, h('button', { class: 'btn quiet', type: 'button', onclick: hint }, 'Gợi ý một chữ'), h('button', { class: 'btn quiet', type: 'button', onclick: () => { clean = false; speech.say(w.en); } }, icon('sound'), 'Nghe'));
    cur = { type: (c) => { const k = letters.findIndex((x, j) => x === c && !used.includes(j)); if (k >= 0) add(k); }, back: () => { if (!locked && used.length) { used.pop(); paint(); } } };
    paint(); fill(stage, h('div', { class: 'spell' }, pic(w, { cls: 'big' }), h('p', { class: 'word-vi' }, w.vi), slots, keys, msg, foot));
  };
  const key = (e) => { if (!cur || e.ctrlKey || e.metaKey || e.altKey) return; if (/^[a-z]$/i.test(e.key)) cur.type(e.key.toLowerCase()); else if (e.key === 'Backspace') { e.preventDefault(); cur.back(); } };
  document.addEventListener('keydown', key);
  if (words.length) show(); else put(stage, h('p', { class: 'empty' }, 'Unit này chưa có từ phù hợp.'));
  return () => document.removeEventListener('keydown', key);
}

// ── Lật thẻ: tự nhớ nghĩa, lật xem, vuốt để chấm ──
function cards(main, top, again) {
  const queue = draw(12), total = queue.length, missed = new Set(), left = h('b', { class: 'pts' }), stage = h('div', { class: 'deck-wrap' });
  top.append(left); put(main, stage); let act = () => {};
  const show = () => {
    if (!queue.length) { left.textContent = ''; return finish(stage, `Xong ${total} thẻ`, `Bạn nhớ ngay ${total - missed.size} từ. Các từ còn lại đã nhắc lại tới khi nhớ.`, again, total * 2); }
    const w = queue[0]; let flipped = false, x = 0, anim, gone = false, moved = false; left.textContent = `Còn ${queue.length}`;
    const yes = h('span', { class: 'stamp yes' }, 'Nhớ'), no = h('span', { class: 'stamp no' }, 'Quên');
    const inner = h('div', { class: 'flip-in' }, h('div', { class: 'pane front' }, h('b', { class: 'w', lang: 'en' }, w.en), h('span', { class: 'ipa' }, `/${w.ipa}/ ${w.pos}`), speaker(w.en), h('span', { class: 'hint' }, 'Nghĩa là gì? Nhớ ra rồi hãy lật')), h('div', { class: 'pane rear', 'aria-hidden': 'true' }, wordCard(w)));
    const card = h('div', { class: 'swipe', tabindex: '0', role: 'button', 'aria-label': `${w.en}. Nhấn Enter để lật` }, inner, yes, no);
    const set = (v) => { x = v; card.style.transform = `translateX(${v}px) rotate(${v / 22}deg)`; yes.style.opacity = Math.min(1, Math.max(0, v / 90)); no.style.opacity = Math.min(1, Math.max(0, -v / 90)); };
    const flip = () => { flipped = !flipped; sfx('flip'); card.classList.toggle('up', flipped); inner.firstChild.setAttribute('aria-hidden', String(flipped)); inner.lastChild.setAttribute('aria-hidden', String(!flipped)); if (flipped && sound.on) speech.read(w.en, sentence(w)); };
    const toss = (dir, v = 0) => {
      if (gone) return; gone = true; anim?.stop(); const ok = dir > 0; sfx(ok ? 'coin' : 'no'); if (!ok) missed.add(w); touchWord(w.en, ok);
      queue.shift(); if (!ok) queue.splice(Math.min(3, queue.length), 0, w); if (reduced()) return show();
      const far = stage.offsetWidth / 2 + 180; anim = spring({ from: x, to: dir * (far + 180), velocity: v, response: 0.36, onUpdate: (p) => { if (card.isConnected) set(p); if (Math.abs(p) > far) { anim.stop(); if (card.isConnected) show(); } }, onDone: () => card.isConnected && show() });
    };
    act = toss;
    card.addEventListener('pointerdown', (e) => {
      if (gone || e.target.closest('button')) return; card.setPointerCapture(e.pointerId); anim?.stop(); moved = false;
      const start = e.clientX - x, x0 = e.clientX, tr = tracker(); tr.add(e.clientX);
      const move = (m) => { tr.add(m.clientX); if (Math.abs(m.clientX - x0) > 8) moved = true; if (moved) set(m.clientX - start); };
      const up = (u) => {
        card.removeEventListener('pointermove', move); card.removeEventListener('pointerup', up); card.removeEventListener('pointercancel', up);
        if (!moved && u.type === 'pointerup') return flip(); const v = tr.velocity, end = x + project(v, 0.995);
        if (Math.abs(end) > 130 && Math.sign(end) === Math.sign(x || end)) toss(Math.sign(end), v); else anim = spring({ from: x, to: 0, velocity: v, damping: 0.8, response: 0.35, onUpdate: set });
      };
      card.addEventListener('pointermove', move); card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
    });
    card.addEventListener('keydown', (e) => { if (e.target !== card) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } if (e.key === 'ArrowRight') toss(1); if (e.key === 'ArrowLeft') toss(-1); });
    fill(stage, h('div', { class: 'deck' }, card), h('div', { class: 'row center' }, h('button', { class: 'btn quiet', type: 'button', 'data-mute': true, onclick: () => act(-1) }, 'Quên'), h('button', { class: 'btn', type: 'button', 'data-mute': true, onclick: () => act(1) }, 'Nhớ')));
    card.focus({ preventScroll: true });
  };
  show();
}

export function game(main, k) {
  const f = { 'mua-tu': shoot, 'tim-cap': pairs, 'danh-van': spell, 'lat-the': cards }[k]; if (!f) { location.hash = '#/tu-vung'; return; }
  let clean;
  const boot = () => {
    clean?.(); speech.stop(); main.replaceChildren(); const top = h('div', { class: 'row between' }, h('a', { class: 'back', href: '#/tu-vung' }, icon('back'), GAMES[k][0]));
    const pickUnits = h('div', { class: 'units', role: 'group', 'aria-label': 'Chọn Unit' }, [0, ...UNITS.map((u) => u.unit)].map((u) => h('button', { type: 'button', 'aria-pressed': String(u ? !!picked?.has(u) : !picked), onclick: () => { picked = u ? new Set([u]) : null; if (picked) sessionStorage.setItem('ta8-units', JSON.stringify([...picked])); else sessionStorage.removeItem('ta8-units'); boot(); } }, u ? `Unit ${u}` : 'Từ đã học')));
    put(main, top, pickUnits); clean = f(main, top, boot);
  };
  boot(); return () => clean?.();
}
