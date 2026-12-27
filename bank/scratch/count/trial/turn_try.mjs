// On trial: what a turning's heard pushes are made of. node turn_try.mjs KERNEL_DIR MODULE [steps] [fs]
// At every step of a short walk of law 7 the take's own turning speeds are formed as COUNT.md B4 forms them, and
// their change over a step is set beside the turning push over the moment: in the frame of the push's own places, in
// the frame one step on, and with the frame's own turn of the speeds.
import { readFileSync } from 'node:fs';
const [K, wasm, STEPS = '400', FS = '5'] = process.argv.slice(2);
const S = await import(`${K}/scripts5c.mjs`), G7 = await import(`${K}/grow5s.mjs`);
const mod = new WebAssembly.Module(readFileSync(wasm)), tau = Number(FS) / 1000, nsteps = Number(STEPS);
const m = G7.start(mod, 7), { X } = m; G7.column(m, 2, ...G7.MELT);
G7.bathed(m, 500.0, 0.6, G7.HOT); G7.bathed(m, 300.0, 0.4, { tau: 0.005, m: 1, j: 1 }); G7.bathed(m, 300.0, 1.0, { tau, m: 1, j: 1 });
const n = X.m_n(), w = [0, 1, 2].map((s) => m.d.getFloat64(S.MOLTYPE5 + 32 + (8 * s), true)), M = w[0] + w[1] + w[2];
const nine = (at, q) => [0, 1, 2].map((s) => [0, 1, 2].map((c) => m.d.getFloat64(at + (72 * q) + (24 * s) + (8 * c), true)));
const add = (a, b) => a.map((x, i) => x + b[i]), less = (a, b) => a.map((x, i) => x - b[i]), times = (a, k) => a.map((x) => x * k);
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]), over = (a, b) => [(a[1] * b[2]) - (a[2] * b[1]), (a[2] * b[0]) - (a[0] * b[2]), (a[0] * b[1]) - (a[1] * b[0])];
const unit = (a) => times(a, 1 / Math.sqrt(dot(a, a)));
function state(q) {
  const r = nine(S.R5, q), v = nine(S.V5, q), f = nine(S.F5, q);
  const c = times(r.map((p, s) => times(p, w[s])).reduce(add), 1 / M), d = r.map((p) => less(p, c));
  const x = unit(less(r[1], r[2])), z = unit(less(add(r[1], r[2]), times(r[0], 2))), e = [x, over(z, x), z];
  const I = e.map((a) => d.reduce((s, p, k) => s + (w[k] * (dot(p, p) - (dot(p, a) ** 2))), 0));
  const V = times(v.map((p, s) => times(p, w[s])).reduce(add), 1 / M), L = d.map((p, s) => times(over(p, less(v[s], V)), w[s])).reduce(add);
  const T = d.map((p, s) => over(p, f[s])).reduce(add), F = f.reduce(add);
  return { e, I, V, L, T, F, om: e.map((a, k) => dot(L, a) / I[k]) };
}
const ACCEL = 100.0;   // kJ/mol/(u A2) in ps-2
let prev = null; const acc = {}, put = (k, a, x) => { acc[k] ??= [0, 0, 0, 0]; acc[k][a] += x; }; let cnt = 0, Tsum = 0;
for (let k = 0; k < nsteps; k++) {
  if (X.k_steps(1) !== 0) throw new Error('k_steps');
  Tsum += X.m_temp();
  const now = Array.from({ length: n }, (_, q) => state(q));
  if (prev) {
    for (let q = 0; q < n; q++) {
      const a = prev[q], b = now[q];
      // travel: the change of the centre's speed against the push at the earlier places and at the later ones
      const dV = times(less(b.V, a.V), 1 / tau);
      put('dV2', 0, dot(dV, dV)); put('Fa2', 0, dot(a.F, a.F) * ((ACCEL / M) ** 2)); put('Fb2', 0, dot(b.F, b.F) * ((ACCEL / M) ** 2));
      put('dV_Fa', 0, dot(less(dV, times(a.F, ACCEL / M)), less(dV, times(a.F, ACCEL / M)))); put('dV_Fb', 0, dot(less(dV, times(b.F, ACCEL / M)), less(dV, times(b.F, ACCEL / M))));
      for (let c = 0; c < 3; c++) {
        const i = c + 1, I = a.I[c], dw = (b.om[c] - a.om[c]) / tau;
        const tSame = (ACCEL * dot(a.T, a.e[c])) / I, tNext = (ACCEL * dot(a.T, b.e[c])) / I, tLate = (ACCEL * dot(b.T, b.e[c])) / I;
        const euler = dot(less(b.e[c], a.e[c]), a.L) / (I * tau);
        put('dw2', i, dw * dw); put('same2', i, tSame * tSame); put('next2', i, tNext * tNext); put('late2', i, tLate * tLate); put('euler2', i, euler * euler);
        put('next_euler', i, 2 * tNext * euler); put('resid_a', i, (dw - tNext - euler) ** 2); put('w2', i, b.om[c] * b.om[c]);
        // the same with the later push (if the forces held are those of the later places)
        const tB = (ACCEL * dot(b.T, b.e[c])) / I; put('resid_b', i, (dw - tB - euler) ** 2);
      }
      cnt++;
    }
  }
  prev = now;
}
const I = prev[0].I, kT = 0.0083144626 * (Tsum / nsteps);
const mean = (k) => acc[k].map((x) => x / cnt), fx = (v, d = 4) => v.map((x) => x.toPrecision(d)).join(' ');
console.log(`${n} waters, ${nsteps} steps of ${FS} fs, the bath's heat ${(Tsum / nsteps).toFixed(2)} K; moments ${fx(I)}`);
console.log(`travel: <dV2> ${mean('dV2')[0].toPrecision(6)}; <F2>/M2 at the earlier places ${mean('Fa2')[0].toPrecision(6)}, at the later ${mean('Fb2')[0].toPrecision(6)}; <(dV - F/M)2> earlier ${mean('dV_Fa')[0].toExponential(2)}, later ${mean('dV_Fb')[0].toExponential(2)}`);
const dw = mean('dw2').slice(1), same = mean('same2').slice(1), next = mean('next2').slice(1), late = mean('late2').slice(1), eu = mean('euler2').slice(1), ne = mean('next_euler').slice(1);
console.log(`turnings x y z: <(dw/t)2> ${fx(dw, 6)}`);
console.log(`  the push over the moment, squared: same places and frame ${fx(same, 6)}; the frame one step on ${fx(next, 6)}; the later places and frame ${fx(late, 6)}`);
console.log(`  the frame's turn of the speeds, squared ${fx(eu, 6)}; twice its product with the push ${fx(ne, 4)}; the free part by kT ${fx(I.map((x, a) => (kT * ACCEL * ((I[(a + 1) % 3] - I[(a + 2) % 3]) ** 2)) / (x * x * I[(a + 1) % 3] * I[(a + 2) % 3]) * kT * ACCEL), 6)}`);
console.log(`  what is left of dw - push(next frame) - turn, squared: with the earlier push ${fx(mean('resid_a').slice(1), 3)}; with the later push ${fx(mean('resid_b').slice(1), 3)}`);
const pc = (v) => v.map((x) => `${(100 * x).toFixed(2)}%`).join(' ');
console.log(`  <(dw/t)2> over [same + free part] less 1: ${pc(dw.map((x, a) => (x / (same[a] + eu[a])) - 1))}; made of: the frame one step on ${pc(next.map((x, a) => (x - same[a]) / (same[a] + eu[a])))}; the product ${pc(ne.map((x, a) => x / (same[a] + eu[a])))}`);
console.log(`  the speeds' heat by motion, K: ${fx(mean('w2').slice(1).map((x, a) => (x * I[a]) / (ACCEL * 0.0083144626)), 5)}`);
