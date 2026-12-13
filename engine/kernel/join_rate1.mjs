// JOIN-RATE-1 (conformance/unify/JOIN_RATE1_STAKE.md, frozen at c41d2a36; amendment 1, JOIN_RATE1_AMEND1.md): the host.
// It reads every record number from its file and line (G-REC), carries the closed forms and integrations of holon_unify::join_rate1
// in the same operation order (G-ARITH against the referee join_rate1_ref), runs lane W's certified kernel 488faa8a for the engine's
// read (G-ENG-K, against the referee join_rate1_eng, which also makes G-ENG-T), and takes the two lines' branches.
// usage (JRATE_TARGET names the cargo target directory holding wframes, join_rate1_ref and join_rate1_eng):
//   node join_rate1.mjs gates <scratch_dir> <out_dir>   every gate and plant of both lines: GATES.txt, PLANTS.txt, raw/
//   node join_rate1.mjs readh <scratch_dir> <file>      line H's read (no read unless line H's gates are green)
//   node join_rate1.mjs readc <scratch_dir> <file>      line C's read (no read unless every gate is green and line H fired H-FULL or H-HALF)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..', '..');
const TGT = process.env.JRATE_TARGET;
if (!TGT) { console.error('join_rate1: set JRATE_TARGET to the cargo target directory'); process.exit(2); }
const EX = (n) => join(TGT, 'release/examples', n);
const wasmBytes = readFileSync(join(here, 'kernel.wasm'));
const kernelSha = createHash('sha256').update(wasmBytes).digest('hex');
if (!kernelSha.startsWith('488faa8a')) { console.error(`join_rate1: kernel.wasm ${kernelSha} is not lane W's certified 488faa8a`); process.exit(2); }
const PI = Math.PI;
const U = 2 ** -53;
const sig = (x, n = 17) => Number(x).toPrecision(n);
const tmp = new DataView(new ArrayBuffer(8));
const bits = (x) => { tmp.setFloat64(0, x, true); return tmp.getBigUint64(0, true).toString(16).padStart(16, '0'); };
const unbits = (s) => { tmp.setBigUint64(0, BigInt('0x' + s), true); return tmp.getFloat64(0, true); };

// ---------------------------------------------------------------- G-REC: the record's numbers, each read from its file and line
const RECORD = [
  ['c', 'conformance/omega/FRAME_JOIN1_STAKE.md', 44, '4.83e-3'],
  ['muU', 'conformance/unify/RUNNING1_RESULTS.md', 17, '1.4938e16'],
  ['invU', 'conformance/unify/RUNNING1_RESULTS.md', 17, '25.179'],
  ['mu26', 'conformance/unify/RUNNING1_RESULTS.md', 18, '1.0437e16'],
  ['inv26', 'conformance/unify/RUNNING1_RESULTS.md', 18, '26.025'],
  ['ht610', 'conformance/unify/RUNNING1_RESULTS.md', 21, '0.610'],
  ['mu23', 'conformance/unify/RUNNING1_RESULTS.md', 27, '3.310e16'],
  ['inv23', 'conformance/unify/RUNNING1_RESULTS.md', 27, '23.297'],
  ['yH', 'conformance/unify/THIRD_JOIN1_STAKE.md', 58, '0.5773502691896258'],
  ['n0', 'conformance/unify/third_join1_runs/LOCM.txt', 32, '3.251073e4'],
  ['kap', 'conformance/unify/third_join1_runs/LOCM.txt', 32, '7.765403e-2'],
  ['Ktab', 'conformance/unify/third_join1_runs/LOCM.txt', 32, '2.8647238'],
  ['n1', 'conformance/unify/third_join1_runs/LOCM.txt', 61, '3.250585e4'],
  ['n2', 'conformance/unify/third_join1_runs/LOCM.txt', 90, '3.250433e4'],
  ['n3', 'conformance/unify/third_join1_runs/LOCM.txt', 119, '3.251013e4'],
  ['n4', 'conformance/unify/third_join1_runs/LOCATE.txt', 27, '3.251087e4'],
  ['tj0', 'conformance/unify/THIRD_JOIN1_RESULTS.md', 30, '1.77904e16'],
  ['tj1', 'conformance/unify/THIRD_JOIN1_RESULTS.md', 31, '1.60671e16'],
  ['tj2', 'conformance/unify/THIRD_JOIN1_RESULTS.md', 32, '1.38755e16'],
  ['a4', 'conformance/unify/THIRD_JOIN1_AMEND_RESULTS.md', 17, '1.26919'],
  ['aerr4', 'conformance/unify/THIRD_JOIN1_AMEND_RESULTS.md', 17, '2.41e-4'],
  ['m3', 'conformance/unify/THIRD_JOIN1_AMEND_RESULTS.md', 18, '1.03155'],
  ['err3', 'conformance/unify/THIRD_JOIN1_AMEND_RESULTS.md', 18, '2.15e-4'],
  ['m2', 'conformance/unify/THIRD_JOIN1_AMEND_RESULTS.md', 19, '1.21224'],
  ['err2', 'conformance/unify/THIRD_JOIN1_AMEND_RESULTS.md', 19, '2.63e-4'],
  ['m0', 'conformance/unify/THIRD_JOIN1_AMEND_RESULTS.md', 20, '1.34026'],
  ['err0', 'conformance/unify/THIRD_JOIN1_AMEND_RESULTS.md', 20, '2.98e-4'],
  ['m1', 'conformance/unify/THIRD_JOIN1_AMEND_RESULTS.md', 21, '1.41992'],
  ['err1', 'conformance/unify/THIRD_JOIN1_AMEND_RESULTS.md', 21, '3.21e-4'],
  ['mmu', 'conformance/unify/JOIN_RATE1_AMEND1.md', 10, '105.6583755'],
  ['mtau', 'conformance/unify/JOIN_RATE1_AMEND1.md', 11, '1776.93'],
  ['pl', 'engine/kernel/third_join1.mjs', 26, '1.220890e19'],
  ['hc', 'engine/kernel/third_join1.mjs', 26, 'HC = 1.66'],
  ['gstar', 'engine/kernel/third_join1.mjs', 36, 'G = 228.75'],
];
function readRecord(plantRec) {
  const P = {}, lines = [];
  let ok = true;
  for (const [key, file, line, s0] of RECORD) {
    const s = plantRec && key === 'invU' ? '25.178' : s0;
    const text = readFileSync(join(ROOT, file), 'utf8').split('\n')[line - 1] || '';
    const found = text.includes(s);
    ok = ok && found;
    P[key] = Number(s.replace(/^[A-Za-z]+ = /, ''));
    lines.push(`  ${key.padEnd(6)} ${file}:${line} '${s}' ${found ? 'equal' : 'NOT FOUND'}`);
  }
  P.m4 = 1; P.err4 = 0; // the point a = 1.26919 was run at the coefficient 1; its located error 2.41e-4 is the cell's
  return { P, ok, lines };
}

// ---------------------------------------------------------------- the closed forms, holon_unify::join_rate1's order
const read0 = (y, s2, c2, e) => { const v = [s2, -s2, c2]; const c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2]; const f = (e - 1.0) * c; for (let j = 0; j < 3; j++) y[j] += f * v[j]; };
const offdiag = (y, s2, c2) => 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
function intRate(gamma, ht, ho, n, dt, half) {
  const h1 = ht * ht, h2 = ho * ho, k = half ? gamma / 2.0 : gamma;
  const rhs = (q) => [-k * (h1 * q[0] + q[0] * h1), -k * (h2 * q[1] + q[1] * h2), -k * (h1 * q[2] + q[2] * h2)];
  let q = [0.0, 0.0, 1.0];
  for (let i = 0; i < n; i++) {
    const k1 = rhs(q);
    const k2 = rhs([q[0] + 0.5 * dt * k1[0], q[1] + 0.5 * dt * k1[1], q[2] + 0.5 * dt * k1[2]]);
    const k3 = rhs([q[0] + 0.5 * dt * k2[0], q[1] + 0.5 * dt * k2[1], q[2] + 0.5 * dt * k2[2]]);
    const k4 = rhs([q[0] + dt * k3[0], q[1] + dt * k3[1], q[2] + dt * k3[2]]);
    for (let j = 0; j < 3; j++) q[j] += dt / 6.0 * (k1[j] + 2.0 * k2[j] + 2.0 * k3[j] + k4[j]);
  }
  return -Math.log(q[2]) / (n * dt);
}
const intClosed = (gamma, ht, ho) => gamma / 2.0 * (ht * ht + ho * ho);
const fHalf = (c, y, ho) => (c / 2.0 * (y * y + ho * ho)) / (c * y * y);
let LOG10_PLANT = false;
function gamma97(g1sq, g2sq, htsq, ten = false) {
  const lg = (x) => (ten || LOG10_PLANT ? Math.log10(x) : Math.log(x));
  const g = 0.5 * (3.0 * g2sq + g1sq);
  return 1.32e-3 * htsq + 3.72e-3 * g + 8.31e-4 * g * lg(1.0 / g) + 4.74e-3 * g1sq + 1.67e-3 * g1sq * lg(1.0 / g1sq) + 1.7e-3 * g;
}
const gl = (g1sq, g2sq) => 0.5 * (3.0 * g2sq + g1sq);
const gr = (g1sq) => 2.0 * g1sq;
function gamma58(g1sq, g2sq, htsq) {
  let r = gamma97(g1sq, g2sq, htsq, false);
  for (const g of [gl(g1sq, g2sq), gr(g1sq)]) r += (4.40e-3 - 3.72e-3) * g - (9.33e-4 - 8.31e-4) * g * Math.log(g);
  return r;
}
function bandTerms(g1sq, g2sq, htsq) {
  const r = gamma97(g1sq, g2sq, htsq, false);
  return [Math.abs(gamma58(g1sq, g2sq, htsq) - r) / r, 0.20 * (gl(g1sq, g2sq) / 0.3), 0.15 * (1.7e-3 * gl(g1sq, g2sq)) / r];
}
// Appendix A, Eq. (104) and Eq. (105) read for h_t^2
const GGS_A = [0.0169, 0.0338, 0.1184], GGS_HT = 0.998, MZ = 91.1876, GGS_B = [41.0 / 10.0, -19.0 / 6.0, -7.0];
function ggsAlpha(mu) { const l = Math.log(mu / MZ); return [0, 1, 2].map((i) => 1.0 / (1.0 / GGS_A[i] - GGS_B[i] / (2.0 * PI) * l)); }
function ggsHtsq(mu, k1, n) {
  const rhs = (t, s) => { const a = ggsAlpha(Math.exp(t)); return 9.0 / 2.0 * (s / (8.0 * PI * PI)) * (s - 4.0 * PI * (k1 * a[0] + a[1] / 2.0 + 16.0 / 9.0 * a[2])); };
  const t0 = Math.log(MZ), t1 = Math.log(mu), dt = (t1 - t0) / n;
  let s = GGS_HT * GGS_HT;
  for (let i = 0; i < n; i++) {
    const t = t0 + dt * i;
    const a1 = rhs(t, s), a2 = rhs(t + 0.5 * dt, s + 0.5 * dt * a1), a3 = rhs(t + 0.5 * dt, s + 0.5 * dt * a2), a4 = rhs(t + dt, s + dt * a3);
    s += dt / 6.0 * (a1 + 2.0 * a2 + 2.0 * a3 + a4);
  }
  return s;
}
function ggsCouplings(mu, k1, n, gut) { const a = ggsAlpha(mu); const n1 = gut ? 1.0 : 3.0 / 5.0; return [n1 * 4.0 * PI * a[0], 4.0 * PI * a[1], 4.0 * PI * a[2], ggsHtsq(mu, k1, n)]; }
// the secondary row: running::run_one_loop with MSSM, and masses::yuk_beta_parts' one-loop part
const B_MSSM = [33.0 / 5.0, 1.0, -3.0];
function mssmAbove(inv, muU, y0, mu, n) {
  const gs = (t) => { const tt = Math.log(Math.exp(t) / muU) / (2.0 * PI); const v = [inv - B_MSSM[0] * tt, inv - B_MSSM[1] * tt, inv - B_MSSM[2] * tt]; return [4.0 * PI / v[0], 4.0 * PI / v[1], 4.0 * PI / v[2]]; };
  const rhs = (t, y) => {
    const [g1, g2, g3] = gs(t);
    const t2 = y[0] * y[0], b2 = y[1] * y[1], l2 = y[2] * y[2];
    const one = [
      y[0] * (6.0 * t2 + b2 - 16.0 / 3.0 * g3 - 3.0 * g2 - 13.0 / 15.0 * g1),
      y[1] * (t2 + 6.0 * b2 + l2 - 16.0 / 3.0 * g3 - 3.0 * g2 - 7.0 / 15.0 * g1),
      y[2] * (3.0 * b2 + 4.0 * l2 - 3.0 * g2 - 9.0 / 5.0 * g1),
    ];
    const k = 16.0 * PI * PI;
    return [one[0] / k, one[1] / k, one[2] / k];
  };
  const t0 = Math.log(muU), t1 = Math.log(mu), dt = (t1 - t0) / n;
  let y = [...y0];
  for (let i = 0; i < n; i++) {
    const t = t0 + dt * i;
    const k1 = rhs(t, y);
    const k2 = rhs(t + 0.5 * dt, [y[0] + 0.5 * dt * k1[0], y[1] + 0.5 * dt * k1[1], y[2] + 0.5 * dt * k1[2]]);
    const k3 = rhs(t + 0.5 * dt, [y[0] + 0.5 * dt * k2[0], y[1] + 0.5 * dt * k2[1], y[2] + 0.5 * dt * k2[2]]);
    const k4 = rhs(t + dt, [y[0] + dt * k3[0], y[1] + dt * k3[1], y[2] + dt * k3[2]]);
    for (let j = 0; j < 3; j++) y[j] += dt / 6.0 * (k1[j] + 2.0 * k2[j] + 2.0 * k3[j] + k4[j]);
  }
  const g = gs(t1);
  return [3.0 / 5.0 * g[0], g[1], y[0] * y[0]];
}
const tStar = (pl, hc, gstar, n) => pl / Math.sqrt(hc * Math.sqrt(gstar) * n);

// ---------------------------------------------------------------- every value, named as the referee names them
function computeAll(P, fh) {
  const out = new Map();
  const put = (n, v, s) => out.set(n, { v, s });
  const hoR = P.mmu / P.mtau;
  put('int_rate_p', intRate(1.0, 1.0, 0.0, 1024, 1.0 / 64.0, true), 1024);
  put('int_closed_p', intClosed(1.0, 1.0, 0.0), 0);
  put('int_rate_s', intRate(1.0, 1.0, hoR, 1024, 1.0 / 64.0, true), 1024);
  put('int_closed_s', intClosed(1.0, 1.0, hoR), 0);
  put('int_rate_plant', intRate(1.0, 1.0, 0.0, 1024, 1.0 / 64.0, false), 1024);
  put('fhalf', fHalf(P.c, P.yH, 0.0), 0);
  put('fhalf_s', fHalf(P.c, P.yH, P.yH * hoR), 0);
  put('feedback', 2.0 * hoR, 0);
  // G-ENG-N
  const m = 0.3, e = Math.exp(-P.kap);
  const y = [0.3, 0.1, 0.2];
  const x0 = offdiag(y, 1.0, 0.0), d0 = 0.5 * (y[0] + y[1]) + y[2], t0 = y[0] + y[1];
  let wa = 0, wd = 0, wr = 0, ymax = 0.3, nrel = 0;
  for (let n = 1; n <= 1024; n++) if (x0 * Math.exp(-P.kap * n) >= 1024.0 * 8.0 * n * U * m) nrel = n;
  const xs = {};
  for (let n = 1; n <= 1024; n++) {
    read0(y, 1.0, 0.0, e);
    ymax = Math.max(ymax, Math.abs(y[0]), Math.abs(y[1]), Math.abs(y[2]));
    const xn = offdiag(y, 1.0, 0.0), rf = x0 * Math.exp(-P.kap * n);
    const an = 8.0 * n * U * m + 3.0 * n * U * Math.abs(x0) * rf;
    wa = Math.max(wa, Math.abs(xn - rf) / an);
    const dn = 0.5 * (y[0] + y[1]) + y[2];
    wd = Math.max(wd, Math.abs(dn - d0) / (8.0 * n * U * m), Math.abs((y[0] + y[1]) - t0) / (8.0 * n * U * m));
    if (n <= nrel) wr = Math.max(wr, Math.abs(xn / rf - 1.0) / (2 ** -10 + 3.0 * n * U));
    if ([1, 10, 100, 270, 1024].includes(n)) xs[n] = xn;
  }
  for (const n of [1, 10, 100, 270, 1024]) put(`engn_x${n}`, xs[n], n);
  put('engn_nrel', nrel, 0); put('engn_worst_abs', wa, 1024); put('engn_worst_diag', wd, 1024); put('engn_worst_rel', wr, 1024); put('engn_ymax', ymax, 1024);
  const yp = [0.3, 0.1, 0.2], ep = Math.exp(-P.kap / 2.0);
  for (let i = 0; i < 10; i++) read0(yp, 1.0, 0.0, ep);
  put('engn_plant_x10', offdiag(yp, 1.0, 0.0), 10);
  put('engn_ref_x10', x0 * Math.exp(-P.kap * 10.0), 0);
  put('engn_a10', 8.0 * 10.0 * U * m + 3.0 * 10.0 * U * Math.abs(x0) * (x0 * Math.exp(-P.kap * 10.0)), 0);
  // line C's gates on the paper's running
  for (const [lab, t] of [['1e7', 1.0e7], ['1e13', 1.0e13]]) {
    let q = ggsCouplings(2.0 * PI * t, 17.0 / 54.0, 4096, false); put(`pin_${lab}`, gamma97(q[0], q[1], q[3]), 4096);
    q = ggsCouplings(t, 17.0 / 54.0, 4096, false); put(`pinmu_${lab}`, gamma97(q[0], q[1], q[3]), 4096);
    q = ggsCouplings(2.0 * PI * t, 17.0 / 90.0, 4096, false); put(`pin1790_${lab}`, gamma97(q[0], q[1], q[3]), 4096);
  }
  for (const [lab, mu] of [['1e9', 1.0e9], ['1e12', 1.0e12]]) {
    const q = ggsCouplings(mu, 17.0 / 54.0, 4096, false);
    ['g1', 'g2', 'g3', 'ht'].forEach((nm, i) => put(`tab_${lab}_${nm}`, Math.sqrt(q[i]), 4096));
    put(`tabplant_${lab}_g1`, Math.sqrt(ggsCouplings(mu, 17.0 / 54.0, 4096, true)[0]), 0);
  }
  // the rows
  const tsLab = ['a1', 'a0.9559', 'a1.08333', 'a1.23667', 'a1.26919'];
  const tstar = [];
  tsLab.forEach((l, i) => { const t = tStar(P.pl, P.hc, P.gstar, P[`n${i}`]); put(`tstar_${l}`, t, 0); tstar.push([l, t]); });
  for (let i = 0; i < 3; i++) tstar.push([`J${i}`, P[`tj${i}`]]);
  const m1 = P.m0, e1 = P.err0;
  const row = (tag, inv, mu0, ht, y0) => {
    const gu2 = 4.0 * PI / inv;
    const g1sq = 3.0 / 5.0 * gu2, g2sq = gu2, htsq = ht * ht;
    const r = gamma97(g1sq, g2sq, htsq);
    const [d58, dnlo, d12] = bandTerms(g1sq, g2sq, htsq);
    const t1 = tstar[0][1];
    const s = (k) => { const q = mssmAbove(inv, mu0, y0, k * PI * t1, 4096); return gamma97(q[0], q[1], q[2]); };
    const s1 = s(1.0), s2 = s(2.0), s4 = s(4.0);
    const dmu = Math.max(Math.abs(s1 / s2 - 1.0), Math.abs(s4 / s2 - 1.0));
    const ec = Math.sqrt(d58 * d58 + dnlo * dnlo + d12 * d12 + dmu * dmu);
    const fc = r / P.c, x1 = m1 / (fh * fc), ee = x1 * Math.sqrt(ec * ec + (e1 / m1) * (e1 / m1));
    for (const [n, v, st] of [['g1sq', g1sq, 0], ['g2sq', g2sq, 0], ['Gl', gl(g1sq, g2sq), 0], ['GR', gr(g1sq), 0], ['gamma97', r, 0],
      ['gamma58', gamma58(g1sq, g2sq, htsq), 0], ['d58', d58, 0], ['dnlo', dnlo, 0], ['d12', d12, 0], ['sec_pi', s1, 4096], ['sec_2pi', s2, 4096],
      ['sec_4pi', s4, 4096], ['dmu', dmu, 4096], ['eC', ec, 4096], ['Fcoup', fc, 0], ['X1', x1, 0], ['e', ee, 4096], ['lo', x1 - ee, 4096], ['hi', x1 + ee, 4096]]) put(`${tag}_${n}`, v, st);
    return [fc, ec];
  };
  const [fc, ec] = row('prim', P.invU, P.muU, P.yH, [P.yH, P.yH, P.yH]);
  put('prim_coll_ratio', (3.0 / 5.0 * (4.0 * PI / P.invU) + 3.0 * (4.0 * PI / P.invU)) / (0.394 * 0.394 + 3.0 * 0.577 * 0.577), 0);
  row('r26', P.inv26, P.mu26, P.yH, [P.yH, P.yH, P.yH]);
  row('r23', P.inv23, P.mu23, P.yH, [P.yH, P.yH, P.yH]);
  row('rht', P.invU, P.muU, P.ht610, [P.ht610, P.yH, P.yH]);
  const fcs = [];
  for (const [l, t] of tstar) {
    for (const [k, kn] of [[1.0, 'pi'], [2.0, '2pi'], [4.0, '4pi']]) {
      const q = mssmAbove(P.invU, P.muU, [P.yH, P.yH, P.yH], k * PI * t, 4096);
      put(`sec_${l}_${kn}`, gamma97(q[0], q[1], q[2]), 4096);
      if (k === 2.0) fcs.push([l, gamma97(q[0], q[1], q[2]) / P.c, q]);
    }
    const q = ggsCouplings(2.0 * PI * t, 17.0 / 54.0, 4096, false);
    put(`smT_${l}`, gamma97(q[0], q[1], q[3]), 4096);
  }
  {
    const [, fcs1, q] = fcs[0];
    const [d58, dnlo, d12] = bandTerms(q[0], q[1], q[2]);
    const at = (mu) => { const z = mssmAbove(P.invU, P.muU, [P.yH, P.yH, P.yH], mu, 4096); return gamma97(z[0], z[1], z[2]); };
    const a = at(PI * tstar[0][1]), b = at(2.0 * PI * tstar[0][1]), d = at(4.0 * PI * tstar[0][1]);
    const dmu = Math.max(Math.abs(a / b - 1.0), Math.abs(d / b - 1.0));
    const ecs = Math.sqrt(d58 * d58 + dnlo * dnlo + d12 * d12 + dmu * dmu);
    const x1 = m1 / (fh * fcs1), ee = x1 * Math.sqrt(ecs * ecs + (e1 / m1) * (e1 / m1));
    for (const [n, v] of [['Fcoup', fcs1], ['d58', d58], ['dnlo', dnlo], ['d12', d12], ['eC', ecs], ['X1', x1], ['e', ee], ['lo', x1 - ee], ['hi', x1 + ee]]) put(`secrow_${n}`, v, 4096);
  }
  for (let i = 1; i < 5; i++) {
    const ma = P[`m${i}`], ea = P[`err${i}`];
    const xa = ma / (fh * fc);
    put(`Xa_${tsLab[i]}`, xa, 0);
    put(`ea_${tsLab[i]}`, xa * Math.sqrt(ec * ec + (ea / ma) * (ea / ma)), 4096);
    put(`Xa_sec_${tsLab[i]}`, ma / (fh * fcs[i][1]), 4096);
  }
  put('lit_bdr', 8e-3 / P.c, 0);
  put('lit_ggs', (P.c / 2.0) / P.c, 0);
  return out;
}

// ---------------------------------------------------------------- the referees and the kernel
function referee(P, fh) {
  const keys = ['c', 'yH', 'invU', 'muU', 'pl', 'hc', 'gstar', 'mmu', 'mtau', 'kap', 'inv26', 'mu26', 'inv23', 'mu23', 'ht610', 'tj0', 'tj1', 'tj2',
    'n0', 'n1', 'n2', 'n3', 'n4', 'm0', 'm1', 'm2', 'm3', 'm4', 'err0', 'err1', 'err2', 'err3', 'err4'];
  const args = keys.map((k) => `${k}=${P[k]}`).concat([`fh=${fh}`]);
  const txt = execFileSync(EX('join_rate1_ref'), args).toString();
  const m = new Map();
  for (const ln of txt.trim().split('\n')) { const [n, b, s] = ln.split(' '); m.set(n, { v: unbits(b), s: Number(s) }); }
  return { m, txt, args };
}
function tables(dir, K) {
  const pre = 'k' + bits(K);
  if (!existsSync(join(dir, pre + '_t128.bin'))) execFileSync(EX('wframes'), ['ladder', dir, pre, String(K), '32,64,128'], { stdio: ['ignore', 'pipe', 'inherit'] });
  return pre;
}
function kernelWalk(dir, pre, p, kappa) {
  const K = new WebAssembly.Instance(new WebAssembly.Module(wasmBytes), {}).exports;
  K.sxw_init();
  [32, 64, 128].forEach((n, t) => {
    const buf = readFileSync(join(dir, `${pre}_t${n}.bin`));
    const m = Number(buf.readBigUInt64LE(0)), d = buf.readDoubleLE(8);
    const base = K.sxw_base(10 + t), u8 = new Uint8Array(K.memory.buffer);
    u8.set(buf.subarray(16, 16 + 8 * m), base); u8.set(buf.subarray(16 + 8 * m, 16 + 16 * m), base + 0x400000); u8.set(buf.subarray(16 + 16 * m, 16 + 24 * m), base + 0x800000);
    if (K.sxw_frames(t, m, d, n) !== 1) throw new Error(`sxw_frames refused ${pre}_t${n}`);
  });
  const net = K.sxw_net(0, p, kappa);
  const dv = new DataView(K.memory.buffer), WS = K.sxw_base(1);
  const rd = (o) => Array.from({ length: 16 }, (_, i) => bits(dv.getFloat64(WS + o + 8 * i, true)));
  return { net: bits(net), out0: rd(0x100), out1: rd(0x180), refusals: K.sxw_refusals() };
}

// ---------------------------------------------------------------- the gates
const TOL_ARITH = 64 * 2 ** -52;
function gArith(host, ref) {
  let worst = 0, worstName = '', missing = [];
  for (const [n, r] of ref) {
    const h = host.get(n);
    if (!h) { missing.push(n); continue; }
    const d = r.v === 0 ? Math.abs(h.v) : Math.abs(h.v / r.v - 1);
    const q = d / (TOL_ARITH * Math.max(1, r.s));
    if (!(q <= worst) ) { worst = q; worstName = n; }
  }
  for (const n of host.keys()) if (!ref.has(n)) missing.push(n);
  return { ok: worst <= 1 && missing.length === 0, worst, worstName, missing };
}

function gates(scratch, outDir) {
  mkdirSync(join(outDir, 'raw'), { recursive: true });
  const G = [], PL = [];
  const say = (a, s) => a.push(s);
  const rec = readRecord(false);
  const P = rec.P;
  say(G, `JOIN-RATE-1 gates; kernel.wasm ${kernelSha}; stake c41d2a36, amendment 1 (JOIN_RATE1_AMEND1.md)`);
  say(G, 'G-REC: each record number read from its file and line'); rec.lines.forEach((l) => say(G, l));
  say(G, `G-REC: ${rec.ok ? 'GREEN' : 'RED'}`);
  const recP = readRecord(true);
  say(PL, `P-REC (25.178 in place of 25.179): G-REC ${recP.ok ? 'green: MISSED' : 'red: convicts'} (${recP.lines.find((l) => l.includes('invU')).trim()})`);
  // line H: G-INT, G-ENG-N, then the engine's walk (G-ENG-T, G-ENG-K)
  const host = computeAll(P, 0.5);
  const ref = referee(P, 0.5);
  // the gate record holds the gates' own values only: the reads' values (F_half, the rows, X) are compared by G-ARITH and not written here
  const READ_KEYS = /^(fhalf|prim_|r26_|r23_|rht_|sec_|secrow_|Xa_|ea_|smT_)/;
  writeFileSync(join(outDir, 'raw', 'ref_gates.txt'), ref.args.join(' ') + '\n' + ref.txt.split('\n').filter((l) => l && !READ_KEYS.test(l)).join('\n') + '\n');
  const v = (n) => ref.m.get(n).v;
  const ir = Math.abs(v('int_rate_p') / v('int_closed_p') - 1);
  const intOk = ir <= 1e-9;
  say(G, `G-INT: fitted ${sig(v('int_rate_p'))} against the closed form ${sig(v('int_closed_p'))}: relative ${ir.toExponential(3)} against 1e-9: ${intOk ? 'GREEN' : 'RED'}`);
  say(G, `  beside (the secondary, h_o = h_tau m_mu / m_tau): fitted ${sig(v('int_rate_s'))} against ${sig(v('int_closed_s'))}, relative ${Math.abs(v('int_rate_s') / v('int_closed_s') - 1).toExponential(3)}`);
  const ip = Math.abs(v('int_rate_plant') / v('int_closed_p') - 1);
  say(PL, `P-INT-HALF (the factor 1/2 removed): fitted ${sig(v('int_rate_plant'))} against ${sig(v('int_closed_p'))}, relative ${ip.toExponential(4)} against 1e-9: G-INT ${ip > 1e-9 ? 'red: convicts' : 'green: MISSED'}`);
  const engOk = v('engn_worst_abs') <= 1 && v('engn_worst_diag') <= 1 && v('engn_worst_rel') <= 1;
  say(G, `G-ENG-N: n = 1 to 1024 at kappa ${P.kap}, start (0.3, 0.1, 0.2), M = 0.3 (largest |y_j| seen ${sig(v('engn_ymax'))}); (a) worst |x_n - x0 e^(-kappa n)| / A_n = ${sig(v('engn_worst_abs'), 6)}, worst diagonal or trace move / (8 n u M) = ${sig(v('engn_worst_diag'), 6)}; (b) n_rel = ${v('engn_nrel')}, worst relative error / (2^-10 + 3 n u) = ${sig(v('engn_worst_rel'), 6)}: ${engOk ? 'GREEN' : 'RED'}`);
  say(G, `  x_n: n = 1 ${sig(v('engn_x1'))}, 10 ${sig(v('engn_x10'))}, 100 ${sig(v('engn_x100'))}, 270 ${sig(v('engn_x270'))}, 1024 ${sig(v('engn_x1024'))}`);
  const pk = Math.abs(v('engn_plant_x10') - v('engn_ref_x10'));
  say(PL, `P-ENG-KAP2 (kappa / 2): at n = 10 x_n = ${sig(v('engn_plant_x10'), 6)} against x0 e^(-kappa n) = ${sig(v('engn_ref_x10'), 6)}, off by ${sig(pk, 4)} against A_10 = ${v('engn_a10').toExponential(3)}: G-ENG-N ${pk > v('engn_a10') ? 'red: convicts' : 'green: MISSED'}`);
  const pre = tables(scratch, P.Ktab);
  const eng = JSON.parse(execFileSync(EX('join_rate1_eng'), [scratch, pre, '0.5', String(P.kap)]).toString());
  writeFileSync(join(outDir, 'raw', 'eng.json'), JSON.stringify(eng) + '\n');
  const engT = eng.reads > 0 && eng.differ === 0;
  say(G, `G-ENG-T: table ${pre}_t32 (K = ${P.Ktab}), p 0.5, kappa ${P.kap}: ${eng.reads} kind-0 reads logged by Ts.reads, ${eng.differ} differ from read0 in any bit: ${engT ? 'GREEN' : 'RED'}`);
  say(PL, `P-ENG-T ((y0 + y1) in place of (y0 - y1)): first record with y0 != -y1 (${eng.asym} such) differing: index ${eng.plant_first}: G-ENG-T ${eng.plant_first >= 0 ? 'red: convicts' : 'green: MISSED'}`);
  const kw = kernelWalk(scratch, pre, 0.5, P.kap);
  writeFileSync(join(outDir, 'raw', 'kernel.json'), JSON.stringify(kw) + '\n');
  const ksame = (k) => k.net === eng.net.replace(/"/g, '') && k.out0.every((b, i) => b === eng.out0[i]) && k.out1.every((b, i) => b === eng.out1[i]);
  const engK = ksame(kw) && kw.refusals === 0;
  say(G, `G-ENG-K: kernel 488faa8a sxw_net(0, 0.5, ${P.kap}): net ${kw.net}; OUT0 and OUT1, 32 words, against the kernel-mode referee: ${ksame(kw) ? 'equal' : 'DIFFER'}; refusals ${kw.refusals}: ${engK ? 'GREEN' : 'RED'}`);
  const kp = { ...kw, out1: [...kw.out1] };
  kp.out1[15] = (BigInt('0x' + kw.out1[15]) + 1n).toString(16).padStart(16, '0');
  say(PL, `P-ENG-K (the last OUT word replaced by its next f64: ${kw.out1[15]} -> ${kp.out1[15]}): G-ENG-K ${ksame(kp) ? 'green: MISSED' : 'red: convicts'}`);
  // line C: G-SM-PIN, G-TABLE, G-ARITH
  const pinOk = Math.abs(v('pin_1e7') - 5.19e-3) <= 0.005e-3 && Math.abs(v('pin_1e13') - 4.83e-3) <= 0.005e-3;
  say(G, `G-SM-PIN: gamma/T at 1e7 GeV ${sig(v('pin_1e7'), 6)} against 5.19e-3, at 1e13 GeV ${sig(v('pin_1e13'), 6)} against 4.83e-3, each within 0.005e-3: ${pinOk ? 'GREEN' : 'RED'}`);
  const pm = Math.abs(v('pinmu_1e7') - 5.19e-3) > 0.005e-3 || Math.abs(v('pinmu_1e13') - 4.83e-3) > 0.005e-3;
  say(PL, `P-MU (mu = T): ${sig(v('pinmu_1e7'), 6)} at 1e7, ${sig(v('pinmu_1e13'), 6)} at 1e13: G-SM-PIN ${pm ? 'red: convicts' : 'green: MISSED'}`);
  const p17 = Math.abs(v('pin1790_1e7') - 5.19e-3) > 0.005e-3 || Math.abs(v('pin1790_1e13') - 4.83e-3) > 0.005e-3;
  say(PL, `P-1790 (17/90 in place of 17/54): ${sig(v('pin1790_1e7'), 6)} at 1e7, ${sig(v('pin1790_1e13'), 6)} at 1e13: G-SM-PIN ${p17 ? 'red: convicts' : 'green: MISSED'}`);
  const TAB = { '1e9': [0.394, 0.577, 0.689, 0.600], '1e12': [0.414, 0.552, 0.606, 0.526] };
  let tabOk = true;
  for (const lab of ['1e9', '1e12']) {
    const g = ['g1', 'g2', 'g3'].map((nm) => v(`tab_${lab}_${nm}`));
    const ok = g.every((x, i) => Math.abs(x - TAB[lab][i]) <= 0.0005);
    tabOk = tabOk && ok;
    say(G, `G-TABLE ${lab} GeV: g1 ${sig(g[0], 6)}, g2 ${sig(g[1], 6)}, g3 ${sig(g[2], 6)} against ${TAB[lab].slice(0, 3).join(', ')} within 0.0005: ${ok ? 'green' : 'red'}; beside, gating nothing: h_t ${sig(v(`tab_${lab}_ht`), 7)} against ${TAB[lab][3]}, difference ${sig(v(`tab_${lab}_ht`) - TAB[lab][3], 3)}`);
  }
  say(G, `G-TABLE: ${tabOk ? 'GREEN' : 'RED'}`);
  const pg = Math.abs(v('tabplant_1e9_g1') - 0.394) > 0.0005;
  say(PL, `P-G1 (g1 in the unified normalisation): g1 at 1e9 ${sig(v('tabplant_1e9_g1'), 6)} against 0.394: G-TABLE ${pg ? 'red: convicts' : 'green: MISSED'}`);
  const ga = gArith(host, ref.m);
  say(G, `G-ARITH: ${ref.m.size} values, host against referee; worst ${sig(ga.worst, 4)} of its bound (${ga.worstName}); missing ${ga.missing.length ? ga.missing.join(',') : 'none'}: ${ga.ok ? 'GREEN' : 'RED'}`);
  LOG10_PLANT = true;
  const hostLog = computeAll(P, 0.5);
  LOG10_PLANT = false;
  const gl10 = gArith(hostLog, ref.m);
  say(PL, `P-LOG10 (log10 in the host's Eq. (97)): worst ${sig(gl10.worst, 4)} of the bound (${gl10.worstName}): G-ARITH ${gl10.ok ? 'green: MISSED' : 'red: convicts'}`);
  const lineH = intOk && engOk && engT && engK;
  const lineC = rec.ok && pinOk && tabOk && ga.ok;
  say(G, `LINE H GATES (G-INT, G-ENG-N, G-ENG-T, G-ENG-K): ${lineH ? 'GREEN' : 'RED'}`);
  say(G, `LINE C GATES (G-SM-PIN, G-TABLE, G-ARITH, G-REC): ${lineC ? 'GREEN' : 'RED'}`);
  const convicted = PL.filter((l) => l.includes('red: convicts')).length, nPlants = PL.length;
  say(PL, `PLANTS: ${convicted} of ${nPlants} convict`);
  writeFileSync(join(outDir, 'GATES.txt'), G.join('\n') + '\n');
  writeFileSync(join(outDir, 'PLANTS.txt'), PL.join('\n') + '\n');
  console.log(G.concat(PL).join('\n'));
  return lineH && lineC && convicted === nPlants;
}

// ---------------------------------------------------------------- the reads
function lineH(P) {
  const ref = referee(P, 0.5).m, v = (n) => ref.get(n).v;
  const fh = v('fhalf'), tolH = 2 ** -50;
  const br = Math.abs(fh - 1) <= tolH ? 'H-FULL' : Math.abs(fh - 0.5) <= tolH ? 'H-HALF' : 'H-OTHER';
  return { ref, fh, br, tolH };
}
function readH(scratch, file) {
  const { P, ok } = readRecord(false);
  if (!ok || !gates(scratch, join(scratch, 'gates_check'))) { console.error('readh: a gate is red or a plant missed; no read'); process.exit(1); }
  const { ref, fh, br, tolH } = lineH(P), v = (n) => ref.get(n).v;
  const L = [];
  L.push(`JOIN-RATE-1 line H, read (kernel.wasm ${kernelSha}; stake c41d2a36, amendment 1)`);
  L.push(`F_half = ((c / 2)(y^2 + h_o^2)) / (c y^2) at c = ${P.c}, y = y_H = ${P.yH}, h_o = 0: ${sig(fh)} (bits ${bits(fh)})`);
  L.push(`tol_H = 2^-50 = ${tolH.toExponential(6)}; |F_half - 1| = ${Math.abs(fh - 1).toExponential(6)}, |F_half - 1/2| = ${Math.abs(fh - 0.5).toExponential(6)}`);
  L.push(`BRANCH: ${br}`);
  L.push('printed beside, deciding nothing:');
  L.push(`  G-INT's fitted rate ${sig(v('int_rate_p'))} against the closed form (gamma/2)(h_tau^2 + h_o^2) = ${sig(v('int_closed_p'))} at gamma h_tau^2 = 1`);
  L.push(`  the engine's off-diagonal per unit kappa: n_rel = ${v('engn_nrel')}; worst relative error over n <= n_rel / its bound ${sig(v('engn_worst_rel'), 6)}`);
  L.push(`  the secondary (amendment 1: m_mu = ${P.mmu} MeV, m_tau = ${P.mtau} MeV): h_o / h_tau = ${sig(P.mmu / P.mtau)}; (h_tau^2 + h_o^2) / h_tau^2 = ${sig(v('int_closed_s') / v('int_closed_p'))}; F_half there ${sig(v('fhalf_s'))}; the held feedback's coefficient 2 m_mu / m_tau = ${sig(v('feedback'))}`);
  L.push(`  the two literatures' off-diagonal coefficients in units of c: lepto.py's Im Lambda_tau ~ 8e-3: ${sig(v('lit_bdr'))}; Eq. (21) at h_o = 0: ${sig(v('lit_ggs'))}`);
  writeFileSync(file, L.join('\n') + '\n');
  console.log(L.join('\n'));
}
function readC(scratch, file) {
  const { P, ok } = readRecord(false);
  if (!ok || !gates(scratch, join(scratch, 'gates_check'))) { console.error('readc: a gate is red or a plant missed; no read'); process.exit(1); }
  const H = lineH(P);
  const L = [];
  L.push(`JOIN-RATE-1 line C, read (kernel.wasm ${kernelSha}; stake c41d2a36, amendment 1)`);
  if (H.br === 'H-OTHER') { L.push('line H fired H-OTHER: BRANCH C-NOT-READ'); writeFileSync(file, L.join('\n') + '\n'); return; }
  const fhv = H.br === 'H-HALF' ? 0.5 : 1.0;
  const ref = referee(P, fhv);
  writeFileSync(file.replace(/\.txt$/, '_raw.txt'), ref.args.join(' ') + '\n' + ref.txt);
  const v = (n) => ref.m.get(n).v;
  const br = (lo, hi) => (hi < 1 ? 'C-UNDER' : lo > 3 ? 'C-OVER' : hi > 3 ? 'C-SPAN' : lo > 1 ? 'C-RANGE' : 'C-NONE');
  L.push(`line H: ${H.br}, F_half = ${fhv}`);
  L.push(`the primary row (the Standard Model's diagrams at the unified coupling held flat): 1/alpha_U = ${P.invU} at M_U = ${P.muU} GeV (RUNNING1, tan beta 50), g_U^2 = ${sig(v('prim_g2sq'))}, g1^2 = (3/5) g_U^2 = ${sig(v('prim_g1sq'))}, h_t = y_H = ${P.yH}`);
  L.push(`  G_l = ${sig(v('prim_Gl'))}, G_R = ${sig(v('prim_GR'))} (Eq. (60) is fitted for G in [0.01, 0.6]); Fig. 7's ratio (g1^2 + 3 g2^2) / (Table 1 at 1e9) = ${sig(v('prim_coll_ratio'))} (axis ticked 0.5 to 4.0)`);
  L.push(`  gamma^fl / T (Eq. 97) = ${sig(v('prim_gamma97'))}; with (58): ${sig(v('prim_gamma58'))}`);
  L.push(`  F_coup = ${sig(v('prim_Fcoup'))}`);
  L.push(`  band: d58 = ${sig(v('prim_d58'))}, dNLO = ${sig(v('prim_dnlo'))}, d12 = ${sig(v('prim_d12'))}, dmu = ${sig(v('prim_dmu'))} (secondary at T*_1: ${sig(v('prim_sec_pi'))}, ${sig(v('prim_sec_2pi'))}, ${sig(v('prim_sec_4pi'))} at pi, 2 pi, 4 pi T*_1); e_C = ${sig(v('prim_eC'))}`);
  L.push(`  X_1 = 1.34026 / (F_half F_coup) = ${sig(v('prim_X1'))}; e = ${sig(v('prim_e'))}; lo = ${sig(v('prim_lo'))}; hi = ${sig(v('prim_hi'))}`);
  L.push(`BRANCH: ${br(v('prim_lo'), v('prim_hi'))}, by the paper's leading-order formula carried to the join's couplings`);
  L.push('printed beside, deciding no branch:');
  L.push(`  T*_a (GeV): a = 1 ${sig(v('tstar_a1'), 9)}, 0.9559 ${sig(v('tstar_a0.9559'), 9)}, 1.08333 ${sig(v('tstar_a1.08333'), 9)}, 1.23667 ${sig(v('tstar_a1.23667'), 9)}, 1.26919 ${sig(v('tstar_a1.26919'), 9)}`);
  for (const [l, m] of [['a1.08333', P.m2], ['a1.23667', P.m3], ['a1.26919', P.m4], ['a0.9559', P.m1]]) {
    L.push(`  X_a at ${l} (m = ${m}): primary ${sig(v(`Xa_${l}`))} +- ${sig(v(`ea_${l}`), 6)}; secondary ${sig(v(`Xa_sec_${l}`))}`);
  }
  L.push(`  the secondary row (MSSM one-loop above M_U) at T*_1: F_coup ${sig(v('secrow_Fcoup'))}, d58 ${sig(v('secrow_d58'), 6)}, dNLO ${sig(v('secrow_dnlo'), 6)}, d12 ${sig(v('secrow_d12'), 6)}, e_C ${sig(v('secrow_eC'), 6)}, X_1 ${sig(v('secrow_X1'))}, e ${sig(v('secrow_e'), 6)}, lo ${sig(v('secrow_lo'), 6)}, hi ${sig(v('secrow_hi'), 6)}: would fire ${br(v('secrow_lo'), v('secrow_hi'))}`);
  for (const [tag, what] of [['r26', `1/alpha_U = ${P.inv26} at ${P.mu26} (partners at 3 TeV)`], ['r23', `1/alpha_U = ${P.inv23} at ${P.mu23} (partners at M_Z, the pilot's)`], ['rht', `h_t = ${P.ht610} at 1/alpha_U = ${P.invU} (the engine's top at M_U at 3 TeV)`]]) {
    L.push(`  row ${what}: F_coup ${sig(v(`${tag}_Fcoup`))}, e_C ${sig(v(`${tag}_eC`), 6)} (d58 ${sig(v(`${tag}_d58`), 4)}, dNLO ${sig(v(`${tag}_dnlo`), 4)}, d12 ${sig(v(`${tag}_d12`), 4)}, dmu ${sig(v(`${tag}_dmu`), 4)}), X_1 ${sig(v(`${tag}_X1`))}, lo ${sig(v(`${tag}_lo`), 6)}, hi ${sig(v(`${tag}_hi`), 6)}: would fire ${br(v(`${tag}_lo`), v(`${tag}_hi`))}`);
  }
  const tl = ['a1', 'a0.9559', 'a1.08333', 'a1.23667', 'a1.26919', 'J0', 'J1', 'J2'];
  for (const l of tl) L.push(`  T* ${l}: the secondary row's gamma/T at pi, 2 pi, 4 pi T*: ${sig(v(`sec_${l}_pi`))}, ${sig(v(`sec_${l}_2pi`))}, ${sig(v(`sec_${l}_4pi`))}; the Standard Model's content carried to T* (the paper's running at 2 pi T*): ${sig(v(`smT_${l}`))}`);
  L.push(`  F_cont asked for: F_y F_susy F_U = X_1 = ${sig(v('prim_X1'))} +- ${sig(v('prim_e'))}`);
  writeFileSync(file, L.join('\n') + '\n');
  console.log(L.join('\n'));
}

const [cmd, a1, a2] = process.argv.slice(2);
if (cmd === 'gates') process.exit(gates(a1, a2) ? 0 : 1);
else if (cmd === 'readh') readH(a1, a2);
else if (cmd === 'readc') readC(a1, a2);
else { console.error('usage: node join_rate1.mjs gates|readh|readc ...'); process.exit(2); }
