// SPEC_S1X amendment 8, amendment 2: FIRST-HEAT-3's A2 on lane W.
//   LANEW_TARGET=<cargo target dir> node gate_w/fh3_a2.mjs gates <scratch_dir> <out.txt>   XW2 (0) spans, XW2 (b), G-A on the builder, G-A2x, plants
//   LANEW_TARGET=<cargo target dir> node gate_w/fh3_a2.mjs read <scratch_dir> <out.txt>    A2 at both widths: the stake's bar and the A branch
// The kernel's numbers are lanew_run.mjs's; the referee's are lanew_ref's (kernel and platform modes); the tables are wframes'.
import { writeFileSync, readFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cell, walkRoot, unbits, bits, kernelSha, sha256 } from '../lanew_run.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const TGT = process.env.LANEW_TARGET;
if (!TGT) { console.error('fh3_a2: set LANEW_TARGET'); process.exit(2); }
const WFRAMES = join(TGT, 'release/examples/wframes'), REF = join(TGT, 'release/examples/lanew_ref');
const [stage, dir, outPath] = process.argv.slice(2);
mkdirSync(dir, { recursive: true }); mkdirSync(dirname(outPath), { recursive: true });
const log = []; const say = (s) => { console.log(s); log.push(s); };
const REPO = execFileSync('git', ['-C', here, 'rev-parse', '--show-toplevel']).toString().trim();
const FROZEN = join(here, '..', 'frozen');
const K = '2.864', Z0 = '0.01';
const run = (cmd, args) => execFileSync(cmd, args, { maxBuffer: 1 << 26 }).toString();
const wf = (...a) => run(WFRAMES, a);
const ref = (pre, kappa, built, labels, platform) => JSON.parse(run(REF, ['cell', dir, pre, String(kappa), '0.5', built, labels, ...(platform ? ['--platform'] : [])]));
const fmt = (x) => (x < 0 || Object.is(x, -0) ? '' : '+') + x.toExponential(7).replace(/e\+?/, 'e');
const M = { 32: 57600, 64: 115200, 128: 230400 };
const bar3 = 0.5 * (2 * 128 * (2e-15 * M[128]) + 64 * (2e-15 * M[64]));
const cells = run(WFRAMES, ['a2zfirst', 'x']).trim().split('\n').map((l) => JSON.parse(l));
const W = cells.map((c) => ({ a: c.a, kappa: c.kappa, zf: c.z_first, zfs: String(c.z_first), np: c.np }));
// FIRST-HEAT-3 amendment 5: the cell's own length, its row from the cell stage (FH3_CELL = cell_row.json)
const CELLROW = process.env.FH3_CELL ? JSON.parse(readFileSync(process.env.FH3_CELL, 'utf8')) : null;
if (CELLROW) {
  const z = JSON.parse(run(WFRAMES, ['zfirst', String(unbits(CELLROW.a)), String(unbits(CELLROW.m))]));
  W.push({ a: unbits(CELLROW.a), kappa: unbits(CELLROW.kappa), zf: z.z_first, zfs: String(z.z_first), np: z.np, cell: true });
}
const zf353 = W[1].zfs;
// table digests of a prefix's rung files
const dig = (pre, rungs) => rungs.map((n) => sha256(readFileSync(join(dir, `${pre}_t${n}.bin`))).slice(0, 16)).join(',');
const zsOf = (out) => out.trim().split('\n').map((l) => { const m = l.match(/i_s=(\d+) z_s=([0-9a-f]+) z_s_fmt=([0-9.]+)/); return { i_s: +m[1], z_s: unbits(m[2]), z_s_fmt: m[3] }; });

say(`kernel.wasm ${kernelSha}; K = 2.864; rungs 32, 64, 128 (decays 1.0); row 3's bar ${bar3.toExponential(3)}`);
say(`z_first (crate 4 x_heat2::z_first): a = 1 ${W[0].zfs} (n' ${W[0].np}), a = 3.53 ${W[1].zfs} (n' ${W[1].np})`);

function spans(plantFile) {
  let red = 0, n = 0;
  const rows = readFileSync(join(FROZEN, 'baryo_walk1/DIGESTS'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
  for (const row of rows) {
    const [h, l, r, c, sl, ll] = row.split(/\s+/);
    const local = plantFile && l === 'baryo_walk1/src/x_heat2.rs' ? plantFile : join(FROZEN, l);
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
  // XW2 (0): every DIGESTS row, the new x_heat2 rows among them
  const [n0, r0] = spans(null);
  say(`XW2 (0) spans and files: ${n0} DIGESTS rows, ${r0} differing from git show: ${r0 === 0 ? 'GREEN' : 'RED'}`);
  green &&= r0 === 0;
  const pf = join(dir, 'x_heat2_plant.rs');
  const t = readFileSync(join(FROZEN, 'baryo_walk1/src/x_heat2.rs'), 'utf8');
  const i = t.indexOf('Z0.ln()');
  writeFileSync(pf, t.slice(0, i) + 'Z0.LN()'.slice(0, 0) + 'Z0.lN()' + t.slice(i + 7));
  const [, rp] = spans(pf);
  say(`XW2 (0) plant XW-P-A2a (one byte of a scratch copy of x_heat2.rs): ${rp} row(s) differ: ${rp > 0 ? 'convicts' : 'MISSED'}`);
  green &&= rp > 0;
  // tables
  const th = zsOf(wf('a2cell', dir, 'ga2_th', K, zf353, Z0, 'thermal', '32,64,128,256'));
  wf('a2cell', dir, 'ga2_n0', K, zf353, Z0, '0', '32,64,128');
  wf('cell', dir, 'ga_th', K, Z0, 'thermal', '32,64,128');
  const same = [32, 64, 128].map((n) => sha256(readFileSync(join(dir, `ga2_th_t${n}.bin`))) === sha256(readFileSync(join(dir, `ga_th_t${n}.bin`))));
  say(`G-A on the builder: tables at Z0 on the grid extended to z_first(3.53) (start index ${th[0].i_s}, z_s ${th[0].z_s_fmt}); beside: byte-identical to wframes cell's at Z0: ${same.join(', ')}`);
  for (const [k, w] of W.entries()) {
    const recTh = k === 0 ? '+1.1526611e-3' : k === 1 ? '+2.7844839e-3' : null;
    const kc = cell(dir, 'ga2_th', w.kappa);
    const rk = ref('ga2_th', w.kappa, '32,64,128', '32,64,128', false);
    const rp2 = ref('ga2_th', w.kappa, '32,64,128', '32,64,128', true);
    const r1 = JSON.stringify(kc.nets) === JSON.stringify(rk.nets) && kc.a === rk.a;
    say(`G-A builder a = ${w.a} row 1 (kernel against the referee in kernel mode, three nets and A): ${r1 ? 'equal' : 'DIFFER'}; A = ${fmt(unbits(kc.a))} (${kc.a})`);
    const r2 = (recTh === null || rp2.a_fmt === recTh) && rp2.a === rp2.inst_a;
    say(`G-A builder a = ${w.a} row 2 (the referee in platform mode): A_th ${rp2.a_fmt} against the record ${recTh === null ? '(none at this width; the instrument bits only)' : recTh}; its bits ${rp2.a === rp2.inst_a ? 'equal' : 'DIFFER from'} the frozen instrument's: ${r2 ? 'ok' : 'RED'}`);
    const d = Math.abs(unbits(kc.a) - unbits(rp2.a));
    const r3 = d <= bar3;
    say(`G-A builder a = ${w.a} row 3 (kernel against the record within the bar): |A_kernel - A_platform| = ${d.toExponential(3)}, ${(d / bar3).toExponential(3)} of the bar: ${r3 ? 'ok' : 'RED'}`);
    const r4 = rk.order >= 0.98 && rk.order <= 1.05;
    say(`G-A builder a = ${w.a} row 4 (the Richardson order in [0.98, 1.05]): order ${rk.order.toFixed(4)}, e ${rk.err.toExponential(3)}: ${r4 ? 'ok' : 'RED'}`);
    const k0 = cell(dir, 'ga2_n0', w.kappa);
    const d0 = Math.abs(unbits(k0.a) - unbits(rp2.a));
    const p1 = d0 > bar3;
    say(`G-A builder a = ${w.a} plant N_i = 0 at Z0: kernel A ${fmt(unbits(k0.a))}, |A - A_th| ${(d0 / bar3).toExponential(2)} of the bar: ${p1 ? 'convicts' : 'MISSED'}`);
    const r2p = ref('ga2_th', w.kappa, '32,64,256', '32,64,128', false);
    const p2 = r4 && !(r2p.order >= 0.98 && r2p.order <= 1.05);
    say(`G-A builder a = ${w.a} plant built at 32, 64, 256 labelled 32, 64, 128: order ${r2p.order.toFixed(4)}: ${p2 ? 'convicts' : 'MISSED'}`);
    green &&= r1 && r2 && r3 && r4 && p1 && p2;
  }
  // G-A2x
  const gx = JSON.parse(wf('a2grid', zf353, '1'));
  const gxOk = gx.keep && gx.worst <= 1e-8 && gx.reach;
  say(`G-A2x extension to z_first(3.53) = ${zf353}: ${gx.prepended} points below Z0, lowest ${gx.lowest}; record points kept bit for bit: ${gx.keep}; worst step deviation ${gx.worst.toExponential(3)} (<= 1e-8); reaches below: ${gx.reach}: ${gxOk ? 'ok' : 'RED'}`);
  const gp = JSON.parse(wf('a2grid', zf353, '2'));
  const gpc = !(gp.keep && gp.worst <= 1e-8 && gp.reach);
  say(`G-A2x plant (twice the step): worst step deviation ${gp.worst.toExponential(3)}: ${gpc ? 'convicts' : 'MISSED'}`);
  green &&= gxOk && gpc;
  for (const w of W.filter((x) => x.cell)) {
    if (w.zf < 0.01) {
      const gc = JSON.parse(wf('a2grid', w.zfs, '1'));
      const gcOk = gc.keep && gc.worst <= 1e-8 && gc.reach;
      say(`G-A2x at the cell's length, z_first ${w.zfs}: ${gc.prepended} points below Z0; kept ${gc.keep}; worst ${gc.worst.toExponential(3)}; reaches ${gc.reach}: ${gcOk ? 'ok' : 'RED'}`);
      green &&= gcOk;
    } else say(`G-A2x at the cell's length: z_first ${w.zfs} >= Z0, the record's grid unextended: not applicable`);
  }
  // XW2 (b): the referee in platform mode reprints RUN_a2.txt's A2 figures
  const rec = readFileSync(join(REPO, 'conformance/omega/first_heat2/RUN_a2.txt'), 'utf8');
  let xb = true;
  for (const [k, w] of W.slice(0, 2).entries()) {
    const pre = `a2b_${k}`;
    const zs = zsOf(wf('a2cell', dir, pre, K, w.zfs, w.zfs, 'thermal', '32,64,128'));
    const p0 = ref('ga2_th', w.kappa, '32,64,128', '32,64,128', true);
    const ps = ref(pre, w.kappa, '32,64,128', '32,64,128', true);
    const dev = Math.abs(unbits(ps.a) / unbits(p0.a) - 1);
    const fig = [p0.a_fmt, p0.order.toFixed(4), p0.err.toExponential(3), ps.a_fmt, zs[0].z_s_fmt, ps.order.toFixed(4), ps.err.toExponential(3), dev.toExponential(4), ps.err.toExponential(4), p0.err.toExponential(4), (ps.err + p0.err).toExponential(4)];
    const want = [
      rec.match(new RegExp(`A\\(Z0\\), the record's thermal start: (\\S+) \\(printed [^)]*\\); order (\\S+), e (\\S+) `, 'g'))[k].match(/start: (\S+) .*order (\S+), e (\S+) /).slice(1),
      rec.match(/A\(z_s\), N_i = [^,]*, z_s = (\S+) \(.*\): (\S+); order (\S+), e (\S+) /g)[k].match(/z_s = (\S+) \(.*\): (\S+); order (\S+), e (\S+) /).slice(1),
      rec.match(/item 2: \|A\(z_s\)\/A\(Z0\) - 1\| = (\S+)  vs  e\(A\(z_s\)\) \+ e\(A\(Z0\)\) = (\S+) \+ (\S+) = (\S+):/g)[k].match(/= (\S+)  vs .* = (\S+) \+ (\S+) = (\S+):/).slice(1),
    ];
    const recFig = [want[0][0], want[0][1], want[0][2], want[1][1], want[1][0], want[1][2], want[1][3], want[2][0], want[2][1], want[2][2], want[2][3]];
    const eq = fig.every((f, j) => f === recFig[j]);
    const instEq = p0.a === p0.inst_a && ps.a === ps.inst_a;
    say(`XW2 (b) A2 row a = ${w.a}: reprint ${fig.join(' ')} against the record ${recFig.join(' ')}: ${eq ? 'equal' : 'DIFFERS'}; instrument bits ${instEq ? 'equal' : 'DIFFER'}`);
    xb &&= eq && instEq;
  }
  say(`XW2 (b) A2 row: ${xb ? 'GREEN' : 'RED'}`);
  green &&= xb;
  say(green ? 'A2 GATES GREEN' : 'A2 GATES RED');
  return green;
}

function read() {
  const B = { 1: 'B-HOT-QUIET', 3.53: 'B-OVERFULL' }; // FIRST_HEAT3_B3_RESULTS.md (607533d3)
  say(`B as read (FIRST_HEAT3_B3_RESULTS.md, 607533d3): a = 1 ${B[1]}, a = 3.53 ${B[3.53]}`);
  if (CELLROW) {
    const lines = readFileSync(process.env.FH3_BCELL, 'utf8').split('\n');
    const ln = lines.find((l) => l.startsWith(`READ a=${W[2].a} `));
    B[W[2].a] = ln.match(/BRANCH (\S+)/)[1];
    say(`B at the cell's length (${process.env.FH3_BCELL.split('/').slice(-2).join('/')}): a = ${W[2].a} ${B[W[2].a]}`);
  }
  wf('a2cell', dir, 'r_z0', K, zf353, Z0, 'thermal', '32,64,128');
  for (const [k, w] of W.entries()) {
    const pre = `r_a2_${k}`;
    const zs = zsOf(wf('a2cell', dir, pre, K, w.zfs, w.zfs, 'thermal', '32,64,128'));
    const k0 = cell(dir, 'r_z0', w.kappa), ks = cell(dir, pre, w.kappa);
    const r0 = ref('r_z0', w.kappa, '32,64,128', '32,64,128', false), rs = ref(pre, w.kappa, '32,64,128', '32,64,128', false);
    const bitEq = JSON.stringify(k0.nets) === JSON.stringify(r0.nets) && k0.a === r0.a && JSON.stringify(ks.nets) === JSON.stringify(rs.nets) && ks.a === rs.a;
    const a0 = unbits(k0.a), as = unbits(ks.a);
    const dev = Math.abs(as / a0 - 1), bar = rs.err + r0.err;
    const rich = [r0, rs].every((r) => r.order >= 0.98 && r.order <= 1.05 && r.err <= 0.01);
    const holds = dev <= bar;
    say(`A2 a = ${w.a}, kappa = ${w.kappa}: z_first ${w.zfs}, z_s ${zs[0].z_s_fmt} (grid index ${zs[0].i_s}); tables ${dig(pre, [32, 64, 128])}`);
    say(`  kernel A(Z0) ${fmt(a0)} (order ${r0.order.toFixed(4)}, e ${r0.err.toExponential(4)}); kernel A(z_s) ${fmt(as)} (order ${rs.order.toFixed(4)}, e ${rs.err.toExponential(4)}); kernel = referee in kernel mode, nets and A: ${bitEq}`);
    say(`  |A(z_s)/A(Z0) - 1| = ${dev.toExponential(4)}  vs  e(A(z_s)) + e(A(Z0)) = ${bar.toExponential(4)}: ${holds ? 'HOLDS' : 'FAILS'}; Richardson rule at both starts: ${rich}`);
    const br = !bitEq || !rich ? 'A-NOT-READ' : !holds ? 'A-DIFFERS' : B[w.a] === 'B-OVERFULL' ? 'A-OVERFULL' : ['B-ACCEL', 'B-NOT-READ', 'B-NO-ROW'].includes(B[w.a]) ? 'A-ACCEL' : B[w.a] === 'B-HOT-LOUD' ? 'A-LOUD' : 'A-HOT-OWED';
    say(`  BRANCH (a = ${w.a}): ${br}`);
  }
}

function cellStage() {
  // G-CELL (amendment 5): CELL-WIDTH-1's fixed point on lane W at the cell's length; its reprint at 1 and 3.53; the plant
  const A = (4 * Math.sqrt(Math.LN2)) / 3;
  say(`a = (4 sqrt(LN_2)) / 3 = ${A} (bits ${bits(A)})`);
  const kw = run(WFRAMES, ['kwash', 'x']).trim();
  wf('ladder', dir, 'cw', kw, '32,64,128');
  const h = 1.66 * Math.sqrt(228.75);
  const rd = { c: 4.83e-3, y: 0.535, h, d: 8.92e-3, eta: 6.1e-10 };
  const refRoot = (scale, platform) => JSON.parse(run(REF, ['root', dir, 'cw', ...[rd.c, rd.y, rd.h, rd.d, rd.eta, scale].map(String), '1', '1e10', '1400', ...(platform ? ['--platform'] : [])]));
  say(`K = washout_k(2.24, 228.75, 0.9996, 2, 174) = ${kw}; tables cw at rungs 32, 64, 128; grid geomspace(1e-8, 2, 150); scan (1, 1e10, 1400)`);
  const kr = walkRoot(dir, 'cw', { ...rd, scale: A, scan: [1.0, 1.0e10, 1400] });
  const rr = refRoot(A, false);
  const last = (roots) => roots[roots.length - 1];
  const i1 = kr.refused === null && kr.nroots === rr.nroots && JSON.stringify(kr.roots) === JSON.stringify(rr.roots);
  const [n, kap, , nd] = last(kr.roots).map(unbits);
  const resid = Math.abs(nd / n - 1);
  say(`G-CELL (i) a = ${A}: kernel ${kr.nroots} roots, the largest n' = ${n.toExponential(6)}, kappa = ${kap.toExponential(6)}; referee in kernel mode ${rr.nroots} roots; every root's bits equal: ${i1}`);
  say(`G-CELL (iii) direct check |n_direct / n' - 1| = ${resid.toExponential(3)} (<= 1e-5): ${resid <= 1e-5 ? 'ok' : 'RED'}`);
  let ok = i1 && resid <= 1e-5;
  const ex = (x, s) => x.toExponential(s - 1).replace('e+', 'e');
  for (const [aw, wn, wk, sg] of [[1.0, '1.68561e4', '3.582e-2', 4], [3.53, '1.43741e5', '1.0460e-1', 5]]) {
    const pr = refRoot(aw, true);
    const [pn, pk] = last(pr.roots).map(unbits);
    const g = ex(pn, 6) === wn && ex(pk, sg) === wk;
    say(`G-CELL (ii) platform reprint a = ${aw}: n' ${ex(pn, 6)} kappa ${ex(pk, sg)} against CELL_WIDTH1 ${wn} / ${wk}: ${g ? 'ok' : 'RED'}`);
    ok &&= g;
  }
  const pp = refRoot(1.0, true);
  const [ppn] = last(pp.roots).map(unbits);
  const pc = ex(ppn, 6) !== '1.43741e5';
  say(`G-CELL plant (scale = 1 at a = 3.53): n' ${ex(ppn, 6)} against 1.43741e5: ${pc ? 'convicts' : 'MISSED'}`);
  ok &&= pc;
  const M = 1.220890e19 / Math.sqrt((1.66 * Math.sqrt(228.75)) * n);
  const z = JSON.parse(run(WFRAMES, ['zfirst', String(A), String(M)]));
  const z2 = Math.sqrt((2 * A) / n);
  say(`the cell's row: n' ${n} (${bits(n)}), kappa ${kap} (${bits(kap)}), M = T* = ${ex(M, 5)} GeV (${bits(M)}); z_first ${z.z_first} by z_first_pub (n' ${z.np}), ${z2} by sqrt(2a/n'): agree at 6 figures: ${ex(z.z_first, 6) === ex(z2, 6)}`);
  say(ok ? 'G-CELL GREEN' : 'G-CELL RED');
  writeFileSync(join(dirname(outPath), 'cell_row.json'), JSON.stringify({ a: bits(A), np: bits(n), kappa: bits(kap), m: bits(M), a_dec: A, np_dec: n, kappa_dec: kap, m_dec: M, z_first: z.z_first }) + '\n');
  return ok;
}

let ok = true;
if (stage === 'cell') ok = cellStage();
else if (stage === 'gates') ok = gates();
else if (stage === 'read') read();
else { console.error('usage: fh3_a2.mjs gates|read <scratch_dir> <out.txt>'); process.exit(2); }
writeFileSync(outPath, log.join('\n') + '\n');
process.exit(ok ? 0 : 1);
