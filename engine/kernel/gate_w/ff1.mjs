// SPEC_S1X amendment 8, amendment 3: FIRST-FILL-1 (conformance/omega/FIRST_FILL1_STAKE.md, frozen at be5e791f) on lane W.
//   LANEW_WASM=<488faa8a kernel.wasm> LANEW_TARGET=<cargo target dir> node gate_w/ff1.mjs cost  <scratch_dir> <out.txt>
//   LANEW_WASM=... LANEW_TARGET=... node gate_w/ff1.mjs gates <scratch_dir> <out.txt>   every gate of section 4 and its plant
//   LANEW_WASM=... LANEW_TARGET=... node gate_w/ff1.mjs read  <scratch_dir> <out.txt>   lines Y and G, the rows beside, the views
// Tables are wframes' (ffcell, crate 4 x_fill1), built, walked and deleted cell by cell; the kernel's numbers are lanew_run.mjs's,
// the referee's lanew_ref's (kernel mode, every table: G-K). The output names no scratch path, so two reads compare byte for byte.
import { writeFileSync, readFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cell, unbits, bits, kernelSha, sha256 } from '../lanew_run.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const TGT = process.env.LANEW_TARGET;
if (!TGT) { console.error('ff1: set LANEW_TARGET'); process.exit(2); }
const WFRAMES = join(TGT, 'release/examples/wframes'), REF = join(TGT, 'release/examples/lanew_ref');
const [stage, dir, outPath] = process.argv.slice(2);
mkdirSync(dir, { recursive: true }); mkdirSync(dirname(outPath), { recursive: true });
const log = []; const say = (s) => { console.log(s); log.push(s); };
const REPO = execFileSync('git', ['-C', here, 'rev-parse', '--show-toplevel']).toString().trim();
const FROZEN = join(here, '..', 'frozen');
const run = (cmd, args) => execFileSync(cmd, args, { maxBuffer: 1 << 28 }).toString();
const wf = (...a) => run(WFRAMES, a.map(String));
const U = 2 ** -53;
const RUNGS = '32,64,128';
const e4 = (x) => x.toExponential(4), e7 = (x) => (x < 0 || Object.is(x, -0) ? '' : '+') + x.toExponential(7);
const G6 = { lo: 0.98, hi: 1.05, rich: 0.01 }; // first_heat2_a2.rs lines 38, 39

// ---- the widths: the cell's own length (FIRST-HEAT-3 amendment 5, cell_row.json bits), then a = 1 and 3.53 (A2_CELLS) ----
const CR = JSON.parse(readFileSync(join(REPO, 'conformance/omega/first_heat3_run/a_cell/cell_row.json'), 'utf8'));
const KCELL = run(WFRAMES, ['kwash', 'x']).trim();
const W = [
  { name: 'cell', a: unbits(CR.a), M: unbits(CR.m), kappa: unbits(CR.kappa), K: KCELL, a2rec: '+1.2539937e-3', z0empty: '-2.9549530e-3', recK: '2.864' }, // amendment 1: the cell's record rows were made at K = 2.864
  { name: 'a=1', a: 1.0, M: 1.8767e16, kappa: 0.03582, K: '2.864', a2rec: '+1.1526444e-3', z0empty: '-2.7193110e-3', late: { z0: '3.910', rec: '-1.8988103e-5' } },
  { name: 'a=3.53', a: 3.53, M: 6.4268e15, kappa: 0.1046, K: '2.864', a2rec: '+2.7845896e-3', z0empty: '-6.4239781e-3', late: { z0: '1.339', rec: '-1.4450308e-3' } },
];
for (const w of W) {
  const z = JSON.parse(wf('zfirst', w.a, w.M));
  w.zf = z.z_first; w.np = z.np;
}
const ZF353 = W[2].zf;

// ---- a cell: tables, the kernel's walk, the referee's (kernel mode), then the tables deleted ----
let cellCount = 0, allGk = true;
function walkCell(pre, w, start, G, zY, G12, variant, opt = {}) {
  const built = opt.built || RUNGS, labels = opt.labels || RUNGS;
  const zext = opt.zext ?? w.zf, z0 = opt.z0 ?? w.zf, K = opt.K ?? w.K;
  const out = wf('ffcell', dir, pre, K, zext, z0, start, G, w.zf, zY, G12, variant, built);
  const m = out.trim().split('\n')[0].match(/i_s=(\d+) z_s=([0-9a-f]+) z_s_fmt=([0-9.]+)/);
  const tabs = built.split(',').map((n) => sha256(readFileSync(join(dir, `${pre}_t${n}.bin`))).slice(0, 16));
  const lab = labels.split(',').map(Number), bl = built.split(',').map(Number);
  const k = cell(dir, pre, w.kappa, 0.5, lab, bl);
  const r = JSON.parse(run(REF, ['cell', dir, pre, String(w.kappa), '0.5', built, labels]));
  const gk = JSON.stringify(k.nets) === JSON.stringify(r.nets) && k.a === r.a;
  const nets = k.nets.map(unbits);
  const f = (i) => lab[i] * nets[i];
  const rmid = 2 * f(1) - f(0), rtop = 2 * f(2) - f(1);
  if (!opt.keep) for (const n of bl) rmSync(join(dir, `${pre}_t${n}.bin`));
  cellCount++; allGk &&= gk;
  return { a: unbits(k.a), ahex: k.a, nets: k.nets, kernelNets: k.nets, refNets: r.nets, refA: r.a, err: r.err, order: r.order, delta: Math.abs(rtop - rmid), gk, i_s: +m[1], z_s: unbits(m[2]), z_s_fmt: m[3], tabs };
}
// a pair: the empty start and the filled start under the same rates; R_fill, tol_R (stake section 3)
function pair(tag, w, G, zY, G12, variant) {
  const x = walkCell(`${tag}_e`, w, 'empty', G, zY, G12, variant);
  const f = walkCell(`${tag}_f`, w, 'filled', G, zY, G12, variant);
  const R = x.a / f.a;
  const tolR = 0.5 * (x.delta + Math.abs(R) * f.delta) / Math.abs(f.a);
  return { x, f, R, tolR };
}
const richOk = (c) => (c.err <= 0.1 ? c.order >= G6.lo && c.order <= G6.hi && c.err <= G6.rich : true);
const deciding = (p) => p.x.gk && p.f.gk && richOk(p.x) && richOk(p.f) && p.tolR <= 0.02;
const pairLine = (p) => `R_fill ${e7(p.R)}, tol_R ${e4(p.tolR)}; A_X ${e7(p.x.a)} (order ${p.x.order.toFixed(4)}, e ${e4(p.x.err)}), A2_X ${e7(p.f.a)} (order ${p.f.order.toFixed(4)}, e ${e4(p.f.err)}); kernel = referee (kernel mode): ${p.x.gk && p.f.gk}`;

// ---- the host's closed forms (G-ARITH's side) and its port of bessel_k_scaled and the integrator (G-X) ----
const H = 1.66 * Math.sqrt(228.75), MPL = 1.220890e19, PI = Math.PI;
function hostForms(K, M, a, zf, zs, plantLog = false) {
  const y2 = 4.0 * PI * H * K * M / MPL;
  const g2 = 4.0 * PI / 25.179, gp2 = 0.6 * g2, s = 3.0 * g2 + gp2;
  const eq29 = ((1.0 / 3.0) * 2.52 + s * ((plantLog ? Math.log(s) : Math.log(1.0 / s)) + 3.17)) / (1536.0 * PI);
  const neq = 3.0 * 1.2020569031595942 / (2.0 * PI * PI);
  const gy = eq29 * y2 / neq, g12 = 5.0e-4 * y2 / neq;
  const rt = Math.sqrt(2.0 * a / H);
  const GY = gy * rt, G12 = g12 * rt;
  const ai = 1.0 / 25.179;
  return { y2, eq29, n_eq_fd: neq, gamma_y: gy, G_Y: GY, D_Y: GY / zf, gamma_12: g12, G_12: G12, G_gauge: ai * ai * rt, g_U: Math.sqrt(4.0 * PI / 25.179), D_2zs: dRec(K, 2.0 * zs)[0], T_1: MPL / Math.sqrt(2.0 * H * a) };
}
const refForms = (K, M, a, zf, zs) => Object.fromEntries(wf('ffarith', K, M, a, zf, zs).trim().split('\n').map((l) => { const [n, v] = l.split(' '); return [n, Number(v)]; }));
function bks(nu, z) {
  const h = 0.05; let sum = 0.5, i = 1, calls = 0;
  for (;;) {
    const t = h * i; const expo = -z * (Math.cosh(t) - 1.0); const term = Math.exp(expo) * Math.cosh(nu * t);
    calls += 3; sum += term;
    if (expo < -745.0) break;
    if (expo < -30.0 && term < 1e-30 * sum) break;
    if (i > 200000) break;
    i++;
  }
  return [sum * h, calls];
}
function dRec(K, z) { const [k1, c1] = bks(1, z), [k2, c2] = bks(2, z); return [K * z * k1 / k2, c1 + c2]; }
const nEq = (z) => 0.5 * z * z * Math.exp(-z) * bks(2, z)[0];
function hostX(grid, K, i_s, x0, dx, zY) {
  const n = grid.length, x = new Float64Array(n); x[i_s] = x0;
  let Nc = 0, mfm = 0;
  for (let i = i_s; i < n - 1; i++) {
    const zm = Math.sqrt(grid[i + 1] * grid[i]); const h = grid[i + 1] - grid[i];
    const [k1m, c1] = bks(1, zm), [k2m, c2] = bks(2, zm);
    let dm = K * zm * k1m / k2m;
    if (dx !== 0 && zm <= zY) dm = dm + dx;
    const fm = 0.5 * zm * zm * k1m * Math.exp(-zm);
    const e = Math.exp(-dm * h);
    x[i + 1] = x[i] * e + fm * (1.0 - e) / dm;
    Nc = Math.max(Nc, c1 + c2 + 2); mfm = Math.max(mfm, Math.abs(fm / dm));
  }
  return { x, Nc, mfm };
}
const f64s = (p) => { const b = readFileSync(p); return new Float64Array(b.buffer, b.byteOffset, b.byteLength / 8); };

// ---- G-REC's strings, each at its file and line ----
function recStrings(plant) {
  const rows = [
    ['conformance/omega/FIRST_HEAT3_CELL_RESULTS.md', null, ['20356.383029616172', '0.03936503864352331', '2.8641865924810377', '1.7078e16', '0.01044463', '-2.9549530e-3']],
    ['conformance/omega/first_heat3_run/a_cell/A2_READ1.txt', [5, 14], ['+1.1526444e-3', '+2.7845896e-3', '+1.2539937e-3', '0.01089717', '0.00701489']],
    ['conformance/omega/CELL_WIDTH1_RESULTS.md', [19, 22], ['1.68561e4', '0.03582', '1.8767e16', '1.43741e5', '0.10460', '6.4268e15', '3.910', '1.339']],
    ['engine/kernel/LANE_W_LOG.md', [17, 17], ['-1.8988103e-5', '-1.4450308e-3', '-2.7193110e-3', '-6.4239781e-3']],
    ['conformance/omega/FRAME_JOIN1_STAKE.md', [26, 38], [plant ? '2.865' : '2.864', '228.75', '8.92e-3']],
    ['conformance/unify/RUNNING1_RESULTS.md', [17, 17], ['25.179']],
    ['conformance/omega/first_fill1_runs/SOURCE.txt', null, ['cQ = 2.52', 'cV = 3.17', '1536π', '5.0 × 10−4', '6.71 × 109']],
  ];
  let bad = 0, n = 0;
  for (const [f, span, strs] of rows) {
    const lines = readFileSync(join(REPO, f), 'utf8').split('\n');
    const text = span ? lines.slice(span[0] - 1, span[1]).join('\n') : lines.join('\n');
    for (const s of strs) { n++; if (!text.includes(s)) { bad++; if (!plant) say(`G-REC ${f} ${span ? span.join('-') : ''}: "${s}" NOT FOUND`); } }
  }
  return [n, bad];
}

// ---- XW2 (0): every DIGESTS row against git show ----
function spans(plantFile) {
  let red = 0, n = 0;
  const rows = readFileSync(join(FROZEN, 'baryo_walk1/DIGESTS'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
  for (const row of rows) {
    const [h, l, r, c, sl, ll] = row.split(/\s+/);
    const local = plantFile && l === 'baryo_walk1/src/x_fill1.rs' ? plantFile : join(FROZEN, l);
    const body = readFileSync(local, 'utf8');
    const git = run('git', ['-C', REPO, 'show', `${c}:${r}`]);
    const slice = (t, s) => { if (!s) return t; const [a, b] = s.split(',').map(Number); return t.split('\n').slice(a - 1, b).join('\n') + '\n'; };
    const hv = sha256(Buffer.from(slice(body, ll))), hg = sha256(Buffer.from(slice(git, sl)));
    n++;
    if (!(hv === h && hg === h)) { red++; if (!plantFile) say(`XW2 (0) row ${l} ${ll || ''} DIFFERS`); }
  }
  return [n, red];
}

function gates() {
  let green = true;
  const ok = (name, cond, plantName, plantConvicts, detail) => {
    say(`${name}: ${cond ? 'GREEN' : 'RED'}${detail ? ' (' + detail + ')' : ''}; plant ${plantName}: ${plantConvicts ? 'convicts' : 'MISSED'}`);
    green &&= cond && plantConvicts;
  };
  say(`kernel.wasm ${kernelSha}; widths: ${W.map((w) => `${w.name} a ${w.a} K ${w.K} M ${w.M} kappa ${w.kappa} z_first ${w.zf} n' ${w.np}`).join('; ')}`);
  // XW2 (0)
  const [n0, r0] = spans(null);
  const pf = join(dir, 'x_fill1_plant.rs');
  const t = readFileSync(join(FROZEN, 'baryo_walk1/src/x_fill1.rs'), 'utf8');
  const ii = t.indexOf('fn fill_on');
  writeFileSync(pf, t.slice(0, ii) + 'fn fill_oN' + t.slice(ii + 10));
  const [, rp] = spans(pf);
  ok('XW2 (0)', r0 === 0, 'XW-P-F1a (one byte of a scratch copy of x_fill1.rs)', rp > 0, `${n0} DIGESTS rows, ${r0} differ; under the plant ${rp} differ`);
  // G-ZERO (i): FIRST-HEAT-1's late empty start on the record's grid, D_X = 0
  let gz = true;
  for (const w of W.filter((q) => q.late)) {
    const fx = JSON.parse(wf('ffx', dir, 'gz_f', w.K, '0.01', w.late.z0, 'empty', '0', w.zf, '1', '-', 'P', '1'));
    const lx = JSON.parse(wf('ffx', dir, 'gz_l', w.K, '0.01', w.late.z0, 'empty', '0', w.zf, '1', '-', 'late', '1'));
    const same = ['grid', 'g', 'w', 'wc'].every((q) => fx.fnv[q] === lx.fnv[q]);
    const c = walkCell('gz_i', w, 'empty', '0', '1', '-', 'P', { zext: '0.01', z0: w.late.z0 });
    const fig = e7(c.a) === w.late.rec;
    say(`G-ZERO (i) ${w.name} z0 ${w.late.z0}: g, w, wc equal to late_on's in every bit: ${same}; A_X ${e7(c.a)} against the record ${w.late.rec}: ${fig}`);
    gz &&= same && fig && c.gk;
  }
  // G-ZERO (ii): the empty start at Z0 at each width's kappa (on the grid extended to z_first(3.53), as FIRST-HEAT-3's G-A built it)
  for (const w of W) {
    const rk = w.recK ?? w.K;
    const fx = JSON.parse(wf('ffx', dir, 'gz_f', rk, ZF353, '0.01', 'empty', '0', w.zf, '1', '-', 'P', '1'));
    const lx = JSON.parse(wf('ffx', dir, 'gz_l', rk, ZF353, '0.01', 'empty', '0', w.zf, '1', '-', 'late', '1'));
    const same = ['grid', 'g', 'w', 'wc'].every((q) => fx.fnv[q] === lx.fnv[q]);
    const c = walkCell('gz_ii', w, 'empty', '0', '1', '-', 'P', { zext: ZF353, z0: '0.01', K: rk });
    const fig = e7(c.a) === w.z0empty;
    say(`G-ZERO (ii) ${w.name} at Z0, K ${rk}: g, w, wc equal to late_on's in every bit: ${same}; A_X ${e7(c.a)} against the record ${w.z0empty}: ${fig}`);
    gz &&= same && fig && c.gk;
  }
  const w0 = W[0];
  const px = JSON.parse(wf('ffx', dir, 'gz_p', w0.K, ZF353, '0.01', 'empty', 2 ** -16, w0.zf, '1', '-', 'P', '1'));
  const lx0 = JSON.parse(wf('ffx', dir, 'gz_l', w0.K, ZF353, '0.01', 'empty', '0', w0.zf, '1', '-', 'late', '1'));
  ok('G-ZERO', gz, 'P-ZERO-ON (G = 2^-16 in row (ii) at the cell)', px.fnv.g !== lx0.fnv.g, `under the plant the g table's FNV ${px.fnv.g} against late_on's ${lx0.fnv.g}`);
  // G-A2: the filled start at z_s with D_X = 0
  let ga = true;
  for (const w of W) {
    const c = walkCell('ga2', w, 'filled', '0', '1', '-', 'P', { K: w.recK ?? w.K });
    const rec = Number(w.a2rec), half = 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(rec))) - 7);
    const okA = Math.abs(c.a - rec) <= half * (1 + 1e-9) && c.order >= G6.lo && c.order <= G6.hi;
    say(`G-A2 ${w.name}, K ${w.recK ?? w.K}: A2 ${e7(c.a)} at z_s ${c.z_s_fmt} (index ${c.i_s}) against ${w.a2rec} within ${half.toExponential(1)}; order ${c.order.toFixed(4)}: ${okA}`);
    w.A2 = c.a;
    ga &&= okA && c.gk;
  }
  const pa = walkCell('ga2p', W[0], 'twice', '0', '1', '-', 'P');
  ok('G-A2', ga, 'P-A2-FILL (x0 = +N_eq at the cell)', Math.abs(pa.a - Number(W[0].a2rec)) > 1e-9, `A under the plant ${e7(pa.a)}`);
  // G-FAST at the primary width
  const fp = pair('gf', w0, 2 ** 16, '1', '-', 'P');
  const ar = refForms(w0.K, w0.M, w0.a, w0.zf, fp.f.z_s);
  const bF = 0.5 * 2 * ar.D_2zs * w0.zf / (2 ** 16 * Math.abs(fp.f.a));
  const fastOk = Math.abs(fp.R - 1) <= fp.tolR + bF;
  const fo = pair('gfo', w0, '0', '1', '-', 'P');
  ok('G-FAST', fastOk && fp.x.gk && fp.f.gk, 'P-FAST-OFF (the G = 2^16 row built with D_X = 0)', !(Math.abs(fo.R - 1) <= fo.tolR + bF), `G = 2^16: ${pairLine(fp)}; |R - 1| ${e4(Math.abs(fp.R - 1))} against tol_R + b_F = ${e4(fp.tolR + bF)} (b_F ${e4(bF)}); under the plant R ${e7(fo.R)}`);
  // G-INT on the primary grid: K = 0, no forcing, D_X = 1 everywhere
  const gi = (variant) => {
    const o = JSON.parse(wf('ffx', dir, 'gi', '0', w0.zf, w0.zf, 'x0=1', w0.zf, w0.zf, 'inf', '-', variant, '1'));
    const z = f64s(join(dir, 'gi_grid.bin')), x = f64s(join(dir, 'gi_x.bin'));
    let worst = 0, bad = 0;
    for (let i = o.i_s; i < z.length; i++) {
      const ref = Math.exp(-(z[i] - z[o.i_s])); const rel = Math.abs(x[i] / ref - 1); const bnd = (3 * (i - o.i_s) + 3) * U;
      worst = Math.max(worst, rel / bnd); if (rel > bnd) bad++;
    }
    return { worst, bad };
  };
  const g1 = gi('noforce'), g2 = gi('euler');
  ok('G-INT', g1.bad === 0, 'P-INT-EULER', g2.bad > 0, `worst ${e4(g1.worst)} of the bound, ${g1.bad} points over; under the plant ${g2.bad} points over`);
  // G-X at G = 2^-4 and 2^4 at every width
  let gx = true, pxRed = false;
  for (const w of W) for (const G of [2 ** -4, 2 ** 4]) {
    const o = JSON.parse(wf('ffx', dir, 'gx', w.K, w.zf, w.zf, 'empty', G, w.zf, '1', '-', 'P', '1'));
    const z = Array.from(f64s(join(dir, 'gx_grid.bin'))), xb = f64s(join(dir, 'gx_x.bin'));
    const K = Number(w.K), dx = G / w.zf, x0 = 0.0 - nEq(z[o.i_s]);
    const hx = hostX(z, K, o.i_s, x0, dx, 1.0);
    let mx = 0; for (let i = o.i_s; i < z.length; i++) mx = Math.max(mx, Math.abs(xb[i]));
    let worst = 0, bad = 0;
    for (let i = o.i_s; i < z.length; i++) {
      const bnd = (i - o.i_s + 1) * (2 * hx.Nc + 10) * U * (mx + hx.mfm); const d = Math.abs(hx.x[i] - xb[i]);
      worst = Math.max(worst, d / bnd); if (d > bnd) bad++;
    }
    say(`G-X ${w.name} G = ${G}: N_c ${hx.Nc}; worst ${e4(worst)} of the bound; ${bad} points over`);
    gx &&= bad === 0;
    if (G === 2 ** 4) {
      const hp = hostX(z, K, o.i_s, x0, 0, 1.0);
      let pb = 0; for (let i = o.i_s; i < z.length; i++) { const bnd = (i - o.i_s + 1) * (2 * hx.Nc + 10) * U * (mx + hx.mfm); if (Math.abs(hp.x[i] - xb[i]) > bnd) pb++; }
      pxRed ||= pb > 0;
    }
  }
  ok('G-X', gx, "P-X-DM (the host's dm without D_X at G = 2^4)", pxRed);
  // G-RICH's plant at the primary width (the gate itself is applied to the deciding cells in the read)
  const hf0 = hostForms(Number(w0.K), w0.M, w0.a, w0.zf, w0.zf);
  const rf0 = refForms(w0.K, w0.M, w0.a, w0.zf, w0.zf);
  const rc = walkCell('grp', w0, 'filled', rf0.G_Y, '1', '-', 'P');
  const rce = walkCell('grpe', w0, 'empty', rf0.G_Y, '1', '-', 'P');
  const cleanPair = { x: rce, f: rc, R: rce.a / rc.a }; cleanPair.tolR = 0.5 * (rce.delta + Math.abs(cleanPair.R) * rc.delta) / Math.abs(rc.a);
  // amendment 1: the plant read on a pair by the full G-RICH rule
  const pe = walkCell('grp2e', w0, 'empty', rf0.G_Y, '1', '-', 'P', { built: '32,64,256', labels: RUNGS });
  const pf2 = walkCell('grp2f', w0, 'filled', rf0.G_Y, '1', '-', 'P', { built: '32,64,256', labels: RUNGS });
  const pp = { x: pe, f: pf2, R: pe.a / pf2.a }; pp.tolR = 0.5 * (pe.delta + Math.abs(pp.R) * pf2.delta) / Math.abs(pf2.a);
  ok('G-RICH (its plant; the gate is applied to the read)', richOk(rc), 'P-RICH (a pair built 32, 64, 256, labelled 32, 64, 128; amendment 1)', !deciding(pp), `clean pair: filled order ${rc.order.toFixed(4)} e ${e4(rc.err)}, empty order ${rce.order.toFixed(4)} e ${e4(rce.err)}, tol_R ${e4(cleanPair.tolR)}, the rule ${deciding(cleanPair)}; under the plant: filled order ${pf2.order.toFixed(4)} e ${e4(pf2.err)}, empty order ${pe.order.toFixed(4)} e ${e4(pe.err)}, tol_R ${e4(pp.tolR)}, the rule ${deciding(pp)}`);
  // G-K's plant: the kernel's last OUT word (A) replaced by its next f64 in the comparison
  const nxt = (h) => (BigInt('0x' + h) + 1n).toString(16).padStart(16, '0');
  ok('G-K (on every cell walked here)', allGk, "P-K (A's next f64)", nxt(rc.ahex) !== rc.refA, `${cellCount} cells so far, kernel = referee in every bit on each`);
  // G-ARITH
  let ar0 = true, pl = false;
  for (const w of W) {
    const zs = w.zf; const hf = hostForms(Number(w.K), w.M, w.a, w.zf, zs), rf = refForms(w.K, w.M, w.a, w.zf, zs), hp = hostForms(Number(w.K), w.M, w.a, w.zf, zs, true);
    for (const k of Object.keys(rf)) {
      const rel = Math.abs(hf[k] / rf[k] - 1);
      if (!(rel <= 64 * 2 ** -52)) { ar0 = false; say(`G-ARITH ${w.name} ${k}: host ${hf[k]} referee ${rf[k]} rel ${e4(rel)} RED`); }
    }
    pl ||= Math.abs(hp.eq29 / rf.eq29 - 1) > 64 * 2 ** -52;
    say(`G-ARITH ${w.name}: ${Object.entries(rf).map(([k, v]) => `${k} ${v.toExponential(9)}`).join(', ')}`);
  }
  ok('G-ARITH', ar0, 'P-LOG', pl);
  // G-REC
  const [nr, br] = recStrings(false), [, bp] = recStrings(true);
  ok('G-REC', br === 0, 'P-REC (2.865)', bp > 0, `${nr} strings, ${br} not found`);
  say(green ? 'FF1 GATES GREEN' : 'FF1 GATES RED');
  return green;
}

function costStage() {
  const w = W[0];
  const rf = refForms(w.K, w.M, w.a, w.zf, w.zf);
  const t0 = Date.now();
  const c = walkCell('cost', w, 'empty', rf.G_Y, '1', '-', 'P');
  say(`one cell (empty start at the cell, G_Y): ${Date.now() - t0} ms wall in the host (tables, kernel walk, referee walk); A_X ${e7(c.a)}; kernel = referee: ${c.gk}`);
  return true;
}

function read() {
  say(`kernel.wasm ${kernelSha}`);
  const res = [];
  for (const [wi, w] of W.entries()) {
    const primary = wi === 0;
    const a2 = walkCell('a2', w, 'filled', '0', '1', '-', 'P');
    const rf = refForms(w.K, w.M, w.a, w.zf, a2.z_s);
    say(`== width ${w.name}${primary ? ' (primary)' : ' (beside)'}: a ${w.a}, K ${w.K}, M ${w.M}, kappa ${w.kappa}, z_first ${w.zf}, z_s ${a2.z_s_fmt} (index ${a2.i_s}), n' ${w.np}${w.a === 3.53 ? '; on H0\'s first frame, which at this width overfills the record\'s capacity (B-OVERFULL, 4.987)' : ''}`);
    say(`  closed forms: ${Object.entries(rf).map(([k, v]) => `${k} ${v.toExponential(9)}`).join(', ')}`);
    say(`  A2 (filled, D alone) ${e7(a2.a)}`);
    // line Y
    const y = pair('y', w, rf.G_Y, '1', '-', 'P');
    const yR = y.R, yt = y.tolR;
    const ybr = !deciding(y) ? 'Y-NOT-READ' : Math.abs(yR - 1) <= yt ? 'Y-FILLS' : yR > 1 + yt ? 'Y-ABOVE' : yR >= 1 / 1.15 ? 'Y-BAND' : yR > 0 ? 'Y-SHORT' : 'Y-FLIPS';
    const edges = [1 - yt, 1 + yt, 1 / 1.15, 0];
    const dist = Math.min(...edges.map((e) => Math.abs(yR - e))) / yt;
    say(`  line Y (G_Y ${rf.G_Y.toExponential(6)}, D_X ${(rf.G_Y / w.zf).toExponential(6)} for z <= 1): ${pairLine(y)}; G-RICH at the cell: ${deciding(y)}; A2_X/A2 ${e7(y.f.a / a2.a)}`);
    say(`  BRANCH line Y (${w.name}): ${ybr}; distance to the nearest edge ${dist.toExponential(3)} tol_R`);
    // line G
    const pts = [];
    for (let k = -16; k <= 16; k++) {
      const p = pair(`g${k + 16}`, w, 2 ** k, '1', '-', 'P');
      const inside = Math.abs(p.R - 1) + p.tolR <= 0.01;
      const insideMeas = Math.abs(p.R - 1) <= p.tolR;
      pts.push({ k, p, inside, insideMeas });
      say(`  G = 2^${k}: ${pairLine(p)}; A2_X/A2 ${e7(p.f.a / a2.a)}; inside ${inside}; G-RICH ${deciding(p)}`);
    }
    let ks = null; for (let j = 16; j >= -16; j--) { if (pts[j + 16].inside) ks = j; else break; }
    let ksm = null; for (let j = 16; j >= -16; j--) { if (pts[j + 16].insideMeas) ksm = j; else break; }
    let gbr;
    if (ks === null) gbr = 'G-NOT-READ';
    else if (!pts.filter((q) => q.k >= ks).every((q) => deciding(q.p))) gbr = 'G-NOT-READ';
    else gbr = 2 ** ks <= rf.G_Y ? 'G-ENOUGH' : 'G-MORE';
    const Gs = ks === null ? NaN : 2 ** ks;
    say(`  BRANCH line G (${w.name}): ${gbr}; G* = ${ks === null ? 'none' : `2^${ks} = ${Gs}`}; G*/G_Y ${(Gs / rf.G_Y).toExponential(4)}; beside: G* against 1 (Gamma = H at the first frame): ${Gs <= 1 ? '<= 1' : '> 1'}; G* with inside at the measured tol_R alone: ${ksm === null ? 'none' : `2^${ksm}`}`);
    // beside rows
    for (const [lab, G, zY, G12, v] of [['row S', rf.G_Y, '1', '-', 'S'], ['row 12', rf.G_Y, '1', String(rf.G_12), 'P'], ['z_Y = 0.1', rf.G_Y, '0.1', '-', 'P'], ['z_Y = g_U', rf.G_Y, String(rf.g_U), '-', 'P']]) {
      const p = pair(`b${lab.replace(/\W/g, '')}`, w, G, zY, G12, v);
      const br = !deciding(p) ? 'Y-NOT-READ' : Math.abs(p.R - 1) <= p.tolR ? 'Y-FILLS' : p.R > 1 + p.tolR ? 'Y-ABOVE' : p.R >= 1 / 1.15 ? 'Y-BAND' : p.R > 0 ? 'Y-SHORT' : 'Y-FLIPS';
      say(`  beside ${lab} (${w.name}): ${pairLine(p)}; the branch it would fire: ${br}`);
    }
    // views: per frame, and the heavy state's occupation (empty and filled at G_Y; empty at G*)
    const D = (z) => dRec(Number(w.K), z)[0];
    for (let n = 1; n <= w.np / (2 * w.a); n *= 2) {
      const T = MPL / Math.sqrt(2 * H * w.a * n), z = Math.sqrt(2 * w.a * n / w.np);
      say(`  frame ${n}: T ${T.toExponential(4)} GeV, z ${z.toExponential(4)}, Gamma_D/H ${(D(z) * z).toExponential(4)}, Gamma_Y/H ${(rf.G_Y * Math.sqrt(n)).toExponential(4)}, Gamma_fill/H at G* ${(Gs * Math.sqrt(n)).toExponential(4)}, Gamma_tau/H ${(w.kappa * z).toExponential(4)}`);
    }
    const vz = [];
    for (let z = a2.z_s; z <= 3; z *= 2) vz.push(z);
    vz.push(0.1, 1, 3);
    const views = vz.map(String).join(',');
    for (const [lab, st, G] of [['empty, G_Y', 'empty', rf.G_Y], ['filled, G_Y', 'filled', rf.G_Y], ['empty, G*', 'empty', Gs]]) {
      if (!Number.isFinite(G)) continue;
      const o = JSON.parse(wf('ffx', dir, 'occ', w.K, w.zf, w.zf, st, G, w.zf, '1', '-', 'P', views));
      say(`  N_N/N_eq (${lab}): ${o.views.map((q) => `z ${q.zi.toExponential(4)} ${q.occ.toExponential(5)}`).join('; ')}`);
    }
    for (const f of readdirSync(dir)) if (f.startsWith('occ_')) rmSync(join(dir, f));
    res.push({ w: w.name, ybr, gbr });
  }
  say(`cells walked: ${cellCount}; kernel = referee in kernel mode in every bit on every cell (G-K): ${allGk}`);
  say(`SUMMARY ${res.map((r) => `${r.w}: ${r.ybr}, ${r.gbr}`).join('; ')}`);
}

let okAll = true;
if (stage === 'gates') okAll = gates();
else if (stage === 'read') read();
else if (stage === 'cost') okAll = costStage();
else { console.error('usage: ff1.mjs cost|gates|read <scratch_dir> <out.txt>'); process.exit(2); }
writeFileSync(outPath, log.join('\n') + '\n');
console.log(okAll ? 'DONE' : 'FAILED');
process.exit(okAll ? 0 : 1);
