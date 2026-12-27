// LINE THREE, part 1 (on trial): reads a file of one.mjs: the exact word by the rings, the count read afterwards, the
// kept word of the whole law's springs, of the summed pairs' tables, of each pair's own table.
//   node read1.mjs PREFIX_T<kelvin> [--plant halfhbar|pairsum|secondpair|ring8|notriple] [--quiet]
// Writes PREFIX_T<kelvin>.read.json (with a plant: .read.<plant>.json) and prints the readings. All in kJ/mol.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import * as C from './core.mjs';
const args = process.argv.slice(2), NAME = args[0], PLANT = args.includes('--plant') ? args[args.indexOf('--plant') + 1] : '', QUIET = args.includes('--quiet');
const meta = JSON.parse(readFileSync(`${NAME}.json`, 'utf8')), buf = readFileSync(`${NAME}.bin`), rows = new Float64Array(buf.buffer, buf.byteOffset, buf.byteLength / 8);
const { n, T: TK, width: W, layout: L, P: PS, lam: LS } = meta, N = meta.rows, kT = C.GAS * TK, hb = PLANT === 'halfhbar' ? C.HB / 2 : C.HB;
// per place: the count's weight and its energy over kT, of the three kinds of springs
const D = new Float64Array(N), EN = new Float64Array(N), D2 = new Float64Array(N), EN2 = new Float64Array(N), DC = new Float64Array(N), ENC = new Float64Array(N);
const D1 = new Float64Array(N), D1S = new Float64Array(N); let negatives = 0, clipped = 0, traceMiss = 0;
// the springs of the table summed of pairs and triples (triples1.mjs), where they are there
const TRIFILE = `${NAME}.tri${PLANT === 'notriple' ? '.notriple' : ''}.bin`, HAS3 = existsSync(TRIFILE), D3 = new Float64Array(N), EN3 = new Float64Array(N);
const tri = HAS3 ? (() => { const b = readFileSync(TRIFILE); return new Float64Array(b.buffer, b.byteOffset, b.byteLength / 8); })() : null;
if (HAS3 && tri.length !== 6 * N) throw new Error('the triples\' file is not this file\'s');
const c1 = (hb / (2 * kT)) ** 2 / 6;
for (let i = 0; i < N; i++) {
  const o = i * W; let neg = false;
  for (let k = 0; k < 6; k++) { const l = rows[o + L.whole + k]; D[i] += C.weight(l, kT, 1, hb); EN[i] += C.energyOf(l, kT, 1, hb); if (l < 0) neg = true; const l2 = rows[o + L.summed + k]; D2[i] += C.weight(l2, kT, 1, hb); EN2[i] += C.energyOf(l2, kT, 1, hb); }
  if (HAS3) for (let k = 0; k < 6; k++) { const l = tri[6 * i + k]; D3[i] += C.weight(l, kT, 1, hb); EN3[i] += C.energyOf(l, kT, 1, hb); }
  let trP = 0, trS = 0, trW = 0, sc = 0;
  for (let k = 0; k < 6 * n; k++) { const l = rows[o + L.pairs + k]; DC[i] += C.weight(l, kT, 1, hb); ENC[i] += C.energyOf(l, kT, 1, hb); trP += l; sc += Math.abs(l); }
  for (let k = 0; k < 6; k++) { trS += rows[o + L.summed + k]; trW += rows[o + L.whole + k]; }
  D1[i] = c1 * trW; D1S[i] = c1 * trS; traceMiss = Math.max(traceMiss, Math.abs(trP - trS) / (sc + 1e-9));
  if (neg) negatives++;
  if (PLANT === 'pairsum') { D[i] = DC[i]; EN[i] = ENC[i]; }
  if (PLANT === 'secondpair') { DC[i] *= 2; ENC[i] *= 2; }   // a second pair, the first one again, added to the sum
}
void clipped;
const iP = PS.map((_, p) => p), top = PS.length - 1, ring = (i, p, q) => rows[i * W + L.rings + 3 * p + q], V = (i) => rows[i * W + L.v];
// the two rings that carry the answer to all copies: error as 1/P², the larger P twice the smaller (B0)
const [pa, pb] = PLANT === 'ring8' ? [0, 0] : [top - 1, top];
if (PLANT !== 'ring8' && PS[pb] !== 2 * PS[pa]) throw new Error('the two largest rings are not one twice the other');
const carry = (xa, xb) => (PLANT === 'ring8' ? xa : xb + (xb - xa) / 3);
const NAMES = [];
const est = C.jack(N, (lo, hi, a, b) => {
  const out = [], put = (name, v) => { if (lo === 0 && a === -1) NAMES.push(name); out.push(v); };
  let m = 0, sV = 0; const sc = [0, 0, 0], soo = new Float64Array(n);
  const sw = PS.map(() => [0, 0, 0]), swV = PS.map(() => 0), swc = PS.map(() => [0, 0, 0]), swoo = new Float64Array(n), swoor = new Float64Array(n), sw2 = PS.map(() => 0);
  const kinds = [[D, EN], [D2, EN2], [DC, ENC], [D1, D1], [D1S, D1S], [D3, EN3]], acc = kinds.map(() => ({ sD: 0, sDV: 0, sEN: 0, se: 0, seV: 0, seEN: 0, seD: 0, sec: [0, 0, 0], seoo: new Float64Array(n), se2: 0 }));
  for (let i = lo; i < hi; i++) {
    if (i >= a && i < b) continue;
    m++; const v = V(i), o = i * W; sV += v;
    for (let k = 0; k < 3; k++) sc[k] += rows[o + L.c + k];
    for (let j = 0; j < n; j++) soo[j] += rows[o + L.oo + j];
    for (const p of iP) {
      for (let q = 0; q < 3; q++) sw[p][q] += Math.exp(-(ring(i, p, q) - v) / kT);
      const w = Math.exp(-(ring(i, p, 1) - v) / kT); swV[p] += w * ring(i, p, 1); sw2[p] += w * w;
      for (let k = 0; k < 3; k++) swc[p][k] += w * rows[o + L.c + k];
      if (p === top) for (let j = 0; j < n; j++) { swoo[j] += w * rows[o + L.oo + j]; swoor[j] += w * rows[o + L.oo_ring + j]; }
    }
    kinds.forEach(([d, en], k) => { const A = acc[k], e = Math.exp(-d[i]); A.sD += d[i]; A.sDV += d[i] * v; A.sEN += en[i]; A.se += e; A.seD += e * d[i]; A.seV += e * v; A.seEN += e * en[i]; A.se2 += e * e; for (let y = 0; y < 3; y++) A.sec[y] += e * rows[o + L.c + y]; for (let j = 0; j < n; j++) A.seoo[j] += e * rows[o + L.oo + j]; });
  }
  const mV = sV / m, F = PS.map((_, p) => sw[p].map((x) => -kT * Math.log(x / m))), dV = PS.map((_, p) => swV[p] / sw[p][1] - mV), dK = PS.map((_, p) => (F[p][2] - F[p][0]) / Math.log(LS[2] / LS[0]));
  PS.forEach((P, p) => { put(`F${P}`, F[p][1]); put(`V${P}`, dV[p]); put(`K${P}`, dK[p]); put(`E${P}`, dV[p] + dK[p]); put(`ess${P}`, sw[p][1] * sw[p][1] / sw2[p] / m); });
  const Fx = carry(F[pa][1], F[pb][1]), Ex = carry(dV[pa] + dK[pa], dV[pb] + dK[pb]);
  put('F', Fx); put('E', Ex); put('TS', Ex - Fx); put('V', carry(dV[pa], dV[pb])); put('K', carry(dK[pa], dK[pb])); put('step', (F[pb][1] - F[pa][1]) / F[pb][1]);
  put('shift', Math.hypot(...[0, 1, 2].map((k) => swc[top][k] / sw[top][1] - sc[k] / m)));
  for (let j = 0; j < n; j++) { put(`oo${j + 1}_classical`, soo[j] / m); put(`oo${j + 1}_exact_mean`, swoo[j] / sw[top][1]); put(`oo${j + 1}_exact_copies`, swoor[j] / sw[top][1]); }
  put('Vclassical', mV);
  [['whole', 0], ['summed', 1], ['pairs', 2], ...(HAS3 ? [['triples', 5]] : [])].forEach(([nm, k]) => {
    const A = acc[k], read = kT * A.sD / m, kept = -kT * Math.log(A.se / m);
    put(`${nm}_read`, read); put(`${nm}_read_over`, read / Fx); put(`${nm}_read_E`, kT * A.sEN / m - (A.sDV / m - (A.sD / m) * mV));
    put(`${nm}_kept`, kept); put(`${nm}_kept_over`, kept / Fx); put(`${nm}_kept_less`, kept - Fx); put(`${nm}_read_less`, read - Fx);
    put(`${nm}_ends`, 0.5 * (read + kT * A.seD / A.se)); put(`${nm}_ends_over`, 0.5 * (read + kT * A.seD / A.se) / Fx); put(`${nm}_kept_E`, (A.seV + kT * A.seEN) / A.se - mV); put(`${nm}_kept_E_over`, ((A.seV + kT * A.seEN) / A.se - mV) / Ex);
    put(`${nm}_kept_shift`, Math.hypot(...[0, 1, 2].map((y) => A.sec[y] / A.se - sc[y] / m))); put(`${nm}_kept_from_exact`, Math.hypot(...[0, 1, 2].map((y) => A.sec[y] / A.se - swc[top][y] / sw[top][1])));
    for (let j = 0; j < n; j++) put(`${nm}_kept_oo${j + 1}`, A.seoo[j] / A.se);
    put(`${nm}_ess`, A.se * A.se / A.se2 / m);
  });
  ['first', 'first_pairs'].forEach((nm, k) => { const A = acc[3 + k]; put(`${nm}_read`, kT * A.sD / m); put(`${nm}_read_over`, kT * A.sD / m / Fx); put(`${nm}_kept`, -kT * Math.log(A.se / m)); put(`${nm}_kept_over`, -kT * Math.log(A.se / m) / Fx); });
  put('summed_less_pairs_kept', -kT * Math.log(acc[1].se / m) + kT * Math.log(acc[2].se / m));
  put('whole_less_summed_kept', -kT * Math.log(acc[0].se / m) + kT * Math.log(acc[1].se / m));
  put('whole_less_pairs_kept', -kT * Math.log(acc[0].se / m) + kT * Math.log(acc[2].se / m));
  if (HAS3) { put('whole_less_triples_kept', -kT * Math.log(acc[0].se / m) + kT * Math.log(acc[5].se / m)); put('triples_less_summed_kept', -kT * Math.log(acc[5].se / m) + kT * Math.log(acc[1].se / m)); }
  return out;
});
const R = Object.fromEntries(NAMES.map((nm, k) => [nm, est[k]]));
// the spread of ln w at the largest ring
let s1 = 0, s2 = 0; for (let i = 0; i < N; i++) { const x = -(ring(i, top, 1) - V(i)) / kT; s1 += x; s2 += x * x; }
const out = { has3: HAS3, name: NAME.split('/').pop(), n, T: TK, rows: N, pick: meta.pick, R: meta.R, kind: meta.kind, P: PS, plant: PLANT, negatives: negatives / N, trace_miss: traceMiss, lnw_var: s2 / N - (s1 / N) ** 2, hold: meta.hold, reads: R };
writeFileSync(`${NAME}.read${PLANT ? `.${PLANT}` : ''}.json`, `${JSON.stringify(out)}\n`);
if (!QUIET) {
  const f = (k, d = 3) => `${R[k][0].toFixed(d)} ± ${R[k][1].toFixed(d)}`;
  console.log(`n ${n} (neighbours ${meta.pick}), ${TK} K, ${N} places${PLANT ? `, PLANT ${PLANT}` : ''}; places with a spring that pushes away ${(100 * negatives / N).toFixed(1)}%; var ln w ${out.lnw_var.toFixed(2)}`);
  console.log(`  exact, free energy less the classical: ${PS.map((P) => `P ${P}: ${f(`F${P}`)}`).join('; ')}; carried ${f('F')}; 16 to 32 ${(100 * R.step[0]).toFixed(2)} ± ${(100 * R.step[1]).toFixed(2)}%; share of places that count ${PS.map((P) => R[`ess${P}`][0].toFixed(2)).join(' ')}`);
  console.log(`  exact, energy less the classical: ${PS.map((P) => `P ${P}: ${f(`E${P}`)}`).join('; ')}; carried ${f('E')} (law ${f('V')}, motion ${f('K')}); place moves ${f('shift', 4)} A`);
  for (const nm of ['whole', 'summed', 'pairs', ...(HAS3 ? ['triples'] : [])]) console.log(`  ${nm.padEnd(6)}: read ${f(`${nm}_read`)} (${f(`${nm}_read_over`)} of exact), kept ${f(`${nm}_kept`)} (${f(`${nm}_kept_over`)} of exact), mean of two ends ${f(`${nm}_ends_over`)}; energy read ${f(`${nm}_read_E`)}, kept ${f(`${nm}_kept_E`)} (${f(`${nm}_kept_E_over`)}); place ${f(`${nm}_kept_shift`, 4)} A, from exact ${f(`${nm}_kept_from_exact`, 4)} A; counts ${R[`${nm}_ess`][0].toFixed(2)}`);
  console.log(`  first order in hbar² (a sum of pairs by its form): read ${f('first_read')} (${f('first_read_over')} of exact), kept ${f('first_kept')} (${f('first_kept_over')}); of the pairs' tables alone read ${f('first_pairs_read')}; the summed table's trace is the pairs' traces within ${traceMiss.toExponential(1)}`);
  console.log(`  kept: whole less summed ${f('whole_less_summed_kept', 4)}; summed less pairs ${f('summed_less_pairs_kept', 4)}`);
  if (HAS3) console.log(`  kept: whole less (pairs and triples) ${R.whole_less_triples_kept[0].toExponential(2)} ± ${R.whole_less_triples_kept[1].toExponential(1)}; (pairs and triples) less summed pairs ${f('triples_less_summed_kept', 4)}`);
  console.log(`  O-O, A: ${Array.from({ length: n }, (_, j) => `${j + 1}: classical ${f(`oo${j + 1}_classical`, 4)}, exact mean place ${f(`oo${j + 1}_exact_mean`, 4)}, exact copies ${f(`oo${j + 1}_exact_copies`, 4)}, kept ${f(`whole_kept_oo${j + 1}`, 4)}`).join('; ')}`);
}
