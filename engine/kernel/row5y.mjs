// The constants of the kernel's own water (briefs/ROW.md): the bench of briefs/BENCH.md under law 3, whose numbers
// y_fit forms from pairs of waters that kernel_s4p.wasm solved. It gives the row of the cube's clock, alpha_s,
// alpha_l, ell, c_s, c_l and T_m, on kernel_s5y.wasm.
//
//   node row5y.mjs <unit> [--out DIR] [--scale S]        (from engine/kernel)
//   node row5y.mjs read [--out DIR]                      the row from the files, each number with its error and bar
//   node row5y.mjs list                                  the units
//
// A unit is one process and one fixed list of the kernel's calls from the boot. It writes <out>/<unit>.json and a
// line a reading to <out>/<unit>.txt; out is s5y_runs/row.
//   R1                 the lattice: the side of the least energy at 60 K, then the rise there
//   R2:5:k  R2:10:k    ice's energy at four temperatures, columns of 5 and 10 cells, layings k = 0 to 3
//   R3:5:k  R3:10:k    the liquid's energy at five temperatures, layings k = 0 to 3
//   R4  R5             conduction in the liquid and in the ice
//   R6:T               the fronts: a column of 8 cells whose two ends are melted, held at T
// The arithmetic on readings and the bench's calls are row5k.mjs's, which stands as TIP3P's row was read with it.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scripts5k.mjs';
import * as G from './scripts5y.mjs';

const me = fileURLToPath(import.meta.url), HERE = dirname(me), argv = process.argv.slice(2);
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const OUT = flag('--out', join(HERE, 's5y_runs', 'row')), SCALE = Number(flag('--scale', '1'));
if (!process.argv.includes('--wasm')) process.argv.push('--wasm', join(HERE, 'kernel_s5y.wasm'));
const WASM = process.argv[process.argv.indexOf('--wasm') + 1], sha = createHash('sha256').update(fs.readFileSync(WASM)).digest('hex');
const K = await import('./row5k.mjs');   // it reads --wasm when it is loaded
const { mean, sem, line, lineErr, parabola, vertex3, ends, layers16, conductBars, DT, KB, BLOCK, EVERY } = K;

// ---- the numbers of the units --------------------------------------------------------------------------------------
export const SIDES = [22.0, 22.3, 22.6, 22.9, 23.2, 23.5], SETTLE = [100.0, 40];
export const T_ICE = [40, 80, 160, 200], T_LIQ = [270, 260, 250, 240, 230], T_FRONT = [235, 245, 255, 265, 275];
export const LAYINGS = 4, LAY_STEP = 1e-4, MELT = [290.0, 20];
export const HEAD_ICE = 40.0, HEAD_LIQ = { 5: 10.0, 10: 13.0 };   // the liquid's ends stand as far from the walls at 5 cells as at 10
export const TAU = 0.2;                                           // a zone's reset, ps (ROW.md, choice 2)
export const LIQ = [270.0, 235.0], ICE = [220.0, 180.0];          // R4's zones, R5's
export const KEPT = 0.1;                                          // the part of the flow that the column may fail to keep
const LAW = 3;                                                   // the record of the bank that the runs stand on
const SQ3 = Math.sqrt(3), blocksOf = (ps) => Math.max(1, Math.round((ps * SCALE) / (DT * BLOCK)));

// ---- a column of the kernel's own water ----------------------------------------------------------------------------
export class Own extends K.Col {
  // the boot; the walls and the crossing's shape; the contact's function, from every pair of the map; the record
  constructor(law = LAW) {
    super(); this.left();
    const { u8, d } = this.m, hash = (at, n) => BigInt.asIntN(64, S.fnv(u8, at, n)), rows = d.getInt32(G.YMAP5, true);
    this.told('x_fit', hash(G.XMAP5, G.MAP_BYTES));
    this.told('y_fit', rows, hash(G.YMAP5, G.YHEAD + (160 * rows)));
    this.told('y_law', law, 0, hash(G.REC(law), G.REC_BYTES));
    this.law = { k: this.X.l_now(), pairs: rows, y_hash: S.hex64(this.X.y_hash()) };
  }
  // a call of the law's, which returns 0 when it is taken; its text goes where every call's text goes
  told(name, ...a) {
    const u8 = Buffer.from(`${name} ${a.map((v) => (typeof v === 'bigint' ? S.hex64(v) : String(v))).join(' ')};`, 'utf8');
    this.h = S.fnv(u8, 0, u8.length, this.h); this.calls++;
    if (this.X[name](...a) !== 0) throw new Error(`${name} refused: code ${this.X.y_why()}`);
  }
  lay(nz, side, rise, head = HEAD_ICE) {
    const r = this.k('k_column', nz, side, rise, head, this.m.env.fnvIce);
    if (r !== 1) throw new Error(`k_column(${nz}, ${side}, ${rise}, ${head}) refused: code ${this.X.k_why()}`);
    this.k('k_hold', 1);
    this.nz = nz; this.side = side; this.rise = rise; this.head = head; this.n = this.X.m_n();
  }
  // every reading of the energy reads beside it what the zones have given and the column does not hold
  E() { const e = super.E(); this.lost += (this.X.k_heat(0) + this.X.k_heat(1)) - e; this.seen++; return e; }
  // its mean since the last call
  left() { const l = this.lost / this.seen; this.lost = 0.0; this.seen = 0; return l; }
}
export const at = (c, T, ps) => { c.bath(1, T); return c.run(blocksOf(ps)); };
export const settle = (c) => at(c, ...SETTLE);
const four = (c) => layers16(c.oxygens(), c.n, c.side);
const r4 = (x) => Math.round(x * 1e4) / 1e4;

// ---- the files -----------------------------------------------------------------------------------------------------
let LOG = null;
const say = (s) => { console.log(s); if (LOG) fs.appendFileSync(LOG, s + '\n'); };
const fileOf = (unit) => join(OUT, unit.replaceAll(':', '_') + '.json');
function begin(unit) { fs.mkdirSync(OUT, { recursive: true }); LOG = join(OUT, unit.replaceAll(':', '_') + '.txt'); fs.writeFileSync(LOG, ''); return performance.now(); }
function put(unit, c, t0, body) {
  fs.writeFileSync(fileOf(unit), JSON.stringify({ unit, kernel_sha256: sha, law: c.law, scale: SCALE, dt: DT, block_steps: BLOCK, read_every: EVERY, ...body, ...c.seal() }) + '\n');
  say(`${unit}: ${c.steps} steps, ${((performance.now() - t0) / Math.max(1, c.steps)).toFixed(2)} ms a step`);
}
function get(unit, need = true) {
  if (!fs.existsSync(fileOf(unit))) { if (need) throw new Error(`${fileOf(unit)} is not written: run ${unit.split(':')[0]} first`); return null; }
  const j = JSON.parse(fs.readFileSync(fileOf(unit), 'utf8'));
  if (j.scale !== SCALE) throw new Error(`${unit} was made at scale ${j.scale} and this run is at ${SCALE}`);
  return j;
}
const star = () => { const r = get('R1'); return [r.side_star, r.rise_star]; };
// the cells' centres along z, the two end cells left out: their mean spacing
function spacing(c) {
  const o = c.oxygens(), z = new Array(c.nz).fill(0.0);
  for (let q = 0; q < c.n; q++) z[Math.floor(q / 120)] += o[3 * q + 2] / 120.0;
  return (z[c.nz - 2] - z[1]) / (c.nz - 3);
}

// ---- the units -----------------------------------------------------------------------------------------------------
function unitR1() {
  const t0 = begin('R1'); let last = null, steps = 0;
  const col = (side) => {
    const c = new Own(); c.lay(5, side, (side * SQ3) / 5.0);
    const set = settle(c); at(c, 60.0, 10); const rd = at(c, 60.0, 20), gap = [];
    for (let b = 0; b < blocksOf(6); b++) { let g = 0.0; c.run(1, () => { g = spacing(c); }); gap.push(g); }
    steps += c.steps; last = c;
    const row = { side, e: mean(rd.e), e_err: sem(rd.e), t: mean(rd.t), gap: mean(gap), gap_err: sem(gap), four: r4(four(c).all), settle: set.e, read: rd.e };
    say(`R1 side ${side.toFixed(4)} Å: ${(row.e / c.n).toFixed(5)} ± ${(row.e_err / c.n).toFixed(5)} kJ/mol a molecule at ${row.t.toFixed(1)} K; the cells inside ${row.gap.toFixed(4)} Å apart; four neighbours ${row.four.toFixed(3)}`);
    return row;
  };
  const rows = SIDES.map(col);
  let three, v;
  for (let tries = 0; ; tries++) {
    three = [...rows].sort((a, b) => a.e - b.e).slice(0, 3).sort((a, b) => a.side - b.side);
    v = vertex3(three.map((r) => [r.side, r.e]));
    const lo = rows[0].side, hi = rows[rows.length - 1].side;
    if (v.curve > 0.0 && v.x >= lo && v.x <= hi) break;
    if (tries >= 3) throw new Error(`R1: the lowest point ${v.x} is not inside ${lo} to ${hi} after three additions`);
    const below = v.curve > 0.0 ? v.x < lo : rows[0].e < rows[rows.length - 1].e;
    for (const s of below ? [lo - 0.3, lo - 0.6] : [hi + 0.3, hi + 0.6]) rows.push(col(Math.round(s * 10) / 10));
    rows.sort((a, b) => a.side - b.side);
  }
  let ve = 0.0;
  for (let i = 0; i < 3; i++) { const d = vertex3(three.map((r, k) => [r.side, r.e + (k === i ? r.e_err : 0.0)])).x - v.x; ve += d * d; }
  const s = col(v.x);
  say(`R1 side* ${v.x.toFixed(4)} ± ${Math.sqrt(ve).toFixed(4)} Å, rise* ${s.gap.toFixed(4)} ± ${s.gap_err.toFixed(4)} Å, ${(s.gap / ((v.x * SQ3) / 5.0)).toFixed(4)} of side*·√3/5`);
  last.steps = steps;
  put('R1', last, t0, { side_star: v.x, side_star_err: Math.sqrt(ve), rise_star: s.gap, rise_star_err: s.gap_err, curve: v.curve, three: three.map((r) => r.side), sides: rows, at_star: s });
}

const laid = (k) => { const [side, rise] = star(); return [side * (1.0 + (k * LAY_STEP)), rise]; };
function unitR2(nz, k) {
  const unit = `R2:${nz}:${k}`, t0 = begin(unit), [side, rise] = laid(k), c = new Own(), temps = [];
  c.lay(nz, side, rise); settle(c);
  for (const T of T_ICE) {
    at(c, T, 10); const rd = at(c, T, 20), l = four(c);
    temps.push({ T, e: mean(rd.e), e_err: sem(rd.e), t: mean(rd.t), four: r4(l.all), read: rd.e });
    say(`${unit} ${T} K: ${(mean(rd.e) / c.n).toFixed(4)} ± ${(sem(rd.e) / c.n).toFixed(4)} kJ/mol a molecule at ${mean(rd.t).toFixed(1)} K; four neighbours ${l.all.toFixed(3)}`);
  }
  put(unit, c, t0, { nz, laying: k, side, rise, temps });
}
// the melt: 20 ps, run on by 10 ps while a layer of 16 has a share of four neighbours over 0.45
function melt(c) {
  let ps = MELT[1], l; at(c, ...MELT); c.bath(1, MELT[0]);
  for (let q = 0; q < 10 && (l = four(c), Math.max(...l.share) > 0.45); q++) { c.run(blocksOf(10)); ps += 10; }
  return { ps, share: l.share.map(r4) };
}
// the molecules past the slab's ends by over 6 Å: the 2nd and 98th of a hundred of the heights
const out = (c) => { const o = c.oxygens(), { zb, zt } = ends(o, c.n); let n = 0; for (let q = 0; q < c.n; q++) if (o[(3 * q) + 2] < zb - 6.0 || o[(3 * q) + 2] > zt + 6.0) n++; return { zb, zt, n }; };
// the density of the slab's middle half, g/cm³, by the molecule's mass in the row the step reads
const middle = (c) => { const o = c.oxygens(), z = Array.from({ length: c.n }, (_, q) => o[(3 * q) + 2]).sort((a, b) => a - b), a = z[c.n >> 2], b = z[c.n - (c.n >> 2)]; return (0.5 * c.n * c.d.getFloat64(S.MOLTYPE5 + 64, true)) / ((b - a) * c.side * c.side * 0.602214076); };
function unitR3(nz, k) {
  const unit = `R3:${nz}:${k}`, t0 = begin(unit), [side, rise] = laid(k), c = new Own(), temps = [];
  c.lay(nz, side, rise, HEAD_LIQ[nz]); const ml = melt(c);
  for (const T of T_LIQ) {
    at(c, T, 20); const rho = []; c.bath(1, T); const rd = c.run(blocksOf(40), () => rho.push(middle(c))), o = out(c);
    temps.push({ T, e: mean(rd.e), e_err: sem(rd.e), t: mean(rd.t), rho: mean(rho), rho_err: sem(rho), settled: K.settled(rd.e), out: o.n, four: r4(four(c).all), read: rd.e });
    say(`${unit} ${T} K: ${(mean(rd.e) / c.n).toFixed(4)} ± ${(sem(rd.e) / c.n).toFixed(4)} kJ/mol a molecule at ${mean(rd.t).toFixed(1)} K; ${mean(rho).toFixed(3)} g/cm³ inside; ${o.n} past the ends`);
  }
  put(unit, c, t0, { nz, laying: k, side, rise, melt: ml, temps });
}
// a zone of 8 Å at each end of the column as it stands, held at th and at tc: where the ends are, and the call that lays
// the two again with their heats at 0
export function zoned(c, th, tc, tau = TAU) {
  const { zb, zt } = ends(c.oxygens(), c.n), z0 = [zb - 30.0, zb + 8.0], z1 = [zt - 8.0, zt + 30.0];
  return { zb, zt, z0, z1, on: () => { c.zone(0, 1, ...z0, th, tau); c.zone(1, 1, ...z1, tc, tau); c.left(); } };
}
// what the two zones give and the column does not keep, kJ/mol a ps: the slope of the blocks' means of the heats less
// the energy, from ten parts of the read
export function unkept(blocks) { const p = tenths(blocks.map((_, i) => (i + 0.5) * BLOCK * DT), blocks.map((b) => b.left)), f = line(p.x, p.y); return { slope: f.slope, err: f.err }; }
// conduction by BENCH.md's R4, the zones reset over TAU: 40 ps, then 100 ps, on by 100 ps to 400 while a bar is missed
function conduct(c, unit, [th, tc]) {
  const { zb, zt, z0, z1, ...two } = zoned(c, th, tc), on = () => { two.on(); c.bins(24, zb, zt); };
  c.bath(0, th); on(); c.run(blocksOf(40)); on();
  const held = c.X.k_held(), blocks = [], e = [];
  for (let spans = 1; ; spans++) {
    const r = c.run(blocksOf(100), () => { const b = { n: [], dof: [], ke: [] }; for (let i = 0; i < 24; i++) { const p = S.KBIN5 + (24 * i); b.n.push(Number(c.d.getBigInt64(p, true))); b.dof.push(Number(c.d.getBigInt64(p + 8, true))); b.ke.push(c.d.getFloat64(p + 16, true)); }
      blocks.push({ heat: [c.X.k_heat(0), c.X.k_heat(1)], held: c.X.k_held() - held, left: c.left(), bins: b }); });
    e.push(...r.e);
    const b = conductBars({ blocks, zb, zt, side: c.side, z0, z1 }), u = unkept(blocks);
    say(`${unit} ${100 * spans} ps: in ${(b.heat0 / b.ps).toFixed(2)}, out ${(b.heat1 / b.ps).toFixed(2)}, not kept ${u.slope.toFixed(3)} ± ${u.err.toFixed(3)} kJ/mol a ps; I ${b.I.toFixed(3)} ± ${b.I_err.toFixed(3)}; slope ${b.g.toFixed(4)} ± ${b.g_err.toFixed(4)} K/Å at ${b.t_mean.toFixed(1)} K`);
    if ((Math.abs(u.slope) <= KEPT * b.I && b.halves_ok && Math.hypot(b.rel_err, 0.05) < 0.1) || spans >= 4) return { th, tc, tau: TAU, zb, zt, z0, z1, spans, blocks, e };
  }
}
function unitConduct(unit, zones, liquid) {
  const t0 = begin(unit), [side, rise] = star(), c = new Own();
  c.lay(10, side, rise, liquid ? HEAD_LIQ[10] : HEAD_ICE);
  const ml = liquid ? melt(c) : settle(c).e, T = 0.5 * (zones[0] + zones[1]);
  at(c, T, liquid ? 40 : 20);
  const q = conduct(c, unit, zones);
  put(unit, c, t0, { nz: 10, side, rise, melt: ml, four: r4(four(c).all), out: out(c).n, ...q });
}
// the fronts: BENCH.md's R6 up to the read, the ends melted at 300 K and the zones reset over TAU; then the bath at T,
// a wait of 20 ps and 200 ps read
function unitR6(T) {
  const unit = `R6:${T}`, t0 = begin(unit), [side, rise] = star(), c = new Own(); c.lay(8, side, rise); settle(c);
  const { zb, zt } = ends(c.oxygens(), c.n), Z = [[zb - 30.0, zb + 14.0], [zb + 14.0, zt - 14.0], [zt - 14.0, zt + 30.0]];
  c.bath(0, T);
  Z.forEach(([a, b], i) => c.zone(i, 1, a, b, i === 1 ? 100.0 : 300.0, DT)); c.run(blocksOf(20)); const hot = four(c);
  Z.forEach(([a, b], i) => c.zone(i, 1, a, b, T, TAU)); c.run(blocksOf(10));
  Z.forEach(([a, b], i) => c.zone(i, 0, a, b, T, TAU));
  at(c, T, 20); c.bath(1, T);
  const seen = [], rd = c.run(blocksOf(200), () => { const l = four(c); seen.push({ share: l.share.map(r4), all: r4(l.all), out: out(c).n }); });
  const x = rd.e.map((_, i) => (i + 0.5) * BLOCK * DT), parts = tenths(x, rd.e), f = line(parts.x, parts.y);
  say(`${unit}: the energy moves by ${f.slope.toFixed(3)} ± ${f.err.toFixed(3)} kJ/mol a ps at ${mean(rd.t).toFixed(1)} K; four neighbours by layer ${hot.share.map((s) => s.toFixed(2)).join(' ')} when the ends were melted, ${seen[seen.length - 1].share.map((s) => s.toFixed(2)).join(' ')} at the end`);
  put(unit, c, t0, { T, nz: 8, side, rise, t: mean(rd.t), hot: hot.share.map(r4), e: rd.e, seen });
}
// a read's ten parts, so that neighbouring blocks' likeness does not shrink a slope's error
function tenths(x, y) { const k = Math.max(1, Math.floor(y.length / 10)), o = { x: [], y: [] }; for (let i = 0; i + k <= y.length; i += k) { o.x.push(mean(x.slice(i, i + k))); o.y.push(mean(y.slice(i, i + k))); } return o; }

// ---- the row from the files ----------------------------------------------------------------------------------------
const WATER = [115.0, 14.0, 6.0, 0.0375, 0.075, 273.0], fx = (x, k = 4) => (Number.isFinite(x) ? x.toFixed(k) : 'none');
export function reading(unit) {
  const R = { bars: [] }, bar = (part, what, ok, text) => R.bars.push({ part, what, ok, text });
  const over = (v) => ({ mean: mean(v), err: sem(v), each: v });
  // the energy a molecule inside, (E_10 − E_5)/600, laying by laying, at each temperature
  const inside = (P) => {
    const lay = []; for (let k = 0; k < LAYINGS; k++) { const p = unit(`${P}:5:${k}`), q = unit(`${P}:10:${k}`); if (p && q) lay.push(p.temps.map((x, i) => ({ T: x.T, t: 0.5 * (x.t + q.temps[i].t), e: (q.temps[i].e - x.e) / 600.0 }))); }
    return lay.length < 2 ? null : lay;
  };
  const r1 = unit('R1');
  if (r1) bar('R1', 'the lowest point lies inside the sides tried', r1.side_star >= r1.sides[0].side && r1.side_star <= r1.sides[r1.sides.length - 1].side, `side* ${fx(r1.side_star)} ± ${fx(r1.side_star_err)} Å, rise* ${fx(r1.rise_star)} ± ${fx(r1.rise_star_err)} Å`);
  const ice = inside('R2'), liq = inside('R3');
  if (ice) {
    const sl = (i, j) => over(ice.map((l) => (l[j].e - l[i].e) / (l[j].t - l[i].t))), m = sl(0, 1), c = sl(2, 3);
    R.c_s = c; R.method = m; R.es = T_ICE.map((T, i) => ({ T, t: mean(ice.map((l) => l[i].t)), ...over(ice.map((l) => l[i].e)) }));
    R.e_s = (T) => over(ice.map((l) => l[3].e + (c.mean * (T - l[3].t))));
    bar('R2', 'the slope from 40 to 80 K within 4% of 6·K_B', Math.abs((m.mean / (6.0 * KB)) - 1.0) <= 0.04, `${fx(m.mean, 5)} ± ${fx(m.err, 5)} kJ/mol/K`);
    bar('R2', 'the error of c_s under 5% of it', c.err < 0.05 * c.mean, `c_s ${fx(c.mean, 5)} ± ${fx(c.err, 5)} kJ/mol/K from 160 to 200 K`);
  }
  if (liq) {
    const c = over(liq.map((l) => line(l.map((x) => x.t), l.map((x) => x.e)).slope));
    R.c_l = c; R.el = T_LIQ.map((T, i) => ({ T, t: mean(liq.map((l) => l[i].t)), ...over(liq.map((l) => l[i].e)) }));
    R.e_l = (T) => over(liq.map((l) => parabola(l.map((x) => x.t), l.map((x) => x.e)).at(T)));
    R.rho = T_LIQ.map((T, i) => { const u = []; for (let k = 0; k < LAYINGS; k++) { const q = unit(`R3:10:${k}`); if (q) u.push(q.temps[i].rho); } return { T, ...over(u) }; });
    bar('R3', 'the error of c_l under 10% of it', c.err < 0.1 * c.mean, `c_l ${fx(c.mean, 5)} ± ${fx(c.err, 5)} kJ/mol/K from 230 to 270 K`);
  }
  const alpha = (P, c) => {
    const q = unit(P); if (!q || !c) return null;
    const b = conductBars(q), u = unkept(q.blocks), a = b.kappa / (b.rho * c.mean), rel = Math.hypot(b.rel_err, c.err / c.mean), nm = P === 'R4' ? 'α_l' : 'α_s';
    bar(P, "the column keeps the zones' heats within a tenth of the flow", Math.abs(u.slope) <= KEPT * b.I, `in ${fx(b.heat0 / b.ps, 2)}, out ${fx(b.heat1 / b.ps, 2)}, not kept ${fx(u.slope, 3)} ± ${fx(u.err, 3)} kJ/mol a ps over ${fx(b.ps, 0)} ps`);
    bar(P, "the two halves agree within a tenth", b.halves_ok, `${fx(b.I_half[0], 3)} and ${fx(b.I_half[1], 3)} kJ/mol a ps`);
    bar(P, `the error of ${nm} under a tenth of it`, rel < 0.1, `${nm} ${fx(a, 2)} ± ${fx(a * rel, 2)} Å²/ps at ${fx(b.t_mean, 1)} K`);
    return { mean: a, err: a * rel, T: b.t_mean, ...b };
  };
  R.alpha_l = alpha('R4', R.c_l); R.alpha_s = alpha('R5', R.c_s);
  // the fronts: the rate the ice melts at is the energy's slope over what a molecule takes to melt; T_m is where it is 0
  const fr = T_FRONT.map((T) => unit(`R6:${T}`)).filter(Boolean);
  if (fr.length === T_FRONT.length && R.e_l && R.e_s) {
    R.r6 = fr.map((u) => { const x = u.e.map((_, i) => (i + 0.5) * BLOCK * DT), p = tenths(x, u.e), f = line(p.x, p.y), de = R.e_l(u.t).mean - R.e_s(u.t).mean; return { T: u.T, t: u.t, slope: f.slope, err: f.err, de, rate: f.slope / de, rate_err: f.err / de, v: ((f.slope / de) * r1.rise_star) / 240.0 }; });
    const grow = R.r6.filter((p) => p.slope < -3.0 * p.err), melts = R.r6.filter((p) => p.slope > 3.0 * p.err);
    bar('R6', 'the ice grows at one temperature or more and melts at a higher one, each over three of its errors', grow.length > 0 && melts.length > 0 && Math.max(...grow.map((p) => p.t)) < Math.min(...melts.map((p) => p.t)),
      R.r6.map((p) => `${p.T} K: ${fx(p.rate, 3)} ± ${fx(p.rate_err, 3)} molecules a ps`).join('; '));
    if (grow.length && melts.length) {
      // the zero of the rates' line, each rate moved by its error in turn
      const zero = (r) => { const f = line(R.r6.map((p) => p.t), r); return -f.at0 / f.slope; }, r = R.r6.map((p) => p.rate), z = zero(r);
      let e2 = 0.0; R.r6.forEach((p, i) => { const d = zero(r.map((x, k) => x + (k === i ? p.rate_err : 0.0))) - z; e2 += d * d; });
      R.T_m = { mean: z, err: Math.sqrt(e2), between: [Math.max(...grow.map((p) => p.t)), Math.min(...melts.map((p) => p.t))] };
      bar('R7', 'the error of T_m is 5 K or less and it stands between the two', R.T_m.err <= 5.0 && z > R.T_m.between[0] && z < R.T_m.between[1], `T_m ${fx(z, 1)} ± ${fx(R.T_m.err, 1)} K between ${fx(R.T_m.between[0], 1)} and ${fx(R.T_m.between[1], 1)} K`);
      const l = R.e_l(z), s = R.e_s(z);
      R.ell = { mean: l.mean - s.mean, err: Math.hypot(l.err, s.err, (R.c_l.mean - R.c_s.mean) * R.T_m.err) };
      bar('R9', 'the error of ℓ under a tenth of it', R.ell.err < 0.1 * R.ell.mean, `ℓ ${fx(R.ell.mean, 3)} ± ${fx(R.ell.err, 3)} kJ/mol`);
    }
  }
  const row = [R.alpha_s, R.alpha_l, R.ell, R.c_s, R.c_l, R.T_m];
  R.errors = row.map((q) => q?.err ?? null); R.row = row.map((q) => q?.mean ?? null);
  return R;
}
function read() {
  begin('read');
  const R = reading((u) => get(u, false));
  say(`row5y read: kernel_s5y.wasm sha256 ${sha}${SCALE === 1 ? '' : `, A TRIAL at scale ${SCALE} and no reading`}`);
  for (const b of R.bars) say(`${b.part} ${b.ok ? 'held' : 'MISSED'}: ${b.what}. ${b.text}`);
  const names = ['α_s, Å²/ps', 'α_l, Å²/ps', 'ℓ, kJ/mol', 'c_s, kJ/mol/K', 'c_l, kJ/mol/K', 'T_m, K'];
  say(`${'the row'.padEnd(16)}${"the kernel's own".padEnd(26)}real water's`);
  names.forEach((nm, i) => say(`${nm.padEnd(16)}${(R.row[i] === null ? 'not read' : `${fx(R.row[i], 4)} ± ${fx(R.errors[i], 4)}`).padEnd(26)}${WATER[i]}`));
  if (R.row.every((x) => x !== null)) {
    R.front = K.clockFront(R.row);
    say(R.front.refused ? `R10 MISSED: the clock refuses the row at ${R.front.refused} with code ${R.front.why}`
      : `R10 ${R.front.ok ? 'held' : 'MISSED'}: the clock's ice on the row stands within 0.5 composites of Neumann's at every read. ${fx(R.front.worst, 4)} at the most over ${R.front.reads.length} reads`);
  } else say('R10 not run: the row is not whole');
  fs.writeFileSync(join(OUT, 'row.json'), JSON.stringify({ kernel_sha256: sha, scale: SCALE, water: WATER, ...R, e_s: undefined, e_l: undefined }) + '\n');
}

// ---- the units' list -----------------------------------------------------------------------------------------------
const lays = Array.from({ length: LAYINGS }, (_, k) => k), both = (P, f) => [10, 5].flatMap((nz) => lays.map((k) => [`${P}:${nz}:${k}`, () => f(nz, k)]));
export const UNITS = [['R1', unitR1], ...both('R2', unitR2), ...both('R3', unitR3), ['R4', () => unitConduct('R4', LIQ, true)], ['R5', () => unitConduct('R5', ICE, false)],
  ...T_FRONT.map((T) => [`R6:${T}`, () => unitR6(T)])];
if (fs.realpathSync(process.argv[1]) === me) {
  const named = argv.find((a, i) => !a.startsWith('--') && !(i > 0 && ['--out', '--scale', '--wasm'].includes(argv[i - 1])));
  if (named === 'list') { UNITS.forEach(([u]) => console.log(u)); process.exit(0); }
  if (named === 'read') { read(); process.exit(0); }
  const run = UNITS.filter(([u]) => u === named || u.startsWith(`${named}:`));
  if (!run.length) { console.log('usage: node row5y.mjs <R1 | R2[:5|:10[:k]] | R3[:5|:10[:k]] | R4 | R5 | R6[:T] | read | list> [--out DIR] [--scale S]'); process.exit(2); }
  for (const [, f] of run) f();
}
