// lays the second edition's numbers in the trial module: lay2(m, file) ; file { rate, cut, numbers (136, the contacts'), turn: { rate, cut, band, numbers: 4 x 19 } }
import { readFileSync } from 'node:fs';
export const UCON5 = 0x68F3400, TURN5 = 0x68F5400, TERM5_ROW7 = null;
export function lay2(m, file) { const J = typeof file === 'string' ? JSON.parse(readFileSync(file)) : file, d = m.d ?? new DataView(m.X.memory.buffer), at = UCON5 + 2048;
  if (J.numbers) { if (Math.abs(d.getFloat64(at + 8, true) - J.rate) > 1e-12) throw new Error(`the contact's rate stands at ${d.getFloat64(at + 8, true)}, the file's is ${J.rate}`);
    for (let k = 0; k < 6; k++) for (let i = 0; i < 34; i++) if (k < 4 || J.numbers.length > 136) d.setFloat64(at + 64 + (544 * (k >> 1)) + (16 * i) + (8 * (k & 1)), J.numbers[(34 * k) + i] ?? 0, true); }
  const t = J.turn; for (let i = 0; i < 128 + 640; i += 8) d.setFloat64(TURN5 + i, 0, true);
  if (t) { [t.rate, t.cut, t.band, 1.0].forEach((x, i) => d.setFloat64(TURN5 + (8 * i), x, true)); for (let k = 0; k < 4; k++) for (let i = 0; i < 19; i++) d.setFloat64(TURN5 + 64 + (160 * k) + (8 * i), t.numbers[(19 * k) + i], true); }
  return m; }
