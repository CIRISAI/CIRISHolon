// The loop that grows the joined law (briefs/JOINED.md, B11), its slab, its ice, its steam and its drift, and the
// words that it shares with map5j.mjs, gate5j.mjs and step_time5j.mjs.
// usage: node grow5j.mjs [kernel_s5j.wasm] [--fit] [--round] [--slab] [--ice] [--steam] [--drift] [--step]
//          [--solver kernel_s4b.wasm] [--map file] [--keep] [--seed n] [--workers n] [--out dir]
//          [--kelvin n] [--count n] [--ps n] [--hot n] [--every n] [--walks n] [--pairs n] [--thirds n]
//   the module is the first argument that ends in .wasm; with no part named it reads the fits
//   --fit    what the two fits form: the head, the rates and the ridges, the errors at the rows and on each left out,
//            by where the rows come from, and the time the fits take
//   --round  one round: both fits; 600 molecules under law 5, 2 ps at 450 K and 5 at 300 K, and 600 of its ice, 4 ps
//            at 240 K; --pairs pairs, 120 where none is named, the same number a shell to 2.75, 3.1, 3.6, 4.5, 6.0
//            and 7.4 angstrom, by CCSD(T); --thirds triples, 200 where none is named, by the mean field, one in five
//            by CCSD; the law's miss on them before they join, a shell at a time, in the mean and rms, and the mean
//            miss times what a molecule meets of each shell (J3); the rows added to the maps and both fits made
//            again. A walk that falls into a hole ends there: its rows are the last frame's before the fall, and J3
//            is not read
//   --slab   two slabs side by side, one under law 4 and one under law 5: --count molecules, 1,200 where none is
//            named, --hot ps at 500 K, 4, then --ps at --kelvin, 200 at 300; every --every ps, 10, the middle
//            half's density, the energies, the temperature and the energy's drift (FJ3)
//   --ice    the ice of law 5 brought to 1 K at nine sides or more, its energy inside and its density at the least,
//            and the column of that side at 240 K for --ps, 60 (FJ4)
//   --steam  a slab of --count molecules, 600, at --kelvin, 500: --hot ps, 10, then --ps read, 50; the steam beside
//            the liquid, and its pressure with the clouds' own energy taken out (FJ5; choice 5)
//   --drift  the slope of the energy a molecule under laws 0, 4 and 5 over --ps free, 40, in --walks walks a law, 8;
//            a walk is a process (FJ2)
//   --step   the line of step_time5j.mjs (FJ1)
//   --solver the module that solves a pair and a triple, kernel_s4b.wasm beside this file where none is named
//   --map    starts from a file of maps in map5j.json's form, in the place of the module's own maps
//   --out    the folder, s5j_runs/out where none is named. A part is written to <dir>/<part>.txt and the grown maps
//            to <dir>/map5j.json, whose fragments map5j.mjs --lay writes. --keep writes them over the file that --map
//            names too. Each solve goes to <dir>/solved.jsonl at once, and a run that meets it there does not make it
//            again: a round that stops goes on from there, for its walk and its draws are the seed's
// Laws 0 to 4 stand on the third water's maps in the new head, which scripts5j.mjs lays from kernel_s5z.wasm.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFile, fork } from 'node:child_process';
import { createHash } from 'node:crypto';
import { availableParallelism } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as G5 from './grow5y.mjs';
import * as G from './grow5z.mjs';
import * as L from './law5l.mjs';
import * as S from './scripts5j.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);

// ---- an instance --------------------------------------------------------------------------------------------------
// both fits of the maps that stand, or of the first rows of each
export function fitted(m, ny = S.rowsLaid(m, 'pairs'), nz = S.rowsLaid(m, 'thirds')) {
  G.taken(m, m.X.y_fit(ny, S.mapHash(m, 'pairs', ny)) === 0, `y_fit(${ny})`);
  G.taken(m, m.X.z_fit(nz, S.mapHash(m, 'thirds', nz)) === 0, `z_fit(${nz})`);
  return m;
}
export function lay(m, k, off = 0) {
  m.X.m_boot();
  G.taken(m, m.X.z_law(k, off, C.hashAt(m, S.REC(k), S.REC_BYTES)) === 0, `z_law(${k}, ${off})`);
  return m;
}
// a new instance at its boot with every fit made, on the maps given or on the module's own
export function opened(mod, map = null) {
  const m = S.fresh(mod);
  m.X.m_boot(); m.X.k_reset();
  C.fitted(m);
  if (map) S.layMaps(m, map);
  return fitted(m);
}
// a new instance with law k laid: laws 0 to 4 on the third water's maps, law 5 on the maps given or the module's own
let older = null;
export const start = (mod, k, off = 0, map = null) => {
  return lay(opened(mod, k < 5 ? (older ??= S.olderMaps()) : map), k, off);
};
export const unitsOf = (m) => L.bankRecord(m.d, 1);   // E, kJ/mol a hartree, and L, angstrom a bohr
export const shapeOf = ({ arm, sin, cos }) => ({ x: arm * sin, z: arm * cos });
// the clouds' own energy, kJ/mol a molecule: a pass's energy leaves it out
export const own = (m) => (m.X.l_now() === 5 ? m.X.j_own() : 0.0);

// ---- the law's energy of a lone pair ------------------------------------------------------------------------------
const apart = (c, a, b) => Math.hypot(...[0, 1, 2].map((x) => c[(3 * a) + x] - c[(3 * b) + x]));
// the field of the charges without a cut, the walls and the pull at every distance, hartree: what a row's remainder
// is taken from (B7). c is eighteen coordinates in bohr
export function bare(m) {
  const { q, arm, cos, seat, c6 } = S.headOf(m), w = seat / (2.0 * arm * cos), charge = [-2.0 * q, q, q];
  const wall = [0, 1, 2].map((k) => [m.X.x_const(2 * k), m.X.x_const((2 * k) + 1)]);
  return (c) => {
    const at = c.slice();
    for (const o of [0, 9]) for (let x = 0; x < 3; x++) {
      at[o + x] = ((1.0 - (2.0 * w)) * c[o + x]) + (w * (c[o + 3 + x] + c[o + 6 + x]));
    }
    let e = -c6 / (apart(c, 0, 3) ** 6);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const [size, rate] = wall[(a > 0) + (b > 0)];
      e += ((charge[a] * charge[b]) / apart(at, a, 3 + b)) + (size * Math.exp(-rate * apart(c, a, 3 + b)));
    }
    return e;
  };
}
// a reading of each row of a list, laid past the fit's rows as many at a time as the map has room for
export function beside(m, which, list, read) {
  const n = S.rowsLaid(m, which), room = S.room(which) - n;
  L.need(room > 0, `the map holds ${n} ${which} and has no room`);
  return list.map((_, i) => {
    if (i % room === 0) list.slice(i, i + room).forEach((p, j) => S.layRow(m, which, n + j, p));
    return read(n + (i % room));
  });
}
// the law's energies of lone pairs, hartree
export function pairsBy(m, list) {
  const energy = bare(m), y = beside(m, 'pairs', list, (i) => m.X.y_pair(i));
  return list.map((p, i) => energy(p.c) + y[i]);
}

// ---- the solves ---------------------------------------------------------------------------------------------------
// one pair or one triple by the calls of briefs/WIDE.md: E - E_A - E_B, or what the three hold past their pairs, by
// the mean field, second order, CCSD and, for a pair, CCSD(T), as far as `reach` goes, hartree
// with `alone` each water of a pair is solved in the pair's functions as well, and what the two gain is taken off
function solveOne(X, { c, reach, alone }) {
  const pair = c.length === 18, tier = pair ? 'p' : 't';
  X.b_basis(1); X.b_reach(reach); X[`${tier}_init`]();
  for (let s = 0; s < c.length / 3; s++) {
    const i = s % 3, [z, a] = i ? [1, 1] : [8, 16];
    const at = X[`${tier}_atom`](Math.floor(s / 3), z, a, ...c.slice(3 * s, (3 * s) + 3));
    if (at !== i) return { why: X[`${tier}_why`]() };
  }
  if (X[`${tier}_solve`](...(pair ? [alone ? 4 : 3] : [])) !== 1) return { why: X[`${tier}_why`]() };
  const by = Array.from({ length: Math.min(reach, pair ? 3 : 2) + 1 }, (_, k) => k), e = (j, k) => X.b_level(j, k);
  return { e: by.map((k) => (pair ? (alone ? (e(2, k) - e(3, k)) - e(4, k) : (e(2, k) - e(0, k)) - e(1, k))
    : ((((((e(6, k) - e(3, k)) - e(4, k)) - e(5, k)) + e(0, k)) + e(1, k)) + e(2, k)))) };
}
const moduleOf = (path) => new WebAssembly.Module(readFileSync(path));
// The energies of each row of a list, { c, reach }, in the list's order, by processes of this file, each with a
// module of its own. A row that the module refuses is told and has none.
export async function solve(list, { solver, workers, dir }) {
  L.need(existsSync(solver), `${solver} is absent: --solver names the module that solves, briefs/WIDE.md`);
  const sha = createHash('sha256').update(readFileSync(solver)).digest('hex').slice(0, 16);
  const log = join(dir, 'solved.jsonl'), known = new Map();
  const name = (reach, c, alone) => `${reach}${alone ? ' alone' : ''} ${c.join()}`;
  const text = existsSync(log) ? readFileSync(log, 'utf8') : '';
  if (text && !text.endsWith('\n')) appendFileSync(log, '\n');
  for (const l of text.split('\n').filter((x) => x.endsWith('}'))) {
    const { module, reach, alone, c, e } = JSON.parse(l);
    if (module === sha) known.set(name(reach, c, alone), e);
  }
  const e = list.map(({ c, reach, alone }) => known.get(name(reach, c, alone)));
  // the cheap ones last, so that no process waits long on another
  const todo = [...e.keys()].filter((i) => e[i] === undefined).sort((a, b) => list[b].reach - list[a].reach);
  const total = todo.length, hands = Math.min(workers, total), refused = [], t0 = performance.now();
  let done = 0;
  await Promise.all(Array.from({ length: hands }, () => new Promise((end, fail) => {
    const worker = fork(me, ['--worker', solver]);
    const hand = () => {
      const i = todo.shift();
      if (i === undefined) return worker.disconnect();
      const { c, reach, alone } = list[i];
      return worker.send({ i, c, reach, alone });
    };
    worker.on('message', ({ i, got, ms }) => {
      const { c, reach, alone } = list[i];
      if (got.why !== undefined) refused.push(`row ${i + 1}, code ${got.why}`);
      else appendFileSync(log, `${JSON.stringify({ module: sha, reach, alone, c, e: e[i] = got.e })}\n`);
      console.error(`${++done} of ${total}: row ${i + 1}, ${c.length / 9} waters, reach ${reach}, `
        + `${(ms / 1000).toFixed(1)} s`);
      hand();
    });
    worker.on('exit', (code) => (code ? fail(new Error(`a process of ${solver} ended with ${code}`)) : end()));
    hand();
  })));
  const by = `${basename(solver)}, sha-256 ${sha}`;
  const say = `${total} solves by ${by}, in ${((performance.now() - t0) / 1000).toFixed(0)} s by ${hands} processes`
    + `${total < list.length ? `; ${list.length - total} read from ${basename(log)}` : ''}`
    + `${refused.length ? `; refused and left out: ${refused.join('; ')}` : ''}`;
  return { e, by, say };
}

// ---- readings -----------------------------------------------------------------------------------------------------
const sum = (v) => v.reduce((a, x) => a + x, 0.0), mean = (v) => sum(v) / v.length;
const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1], sci = (x, d = 1) => x.toExponential(d);
const rms = (v) => Math.sqrt(mean(v.map((x) => x * x)));
const largest = (v) => v.reduce((a, x) => Math.max(a, Math.abs(x)), 0.0);
// the least-squares slope of the points (x, y)
function slopeOf(p) {
  const x = mean(p.map((q) => q[0])), y = mean(p.map((q) => q[1]));
  return sum(p.map((q) => (q[0] - x) * (q[1] - y))) / sum(p.map((q) => (q[0] - x) ** 2));
}
function byKind(rows, names, say, read) {
  for (const k of [...new Set(rows.map((p) => p.k))].sort((a, b) => a - b)) {
    const on = [...rows.keys()].filter((i) => rows[i].k === k);
    say(`    ${String(on.length).padStart(4)} ${(names?.[k] ?? `kind ${k}`).padEnd(28)}${read(on)}`);
  }
}

// ---- the fits -----------------------------------------------------------------------------------------------------
const fitLines = (m) => ['y', 'z'].map((t) => {
  const f = (k) => m.X[`${t}_const`](k), { E } = unitsOf(m);
  return `${f(0)} ${t === 'y' ? 'pairs' : 'triples'}: rate ${f(1)} a bohr, ridge ${f(2)}; the error `
    + `${(f(4) * E).toFixed(3)} kJ/mol at them, ${(f(3) * E).toFixed(3)} on each left out`;
});
function readFit({ m, map }, say) {
  const { X } = m, { E } = unitsOf(m), h = S.headOf(m), ms = Array.from({ length: 6 }, () => {
    const t0 = performance.now();
    fitted(m);
    return performance.now() - t0;
  });
  say(`the head: ${h.q.toFixed(6)} e a hydrogen, the arm ${h.arm.toFixed(4)} bohr, `
    + `${((Math.atan2(h.sin, h.cos) * 360.0) / Math.PI).toFixed(2)} degrees, the seat ${h.seat.toFixed(4)} bohr up, `
    + `the bending ${h.bend.map((x) => x.toFixed(3)).join(', ')} cubic bohr, C6 ${h.c6.toFixed(2)} hartree bohr^6, `
    + `the cut ${h.cut} bohr`);
  say(`both fits: ${ms[0].toFixed(0)} ms for the first calls, ${median(ms.slice(1)).toFixed(0)} ms for the median of `
    + 'five more');
  const [pairs, thirds] = fitLines(m);
  say(`  ${pairs}`);
  const at = pairsBy(m, map.pairs).map((e, i) => (e - S.wholeOf('pairs', map.pairs[i])) * E);
  // y_left carries the pair's weight
  const lp = map.pairs.map((_, i) => X.y_left(i) * E), bound = [...lp.keys()].filter((i) => {
    return S.wholeOf('pairs', map.pairs[i]) < 0.0;
  });
  say(`  the ${bound.length} bound pairs left out: ${rms(bound.map((i) => lp[i])).toFixed(3)} kJ/mol; by where the `
    + 'pairs come from, kJ/mol: left out by its weight, at the pairs');
  byKind(map.pairs, map.names.pairs, say, (on) => [lp, at].map((v) => rms(on.map((i) => v[i])).toFixed(3).padStart(8))
    .join(''));
  say(`  ${thirds}`);
  const lt = map.thirds.map((_, i) => X.z_left(i) * E), size = map.thirds.map((p) => S.wholeOf('thirds', p) * E);
  say('  by where the triples come from, kJ/mol: the thirds, left out, the largest left out');
  byKind(map.thirds, map.names.thirds, say, (on) => [rms(on.map((i) => size[i])), rms(on.map((i) => lt[i])),
    largest(on.map((i) => lt[i]))].map((x) => x.toFixed(3).padStart(8)).join(''));
}

// ---- a round ------------------------------------------------------------------------------------------------------
const TAU = 0.05, HOT = 500.0, COLD = 300.0;
// a slab's cells at the side and the rise of its melt, and a column of ice whose cells are a hexagon's, angstrom
export const MELT = [29.5, 10.22], ICE_SIDE = 22.3, rise = (side) => (side * Math.sqrt(3)) / 5;
export const frameOf = (m) => ({ side: m.X.m_side(), r: G.placesOf(m) });
const steps = (m, ps) => m.X.k_steps(Math.round(ps / L.bankRecord(m.d, m.X.l_now()).dt));
function bath(m, kelvin) { m.X.m_set_bath(1, kelvin, TAU); m.X.k_hold(1); }
const SHELLS = [0.0, 2.75, 3.1, 3.6, 4.5, 6.0, 7.4], ARMS = [[0.1, 3.0, 0.3], [3.0, 3.4, 0.25], [3.4, 3.9, 0.2],
  [3.9, 4.6, 0.15], [4.6, 5.6, 0.1]];
const shellOf = (r) => SHELLS.findIndex((a, i) => r >= a && r < SHELLS[i + 1]);
const armOf = (r) => ARMS.findIndex(([, hi]) => r < hi);
// the neighbours of each molecule of a frame under `under` angstrom, q of p over p, each by its nearest image
function around({ r, side }, under) {
  const n = r.length / 9, near = Array.from({ length: n }, () => []);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const d = [0, 1, 2].map((x) => r[(9 * j) + x] - r[(9 * i) + x]);
    const to = [-side * Math.round(d[0] / side), -side * Math.round(d[1] / side), 0.0];
    const v = d.map((x, a) => x + to[a]);
    const R = Math.hypot(...v);
    if (R < under) { near[i].push({ j, to, v, R }); }
  }
  return near;
}
// a walk of law 5: its frames, or the last one before it fell
function walked(m, parts) {
  const { X } = m, n = X.m_n(), out = { frames: [], reads: [], fell: null, least: Infinity };
  let last = frameOf(m), ps = 0.0;
  for (const { kelvin, time, from = Infinity, every = 0.25 } of parts) {
    bath(m, kelvin);
    for (let q = 1; q <= Math.round(time / 0.05) && !out.fell; q++) {
      let e = NaN;
      try { steps(m, 0.05); e = X.m_e_pot() / n; } catch { /* a trap leaves e as it is */ }
      const now = frameOf(m), low = G.nearest(now), at = 0.05 * q;
      ps += 0.05; out.least = Math.min(out.least, low);
      if (!(e > -75.0 && low >= 2.2)) {
        out.fell = `at ${ps.toFixed(2)} ps: ${e.toFixed(1)} kJ/mol a molecule, two oxygens ${low.toFixed(2)} `
          + 'angstrom apart';
        break;
      }
      last = now;
      if (at > from - 1e-9 && Math.abs(Math.round((at - from) / every) - ((at - from) / every)) < 1e-6) {
        out.frames.push(now); out.reads.push([e + own(m), X.z_energy() / n, X.m_temp()]);
      }
    }
  }
  if (out.fell) out.frames = [last];
  return out;
}
// what a molecule meets: the pairs of each shell and the triples of each arm, a molecule, over some frames
function met(frames) {
  const pairs = SHELLS.slice(1).map(() => 0.0), thirds = ARMS.map(() => 0.0), under = ARMS.at(-1)[1];
  let n = 0;
  for (const f of frames) {
    const near = around(f, SHELLS.at(-1));
    n += near.length;
    for (const l of near) for (const p of l) pairs[shellOf(p.R)]++;
    // a triple by the middle one of its three sides: each is met once, at its least molecule or at its centre
    const all = near.map(() => []);
    near.forEach((l, i) => l.filter((p) => p.R < under).forEach(({ j, v, R }) => {
      all[i].push({ j, v, R }); all[j].push({ j: i, v: v.map((x) => -x), R });
    }));
    all.forEach((l) => l.forEach((a, x) => l.slice(0, x).forEach((b) => {
      const c = Math.hypot(a.v[0] - b.v[0], a.v[1] - b.v[1], a.v[2] - b.v[2]);
      // the centre has the two shorter sides
      if (c > Math.max(a.R, b.R)) thirds[armOf(Math.max(a.R, b.R))]++;
    })));
  }
  return { pairs: pairs.map((x) => x / n), thirds: thirds.map((x) => x / n) };
}
const middleOf = (c, A) => [[0, 3], [0, 6], [3, 6]].map(([a, b]) => apart(c, a, b) * A).sort((a, b) => a - b)[1];
// the law's miss on a list, a shell at a time: rows of { off, size, shell }, and what a molecule meets of each shell
function readShells(rows, bounds, meets, say) {
  let whole = 0.0;
  bounds.forEach(([lo, hi], s) => {
    const on = rows.filter((p) => p.shell === s), off = on.map((p) => p.off);
    if (!on.length) return;
    const by = mean(off) * meets[s];
    whole += by;
    say(`    ${lo} to ${hi} angstrom: ${String(on.length).padStart(3)}, ${rms(on.map((p) => p.size)).toFixed(3)} `
      + `kJ/mol rms; within ${rms(off).toFixed(3)}, ${mean(off).toFixed(3)} in the mean; a molecule meets `
      + `${meets[s].toFixed(2)} of them, ${by.toFixed(3)} kJ/mol a molecule`);
  });
  return whole;
}
async function readRound(run, say) {
  const { m, map, seed } = run, { E, L: A } = unitsOf(m), before = fitLines(m), s = shapeOf(S.headOf(m));
  const draw = G5.draws(seed);
  G.column(lay(m, 5), 5, ...MELT);
  const wet = walked(m, [{ kelvin: 450.0, time: 2.0 }, { kelvin: COLD, time: 5.0, from: 4.0 }]);
  G.column(lay(m, 5), 5, ICE_SIDE, rise(ICE_SIDE));
  const ice = walked(m, [{ kelvin: 240.0, time: 4.0, from: 3.5, every: 0.5 }]), fell = wet.fell ?? ice.fell;
  m.X.m_boot();
  say(`one round, seed ${seed}: 600 molecules under law 5, 2 ps at 450 K and 5 at ${COLD} K, and 600 of its ice, 4 `
    + `ps at 240 K, in a bath of ${TAU} ps`);
  for (const [name, w] of [['the liquid', wet], ['the ice', ice]]) {
    if (w.fell) { say(`  ${name} falls ${w.fell}; its rows are the last frame's before it`); continue; }
    const [e, third, kelvin] = [0, 1, 2].map((k) => mean(w.reads.map((x) => x[k])));
    say(`  ${name}: ${e.toFixed(2)} kJ/mol a molecule in the mean of ${w.frames.length} frames, ${third.toFixed(2)} `
      + `of it the third water's, at ${kelvin.toFixed(0)} K; no two oxygens under ${w.least.toFixed(2)} angstrom`);
  }
  // the pairs: three in ten from the ice, where it has them
  const water = ({ r }, i, to, from) => G.rebuilt(s, ...[0, 1, 2].map((a) => [0, 1, 2].map((x) => {
    return ((r[(9 * i) + (3 * a) + x] + to[x]) - r[(9 * from) + x]) / A;
  })));
  const bags = [wet, ice].map((w) => {
    const b = SHELLS.slice(1).map(() => []);
    for (const f of w.frames) {
      around(f, SHELLS.at(-1)).forEach((l, i) => l.forEach((p) => b[shellOf(p.R)].push({ f, i, p })));
    }
    return b;
  });
  const each = Math.round(run.pairs / (SHELLS.length - 1)), some = Math.round(0.3 * each), picks = [];
  const take = (b, count) => {
    for (let q = 0; q < count && b.length; q++) {
      const { f, i, p } = b.splice(Math.floor(draw.u() * b.length), 1)[0];
      picks.push({ k: fell ? S.FELL : S.VISITED, c: [...water(f, i, [0.0, 0.0, 0.0], i), ...water(f, p.j, p.to, i)],
        shell: shellOf(p.R), reach: 3 });
    }
  };
  bags[0].forEach((b, shell) => {
    const cold = bags[1][shell], from = Math.min(some, cold.length);
    take(cold, from); take(b, each - from);
  });
  // the triples, one in five of them by CCSD
  const threes = ARMS.flatMap(([lo, hi, part]) => Array.from({ length: Math.round(run.thirds * part) }, (_, q) => {
    const w = q % 10 < 3 ? ice : wet, { c } = G.tripleOf(w.frames[q % w.frames.length], lo, hi, draw, s, A);
    return { c, shell: armOf(middleOf(c, A)), reach: q % 5 === 0 ? 2 : 0 };
  }));
  const law = pairsBy(m, picks), term = beside(m, 'thirds', threes, (i) => m.X.z_triple(i));
  const got = await solve([...picks, ...threes], run), split = picks.length;
  const e2 = got.e.slice(0, split), e3 = got.e.slice(split);
  say(`  ${got.say}`);
  const two = picks.map((p, i) => ({ ...p, e: e2[i]?.[3], law: law[i] })).filter((p) => p.e !== undefined)
    .map((p) => ({ ...p, off: (p.law - p.e) * E, size: p.e * E }));
  const three = threes.map((p, i) => ({ ...p, e: e3[i], term: term[i] })).filter((p) => p.e !== undefined)
    .map((p) => ({ ...p, off: (p.term - p.e.at(-1)) * E, size: p.e.at(-1) * E }));
  L.need(two.length && three.length, 'no row is solved, and the maps stay as they were');
  const meets = met(wet.frames), bounds = SHELLS.slice(1).map((hi, i) => [SHELLS[i], hi]);
  say('  the law\'s energy of a lone pair less the solved one, by the oxygens\' distance:');
  const a = readShells(two, bounds, meets.pairs, say);
  say('  the term less the solved third, by the middle side of the three oxygens\'; a third by the mean field is '
    + 'read as it is:');
  const b = readShells(three, ARMS, meets.thirds, say), full = three.filter((p) => p.reach === 2);
  const [r2, r3] = [rms(two.map((p) => p.off)), rms(three.map((p) => p.off))];
  say(`  what CCSD adds to the mean field's third over ${full.length} triples: `
    + `${rms(full.map((p) => (p.e[2] - p.e[0]) * E)).toFixed(3)} kJ/mol rms; the term within `
    + `${rms(full.map((p) => p.off)).toFixed(3)} of CCSD's`);
  const say3 = `${two.length} pairs within ${r2.toFixed(3)} kJ/mol rms, the bar 0.40; ${three.length} triples within `
    + `${r3.toFixed(3)}, the bar 0.25; the mean misses times what a molecule meets `
    + `${a.toFixed(3)} and ${b.toFixed(3)}, ${(a + b).toFixed(3)} kJ/mol a molecule together, the bar 1`;
  if (fell) say(`  before it saw them the law reads ${say3}; J3 is not read on a walk that falls`);
  else say(`  J3 ${r2 <= 0.4 && r3 <= 0.25 && Math.abs(a + b) < 1.0 ? 'PASS' : 'FAIL'}: ${say3}`);
  // the rows join the maps; a part of choice 7 that is not solved is 0.0
  const kind = fell ? 'before law 5\'s fall' : 'law 5\'s walk', names = (map.names.thirds ??= []);
  if (!names.includes(kind)) names.push(kind);
  map.pairs.push(...two.map(({ k, e, c }) => ({ k, solved: e, limit: 0.0, arms: 0.0, c })));
  map.thirds.push(...three.map(({ e, c, reach }) => ({ k: names.indexOf(kind), mean: e[0],
    more: reach === 2 ? e[2] - e[0] : 0.0, flag: reach === 2 ? 1 : 0, limit: 0.0, arms: 0.0, c })));
  map.by = `${map.by}; the last ${two.length} pairs and ${three.length} triples by ${got.by}`;
  run.m = opened(run.mod, map);
  fitLines(run.m).forEach((l, i) => { say(`  the fit before: ${before[i]}`); say(`  the fit now:    ${l}`); });
  S.writeMaps(join(run.dir, 'map5j.json'), map);
  if (run.keep) { L.need(run.file, '--keep takes the file that --map names'); S.writeMaps(run.file, map); }
  say(`  the maps are in map5j.json, ${map.pairs.length} pairs and ${map.thirds.length} triples`
    + `${run.keep ? `, and over ${basename(run.file)}` : ''}; map5j.mjs --lay writes their fragments`);
}

// ---- the slab -----------------------------------------------------------------------------------------------------
const HEAVY = 18.015 * 1.66053907;   // g/cm3, a molecule an angstrom^3
// the density of the middle half, g/cm3: n/2 waters between the quartiles of the oxygens' heights
function middle({ r, side }) {
  const n = r.length / 9, z = Float64Array.from({ length: n }, (_, i) => r[(9 * i) + 2]).sort();
  return ((n / 2) * HEAVY) / (side * side * (z[Math.floor((3 * n) / 4)] - z[Math.floor(n / 4)]));
}
// One slab: a process that sends a line for each part of the walk. What the bath and the hold give a molecule each
// step is taken from its energy, so the slope of what is left, from the walk's first step on, is the drift.
function slab(mod, map, { k, count, kelvin, ps, hot, every }, tell) {
  const m = start(mod, k, 0, map), { X } = m, { dt } = L.bankRecord(m.d, k);
  G.column(m, Math.round(count / 120), ...MELT);
  const n = X.m_n(), held = own(m);
  bath(m, HOT); steps(m, hot); bath(m, kelvin);
  let kin = X.m_e_kin(), given = 0.0, step = 0;
  const level = [], part = Math.round(every / dt), often = Math.round(0.05 / dt);
  for (let q = 0; q < Math.round(ps / every); q++) {
    const at = { pairs: [], third: [], rho: [], temp: [] };
    for (let i = 1; i <= part; i++) {
      X.k_steps(1);
      const pot = X.m_e_pot(), all = X.m_energy(), after = X.m_e_kin(), stays = all - given;
      step++;
      given += after - ((2.0 * (all - pot)) - kin);
      kin = after;
      if (i % often) continue;
      const third = X.z_energy();
      at.pairs.push(((pot - third) / n) + held); at.third.push(third / n); at.temp.push(X.m_temp());
      at.rho.push(middle(frameOf(m))); level.push([step * dt, stays / n]);
    }
    tell({ k, ps: (q + 1) * every, n, drift: slopeOf(level), least: G.nearest(frameOf(m)),
      ...Object.fromEntries(['pairs', 'third', 'rho', 'temp'].map((w) => [w, mean(at[w])])) });
  }
}
async function readSlab(run, say) {
  const { count = 1200, kelvin = COLD, ps = 200.0, hot = 4.0, every = 10.0 } = run;
  L.need(count % 120 === 0 && count >= 120 && count <= 1200, '--count takes 120 to 1,200 by 120');
  say(`two slabs side by side: ${count} molecules, ${hot} ps at ${HOT} K, then ${ps} ps at ${kelvin} K in a bath of `
    + `${TAU} ps; every ${every} ps the means over them, a line a law; law 5's pairs hold their clouds' own energy`);
  say('  law     ps  middle half  the pairs  the third   both       T     drift       the nearest oxygens');
  say('                  g/cm3    kJ/mol a molecule                 K   kJ/mol a ps  angstrom');
  const last = {};
  const one = (k) => new Promise((done, fail) => {
    const child = fork(me, [run.wasm, ...run.maps, '--one-slab', [k, count, kelvin, ps, hot, every].join()]);
    child.on('message', (r) => {
      last[k] = r;
      const row = [[r.ps, 0, 5], [r.rho, 3, 11], [r.pairs, 2, 9], [r.third, 2, 9], [r.pairs + r.third, 2, 7],
        [r.temp, 1, 6]].map(([x, d, w]) => x.toFixed(d).padStart(w)).join('  ');
      say(`    ${r.k}  ${row}  ${sci(r.drift).padStart(8)}  ${r.least.toFixed(2).padStart(8)}`);
    });
    child.on('exit', (code) => (code ? fail(new Error(`the slab of law ${k} ended with ${code}`)) : done()));
  });
  await Promise.all([4, 5].map(one));
  say(`  FJ3: in the last ${every} ps the middle half holds ${last[4].rho.toFixed(3)} g/cm3 under law 4 and `
    + `${last[5].rho.toFixed(3)} under law 5, at ${(last[4].pairs + last[4].third).toFixed(2)} and `
    + `${(last[5].pairs + last[5].third).toFixed(2)} kJ/mol a molecule`);
}

// ---- the steam ----------------------------------------------------------------------------------------------------
// The molecules of a frame by the sets that oxygens under 3.5 angstrom join, the largest first: the liquid, and what
// stands beside it.
function sets({ r, side }) {
  const n = r.length / 9, of = new Int32Array(n).fill(-1), out = [], near = Array.from({ length: n }, () => []);
  around({ r, side }, 3.5).forEach((l, i) => l.forEach(({ j }) => { near[i].push(j); near[j].push(i); }));
  for (let i = 0; i < n; i++) if (of[i] < 0) {
    const set = [i];
    of[i] = out.length;
    for (const a of set) for (const j of near[a]) if (of[j] < 0) { of[j] = of[i]; set.push(j); }
    out.push(set);
  }
  return out.sort((a, b) => b.length - a.length);
}
const KB = 0.00831446261815324;   // kJ/mol a kelvin
function steam(mod, map, w, count, kelvin, hot, ps) {
  const m = G.column(start(mod, 5, 0, map), Math.round(count / 120), ...MELT), { X } = m, n = X.m_n(), at = [];
  const tall = ((count / 120) * MELT[1]) + 20.0;   // k_column's head is 10 angstrom an end
  bath(m, HOT); steps(m, 2.0 + w); bath(m, kelvin); steps(m, hot);
  for (let q = 0; q < Math.round(ps / 0.1); q++) {
    steps(m, 0.1);
    const f = frameOf(m), [big, ...free] = sets(f), z = big.map((i) => f.r[(9 * i) + 2]).sort((a, b) => a - b);
    const from = (t) => z[Math.floor(t * (z.length - 1))], left = f.side * f.side * (tall - (from(1.0) - from(0.0)));
    const rho = ((big.length / 2) * HEAVY) / (f.side * f.side * (from(0.75) - from(0.25)));
    at.push([rho, free.length / left, sum(free.map((s) => s.length)) / left, X.m_temp(), big.length / n]);
  }
  return { own: own(m), means: at[0].map((_, c) => mean(at.map((x) => x[c]))) };
}
async function readSteam(run, say) {
  const { count = 600, kelvin = 500.0, hot = 10.0, ps = 50.0, walks = 1 } = run;
  L.need(count % 120 === 0 && count >= 120 && count <= 1200, '--count takes 120 to 1,200 by 120');
  const jobs = Array.from({ length: walks }, (_, w) => [w, count, kelvin, hot, ps]);
  const got = await processes(run, '--one-steam', jobs);
  const of = (c) => got.map((g) => g.means[c]), kt = KB * kelvin, held = got[0].own, filled = Math.exp(-held / kt);
  say(`steam over a slab: ${count} molecules under law 5, ${hot} ps at ${kelvin} K, then the means of ${ps} ps, `
    + `${walks} walks; the liquid is the largest set joined by oxygens under 3.5 angstrom`);
  say(`  the liquid holds ${mean(of(4)).toFixed(3)} of the molecules, its middle half ${mean(of(0)).toFixed(3)} `
    + `g/cm3, at ${mean(of(3)).toFixed(0)} K`);
  // a set of the steam pushes as one; kJ/mol an angstrom^3 is 1660.539 MPa
  const push = of(1).map((x) => (x * kt * 1660.53906717) / filled), p = mean(push);
  const error = walks > 1 ? Math.sqrt(sum(push.map((x) => (x - p) ** 2)) / (walks - 1) / walks) : null;
  say(`  beside it stand ${sci(mean(of(2)), 3)} molecules an angstrom^3 in ${sci(mean(of(1)), 3)} sets`);
  say(`  a molecule's clouds hold ${held.toFixed(3)} kJ/mol among neighbours and nothing in steam: the walk's steam `
    + `is ${filled.toFixed(3)} times too dense, and it is divided by that`);
  say(`  FJ5: the steam pushes with ${p.toFixed(2)}${error === null ? '' : ` +- ${error.toFixed(2)}`} MPa`);
}

// ---- the drift ----------------------------------------------------------------------------------------------------
// one walk: a bath at 300 K, 5 ps and one more for each walk before it, so that no two are alike; then ps free; the
// least-squares slope of m_energy - m_work a molecule
const BATHED = 5.0, EVERY = 0.05;
function free(mod, map, k, ps, w) {
  const m = start(mod, k, 0, map), { X } = m, { dt } = L.bankRecord(m.d, k), pts = [];
  G.column(m, 5, ...MELT); bath(m, COLD); steps(m, BATHED + w);
  X.k_hold(0); X.m_set_bath(0, COLD, TAU);
  const n = X.m_n();
  for (let i = 1; i <= Math.round(ps / EVERY); i++) {
    X.m_advance(Math.round(EVERY / dt));
    pts.push([i * EVERY, (X.m_energy() - X.m_work()) / n, X.m_temp()]);
  }
  return { k, dt, n, slope: slopeOf(pts), temp: mean(pts.map((p) => p[2])) };
}
// the jobs of a part, each a process of this file with its words, as many side by side as there are workers
async function processes({ wasm, workers, maps }, name, jobs) {
  const got = [], one = (job) => new Promise((done, bad) => {
    execFile(process.execPath, [me, wasm, ...maps, name, job.join()], (x, out, e2) => {
      return x ? bad(new Error(e2 || out || x.message)) : done(JSON.parse(out));
    });
  });
  let next = 0;
  const worker = async () => { while (next < jobs.length) { const i = next++; got[i] = await one(jobs[i]); } };
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, worker));
  return got;
}
async function readDrift(run, say) {
  const { ps = 40.0, walks = 8 } = run, LAWS = [5, 4, 0];
  L.need(walks > 1, '--walks takes 2 or more: the error is the spread of the walks');
  say(`the energy's drift: 600 molecules, ${BATHED} to ${BATHED + walks - 1} ps at ${COLD} K in a bath of ${TAU} ps, `
    + `then ${ps} ps free, ${walks} walks a law; the least-squares slope of m_energy - m_work`);
  const jobs = LAWS.flatMap((k) => Array.from({ length: walks }, (_, w) => [k, ps, w]));
  const got = await processes(run, '--free', jobs);
  const read = Object.fromEntries(LAWS.map((k) => {
    const r = got.filter((g) => g.k === k), each = r.map((x) => x.slope), slope = mean(each);
    const error = Math.sqrt(sum(each.map((x) => (x - slope) ** 2)) / (walks - 1) / walks);
    say(`  law ${k}, a step of ${(r[0].dt * 1000).toFixed(3)} fs: ${sci(slope, 2)} +- ${sci(error)} kJ/mol a `
      + `molecule a ps, the walks' mean and its error; ${r[0].n} molecules at `
      + `${mean(r.map((x) => x.temp)).toFixed(0)} K`);
    say(`    the walks: ${each.map((x) => sci(x)).join(' ')}`);
    return [k, { slope, error }];
  }));
  // a slope inside its own error of 0 is no measure: the larger of the two stands for it
  const size = ({ slope, error }) => Math.max(Math.abs(slope), error);
  const inside = Math.abs(read[5].slope) <= read[5].error, over = size(read[5]) / size(read[0]);
  say(`  FJ2: law 5's slope is ${inside ? 'inside' : 'outside'} its error, and ${over.toFixed(2)} `
    + 'of law 0\'s, each the larger of its size and its error; the bar is 1');
}

// ---- the ice ------------------------------------------------------------------------------------------------------
// The middle half of a slab by the heights of its oxygens as it is laid, and the share of it whose oxygens stand
// within 1 angstrom of those places, the half's own fall, rise and drift taken off.
function placesHeld(m) {
  const from = frameOf(m).r, n = m.X.m_n(), at = (i) => from.slice(9 * i, (9 * i) + 3);
  const mid = [...Array(n).keys()].sort((a, b) => at(a)[2] - at(b)[2]).slice(n / 4, (3 * n) / 4);
  return () => {
    const { r } = frameOf(m), by = mid.map((i) => Array.from(at(i), (x, c) => r[(9 * i) + c] - x));
    const off = [0, 1, 2].map((c) => mean(by.map((v) => v[c])));
    return by.filter((v) => Math.hypot(...v.map((x, c) => x - off[c])) < 1.0).length / mid.length;
  };
}
// A column of nz cells at a side, brought to rest: its energy as laid and at rest, the height of a cell inside, from
// the oxygens' mean height in the first and the last cell that no end touches, and the share held.
const STILL = 1.0, REST = 6.0;
function cold(mod, map, nz, side) {
  const m = G.column(start(mod, 5, 0, map), nz, side, rise(side)), { X } = m, n = X.m_n(), held = placesHeld(m);
  const laid = X.m_e_pot() + (n * own(m));
  bath(m, STILL); steps(m, REST);
  const f = frameOf(m), cell = (j) => mean(Array.from({ length: 120 }, (_, i) => f.r[(9 * ((120 * j) + i)) + 2]));
  return { nz, side, n, laid, e: X.m_e_pot() + (n * own(m)), third: X.z_energy(), held: held(), least: G.nearest(f),
    tall: (cell(nz - 2) - cell(1)) / Math.max(1, nz - 3) };
}
// the ice of a side at 240 K: every 10 ps the energy, the share of the middle half that holds its places as laid, and
// its density
function warm(mod, map, side, ps) {
  const m = G.column(start(mod, 5, 0, map), 5, side, rise(side)), { X } = m, n = X.m_n();
  const held = placesHeld(m), out = [];
  bath(m, 60.0); steps(m, 4.0); bath(m, 240.0);
  for (let q = 1; q <= Math.max(1, Math.round(ps / 10.0)); q++) {
    const e = [], rho = [];
    for (let i = 0; i < 100; i++) { steps(m, 0.1); e.push(X.m_e_pot() / n); rho.push(middle(frameOf(m))); }
    out.push({ ps: 10 * q, e: mean(e) + own(m), near: held(), rho: mean(rho), temp: X.m_temp() });
  }
  return out;
}
// nine sides, and one more past an end while the least stands there, at most five
const SIDES = [21.6, 21.8, 22.0, 22.2, 22.4, 22.6, 22.8, 23.0, 23.2], NEXT = 0.2, MORE = 5;
async function readIce(run, say) {
  const { ps = 60.0 } = run, rows = [];
  say(`the ice under law 5: columns of 2 and of 5 cells side by side at nine sides or more, ${REST} ps in a bath at `
    + `${STILL} K; the energy inside is the difference of the two over their 360 molecules`);
  const least = () => rows.reduce((b, r, i) => (r.e < rows[b].e ? i : b), 0);
  const columns = async (sides) => {
    const got = await processes(run, '--cold', sides.flatMap((s) => [[2, s], [5, s]]));
    sides.forEach((side, i) => {
      const [two, five] = [got[2 * i], got[(2 * i) + 1]], per = (f) => (five[f] - two[f]) / (five.n - two.n);
      rows.push({ side, laid: per('laid'), e: per('e'), third: per('third'), tall: five.tall, held: five.held,
        least: five.least });
    });
    rows.sort((a, b) => a.side - b.side);
  };
  await columns(SIDES);
  for (let q = 0; q < MORE && [0, rows.length - 1].includes(least()); q++) {
    await columns([Number((least() ? rows.at(-1).side + NEXT : rows[0].side - NEXT).toFixed(1))]);
  }
  const rho = (side, tall) => (120 * HEAVY) / (side * side * tall);
  rows.forEach((r) => say(`  side ${r.side.toFixed(1)}: ${r.laid.toFixed(2)} kJ/mol a molecule as laid, `
    + `${r.e.toFixed(2)} at rest, ${r.third.toFixed(2)} of it the third water's; a cell ${r.tall.toFixed(3)} `
    + `angstrom tall, ${rho(r.side, r.tall).toFixed(3)} g/cm3; ${r.held.toFixed(2)} of the middle half in its `
    + `places, no two oxygens under ${r.least.toFixed(2)} angstrom`));
  const at = least(), mid = Math.min(Math.max(at, 1), rows.length - 2);
  const [a, b, c] = rows.slice(mid - 1, mid + 2), h = b.side - a.side, bend = (a.e + c.e) - (2.0 * b.e);
  const x = (0.5 * (a.e - c.e)) / bend, inside = at === mid && Math.abs(x) <= 1.0;
  const side = inside ? b.side + (x * h) : rows[at].side;
  const tall = inside ? b.tall + (0.5 * x * (c.tall - a.tall)) : rows[at].tall;
  const e = inside ? b.e - (0.125 * ((a.e - c.e) ** 2)) / bend : rows[at].e;
  say(`  at rest the least is ${e.toFixed(2)} kJ/mol a molecule at the side ${side.toFixed(2)} angstrom, `
    + `${rho(side, tall).toFixed(3)} g/cm3${inside ? '' : ', at the end of the sides read'}`);
  const [stood] = await processes(run, '--warm', [[side, ps]]), last = stood.at(-1);
  say('  the column of 5 cells at that side, 600 molecules, two free ends, at 240 K:');
  stood.forEach((r) => say(`    ${r.ps} ps: ${r.e.toFixed(2)} kJ/mol a molecule, ${r.near.toFixed(2)} of the middle `
    + `half within 1 angstrom of its places as laid, ${r.rho.toFixed(3)} g/cm3, ${r.temp.toFixed(0)} K`));
  say(`  FJ4: it ${last.near >= 0.9 ? 'stands' : 'does not stand'}, ${last.near.toFixed(2)} after ${last.ps} ps, at `
    + `${last.rho.toFixed(3)} g/cm3 and ${last.e.toFixed(2)} kJ/mol a molecule`);
}

// ---- the program --------------------------------------------------------------------------------------------------
async function main(args) {
  const VALUED = ['--solver', '--map', '--out', '--seed', '--workers', '--kelvin', '--count', '--ps', '--hot',
    '--every', '--walks', '--pairs', '--thirds', '--free', '--cold', '--warm', '--one-slab', '--one-steam'];
  const after = (f, or) => (args.includes(f) ? args[args.indexOf(f) + 1] : or);
  const number = (f, or) => (args.includes(f) ? Number(after(f)) : or), list = (f) => after(f).split(',').map(Number);
  const wasm = resolve(args.find((a, i) => a.endsWith('.wasm') && !VALUED.includes(args[i - 1]))
    ?? join(here, 'kernel_s5j.wasm')), mod = moduleOf(wasm);
  const file = args.includes('--map') ? resolve(after('--map')) : null, map = file ? S.readMaps(file) : null;
  // the processes of a part
  const print = (x) => console.log(JSON.stringify(x));
  for (const [f, one] of [['--free', free], ['--cold', cold], ['--warm', warm], ['--one-steam', steam]]) {
    if (args.includes(f)) { print(one(mod, map, ...list(f))); return; }
  }
  if (args.includes('--one-slab')) {
    const [k, count, kelvin, ps, hot, every] = list('--one-slab');
    slab(mod, map, { k, count, kelvin, ps, hot, every }, (r) => process.send(r));
    process.disconnect();
    return;
  }
  const PARTS = { fit: readFit, round: readRound, slab: readSlab, ice: readIce, steam: readSteam, drift: readDrift,
    step: async (run, say) => {
      const T = await import('./step_time5j.mjs');
      say(T.costLine(T.costs(run.wasm)));
    } };
  const named = Object.keys(PARTS).filter((p) => args.includes(`--${p}`)), parts = named.length ? named : ['fit'];
  const run = { wasm, mod, file, maps: file ? ['--map', file] : [], keep: args.includes('--keep'),
    dir: resolve(after('--out', join(here, 's5j_runs', 'out'))),
    solver: resolve(after('--solver', join(here, 'kernel_s4b.wasm'))), seed: number('--seed', 18),
    workers: number('--workers', Math.min(2, availableParallelism())), pairs: number('--pairs', 120),
    thirds: number('--thirds', 200) };
  for (const f of ['kelvin', 'count', 'ps', 'hot', 'every', 'walks']) run[f] = number(`--${f}`);
  if (parts.includes('round')) {
    L.need(existsSync(run.solver), `${run.solver} is absent: --solver names the module that solves, briefs/WIDE.md`);
  }
  if (parts.includes('fit') || parts.includes('round')) {
    run.m = opened(mod, map);
    run.map = map ?? S.mapsOf(run.m);
  }
  mkdirSync(run.dir, { recursive: true });
  for (const p of parts) {
    const out = [];
    await PARTS[p](run, (s) => { out.push(s); console.log(s); });
    writeFileSync(join(run.dir, `${p}.txt`), `${out.join('\n')}\n`);
  }
}
if (process.argv[1] === me && process.argv[2] === '--worker') {
  const { exports: X } = new WebAssembly.Instance(moduleOf(process.argv[3]), {});
  process.on('message', ({ i, ...row }) => {
    const t0 = performance.now(), got = solveOne(X, row);
    process.send({ i, got, ms: performance.now() - t0 });
  });
} else if (process.argv[1] === me) {
  main(process.argv.slice(2)).catch((e) => { console.log(`grow5j: ${e.message ?? e}`); process.exit(1); });
}
