// Hàm dựng DOM, định dạng chữ, hộp thoại.
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') el.style.cssText = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(kid));
  }
  return el;
}

// Như append/replaceChildren nhưng bỏ qua null, false và nhận mảng lồng nhau.
const flat = (kids) => kids.flat(Infinity).filter((k) => k != null && k !== false && k !== '');
export const put = (el, ...kids) => el.append(...flat(kids));
export const fill = (el, ...kids) => el.replaceChildren(...flat(kids));

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// *nhấn mạnh*  [gạch chân]  ______  {1}
export function rich(s) {
  return esc(s)
    .replace(/\*([^*]+)\*/g, '<b class="key">$1</b>')
    .replace(/\[([^\]]+)\]/g, '<u>$1</u>')
    .replace(/_{3,}/g, '<span class="blank" role="img" aria-label="chỗ trống"></span>');
}

export const shuffle = (a, rnd = Math.random) => {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};

// Bộ sinh số ngẫu nhiên có hạt giống: cùng một câu luôn xáo ra cùng một thứ tự.
export function seeded(str) {
  let x = 2166136261;
  for (const c of str) x = Math.imul(x ^ c.charCodeAt(0), 16777619);
  return () => {
    x = (x + 0x6d2b79f5) | 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const num = (n) => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
export const day = (t) => new Date(t).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function ask({ title, body, ok, cancel = 'Quay lại', danger }) {
  return new Promise((done) => {
    const dlg = h('dialog', { class: 'ask', 'aria-labelledby': 'ask-t' },
      h('h2', { id: 'ask-t' }, title), h('p', {}, body),
      h('div', { class: 'row end' },
        h('button', { class: 'btn quiet', onclick: () => dlg.close('') }, cancel),
        h('button', { class: danger ? 'btn danger' : 'btn', onclick: () => dlg.close('ok') }, ok)));
    dlg.addEventListener('close', () => { dlg.remove(); done(dlg.returnValue === 'ok'); });
    document.body.append(dlg);
    dlg.showModal();
  });
}

const P = {
  exam: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>',
  review: '<path d="M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM22 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/>',
  vocab: '<rect x="3" y="7" width="13" height="13" rx="2.5"/><path d="M8 7V5.500A2.500 2.500 0 0 1 10.500 3h8A2.500 2.500 0 0 1 21 5.500v8a2.500 2.500 0 0 1-2.500 2.500H16M7 16l2.500-6 2.500 6M7.800 14h3.400"/>',
  stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  sound: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  cross: '<path d="M6 6l12 12M18 6L6 18"/>',
  heart: '<path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>',
};
export const icon = (name, label) => h('span', { class: 'ico', 'aria-hidden': label ? null : 'true', role: label ? 'img' : null, 'aria-label': label, html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[name]}</svg>` });
