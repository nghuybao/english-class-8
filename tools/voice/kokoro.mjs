// Đọc tiếng Anh bằng Kokoro (Apache 2.0). Thư mục cài kokoro-js nằm ngoài repo và được truyền vào.
import { createRequire } from 'module'; import { pathToFileURL } from 'url'; import path from 'path'; import fs from 'fs';

export const SR = 24000;
// Kokoro không có giọng thiếu niên. Đây là hai giọng Anh trẻ và rõ nhất khi chấm thử; up > 1 thì tông cao hơn nhưng phụ âm mờ đi.
export const CAST = { A: { voice: 'bf_isabella', up: 1 }, B: { voice: 'bm_fable', up: 1.05 } };

// Tên riêng và từ mà bộ phiên âm espeak đọc sai so với sách.
const SAY = {
  Tet: 'tˈɛt', Mai: 'mˈI', Hoa: 'hwˈɑː', Minh: 'mˈɪn', Tay: 'tˈI', Hung: 'hˈʌŋ', 'Phu Tho': 'fˌuː tˈQ', Lan: 'lˈan', Ede: 'ˈAdA', 'Viet Nam': 'vjˌɛtnˈam', Tuan: 'twˈɑːn', Hmong: 'mˈɒŋ', Phong: 'fˈɒŋ', Cham: 'ʧˈam', Dao: 'zˈW', Hue: 'hwˈA', 'Ha Long': 'hˌɑː lˈɒŋ', 'Quang Ninh': 'kwˌaŋ nˈɪn', 'Lao Cai': 'lˌW kˈI', 'Mu Cang Chai': 'mˌuː kˌaŋ ʧˈI', 'Ha Giang': 'hˌɑː zˈaŋ', 'Nha Trang': 'njˌɑː ʧˈaŋ', 'Sa Pa': 'sˌɑː pˈɑː', Duc: 'dˈʊk', dong: 'dˈɒŋ',
  live: 'lˈɪv', lives: 'lˈɪvz', 'our lives': 'ˌWə lˈIvz', lantern: 'lˈantən', lanterns: 'lˈantənz', mature: 'məʧˈʊə', bow: 'bˈW', Ms: 'mˈɪz', vast: 'vˈɑːst', upload: 'ˌʌplˈQd', midterm: 'mˌɪdtˈɜːm', 'combine harvester': 'kˌɒmbIn hˈɑːvɪstə', 'p.m.': 'pˌiː ˈɛm', 'a.m.': 'ˌA ˈɛm',
};
const NAMES = new RegExp(`(?<![A-Za-z])(${Object.keys(SAY).sort((a, b) => b.length - a.length).map((k) => k.replace(/\./g, '\\.')).join('|')})('s)?(?![A-Za-z])`, 'g');

// Từ một âm tiết trong sách không có dấu trọng âm; thiếu dấu thì Kokoro đọc lướt như từ phụ.
const stress = (ipa) => ipa.split(' ').map((w, i, all) => (/[ˈˌ]/.test(w) || /^(ɪn|ə|tə|ɒn)$/.test(w) ? w : `${all.length > 1 ? 'ˌ' : 'ˈ'}${w}`)).join(' ');
// Phiên âm trong sách hoặc của espeak → bảng âm giọng Anh mà Kokoro đã học.
export function toKokoro(ipa) {
  const V = 'aɑɒɔəɛɜiɪʊuʌAIWYQ';
  let s = ipa.normalize('NFC').replace(/ʔ/g, 't').replace(/ɐ/g, 'ə').replace(/ʲ/g, '').replace(/æ/g, 'a').replace(/eə/g, 'ɛː').replace(/eɪ/g, 'A').replace(/aɪ/g, 'I').replace(/aʊ/g, 'W').replace(/ɔɪ/g, 'Y').replace(/əʊ/g, 'Q').replace(/dʒ/g, 'ʤ').replace(/tʃ/g, 'ʧ').replace(/iə/g, 'ɪə').replace(/e/g, 'ɛ').replace(/r/g, 'ɹ').replace(/x/g, 'k');
  s = s.replace(/([ptkbdɡfvszʃʒʧʤθðn])([ln])(?=[ ptkbdɡfvszʃʒʧʤθðm]|$)/g, '$1ᵊ$2');
  return s.replace(new RegExp(`([ˈˌ])([^${V}ᵊ ˈˌ]+)`, 'g'), '$2$1');
}

export async function open(dir, threads = 4) {
  const req = createRequire(path.join(dir, 'package.json')), url = (p) => pathToFileURL(p).href;
  const { StyleTextToSpeech2Model, AutoTokenizer } = await import(url(path.join(dir, 'node_modules/@huggingface/transformers/dist/transformers.node.mjs'))), { phonemize } = await import(url(req.resolve('phonemizer')));
  const name = 'onnx-community/Kokoro-82M-v1.0-ONNX'; // q8: bản fp16 ra NaN khi chạy bằng CPU
  const model = await StyleTextToSpeech2Model.from_pretrained(name, { dtype: 'q8', device: 'cpu', session_options: { intraOpNumThreads: threads, interOpNumThreads: 1 } }), tokenizer = await AutoTokenizer.from_pretrained(name);
  const packs = {}, pack = (v) => (packs[v] ??= new Float32Array(fs.readFileSync(path.join(dir, 'node_modules/kokoro-js/voices', `${v}.bin`)).buffer.slice(0)));

  // espeak bỏ dấu câu, nên tách ra rồi ghép lại để giữ chỗ ngắt hơi.
  async function phones(text) {
    let out = '';
    const plain = text.replace(/[‘’]/g, "'").replace(/[“”"]/g, '').replace(/(\d),(?=\d{3})/g, '$1').replace(NAMES, '\u0001$1$2\u0001');
    for (const [i, piece] of plain.split('\u0001').entries()) {
      if (i % 2) { out += ` ${SAY[piece.replace(/'s$/, '')]}${piece.endsWith("'s") ? 'z' : ''} `; continue; }
      for (const bit of piece.split(/((?:[;:,.!?—–…]+(?=\s|$)|\s[–—])\s*)/)) {
        if (/^\s*[;:,.!?—–…]/.test(bit)) out += `${bit.trim().replace(/[–]/g, '—')[0]} `; else if (bit.trim()) out += ` ${toKokoro((await phonemize(bit.trim(), 'en-gb-x-rp')).join(' '))} `;
      }
    }
    return out.replace(/\s+/g, ' ').replace(/ ([;:,.!?…])/g, '$1').replace(/ðˈə(?= )/g, 'ðə').replace(/(^| )ˈA(?= )/g, '$1ə').replace(/(?<=[^ ˈˌ])ɪ(?=[ ;:,.!?…—]|$)/g, 'i').trim();
  }
  async function raw(ph, voice, speed = 1, min = 0) {
    const { input_ids } = tokenizer(ph, { truncation: true }), T = input_ids.constructor, n = Math.min(Math.max(input_ids.dims.at(-1) - 2, min), 509);
    const { waveform } = await model({ input_ids, style: new T('float32', pack(voice).slice(n * 256, n * 256 + 256), [1, 256]), speed: new T('float32', [speed], [1]) });
    if (waveform.data.some(Number.isNaN)) throw new Error(`mô hình ra NaN: ${ph}`);
    return waveform.data;
  }
  // up > 1: đọc chậm lại rồi phát nhanh lên, tốc độ giữ nguyên còn giọng cao và trẻ hơn.
  const speak = async (ph, { voice, up = 1 }, { speed = 1, min = 0 } = {}) => trim(faster(await raw(ph, voice, speed / up, min), up));
  const word = (ipa) => `${toKokoro(stress(ipa))}.`;
  return { phones, word, speak };
}

function faster(x, k) {
  if (k === 1) return x; const R = 12, fc = 1 / k, y = new Float32Array(Math.floor(x.length / k));
  for (let i = 0; i < y.length; i++) { const c = i * k, a = Math.ceil(c - R), b = Math.floor(c + R); let s = 0, w = 0; for (let j = a; j <= b; j++) { const t = j - c, h = (t ? Math.sin(Math.PI * fc * t) / (Math.PI * fc * t) : 1) * (0.5 + 0.5 * Math.cos(Math.PI * t / R)); s += (x[j] || 0) * h; w += h; } y[i] = s / w; }
  return y;
}
// Cắt lặng hai đầu nhưng chừa phần âm nhẹ: phụ âm như k, p, f rất nhỏ, cắt sát là mất chữ.
function trim(x) {
  const F = 120, rms = []; for (let i = 0; i + F <= x.length; i += F) { let e = 0; for (let j = 0; j < F; j++) e += x[i + j] ** 2; rms.push(Math.sqrt(e / F)); }
  const first = rms.findIndex((v) => v > 0.02), last = rms.length - 1 - [...rms].reverse().findIndex((v) => v > 0.012);
  const y = x.slice(Math.max(0, first * F - 0.11 * SR | 0), Math.min(x.length, last * F + 0.16 * SR | 0)), n = 0.008 * SR; let pk = 0;
  for (const v of y) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < y.length; i++) y[i] *= 0.85 / pk;
  for (let i = 0; i < n && i < y.length; i++) { y[i] *= i / n; y[y.length - 1 - i] *= i / n; }
  return y;
}
export function join(list, gap = 0.32) { const g = gap * SR | 0, out = new Float32Array(list.reduce((s, x) => s + x.length + g, -g)); let p = 0; for (const x of list) { out.set(x, p); p += x.length + g; } return out; }
// Bộ nén MP3 của Windows bỏ khoảng 0,1 giây cuối, nên chừa thêm lặng ở đuôi để không mất phụ âm cuối.
export function wav(file, speech) { const x = new Float32Array(speech.length + (0.14 * SR | 0)); x.set(speech); const b = Buffer.alloc(44 + x.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40); for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.max(-1, Math.min(1, x[i])) * 32767 | 0, 44 + i * 2); fs.writeFileSync(file, b); }
