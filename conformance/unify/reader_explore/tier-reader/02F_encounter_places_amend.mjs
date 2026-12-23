// Places amendment (SPEC_READER_AMEND1.md item 3.2, commit baa0639e): copy of 02F_encounter.mjs that imports fdref_places_amend.mjs (bit h + 1 after hop h).
// Item 2, part F: the fd_* encounter under the tier map. reduce commutes with the encounter (same rotation at every site);
// the fine beat holds six pulses (schedule 0 or 1) and the coarse frame two, so the coarse angle is a question.
import * as R from './fdref_places_amend.mjs';
const K = await R.loadKernel();
const TH = Math.PI / 24, E = (x) => x.toExponential(3);
function randomChi(seed) { const r = R.rng(seed), c = []; for (let i = 0; i < 12; i++) c.push(r() - 0.5); return c; }
function planeWave(L, kappa, chi) { const f = new Float64Array(12 * L ** 3);
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const ph = kappa[0] * x + kappa[1] * y + kappa[2] * z, c = Math.cos(ph), s = Math.sin(ph), i = x + L * (y + L * z);
    for (let m = 0; m < 6; m++) { f[12 * i + 2 * m] = chi[2 * m] * c - chi[2 * m + 1] * s; f[12 * i + 2 * m + 1] = chi[2 * m] * s + chi[2 * m + 1] * c; } }
  return R.normalize(f); }
function defect(L, kappa, optF, optC) {
  const twist = kappa.map((x) => x * L), psi = planeWave(L, kappa, randomChi(31));
  K.init(L, { ...optF, twist }); const U = K.beat(psi, 1);
  const a0 = R.reduce27(psi, L).a, a1 = R.reduce27(U, L).a, Pc = R.makeParams({ ...optC, twist }), nrm = Math.sqrt(R.norm2(a0));
  return [0, 1, 2].map((c) => R.dist(a1, R.frame(a0, L / 3, c, Pc)) / nrm);
}
console.log('defect_c = |reduce(U_fine psi) - F_c(reduce psi)| / |reduce psi|, one fine beat, L = 18 -> 6, random spin-copy vector, theta = pi/24, q = -1/3');
const rows = [];
for (const [label, sched, mix] of [['schedule 1, mix 0.25 (kernel default)', 1, 0.25], ['schedule 0, mix 0.25', 0, 0.25], ['schedule 2, mix 0.25', 2, 0.25], ['schedule 1, mix 0', 1, 0], ['schedule 2, mix 0', 2, 0]]) {
  for (const [kl, kappa] of [['uniform (kappa 0)', [0, 0, 0]], ['r 0.0125 (0.36,0.48,0.8)', [0.36, 0.48, 0.8].map((x) => 0.0125 * x)], ['r 0.0125 (0,1,0)', [0, 0.0125, 0]], ['r 0.0125 (1,0,0)', [0.0125, 0, 0]]]) {
    const optF = { schedule: sched, theta: TH, q: -1 / 3, mix };
    const same = defect(18, kappa, optF, optF), tri = defect(18, kappa, optF, { ...optF, theta: 3 * TH });
    rows.push({ regime: label, state: kl, 'coarse theta = theta: d0': E(same[0]), 'coarse theta = 3 theta: d0': E(tri[0]), 'd1': E(tri[1]), 'd2': E(tri[2]) });
  }
}
console.table(rows);
// first-order law at mix 0, tripled angle: d against r
console.log('schedule 1, mix 0, coarse theta = 3 theta: d0 against r, two directions');
const r2 = [];
for (const r of [0.1, 0.05, 0.025, 0.0125]) {
  const optF = { schedule: 1, theta: TH, q: -1 / 3, mix: 0 }, optC = { ...optF, theta: 3 * TH };
  const a = defect(18, [0.36, 0.48, 0.8].map((x) => r * x), optF, optC), b = defect(18, [0, r, 0], optF, optC), c = defect(18, [r, 0, 0], optF, optC);
  r2.push({ r, '(0.36,0.48,0.8) d0': E(a[0]), 'd0/r': (a[0] / r).toFixed(4), '(0,1,0) d0': E(b[0]), '(0,1,0) d0/r': (b[0] / r).toFixed(4), '(1,0,0) d0': E(c[0]), '(1,0,0) d0/r': (c[0] / r).toFixed(4) });
}
console.table(r2);
