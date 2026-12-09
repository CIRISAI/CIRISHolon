// RIPPLES-3 amendment 1 item 6, step 5 (i): the job files of the D-W gates that form no moment of the doubling history, for
// ripples3_run.mjs. Each gate's own outputs only are logged (the mask): G-MOVER the mover's U, T1, T2, T3; G-TRIPLE TL; G-CONE TB.
// usage: node ripples3_jobs.mjs <phase> <out.jobs>   phase: g-mover, p-mover, g-triple, p-triple, g-cone, p-cone
import { writeFileSync } from 'node:fs';
const [phase, outPath] = process.argv.slice(2);
const hx = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true).toString(16).padStart(16, '0'); };
const dbl = [1, 2, 4, 8, 16, 32, 64, 128];
const P = {
  'g-mover': { name: 'mover', t: 1, pad: 0, mults: dbl, fs: [1, 2, 3, 4, 5, 6], mask: 15 },
  'p-mover': { name: 'mover-p', t: 1, pad: 0, mults: [1, 2, 5, 8, 16, 32, 64, 128], fs: [1, 2, 3, 4, 5], mask: 15 },
  'g-triple': { name: 'triple', t: 0, pad: 0, mults: [1, 3, 9, 27, 81, 1, 1, 1], fs: [1, 2, 3, 4], mask: 16 },
  'p-triple': { name: 'triple-p', t: 0, pad: 0, mults: [1, 2, 9, 27, 81, 1, 1, 1], fs: [1, 2, 3, 4], mask: 16 },
  'g-cone': { name: 'cone', t: 0, pad: 1, mults: dbl, fs: [1, 2, 3, 4, 5], mask: 32 },
  'p-cone': { name: 'cone-p', t: 0, pad: 1, mults: [1, 2, 8, 8, 16, 32, 64, 128], fs: [1, 2, 3, 4, 5], mask: 32 },
}[phase];
if (!P) { console.error(`unknown phase ${phase}`); process.exit(2); }
const lines = [`# RIPPLES-3 ${phase}: ${P.name}, t ${P.t}, pad ${P.pad}, multipliers ${P.mults.join(' ')}, mask ${P.mask}`];
for (const F of P.fs) {
  const h = P.mults.slice(0, F).reduce((a, b) => a + b, 0);
  const s = 2 * (h + P.pad) + 1;
  lines.push(`run ${P.name}-F${F} ${P.t} 0 ${P.pad} ${F} ${P.mults.join(' ')}`);
  // ydiv 2^F (the doubling's Y = D / 2^f), l = 3^F (G-TRIPLE's block side at f = j), reach 2^F - 1 (G-CONE's bound)
  lines.push(`mom ${F} 0 ${s * s * s} ${hx(2 ** F)} ${hx(3 ** F)} ${2 ** F - 1} ${P.mask}`);
}
writeFileSync(outPath, lines.join('\n') + '\n');
console.log(`${phase}: ${P.fs.length} builds, ${outPath}`);
