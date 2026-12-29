import { h, icon } from './ui.js';
import * as exam from './exam.js';
import * as practice from './practice.js';
import { stats } from './stats.js';
import { vocab, game } from './games.js';

const NAV = [['#/', 'Luyện đề', 'exam', /^#\/(thi|ket-qua.*)?$/], ['#/on-tap', 'Ôn tập', 'review', /^#\/(on-tap|luyen)/], ['#/tu-vung', 'Từ vựng', 'vocab', /^#\/tu-vung/], ['#/thong-ke', 'Thống kê', 'stats', /^#\/thong-ke/]];
const main = document.getElementById('main'), nav = document.getElementById('nav');
let leave;

function route() {
  leave?.(); leave = null;
  document.querySelectorAll('dialog.ask').forEach((d) => d.close(''));
  const hash = location.hash || '#/';
  const [, a = '', b = ''] = hash.split('/').map(decodeURIComponent);
  nav.replaceChildren(...NAV.map(([href, label, ic, re]) => h('a', { href, 'aria-current': re.test(hash) ? 'page' : null }, icon(ic), label)));
  main.replaceChildren(); main.className = a || 'home';
  const name = NAV.find((n) => n[3].test(hash))?.[1] || 'Luyện đề';
  document.title = `${name} · Tiếng Anh 8`;
  window.scrollTo(0, 0);
  leave = a === 'thi' ? exam.exam(main) : a === 'ket-qua' ? exam.result(main, b)
    : a === 'on-tap' ? (b ? practice.skill(main, b) : practice.hub(main)) : a === 'luyen' ? practice.run(main, b)
    : a === 'tu-vung' ? (b ? game(main, b) : vocab(main)) : a === 'thong-ke' ? stats(main) : exam.home(main);
}
addEventListener('hashchange', route);
route();
