// SPEC_S1X amendment 8, amendment 4: FILL-WRITE-1 (conformance/omega/FILL_WRITE1_STAKE.md, frozen at ef0d5dbf) on lane W.
//   LANEW_WASM=<488faa8a kernel.wasm> LANEW_TARGET=<cargo target dir> node gate_w/fw1.mjs gates <scratch_dir> <out.txt>
//   LANEW_WASM=... LANEW_TARGET=... node gate_w/fw1.mjs read  <scratch_dir> <out.txt>
// Tables are wframes' (fwcell/fwx, crate 4 x_write1; the reference A2 by ffcell, crate 4 x_fill1), walked by the kernel
// (lanew_run.mjs) and the referee (lanew_ref, kernel mode). The output names no scratch path.
import { writeFileSync, readFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cell, unbits, kernelSha, sha256 } from '../lanew_run.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const TGT = process.env.LANEW_TARGET;
if (!TGT) { console.error('fw1: set LANEW_TARGET'); process.exit(2); }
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
const G6 = { lo: 0.98, hi: 1.05, rich: 0.01 };
const B_A = 7.03e-5, R_ARITH = 0.998384, P_WRITE = 9.509e-4, P_HAND = 6.653e-4;

const CR = JSON.parse(readFileSync(join(REPO, 'conformance/omega/first_heat3_run/a_cell/cell_row.json'), 'utf8'));
const KCELL = run(WFRAMES, ['kwash', 'x']).trim();
const W = [
  { name: 'cell', a: unbits(CR.a), M: unbits(CR.m), kappa: unbits(CR.kappa), K: KCELL, a2rec: '+1.2540075e-3' },
  { name: 'a=1', a: 1.0, M: 1.8767e16, kappa: 0.03582, K: '2.864', a2rec: '+1.1526444e-3' },
  { name: 'a=3.53 (B-OVERFULL 4.987: H0\'s first frame overfills the record\'s capacity at this width)', a: 3.53, M: 6.4268e15, kappa: 0.1046, K: '2.864', a2rec: '+2.7845896e-3' },
];
for (const w of W) { const z = JSON.parse(wf('zfirst', w.a, w.M)); w.zf = z.z_first; w.np = z.np; }

let cellCount = 0, allGk = true;
function finish(pre, w, built, labels, keep) {
  const lab = labels.split(',').map(Number), bl = built.split(',').map(Number);
  const k = cell(dir, pre, w.kappa, 0.5, lab, bl);
  const r = JSON.parse(run(REF, ['cell', dir, pre, String(w.kappa), '0.5', built, labels]));
  const gk = JSON.stringify(k.nets) === JSON.stringify(r.nets) && k.a === r.a;
  const nets = k.nets.map(unbits);
  const f = (i) => lab[i] * nets[i];
  const rmid = 2 * f(1) - f(0), rtop = 2 * f(2) - f(1);
  if (!keep) for (const n of bl) rmSync(join(dir, `${pre}_t${n}.bin`));
  cellCount++; allGk &&= gk;
  return { a: unbits(k.a), ahex: k.a, refA: r.a, nets, err: r.err, order: r.order, delta: Math.abs(rtop - rmid), gk };
}
function walkW(pre, w, prof, opt = {}) {
  const built = opt.built || RUNGS, labels = opt.labels || RUNGS;
  const out = wf('fwcell', dir, pre, w.K, w.zf, w.zf, w.zf, prof, built);
  const m = out.trim().split('\n')[0].match(/i_s=(\d+) z_s=([0-9a-f]+) z_s_fmt=([0-9.]+) i_w=(\d+)/);
  return { ...finish(pre, w, built, labels, opt.keep), i_s: +m[1], z_s_fmt: m[3], i_w: +m[4] };
}
function walkA2(pre, w, start = 'filled', opt = {}) {
  const built = opt.built || RUNGS, labels = opt.labels || RUNGS;
  wf('ffcell', dir, pre, w.K, w.zf, w.zf, start, '0', w.zf, '1', '-', 'P', built);
  return finish(pre, w, built, labels, opt.keep);
}
const richOk = (c) => (c.err <= 0.1 ? c.order >= G6.lo && c.order <= G6.hi && c.err <= G6.rich : true);
function ratio(cw, c2) {
  const R = cw.a / c2.a;
  const tolR = 0.5 * (cw.delta + Math.abs(R) * c2.delta) / Math.abs(c2.a);
  const Rn = cw.nets.map((v, i) => v / c2.nets[i]);
  const tolA = Math.abs((2 * Rn[2] - Rn[1]) - (2 * Rn[1] - Rn[0]));
  return { R, tolR, tolA };
}
const lineW = (R, tolR, read) => !read ? 'W-NOT-READ' : Math.abs(R - 1) + tolR <= 0.01 ? 'W-INSIDE' : R > 1 ? 'W-OVER' : R > 0 ? 'W-SHORT' : 'W-FLIPS';

// ---- the host's port of bessel_k_scaled, n_eq, the frame and the profile, and the record's integrator (G-WRITE) ----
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
const nEq = (z) => { const [b, c] = bks(2, z); return [0.5 * z * z * Math.exp(-z) * b, c + 1]; };
const frameOf = (z, zf) => (z / zf) * (z / zf);
const defW9 = (n) => 1.0 - Math.floor(n / 3.0) / 3.0;
function hostInt(grid, K, i0, x0) {
  const n = grid.length, x = new Float64Array(n); x[i0] = x0;
  let Nc = 0, mfm = 0;
  for (let i = i0; i < n - 1; i++) {
    const zm = Math.sqrt(grid[i + 1] * grid[i]); const h = grid[i + 1] - grid[i];
    const [k1m, c1] = bks(1, zm), [k2m, c2] = bks(2, zm);
    const dm = K * zm * k1m / k2m;
    const fm = 0.5 * zm * zm * k1m * Math.exp(-zm);
    const e = Math.exp(-dm * h);
    x[i + 1] = x[i] * e + fm * (1.0 - e) / dm;
    Nc = Math.max(Nc, c1 + c2 + 2); mfm = Math.max(mfm, Math.abs(fm / dm));
  }
  return { x, Nc, mfm };
}
const f64s = (p) => { const b = readFileSync(p); return new Float64Array(b.buffer, b.byteOffset, b.byteLength / 8); };
function gWrite(name, prof, w) {
  const j = JSON.parse(wf('fwx', dir, name, w.K, w.zf, w.zf, w.zf, prof));
  const grid = f64s(join(dir, `${name}_grid.bin`)), xb = f64s(join(dir, `${name}_x.bin`));
  const K = Number(w.K);
  let iw = j.i_s; while (iw < grid.length - 1 && frameOf(grid[iw], w.zf) < 9) iw++;
  let red = 0, worst = 0, Ncw = 0;
  for (let i = j.i_s; i < iw; i++) {
    const [ne, c] = nEq(grid[i]); Ncw = Math.max(Ncw, c);
    const xh = -defW9(frameOf(grid[i], w.zf)) * ne;
    const bound = (2 * c + 10) * U * Math.abs(ne);
    const r = Math.abs(xh - xb[i]) / bound; worst = Math.max(worst, r);
    if (r > 1) red++;
  }
  const hi = hostInt(Array.from(grid), K, iw, 0.0);
  let mx = 0; for (let i = iw; i < grid.length; i++) mx = Math.max(mx, Math.abs(hi.x[i]));
  let red2 = 0, worst2 = 0;
  for (let i = iw; i < grid.length; i++) {
    const bound = Math.max(1, i - iw) * (2 * hi.Nc + 10) * U * (mx + hi.mfm);
    const r = Math.abs(hi.x[i] - xb[i]) / bound; worst2 = Math.max(worst2, r);
    if (r > 1) red2++;
  }
  for (const q of ['grid', 'x', 'g', 'w', 'wc']) rmSync(join(dir, `${name}_${q}.bin`));
  return { j, iw, red, worst, red2, worst2, Ncw, Nc: hi.Nc };
}

// ---- XW2 (0): every DIGESTS row against git show ----
function spans(plantFile) {
  let red = 0, n = 0;
  const rows = readFileSync(join(FROZEN, 'baryo_walk1/DIGESTS'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
  for (const row of rows) {
    const [h, l, r, c, sl, ll] = row.split(/\s+/);
    const local = plantFile && l === 'baryo_walk1/src/x_write1.rs' ? plantFile : join(FROZEN, l);
    const body = readFileSync(local, 'utf8');
    const git = run('git', ['-C', REPO, 'show', `${c}:${r}`]);
    const slice = (t, s) => { if (!s) return t; const [a, b] = s.split(',').map(Number); return t.split('\n').slice(a - 1, b).join('\n') + '\n'; };
    const hv = sha256(Buffer.from(slice(body, ll))), hg = sha256(Buffer.from(slice(git, sl)));
    n++;
    if (!(hv === h && hg === h)) { red++; if (!plantFile) say(`XW2 (0) row ${l} ${ll || ''} DIFFERS`); }
  }
  return [n, red];
}
function recStrings(plant) {
  const rows = [
    [readFileSync(join(REPO, 'conformance/omega/first_fill1_runs/READ1.txt'), 'utf8').split('\n')[3], 'READ1.txt line 4', ['+1.2540075e-3']],
    [run('git', ['-C', REPO, 'show', '6ba43e66:conformance/omega/first_fill_rate/RUN2.txt']), 'RUN2.txt at 6ba43e66', [plant ? '0.998394' : '0.998384', '9.509e-4', '6.653e-4']],
    [readFileSync(join(REPO, 'conformance/omega/first_fill1_runs/READ1.txt'), 'utf8').split('\n').slice(63, 64).join('\n'), 'READ1.txt line 64', ['+1.1526444e-3']],
    [readFileSync(join(REPO, 'conformance/omega/first_fill1_runs/READ1.txt'), 'utf8').split('\n').slice(123, 124).join('\n'), 'READ1.txt line 124', ['+2.7845896e-3']],
  ];
  let bad = 0, n = 0;
  for (const [text, where, strs] of rows) for (const s of strs) { n++; if (!text.includes(s)) { bad++; if (!plant) say(`G-REC ${where}: "${s}" NOT FOUND`); } }
  return [n, bad];
}

function gates() {
  let green = true;
  const ok = (name, cond, plantName, convicts, detail) => {
    say(`${name}: ${cond ? 'GREEN' : 'RED'}${detail ? ' (' + detail + ')' : ''}; plant ${plantName}: ${convicts ? 'convicts' : 'MISSED'}`);
    green &&= cond && convicts;
  };
  const w0 = W[0];
  say(`kernel.wasm ${kernelSha}; cell a ${w0.a} K ${w0.K} kappa ${w0.kappa} z_first ${w0.zf} n' ${w0.np}`);
  // XW2 (0)
  const [n0, r0] = spans(null);
  const pf = join(dir, 'x_write1_plant.rs');
  const t = readFileSync(join(FROZEN, 'baryo_walk1/src/x_write1.rs'), 'utf8');
  const ii = t.indexOf('fn write_on');
  writeFileSync(pf, t.slice(0, ii) + 'fn write_oN' + t.slice(ii + 11));
  const [, rp] = spans(pf);
  ok('XW2 (0)', r0 === 0, 'XW-P (one byte of a scratch copy of x_write1.rs)', rp > 0, `${n0} DIGESTS rows, ${r0} differ; under the plant ${rp} differ`);
  // G-REDUCE
  const st = JSON.parse(wf('fwx', dir, 'gr_s', w0.K, w0.zf, w0.zf, w0.zf, 'Start'));
  const fx = JSON.parse(wf('ffx', dir, 'gr_f', w0.K, w0.zf, w0.zf, 'filled', '0', w0.zf, '1', '-', 'P', '1'));
  const same = ['grid', 'g', 'w', 'wc'].every((q) => st.fnv[q] === fx.fnv[q]);
  const pr = JSON.parse(wf('fwx', dir, 'gr_p', w0.K, w0.zf, w0.zf, w0.zf, 'PReduce'));
  ok('G-REDUCE', same && st.i_w === st.i_s, 'P-REDUCE (handover x = +N_eq(z_s))', pr.fnv.g !== fx.fnv.g, `Start's grid, g, w, wc FNV equal to fill_on filled: ${same}; i_W = i_s ${st.i_w}; under the plant g ${pr.fnv.g} against ${fx.fnv.g}`);
  // G-A2
  const a2 = walkA2('ga2', w0);
  const rec = Number(w0.a2rec), half = 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(rec))) - 7);
  const okA = Math.abs(a2.a - rec) <= half * (1 + 1e-9) && a2.order >= G6.lo && a2.order <= G6.hi && a2.gk;
  const pa = walkA2('ga2p', w0, 'twice');
  ok('G-A2', okA, 'P-A2-FILL (x0 = +N_eq(z_s))', Math.abs(pa.a - rec) > 1e-9, `A2 ${e7(a2.a)} against ${w0.a2rec} within ${half.toExponential(1)}, order ${a2.order.toFixed(4)}; under the plant ${e7(pa.a)}`);
  // G-WRITE
  const gw = gWrite('gw', 'W9', w0);
  const gp = gWrite('gwp', 'PStep', w0);
  const idx = gw.j.idx.map((q) => `k ${q.k}: i ${q.i}, partition_point(z_first sqrt(3k)) ${q.i_pp}, min |n_i - 3k| ${e4(q.min)}`).join('; ');
  ok('G-WRITE', gw.iw === gw.j.i_w && gw.red === 0 && gw.red2 === 0, 'P-W-STEP (thirds at frames 2, 4, 6, builder side)', gp.red > 0 || gp.iw !== gp.j.i_w,
    `i_W host ${gw.iw} builder ${gw.j.i_w}; inside the write ${gw.red} over, worst ${e4(gw.worst)} of the bound (N_c ${gw.Ncw}); past the handover ${gw.red2} over, worst ${e4(gw.worst2)} (N_c ${gw.Nc}); ${idx}; under the plant ${gp.red} points over, i_W builder ${gp.j.i_w}`);
  // G-RICH's plant (the gate is applied to the deciding cells in the read)
  const wc = walkW('grw', w0, 'W9');
  const wp = walkW('grwp', w0, 'W9', { built: '32,64,256', labels: RUNGS });
  const a2p = walkA2('gra2p', w0, 'filled', { built: '32,64,256', labels: RUNGS });
  const rc = ratio(wc, a2), rpl = ratio(wp, a2p);
  // amendment 1: the plant read on the pair by the whole G-RICH rule (tol_R ceiling included)
  const ruleOk = (cw, c2, q) => richOk(cw) && richOk(c2) && q.tolR <= 0.02;
  ok('G-RICH (its plant)', ruleOk(wc, a2, rc), 'P-RICH (a pair built 32, 64, 256, labelled 32, 64, 128; amendment 1)', !ruleOk(wp, a2p, rpl),
    `W9 order ${wc.order.toFixed(4)} e ${e4(wc.err)}; A2 order ${a2.order.toFixed(4)} e ${e4(a2.err)}; tol_R ${e4(rc.tolR)}; under the plant W9 order ${wp.order.toFixed(4)} e ${e4(wp.err)}, A2 order ${a2p.order.toFixed(4)} e ${e4(a2p.err)}, tol_R ${e4(rpl.tolR)}; tol_A ${e4(rc.tolA)}, under the plant ${e4(rpl.tolA)}`);
  // G-K
  const nxt = (h) => { const b = BigInt('0x' + h) + 1n; return b.toString(16).padStart(16, '0'); };
  ok('G-K (every cell walked here)', allGk, "P-K (A's next f64)", nxt(wc.ahex) !== wc.refA, `${cellCount} cells, kernel = referee in every bit on each`);
  // G-REC
  const [nr, br] = recStrings(false), [, bp] = recStrings(true);
  ok('G-REC', br === 0, 'P-REC (0.998394 for 0.998384)', bp > 0, `${nr} strings, ${br} not found; under the plant ${bp}`);
  say(`GATES: ${green ? 'ALL GREEN, every plant convicts' : 'NOT GREEN'}`);
  return green;
}

function read() {
  const w0 = W[0];
  say(`== FILL-WRITE-1 read. kernel.wasm ${kernelSha}; cell a ${w0.a} K ${w0.K} kappa ${w0.kappa} z_first ${w0.zf} n' ${w0.np}; b_A ${B_A}`);
  const a2 = walkA2('r_a2', w0);
  const w9 = walkW('r_w9', w0, 'W9');
  const rr = ratio(w9, a2);
  const readOk = w9.gk && a2.gk && richOk(w9) && richOk(a2) && rr.tolR <= 0.02;
  const bw = lineW(rr.R, rr.tolR, readOk);
  say(`A2 ${e7(a2.a)} (order ${a2.order.toFixed(4)}, e ${e4(a2.err)}); A_W ${e7(w9.a)} (order ${w9.order.toFixed(4)}, e ${e4(w9.err)}), z_s ${w9.z_s_fmt} (index ${w9.i_s}), i_W ${w9.i_w}`);
  say(`R_W ${rr.R.toFixed(7)}, tol_R ${e4(rr.tolR)}, tol_A ${e4(rr.tolA)}; |R_W - 1| + tol_R ${e4(Math.abs(rr.R - 1) + rr.tolR)}; kernel = referee: ${w9.gk && a2.gk}; G-RICH: ${readOk}`);
  say(`BRANCH line W: ${bw}`);
  const dA = rr.R - R_ARITH;
  const ba = !readOk ? 'A-NOT-READ' : Math.abs(dA) <= rr.tolA + B_A ? 'A-AGREES' : 'A-DIFFERS';
  say(`BRANCH line A: ${ba}; R_W - 0.998384 = ${dA.toExponential(4)} against tol_A + b_A = ${e4(rr.tolA + B_A)}`);
  // view P and R-REF's other reference
  const xr = walkW('r_xr', w0, 'W9Xref');
  const a2w = walkW('r_a2w', w0, 'A2W');
  say(`view P (i) write phase alone (handover at x_ref): 1 - A/A2 ${e4(1 - xr.a / a2.a)} against the arithmetic's ${P_WRITE}`);
  say(`view P (ii) handover alone: 1 - A2_W/A2 ${e4(1 - a2w.a / a2.a)} against the arithmetic's ${P_HAND}`);
  const rw2 = ratio(w9, a2w);
  say(`beside R-REF: A2_W ${e7(a2w.a)}; R_W' = A_W / A2_W ${rw2.R.toFixed(7)}, tol_R ${e4(rw2.tolR)}; the branch it would fire: ${lineW(rw2.R, rw2.tolR, readOk)}`);
  for (const p of ['W9s', 'W9l', 'W3']) {
    const c = walkW(`r_${p}`, w0, p);
    const q = ratio(c, a2);
    say(`beside ${p}: R ${q.R.toFixed(7)}, tol_R ${e4(q.tolR)}, tol_A ${e4(q.tolA)}, order ${c.order.toFixed(4)}; the branch it would fire: ${lineW(q.R, q.tolR, c.gk && richOk(c))}`);
  }
  for (const w of W.slice(1)) {
    const b2 = walkA2(`r_a2_${w.a}`, w), c = walkW(`r_w9_${w.a}`, w, 'W9');
    const q = ratio(c, b2);
    say(`beside width ${w.name}: A2 ${e7(b2.a)} (record ${w.a2rec}); R_W ${q.R.toFixed(7)}, tol_R ${e4(q.tolR)}; the branch it would fire: ${lineW(q.R, q.tolR, c.gk && b2.gk && richOk(c) && richOk(b2))}`);
  }
  say(`cells walked: ${cellCount}; kernel = referee in every bit on every cell (G-K): ${allGk}`);
}

if (stage === 'gates') gates();
else if (stage === 'read') read();
else { console.error('fw1: stage gates|read'); process.exit(2); }
writeFileSync(outPath, log.join('\n') + '\n');
