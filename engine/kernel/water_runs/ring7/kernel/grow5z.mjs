// The loop that grows what a third water adds (briefs/THIRD.md, B9), its slab, its drift and its ice, and the words
// that it shares with gate5z.mjs and step_time5z.mjs.
// usage: node grow5z.mjs [kernel_s5z.wasm] [--fit] [--first] [--round] [--again] [--slab] [--look] [--drift] [--ice]
//          [--step]
//          [--triple kernel_s4t.wasm] [--map file] [--keep] [--seed n] [--workers n] [--out dir]
//          [--kelvin n] [--count n] [--ps n] [--hot n] [--every n] [--walks n]
//   with no part named it reads the fit and goes one round
//   --fit    what z_fit forms: its rate and ridge, its errors at the triples and on each left out, by where the
//            triples come from and over the grid, and the time it takes
//   --first  the first map: 300 triples of law 3's liquid at 280 K and 60 of its ice at 200 K, each solved, and how
//            far one water bends, by t_bend; it stands in the place of the map
//   --round  one round: the fit; 600 molecules under law 4, 10 ps at 500 K and 10 at 300 K; 60 triples of ten frames
//            a picosecond apart, 30 with the longer arm under 3.0 angstrom, 15 to 3.4 and 15 to 4.6; each solved; the
//            term's miss on them before they join (FZ3); the rows added to the map and the fit made again. A walk
//            that falls into a hole ends there, and its triples are the last frame's before the fall, of twenty draws
//            each the one of most doubt; they join the map, and FZ3 is not read. The round's triples alone go to
//            <dir>/walk5z.json: gate5z.mjs reads its Z7 on those of the last round, which no map holds
//   --again  every triple of the map solved again, beside the third that the map holds
//   --slab   FZ4: two slabs side by side, one under law 3 and one under law 4, --count molecules, 1,200 where none is
//            named, --hot ps at 500 K, 4 where none is named, then --ps at --kelvin, 200 at 300 where none is named;
//            every --every ps, 10 where none is named, the middle half's density, the energies of the pairs and of
//            the third, the temperature, and the energy's drift from the first step on
//   --look   the liquid over temperature: 600 molecules under law 4, 4 ps at 500 K, then each of seven temperatures:
//            10 ps, and 20 ps read; the middle half's density, the energy, and the steam's density beside it
//   --drift  FZ2: the slope of the energy a molecule under laws 0, 3 and 4, each at its record's step, over --ps
//            free, 40 where none is named, in --walks walks a law, 8 where none is named; a walk is a process
//   --ice    FZ5: the ice of law 4 brought to 1 K at nine sides or more, its energy inside and its density at the
//            least, and the column of that side at 240 K for --ps, 60 where none is named; at rest and at 240 K the
//            share of the middle half that holds its places as laid
//   --step   FZ1: the line of step_time5z.mjs
//   --triple the module that solves a triple, kernel_s4t.wasm beside this file where none is named
//   --map    starts from a file of triples, map5z.json beside this file where none is named
//   --out    the folder, s5z_runs/out where none is named. A part is written to <dir>/<part>.txt and the grown map to
//            <dir>/map5z.json, in the form that examples/map5z.rs reads. --keep writes it over the file that the map
//            came from too. Each solved triple goes to <dir>/solved.jsonl at once, and a run that meets it there does
//            not solve it again
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFile, fork } from 'node:child_process';
import { createHash } from 'node:crypto';
import { availableParallelism } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as G5 from './grow5y.mjs';
import * as L from './law5l.mjs';
import * as S from './scripts5z.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);

// ---- an instance --------------------------------------------------------------------------------------------------
export const THIRD_OFF = 256;   // the bit of z_law's mask that leaves the third water's term out
// the call is taken, or the program stops with the codes of the five that refuse
export function taken(m, ret, what) {
  const codes = ['z', 'y', 'x', 'l', 'k'].map((t) => `${t}_why ${m.X[`${t}_why`]?.() ?? 'none'}`);
  L.need(ret, `${what} refused, ${codes.join(', ')}`);
}
export const laidRows = (m) => m.d.getInt32(S.ZMAP5, true);
// the fit of the map's laid rows, or of its first n
export function fitted(m, n = laidRows(m)) {
  taken(m, m.X.z_fit(n, C.hashAt(m, S.ZMAP5, S.ZHEAD + (S.ZROWS_BYTES * n))) === 0, `z_fit(${n})`);
  return m;
}
export function lay(m, k, off = 0) {
  m.X.m_boot();
  taken(m, m.X.z_law(k, off, C.hashAt(m, S.REC(k), S.REC_BYTES)) === 0, `z_law(${k}, ${off})`);
  return m;
}
// a new instance at its boot with the fits that law k reads, and nothing in the scene
function opened(mod, k, map = null) {
  const m = S.fresh(mod);
  m.X.m_boot(); m.X.k_reset();
  if (k >= 2) C.fitted(m);
  if (k >= 3) G5.fitted(m);
  if (k >= 4) { if (map) layMap(m, map); fitted(m); }
  return m;
}
export const start = (mod, k, off = 0, map = null) => lay(opened(mod, k, map), k, off);
export const unitsOf = (m) => L.bankRecord(m.d, 3);   // E, kJ/mol a hartree, and L, angstrom a bohr

// ---- waters of the host's own -------------------------------------------------------------------------------------
// A scene of a few waters at rest in a box of 64 angstrom under the law that stands: S5's slab is a head and rows of
// 15 numbers, and the host writes its own there. A water is nine coordinates, O, H, H, in angstrom.
export function layWaters(m, waters) {
  const { d, u8, X } = m;
  u8.fill(0, S.SCENE1, S.SCENE1 + S.SCENE_BYTES);
  [64.0, -32.0, 32.0].forEach((x, i) => d.setFloat64(S.SCENE1 + (8 * i), x, true));
  d.setInt32(S.SCENE1 + 24, waters.length, true);
  waters.forEach((w, i) => w.forEach((x, q) => d.setFloat64(S.SCENE1 + 32 + (120 * i) + (8 * q), x, true)));
  taken(m, X.m_init(1, C.hashAt(m, S.SCENE1, S.SCENE_BYTES)) === 1, 'm_init(1)');
}
// the places that stand, n molecules' nine coordinates, angstrom
export const placesOf = (m) => new Float64Array(m.u8.slice(S.R5, S.R5 + (72 * m.X.m_n())).buffer);
// a water of the law's own shape from three sites: the oxygen's place, the bisector and the line of the hydrogens
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]), less = (a, b) => a.map((x, i) => x - b[i]);
const unit = (a) => { const l = Math.sqrt(dot(a, a)); return a.map((x) => x / l); };
export function rebuilt({ x, z }, o, h1, h2) {
  const [a, b] = [unit(less(h1, o)), unit(less(h2, o))], up = unit(a.map((v, i) => v + b[i]));
  const flat = less(h1, h2), on = dot(flat, up), over = unit(flat.map((v, i) => v - (on * up[i])));
  return [o, ...[1.0, -1.0].map((s) => o.map((v, i) => v + ((s * x) * over[i]) + (z * up[i])))].flat();
}

// ---- the map ------------------------------------------------------------------------------------------------------
export const LIQUID = 'law 3\'s liquid at 280 K', ICE = 'law 3\'s ice at 200 K', VISITED = 'law 4\'s walk at 300 K';
export const FELL = 'before a fall';
// a row: the third in hartree, the place of its kind among the names, its 27 coordinates in bohr
export function rowOf(m, i) {
  const v = Array.from({ length: 29 }, (_, q) => m.d.getFloat64(S.ZROW(i) + (8 * q), true));
  return { k: v[28], e: v[27], c: v.slice(0, 27) };
}
export function layRow(m, i, { k = 0, e = 0.0, c }) {
  [...c, e, k].forEach((x, q) => m.d.setFloat64(S.ZROW(i) + (8 * q), x, true));
}
// the map's bytes: the charge of its head is the module's own and stays
function layMap(m, { rows, source, alpha }) {
  L.need(rows.length <= S.ZROWS, `${rows.length} triples, and the map has room for ${S.ZROWS}`);
  m.d.setInt32(S.ZMAP5, rows.length, true);
  m.d.setInt32(S.ZMAP5 + 4, source, true);
  alpha.forEach((a, i) => m.d.setFloat64(S.ZMAP5 + 16 + (8 * i), a, true));
  rows.forEach((p, i) => layRow(m, i, p));
}
export function readMap(file) {
  const j = JSON.parse(readFileSync(file, 'utf8')), real = (x) => (typeof x === 'string' ? L.fromBits(x) : x);
  const rows = j.rows.map(([e, k, ...c]) => ({ k, e: real(e), c: c.map(real) }));
  return { rows, names: Object.keys(j.counts), source: j.source, alpha: j.alpha.map(real), by: j.solved_by };
}
function writeMap(file, { rows, names, source, alpha, by }) {
  const what = 'triples of waters solved in the declared basis STO-3G: what the three hold past their pairs, '
    + 'hartree, where the triple came from, and 27 coordinates in bohr, O, H, H of each molecule';
  const counts = Object.fromEntries(names.map((n, k) => [n, rows.filter((p) => p.k === k).length]));
  const lines = rows.map(({ k, e, c }) => JSON.stringify([e, k, ...c])).join(',\n');
  writeFileSync(file, `{"what":${JSON.stringify(what)},"solved_by":${JSON.stringify(by)},"source":${source},\n`
    + `"alpha":${JSON.stringify(alpha)},\n"pairs":"none",\n"counts":${JSON.stringify(counts)},\n`
    + `"rows":[\n${lines}\n]}\n`);
}
// a reading of each triple of a list, laid past the fit's rows as many at a time as the map has room for
export function beside(m, list, read) {
  const n = laidRows(m), room = S.ZROWS - n;
  L.need(room > 0, `the map holds ${n} rows and has no room`);
  return list.map((_, i) => {
    if (i % room === 0) list.slice(i, i + room).forEach((p, j) => layRow(m, n + j, p));
    return read(n + (i % room));
  });
}

// ---- the triples of a frame ---------------------------------------------------------------------------------------
// One triple: a centre, a neighbour k whose oxygen stands from lo to hi angstrom of the centre's, the longer arm, and
// a neighbour j no farther than k. Its 27 coordinates in bohr from the centre's oxygen, each water in the law's own
// shape s, and the longer arm in angstrom.
export function tripleOf({ r, side }, lo, hi, draw, s, A) {
  const n = r.length / 9, one = (v) => v[Math.floor(draw.u() * v.length)];
  for (let tries = 0; tries < 100000; tries++) {
    const i = Math.floor(draw.u() * n), all = [];
    for (let q = 0; q < n; q++) if (q !== i) {
      const d = [0, 1, 2].map((x) => r[(9 * q) + x] - r[(9 * i) + x]);
      const by = [-side * Math.round(d[0] / side), -side * Math.round(d[1] / side), 0.0];
      const at = d.map((x, a) => x + by[a]), R = Math.sqrt(dot(at, at));
      if (R < hi) all.push({ q, by, R });
    }
    const far = all.filter((p) => p.R >= lo);
    if (!far.length) continue;
    const k = one(far), near = all.filter((p) => p.R <= k.R && p.q !== k.q);
    if (!near.length) continue;
    const water = ({ q, by }) => rebuilt(s, ...[0, 1, 2].map((a) => [0, 1, 2].map((x) => {
      return ((r[(9 * q) + (3 * a) + x] + by[x]) - r[(9 * i) + x]) / A;
    })));
    return { c: [{ q: i, by: [0.0, 0.0, 0.0] }, one(near), k].flatMap(water), R: k.R };
  }
  throw new Error(`no triple with an arm from ${lo} to ${hi} angstrom in 100,000 draws`);
}

// ---- the triples solved -------------------------------------------------------------------------------------------
// one triple by the calls of B2: its third, hartree, or the code of a refusal
function solveTriple(X, c) {
  X.t_init();
  for (let s = 0; s < 9; s++) {
    const i = s % 3, [z, a] = i ? [1, 1] : [8, 16];
    if (X.t_atom(Math.floor(s / 3), z, a, ...c.slice(3 * s, (3 * s) + 3)) !== i) return { why: X.t_why() };
  }
  return X.t_solve() === 1 ? { e: X.t_third() } : { why: X.t_why() };
}
const moduleOf = (path) => new WebAssembly.Module(readFileSync(path));
// how far one water of shape s bends along its x, y and z, cubic bohr
function bending(path, { x, z }) {
  const { exports: X } = new WebAssembly.Instance(moduleOf(path), {});
  X.t_init();
  [[8, 16, 0.0, 0.0, 0.0], [1, 1, x, 0.0, z], [1, 1, -x, 0.0, z]].forEach((a, i) => {
    L.need(X.t_atom(0, ...a) === i, `t_atom refused, code ${X.t_why()}`);
  });
  L.need(X.t_bend() === 1, `t_bend refused, code ${X.t_why()}`);
  return [0, 1, 2].map((k) => X.t_alpha(k));
}
// The third of each triple of a list, in the list's order, by processes of this file, each with a module of its own.
// A triple that the module refuses is told and has no third.
async function solve(list, { triple, workers, dir }) {
  const sha = createHash('sha256').update(readFileSync(triple)).digest('hex'), log = join(dir, 'solved.jsonl');
  const known = new Map(), name = (c) => `${sha} ${c.join()}`;
  const by = `${basename(triple)}, sha-256 ${sha.slice(0, 16)}, coupled cluster with singles and doubles`;
  const lines = existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter((l) => l.endsWith('}')) : [];
  for (const { module, c, e } of lines.map((l) => JSON.parse(l))) known.set(`${module} ${c.join()}`, e);
  const e = list.map(({ c }) => known.get(name(c))), todo = [...e.keys()].filter((i) => e[i] === undefined);
  const total = todo.length, hands = Math.min(workers, total), refused = [], t0 = performance.now(), took = [];
  await Promise.all(Array.from({ length: hands }, () => new Promise((end, fail) => {
    const worker = fork(me, ['--worker', triple]);
    const hand = () => (todo.length ? worker.send({ i: todo[0], c: list[todo.shift()].c }) : worker.disconnect());
    worker.on('message', ({ i, got, ms }) => {
      took.push(ms);
      if (got.why !== undefined) refused.push(`triple ${i + 1}, code ${got.why}`);
      else appendFileSync(log, `${JSON.stringify({ module: sha, c: list[i].c, e: e[i] = got.e })}\n`);
      if (took.length % 20 === 0) console.error(`${took.length} of ${total} triples solved`);
      hand();
    });
    worker.on('exit', (code) => (code ? fail(new Error(`a process of ${triple} ended with ${code}`)) : end()));
    hand();
  })));
  const say = `${total} triples solved by ${by}, in ${((performance.now() - t0) / 1000).toFixed(1)} s by ${hands} `
    + `processes${total ? `, ${(median(took) / 1000).toFixed(3)} s a triple in the median` : ''}`
    + `${total < list.length ? `; ${list.length - total} read from ${basename(log)}` : ''}`
    + `${refused.length ? `; refused and left out: ${refused.join('; ')}` : ''}`;
  return { e, by, say };
}

// ---- readings -----------------------------------------------------------------------------------------------------
const sum = (v) => v.reduce((a, x) => a + x, 0.0), mean = (v) => sum(v) / v.length;
const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
const rms = (v) => Math.sqrt(mean(v.map((x) => x * x)));
const largest = (v) => v.reduce((a, x) => Math.max(a, Math.abs(x)), 0.0);
// the least-squares slope of the points (x, y)
function slopeOf(p) {
  const x = mean(p.map((q) => q[0])), y = mean(p.map((q) => q[1]));
  return sum(p.map((q) => (q[0] - x) * (q[1] - y))) / sum(p.map((q) => (q[0] - x) ** 2));
}
const byKind = ({ rows, names }, say, read) => names.forEach((name, k) => {
  const on = [...rows.keys()].filter((i) => rows[i].k === k);
  if (on.length) say(`    ${String(on.length).padStart(4)} ${name.padEnd(28)}${read(on)}`);
});

// ---- the fit ------------------------------------------------------------------------------------------------------
function fitLine(m) {
  const { X } = m, { E } = unitsOf(m);
  return `${X.z_const(0)} triples of ${(X.z_const(36) * E).toFixed(3)} kJ/mol rms; rate ${X.z_const(1)} a bohr, `
    + `ridge ${X.z_const(2)}; the error ${(X.z_const(4) * E).toFixed(3)} kJ/mol at the triples, `
    + `${(X.z_const(3) * E).toFixed(3)} on each left out`;
}
function readFit({ m, map }, say) {
  const { X } = m, { E, L: A } = unitsOf(m), { rows } = map, each = (f) => rows.map((_, i) => f(i));
  const ms = Array.from({ length: 6 }, () => {
    const t0 = performance.now();
    fitted(m);
    return performance.now() - t0;
  });
  say(`the fit of the third water's term, 57 numbers: ${ms[0].toFixed(1)} ms for the first call, `
    + `${median(ms.slice(1)).toFixed(1)} ms for the median of five more`);
  say(`  ${fitLine(m)}`);
  say(`  one water bends by ${map.alpha.map((a) => (a * (A ** 3)).toFixed(4)).join(', ')} cubic angstrom along its `
    + `x, y and z; past the bending the thirds are ${(X.z_const(37) * E).toFixed(3)} kJ/mol rms`);
  const left = each((i) => X.z_left(i) * E), off = each((i) => (X.z_triple(i) - rows[i].e) * E);
  say(`  by where the triples come from, solved by ${map.source ? 'the kernel' : 'the trial'}: the thirds, the error `
    + 'left out, the error at the triples, the largest left out');
  byKind(map, say, (on) => [rms(on.map((i) => rows[i].e * E)), rms(on.map((i) => left[i])),
    rms(on.map((i) => off[i])), largest(on.map((i) => left[i]))].map((x) => x.toFixed(3).padStart(8)).join(''));
  say('  the error of a triple left out over the grid, kJ/mol: a row a rate, a column a ridge');
  say(`    rate ${[1e-6, 1e-5, 1e-4, 1e-3, 1e-2].map((l) => l.toExponential(0).padStart(8)).join('')}`);
  for (let i = 0; i < 5; i++) {
    const row = [0, 1, 2, 3, 4].map((l) => Math.sqrt(X.z_const(8 + (5 * i) + l)) * E);
    say(`    ${((7 + (2 * i)) / 10).toFixed(1)}  ${row.map((x) => x.toFixed(3).padStart(8)).join('')}`);
  }
}

// ---- the first map ------------------------------------------------------------------------------------------------
const TAU = 0.05, HOT = 500.0, COLD = 300.0, HEAD = 10.0;
// a slab of nz cells at the side and the rise of its melt, and a column of ice whose cells are a hexagon's
const MELT = [29.5, 10.22], ICE_SIDE = 22.7, rise = (side) => (side * Math.sqrt(3)) / 5;
export function column(m, nz, side, up) {
  taken(m, m.X.k_column(nz, side, up, HEAD, C.ice(m)) === 1, 'k_column');
  return m;
}
const frameOf = (m) => ({ side: m.X.m_side(), r: placesOf(m) });
const steps = (m, ps) => m.X.k_steps(Math.round(ps / L.bankRecord(m.d, m.X.l_now()).dt));
function bath(m, kelvin) { m.X.m_set_bath(1, kelvin, TAU); m.X.k_hold(1); }
async function readFirst(run, say) {
  const { mod, seed } = run, m = start(mod, 3), { L: A } = unitsOf(m), s = G5.shape(m), draw = G5.draws(seed);
  const frames = (count, ps) => Array.from({ length: count }, () => { steps(m, ps); return frameOf(m); });
  column(m, 5, ...MELT); bath(m, HOT); steps(m, 4.0); bath(m, 280.0); steps(m, 5.0);
  const liquid = frames(3, 0.5);
  lay(m, 3); column(m, 2, ICE_SIDE, rise(ICE_SIDE)); bath(m, 200.0); steps(m, 4.0);
  const ice = frames(2, 0.75), list = [];
  const take = (k, from, shells) => shells.forEach(([lo, hi, n]) => {
    for (let q = 0; q < n; q++) list.push({ k, ...tripleOf(from[q % from.length], lo, hi, draw, s, A) });
  });
  take(0, liquid, [[0.1, 3.0, 110], [3.0, 3.4, 90], [3.4, 3.9, 60], [3.9, 4.6, 40]]);
  take(1, ice, [[0.1, 3.2, 50], [4.2, 4.8, 10]]);
  // a seeded order, so that no count of rows is of one kind alone
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(draw.u() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  say(`the first map: 300 triples of law 3's liquid at 280 K and 60 of its ice at 200 K, seed ${seed}`);
  const got = await solve(list, run), alpha = bending(run.triple, s);
  say(`  ${got.say}`);
  const rows = list.map(({ k, c }, i) => ({ k, c, e: got.e[i] })).filter((p) => p.e !== undefined);
  run.map = { rows, names: [LIQUID, ICE], source: 1, alpha, by: got.by };
  grown(run, null, say);
}
// the fit on the map as it now stands, and the map's file
function grown(run, before, say) {
  const { map } = run, file = join(run.dir, 'map5z.json');
  run.m = opened(run.mod, 4, map);
  if (before) say(`  the fit before: ${before}`);
  say(`  the fit now: ${fitLine(run.m)}`);
  writeMap(file, map);
  if (run.keep) writeMap(run.file, map);
  say(`  the map is in ${basename(file)}${run.keep ? `, and over ${basename(run.file)}` : ''}, `
    + 'for examples/map5z.rs');
}

// ---- a round ------------------------------------------------------------------------------------------------------
const WARMED = 10.0, FRAMES = 10, DRAWN = 20, ROUND = [[0.1, 3.0, 30], [3.0, 3.4, 15], [3.4, 4.6, 15]];
// the least distance of two oxygens of a frame, angstrom
export function nearest({ r, side }) {
  let least = Infinity;
  for (let i = 0; i < r.length; i += 9) for (let j = i + 9; j < r.length; j += 9) {
    const z = r[j + 2] - r[i + 2];
    if (z * z >= least) continue;
    let x = r[j] - r[i], y = r[j + 1] - r[i + 1];
    x -= side * Math.round(x / side); y -= side * Math.round(y / side);
    least = Math.min(least, (x * x) + (y * y) + (z * z));
  }
  return Math.sqrt(least);
}
async function readRound(run, say) {
  const { m, map, seed } = run, { X } = m, { E, L: A } = unitsOf(m), before = fitLine(m), s = G5.shape(m);
  const draw = G5.draws(seed), frames = [], reads = [];
  column(lay(m, 4), 5, ...MELT);
  const n = X.m_n();
  let least = Infinity, fell = null, last = frameOf(m), ps = 0.0;
  // the walk ends where the energy leaves its bound, two oxygens stand under 2.2 angstrom or the kernel traps
  const go = (kelvin, time) => {
    bath(m, kelvin);
    for (let q = Math.round(time / 0.05); q > 0 && !fell; q--) {
      let e = NaN;
      try { steps(m, 0.05); e = X.m_e_pot() / n; } catch { /* a trap leaves e as it is */ }
      const now = frameOf(m), low = nearest(now);
      ps += 0.05; least = Math.min(least, low);
      if (e > -65.0 && low >= 2.2) { last = now; continue; }
      fell = `at ${ps.toFixed(2)} ps: ${e.toFixed(1)} kJ/mol a molecule, two oxygens ${low.toFixed(2)} angstrom `
        + 'apart';
    }
  };
  go(HOT, WARMED); go(COLD, WARMED);
  for (let q = 0; q < FRAMES && !fell; q++) {
    go(COLD, 1.0);
    if (!fell) { frames.push(last); reads.push([X.m_e_pot() / n, X.z_energy() / n, X.m_temp()]); }
  }
  X.m_boot();
  say(`one round: ${n} molecules under law 4, ${WARMED} ps at ${HOT} K and ${WARMED} ps at ${COLD} K in a bath of `
    + `${TAU} ps, then ${FRAMES} frames a picosecond apart; seed ${seed}`);
  if (fell) {
    frames.splice(0, frames.length, last);
    say(`  the walk falls ${fell}; the triples are the last frame's before it, of ${DRAWN} draws the one of `
      + 'most doubt');
  } else {
    const [e, third, kelvin] = [0, 1, 2].map((k) => mean(reads.map((x) => x[k])));
    say(`  in the frames' mean ${e.toFixed(2)} kJ/mol a molecule, ${third.toFixed(2)} of it the third water's, at `
      + `${kelvin.toFixed(0)} K; no two oxygens under ${least.toFixed(2)} angstrom`);
  }
  const doubtful = (list) => {
    const doubt = beside(m, list, (i) => X.z_doubt(i));
    return list[doubt.reduce((b, x, i) => (x > doubt[b] ? i : b), 0)];
  };
  const picks = ROUND.flatMap(([lo, hi, count], shell) => Array.from({ length: count }, (_, q) => {
    const one = () => ({ shell, ...tripleOf(frames[q % frames.length], lo, hi, draw, s, A) });
    return fell ? doubtful(Array.from({ length: DRAWN }, one)) : one();
  }));
  const term = beside(m, picks, (i) => X.z_triple(i)), got = await solve(picks, run);
  say(`  ${got.say}`);
  const all = picks.map((p, i) => ({ ...p, e: got.e[i], off: (term[i] - got.e[i]) * E }))
    .filter((p) => p.e !== undefined);
  L.need(all.length, 'no triple is solved, and the map stays as it was');
  const line = (on) => `${on.length} triples of ${rms(on.map((p) => p.e * E)).toFixed(3)} kJ/mol rms; the term `
    + `within ${rms(on.map((p) => p.off)).toFixed(3)}, ${mean(on.map((p) => p.off)).toFixed(3)} in the mean, `
    + `the largest miss ${largest(on.map((p) => p.off)).toFixed(2)}`;
  ROUND.forEach(([lo, hi], k) => {
    const on = all.filter((p) => p.shell === k);
    if (on.length) say(`  the longer arm from ${lo} to ${hi} angstrom: ${line(on)}`);
  });
  const miss = rms(all.map((p) => p.off));
  if (fell) say(`  before it saw them the term reads ${line(all)}; FZ3 is not read on a walk that falls`);
  else say(`  FZ3: before it saw them the term reads ${line(all)}; the bar is 0.61, a quarter of kT, and it is `
    + `${miss <= 0.61 ? 'kept' : 'missed: a round runs again'}`);
  const kind = fell ? FELL : VISITED;
  if (!map.names.includes(kind)) map.names.push(kind);
  map.rows.push(...all.map(({ c, e }) => ({ k: map.names.indexOf(kind), c, e })));
  const walked = all.map(({ c, e }) => ({ k: 0, c, e }));
  writeMap(join(run.dir, 'walk5z.json'), { ...map, rows: walked, names: [kind], by: got.by });
  if (map.by !== got.by) map.by = `${map.by}; the last ${all.length} by ${got.by}`;
  grown(run, before, say);
}

// ---- the map solved again -----------------------------------------------------------------------------------------
async function readAgain(run, say) {
  const { map } = run, { E } = unitsOf(run.m), before = fitLine(run.m), got = await solve(map.rows, run);
  say(`the ${map.rows.length} triples of the map again: ${got.say}`);
  L.need(got.e.every((e) => e !== undefined), 'a triple is refused, and the map stays as it was');
  const off = map.rows.map((p, i) => (got.e[i] - p.e) * E);
  byKind(map, say, (on) => `${largest(on.map((i) => off[i])).toExponential(1)} kJ/mol off the map's at most`);
  const alpha = bending(run.triple, G5.shape(run.m));
  say(`  one water bends by ${alpha.join(', ')} cubic bohr, ${largest(alpha.map((a, i) => a - map.alpha[i]))
    .toExponential(1)} off the map's at most`);
  Object.assign(map, { rows: map.rows.map((p, i) => ({ ...p, e: got.e[i] })), alpha, source: 1, by: got.by });
  grown(run, before, say);
}

// ---- the slab -----------------------------------------------------------------------------------------------------
// the density of the middle half, g/cm3: n/2 waters of 18.015 between the quartiles of the oxygens' heights
function middle({ r, side }) {
  const n = r.length / 9, z = Float64Array.from({ length: n }, (_, i) => r[(9 * i) + 2]).sort();
  const tall = z[Math.floor((3 * n) / 4)] - z[Math.floor(n / 4)];
  return ((n / 2) * 18.015 * 1.66053907) / (side * side * tall);
}
// One slab: a process that sends a line for each part of the walk. What the bath and the hold give a molecule each
// step is taken from its energy, so the slope of what is left, from the walk's first step on, is
// the drift.
function slab(mod, map, { k, count, kelvin, ps, hot, every }, tell) {
  const m = start(mod, k, 0, map), { X } = m, { dt } = L.bankRecord(m.d, k);
  column(m, Math.round(count / 120), ...MELT);
  const n = X.m_n();
  bath(m, HOT); steps(m, hot); bath(m, kelvin);
  let kin = X.m_e_kin(), given = 0.0, step = 0;
  const own = [], part = Math.round(every / dt), often = Math.round(0.05 / dt);
  for (let q = 0; q < Math.round(ps / every); q++) {
    const at = { pairs: [], third: [], rho: [], temp: [] };
    for (let i = 1; i <= part; i++) {
      X.k_steps(1);
      const pot = X.m_e_pot(), all = X.m_energy(), after = X.m_e_kin(), held = all - given;
      step++;
      given += after - ((2.0 * (all - pot)) - kin);
      kin = after;
      if (i % often) continue;
      const third = k === 4 ? X.z_energy() : 0.0;
      at.pairs.push((pot - third) / n); at.third.push(third / n); at.temp.push(X.m_temp());
      at.rho.push(middle(frameOf(m))); own.push([step * dt, held / n]);
    }
    tell({ k, ps: (q + 1) * every, n, drift: slopeOf(own), least: nearest(frameOf(m)),
      ...Object.fromEntries(['pairs', 'third', 'rho', 'temp'].map((w) => [w, mean(at[w])])) });
  }
}
async function readSlab(run, say) {
  const { count = 1200, kelvin = COLD, ps = 200.0, hot = 4.0, every = 10.0 } = run;
  L.need(count % 120 === 0 && count >= 120 && count <= 1200, '--count takes 120 to 1,200 by 120');
  say(`two slabs side by side: ${count} molecules, ${hot} ps at ${HOT} K, then ${ps} ps at ${kelvin} K in a bath of `
    + `${TAU} ps; every ${every} ps the means over them, a line a law`);
  say('  law     ps  middle half  the pairs  the third   both       T     drift       the nearest oxygens');
  say('                  g/cm3    kJ/mol a molecule                 K   kJ/mol a ps  angstrom');
  const last = {};
  const one = (k) => new Promise((done, fail) => {
    const child = fork(me, [run.wasm, '--map', run.file, '--one-slab', [k, count, kelvin, ps, hot, every].join()]);
    child.on('message', (r) => {
      last[k] = r;
      const row = [[r.ps, 0, 5], [r.rho, 3, 11], [r.pairs, 2, 9], [r.third, 2, 9], [r.pairs + r.third, 2, 7],
        [r.temp, 1, 6]].map(([x, d, w]) => x.toFixed(d).padStart(w)).join('  ');
      say(`    ${r.k}  ${row}  ${r.drift.toExponential(1).padStart(8)}  ${r.least.toFixed(2).padStart(8)}`);
    });
    child.on('exit', (code) => (code ? fail(new Error(`the slab of law ${k} ended with ${code}`)) : done()));
  });
  await Promise.all([3, 4].map(one));
  say(`  FZ4: in the last ${every} ps the middle half holds ${last[3].rho.toFixed(3)} g/cm3 under law 3 and `
    + `${last[4].rho.toFixed(3)} under law 4; the bar is over 0.7, and level`);
}

// ---- the look over temperature ------------------------------------------------------------------------------------
// The molecules of a frame in the liquid: the largest set joined by oxygens under 3.5 angstrom, by their places.
function joined({ r, side }) {
  const n = r.length / 9, of = new Int32Array(n).fill(-1), sizes = [];
  const near = (i, j) => {
    const d = [0, 1, 2].map((c) => r[(9 * i) + c] - r[(9 * j) + c]);
    for (const c of [0, 1]) d[c] -= side * Math.round(d[c] / side);
    return dot(d, d) < 3.5 * 3.5;
  };
  for (let i = 0; i < n; i++) if (of[i] < 0) {
    const set = [i];
    of[i] = sizes.length;
    for (const a of set) for (let j = 0; j < n; j++) if (of[j] < 0 && near(a, j)) { of[j] = of[i]; set.push(j); }
    sizes.push(set.length);
  }
  const big = sizes.indexOf(Math.max(...sizes));
  return [...of.keys()].filter((i) => of[i] === big);
}
const LOOKS = [250.0, 275.0, 300.0, 325.0, 350.0, 400.0, 450.0], SETTLED = 10.0, READ = 20.0;
// One temperature. The steam is the molecules outside the liquid, over the room that the liquid's own height leaves.
function look(mod, map, kelvin) {
  const m = column(start(mod, 4, 0, map), 5, ...MELT), { X } = m, n = X.m_n(), at = [];
  const tall = (5 * MELT[1]) + (2.0 * HEAD);
  bath(m, HOT); steps(m, 4.0); bath(m, kelvin); steps(m, SETTLED);
  for (let q = 0; q < Math.round(READ / 0.1); q++) {
    steps(m, 0.1);
    const f = frameOf(m), on = joined(f), z = on.map((i) => f.r[(9 * i) + 2]).sort((a, b) => a - b);
    const r = Float64Array.from(on.flatMap((i) => [...f.r.slice(9 * i, (9 * i) + 9)]));
    const free = f.side * f.side * (tall - (z.at(-1) - z[0]));
    at.push([middle({ r, side: f.side }), X.m_e_pot() / n, X.z_energy() / n, X.m_temp(), n - on.length,
      ((n - on.length) * 18.015 * 1.66053907) / free]);
  }
  const half = (from, c) => mean(at.slice(from, from + (at.length / 2)).map((x) => x[c]));
  return { kelvin, n, means: [0, 1, 2, 3, 4, 5].map((c) => mean(at.map((x) => x[c]))),
    halves: [half(0, 0), half(at.length / 2, 0)] };
}
async function readLook(run, say) {
  say(`the liquid over temperature: 600 molecules under law 4, 4 ps at ${HOT} K, ${SETTLED} ps at each temperature `
    + `and the means of ${READ} ps more; the liquid is the largest set joined by oxygens under 3.5 angstrom`);
  say('      K  middle half  its halves     both  the third  out of it     steam');
  say('            g/cm3       g/cm3       kJ/mol a molecule  molecules     g/cm3');
  for (const { kelvin, means: [rho, e, third, , out, steam], halves } of await processes(run, '--one-look',
    LOOKS.map((k) => [k]))) {
    say(`    ${kelvin.toFixed(0)}  ${rho.toFixed(3).padStart(9)}  ${halves.map((x) => x.toFixed(3)).join(' ')}  `
      + `${e.toFixed(2).padStart(7)}  ${third.toFixed(2).padStart(7)}  ${out.toFixed(2).padStart(9)}  `
      + `${steam.toFixed(5).padStart(9)}`);
  }
}

// ---- the drift ----------------------------------------------------------------------------------------------------
// one walk of FZ2: a bath at 300 K, 5 ps and one more for each walk before it, so that no two are alike; then ps
// free; the least-squares slope of m_energy - m_work a molecule
const BATHED = 5.0, EVERY = 0.05;
function arm(mod, map, k, ps, w) {
  const m = start(mod, k, 0, map), { X } = m, { dt } = L.bankRecord(m.d, k), pts = [];
  column(m, 5, ...MELT); bath(m, COLD); steps(m, BATHED + w);
  X.k_hold(0); X.m_set_bath(0, COLD, TAU);
  const n = X.m_n();
  for (let i = 1; i <= Math.round(ps / EVERY); i++) {
    X.m_advance(Math.round(EVERY / dt));
    pts.push([i * EVERY, (X.m_energy() - X.m_work()) / n, X.m_temp()]);
  }
  return { k, dt, n, slope: slopeOf(pts), temp: mean(pts.map((p) => p[2])) };
}
// the jobs of a part, each a process of this file with its words, as many side by side as there are workers
async function processes({ wasm, workers, file }, name, jobs) {
  const got = [], one = (job) => new Promise((done, bad) => {
    execFile(process.execPath, [me, wasm, '--map', file, name, job.join()], (x, out, e2) => {
      return x ? bad(new Error(e2 || out || x.message)) : done(JSON.parse(out));
    });
  });
  let next = 0;
  const worker = async () => { while (next < jobs.length) { const i = next++; got[i] = await one(jobs[i]); } };
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, worker));
  return got;
}
async function readDrift(run, say) {
  const { ps = 40.0, walks = 8 } = run;
  L.need(walks > 1, '--walks takes 2 or more: the error is the spread of the walks');
  say(`the energy's drift: 600 molecules, ${BATHED} to ${BATHED + walks - 1} ps at ${COLD} K in a bath of ${TAU} ps, `
    + `then ${ps} ps free, ${walks} walks a law; the least-squares slope of m_energy - m_work`);
  // laws 0 and 3 keep S5y's bits, and s5y_runs/out/drift.txt has their eight walks of 40 ps: the first of each is
  // walked again, and its slope is the record's
  const file = join(here, 's5y_runs', 'out', 'drift.txt'), known = ps === 40.0 && walks === 8 && existsSync(file);
  const old = known ? readFileSync(file, 'utf8') : '';
  const jobs = [4, 3, 0].flatMap((k) => Array.from({ length: known && k < 4 ? 1 : walks }, (_, w) => [k, ps, w]));
  const got = await processes(run, '--arm', jobs), sci = (x, d) => x.toExponential(d);
  const size = [0, 3, 4].map((k) => {
    const r = got.filter((g) => g.k === k), each = r.map((x) => x.slope);
    let slope = mean(each), error = Math.sqrt(sum(each.map((x) => (x - slope) ** 2)) / (walks - 1) / walks);
    let words = each.map((x) => sci(x, 1)).join(' ');
    if (known && k < 4) {
      const line = old.match(new RegExp(`law ${k}, [^:]*: (\\S+) \\+- (\\S+) .*\\n +the walks: (.*)`));
      L.need(line && line[3].split(' ')[0] === words, `law ${k}'s first walk reads ${words}, not the record's`);
      [slope, error, words] = [Number(line[1]), Number(line[2]), `${line[3]} (S5y's record, the first walked again)`];
    }
    say(`  law ${k}, a step of ${(r[0].dt * 1000).toFixed(3)} fs: ${sci(slope, 2)} +- ${sci(error, 1)} kJ/mol a `
      + `molecule a ps, the walks' mean and its error; ${r[0].n} molecules at `
      + `${mean(r.map((x) => x.temp)).toFixed(0)} K in the mean`);
    say(`    the walks: ${words}`);
    // a slope inside its own error of 0 is no measure: the larger of the two stands for it
    return Math.max(Math.abs(slope), error);
  });
  say(`  FZ2: law 4's slope is ${(size[2] / size[0]).toFixed(2)} of law 0's, and law 3's `
    + `${(size[1] / size[0]).toFixed(2)}, each the larger of its size and its error; the bar is 1`);
}

// ---- the ice ------------------------------------------------------------------------------------------------------
// The middle half of a slab by the heights of its oxygens as it is laid, and the share of it whose oxygens stand
// within 1 angstrom of those places, the half's own fall, rise and drift taken off.
function placesHeld(m) {
  const from = frameOf(m).r, n = m.X.m_n(), at = (i) => from.slice(9 * i, (9 * i) + 3);
  const mid = [...Array(n).keys()].sort((a, b) => at(a)[2] - at(b)[2]).slice(n / 4, (3 * n) / 4);
  return () => {
    const { r } = frameOf(m), by = mid.map((i) => at(i).map((x, c) => r[(9 * i) + c] - x));
    const off = [0, 1, 2].map((c) => mean(by.map((v) => v[c])));
    return by.filter((v) => { const w = less([...v], off); return dot(w, w) < 1.0; }).length / mid.length;
  };
}
// A column of nz cells at a side, brought to rest: the energy it holds as laid and at rest, the height of a cell
// inside, from the oxygens' mean height in the first and the last cell that no end touches, and the share held.
const STILL = 1.0, REST = 6.0;
function cold(mod, map, nz, side) {
  const m = column(start(mod, 4, 0, map), nz, side, rise(side)), { X } = m, n = X.m_n(), held = placesHeld(m);
  const laid = X.m_e_pot();
  bath(m, STILL); steps(m, REST);
  const f = frameOf(m), cell = (j) => mean(Array.from({ length: 120 }, (_, i) => f.r[(9 * ((120 * j) + i)) + 2]));
  return { nz, side, n, laid, e: X.m_e_pot(), third: X.z_energy(), temp: X.m_temp(), held: held(), least: nearest(f),
    tall: (cell(nz - 2) - cell(1)) / Math.max(1, nz - 3) };
}
// the ice of a side at 240 K: every 10 ps the energy, the share of the middle half that holds its places as laid, and
// its density
function warm(mod, map, side, ps) {
  const m = column(start(mod, 4, 0, map), 5, side, rise(side)), { X } = m, n = X.m_n();
  const held = placesHeld(m), out = [];
  bath(m, 60.0); steps(m, 4.0); bath(m, 240.0);
  for (let q = 1; q <= Math.round(ps / 10.0); q++) {
    const e = [];
    for (let i = 0; i < 100; i++) { steps(m, 0.1); e.push(X.m_e_pot() / n); }
    out.push({ ps: 10 * q, e: mean(e), near: held(), rho: middle(frameOf(m)), temp: X.m_temp() });
  }
  return out;
}
// nine sides, and one more past an end while the least stands there, at most five
const SIDES = [21.2, 21.5, 21.8, 22.1, 22.4, 22.7, 23.0, 23.3, 23.6], NEXT = 0.3, MORE = 5;
async function readIce(run, say) {
  const { ps = 60.0 } = run, rows = [];
  say(`the ice under law 4: columns of 2 and of 5 cells side by side at nine sides or more, ${REST} ps in a bath at `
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
  const rho = (side, tall) => (120 * 18.015 * 1.66053907) / (side * side * tall);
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
  say(`  FZ5: the least is ${e.toFixed(2)} kJ/mol a molecule at the side ${side.toFixed(2)} angstrom, `
    + `${rho(side, tall).toFixed(3)} g/cm3${inside ? '' : ', at the end of the sides read'}`);
  const [stood] = await processes(run, '--warm', [[side, ps]]);
  say(`  the column of 5 cells at that side, 600 molecules, two free ends, at 240 K:`);
  stood.forEach((r) => say(`    ${r.ps} ps: ${r.e.toFixed(2)} kJ/mol a molecule, ${r.near.toFixed(2)} of the middle `
    + `half within 1 angstrom of its places as laid, ${r.rho.toFixed(3)} g/cm3, ${r.temp.toFixed(0)} K`));
  const last = stood.at(-1);
  say(`  it ${last.near >= 0.9 ? 'stands' : 'does not stand'}: ${last.near.toFixed(2)} after ${last.ps} ps`);
}

// ---- the program --------------------------------------------------------------------------------------------------
async function main(args) {
  const VALUED = ['--triple', '--map', '--out', '--seed', '--workers', '--kelvin', '--count', '--ps', '--hot',
    '--every', '--walks', '--arm', '--cold', '--warm', '--one-slab', '--one-look'];
  const after = (f, or) => (args.includes(f) ? args[args.indexOf(f) + 1] : or);
  const number = (f, or) => (args.includes(f) ? Number(after(f)) : or), list = (f) => after(f).split(',').map(Number);
  const wasm = resolve(args.find((a, i) => a.endsWith('.wasm') && !VALUED.includes(args[i - 1]))
    ?? join(here, 'kernel_s5z.wasm')), mod = moduleOf(wasm);
  const file = resolve(after('--map', join(here, 'map5z.json'))), map = readMap(file);
  // the processes of a part
  const print = (x) => console.log(JSON.stringify(x));
  if (args.includes('--arm')) { print(arm(mod, map, ...list('--arm'))); return; }
  if (args.includes('--cold')) { print(cold(mod, map, ...list('--cold'))); return; }
  if (args.includes('--warm')) { print(warm(mod, map, ...list('--warm'))); return; }
  if (args.includes('--one-look')) { print(look(mod, map, ...list('--one-look'))); return; }
  if (args.includes('--one-slab')) {
    const [k, count, kelvin, ps, hot, every] = list('--one-slab');
    slab(mod, map, { k, count, kelvin, ps, hot, every }, (r) => process.send(r));
    process.disconnect();
    return;
  }
  const PARTS = { first: readFirst, fit: readFit, round: readRound, again: readAgain, slab: readSlab, look: readLook,
    drift: readDrift, ice: readIce, step: async (run, say) => {
      const T = await import('./step_time5z.mjs');
      say(T.costLine(T.costs(run.wasm)));
    } };
  const named = Object.keys(PARTS).filter((p) => args.includes(`--${p}`));
  const parts = named.length ? named : ['fit', 'round'];
  const some = (...names) => parts.some((p) => names.includes(p));
  const run = { wasm, mod, file, map, keep: args.includes('--keep'),
    dir: resolve(after('--out', join(here, 's5z_runs', 'out'))),
    triple: resolve(after('--triple', join(here, 'kernel_s4t.wasm'))), seed: number('--seed', 11),
    workers: number('--workers', Math.min(4, availableParallelism())) };
  for (const f of ['kelvin', 'count', 'ps', 'hot', 'every', 'walks']) run[f] = number(`--${f}`);
  if (some('first', 'round', 'again')) {
    L.need(existsSync(run.triple), `${run.triple} is absent: --triple names the module that solves a triple, `
      + 'briefs/THIRD.md');
  }
  if (some('fit', 'round', 'again')) run.m = opened(mod, 4, map);
  mkdirSync(run.dir, { recursive: true });
  for (const p of parts) {
    const out = [];
    await PARTS[p](run, (s) => { out.push(s); console.log(s); });
    writeFileSync(join(run.dir, `${p}.txt`), `${out.join('\n')}\n`);
  }
}
if (process.argv[1] === me && process.argv[2] === '--worker') {
  const { exports: X } = new WebAssembly.Instance(moduleOf(process.argv[3]), {});
  process.on('message', ({ i, c }) => {
    const t0 = performance.now(), got = solveTriple(X, c);
    process.send({ i, got, ms: performance.now() - t0 });
  });
} else if (process.argv[1] === me) {
  main(process.argv.slice(2)).catch((e) => { console.log(`grow5z: ${e.message ?? e}`); process.exit(1); });
}
