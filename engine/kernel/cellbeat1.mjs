// CELL-BEAT-1's driver on the CELL tier (conformance/unify/CELL_BEAT1_STAKE.md; kernel/SPEC_CELL.md).
//   node cellbeat1.mjs sum <label> <axis> <g> <lfac> <lcap> <dir>     row sums, one line a row, resumable
//   node cellbeat1.mjs gates <dir>                                    gates G2 to G5 and plants P2 to P5
//   node cellbeat1.mjs read <dir> [--plant p6|p7|p8]                  gates G6 and G7, then the lines
// Labels: F the frame; B<t> the beat read from sub-step start t; P2 the frame with one outer half-step
// reversed; P7 the frame taken three times with the axes not cycled.
import { readFileSync, appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const k = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(join(here, 'kernel_cell.wasm'))), {}).exports;
const dv = new DataView(k.mem.buffer);
const PROG = 0x100, NH = 0x400, NT = 0x20000;
const TWO_PI = 6.283185307179586, PI = 3.141592653589793;

const frame = (a, b, c) => [[a, 0.5], [b, 0.5], [c, 1.0], [b, 0.5], [a, 0.5]];
const beat0 = () => [...frame(0, 1, 2), ...frame(1, 2, 0), ...frame(2, 0, 1)];
function program(label) {
  if (label === 'F') return frame(0, 1, 2);
  if (label === 'P2') { const p = frame(0, 1, 2); p[4] = [0, -0.5]; return p; }
  if (label === 'P7') return [...frame(0, 1, 2), ...frame(0, 1, 2), ...frame(0, 1, 2)];
  if (label === 'P4') return [...frame(0, 1, 2), ...frame(0, 1, 2), ...frame(2, 0, 1)];
  if (/^B\d+$/.test(label)) { const p = beat0(); const t = Number(label.slice(1)) % 15; return [...p.slice(t), ...p.slice(0, t)]; }
  throw new Error(`unknown label ${label}`);
}
function setProg(p) {
  p.forEach(([ax, w], i) => { dv.setInt32(PROG + 16 * i, ax, true); dv.setFloat64(PROG + 16 * i + 8, w, true); });
  return p.length;
}
const bits = (x) => { const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, x); return b.getBigUint64(0).toString(16).padStart(16, '0'); };
const fromBits = (h) => { const b = new DataView(new ArrayBuffer(8)); b.setBigUint64(0, BigInt('0x' + h)); return b.getFloat64(0); };
const sumFile = (dir, label, axis, g, lfac, lcap) => join(dir, `sum_${label}_a${axis}_g${g}_f${lfac}_c${lcap}.jsonl`);

function loadSum(dir, label, axis, g, lfac, lcap) {
  const f = sumFile(dir, label, axis, g, lfac, lcap);
  if (!existsSync(f)) return null;
  const rows = new Map();
  for (const line of readFileSync(f, 'utf8').split('\n')) if (line.trim()) { const r = JSON.parse(line); rows.set(r.i, fromBits(r.bits)); }
  if (rows.size !== g) return null;
  let s = 0;
  for (let i = 0; i < g; i++) s += rows.get(i);
  return s / (g * g);
}

const mode = process.argv[2];

if (mode === 'sum') {
  const [label, axisS, gS, lfacS, lcapS, dir] = process.argv.slice(3);
  const [axis, g, lfac, lcap] = [Number(axisS), Number(gS), Number(lfacS), Number(lcapS)];
  mkdirSync(dir, { recursive: true });
  const f = sumFile(dir, label, axis, g, lfac, lcap);
  const have = new Set();
  if (existsSync(f)) for (const line of readFileSync(f, 'utf8').split('\n')) if (line.trim()) have.add(JSON.parse(line).i);
  const n = setProg(program(label));
  const t0 = Date.now();
  for (let i = 0; i < g; i++) {
    if (have.has(i)) continue;
    const t = Date.now();
    const s = k.cell_rows(n, axis, g, lfac, lcap, i, i + 1);
    appendFileSync(f, JSON.stringify({ label, axis, g, lfac, lcap, i, bits: bits(s), secs: (Date.now() - t) / 1000 }) + '\n');
  }
  console.log(`DONE sum ${label} axis ${axis} g ${g} lfac ${lfac} lcap ${lcap}: ${g - have.size} rows in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
} else if (mode === 'gates') {
  const dir = process.argv[3];
  let red = 0;
  const say = (ok, text) => { if (!ok) red++; console.log(`${ok ? 'PASS' : 'FAIL'} ${text}`); };
  const caught = (ok, text) => { if (!ok) red++; console.log(`${ok ? 'CAUGHT' : 'NOT CAUGHT'} ${text}`); };

  // G2: CELL1 again, on the frame
  const cell1 = [0.193870, 0.388739, 0.720300];
  const kf = [0, 1, 2].map((a) => loadSum(dir, 'F', a, 256, 16, 96));
  if (kf.some((v) => v === null)) say(false, 'G2: the frame\'s sums at g 256 are not complete');
  else {
    const d = kf.map((v, a) => Math.abs(v - cell1[a]));
    say(Math.max(...d) <= 2e-5, `G2 CELL1 again: ${kf.map((v) => v.toFixed(6)).join(', ')} against ${cell1.join(', ')}; largest difference ${Math.max(...d).toExponential(2)} (bar 2e-5)`);
  }
  // P2: the frame with one outer half-step reversed, mean of the three axes against the frame's at g 64
  const f64 = [0, 1, 2].map((a) => loadSum(dir, 'F', a, 64, 16, 96));
  const p64 = [0, 1, 2].map((a) => loadSum(dir, 'P2', a, 64, 16, 96));
  if ([...f64, ...p64].some((v) => v === null)) caught(false, 'P2: sums at g 64 are not complete');
  else {
    const mf = (f64[0] + f64[1] + f64[2]) / 3, mp = (p64[0] + p64[1] + p64[2]) / 3;
    caught(Math.abs(mp - mf) > 0.01 * mf, `P2 one outer half-step reversed: mean ${mp.toFixed(6)} against the frame's ${mf.toFixed(6)}, ${(100 * (mp - mf) / mf).toFixed(1)} % (G2 fails beyond 1 %)`);
  }

  // G3: the chains, on the tier, from host tables written with the kernel's own sine and cosine
  const segOf = (kind, L) => {
    let m = 128; while (m < 16 * L) m *= 2;
    for (let j = 0; j < m; j++) {
      const q = (TWO_PI * j) / m - PI;
      const c = k.cell_cos(q), s = k.cell_sin(q);
      let n;
      if (kind === 'crit') n = [0, 0, c > 0 ? -1 : 1];
      else if (kind === 'crit2') n = [0, 0, k.cell_cos(2 * q) > 0 ? -1 : 1];
      else if (kind === 'dimer') n = [c, s, 0];
      else n = [1, 0, 0];
      for (let i = 0; i < 3; i++) dv.setFloat64(NT + 24 * j + 8 * i, n[i], true);
    }
    return k.cell_seg(L, m);
  };
  const third = Math.log(2) / 3;
  for (const L of [24, 48, 96]) {
    // the table holds the critical chain beside its complement: twice the chain's entropy
    const d = (segOf('crit', 2 * L) - segOf('crit', L)) / 2;
    say(Math.abs(d - third) <= 1e-2, `G3 critical chain L ${L}: S(2L) - S(L) = ${d.toFixed(6)} against (1/3) ln 2 = ${third.toFixed(6)} (bar 1e-2)`);
    const d2 = (segOf('crit2', 2 * L) - segOf('crit2', L)) / 2;
    caught(Math.abs(d2 - third) > 1e-2 && Math.abs(d2 - 2 * third) <= 2e-2, `P3 the band doubled L ${L}: ${d2.toFixed(6)}, (2/3) ln 2 = ${(2 * third).toFixed(6)}`);
  }
  const dim = segOf('dimer', 9) / 2, ins = segOf('inside', 9) / 2;
  say(Math.abs(dim - Math.log(2)) <= 1e-10 && Math.abs(ins) <= 1e-10, `G3 dimer: cut ${dim.toFixed(12)} against ln 2, inside ${ins.toExponential(2)} (bar 1e-10)`);

  // G4: the beat is three frames
  let seed = 1n;
  const unit = () => {
    seed = (seed + 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn;
    let z = seed;
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & 0xffffffffffffffffn;
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & 0xffffffffffffffffn;
    z ^= z >> 31n;
    return Number(z >> 11n) / 9007199254740992;
  };
  const quat = (p, q) => { const n = setProg(p); k.cell_size(n, q[0], q[1], q[2]); return [0, 1, 2, 3].map((i) => dv.getFloat64(NH + 8 * i, true)); };
  const qmul = (a, b) => [
    a[0] * b[0] - (a[1] * b[1] + a[2] * b[2] + a[3] * b[3]),
    a[0] * b[1] + b[0] * a[1] + (a[2] * b[3] - a[3] * b[2]),
    a[0] * b[2] + b[0] * a[2] + (a[3] * b[1] - a[1] * b[3]),
    a[0] * b[3] + b[0] * a[3] + (a[1] * b[2] - a[2] * b[1]),
  ];
  const g4 = (beatLabel) => {
    let worst = 0;
    for (let i = 0; i < 200; i++) {
      const q = [unit() * TWO_PI, unit() * TWO_PI, unit() * TWO_PI];
      const f1 = quat(frame(0, 1, 2), q), f2 = quat(frame(1, 2, 0), q), f3 = quat(frame(2, 0, 1), q);
      const cosprod = Math.cos(q[0]) * Math.cos(q[1]) * Math.cos(q[2]);
      for (const f of [f1, f2, f3]) worst = Math.max(worst, Math.abs(f[0] - cosprod));
      const want = qmul(f3, qmul(f2, f1));
      const got = quat(program(beatLabel), q);
      for (let j = 0; j < 4; j++) worst = Math.max(worst, Math.abs(got[j] - want[j]));
      worst = Math.max(worst, Math.abs(got[0] * got[0] + got[1] * got[1] + got[2] * got[2] + got[3] * got[3] - 1));
    }
    return worst;
  };
  const w4 = g4('B0');
  say(w4 <= 1e-12, `G4 the beat is three frames, 200 points: largest difference ${w4.toExponential(2)} (bar 1e-12)`);
  seed = 1n;
  const w4p = g4('P4');
  caught(w4p > 1e-12, `P4 the second frame's directions not turned: largest difference ${w4p.toExponential(2)}`);

  // the screw, pointwise: axis a of the beat from its start is axis a + 1 of the beat from its next frame's start
  let ws = 0, wsp = 0;
  for (let i = 0; i < 48; i++) {
    const a = i % 3, qb = unit() * TWO_PI, qc = unit() * TWO_PI;
    // the two transverse axes of axis a, in rising order, go to those of axis a + 1 turned one place
    const [tb, tc] = a === 2 ? [qb, qc] : [qc, qb];
    const s0 = k.cell_scut(setProg(program('B0')), a, qb, qc, 16, 24);
    const s1 = k.cell_scut(setProg(program('B5')), (a + 1) % 3, tb, tc, 16, 24);
    const sp = k.cell_scut(setProg(program('P7')), (a + 1) % 3, tb, tc, 16, 24);
    ws = Math.max(ws, Math.abs(s0 - s1));
    wsp = Math.max(wsp, Math.abs(s0 - sp));
  }
  say(ws <= 1e-9, `G7 pointwise, the screw on 48 chains at lcap 24: largest difference ${ws.toExponential(2)} (bar 1e-9)`);
  caught(wsp > 1e-9, `P7 pointwise, the axes not cycled: largest difference ${wsp.toExponential(2)}`);

  // G5: the cones, from the referee's search, against the record's 36 points (BEAT_CYCLE1_RUN.txt)
  const recordNodes = () => {
    const lines = readFileSync(join(here, '../../conformance/omega/BEAT_CYCLE1_RUN.txt'), 'utf8').split('\n');
    const at = lines.findIndex((l) => l.startsWith('=== beat P'));
    const pts = [];
    for (let i = at + 1; i < lines.length && pts.length < 36; i++) {
      const m = /k\/pi = \(([^)]+)\)/.exec(lines[i]);
      if (m) pts.push(m[1].split(',').map(Number)); else if (lines[i].startsWith('===')) break;
    }
    return pts;
  };
  const sameSet = (file) => {
    const mine = readFileSync(file, 'utf8').split('\n').slice(1).filter((l) => l.trim()).map((l) => l.trim().split(/\s+/).map(Number));
    const rec = recordNodes();
    const close = (x, y) => { const d = Math.abs(x - y); return d < 1e-5 || Math.abs(d - 2) < 1e-5; };
    const inList = (p, list) => list.some((q) => q.every((x, i) => close(x, p[i])));
    return { rec: rec.length, missing: rec.filter((p) => !inList(p, mine)).length, extra: mine.filter((p) => !inList(p, rec)).length };
  };
  const orbits = (file) => {
    if (!existsSync(file)) return null;
    const lines = readFileSync(file, 'utf8').split('\n');
    const head = /nodes (\d+) simple (\d+)/.exec(lines[0]);
    const pts = lines.slice(1).filter((l) => l.trim()).map((l) => l.trim().split(/\s+/).map(Number));
    const near = (x, y) => Math.abs(x - y) < 1e-5;
    const isIn = (x, set) => set.some((y) => near(x, y));
    let corners = 0, axes = 0, half = 0, off = 0, other = 0;
    for (const p of pts) {
      if (p.every((x) => isIn(x, [0, 1]))) corners++;
      else if (p.filter((x) => near(x, 0)).length === 2 && p.some((x) => isIn(x, [1 / 3, 2 / 3, 4 / 3, 5 / 3]))) axes++;
      else if (p.every((x) => isIn(x, [0.5, 1.5]))) half++;
      else if (p.every((x) => isIn(x, [0.212071, 1.787929, 0.787929, 1.212071]))) off++;
      else other++;
    }
    return { n: Number(head[1]), simple: Number(head[2]), corners, axes, half, off, other };
  };
  const nf = orbits(join(dir, 'nodes_F.txt')), nb = orbits(join(dir, 'nodes_B.txt')), np = orbits(join(dir, 'nodes_B_p5.txt'));
  if (!nf || !nb) say(false, 'G5: the referee\'s node lists are not in the directory');
  else {
    const ss = sameSet(join(dir, 'nodes_B.txt'));
    say(nf.n === 8 && nf.simple === 8 && nb.n === 36 && nb.simple === 36 && ss.rec === 36 && ss.missing === 0 && ss.extra === 0,
      `G5 the cones: frame ${nf.n} (simple ${nf.simple}); beat ${nb.n} (simple ${nb.simple}): corners ${nb.corners}, on the axes ${nb.axes}, half corners ${nb.half}, off-axis ${nb.off}; against the record's ${ss.rec} points: ${ss.missing} missing, ${ss.extra} extra`);
  }
  if (!np) caught(false, 'P5: the planted search\'s list is not in the directory');
  else caught(np.n !== 36, `P5 the search with its tolerance at 1e-2: ${np.n} nodes`);
  console.log(red === 0 ? 'GATES GREEN (G2 to G5, G7 pointwise; plants P2 to P5, P7 pointwise)' : `GATES RED: ${red}`);
  process.exit(red === 0 ? 0 : 1);
} else if (mode === 'read') {
  const dir = process.argv[3];
  const plant = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : null;
  const need = (label, a, g, lfac, lcap) => {
    const v = loadSum(dir, label, a, g, lfac, lcap);
    if (v === null) { console.log(`A0 B0 C0 D0 E0: the sum ${label} axis ${a} g ${g} lfac ${lfac} lcap ${lcap} is not complete; no line is read`); process.exit(2); }
    return v;
  };
  const starts = ['B0', 'B5', 'B10'];
  const kk = {};
  for (const g of [64, 128, 256]) for (const s of starts) for (const a of [0, 1, 2]) kk[`${s}:${a}:${g}`] = need(s, a, g, 16, 96);
  const cap = {};
  for (const c of [48, 96, 192]) for (const a of [0, 1, 2]) cap[`${a}:${c}`] = need('B0', a, 64, 16, plant === 'p6' && c === 48 ? 12 : c);
  const fac = [0, 1, 2].map((a) => need('B0', a, 64, 32, 192));
  if (plant === 'p7') for (const g of [64, 128, 256]) for (const a of [0, 1, 2]) kk[`B5:${a}:${g}`] = need('P7', a, 64, 16, 96);

  // G6: convergence; p is the largest last relative difference
  let red = 0, p = 0, worstStep = 0;
  for (const s of starts) for (const a of [0, 1, 2]) {
    const [v64, v128, v256] = [64, 128, 256].map((g) => kk[`${s}:${a}:${g}`]);
    worstStep = Math.max(worstStep, Math.abs(v128 - v64) / v64, Math.abs(v256 - v128) / v128);
    p = Math.max(p, Math.abs(v256 - v128) / v128);
  }
  for (const a of [0, 1, 2]) {
    worstStep = Math.max(worstStep, Math.abs(cap[`${a}:96`] - cap[`${a}:48`]) / cap[`${a}:48`], Math.abs(cap[`${a}:192`] - cap[`${a}:96`]) / cap[`${a}:96`]);
    p = Math.max(p, Math.abs(cap[`${a}:192`] - cap[`${a}:96`]) / cap[`${a}:96`]);
    worstStep = Math.max(worstStep, Math.abs(fac[a] - cap[`${a}:192`]) / cap[`${a}:192`]);
    p = Math.max(p, Math.abs(fac[a] - cap[`${a}:192`]) / cap[`${a}:192`]);
  }
  // the chain's length again at g 128, on the axis whose step from 96 to 192 was largest at g 64
  let amax = 0;
  for (const a of [1, 2]) if (Math.abs(cap[`${a}:192`] - cap[`${a}:96`]) / cap[`${a}:96`] > Math.abs(cap[`${amax}:192`] - cap[`${amax}:96`]) / cap[`${amax}:96`]) amax = a;
  const c128 = need('B0', amax, 128, 16, 192);
  const s128 = Math.abs(c128 - kk[`B0:${amax}:128`]) / kk[`B0:${amax}:128`];
  worstStep = Math.max(worstStep, s128);
  p = Math.max(p, s128);
  console.log(`G6 steps: lcap 96 to 192 at g 64: ${[0, 1, 2].map((a) => (Math.abs(cap[`${a}:192`] - cap[`${a}:96`]) / cap[`${a}:96`]).toExponential(2)).join(', ')}; at g 128 on axis ${amax}: ${s128.toExponential(2)}; lfac 16 to 32: ${[0, 1, 2].map((a) => (Math.abs(fac[a] - cap[`${a}:192`]) / cap[`${a}:192`]).toExponential(2)).join(', ')}`);
  const g6 = worstStep <= 1e-3;
  if (!g6) red++;
  console.log(`${g6 ? 'PASS' : 'FAIL'} G6 convergence: largest step ${worstStep.toExponential(2)} (bar 1e-3); stated precision p = ${p.toExponential(2)}`);

  const v = (s, a) => kk[`${s}:${a}:256`];
  const kB = (v('B0', 0) + v('B0', 1) + v('B0', 2)) / 3;
  // G7: the screw
  let w7 = 0;
  for (const g of [64, 128, 256]) for (const a of [0, 1, 2]) {
    const x = (s) => kk[`${s}:${a}:${g}`], y = (s) => kk[`${s}:${(a + 1) % 3}:${g}`];
    w7 = Math.max(w7, Math.abs(x('B0') - y('B5')), Math.abs(x('B5') - y('B10')), Math.abs(x('B10') - y('B0')));
  }
  const g7 = w7 <= 1e-9 * kB;
  if (!g7) red++;
  console.log(`${g7 ? 'PASS' : 'FAIL'} G7 the screw: largest difference ${w7.toExponential(2)} (bar 1e-9 k_B = ${(1e-9 * kB).toExponential(2)}; three links, three grids)`);

  console.log('the nine values (nats for each boundary cell), g 256, lfac 16, lcap 96:');
  for (const s of starts) console.log(`  ${s}: ${[0, 1, 2].map((a) => v(s, a).toFixed(6)).join('  ')}   mean ${(([0, 1, 2].reduce((t, a) => t + v(s, a), 0)) / 3).toFixed(6)}`);
  if (red) { console.log(`A0 B0 C0 D0 E0: a gate is red; no line is read. Trend: largest step ${worstStep.toExponential(2)}`); process.exit(1); }

  const NB = Number(/nodes (\d+)/.exec(readFileSync(join(dir, 'nodes_B.txt'), 'utf8'))[1]);
  const tol = Math.max(1e-3, 2 * p);
  // P8: one orbit of the screw scaled, after G6 and G7
  if (plant === 'p8') for (const g of [64, 128, 256]) { kk[`B0:0:${g}`] *= 1 + 10 * tol; kk[`B5:1:${g}`] *= 1 + 10 * tol; kk[`B10:2:${g}`] *= 1 + 10 * tol; }
  const wB = kB / NB;
  // line A
  let spread = 0;
  for (const s of starts) spread = Math.max(spread, Math.max(...[0, 1, 2].map((a) => v(s, a))) - Math.min(...[0, 1, 2].map((a) => v(s, a))));
  console.log(`line A: ${spread <= tol * kB ? 'A1 ALIKE' : 'A2 NOT ALIKE'}: largest spread across the axes at one start ${spread.toExponential(3)} against ${(tol * kB).toExponential(3)}`);
  const cellOf = (kv) => 2 * Math.sqrt(kv) / 3;
  const three = (x, target) => (Math.abs(x - target) <= target * tol ? 1 : x > target ? 2 : 3);
  const names = { 1: 'ONE', 2: 'WIDER', 3: 'NARROWER' };
  // line B
  const kW = 48 * wB, b = three(kW, 9 / 4);
  console.log(`line B: B${b} ${names[b]}: k_B = ${kB.toFixed(6)}, N_B = ${NB}, w_B = ${wB.toFixed(6)} (3/64 = 0.046875), k_W = ${kW.toFixed(6)} against 9/4, cell ${cellOf(kW).toFixed(4)} Planck lengths`);
  // line C
  const wS = 0.30 / (4 * PI);
  const klo = 45 * wB + 4 * (0.75 * wS) + 24 * 0.005, khi = 48 * wB + 4 * (1.25 * wS) + 24 * 0.03;
  const c = cellOf(klo) <= 1 && 1 <= cellOf(khi) ? 1 : 1 < cellOf(klo) ? 2 : 3;
  console.log(`line C: C${c}: k_lo = ${klo.toFixed(4)}, k_hi = ${khi.toFixed(4)}, cell ${cellOf(klo).toFixed(4)} to ${cellOf(khi).toFixed(4)} Planck lengths`);
  // line D
  const d = three(3 * kB, 1 / 4);
  console.log(`line D: D${d} ${names[d]}: 3 k_B = ${(3 * kB).toFixed(6)} against 1/4, fine cell ${(2 * Math.sqrt(3 * kB)).toFixed(4)} Planck lengths`);
  // line E
  const e = three(kB, 9 / 4);
  console.log(`line E: E${e} ${names[e]}: k_B = ${kB.toFixed(6)} against 9/4, cell ${cellOf(kB).toFixed(4)} Planck lengths`);
  // the frame beside it, and the other sub-step starts
  const kf = [0, 1, 2].map((a) => loadSum(dir, 'F', a, 256, 16, 96));
  if (kf.every((x) => x !== null)) console.log(`the frame: ${kf.map((x) => x.toFixed(6)).join('  ')}   mean ${((kf[0] + kf[1] + kf[2]) / 3).toFixed(6)}, a cone's share ${((kf[0] + kf[1] + kf[2]) / 24).toFixed(6)}`);
  console.log('the beat from each sub-step start, g 64, lfac 16, lcap 96:');
  for (let t = 0; t < 15; t++) {
    const vals = [0, 1, 2].map((a) => loadSum(dir, `B${t}`, a, 64, 16, 96));
    if (vals.every((x) => x !== null)) console.log(`  start ${t}: ${vals.map((x) => x.toFixed(6)).join('  ')}   mean ${((vals[0] + vals[1] + vals[2]) / 3).toFixed(6)}`);
  }
} else {
  console.log('usage: cellbeat1.mjs sum|gates|read ...');
  process.exit(2);
}
