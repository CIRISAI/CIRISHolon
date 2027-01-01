// The local rule: where the two meet, light at rest, one speed in every direction, and what any spin axis asks for.
// usage: node even.mjs [plant]      (plants: place, give, strength, sign, spread, mean)
import { thing, mirror, PLACES, counts, sameCells, stepper, evenRule, one, mul, gauss, way, tally } from './walk.mjs';
const plant = process.argv[2] || '', { must, is, holds, end } = tally(), TH = [0.0005, 0.005, Math.PI / 60, 0.2, 0.5, Math.PI / 4];
// Light's motion H along e, in cells a frame: the step is 1 - 3i h H for a small wave h e. Taken from both sides, so the next order drops out.
const h = 1e-5, motion = (W, e) => { const p = Float64Array.from(W(e.map((x) => h * x))), q = W(e.map((x) => -h * x)), H = new Float64Array(32);
  for (let i = 0; i < 16; i++) { H[2 * i] = -(p[2 * i + 1] - q[2 * i + 1]) / (6 * h); H[2 * i + 1] = (p[2 * i] - q[2 * i]) / (6 * h); } return H; };
const places = plant === 'place' ? [1, 7, 12, 15] : PLACES, I = one();
console.log('1. Where the two stand in the same cell (LocalMirror.same_cells)');
is('   after hops', sameCells(thing, mirror).slice(1), places);
is('   half cells an axis in a beat, the thing and the mirror', [counts(thing).at(-1), counts(mirror).at(-1)], [[6, 6, 6], [6, 6, 6]]);

console.log('\n2. Light at rest, and its speed in 400 directions (LocalMirror.step_first, even_light, light_goes)');
for (const th of TH) { const R = evenRule(th); if (plant === 'give') R.a[3] *= 0.98; if (plant === 'strength') { R.b[0] *= 1.02; R.b[1] = R.v - R.b[0]; } if (plant === 'sign') R.b = R.b.map((x) => -2 * x);
  const W = stepper({ ...R, places }), at0 = Float64Array.from(W([0, 0, 0])); let rest = 0, far = 0; for (let i = 0; i < 32; i++) rest = Math.max(rest, Math.abs(at0[i] - I[i]));
  for (let t = 0; t < 400; t++) { const H = motion(W, way()), S = mul(H, H); for (let i = 0; i < 32; i++) far = Math.max(far, Math.abs(S[i] - R.speed ** 2 * I[i])); }
  must(`   strength ${th.toFixed(6)}: the step at light's point is one, to`, rest, 0, 1e-14);
  must(`   strength ${th.toFixed(6)}: light goes at ${R.speed.toFixed(9)} cells a frame; the square is off by at most`, far, 0, 2e-8); }

console.log('\n3. Any spin axis n, to second order in the strengths: what the square of light\'s motion is');
// running sums al and be over the stretches, shares w_a(s) of axis a: for a /= b the two motions fail to anticommute by
//   8 n_b s_a (A_a B_b - <al be>_b) + 8 n_a s_b (A_b B_a - <al be>_a) - 4 n_a n_b [(B_a - B_b)^2 + Var_a be + Var_b be], with A = <al> alike on the axes,
// and along a the square of the speed is 1 - 4 (Var_a al + n_a^2 Var_a be) - 8 n_a Cov_a s_a.
const ct = counts(thing), cut = [0, ...PLACES], share = [0, 1, 2].map((a) => [0, 1, 2, 3].map((i) => (ct[cut[i + 1]][a] - ct[cut[i]][a]) / 6));
const mean = (a, f) => share[a].reduce((s, w, i) => s + w * f[i], 0), pauli = [[[0, 0], [1, 0], [1, 0], [0, 0]], [[0, 0], [0, -1], [0, 1], [0, 0]], [[1, 0], [0, 0], [0, 0], [-1, 0]]];
const block = (c, v) => { const M = new Float64Array(32); for (const o of [0, 2]) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { let r = i === j ? c : 0, m = 0; for (let a = 0; a < 3; a++) { r += v[a] * pauli[a][2 * i + j][0]; m += v[a] * pauli[a][2 * i + j][1]; } const p = 2 * (4 * (i + o) + j + o); M[p] = r; M[p + 1] = m; } return M; };
let worst = [0, 0]; for (let t = 0; t < 200; t++) { const n = way(), e = way(), g = gauss(), f = gauss(), al = [0, g, f, 0], be = [0, gauss(), gauss(), gauss()];
  al[3] = f - g;                                                                       // the three means of al alike: 3 al_1 + 2 al_2 + al_3 = 2 al_1 + 3 al_2
  [2e-3, 1e-3].forEach((ep, q) => { const A = [...al, 0].map((x) => ep * x), B = [...be, 0].map((x) => ep * x), R = { a: [0, 1, 2, 3].map((i) => A[i + 1] - A[i]), b: [0, 1, 2, 3].map((i) => B[i + 1] - B[i]), n };
    const H = motion(stepper(R), e), S = mul(H, H); let c = 1; const v = [0, 0, 0], V = (a, x) => mean(a, x.map((y) => y * y)) - mean(a, x) ** 2, C = (a) => mean(a, A.slice(0, 4).map((x, i) => x * B[i])) - mean(a, A) * mean(a, B);
    for (let a = 0; a < 3; a++) { c -= 4 * e[a] ** 2 * (V(a, A.slice(0, 4)) + n[a] ** 2 * V(a, B.slice(0, 4))); v[a] -= 8 * e[a] ** 2 * n[a] * C(a);
      for (let b = a + 1; b < 3; b++) { v[a] -= 8 * e[a] * e[b] * n[b] * C(b); v[b] -= 8 * e[a] * e[b] * n[a] * C(a); c -= 4 * e[a] * e[b] * n[a] * n[b] * ((plant === 'mean' ? 0 : (mean(a, B) - mean(b, B)) ** 2) + (plant === 'spread' ? 0 : V(a, B.slice(0, 4)) + V(b, B.slice(0, 4)))); } }
    const M = block(c, v); let d = 0; for (let i = 0; i < 32; i++) d = Math.max(d, Math.abs(S[i] - M[i])); worst[q] = Math.max(worst[q], d / ep ** 2); }); }
must('   200 rules and axes at strength 0.002: the square is off by, over the strength squared', worst[0], 0, 0.1);
holds(`   halve the strength and that halves: ${worst[0].toPrecision(3)} to ${worst[1].toPrecision(3)}`, worst[1] < 0.62 * worst[0]);
end();
