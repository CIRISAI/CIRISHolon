// LINE THREE, part 2 (on trial): reads a file of free.mjs: the exact word of N held waters by the rings, and beside it
// the count's word read afterwards and kept in the weight, by six kinds of springs.
//   node read3.mjs PREFIX_T<kelvin> [--plant halfhbar|pairsum|ring8] [--quiet]
// Writes PREFIX_T<kelvin>.read.json (with a plant: .read.<plant>.json). All in kJ/mol for the N waters together.
import { readFileSync, writeFileSync } from 'node:fs';
import * as C from './core.mjs';
const args = process.argv.slice(2), NAME = args[0], PLANT = args.includes('--plant') ? args[args.indexOf('--plant') + 1] : '', QUIET = args.includes('--quiet');
const meta = JSON.parse(readFileSync(`${NAME}.json`, 'utf8')), buf = readFileSync(`${NAME}.bin`), rows = new Float64Array(buf.buffer, buf.byteOffset, buf.byteLength / 8);
const { N: NW, T: TK, width: W, layout: L, P: PS, lam: LS } = meta, N = meta.rows, NP = meta.pairs.length, kT = C.GAS * TK, hb = PLANT === 'halfhbar' ? C.HB / 2 : C.HB;
// the kinds of springs: [name, first column, how many]
const KINDS = [['own', L.own, 6 * NW], ['own2', L.own2, 6 * NW], ['all', L.all, 6 * NW], ['all2', L.all2, 6 * NW], ['pown', L.pown, 12 * NP], ['pall', L.pall, 12 * NP]];
const Dk = KINDS.map(() => new Float64Array(N)), Ek = KINDS.map(() => new Float64Array(N));
let negatives = 0;
const D1 = new Float64Array(N), c1 = (hb / (2 * kT)) ** 2 / 6;
for (let i = 0; i < N; i++) {
  const o = i * W;
  for (let y = 0; y < 6 * NW; y++) D1[i] += c1 * rows[o + L.own + y];
  KINDS.forEach(([, at, cnt], k) => { let d = 0, e = 0; for (let y = 0; y < cnt; y++) { const l = rows[o + at + y]; d += C.weight(l, kT, 1, hb); e += C.energyOf(l, kT, 1, hb); } Dk[k][i] = d; Ek[k][i] = e; });
  let neg = false; for (let y = 0; y < 6 * NW; y++) if (rows[o + L.own + y] < 0) neg = true; if (neg) negatives++;
}
if (PLANT === 'pairsum') { Dk[0] = Dk[4]; Ek[0] = Ek[4]; }
const top = PS.length - 1, ring = (i, p, q) => rows[i * W + L.rings + 3 * p + q], V = (i) => rows[i * W + L.v];
const [pa, pb] = PLANT === 'ring8' ? [0, 0] : [top - 1, top];
if (PLANT !== 'ring8' && PS[pb] !== 2 * PS[pa]) throw new Error('the two largest rings are not one twice the other');
const carry = (xa, xb) => (PLANT === 'ring8' ? xa : xb + (xb - xa) / 3);
const NAMES = [];
const est = C.jack(N, (lo, hi, a, b) => {
  const out = [], put = (name, v) => { if (lo === 0 && a === -1) NAMES.push(name); out.push(v); };
  let m = 0, sV = 0; const soo = new Float64Array(NP), smin = [0, 0];
  const sw = PS.map(() => [0, 0, 0]), swV = PS.map(() => 0), sw2 = PS.map(() => 0), swoo = new Float64Array(NP), swoor = new Float64Array(NP);
  const acc = KINDS.map(() => ({ sD: 0, sDV: 0, sEN: 0, se: 0, seV: 0, seEN: 0, seD: 0, se2: 0, seoo: new Float64Array(NP) }));
  for (let i = lo; i < hi; i++) {
    if (i >= a && i < b) continue;
    m++; const v = V(i), o = i * W; sV += v;
    for (let j = 0; j < NP; j++) soo[j] += rows[o + L.oo + j];
    for (let p = 0; p < PS.length; p++) {
      for (let q = 0; q < 3; q++) sw[p][q] += Math.exp(-(ring(i, p, q) - v) / kT);
      const w = Math.exp(-(ring(i, p, 1) - v) / kT);
      if (w > 0) { swV[p] += w * ring(i, p, 1); sw2[p] += w * w; if (p === top) for (let j = 0; j < NP; j++) { swoo[j] += w * rows[o + L.oo + j]; swoor[j] += w * rows[o + L.oo_ring + j]; } }
    }
    KINDS.forEach((_, k) => { const A = acc[k], d = Dk[k][i], en = Ek[k][i], e = Math.exp(-d); A.sD += d; A.sDV += d * v; A.sEN += en; A.se += e; A.seD += e * d; A.seV += e * v; A.seEN += e * en; A.se2 += e * e; for (let j = 0; j < NP; j++) A.seoo[j] += e * rows[o + L.oo + j]; });
  }
  void smin;
  const mV = sV / m, F = PS.map((_, p) => sw[p].map((x) => -kT * Math.log(x / m))), dV = PS.map((_, p) => swV[p] / sw[p][1] - mV), dK = PS.map((_, p) => (F[p][2] - F[p][0]) / Math.log(LS[2] / LS[0]));
  PS.forEach((P, p) => { put(`F${P}`, F[p][1]); put(`E${P}`, dV[p] + dK[p]); put(`ess${P}`, sw[p][1] * sw[p][1] / sw2[p] / m); });
  const Fx = carry(F[pa][1], F[pb][1]), Ex = carry(dV[pa] + dK[pa], dV[pb] + dK[pb]);
  put('F', Fx); put('E', Ex); put('V', carry(dV[pa], dV[pb])); put('K', carry(dK[pa], dK[pb])); put('step', (F[pb][1] - F[pa][1]) / F[pb][1]); put('w', Math.exp(-Fx / kT));
  put('Vclassical', mV);
  for (let j = 0; j < NP; j++) { put(`oo${j + 1}_classical`, soo[j] / m); put(`oo${j + 1}_exact_mean`, swoo[j] / sw[top][1]); put(`oo${j + 1}_exact_copies`, swoor[j] / sw[top][1]); }
  put('oo_classical', soo.reduce((x, y) => x + y, 0) / m / NP); put('oo_exact_mean', swoo.reduce((x, y) => x + y, 0) / sw[top][1] / NP); put('oo_exact_copies', swoor.reduce((x, y) => x + y, 0) / sw[top][1] / NP);
  KINDS.forEach(([nm], k) => {
    const A = acc[k], read = kT * A.sD / m, kept = -kT * Math.log(A.se / m), kE = (A.seV + kT * A.seEN) / A.se - mV;
    put(`${nm}_read`, read); put(`${nm}_read_over`, read / Fx); put(`${nm}_read_E`, kT * A.sEN / m - (A.sDV / m - (A.sD / m) * mV));
    put(`${nm}_kept`, kept); put(`${nm}_kept_over`, kept / Fx); put(`${nm}_kept_less`, kept - Fx); put(`${nm}_ends_over`, 0.5 * (read + kT * A.seD / A.se) / Fx); put(`${nm}_kept_E`, kE); put(`${nm}_kept_E_over`, kE / Ex);
    put(`${nm}_kept_oo`, A.seoo.reduce((x, y) => x + y, 0) / A.se / NP); put(`${nm}_ess`, A.se * A.se / A.se2 / m);
  });
  { let sD = 0, se = 0, mm = 0; for (let i = lo; i < hi; i++) { if (i >= a && i < b) continue; mm++; sD += D1[i]; se += Math.exp(-D1[i]); } put('first_read', kT * sD / mm); put('first_read_over', kT * sD / mm / Fx); put('first_kept', -kT * Math.log(se / mm)); put('first_kept_over', -kT * Math.log(se / mm) / Fx); }
  put('own_less_pown_kept', -kT * Math.log(acc[0].se / m) + kT * Math.log(acc[4].se / m));
  put('own_less_own2_kept', -kT * Math.log(acc[0].se / m) + kT * Math.log(acc[1].se / m));
  put('own2_less_pown_kept', -kT * Math.log(acc[1].se / m) + kT * Math.log(acc[4].se / m));
  return out;
});
const R = Object.fromEntries(NAMES.map((nm, k) => [nm, est[k]]));
let s1 = 0, s2 = 0, cnt = 0, bound = 0; for (let i = 0; i < N; i++) { const x = -(ring(i, top, 1) - V(i)) / kT; if (Number.isFinite(x)) { s1 += x; s2 += x * x; cnt++; } let far = false; for (let j = 0; j < NP; j++) if (rows[i * W + L.oo + j] > 3.5) far = true; if (!far) bound++; }
const out = { name: NAME.split('/').pop(), N: NW, T: TK, rows: N, P: PS, plant: PLANT, hold: meta.hold, negatives: negatives / N, lnw_var: s2 / cnt - (s1 / cnt) ** 2, all_within_3p5: bound / N, walls: meta.walls, reads: R };
writeFileSync(`${NAME}.read${PLANT ? `.${PLANT}` : ''}.json`, `${JSON.stringify(out)}\n`);
if (!QUIET) {
  const f = (k, d = 3) => `${R[k][0].toFixed(d)} ± ${R[k][1].toFixed(d)}`;
  console.log(`N ${NW}, ${TK} K, ${N} places${PLANT ? `, PLANT ${PLANT}` : ''}; every oxygen pair within 3.5 A at ${(100 * bound / N).toFixed(1)}% of places; a spring that pushes away at ${(100 * negatives / N).toFixed(1)}%; var ln w ${out.lnw_var.toFixed(2)}; copies at the wall ${meta.walls}`);
  console.log(`  exact, free energy less the classical: ${PS.map((P) => `P ${P}: ${f(`F${P}`)}`).join('; ')}; carried ${f('F')}; 16 to 32 ${(100 * R.step[0]).toFixed(2)} ± ${(100 * R.step[1]).toFixed(2)}%; share of places that count ${PS.map((P) => R[`ess${P}`][0].toFixed(3)).join(' ')}`);
  console.log(`  exact, energy less the classical: ${PS.map((P) => `P ${P}: ${f(`E${P}`)}`).join('; ')}; carried ${f('E')} (law ${f('V')}, motion ${f('K')}); classical law ${f('Vclassical', 2)}`);
  console.log(`  mean O-O, A: classical ${f('oo_classical', 4)}, exact mean places ${f('oo_exact_mean', 4)}, exact copies ${f('oo_exact_copies', 4)}, kept (own) ${f('own_kept_oo', 4)}`);
  for (const [nm] of KINDS) console.log(`  ${nm.padEnd(5)}: read ${f(`${nm}_read`)} (${f(`${nm}_read_over`)} of exact), kept ${f(`${nm}_kept`)} (${f(`${nm}_kept_over`)} of exact), mean of two ends ${f(`${nm}_ends_over`)}; energy read ${f(`${nm}_read_E`)}, kept ${f(`${nm}_kept_E`)} (${f(`${nm}_kept_E_over`)}); counts ${R[`${nm}_ess`][0].toFixed(3)}`);
  console.log(`  first order in hbar² (a sum of pairs by its form, but for the law's thirds): read ${f('first_read')} (${f('first_read_over')} of exact), kept ${f('first_kept')} (${f('first_kept_over')})`);
  console.log(`  kept: own less own2 ${f('own_less_own2_kept', 4)}; own less pown ${f('own_less_pown_kept', 4)}`);
}
