// The demo of the fit and the seventh column (briefs/CROSSING.md, part 1), and the words that it shares with
// gate5x.mjs and step_time5x.mjs.
// usage: node cross5x.mjs [kernel_s5x.wasm] [--fit] [--bond] [--drift [--ps n]] [--step] [--out dir]
//   with no part named it reads the fit and the bond
//   --fit    every number that x_fit forms, beside the engine's record of it, and the time of the fit
//   --bond   two waters drawn apart under six columns and under seven: the least energy and the length it stands at
//   --drift  FX3: the slope of the energy a molecule under laws 0, 1 and 2, each at its own record's step, and under
//            law 2 at twice and at four times its own, over n ps free, 10 where none is named; an arm is a process,
//            five side by side
//   --step   FX1, FX2 and FX5: the medians of five processes of step_time5x.mjs, one after another
//   --out    writes each part to <dir>/<part>.txt too
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFile, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from './law5l.mjs';
import * as S from './scripts5x.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);

// ---- the pairs ----------------------------------------------------------------------------------------------------
export const FITTED = 64, BOND = 5, BOND_OO = 2.9;   // the pair linear_R2.9, and the distance of its oxygens, angstrom
// the mask's bits past the law's seven: the crossing off, and the shortest contact alone in the place of the blend
export const OFF = 128, SHORTEST = 256;

// ---- an instance --------------------------------------------------------------------------------------------------
export const hashAt = (m, at, n) => L.I64(S.fnv(m.u8, at, n)), ice = (m) => hashAt(m, S.KICE5, 4096);
// the call is taken, or the program stops with the two words of the law and the two of the crossing
export function taken(m, ret, what) {
  L.need(ret, `${what} refused, l_why ${m.X.l_why()}, x_why ${m.X.x_why?.()}, k_why ${m.X.k_why()}`);
}
export function fitted(m) {
  taken(m, m.X.x_fit(hashAt(m, S.XMAP5, S.MAP_BYTES)) === 0, 'x_fit');
  return m;
}
export function lay(m, k, off) {
  m.X.m_boot();
  taken(m, m.X.x_law(k, off, hashAt(m, S.REC(k), S.REC_BYTES)) === 0, `x_law(${k}, ${off})`);
  m.d.setInt32(S.LNODE5 + 4, k, true);   // the word that names the law of the list of pairs
  m.pairs = hashAt(m, S.LNODE5, S.NODE_BYTES);
  return m;
}
// a new instance at its boot with law k laid, the fit made where the law is the fit's, and nothing in the scene
export function start(mod, k, off, dt = null) {
  const m = S.fresh(mod);
  m.X.m_boot(); m.X.k_reset();
  if (k === 2) fitted(m);
  if (dt !== null) m.d.setFloat64(S.REC(k) + 48, dt, true);
  return lay(m, k, off);
}
// the energy of a pair of the list with the acceptor moved by s, kJ/mol
export function dimer(m, k, s = [0.0, 0.0, 0.0]) {
  taken(m, m.X.l_dimer(k, ...s, m.pairs) === 1, `l_dimer(${k}, ${s})`);
  return m.X.m_e_pot();
}
// The least energy of the pair linear_R2.9 over the distance of its oxygens, from a to b angstrom, the orientation
// held: a walk by 1/64 angstrom, then golden sections about its least place.
export function bond(m, a, b) {
  const at = (r) => dimer(m, BOND, [0.0, 0.0, r - BOND_OO]), n = Math.round((b - a) * 64), g = (Math.sqrt(5) - 1) / 2;
  let i = 0, low = Infinity;
  for (let j = 0; j <= n; j++) { const e = at(a + (j / 64)); if (e < low) { low = e; i = j; } }
  let lo = a + ((i - 1) / 64), hi = a + ((i + 1) / 64);
  while (hi - lo > 1e-7) { const x = hi - (g * (hi - lo)), y = lo + (g * (hi - lo)); if (at(x) < at(y)) hi = y; else lo = x; }
  const r = 0.5 * (lo + hi);
  return { r, e: at(r), inside: i > 0 && i < n };
}

// ---- the engine's record ------------------------------------------------------------------------------------------
export const engine = (f) => JSON.parse(readFileSync(join(here, '..', '..', 'conformance', 'water_observatory', f), 'utf8'));
// the numbers of the fit: x_const's place, the engine's, the unit
export function numbers() {
  const w = engine('ct3/wall_ct3.json'), t = engine('ct3/ct_table.json'), b = engine('ct3/smooth/beta.json');
  return [['wall O-O', 0, w.a, 'hartree'], ['its rate', 1, w.b, '1/bohr'], ['wall H-O', 2, w.a_oh, 'hartree'], ['its rate', 3, w.b_oh, '1/bohr'],
    ['wall H-H', 4, w.a_hh, 'hartree'], ['its rate', 5, w.b_hh, '1/bohr'], ['least O-O of the readings', 6, w.r_min_oo, 'bohr'],
    ['least H-O', 7, w.r_min_oh, 'bohr'], ['least H-H', 8, w.r_min_hh, 'bohr'], ['the crossing\'s rate c0', 10, t.c0_per_bohr, '1/bohr'],
    ['sites of the table', 13, t.knots, ''], ['the largest spread of a site', 14, b.resolution_floor_hartree, 'hartree'],
    ['contact H-O', 15, w.p, 'hartree'], ['its rate', 16, w.c, '1/bohr'], ['contact H-H', 17, w.p_hh, 'hartree'],
    ['its rate', 18, w.c_hh, '1/bohr'], ['the blend\'s rate', 24, b.beta_per_bohr, '1/bohr']];
}

// ---- the parts ----------------------------------------------------------------------------------------------------
const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
function readFit(mod, say) {
  const m = S.fresh(mod), X = m.X;
  X.m_boot(); X.k_reset();
  const h = hashAt(m, S.XMAP5, S.MAP_BYTES), ms = Array.from({ length: 6 }, () => { const t0 = performance.now(); taken(m, X.x_fit(h) === 0, 'x_fit'); return performance.now() - t0; });
  say(`the fit of ${m.d.getInt32(S.XMAP5 + 4, true)} pairs of waters and ${m.d.getInt32(S.XMAP5 + 8, true)} readings of the exclusion step, ${X.x_source() === 0 ? 'the engine\'s record' : 'the kernel\'s own pairs'}: ${ms[0].toFixed(0)} ms for the first call, ${median(ms.slice(1)).toFixed(0)} ms for the median of five more`);
  say(`  ${'number'.padEnd(32)}${'the kernel\'s'.padEnd(24)}${'the engine\'s'.padEnd(20)}${'unit'.padEnd(10)}apart, as a part of it`);
  for (const [n, k, theirs, unit] of numbers()) {
    const mine = X.x_const(k);
    say(`  ${n.padEnd(32)}${String(mine).padEnd(24)}${String(theirs).padEnd(20)}${unit.padEnd(10)}${(Math.abs(mine - theirs) / Math.abs(theirs)).toExponential(1)}`);
  }
  lay(m, 2, SHORTEST);
  const rows = engine('compare0/served.json').rows, off = rows.map((r, k) => Math.abs(X.x_pair(k) - r.ct_table));
  say(`  the crossing at the ${FITTED} fitted pairs is the record's within ${Math.max(...off.slice(0, FITTED)).toExponential(1)} hartree, at the pair held out within ${off[FITTED].toExponential(1)}`);
}
function readBond(mod, say) {
  const E = L.bankRecord(S.fresh(mod).d, 1).E;
  say('two waters, the pair linear_R2.9 drawn along the line of its oxygens from 2.2 to 7.2 angstrom, its orientation held');
  const [six, seven] = [1, 2].map((k) => bond(start(mod, k, 0), 2.2, 7.2));
  const line = (what, b) => say(`  ${what.padEnd(28)}${b.e.toFixed(3)} kJ/mol, ${(b.e / E).toExponential(3)} hartree, at ${b.r.toFixed(4)} angstrom${b.inside ? '' : ', an end of the walk'}`);
  line('six columns, law 1:', six); line('seven columns, law 2:', seven);
  const s = [0.0, 0.0, seven.r - BOND_OO], without = dimer(start(mod, 2, OFF), BOND, s);
  say(`  at ${seven.r.toFixed(4)} angstrom the crossing holds ${(seven.e - without).toFixed(3)} kJ/mol, and the other six columns ${without.toFixed(3)}`);
}
// one arm: the 600 molecules of LAW.md's FM3, 5 ps in a bath at 300 K, then ps free; the least-squares slope of
// m_energy - m_work, and the slope's error from what the line leaves, each point taken as a draw of its own. times is
// the step over the record's own
const COLUMN = [5, 29.5, 10.22, 10.0], KELVIN = 300.0, TAU = 0.05, BATHED = 5.0, EVERY = 0.05;
function arm(mod, k, times, ps) {
  const dt = times * L.bankRecord(start(mod, k, 0).d, k).dt, m = start(mod, k, 0, dt), X = m.X, some = Math.round(EVERY / dt), pts = [];
  taken(m, X.k_column(...COLUMN, ice(m)) === 1, 'k_column');
  X.m_set_bath(1, KELVIN, TAU); X.k_hold(1);
  X.k_steps(Math.round(BATHED / dt));
  X.k_hold(0); X.m_set_bath(0, KELVIN, TAU);
  const n = X.m_n();
  for (let i = 1; i <= Math.round(ps / EVERY); i++) { X.m_advance(some); pts.push([i * EVERY, (X.m_energy() - X.m_work()) / n, X.m_temp()]); }
  const mean = (j) => pts.reduce((a, p) => a + p[j], 0.0) / pts.length, t = mean(0), e = mean(1);
  const tt = pts.reduce((a, p) => a + ((p[0] - t) ** 2), 0.0), slope = pts.reduce((a, p) => a + ((p[0] - t) * (p[1] - e)), 0.0) / tt;
  const rest = pts.reduce((a, p) => a + (((p[1] - e) - (slope * (p[0] - t))) ** 2), 0.0), left = Math.sqrt(rest / pts.length);
  return { k, dt, n, slope, left, error: Math.sqrt(rest / (pts.length - 2) / tt), temp: mean(2) };
}
async function readDrift(wasm, ps, say) {
  const one = (k, times) => new Promise((done, bad) => execFile(process.execPath, [me, wasm, '--arm', `${k},${times},${ps}`], { encoding: 'utf8' }, (x, o, e2) => (x ? bad(new Error(e2)) : done(JSON.parse(o)))));
  say(`the energy's drift: k_column(${COLUMN}), ${BATHED} ps at ${KELVIN} K with a bath of ${TAU} ps, then ${ps} ps free; the least-squares slope of m_energy - m_work`);
  const all = await Promise.all([[0, 1], [1, 1], [2, 1], [2, 2], [2, 4]].map(([k, times]) => one(k, times)));
  for (const r of all) say(`  law ${r.k}, a step of ${(r.dt * 1000).toFixed(3)} fs: ${r.slope.toExponential(2)} kJ/mol a molecule a ps, its error ${r.error.toExponential(1)}, ${r.left.toExponential(1)} kJ/mol about the line; ${r.n} molecules at ${r.temp.toFixed(0)} K in the mean`);
  // a slope inside its own error of 0 is no measure: the larger of the two stands for it
  const size = all.map((r) => Math.max(Math.abs(r.slope), r.error));
  const over = (x) => `${(x / size[1]).toFixed(1)} of law 1's and ${(x / size[0]).toFixed(1)} of law 0's`;
  say(`  FX3: law 2's slope at its own step is ${over(size[2])}, each the larger of its size and its error; at twice the step ${over(size[3])}; at four times ${over(size[4])}`);
}
// the medians of five processes of step_time5x.mjs, one after another, by the words of its line
export function costs(wasm) {
  const lines = Array.from({ length: 5 }, () => spawnSync(process.execPath, [join(here, 'step_time5x.mjs'), wasm], { encoding: 'utf8' }));
  const read = lines.map((l) => { L.need(l.status === 0, `step_time5x.mjs: ${String(l.stderr).trim().split('\n').pop()}`); return Object.fromEntries([...l.stdout.matchAll(/ (\w+)=([0-9.]+)/g)].map((x) => [x[1], Number(x[2])])); });
  return Object.fromEntries(Object.keys(read[0]).map((k) => [k, median(read.map((r) => r[k]))]));
}
export const costLine = (c) => `a step of 1,200 molecules under law 2 ${c.law2_ms.toFixed(1)} ms, ${c.law2_over_law1.toFixed(2)} of law 1's ${c.law1_ms.toFixed(1)} ms; law 1's ${c.law1_over_older.toFixed(2)} of the law module's ${c.older1_ms.toFixed(1)} ms; law 0's ${c.law0_ms.toFixed(1)} ms; x_fit ${c.fit_ms.toFixed(0)} ms; the medians of five processes`;

if (process.argv[1] === me) {
  const args = process.argv.slice(2), after = (f, or) => (args.includes(f) ? args[args.indexOf(f) + 1] : or), dir = after('--out', null);
  const wasm = args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s5x.wasm'), mod = new WebAssembly.Module(readFileSync(wasm));
  if (args.includes('--arm')) { console.log(JSON.stringify(arm(mod, ...after('--arm').split(',').map(Number)))); process.exit(0); }
  const PARTS = { fit: (say) => readFit(mod, say), bond: (say) => readBond(mod, say), drift: (say) => readDrift(wasm, Number(after('--ps', 10)), say),
    step: (say) => say(costLine(costs(wasm))) };
  const named = Object.keys(PARTS).filter((p) => args.includes(`--${p}`));
  for (const p of named.length ? named : ['fit', 'bond']) {
    const out = [];
    await PARTS[p]((s) => { out.push(s); console.log(s); });
    if (dir) { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, `${p}.txt`), out.join('\n') + '\n'); }
  }
}
