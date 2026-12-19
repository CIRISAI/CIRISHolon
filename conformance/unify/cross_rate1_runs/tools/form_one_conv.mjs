// CROSS-RATE-1 host check on the converged solve: form_one.mjs (c91001b9..) with the levels of form_levels_conv.mjs (TURN-ONE-2's solver, c1bf1178);
// each cell's line also counts the levels that do not converge (residual over 2 b_P after 40 steps), over its modes.
// CROSS-RATE-1 amendment 1 (CROSS_RATE1_AMEND1.md, sections 2 to 4): the form's side of "one rate" at every mode of a box's
// 15 cells, for o_1, o_2 and e_2. No table of the kernel is read.
//   node form_one.mjs <data root> <L>      writes <root>/form1/one_L<L>.txt, one row a cell, mode and start:
//   `<tag> <key> <i> hA seA hB seB G D512 | lhA lseA lhB lseB`, i = 1 (o_1), 2 (o_2), 4 (e_2): the form's half-rates over
//   beats 64-288 and 288-512 with their standard errors, its rate G over 64-512 and total decay -ln F(512); after the bar,
//   the same half-rates of the single dominant level (P-ONELEVEL). Values in hex bits.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { levels, e2Start, formF, oneLevelF } from './form_levels_conv.mjs';
const T = 512, HALF = 288, TOK = 54;
const dv = new DataView(new ArrayBuffer(8)); const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); }; const hx = (x) => { dv.setFloat64(0, x); return dv.getBigUint64(0).toString(16); };
// minus the least-squares slope of ln F over [a, b] and its standard error sqrt(SSR / (n - 2) / S_tt)
export const fitSe = (F, a, b) => { const n = b - a + 1; let st = 0, sy = 0; for (let t = a; t <= b; t++) { st += t; sy += Math.log(F[t - 1]); } const mt = st / n, my = sy / n; let stt = 0, sty = 0; for (let t = a; t <= b; t++) { const y = Math.log(F[t - 1]); stt += (t - mt) ** 2; sty += (t - mt) * (y - my); } const sl = sty / stt; let ssr = 0; for (let t = a; t <= b; t++) { const r = Math.log(F[t - 1]) - my - sl * (t - mt); ssr += r * r; } return [-sl, Math.sqrt(ssr / (n - 2) / stt)]; };
const STR = [['78', 0.875], ['34', 0.75], ['12', 0.5], ['14', 0.25], ['18', 0.125]];
const tag = (j, sfx) => (sfx === '12' ? `C${j}` : j === 1 ? `C${sfx}` : `C${j}x${sfx}`);
const ROOT = process.argv[2], L = Number(process.argv[3]);
const turns = {}; for (const w of readFileSync(`${ROOT}/turns.txt`, 'utf8').split('\n').filter(Boolean).map((l) => l.split(' '))) turns[`${w[0]}|${w[1]}`] = fx(w[2]);
const r2 = Math.SQRT1_2; const odd = (pa, pb) => { const s = [0, 0, 0, 0, 0, 0]; s[pa] = r2; s[pb] = -r2; return s; };
const out = []; mkdirSync(`${ROOT}/form1`, { recursive: true });
for (const j of [0, 1, 2]) for (const [sfx, t] of STR) {
  const tg = tag(j, sfx), eps = turns[`${L}|${j}`]; let n = 0, ne = 0, nc = 0;
  for (const line of readFileSync(`${ROOT}/L${L}/${tg}.req.ref`, 'utf8').split('\n').filter(Boolean)) {
    const w = line.split(' '); const key = w[1]; if (fx(w[2]) !== eps) throw new Error(`turn of ${tg} ${key}`);
    const lv = levels(L, TOK, Number(key), eps, eps, t); const e2 = e2Start(w.slice(4, 10).map(fx)); if (!e2) ne++;
    for (const [i, s] of [[1, odd(4, 2)], [2, odd(5, 1)], [4, e2]]) { if (!s) continue;
      const F = formF(lv, s), P = oneLevelF(lv, s, T); const [hA, seA] = fitSe(F, 64, HALF), [hB, seB] = fitSe(F, HALF, T), [G] = fitSe(F, 64, T); const [lA, lsA] = fitSe(P, 64, HALF), [lB, lsB] = fitSe(P, HALF, T);
      out.push(`${tg} ${key} ${i} ${[hA, seA, hB, seB, G, -Math.log(F[T - 1])].map(hx).join(' ')} | ${[lA, lsA, lB, lsB].map(hx).join(' ')}`); }
    n++; nc += lv.filter((l) => !l.conv).length; }
  console.log(`form_one box ${L} ${tg} (t = ${t}, eps ${eps.toExponential(9)}): ${n} modes, e_2 start missing at ${ne}; levels not converged ${nc} of ${6 * n}`);
}
writeFileSync(`${ROOT}/form1/one_L${L}.txt`, out.join('\n') + '\n'); console.log(`DONE form_one_conv L${L}`);
