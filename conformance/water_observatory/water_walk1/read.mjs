// read.mjs -- WATER-WALK-1's reads (WATER_WALK1_PREREG.md section 5), taken only when every gate of section 6 is GREEN
// with its plant convicted (gates/gates.tsv). Each line's quantity, the region it lands in, its plant's landing, and the
// answer its rule fires, mechanically; nothing more. Records under conformance/water_observatory/water_walk1/reads/,
// every number at 17 significant digits.
//
// The runs (section 5, "The estimator and the runs"): one beat from each start on the reduced boxes on tier W0's kernel,
// every run twice, the second in reversed site order, bytes compared; the transfer H(k) by compensated Fourier sums, its
// eigenvalues by shifted QR (ww_estimator.mjs). Line E: the walled column for 2^15 beats. Lines A and B on every run.
//
// usage: node read.mjs            (refuses unless the gates are GREEN)
import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as W from './ww_lib.mjs';
import * as E from './ww_estimator.mjs';

const OUT = join(W.here, 'reads');
const GATES = join(W.here, 'gates', 'gates.tsv');
const a = 2 ** W.AMP_EXP;
const u = 2 ** -53;
const gamma512 = (512 * u) / (1 - 512 * u);

// ------------------------------------------------------------------------------------------- the gate condition
function gatesGreen() {
  if (!existsSync(GATES)) return { ok: false, why: 'no gates/gates.tsv' };
  const lines = readFileSync(GATES, 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
  const rows = lines.slice(1).map((l) => l.split('\t'));
  const need = ['G1', 'G2', 'G3 L=64', 'G3 L=128', 'G3 device check', 'G4', 'G5', 'G6 L=64', 'G6 L=128', 'G7'];
  const missing = need.filter((g) => !rows.some((r) => r[0] === g));
  if (missing.length) return { ok: false, why: `gates missing: ${missing.join(', ')}` };
  // the gates read decides on: G2 is amendment 1's record once it exists (the summary keeps 'G2 as written' beside it)
  const bad = rows.filter((r) => need.includes(r[0])).filter((r) => r[2] !== 'GREEN' || !/CONVICTED/.test(r[3]) || /NOT/.test(r[3]));
  return bad.length ? { ok: false, why: `not green or plant not convicted: ${bad.map((r) => r[0]).join(', ')}` } : { ok: true };
}

// ------------------------------------------------------------------------------------------- lines A and B
/** Compensated sum (TwoSum accumulation). */
function csum(xs) { let s = 0, c = 0; for (const x of xs) { const t = s + x; c += Math.abs(s) >= Math.abs(x) ? (s - t) + x : (x - t) + s; s = t; } return s + c; }
const massOf = (state, nv) => { const r = new Float64Array(state.length / nv); for (let i = 0; i < r.length; i++) r[i] = state[i * nv]; return csum(r); };

/** The read's occupation at one site, the kernel's operation list (w0_waterwalk.wat): f_c = W (g), g = rho + K j (+ E q). */
function occupation(arm, v, pl, plantB) {
  let jx = v[1], jy = v[2], jz = v[3];
  if (plantB) { const m = (jx + jy + jz) / 3; jx = m; jy = m; jz = m; } // P-B: the momentum across (1,1,1)/sqrt 3 dropped
  let g = v[0];
  if (pl.c[0] !== 0) g = g + pl.k[0] * jx;
  if (pl.c[1] !== 0) g = g + pl.k[1] * jy;
  if (pl.c[2] !== 0) g = g + pl.k[2] * jz;
  if (arm.carry) {
    let q = pl.v[0] * v[4];
    for (let m = 1; m < 6; m++) q = q + pl.v[m] * v[4 + m];
    g = g + arm.e * q;
  }
  return pl.w * g;
}
/** Line B on one state: the largest over sites and components of |sum_c c_i f_c - j_i| / (rho a). Each occupation is
 *  formed once by the kernel's operation list; each sum is kept in twice the working precision (TwoProduct by Dekker's
 *  split, TwoSum) from -j_i and rounded once. */
function momentumAudit(arm, state, plantB = false) {
  const nv = arm.nv, N = state.length / nv;
  let worst = 0;
  const v = new Float64Array(nv);
  const hi = [0, 0, 0], lo = [0, 0, 0];
  for (let s = 0; s < N; s++) {
    for (let k = 0; k < nv; k++) v[k] = state[s * nv + k];
    for (let i = 0; i < 3; i++) { hi[i] = -v[1 + i]; lo[i] = 0; }
    for (const pl of arm.places) {
      const f = occupation(arm, v, pl, plantB);
      const sp = 134217729 * f, fh = sp - (sp - f), fl = f - fh;
      for (let i = 0; i < 3; i++) {
        const c = pl.c[i];
        if (c === 0) continue;
        const p = c * f;
        const pe = fl * c - (p - fh * c);
        const t = hi[i] + p, z = t - hi[i];
        lo[i] += (hi[i] - (t - z)) + (p - z) + pe;
        hi[i] = t;
      }
    }
    for (let i = 0; i < 3; i++) worst = Math.max(worst, Math.abs(hi[i] + lo[i]) / (v[0] * a));
  }
  return worst;
}

// ------------------------------------------------------------------------------------------- the runs
const runs = [];
/** One read run on the kernel: setup, start, `beats` beats, forward and reversed site order; lines A and B on it.
 *  B's audit reads the state at the start of every beat (the read each beat applies). */
function readRun(K, arm, id, box, start, beats, { walls = false, force = 0, audit = true, auditEvery = 1, plantB = false } = {}) {
  const M0 = massOf(start, arm.nv);
  let bWorst = 0;
  K.setup(arm, box, { walls, force }); K.load(start);
  let state = start;
  if (audit) {
    for (let b = 0; b < beats; b++) {
      if (b % auditEvery === 0) bWorst = Math.max(bWorst, momentumAudit(arm, b === 0 ? start : K.stateView(), plantB));
      K.run(1);
    }
  } else K.run(beats);
  const st = K.stats();
  state = K.state();
  const fwd = W.sha256(W.bytesOf(state));
  K.setup(arm, box, { walls, force, reverse: true }); K.load(start); K.run(beats);
  const rev = W.sha256(K.stateBytes());
  const MT = massOf(state, arm.nv);
  const A = Math.abs(MT - M0) / (M0 * beats);
  runs.push([id, arm.name, box.join('x'), beats, W.sha256(W.bytesOf(start)), fwd, rev, fwd === rev ? 'EQUAL' : 'DIFFERENT', M0, MT, A, audit ? bWorst : '', st.sitebeats, st.gmin]);
  if (fwd !== rev) throw new Error(`${id}: the reversed site order gives other bytes`);
  return state;
}

/** The transfer of a flow arm at direction dir, box period L, n: four starts in rho, j_x, j_y, j_z on the reduced box. */
function flowTransfer(K, arm, dir, L, n) {
  const box = W.reducedBox(dir, L);
  const comps = ['rho', 'jx', 'jy', 'jz'];
  const cols = comps.map((comp) => readRun(K, arm, `${arm.name}.${dir}.n${n}.${comp}.L${L}`, box,
    W.makeStart({ nv: 4, box, L, dir, n, comp, ampExp: W.AMP_EXP }), 1));
  const H = E.transfer(cols, [0, 1, 2, 3], [0, 1, 2, 3], 4, box, L, dir, n, a);
  return { H, ...E.flowModes(H, E.kmag(L, dir, n)) };
}
/** CARRY's closed sectors at x, n: (j_y, Pi_xy) from starts jy, pxy; (j_z, Pi_xz) from jz, pxz. */
function carrySectors(K, arm, n) {
  const box = W.reducedBox('x', 64);
  const k = E.kmag(64, 'x', n);
  const out = {};
  for (const [s, cj, cp] of [['y', 'jy', 'pxy'], ['z', 'jz', 'pxz']]) {
    const cols = [cj, cp].map((comp) => readRun(K, arm, `${arm.name}.x.n${n}.${comp}.L64`, box, W.makeStart({ nv: 10, box, L: 64, dir: 'x', n, comp, ampExp: W.AMP_EXP }), 1));
    const H = E.transfer(cols, [W.COMP[cj], W.COMP[cp]], [W.COMP[cj], W.COMP[cp]], 10, box, 64, 'x', n, a);
    out[s] = { H, ...E.carryShear(H, k) };
  }
  return { ...out, mean: (out.y.shear + out.z.shear) / 2 };
}
/** Line E's column: 1 x 1 x 64 with the walls and the force g, 2^15 beats from rest; the least-squares slope of -ln rho
 *  over z = 8 to 55, over 2^-13. B's audit reads every beat's read. */
function column(K, arm, g, id) {
  const box = [1, 1, 64];
  const st = readRun(K, arm, id, box, W.makeStart({ nv: 4, box, L: 64, wave: false }), 2 ** 15, { walls: true, force: g });
  const zs = [], ys = [];
  for (let z = 8; z <= 55; z++) { zs.push(z); ys.push(-Math.log(st[z * 4])); }
  const n = zs.length, mz = zs.reduce((p, q) => p + q) / n, my = ys.reduce((p, q) => p + q) / n;
  let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++) { sxy += (zs[i] - mz) * (ys[i] - my); sxx += (zs[i] - mz) ** 2; }
  return { slope: sxy / sxx / W.G_FORCE, rho: Array.from(st.filter((_, i) => i % 4 === 0)) };
}

// ------------------------------------------------------------------------------------------- the regions and rules
// section 5 and the prereview block; a region is [lo, hi] (hi absent: unbounded above).
const R = {
  A: { MET: [-Infinity, 5.773159728051137e-14] },
  B: { MET: [-Infinity, 3.501554601825972e-10] },
  V: { MET: [0.9116366951814209, 0.911637174018579] },
  C: { ANISO: [0.5973015648256836, 0.5973034741743164], ISO: [0.9991943476256836, Infinity] },
  CH: { ANISO: [0.45911989202568354, 0.4591218013743164], ISO: [0.9991943476256836, Infinity] },
  C2: { MATTERS: [5.114228073525683, 5.114229982874316], NEUTRAL: [0.9999990453256836, 1.0000009546743165] },
  D: { MET: [1.3241152206988387, 1.3241152525011612] },
  D2_64: { ALIKE: [1.000050512347, 1.000050904609], UNEVEN: [1.294225090469, 1.294225227144] },
  D2_128: { ALIKE: [1.000002959273, 1.000003198167], UNEVEN: [1.294218239913, 1.294218478362] },
  E: { MET: [0.5714285835976776, 0.5714286862023223] },
};
const region = (q, regs) => { for (const [nm, [lo, hi]] of Object.entries(regs)) if (q >= lo && q <= hi) return nm; return 'BETWEEN'; };
// the plants' rows (section 6 and the block): where each must land
const PLANT_MUST = {
  'P-A': { line: 'A', lo: 1e-11, hi: 1e-8 }, 'P-B': { line: 'B', lo: 0.5, hi: 0.9 }, 'P-V': { line: 'V', lo: 4.0, hi: 5.0 },
  'P-C': { line: 'C', region: 'ISO' }, 'P-CH': { line: 'CH', region: 'ISO' }, 'P-C2': { line: 'C2', region: 'NEUTRAL' },
  'P-D': { line: 'D', lo: 1.0, hi: 1.25 }, 'P-D2I1': { line: 'D2', region: 'UNEVEN', at: 'D2_64' }, 'P-D2I2': { line: 'D2', region: 'UNEVEN', at: 'D2_128' },
  'P-D2C1': { line: 'D2', region: 'ALIKE', at: 'D2_64' }, 'P-D2C2': { line: 'D2', region: 'ALIKE', at: 'D2_128' },
  'P-E1': { line: 'E', lo: 1.0, hi: 1.3 }, 'P-E2': { line: 'E', lo: 0.7, hi: 0.9 },
};
function answer(line, gateOk, plantOk, reg) {
  if (!gateOk || !plantOk) return `${line}-VOID`;
  const map = {
    A: { MET: 'A-KEPT', BETWEEN: 'A-LEAK' }, B: { MET: 'B-KEPT', BETWEEN: 'B-LOST' }, V: { MET: 'V-MET', BETWEEN: 'V-MISS' },
    C: { ANISO: 'C-ANISO', ISO: 'C-ISO', BETWEEN: 'C-OTHER' }, CH: { ANISO: 'CH-ANISO', ISO: 'CH-ISO', BETWEEN: 'CH-OTHER' },
    C2: { MATTERS: 'C2-MATTERS', NEUTRAL: 'C2-NEUTRAL', BETWEEN: 'C2-OTHER' }, D: { MET: 'D-MET', BETWEEN: 'D-MISS' }, E: { MET: 'E-MET', BETWEEN: 'E-MISS' },
  };
  if (line === 'D2') { // first match: COST, NOCOST, OTHER-C, OTHER-I
    const [i1, i2, c1, c2] = reg;
    if (i1 === 'ALIKE' && i2 === 'ALIKE' && c1 === 'UNEVEN' && c2 === 'UNEVEN') return 'D2-COST';
    if (i1 === 'ALIKE' && i2 === 'ALIKE' && c1 === 'ALIKE' && c2 === 'ALIKE') return 'D2-NOCOST';
    if (i1 === 'ALIKE' && i2 === 'ALIKE') return 'D2-OTHER-C';
    return 'D2-OTHER-I';
  }
  return map[line][reg];
}

// ------------------------------------------------------------------------------------------- main
async function main() {
  const gate = gatesGreen();
  if (!gate.ok) { console.error(`no read is taken: ${gate.why}`); process.exit(1); }
  mkdirSync(OUT, { recursive: true });
  const T = W.loadTables();
  const CARRY0 = { ...T.CARRY, name: 'CARRY0', e: 0 };             // P-C2: CARRY with keep 0
  const PA = W.scaledArm(T.IND, 1 - 2 ** -30, 'IND_PA');          // P-A: the read keeping 1 - 2^-30 of each count
  const K = new W.Kernel();
  const pagesBefore = K.pages();
  const t0 = performance.now();
  const q = {}, tr = [];
  const lw = {};
  // the flow arms at 2 pi/64 (n = 1, 2) and IND and COH at 2 pi/128
  for (const [L, arms] of [[64, ['IND', 'COH', 'D3Q19']], [128, ['IND', 'COH']]]) {
    for (const name of arms) {
      const sp = {};
      const shear14 = [];
      for (const dir of W.DIR_NAMES) {
        sp[dir] = {};
        for (const n of [1, 2]) {
          const r = flowTransfer(K, T[name], dir, L, n);
          sp[dir][n] = r.sound;
          if (n === 1) shear14.push(...r.shear);
          tr.push([name, L, dir, n, ...r.shear, r.sound, ...r.soundPair, ...r.ev.flatMap((z) => z), ...r.H.flat(2)]);
          if (L === 64 && dir === 'x' && n === 1) { q[`${name}.V`] = (r.shear[0] + r.shear[1]) / 2; q[`${name}.D`] = r.sound; }
        }
      }
      if (L === 64) q[`${name}.R`] = Math.min(...shear14) / Math.max(...shear14);
      const c = W.DIR_NAMES.map((d) => (4 * sp[d][1] - sp[d][2]) / 3);
      lw[`${name}.${L}`] = c;
      q[`${name}.D2_${L}`] = Math.max(...c) / Math.min(...c);
    }
  }
  // CARRY and CARRY with keep 0 at x
  for (const arm of [T.CARRY, CARRY0]) for (const n of [1, 2]) {
    const s = carrySectors(K, arm, n);
    q[`${arm.name}.x.n${n}.mean`] = s.mean;
    tr.push([arm.name, 64, 'x', n, s.y.shear, s.z.shear, '', '', '', ...s.y.ev.flatMap((z) => z), ...s.z.ev.flatMap((z) => z), ...s.y.H.flat(2), ...s.z.H.flat(2)]);
  }
  // line E and its plants
  q['IND.E'] = column(K, T.IND, W.G_FORCE, 'IND.column.L64').slope;
  q['IND.E2g'] = column(K, T.IND, 2 * W.G_FORCE, 'P-E1.IND.column.g2').slope;
  q['COH.E'] = column(K, T.COH, W.G_FORCE, 'P-E2.COH.column.L64').slope;
  // P-A on one run (IND, x, n = 1, rho) and P-B's audit on IND's x, n = 1, j_x start
  const box = W.reducedBox('x', 64);
  const pa0 = W.makeStart({ nv: 4, box, L: 64, dir: 'x', n: 1, comp: 'rho', ampExp: W.AMP_EXP });
  readRun(K, PA, 'P-A.IND.x.n1.rho.L64', box, pa0, 1);
  const paA = runs[runs.length - 1][10];
  const pb0 = W.makeStart({ nv: 4, box, L: 64, dir: 'x', n: 1, comp: 'jx', ampExp: W.AMP_EXP });
  const pbB = momentumAudit(T.IND, pb0, true);
  const ms = performance.now() - t0;

  // the lines' quantities: A and B over every run of the record (the plants' runs apart)
  const recRuns = runs.filter((r) => !String(r[0]).startsWith('P-') && r[1] !== 'CARRY0');
  q.A = Math.max(...recRuns.map((r) => r[10]));
  q.B = Math.max(...recRuns.filter((r) => r[11] !== '').map((r) => r[11]));
  const lines = {
    A: q.A, B: q.B, V: q['IND.V'], C: q['IND.R'], CH: q['COH.R'], C2: q['CARRY.x.n1.mean'] / q['IND.V'], D: q['IND.D'],
    D2I1: q['IND.D2_64'], D2I2: q['IND.D2_128'], D2C1: q['COH.D2_64'], D2C2: q['COH.D2_128'], E: q['IND.E'],
  };
  const plants = {
    'P-A': paA, 'P-B': pbB, 'P-V': q['CARRY.x.n1.mean'], 'P-C': q['D3Q19.R'], 'P-CH': q['D3Q19.R'], 'P-C2': q['CARRY0.x.n1.mean'] / q['IND.V'],
    'P-D': q['COH.D'], 'P-D2I1': q['COH.D2_64'], 'P-D2I2': q['COH.D2_128'], 'P-D2C1': q['IND.D2_64'], 'P-D2C2': q['IND.D2_128'], 'P-E1': q['IND.E2g'], 'P-E2': q['COH.E'],
  };
  const plantRows = [], plantOk = {};
  for (const [p, must] of Object.entries(PLANT_MUST)) {
    const v = plants[p];
    const regs = must.at ? R[must.at] : R[must.line];
    const landed = must.region ? region(v, regs) === must.region : v >= must.lo && v <= must.hi;
    plantRows.push([p, must.line, v, must.region ? `${must.region}${must.at ? ' ' + must.at : ''}` : `[${must.lo}, ${must.hi}]`, landed ? 'LANDED' : 'NOT LANDED']);
    plantOk[must.line] = (plantOk[must.line] ?? true) && landed;
  }
  const regOf = {
    A: region(lines.A, R.A), B: region(lines.B, R.B), V: region(lines.V, R.V), C: region(lines.C, R.C), CH: region(lines.CH, R.CH),
    C2: region(lines.C2, R.C2), D: region(lines.D, R.D), E: region(lines.E, R.E),
    D2I1: region(lines.D2I1, R.D2_64), D2I2: region(lines.D2I2, R.D2_128), D2C1: region(lines.D2C1, R.D2_64), D2C2: region(lines.D2C2, R.D2_128),
  };
  // each line's count of site-beats (G7): the runs of the carrier of record that feed it, from runs.tsv's ids
  const sb = (pred) => recRuns.filter((r) => pred(String(r[0]))).reduce((t, r) => t + r[12], 0);
  const cnt = {
    A: sb(() => true), B: sb(() => true),
    V: sb((id) => /^IND\.x\.n1\.(rho|jx|jy|jz)\.L64$/.test(id)), D: sb((id) => /^IND\.x\.n1\.(rho|jx|jy|jz)\.L64$/.test(id)),
    C: sb((id) => /^IND\.[a-z]+\.n1\.(rho|jx|jy|jz)\.L64$/.test(id)), CH: sb((id) => /^COH\.[a-z]+\.n1\.(rho|jx|jy|jz)\.L64$/.test(id)),
    C2: sb((id) => /^CARRY\.x\.n1\./.test(id) || /^IND\.x\.n1\.(rho|jx|jy|jz)\.L64$/.test(id)),
    D2: sb((id) => /^(IND|COH)\.[a-z]+\.n[12]\.(rho|jx|jy|jz)\.L(64|128)$/.test(id)), E: sb((id) => id === 'IND.column.L64'),
  };
  const ans = [];
  for (const L of ['A', 'B', 'V', 'C', 'CH', 'C2', 'D']) ans.push([L, lines[L], regOf[L], answer(L, true, plantOk[L] ?? true, regOf[L]), cnt[L]]);
  ans.push(['D2', `${W.f17(lines.D2I1)} ${W.f17(lines.D2I2)} ${W.f17(lines.D2C1)} ${W.f17(lines.D2C2)}`, `${regOf.D2I1} ${regOf.D2I2} ${regOf.D2C1} ${regOf.D2C2}`,
    answer('D2', true, plantOk.D2 ?? true, [regOf.D2I1, regOf.D2I2, regOf.D2C1, regOf.D2C2]), cnt.D2]);
  ans.push(['E', lines.E, regOf.E, answer('E', true, plantOk.E ?? true, regOf.E), cnt.E]);
  if (ans.some((r) => !(r[4] > 0))) throw new Error('G7: a line with a count of zero');

  const meta = [`# machine: ${JSON.stringify(W.machine())}`, `# referee: ${W.binId(W.REF)}`, `# kernel: ${W.binId(W.KERNEL)}`, `# tables_sha256: ${T.sha256}`,
    `# kernel pages before and after: ${pagesBefore} ${K.pages()}`, `# seconds: ${(ms / 1000).toFixed(1)}`];
  const put = (name, head, rows) => { writeFileSync(join(OUT, name), [...meta, W.tsvRow(head), ...rows.map(W.tsvRow)].join('\n') + '\n'); console.log(`wrote reads/${name} (${rows.length} rows)`); };
  put('runs.tsv', ['run', 'arm', 'box', 'beats', 'start_sha256', 'state_sha256', 'reversed_state_sha256', 'reversed', 'mass_start', 'mass_end', 'A', 'B', 'sitebeats', 'gmin'], runs);
  put('transfer.tsv', ['arm', 'L', 'dir', 'n', 'shear_lo', 'shear_hi', 'sound', 'sound_pair_0', 'sound_pair_1', 'eigenvalues_re_im', '...'], tr);
  put('quantities.tsv', ['quantity', 'value'], [...Object.entries(q).sort(), ...Object.entries(lw).map(([k, v]) => [`${k}.lw`, v.map(W.f17).join(' ')])]);
  put('plants.tsv', ['plant', 'line', 'lands', 'must', 'verdict'], plantRows);
  put('lines.tsv', ['line', 'quantity', 'region', 'answer', 'sitebeats'], ans);
  for (const r of ans) console.log(r.map((x) => (typeof x === 'number' ? W.f17(x) : x)).join('\t'));
}
// run only as a program; the functions above are exported for the off-stake checks of the estimator
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) { await main(); process.exit(0); }
export { momentumAudit, massOf, readRun, flowTransfer, carrySectors, column, region, answer, runs, R };
