// The count's word on the rotor whose answer is exact (B0's rotor): the table of second slopes by tableOf, its six
// springs, the count's weight; read afterwards and kept. No bar: a reading of the word's own program on a known case.
//   node countcheck.mjs A_kJmol T SAMPLES SEED OUT.json
import { readFileSync, writeFileSync } from 'node:fs';
import * as C from './core.mjs';
const [A_, T_, N_, SEED_, OUT] = process.argv.slice(2), af = Number(A_), TK = Number(T_), N = Number(N_), kT = C.GAS * TK, KS = 256.0;   // kJ/mol/A²
const body = C.bodyOf({ x: 0.7612930263722678, zo: -0.06664149509903294, zh: 0.5288244443211291 }), rnd = C.draws(Number(SEED_));
const grad = (c, a, g) => { g[0] = KS * c[0]; g[1] = KS * c[1]; g[2] = KS * c[2]; g[3] = af * a[5]; g[4] = -af * a[2]; g[5] = 0; return -af * a[8] + 0.5 * KS * (c[0] * c[0] + c[1] * c[1] + c[2] * c[2]); };
// the model's slopes against its own differences
{ const c = [0.1, -0.2, 0.05], a = C.spun([1, 0, 0, 0, 1, 0, 0, 0, 1], [0.4, -0.7, 0.3]), g = new Float64Array(6), h = 1e-5; grad(c, a, g); let worst = 0; for (let k = 3; k < 6; k++) { const d = [0, 0, 0]; d[k - 3] = h; const vp = grad(c, C.spun(a, d), new Float64Array(6)); d[k - 3] = -h; const vm = grad(c, C.spun(a, d), new Float64Array(6)); worst = Math.max(worst, Math.abs((vp - vm) / (2 * h) - g[k])); } if (!(worst < 1e-6)) throw new Error(`the rotor's slopes are not its differences: ${worst}`); }
const D = new Float64Array(N), EN = new Float64Array(N), Vs = new Float64Array(N), H = Array.from({ length: 6 }, () => new Float64Array(6)), g6 = new Float64Array(6);
let neg = 0;
for (let i = 0; i < N; i++) {
  const c = [0, 1, 2].map(() => Math.sqrt(kT / KS) * rnd.nor()), ba = af / kT, u = rnd.u(), ct = 1 + Math.log(u + (1 - u) * Math.exp(-2 * ba)) / ba, st = Math.sqrt(Math.max(0, 1 - ct * ct)), ph = 2 * Math.PI * rnd.u(), ps = 2 * Math.PI * rnd.u();
  const z = [st * Math.cos(ph), st * Math.sin(ph), ct], e1 = [Math.cos(ph) * ct, Math.sin(ph) * ct, -st], e2 = [-Math.sin(ph), Math.cos(ph), 0], x = e1.map((v, k) => Math.cos(ps) * v + Math.sin(ps) * e2[k]), y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], a = [...x, ...y, ...z];
  Vs[i] = grad(c, a, g6);
  const l = C.springs(C.tableOf(grad, c, a, body.u, H)); let any = false;
  for (const s of l) { D[i] += C.weight(s, kT); EN[i] += C.energyOf(s, kT); if (s < -1e-6) any = true; }
  if (any) neg++;
}
const est = C.jack(N, (lo, hi, a, b) => { let m = 0, sD = 0, se = 0, sV = 0, sDV = 0, sEN = 0, seV = 0, seEN = 0; for (let i = lo; i < hi; i++) { if (i >= a && i < b) continue; m++; const e = Math.exp(-D[i]); sD += D[i]; se += e; sV += Vs[i]; sDV += D[i] * Vs[i]; sEN += EN[i]; seV += e * Vs[i]; seEN += e * EN[i]; } return [kT * sD / m, -kT * Math.log(se / m), kT * sEN / m - (sDV / m - (sD / m) * (sV / m)), (seV + kT * seEN) / se - sV / m]; });
const exact = JSON.parse(readFileSync(new URL('./b0_exact.json', import.meta.url), 'utf8'));
const out = { a: af, T: TK, n: N, read: est[0], kept: est[1], read_E: est[2], kept_E: est[3], negatives: neg / N, exactF: exact.exactF, exactE: exact.exactE };
writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log(`the rotor in the field of ${af} kJ/mol at ${TK} K, ${N} places: the count read ${est[0][0].toFixed(4)} ± ${est[0][1].toFixed(4)} (${(est[0][0] / exact.exactF).toFixed(4)} of exact ${exact.exactF.toFixed(4)}), kept ${est[1][0].toFixed(4)} ± ${est[1][1].toFixed(4)} (${(est[1][0] / exact.exactF).toFixed(4)}); energy read ${est[2][0].toFixed(3)}, kept ${est[3][0].toFixed(3)}, exact ${exact.exactE.toFixed(3)}; a spring that pushes away at ${(100 * neg / N).toFixed(1)}% of places`);
