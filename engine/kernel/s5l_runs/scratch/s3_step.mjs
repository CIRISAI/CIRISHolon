// s3_step.mjs, scratch for briefs/LAW.md: a stepper of the scratch's own on the mirror's forces (lib.mjs passN), to
// size the step under law 1 before the build. It is velocity Verlet with SHAKE on the sites and RATTLE on the
// velocities, each to 1e-12; it is NOT the kernel's step, and its numbers are estimates of the build's readings.
// The slab: k_column's molecules of 2 cells (240), laid by kernel_s5k.wasm, given the law's own shape, periodic on x
// and y and open on z (no wall is modelled). Per law and temperature: 4 ps with the velocities rescaled toward T,
// then from that one state, at each step dt, 8 ps with no bath: the least-squares slope of the energy a molecule.
// usage: node s3_step.mjs <law 0|1> <T kelvin> [side]   (writes s3_step_<law>_<T>.txt beside itself)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as L from './lib.mjs';

const law = Number(process.argv[2] ?? 1), TEMP = Number(process.argv[3] ?? 60), SIDE = Number(process.argv[4] ?? (law === 1 ? 29.5 : 22.0));
const out = [];
const say = (s) => { out.push(s); console.log(s); };
const ACCEL = 100.0, KB = 0.0083144626;   // (kJ/mol/angstrom)/u in angstrom/ps^2; kJ/mol/K
const mod = new WebAssembly.Module(readFileSync(join(L.KERNEL, 'kernel_s5k.wasm')));
const R5 = 0x1E90000, KICE5 = 0x49B2000;
const EXP = L.aExp();
const [law0, law1] = L.records();
const T0 = L.lay(law0, 0), T = law === 1 ? L.lay(law1, 0) : T0;

// the column, laid by the kernel at law 0, then the law's shape about the same oxygens (s2_column.mjs's lines)
const X = new WebAssembly.Instance(mod, {}).exports, u8 = new Uint8Array(X.memory.buffer), dv = new DataView(X.memory.buffer);
let h = 0xcbf29ce484222325n; for (let i = 0; i < 4096; i++) h = BigInt.asUintN(64, (h ^ BigInt(u8[KICE5 + i])) * 0x100000001b3n);
X.m_boot(); X.k_reset();
const RISE = SIDE * Math.sqrt(3) / 5;
if (X.k_column(2, SIDE, RISE, 30.0, BigInt.asIntN(64, h)) !== 1) throw new Error('k_column refused');
const n = X.m_n(), S = 3 * n;
const R = []; for (let s = 0; s < S; s++) R.push([0, 1, 2].map((k) => dv.getFloat64(R5 + 24 * s + 8 * k, true)));
if (law === 1) for (let m = 0; m < n; m++) {
  const O = R[3 * m], h1 = R[3 * m + 1], h2 = R[3 * m + 2];
  const b = [0, 1, 2].map((k) => ((h1[k] - O[k]) + (h2[k] - O[k])) / (2.0 * T0.doh * T0.cosh));
  const p = [0, 1, 2].map((k) => ((h1[k] - O[k]) - (h2[k] - O[k])) / (2.0 * T0.doh * T0.sinh));
  const hb = T.doh * T.cosh, hp = T.doh * T.sinh;
  R[3 * m + 1] = [0, 1, 2].map((k) => (O[k] + (b[k] * hb)) + (p[k] * hp));
  R[3 * m + 2] = [0, 1, 2].map((k) => (O[k] + (b[k] * hb)) - (p[k] * hp));
}
const mass = []; for (let m = 0; m < n; m++) mass.push(T.mass[0], T.mass[1], T.mass[2]);
const CONS = [[0, 1, T.doh], [0, 2, T.doh], [1, 2, T.hh]];
const V = R.map(() => [0.0, 0.0, 0.0]);
let F, EP;
const forces = (r) => { const p = L.passN(T, r, n, SIDE, EXP, true); F = p.F; EP = p.ep; return p; };
const ekin = (v) => { let s = 0.0; for (let i = 0; i < S; i++) s += mass[i] * (((v[i][0] * v[i][0]) + (v[i][1] * v[i][1])) + (v[i][2] * v[i][2])); return 0.5 * s / ACCEL; };
const DOF = 6 * n - 3;
const tempOf = (ke) => 2.0 * ke / (DOF * KB);

// SHAKE: the new sites onto the three lengths, along the old bonds; returns the sweeps of the worst molecule
function shake(rn, ro) {
  let worst = 0;
  for (let m = 0; m < n; m++) {
    let sweeps = 0;
    for (;;) {
      let moved = false;
      for (const [a, b, d] of CONS) {
        const i = 3 * m + a, j = 3 * m + b, s = [rn[i][0] - rn[j][0], rn[i][1] - rn[j][1], rn[i][2] - rn[j][2]];
        const diff = ((s[0] * s[0]) + (s[1] * s[1])) + (s[2] * s[2]) - d * d;
        if (Math.abs(diff) <= 1e-12 * d * d) continue;
        const o = [ro[i][0] - ro[j][0], ro[i][1] - ro[j][1], ro[i][2] - ro[j][2]];
        const g = diff / (2.0 * ((1.0 / mass[i]) + (1.0 / mass[j])) * (((s[0] * o[0]) + (s[1] * o[1])) + (s[2] * o[2])));
        for (let k = 0; k < 3; k++) { rn[i][k] -= (g / mass[i]) * o[k]; rn[j][k] += (g / mass[j]) * o[k]; }
        moved = true;
      }
      if (!moved) break;
      if (++sweeps >= 2000) throw new Error('SHAKE: 2000 sweeps');
    }
    if (sweeps > worst) worst = sweeps;
  }
  return worst;
}
// RATTLE: the velocities' parts along the three bonds taken out
function rattle(r, v) {
  for (let m = 0; m < n; m++) for (let it = 0; it < 500; it++) {
    let moved = false;
    for (const [a, b, d] of CONS) {
      const i = 3 * m + a, j = 3 * m + b;
      const rr = [r[i][0] - r[j][0], r[i][1] - r[j][1], r[i][2] - r[j][2]], vv = [v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]];
      const dot = ((rr[0] * vv[0]) + (rr[1] * vv[1])) + (rr[2] * vv[2]);
      if (Math.abs(dot) <= 1e-12 * d * d) continue;
      const k = dot / ((d * d) * ((1.0 / mass[i]) + (1.0 / mass[j])));
      for (let x = 0; x < 3; x++) { v[i][x] -= (k / mass[i]) * rr[x]; v[j][x] += (k / mass[j]) * rr[x]; }
      moved = true;
    }
    if (!moved) break;
  }
}
let maxSweeps = 0;
function step(r, v, dt) {
  const ro = r.map((x) => x.slice());
  for (let i = 0; i < S; i++) { const c = 0.5 * dt * ACCEL / mass[i]; for (let k = 0; k < 3; k++) { v[i][k] += c * F[i][k]; r[i][k] += dt * v[i][k]; } }
  const sw = shake(r, ro); if (sw > maxSweeps) maxSweeps = sw;
  for (let i = 0; i < S; i++) for (let k = 0; k < 3; k++) v[i][k] = (r[i][k] - ro[i][k]) / dt;
  forces(r);
  for (let i = 0; i < S; i++) { const c = 0.5 * dt * ACCEL / mass[i]; for (let k = 0; k < 3; k++) v[i][k] += c * F[i][k]; }
  rattle(r, v);
}
// the first velocities: a fixed generator, each site's own width, the bonds' parts taken out, the drift taken out
{
  let a = 0x9e3779b9 >>> 0;
  const rnd = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = () => Math.sqrt(-2.0 * Math.log(1.0 - rnd())) * Math.cos(2.0 * Math.PI * rnd());
  for (let i = 0; i < S; i++) { const w = Math.sqrt(KB * TEMP * ACCEL / mass[i]); for (let k = 0; k < 3; k++) V[i][k] = w * gauss(); }
  rattle(R, V);
  const mt = mass.reduce((x, y) => x + y, 0), pm = [0, 1, 2].map((k) => V.reduce((s, v, i) => s + mass[i] * v[k], 0) / mt);
  for (let i = 0; i < S; i++) for (let k = 0; k < 3; k++) V[i][k] -= pm[k];
  const sc = Math.sqrt(TEMP / tempOf(ekin(V))); for (let i = 0; i < S; i++) for (let k = 0; k < 3; k++) V[i][k] *= sc;
}
const t0 = performance.now();
const p0 = forces(R);
say(`s3_step: law ${law}, ${n} molecules of k_column(2, ${SIDE}, ${RISE.toFixed(4)}, 30.0), periodic on x and y, open on z; T ${TEMP} K; laid: ${(EP / n).toFixed(3)} kJ/mol a molecule, ${p0.inside.reduce((x, y) => x + y)} site pairs inside the cut`);
// 4 ps toward T at 1 fs, the velocities rescaled each step with a time constant of 0.1 ps
const DTE = 0.001, NE = 4000;
for (let s = 0; s < NE; s++) {
  step(R, V, DTE);
  const lam = Math.sqrt(1.0 + (DTE / 0.1) * ((TEMP / tempOf(ekin(V))) - 1.0));
  for (let i = 0; i < S; i++) for (let k = 0; k < 3; k++) V[i][k] *= lam;
}
const zs = R.filter((_, i) => i % 3 === 0).map((r) => r[2]);
say(`after 4 ps toward T at 1 fs: T ${tempOf(ekin(V)).toFixed(2)} K, potential ${(EP / n).toFixed(3)} kJ/mol a molecule, the oxygens' z from ${Math.min(...zs).toFixed(1)} to ${Math.max(...zs).toFixed(1)} angstrom, SHAKE's sweeps at most ${maxSweeps}; ${((performance.now() - t0) / NE).toFixed(2)} ms a step`);
const Rs = R.map((x) => x.slice()), Vs = V.map((x) => x.slice()), Fs = F.map((x) => x.slice());
const DTS = law === 1 ? [0.0025, 0.002, 0.001, 0.0005, 0.0004] : [0.0025, 0.001];
const TRUN = 8.0;
for (const dt of DTS) {
  const r = Rs.map((x) => x.slice()), v = Vs.map((x) => x.slice()); F = Fs.map((x) => x.slice()); forces(r);
  const nst = Math.round(TRUN / dt); maxSweeps = 0;
  const ts = [], es = []; let tsum = 0;
  const e0 = (EP + ekin(v)) / n;
  for (let s = 1; s <= nst; s++) { step(r, v, dt); const ke = ekin(v); ts.push(s * dt); es.push((EP + ke) / n - e0); tsum += tempOf(ke); }
  // least squares: e = a + b t
  const N = ts.length, mt = ts.reduce((x, y) => x + y, 0) / N, me = es.reduce((x, y) => x + y, 0) / N;
  let sxx = 0, sxy = 0; for (let i = 0; i < N; i++) { sxx += (ts[i] - mt) * (ts[i] - mt); sxy += (ts[i] - mt) * (es[i] - me); }
  const b = sxy / sxx, a0 = me - b * mt; let ss = 0; for (let i = 0; i < N; i++) { const d = es[i] - (a0 + b * ts[i]); ss += d * d; }
  const rms = Math.sqrt(ss / N), se = Math.sqrt(ss / (N - 2) / sxx);
  say(`  dt ${(dt * 1000).toFixed(1)} fs, ${nst} steps, no bath: slope ${b.toExponential(3)} kJ/mol a molecule a ps (its own standard error ${se.toExponential(1)}), the energy about its line ${rms.toExponential(2)} kJ/mol a molecule, end less start ${es[N - 1].toExponential(2)}; mean T ${(tsum / N).toFixed(1)} K; potential at the end ${(EP / n).toFixed(3)}; SHAKE's sweeps at most ${maxSweeps}`);
}
writeFileSync(join(L.here, `s3_step_${law}_${TEMP}${process.argv[4] ? '_' + SIDE : ''}.txt`), out.join('\n') + '\n');
