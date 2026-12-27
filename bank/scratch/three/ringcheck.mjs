// B0: the ring's program on a rotor whose answer is exact. The law's rigid water in a field -a cos(theta) with a
// spring on its place, its places drawn exactly from the classical weight.
//   node ringcheck.mjs A_kJmol T SAMPLES SEED OUT.json [plant]
import { writeFileSync } from 'node:fs';
import * as T from './lib.mjs';
import * as C from './core.mjs';
const [A_, T_, N_, SEED_, OUT, PLANT = ''] = process.argv.slice(2), af = Number(A_), TK = Number(T_), N = Number(N_), kT = C.GAS * TK, KT_SPRING = 256.0;   // kJ/mol/A^2
const body = C.bodyOf({ x: 0.7612930263722678, zo: -0.06664149509903294, zh: 0.5288244443211291 }), rnd = C.draws(Number(SEED_));
const PS = [4, 8, 16, 32, 64], LS = [0.8, 1, 1.25], V = (c, a) => -af * a[8] + 0.5 * KT_SPRING * (c[0] * c[0] + c[1] * c[1] + c[2] * c[2]);
const pools = PS.map((P) => LS.map((l) => C.turnRings(P, kT, l, body, rnd, { plant: PLANT || null }))), places = PS.map((P) => C.placeRings(P, kT, C.M, rnd));
const rows = new Float64Array(N * (1 + PS.length * LS.length)), W = 1 + PS.length * LS.length, d = new Float64Array(3 * 64), ax = new Float64Array(9), cc = [0, 0, 0], t0 = T.cpu();
for (let i = 0; i < N; i++) {
  // a place of the classical weight: the centre a Gaussian, cos(theta) by its own law, the two other angles even
  const c = [0, 1, 2].map(() => Math.sqrt(kT / KT_SPRING) * rnd.nor()), ba = af / kT, u = rnd.u(), ct = 1 + Math.log(u + (1 - u) * Math.exp(-2 * ba)) / ba, st = Math.sqrt(Math.max(0, 1 - ct * ct)), ph = 2 * Math.PI * rnd.u(), ps = 2 * Math.PI * rnd.u();
  const z = [st * Math.cos(ph), st * Math.sin(ph), ct], e1 = [Math.cos(ph) * ct, Math.sin(ph) * ct, -st], e2 = [-Math.sin(ph), Math.cos(ph), 0], x = e1.map((v, k) => Math.cos(ps) * v + Math.sin(ps) * e2[k]), y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], a = [...x, ...y, ...z], v0 = V(c, a);
  rows[W * i] = v0;
  PS.forEach((P, p) => {
    places[p](d);
    LS.forEach((l, q) => { const sh = pools[p][q].draw(), sl = Math.sqrt(l); let s = 0; for (let k = 0; k < P; k++) { C.layTurn(sh, k, a, ax); cc[0] = c[0] + sl * d[3 * k]; cc[1] = c[1] + sl * d[3 * k + 1]; cc[2] = c[2] + sl * d[3 * k + 2]; s += V(cc, ax); } rows[W * i + 1 + 3 * p + q] = s / P; });
  });
}
const est = C.jack(N, (lo, hi, a, b) => { const s = new Float64Array(PS.length * LS.length); let n = 0; for (let i = lo; i < hi; i++) { if (i >= a && i < b) continue; n++; for (let k = 0; k < s.length; k++) s[k] += Math.exp(-(rows[W * i + 1 + k] - rows[W * i]) / kT); } return Array.from(s, (x) => -kT * Math.log(x / n)); });
const out = { a: af, T: TK, n: N, plant: PLANT, P: PS, lam: LS, dF: PS.map((_, p) => LS.map((_, q) => est[3 * p + q])), rate: pools.map((r) => r.map((x) => +x.rate().toFixed(3))), seconds: T.cpu() - t0 };
// the mean of V over the ring less the classical mean of V, and the slope with ln(hbar^2), at each P
const vq = C.jack(N, (lo, hi, a, b) => { const o = []; PS.forEach((_, p) => { let sw = 0, sv = 0, s0 = 0, n = 0, w8 = 0, w125 = 0; for (let i = lo; i < hi; i++) { if (i >= a && i < b) continue; n++; const v0 = rows[W * i], v = rows[W * i + 1 + 3 * p + 1], w = Math.exp(-(v - v0) / kT); sw += w; sv += w * v; s0 += v0; w8 += Math.exp(-(rows[W * i + 1 + 3 * p] - v0) / kT); w125 += Math.exp(-(rows[W * i + 1 + 3 * p + 2] - v0) / kT); } o.push(sv / sw - s0 / n, -kT * (Math.log(w125 / n) - Math.log(w8 / n)) / Math.log(1.25 / 0.8)); }); return o; });
out.dV = PS.map((_, p) => vq[2 * p]); out.dK = PS.map((_, p) => vq[2 * p + 1]);
writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log(JSON.stringify(out));
