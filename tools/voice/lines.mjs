// Mọi từ và câu tiếng Anh mà web đọc thành tiếng: [người nói, câu, phiên âm sách nếu là từ vựng].
import { UNITS } from '../../data/vocab.js';
import { EXTRA } from '../../data/extra-sets.js';
import { SKILL_PICS } from '../../data/pics.js';
import { EXAMS, SKILLS, everyQuestion, spoken, trapLine } from '../../js/bank.js';
import { clipId } from '../../js/clips.js';

export function voiceLines() {
  const out = new Map(), add = (text, who = 'A', ipa) => { if (text) out.set(clipId(text, who), { id: clipId(text, who), who, text, ipa }); };
  for (const q of everyQuestion()) add(spoken(q));
  for (const s of Object.values(SKILLS)) for (const [, right] of s.traps) add(trapLine(right));
  for (const [, line] of Object.values(SKILL_PICS)) add(line);
  for (const p of [...EXAMS.flatMap((e) => e.parts), ...EXTRA]) for (const [who, t] of p.script || []) add(t, who);
  for (const w of UNITS.flatMap((u) => u.words)) { add(w[4].replace(/\*/g, '')); add(w[0], 'A', w[2]); }
  return [...out.values()];
}
