import { h, icon } from './ui.js';
import { sky } from './sky.js';
import { px } from './pix.js';
import { db } from './store.js';
import { sound, sfx } from './sfx.js';
import { level, levelFloor, streak, dueKeys } from './srs.js';
import * as speech from './speech.js';
import { hub } from './hub.js';
import * as exam from './exam.js';
import * as practice from './practice.js';
import * as mission from './mission.js';
import { saga } from './map.js';
import { game } from './games.js';
import { stats } from './stats.js';

const NAV = [['#/', 'Đảo', '🏝️', /^#\/$/], ['#/de', 'Luyện đề', '🕹️', /^#\/(de|thi|ket-qua)/], ['#/on-tap', 'Ôn tập', '📖', /^#\/(on-tap|luyen|nhiem-vu)/], ['#/tu-vung', 'Từ vựng', '🧩', /^#\/(tu-vung|hoc)/], ['#/thong-ke', 'Thành tích', '🏆', /^#\/thong-ke/]];
const main = document.getElementById('main'), bar = document.getElementById('bar');
const nav = h('nav', { id: 'nav', 'aria-label': 'Chính' }), hud = h('div', { class: 'hud' });
bar.append(nav, hud);

function drawHud() {
  const lv = level(), lo = levelFloor(lv), hi = levelFloor(lv + 1), days = streak();
  hud.replaceChildren(
    h('span', { class: 'lv', title: `${db.xp} xu, còn ${hi - db.xp} xu để lên cấp ${lv + 1}` }, h('b', {}, `CẤP ${lv}`), h('span', { class: 'xp' }, h('i', { style: `width:${(db.xp - lo) / (hi - lo) * 100}%` }))),
    h('span', { class: 'fire', title: days ? `Học ${days} ngày liên tiếp` : 'Học một câu hôm nay để bắt đầu chuỗi ngày' }, px('🔥', days ? '' : 'off'), h('b', {}, `${days}`)),
    h('button', { class: 'icon-btn', type: 'button', 'aria-pressed': String(!sound.on), 'aria-label': sound.on ? 'Tắt âm thanh' : 'Bật âm thanh', onclick: () => { sound.on = !sound.on; if (!sound.on) speech.stop(); sfx('coin'); drawHud(); } }, icon(sound.on ? 'sound' : 'mute')));
}
addEventListener('hud', (e) => {
  drawHud();
  if (!e.detail?.up) return;
  sfx('level'); document.querySelector('.levelup')?.remove();
  const t = h('div', { class: 'levelup', role: 'status' }, px('⭐'), h('b', {}, `LÊN CẤP ${level()}`)); document.body.append(t); setTimeout(() => t.remove(), 2200);
});

let leave;
function route() {
  leave?.(); leave = null; speech.stop();
  document.querySelectorAll('dialog.ask').forEach((d) => d.close(''));
  document.querySelectorAll('.sheet,.scrim').forEach((x) => x.remove());
  const hash = location.hash || '#/';
  const [, a = '', b = ''] = hash.split('/').map(decodeURIComponent);
  const due = dueKeys().length;
  nav.replaceChildren(...NAV.map(([href, label, pic, re]) => h('a', { href, 'aria-current': re.test(hash) ? 'page' : null }, px(pic), h('span', {}, label), href === '#/on-tap' && due > 0 && h('i', { class: 'dot', 'aria-label': `${due} thẻ đến hạn` }, due > 99 ? '99' : `${due}`))));
  main.replaceChildren(); main.className = a || 'home';
  document.title = `${NAV.find((n) => n[3].test(hash))?.[1] || 'Đảo'} · Tiếng Anh 8`;
  scrollTo(0, 0); drawHud();
  leave = a === 'de' ? exam.hall(main) : a === 'thi' ? exam.exam(main) : a === 'ket-qua' ? exam.result(main, b)
    : a === 'nhiem-vu' ? mission.today(main) : a === 'hoc' ? mission.learn(main, b)
    : a === 'on-tap' ? (b ? practice.skill(main, b) : practice.hub(main)) : a === 'luyen' ? practice.run(main, b)
    : a === 'tu-vung' ? (b ? game(main, b) : saga(main)) : a === 'thong-ke' ? stats(main) : hub(main);
}
sky(document.getElementById('sky'));
addEventListener('pointerdown', (e) => { const t = e.target.closest('a, button'); if (t && !t.disabled && !t.matches('.opt, .chip, [data-mute]')) sfx('tap'); });
addEventListener('hashchange', route);
route();
