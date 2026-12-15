// PARTNER-SPEED-1 item 4, the time component's host (the formula: PARTNER_SPEED1_DERIVATIONS.md item 4, abfb2989).
// The selectrons' second-order static energy in a scalar potential V(x) = 2 V0 cos(q.x) on the four-band carrier at
// lambda = 1 (the beat walk, HAND-1's beat_list; the mass K_b, HAND-8's F3 at strength one), per V0^2, two selectrons:
//   per mode:   E2(k; q)     = -2 [cot w_k + 2 sin w_k sum_+- 1/(kappa_k - kappa_{k+-q})],   kappa = 2 cos w
//   pair form:  E2sym(k; q)  = -2 [cot w_k - (1/2) sum_+- cot((w_k + w_{k+-q}) / 2)]
// Gates:
//   G-SYM  on a grid shifted half a step with q a whole number of grid steps, the zone sums of E2 and E2sym agree
//          (the shift that turns one into the other is exact on the grid); plant P-SYM: the factor 2 on sin w dropped.
//   G-W9   the uniform-potential charge: E2sym(k; 0) = 0 at every k, and the zone integral of E2sym falls as q^2 as
//          q -> 0 (ratio near 4 per halving); plant P-SEAGULL: the seagull term cot w_k dropped.
// usage: node time_links.mjs [N]   (default 40)
const N = Number(process.argv[2] ?? 40);
const PI = Math.PI;
// beat_list: frames with orders [2,0,1], [1,2,0], [0,1,2]; each frame (o0, .5) (o1, .5) (o2, 1) (o1, .5) (o0, .5)
const LIST = [];
for (const o of [[2, 0, 1], [1, 2, 0], [0, 1, 2]]) for (const [a, al] of [[o[0], 0.5], [o[1], 0.5], [o[2], 1.0], [o[1], 0.5], [o[0], 0.5]]) LIST.push([a, al]);
// 2x2 complex as [a,b,c,d] with each [re,im]
const cm = (x, y) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]];
const ca = (x, y) => [x[0] + y[0], x[1] + y[1]];
function mmul(A, B) { return [ca(cm(A[0], B[0]), cm(A[1], B[2])), ca(cm(A[0], B[1]), cm(A[1], B[3])), ca(cm(A[2], B[0]), cm(A[3], B[2])), ca(cm(A[2], B[1]), cm(A[3], B[3]))]; }
function stepM(a, x) { // cos x - i sin x sigma_a
  const c = Math.cos(x), s = Math.sin(x);
  if (a === 0) return [[c, 0], [0, -s], [0, -s], [c, 0]];
  if (a === 1) return [[c, 0], [-s, 0], [s, 0], [c, 0]];
  return [[c, -s], [0, 0], [0, 0], [c, s]];
}
function halfTrace(k) { let R = [[1, 0], [0, 0], [0, 0], [1, 0]]; for (const [a, al] of LIST) R = mmul(R, stepM(a, al * k[a])); return 0.5 * (R[0][0] + R[3][0]); }
function kb(k) { let P = 1; for (const [a, al] of LIST) P *= (2 + Math.cos(2 * al * k[a])) / 3; return 1 - P; }
function phase(k) { return Math.acos(Math.max(-1, Math.min(1, halfTrace(k) * Math.cos(kb(k))))); } // Phi in [0, pi]
const cot = (x) => Math.cos(x) / Math.sin(x);

const g = Array.from({ length: N }, (_, j) => -PI + (j + 0.5) * 2 * PI / N);
const h = 2 * PI / N;
// the phase on the grid, and shifts by whole grid steps with the zone's period (the beat walk and K_b are 2 pi periodic)
const NN = N * N * N, at = (i, j, k) => ((i % N + N) % N) * N * N + j * N + k;
const PH = new Float64Array(NN);
for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) PH[at(i, j, k)] = phase([g[i], g[j], g[k]]);
function zoneSteps(m, opts = {}) { // q = m grid steps along axis 0
  let sym = 0, mode = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
    const w = PH[at(i, j, k)], wp = PH[at(i + m, j, k)], wm = PH[at(i - m, j, k)];
    const kap = 2 * Math.cos(w), kp = 2 * Math.cos(wp), km = 2 * Math.cos(wm);
    const sw = opts.seagull === false ? 0 : cot(w);
    sym += -2 * (sw - 0.5 * (cot((w + wp) / 2) + cot((w + wm) / 2)));
    const two = opts.dropTwo ? 1 : 2;
    mode += -2 * (cot(w) + two * Math.sin(w) * (1 / (kap - kp) + 1 / (kap - km)));
  }
  return { sym: sym / NN, mode: mode / NN };
}
function zone(q, opts = {}) { // off-grid q (G-W9 ii): pair form only
  let sym = 0;
  for (const x of g) for (const y of g) for (const z of g) {
    const w = phase([x, y, z]), wp = phase([x + q, y, z]), wm = phase([x - q, y, z]);
    const sw = opts.seagull === false ? 0 : cot(w);
    sym += -2 * (sw - 0.5 * (cot((w + wp) / 2) + cot((w + wm) / 2)));
  }
  return { sym: sym / NN };
}

console.log(`time_links: N = ${N}, lambda = 1 (beat walk, K_b F3); per V0^2, two selectrons, the zone mean`);
// G-SYM on a grid step
for (const m of [1, 2]) {
  const q = m * h, r = zoneSteps(m), p = zoneSteps(m, { dropTwo: true });
  console.log(`G-SYM q = ${m} steps (${q.toFixed(5)}): pair form ${r.sym.toExponential(10)}, per mode ${r.mode.toExponential(10)}, |diff| ${Math.abs(r.sym - r.mode).toExponential(3)} (relative ${(Math.abs(r.sym - r.mode) / Math.abs(r.sym)).toExponential(3)}); P-SYM (factor 2 dropped): per mode ${p.mode.toExponential(6)}`);
}
// G-W9
let worst0 = 0;
for (let i = 0; i < 2000; i++) { const k = [Math.sin(i * 1.3) * 3, Math.sin(i * 2.1 + 1) * 3, Math.sin(i * 0.7 + 2) * 3]; const w = phase(k); worst0 = Math.max(worst0, Math.abs(-2 * (cot(w) - 0.5 * (cot(w) + cot(w))))); }
console.log(`G-W9 (i) E2sym(k; 0) at 2000 points: worst ${worst0.toExponential(3)}`);
let prev = null;
for (const q of [0.2, 0.1, 0.05, 0.025]) {
  const r = zone(q), p = zone(q, { seagull: false });
  console.log(`G-W9 (ii) q = ${q}: zone mean ${r.sym.toExponential(8)}${prev ? `  ratio ${(prev / r.sym).toFixed(4)}` : ''}; P-SEAGULL: ${p.sym.toExponential(6)}`);
  prev = r.sym;
}
console.log('DONE');
