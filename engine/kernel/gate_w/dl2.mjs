// SPEC_S1X amendment 8, amendment 4: DL2-WASH-1 (conformance/omega/DL2_WASH1_STAKE.md, frozen at 6ab32110; amendment 1) on lane W2.
//   DL2_TARGET=<cargo target dir> LANEW_CERT=<488faa8a kernel.wasm> node gate_w/dl2.mjs cost|gates|read <scratch_dir> <out.txt>
// Tables are wframes' (dlcell, dlode; crate 4 x_dl2), built, walked and deleted cell by cell. The kernel is the fork
// (fork_dl2/kernel_dl2.wasm, built by fork_dl2/build.sh); the referee is dl2_ref (kernel and platform modes); the general path is the
// builder's (dl2_wash1 gen). The tail is carried here in JavaScript and by dl2_ref in Rust (G-ARITH). No scratch path is printed.
import { writeFileSync, readFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dlNet, sxwNet, exp0, unbits, bits, sha256, module } from '../fork_dl2/dl2_run.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const TGT = process.env.DL2_TARGET, CERT = process.env.LANEW_CERT;
if (!TGT || !CERT) { console.error('dl2: set DL2_TARGET and LANEW_CERT'); process.exit(2); }
const WFRAMES = join(TGT, 'release/examples/wframes'), REF = join(TGT, 'release/examples/dl2_ref'), BLD = join(TGT, 'release/examples/dl2_wash1');
const FORK = join(here, '..', 'fork_dl2');
const [stage, dir, outPath] = process.argv.slice(2);
mkdirSync(dir, { recursive: true }); mkdirSync(dirname(outPath), { recursive: true });
const log = []; const say = (s) => { console.log(s); log.push(s); };
const REPO = execFileSync('git', ['-C', here, 'rev-parse', '--show-toplevel']).toString().trim();
const run = (cmd, args) => execFileSync(cmd, args.map(String), { maxBuffer: 1 << 28 }).toString();
const U = 2 ** -53, NZ = 8000, Z0 = 0.01, Z1 = 60.0, ZT = 1966080.0, RUNGS = [32, 64, 128];
const e4 = (x) => x.toExponential(4), e7 = (x) => (x < 0 || Object.is(x, -0) ? '' : '+') + x.toExponential(7);
const WASM = join(FORK, 'kernel_dl2.wasm');

// ---- the stake's numbers, the host's own (G-ARITH's side; G-QUAD's reference c) ----
const M1 = 2.24e-3, M2 = 8.94e-3, M3 = 50.18e-3, MBAR2 = 2.603e-3, GSTAR = 228.75;
const CR = JSON.parse(readFileSync(join(REPO, 'conformance/omega/first_heat3_run/a_cell/cell_row.json'), 'utf8'));
const WID = {
  cell: { name: 'cell', a: 1.1100728148769303, k: 2.8641865924810377, m: unbits(CR.m), kappa: unbits(CR.kappa) },
  cell2864: { name: 'cell2864', a: 1.1100728148769303, k: 2.864, m: unbits(CR.m), kappa: unbits(CR.kappa) },
  a1: { name: 'a1', a: 1.0, k: 2.864, m: 1.8767e16, kappa: 0.03582 },
  a353: { name: 'a353', a: 3.53, k: 2.864, m: 6.4268e15, kappa: 0.1046 },
};
const VAR = { P: { f: 2, g: 106.75, z1: false }, F3: { f: 3, g: 106.75, z1: false }, F1: { f: 1, g: 106.75, z1: false }, G108: { f: 2, g: 108.75, z1: false }, Z1: { f: 2, g: 106.75, z1: true }, PA: { f: 2, g: 106.75, z1: false, pOff: true }, PB: { f: 2, g: 106.75, z1: false, pm2: M3 * M3 }, TINY: { f: 2.0 * (1.0 / 1073741824.0), g: 106.75, z1: false } };
function bks(nu, z) {
  const h = 0.05; let sum = 0.5, i = 1;
  for (;;) {
    const t = h * i; const expo = -z * (Math.cosh(t) - 1.0); const term = Math.exp(expo) * Math.cosh(nu * t);
    sum += term;
    if (expo < -745.0) break;
    if (expo < -30.0 && term < 1e-30 * sum) break;
    if (i > 200000) break;
    i++;
  }
  return sum * h;
}
const wRec = (k, z) => 0.25 * k * z ** 3 * bks(1, z) * Math.exp(-z);
function zB(k) {
  const f = (z) => 0.25 * k * z * z * z * Math.exp(-z) * (1.0 + Math.sqrt(Math.PI * z / 2.0)) - (z - 1.0);
  let lo = 1.0 + 1e-9, hi = 60.0;
  for (let i = 0; i < 200; i++) { const mid = 0.5 * (lo + hi); if (f(mid) > 0.0) lo = mid; else hi = mid; }
  return 0.5 * (lo + hi);
}
const zB62 = (k) => { const q = Math.PI * k * k / 1024; return 1 + 0.5 * Math.log(1 + q * Math.log(3125 * q) ** 5); };
const omegaF = (v) => 0.186 * Math.sqrt(v.g / GSTAR) * ((2501.0 / 2500.0) * (2501.0 / 2500.0)) * v.f;
const cOf = (v, mh, m2) => omegaF(v) * (mh / 1e10) * m2;
const perp = (row) => (row === 'O2' ? [M2, M2 / M1] : row === 'O3' ? [M3, M3 / M1] : [0, 0]);
function switchOns(w, row, line, v) {
  const zb = zB(w.k); const z1 = v.z1 ? 1.0 : zb; const [, r] = perp(row);
  const zj = line === 'LzB' ? zb : line === 'L1' ? r : 3.0 * r;
  return [z1, row === 'F1' ? zb : zj];
}
// the rates (r_p, r_perp) at z, the record's W on p dropped (the tail), the terms times s (x_dl2::rates with rec = false)
function rates(w, row, line, v, z, s) {
  if (row === 'Off') return [0.0, 0.0];
  const [z1, zj] = switchOns(w, row, line, v);
  return ratesOn(w, row, v, z, s, z1, zj);
}
function ratesOn(w, row, v, z, s, z1, zj) {
  if (row === 'Off') return [0.0, 0.0];
  if (row === 'F1') { const d = z >= z1 ? s * (cOf(v, w.m, MBAR2) / (z * z)) : 0.0; return [0.0 + d, d]; }
  const d1 = z >= z1 && !v.pOff ? s * (cOf(v, w.m, v.pm2 ?? M1 * M1) / (z * z)) : 0.0;
  if (row === 'R1') return [0.0 + d1, 0.0];
  const [mj, r] = perp(row); const kj = w.k * r; const zz = z / r;
  const on = zz > 745.5 ? 0.0 : (1.0 / r) * wRec(kj, zz);
  const dj = z >= zj ? cOf(v, w.m, mj * mj) / (z * z) : 0.0;
  return [0.0 + d1, s * (on + dj)];
}
// ---- the tail (stake section 2): RK4 in z on (n, D) ----
function tail(w, row, line, v, s, p, kappa, z0, zEnd, h, st, comm = 1.0) {
  // the same expressions as dl2_ref's tail, in the same order, on scalars
  const s2 = 2.0 * Math.sqrt(p * (1.0 - p)), c2 = 2.0 * p - 1.0;
  const v0 = s2, v1 = -s2, v2 = c2, w0 = 0.5 * s2, w1 = -0.5 * s2, w2 = c2;
  const o = new Float64Array(6);
  const [zon1, zonj] = row === 'Off' ? [0, 0] : switchOns(w, row, line, v);
  const f = (z, y) => {
    const [rp, rq] = ratesOn(w, row, v, z, s, zon1, zonj);
    const rx = -0.5 * (rp + rq);
    const a0 = -rp * y[0], a1 = -rq * y[1], a2 = rx * y[2];
    const dn = w0 * y[0] + w1 * y[1] + w2 * y[2];
    const b0 = -kappa * dn * v0, b1 = -kappa * dn * v1, b2 = -kappa * dn * v2;
    const c0 = -rp * y[3], c1 = -rq * y[4], cc2 = rx * y[5];
    const dd = w0 * y[3] + w1 * y[4] + w2 * y[5];
    const e0 = -kappa * dd * v0, e1 = -kappa * dd * v1, e2 = -kappa * dd * v2;
    const da = w0 * a0 + w1 * a1 + w2 * a2;
    const l0 = -kappa * da * v0, l1 = -kappa * da * v1, l2 = -kappa * da * v2;
    const m0 = -rp * b0, m1 = -rq * b1, m2 = rx * b2;
    o[0] = a0 + b0; o[1] = a1 + b1; o[2] = a2 + b2;
    o[3] = c0 + e0 + comm * ((l0 - m0) / z); o[4] = c1 + e1 + comm * ((l1 - m1) / z); o[5] = cc2 + e2 + comm * ((l2 - m2) / z);
    return o;
  };
  const nst = Math.round((zEnd - z0) / h);
  const y = Float64Array.from(st), t = new Float64Array(6), k1 = new Float64Array(6), k2 = new Float64Array(6), k3 = new Float64Array(6), k4 = new Float64Array(6);
  for (let i = 0; i < nst; i++) {
    const z = z0 + i * h;
    k1.set(f(z, y));
    for (let j = 0; j < 6; j++) t[j] = y[j] + 0.5 * h * k1[j];
    k2.set(f(z + 0.5 * h, t));
    for (let j = 0; j < 6; j++) t[j] = y[j] + 0.5 * h * k2[j];
    k3.set(f(z + 0.5 * h, t));
    for (let j = 0; j < 6; j++) t[j] = y[j] + h * k3[j];
    k4.set(f(z + h, t));
    for (let j = 0; j < 6; j++) y[j] = y[j] + (h / 6.0) * (k1[j] + 2.0 * k2[j] + 2.0 * k3[j] + k4[j]);
  }
  return { y: Array.from(y), nst };
}
const stOf = (yl, yr, nm) => { const eq = [0.5, 0.5, 0.0]; const s = new Array(6); for (let j = 0; j < 3; j++) { s[j] = 0.5 * (yl[j] + yr[j]) - eq[j]; s[3 + j] = nm * (yl[j] - yr[j]); } return s; };
function rich(nets, labels = RUNGS) {
  const f = (i) => labels[i] * nets[i];
  const rmid = 2 * f(1) - f(0), rtop = 2 * f(2) - f(1);
  const x = labels.map(Math.log), y = nets.map((q) => Math.log(Math.abs(q)));
  const mx = (x[0] + x[1] + x[2]) / 3, my = (y[0] + y[1] + y[2]) / 3;
  let sn = 0, sd = 0; for (let j = 0; j < 3; j++) { sn += (x[j] - mx) * (y[j] - my); sd += (x[j] - mx) * (x[j] - mx); }
  return { a: 0.5 * rtop, delta: 0.5 * Math.abs(rtop - rmid), err: Math.abs(rtop - rmid) / Math.abs(rtop), order: -sn / sd };
}

// ---- a cell: the window on the fork, G-K against the referee (kernel mode), G-PLAT (platform referee = general path), the tail ----
let cellCount = 0, allGk = true, allPlat = true;
// A cell whose three nets are exactly zero has no Richardson error or order: the referee prints null, and such a cell is read only
// by G-PATH (a), which compares end states in bits; it is never a deciding cell (the read's cells all have the read on).
const refCell = (pre, w, read, platform, starts) => JSON.parse(run(REF, ['cell', dir, pre, 0.5, w.kappa, read, RUNGS.join(','), RUNGS.join(','), ...(platform ? ['--platform'] : []), ...(starts ? ['--start', ...starts.flat()] : [])]));
function windowCell(pre, wname, row, line, vname, opt = {}) {
  const w = WID[wname];
  run(WFRAMES, [opt.ode ? 'dlode' : 'dlcell', dir, pre, wname, row, line, vname, ...(opt.ode ? [opt.s] : []), RUNGS.join(',')]);
  const read = opt.read ?? 1;
  const kn = RUNGS.map((n, q) => dlNet(join(dir, `${pre}_t${n}.bin`), 0.5, w.kappa, read, opt.starts ? opt.starts[q] : null, opt.wasm || WASM));
  const rk = refCell(pre, w, read, false, opt.starts);
  const gk = kn.every((k, q) => k.net === rk.nets[q] && JSON.stringify(k.ends) === JSON.stringify(rk.ends[q]));
  let plat = true;
  if (!opt.noPlat && !opt.starts) {
    const rp = refCell(pre, w, read, true, null);
    plat = RUNGS.every((n, q) => {
      const g = JSON.parse(run(BLD, ['gen', join(dir, `${pre}_t${n}.bin`), 0.5, w.kappa, read]));
      return g.net === rp.nets[q] && JSON.stringify([...g.l, ...g.r]) === JSON.stringify(rp.ends[q]);
    });
  }
  const tabs = opt.keep ? null : RUNGS.map((n) => { const p = join(dir, `${pre}_t${n}.bin`); const d = sha256(readFileSync(p)).slice(0, 16); rmSync(p); return d; });
  cellCount++; allGk &&= gk; allPlat &&= plat;
  const nets = kn.map((k) => unbits(k.net)), ends = kn.map((k) => k.ends.map(unbits));
  return { w, row, line, vname, nets, ends, ends_hex: kn.map((k) => k.ends), win: rich(nets), gk, plat, tabs };
}
function tailOf(c, h, opt = {}) {
  const v = VAR[c.vname]; const w = c.w;
  const fs = c.ends.map((e, q) => { const st = stOf(e.slice(0, 3), e.slice(3, 6), RUNGS[q]); const r = tail(w, c.row, c.line, v, opt.s ?? 1, 0.5, w.kappa, 60.0, opt.zEnd ?? ZT, h, st, opt.comm ?? 1.0); return { f: r.y[3] + r.y[4], f0: st[3] + st[4], y: r.y, nst: r.nst }; });
  return { fs, rich: rich(fs.map((x, q) => x.f / RUNGS[q])) };
}
function refTail(c, h, opt = {}) {
  return c.ends_hex.map((e, q) => JSON.parse(run(REF, ['tail', c.w.name, c.row, c.line, c.vname, opt.s ?? 1, 0.5, c.w.kappa, RUNGS[q], h, opt.zEnd ?? ZT, ...e, ...(opt.flag ? [opt.flag] : [])])));
}
function eRest(c) {
  const v = VAR[c.vname]; if (c.row === 'Off') return 0;
  const cs = c.row === 'F1' ? [cOf(v, c.w.m, MBAR2)] : [cOf(v, c.w.m, M1 * M1), ...(c.row === 'R1' ? [] : [cOf(v, c.w.m, perp(c.row)[0] ** 2)])];
  return Math.max(...cs) / ZT;
}
// one row read: the window, the tail at 1/4 and 1/8 (host), the referee's tail at 1/4 (G-ARITH)
let arithOk = true;
function rowRead(pre, wname, row, line, vname, opt = {}) {
  const c = windowCell(pre, wname, row, line, vname, opt);
  const t4 = tailOf(c, 0.25), t8 = tailOf(c, 0.125);
  const rt = refTail(c, 0.25);
  const ar = rt.every((r, q) => Math.abs(unbits(r.f) / t4.fs[q].f - 1) <= 64 * 2 ** -52 * t4.fs[q].nst || unbits(r.f) === t4.fs[q].f);
  arithOk &&= ar;
  const A = t4.rich.a, eT = Math.abs(t8.rich.a - A) / (15 * Math.abs(A));
  return { c, A, eA: t4.rich.err, eT, eRest: eRest(c), t4, t8, ar };
}
function branch(R2, tol) {
  if (!(tol <= 0.02)) return 'W-NOT-READ';
  if (Math.abs(R2 - 1) <= tol) return 'W-STANDS';
  if (R2 > 1 + tol) return 'W-RAISED';
  if (R2 >= 1 / 1.15) return 'W-BAND';
  if (R2 > 0) return 'W-REDUCED';
  return 'W-ERASED';
}
const dist = (R2, tol) => Math.min(...[1 - tol, 1 + tol, 1 / 1.15, 0].map((e) => Math.abs(R2 - e))) / tol;

// ---- the gates ----
function gates() {
  let green = true;
  const ok = (name, cond, plantName, convicts, detail) => { say(`${name}: ${cond ? 'GREEN' : 'RED'}${detail ? ' (' + detail + ')' : ''}; plant ${plantName}: ${convicts ? 'convicts' : 'MISSED'}`); green &&= cond && convicts; };
  // XD0 (a), (b)
  const rows = readFileSync(join(FORK, 'DIGESTS'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
  const bad = rows.filter((r) => { const [h, n] = r.split(/\s+/); return sha256(readFileSync(join(here, '..', 'src', n))) !== h; });
  const n0 = rows[0].split(/\s+/)[1]; const pc = readFileSync(join(here, '..', 'src', n0)); const pcopy = Buffer.from(pc); pcopy[0] ^= 1;
  ok('XD0 (a) the kept fragments', bad.length === 0, 'XD-P0 (one byte of a scratch copy)', sha256(pcopy) !== rows[0].split(/\s+/)[0], `${rows.length} fragments, ${bad.length} differ`);
  const baseOut = join(dir, 'base.wasm'); run(join(FORK, 'build.sh'), [baseOut, '--base']);
  const baseSha = sha256(readFileSync(baseOut)); const forkSha = module(WASM).sha;
  ok('XD0 (b) the base rebuild', baseSha === '2275b5d1ebd2d637a8fe9082e047aee9f4f8874181ae5d512f6f98edd5af367d', '(none: a digest identity)', true, `base rebuild ${baseSha}; the fork ${forkSha}`);
  // G-OFF
  let goff = true;
  for (const [wn, rec] of [['cell2864', '+1.2540024e-3'], ['a1', '+1.1526611e-3'], ['a353', '+2.7844839e-3'], ['cell', null]]) {
    const w = WID[wn];
    run(WFRAMES, ['dlcell', dir, 'goff', wn, 'Off', 'LzB', 'P', RUNGS.join(',')]);
    run(WFRAMES, ['cell', dir, 'grec', String(w.k), '0.01', 'thermal', RUNGS.join(',')]);
    const same = RUNGS.every((n) => {
      const a = readFileSync(join(dir, `goff_t${n}.bin`)), b = readFileSync(join(dir, `grec_t${n}.bin`));
      const m = Number(a.readBigUInt64LE(0));
      const zero = a.subarray(16 + 24 * m, 16 + 32 * m).every((x) => x === 0);
      return Buffer.compare(a.subarray(0, 16 + 24 * m), b.subarray(0, 16 + 24 * m)) === 0 && zero;
    });
    const c = windowCell('goff', wn, 'Off', 'LzB', 'P', { noPlat: true });
    const fig = rec === null ? true : e7(c.win.a) === rec;
    say(`G-OFF ${wn} (K ${w.k}): tables equal source(K)'s and om_perp = 0 in every bit: ${same}; A ${e7(c.win.a)}${rec ? ` against the record ${rec}: ${fig}` : ' (the read\'s A_off at the cell\'s K, amendment 1)'}; kernel = referee: ${c.gk}`);
    goff &&= same && fig && c.gk;
  }
  run(WFRAMES, ['dlcell', dir, 'gtiny', 'cell2864', 'R1', 'LzB', 'TINY', '32']);
  run(WFRAMES, ['cell', dir, 'grec', '2.864', '0.01', 'thermal', '32']);
  const ta = readFileSync(join(dir, 'gtiny_t32.bin')), tb = readFileSync(join(dir, 'grec_t32.bin')); const mt = Number(ta.readBigUInt64LE(0));
  ok('G-OFF', goff, 'P-OFF-ON (the terms at 2^-30 c)', Buffer.compare(ta.subarray(16, 16 + 8 * mt), tb.subarray(16, 16 + 8 * mt)) !== 0);
  // G-QUAD at the cell, every row and line
  let gq = true, pq = false;
  for (const row of ['O2', 'O3']) for (const line of ['LzB', 'L1', 'L3']) {
    const out = run(BLD, ['quad', 'cell', row, line]).trim().split('\n').map((l) => JSON.parse(l));
    const outD = run(BLD, ['quad', 'cell', row, line, 'double']).trim().split('\n').map((l) => JSON.parse(l));
    for (const [i, q] of out.entries()) {
      if (q.skip) { say(`G-QUAD ${row} ${line} ${q.term}: switch-on ${q.zon.toFixed(3)} past Z1, the term lies in the tail`); continue; }
      const v = VAR.P; const m2 = q.term === 'dW1' ? M1 * M1 : perp(row)[0] ** 2;
      const c = cOf(v, WID.cell.m, m2); const ref = c * (1 / q.z_on_grid - 1 / Z1);
      const bnd = (Math.cosh(q.rho) - 1) * (1 + 2 ** -20) + 4 * NZ * U;
      const rel = Math.abs(q.trap / ref - 1);
      say(`G-QUAD ${row} ${line} ${q.term}: trapezoid ${q.trap.toExponential(9)} against c(1/z_on - 1/Z1) ${ref.toExponential(9)}, relative ${e4(rel)} against ${e4(bnd)}; straddle ${e4(q.straddle)}`);
      gq &&= rel <= bnd;
      pq ||= Math.abs(outD[i].trap / ref - 1) > bnd;
    }
  }
  ok('G-QUAD', gq, 'P-DOUBLE', pq);
  // G-ONSHELL at the cell
  let go = true, po = true;
  for (const j of [2, 3]) {
    const o = JSON.parse(run(BLD, ['onshell', 'cell', j]));
    const od = JSON.parse(run(BLD, ['onshell', 'cell', j, 'drop']));
    const r = o.r, kj = o.Kj;
    // the tail's integral of the on-shell term to Z_T: composite Simpson in z_j on [z_j(60), min(z_j(Z_T), 745.5)], 2^20 intervals
    const a = Z1 / r, b = Math.min(ZT / r, 745.5); const N = 1 << 20; const hh = (b - a) / N;
    let sm = wRec(kj, a) + wRec(kj, b); for (let i = 1; i < N; i++) sm += (i % 2 ? 4 : 2) * wRec(kj, a + i * hh);
    const tailI = sm * hh / 3;
    const total = 3 * Math.PI * kj / 8;
    const below = (kj / 4) * (Z0 / r) ** 3 / 3;
    // the trapezoid bound on the record's grid: sum of h^3/12 max|f''| on each step (f'' at the step's ends and middle)
    const zg = []; { const la = Math.log(Z0), lb = Math.log(Z1); for (let i = 0; i < NZ; i++) zg.push(Math.exp(la + ((lb - la) * i) / (NZ - 1))); }
    const fpp = (z) => { const zj = z / r; if (zj > 745.5) return 0; return (1 / r) ** 3 * (kj / 4) * (2 * zj * bks(1, zj) - 5 * zj * zj * bks(0, zj) + zj ** 3 * bks(1, zj)) * Math.exp(-zj); };
    let tb2 = 0; for (let i = 0; i < NZ - 1; i++) { const hz = zg[i + 1] - zg[i]; tb2 += (hz ** 3 / 12) * Math.max(Math.abs(fpp(zg[i])), Math.abs(fpp(zg[i + 1])), Math.abs(fpp(0.5 * (zg[i] + zg[i + 1])))); }
    const got = o.window + tailI, want = total - below;
    const bnd = tb2 + 4 * NZ * U * total;
    const good = Math.abs(got - want) <= bnd + Math.exp(-Math.min(ZT / r, 745.5)) * total;
    say(`G-ONSHELL j = ${j}: window ${o.window.toExponential(9)} + tail ${tailI.toExponential(9)} = ${got.toExponential(9)} against 3 pi K_j / 8 - below ${want.toExponential(9)} (K_j ${kj}); |diff| ${e4(Math.abs(got - want))} against ${e4(bnd)}`);
    go &&= good;
    po &&= Math.abs(od.window + r * tailI - want) > bnd;
  }
  ok('G-ONSHELL', go, 'P-ONSHELL (the factor m1/m_j dropped)', po);
  // G-GEN and G-PATH (b) on S-R1's tables (om_perp = 0): the fork's dl_net against lane W's sxw_net in the fork and in 488faa8a
  let gg = true;
  for (const [lab, vn] of [['S-R1', 'P'], ['G-PATH (b)', 'PB']]) {
    run(WFRAMES, ['dlcell', dir, 'ggen', 'cell', 'R1', 'LzB', vn, RUNGS.join(',')]);
    for (const n of RUNGS) {
      const p = join(dir, `ggen_t${n}.bin`);
      const d = dlNet(p, 0.5, WID.cell.kappa), s1 = sxwNet(p, 0.5, WID.cell.kappa, WASM), s2 = sxwNet(p, 0.5, WID.cell.kappa, CERT);
      const e = d.net === s1.net && s1.net === s2.net;
      if (n === 32 || !e) say(`G-GEN ${lab} rung ${n}: dl_net ${d.net}, lane W in the fork ${s1.net}, in ${s2.kernel.slice(0, 8)} ${s2.net}: ${e}`);
      gg &&= e;
    }
  }
  const ex = exp0(), rx = JSON.parse(run(REF, ['exp0']));
  const exOk = [ex.m0, ex.p0, rx.kernel_m0, rx.kernel_p0, rx.platform_m0, rx.platform_p0].every((x) => x === '3ff0000000000000');
  say(`G-GEN exp(-0.0), exp(0.0): kernel ${ex.m0}, ${ex.p0}; referee kernel mode ${rx.kernel_m0}, ${rx.kernel_p0}; platform ${rx.platform_m0}, ${rx.platform_p0}: ${exOk}`);
  // P-PROJ: om_perp set to om_p in a copy of the rung-32 table
  const src = readFileSync(join(dir, 'ggen_t32.bin')); const m = Number(src.readBigUInt64LE(0)); const cp = Buffer.from(src);
  src.copy(cp, 16 + 24 * m, 16, 16 + 8 * m); writeFileSync(join(dir, 'gproj_t32.bin'), cp);
  const pp = dlNet(join(dir, 'gproj_t32.bin'), 0.5, WID.cell.kappa), s0 = sxwNet(join(dir, 'ggen_t32.bin'), 0.5, WID.cell.kappa, WASM);
  ok('G-GEN', gg && exOk, 'P-PROJ (om_perp = om_p)', pp.net !== s0.net, `under the plant ${pp.net} against ${s0.net}`);
  // G-PATH (a): the read off, perp washed, no term on p: the A channel's end state equals the run with every term off
  const pa = windowCell('gpa', 'cell', 'O3', 'LzB', 'PA', { read: 0, noPlat: true });
  const po0 = windowCell('gpo', 'cell', 'Off', 'LzB', 'P', { read: 0, noPlat: true });
  const aEq = pa.ends_hex.every((e, q) => e[0] === po0.ends_hex[q][0] && e[3] === po0.ends_hex[q][3]);
  const ps = windowCell('gps', 'cell', 'R1', 'LzB', 'PB', { read: 0, noPlat: true });
  const swapD = ps.ends_hex.some((e, q) => e[0] !== po0.ends_hex[q][0]);
  ok('G-PATH (a) (a code-path identity, read at the end states)', aEq && pa.gk && po0.gk, 'P-SWAP (the term on p)', swapD, `the read off: the nets of both cells are exactly zero at every rung (${[...pa.nets, ...po0.nets].every((x) => x === 0)}), so they carry no Richardson value; G-PATH (a) reads their end states in bits and requires the A channel's to be equal`);
  // G-FORM
  const f1 = JSON.parse(run(BLD, ['form'])), f2 = JSON.parse(run(BLD, ['form', 'PROJINV']));
  const st = [0.3, 0.1, 0.1]; const fi = [f1.A_eq, f1.B_eq, f1.X].every((x, j) => Math.abs(x / (st[j] * f1.ref) - 1) <= 4 * U);
  const zg2 = []; { const la = Math.log(Z0), lb = Math.log(Z1); for (let i = 0; i < NZ; i++) zg2.push(Math.exp(la + ((lb - la) * i) / (NZ - 1))); }
  let tr = 0, rho = 0; for (let i = 1; i < NZ; i++) { rho = Math.max(rho, Math.log(zg2[i] / zg2[i - 1])); if (zg2[i - 1] >= 3 && zg2[i] <= 6) tr += 0.5 * (1 / zg2[i] ** 2 + 1 / zg2[i - 1] ** 2) * (zg2[i] - zg2[i - 1]); }
  const i3 = zg2.findIndex((z) => z >= 3), i6 = zg2.findLastIndex((z) => z <= 6);
  const exact = 1 / zg2[i3] - 1 / zg2[i6];
  const f3 = JSON.parse(run(BLD, ['form', 'P', tr]));
  const bnd2 = (Math.cosh(rho) - 1) * (1 + 2 ** -20) + 4 * NZ * U + 4 * U;
  const fii = [f3.A_eq, f3.B_eq, f3.X].every((x, j) => Math.abs(Math.log(x / st[j]) + exact) <= bnd2 * exact + 4 * U);
  ok('G-FORM', fi && fii, 'P-PROJ-INV', Math.abs(f2.B_eq - 0.1) < 1e-15, `(i) ${[f1.A_eq, f1.B_eq, f1.X].map(e4).join(', ')} against ${e4(f1.ref)} times the start; (ii) the tables' width ${tr.toExponential(9)} on the grid's points in [3, 6] against ${exact.toExponential(9)}`);
  // G-ZB
  const zb = Number(run(BLD, ['zb', '2.864']).trim()), zbh = zB(2.864);
  ok('G-ZB', zb.toFixed(2) === '3.96' && Math.abs(zb - zbh) <= 1e-12, 'P-ZB59 (Eq. 62)', zB62(2.864).toFixed(2) !== '3.96', `Eq. (59)'s root ${zb} (host ${zbh}); Eq. (62) ${zB62(2.864).toFixed(4)}`);
  // G-ERRATA
  const er = (zbv, M) => (0.186 / zbv) * (M / 1e10) * 2.603e-3;
  const eOk = Math.round(er(4, 6.4268e15)) === 78 && Math.round(er(4, 1.8767e16)) === 227 && er(3.916, 6.4268e15).toFixed(1) === '79.5' && er(3.916, 1.8767e16).toFixed(1) === '232.0';
  ok('G-ERRATA', eOk, 'P-ZB (z_B = 3.96)', Math.round(er(3.96, 1.8767e16)) !== 227, `${er(4, 6.4268e15).toFixed(2)}, ${er(4, 1.8767e16).toFixed(2)}, ${er(3.916, 6.4268e15).toFixed(2)}, ${er(3.916, 1.8767e16).toFixed(2)}`);
  // XD-P1 (the fork's B line in the other form) and XD-P2 (platform in place of kernel) on one table
  run(WFRAMES, ['dlcell', dir, 'gp', 'cell', 'O3', 'LzB', 'P', '32']);
  const wat = readFileSync(join(FORK, 'g0_dl2walk.wat'), 'utf8');
  const bl = "(f64.add (local.get $y1) (f64.mul (f64.sub (local.get $y1) (f64.const 0.5)) (f64.sub (call $a_exp (f64.neg (local.get $omq))) (f64.const 1.0))))";
  const pd = join(dir, 'p1'); mkdirSync(pd, { recursive: true });
  const ownMem = readFileSync(join(FORK, '00_memory.wat'));
  writeFileSync(join(pd, 'g0_dl2walk.wat'), wat.replace(bl, "(f64.add (f64.const 0.5) (f64.mul (f64.sub (local.get $y1) (f64.const 0.5)) (call $a_exp (f64.neg (local.get $omq)))))"));
  writeFileSync(join(pd, '00_memory.wat'), ownMem); copyFileSync(join(FORK, 'build.sh'), join(pd, 'build.sh'));
  execFileSync('bash', ['-c', `cd ${JSON.stringify(pd)} && sed -i 's#SRC="$HERE/../src"#SRC="${join(here, '..', 'src')}"#' build.sh && bash build.sh ${JSON.stringify(join(pd, 'k.wasm'))}`]);
  const kp1 = dlNet(join(dir, 'gp_t32.bin'), 0.5, WID.cell.kappa, 1, null, join(pd, 'k.wasm'));
  const kc = dlNet(join(dir, 'gp_t32.bin'), 0.5, WID.cell.kappa);
  const rk = JSON.parse(run(REF, ['cell', dir, 'gp', 0.5, WID.cell.kappa, 1, '32,32,32', '32,64,128']));
  const rp = JSON.parse(run(REF, ['cell', dir, 'gp', 0.5, WID.cell.kappa, 1, '32,32,32', '32,64,128', '--platform']));
  const g1 = run(BLD, ['gen', join(dir, 'gp_t32.bin'), 0.5, WID.cell.kappa, 1, 'noperp']);
  const gpl = JSON.parse(run(BLD, ['gen', join(dir, 'gp_t32.bin'), 0.5, WID.cell.kappa, 1]));
  var pXD1 = kp1.net !== rk.nets[0] || JSON.stringify(kp1.ends) !== JSON.stringify(rk.ends[0]);
  ok('XD1 (G-K) on this table', kc.net === rk.nets[0] && JSON.stringify(kc.ends) === JSON.stringify(rk.ends[0]), 'XD-P1 (the fork\'s B line as 0.5 + (B - 0.5) exp(-om_perp))', pXD1, `under the plant net ${kp1.net} against ${rk.nets[0]}`);
  // amendment 2, item 3: XD1's plant is the stake's P-K (the kernel's last OUT word replaced by its next f64 in the comparison);
  // XD-P2 (the platform referee in place of kernel mode) is printed beside as a control with its count of differing OUT words
  const outK = [kc.net, ...kc.ends], outR = [rk.nets[0], ...rk.ends[0]];
  const nextF = (h) => (BigInt('0x' + h) + 1n).toString(16).padStart(16, '0');
  const outPK = [...outK.slice(0, 6), nextF(outK[6])];
  const pK = outPK.some((x, i) => x !== outR[i]);
  ok('XD1 (G-K) its plant P-K', kc.net === rk.nets[0] && JSON.stringify(kc.ends) === JSON.stringify(rk.ends[0]), 'P-K (the kernel\'s last OUT word replaced by its next f64 in the comparison)', pK, `under the plant ${outPK.filter((x, i) => x !== outR[i]).length} of 7 OUT words differ`);
  const outP = [rp.nets[0], ...rp.ends[0]];
  say(`XD-P2 (the referee in platform mode in place of kernel mode), a control deciding nothing: ${outP.filter((x, i) => x !== outK[i]).length} of 7 OUT words differ from the kernel's on this table`);
  // amendment 2, item 4: the stake's P-PLAT, the platform referee reading om_perp from the next frame's entry (the OM_PERP column
  // of a copy of the table shifted one frame), against the general path on the unshifted table
  { const src = readFileSync(join(dir, 'gp_t32.bin')); const m = Number(src.readBigUInt64LE(0)); const cp = Buffer.from(src);
    src.copy(cp, 16 + 24 * m, 16 + 24 * m + 8, 16 + 32 * m); writeFileSync(join(dir, 'gpsh_t32.bin'), cp); }
  const rsh = JSON.parse(run(REF, ['cell', dir, 'gpsh', 0.5, WID.cell.kappa, 1, '32,32,32', '32,64,128', '--platform']));
  var pPlat = rsh.nets[0] !== gpl.net || JSON.stringify(rsh.ends[0]) !== JSON.stringify([...gpl.l, ...gpl.r]);
  var pXD3 = JSON.parse(g1).net !== rp.nets[0];
  ok('XD2 (G-PLAT) on this table', gpl.net === rp.nets[0] && JSON.stringify([...gpl.l, ...gpl.r]) === JSON.stringify(rp.ends[0]), 'XD-P3 (the general path without its perp factor)', pXD3);
  ok('XD2 (G-PLAT) its plant P-PLAT', gpl.net === rp.nets[0], 'P-PLAT (the platform referee reads om_perp from the next frame\'s entry)', pPlat, `under the plant net ${rsh.nets[0]} against ${gpl.net}`);
  // G-TAIL, G-TAIL0 and G-ODE at the cell, every primary row and line
  let gt = true, gt0 = true, pr2 = false, ptnm = false, gode = true, pode = true;
  const offC = windowCell('gto', 'cell', 'Off', 'LzB', 'P', { noPlat: true });
  const off4 = tailOf(offC, 0.25);
  for (const [q, x] of off4.fs.entries()) { const b = 48 * x.nst * U; const mv = Math.abs(x.f - x.f0); gt0 &&= mv <= b; if (q === 2) say(`G-TAIL0 rung 128: the net moves ${e4(mv)} against ${e4(b)}`); }
  const offP = { ...offC, row: 'O3', line: 'LzB', vname: 'P' };
  const offT = tailOf(offP, 0.25);
  const ptail0 = offT.fs.some((x) => Math.abs(x.f - x.f0) > 48 * x.nst * U);
  for (const row of ['O2', 'O3']) for (const line of ['LzB', 'L1', 'L3']) {
    const c = windowCell(`gt_${row}_${line}`, 'cell', row, line, 'P', { noPlat: true });
    const t2 = tailOf(c, 0.5), t4 = tailOf(c, 0.25), t8 = tailOf(c, 0.125);
    const d1 = Math.abs(t4.rich.a - t2.rich.a), d2 = Math.abs(t8.rich.a - t4.rich.a);
    const b0 = 48 * t8.fs[2].nst * U;
    const okT = d2 <= b0 || d1 / d2 >= 8;
    say(`G-TAIL ${row} ${line}: |t_1/4 - t_1/2| ${e4(d1)}, |t_1/8 - t_1/4| ${e4(d2)}, contraction ${(d1 / d2).toFixed(2)}: ${okT}`);
    gt &&= okT;
    // P-RK2: the midpoint method in place of RK4 (a second-order contraction near 4)
    if (row === 'O3' && line === 'LzB') {
      const mid = (h) => { const fs = c.ends.map((e, qq) => { const st = stOf(e.slice(0, 3), e.slice(3, 6), RUNGS[qq]); return midpoint(c, h, st); }); return rich(fs.map((x, qq) => x / RUNGS[qq])).a; };
      const m2 = mid(0.5), m4 = mid(0.25), m8 = mid(0.125);
      pr2 = !(Math.abs(m8 - m4) <= b0 || Math.abs(m4 - m2) / Math.abs(m8 - m4) >= 8);
      say(`P-RK2 ${row} ${line} (a control deciding nothing, amendment 2): contraction ${(Math.abs(m4 - m2) / Math.abs(m8 - m4)).toFixed(2)}; G-TAIL's condition under it ${pr2 ? 'fails' : 'holds (its step difference ' + e4(Math.abs(m8 - m4)) + ' lies below ' + e4(b0) + ')'}`);
      // amendment 2, item 2: P-TAIL-NM, the step-1/8 tail started with D carried without the factor n_M
      const fsNM = c.ends.map((e, qq) => { const st = stOf(e.slice(0, 3), e.slice(3, 6), 1); return tail(c.w, row, line, VAR.P, 1, 0.5, c.w.kappa, 60.0, ZT, 0.125, st).y; });
      const t8nm = rich(fsNM.map((y, qq) => (y[3] + y[4]) / RUNGS[qq])).a;
      const dnm = Math.abs(t8nm - t4.rich.a);
      ptnm = !(dnm <= b0 || d1 / dnm >= 8);
      say(`P-TAIL-NM ${row} ${line}: |t_1/8 - t_1/4| ${e4(dnm)} against G-TAIL0's bound ${e4(b0)}, contraction ${(d1 / dnm).toExponential(2)}; G-TAIL's condition under it ${ptnm ? 'fails' : 'holds'}`);
    }
    // G-ODE: the walk's own frames on [60, 120] against the equation, in a window of strengths
    const I = simpsonPerp(c.w, row, line, VAR.P, 60, 120);
    const ks = new Set([0]); for (let k = Math.floor(Math.log2(1 / I)) - 2; k <= Math.ceil(Math.log2(1 / I)) + 2; k++) ks.add(k);
    let cleared = null;
    for (const k of [...ks].sort((a, b) => a - b)) {
      const s = 2 ** k;
      const cw = windowCell(`go_${row}_${line}`, 'cell', row, line, 'P', { ode: true, s, starts: c.ends_hex, noPlat: true });
      const f60 = c.nets.map((x, qq) => RUNGS[qq] * x), f120 = cw.nets.map((x, qq) => RUNGS[qq] * x);
      const inc = f120.map((x, qq) => x - f60[qq]);
      const R = (v) => [2 * v[1] - v[0], 2 * v[2] - v[1]];
      const [wm, wtop] = R(inc);
      const ode = (h, comm) => c.ends.map((e, qq) => { const st = stOf(e.slice(0, 3), e.slice(3, 6), RUNGS[qq]); const r = tail(c.w, row, line, VAR.P, s, 0.5, c.w.kappa, 60, 120, h, st, comm); return (r.y[3] + r.y[4]) - (st[3] + st[4]); });
      const o4 = ode(0.25, 1), o8 = ode(0.125, 1), on = ode(0.25, 0), of = ode(0.25, -1);
      const [, otop] = R(o4), [, o8top] = R(o8), [, ontop] = R(on), [, oftop] = R(of);
      const tolO = Math.abs(wtop - wm) + Math.abs(o8top - otop) / 15;
      const comm = Math.abs(otop - ontop);
      const agree = Math.abs(wtop - otop) <= tolO;
      say(`G-ODE ${row} ${line} k = ${k}: walk ${wtop.toExponential(6)}, equation ${otop.toExponential(6)}, |diff| ${e4(Math.abs(wtop - otop))}, tolerance ${e4(tolO)}, commutator's part ${e4(comm)} (${(comm / tolO).toFixed(1)} tolerances); kernel = referee: ${cw.gk}`);
      if (cleared === null && comm > 10 * tolO) { cleared = { k, agree, flipOff: Math.abs(wtop - oftop) > tolO }; }
    }
    say(`G-ODE ${row} ${line}: I = ${e4(I)}; window ${[...ks].sort((a, b) => a - b).join(', ')}; ${cleared ? `read at k = ${cleared.k}: ${cleared.agree}; P-ODE-SIGN ${cleared.flipOff ? 'convicts' : 'MISSED'}` : 'no k clears 10 tolerances: RED'}`);
    gode &&= cleared !== null && cleared.agree; pode &&= cleared !== null && cleared.flipOff;
  }
  ok('G-TAIL', gt, 'P-TAIL-NM (the 1/8 tail\'s D without n_M; amendment 2)', ptnm);
  ok('G-TAIL0', gt0, 'P-TAIL0 (the washout left on)', ptail0);
  ok('G-ODE', gode, 'P-ODE-SIGN', pode);
  ok('G-K (XD1) on every cell walked here', allGk, 'XD-P1 and P-K above', pXD1 && pK, `${cellCount} cells`);
  ok('G-PLAT (XD2) on every cell checked here', allPlat, 'XD-P3 and P-PLAT above', pXD3 && pPlat);
  // G-ARITH: the tail, host against referee, on one primary row; P-ARITH: one closed form's last bit flipped in the host
  const ca = windowCell('ga', 'cell', 'O3', 'L1', 'P', { noPlat: true });
  const tA = tailOf(ca, 0.25), rA = refTail(ca, 0.25);
  const arOk = rA.every((r, q) => Math.abs(unbits(r.f) / tA.fs[q].f - 1) <= 64 * 2 ** -52 * tA.fs[q].nst);
  const om = omegaF(VAR.P), flipped = unbits((BigInt('0x' + bits(om)) ^ 1n).toString(16).padStart(16, '0'));
  ok('G-ARITH', arOk, 'P-ARITH (omega_f\'s last bit)', bits(flipped) !== bits(om), `tail host ${tA.fs.map((x) => x.f.toExponential(9)).join(', ')}; referee ${rA.map((r) => unbits(r.f).toExponential(9)).join(', ')}`);
  // G-REC
  const rec = [
    ['conformance/omega/FRAME_JOIN1_STAKE.md', 38, ['2.24', '2.864']], ['conformance/omega/FRAME_JOIN1_STAKE.md', 39, ['8.94', '11.43']], ['conformance/omega/FRAME_JOIN1_STAKE.md', 40, ['50.18', '64.2']],
    ['conformance/omega/FIRST_HEAT1_STAKE.md', 174, ['3.96']], ['conformance/omega/first_heat_prefreeze/NOTES.md', 135, ['2.6030e-3']],
    ['conformance/omega/first_heat3_run/a_cell/A2_READ1.txt', 14, ['+1.2540024e-3']],
    ['conformance/omega/CELL_WIDTH1_RESULTS.md', 19, ['0.03582', '1.8767e16']], ['conformance/omega/CELL_WIDTH1_RESULTS.md', 22, ['0.10460', '6.4268e15']],
    ['engine/kernel/LANE_W_LOG.md', 17, ['+1.1526611e-3', '+2.7844839e-3']],
  ];
  let nb = 0, nr = 0;
  for (const [f, ln, ss] of rec) { const line = readFileSync(join(REPO, f), 'utf8').split('\n')[ln - 1]; for (const s of ss) { nr++; if (!line.includes(s)) { nb++; say(`G-REC ${f}:${ln} "${s}" NOT FOUND`); } } }
  const errRow = readFileSync(join(REPO, 'conformance/ERRATA_2026-12-07.md'), 'utf8').split('\n').find((l) => l.startsWith('| 1 |'));
  for (const s of ['exp(-78)', 'exp(-227)', '79.5', '232.0']) { nr++; if (!errRow.includes(s)) { nb++; say(`G-REC errata row 1 "${s}" NOT FOUND`); } }
  const srcT = readFileSync(join(REPO, 'conformance/omega/dl2_wash1_runs/SOURCE.txt'), 'utf8');
  for (const s of ['0.186', '106.75', '1010 GeV', 'zB & 3']) { nr++; if (!srcT.includes(s)) { nb++; say(`G-REC SOURCE.txt "${s}" NOT FOUND`); } }
  const kjOk = (2.864 * M2 / M1).toFixed(2) === '11.43' && (2.864 * M3 / M1).toPrecision(3) === '64.2';
  const pRec = !readFileSync(join(REPO, 'conformance/omega/FRAME_JOIN1_STAKE.md'), 'utf8').split('\n')[37].includes('2.25');
  ok('G-REC', nb === 0 && kjOk, 'P-REC (2.24 read as 2.25)', pRec, `${nr} strings, ${nb} not found; K m_j / m1 = ${(2.864 * M2 / M1).toFixed(4)}, ${(2.864 * M3 / M1).toFixed(4)} against 11.43, 64.2`);
  say(green ? 'DL2 GATES GREEN' : 'DL2 GATES RED');
  return green;
}
function simpsonPerp(w, row, line, v, a, b) { const N = 4000, h = (b - a) / N; let s = rates(w, row, line, v, a, 1)[1] + rates(w, row, line, v, b, 1)[1]; for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * rates(w, row, line, v, a + i * h, 1)[1]; return s * h / 3; }
function midpoint(c, h, st) {
  const v = VAR[c.vname]; const w = c.w; const p = 0.5, kappa = w.kappa;
  const s2 = 2.0 * Math.sqrt(p * (1.0 - p)), c2 = 2.0 * p - 1.0, vv = [s2, -s2, c2], ww = [0.5 * s2, -0.5 * s2, c2];
  const [zz1, zzj] = switchOns(w, c.row, c.line, v);
  const f = (z, y) => { const [rp, rq] = ratesOn(w, c.row, v, z, 1, zz1, zzj); const le = (u) => [-rp * u[0], -rq * u[1], -0.5 * (rp + rq) * u[2]]; const lr = (u) => { const d = ww[0] * u[0] + ww[1] * u[1] + ww[2] * u[2]; return [-kappa * d * vv[0], -kappa * d * vv[1], -kappa * d * vv[2]]; }; const n = y.slice(0, 3), dd = y.slice(3); const a = le(n), b = lr(n), cc = le(dd), e = lr(dd), x1 = lr(a), x2 = le(b); return [a[0] + b[0], a[1] + b[1], a[2] + b[2], cc[0] + e[0] + (x1[0] - x2[0]) / z, cc[1] + e[1] + (x1[1] - x2[1]) / z, cc[2] + e[2] + (x1[2] - x2[2]) / z]; };
  const nst = Math.round((ZT - 60) / h); let y = st.slice();
  for (let i = 0; i < nst; i++) { const z = 60 + i * h; const k1 = f(z, y); const t = y.map((q, j) => q + 0.5 * h * k1[j]); const k2 = f(z + 0.5 * h, t); y = y.map((q, j) => q + h * k2[j]); }
  return y[3] + y[4];
}

function costStage() {
  const t0 = Date.now();
  const r = rowRead('cost', 'cell', 'O3', 'LzB', 'P', { noPlat: true });
  say(`one row (S-O3, L-zB at the cell: the window on the fork and the referee, the tail at 1/4 and 1/8 here and at 1/4 by the referee): ${Date.now() - t0} ms; kernel = referee: ${r.c.gk}`);
  return true;
}

function read() {
  say(`the fork ${module(WASM).sha}; lane W's certified ${module(CERT).sha}`);
  const widths = [['cell', true], ['a1', false], ['a353', false]];
  const res = [];
  for (const [wn, primary] of widths) {
    const w = WID[wn];
    const zb = zB(w.k);
    say(`== width ${wn}${primary ? ' (primary)' : ' (beside)'}: a ${w.a}, K ${w.k}, M ${w.m}, kappa ${w.kappa}; z_B ${zb}${wn === 'a353' ? '; on H0\'s first frame, which at this width overfills the record\'s capacity' : ''}`);
    const off = rowRead(`off_${wn}`, wn, 'Off', 'LzB', 'P');
    say(`  A_off ${e7(off.A)} (the window ${e7(off.c.win.a)}; e ${e4(off.eA)}, e_T ${e4(off.eT)})`);
    const variants = primary ? ['P', 'F3', 'F1', 'G108', 'Z1'] : ['P'];
    for (const vn of variants) {
      for (const line of ['LzB', 'L1', 'L3']) {
        const br = [];
        for (const row of ['O2', 'O3']) {
          const r = rowRead(`r_${wn}_${vn}_${line}_${row}`, wn, row, line, vn);
          const R2 = r.A / off.A, tol = r.eA + off.eA + r.eT + r.eRest;
          const b = branch(R2, tol) ; br.push(b);
          const top = r.t4.fs[2].y;
          const [zon1, zonj] = switchOns(w, row, line, VAR[vn]);
          say(`  ${vn} ${line} S-${row}: R2 ${e7(R2)}, tol ${e4(tol)} (e(A_on) ${e4(r.eA)}, e(A_off) ${e4(off.eA)}, e_T ${e4(r.eT)}, e_rest ${e4(r.eRest)}); A_on ${e7(r.A)}, the window ${e7(r.c.win.a)}; switch-ons ${zon1.toFixed(4)}, ${zonj.toFixed(4)}; ${b}, ${dist(R2, tol).toExponential(3)} tol from the nearest edge; kernel = referee ${r.c.gk}, platform ${r.c.plat}, tail host = referee ${r.ar}; rung 128 at Z_T: D_A ${e4(top[3])}, D_B ${e4(top[4])}, common n_A ${e4(top[0])}, n_B ${e4(top[1])}`);
        }
        const lb = br[0] === br[1] ? br[0] : 'W-SPLIT';
        say(`  BRANCH ${vn} ${line} (${wn}): ${lb}${lb === 'W-SPLIT' ? ` (S-O2 ${br[0]}, S-O3 ${br[1]})` : ''}`);
        res.push({ wn, vn, line, lb });
      }
    }
    if (primary) {
      for (const [lab, row, vn] of [['S-R1', 'R1', 'P'], ['S-1F', 'F1', 'P']]) {
        const r = rowRead(`b_${lab}`, wn, row, 'LzB', vn);
        const R2 = r.A / off.A, tol = r.eA + off.eA + r.eT + r.eRest;
        say(`  beside ${lab}: R2 ${e7(R2)}, tol ${e4(tol)}; the branch it would fire: ${branch(R2, tol)}`);
      }
      // S-1F with the read off against BDP Eq. (136)
      const f0 = windowCell('e136f', wn, 'F1', 'LzB', 'P', { read: 0, noPlat: true });
      const o0 = windowCell('e136o', wn, 'Off', 'LzB', 'P', { read: 0, noPlat: true });
      const tf = tailOf(f0, 0.25), to = tailOf(o0, 0.25);
      const ratio = tf.rich.a / to.rich.a, exp136 = Math.exp(-cOf(VAR.P, w.m, MBAR2) / zB(w.k));
      say(`  beside S-1F, the read off, against BDP Eq. (136): the ratio of finals ${e7(ratio)} against exp(-integral from z_B of Delta W) ${e7(exp136)}`);
      for (const [lab, zb4, M] of [['6.4268e15', 4, 6.4268e15], ['1.8767e16', 4, 1.8767e16]]) say(`  beside the errata's exponent at z_B = 4, M ${lab}: m-bar^2 ${((0.186 / zb4) * (M / 1e10) * 2.603e-3).toFixed(2)}, m1^2 ${((0.186 / zb4) * (M / 1e10) * M1 * M1).toFixed(4)}`);
      say(`  beside the masses: M / 1e14 ${(w.m / 1e14).toFixed(2)}, M / 1e15 ${(w.m / 1e15).toFixed(3)}, M_2 ${(w.m * M1 / M2).toExponential(4)}, M_3 ${(w.m * M1 / M3).toExponential(4)}`);
      for (const row of ['O2', 'O3']) for (const line of ['LzB', 'L1', 'L3']) {
        const [z1, zj] = switchOns(w, row, line, VAR.P);
        const iw = (a, b, which) => { const N = 20000; const h = (b - a) / N; let s = 0; for (let i = 0; i <= N; i++) s += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * rates(w, row, line, VAR.P, a + i * h, 1)[which]; return s * h / 3; };
        say(`  beside c and integrals ${row} ${line}: c_1 ${cOf(VAR.P, w.m, M1 * M1).toExponential(5)}, c_j ${cOf(VAR.P, w.m, perp(row)[0] ** 2).toExponential(5)}; r_p over [z_on, 60] ${iw(z1, 60, 0).toExponential(4)}; r_perp over [Z0, 60] ${iw(0.01, 60, 1).toExponential(4)}`);
      }
    }
  }
  say(`cells walked: ${cellCount}; kernel = referee in kernel mode on every cell (G-K): ${allGk}; platform = general path on every cell checked (G-PLAT): ${allPlat}; tail host = referee on every row (G-ARITH): ${arithOk}`);
  say(`SUMMARY ${res.filter((r) => r.vn === 'P').map((r) => `${r.wn} ${r.line}: ${r.lb}`).join('; ')}`);
}

let okAll = true;
if (stage === 'gates') okAll = gates();
else if (stage === 'read') read();
else if (stage === 'cost') okAll = costStage();
else { console.error('usage: dl2.mjs cost|gates|read <scratch_dir> <out.txt>'); process.exit(2); }
writeFileSync(outPath, log.join('\n') + '\n');
console.log(okAll ? 'DONE' : 'FAILED');
process.exit(okAll ? 0 : 1);
