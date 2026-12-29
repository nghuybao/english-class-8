// Tạo giọng đọc cho mọi từ và câu còn thiếu. Chỉ chạy trên Windows (dùng bộ nén MP3 có sẵn).
//   1. Ở một thư mục ngoài repo:  npm install kokoro-js --ignore-scripts
//   2. node tools/voice/make.mjs <thư mục đó>            chỉ tạo file còn thiếu, xoá file thừa
//      node tools/voice/make.mjs <thư mục đó> --all      tạo lại hết, dùng khi đổi giọng trong kokoro.mjs
//   Khoảng 3 giây mỗi đoạn. Thêm --tmp=<thư mục> thì lần sau chạy tiếp được nếu bị ngắt giữa chừng.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawn, execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
import { CAST, open, join, wav } from './kokoro.mjs';
import { voiceLines } from './lines.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.join(here, '../..'), out = path.join(repo, 'audio'), [dir, ...flags] = process.argv.slice(2);
if (!dir) { console.error('Thiếu thư mục đã cài kokoro-js. Xem đầu file.'); process.exit(1); }
const opt = (k) => flags.find((f) => f.startsWith(`--${k}=`))?.split('=')[1], shard = opt('shard'), tmp = opt('tmp') || fs.mkdtempSync(path.join(os.tmpdir(), 'giong-'));
const lines = voiceLines(), need = lines.filter((l) => flags.includes('--all') || !fs.existsSync(path.join(out, `${l.id}.mp3`))).sort((a, b) => !a.ipa - !b.ipa); // từ vựng trước
// Từ nào đọc chưa rõ thì chỉnh ở đây: { speed, min, end, up }
const TUNE = { crop: { end: '' }, pray: { end: '' }, greet: { end: '' }, forum: { min: 10 }, carp: { min: 10 } };

if (shard) {
  os.setPriority(10); const [i, n] = shard.split('/').map(Number), k = await open(dir, 2);
  for (const l of need.filter((_, j) => j % n === i)) {
    if (fs.existsSync(path.join(tmp, `${l.id}.wav`))) continue; // chạy dở lần trước với cùng --tmp
    const list = /^[\w-]+(?: [\w-]+)?(?:\. [\w-]+(?: [\w-]+){0,2})+\.?$/.test(l.text); // "cook. school. food. boot"
    if (l.ipa) { const t = TUNE[l.text] || {}; wav(path.join(tmp, `${l.id}.wav`), await k.speak(k.word(l.ipa).slice(0, -1) + (t.end ?? '.'), { ...CAST[l.who], ...(t.up ? { up: t.up } : {}) }, t)); }
    else if (list) { const parts = []; for (const w of l.text.replace(/\.$/, '').split('. ')) parts.push(await k.speak(`${await k.phones(w)}.`, CAST[l.who])); wav(path.join(tmp, `${l.id}.wav`), join(parts)); }
    else wav(path.join(tmp, `${l.id}.wav`), await k.speak(await k.phones(l.text), CAST[l.who]));
  }
} else {
  fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(tmp, { recursive: true }); console.log(`${lines.length} đoạn, cần tạo ${need.length}`);
  if (need.length) {
    const n = Math.min(3, need.length); // vài tiến trình song song, ưu tiên thấp để máy vẫn dùng được
    await Promise.all(Array.from({ length: n }, (_, i) => new Promise((ok, no) => spawn(process.execPath, ['--no-warnings', fileURLToPath(import.meta.url), dir, ...flags, `--shard=${i}/${n}`, `--tmp=${tmp}`], { stdio: ['ignore', 'ignore', 'inherit'] }).on('exit', (c) => (c ? no(new Error(`tiến trình ${i} lỗi`)) : ok())))));
    execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(here, 'mp3.ps1'), '-From', tmp, '-To', out], { stdio: 'inherit' });
  }
  const ids = new Set(lines.map((l) => l.id)); for (const f of fs.readdirSync(out)) if (!ids.has(f.replace('.mp3', ''))) fs.unlinkSync(path.join(out, f));
  const done = [...ids].filter((id) => fs.existsSync(path.join(out, `${id}.mp3`))).sort(), size = done.reduce((s, id) => s + fs.statSync(path.join(out, `${id}.mp3`)).size, 0);
  const stamp = need.length || !fs.existsSync(path.join(repo, 'data/clips.js')) ? Date.now().toString(36) : fs.readFileSync(path.join(repo, 'data/clips.js'), 'utf8').match(/VOICE = '(.*?)'/)[1];
  fs.writeFileSync(path.join(repo, 'data/clips.js'), `// Tạo bằng tools/voice/make.mjs, không sửa tay.\nexport const VOICE = '${stamp}';\nexport const CLIPS = '${done.join(' ')}';\n`);
  console.log(`Xong ${done.length}/${lines.length} file, ${(size / 1e6).toFixed(1)} MB`);
}
