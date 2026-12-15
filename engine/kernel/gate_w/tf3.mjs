// SPEC_S1X amendment 8, amendment 5: TF3-WALK-1 (conformance/omega/TF3_WALK1_STAKE.md, frozen at 89e0fa49, amendment 1) on lane W3.
//   TF3_BIN=<the tf3 example> WFRAMES=<wframes> LANEW_CERT=<488faa8a kernel.wasm> node gate_w/tf3.mjs gates|read <scratch_dir> <out.txt>
// Tables are the example's (crate 4's x_tf3), built, walked and deleted cell by cell. The kernel is the fork (fork_tf3/kernel_tf3.wasm);
// the referee is the example's `ref` (kernel and platform modes); the general path is its `gen`. The tail is carried here in
// JavaScript and by the example's `tail` in Rust (G-ARITH). No scratch path is printed.
import { writeFileSync, readFileSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tfNet, tfExp, unbits, bits, sha256, module } from '../fork_tf3/tf3_run.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const TF3 = process.env.TF3_BIN, WFRAMES = process.env.WFRAMES, CERT = process.env.LANEW_CERT;
if (!TF3 || !WFRAMES || !CERT) { console.error('tf3: set TF3_BIN, WFRAMES and LANEW_CERT'); process.exit(2); }
const FORK = join(here, '..', 'fork_tf3');
const WASM = join(FORK, 'kernel_tf3.wasm');
const [stage, dir, outPath] = process.argv.slice(2);
mkdirSync(dir, { recursive: true }); mkdirSync(dirname(outPath), { recursive: true });
const log = []; const say = (s) => { console.log(s); log.push(s); };
const REPO = execFileSync('git', ['-C', here, 'rev-parse', '--show-toplevel']).toString().trim();
const run = (cmd, args) => execFileSync(cmd, args.map(String), { maxBuffer: 1 << 28 }).toString();
const U = 2 ** -53, ZT = 1966080.0, ZC = 1440.0, RUNGS = [32, 64, 128];
const e4 = (x) => x.toExponential(4), e7 = (x) => (x < 0 || Object.is(x, -0) ? '' : '+') + x.toExponential(7);
const CR = JSON.parse(readFileSync(join(REPO, 'conformance/omega/first_heat3_run/a_cell/cell_row.json'), 'utf8'));
const WID = {
  cell: { name: 'cell', a: 1.1100728148769303, k: 2.8641865924810377, m: unbits(CR.m), kappa: unbits(CR.kappa) },
  a1: { name: 'a1', a: 1.0, k: 2.864, m: 1.8767e16, kappa: 0.03582 },
  a353: { name: 'a353', a: 3.53, k: 2.864, m: 6.4268e15, kappa: 0.1046 },
};
const LINES = [['phi0', 1.0, 0.0], ['phi45', Math.SQRT1_2, Math.SQRT1_2], ['phi90', 0.0, 1.0]];
// the loop (CELL_WIDTH1_STAKE.md, x_join.rs)
const LP = { d: 8.92e-3, eta: 6.1e-10, h: 1.66 * Math.sqrt(228.75), c: 4.83e-3, y: 0.535, mpl: 1.220890e19, J: 3.336e65, nmeas: 1.026e61 };
const kapOf = (n, a) => LP.c * LP.y * LP.y * Math.sqrt(n / LP.h);
const mOf = (n) => LP.mpl / Math.sqrt(LP.h * n);

function rich(fs) {
  const rmid = 2 * fs[1] - fs[0], rtop = 2 * fs[2] - fs[1];
  return { a: rtop, rmid, err: Math.abs(rtop - rmid) / Math.abs(rtop) };
}

// ---- the tail (stake section 1), the same expressions as walkw_tf3.rs in the same order ----
function readTail(path) {
  const b = readFileSync(path);
  const n = Number(b.readBigUInt64LE(0));
  const rd = (i) => b.readDoubleLE(8 * i);
  const sp = { n, z0: rd(1), dz: rd(2), zc: rd(3), s: rd(4), mode: rd(5), src: rd(6), gs: [], gt: [], cj: [], rj: [], tab: new Float64Array(9 * n) };
  for (let k = 0; k < 7; k++) { sp.gs.push(rd(7 + k)); sp.gt.push(rd(14 + k)); }
  for (let j = 0; j < 3; j++) { sp.cj.push(rd(21 + j)); sp.rj.push(rd(24 + j)); }
  for (let i = 0; i < 9 * n; i++) sp.tab[i] = rd(27 + i);
  return sp;
}
const MOM = [1.0, 24.0, 1152.0, 92160.0, 11059200.0, 1857945600.0, 416179814400.0];
function tailAt(sp, i, z, w, q, g) {
  if (i < sp.n) { const o = 9 * i; for (let j = 0; j < 3; j++) { w[j] = sp.tab[o + j]; q[j] = sp.tab[o + 3 + j]; g[j] = sp.tab[o + 6 + j]; } return; }
  for (let j = 0; j < 3; j++) {
    const zj = z / sp.rj[j]; const u = 1.0 / (zj * zj);
    let fs = 0.0, ft = 0.0, un = 1.0;
    for (let k = 0; k < 7; k++) { fs += sp.gs[k] * MOM[k] * un; ft += sp.gt[k] * MOM[k] * un; un *= u; }
    const dw = sp.cj[j] / (z * z); const qs = dw * fs, qt = dw * ft;
    if (sp.mode === 0) { w[j] = sp.s * qt; q[j] = sp.s * qs; } else if (sp.mode === 1) { w[j] = sp.s * (qs + qt); q[j] = 0.0; } else { w[j] = 0.0; q[j] = 0.0; }
    g[j] = 0.0;
  }
}
const IDX = [[0, 0], [1, 1], [2, 2], [0, 1], [0, 2], [1, 2]];
function lr(n, o, t, kappa, out) {
  const a11 = n[o], a22 = n[o + 1], a33 = n[o + 2], a12 = n[o + 3], a13 = n[o + 4], a23 = n[o + 5];
  const t1 = t[0], t2 = t[1], t3 = t[2];
  const u1 = (a11 * t1 + a12 * t2) + a13 * t3, u2 = (a12 * t1 + a22 * t2) + a23 * t3, u3 = (a13 * t1 + a23 * t2) + a33 * t3;
  const al = 2.0 * ((t1 * u1 + t2 * u2) + t3 * u3); const k = -kappa;
  out[0] = k * ((t1 * u1 + u1 * t1) - al * (t1 * t1)); out[1] = k * ((t2 * u2 + u2 * t2) - al * (t2 * t2)); out[2] = k * ((t3 * u3 + u3 * t3) - al * (t3 * t3));
  out[3] = k * ((t1 * u2 + u1 * t2) - al * (t1 * t2)); out[4] = k * ((t1 * u3 + u1 * t3) - al * (t1 * t3)); out[5] = k * ((t2 * u3 + u2 * t3) - al * (t2 * t3));
}
function le(y, w, q, g, srcs, src, o) {
  for (let e = 0; e < 6; e++) {
    const a = IDX[e][0], b = IDX[e][1];
    const wab = (w[a] + w[b]) * 0.5, qab = (q[a] + q[b]) * 0.5;
    const dd = (qab * 0.5) * (y[e] - y[6 + e]);
    const s = src && a === b ? srcs * g[a] : 0.0;
    o[e] = (-(wab * y[e]) - dd) + s; o[6 + e] = (-(wab * y[6 + e]) + dd) + s;
  }
}
function makeTailF() {
  const w = [0, 0, 0], q = [0, 0, 0], g = [0, 0, 0];
  const ea = new Float64Array(12), rl = new Float64Array(6), rb = new Float64Array(6), yl = new Float64Array(12), yb = new Float64Array(12);
  const el = new Float64Array(12), eb = new Float64Array(12), rel = new Float64Array(6), reb = new Float64Array(6);
  return (sp, i, z, y, t, kappa, nm, comm, o) => {
    tailAt(sp, i, z, w, q, g);
    le(y, w, q, g, sp.src, true, ea);
    lr(y, 0, t, kappa, rl); lr(y, 6, t, kappa, rb);
    yl.fill(0); yb.fill(0); for (let e = 0; e < 6; e++) { yl[e] = rl[e]; yb[6 + e] = rb[e]; }
    le(yl, w, q, g, sp.src, false, el); le(yb, w, q, g, sp.src, false, eb);
    lr(ea, 0, t, kappa, rel); lr(ea, 6, t, kappa, reb);
    const fac = comm / ((2.0 * nm) * z);
    for (let e = 0; e < 6; e++) {
      const cl = (rel[e] - el[e]) + eb[e]; const cb = (-el[6 + e] + eb[6 + e]) - reb[e];
      o[e] = (ea[e] + rl[e]) + fac * cl; o[6 + e] = (ea[6 + e] + rb[e]) + fac * cb;
    }
  };
}
const tailF = makeTailF();
function tailRun(sp, y0, t, kappa, nm, h, zEnd, comm = 1.0) {
  const di = Math.round(h / sp.dz), half = di / 2;
  const nst = Math.round((zEnd - sp.z0) / h);
  const y = Float64Array.from(y0), tt = new Float64Array(12), k1 = new Float64Array(12), k2 = new Float64Array(12), k3 = new Float64Array(12), k4 = new Float64Array(12);
  for (let st = 0; st < nst; st++) {
    const i0 = st * di;
    const z = sp.z0 + i0 * sp.dz, zm = sp.z0 + (i0 + half) * sp.dz, z1 = sp.z0 + (i0 + di) * sp.dz;
    tailF(sp, i0, z, y, t, kappa, nm, comm, k1);
    for (let e = 0; e < 12; e++) tt[e] = y[e] + (0.5 * h) * k1[e];
    tailF(sp, i0 + half, zm, tt, t, kappa, nm, comm, k2);
    for (let e = 0; e < 12; e++) tt[e] = y[e] + (0.5 * h) * k2[e];
    tailF(sp, i0 + half, zm, tt, t, kappa, nm, comm, k3);
    for (let e = 0; e < 12; e++) tt[e] = y[e] + h * k3[e];
    tailF(sp, i0 + di, z1, tt, t, kappa, nm, comm, k4);
    for (let e = 0; e < 12; e++) y[e] = y[e] + (h / 6.0) * (((k1[e] + 2.0 * k2[e]) + 2.0 * k3[e]) + k4[e]);
  }
  return { y: Array.from(y), nst };
}
const trDiff = (y) => ((y[0] + y[1]) + y[2]) - ((y[6] + y[7]) + y[8]);

// ---- a cell: the window on the fork, G-K against the referee (kernel mode), G-PLAT (platform referee = general path) ----
let cellCount = 0, allGk = true, allPlat = true, platCount = 0;
function cellWalk(pre, variant, w, line, opt = {}) {
  const [, pc, ps] = line;
  const svs = opt.svs ?? 1;
  let info = null;
  if (opt.dl2) run(TF3, ['dl2tables', dir, pre, opt.dl2[0], opt.dl2[1], RUNGS.join(',')]);
  else info = JSON.parse(run(TF3, ['tables', dir, pre, variant, bits(w.k), bits(w.m), RUNGS.join(','), svs]));
  const read = opt.read ?? 1;
  const kn = RUNGS.map((n) => tfNet(join(dir, `${pre}_t${n}.bin`), 0.5, pc, ps, w.kappa, read, null, opt.wasm || WASM));
  if (kn.some((k) => k.refused)) return { refused: true, kn };
  const rk = JSON.parse(run(TF3, ['ref', dir, pre, bits(0.5), bits(pc), bits(ps), bits(w.kappa), read, RUNGS.join(',')]));
  const gk = kn.every((k, q) => k.net === rk.nets[q] && JSON.stringify(k.ends) === JSON.stringify(rk.ends[q]));
  let plat = true;
  if (opt.plat) {
    const rp = JSON.parse(run(TF3, ['ref', dir, pre, bits(0.5), bits(pc), bits(ps), bits(w.kappa), read, RUNGS.join(','), '--platform']));
    plat = RUNGS.every((n, q) => { const g = JSON.parse(run(TF3, ['gen', join(dir, `${pre}_t${n}.bin`), bits(0.5), bits(pc), bits(ps), bits(w.kappa), read])); return g.net === rp.nets[q] && JSON.stringify(g.ends) === JSON.stringify(rp.ends[q]); });
    platCount++; allPlat &&= plat;
  }
  if (!opt.keep) for (const n of RUNGS) rmSync(join(dir, `${pre}_t${n}.bin`));
  cellCount++; allGk &&= gk;
  return { nets: kn.map((k) => unbits(k.net)), ends: kn.map((k) => k.ends.map(unbits)), ends_hex: kn.map((k) => k.ends), info, gk, plat, kn };
}

function tailTab(pre, variant, w, xe, dz, s, src) {
  const p = join(dir, `${pre}_tail.bin`);
  const info = JSON.parse(run(TF3, ['tailtab', p, variant, bits(w.k), bits(w.m), dz, s, src, ...xe]));
  return { sp: readTail(p), info, path: p };
}
function rhoOf(sp, kappa) { let r = kappa; for (let i = 0; i < sp.n; i++) for (let j = 0; j < 3; j++) r = Math.max(r, sp.tab[9 * i + j] + Math.abs(sp.tab[9 * i + 3 + j])); return r; }

// one row read: the window, the tail at h_T and h_T/2 (and 2 h_T when G-TAIL's first clause fails), e_rest
let gTailAll = true, tailRows = 0;
function rowRead(pre, variant, w, line, opt = {}) {
  const c = cellWalk(pre, variant, w, line, opt);
  if (c.refused) return { refused: true, c };
  const norm = opt.svs === 2 ? 0.5 : 1.0;
  const t = [Math.sqrt(0.5), Math.sqrt(0.5) * line[1], Math.sqrt(0.5) * line[2]];
  const src = opt.svs === 2 ? 1.0 : 0.5;
  const Z16 = '0'.repeat(16);
  const mk = (dz) => {
    if (!opt.dl2) return tailTab(pre, variant, w, c.info.xe, dz, 1, src);
    const p = join(dir, `${pre}_tail.bin`);
    run(TF3, ['dl2tail', p, opt.dl2[0], opt.dl2[1], dz]);
    return { sp: readTail(p), info: { g7: Z16, m7: Z16, nzc: [Z16, Z16, Z16] }, path: p };
  };
  let hT = 0.25, tt = mk(hT / 4);
  const rho = rhoOf(tt.sp, w.kappa);
  while (rho * hT > 0.35) hT /= 2;
  if (hT < 0.25) { rmSync(tt.path); tt = mk(hT / 4); }
  const fAt = (h, nmPlant) => c.ends.map((e, q) => { const r = tailRun(tt.sp, e, t, w.kappa, nmPlant ? 1.0 : RUNGS[q], h, ZT); return { f: RUNGS[q] * trDiff(r.y), y: r.y, nst: r.nst }; });
  const t1 = fAt(hT), t2 = fAt(hT / 2);
  const A1 = rich(t1.map((x) => x.f)), A2 = rich(t2.map((x) => x.f));
  const MY = Math.max(...c.ends.map((e, q) => RUNGS[q] * Math.max(...e.map(Math.abs))));
  const b0 = 48 * t2[2].nst * U * MY;
  const d2 = Math.abs(A2.a - A1.a);
  let gt = d2 <= b0, contr = null;
  if (!gt) { const t0 = fAt(2 * hT); const A0 = rich(t0.map((x) => x.f)); contr = Math.abs(A1.a - A0.a) / d2; gt = contr >= 8; }
  gTailAll &&= gt; tailRows++;
  const A = norm * A1.a;
  const eT = d2 / (15 * Math.abs(A1.a));
  const g7 = unbits(tt.info.g7), m7 = unbits(tt.info.m7);
  let eRest = Math.max(...tt.sp.cj) / ZT;
  for (let j = 0; j < 3; j++) eRest += 2 * tt.sp.cj[j] * Math.abs(g7) * m7 * tt.sp.rj[j] ** 14 / (15 * ZC ** 15);
  for (let j = 0; j < 3; j++) eRest += Math.abs(unbits(tt.info.nzc[j]));
  const win = rich(c.nets.map((x, q) => RUNGS[q] * x));
  // amendment 2: the loop's excess per the heaviest state's decays on each rung's frames (the record's TauLadder A_phys)
  const dec = c.info ? c.info.dec.map(unbits) : [1, 1, 1];
  const Adec = norm * rich(t1.map((x, q) => x.f / dec[q])).a;
  rmSync(tt.path);
  return { c, A, Adec, dec, eA: A1.err, eT, eRest, hT, gt, contr, d2, b0, win: norm * win.a, sig: t1[2].y, t1, t2, tt, nst: t1[2].nst };
}
function branch(R3, tol) {
  if (!Number.isFinite(tol) || !(tol <= 0.02)) return 'W-NOT-READ';
  if (Math.abs(R3 - 1) <= tol) return 'W-STANDS';
  if (R3 > 1 + tol) return 'W-RAISED';
  if (R3 >= 1 / 1.15) return 'W-BAND';
  if (Math.abs(R3) <= tol) return 'W-ZERO';
  if (R3 > tol) return 'W-REDUCED';
  return 'W-ERASED';
}

// ---- the gates ----
function gates() {
  let green = true;
  const ok = (name, cond, plantName, convicts, detail) => { say(`${name}: ${cond ? 'GREEN' : 'RED'}${detail ? ' (' + detail + ')' : ''}; plant ${plantName}: ${convicts ? 'convicts' : 'MISSED'}`); green &&= cond && convicts; };
  // XD0
  const rows = readFileSync(join(FORK, 'DIGESTS'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
  const bad = rows.filter((r) => { const [h, n] = r.split(/\s+/); return sha256(readFileSync(join(here, '..', n))) !== h; });
  const pc0 = Buffer.from(readFileSync(join(here, '..', rows[0].split(/\s+/)[1]))); pc0[0] ^= 1;
  ok('XD0 (a) the kept fragments', bad.length === 0, 'one byte of a scratch copy', sha256(pc0) !== rows[0].split(/\s+/)[0], `${rows.length} fragments, ${bad.length} differ`);
  const bb = join(dir, 'base.wasm'), bw = join(dir, 'w2.wasm');
  run(join(FORK, 'build.sh'), [bb, '--base']); run(join(FORK, 'build.sh'), [bw, '--w2']);
  const sb = sha256(readFileSync(bb)), sw = sha256(readFileSync(bw));
  ok('XD0 (b) the base and lane W2 rebuilt', sb.startsWith('2275b5d1') && sw.startsWith('48932bc1'), '(none: digest identities)', true, `base ${sb}; lane W2 ${sw}; the fork ${module(WASM).sha}`);
  // G-DL2 (first): DL2-WASH-1's windows and A, two-copy in the record's normalisation, lighter off
  const R1 = readFileSync(join(REPO, 'conformance/omega/dl2_wash1_runs/READ1.txt'), 'utf8').split('\n');
  const dlRow = (key) => { const l = R1.find((x) => x.startsWith(key)); const g = (re) => l.match(re)[1]; return { A: Number(g(/A_on ([-+0-9.e]+)/)), Astr: g(/A_on ([-+0-9.e]+)/), win: g(/the window ([-+0-9.e]+)/), e: Number(g(/e\(A_on\) ([0-9.e+-]+)/)), eT: Number(g(/e_T ([0-9.e+-]+)/)) }; };
  const offL = R1.find((x) => x.startsWith('  A_off'));
  const dOff = { A: Number(offL.match(/A_off ([-+0-9.e]+)/)[1]), Astr: offL.match(/A_off ([-+0-9.e]+)/)[1], win: offL.match(/the window ([-+0-9.e]+)/)[1], e: Number(offL.match(/; e ([0-9.e+-]+)/)[1]), eT: Number(offL.match(/e_T ([0-9.e+-]+)/)[1]) };
  let gdl = true, pdl = false;
  const halfUnit = (s) => { const m = s.match(/e([-+]\d+)$/); return 0.5 * 1e-7 * 10 ** Number(m[1]); };
  const dl2Cell = (pre, row, line, ln) => {
    const r = rowRead(pre, null, WID.cell, ln, { dl2: [row, line], svs: 2 });
    return r;
  };
  for (const [row, ln, lab] of [['Off', LINES[0], 'A_off'], ['O2', LINES[0], 'S-O2'], ['O3', LINES[2], 'S-O3']]) {
    for (const line of row === 'Off' ? ['LzB'] : ['LzB', 'L1', 'L3']) {
      const ref = row === 'Off' ? dOff : dlRow(`  P ${line} ${lab}:`);
      const r = dl2Cell(`gdl_${row}_${line}`, row, line, ln);
      // amendment 2: two walks of the same tables differ by at most 16 u M_y a frame in a rung's net (2 sectors, 8 roundings, the
      // record's absolute states |y| <= 1); the window is (2 f(128) - f(64)) / 2, f = n_M net
      const mR = r.c.kn.map((k) => k.m);
      const wBar = 0.5 * (2 * 128 * 16 * mR[2] + 64 * 16 * mR[1]) * U;
      const wOk = Math.abs(r.win - Number(ref.win)) <= wBar;
      const tol = r.eA + ref.e + r.eT + ref.eT;
      const aOk = Math.abs(r.A / ref.A - 1) <= tol;
      say(`G-DL2 ${lab} ${line}: window ${e7(r.win)} against ${ref.win}, |diff| ${e4(Math.abs(r.win - Number(ref.win)))} against the rounding bound ${e4(wBar)}: ${wOk}; A ${e7(r.A)} against ${ref.Astr}, relative ${e4(Math.abs(r.A / ref.A - 1))} against ${e4(tol)}: ${aOk}; kernel = referee ${r.c.gk}; h_T ${r.hT}`);
      gdl &&= wOk && aOk && r.c.gk;
      if (row === 'O2' && line === 'LzB') { const s3 = dlRow('  P LzB S-O3:'); pdl = Math.abs(r.A / s3.A - 1) > tol; }
    }
  }
  ok('G-DL2', gdl, 'P-DL2 (phi = 0 against S-O3\'s strings)', pdl);
  // G-PHYS: the pair with Q = 0, lighter off, physical against the record's normalisation
  const ph1 = cellWalk('gph1', 'PH0', WID.cell, LINES[1], { svs: 1 }), ph2 = cellWalk('gph2', 'PH0', WID.cell, LINES[1], { svs: 2 });
  const phOk = ph1.kn.every((k, q) => bits(0.5 * unbits(ph2.kn[q].net)) === k.net);
  const php = ph2.kn.every((k, q) => bits(0.5 * unbits(k.net)) !== bits(unbits(k.net)));
  ok('G-PHYS', phOk, 'P-PH (s = SV in place of SV/2)', php, `nets ${ph1.kn.map((k) => k.net).join(' ')} against half of ${ph2.kn.map((k) => k.net).join(' ')}`);
  // G-PAIR
  const pr = run(TF3, ['pair']).trim(); say(pr);
  ok('G-PAIR', pr.includes(': true;'), 'P-PAIR ((1 - g) as (1 - g^2))', pr.endsWith('convicts'));
  // G-SYM: the read off, every term and source on
  const sy = cellWalk('gsy', 'P', WID.cell, LINES[1], { read: 0, keep: true });
  const syOk = sy.kn.every((k) => { const e = k.ends.map(unbits); return bits((e[0] + e[1]) + e[2]) === bits((e[6] + e[7]) + e[8]); });
  const psy = JSON.parse(run(TF3, ['ref', dir, 'gsy', bits(0.5), bits(Math.SQRT1_2), bits(Math.SQRT1_2), bits(WID.cell.kappa), '0', RUNGS.join(','), '--psym']));
  for (const n of RUNGS) rmSync(join(dir, `gsy_t${n}.bin`));
  ok('G-SYM', syOk, 'P-SYM (the lepton\'s SV_1 (1 + 2^-20))', psy.nets.every((x) => unbits(x) !== 0), `nets ${sy.kn.map((k) => k.net).join(' ')}; under the plant ${psy.nets.join(' ')}`);
  // G-SRC
  const sc = JSON.parse(run(TF3, ['srcchk', bits(WID.cell.k)]));
  ok('G-SRC', sc.src1 && sc.wj, 'P-SRC (1/r_j dropped from w_j)', sc.psrc, `j = 1 equals walk::source(K) in every bit: ${sc.src1}; w_j equal DL2-WASH-1's on-shell term in every bit: ${sc.wj}`);
  // G-AMP and G-THERM
  const th = run(TF3, ['therm', 'P', bits(WID.cell.k), bits(WID.cell.m)]).trim().split('\n');
  for (const l of th) say(l);
  const ampL = th.find((l) => l.startsWith('G-AMP max'));
  const amp = Number(ampL.match(/max relative ([0-9.e+-]+);/)[1]);
  ok('G-AMP', amp <= 1e-10, 'P-AMP (T without the 1/2)', /G_t\(0\) 1 against 0.5/.test(ampL), `max relative ${e4(amp)} against 1e-10`);
  const ti = th.filter((l) => l.startsWith('G-THERM (i)'));
  const tii = th.find((l) => l.startsWith('G-THERM (ii) ris true')), tip = th.find((l) => l.startsWith('G-THERM (ii) ris false'));
  ok('G-THERM', ti.every((l) => l.endsWith('true')) && tii.endsWith('true'), 'P-RIS (the subtraction dropped)', tip.endsWith('false'));
  // G-TAIL, G-TAIL0, G-ODE, G-ARITH at the cell, every line
  let gode = true, pode = true, ptnm = true, gt0 = true, pt0 = true;
  for (const ln of LINES) {
    const r = rowRead(`gt_${ln[0]}`, 'P', WID.cell, ln, { plat: true });
    if (r.refused) { say(`G-TAIL ${ln[0]}: the kernel refused the tables`); gTailAll = false; continue; }
    say(`G-TAIL ${ln[0]}: h_T ${r.hT}; |t_h/2 - t_h| ${e4(r.d2)} against G-TAIL0's bound ${e4(r.b0)}${r.contr !== null ? `, contraction ${r.contr.toFixed(2)}` : ''}: ${r.gt}`);
    // P-TAIL-NM: n_M dropped from 1/(2 n_M z) in the h_T/2 run
    const t = [Math.sqrt(0.5), Math.sqrt(0.5) * ln[1], Math.sqrt(0.5) * ln[2]];
    const tt = tailTab(`gtn_${ln[0]}`, 'P', WID.cell, r.c.info.xe, r.hT / 4, 1, 0.5);
    const fn = r.c.ends.map((e, q) => RUNGS[q] * trDiff(tailRun(tt.sp, e, t, WID.cell.kappa, 1.0, r.hT / 2, ZT).y));
    const An = rich(fn).a, dn = Math.abs(An - rich(r.t1.map((x) => x.f)).a);
    const cAt = Math.abs(rich(r.t1.map((x) => x.f)).a - rich(r.t2.map((x) => x.f)).a);
    const nmConv = !(dn <= r.b0 || cAt / dn >= 8);
    ptnm &&= nmConv;
    say(`P-TAIL-NM ${ln[0]}: |t_h/2 - t_h| under the plant ${e4(dn)} against ${e4(r.b0)}: ${nmConv ? 'convicts' : 'MISSED'}`);
    // G-TAIL0: every rate and source off; P-TAIL0: the washout left on
    const z0 = { ...tt.sp, tab: new Float64Array(tt.sp.tab.length), cj: [0, 0, 0] };
    const f0 = r.c.ends.map((e, q) => { const x = tailRun(z0, e, t, WID.cell.kappa, RUNGS[q], r.hT, ZT); return { mv: Math.abs(RUNGS[q] * (trDiff(x.y) - trDiff(e))), nst: x.nst, M: RUNGS[q] * Math.max(...e.map(Math.abs)) }; });
    const g0 = f0.every((x) => x.mv <= 48 * x.nst * U * x.M);
    const zp = { ...tt.sp, tab: Float64Array.from(tt.sp.tab).map((v, i) => (i % 9 < 6 ? v : 0)), };
    const fp = r.c.ends.map((e, q) => Math.abs(RUNGS[q] * (trDiff(tailRun(zp, e, t, WID.cell.kappa, RUNGS[q], r.hT, 120.0).y) - trDiff(e))));
    gt0 &&= g0; pt0 &&= fp.some((x, q) => x > 48 * f0[q].nst * U * f0[q].M);
    say(`G-TAIL0 ${ln[0]}: the net moves ${f0.map((x) => e4(x.mv)).join(', ')} against ${f0.map((x) => e4(48 * x.nst * U * x.M)).join(', ')}: ${g0}; under the plant ${fp.map(e4).join(', ')}`);
    // G-ODE on [60, 120]
    let I = 0;
    { const sp = tt.sp; const n120 = Math.round(60 / sp.dz); const acc = [0, 0, 0]; for (let i = 0; i < n120; i++) for (let j = 0; j < 3; j++) acc[j] += 0.5 * sp.dz * ((sp.tab[9 * i + j] + sp.tab[9 * i + 3 + j]) + (sp.tab[9 * (i + 1) + j] + sp.tab[9 * (i + 1) + 3 + j])); I = Math.max(...acc); }
    rmSync(tt.path);
    const ks = new Set([0]); for (let k = Math.floor(Math.log2(1 / I)) - 2; k <= Math.ceil(Math.log2(1 / I)) + 2; k++) ks.add(k);
    let cleared = null;
    for (const k of [...ks].sort((a, b) => a - b)) {
      const s = 2 ** k;
      run(TF3, ['odetables', dir, `go_${ln[0]}`, 'P', bits(WID.cell.k), bits(WID.cell.m), RUNGS.join(','), s, 1, ...r.c.info.xe]);
      const kw = RUNGS.map((n, q) => tfNet(join(dir, `go_${ln[0]}_t${n}.bin`), 0.5, ln[1], ln[2], WID.cell.kappa, 1, r.c.ends_hex[q]));
      const rk = JSON.parse(run(TF3, ['ref', dir, `go_${ln[0]}`, bits(0.5), bits(ln[1]), bits(ln[2]), bits(WID.cell.kappa), '1', RUNGS.join(','), '--start', ...r.c.ends_hex.flat()]));
      const gk = kw.every((x, q) => x.net === rk.nets[q] && JSON.stringify(x.ends) === JSON.stringify(rk.ends[q]));
      allGk &&= gk; cellCount++;
      for (const n of RUNGS) rmSync(join(dir, `go_${ln[0]}_t${n}.bin`));
      const f60 = r.c.ends.map((e, q) => RUNGS[q] * trDiff(e));
      const f120 = kw.map((x, q) => RUNGS[q] * trDiff(x.ends.map(unbits)));
      const inc = f120.map((x, q) => x - f60[q]);
      const R = (v) => [2 * v[1] - v[0], 2 * v[2] - v[1]];
      const [wm, wtop] = R(inc);
      const ts = tailTab(`gos_${ln[0]}`, 'P', WID.cell, r.c.info.xe, r.hT / 4, s, 0.5);
      let nstE = [0, 0, 0];
      const ode = (h, comm) => r.c.ends.map((e, q) => { const x = tailRun(ts.sp, e, t, WID.cell.kappa, RUNGS[q], h, 120.0, comm); if (h === r.hT && comm === 1) nstE[q] = x.nst; return RUNGS[q] * (trDiff(x.y) - trDiff(e)); });
      const [omid, otop] = R(ode(r.hT, 1)), [, o8top] = R(ode(r.hT / 2, 1)), [, ontop] = R(ode(r.hT, 0)), [, oftop] = R(ode(r.hT, -1));
      rmSync(ts.path);
      // amendment 2: the equation's own Richardson residual beside the walk's
      // amendment 3: the rounding of the walk (16 u a frame on the states) and of the equation (48 N u), Richardson-weighted
      const Mq = r.c.ends.map((e, q) => Math.max(...e.map(Math.abs), ...kw[q].ends.map(unbits).map(Math.abs)));
      const cq = [0, 1, 2];
      const rW = cq.reduce((acc, c, q) => acc + c * 16 * kw[q].m * U * RUNGS[q] * Mq[q], 0);
      const rE = cq.reduce((acc, c, q) => acc + c * 48 * nstE[q] * U * RUNGS[q] * Mq[q], 0);
      const tolO = Math.abs(wtop - wm) + Math.abs(otop - omid) + Math.abs(o8top - otop) / 15 + rW + rE;
      const comm = Math.abs(otop - ontop);
      const agree = Math.abs(wtop - otop) <= tolO;
      say(`G-ODE ${ln[0]} k = ${k}: walk ${wtop.toExponential(6)}, equation ${otop.toExponential(6)}, |diff| ${e4(Math.abs(wtop - otop))}, tolerance ${e4(tolO)}, order part ${e4(comm)} (${(comm / tolO).toFixed(1)} tolerances); kernel = referee: ${gk}`);
      if (cleared === null && comm > 10 * tolO) cleared = { k, agree, flipOff: Math.abs(wtop - oftop) > tolO };
    }
    say(`G-ODE ${ln[0]}: I = ${e4(I)}; window ${[...ks].sort((a, b) => a - b).join(', ')}; ${cleared ? `read at k = ${cleared.k}: ${cleared.agree}; P-ODE-SIGN ${cleared.flipOff ? 'convicts' : 'MISSED'}` : 'no k clears 10 tolerances: RED'}`);
    gode &&= cleared !== null && cleared.agree; pode &&= cleared !== null && cleared.flipOff;
    // G-ARITH on the phi = pi/4 line: the tail in the host against the referee
    if (ln[0] === 'phi45') {
      const ta = tailTab(`ga_${ln[0]}`, 'P', WID.cell, r.c.info.xe, r.hT / 4, 1, 0.5);
      const okA = r.c.ends_hex.map((e, q) => { const rr = JSON.parse(run(TF3, ['tail', ta.path, bits(0.5), bits(ln[1]), bits(ln[2]), bits(WID.cell.kappa), RUNGS[q], r.hT, ZT, ...e])); const fh = r.t1[q].f; const fr = unbits(rr.f); return { rel: Math.abs(fr / fh - 1), bound: 64 * 2 ** -52 * rr.nst }; });
      rmSync(ta.path);
      const omegaF = 0.186 * Math.sqrt(106.75 / 228.75) * ((2501.0 / 2500.0) * (2501.0 / 2500.0)) * 2.0;
      const cHost = [2.24e-3, 8.94e-3, 50.18e-3].map((m) => omegaF * (WID.cell.m / 1e10) * (m * m));
      const cRef = r.c.info.c.map(unbits);
      const cOk = cHost.every((x, j) => bits(x) === bits(cRef[j]) || Math.abs(x / cRef[j] - 1) <= 64 * 2 ** -52);
      const flip = unbits((BigInt('0x' + bits(omegaF)) ^ 1n).toString(16).padStart(16, '0'));
      const pAr = bits(flip * (WID.cell.m / 1e10) * (2.24e-3 * 2.24e-3)) !== bits(cRef[0]);
      ok('G-ARITH', okA.every((x) => x.rel <= x.bound) && cOk, 'P-ARITH (omega_f\'s last bit)', pAr, `tail ${okA.map((x) => e4(x.rel)).join(', ')} against ${okA.map((x) => e4(x.bound)).join(', ')}; c_j host ${cHost.map(e4).join(', ')} referee ${cRef.map(e4).join(', ')}`);
    }
  }
  ok('G-TAIL', gTailAll, 'P-TAIL-NM', ptnm, `${tailRows} rows`);
  ok('G-TAIL0', gt0, 'P-TAIL0 (the washout left on)', pt0);
  ok('G-ODE', gode, 'P-ODE-SIGN', pode);
  // P-K and P-PLAT on one table
  const pk = cellWalk('gpk', 'P', WID.cell, LINES[1], { keep: true });
  const nk = (h) => (BigInt('0x' + h) + 1n).toString(16).padStart(16, '0');
  const rkp = JSON.parse(run(TF3, ['ref', dir, 'gpk', bits(0.5), bits(Math.SQRT1_2), bits(Math.SQRT1_2), bits(WID.cell.kappa), '1', '32']));
  const outK = [pk.kn[0].net, ...pk.kn[0].ends], outR = [rkp.nets[0], ...rkp.ends[0]];
  const outPK = [...outK.slice(0, 12), nk(outK[12])];
  const pK = outPK.some((x, i) => x !== outR[i]);
  { const src = readFileSync(join(dir, 'gpk_t32.bin')); const m = Number(src.readBigUInt64LE(0)); const cp = Buffer.from(src);
    for (const q of [4, 5, 6]) src.copy(cp, 16 + 8 * q * m, 16 + 8 * q * m + 8, 16 + 8 * (q + 1) * m); writeFileSync(join(dir, 'gpsh_t32.bin'), cp); }
  const rsh = JSON.parse(run(TF3, ['ref', dir, 'gpsh', bits(0.5), bits(Math.SQRT1_2), bits(Math.SQRT1_2), bits(WID.cell.kappa), '1', '32', '--platform']));
  const gg = JSON.parse(run(TF3, ['gen', join(dir, 'gpk_t32.bin'), bits(0.5), bits(Math.SQRT1_2), bits(Math.SQRT1_2), bits(WID.cell.kappa), '1']));
  const pPlat = rsh.nets[0] !== gg.net || JSON.stringify(rsh.ends[0]) !== JSON.stringify(gg.ends);
  for (const n of RUNGS) rmSync(join(dir, `gpk_t${n}.bin`), { force: true }); rmSync(join(dir, 'gpsh_t32.bin'));
  ok('G-K (XD1) on every cell walked here', allGk, 'P-K (the last OUT word to its next f64)', pK, `${cellCount} cells`);
  ok('G-PLAT (XD2) on every cell checked here', allPlat, 'P-PLAT (Q read one frame late)', pPlat, `${platCount} cells; under the plant net ${rsh.nets[0]} against ${gg.net}`);
  // G-LOOP (amendment 1): the record's cell at its n', the direct check
  const nRec = 20356.383029616172;
  const lr0 = rowRead('glp', 'OFF', { ...WID.cell, m: mOf(nRec), kappa: kapOf(nRec) }, LINES[1]);
  const nDir = WID.cell.a * (LP.d / LP.eta) * lr0.Adec;
  const resid = Math.abs(nDir / nRec - 1);
  const pl = Math.abs((1.0 * (LP.d / LP.eta) * lr0.Adec) / nRec - 1);
  ok('G-LOOP', resid <= 1e-5, 'P-LOOP (a = 1)', pl > 1e-5, `at n' = ${nRec}: kappa ${kapOf(nRec)}, M ${mOf(nRec).toExponential(5)}; A per decay ${e7(lr0.Adec)} (decays ${lr0.dec.map((x) => x.toPrecision(9)).join(', ')}); |a (d/eta) A / n' - 1| = ${e4(resid)} against 1e-5; under the plant ${e4(pl)}`);
  // G-REC
  const rec = [
    ['conformance/omega/FIRST_HEAT3_CELL_RESULTS.md', 29, ['2.8641865924810377']], ['conformance/omega/FIRST_HEAT3_CELL_RESULTS.md', 30, ['20356.383029616172', '0.03936503864352331']], ['conformance/omega/FIRST_HEAT3_CELL_RESULTS.md', 31, ['1.7078e16']],
    ['conformance/omega/CELL_WIDTH1_STAKE.md', 25, ['3.336e65']], ['conformance/omega/CELL_WIDTH1_STAKE.md', 26, ['1.026e61']], ['conformance/omega/CELL_WIDTH1_STAKE.md', 34, ['8.92e-3', '6.1e-10']],
    ['conformance/omega/FRAME_JOIN1_STAKE.md', 38, ['2.24']], ['conformance/omega/FRAME_JOIN1_STAKE.md', 39, ['8.94']], ['conformance/omega/FRAME_JOIN1_STAKE.md', 40, ['50.18']],
    ['conformance/omega/dl2_wash1_runs/SOURCE.txt', 76, ['0.186']],
    ['conformance/omega/dl2_wash1_runs/READ1.txt', 3, ['+1.2540163e-3']], ['conformance/omega/dl2_wash1_runs/READ1.txt', 4, ['-1.2547087e-4', '-1.6470473e-4']], ['conformance/omega/dl2_wash1_runs/READ1.txt', 5, ['-8.8967966e-7', '-1.0762124e-4']],
  ];
  let nb = 0, nr = 0;
  for (const [f, ln, ss] of rec) { const line = readFileSync(join(REPO, f), 'utf8').split('\n')[ln - 1]; for (const s of ss) { nr++; if (!line.includes(s)) { nb++; say(`G-REC ${f}:${ln} "${s}" NOT FOUND`); } } }
  const pRec = !readFileSync(join(REPO, 'conformance/omega/FRAME_JOIN1_STAKE.md'), 'utf8').split('\n')[37].includes('2.25');
  ok('G-REC', nb === 0, 'P-REC (2.24 read as 2.25)', pRec, `${nr} strings, ${nb} not found`);
  say(green ? 'TF3 GATES GREEN' : 'TF3 GATES RED');
  return green;
}

// ---- the read ----
function loopLine(ln, wbase) {
  const pts = [];
  const evalAt = (n) => {
    const w = { ...wbase, m: mOf(n), kappa: kapOf(n) };
    const cn = (2.24e-12 * w.m) / (174.0 * 174.0 * (2500.0 / 2501.0)) / (4 * Math.PI);
    if (cn >= 1) return { n, cn, skip: true };
    const r = rowRead(`lp_${ln[0]}`, 'P', w, ln);
    if (r.refused) return { n, cn, refused: true };
    const resolved = r.eA + r.eT + r.eRest < 1;
    return { n, cn, A: r.Adec, f: n - wbase.a * (LP.d / LP.eta) * r.Adec, rhs: wbase.a * (LP.d / LP.eta) * r.Adec / n, resolved, e: r.eA, gk: r.c.gk, gt: r.gt };
  };
  for (let k = 0; k <= 67; k++) { const p = evalAt(2 ** (k / 2)); pts.push(p); say(`  loop ${ln[0]} n' 2^(${k}/2) = ${p.n.toExponential(4)}: ${p.skip ? `c_N ${e4(p.cn)} >= 1, no root` : p.refused ? 'the kernel refused' : `A ${e7(p.A)}, f ${p.f.toExponential(4)}, a (d/eta) A / n' ${p.rhs.toExponential(4)}, resolved ${p.resolved}, c_N ${e4(p.cn)}`}`); }
  const good = (p) => p && !p.skip && !p.refused && p.resolved;
  const roots = [];
  const bisect = (lo, hi) => { let a = Math.log(lo.n), b = Math.log(hi.n), fa = lo.f; let last = null; while (b - a > 2 ** -30) { const mm = 0.5 * (a + b); const p = evalAt(Math.exp(mm)); if (!good(p) || !(p.A > 0)) return { unresolved: true, at: Math.exp(mm) }; last = p; if ((p.f > 0) === (fa > 0)) { a = mm; fa = p.f; } else b = mm; } return { n: Math.exp(0.5 * (a + b)), p: last }; };
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1];
    if (a.skip !== b.skip && (a.f !== undefined || b.f !== undefined)) say(`  loop ${ln[0]}: a c_N >= 1 point beside ${a.n.toExponential(4)} .. ${b.n.toExponential(4)}`);
    if (good(a) && good(b) && a.A > 0 && b.A > 0 && (a.f > 0) !== (b.f > 0)) roots.push(bisect(a, b));
  }
  // interior minima of f / n'
  for (let i = 1; i + 1 < pts.length; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    if (!good(a) || !good(b) || !good(c)) continue;
    const q = (p) => p.f / p.n;
    if (q(b) < q(a) && q(b) < q(c) && (a.f > 0) === (b.f > 0) && (b.f > 0) === (c.f > 0)) {
      let lo = Math.log(a.n), hi = Math.log(c.n); const g = (Math.sqrt(5) - 1) / 2; let found = null;
      let x1 = hi - g * (hi - lo), x2 = lo + g * (hi - lo), p1 = evalAt(Math.exp(x1)), p2 = evalAt(Math.exp(x2));
      for (let it = 0; it < 10 && !found; it++) {
        for (const p of [p1, p2]) if (good(p) && p.A > 0 && (p.f > 0) !== (b.f > 0)) found = p;
        if (found) break;
        if (q(p1) < q(p2)) { hi = x2; x2 = x1; p2 = p1; x1 = hi - g * (hi - lo); p1 = evalAt(Math.exp(x1)); } else { lo = x1; x1 = x2; p1 = p2; x2 = lo + g * (hi - lo); p2 = evalAt(Math.exp(x2)); }
      }
      say(`  loop ${ln[0]}: interior minimum of f / n' near ${b.n.toExponential(4)} searched: ${found ? `a sign change at ${found.n.toExponential(6)}` : 'no sign change'}`);
      if (found) { roots.push(bisect(a, found)); roots.push(bisect(found, c)); }
    }
  }
  const ok = roots.filter((r) => !r.unresolved && r.n);
  const maxRhs = Math.max(...pts.filter(good).map((p) => p.rhs));
  say(`  loop ${ln[0]}: the maximum of a (d/eta) A / n' over the scan ${maxRhs.toExponential(4)}`);
  if (ok.length === 0) return { lb: 'L-NO-ROOT', roots: [] };
  const nstar = Math.max(...ok.map((r) => r.n));
  const r = LP.J / (nstar * LP.nmeas);
  const lb = r >= 0.5 && r <= 2 ? 'L-MET' : r < 0.5 ? 'L-LOW' : 'L-HIGH';
  say(`  loop ${ln[0]}: roots ${ok.map((x) => x.n.toExponential(8)).join(', ')}; n* ${nstar.toExponential(8)}, T* = M ${mOf(nstar).toExponential(5)} GeV, r = J / (n* N_meas) ${r.toFixed(4)}`);
  return { lb, roots: ok, nstar, r };
}

function read() {
  say(`the fork ${module(WASM).sha}`);
  const w = WID.cell;
  say(`== the cell: a ${w.a}, K ${w.k}, M ${w.m}, kappa ${w.kappa}`);
  const off = rowRead('off', 'OFF', w, LINES[1]);
  say(`  A_off ${e7(off.A)} (the window ${e7(off.win)}; e ${e4(off.eA)}, e_T ${e4(off.eT)}, e_rest ${e4(off.eRest)}); per decay ${e7(off.Adec)}, eta at the record's n' ${(w.a * LP.d * off.Adec / 20356.383029616172).toExponential(4)}`);
  const res = [];
  for (const ln of LINES) {
    const r = rowRead(`on_${ln[0]}`, 'P', w, ln, { plat: true });
    if (r.refused) { say(`  ${ln[0]}: the kernel refused the tables: W-NOT-READ`); res.push({ ln: ln[0], b: 'W-NOT-READ' }); continue; }
    const R3 = r.A / off.A, tol = r.eA + off.eA + r.eT + r.eRest;
    const b = branch(R3, tol);
    const eta = w.a * LP.d * r.Adec / 20356.383029616172;
    say(`  ${ln[0]}: R3 ${e7(R3)}, tol ${e4(tol)} (e(A_on) ${e4(r.eA)}, e(A_off) ${e4(off.eA)}, e_T ${e4(r.eT)}, e_rest ${e4(r.eRest)}); A_on ${e7(r.A)} (per decay ${e7(r.Adec)}), the window ${e7(r.win)}; h_T ${r.hT}; ${b}; eta at the record's n' ${eta.toExponential(4)} against 6.1e-10; kernel = referee ${r.c.gk}, platform ${r.c.plat}, G-TAIL ${r.gt}; rung 128 at Z_T: Tr n_l ${e4((r.sig[0] + r.sig[1]) + r.sig[2])}, Tr n_b ${e4((r.sig[6] + r.sig[7]) + r.sig[8])}`);
    res.push({ ln: ln[0], b, R3 });
  }
  const one = (xs) => (xs.every((x) => x === xs[0]) ? xs[0] : null);
  const wb = one(res.map((x) => x.b));
  say(`BRANCH W (the cell): ${wb ?? `W-SPLIT (${res.map((x) => `${x.ln} ${x.b}`).join(', ')})`}`);
  const lres = LINES.map((ln) => ({ ln: ln[0], ...loopLine(ln, w) }));
  const lb = one(lres.map((x) => x.lb));
  say(`BRANCH L (the loop): ${lb ?? `L-SPLIT (${lres.map((x) => `${x.ln} ${x.lb}`).join(', ')})`}`);
  // beside, deciding nothing
  for (const vn of ['F3', 'F1', 'CW', 'TC', 'NL', 'NQ']) for (const ln of LINES) {
    const r = rowRead(`b_${vn}_${ln[0]}`, vn, w, ln);
    if (r.refused) { say(`  beside ${vn} ${ln[0]}: refused`); continue; }
    const R3 = r.A / off.A, tol = r.eA + off.eA + r.eT + r.eRest;
    say(`  beside ${vn} ${ln[0]}: R3 ${e7(R3)}, tol ${e4(tol)}; A ${e7(r.A)}; the branch it would fire ${branch(R3, tol)}`);
  }
  for (const wn of ['a1', 'a353']) {
    const ww = WID[wn];
    const o2 = rowRead(`o_${wn}`, 'OFF', ww, LINES[1]);
    for (const ln of LINES) {
      const r = rowRead(`w_${wn}_${ln[0]}`, 'P', ww, ln);
      if (r.refused) { say(`  beside ${wn} ${ln[0]}: refused`); continue; }
      const R3 = r.A / o2.A, tol = r.eA + o2.eA + r.eT + r.eRest;
      say(`  beside a = ${ww.a} ${ln[0]}: A_off ${e7(o2.A)}, R3 ${e7(R3)}, tol ${e4(tol)}; the branch it would fire ${branch(R3, tol)}`);
    }
  }
  say(`cells walked: ${cellCount}; kernel = referee in kernel mode on every cell (G-K): ${allGk}; platform = general path on every cell checked (G-PLAT): ${allPlat}; G-TAIL on every row: ${gTailAll}`);
  say(`SUMMARY W ${wb ?? 'W-SPLIT'}; L ${lb ?? 'L-SPLIT'}; ${res.map((x) => `${x.ln} R3 ${x.R3 !== undefined ? e7(x.R3) : '-'}`).join('; ')}; ${lres.map((x) => `${x.ln} ${x.lb}${x.r ? ` r ${x.r.toFixed(4)}` : ''}`).join('; ')}`);
}

let okAll = true;
if (stage === 'gates') okAll = gates();
else if (stage === 'read') read();
else { console.error('usage: tf3.mjs gates|read <scratch_dir> <out.txt>'); process.exit(2); }
writeFileSync(outPath, log.join('\n') + '\n');
console.log(okAll ? 'DONE' : 'FAILED');
process.exit(okAll ? 0 : 1);
