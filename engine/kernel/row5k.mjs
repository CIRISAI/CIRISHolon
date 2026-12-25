// The bench's measuring program (briefs/BENCH.md B12): the readings that make the model's own row for the coarse
// clock, alpha_s, alpha_l, ell, c_s, c_l, T_m, from the kernel's molecules laid as a column by kernel_s5k.wasm.
//
//   node row5k.mjs <unit> [--out DIR] [--scale S]      (from engine/kernel)
//   node row5k.mjs read [--out DIR]                     the row from the files, each number with its error and bar
//   node row5k.mjs list                                 the units, their molecules and their steps
//
// A unit is one process, one column from the boot and one fixed list of the kernel's calls. The host writes nothing
// into the kernel's memory: it calls the exports and reads the energies, the heats, the bins and the oxygens'
// places. Each unit writes <out>/<unit>.json and a line a reading to <out>/<unit>.txt; out is s5k_runs/out.
//   R1                 the lattice: five sides at 60 K, then the rise at side*          (one file, R1.json)
//   R2:5:k  R2:10:k    ice's energy at 40, 80, 120, 140 K, columns of 5 and 10 cells, layings k = 0 to 3
//   R3:5  R3:10        the liquid's energy at 300, 260, 220, 200, 180 K
//   R4                 conduction in the liquid, zones at 330 and 270 K, then at 240 and 200 K
//   R5                 conduction in the ice, zones at 140 and 100 K
//   R6:172 ... R6:188  the fronts: a column of 8 cells, its ends melted, held at T for 1,200 ps
//   R8:172 ... R8:188  the liquid beside the fronts: travel, the share that stays, the energy
//   R2, R3, R6, R8     every unit of the part in turn, in this process
// `read` forms R7 (T_m), R9 (ell) and the row from the files and runs R10, the clock's front on the row.
// --scale S shortens every span by S for a trial of the program; a file made so says so and `read` refuses it.
//
// Every span is a whole number of blocks of 800 steps (2 ps at the kernel's step of 2.5 fs). E is m_e_pot +
// m_e_kin read every 8 steps; a mean is over blocks and its error is the blocks' standard error (B12).
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scripts5k.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const OUT = flag('--out', join(HERE, 's5k_runs', 'out'));
const SCALE = Number(flag('--scale', '1'));
const WASM = flag('--wasm', join(HERE, 'kernel_s5k.wasm'));
const WAIT_X = argv.includes('--wait-doubled') ? 2 : 1;   // section 6, R8: that temperature's wait is doubled, in R8 and in R6
const UNIT = argv.find((a, i) => !a.startsWith('--') && !(i > 0 && ['--out', '--scale', '--wasm'].includes(argv[i - 1])));

export const DT = S.DT, KB = 0.0083144626, HEAD = 40.0, BLOCK = 800, EVERY = 8, TRACK = 80, NEAR = 3.3;
export const SIDES = [21.0, 21.3, 21.6, 21.9, 22.2, 22.5, 22.8];
export const SETTLE_T = 100.0, SETTLE_PS = 40;   // a column of ice is settled before its part's first span (B12)
export const LAYINGS = 4, LAY_STEP = 1e-4;       // R2: laying k is laid at side* (1 + k LAY_STEP), the rise as it is
export const T_ICE = [40, 80, 120, 140];
export const T_LIQ = [300, 260, 220, 200, 180], WAIT_LIQ = [20, 20, 20, 100, 300];
export const T_FRONT = [172, 176, 180, 184, 188];
export const MELT_T = 320, MELT_SHARE = 0.45, MELT_ROUNDS = 30;
const SQ3 = Math.sqrt(3);

// a span in picoseconds as blocks of 800 steps
const blocksOf = (ps) => { const b = Math.round((ps * SCALE) / (DT * BLOCK)); return Math.max(1, b); };

// ---- the kernel's calls ---------------------------------------------------------------------------------------------
// The calls that change the kernel's state, each with its arguments' kinds: i an i32, F an f64, L an i64. The text
// of every such call goes into one FNV-1a 64, the unit's ops_fnv: two runs of a unit made the same calls when their
// ops_fnv are equal, and gave the same bits when their state digests are.
const KINDS = { m_boot: '', k_reset: '', k_column: 'iFFFL', k_hold: 'i', m_set_bath: 'iFF', k_zone: 'iiFFFF', k_bins: 'iFF', k_steps: 'i',
  c_law: 'FFFFFF', c_begin: 'LLLiiFFF', c_face: 'iiF', c_tick: 'L' };

let WASM_BYTES = null, MOD = null;
function moduleOf() {
  if (!MOD) { WASM_BYTES = fs.readFileSync(WASM); MOD = new WebAssembly.Module(WASM_BYTES); }
  return MOD;
}
const wasmSha = () => { moduleOf(); return createHash('sha256').update(WASM_BYTES).digest('hex'); };

export class Col {
  constructor(boot = true) {
    this.m = S.fresh(moduleOf()); this.X = this.m.X; this.d = this.m.d;
    this.h = 0xcbf29ce484222325n; this.calls = 0; this.steps = 0; this.n = 0; this.track = null;
    if (boot) { this.k('m_boot'); this.k('k_reset'); }
  }
  // a call of the kernel that changes its state
  k(name, ...a) {
    const kinds = KINDS[name];
    if (kinds === undefined || kinds.length !== a.length) throw new Error(`row5k: no such call ${name}/${a.length}`);
    const args = a.map((v, i) => (kinds[i] === 'L' ? BigInt.asIntN(64, BigInt(v)) : v));
    const text = `${name} ${a.map((v, i) => (kinds[i] === 'F' ? S.f64hex(v) : (kinds[i] === 'L' ? S.hex64(v) : String(v)))).join(' ')};`;
    const u8 = Buffer.from(text, 'utf8');
    this.h = S.fnv(u8, 0, u8.length, this.h);
    this.calls++;
    return this.X[name](...args);
  }
  lay(nz, side, rise) {
    const r = this.k('k_column', nz, side, rise, HEAD, this.m.env.fnvIce);
    if (r !== 1) throw new Error(`k_column(${nz}, ${side}, ${rise}, ${HEAD}) refused: code ${this.X.k_why()}`);
    this.k('k_hold', 1);
    this.nz = nz; this.side = side; this.rise = rise; this.n = this.X.m_n();
    if (this.n !== 120 * nz) throw new Error(`the column holds ${this.n} molecules, not ${120 * nz}`);
  }
  bath(on, T) { this.k('m_set_bath', on, T, 0.5); }
  zone(i, on, lo, hi, t0, tau) { if (this.k('k_zone', i, on, lo, hi, t0, tau) !== 0) throw new Error(`k_zone(${i}) refused: code ${this.X.k_why()}`); }
  bins(nb, lo, hi) { if (this.k('k_bins', nb, lo, hi) !== 0) throw new Error(`k_bins refused: code ${this.X.k_why()}`); }
  E() { return this.X.m_e_pot() + this.X.m_e_kin(); }
  // the oxygens' places as the kernel holds them: x, y, z of molecule q at 3q
  oxygens() {
    const n = this.n, o = new Float64Array(3 * n), d = this.d;
    for (let q = 0; q < n; q++) { const at = S.R5 + 72 * q; o[3 * q] = d.getFloat64(at, true); o[3 * q + 1] = d.getFloat64(at + 8, true); o[3 * q + 2] = d.getFloat64(at + 16, true); }
    return o;
  }
  // the oxygens' travel followed without the box's wrap: every 80 steps each oxygen's step across is taken to the
  // nearest image, so a place that crosses the box's side keeps its count of sides
  follow() { const o = this.oxygens(); this.track = { last: o, un: Float64Array.from(o) }; }
  followOn() {
    const t = this.track, o = this.oxygens(), L = this.side;
    for (let q = 0; q < this.n; q++) {
      for (let c = 0; c < 2; c++) { let e = o[3 * q + c] - t.last[3 * q + c]; e -= L * Math.round(e / L); t.un[3 * q + c] += e; }
      t.un[3 * q + 2] = o[3 * q + 2];
    }
    t.last = o;
  }
  // nb blocks of 800 steps. Each block: 100 readings of E and of the temperature, 8 steps apart; hook(k) after
  // block k. Returns the blocks' means.
  run(nb, hook) {
    const e = new Array(nb), t = new Array(nb), X = this.X;
    for (let b = 0; b < nb; b++) {
      let se = 0.0, st = 0.0;
      for (let r = 0; r < BLOCK / EVERY; r++) {
        if (this.k('k_steps', EVERY) !== 0) throw new Error(`k_steps refused: code ${X.k_why()}`);
        this.steps += EVERY;
        se += this.E(); st += X.m_temp();
        if (this.track && (this.steps % TRACK) === 0) this.followOn();
      }
      e[b] = se / (BLOCK / EVERY); t[b] = st / (BLOCK / EVERY);
      if (hook) hook(b);
    }
    return { e, t };
  }
  // the unit's last words: what was called and what the kernel holds
  seal() {
    return { calls: this.calls, steps: this.steps, ops_fnv: S.hex64(this.h), state_digest: S.hex64(this.X.m_state_digest()), k_digest: S.hex64(this.X.k_digest()),
      refusals: this.X.k_refusals(), n: this.n };
  }
}

// ---- arithmetic on readings -----------------------------------------------------------------------------------------
export const mean = (v) => { let s = 0.0; for (const x of v) s += x; return s / v.length; };
// the standard error of a mean of blocks
export const sem = (v) => { if (v.length < 2) return NaN; const m = mean(v); let s = 0.0; for (const x of v) s += (x - m) * (x - m); return Math.sqrt(s / (v.length - 1) / v.length); };
// least squares through (x, y): slope, intercept, the slope's error from the scatter about the line
export function line(x, y) {
  const n = x.length, mx = mean(x), my = mean(y);
  let sxx = 0.0, sxy = 0.0;
  for (let i = 0; i < n; i++) { sxx += (x[i] - mx) * (x[i] - mx); sxy += (x[i] - mx) * (y[i] - my); }
  const b = sxy / sxx, a = my - b * mx;
  let rss = 0.0;
  for (let i = 0; i < n; i++) { const r = y[i] - (a + b * x[i]); rss += r * r; }
  return { slope: b, at0: a, err: n > 2 ? Math.sqrt(rss / (n - 2) / sxx) : NaN, mx, sxx };
}
// a least-squares line's slope and its error carried from the points' own errors
export function lineErr(x, y, s) {
  const mx = mean(x); let sxx = 0.0; for (const v of x) sxx += (v - mx) * (v - mx);
  let b = 0.0, e2 = 0.0;
  for (let i = 0; i < x.length; i++) { const w = (x[i] - mx) / sxx; b += w * y[i]; e2 += w * w * s[i] * s[i]; }
  return { slope: b, err: Math.sqrt(e2) };
}
// a least-squares parabola a + b (x - x0) + c (x - x0)^2 through (x, y), x0 the mean of x: by the normal equations
export function parabola(x, y) {
  const x0 = mean(x), n = x.length; const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], v = [0, 0, 0];
  for (let i = 0; i < n; i++) { const p = [1.0, x[i] - x0, (x[i] - x0) * (x[i] - x0)]; for (let r = 0; r < 3; r++) { v[r] += p[r] * y[i]; for (let c = 0; c < 3; c++) M[r][c] += p[r] * p[c]; } }
  const co = solve3(M, v);
  return { x0, a: co[0], b: co[1], c: co[2], at: (t) => co[0] + co[1] * (t - x0) + co[2] * (t - x0) * (t - x0), slope: (t) => co[1] + 2.0 * co[2] * (t - x0) };
}
function solve3(M, v) {
  const A = M.map((r, i) => [...r, v[i]]);
  for (let c = 0; c < 3; c++) {
    let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < 3; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 4; k++) A[r][k] -= f * A[c][k]; }
  }
  return [A[0][3] / A[0][0], A[1][3] / A[1][1], A[2][3] / A[2][2]];
}
// the lowest point of the parabola through three points
export function vertex3(p) {
  const [[x1, y1], [x2, y2], [x3, y3]] = p;
  const den = (x1 - x2) * (x1 - x3) * (x2 - x3);
  const A = (x3 * (y2 - y1) + x2 * (y1 - y3) + x1 * (y3 - y2)) / den;
  const B = (x3 * x3 * (y1 - y2) + x2 * x2 * (y3 - y1) + x1 * x1 * (y2 - y3)) / den;
  return { x: -B / (2.0 * A), curve: A };
}

// ---- structure, read by the host on the kernel's places (BENCH.md choice 9) ----------------------------------------
// the slab's ends: the 2nd and the 98th of a hundred of the oxygens' heights
export function ends(o, n) {
  const z = new Float64Array(n); for (let q = 0; q < n; q++) z[q] = o[3 * q + 2];
  z.sort();
  return { zb: z[Math.floor(0.02 * n)], zt: z[Math.floor(0.98 * n)] };
}
// each oxygen's count of oxygens within 3.3 A, the box closed across and open along z
export function neighbours(o, n, L) {
  const nb = new Int32Array(n), r2 = NEAR * NEAR;
  for (let i = 0; i < n; i++) {
    const xi = o[3 * i], yi = o[3 * i + 1], zi = o[3 * i + 2];
    for (let j = i + 1; j < n; j++) {
      const ez = zi - o[3 * j + 2]; if (ez > NEAR || ez < -NEAR) continue;
      let ex = xi - o[3 * j]; ex -= L * Math.round(ex / L); if (ex > NEAR || ex < -NEAR) continue;
      let ey = yi - o[3 * j + 1]; ey -= L * Math.round(ey / L);
      if (ex * ex + ey * ey + ez * ez < r2) { nb[i]++; nb[j]++; }
    }
  }
  return nb;
}
// the share of molecules with four neighbours in 16 layers of equal height between the slab's ends; a molecule
// outside the ends is in no layer
export function layers16(o, n, L) {
  const { zb, zt } = ends(o, n), nb = neighbours(o, n, L), w = (zt - zb) / 16.0;
  const four = new Array(16).fill(0), count = new Array(16).fill(0);
  let all = 0, in4 = 0;
  for (let q = 0; q < n; q++) {
    const k = Math.floor((o[3 * q + 2] - zb) / w);
    if (k < 0 || k >= 16) continue;
    count[k]++; all++;
    if (nb[q] === 4) { four[k]++; in4++; }
  }
  return { zb, zt, four, count, share: four.map((f, k) => (count[k] ? f / count[k] : 0.0)), all: all ? in4 / all : 0.0 };
}
const r4 = (x) => Math.round(x * 1e4) / 1e4;

// ---- the units ------------------------------------------------------------------------------------------------------
let LOG = null;
function say(s) { console.log(s); if (LOG) fs.appendFileSync(LOG, s + '\n'); }
const lapse = (t0, steps) => `${((performance.now() - t0) / Math.max(1, steps)).toFixed(2)} ms a step`;
const fileOf = (unit) => join(OUT, unit.replaceAll(':', '_') + '.json');
function begin(unit) {
  fs.mkdirSync(OUT, { recursive: true });
  LOG = join(OUT, unit.replaceAll(':', '_') + '.txt');
  fs.writeFileSync(LOG, '');
}
function put(unit, body) {
  const head = { unit, kernel_sha256: wasmSha(), scale: SCALE, dt: DT, head: HEAD, block_steps: BLOCK, read_every: EVERY };
  fs.writeFileSync(fileOf(unit), JSON.stringify({ ...head, ...body }, null, 1) + '\n');
}
function get(unit, need = true) {
  const f = fileOf(unit);
  if (!fs.existsSync(f)) { if (need) throw new Error(`${f} is not written: run ${unit.split(':')[0]} first`); return null; }
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}
// (side*, rise*) of R1
function star() {
  const r1 = get('R1');
  if (r1.scale !== SCALE) throw new Error(`R1.json was made at scale ${r1.scale}, this run is at ${SCALE}`);
  return { side: r1.side_star, rise: r1.rise_star };
}

// melt (B12): 20 ps at 320 K, run on by 10 ps while a layer of 16 has a share of four neighbours over 0.45. The
// share of a layer is its mean over the five readings, 2 ps apart, of the last 10 ps.
function melt(c) {
  c.bath(1, MELT_T);
  const seen = [];
  const hook = () => { seen.push(layers16(c.oxygens(), c.n, c.side)); };
  const first = c.run(blocksOf(20), hook), e = [...first.e], t = [...first.t];
  let rounds = 0;
  const worst = () => {
    const last = seen.slice(-Math.min(5, seen.length)), sh = new Array(16).fill(0);
    for (const s of last) for (let k = 0; k < 16; k++) sh[k] += s.share[k] / last.length;
    return { top: Math.max(...sh), share: sh.map(r4) };
  };
  let w = worst();
  while (w.top > MELT_SHARE) {
    if (SCALE !== 1 && rounds >= 2) break;   // a trial of the program does not wait for the melt
    if (rounds >= MELT_ROUNDS) throw new Error(`melt: a layer's share of four neighbours is ${w.top.toFixed(3)} after ${20 + 10 * rounds} ps at ${MELT_T} K`);
    const more = c.run(blocksOf(10), hook); e.push(...more.e); t.push(...more.t);
    rounds++; w = worst();
  }
  say(`  melt: ${(e.length * BLOCK * DT).toFixed(0)} ps at ${MELT_T} K, ${rounds} runs-on; the largest share of four neighbours in a layer ${w.top.toFixed(3)}; E a molecule ${(e[e.length - 1] / c.n).toFixed(3)} kJ/mol`);
  return { rounds, ps: e.length * BLOCK * DT, share: w.share, e, t };
}

// the settle (B12): a column of ice laid by k_column takes 20 to 40 ps to come to rest; 40 ps at 100 K
function settle(c) { c.bath(1, SETTLE_T); return c.run(blocksOf(SETTLE_PS)); }
// the mean spacing along z of the cells' centres, the two end cells left out
function spacing(c) {
  const o = c.oxygens(), nz = c.nz, zc = new Array(nz).fill(0.0);
  for (let q = 0; q < c.n; q++) zc[Math.floor(q / 120)] += o[3 * q + 2] / 120.0;
  return (zc[nz - 2] - zc[1]) / (nz - 3);
}

// R1, the lattice
function unitR1() {
  begin('R1');
  const t0 = performance.now(); let steps = 0;
  const col = (side) => {
    const c = new Col(); c.lay(5, side, (side * SQ3) / 5.0);
    const set = settle(c);
    c.bath(1, 60.0);
    const wait = c.run(blocksOf(10)), rd = c.run(blocksOf(20));
    steps += c.steps;
    const l16 = layers16(c.oxygens(), c.n, c.side);
    const row = { side, rise: (side * SQ3) / 5.0, e: mean(rd.e), e_err: sem(rd.e), t: mean(rd.t), gap: spacing(c), four: r4(l16.all), settle: set, wait, read: rd, ...c.seal() };
    say(`R1 side ${side.toFixed(2)} A: E ${row.e.toFixed(3)} +- ${row.e_err.toFixed(3)} kJ/mol (${(row.e / c.n).toFixed(4)} a molecule) at ${row.t.toFixed(2)} K; the cells inside ${row.gap.toFixed(3)} A apart; four neighbours ${l16.all.toFixed(3)}`);
    return { c, row };
  };
  const sides = [...SIDES], rows = sides.map((s) => col(s).row);
  let v = null, three = null, tries = 0;
  for (;;) {
    three = [...rows].sort((a, b) => a.e - b.e).slice(0, 3).sort((a, b) => a.side - b.side);
    v = vertex3(three.map((r) => [r.side, r.e]));
    const lo = Math.min(...rows.map((r) => r.side)), hi = Math.max(...rows.map((r) => r.side));
    if (v.curve > 0.0 && v.x >= lo && v.x <= hi) break;
    // the bar is missed: two sides are added on the side the lowest point lies beyond, and R1 is read again
    if (++tries > 3) throw new Error(`R1: the lowest point ${v.x} is not inside the sides tried after three additions`);
    const below = !(v.curve > 0.0) ? rows[0].e < rows[rows.length - 1].e : v.x < lo;
    const add = below ? [lo - 0.6, lo - 0.3] : [hi + 0.3, hi + 0.6];
    say(`R1: the parabola's lowest point ${v.x.toFixed(3)} A (curve ${v.curve.toExponential(2)}) is not inside ${lo} to ${hi}: sides ${add.map((s) => s.toFixed(1)).join(' and ')} are added`);
    for (const s of add) rows.push(col(Math.round(s * 10) / 10).row);
    rows.sort((a, b) => a.side - b.side);
  }
  // the error of side*: each of the three energies moved by its error in turn
  let ve = 0.0;
  for (let i = 0; i < 3; i++) { const p = three.map((r, k) => [r.side, r.e + (k === i ? r.e_err : 0.0)]); const d = vertex3(p).x - v.x; ve += d * d; }
  const sideStar = v.x, rise0 = (sideStar * SQ3) / 5.0;
  // the rise at side*: that column's own settle, 10 ps and 20 ps, then the cells' centres over a further 6 ps
  const c = new Col(); c.lay(5, sideStar, rise0);
  const set = settle(c);
  c.bath(1, 60.0);
  const wait = c.run(blocksOf(10)), rd = c.run(blocksOf(20));
  const nb = blocksOf(6), gap = new Array(nb).fill(0.0);
  for (let b = 0; b < nb; b++) {
    let sg = 0.0;
    for (let r = 0; r < BLOCK / EVERY; r++) {
      if (c.k('k_steps', EVERY) !== 0) throw new Error('k_steps refused'); c.steps += EVERY;
      sg += spacing(c);
    }
    gap[b] = sg / (BLOCK / EVERY);
  }
  steps += c.steps;
  const riseStar = mean(gap), riseErr = sem(gap);
  say(`R1 side* ${sideStar.toFixed(4)} +- ${Math.sqrt(ve).toFixed(4)} A, the lowest point of the parabola through sides ${three.map((r) => r.side.toFixed(2)).join(', ')}; at side* E ${mean(rd.e).toFixed(3)} +- ${sem(rd.e).toFixed(3)} kJ/mol`);
  say(`R1 rise* ${riseStar.toFixed(4)} +- ${riseErr.toFixed(4)} A, ${(riseStar / rise0).toFixed(4)} of side* sqrt(3)/5 = ${rise0.toFixed(4)} A; ${lapse(t0, steps)}`);
  put('R1', { side_star: sideStar, side_star_err: Math.sqrt(ve), rise_star: riseStar, rise_star_err: riseErr, rise_ideal: rise0, three: three.map((r) => r.side), curve: v.curve,
    sides: rows, at_star: { e: mean(rd.e), e_err: sem(rd.e), t: mean(rd.t), settle: set, wait, read: rd, gap, ...c.seal() } });
}

// R2, ice's energy: a column of nz cells, the settle, then 40, 80, 120 and 140 K in turn: 10 ps, then 20 ps read.
// Laying k of LAYINGS is the same column laid at side* (1 + k LAY_STEP): its ends settle by their own path
function unitR2(nz, k) {
  const unit = `R2:${nz}:${k}`; begin(unit);
  const st = star(), side = st.side * (1.0 + k * LAY_STEP), rise = st.rise, c = new Col(), t0 = performance.now();
  c.lay(nz, side, rise);
  const set = settle(c), temps = [];
  for (const T of T_ICE) {
    c.bath(1, T);
    const wait = c.run(blocksOf(10)), rd = c.run(blocksOf(20));
    const l16 = layers16(c.oxygens(), c.n, c.side);
    temps.push({ T, e: mean(rd.e), e_err: sem(rd.e), t: mean(rd.t), four: r4(l16.all), wait, read: rd });
    say(`${unit} ${T} K: E ${mean(rd.e).toFixed(3)} +- ${sem(rd.e).toFixed(3)} kJ/mol (${(mean(rd.e) / c.n).toFixed(4)} a molecule) at ${mean(rd.t).toFixed(2)} K; four neighbours ${l16.all.toFixed(3)}`);
  }
  say(`${unit}: ${c.steps} steps, ${lapse(t0, c.steps)}`);
  put(unit, { nz, laying: k, side, rise, settle: set, temps, ...c.seal() });
}

// the liquid has settled when the last two of ten parts of a read agree with the first two within their errors
export function settled(e) {
  const k = Math.floor(e.length / 10);
  if (k < 1) return { ok: true, first: NaN, first_err: NaN, last: NaN, last_err: NaN, apart: NaN, bar: NaN };
  const first = e.slice(0, 2 * k), last = e.slice(e.length - 2 * k);
  const d = Math.abs(mean(last) - mean(first)), bar = sem(first) + sem(last);
  return { ok: d <= bar, first: mean(first), first_err: sem(first), last: mean(last), last_err: sem(last), apart: d, bar };
}

// R3, the liquid's energy: melt, then 300, 260, 220, 200 and 180 K in turn, a wait and 40 ps read
function unitR3(nz) {
  const unit = `R3:${nz}`; begin(unit);
  const { side, rise } = star(), c = new Col(), t0 = performance.now();
  c.lay(nz, side, rise);
  const ml = melt(c), temps = [];
  for (let i = 0; i < T_LIQ.length; i++) {
    const T = T_LIQ[i];
    c.bath(1, T);
    let wait = c.run(blocksOf(WAIT_LIQ[i])), rd = c.run(blocksOf(40)), st = settled(rd.e), on = 0;
    const waits = [wait], reads = [rd];
    // 180 K: run on by 300 ps at a time until the read has settled; 900 ps at most (section 6, R3)
    while (T === 180 && !st.ok && on < 3) {
      say(`${unit} ${T} K: the read's last two parts ${st.last.toFixed(2)} +- ${st.last_err.toFixed(2)} and first two ${st.first.toFixed(2)} +- ${st.first_err.toFixed(2)} are ${st.apart.toFixed(2)} apart, over ${st.bar.toFixed(2)}: run on by 300 ps`);
      wait = c.run(blocksOf(300)); rd = c.run(blocksOf(40)); st = settled(rd.e); on++;
      waits.push(wait); reads.push(rd);
    }
    const l16 = layers16(c.oxygens(), c.n, c.side);
    temps.push({ T, e: mean(rd.e), e_err: sem(rd.e), t: mean(rd.t), four: r4(l16.all), zb: r4(l16.zb), zt: r4(l16.zt), settled: st, runs_on: on, waits, reads });
    say(`${unit} ${T} K: E ${mean(rd.e).toFixed(3)} +- ${sem(rd.e).toFixed(3)} kJ/mol (${(mean(rd.e) / c.n).toFixed(4)} a molecule) at ${mean(rd.t).toFixed(2)} K; settled ${st.ok ? 'yes' : 'no'} (${st.apart.toFixed(2)} against ${st.bar.toFixed(2)}); four neighbours ${l16.all.toFixed(3)}; slab ${l16.zb.toFixed(1)} to ${l16.zt.toFixed(1)} A`);
  }
  say(`${unit}: ${c.steps} steps, ${lapse(t0, c.steps)}`);
  put(unit, { nz, side, rise, melt: ml, temps, ...c.seal() });
}

// the bins as the kernel holds them: n, dof (whole numbers) and ke of each of nb bins
function binsOf(c, nb) {
  const n = new Array(nb), dof = new Array(nb), ke = new Array(nb);
  for (let b = 0; b < nb; b++) { const at = S.KBIN5 + 24 * b; n[b] = Number(c.d.getBigInt64(at, true)); dof[b] = Number(c.d.getBigInt64(at + 8, true)); ke[b] = c.d.getFloat64(at + 16, true); }
  return { n, dof, ke };
}
// one reading of conduction (R4's lines): two zones at the slab's ends held at th and tc with tau = DT, 24 bins
// between the ends; 40 ps, the heats and the bins set to 0, then 100 ps, carried on by 100 ps at a time to 300 ps
// while a bar of section 6 is missed. After every block: the two heats, the hold's energy and the bins.
function conduct(c, unit, th, tc, bars3 = true) {
  const o = c.oxygens(), { zb, zt } = ends(o, c.n);
  const z0 = [zb - 30.0, zb + 8.0], z1 = [zt - 8.0, zt + 30.0];
  c.zone(0, 1, z0[0], z0[1], th, DT); c.zone(1, 1, z1[0], z1[1], tc, DT); c.bins(24, zb, zt);
  const before = c.run(blocksOf(40));
  const heat_before = [c.X.k_heat(0), c.X.k_heat(1)];
  c.zone(0, 1, z0[0], z0[1], th, DT); c.zone(1, 1, z1[0], z1[1], tc, DT); c.bins(24, zb, zt);
  const held0 = c.X.k_held();
  const blocks = [], e = [], t = [];
  const hook = () => { blocks.push({ heat: [c.X.k_heat(0), c.X.k_heat(1)], held: c.X.k_held() - held0, zone_n: [c.X.k_zone_n(0), c.X.k_zone_n(1)], bins: binsOf(c, 24) }); };
  let spans = 0, bars = null;
  for (;;) {
    const r = c.run(blocksOf(100), hook); e.push(...r.e); t.push(...r.t); spans++;
    bars = conductBars({ blocks, zb, zt, side: c.side, z0, z1 });
    say(`${unit} zones ${th} and ${tc} K, ${100 * spans} ps: heat in ${bars.heat0.toFixed(2)}, out ${bars.heat1.toFixed(2)} kJ/mol; I ${bars.I.toFixed(3)} +- ${bars.I_err.toFixed(3)} kJ/mol/ps (halves ${bars.I_half[0].toFixed(3)}, ${bars.I_half[1].toFixed(3)}); slope ${bars.g.toFixed(4)} +- ${bars.g_err.toFixed(4)} K/A over ${bars.clear.length} bins at ${bars.t_mean.toFixed(1)} K; rho ${bars.rho.toFixed(5)} /A^3; kappa ${bars.kappa.toExponential(4)}`);
    // the third bar is alpha's error under a tenth: the unit reads I's and the slope's, and leaves room for c's
    // at its own bar, a twentieth (R3)
    const third = !bars3 || Math.hypot(bars.rel_err, 0.05) < 0.1;
    if ((bars.balance_ok && bars.halves_ok && third) || spans >= 3) break;
    say(`${unit}: a bar is missed (heats' balance ${bars.balance.toFixed(3)}, halves ${bars.halves.toFixed(3)}, error ${bars.rel_err.toFixed(3)}): carried on by 100 ps`);
  }
  return { th, tc, zb, zt, z0, z1, spans, heat_before, before, blocks, e, t };
}
// the reading's numbers and the bars of section 6 (R4), from the blocks. The error of I and of the slope are the
// standard errors of their values block by block.
export function conductBars(q) {
  const B = q.blocks, nb = B.length, w = (q.zt - q.zb) / 24.0, last = B[nb - 1];
  const clear = [];
  for (let b = 0; b < 24; b++) { const lo = q.zb + b * w, hi = lo + w; if (lo >= q.z0[1] + 4.0 && hi <= q.z1[0] - 4.0) clear.push(b); }
  const zc = clear.map((b) => q.zb + (b + 0.5) * w);
  const tOf = (bin, prev) => clear.map((b) => { const ke = bin.ke[b] - (prev ? prev.ke[b] : 0.0), dof = bin.dof[b] - (prev ? prev.dof[b] : 0); return (2.0 * ke) / (KB * dof); });
  const tb = tOf(last.bins, null), fit = line(zc, tb);
  const tps = nb * BLOCK * DT, I = (last.heat[0] - last.heat[1]) / (2.0 * tps);
  const Ik = [], gk = [];
  for (let k = 0; k < nb; k++) {
    const p = k ? B[k - 1] : null;
    Ik.push(((B[k].heat[0] - (p ? p.heat[0] : 0.0)) - (B[k].heat[1] - (p ? p.heat[1] : 0.0))) / (2.0 * BLOCK * DT));
    gk.push(line(zc, tOf(B[k].bins, p ? p.bins : null)).slope);
  }
  const half = B[Math.floor(nb / 2) - 1], th = (nb / 2) * BLOCK * DT;
  const I1 = (half.heat[0] - half.heat[1]) / (2.0 * th), I2 = ((last.heat[0] - half.heat[0]) - (last.heat[1] - half.heat[1])) / (2.0 * th);
  let mols = 0; for (const b of clear) mols += last.bins.n[b];
  const rho = mols / (nb * BLOCK) / (clear.length * w * q.side * q.side);
  let tm = 0.0, dofs = 0; for (const b of clear) { tm += last.bins.ke[b]; dofs += last.bins.dof[b]; }
  const kappa = I / (q.side * q.side * Math.abs(fit.slope));
  const balance = Math.abs(last.heat[0] + last.heat[1]) / (0.5 * (last.heat[0] - last.heat[1]));
  const halves = Math.abs(I1 - I2) / Math.abs(I);
  const rel = Math.sqrt((sem(Ik) / I) ** 2 + (sem(gk) / fit.slope) ** 2);
  return { clear, zc, tb, I, I_err: sem(Ik), I_half: [I1, I2], g: fit.slope, g_err: sem(gk), g_fit_err: fit.err, rho, t_mean: (2.0 * tm) / (KB * dofs), kappa,
    heat0: last.heat[0], heat1: last.heat[1], held: last.held, ps: tps,
    balance, balance_ok: balance <= 0.1, halves, halves_ok: halves <= 0.1, rel_err: rel, err_ok: rel < 0.1 };
}

// R4, conduction in the liquid: melt, 20 ps at 300 K, the bath off, zones at 330 and 270 K; then on from 300 K by
// 20 ps at 260 K and 40 ps at 220 K, zones at 240 and 200 K
function unitR4() {
  begin('R4');
  const { side, rise } = star(), c = new Col(), t0 = performance.now();
  c.lay(10, side, rise);
  const ml = melt(c);
  c.bath(1, 300.0); const w300 = c.run(blocksOf(20));
  c.bath(0, 300.0);
  const first = conduct(c, 'R4', 330.0, 270.0);
  c.zone(0, 0, 0.0, 1.0, 300.0, DT); c.zone(1, 0, 0.0, 1.0, 300.0, DT);
  c.bath(1, 260.0); const w260 = c.run(blocksOf(20));
  c.bath(1, 220.0); const w220 = c.run(blocksOf(40));
  c.bath(0, 220.0);
  const second = conduct(c, 'R4', 240.0, 200.0);
  say(`R4: ${c.steps} steps, ${lapse(t0, c.steps)}`);
  put('R4', { nz: 10, side, rise, melt: ml, w300, w260, w220, first, second, ...c.seal() });
}

// R5, conduction in the ice: 10 ps at 120 K, the bath off, zones at 140 and 100 K by R4's lines
function unitR5() {
  begin('R5');
  const { side, rise } = star(), c = new Col(), t0 = performance.now();
  c.lay(10, side, rise);
  const set = settle(c);
  c.bath(1, 120.0); const w120 = c.run(blocksOf(10));
  c.bath(0, 120.0);
  const first = conduct(c, 'R5', 140.0, 100.0, false);
  const l16 = layers16(c.oxygens(), c.n, c.side);
  say(`R5: four neighbours ${l16.all.toFixed(3)} at the end; ${c.steps} steps, ${lapse(t0, c.steps)}`);
  put('R5', { nz: 10, side, rise, settle: set, w120, first, four: r4(l16.all), ...c.seal() });
}

// a picture of the oxygens' followed places, to a tenth of a thousandth of an angstrom
const picture = (c) => Array.from(c.track.un, r4);

// R6, the fronts at T: a column of 8 cells; the settle; the bath off and three zones, the two ends at 300 K
// and the middle at 100 K, for 20 ps; the three zones at T with tau 0.5 for 10 ps; the zones off and the bath at
// T: a wait of 200 ps, then 1,000 ps read in ten windows of 100 ps
function unitR6(T) {
  const unit = `R6:${T}`; begin(unit);
  const { side, rise } = star(), c = new Col(), t0 = performance.now();
  c.lay(8, side, rise);
  const cold = settle(c);   // the settle, 40 ps at 100 K, takes the place of the 10 ps at 100 K
  const { zb, zt } = ends(c.oxygens(), c.n);
  const Z = [[zb - 30.0, zb + 14.0], [zb + 14.0, zt - 14.0], [zt - 14.0, zt + 30.0]];
  c.bath(0, 100.0);
  c.zone(0, 1, Z[0][0], Z[0][1], 300.0, DT); c.zone(1, 1, Z[1][0], Z[1][1], 100.0, DT); c.zone(2, 1, Z[2][0], Z[2][1], 300.0, DT);
  const hot = c.run(blocksOf(20));
  const l0 = layers16(c.oxygens(), c.n, c.side);
  for (let i = 0; i < 3; i++) c.zone(i, 1, Z[i][0], Z[i][1], T, 0.5);
  const even = c.run(blocksOf(10));
  for (let i = 0; i < 3; i++) c.zone(i, 0, Z[i][0], Z[i][1], T, 0.5);
  c.bath(1, T);
  say(`${unit}: ends ${zb.toFixed(2)} and ${zt.toFixed(2)} A at 100 K; after the ends' 20 ps at 300 K the shares of four neighbours by layer ${l0.share.map((s) => s.toFixed(2)).join(' ')}`);
  const four = [], hook = () => { const l = layers16(c.oxygens(), c.n, c.side); four.push({ zb: r4(l.zb), zt: r4(l.zt), share: l.share.map(r4), count: l.count, all: r4(l.all) }); };
  const wait = c.run(blocksOf(200 * WAIT_X), hook);
  c.follow();
  const pics = [picture(c)], windows = [], e = [], t = [];
  const window = () => {
    const w = windows.length, r = c.run(blocksOf(100), hook); e.push(...r.e); t.push(...r.t);
    pics.push(picture(c));
    const st = stayed(pics[w], pics[w + 1], c.n, 360, 600);
    windows.push(st);
    say(`${unit} window ${w + 1}: stayed ${st.ns} of ${c.n} (${st.mid} of the middle two cells' 240); E ${mean(r.e).toFixed(2)} kJ/mol at ${mean(r.t).toFixed(2)} K; four neighbours ${four[four.length - 1].all.toFixed(3)}`);
  };
  // the slope of the count that stayed over the windows, a molecule a ns: R and its error are this slope's and its
  // error's, each over 1 - p_f, so R is over three of its errors when this slope is
  const slope = () => { const f = line(windows.map((_, w) => (w + 0.5) * 0.1), windows.map((w) => w.ns)); return { r: -f.slope, err: f.err }; };
  for (let w = 0; w < 10; w++) window();
  let sl = slope();
  // section 6, R6: a run under three errors is carried on by 500 ps at a time to 2,500 ps read
  while (!(sl.r > 3.0 * sl.err) && windows.length < 25) {
    say(`${unit}: the stayed count falls by ${sl.r.toFixed(1)} +- ${sl.err.toFixed(1)} a ns over ${windows.length} windows, under three of its errors: carried on by 500 ps`);
    for (let w = 0; w < 5; w++) window();
    sl = slope();
  }
  say(`${unit}: the stayed count falls by ${sl.r.toFixed(1)} +- ${sl.err.toFixed(1)} a ns over ${windows.length} windows; ${c.steps} steps, ${lapse(t0, c.steps)}`);
  put(unit, { T, nz: 8, side, rise, zb, zt, zones: Z, wait_x: WAIT_X, cold, hot, even, wait, e, t, windows, four, pictures: pics, ...c.seal() });
}
// the molecules that stayed over a window: each oxygen's travel between two pictures, less the mean travel of the
// oxygens of molecules a to b - 1, at most 1.0 A
export function stayed(p0, p1, n, a, b) {
  const m = [0.0, 0.0, 0.0];
  for (let q = a; q < b; q++) for (let k = 0; k < 3; k++) m[k] += (p1[3 * q + k] - p0[3 * q + k]) / (b - a);
  let ns = 0, mid = 0;
  for (let q = 0; q < n; q++) {
    const ex = p1[3 * q] - p0[3 * q] - m[0], ey = p1[3 * q + 1] - p0[3 * q + 1] - m[1], ez = p1[3 * q + 2] - p0[3 * q + 2] - m[2];
    if (ex * ex + ey * ey + ez * ez <= 1.0) { ns++; if (q >= a && q < b) mid++; }
  }
  return { ns, mid, drift: m.map(r4) };
}

// R8, the liquid beside the fronts at T: a column of 5 cells; melt, the bath at T, a wait of 200 ps, then 400 ps
// read. The oxygens that start a span in the slab's middle half are that span's set; the slab's mean travel is
// the set's own.
function unitR8(T) {
  const unit = `R8:${T}`; begin(unit);
  const { side, rise } = star(), c = new Col(), t0 = performance.now();
  c.lay(5, side, rise);
  const ml = melt(c);
  c.bath(1, T);
  const wait = c.run(blocksOf(200 * WAIT_X));
  c.follow();
  const pics = [picture(c)], e = [], t = [], msd = [[], []], sets = [];
  const setOf = (p) => { const o = Float64Array.from(p), { zb, zt } = ends(o, c.n), lo = zb + (zt - zb) / 4.0, hi = zt - (zt - zb) / 4.0, s = []; for (let q = 0; q < c.n; q++) if (p[3 * q + 2] >= lo && p[3 * q + 2] <= hi) s.push(q); return { zb, zt, s }; };
  // the mean square travel in the plane of a set since a picture, the set's mean travel taken off
  const travel = (p0, set) => {
    const u = c.track.un; let mx = 0.0, my = 0.0;
    for (const q of set) { mx += (u[3 * q] - p0[3 * q]) / set.length; my += (u[3 * q + 1] - p0[3 * q + 1]) / set.length; }
    let s2 = 0.0; for (const q of set) { const ex = u[3 * q] - p0[3 * q] - mx, ey = u[3 * q + 1] - p0[3 * q + 1] - my; s2 += ex * ex + ey * ey; }
    return s2 / set.length;
  };
  const windows = [];
  for (let half = 0; half < 2; half++) {
    const origin = pics[pics.length - 1], set = setOf(origin); sets.push({ zb: r4(set.zb), zt: r4(set.zt), n: set.s.length });
    for (let w = 0; w < 2; w++) {
      const start = pics[pics.length - 1], wset = setOf(start);
      const r = c.run(blocksOf(100), () => { msd[half].push(travel(origin, set.s)); }); e.push(...r.e); t.push(...r.t);
      pics.push(picture(c));
      windows.push(stayedSet(start, pics[pics.length - 1], wset.s));
    }
    const tt = msd[half].map((_, k) => (k + 1) * BLOCK * DT), fit = line(tt, msd[half]);
    say(`${unit} half ${half + 1}: D ${(fit.slope / 4.0).toFixed(5)} A^2/ps from ${set.s.length} oxygens of the slab's middle half (${set.zb.toFixed(1)} to ${set.zt.toFixed(1)} A); the share that stays ${windows.slice(-2).map((x) => x.share.toFixed(4)).join(', ')}`);
  }
  const l16 = layers16(c.oxygens(), c.n, c.side);
  say(`${unit}: E ${mean(e).toFixed(2)} +- ${sem(e).toFixed(2)} kJ/mol at ${mean(t).toFixed(2)} K; four neighbours ${l16.all.toFixed(3)}; ${c.steps} steps, ${lapse(t0, c.steps)}`);
  put(unit, { T, nz: 5, side, rise, melt: ml, wait_x: WAIT_X, wait, e, t, msd, sets, windows, four: r4(l16.all), pictures: pics, ...c.seal() });
}
// the share of a set's oxygens that stay within 1.0 A between two pictures, the set's mean travel taken off
export function stayedSet(p0, p1, set) {
  const m = [0.0, 0.0, 0.0];
  for (const q of set) for (let k = 0; k < 3; k++) m[k] += (p1[3 * q + k] - p0[3 * q + k]) / set.length;
  let ns = 0;
  for (const q of set) { const ex = p1[3 * q] - p0[3 * q] - m[0], ey = p1[3 * q + 1] - p0[3 * q + 1] - m[1], ez = p1[3 * q + 2] - p0[3 * q + 2] - m[2]; if (ex * ex + ey * ey + ez * ez <= 1.0) ns++; }
  return { ns, of: set.length, share: ns / set.length };
}

// ---- the row from the files -----------------------------------------------------------------------------------------
const WATER = [115.0, 14.0, 6.0, 0.0375, 0.075, 273.0];
const fx = (x, k = 4) => (Number.isFinite(x) ? x.toFixed(k) : String(x));
const verdict = (ok) => (ok ? 'held' : 'MISSED');

// erf by its series (the clock gate's own) under 2, and erfc by its continued fraction from 2 on
const erfSeries = (x) => { let term = x, sum = x; for (let n = 1; n < 80; n++) { term *= (-x * x) / n; sum += term / ((2 * n) + 1); } return (2.0 / Math.sqrt(Math.PI)) * sum; };
export const erfc = (x) => {
  if (x < 2.0) return 1.0 - erfSeries(x);
  let f = x; for (let k = 120; k >= 1; k--) f = x + (k / 2.0) / f;      // x + (1/2)/(x + 1/(x + (3/2)/(x + ...)))
  return Math.exp(-x * x) / (Math.sqrt(Math.PI) * f);
};
export const erf = (x) => (x < 2.0 ? erfSeries(x) : 1.0 - erfc(x));
// Neumann's root for a row, a face `under` kelvin under melting and water `over` kelvin over it
export function neumann(row, under, over) {
  const [alS, alL, ell, cS, cL] = row;
  const stS = (cS * under) / ell, stL = (cL * over) / ell, nu = Math.sqrt(alS / alL);
  const g = (lam) => ((stS * Math.exp(-lam * lam)) / erf(lam)) - (((stL / nu) * Math.exp(-(lam * nu) * (lam * nu))) / erfc(lam * nu)) - (lam * Math.sqrt(Math.PI));
  let lo = 1e-6, hi = 2.5;
  if (!(g(lo) > 0.0) || !(g(hi) < 0.0)) return NaN;
  for (let i = 0; i < 200; i++) { const mid = 0.5 * (lo + hi); if (g(mid) > 0.0) lo = mid; else hi = mid; }
  return 0.5 * (lo + hi);
}
// R10: the clock's `front` script on a row, the face 20 K under T_m and the water 4 K over it (CLOCK.md B11)
export function clockFront(row) {
  const c = new Col(false), X = c.X, P25 = 3n ** 25n, C2 = [P25 + 4n, P25 + 4n, 423644304721n], CFIN5 = 0x22E1000;
  const law = c.k('c_law', ...row);
  if (law !== 1) return { refused: 'c_law', why: X.c_why() };
  const tm = row[5], u0 = X.c_u(tm + 4.0), uf = X.c_u(tm - 20.0);
  const leaves = c.k('c_begin', C2[0], C2[1], C2[2], 24, 3, 1.0 / 12.0, 0.0, u0);
  if (leaves < 0) return { refused: 'c_begin', why: X.c_why() };
  if (c.k('c_face', 0, 1, uf) !== 0) return { refused: 'c_face', why: X.c_why() };
  const lam = neumann(row, 20.0, 4.0), rs = row[0] / Math.max(row[0], row[1]), reads = [];
  let worst = 0.0, rowsEqual = true;
  for (let i = 0; i < 67; i++) {
    const ticks = Number(c.k('c_tick', 64));
    if (ticks < 512) continue;
    const hs = new BigInt64Array(27);
    for (let jx = 0; jx < 27; jx++) hs[jx] = c.d.getBigInt64(CFIN5 + (16 * jx), true);
    for (let r = 1; r < 729 && rowsEqual; r++) for (let jx = 0; jx < 27; jx++) if (c.d.getBigInt64(CFIN5 + (16 * ((r * 27) + jx)), true) !== hs[jx]) { rowsEqual = false; break; }
    let ice = 0.0;
    for (let jx = 0; jx < 27; jx++) { const u = Number(c.d.getBigInt64(CFIN5 + (16 * ((((13 * 27) + 13) * 27) + jx)), true)) * (1.0 / 1099511627776.0); ice += u <= 0.0 ? 1.0 : (u >= row[2] ? 0.0 : 1.0 - (u / row[2])); }
    // Neumann's front in composites: 2 lambda sqrt(alpha_s t) / a, t = ticks Fo a^2 / max(alpha_s, alpha_l)
    const x = 2.0 * lam * Math.sqrt((rs * ticks) / 12.0), dv = Math.abs(ice - x);
    if (dv > worst) worst = dv;
    reads.push({ ticks, ice, neumann: x });
  }
  return { row, lambda: lam, rs, leaves, reads, worst, rowsEqual, ok: Number.isFinite(lam) && rowsEqual && worst <= 0.5, refusals: X.c_refusals(), c_digest: S.hex64(X.c_digest()), ops_fnv: S.hex64(c.h) };
}

// the whole reading: every number the files give, its error and its bar. `need` false leaves a missing part out.
export function reading(getUnit) {
  const R = { bars: [], notes: [] };
  const bar = (part, what, ok, text) => { R.bars.push({ part, what, ok, text }); };
  const r1 = getUnit('R1');
  if (!r1) return R;
  R.side = r1.side_star; R.rise = r1.rise_star; R.r1 = r1;
  {
    const lo = Math.min(...r1.sides.map((r) => r.side)), hi = Math.max(...r1.sides.map((r) => r.side));
    bar('R1', 'the parabola\'s lowest point lies inside the sides tried', r1.curve > 0 && r1.side_star >= lo && r1.side_star <= hi, `side* ${fx(r1.side_star)} A in ${lo} to ${hi} A; rise* ${fx(r1.rise_star)} A, ${fx(r1.rise_star / r1.rise_ideal)} of side* sqrt(3)/5`);
  }
  // R2: each laying's own bulk energy (E_10 - E_5)/600 and its own slopes; the mean over the layings and the
  // error of that mean from their spread. The blocks' own errors are carried beside.
  {
    const lay = [];
    for (let k = 0; k < LAYINGS; k++) { const p = getUnit(`R2:5:${k}`), q = getUnit(`R2:10:${k}`); if (p && q) lay.push({ k, p, q }); }
    if (lay.length >= 2) {
      const per = lay.map(({ k, p, q }) => {
        const es = T_ICE.map((T, i) => ({ T, t: 0.5 * (p.temps[i].t + q.temps[i].t), e: (q.temps[i].e - p.temps[i].e) / 600.0, blocks: Math.sqrt(q.temps[i].e_err ** 2 + p.temps[i].e_err ** 2) / 600.0, e5: p.temps[i].e, e10: q.temps[i].e }));
        const sl = (i, j) => (es[j].e - es[i].e) / (es[j].t - es[i].t);
        return { k, es, method: sl(0, 1), cs: sl(2, 3), blocks_cs: Math.sqrt(es[3].blocks ** 2 + es[2].blocks ** 2) / (es[3].t - es[2].t) };
      });
      const over = (f) => { const v = per.map(f); return { mean: mean(v), err: sem(v), each: v }; };
      const es = T_ICE.map((T, i) => { const e = over((l) => l.es[i].e), t = over((l) => l.es[i].t), e5 = over((l) => l.es[i].e5), e10 = over((l) => l.es[i].e10); return { T, t: t.mean, e: e.mean, err: e.err, each: e.each, blocks: Math.sqrt(mean(per.map((l) => l.es[i].blocks ** 2)) / per.length), spread5: sem(e5.each) * Math.sqrt(per.length), spread10: sem(e10.each) * Math.sqrt(per.length) }; });
      const chk = over((l) => l.method), cs = over((l) => l.cs);
      R.layings = per.length; R.es = es; R.c_s = cs.mean; R.c_s_err = cs.err; R.c_s_each = cs.each; R.method = { slope: chk.mean, err: chk.err, each: chk.each };
      R.c_s_blocks = Math.sqrt(mean(per.map((l) => l.blocks_cs ** 2)) / per.length);
      const at = (T) => over((l) => l.es[3].e + l.cs * (T - l.es[3].t));
      R.e_s = (T) => at(T).mean;
      R.e_s_err = (T) => at(T).err;
      bar('R2', 'the slope from 40 to 80 K within 4% of 6 K_B', Math.abs(chk.mean / (6 * KB) - 1.0) <= 0.04, `${fx(chk.mean, 5)} +- ${fx(chk.err, 5)} kJ/mol/K over ${per.length} layings (${chk.each.map((v) => fx(v / (6 * KB), 4)).join(', ')} of 6 K_B = ${fx(6 * KB, 5)}): ${fx(chk.mean / (6 * KB), 4)} of it`);
      bar('R2', 'the error of c_s under 3% of it', cs.err / cs.mean < 0.03, `c_s ${fx(cs.mean, 5)} +- ${fx(cs.err, 5)} kJ/mol/K over ${per.length} layings (${cs.each.map((v) => fx(v, 5)).join(', ')}): ${fx(100 * cs.err / cs.mean, 2)}%; by the blocks alone +- ${fx(R.c_s_blocks, 5)}`);
      R.notes.push(`R2: the bulk's energy at ${T_ICE.join(', ')} K: ${es.map((x) => `${fx(x.e, 4)} +- ${fx(x.err, 4)}`).join(', ')} kJ/mol a molecule (the error of the mean of ${per.length} layings; by the blocks alone ${es.map((x) => fx(x.blocks, 4)).join(', ')}); one column's energy spreads between layings by ${es.map((x) => fx(x.spread5, 1)).join(', ')} kJ/mol at 5 cells and ${es.map((x) => fx(x.spread10, 1)).join(', ')} at 10`);
    }
  }
  // R3
  const l5 = getUnit('R3:5'), l10 = getUnit('R3:10');
  if (l5 && l10) {
    const el = T_LIQ.map((T, i) => { const p = l5.temps[i], q = l10.temps[i]; return { T, t: 0.5 * (p.t + q.t), e: (q.e - p.e) / 600.0, err: Math.sqrt(q.e_err ** 2 + p.e_err ** 2) / 600.0, settled: p.settled.ok && q.settled.ok, e5: p.e, e5_err: p.e_err, e10: q.e }; });
    const out180 = !el[4].settled;
    const use = out180 ? el.slice(0, 4) : el;
    const par = parabola(use.map((p) => p.t), use.map((p) => p.e));
    const four = el.slice(0, 4), cl = lineErr(four.map((p) => p.t), four.map((p) => p.e), four.map((p) => p.err));
    R.el = el; R.par = par; R.c_l = cl.slope; R.c_l_err = cl.err; R.out180 = out180;
    R.c_l_at = [par.slope(180.0), par.slope(300.0)];
    bar('R3', 'the error of c_l under 5% of it', cl.err / cl.slope < 0.05, `c_l ${fx(cl.slope, 5)} +- ${fx(cl.err, 5)} kJ/mol/K from 200 to 300 K: ${fx(100 * cl.err / cl.slope, 2)}%; the parabola's slope ${fx(R.c_l_at[0], 5)} at 180 K and ${fx(R.c_l_at[1], 5)} at 300 K`);
    bar('R3', 'at 180 K the last two parts of ten agree with the first two within their errors', !out180, `columns of 5 and 10: ${[l5, l10].map((u) => `${fx(u.temps[4].settled.apart, 2)} against ${fx(u.temps[4].settled.bar, 2)} after ${u.temps[4].runs_on} runs-on`).join('; ')}`);
    if (out180) R.notes.push('R3: 180 K did not settle in 900 ps and is left out of the parabola');
  }
  // R8 and the liquid below 180 K
  const r8 = T_FRONT.map((T) => getUnit(`R8:${T}`));
  if (r8.every(Boolean) && R.el) {
    // R3's ends at 180 K: the column of five's energy less 600 molecules of the liquid inside (at 200 K when
    // 180 K is left out)
    const at180 = R.out180 ? R.el[3] : R.el[4], endsE = at180.e5 - 600.0 * at180.e;
    if (R.out180) R.notes.push('R8: the ends are R3\'s at 200 K, 180 K being left out');
    R.r8 = r8.map((u) => {
      const tt = u.msd[0].map((_, k) => (k + 1) * BLOCK * DT), D = u.msd.map((m) => line(tt, m).slope / 4.0);
      const pf = u.windows.map((w) => w.share), ts = u.e.map((_, k) => (k + 0.5) * BLOCK * DT * 1e-3), es = line(ts, u.e);
      // E's slope from ten parts of the read, so that neighbouring blocks' likeness does not shrink its error
      const k = Math.floor(u.e.length / 10), parts = Array.from({ length: 10 }, (_, i) => mean(u.e.slice(i * k, (i + 1) * k))), pt = parts.map((_, i) => (i + 0.5) * k * BLOCK * DT * 1e-3), ps = line(pt, parts);
      return { T: u.T, t: mean(u.t), D: 0.5 * (D[0] + D[1]), D_half: D, D_err: 0.5 * Math.abs(D[0] - D[1]), pf: mean(pf), pf_err: sem(pf), e: mean(u.e), e_err: sem(u.e), e_slope: ps.slope, e_slope_err: ps.err, e_slope_blocks: es.slope,
        el: (mean(u.e) - endsE) / 600.0, el_err: Math.sqrt(sem(u.e) ** 2 + at180.e5_err ** 2 + (600.0 * at180.err) ** 2) / 600.0 };
    });
    for (const p of R.r8) {
      bar('R8', `${p.T} K: D's two halves agree within a fifth`, Math.abs(p.D_half[0] - p.D_half[1]) <= 0.2 * p.D, `D ${fx(p.D_half[0], 5)} and ${fx(p.D_half[1], 5)} A^2/ps; the share that stays ${fx(p.pf, 4)} +- ${fx(p.pf_err, 4)}`);
      bar('R8', `${p.T} K: the liquid's own slope of E within two of its errors of 0`, Math.abs(p.e_slope) <= 2.0 * p.e_slope_err, `${fx(p.e_slope, 1)} +- ${fx(p.e_slope_err, 1)} kJ/mol/ns`);
    }
    // below 180 K the liquid's energy is the line from R3's parabola at 180 K with the least-squares slope through
    // R8's 172 and 176 K and that point
    const p180 = R.par.at(180.0), lo = lineErr([R.r8[0].t, R.r8[1].t, 180.0], [R.r8[0].el, R.r8[1].el, p180], [R.r8[0].el_err, R.r8[1].el_err, at180.err]);
    R.el_low = { slope: lo.slope, err: lo.err, at180: p180, at180_err: at180.err };
    R.e_l = (T) => (T >= 180.0 ? R.par.at(T) : p180 + lo.slope * (T - 180.0));
    R.e_l_err = (T) => (T >= 180.0 ? Math.max(...R.el.map((q) => q.err)) : Math.sqrt(at180.err ** 2 + (lo.err * (T - 180.0)) ** 2));
  } else if (R.par) {
    R.e_l = (T) => R.par.at(T);
    R.e_l_err = () => Math.max(...R.el.map((q) => q.err));
    R.notes.push('R8 is not read: below 180 K the liquid\'s energy is R3\'s parabola carried on');
  }
  if (R.e_l && R.e_s) R.de = (T) => R.e_l(T) - R.e_s(T);
  // R4, R5
  const r4u = getUnit('R4'), r5u = getUnit('R5');
  const alpha = (q, side, c, cErr) => { const b = conductBars({ ...q, side }); const a = b.kappa / (b.rho * c), rel = Math.sqrt(b.rel_err ** 2 + (cErr / c) ** 2); return { ...b, c, alpha: a, alpha_err: a * rel, rel }; };
  if (r4u && R.par) {
    const A = [r4u.first, r4u.second].map((q) => { const b0 = conductBars({ ...q, side: r4u.side }); return alpha(q, r4u.side, R.par.slope(b0.t_mean), R.c_l_err); });
    R.alpha_l_300 = A[0]; R.alpha_l = A[1];
    A.forEach((a, i) => {
      const nm = i ? 'zones at 240 and 200 K' : 'zones at 330 and 270 K';
      bar('R4', `${nm}: the heats balance within a tenth`, a.balance_ok, `in ${fx(a.heat0, 2)}, out ${fx(a.heat1, 2)} kJ/mol over ${fx(a.ps, 0)} ps: ${fx(a.balance, 4)}`);
      bar('R4', `${nm}: the two halves' I agree within a tenth`, a.halves_ok, `${fx(a.I_half[0], 3)} and ${fx(a.I_half[1], 3)} kJ/mol/ps: ${fx(a.halves, 4)}`);
      bar('R4', `${nm}: the error of alpha_l under a tenth of it`, a.rel < 0.1, `alpha_l ${fx(a.alpha, 3)} +- ${fx(a.alpha_err, 3)} A^2/ps at ${fx(a.t_mean, 1)} K (I ${fx(a.I, 3)} +- ${fx(a.I_err, 3)}, slope ${fx(a.g, 4)} +- ${fx(a.g_err, 4)} K/A, rho ${fx(a.rho, 5)} /A^3, c ${fx(a.c, 5)})`);
    });
  }
  if (r5u && R.c_s) {
    const a = alpha(r5u.first, r5u.side, R.c_s, R.c_s_err); R.alpha_s = a;
    bar('R5', 'the heats balance within a tenth', a.balance_ok, `in ${fx(a.heat0, 2)}, out ${fx(a.heat1, 2)} kJ/mol over ${fx(a.ps, 0)} ps: ${fx(a.balance, 4)}`);
    bar('R5', 'the two halves\' I agree within a tenth', a.halves_ok, `${fx(a.I_half[0], 3)} and ${fx(a.I_half[1], 3)} kJ/mol/ps: ${fx(a.halves, 4)}`);
    R.notes.push(`R5: alpha_s ${fx(a.alpha, 2)} +- ${fx(a.alpha_err, 2)} A^2/ps at ${fx(a.t_mean, 1)} K is the column's own path's, a lower bound of the bulk's`);
  }
  // R6, R7
  const r6 = T_FRONT.map((T) => getUnit(`R6:${T}`));
  if (r6.every(Boolean) && R.r8 && R.de) {
    R.r6 = r6.map((u, i) => {
      const pf = R.r8[i].pf, N = u.n, nw = u.windows.length, tw = u.windows.map((_, w) => (w + 0.5) * 0.1);
      // the ice's own share that stays within 1.0 A over a window: the middle two cells' count over their 240, its
      // mean over the run's windows (BENCH.md B12, R6). At a share of 1 the ice below is the count's (N_s - p_f N)/(1 - p_f).
      const mid = u.windows.map((w) => w.mid), ps = mean(mid) / 240.0, psErr = sem(mid) / 240.0;
      const ns = u.windows.map((w) => w.ns), fN = line(tw, ns);
      const ice = ns.map((x) => (x - pf * N) / (ps - pf));
      const Rv = -fN.slope / (ps - pf), Rerr = fN.err / (ps - pf);
      // left out: the middle is not ice (its share that stays is under a half), or the line through the middle two
      // cells' counts falls over the run by more than 3 of the 240 and three of the fall's own error
      const fm = line(tw, mid), span = tw[nw - 1] - tw[0], fall = -fm.slope * span, fallErr = fm.err * span;
      const out = ps < 0.5 || fall > 3.0 + 3.0 * fallErr;
      // E's slope from ten parts of the read
      const k = Math.floor(u.e.length / 10), parts = Array.from({ length: 10 }, (_, j) => mean(u.e.slice(j * k, (j + 1) * k))), pt = parts.map((_, j) => (j + 0.5) * k * BLOCK * DT * 1e-3), es = line(pt, parts);
      const de = R.de(u.T);
      const last = u.four[u.four.length - 1], first = u.four[u.four.length - 1 - 50 * nw] ?? u.four[0];
      return { T: u.T, t: mean(u.t), windows: nw, wait_x: u.wait_x ?? 1, ns, mid, ps, ps_err: psErr, pf, ice, R: Rv, R_err: Rerr, v: (Rv * R.rise) / 240.0, v_err: (Rerr * R.rise) / 240.0,
        fall, fall_err: fallErr, out,
        as_written: { R: -fN.slope / (1.0 - pf), R_err: fN.err / (1.0 - pf), least: Math.min(...mid), out: Math.min(...mid) < 240 - 3 },
        e_slope: es.slope, e_slope_err: es.err, de, e_from_R: Rv * de, four: [first.all, last.all], four_first: first.share, four_last: last.share };
    });
    const stand = R.r6.filter((p) => !p.out), over3 = stand.filter((p) => p.R > 3.0 * p.R_err);
    bar('R6', 'four or more of the five R are over three of their errors', over3.length >= 4, R.r6.map((p) => `${p.T} K: ${fx(p.R, 1)} +- ${fx(p.R_err, 1)} a ns over ${p.windows} windows (${fx(p.v, 2)} +- ${fx(p.v_err, 2)} A/ns a front)${p.out ? ' (left out)' : ''}`).join('; '));
    bar('R6', 'no run is left out below 184 K', !R.r6.some((p) => p.out && p.T < 184), R.r6.map((p) => `${p.T} K: of the middle two cells' 240, ${fx(240 * p.ps, 1)} +- ${fx(240 * p.ps_err, 1)} stay in a window; their line falls ${fx(p.fall, 1)} +- ${fx(p.fall_err, 1)} over the run`).join('; '));
    R.notes.push('R6 by the rule as first written (the ice counted as all staying, a run left out when a window\'s middle two cells lose more than 3 of 240): ' + R.r6.map((p) => `${p.T} K: R ${fx(p.as_written.R, 1)} +- ${fx(p.as_written.R_err, 1)} a ns, the least kept ${p.as_written.least} of 240${p.as_written.out ? ', left out' : ''}`).join('; '));
    for (const p of stand) bar('R6', `${p.T} K: E's slope is R times the heat of melting within three of the two errors together`, Math.abs(p.e_slope - p.e_from_R) <= 3.0 * Math.sqrt(p.e_slope_err ** 2 + (p.R_err * p.de) ** 2), `E's slope ${fx(p.e_slope, 1)} +- ${fx(p.e_slope_err, 1)} kJ/mol/ns against ${fx(p.e_from_R, 1)} +- ${fx(p.R_err * p.de, 1)} (the heat of melting ${fx(p.de, 3)} kJ/mol)`);
    // R7: the bound, and the estimate by the rate law
    R.bound = over3.length ? Math.min(...over3.map((p) => p.T)) : NaN;
    if (stand.length >= 3) {
      const pts = stand.map((p) => { const d = R.r8.find((q) => q.T === p.T); const y = (p.v * 1e-3) / d.D; return { T: p.t, y, s: Math.abs(y) * Math.sqrt((p.v_err / p.v) ** 2 + (d.D_err / d.D) ** 2 + 1e-12) || (p.v_err * 1e-3) / d.D }; });
      for (const q of pts) if (!(q.s > 0)) q.s = 1e-9;
      // g(T) = (1/K_B) integral of de(T')/T'^2 from T_m to T, by Simpson's rule on 200 parts
      const g = (tm, T) => { const n = 200, h = (T - tm) / n; let s = 0.0; for (let i = 0; i <= n; i++) { const x = tm + i * h, w = (i === 0 || i === n) ? 1 : (i % 2 ? 4 : 2); s += w * R.de(x) / (x * x); } return (s * h) / (3.0 * KB); };
      const chi = (tm) => { let a = 0.0, b = 0.0; const f = pts.map((q) => 1.0 - Math.exp(-g(tm, q.T))); pts.forEach((q, i) => { a += (q.y * f[i]) / (q.s * q.s); b += (f[i] * f[i]) / (q.s * q.s); }); const C = a / b; let c2 = 0.0; pts.forEach((q, i) => { c2 += ((q.y - C * f[i]) / q.s) ** 2; }); return { c2, C }; };
      let best = { c2: Infinity }, grid = [];
      for (let tm = 100.0; tm <= 195.0 + 1e-9; tm += 0.05) { const c = chi(tm); grid.push([tm, c.c2]); if (c.C > 0.0 && c.c2 < best.c2) best = { ...c, tm }; }
      if (Number.isFinite(best.c2)) {
        const inside = grid.filter(([, c2]) => c2 <= best.c2 + 1.0).map(([tm]) => tm), lo = Math.min(...inside), hi = Math.max(...inside);
        R.T_m = best.tm; R.T_m_lo = lo; R.T_m_hi = hi; R.T_m_err = 0.5 * (hi - lo); R.C = best.C; R.chi2 = best.c2; R.fit_points = pts;
        bar('R7', 'the estimate\'s error is 6 K or less', R.T_m_err <= 6.0, `T_m ${fx(R.T_m, 2)} K, the sum of squares within 1 of its least from ${fx(lo, 2)} to ${fx(hi, 2)} K; C ${fx(R.C, 4)} /A; the sum of squares ${fx(R.chi2, 2)} on ${pts.length} runs`);
        bar('R7', 'the estimate lies under the bound', R.T_m < R.bound, `the bound ${R.bound} K: the lowest T of R6 whose R is over three of its errors`);
      } else R.notes.push('R7: no T_m with a rate above 0 fits the runs: the estimate is not made');
    } else R.notes.push('R7: fewer than three runs of R6 stand: the row carries the bound alone and the estimate is not made');
  }
  // R9
  if (R.de && (R.T_m || R.bound)) {
    const at = (T, tErr) => { const l = R.de(T), dl = (R.de(T + 0.5) - R.de(T - 0.5)); return { T, ell: l, err: Math.sqrt(R.e_l_err(T) ** 2 + R.e_s_err(T) ** 2 + (dl * tErr) ** 2), slope: dl }; };
    if (R.T_m) { R.ell = at(R.T_m, R.T_m_err); bar('R9', 'the error of ell, with T_m\'s carried through, under a quarter of it', R.ell.err < 0.25 * R.ell.ell, `ell ${fx(R.ell.ell, 3)} +- ${fx(R.ell.err, 3)} kJ/mol at the estimate ${fx(R.T_m, 2)} K`); }
    if (Number.isFinite(R.bound)) R.ell_bound = at(R.bound, 0.0);
  }
  // the row
  if (R.alpha_s && R.alpha_l && R.ell && R.c_s && R.c_l && R.T_m) R.row = [R.alpha_s.alpha, R.alpha_l.alpha, R.ell.ell, R.c_s, R.c_l, R.T_m];
  return R;
}

function unitRead() {
  const scaled = [];
  const R = reading((u) => { const j = get(u, false); if (j && j.scale !== 1) scaled.push(u); return j; });
  if (scaled.length && !argv.includes('--trial')) throw new Error(`made at a scale other than 1: ${scaled.join(', ')}; these are trials of the program and no reading (--trial reads them as a trial)`);
  begin('read');
  say(`row5k read: kernel_s5k.wasm sha256 ${wasmSha()}`);
  if (scaled.length) say(`A TRIAL: ${scaled.length} files were made at a scale other than 1. Nothing below is a reading.`);
  for (const b of R.bars) say(`${b.part} ${verdict(b.ok)}: ${b.what}. ${b.text}`);
  for (const n of R.notes) say(`note: ${n}`);
  const names = ['alpha_s (A^2/ps)', 'alpha_l (A^2/ps)', 'ell (kJ/mol)', 'c_s (kJ/mol/K)', 'c_l (kJ/mol/K)', 'T_m (K)'];
  const got = [R.alpha_s ? [R.alpha_s.alpha, R.alpha_s.alpha_err] : null, R.alpha_l ? [R.alpha_l.alpha, R.alpha_l.alpha_err] : null, R.ell ? [R.ell.ell, R.ell.err] : null,
    R.c_s ? [R.c_s, R.c_s_err] : null, R.c_l ? [R.c_l, R.c_l_err] : null, R.T_m ? [R.T_m, R.T_m_err] : null];
  say('the row            the model\'s            WATER\'s');
  names.forEach((nm, i) => say(`${nm.padEnd(18)} ${(got[i] ? `${fx(got[i][0], 5)} +- ${fx(got[i][1], 5)}` : 'not read').padEnd(22)} ${WATER[i]}`));
  if (Number.isFinite(R.bound)) say(`T_m's upper bound ${R.bound} K${R.ell_bound ? `; ell at the bound ${fx(R.ell_bound.ell, 3)} kJ/mol` : ''}`);
  let front = null;
  if (R.row) {
    front = clockFront(R.row);
    if (front.refused) say(`R10 MISSED: the clock refuses the row at ${front.refused} with code ${front.why}`);
    else say(`R10 ${verdict(front.ok)}: the ice of a row within 0.5 composites of Neumann's at every read. lambda ${fx(front.lambda, 6)}; ${front.reads.length} reads, ticks ${front.reads[0].ticks} to ${front.reads[front.reads.length - 1].ticks}; the most apart ${fx(front.worst, 4)} composites; the 729 rows ${front.rowsEqual ? 'are' : 'are NOT'} one row by bits; at the last read ${fx(front.reads[front.reads.length - 1].ice, 4)} against ${fx(front.reads[front.reads.length - 1].neumann, 4)}`);
  } else say('R10 not run: the row is not whole');
  const held = R.bars.filter((b) => b.ok).length;
  say(`bars: ${held} of ${R.bars.length} held`);
  const plain = JSON.parse(JSON.stringify({ ...R, r1: undefined, e_s: undefined, e_l: undefined, de: undefined, e_s_err: undefined, par: R.par ? { x0: R.par.x0, a: R.par.a, b: R.par.b, c: R.par.c } : undefined }));
  fs.writeFileSync(join(OUT, 'row.json'), JSON.stringify({ kernel_sha256: wasmSha(), water: WATER, ...plain, front }, null, 1) + '\n');
}

// ---- the units' list ------------------------------------------------------------------------------------------------
const PARTS = {
  R1: [['R1', unitR1]],
  R2: [10, 5].flatMap((nz) => Array.from({ length: LAYINGS }, (_, k) => [`R2:${nz}:${k}`, () => unitR2(nz, k)])),
  R3: [5, 10].map((nz) => [`R3:${nz}`, () => unitR3(nz)]),
  R4: [['R4', unitR4]],
  R5: [['R5', unitR5]],
  R6: T_FRONT.map((T) => [`R6:${T}`, () => unitR6(T)]),
  R8: T_FRONT.map((T) => [`R8:${T}`, () => unitR8(T)]),
};
if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  const all = Object.values(PARTS).flat();
  if (UNIT === 'list') { for (const [u] of all) console.log(u); process.exit(0); }
  if (UNIT === 'read') { unitRead(); process.exit(0); }
  const run = PARTS[UNIT] ?? all.filter(([u]) => u === UNIT || u.startsWith(UNIT + ':'));
  if (!run.length) { console.log('usage: node row5k.mjs <R1 | R2[:5|:10[:k]] | R3[:5|:10] | R4 | R5 | R6[:T] | R8[:T] | read | list> [--out DIR] [--scale S]'); process.exit(2); }
  for (const [, f] of run) f();
  process.exit(0);
}
