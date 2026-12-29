// Giọng đọc tạo sẵn (audio/*.mp3). Mỗi file đặt tên theo mã băm của người nói và câu, nên không cần bảng tra.
import { CLIPS, VOICE } from '../data/clips.js';

export function clipId(text, who = 'A') {
  const s = `${who}|${String(text).replace(/[’‘]/g, "'").replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim()}`;
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
const have = new Set(CLIPS.split(' '));
// Đường dẫn file cho cả đoạn; thiếu một câu thì trả null để dùng giọng máy cho đồng nhất.
export const clipsFor = (script) => { const ids = script.map(([who, t]) => clipId(t, who)); return ids.every((id) => have.has(id)) ? ids.map((id) => `audio/${id}.mp3?v=${VOICE}`) : null; };
