// s8_envelope.mjs -- scratch read 8: which looks leave a stack outside the envelope |n - g| <= 4 (kept in the bank)
import { fresh, begin, look, frames, frame, away, place, bankRecords, genColumns, colOf } from './lib.mjs';
const LIST = [[512, 512], [128, 896], [896, 128], [256, 256], [768, 768], [384, 640], [640, 384], [64, 64], [448, 576], [192, 832], [832, 192], [320, 320], [704, 704], [576, 448], [960, 960], [0, 512]];
let stacks = 0, outN = 0; const hist = {};
for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (const off of LIST) {
  const home = [40n + BigInt(a), 40n + BigInt(b), 7n];
  const s = begin(fresh(), home), G = genColumns(s);
  look(s, off[0], off[1]); frames(s, 24); away(s); frame(s); place(s, [home[0] + 9000n, home[1], home[2]]);
  for (const rec of bankRecords(s)) {
    const d = rec.n - G.count[colOf(rec.X, rec.Y)]; stacks++; hist[d] = (hist[d] ?? 0) + 1;
    if (Math.abs(d) > 4) { outN++; console.log(`focus (${home.join(', ')}), look (${off.join(', ')}), 24 frames: stack (${rec.X}, ${rec.Y}, ${rec.Z}) holds ${rec.n} against the record's ${G.count[colOf(rec.X, rec.Y)]}`); }
  }
}
console.log(`${stacks} stacks left changed over 144 looks; ${outN} outside the envelope; n - g: ${JSON.stringify(Object.fromEntries(Object.entries(hist).sort((x, y) => x[0] - y[0])))}`);
process.exit(0);
