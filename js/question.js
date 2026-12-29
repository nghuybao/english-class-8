import { h, rich, esc, icon, shuffle, seeded } from './ui.js';
import { isRight, isBlank, rightText, SKILLS } from './bank.js';
import * as speech from './speech.js';
import { sfx } from './sfx.js';

export const speaker = (text, label) => h('button', { class: 'icon-btn', type: 'button', 'aria-label': label || `Nghe: ${text}`, onclick: (e) => { e.stopPropagation(); speech.say(text); } }, icon('sound'));

const L = 'ABCD';
const ASK = { pron: 'Chọn từ có phần gạch chân phát âm khác.', stress: 'Chọn từ có trọng âm khác.' };

function prompt(q, base) {
  if (q.type === 'error') {
    let i = 0;
    return esc(q.q).replace(/\[([^\]]+)\]/g, (_, t) => `<u class="err">${t}<sub>${L[i++]}</sub></u>`);
  }
  if (q.type === 'cloze') return `Chỗ trống (${q.q.replace(/\D/g, '') * 1 + base})`;
  if (q.kind === 'order') return 'Sắp xếp thành câu hoàn chỉnh.';
  return rich(q.q || ASK[q.type] || '');
}

// value: đáp án hiện tại; reveal: hiện đúng/sai và lời giải; base: số câu đứng trước đoạn văn
export function question(q, { n, value, onChange, reveal = false, base = 0, showPrompt = true, seed = '', stem = false }) {
  // Mỗi lượt làm có hạt giống riêng nên vị trí A, B, C, D đổi, không học vẹt chữ cái được.
  const perm = seed && q.kind === 'choice' && q.type !== 'error' ? shuffle(q.o.map((_, i) => i), seeded(q.id + seed)) : q.perm;
  let val = value;
  const set = (v) => { val = v; onChange?.(v); };
  const label = `q-${q.id}`;
  const root = h('div', { class: 'q', id: `cau-${n ?? q.id}`, tabindex: '-1' });
  const text = prompt(q, base);
  root.append(h('p', { class: 'q-text', id: label },
    n && h('span', { class: 'q-n' }, `${n}`),
    showPrompt || n == null ? h('span', { html: text }) : null));

  if (stem) return root;
  if (q.kind === 'choice') {
    const box = h('div', { class: `opts ${q.o.every((o) => o.length < 16) ? 'short' : ''}`, role: 'radiogroup', 'aria-labelledby': label });
    const btns = perm.map((oi, i) => {
      const b = h('button', {
        class: 'opt', type: 'button', role: 'radio', 'aria-checked': String(val === oi), disabled: reveal,
        onclick: () => { sfx('tap'); set(oi); btns.forEach((x, j) => x.setAttribute('aria-checked', String(perm[j] === oi))); },
        onkeydown: (e) => {
          const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
          if (d) { e.preventDefault(); btns[(i + d + btns.length) % btns.length].focus(); }
        },
      }, h('span', { class: 'let' }, L[i]), h('span', { html: rich(q.o[oi]) }));
      if (reveal) {
        if (oi === q.right) { b.classList.add('right'); b.append(icon('check', 'Đáp án đúng')); }
        else if (oi === val) { b.classList.add('wrong'); b.append(icon('cross', 'Bạn chọn sai')); }
      }
      return b;
    });
    box.append(...btns); root.append(box);
  } else if (q.kind === 'input') {
    const ok = isRight(q, val);
    root.append(h('input', {
      class: `fill ${reveal ? (ok ? 'right' : 'wrong') : ''}`, type: 'text', value: val || '', disabled: reveal, placeholder: 'Viết đáp án', 'aria-labelledby': label,
      autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', maxlength: 40,
      oninput: (e) => set(e.target.value),
    }));
  } else {
    const wrap = h('div', { class: 'order' });
    const draw = (focus) => {
      const cur = val || [];
      const ok = isRight(q, cur);
      wrap.replaceChildren(
        h('div', { class: `built ${reveal ? (ok ? 'right' : 'wrong') : ''}`, 'aria-label': 'Câu đang ghép' },
          cur.length ? cur.map((i, k) => h('button', { class: 'chip', type: 'button', disabled: reveal, title: 'Chạm để bỏ ra', onclick: () => { set(cur.filter((_, j) => j !== k)); draw(true); } }, q.words[i]))
            : h('span', { class: 'hint' }, reveal ? '(bỏ trống)' : 'Chạm vào từ bên dưới'),
          cur.length === q.words.length && h('b', {}, q.end)),
        ...(reveal ? [] : [h('div', { class: 'bank' }, q.perm.map((i) => h('button', { class: 'chip', type: 'button', disabled: cur.includes(i), onclick: () => { sfx('tap'); set([...cur, i]); draw(true); } }, q.words[i])))]));
      if (focus) wrap.querySelector('.bank .chip:not(:disabled)')?.focus({ preventScroll: true });
    };
    draw(); root.append(wrap);
  }

  if (reveal) {
    const ok = isRight(q, val), blank = isBlank(q, val);
    root.append(h('div', { class: `why ${ok ? 'ok' : 'no'}` },
      h('p', { class: 'verdict' }, ok ? 'Đúng' : blank ? 'Bỏ trống' : 'Sai',
        !ok && h('span', {}, ' · Đáp án: ', h('b', { html: rich(rightText(q)) }))),
      h('p', {}, q.ex),
      SKILLS[q.skill] && h('a', { href: `#/on-tap/${q.skill}` }, `Ôn: ${SKILLS[q.skill].name}`)));
  }
  return root;
}

export function passage(p, base = 0, title) {
  const html = p.passage.split('\n\n').map((t) => `<p>${rich(t).replace(/\{(\d+)\}/g, (_, i) => `<span class="gap">(${i * 1 + base})</span>`)}</p>`).join('');
  return h('div', { class: 'passage', lang: 'en', html, 'aria-label': title || 'Đoạn văn' });
}

export function player(script, { transcript = false } = {}) {
  let on = false, times = 0;
  const btn = h('button', { class: 'btn', type: 'button' });
  const note = h('span', { class: 'muted' });
  const text = h('div', { class: 'passage script', lang: 'en', hidden: !transcript }, script.map(([w, t]) => h('p', {}, new Set(script.map((s) => s[0])).size > 1 && h('b', {}, `${w}: `), t)));
  const draw = () => {
    btn.replaceChildren(icon(on ? 'stop' : 'sound'), on ? 'Dừng' : times ? 'Nghe lại' : 'Nghe');
    note.textContent = on ? 'Đang đọc…' : times ? `Đã nghe ${times} lần. Khi thi thật thường được nghe 2 lần.` : 'Đọc các câu hỏi trước khi nghe.';
  };
  btn.onclick = async () => {
    if (on) { speech.stop(); on = false; return draw(); }
    const fail = () => { on = false; draw(); text.hidden = false; note.textContent = 'Trình duyệt này chưa đọc được tiếng Anh. Bạn đọc lời thoại bên dưới, hoặc mở bằng Chrome, Edge hay Safari.'; };
    if (!(await speech.ready(script))) return fail();
    on = true; draw();
    speech.play(script, { onDone: () => { on = false; times++; draw(); }, onFail: fail });
  };
  draw();
  return h('div', { class: 'player' }, h('div', { class: 'row' }, btn, note), text);
}
