// The gate of the fine law (briefs/FINE.md, part 5): S0 to S8.
// usage: node gate5s.mjs [kernel_s5s.wasm] [--no-cost] [--no-older] [--no-whole] [--part a|b] [--rows map5s.json]
//          [--fresh file] [--steps n]
//   the module is the first argument that is no flag
//   --no-cost leaves FS1's time unread; --no-older leaves out S0's run of S5u's and S5j's scripts under laws 3 to 6
//   --no-whole leaves the forming of the whole rows' file out of S3
//   --part a reads S0, S1, S2, S3, S4, S5 and S8 alone, --part b the walks' S6 and S7
//   --rows names the rows' file, and --fresh the fresh twins, s5s_runs/fresh.json, in the form of map5s.mjs --add
//   --steps is the steps from one whole look to the next in S6's free walk, 1; the planted faults ask for 2
//   S0 bits        the pins' records, and laws 3 to 6 on this module against S5u's own records
//   S1 slope       the force and the turning of a molecule as the slope of the energy, near, whole and weighed
//   S2 the solves  the pass on two waters and on three against the forming's own readings, the field plain
//   S3 the forming a small set against this file's own least squares, and the whole file against the record
//   S4 the wall    the least of a descent at four approaches
//   S5 fresh twins twins of the law's own walk that no fold holds
//   S6 it stands   forty beats and back, and 24 ps free on law 7's clock
//   S7 the reach   waves to 0.62
//   S8 the rest    the refusals, the exports, the memory and the regions
// Law 7 in the gate's own lines is scripts5s.mjs's; the slopes and the least squares stand here. No number of the
// module's stands in them but its record, its walls and its unit. A test runs in a guard: a trap in the module is
// that test's red, and the tests after it still run.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as G from './grow5s.mjs';
import * as G5 from './grow5y.mjs';
import * as GZ from './grow5z.mjs';
import * as K from './look5o.mjs';
import * as L from './law5l.mjs';
import * as M from './map5s.mjs';
import * as P5 from './scripts5u.mjs';
import * as S from './scripts5s.mjs';
import * as T from './step_time5s.mjs';
import * as U from './grow5u.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const take = (f) => { const i = args.indexOf(f); return i < 0 ? null : args.splice(i, 2)[1]; };
const part = take('--part'), rowsFile = resolve(take('--rows') ?? join(here, 'map5s.json'));
const freshFile = resolve(take('--fresh') ?? join(here, 's5s_runs', 'fresh.json'));
const STEPS = Number(take('--steps') ?? 1);
const wasmPath = resolve(args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s5s.wasm'));
const COST = !args.includes('--no-cost') && !part, OLDER = !args.includes('--no-older');
const WHOLE = !args.includes('--no-whole');
const ALL = { S0: 'bits', S1: 'slope', S2: 'the solves', S3: 'the forming', S4: 'the wall', S5: 'fresh twins',
  S6: 'it stands', S7: 'the reach', S8: 'the rest' };
const WALKS = ['S6', 'S7'];
const GATES = Object.keys(ALL).filter((g) => !part || WALKS.includes(g) === (part === 'b')), fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
const test = (g, body) => {
  if (!GATES.includes(g)) return;
  try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); }
};
const sci = (x, n = 1) => x.toExponential(n), sum = (v) => v.reduce((a, b) => a + b, 0.0);
const most = (v) => v.reduce((a, b) => Math.max(a, Math.abs(b)), 0.0), mean = (v) => sum(v) / v.length;
if (!existsSync(wasmPath)) { console.log(`gate5s: ${wasmPath} is absent`); process.exit(1); }
const mod = new WebAssembly.Module(readFileSync(wasmPath)), { pins } = S, { KJ } = M;
const words = (m, at, n) => new Float64Array(m.u8.slice(at, at + (8 * n)).buffer);
const lay = (m, at, v) => m.u8.set(new Uint8Array(v.buffer, v.byteOffset, v.byteLength), at);
const MPA = 1660.53906717;             // a kJ/mol an angstrom^3
const HEAVY = 18.015 * 1.66053907;     // g/cm3, a molecule an angstrom^3
const KT = 0.0083144626 * 293.0;       // kJ/mol, of a pair's weight
const OPUSH5 = 0x6340000, PUSH = 103680, V5 = 0x1EAA000;   // S5's and S5o's own places

// ---- the module's state -------------------------------------------------------------------------------------------
// The bytes that a walk stands on end where the pass's own work begins, which every pass writes again
const STATE = S.REGIONS.find(([n]) => n === 'SROOM5')[1];
const copied = (to, from) => { to.u8.set(from.u8.subarray(0, STATE)); return to; };
let mate = null;
const twin = (m) => copied(mate ??= S.fresh(mod), m);
// a module whose liquid answers nothing: no charge, no bending, no near third, no far one, no wave
const quiet = (m) => {
  for (const w of ['bendX', 'bendY', 'bendZ', 'q']) S.setWord(m, w, 0.0);
  const off = S.OFF.near | S.OFF.far | S.OFF.waves | S.OFF.own;
  for (const at of [S.WU5 + S.WORDS.off[0], S.SW5 + S.FINE.off[0]]) m.d.setInt32(at, off, true);
  return m;
};
const placesOf = (m) => words(m, S.R5, 9 * m.X.m_n());
const forcesOf = (m) => words(m, S.F5, 9 * m.X.m_n());
// the pushes of the near pairs and of the far ones at the places that stand (o_look lays them)
function partsOf(m) {
  K.need(m, m.X.o_beat(K.LOOK, 1, 1) === 0, 'o_beat');
  K.need(m, m.X.o_look() >= 0, 'o_look');
  return [0, 1].map((p) => words(m, OPUSH5 + (p * PUSH), 9 * m.X.m_n()));
}
const pot = (m) => G.passAt(m).X.m_e_pot();
// waters laid at the angstrom places of a list, each nine coordinates, in the box of 64 angstrom
function lone(m, waters) {
  GZ.layWaters(m, waters);
  lay(m, S.R5, Float64Array.from(waters.flat()));
  return m;
}
// a molecule moved by s angstrom along an axis, or turned by s about it at its oxygen, k its six ways
function moved(r, i, k, s) {
  const out = r.slice(), at = 9 * i, [a, b, c] = [k % 3, (k + 1) % 3, (k + 2) % 3];
  const [cs, sn] = [Math.cos(s), Math.sin(s)];
  for (let q = 0; q < 3; q++) {
    if (k < 3) { out[at + (3 * q) + a] += s; continue; }
    const v = [0, 1, 2].map((x) => r[at + (3 * q) + x] - r[at + x]);
    out[at + (3 * q) + b] = r[at + b] + ((cs * v[b]) - (sn * v[c]));
    out[at + (3 * q) + c] = r[at + c] + ((sn * v[b]) + (cs * v[c]));
  }
  return out;
}
// what a list of sites' forces does along that move
function along(r, f, i, k) {
  const at = 9 * i, [a, b, c] = [k % 3, (k + 1) % 3, (k + 2) % 3];
  return sum([0, 1, 2].map((q) => {
    const o = at + (3 * q);
    return k < 3 ? f[o + a] : ((r[o + b] - r[at + b]) * f[o + c]) - ((r[o + c] - r[at + c]) * f[o + b]);
  }));
}
// the slope of an energy along a move, from eight places about the point, whose miss is of the step's eighth power,
// and of its square where a contact passes an end of its switch within the step
const H = 2 ** -12;
function slopeOf(energy, r, i, k) {
  const e = (s) => energy(moved(r, i, k, s * H)) - energy(moved(r, i, k, -s * H));
  return ((((0.8 * e(1)) - (0.2 * e(2))) + ((4 / 105) * e(3))) - ((1 / 280) * e(4))) / H;
}
// the largest miss of a list of moves against the energy's slope, over the largest force
function missOf(energy, r, f, moves) {
  return Math.max(...moves.map(([i, k]) => Math.abs(along(r, f, i, k) + slopeOf(energy, r, i, k)))) / most(f);
}
// a column of 120 waters, warmed
let little = null;
function box() {
  if (!little) {
    little = G.column(G.opened(mod), 1, ...G.MELT);
    G.bathed(little, 400.0, 0.5);
  }
  return little;
}

// ---- S0: the pins -------------------------------------------------------------------------------------------------
let records = 0;
test('S0', () => {
  L.need(pins, 'pins5s.json is absent');
  want('S0', S.NAMES.join() === Object.keys(pins.scripts).join() && pins.fields.join() === S.FIELDS.join(),
    'the pins name other scripts or fields');
  for (const [n, v] of Object.entries(S.hashes(mod))) {
    want('S0', BigInt.asUintN(64, BigInt(pins.hashes[n])) === BigInt.asUintN(64, BigInt(v)),
      `the hash ${n} is ${L.hex64(v)}, the pins' ${pins.hashes[n]}`);
  }
});
for (const nm of S.NAMES) test('S0', () => {
  const { recs } = S.run(mod, nm, pins.hashes), apart = S.apart(nm, recs);
  want('S0', apart === null, apart);
  records += recs.length;
});
test('S0', () => {
  const its = S.formings(mod);
  want('S0', its.apart === null, its.apart);
  records += its.count;
  read('S0', `${its.count} answers of the forming are the pins'`);
});
if (OLDER) test('S0', () => {
  const back = S.backwards(mod);
  want('S0', back.apart === null, back.apart);
  records += back.count;
  read('S0', `${back.count} records of S5u's and S5j's own scripts, laws 3 to 6, are theirs by bits`);
});

// ---- S1: the force as the slope of the energy ---------------------------------------------------------------------
// The whole force is the slope of the module's own energy. The near look leaves no energy of the answer in memory:
// its force is the slope of this file's near energy, the field of the near clouds, the bending in it and the near
// third with the pairs' own squares. The weighed force is the near one and the beat's steps times the far one.
test('S1', () => {
  const m = box(), r = placesOf(m), n = m.X.m_n(), t = copied(S.fresh(mod), m), f = forcesOf(G.passAt(t));
  const top = most(f), at = (x) => { lay(t, S.R5, x); return pot(t); };
  const moves = Array.from({ length: 18 }, (_, k) => [((7 * k) + 3) % n, k % 6]), whole = missOf(at, r, f, moves);
  lay(t, S.R5, r);
  want('S1', whole <= 1e-9, `a molecule's force or turning is ${whole} of the largest force off the energy's slope`);
  const law = G.lawOf(m), { E, L: A } = G.unitsOf(m), side = m.X.m_side() / A, R1 = S.word(m, 'R1');
  const near = (x) => {
    const a = S.answerOf({ ...law, c9: 0.0 }, Array.from(x, (v) => v / A), { side, cloud: R1 });
    return ((a.charges + a.bend) + a.near) * E;
  };
  const [full, far] = partsOf(t), none = partsOf(quiet(twin(t)))[0], own = full.map((x, i) => x - none[i]);
  const off = missOf(near, r, own, moves.slice(0, 6));
  want('S1', off <= 1e-9, `the near answer's force is ${off} of its largest off this file's near energy's slope`);
  let weighed = most(f.map((x, i) => (full[i] + far[i]) - x)) / top;
  for (const beat of [2, 8]) {
    K.need(t, t.X.o_beat(0.00125, beat, 1) === 0, 'o_beat');
    weighed = Math.max(weighed, most(forcesOf(t).map((x, i) => (full[i] + (beat * far[i])) - x)) / (beat * top));
    want('S1', Math.abs(t.X.m_e_pot() - pot(twin(m))) <= 1e-9 * top, 'the potential of a weighed look is not the '
      + 'whole\'s');
  }
  want('S1', weighed <= 1e-9, `a weighed force is ${weighed} of the largest off its two parts`);
  // three waters whose charges stand inside each other's small clouds
  const { x, z } = G.shapeOf(law.head), s = { x: x * A, z: z * A }, draw = G5.draws(5);
  const close = [[0.0, 0.0, 0.0], [1.7, 0.4, 0.2], [0.3, 1.5, 1.0]].map((o) => {
    return G5.pairOf(s, draw.unit(4), o).slice(9);
  });
  const l = lone(G.opened(mod), close), r3 = placesOf(l), ways = Array.from({ length: 18 }, (_, k) => k);
  const f3 = forcesOf(G.passAt(l)), tight = missOf((v) => { lay(l, S.R5, v); return pot(l); }, r3, f3,
    ways.map((k) => [Math.floor(k / 6), k % 6]));
  want('S1', tight <= 1e-9,
    `three waters inside each other's clouds: a force is ${tight} of the largest off the slope`);
  // the whole answer with no wave against this file's own lines, part by part
  const o = twin(m);
  S.setWord(o, 'kmax', 0.0);
  G.passAt(o);
  const mine = S.answerOf(law, Array.from(r, (v) => v / A), { side, cloud: S.word(m, 'RC') });
  const parts = ['near', 'bend', 'far', 'charges'], apart = parts.map((w) => Math.abs(mine[w] - S.word(o, w))
    / Math.abs(mine[w]));
  want('S1', Math.max(...apart) <= 1e-9, `the near third, the bending, the far third and the charges are ${apart} of `
    + 'their sizes off this file\'s own');
  read('S1', `120 waters, the largest force ${top.toFixed(0)} kJ/mol an angstrom: ${moves.length} forces and `
    + `turnings are the whole energy's slope within ${sci(whole)} of it, the near ones this file's near energy's `
    + `within ${sci(off)}, a beat of 2 and of 8 weighs the two within ${sci(weighed)}; three waters inside each `
    + `other's clouds within ${sci(tight)}; the four parts of the energy are this file's own within `
    + `${sci(Math.max(...apart))}`);
});

// ---- S2: the solves -----------------------------------------------------------------------------------------------
// the longest line from an atom of one water to an atom of another
const longest = (c) => {
  const at = Array.from({ length: c.length / 3 }, (_, i) => c.slice(3 * i, 3 * (i + 1))), of = (i) =>
    Math.floor(i / 3);
  return Math.max(...at.flatMap((a, i) => at.filter((_, j) => of(j) > of(i)).map((b) => (
    Math.hypot(...a.map((x, k) => x - b[k]))))));
};
const some = (list, n) => { const step = Math.ceil(list.length / n); return list.filter((_, i) => i % step === 0); };
test('S2', () => {
  // no far third and no wave, and clouds so wide that the field is plain. The pass takes the walls off from 12 to 14
  // bohr, and a row has them whole: the rows are those of law 6's own maps with every line under 12
  const m = G.lay(G.opened(mod), 7, S.OFF.waves), { E, L: A } = G.unitsOf(m), law = G.lawOf(m);
  for (const w of ['RC', 'R1']) S.setWord(m, w, 1e6);
  S.setWord(m, 'c9', 0.0);
  const kept = m.u8.slice(0, STATE), waters = (c) => Array.from({ length: c.length / 9 }, (_, i) => (
    c.slice(9 * i, 9 * (i + 1)).map((x, k) => (x - c[k % 3]) * A)));
  const energy = (w) => { m.u8.set(kept); const e = pot(lone(m, w)); return e - m.X.j_sheet(); };
  const all = { pairs: S.rowsOf(m, 'pairs'), thirds: S.rowsOf(m, 'thirds') }, off = [0.0, 0.0, 0.0, 0.0];
  const [two, three] = [['pairs', 60], ['thirds', 40]].map(([w, n]) => some(all[w].filter((p) => longest(p.c) < 12.0),
    n)), far = some(all.pairs, 120), wide = some(all.thirds, 80);
  const lines = [G.pairsBy, G.thirdsBy].map((by, i) => by(m, [two, three][i]));
  const rows = [G.pairsBy, G.thirdsBy].map((by, i) => by(m, [far, wide][i]));
  two.forEach((p, i) => { off[0] = Math.max(off[0], Math.abs(energy(waters(p.c)) - (lines[0][i] * E))); });
  // a row's reading in this file's own lines, at every distance
  far.forEach((p, i) => { off[1] = Math.max(off[1], Math.abs(rows[0][i] - S.pairOf(law, p.c)) * E); });
  three.forEach((p, i) => {
    const w = waters(p.c);
    const third = energy(w) - sum([[0, 1], [0, 2], [1, 2]].map(([a, b]) => energy([w[a], w[b]])));
    off[2] = Math.max(off[2], Math.abs(third - (lines[1][i] * E)));
  });
  wide.forEach((p, i) => {
    const t = S.partsOf(law, p.c);
    off[3] = Math.max(off[3], Math.abs((t.near + t.bend) - rows[1][i]) * E);
  });
  want('S2', two.length >= 40 && off[0] <= 1e-9,
    `the pass on ${two.length} pairs is ${off[0]} kJ/mol off the forming's `
    + 'own reading of a pair');
  want('S2', off[1] <= 1e-9, `the forming's reading of ${far.length} pairs is ${off[1]} kJ/mol off this file's`);
  want('S2', three.length >= 30 && off[2] <= 1e-9, `the pass on ${three.length} triples is ${off[2]} kJ/mol off the `
    + 'forming\'s own reading of the third');
  want('S2', off[3] <= 1e-9, `the forming's reading of ${wide.length} thirds is ${off[3]} kJ/mol off this file's`);
  read('S2', `the field plain: the pass on ${two.length} pairs is the forming's reading within ${sci(off[0])} `
    + `kJ/mol, on ${three.length} triples within ${sci(off[2])}; this file's own lines, ${far.length} pairs and `
    + `${wide.length} triples, within ${sci(off[1])} and ${sci(off[3])}`);
});

// ---- S3: the forming ----------------------------------------------------------------------------------------------
// The gate's own least squares (B10) over a list of rows { z, y, b, s, flag, c, ln, draw, v6, far }: the columns, the
// line without the pull, a row's factor and shell. The sums stand over the lines and not over the columns: with fewer
// lines than numbers that is the shorter square, and it is another arithmetic than the kernel's.
function factored(Q, n) {   // the lower root of a square, in its place, or null
  for (let j = 0; j < n; j++) {
    let d = Q[(n * j) + j];
    for (let k = 0; k < j; k++) d -= Q[(n * j) + k] * Q[(n * j) + k];
    if (!(d > 0.0)) return null;
    d = Math.sqrt(d);
    Q[(n * j) + j] = d;
    for (let i = j + 1; i < n; i++) {
      let s = Q[(n * i) + j];
      for (let k = 0; k < j; k++) s -= Q[(n * i) + k] * Q[(n * j) + k];
      Q[(n * i) + j] = s / d;
    }
  }
  return Q;
}
function solved(R, n, b) {
  const x = Float64Array.from(b);
  for (let i = 0; i < n; i++) { for (let k = 0; k < i; k++) x[i] -= R[(n * i) + k] * x[k]; x[i] /= R[(n * i) + i]; }
  for (let i = n - 1; i >= 0; i--) {
    for (let k = i + 1; k < n; k++) x[i] -= R[(n * k) + i] * x[k];
    x[i] /= R[(n * i) + i];
  }
  return x;
}
// the least squares of the lines v with a ridge on every number, by reflections of the lines themselves: no square is
// summed, so the answer stands to the root of what the squares would lose
function reflected(v, W, ridge) {
  const N = v.length + W, A = Array.from({ length: W + 1 }, (_, c) => {   // column by column, the right side last
    const a = new Float64Array(N);
    v.forEach((l, i) => { a[i] = c < W ? l.z[c] : l.y; });
    if (c < W) a[v.length + c] = Math.sqrt(ridge);
    return a;
  });
  for (let c = 0; c < W; c++) {
    const a = A[c], end = v.length + c + 1;   // under the lines a column has its own ridge's place at the most
    let s = 0.0;
    for (let i = c; i < end; i++) s += a[i] * a[i];
    const top = a[c] > 0.0 ? -Math.sqrt(s) : Math.sqrt(s), u = a.slice(c, end);
    u[0] -= top;
    const by = 2.0 / inner(u, u);
    for (let j = c + 1; j <= W; j++) {
      const b = A[j];
      let t = 0.0;
      for (let i = c; i < end; i++) t += u[i - c] * b[i];
      t *= by;
      for (let i = c; i < end; i++) b[i] -= t * u[i - c];
    }
    a[c] = top;
  }
  const x = new Float64Array(W);
  for (let c = W - 1; c >= 0; c--) {
    let s = A[W][c];
    for (let k = c + 1; k < W; k++) s -= A[k][c] * x[k];
    x[c] = s / A[c][c];
  }
  return x;
}
const inner = (a, b) => { let s = 0.0; for (let k = 0; k < a.length; k++) s += a[k] * b[k]; return s; };
function leastOf(rows, { ridges, shells, pairs = false, c6 = 0.0 }) {
  const W = rows[0].z.length, units = [], FOLDS = 10;
  rows.forEach((r, i) => { if (r.flag !== 2) units.push([i, ...(r.flag ? [i + 1] : [])]); });
  const twins = units.filter((u) => u.length > 1);
  // C6' by one line through the far rows with the sources k of the pass before
  const pullOf = (k) => {
    const on = rows.filter((r) => r.far);
    if (!on.length) return c6;
    return -sum(on.map((r) => (r.y - sum(k.map((x, m) => x * r.z[280 + m]))) * r.v6)) / sum(on.map((r) =>
      r.v6 * r.v6));
  };
  const lineOf = (r, pull) => (pairs ? r.y + (pull * r.v6) : r.y), shellsOf = (d) => {
    const s = Array.from({ length: shells }, () => [0.0, 0]);
    rows.forEach((r, i) => { s[r.s][0] += (r.b * d[i]) ** 2; s[r.s][1]++; });
    const v = s.map(([a, n]) => (n ? Math.sqrt(a / n) : null)), first = v.find((x) => x !== null);
    return v.reduce((o, x) => [...o, x ?? o.at(-1) ?? first], []).map((x) => x || 1.0);
  };
  const ratioOf = (d) => {   // the squares of twice a twin's mean over those of its difference
    const v = shellsOf(d), at = [0.0, 0.0];
    for (const [i, j] of twins) {
      const [a, b] = [i, j].map((q) => rows[q].b * d[q]), w = v[rows[i].s] ** -2;
      at[0] += w * ((a + b) ** 2); at[1] += w * ((b - a) ** 2);
    }
    return at[1] ? at[0] / at[1] : 1.0;
  };
  // what is left out holds of the liquid, a draw: its push, its energy, and the noise of each
  const drawn = [...new Set(twins.map(([i]) => rows[i].draw))].sort((a, b) => a - b).map((k) => {
    return { k, of: twins.filter(([i]) => rows[i].draw === k) };
  });
  const word = ([i, j], e, f) => (e ? 0.5 * rows[i].c * (f(i) + f(j)) : (rows[i].c / rows[i].ln) * (f(j) - f(i)));
  const noiseOf = (of, e, d) => {
    const p = of.map((u) => word(u, e, (i) => d[i])), all = sum(p);
    return Math.sqrt(sum(p.map((x) => x * x)) - ((all * all) / p.length));
  };
  let pull = pairs ? pullOf([0.0, 0.0, 0.0, 0.0]) : 0.0, d = rows.map((r) => lineOf(r, pull)), mu = 1.0, out = null;
  const size = shellsOf(d);
  for (let pass = 1; pass < 4; pass++) {
    const noise = drawn.map(({ of }) => [0, 1].map((e) => noiseOf(of, e, d)));
    if (pass > 1) { mu = ratioOf(d); if (pairs) pull = pullOf(Array.from(out.x.subarray(280, 284))); }
    // the first pass has one size for every shell, the root of the mean square of all the weighed lines
    const one = Math.sqrt(mean(rows.map((r, i) => (r.b * d[i]) ** 2)));
    const weight = pass === 1 ? size.map(() => one) : shellsOf(d);
    const w = rows.map((r) => r.b / weight[r.s]), y = rows.map((r) => lineOf(r, pull));
    const scale = new Float64Array(W), lines = [], root = Math.sqrt(mu);
    units.forEach((u, q) => {
      const f = q % FOLDS;
      if (u.length === 1) {
        const [i] = u, z = rows[i].z.map((x) => x * w[i]);
        z.forEach((x, k) => { scale[k] += x * x; });
        lines.push({ f, z, y: y[i] * w[i] });
        return;
      }
      const [i, j] = u, a = rows[i].z, b = rows[j].z, by = Math.sqrt((w[i] * w[j]) / 2.0);
      const [p, g] = [a.map((x, k) => (x + b[k]) * by), a.map((x, k) => (b[k] - x) * by)];
      p.forEach((x, k) => { scale[k] += (x * x) + (g[k] * g[k]); });
      lines.push({ f, z: p, y: (y[i] + y[j]) * by }, { f, z: g.map((x) => x * root), y: (y[j] - y[i]) * by * root });
    });
    for (let k = 0; k < W; k++) scale[k] = scale[k] ? 1.0 / Math.sqrt(scale[k] / rows.length) : 1.0;
    for (const l of lines) for (let k = 0; k < W; k++) l.z[k] *= scale[k];
    const n = lines.length, gram = new Float64Array(n * n);
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      gram[(n * i) + j] = gram[(n * j) + i] = inner(lines[i].z, lines[j].z);
    }
    // the answer of a ridge without a fold, or whole for fold 10
    const answer = (f) => {
      const on = [...lines.keys()].filter((i) => lines[i].f !== f), held = [];
      if (pairs) drawn.forEach(({ of }, k) => {
        const stay = of.filter((u) => units.indexOf(u) % FOLDS !== f);
        if (of.length < 20 || !stay.length) return;
        for (const e of [0, 1]) {
          const by = ((of.length / stay.length) * 10.0) / noise[k][e], z = new Float64Array(W);
          for (let c = 0; c < W; c++) z[c] = by * scale[c] * sum(stay.map((u) => word(u, e, (i) => rows[i].z[c])));
          held.push({ z, y: by * sum(stay.map((u) => word(u, e, (i) => y[i]))) });
        }
      });
      const v = [...on.map((i) => lines[i]), ...held], N = v.length, Q = new Float64Array(N * N);
      for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) {
        Q[(N * i) + j] = i < on.length ? gram[(n * on[i]) + on[j]] : inner(v[i].z, v[j].z);
      }
      return (ridge, last = f === FOLDS) => {
        if (last && pairs) return reflected(v, W, ridge * rows.length).map((t, c) => t * scale[c]);
        const R = Q.slice();
        for (let i = 0; i < N; i++) R[(N * i) + i] += ridge * rows.length;
        if (!factored(R, N)) return null;
        const a = solved(R, N, v.map((l) => l.y)), x = new Float64Array(W);
        v.forEach((l, i) => { for (let c = 0; c < W; c++) x[c] += a[i] * l.z[c]; });
        return x.map((t, c) => t * scale[c]);
      };
    };
    const folds = Array.from({ length: FOLDS }, (_, f) => answer(f)), leaves = (ridge, last) => {
      const xs = folds.map((a) => a(ridge, last));
      if (xs.some((x) => !x)) return null;
      const left = new Array(rows.length);
      units.forEach((u, q) => u.forEach((i) => { left[i] = y[i] - inner(rows[i].z, xs[q % FOLDS]); }));
      return { ridge, left, score: mean(left.map((e, i) => (w[i] * e) ** 2)) };
    };
    const best = ridges.map((r) => leaves(r)).filter(Boolean).reduce((a, b) => (b.score < a.score ? b : a));
    d = pairs ? leaves(best.ridge, true).left : best.left;
    out = { x: answer(FOLDS)(best.ridge), ridge: best.ridge, place: ridges.indexOf(best.ridge), mu, pull, size };
  }
  // the shells as they are told: the rows whose factor is over a half, with no factor
  const told = Array.from({ length: shells }, (_, s) => d.filter((_x, i) => rows[i].s === s && rows[i].b > 0.5));
  return { ...out, next: ratioOf(d), shells: told.map((v) => (v.length ? Math.sqrt(mean(v.map((x) => x * x))) : 0.0)),
    count: told.map((v) => v.length), rows: rows.length, twins: twins.length };
}
// The small set: rows of law 6's own maps and twins of them, whose lines are law 6's readings and a drawn miss. A
// twin's two spreads miss together, and a tenth as much apart. Every fourth triple has a wider space's shift, and
// forty have a deep solve
const mass = [15.9949146196, 1.00782503223];
function spreadOf(c, by) {   // the centers of a row's waters drawn from the first one's, each water whole
  const center = (w) => [0, 1, 2].map((k) => ((mass[0] * c[(9 * w) + k]) + (mass[1] * (c[(9 * w) + 3 + k]
    + c[(9 * w) + 6 + k]))) / (mass[0] + (2.0 * mass[1])));
  const O = center(0);
  return c.map((x, i) => x + ((by - 1.0) * (center(Math.floor(i / 9))[i % 3] - O[i % 3])));
}
const NINTH = (h, c, b) => {   // a unit's far third of three seats with no switch: its slope in C9
  const s = [0, 9, 18].map((o) => S.waterOf(h, c, o).sites[0]), d = [[0, 1], [1, 2], [2, 0]].map(([i, j]) => (
    s[j].map((x, k) => x - s[i][k]))), r = d.map((v) => Math.hypot(...v));
  const cos = (i, j) => -sum(d[i].map((x, k) => x * d[j][k])) / (r[i] * r[j]);
  const f = r.map((x) => { let t = 1.0, a = 1.0; for (let m = 1; m < 7; m++) { t *= (b * x) / m; a += t; }
    return 1.0 - (Math.exp(-b * x) * a); });
  return ((1.0 + (3.0 * cos(0, 1) * cos(1, 2) * cos(2, 0))) * f[0] * f[1] * f[2]) / ((r[0] * r[1] * r[2]) ** 3);
};
const LN = Math.log(1.015 / 0.985);
function smallSet() {
  const m = U.start(mod, 6), head = { ...S.headOf(m), damp: 2.8, c9: 400.0 }, draw = G5.draws(33);
  const normal = () => Math.sqrt(-2.0 * Math.log(1.0 - draw.u())) * Math.cos(2.0 * Math.PI * draw.u());
  const file = M.empty(head, 1, 'the gate\'s small set'), told = {};
  for (const [w, alone, both, by, miss] of [['pairs', 400, 220, U.pairsBy, 0.2], ['thirds', 160, 70, U.thirdsBy,
    0.1]]) {
    const apart = ({ c }) => Math.hypot(c[9] - c[0], c[10] - c[1], c[11] - c[2]), triple = w === 'thirds';
    const all = S.rowsOf(m, w).filter((p) => triple || apart(p) > 4.8);
    const near = all.filter((p) => triple || apart(p) < 14.0), far = all.filter((p) => !near.includes(p));
    const one = [...some(near, alone), ...some(far, 20)], pick = some(near.slice(7), both);
    const cs = [...one.map((p) => p.c), ...pick.flatMap((p) => [spreadOf(p.c, 0.985), spreadOf(p.c, 1.015)])];
    const e = by(m, cs.map((c) => ({ c, k: 0 }))).map((x) => x * KJ);
    const row = (flag, i, off, c, q = i) => (w === 'pairs' ? [flag, 0.02, e[i] + off, 0.3 * off, 0.1, -0.1, ...c]
      : [flag, 0.05, e[i] + off, 0.2 * off, q % 4 ? null : (0.04 * e[i]) + (0.01 * normal()), null, ...c]);
    const lines = one.map((p, i) => row(0, i, (far.includes(p) ? 0.001 * miss : miss) * normal(), p.c));
    if (w === 'thirds') lines.slice(0, 40).forEach((l) => {
      l[5] = (420.0 * KJ * NINTH(head, l.slice(6), 2.8)) + (0.01 * normal());
    });
    M.laid(file, w, { name: 'alone' }, lines);
    [0, 1].forEach((k) => {
      const some2 = pick.flatMap((_, q) => {
        if (q % 2 !== k) return [];
        const off = miss * normal(), i = one.length + (2 * q);
        return [0, 1].map((s) => row(1 + s, i + s, off + (0.1 * miss * normal()), cs[i + s], q));
      });
      M.laid(file, w, { name: `twins ${k + 1}`, twins: (some2.length / 2) + (4 * k), ln: LN }, some2);
    });
    told[w] = file.counts[w];
  }
  return { file, told };
}
const shellAt = (which, c, A) => {
  const O = (a, b) => Math.hypot(...[0, 1, 2].map((x) => c[(9 * a) + x] - c[(9 * b) + x])) * A;
  const at = which === 'pairs' ? O(0, 1) : [O(0, 1), O(0, 2), O(1, 2)].sort((a, b) => a - b)[1];
  return M.SHELLS[which].findIndex((hi) => at < hi);
};
// the rows of a stream as the gate's least squares take them, from the bytes that the kernel is handed
function gateRows(file, stream, law, A) {
  const pairs = stream === 'pairs', rows = [];
  for (const { n, bytes } of M.roomsOf(file, stream)) {
    const d = new DataView(bytes.buffer), f = (q, o) => d.getFloat64((256 * q) + o, true);
    for (let q = 0; q < n; q++) {
      const c = Array.from({ length: pairs ? 18 : 27 }, (_, k) => f(q, 8 * k)), flag = d.getInt32((256 * q) + 244,
        true);
      if (stream === 'wide' && !(flag & 4)) continue;
      const row = { flag: flag & 3, c: f(q, 232), draw: d.getInt32((256 * q) + 240, true), ln: LN, at: c,
        s: shellAt(pairs ? 'pairs' : 'thirds', c, A), b: 1.0, v6: 0.0 };
      if (pairs) {
        const { own, left } = S.ownOf(law, c), R = Math.hypot(c[9] - c[0], c[10] - c[1], c[11] - c[2]), e = f(q, 216);
        const past = R > 12.0 ? left : 0.0;
        Object.assign(row, { z: Float64Array.from([...S.functionOf(law, c), ...own]), past,
          y: (e - S.bare({ ...law, c6: 0.0 }, c)) - past, b: 1.0 / (1.0 + (Math.max(0.0, e * KJ) / (4.0 * KT))),
          v6: R ** -6, far: R > 17.0 });
      } else {
        const bend = S.partsOf({ ...law, C: null, c9: 0.0 }, c).bend;
        Object.assign(row, { z: S.thirdOf(law, c), bend, y: stream === 'wide' ? f(q, 224) : f(q, 216) - bend });
      }
      rows.push(row);
    }
  }
  return rows;
}
const RIDGES = { thirds: [1e-7, 1e-6, 1e-5, 1e-4], wide: [1e-4, 1e-3, 1e-2], pairs: [1e-10, 1e-9, 1e-8, 1e-7] };
test('S3', () => {
  const { file } = smallSet(), m = S.fresh(mod);
  m.X.m_boot(); m.X.k_reset();
  M.formed(m, file);
  const law = G.lawOf(m), { L: A } = G.unitsOf(m), told = [], near = (a, b) => Math.abs(a - b) / Math.max(1e-9,
    Math.abs(b));
  const x3 = {};
  for (const stream of ['thirds', 'wide', 'pairs']) {
    const rows = gateRows(file, stream, law, A), pairs = stream === 'pairs';
    const mine = leastOf(rows, { ridges: RIDGES[stream], shells: M.SHELLS[pairs ? 'pairs' : 'thirds'].length, pairs,
      c6: law.c6 }), its = M.leftOf(m, stream);
    x3[stream] = { mine, rows };
    want('S3', its.rows === mine.rows && its.twins === mine.twins && its.count.join() === mine.count.join(),
      `the ${stream}: ${its.rows} rows, ${its.twins} twins, the shells ${its.count}; this file has ${mine.rows}, `
      + `${mine.twins}, ${mine.count}`);
    want('S3', near(its.ridge, mine.ridge) < 1e-9,
      `the ${stream}: the ridge is ${its.ridge}, this file's ${mine.ridge}`);
    const same = [near(its.mu, mine.mu), near(its.next, mine.next), ...mine.shells.map((x, i) =>
      (x ? near(its.shells[i],
      x * KJ) : 0.0)), ...mine.size.map((x, i) => (mine.count[i] ? near(its.size[i], x * KJ) : 0.0))];
    want('S3', Math.max(...same) <= 1e-6, `the ${stream}: mu ${its.mu} and ${its.next}, the shells left out `
      + `${its.shells}; this file's ${mine.mu} and ${mine.next}, ${mine.shells.map((x) => x * KJ)}`);
    told.push(`${mine.rows} ${{ thirds: 'triples', wide: 'shifts', pairs: 'pairs' }[stream]}, the ridge `
      + `${sci(mine.ridge, 0)}, mu ${mine.mu.toFixed(1)}, within ${sci(Math.max(...same))} of the errors left out`);
  }
  // every row as the record says it, and as this file's own numbers do
  const off = { pairs: 0.0, thirds: 0.0 }, { pairs, thirds, wide } = x3;
  G.pairsBy(m, pairs.rows.map((r) => ({ c: r.at }))).forEach((e, i) => {
    const r = pairs.rows[i], own = (S.bare({ ...law, c6: 0.0 }, r.at) - (pairs.mine.pull * r.v6)) + r.past
      + inner(r.z, pairs.mine.x);
    off.pairs = Math.max(off.pairs, Math.abs(e - own) * KJ);
  });
  G.thirdsBy(m, thirds.rows.map((r) => ({ c: r.at }))).forEach((e, i) => {
    const r = thirds.rows[i];
    off.thirds = Math.max(off.thirds, Math.abs(e - ((r.bend + inner(r.z, thirds.mine.x)) + inner(r.z, wide.mine.x)))
      * KJ);
  });
  want('S3', off.pairs <= 1e-6 && off.thirds <= 1e-6, `the record says a pair ${off.pairs} and a third ${off.thirds} `
    + 'kJ/mol off this file\'s own least squares');
  const deep = file.counts.thirds ? M.roomsOf(file, 'deep')[0] : null, dd = new DataView(deep.bytes.buffer);
  const F = Array.from({ length: deep.n }, (_, q) => [NINTH(law.head, Array.from({ length: 27 }, (_x, k) => (
    dd.getFloat64((256 * q) + (8 * k), true))), 2.8), dd.getFloat64((256 * q) + 216, true)]);
  const c9 = sum(F.map(([a, y]) => a * y)) / sum(F.map(([a]) => a * a));
  want('S3', near(law.head.c9, c9) <= 1e-9, `C9 is ${law.head.c9}, this file's ${c9}`);
  want('S3', Math.abs(law.c6 - pairs.mine.pull) <= 1e-6, `C6 less the bending's is ${law.c6}, this file's `
    + `${pairs.mine.pull}`);
  read('S3', `a small set, ${told.join('; ')}; every pair is this file's within ${sci(off.pairs)} kJ/mol and every `
    + `third within ${sci(off.thirds)}, C9 within ${sci(near(law.head.c9, c9))}`);
});
let formedWhole = null;
if (WHOLE) test('S3', () => {
  const file = M.readRows(rowsFile), m = S.fresh(mod), cpu = () => { const t = process.cpuUsage(); return (t.user
    + t.system) / 1e6; };
  m.X.m_boot(); m.X.k_reset();
  const was = m.u8.slice(S.SNUM5, S.SNUM5 + S.RECORD_BYTES), from = cpu(), old = S.recordOf(m);
  M.formed(m, file);
  const now = m.u8.slice(S.SNUM5, S.SNUM5 + S.RECORD_BYTES), at = now.findIndex((x, i) => x !== was[i]);
  formedWhole = m;
  want('S3', at < 0, `${basename(rowsFile)}'s ${file.counts.pairs} pairs and ${file.counts.thirds} triples form the `
    + `digest ${L.hex64(S.recordOf(m).digest)}, the module's is ${L.hex64(old.digest)}, first apart at byte ${at}`);
  read('S3', `the whole file, ${file.counts.pairs} pairs and ${file.counts.thirds} triples, forms `
    + `${at < 0 ? 'the module\'s record by bits' : 'another record than the module\'s'} in `
    + `${(cpu() - from).toFixed(0)} s of processor, FS7, the bar 180`);
});

// ---- S4: the wall -------------------------------------------------------------------------------------------------
test('S4', () => {
  const m = G.opened(mod), told = [];
  for (const [d, bar] of [[0.7, 40.0], [0.9, 40.0], [1.1, 30.0], [1.25, 10.0]]) {
    const [least] = G.wallAt(m, d, { draw: G5.draws(41), each: 1, from: 1000 });
    want('S4', least.law > bar, `at an approach of ${d} angstrom a descent ends at ${least.law} kJ/mol, the oxygens `
      + `${least.R} angstrom apart; the bar is ${bar}`);
    told.push(`${least.law.toFixed(1)} at ${d}`);
  }
  read('S4', `the least of a descent, kJ/mol at an approach in angstrom: ${told.join(', ')}; the bars 40, 40, 30, `
    + '10');
});

// ---- S5: fresh twins ----------------------------------------------------------------------------------------------
// The file has a list of draws in the form of map5s.mjs --add. A shell is read where eight of its rows or more stand,
// a pair's of the rows whose factor is over a half, as the folds' misses are told.
// What the folds left out stands in the head of the rows' file, which map5s.mjs --lay writes
test('S5', () => {
  L.need(existsSync(freshFile), `${basename(freshFile)} is absent: no fresh twins stand`);
  const file = M.readRows(rowsFile), { left } = file.json, m = G.opened(mod), { L: A } = G.unitsOf(m);
  L.need(left, `${basename(rowsFile)} does not say what its folds left out: map5s.mjs --lay writes it`);
  const lists = [JSON.parse(readFileSync(freshFile, 'utf8'))].flat(), told = [];
  let read5 = 0;
  for (const [which, by] of [['pairs', G.pairsBy], ['thirds', G.thirdsBy]]) {
    const own = M.empty(file.head, 0, 'fresh');
    lists.forEach((l) => { if (l[which]?.length) M.laid(own, which, l.draw, l[which]); });
    const held = M.bodiesOf(file, which), n = own.counts[which];
    if (!n) continue;
    const rows = Array.from({ length: n }, (_, i) => M.rowOf(own, which, i)), e = by(m, rows);
    want('S5', [...M.bodiesOf(own, which)].every((b) => !held.has(b)), `a fresh row of the ${which} stands in the `
      + 'rows\' file');
    const shells = M.SHELLS[which].map(() => []);
    rows.forEach((p, i) => {
      const line = M.lineOf(which, p), heavy = which === 'thirds' || line < 4.0 * KT;
      if (heavy) shells[shellAt(which, p.c, A)].push((e[i] * KJ) - line);
    });
    // a triple's line has the wider space's shift in it, and the folds leave something of both out
    const out = left[which].shells.map((x, s) => (
      which === 'thirds' ? Math.hypot(x, left.wide?.shells[s] ?? 0.0) : x));
    const ratios = shells.map((v, s) => (v.length < 8 ? null : Math.sqrt(mean(v.map((x) => x * x)))
      / out[s]));
    ratios.forEach((r, s) => {
      if (r === null) return;
      read5++;
      want('S5', r < 1.5, `the ${which} to ${M.SHELLS[which][s]} angstrom miss by ${r} times what the folds leave `
        + 'out');
    });
    told.push(`${n} rows of ${which}: ${ratios.map((r, s) => (r === null ? null : `${r.toFixed(2)} to `
      + `${M.SHELLS[which][s] === Infinity ? 'the last' : M.SHELLS[which][s]}`)).filter(Boolean).join(', ')}`);
  }
  want('S5', read5 >= 4, `${read5} shells are read`);
  read('S5', `the miss over what the folds leave out, a shell: ${told.join('; ')}; the bar is 1.5`);
});

// ---- the walks: the liquid that S6 and S7 share, and the ice ------------------------------------------------------
let liquid = null;
const melt = () => {
  if (!liquid) {
    const m = G.column(G.opened(mod), 5, ...G.MELT);
    G.bathed(m, 500.0, 1.0); G.bathed(m, 300.0, 1.5);
    liquid = m;
  }
  return liquid;
};
const freeze = () => G.bathed(G.column(G.opened(mod), 5, G.ICE_SIDE, G.rise(G.ICE_SIDE)), 60.0, 0.2);

// ---- S7: the reach ------------------------------------------------------------------------------------------------
test('S7', () => {
  const waves = [];
  for (const [name, m] of [['a liquid', melt()], ['an ice', freeze()]]) {
    // the answer with waves to 0.62, and its push by a spread of the heights
    const r = placesOf(m), n = m.X.m_n(), side = m.X.m_side(), t = twin(m), rho = G.middle({ r, side }) / HEAVY;
    const at = (s) => {
      lay(t, S.R5, r.map((x, i) => (i % 3 === 2 ? x + (s * r[(9 * Math.floor(i / 9)) + 2]) : x)));
      const e = pot(t) / n;
      return [e, S.word(t, 'waves')];
    };
    const read3 = (kmax) => {
      S.setWord(t, 'kmax', kmax);
      const [[lo], [hi], [mid, count]] = [-0.004, 0.004, 0.0].map(at);
      return [mid, -((hi - lo) / 0.008) * rho * MPA, count];
    };
    const [a, b] = [S.word(m, 'kmax'), 0.62].map(read3), [de, dp] = [b[0] - a[0], b[1] - a[1]];
    waves.push(`${de.toFixed(4)} kJ/mol a molecule and ${dp.toFixed(2)} MPa across ${name}, ${a[2]} waves and `
      + `${b[2]}`);
    want('S7', b[2] > 4 * a[2] && Math.abs(de) < 0.03 && Math.abs(dp) < 2.0, `waves to 0.62 move the answer by `
      + `${waves.at(-1)}; the bars are 0.03 and 2`);
  }
  read('S7', `600 molecules: waves to 0.62 move the answer by ${waves.join('; ')}; the bars are 0.03 and 2`);
});

// ---- S6: it stands ------------------------------------------------------------------------------------------------
// A step leaves the velocity half a step past its look. So the walk back starts from the sites of the last common
// look, the pass made there by o_beat, and the velocities of the step after it, turned.
test('S6', () => {
  const told = [], warm = box(), m = S.fresh(mod), { X } = m;
  for (const [beat, n] of [[0.005, 1], [0.01, 4], [0.005, 2]]) {
    copied(m, warm);
    const sites = 9 * X.m_n(), tau = beat / n;
    G.bathed(m, 300.0, 0.2, G.HOT); K.free(m);
    K.need(m, X.o_beat(tau, n, 1) === 0, 'o_beat');
    const from = placesOf(m);
    X.o_beats(40);
    const at = placesOf(m);
    X.m_advance(1);
    const turned = words(m, V5, sites).map((x) => -x);
    lay(m, S.R5, at);
    K.need(m, X.o_beat(tau, n, 1) === 0, 'o_beat');
    lay(m, V5, turned);
    X.o_beats(40);
    const [off, gone] = [placesOf(m), at].map((v) => most(v.map((x, i) => x - from[i])));
    want('S6', off <= 1e-6 && gone > 0.1, `at ${1000 * beat} fs in ${n} a site stands ${off} angstrom off where it `
      + `stood, ${gone} at the turn`);
    told.push(`${1000 * beat} fs in ${n} within ${sci(off)}`);
  }
  read('S6', `120 waters, 40 beats out and 40 back, angstrom: ${told.join(', ')}`);
});
test('S6', () => {
  const SPAN = 24.0, m = melt(), { X } = m, { clock } = G.picked(m);
  G.clocked(m, Object.assign(clock, { m: STEPS, beat: STEPS * clock.tau }));
  const { slope, noise } = K.readings(K.levels(m, Math.round(SPAN / clock.beat)), clock.beat);
  want('S6', Math.abs(slope) < 0.008,
    `the energy goes ${1000 * slope} J/mol a molecule a ps at ${K.clockText(clock)}; `
    + 'the bar is 8');
  read('S6', `600 molecules, ${SPAN} ps free, a beat of ${K.clockText(clock)}: the energy goes `
    + `${(1000 * slope).toFixed(1)} J/mol a molecule a ps, its noise ${(1000 * noise).toFixed(1)}; `
    + `${X.m_temp().toFixed(0)} K at its end`);
});

// ---- S8: the refusals ---------------------------------------------------------------------------------------------
test('S8', () => {
  const m = G.opened(mod), { X, d } = m, hash = () => X.s_hash();
  let told = 0;
  const no = (code, name, ...a) => {
    const count = X.s_refused(), was = X.s_hash(), got = X[name](...a), where = `${name}(${a.join(', ')})`;
    told++;
    want('S8', got === -1 && X.s_reason() === code && X.s_refused() === count + 1, `${where} gives ${got}, code `
      + `${X.s_reason()}, ${X.s_refused() - count} refusals; the brief's is -1, code ${code}, 1`);
    want('S8', X.s_hash() === was, `${where} is refused, and a number of the record moved`);
  };
  const held = (o, bytes, x, body) => {
    const [f, g] = bytes === 4 ? ['getInt32', 'setInt32'] : ['getFloat64', 'setFloat64'], was = d[f](o, true);
    d[g](o, x, true); body(); d[g](o, was, true);
  };
  // the law: the bits of a mask, a digest that is not the numbers', a record with no numbers
  for (const off of [512, 2048, 65536]) no(7, 's_law', 7, off, hash());
  no(13, 's_law', 7, 0, hash() + 1n);
  held(S.SNUM5 + S.NUMBERS.pull[0], 8, 1.0, () => no(13, 's_law', 7, 0, S.recordOf(m).digest));
  held(S.SNUM5, 4, 0, () => no(5, 's_law', 7, 0, hash()));
  want('S8', X.s_law(7, 0, hash()) === 0, 's_law refuses the record that stands');
  // the forming: calls out of order, a room past its rows, a flag, a draw and a twin that are none, too few rows, a
  // second reading of other rows. None of them moves the record that stands
  const at = X.s_room(), head = m.u8.slice(S.SNUM5, S.SNUM5 + 128), { file } = smallSet(), [room] = M.roomsOf(file,
    'thirds');
  no(5, 's_sum', 1); no(5, 's_close'); no(5, 's_read', 1); no(5, 's_form');
  m.u8.set(head, at);
  want('S8', X.s_head() === 0, 's_head refuses the head of the record');
  no(5, 's_open', 3, 0); no(5, 's_open', 0, 1); no(5, 's_open', 4, 0);
  want('S8', X.s_open(0, 0) === 0, 's_open(0, 0) is refused');
  m.u8.set(room.bytes, at);
  no(12, 's_sum', 2049); no(12, 's_sum', -1);
  held(at + 244, 4, 8, () => no(12, 's_sum', 1));
  const pair = Array.from({ length: room.n }, (_, i) => i).find((i) => (d.getInt32(at + (256 * i) + 244,
    true) & 3) === 1);
  no(12, 's_sum', pair + 1);
  held(at + (256 * pair) + 240, 4, 32, () => no(12, 's_sum', pair + 2));
  want('S8', X.s_sum(12) === 0, 'a room of twelve rows is refused');
  no(3, 's_close');
  want('S8', X.s_open(0, 0) === 0 && X.s_sum(100) === 0 && X.s_close() === 0 && X.s_read(99) === 0, 'a stream of a '
    + 'hundred rows is refused');
  no(14, 's_open', 0, 1);
  // a scene that lives, and a frame under the law
  G.column(G.lay(m), 1, ...G.MELT);
  no(1, 's_law', 7, 0, hash());
  const digest = X.m_state_digest();
  X.m_set_frame(14.75, 14.75, 5.11, 6.0); X.m_use_alloc?.(0.0);
  want('S8', X.m_state_digest() === digest, 'a frame is laid under law 7');
  read('S8', `${told + 1} calls refused by the codes 1, 3, 5, 7, 12, 13 and 14`);
});
// the regime
test('S8', () => {
  want('S8', WebAssembly.Module.imports(mod).length === 0, 'the module imports');
  const { memory } = S.fresh(mod).X, pages = memory.buffer.byteLength / 65536;
  let grew = true;
  try { memory.grow(1); } catch { grew = false; }
  want('S8', pages === S.PAGES && !grew, `the memory holds ${pages} pages, the map ${S.PAGES}${grew ? ', and it grows'
    : ''}`);
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want('S8', v.status === 0, `wasm-tools validate: ${String(v.stderr || v.error).trim().slice(0, 200)}`);
  const names = (x) => WebAssembly.Module.exports(x).map((e) => e.name), got = names(mod);
  const was = names(new WebAssembly.Module(readFileSync(join(here, 'kernel_s5u.wasm'))));
  const lost = was.filter((n) => !got.includes(n)), more = got.filter((n) => !was.includes(n));
  const own = ['law', 'number', 'hash', 'refused', 'reason', 'energy', 'room', 'head', 'open', 'sum', 'close', 'read',
    'form', 'sixth', 'ninth', 'left', 'two', 'three'].map((n) => `s_${n}`);
  want('S8', !lost.length && [...own].sort().join() === [...more].sort().join(), `the exports: S5u's ${lost} absent; `
    + `more than the brief's ${more.filter((n) => !own.includes(n))}; `
    + `missing ${own.filter((n) => !more.includes(n))}`);
  // the regions that the text names stand where the scripts have them, and none runs into the next
  const wat = readFileSync(join(here, 'src_s5s', '00_memory.wat'), 'utf8');
  const base = Object.fromEntries([...wat.matchAll(/\(global \$(\w+)\s+i32 \(i32\.const (0x[0-9A-Fa-f]+|\d+)\)\)/g)]
    .map((x) => [x[1], Number(x[2])]));
  S.REGIONS.forEach(([n, a, size], i) => {
    const next = S.REGIONS[i + 1]?.[1] ?? pages * 65536;
    want('S8', base[n] === a && a % 16 === 0 && a + size <= next, `the region ${n} stands at ${base[n]}, the map's `
      + `${a}, and ends at ${a + size} before ${next}`);
  });
  read('S8', `${got.length} exports, S5u's and ${more.length} more, ${pages} pages, no import, ${S.REGIONS.length} `
    + 'regions in their places');
});

// ---- the lines ----------------------------------------------------------------------------------------------------
if (!OLDER) read('S0', 'laws 3 to 6 not read (--no-older)');
if (!WHOLE) read('S3', 'the whole file not formed (--no-whole)');
let cost = 'not read (--no-cost)';
if (COST) test('S8', () => {
  const c = T.costs(wasmPath);
  cost = `${T.costLine(c)}${c.law7 < T.BAR ? '' : ', and FS1 is over its bar'}`;
  want('S8', c.law7 < T.BAR, `FS1: a picosecond takes ${c.law7} s of processor, the bar ${T.BAR}`);
});
for (const g of GATES) {
  // a red test's own readings stand after its miss
  const all = (reads[g] ?? []).join('; ');
  console.log(`${g} ${ALL[g]}: ${g in fails ? `FAIL (${fails[g]}${all && `; read: ${all}`})` : `PASS (${all})`}`);
}
const green = GATES.filter((g) => !(g in fails)).length, seconds = ((performance.now() - t0) / 1000).toFixed(0);
console.log(`the gate took ${seconds} s`);
console.log(`S5s kernel gates: ${green}/${GATES.length} (${records} records)`);
console.log(`cost: ${cost}`);
process.exit(green === GATES.length ? 0 : 1);
