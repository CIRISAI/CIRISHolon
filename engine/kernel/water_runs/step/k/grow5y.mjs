// The loop that grows the law (briefs/GROWN.md, B9), and the words that it shares with gate5y.mjs and
// step_time5y.mjs.
// usage: node grow5y.mjs [kernel_s5y.wasm] [--fit] [--walk] [--doubt n] [--again] [--drift] [--step] [--map file]
//          [--pair kernel_s4p.wasm] [--each n] [--seed n] [--workers n] [--ps n] [--walks n] [--out dir]
//   with no part named it reads the fit and goes one round
//   --fit    what y_fit forms: its rate and ridge, its errors at the pairs and on each pair left out, by where the
//            pairs come from and over the grid, and the time it takes; law 2's miss at the same pairs, and both laws'
//            at the pairs that the trial's walks visited afterwards
//   --walk   one round: 600 molecules under law 3, 10 ps at 500 K and 10 at 300 K, then ten frames a picosecond
//            apart; --each pairs a shell of the oxygens' distance, 12 where none is named; the law's energy of each,
//            then the exact one; the miss shell by shell, law 2's beside it (FY4); the rows added to the map and the
//            fit made again
//   --doubt  in the walk's place the n pairs of most doubt among 6,000 seeded placements, taken one by one
//   --again  every pair of the map solved again, beside the energy that the map holds
//   --drift  FY3: the slope of the energy a molecule under laws 0 and 3, each at its record's step, over --ps free,
//            40 where none is named, in --walks walks a law, 8 where none is named; a walk is a process
//   --step   FY1 and FY2: the medians of five processes of step_time5y.mjs, one after another
//   --map    starts from a file of pairs in the place of the module's own map
//   --pair   the module that solves a pair (briefs/PAIR.md), kernel_s4p.wasm beside this file where none is named
//   --out    the folder, s5y_runs/out where none is named. A part is written to <dir>/<part>.txt and the grown map to
//            <dir>/pairs.json, in the form of s5y_runs/trial/pairs.json, which examples/map5y.rs reads. Each solved
//            pair goes to <dir>/solved.jsonl at once, and a run that meets it there does not solve it again
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFile, fork, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { availableParallelism } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as L from './law5l.mjs';
import * as S from './scripts5y.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);

// ---- an instance --------------------------------------------------------------------------------------------------
export const TERM_OFF = 128;   // the bit of y_law's mask that leaves the contact's function out
// the call is taken, or the program stops with the codes of the four that refuse
export function taken(m, ret, what) {
  const { X } = m;
  L.need(ret, `${what} refused, y_why ${X.y_why()}, x_why ${X.x_why()}, l_why ${X.l_why()}, k_why ${X.k_why()}`);
}
export const laidRows = (m) => m.d.getInt32(S.YMAP5, true);
// the fit of the map's laid rows, or of its first n
export function fitted(m, n = laidRows(m)) {
  taken(m, m.X.y_fit(n, C.hashAt(m, S.YMAP5, S.YHEAD + (160 * n))) === 0, `y_fit(${n})`);
  return m;
}
export function lay(m, k, off = 0) {
  m.X.m_boot();
  taken(m, m.X.y_law(k, off, C.hashAt(m, S.REC(k), S.REC_BYTES)) === 0, `y_law(${k}, ${off})`);
  m.d.setInt32(S.LNODE5 + 4, k, true);   // the word that names the law of the list of pairs
  m.pairs = C.hashAt(m, S.LNODE5, S.NODE_BYTES);
  return m;
}
// a new instance at its boot with law k laid and nothing in the scene, the fits made where the law is theirs
export function start(mod, k, off = 0) {
  const m = S.fresh(mod);
  m.X.m_boot(); m.X.k_reset();
  if (k >= 2) C.fitted(m);
  if (k === 3) fitted(m);
  return lay(m, k, off);
}
// a row of the map: where the pair came from, its energy in hartree, its eighteen coordinates in bohr
export function rowOf(m, i) {
  const v = Array.from({ length: 20 }, (_, q) => m.d.getFloat64(S.YROW(i) + (8 * q), true));
  return { k: v[19], e: v[18], c: v.slice(0, 18) };
}
export function layRow(m, i, { k = 0, e, c }) {
  [...c, e, k].forEach((x, q) => m.d.setFloat64(S.YROW(i) + (8 * q), x, true));
}
// a reading of each pair of a list, laid past the fit's rows as many at a time as the map has room for
function beside(m, list, read) {
  const n = laidRows(m), room = S.YROWS - n;
  L.need(room > 0, `the map holds ${n} rows and has no room`);
  return list.map((_, i) => {
    if (i % room === 0) list.slice(i, i + room).forEach((p, j) => layRow(m, n + j, p));
    return read(n + (i % room));
  });
}
const unitsOf = (m) => L.bankRecord(m.d, 1);   // E, kJ/mol a hartree, and L, angstrom a bohr

// ---- a pair of waters ---------------------------------------------------------------------------------------------
// the field without a cut and the walls of a pair of eighteen coordinates in bohr, hartree, by the map's charge and
// the walls of x_fit: what a row's remainder is taken from (choice 8)
const apart = (c, a, b) => Math.sqrt([0, 1, 2].reduce((s, x) => s + ((c[(3 * a) + x] - c[(3 * b) + x]) ** 2), 0.0));
export function bare(m) {
  const q = m.d.getFloat64(S.YMAP5 + 8, true), charge = [-2.0 * q, q, q];
  const wall = [0, 1, 2].map((k) => [m.X.x_const(2 * k), m.X.x_const((2 * k) + 1)]);
  return (c) => {
    let f = 0.0, w = 0.0;
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const r = apart(c, a, 3 + b), [size, rate] = wall[(a > 0) + (b > 0)];
      f += (charge[a] * charge[b]) / r;
      w += size * Math.exp(-rate * r);
    }
    return f + w;
  };
}
// what law 2 adds to the field and the walls of a pair, hartree: the two contacts' columns of x_fit, and the
// crossing, which x_pair reads at the first row of the crossing's map. The row's bytes are put back
export function second(m) {
  const { X, d } = m, at = S.XMAP5 + 64, places = [...Array(18).keys()];
  const column = [15, 17].map((k) => [X.x_const(k), X.x_const(k + 1)]);
  const write = (c) => c.forEach((x, q) => d.setFloat64(at + (8 * q), x, true));
  return (c) => {
    let e = 0.0;
    for (let a = 0; a < 3; a++) for (let b = a ? 0 : 1; b < 3; b++) {
      const [size, rate] = column[a && b ? 1 : 0];
      e -= size * Math.exp(-rate * apart(c, a, 3 + b));
    }
    const was = places.map((q) => d.getFloat64(at + (8 * q), true));
    write(c);
    e += X.x_pair(0);
    write(was);
    return e;
  };
}
// a seeded draw: u uniform on [0, 1), and unit(n) a direction of n numbers
export function draws(seed) {
  let s = seed >>> 0;
  const u = () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const normal = () => Math.sqrt(-2.0 * Math.log(1.0 - u())) * Math.cos(2.0 * Math.PI * u());
  const unit = (n) => {
    const v = Array.from({ length: n }, normal), l = Math.sqrt(v.reduce((a, x) => a + (x * x), 0.0));
    return v.map((x) => x / l);
  };
  return { u, unit };
}
// the law's rigid molecule in bohr, its two hydrogens at (x, 0, z) and (-x, 0, z) of its oxygen
export function shape(m) {
  const r = L.bankRecord(m.d, 1);
  return { x: r.oh * r.sinh, z: r.oh * r.cosh };
}
// two such molecules, the first at the origin as it stands, the second with its oxygen at o, turned by the unit
// quaternion q
export function pairOf({ x, z }, [a, b, c, d], o) {
  const one = [1.0 - (2.0 * ((c * c) + (d * d))), 2.0 * ((b * c) + (a * d)), 2.0 * ((b * d) - (a * c))];
  const up = [2.0 * ((b * d) + (a * c)), 2.0 * ((c * d) - (a * b)), 1.0 - (2.0 * ((b * b) + (c * c)))];
  const arm = (side) => o.map((p, i) => p + ((side * x) * one[i]) + (z * up[i]));
  return [0.0, 0.0, 0.0, x, 0.0, z, -x, 0.0, z, ...o, ...arm(1.0), ...arm(-1.0)];
}
// the second r away in a seeded direction by a seeded turn
export const placed = (draw, s, r) => pairOf(s, draw.unit(4), draw.unit(3).map((v) => v * r));
// the shortest of a pair's four contacts, a hydrogen to the other molecule's oxygen, bohr
const nearest = (c) => Math.min(...[[1, 3], [2, 3], [4, 0], [5, 0]].map(([h, o]) => apart(c, h, o)));

// ---- the map's file, in the form of s5y_runs/trial/pairs.json -----------------------------------------------------
export const KINDS = ['the engine\'s record', 'visited under earlier laws', 'most doubt', 'before a fall',
  'the law\'s lowest', 'visited by the law'];
const DOUBTED = 2, FELL = 3, LOWEST = 4, VISITED = 5;
const LATER = join(here, 's5y_runs', 'trial', 'after.json');
function readMap(file) {
  const { counts, pairs, source = 0 } = JSON.parse(readFileSync(file, 'utf8')), names = Object.keys(counts);
  const real = (x) => (typeof x === 'string' ? L.fromBits(x) : x);
  L.need(names.every((n) => KINDS.includes(n)), `${file} names a kind that is none of ${KINDS.join(', ')}`);
  return { source, rows: pairs.map(([k, e, ...c]) => ({ k: KINDS.indexOf(names[k]), e: real(e), c: c.map(real) })) };
}
function writeMap(file, { rows, source, by }) {
  const counts = Object.fromEntries(KINDS.map((n, k) => [n, rows.filter((p) => p.k === k).length]));
  const what = 'pairs of waters solved in the declared basis STO-3G: 18 coordinates in bohr, O, H, H of each '
    + 'molecule, and the pair\'s energy less the two alone, hartree';
  const head = JSON.stringify({ what, solved_by: by, source, counts }).slice(0, -1);
  const lines = rows.map(({ k, e, c }) => JSON.stringify([k, e, ...c])).join(',\n');
  writeFileSync(file, `${head},"pairs":[\n${lines}\n]}\n`);
}
// a new instance fitted on these rows, or on the module's own
function open(mod, map = null) {
  const m = S.fresh(mod);
  m.X.m_boot(); m.X.k_reset();
  C.fitted(m);
  if (map) {
    L.need(map.rows.length <= S.YROWS, `${map.rows.length} pairs, and the map has room for ${S.YROWS}`);
    m.d.setInt32(S.YMAP5, map.rows.length, true);
    m.d.setInt32(S.YMAP5 + 4, map.source, true);
    map.rows.forEach((p, i) => layRow(m, i, p));
  }
  return fitted(m);
}

// ---- the pairs solved ---------------------------------------------------------------------------------------------
// one pair by the calls of briefs/PAIR.md: its energy less the two alone, hartree, or the code of a refusal
function solvePair(X, c) {
  X.p_init();
  for (let s = 0; s < 6; s++) {
    const i = s % 3, [z, a] = i ? [1, 1] : [8, 16];
    if (X.p_atom(Math.floor(s / 3), z, a, ...c.slice(3 * s, (3 * s) + 3)) !== i) return { why: X.p_why() };
  }
  if (X.p_solve(3) !== 1) return { why: X.p_why() };
  return { e: (X.p_energy(5) - X.p_energy(0)) - X.p_energy(1) };
}
// The exact energy of each pair of a list, in the list's order, by processes of this file, each with a module of its
// own. A pair that the module refuses is told and has no energy.
async function solve(list, { pair, workers, dir }) {
  const sha = createHash('sha256').update(readFileSync(pair)).digest('hex'), log = join(dir, 'solved.jsonl');
  const known = new Map(), name = (c) => `${sha} ${c.join()}`, by = `${basename(pair)}, sha-256 ${sha.slice(0, 16)}`;
  const lines = existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter((l) => l.endsWith('}')) : [];
  for (const { module, c, e } of lines.map((l) => JSON.parse(l))) known.set(`${module} ${c.join()}`, e);
  const e = list.map(({ c }) => known.get(name(c))), todo = [...e.keys()].filter((i) => e[i] === undefined);
  const total = todo.length, hands = Math.min(workers, total), refused = [], t0 = performance.now();
  let done = 0;
  await Promise.all(Array.from({ length: hands }, () => new Promise((end, fail) => {
    const worker = fork(me, ['--worker', pair]);
    const hand = () => (todo.length ? worker.send({ i: todo[0], c: list[todo.shift()].c }) : worker.disconnect());
    worker.on('message', ({ i, got, ms }) => {
      const { why } = got, said = why === undefined ? `${got.e.toFixed(9)} hartree` : `refused, code ${why}`;
      if (why !== undefined) refused.push(`pair ${i + 1}, code ${why}`);
      else appendFileSync(log, `${JSON.stringify({ module: sha, c: list[i].c, e: e[i] = got.e })}\n`);
      console.error(`${++done} of ${total}: pair ${i + 1}, ${said}, ${(ms / 1000).toFixed(1)} s`);
      hand();
    });
    worker.on('exit', (code) => (code ? fail(new Error(`a process of ${pair} ended with ${code}`)) : end()));
    hand();
  })));
  const seconds = ((performance.now() - t0) / 1000).toFixed(0);
  const say = `${total} pairs solved by ${by}, in ${seconds} s by ${hands} processes`
    + `${total < list.length ? `; ${list.length - total} read from ${basename(log)}` : ''}`
    + `${refused.length ? `; refused and left out: ${refused.join('; ')}` : ''}`;
  return { e, by, say };
}

// ---- readings -----------------------------------------------------------------------------------------------------
const sum = (v) => v.reduce((a, x) => a + x, 0.0), mean = (v) => sum(v) / v.length;
const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
const rms = (v) => Math.sqrt(mean(v.map((x) => x * x)));
const largest = (v) => v.reduce((a, x) => Math.max(a, Math.abs(x)), 0.0);
const SHELLS = [0.0, 2.75, 3.1, 3.6, 4.5, 6.0];   // the oxygens' distance, angstrom
const shellOf = (r) => SHELLS.findIndex((a, i) => r >= a && r < SHELLS[i + 1]);
// the miss of the law and of law 2 on solved pairs, shell by shell: r in angstrom, law, two and exact in kJ/mol
export function readShells(list, say) {
  const off = list.map((p) => p.law - p.exact), two = list.map((p) => p.two - p.exact);
  for (let s = 0; s + 1 < SHELLS.length; s++) {
    const on = [...list.keys()].filter((i) => shellOf(list[i].r) === s), here = on.map((i) => off[i]);
    if (!on.length) continue;
    say(`  oxygens ${SHELLS[s]} to ${SHELLS[s + 1]} angstrom apart: ${on.length} pairs, `
      + `${mean(on.map((i) => list[i].exact)).toFixed(1)} kJ/mol in the mean; the law within `
      + `${rms(here).toFixed(3)}, ${mean(here).toFixed(3)} in the mean; law 2 within `
      + `${rms(on.map((i) => two[i])).toFixed(3)}`);
  }
  return { rms: rms(off), largest: largest(off), two: `law 2 reads them within ${rms(two).toFixed(3)}, the largest `
    + `miss ${largest(two).toFixed(2)}` };
}
// a word for each kind of a map's rows that stands in it: how many, the kind, and a reading of its rows
function byKind(rows, say, read) {
  KINDS.forEach((name, k) => {
    const on = [...rows.keys()].filter((i) => rows[i].k === k);
    if (on.length) say(`    ${String(on.length).padStart(4)} ${name.padEnd(28)}${read(on)}`);
  });
}

// ---- the fit ------------------------------------------------------------------------------------------------------
// the grid's choice and the two errors, each pair's by its weight
function fitLine(m) {
  const { X } = m, { E } = unitsOf(m);
  return `${X.y_const(0)} pairs; rate ${X.y_const(1)} a bohr, ridge ${X.y_const(2)}; the weighted error `
    + `${(X.y_const(4) * E).toFixed(3)} kJ/mol at the pairs, ${(X.y_const(3) * E).toFixed(3)} on each pair left out`;
}
function readFit({ m, map }, say) {
  const { X } = m, { E, L: A } = unitsOf(m), { rows } = map, energy = bare(m), older = second(m);
  const ms = Array.from({ length: 6 }, () => {
    const t0 = performance.now();
    fitted(m);
    return performance.now() - t0;
  });
  say(`the fit of the contact's function, 136 numbers: ${ms[0].toFixed(0)} ms for the first call, `
    + `${median(ms.slice(1)).toFixed(0)} ms for the median of five more`);
  say(`  ${fitLine(m)}`);
  const left = rows.map((_, i) => X.y_left(i) * E), low = [...rows.keys()].filter((i) => rows[i].e < 0.0);
  const read = ({ e, c }, y) => ({ exact: e * E, law: (energy(c) + y) * E, two: (energy(c) + older(c)) * E,
    r: apart(c, 0, 3) * A });
  const at = rows.map((p, i) => read(p, X.y_pair(i))), off = at.map((p) => p.law - p.exact);
  const off2 = at.map((p) => p.two - p.exact);
  say(`  the ${low.length} bound pairs left out: ${rms(low.map((i) => left[i])).toFixed(3)} kJ/mol; and by where the `
    + `pairs come from, solved by ${map.source ? 'the kernel' : 'the trial'}: left out, by its weight; at the pairs, `
    + 'without it; law 2 there');
  byKind(rows, say, (on) => [left, off, off2].map((v) => rms(on.map((i) => v[i])).toFixed(3).padStart(8)).join(''));
  // two bound pairs, whose weight is 1, so that the error left out is the law's own
  const two = [[LOWEST, 'the law\'s lowest pair'], [0, 'the pair that x_fit holds out']];
  for (const [k, name] of two.map(([kind, words]) => [rows.findLastIndex((p) => p.k === kind), words])) {
    if (k < 0) continue;
    say(`  ${name}, the oxygens ${at[k].r.toFixed(3)} angstrom apart: ${at[k].exact.toFixed(2)} kJ/mol exact, `
      + `${at[k].law.toFixed(2)} by the law, ${(at[k].exact + left[k]).toFixed(2)} with it left out, `
      + `${at[k].two.toFixed(2)} by law 2`);
  }
  if (existsSync(LATER)) {
    const later = JSON.parse(readFileSync(LATER, 'utf8')).pairs.map(([, e, ...c]) => ({ e, c }));
    const y = beside(m, later, (i) => X.y_pair(i)), miss = readShells(later.map((p, i) => read(p, y[i])), () => {});
    say(`  the ${later.length} pairs that the trial's walks visited afterwards, in no fit: the law within `
      + `${miss.rms.toFixed(3)}, the largest miss ${miss.largest.toFixed(2)}; ${miss.two}`);
  }
  const none = rows.filter((p) => nearest(p.c) >= 8.0).map((p) => (energy(p.c) - p.e) * E);
  if (none.length) {
    say(`  ${none.length} pairs have no contact inside the cut of 8 bohr: the field and the walls alone read them `
      + `within ${rms(none).toFixed(3)} kJ/mol`);
  }
  say('  the error of a pair left out over the grid, kJ/mol: a row a rate, a column a ridge');
  say(`    rate ${[1e-10, 1e-9, 1e-8, 1e-7, 1e-6, 1e-5].map((l) => l.toExponential(0).padStart(8)).join('')}`);
  for (let i = 0; i < 7; i++) {
    const row = [0, 1, 2, 3, 4, 5].map((l) => Math.sqrt(X.y_const(8 + (6 * i) + l)) * E);
    say(`    ${((4 + i) / 10).toFixed(1)}  ${row.map((x) => x.toFixed(3).padStart(8)).join('')}`);
  }
}

// ---- the walk -----------------------------------------------------------------------------------------------------
const COLUMN = [5, 29.5, 10.22, 10.0], TAU = 0.05, HOT = 500.0, COLD = 300.0, WARMED = 10.0, FRAMES = 10;
// the pairs of waters of a frame whose oxygens stand under `under` angstrom, each by its nearest image in x and y
function pairsIn({ r, side }, under) {
  const n = r.length / 9, out = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const dx = r[9 * j] - r[9 * i], dy = r[(9 * j) + 1] - r[(9 * i) + 1], dz = r[(9 * j) + 2] - r[(9 * i) + 2];
    const to = [-side * Math.round(dx / side), -side * Math.round(dy / side), 0.0];
    const d = Math.sqrt((((dx + to[0]) ** 2) + ((dy + to[1]) ** 2)) + (dz ** 2));
    if (d < under) out.push({ d, i, j, to, r });
  }
  return out;
}
// its eighteen coordinates in bohr, from the first molecule's oxygen
const sitesOf = ({ i, j, to, r }, unit) => [[i, [0.0, 0.0, 0.0]], [j, to]].flatMap(([a, by]) => {
  return Array.from({ length: 9 }, (_, q) => ((r[(9 * a) + q] + by[q % 3]) - r[(9 * i) + (q % 3)]) / unit);
});
// A walk under law 3 and its frames. A law with a hole falls into it: the walk ends where the energy leaves its
// bound, where two oxygens stand under 2.2 angstrom or where the kernel traps, and its one frame is the last before.
function walk(m) {
  const { X, d } = lay(m, 3), chunk = Math.round(0.05 / L.bankRecord(d, 3).dt), frames = [], reads = [];
  taken(m, X.k_column(...COLUMN, C.ice(m)) === 1, 'k_column');
  const n = X.m_n(), side = X.m_side();
  const word = (_, i) => d.getFloat64(S.R5 + (8 * i), true);
  const places = () => ({ side, r: Float64Array.from({ length: 9 * n }, word) });
  let ps = 0.0, least = Infinity, fell = null, last = places();
  const go = (kelvin, time) => {
    X.m_set_bath(1, kelvin, TAU); X.k_hold(1);
    for (let q = Math.round(time / 0.05); q > 0 && !fell; q--) {
      let e = NaN;
      try { X.k_steps(chunk); e = X.m_e_pot() / n; } catch { /* a trap leaves e as it is */ }
      const now = places(), low = Math.min(...pairsIn(now, 3.0).map((p) => p.d));
      ps += 0.05; least = Math.min(least, low);
      if (e > -65.0 && low >= 2.2) { last = now; continue; }
      fell = `at ${ps.toFixed(2)} ps: ${e.toFixed(1)} kJ/mol a molecule, two oxygens ${low.toFixed(2)} angstrom `
        + 'apart';
    }
    X.k_hold(0);
  };
  go(HOT, WARMED); go(COLD, WARMED);
  for (let q = 0; q < FRAMES && !fell; q++) {
    go(COLD, 1.0);
    if (!fell) { frames.push(last); reads.push([X.m_e_pot() / n, X.m_temp()]); }
  }
  const [e, kelvin] = [0, 1].map((k) => mean(reads.map((x) => x[k])));
  return { frames: fell ? [last] : frames, fell, n, ps, least, e, kelvin };
}
// The picks are read by the law and by law 2, solved, and added to the map as rows of a kind, and the fit is made
// again. Both laws' energies of a pair take the field without its cut.
async function grow(run, picks, kind, say) {
  const { m, map } = run, { E, L: A } = unitsOf(m), energy = bare(m), older = second(m), before = fitLine(m);
  const y = beside(m, picks.map(({ c }) => ({ c, e: 0.0 })), (i) => m.X.y_pair(i)), got = await solve(picks, run);
  say(`  ${got.say}`);
  say('  the law\'s energy, the field without its cut, less the exact one:');
  const all = picks.map(({ c }, i) => ({ k: kind, e: got.e[i], c, law: (energy(c) + y[i]) * E,
    two: (energy(c) + older(c)) * E }));
  const rows = all.filter((p) => p.e !== undefined).map((p) => ({ ...p, r: apart(p.c, 0, 3) * A }));
  L.need(rows.length, 'no pair is solved, and the map stays as it was');
  const miss = readShells(rows.map((p) => ({ ...p, exact: p.e * E })), say);
  map.rows = [...map.rows, ...rows.map(({ k, e, c }) => ({ k, e, c }))];
  map.by = `${map.by}; the last ${rows.length} by ${got.by}`;
  return { ...miss, n: rows.length, before };
}
// the fit on the map as it now stands, and the map's file
function grown(run, before, say) {
  const { map } = run, file = join(run.dir, 'pairs.json');
  run.m = open(run.mod, map);
  say(`  the fit before: ${before}`);
  say(`  the fit now: ${fitLine(run.m)}`);
  writeMap(file, map);
  say(`  the map is in ${basename(file)}, for the example map5y with --pairs and --source ${map.source}`);
}
async function readWalk(run, say) {
  const w = walk(run.m), draw = draws(run.seed), bags = SHELLS.slice(1).map(() => []), under = SHELLS.at(-1);
  say(`one round: k_column(${COLUMN}), ${w.n} molecules under law 3, ${WARMED} ps at ${HOT} K and ${WARMED} ps at `
    + `${COLD} K in a bath of ${TAU} ps, then ${FRAMES} frames a picosecond apart`);
  if (w.fell) say(`  the walk falls ${w.fell}; the pairs are the frame's before it, the nearest first in shell 1`);
  else {
    say(`  the walk stands ${w.ps.toFixed(0)} ps: ${w.e.toFixed(2)} kJ/mol a molecule at ${w.kelvin.toFixed(0)} K in `
      + `the frames' mean, no two oxygens under ${w.least.toFixed(2)} angstrom`);
  }
  for (const f of w.frames) for (const p of pairsIn(f, under)) bags[shellOf(p.d)].push(p);
  const all = sum(bags.map((b) => b.length));
  if (w.fell) bags[0].sort((a, b) => a.d - b.d);
  const take = (b, s) => b.splice(w.fell && s === 0 ? 0 : Math.floor(draw.u() * b.length), 1)[0];
  const picks = bags.flatMap((b, s) => Array.from({ length: Math.min(run.each, b.length) }, () => take(b, s)));
  say(`  ${picks.length} of the frames' ${all} pairs under ${under} angstrom, ${run.each} a shell, seed ${run.seed}`);
  const unit = unitsOf(run.m).L, places = picks.map((p) => ({ c: sitesOf(p, unit) }));
  const got = await grow(run, places, w.fell ? FELL : VISITED, say);
  say(`  FY4: the law stood within ${got.rms.toFixed(3)} kJ/mol rms of the ${got.n} pairs before it saw them, the `
    + `largest miss ${got.largest.toFixed(2)}; the bar is 0.61, a quarter of kT; ${got.two}`);
  grown(run, got.before, say);
}

// ---- the pairs of most doubt --------------------------------------------------------------------------------------
// A placement stands at the lower of its two energies, the field and the walls' and the law's, until it is solved:
// that gives its weight. The one of most doubt joins the rows of the fit, and the doubt of the others is read again.
const PLACED = 6000, FROM = 2.25, TO = 5.85, UNDER = 120.0;
async function readDoubt(run, say) {
  const { m, map, count } = run, { E, L: A } = unitsOf(m), energy = bare(m), draw = draws(run.seed), s = shape(m);
  const all = [], picks = [], room = S.YROWS - map.rows.length;
  L.need(count > 0 && count < room, `--doubt takes 1 to ${room - 1} pairs`);
  while (all.length < PLACED) {
    const c = placed(draw, s, (FROM + ((TO - FROM) * draw.u())) / A), e = energy(c);
    if (e * E < UNDER) all.push({ c, e });
  }
  beside(m, all, (i) => m.X.y_pair(i)).forEach((y, i) => { all[i].e += Math.min(0.0, y); });
  for (let n = map.rows.length; picks.length < count; n++) {
    const doubt = beside(m, all, (i) => m.X.y_doubt(i)), at = doubt.indexOf(Math.max(...doubt));
    picks.push({ ...all.splice(at, 1)[0], doubt: doubt[at] });
    layRow(m, n, picks.at(-1));
    m.d.setInt32(S.YMAP5, n + 1, true);
    fitted(m);
  }
  run.m = open(run.mod, map);
  say(`the ${count} pairs of most doubt, one by one, among ${PLACED} placements, seed ${run.seed}, the oxygens `
    + `${FROM} to ${TO} angstrom apart, the field and the walls under ${UNDER} kJ/mol`);
  const [first, last] = [picks[0], picks.at(-1)].map((p) => p.doubt.toExponential(2));
  say(`  y_doubt of the first ${first}, of the last ${last}`);
  const got = await grow(run, picks, DOUBTED, say);
  say(`  the law stood within ${got.rms.toFixed(3)} kJ/mol rms of the ${got.n} pairs before it saw them, the largest `
    + `miss ${got.largest.toFixed(2)}; ${got.two}`);
  grown(run, got.before, say);
}

// ---- the map solved again -----------------------------------------------------------------------------------------
async function readAgain(run, say) {
  const { map } = run, { E } = unitsOf(run.m), before = fitLine(run.m), got = await solve(map.rows, run);
  say(`the ${map.rows.length} pairs of the map again: ${got.say}`);
  L.need(got.e.every((e) => e !== undefined), 'a pair is refused, and the map stays as it was');
  const off = map.rows.map((p, i) => (got.e[i] - p.e) * E);
  byKind(map.rows, say, (on) => `${largest(on.map((i) => off[i])).toExponential(1)} kJ/mol off the map's at most`);
  Object.assign(map, { rows: map.rows.map((p, i) => ({ ...p, e: got.e[i] })), source: 1, by: got.by });
  grown(run, before, say);
}

// ---- the drift ----------------------------------------------------------------------------------------------------
// one walk of FY3: a bath at 300 K, 5 ps and one more for each walk before it, so that no two are alike; then ps
// free; the least-squares slope of m_energy - m_work a molecule
const BATHED = 5.0, EVERY = 0.05;
function arm(mod, k, ps, w) {
  const m = start(mod, k), { X } = m, { dt } = L.bankRecord(m.d, k), chunk = Math.round(EVERY / dt), pts = [];
  taken(m, X.k_column(...COLUMN, C.ice(m)) === 1, 'k_column');
  X.m_set_bath(1, COLD, TAU); X.k_hold(1);
  X.k_steps(Math.round((BATHED + w) / dt));
  X.k_hold(0); X.m_set_bath(0, COLD, TAU);
  const n = X.m_n();
  for (let i = 1; i <= Math.round(ps / EVERY); i++) {
    X.m_advance(chunk);
    pts.push([i * EVERY, (X.m_energy() - X.m_work()) / n, X.m_temp()]);
  }
  const [t, e, temp] = [0, 1, 2].map((q) => mean(pts.map((p) => p[q])));
  const slope = sum(pts.map((p) => (p[0] - t) * (p[1] - e))) / sum(pts.map((p) => (p[0] - t) ** 2));
  return { k, dt, n, slope, temp };
}
async function readDrift({ wasm, ps, walks, workers }, say) {
  L.need(walks > 1, '--walks takes 2 or more: the error is the spread of the walks');
  const one = ([k, w]) => new Promise((done, bad) => {
    const ended = (x, out, e2) => (x ? bad(e2) : done(JSON.parse(out)));
    execFile(process.execPath, [me, wasm, '--arm', `${k},${ps},${w}`], ended);
  });
  say(`the energy's drift: k_column(${COLUMN}), ${BATHED} to ${BATHED + walks - 1} ps at ${COLD} K in a bath of `
    + `${TAU} ps, then ${ps} ps free, ${walks} walks a law; the least-squares slope of m_energy - m_work`);
  const jobs = [3, 0].flatMap((k) => Array.from({ length: walks }, (_, w) => [k, w])), got = [];
  let next = 0;
  const worker = async () => { while (next < jobs.length) { const i = next++; got[i] = await one(jobs[i]); } };
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, worker));
  const size = [0, 3].map((k) => {
    const r = got.filter((g) => g.k === k), each = r.map((x) => x.slope), slope = mean(each);
    const error = Math.sqrt(sum(each.map((x) => (x - slope) ** 2)) / (walks - 1) / walks);
    say(`  law ${k}, a step of ${(r[0].dt * 1000).toFixed(3)} fs: ${slope.toExponential(2)} +- `
      + `${error.toExponential(1)} kJ/mol a molecule a ps, the walks' mean and its error; ${r[0].n} molecules at `
      + `${mean(r.map((x) => x.temp)).toFixed(0)} K in the mean`);
    say(`    the walks: ${each.map((x) => x.toExponential(1)).join(' ')}`);
    // a slope inside its own error of 0 is no measure: the larger of the two stands for it
    return Math.max(Math.abs(slope), error);
  });
  say(`  FY3: law 3's slope is ${(size[1] / size[0]).toFixed(2)} of law 0's, each the larger of its size and its `
    + 'error; the bar is 1');
}

// ---- the cost -----------------------------------------------------------------------------------------------------
// the medians of five processes of step_time5y.mjs, one after another, by the words of its line
export function costs(wasm) {
  const read = Array.from({ length: 5 }, () => {
    const l = spawnSync(process.execPath, [join(here, 'step_time5y.mjs'), wasm], { encoding: 'utf8' });
    L.need(l.status === 0, `step_time5y.mjs: ${String(l.stderr).trim().split('\n').pop()}`);
    return Object.fromEntries([...l.stdout.matchAll(/ (\w+)=([0-9.]+)/g)].map((x) => [x[1], Number(x[2])]));
  });
  return Object.fromEntries(Object.keys(read[0]).map((k) => [k, median(read.map((r) => r[k]))]));
}
export const costLine = (c) => `a step of 1,200 molecules under law 3 ${c.law3_ms.toFixed(1)} ms, `
  + `${c.term_ms.toFixed(1)} of them the contact's function, `
  + `${c.law3_over_law2.toFixed(2)} of law 2's ${c.law2_ms.toFixed(1)} ms; law 2's ${c.law2_over_older.toFixed(2)} `
  + `of the crossing module's ${c.older2_ms.toFixed(1)} ms; y_fit ${c.fit_ms.toFixed(0)} ms; the medians of five `
  + 'processes';

// ---- the program --------------------------------------------------------------------------------------------------
async function main(args) {
  const VALUED = ['--pair', '--map', '--out', '--each', '--seed', '--workers', '--ps', '--walks',
    '--doubt', '--arm'];
  const after = (f, or) => (args.includes(f) ? args[args.indexOf(f) + 1] : or);
  const number = (f, or) => Number(after(f, or));
  const wasm = resolve(args.find((a, i) => a.endsWith('.wasm') && !VALUED.includes(args[i - 1]))
    ?? join(here, 'kernel_s5y.wasm')), mod = new WebAssembly.Module(readFileSync(wasm));
  if (args.includes('--arm')) {
    console.log(JSON.stringify(arm(mod, ...after('--arm').split(',').map(Number))));
    return;
  }
  const PARTS = { fit: readFit, walk: readWalk, doubt: readDoubt, again: readAgain, drift: readDrift,
    step: (run, say) => say(costLine(costs(run.wasm))) };
  const named = Object.keys(PARTS).filter((p) => args.includes(`--${p}`));
  const parts = named.length ? named : ['fit', 'walk'];
  const some = (...names) => parts.some((p) => names.includes(p));
  const run = { wasm, mod, dir: resolve(after('--out', join(here, 's5y_runs', 'out'))),
    pair: resolve(after('--pair', join(here, 'kernel_s4p.wasm'))), each: number('--each', 12),
    seed: number('--seed', 14), workers: number('--workers', Math.min(4, availableParallelism())),
    ps: number('--ps', 40), walks: number('--walks', 8), count: number('--doubt', 0) };
  if (some('walk', 'doubt', 'again')) {
    L.need(existsSync(run.pair), `${run.pair} is absent: --pair names the module that solves a pair, briefs/PAIR.md`);
  }
  if (some('fit', 'walk', 'doubt', 'again')) {
    const file = after('--map', null), map = file && readMap(file);
    run.m = open(mod, map);
    const rows = Array.from({ length: laidRows(run.m) }, (_, i) => rowOf(run.m, i));
    run.map = { rows, source: run.m.d.getInt32(S.YMAP5 + 4, true), by: `the first ${rows.length} as `
      + `${file ? basename(file) : `the map of ${basename(wasm)}`} holds them` };
  }
  mkdirSync(run.dir, { recursive: true });
  for (const p of parts) {
    const out = [];
    await PARTS[p](run, (s) => { out.push(s); console.log(s); });
    writeFileSync(join(run.dir, `${p}.txt`), `${out.join('\n')}\n`);
  }
}
if (process.argv[1] === me && process.argv[2] === '--worker') {
  const { exports: X } = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(process.argv[3])), {});
  process.on('message', ({ i, c }) => {
    const t0 = performance.now(), got = solvePair(X, c);
    process.send({ i, got, ms: performance.now() - t0 });
  });
} else if (process.argv[1] === me) {
  main(process.argv.slice(2)).catch((e) => { console.log(`grow5y: ${e.message ?? e}`); process.exit(1); });
}
