// Tạo trang nghe thử để chọn giọng: node tools/voice/audition.mjs <thư mục cài kokoro-js>, rồi mở tools/voice/thu/index.html
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
import { CAST, open, join, wav } from './kokoro.mjs';
import { clipId } from '../../js/clips.js';

const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, 'thu'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'thu-'));
const GROUPS = [
  ['Giọng nữ', 'Đọc từ vựng, câu ví dụ và vai nữ trong bài nghe.', 'A', [['Isabella', 'bf_isabella', 1, 'Trẻ, rõ từng chữ nhất'], ['Isabella tuổi teen', 'bf_isabella', 1.1, 'Vẫn Isabella, nâng tông như học sinh, phụ âm hơi mờ'], ['Emma', 'bf_emma', 1, 'Trầm, chững chạc hơn'], ['Alice', 'bf_alice', 1, 'Cao nhất, đọc hơi chậm'], ['Lily', 'bf_lily', 1, 'Nhẹ và mềm']]],
  ['Giọng nam', 'Vai nam trong bài nghe.', 'B', [['Fable', 'bm_fable', 1.05, 'Trẻ, rõ từng chữ nhất'], ['Fable tuổi teen', 'bm_fable', 1.15, 'Vẫn Fable, nâng tông như học sinh'], ['George', 'bm_george', 1, 'Cao, đọc chậm rãi'], ['Daniel', 'bm_daniel', 1, 'Nhanh và gọn'], ['Lewis', 'bm_lewis', 1, 'Trầm nhất']]],
];
const DOUBT = ['kit', 'herd', 'stretch', 'peer', 'igloo']; // từ mà bộ nhận dạng vẫn nghe lẫn
const IPA = 'ˈfestɪvl', LINE = 'We dance and sing at the village festival. Would you like to come with us?';
const k = await open(process.argv[2]), text = await k.phones(LINE);
for (const [, , , list] of GROUPS) for (const [name, voice, up] of list) wav(path.join(tmp, `${voice}-${Math.round(up * 100)}.wav`), join([await k.speak(k.word(IPA), { voice, up }), await k.speak(text, { voice, up })], 0.18));
fs.mkdirSync(out, { recursive: true });
execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(here, 'mp3.ps1'), '-From', tmp, '-To', out], { stdio: 'inherit' });
fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nghe thử giọng đọc</title><link rel="stylesheet" href="../../../css/style.css">
<style>body{padding:1.5rem 1rem 4rem}main{max-width:44rem;margin:auto}h2{margin:2.2rem 0 .2rem}ul{list-style:none;padding:0;margin:1rem 0 0;display:grid;gap:.7rem}li{display:grid;grid-template-columns:auto 1fr;gap:.9rem;align-items:center;padding:.7rem .9rem;border-radius:.9rem;background:#fff;color:#1c1b3a}li p,li b{margin:0;color:inherit}li p{opacity:.75}li span{white-space:nowrap;margin-left:.4rem;font-size:.85rem;background:#1c1b3a;color:#fff;border-radius:1rem;padding:.2rem .7rem}li .btn{min-width:6.2rem}</style>
<main><h1>Nghe thử giọng đọc</h1><p>Mười mẫu đọc cùng một từ và một câu: <i lang="en">festival. ${LINE}</i></p>
${GROUPS.map(([title, sub, role, list]) => `<h2>${title}</h2><p>${sub}</p><ul>${list.map(([name, voice, up, note]) => `<li><button class="btn" type="button" data-src="${voice}-${Math.round(up * 100)}.mp3" aria-label="Nghe ${name}">Nghe</button><div><b>${name}</b>${CAST[role].voice === voice && CAST[role].up === up ? ' <span>Đang dùng</span>' : ''}<p>${note}</p></div></li>`).join('')}</ul>`).join('\n')}
<h2>Từ cần nghe lại</h2><p>Máy chấm chưa chắc năm từ này đã rõ. Đây là file đang dùng trên web.</p><ul>${DOUBT.map((w) => `<li><button class="btn" type="button" data-src="../../../audio/${clipId(w)}.mp3" aria-label="Nghe ${w}">Nghe</button><div><b lang="en">${w}</b></div></li>`).join('')}</ul>
</main><script>const a=new Audio();let on;const off=()=>{if(on)on.textContent='Nghe';on=null};a.onended=off;document.querySelectorAll('[data-src]').forEach(b=>b.onclick=()=>{const same=on===b;a.pause();off();if(same)return;on=b;b.textContent='Dừng';a.src=b.dataset.src;a.play()});</script></html>`);
console.log('Mở tools/voice/thu/index.html');
