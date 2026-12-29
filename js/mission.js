// Phiên ôn chủ động (active recall): tự nhớ ra trước, xem đáp án sau. Sai thì gặp lại ngay trong phiên, đúng thì hẹn ngày xa hơn.
import { h, put, fill, icon, shuffle } from './ui.js';
import { db, save } from './store.js';
import * as srs from './srs.js';
import { sfx, sound } from './sfx.js';
import * as speech from './speech.js';
import { px, scene, picsFor } from './pix.js';
import { WORDS, UNITS, STAGES, NEW_PER_RUN, wordOf, known, form, sentence, stagePlan, stageLabel, unitWords, nextStage, pic, wordCard } from './words.js';
import { get, isRight, isBlank, spoken, norm, SKILLS, PARTS } from './bank.js';
import { question, passage, player, speaker } from './question.js';
import { createStrip } from './strip.js';

const speak = (...t) => { if (sound.on) speech.read(...t); };
const daysTo = (c) => Math.round((c.d - srs.dayStart()) / srs.DAY);
export const when = (n) => (n <= 0 ? 'hôm nay' : n === 1 ? 'ngày mai' : n < 30 ? `sau ${n} ngày` : `sau ${Math.round(n / 30)} tháng`);
export const wordItem = (w) => ({ w, key: w.key, fresh: !known(w), phase: known(w) ? 'recall' : 'meet' });
export const askItem = (q) => ({ q, key: `q:${q.id}`, phase: 'q' });

// Khoảng cách gõ sai: 1 là lệch đúng một chữ cái.
function typos(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])); row = next; }
  return row[b.length];
}
// Càng nhớ lâu thì gợi ý càng ít: hình → nghe rồi viết → điền vào câu.
const askWay = (w) => { const n = db.cards[w.key]?.n || 0, m = n <= 1 ? 'pic' : n % 2 === 0 ? 'hear' : 'gap'; return m === 'hear' && !(speech.alive() && sound.on) ? 'pic' : m; };

export function play(main, { title, back, items, boss = null, onEnd, again }) {
  const queue = items.slice(), total = items.reduce((s, x) => s + (x.fresh ? 2 : 1), 0), touched = new Map();
  let done = 0, combo = 0, coins = 0, tries = 0, hits = 0;
  const strip = createStrip({ total, boss }), stage = h('div', { class: 'stage' }), at = h('b', {}), purse = h('span', { class: 'purse', 'aria-live': 'polite' });
  put(main, h('div', { class: 'row between' }, h('a', { class: 'back', href: back }, icon('back'), title), h('span', { class: 'row' }, purse, at)), strip.el, stage);
  const hud = () => { at.textContent = `${done}/${total}`; fill(purse, combo > 1 && h('em', {}, `x${combo}`), px('🪙') || px('⭐'), h('b', {}, `${coins}`)); };
  const later = (it, gap) => queue.splice(Math.min(gap, queue.length), 0, it);

  // Ghi kết quả một lần trả lời. g: 'good' tự nhớ, 'hard' cần gợi ý.
  function settle(it, ok, g = 'good') {
    tries++; if (ok) { hits++; combo++; done++; } else combo = 0;
    if (it.phase === 'pick') { if (ok) it.phase = 'recall'; else it.slip = true; later(it, 3); }
    else if (it.q) {
      if (!it.tried) srs.record(it.q.id, ok); else if (!ok) srs.grade(it.key, 'again'); else if (srs.isDue(it.key)) srs.grade(it.key, 'good');
      it.tried = true; if (!ok) later(it, 4);
    } else if (it.fresh) {
      if (ok) { srs.grade(it.key, it.slip ? 'hard' : g); srs.today().fresh++; } else { it.slip = true; later(it, 3); }
    } else if (ok) { if (srs.isDue(it.key)) srs.grade(it.key, g); } else { srs.grade(it.key, 'again'); later(it, 3); }
    if (db.cards[it.key]) touched.set(it.key, it);
    const gain = ok ? (g === 'hard' ? 6 : 10) + Math.min(combo - 1, 5) * 2 : 2; coins += gain; srs.reward(gain);
    strip.step(ok); if (!ok) sfx('no'); else { if (boss) sfx('laser'); else sfx('jump'); setTimeout(() => sfx(boss ? 'boom' : 'coin'), 380); }
    hud();
  }
  const go = (label, fn) => { const b = h('button', { class: 'btn big', type: 'button', onclick: fn }, label); requestAnimationFrame(() => { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); }); return b; };
  const verdict = (it, ok, note) => { const c = db.cards[it.key]; return h('div', { class: `verdict-bar ${ok ? 'ok' : 'no'}`, role: 'status' }, icon(ok ? 'check' : 'cross'), h('b', {}, note), c && it.phase !== 'pick' && h('span', {}, ok ? `Gặp lại ${when(daysTo(c))}` : 'Lát nữa gặp lại')); };

  function meet(it) {
    const w = it.w; it.phase = 'pick'; later(it, 2);
    fill(stage, h('p', { class: 'tag' }, 'Từ mới'), wordCard(w), h('p', { class: 'muted' }, 'Nhìn hình, nghe và đọc to theo 2 lần. Lát nữa bạn sẽ phải tự nhớ ra từ này.'), go('Đã đọc theo', next));
    speak(w.en, w.en, sentence(w));
  }
  function pick(it) {
    const w = it.w, same = shuffle(unitWords(w.unit).filter((x) => x !== w)), list = shuffle([w, ...same.slice(0, 3)]), foot = h('div', { class: 'row' });
    const btns = list.map((x, i) => h('button', { class: 'pick', type: 'button', 'data-mute': true, onclick: () => choose(x, i) }, h('kbd', {}, `${i + 1}`), pic(x), h('span', {}, x.vi)));
    let over = false;
    const choose = (x, i) => {
      if (over) return; over = true; const ok = x === w; settle(it, ok);
      btns.forEach((b, k) => { b.disabled = true; if (list[k] === w) b.classList.add('right'); else if (k === i) b.classList.add('wrong'); });
      if (ok) setTimeout(() => stage.contains(btns[0]) && next(), 850); else { fill(foot, verdict(it, false, `${w.en} nghĩa là ${w.vi}`), go('Tiếp tục', next)); speak(w.en); }
    };
    fill(stage, h('p', { class: 'tag' }, 'Nghe và chọn hình'), h('div', { class: 'hear' }, speaker(w.en), h('b', { lang: 'en' }, w.en)), h('div', { class: 'picks' }, btns), foot);
    speak(w.en);
  }
  function recall(it, way = askWay(it.w)) {
    const w = it.w, want = way === 'gap' ? form(w) : w.en; let hinted = 0;
    const box = h('input', { class: 'fill type', type: 'text', 'aria-label': 'Viết từ tiếng Anh', placeholder: 'Viết từ tiếng Anh', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', maxlength: 40 });
    const clue = h('p', { class: 'clue', 'aria-live': 'polite' }), foot = h('div', { class: 'row wrap' });
    const showClue = () => { clue.textContent = [...want].map((ch, i) => (ch === ' ' || ch === '-' ? (ch === ' ' ? '\u2003' : ch) : i < hinted ? ch : '_')).join(' '); };
    const finish = (ok, g, note) => {
      settle(it, ok, g); speak(w.en, sentence(w));
      fill(stage, verdict(it, ok, note), wordCard(w), go('Tiếp tục', next));
    };
    const check = (e) => {
      e?.preventDefault(); const v = norm(box.value); if (!v) { box.focus(); return; }
      const d = Math.min(typos(v, norm(want)), typos(v, norm(w.en)));
      if (d === 0) finish(true, hinted ? 'hard' : 'good', hinted ? 'Đúng, nhờ gợi ý' : 'Đúng');
      else if (d === 1 && w.en.length > 3) finish(true, 'hard', `Gần đúng, viết chuẩn là “${want}”`);
      else finish(false, 'again', `Bạn viết “${box.value.trim()}”`);
    };
    const hint = () => { if (hinted < want.length - 1) { hinted++; if (want[hinted - 1] === ' ') hinted++; } showClue(); clue.hidden = false; box.focus(); };
    const top = way === 'hear' ? h('div', { class: 'hear' }, speaker(w.en, 'Nghe lại từ'), h('button', { class: 'linky', type: 'button', onclick: () => recall(it, 'pic') }, 'Không nghe được'))
      : way === 'gap' ? h('div', { class: 'gap-line' }, h('p', { lang: 'en', html: w.ex.replace(/\*[^*]+\*/, '<span class="blank" role="img" aria-label="chỗ trống"></span>') }), h('p', { class: 'word-vi' }, w.vi))
        : h('div', { class: 'see' }, pic(w, { cls: 'big' }), h('p', { class: 'word-vi' }, w.vi, h('i', {}, ` ${w.pos}`)));
    put(foot, h('button', { class: 'btn big', type: 'submit' }, 'Kiểm tra'), h('button', { class: 'btn quiet', type: 'button', onclick: hint }, 'Gợi ý chữ cái'), h('button', { class: 'btn quiet', type: 'button', onclick: () => finish(false, 'again', 'Quên cũng không sao, xem lại nhé') }, 'Không nhớ'));
    showClue(); clue.hidden = true;
    fill(stage, h('p', { class: 'tag' }, { pic: 'Từ này viết thế nào?', hear: 'Nghe rồi viết lại', gap: 'Điền từ vào câu' }[way]), top, h('form', { class: 'answer', onsubmit: check }, box, clue, foot));
    box.focus({ preventScroll: true }); if (way === 'hear') speak(w.en);
  }
  function quiz(it) {
    const q = it.q, seed = `${Math.random()}`; let val;
    const think = q.kind === 'choice' && (/_{3,}/.test(q.q) || ['comm', 'reading', 'synant', 'listening'].includes(q.type));
    const pics = picsFor(q.q), ctx = [q.ctx?.script ? player(q.ctx.script) : '', q.ctx?.passage ? passage(q.ctx, 0) : ''];
    const head = [h('p', { class: 'tag' }, PARTS[q.type][0]), pics.length > 0 && scene(pics.map((p, i) => p + '~*^'[i]).join(' '), { unit: q.unit, cls: 'wide' }), ...ctx];
    const holder = h('div', { class: 'card-q' }), foot = h('div', { class: 'row wrap' });
    const check = h('button', { class: 'btn big', type: 'button', disabled: true, onclick: () => reveal() }, 'Kiểm tra');
    const open = () => { fill(holder, question(q, { seed, onChange: (v) => { val = v; check.disabled = isBlank(q, v) || (q.kind === 'order' && v.length < q.words.length); } })); fill(foot, check); if (think) holder.querySelector('.opt')?.focus({ preventScroll: true }); };
    const reveal = () => {
      const ok = isRight(q, val), say = spoken(q); settle(it, ok); stage.querySelector('.scene.wide')?.remove();
      fill(holder, question(q, { seed, value: val, reveal: true }));
      const extra = say ? picsFor(say) : [];
      if (say) put(holder, h('div', { class: 'aloud' }, extra.length > 0 && scene(extra.map((p, i) => p + '*~^'[i]).join(' '), { unit: q.unit, cls: 'mini' }), speaker(say, 'Nghe câu hoàn chỉnh'), h('span', { lang: 'en' }, say)));
      fill(foot, verdict(it, ok, ok ? 'Đúng' : 'Chưa đúng'), go('Tiếp tục', next)); if (say) speak(say);
    };
    holder.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input') && !check.disabled) { e.preventDefault(); reveal(); } });
    fill(stage, head, holder, foot);
    if (!think) return open();
    fill(holder, question(q, { stem: true }), h('p', { class: 'think' }, 'Tự nghĩ ra câu trả lời trong đầu trước đã.')); fill(foot, go('Hiện lựa chọn', open));
  }
  function next() {
    speech.stop(); if (!queue.length) return end();
    const it = queue.shift(); for (const { w } of queue.slice(0, 2)) if (w && sound.on) speech.warm(w.en, sentence(w));
    it.phase === 'meet' ? meet(it) : it.phase === 'pick' ? pick(it) : it.w ? recall(it) : quiz(it);
    if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: 'start' });
  }
  function end() {
    const by = {}; for (const [key, it] of touched) { const c = db.cards[key]; (by[Math.max(0, daysTo(c))] ??= []).push(it); }
    const rate = tries ? Math.round(hits / tries * 100) : 0; onEnd?.(rate); sfx('win');
    fill(stage, h('div', { class: 'finish' }, h('h1', {}, boss ? 'Hạ trùm!' : 'Qua màn!'),
      h('div', { class: 'loot' }, h('div', {}, px('🪙') || px('⭐'), h('b', {}, `+${coins}`), h('span', {}, 'xu')), h('div', {}, px('🎯'), h('b', {}, `${rate}%`), h('span', {}, 'trả lời đúng')), h('div', {}, px('🔥'), h('b', {}, `${srs.streak()}`), h('span', {}, 'ngày liên tiếp'))),
      touched.size > 0 && h('section', { class: 'meet-again' }, h('h2', {}, 'Lịch gặp lại'), h('ul', {}, Object.entries(by).sort((a, b) => a[0] - b[0]).map(([n, l]) => h('li', {}, h('b', {}, when(+n)), h('span', {}, l.map((it) => (it.w ? h('i', { lang: 'en' }, it.w.en) : h('i', {}, SKILLS[it.q.skill].name)))))))),
      h('div', { class: 'row wrap center' }, again && h('button', { class: 'btn', type: 'button', onclick: again }, 'Chơi tiếp'), h('a', { class: 'btn quiet', href: back }, 'Xong'))));
    window.scrollTo(0, 0);
  }
  hud(); next();
  return () => { strip.stop(); speech.stop(); };
}

const why = () => h('details', { class: 'why-box' }, h('summary', {}, 'Vì sao học kiểu này nhớ lâu?'),
  h('p', {}, h('b', {}, 'Tự nhớ ra (active recall): '), 'cố nhớ rồi mới xem đáp án giúp nhớ lâu hơn đọc đi đọc lại, kể cả khi bạn nhớ sai.'),
  h('p', {}, h('b', {}, 'Ôn ngắt quãng (spaced repetition): '), 'mỗi lần nhớ đúng, thẻ được hẹn xa hơn, thường là 1, 3, 8 rồi 20 ngày. Quên thì quay về đầu. Vì vậy mỗi ngày ôn một ít sẽ hơn dồn vào một buổi.'));

export function today(main) {
  const dw = srs.dueKeys('w:').map(wordOf).filter(Boolean), dq = srs.dueKeys('q:').map((k) => get(k.slice(2))).filter(Boolean);
  // Bài đọc và bài nghe dài nên mỗi phiên chỉ lấy tối đa 3 câu.
  let long = 0; const qs = dq.filter((q) => !(q.ctx?.passage || q.ctx?.script) || long++ < 3).slice(0, 10), ws = dw.slice(0, 20 - Math.min(qs.length, 10));
  const fresh = ws.length + qs.length >= 18 ? [] : WORDS.filter((w) => !known(w)).slice(0, Math.min(NEW_PER_RUN, srs.freshLeft()));
  const n = ws.length + qs.length + fresh.length, all = dw.length + dq.length;
  let clean;
  const begin = () => {
    const old = shuffle([...ws.map(wordItem), ...qs.map(askItem)]), items = [];
    const neu = fresh.map(wordItem); while (old.length || neu.length) { items.push(...old.splice(0, 2), ...neu.splice(0, 1)); }
    main.replaceChildren(); clean = play(main, { title: 'Nhiệm vụ hôm nay', back: '#/', items, again: () => { clean?.(); main.replaceChildren(); clean = today(main); } });
  };
  const row = (p, k, t) => k > 0 && h('li', {}, px(p), h('b', {}, `${k}`), h('span', {}, t));
  if (n) put(main, h('section', { class: 'brief' }, h('h1', {}, 'Nhiệm vụ hôm nay'),
    h('ul', { class: 'loadout' }, row('🧩', ws.length, 'từ cần ôn'), row('🩹', qs.length, 'câu từng làm sai'), row('✨', fresh.length, 'từ mới')),
    all > ws.length + qs.length && h('p', { class: 'muted' }, `Còn ${all - ws.length - qs.length} thẻ nữa đang chờ, chia thành nhiều lượt cho đỡ mệt.`),
    h('button', { class: 'btn huge', type: 'button', onclick: begin }, 'Bắt đầu')), why());
  else {
    const f = Object.values(db.cards).map((c) => c.d).sort((a, b) => a - b)[0], s = nextStage();
    put(main, h('section', { class: 'brief' }, h('h1', {}, 'Hôm nay xong rồi!'), h('p', {}, f ? `Thẻ kế tiếp đến hạn ${when(Math.max(1, daysTo({ d: f })))}. Nghỉ cũng là một phần của việc nhớ lâu.` : 'Chưa có thẻ nào trong lịch ôn.'),
      h('div', { class: 'row wrap center' }, h('a', { class: 'btn', href: '#/de' }, 'Làm một đề'), h('a', { class: 'btn quiet', href: '#/tu-vung' }, 'Chơi với từ vựng'), s && h('a', { class: 'btn quiet', href: `#/hoc/${s.unit}-${s.stage}` }, stageLabel(stagePlan(s.unit, s.stage)).replace(' này', ' mới')))), why());
  }
  return () => clean?.();
}

export const BOSS = { 1: '👾', 2: '🐉', 3: '🤖', 4: '👹', 5: '👻', 6: '🐙' };
export function learn(main, key) {
  const [u, s] = key.split('-'), unit = +u; let clean;
  if (!UNITS.some((x) => x.unit === unit) || !(s === 'boss' || (+s >= 1 && +s <= STAGES))) { location.hash = '#/tu-vung'; return; }
  const again = () => { clean?.(); main.replaceChildren(); clean = learn(main, key); };
  if (s === 'boss') {
    const met = unitWords(unit).filter(known);
    if (met.length < 5) { put(main, h('a', { class: 'back', href: '#/tu-vung' }, icon('back'), 'Bản đồ từ vựng'), h('section', { class: 'brief' }, px(BOSS[unit], 'boss-pic'), h('h1', {}, 'Trùm còn đang ngủ'), h('p', {}, `Học ít nhất 5 từ của Unit ${unit} rồi quay lại đánh trùm. Bạn mới gặp ${met.length} từ.`), h('a', { class: 'btn', href: `#/hoc/${unit}-1` }, 'Học chặng 1'))); return; }
    clean = play(main, { title: `Trùm Unit ${unit}`, back: '#/tu-vung', boss: BOSS[unit], items: shuffle(met).slice(0, 10).map(wordItem), again, onEnd: (rate) => { const k = `trum-${unit}`; if ((db.best[k] ?? -1) < rate) { db.best[k] = rate; save(); } } });
  } else clean = play(main, { title: `Unit ${unit}, chặng ${s}`, back: '#/tu-vung', items: stagePlan(unit, +s).words.map(wordItem), again });
  return () => clean?.();
}
