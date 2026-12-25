// The measuring program of S5k (briefs/BENCH.md B12 and section 6): the kernel's own water measured on the bench.
// usage: node row5k.mjs <part> [selector] [options]      (from engine/kernel)
//   R1                 the lattice: side* and rise*                       [--sides a,b,c,d,e]
//   R2 5 | R2 10       the ice's energy, a column of 5 or of 10 cells;    R2 with no selector makes c_s from the two
//   R3 5 | R3 10       the liquid's energy, the same two columns;         R3 with no selector makes c_l from the two
//   R4                 the liquid's conduction, at 300 K and at 220 K
//   R5                 the ice's conduction, at 120 K
//   R6 <T>             a column of 8 cells with two melted ends at T: the fronts   [--wait ps] [--windows n]
//                      [--dump file] keeps the memory at the end; R6 <T> --from file --windows n reads n more windows
//   R8 <T>             the liquid beside the fronts at T                           [--wait ps]
//   R7, R9             the melting temperature and the heat of melting (from the files)
//   read               the row beside real water's, every number with its error (from the files)
// R10, the clock's front on the row, is not written in this file.
// One process a part, from the boot. A part writes s5k_runs/out/<part>.json and a line a reading, kept in
// s5k_runs/out/<part>.log too. A part that needs an earlier part reads its file and stops when it is absent.
// --scale f shortens every time by f (a trial of the program: its files carry the scale, and no later part and no
// row is made from a file whose scale is not 1); --out dir writes elsewhere; --module path runs another module.
// The numbers of B12: a step is 2.5 fs; the energy E = m_e_pot + m_e_kin is read every 8 steps; a block is 800
// steps (2 ps); a mean is over blocks and its error is the blocks' standard error; a column is laid at (side*,
// rise*) with 40 A of room past each end and held (k_hold), with S5's bath at tau 0.5 ps unless a part says so.
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import * as S from './scripts5k.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const VALUED = new Set(['--module', '--out', '--scale', '--sides', '--wait', '--windows', '--dump', '--from']);
const opt = (name, dflt = null) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const words = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && VALUED.has(argv[i - 1])));
const PART = words[0], SEL = words[1] ?? null;
const SCALE = Number(opt('--scale', '1'));
const OUT = opt('--out') ? resolve(opt('--out')) : join(here, 's5k_runs', 'out');
const wasmPath = opt('--module') ?? join(here, 'kernel_s5k.wasm');
if (!PART || !(SCALE > 0)) { console.log('usage: node row5k.mjs <part> [selector] [options]; the parts are in this file\'s head'); process.exit(2); }

const STEPS_PS = 400, EVERY = 8, DT = S.DT, K_B = 0.0083144626;
const BLOCK = Math.max(EVERY, Math.round((800 * SCALE) / EVERY) * EVERY);
// the steps of t ps, a whole number of blocks
const ps = (t) => Math.max(BLOCK, Math.round((t * STEPS_PS * SCALE) / BLOCK) * BLOCK);
const NAME = SEL ? `${PART}_${SEL}` : PART;
mkdirSync(OUT, { recursive: true });
const logPath = join(OUT, `${NAME}.log`);
if (!opt('--from')) writeFileSync(logPath, '');
const log = (s) => { console.log(s); appendFileSync(logPath, `${s}\n`); };
const bytes = readFileSync(wasmPath);
const MOD = new WebAssembly.Module(bytes);
const MODULE = { file: basename(wasmPath), sha256: createHash('sha256').update(bytes).digest('hex') };
const save = (o, name = NAME) => writeFileSync(join(OUT, `${name}.json`), `${JSON.stringify({ part: name, module: MODULE, scale: SCALE, ...o })}\n`);
function load(name) {
  const p = join(OUT, `${name}.json`);
  if (!existsSync(p)) { log(`${NAME}: ${name}.json is absent; run that part first`); process.exit(1); }
  const o = JSON.parse(readFileSync(p, 'utf8'));
  if (o.scale !== SCALE) { log(`${NAME}: ${name}.json was made at scale ${o.scale}, this run is at ${SCALE}`); process.exit(1); }
  if (o.module.sha256 !== MODULE.sha256) { log(`${NAME}: ${name}.json was read on another module`); process.exit(1); }
  return o;
}
const f = (x, k = 4) => (typeof x === 'number' && Number.isFinite(x) ? x.toFixed(k) : String(x));

// ---- arithmetic ---------------------------------------------------------------------------------------------------
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
// a mean and its standard error over values taken as independent
function stat(a) {
  const mu = mean(a);
  let v = 0;
  for (const x of a) v += (x - mu) * (x - mu);
  return { mean: mu, err: a.length > 1 ? Math.sqrt(v / (a.length - 1) / a.length) : NaN, n: a.length };
}
// the least-squares line y = a + b x; the slope's error from the scatter about the line
function line(xs, ys) {
  const n = xs.length, mx = mean(xs), my = mean(ys);
  let sxx = 0, sxy = 0;
  for (let i = 0; i < n; i++) { sxx += (xs[i] - mx) * (xs[i] - mx); sxy += (xs[i] - mx) * (ys[i] - my); }
  const b = sxy / sxx, a = my - b * mx;
  let rss = 0;
  for (let i = 0; i < n; i++) { const r = ys[i] - (a + b * xs[i]); rss += r * r; }
  return { a, b, err: n > 2 ? Math.sqrt(rss / (n - 2) / sxx) : NaN, mx, sxx };
}
// the slope of the least-squares line with each point's own error carried through
function slopeWith(xs, ys, es) {
  const l = line(xs, ys);
  let v = 0;
  for (let i = 0; i < xs.length; i++) v += ((xs[i] - l.mx) * es[i]) * ((xs[i] - l.mx) * es[i]);
  return { ...l, perr: Math.sqrt(v) / l.sxx };
}
// the least-squares parabola y = c0 + c1 (x - x0) + c2 (x - x0)^2, x0 the mean of xs (three points: through them)
function parabola(xs, ys) {
  const x0 = mean(xs), s = [0, 0, 0, 0, 0], t = [0, 0, 0];
  for (let i = 0; i < xs.length; i++) { const u = xs[i] - x0; let p = 1; for (let k = 0; k < 5; k++) { s[k] += p; if (k < 3) t[k] += p * ys[i]; p *= u; } }
  // the normal equations, by Cramer's rule
  const det3 = (m) => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
  const A = [s[0], s[1], s[2], s[1], s[2], s[3], s[2], s[3], s[4]], d = det3(A);
  const col = (k) => { const m = A.slice(); m[k] = t[0]; m[3 + k] = t[1]; m[6 + k] = t[2]; return det3(m) / d; };
  const c = [col(0), col(1), col(2)];
  return { x0, c, at: (x) => c[0] + c[1] * (x - x0) + c[2] * (x - x0) * (x - x0), slope: (x) => c[1] + 2 * c[2] * (x - x0), low: x0 - c[1] / (2 * c[2]) };
}

// ---- the module's calls ---------------------------------------------------------------------------------------------
function open() { const m = S.fresh(MOD); m.X.m_boot(); m.X.k_reset(); m.steps = 0; return m; }
function lay(m, nz, side, rise, head = 40.0) {
  if (m.X.k_column(nz, side, rise, head, BigInt.asIntN(64, m.env.fnvIce)) !== 1) throw new Error(`k_column refused with code ${m.X.k_why()}`);
  m.X.k_hold(1);
  m.nz = nz; m.side = side; m.n = m.X.m_n();
}
const bath = (m, t, tau = 0.5) => m.X.m_set_bath(1, t, tau);
const bathOff = (m) => m.X.m_set_bath(0, 300.0, 0.5);
function step(m, n) { if (m.X.k_steps(n) !== 0) throw new Error(`k_steps refused with code ${m.X.k_why()}`); m.steps += n; }
function zone(m, i, on, lo, hi, t0, tau) { if (m.X.k_zone(i, on, lo, hi, t0, tau) !== 0) throw new Error(`k_zone refused with code ${m.X.k_why()}`); }
function setBins(m, nb, lo, hi) { if (m.X.k_bins(nb, lo, hi) !== 0) throw new Error(`k_bins refused with code ${m.X.k_why()}`); }
const E = (m) => m.X.m_e_pot() + m.X.m_e_kin();
// `steps` steps with the energy and the temperature read every 8: the blocks' means; each(s) after every 8 steps
function readE(m, steps, each = null) {
  const blocks = [], temps = [];
  let sum = 0, tsum = 0, cnt = 0;
  for (let s = EVERY; s <= steps; s += EVERY) {
    step(m, EVERY);
    sum += E(m); tsum += m.X.m_temp(); cnt++;
    if (each) each(s);
    if (cnt === BLOCK / EVERY) { blocks.push(sum / cnt); temps.push(tsum / cnt); sum = 0; tsum = 0; cnt = 0; }
  }
  return { blocks, ...stat(blocks), temp: mean(temps) };
}
// the oxygens' places
function oxygens(m) {
  const n = m.n, p = new Float64Array(3 * n), d = m.d;
  for (let q = 0; q < n; q++) { const at = S.R5 + 72 * q; p[3 * q] = d.getFloat64(at, true); p[3 * q + 1] = d.getFloat64(at + 8, true); p[3 * q + 2] = d.getFloat64(at + 16, true); }
  return p;
}
// the slab's two ends: the 2nd and the 98th of a hundred of the oxygens' heights
function ends(p, n) {
  const zs = Array.from({ length: n }, (_, q) => p[3 * q + 2]).sort((a, b) => a - b);
  return { zb: zs[Math.floor(0.02 * n)], zt: zs[Math.floor(0.98 * n)] };
}
// every molecule's count of oxygens within 3.3 A, the box closed along x and y
function neighbours(p, n, side) {
  const nb = new Uint8Array(n), c2 = 3.3 * 3.3;
  for (let i = 0; i < n; i++) {
    const xi = p[3 * i], yi = p[3 * i + 1], zi = p[3 * i + 2];
    for (let j = i + 1; j < n; j++) {
      const dz = zi - p[3 * j + 2];
      if (dz > 3.3 || dz < -3.3) continue;
      let dx = xi - p[3 * j], dy = yi - p[3 * j + 1];
      dx -= side * Math.round(dx / side); dy -= side * Math.round(dy / side);
      if (dx * dx + dy * dy + dz * dz < c2) { nb[i]++; nb[j]++; }
    }
  }
  return nb;
}
// in nl layers of equal height from zb to zt: the molecules and those of them with four neighbours
function layers(p, n, side, zb, zt, nl = 16) {
  const nb = neighbours(p, n, side), cnt = new Array(nl).fill(0), four = new Array(nl).fill(0);
  let all4 = 0;
  for (let q = 0; q < n; q++) {
    if (nb[q] === 4) all4++;
    const l = Math.floor(((p[3 * q + 2] - zb) / (zt - zb)) * nl);
    if (l >= 0 && l < nl) { cnt[l]++; if (nb[q] === 4) four[l]++; }
  }
  return { cnt, four, all4 };
}
// the oxygens' travel since the tracker was made, the box's periods along x and y taken out of every increment
function tracker(m) {
  const last = oxygens(m), disp = new Float64Array(3 * m.n), side = m.side;
  return {
    disp,
    update() {
      const p = oxygens(m);
      for (let i = 0; i < p.length; i++) {
        let inc = p[i] - last[i];
        if (i % 3 !== 2) inc -= side * Math.round(inc / side);
        disp[i] += inc;
      }
      last.set(p);
      return p;
    },
  };
}
// the mean travel of the molecules of `who`
function meanTravel(disp, who) {
  const d = [0, 0, 0];
  for (const q of who) for (let c = 0; c < 3; c++) d[c] += disp[3 * q + c];
  return d.map((x) => x / who.length);
}
// melt (B12): 20 ps at 320 K, run on by 10 ps while a layer of 16 has a share of four neighbours over 0.45
function melt(m) {
  bath(m, 320.0);
  step(m, ps(20));
  let more = 0, worst = 0;
  for (;;) {
    const p = oxygens(m), e = ends(p, m.n), L = layers(p, m.n, m.side, e.zb, e.zt);
    worst = 0;
    for (let l = 0; l < 16; l++) if (L.cnt[l] >= 8) worst = Math.max(worst, L.four[l] / L.cnt[l]);
    if (!(worst > 0.45)) break;
    if (more >= 30) { if (SCALE === 1) throw new Error(`melt: a layer's share of four neighbours is ${f(worst)} after ${20 + 10 * more} ps at 320 K`); break; }
    step(m, ps(10)); more++;
  }
  log(`${NAME}: melt: ${20 + 10 * more} ps at 320 K; the largest share of four neighbours in a layer of 16 is ${f(worst)}`);
  return { ps: 20 + 10 * more, worst };
}

// ---- R1: the lattice ----------------------------------------------------------------------------------------------------
function R1() {
  const sides = (opt('--sides') ?? '21.6,21.9,22.2,22.5,22.8').split(',').map(Number);
  const one = (side) => {
    const m = open(), rise = (side * Math.sqrt(3.0)) / 5.0;
    lay(m, 5, side, rise);
    bath(m, 60.0);
    step(m, ps(4));
    const r = readE(m, ps(6));
    return { m, row: { side, rise, e: r.mean / m.n, e_err: r.err / m.n, temp: r.temp, blocks: r.blocks.map((b) => b / m.n) } };
  };
  const rows = [];
  for (const side of sides) {
    const { row } = one(side);
    rows.push(row);
    log(`R1: side ${f(side, 3)} A, rise ${f(row.rise)} A: ${f(row.e, 5)} +- ${f(row.e_err, 5)} kJ/mol a molecule over 6 ps at ${f(row.temp, 2)} K`);
  }
  // the parabola through the three lowest
  const three = [...rows].sort((a, b) => a.e - b.e).slice(0, 3).sort((a, b) => a.side - b.side);
  const pb = parabola(three.map((r) => r.side), three.map((r) => r.e));
  const star = pb.low, inside = pb.c[2] > 0 && star >= Math.min(...sides) && star <= Math.max(...sides);
  log(`R1: the parabola through the three lowest (${three.map((r) => f(r.side, 3)).join(', ')}) has its lowest point at ${f(star)} A: ${inside ? 'inside' : 'NOT inside'} the sides tried`);
  if (!inside) { save({ sides: rows, three: three.map((r) => r.side), side_star: star, inside }); return; }
  // at side*: the same 4 ps and 6 ps, then a further 6 ps for the cells' spacing along z, the two end cells left out
  const { m, row } = one(star);
  const sp = [];
  let sum = 0, cnt = 0;
  for (let s = EVERY; s <= ps(6); s += EVERY) {
    step(m, EVERY);
    const p = oxygens(m), c = [0, 0, 0, 0, 0];
    for (let q = 0; q < m.n; q++) c[Math.floor(q / 120)] += p[3 * q + 2] / 120.0;
    sum += (c[3] - c[1]) / 2.0; cnt++;
    if (cnt === BLOCK / EVERY) { sp.push(sum / cnt); sum = 0; cnt = 0; }
  }
  const rs = stat(sp), ideal = (star * Math.sqrt(3.0)) / 5.0;
  log(`R1: at side* ${f(star)} A: ${f(row.e, 5)} +- ${f(row.e_err, 5)} kJ/mol a molecule; rise* ${f(rs.mean, 5)} +- ${f(rs.err, 5)} A, ${f(rs.mean / ideal, 5)} of side* sqrt(3)/5`);
  save({ sides: rows, three: three.map((r) => r.side), side_star: star, inside, at_star: row, rise_star: rs.mean, rise_err: rs.err, rise_over_ideal: rs.mean / ideal });
}

// ---- R2: the ice's energy -------------------------------------------------------------------------------------------------
function R2raw(nz) {
  const r1 = load('R1'), m = open(), rows = [];
  lay(m, nz, r1.side_star, r1.rise_star);
  for (const t of [40.0, 80.0, 120.0, 140.0]) {
    bath(m, t);
    step(m, ps(10));
    const r = readE(m, ps(20));
    rows.push({ t, e: r.mean, e_err: r.err, temp: r.temp, blocks: r.blocks });
    log(`${NAME}: ${nz} cells at ${t} K: E ${f(r.mean, 3)} +- ${f(r.err, 3)} kJ/mol over ${r.n} blocks, mean temperature ${f(r.temp, 3)} K`);
  }
  save({ nz, n: m.n, rows });
}
function R2() {
  const a = load('R2_5'), b = load('R2_10'), dn = b.n - a.n, rows = [];
  for (let i = 0; i < a.rows.length; i++) rows.push({ t: a.rows[i].t, e: (b.rows[i].e - a.rows[i].e) / dn, err: Math.hypot(b.rows[i].e_err, a.rows[i].e_err) / dn });
  const at = (t) => rows.find((r) => r.t === t);
  const low = (at(80).e - at(40).e) / 40.0, lowErr = Math.hypot(at(80).err, at(40).err) / 40.0, six = 6.0 * K_B;
  const cs = (at(140).e - at(120).e) / 20.0, csErr = Math.hypot(at(140).err, at(120).err) / 20.0;
  for (const r of rows) log(`R2: e_s(${r.t} K) = ${f(r.e, 5)} +- ${f(r.err, 5)} kJ/mol a molecule`);
  log(`R2: the slope from 40 to 80 K is ${f(low, 5)} +- ${f(lowErr, 5)} kJ/mol/K, ${f(low / six, 4)} of 6 K_B = ${f(six, 5)}: the bar is within 4%: ${Math.abs(low / six - 1) <= 0.04 ? 'held' : 'MISSED'}`);
  log(`R2: c_s, the slope from 120 to 140 K, is ${f(cs, 5)} +- ${f(csErr, 5)} kJ/mol/K; its error is ${f(100 * csErr / cs, 2)}% of it: the bar is under 3%: ${csErr / cs < 0.03 ? 'held' : 'MISSED'}`);
  save({ rows, low, low_err: lowErr, low_over_six: low / six, c_s: cs, c_s_err: csErr, bars: { method: Math.abs(low / six - 1) <= 0.04, error: csErr / cs < 0.03 } });
}

// ---- R3: the liquid's energy ------------------------------------------------------------------------------------------------
// the liquid has settled when the last two of the read's ten blocks of 4 ps agree with the first two within their
// errors: the two means of 8 ps differ by at most the sum of their errors, each the scatter of the read's blocks of
// 2 ps over the square root of the four blocks in the mean
function settled(blocks) {
  const k = Math.floor(blocks.length / 5), first = blocks.slice(0, k), last = blocks.slice(blocks.length - k);
  const all = stat(blocks), e = (all.err * Math.sqrt(all.n)) / Math.sqrt(k), d = mean(last) - mean(first);
  return { first: mean(first), last: mean(last), err: e, ok: Math.abs(d) <= 2 * e };
}
function R3raw(nz) {
  const r1 = load('R1'), m = open(), rows = [];
  lay(m, nz, r1.side_star, r1.rise_star);
  const ml = melt(m);
  for (const [t, wait] of [[300.0, 20], [260.0, 20], [220.0, 20], [200.0, 100], [180.0, 300]]) {
    bath(m, t);
    step(m, ps(wait));
    let r = readE(m, ps(40)), st = settled(r.blocks), waited = wait;
    while (t === 180.0 && !st.ok && waited < wait + 900) {
      log(`${NAME}: ${nz} cells at 180 K after ${waited} ps: the first 8 ps read ${f(st.first, 2)} and the last ${f(st.last, 2)} +- ${f(st.err, 2)} each: not settled, run on by 300 ps`);
      step(m, ps(300)); waited += 340;
      r = readE(m, ps(40)); st = settled(r.blocks);
    }
    rows.push({ t, waited, e: r.mean, e_err: r.err, temp: r.temp, blocks: r.blocks, settled: st });
    log(`${NAME}: ${nz} cells at ${t} K after ${waited} ps: E ${f(r.mean, 3)} +- ${f(r.err, 3)} kJ/mol over ${r.n} blocks, mean temperature ${f(r.temp, 3)} K; first 8 ps ${f(st.first, 2)}, last 8 ps ${f(st.last, 2)}, +- ${f(st.err, 2)} each: ${st.ok ? 'settled' : 'not settled'}`);
  }
  save({ nz, n: m.n, melt: ml, rows });
}
function R3() {
  const a = load('R3_5'), b = load('R3_10'), dn = b.n - a.n;
  let rows = a.rows.map((ra, i) => ({ t: ra.t, e: (b.rows[i].e - ra.e) / dn, err: Math.hypot(b.rows[i].e_err, ra.e_err) / dn, settled: ra.settled.ok && b.rows[i].settled.ok }));
  for (const r of rows) log(`R3: e_l(${r.t} K) = ${f(r.e, 5)} +- ${f(r.err, 5)} kJ/mol a molecule${r.t === 180 ? (r.settled ? '; settled in both columns' : '; NOT settled: left out') : ''}`);
  const s180 = rows.find((r) => r.t === 180).settled;
  if (!s180) rows = rows.filter((r) => r.t !== 180);
  const pb = parabola(rows.map((r) => r.t), rows.map((r) => r.e));
  const four = rows.filter((r) => r.t >= 200), ln = slopeWith(four.map((r) => r.t), four.map((r) => r.e), four.map((r) => r.err));
  log(`R3: c_l, the least-squares slope from 200 to 300 K, is ${f(ln.b, 5)} +- ${f(ln.perr, 5)} kJ/mol/K; its error is ${f(100 * ln.perr / ln.b, 2)}% of it: the bar is under 5%: ${ln.perr / ln.b < 0.05 ? 'held' : 'MISSED'}`);
  log(`R3: the parabola's slope is ${f(pb.slope(180), 5)} at 180 K and ${f(pb.slope(300), 5)} at 300 K`);
  // the two columns' energies at the lowest temperature read: the ends' energy, for R8
  const lowT = rows[rows.length - 1].t, i = a.rows.findIndex((r) => r.t === lowT);
  save({ rows, parabola: { x0: pb.x0, c: pb.c }, c_l: ln.b, c_l_err: ln.perr, slope180: pb.slope(180), slope300: pb.slope(300),
    ends: { t: lowT, e5: a.rows[i].e, e5_err: a.rows[i].e_err, e10: b.rows[i].e, e10_err: b.rows[i].e_err, n5: a.n }, bars: { error: ln.perr / ln.b < 0.05, settled: s180 } });
}

// ---- R4, R5: conduction -------------------------------------------------------------------------------------------------------
// Two layers at the slab's ends held at two temperatures, the bath off: 40 ps, the heats and the bins set to 0, then
// 100 ps read, carried on by 100 ps at a time to 300 ps while a bar of R4 is missed.
function conduct(m, tHot, tCold, label, needError) {
  const e0 = ends(oxygens(m), m.n), zb = e0.zb, zt = e0.zt, side = m.side;
  const set = () => { zone(m, 0, 1, zb - 30.0, zb + 8.0, tHot, DT); zone(m, 1, 1, zt - 8.0, zt + 30.0, tCold, DT); setBins(m, 24, zb, zt); };
  set();
  step(m, ps(40));
  set();
  const chunks = [];
  let t = 0, steps = 0, out = null;
  for (let round = 0; round < 3; round++) {
    for (let c = 0; c < 10; c++) { step(m, ps(10)); steps += ps(10); t += 10 * SCALE; chunks.push([t, m.X.k_heat(0), m.X.k_heat(1)]); }
    const h0 = m.X.k_heat(0), h1 = m.X.k_heat(1), I = (h0 - h1) / (2.0 * t), half = chunks[chunks.length / 2 - 1];
    const Ia = (half[1] - half[2]) / (2.0 * half[0]), Ib = ((h0 - half[1]) - (h1 - half[2])) / (2.0 * (t - half[0]));
    const per = chunks.map((c, i) => { const p = i ? chunks[i - 1] : [0, 0, 0]; return ((c[1] - p[1]) - (c[2] - p[2])) / (2.0 * (c[0] - p[0])); });
    const Ierr = stat(per).err;
    // the bins: temperature, and the fit over the bins 4 A or more clear of both zones
    const bw = (zt - zb) / 24.0, rows = [];
    for (let b = 0; b < 24; b++) {
      const at = S.KBIN5 + 24 * b, n = Number(m.d.getBigInt64(at, true)), dof = Number(m.d.getBigInt64(at + 8, true)), ke = m.d.getFloat64(at + 16, true);
      rows.push({ z: zb + (b + 0.5) * bw, n, t: dof > 0 ? (2.0 * ke) / (K_B * dof) : null, clear: zb + b * bw >= zb + 12.0 && zb + (b + 1) * bw <= zt - 12.0 });
    }
    const fit = rows.filter((r) => r.clear && r.t !== null), ln = line(fit.map((r) => r.z), fit.map((r) => r.t));
    const nclear = rows.filter((r) => r.clear).length, rho = rows.filter((r) => r.clear).reduce((s, r) => s + r.n, 0) / steps / (side * side * bw * nclear);
    const kappa = I / (side * side * Math.abs(ln.b)), rel = Math.hypot(Ierr / I, ln.err / ln.b);
    const bars = { balance: Math.abs(h0 + h1) <= 0.1 * 0.5 * (h0 - h1), halves: Math.abs(Ia - Ib) <= 0.1 * Math.abs(I), error: rel < 0.1 };
    out = { label, t_hot: tHot, t_cold: tCold, zb, zt, read_ps: t, heat0: h0, heat1: h1, I, I_err: Ierr, I_first: Ia, I_second: Ib, chunks,
      bins: rows, g: ln.b, g_err: ln.err, t_mean: mean(fit.map((r) => r.t)), rho, kappa, kappa_rel_err: rel, bars };
    log(`${NAME}: ${label}: after ${f(t, 0)} ps read: heat in ${f(h0, 2)}, heat out ${f(h1, 2)} kJ/mol; I ${f(I, 4)} +- ${f(Ierr, 4)} kJ/mol/ps (halves ${f(Ia, 4)}, ${f(Ib, 4)}); slope ${f(ln.b, 4)} +- ${f(ln.err, 4)} K/A over ${fit.length} bins at a mean of ${f(out.t_mean, 2)} K; density ${f(rho, 5)} a cubic A; conductivity ${f(kappa, 6)} kJ/mol/ps/A/K, its error ${f(100 * rel, 1)}% of it`);
    log(`${NAME}: ${label}: the heats balance within a tenth: ${bars.balance ? 'held' : 'MISSED'}; the two halves agree within a tenth: ${bars.halves ? 'held' : 'MISSED'}; the error under a tenth: ${bars.error ? 'held' : 'MISSED'}`);
    if (bars.balance && bars.halves && (bars.error || !needError)) break;
  }
  for (let i = 0; i < 2; i++) zone(m, i, 0, 0.0, 1.0, 300.0, DT);
  setBins(m, 0, 0.0, 1.0);
  return out;
}
function R4() {
  const r1 = load('R1'), m = open();
  lay(m, 10, r1.side_star, r1.rise_star);
  const ml = melt(m);
  bath(m, 300.0); step(m, ps(20)); bathOff(m);
  const first = conduct(m, 330.0, 270.0, 'at 300 K', true);
  save({ melt: ml, first });
  bath(m, 260.0); step(m, ps(20)); bath(m, 220.0); step(m, ps(40)); bathOff(m);
  const second = conduct(m, 240.0, 200.0, 'at 220 K', true);
  save({ melt: ml, first, second });
}
function R5() {
  const r1 = load('R1'), m = open();
  lay(m, 10, r1.side_star, r1.rise_star);
  bath(m, 120.0); step(m, ps(10)); bathOff(m);
  save({ ice: conduct(m, 140.0, 100.0, 'at 120 K', false) });
}

// ---- R6: the fronts ---------------------------------------------------------------------------------------------------------
function R6(T) {
  const nwin = Number(opt('--windows', '10')), from = opt('--from');
  let m, o;
  if (from) {
    o = load(NAME);
    m = open();
    m.u8.set(readFileSync(resolve(from)));
    m.nz = 8; m.side = m.d.getFloat64(S.H.side5, true); m.n = m.X.m_n();
    if (m.d.getBigUint64(S.KB5 + 16, true) !== BigInt(o.steps)) throw new Error('the memory is not the one this part\'s file was written with');
    m.steps = o.steps;
    log(`${NAME}: carried on from step ${o.steps} by ${nwin} windows`);
  } else {
    const r1 = load('R1'), wait = Number(opt('--wait', '200'));
    m = open();
    lay(m, 8, r1.side_star, r1.rise_star);
    bath(m, 100.0); step(m, ps(10)); bathOff(m);
    const e0 = ends(oxygens(m), m.n);
    const zs = [[e0.zb - 30.0, e0.zb + 14.0], [e0.zb + 14.0, e0.zt - 14.0], [e0.zt - 14.0, e0.zt + 30.0]];
    // the ends melt: 20 ps with the two end layers at 300 K and the middle at 100 K, each set every step
    zs.forEach(([lo, hi], i) => zone(m, i, 1, lo, hi, i === 1 ? 100.0 : 300.0, DT));
    step(m, ps(20));
    // the three layers brought to T, 10 ps
    zs.forEach(([lo, hi], i) => zone(m, i, 1, lo, hi, T, 0.5));
    step(m, ps(10));
    zs.forEach(([lo, hi], i) => zone(m, i, 0, lo, hi, T, 0.5));
    bath(m, T);
    step(m, ps(wait));
    const p = oxygens(m), e1 = ends(p, m.n), L = layers(p, m.n, m.side, e1.zb, e1.zt);
    o = { t: T, n: m.n, wait, zb: e1.zb, zt: e1.zt, windows: [] };
    log(`${NAME}: ${m.n} molecules at ${T} K after the wait of ${wait} ps: ${L.all4} with four neighbours; by layer ${L.four.map((x, l) => (L.cnt[l] ? f(x / L.cnt[l], 2) : '-')).join(' ')}`);
  }
  const mid = Array.from({ length: 240 }, (_, i) => 120 * (m.nz / 2 - 1) + i), all = Array.from({ length: m.n }, (_, q) => q);
  for (let w = 0; w < nwin; w++) {
    const tr = tracker(m), eb = [], four = [], lay16 = [];
    let sum = 0, cnt = 0;
    for (let s = EVERY; s <= ps(100); s += EVERY) {
      step(m, EVERY);
      sum += E(m); cnt++;
      if (s % BLOCK === 0) {
        eb.push(sum / cnt); sum = 0; cnt = 0;
        const L = layers(tr.update(), m.n, m.side, o.zb, o.zt);
        four.push(L.all4);
        if (eb.length % 10 === 0) lay16.push(L.four.map((x, l) => (L.cnt[l] ? Math.round((1000 * x) / L.cnt[l]) / 1000 : null)));
      }
    }
    const drift = meanTravel(tr.disp, mid);
    const stays = (q) => Math.hypot(tr.disp[3 * q] - drift[0], tr.disp[3 * q + 1] - drift[1], tr.disp[3 * q + 2] - drift[2]) < 1.0;
    const ns = all.filter(stays).length, ms = mid.filter(stays).length, es = stat(eb);
    o.windows.push({ w: o.windows.length, n_s: ns, mid_s: ms, e: es.mean, e_err: es.err, four: mean(four), four_end: four[four.length - 1], layers: lay16, drift });
    o.steps = m.steps;
    log(`${NAME}: window ${o.windows.length}: ${ns} of ${m.n} stayed within 1.0 A, ${ms} of the middle 240; E ${f(es.mean, 2)} +- ${f(es.err, 2)} kJ/mol; ${f(mean(four), 1)} with four neighbours on the mean; the middle's travel ${drift.map((x) => f(x, 2)).join(', ')} A`);
    save(o);
  }
  if (opt('--dump')) writeFileSync(resolve(opt('--dump')), m.u8);
}

// ---- R8: the liquid beside the fronts -----------------------------------------------------------------------------------------
function R8(T) {
  const r1 = load('R1'), m = open(), wait = Number(opt('--wait', '200'));
  lay(m, 5, r1.side_star, r1.rise_star);
  const ml = melt(m);
  bath(m, T);
  step(m, ps(wait));
  const all = Array.from({ length: m.n }, (_, q) => q), wins = [], eb = [];
  for (let w = 0; w < 4; w++) {
    const p0 = oxygens(m), e0 = ends(p0, m.n), q4 = (e0.zt - e0.zb) / 4.0;
    const sel = all.filter((q) => p0[3 * q + 2] >= e0.zb + q4 && p0[3 * q + 2] <= e0.zt - q4);
    const tr = tracker(m), ts = [], msd = [];
    let sum = 0, cnt = 0;
    for (let s = EVERY; s <= ps(100); s += EVERY) {
      step(m, EVERY);
      sum += E(m); cnt++;
      if (s % BLOCK === 0) {
        eb.push(sum / cnt); sum = 0; cnt = 0;
        tr.update();
        const dr = meanTravel(tr.disp, all);
        let a = 0;
        for (const q of sel) { const dx = tr.disp[3 * q] - dr[0], dy = tr.disp[3 * q + 1] - dr[1]; a += dx * dx + dy * dy; }
        ts.push((s / STEPS_PS)); msd.push(a / sel.length);
      }
    }
    const dr = meanTravel(tr.disp, all);
    const stay = sel.filter((q) => Math.hypot(tr.disp[3 * q] - dr[0], tr.disp[3 * q + 1] - dr[1], tr.disp[3 * q + 2] - dr[2]) < 1.0).length;
    // D: a quarter of the slope of the mean square travel in the plane, from a fifth of the window to its end
    const keep = ts.map((t, i) => i).filter((i) => ts[i] >= 0.2 * ts[ts.length - 1]);
    const D = line(keep.map((i) => ts[i]), keep.map((i) => msd[i])).b / 4.0;
    wins.push({ w, sel: sel.length, D, p_f: stay / sel.length, msd_end: msd[msd.length - 1], msd: msd.filter((_, i) => (i + 1) % 5 === 0).map((x) => Math.round(1000 * x) / 1000) });
    log(`${NAME}: window ${w + 1}: ${sel.length} oxygens in the middle half; D ${f(D, 5)} A^2/ps; ${stay} stayed within 1.0 A, a share of ${f(stay / sel.length, 4)}; mean square travel in the plane ${f(msd[msd.length - 1], 2)} A^2 at the end`);
  }
  const Ds = stat(wins.map((x) => x.D)), Da = (wins[0].D + wins[1].D) / 2.0, Db = (wins[2].D + wins[3].D) / 2.0, pf = stat(wins.map((x) => x.p_f));
  // the energy: eight means of 50 ps; their line's slope and its error; their mean and its error
  const k = eb.length / 8, eight = Array.from({ length: 8 }, (_, i) => mean(eb.slice(i * k, (i + 1) * k)));
  const ln = line(eight.map((_, i) => (i + 0.5) * 50.0), eight), es = stat(eight);
  const bars = { halves: Math.abs(Da - Db) <= 0.2 * Ds.mean, slope: Math.abs(ln.b) <= 2.0 * ln.err };
  log(`${NAME}: D ${f(Ds.mean, 5)} +- ${f(Ds.err, 5)} A^2/ps (halves ${f(Da, 5)}, ${f(Db, 5)}: within a fifth ${bars.halves ? 'held' : 'MISSED'}); p_f ${f(pf.mean, 4)} +- ${f(pf.err, 4)}; E ${f(es.mean, 2)} +- ${f(es.err, 2)} kJ/mol, its slope ${f(ln.b, 4)} +- ${f(ln.err, 4)} kJ/mol/ps (within two errors of 0 ${bars.slope ? 'held' : 'MISSED'})`);
  save({ t: T, n: m.n, wait, melt: ml, windows: wins, D: Ds.mean, D_err: Ds.err, D_first: Da, D_second: Db, p_f: pf.mean, p_f_err: pf.err, e: es.mean, e_err: es.err, e_slope: ln.b, e_slope_err: ln.err, eight, bars });
}

// ---- R7, R9: the melting temperature and the heat of melting --------------------------------------------------------------------
const TS = [172, 176, 180, 184, 188];
// the two energies a molecule as functions of the temperature, from R2, R3 and R8
function energies() {
  const r2 = load('R2'), r3 = load('R3'), r8 = TS.map((t) => load(`R8_${t}`));
  const s140 = r2.rows.find((r) => r.t === 140);
  const es = (t) => s140.e + r2.c_s * (t - 140.0);
  const pb = (t) => r3.parabola.c[0] + r3.parabola.c[1] * (t - r3.parabola.x0) + r3.parabola.c[2] * (t - r3.parabola.x0) * (t - r3.parabola.x0);
  // the liquid below R3's lowest temperature: R8's column of 5 cells less R3's ends there, a line through the temperatures at and below it
  const endsE = 2.0 * r3.ends.e5 - r3.ends.e10;
  const pts = r8.map((r) => ({ t: r.t, e: (r.e - endsE) / r3.ends.n5, err: Math.hypot(r.e_err, 2.0 * r3.ends.e5_err, r3.ends.e10_err) / r3.ends.n5 }));
  const lowPts = pts.filter((p) => p.t <= r3.ends.t), ln = lowPts.length >= 2 ? line(lowPts.map((p) => p.t), lowPts.map((p) => p.e)) : null;
  const el = (t) => (t >= r3.ends.t || !ln ? pb(t) : ln.a + ln.b * t);
  return { r2, r3, r8, es, el, de: (t) => el(t) - es(t), pts, lowLine: ln };
}
// g(T) = (1 / K_B) times the integral of de(T') / T'^2 from tm to T, by Simpson's rule in 200 parts
function drive(de, tm, t) {
  const n = 200, h = (t - tm) / n;
  let s = de(tm) / (tm * tm) + de(t) / (t * t);
  for (let i = 1; i < n; i++) { const x = tm + i * h; s += (i % 2 ? 4.0 : 2.0) * de(x) / (x * x); }
  return (s * h) / 3.0 / K_B;
}
function R7() {
  const r1 = load('R1'), en = energies(), runs = [];
  for (const t of TS) {
    const r6 = load(`R6_${t}`), r8 = en.r8.find((r) => r.t === t), pf = r8.p_f;
    const xs = r6.windows.map((w) => (w.w + 0.5) * 0.1), ice = r6.windows.map((w) => (w.n_s - pf * r6.n) / (1.0 - pf));
    const ln = line(xs, ice), R = -ln.b, lost = Math.max(...r6.windows.map((w) => 240 - w.mid_s)), out = lost > 3;
    const eln = line(xs, r6.windows.map((w) => w.e)), want = R * en.de(t), four = line(xs, r6.windows.map((w) => w.four));
    const eOk = Math.abs(eln.b - want) <= 3.0 * Math.hypot(eln.err, en.de(t) * ln.err);
    const v = (R * r1.rise_star) / 240.0, y = v / r8.D, yErr = Math.hypot(((ln.err * r1.rise_star) / 240.0) / r8.D, (Math.abs(y) * r8.D_err) / r8.D);
    runs.push({ t, windows: r6.windows.length, R, R_err: ln.err, stands: !out && R > 3.0 * ln.err, left_out: out, mid_lost: lost, v, D: r8.D, y, y_err: yErr, p_f: pf, ice,
      e_slope: eln.b, e_slope_err: eln.err, e_want: want, e_ok: eOk, four_slope: four.b, four_slope_err: four.err, de: en.de(t) });
    log(`R7: ${t} K: R ${f(R, 1)} +- ${f(ln.err, 1)} molecules a ns over ${r6.windows.length} windows (${f(R / ln.err, 1)} errors)${out ? `; LEFT OUT: the middle lost ${lost}` : ''}; a front's speed ${f(v, 3)} A/ns; E's slope ${f(eln.b, 1)} +- ${f(eln.err, 1)} kJ/mol/ns against R de = ${f(want, 1)}: ${eOk ? 'within' : 'NOT within'} three errors; the four-neighbour count's slope ${f(four.b, 1)} +- ${f(four.err, 1)} a ns`);
  }
  const standing = runs.filter((r) => r.stands), bound = standing.length ? Math.min(...standing.map((r) => r.t)) : null;
  const bars = { four_stand: standing.length >= 4, none_out_below_184: !runs.some((r) => r.left_out && r.t < 184), e_slopes: runs.filter((r) => !r.left_out).every((r) => r.e_ok) };
  log(`R7: ${standing.length} of the five R stand over three of their errors: the bar is four or more: ${bars.four_stand ? 'held' : 'MISSED'}; no run left out below 184 K: ${bars.none_out_below_184 ? 'held' : 'MISSED'}; E's slopes: ${bars.e_slopes ? 'held' : 'MISSED'}; the bound on T_m is ${bound} K`);
  // the estimate: v / D = C (1 - exp(-g(T))), fitted for C and T_m over the runs not left out
  let est = null;
  const used = runs.filter((r) => !r.left_out);
  if (standing.length >= 3) {
    const chi = (tm) => {
      const fs = used.map((r) => 1.0 - Math.exp(-drive(en.de, tm, r.t)));
      let a = 0, b = 0;
      used.forEach((r, i) => { const w = 1.0 / (r.y_err * r.y_err); a += w * r.y * fs[i]; b += w * fs[i] * fs[i]; });
      const C = a / b;
      let c2 = 0;
      used.forEach((r, i) => { const d = (r.y - C * fs[i]) / r.y_err; c2 += d * d; });
      return { c2, C };
    };
    let best = null;
    const grid = [];
    for (let tm = 100.0; tm <= 195.0001; tm += 0.05) { const c = chi(tm); grid.push([tm, c.c2]); if (!best || c.c2 < best.c2) best = { tm, ...c }; }
    const inside = grid.filter(([, c2]) => c2 <= best.c2 + 1.0).map(([tm]) => tm), lo = Math.min(...inside), hi = Math.max(...inside);
    est = { t_m: best.tm, t_m_err: 0.5 * (hi - lo), lo, hi, C: best.C, chi2: best.c2, points: used.length };
    log(`R7: the estimate: T_m ${f(best.tm, 2)} K, from ${f(lo, 2)} to ${f(hi, 2)} where the sum of squares is within 1 of its least (${f(best.c2, 2)} over ${used.length} points); C ${f(best.C, 5)}`);
    bars.estimate = est.t_m_err <= 6.0 && bound !== null && est.t_m < bound;
    log(`R7: the estimate's error is ${f(est.t_m_err, 2)} K and the bar is 6 K or less, the estimate under the bound: ${bars.estimate ? 'held' : 'MISSED'}`);
  } else log('R7: fewer than three R stand: the estimate is not made, and the row carries the bound alone');
  save({ runs, bound, estimate: est, bars, liquid_low: en.pts });
}
function R9() {
  const en = energies(), r7 = load('R7'), out = {};
  const one = (tm, tmErr) => {
    const l = en.de(tm), dl = (en.de(tm + 0.5) - en.de(tm - 0.5));
    const eErr = Math.hypot(en.r3.rows[en.r3.rows.length - 1].err, en.r2.rows.find((r) => r.t === 140).err);
    return { t_m: tm, l, l_err: Math.hypot(dl * tmErr, eErr), slope: dl };
  };
  if (r7.estimate) { out.estimate = one(r7.estimate.t_m, r7.estimate.t_m_err); log(`R9: at the estimate ${f(r7.estimate.t_m, 2)} K the heat of melting is ${f(out.estimate.l, 4)} +- ${f(out.estimate.l_err, 4)} kJ/mol; the bar is an error under a quarter of it: ${out.estimate.l_err < 0.25 * out.estimate.l ? 'held' : 'MISSED'}`); }
  if (r7.bound !== null) { out.bound = one(r7.bound, 0.0); log(`R9: at the bound ${r7.bound} K it is ${f(out.bound.l, 4)} +- ${f(out.bound.l_err, 4)} kJ/mol`); }
  save(out);
}

// ---- the row -------------------------------------------------------------------------------------------------------------------
const WATER = [115.0, 14.0, 6.0, 0.0375, 0.075, 273.0];
function row() {
  const r2 = load('R2'), r3 = load('R3'), r4 = load('R4'), r5 = load('R5'), r7 = load('R7'), r9 = load('R9');
  const pb = (t) => r3.parabola.c[1] + 2.0 * r3.parabola.c[2] * (t - r3.parabola.x0);
  const al = (c) => { const cc = pb(c.t_mean); return { t: c.t_mean, c: cc, alpha: c.kappa / (c.rho * cc), err: (c.kappa / (c.rho * cc)) * Math.hypot(c.kappa_rel_err, r3.c_l_err / r3.c_l) }; };
  const l1 = al(r4.first), l2 = al(r4.second);
  const as = r5.ice.kappa / (r5.ice.rho * r2.c_s), asErr = as * Math.hypot(r5.ice.kappa_rel_err, r2.c_s_err / r2.c_s);
  // T_m and the heat of melting: the estimate's, or the bound's when no estimate was made, or none when no R stood
  const tm = r7.estimate ? r7.estimate.t_m : r7.bound, ell = (r7.estimate ? r9.estimate : r9.bound) ?? { l: null, l_err: null };
  return { alpha_s: as, alpha_s_err: asErr, alpha_l: l2.alpha, alpha_l_err: l2.err, alpha_l_300: l1, alpha_l_220: l2, l: ell.l, l_err: ell.l_err, c_s: r2.c_s, c_s_err: r2.c_s_err, c_l: r3.c_l, c_l_err: r3.c_l_err,
    t_m: tm, t_m_err: r7.estimate ? r7.estimate.t_m_err : null, t_m_bound: r7.bound, from_estimate: !!r7.estimate };
}
function read() {
  const r = row(), names = ['alpha_s (A^2/ps)', 'alpha_l (A^2/ps)', 'l (kJ/mol)', 'c_s (kJ/mol/K)', 'c_l (kJ/mol/K)', 'T_m (K)'];
  const vals = [[r.alpha_s, r.alpha_s_err], [r.alpha_l, r.alpha_l_err], [r.l, r.l_err], [r.c_s, r.c_s_err], [r.c_l, r.c_l_err], [r.t_m, r.t_m_err]];
  log(`read: the kernel's water on ${MODULE.file} (sha256 ${MODULE.sha256.slice(0, 16)}), beside real water's row`);
  names.forEach((nm, i) => log(`read: ${nm.padEnd(18)} ${f(vals[i][0], 5).padStart(12)} +- ${f(vals[i][1] ?? NaN, 5).padEnd(10)} real water ${WATER[i]}`));
  if (r.t_m === null) log('read: no R stood, so the row has no T_m and no heat of melting: it is not a row the clock can run on');
  log(`read: alpha_l at ${f(r.alpha_l_300.t, 1)} K ${f(r.alpha_l_300.alpha, 3)} +- ${f(r.alpha_l_300.err, 3)}; at ${f(r.alpha_l_220.t, 1)} K ${f(r.alpha_l_220.alpha, 3)} +- ${f(r.alpha_l_220.err, 3)}; T_m's bound ${r.t_m_bound} K${r.from_estimate ? '' : '; the row carries the bound: no estimate was made'}`);
  save({ row: [r.alpha_s, r.alpha_l, r.l, r.c_s, r.c_l, r.t_m], detail: r, water: WATER }, 'row');
}

const T = SEL !== null ? Number(SEL) : null;
const parts = { R1, R2: () => (SEL ? R2raw(T) : R2()), R3: () => (SEL ? R3raw(T) : R3()), R4, R5, R6: () => R6(T), R8: () => R8(T), R7, R9, read };
if (!(PART in parts)) { console.log(`no part ${PART}`); process.exit(2); }
if ((PART === 'R6' || PART === 'R8') && !TS.includes(T)) { console.log(`${PART} takes one of ${TS.join(', ')}`); process.exit(2); }
if ((PART === 'R2' || PART === 'R3') && SEL && T !== 5 && T !== 10) { console.log(`${PART} takes 5 or 10`); process.exit(2); }
const t0 = Date.now();
parts[PART]();
log(`${NAME}: done in ${((Date.now() - t0) / 1000).toFixed(0)} s of the wall clock`);
process.exit(0);
