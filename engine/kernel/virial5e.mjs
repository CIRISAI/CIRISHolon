// Steam's second virial coefficient under a law on the spread (briefs/KEPT.md, choice 12): two waters at every
// distance and turn, as virial5s.mjs draws them. At each place a pair's weight is exp(-(W + Phi)/kT): W the mean of
// the pair's energy with both waters laid to the two sides of their places by their own widths, over DRAWS draws of
// coins, and Phi the own part of the springs' counts (kept5e.mjs).
// usage: node virial5e.mjs [B] [--module FILE] [--pairs n] [--big n] [--seed n] [--to FILE | --out DIR [--scale S]]
//   --pairs n     pairs drawn with their widths, 120,000
//   --big n       pairs drawn by the same shells for the classical coefficient, 1,000,000: the spread's move is added
//                 to it. The numbers are those of the module's own law, whichever it holds
//   --to FILE     [{ T, B: [cm3/mol, its error], free: [...], moved: [...], classical: [...] }]
//   B --out DIR   the pass's unit B: DIR/B.json with the rows, the law's digest and the edition; --scale times the pairs
// A water's own springs here are the pair's own curvatures at its place: the second difference of the pair's energy
// along each travel and about each of the water's own axes, by a step of STEP, the travel's the mean of three. The
// walk forms them from the two sides' pushes; the two agree to the second order of a width. A spring that is not
// over 0 leaves the free width and no count. `free` is the same with the free widths for all, the first order's
// spread. A pair under 2.2 angstrom, one whose energy is
// 60 kJ/mol or over, and one past 6 angstrom keep the classical weight. No number of this file is read from water.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { draws } from './grow5y.mjs';
import * as G from './grow5s.mjs';
import * as S from './scripts5s.mjs';
import * as E from './kept5e.mjs';
import * as P5 from './pass5e.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const SCALE = Number(flag('--scale', 1)), PAIRS = Number(flag('--pairs', 120000)) * SCALE, BIG = Number(flag('--big', 1000000)) * SCALE, DRAWS = 8, STEP = 0.004, LOT = 2048;
const WASM = flag('--module', join(here, 'water_runs', 'sheet', 'kernel_row5e.wasm')), EDITION = flag('--edition', null);
const m = G.opened(new WebAssembly.Module(readFileSync(WASM)));
const DIGEST = `0x${BigInt.asUintN(64, m.X.s_hash()).toString(16).padStart(16, '0')}`, OUT = argv[0] === 'B' ? flag('--out') : null;
if (OUT) P5.mayWalk(P5.folderOf(OUT), { unit: 'B', digest: DIGEST, edition: EDITION, scale: SCALE });
const { head } = S.lawOf(m), { E: KJ, L: A } = G.unitsOf(m), GAS = E.KB, NA = 0.602214076, HBAR = 0.0635077993;
const TEMPS = [300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800];
const SHELLS = [[2.2, 2.5, 0.05], [2.5, 3.2, 0.5], [3.2, 4.2, 0.2], [4.2, 6.0, 0.13], [6.0, 8.0, 0.05],
  [8.0, 15.9, 0.07]], NEAR = 4, WALL = 60.0;
const draw = draws(Number(flag('--seed', 5)));

// ---- places, bohr -------------------------------------------------------------------------------------------------
const [out, up] = [head.arm * head.sin, head.arm * head.cos];
function water(at, [a, b, c, d]) {
  const x = [1 - (2 * ((c * c) + (d * d))), 2 * ((b * c) + (a * d)), 2 * ((b * d) - (a * c))];
  const z = [2 * ((b * d) + (a * c)), 2 * ((c * d) - (a * b)), 1 - (2 * ((b * b) + (c * c)))];
  return [...at, ...at.map((o, k) => o + (out * x[k]) + (up * z[k])), ...at.map((o, k) => o - (out * x[k])
    + (up * z[k]))];
}
function energies(list) {
  const at = m.X.s_room(), u = new Float64Array(list.length);
  for (let i = 0; i < list.length; i += 2048) {
    const some = list.slice(i, i + 2048);
    m.u8.fill(0, at, at + (256 * some.length));
    some.forEach((c, j) => c.forEach((x, k) => m.d.setFloat64(at + (256 * j) + (8 * k), x, true)));
    some.forEach((_, j) => { u[i + j] = m.X.s_two(j) * KJ; });
  }
  return u;
}
const MASS = [15.9949146, 1.00782503, 1.00782503], WHOLE = MASS[0] + (2 * MASS[1]);
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
const cross = (a, b) => [0, 1, 2].map((k) => (a[(k + 1) % 3] * b[(k + 2) % 3]) - (a[(k + 2) % 3] * b[(k + 1) % 3]));
// water w of a pair: its sites, its centre and its own axes x, y, z
function body(c, w) {
  const at = [0, 1, 2].map((k) => c.slice((9 * w) + (3 * k), (9 * w) + (3 * k) + 3));
  const mid = [0, 1, 2].map((k) => at.reduce((s, x, q) => s + (MASS[q] * x[k]), 0) / WHOLE);
  const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  const x = unit(at[1].map((v, k) => v - at[2][k])), z = unit(at[1].map((v, k) => v + at[2][k] - (2 * at[0][k])));
  return { at, mid, axes: [x, cross(z, x), z] };
}
// the masses of the four kinds, amu and amu angstrom^2: the whole, and the moments about the water's own x, y, z
const one = body([...water([0, 0, 0], [1, 0, 0, 0]), ...water([9, 0, 0], [1, 0, 0, 0])], 0);
const KINDS = [WHOLE, ...one.axes.map((e) => one.at.reduce((s, p, q) => {
  const v = p.map((x, k) => (x - one.mid[k]) * A), on = dot(v, e);
  return s + (MASS[q] * (dot(v, v) - (on * on)));
}, 0))];
// a pair with water w moved by `shift`, bohr, and turned about its centre by the vector `turn`, rad
function laid(c, w, shift, turn) {
  const to = [...c], { at, mid } = body(c, w), by = Math.hypot(...turn);
  const e = by > 0 ? turn.map((x) => x / by) : [1, 0, 0];
  at.forEach((p, q) => {
    const v = p.map((x, k) => x - mid[k]), t = cross(e, v), on = dot(v, e);
    v.forEach((x, k) => { to[(9 * w) + (3 * q) + k] = mid[k] + shift[k] + (x * Math.cos(by)) + (t[k] * Math.sin(by))
      + (e[k] * on * (1 - Math.cos(by))); });
  });
  return to;
}
// ---- a pair's springs ---------------------------------------------------------------------------------------------
// the springs of a list of pairs: for each, two waters' four kinds, kJ/mol/angstrom^2 and kJ/mol/rad^2. The travel
// of one water against the other is one spring for both
function springs(list, u0) {
  const k = list.map(() => [[0, 0, 0, 0], [0, 0, 0, 0]]);
  const second = (way) => {
    const [hi, lo] = [STEP, -STEP].map((by) => energies(list.map((c) => way(c, by))));
    return (i) => (hi[i] + lo[i] - (2 * u0[i])) / (STEP * STEP);
  };
  for (let x = 0; x < 3; x++) {
    const d = second((c, by) => laid(c, 1, [0, 1, 2].map((q) => (q === x ? by : 0)), [0, 0, 0]));
    list.forEach((_, i) => { const y = d(i) / (3 * A * A); k[i][0][0] += y; k[i][1][0] += y; });
  }
  for (let w = 0; w < 2; w++) for (let x = 0; x < 3; x++) {
    const d = second((c, by) => laid(c, w, [0, 0, 0], body(c, w).axes[x].map((e) => e * by)));
    list.forEach((_, i) => { k[i][w][1 + x] = d(i); });
  }
  return k;
}
// the pair's mean on the two sides, the widths' squares a[w][kind] given, over DRAWS draws of coins: kJ/mol
function spreadOf(list, a, coins) {
  const sum = new Float64Array(list.length);
  for (let d = 0; d < DRAWS; d++) {
    for (const sg of [1, -1]) {
      const u = energies(list.map((c, i) => {
        let to = c;
        for (let w = 0; w < 2; w++) {
          const cn = coins[i][d][w], wd = a[i][w].map(Math.sqrt), ax = body(c, w).axes;
          const shift = [0, 1, 2].map((q) => (sg * cn[q] * wd[0]) / A);
          const turn = [0, 1, 2].map((q) => sg * ((cn[3] * wd[1] * ax[0][q]) + (cn[4] * wd[2] * ax[1][q])
            + (cn[5] * wd[3] * ax[2][q])));
          to = laid(to, w, shift, turn);
        }
        return to;
      }));
      for (let i = 0; i < sum.length; i++) sum[i] += u[i] / (2 * DRAWS);
    }
  }
  return sum;
}

// ---- the means ----------------------------------------------------------------------------------------------------
// of each shell and temperature, the sums of what a pair adds and of its square: classical, own, free, and the two
// moves from the classical on the same pairs
const WHAT = ['classical', 'own', 'free', 'moved', 'movedFree'];
const sums = Object.fromEntries(WHAT.map((k) => [k, SHELLS.map(() => TEMPS.map(() => [0, 0]))]));
const drawn = SHELLS.map(() => 0), coin = () => (draw.u() < 0.5 ? -1 : 1);
// a lot of pairs by the shells: their places, and each one's shell and weight
function lotOf(draw_) {
  const list = [], where = [];
  SHELLS.forEach(([from, to, part], s) => {
    for (let i = 0; i < Math.round(LOT * part); i++) {
      const r = from + ((to - from) * draw_.u()), dir = draw_.unit(3);
      list.push([...water([0, 0, 0], draw_.unit(4)), ...water(dir.map((x) => (x * r) / A), draw_.unit(4))]);
      where.push([s, r * r * (to - from)]);
    }
  });
  return { list, where };
}
// the classical coefficient of many pairs, drawn by a seed of its own
const bigSums = SHELLS.map(() => TEMPS.map(() => [0, 0])), bigDrawn = SHELLS.map(() => 0), bigDraw = draws(1000 + Number(flag('--seed', 5)));
for (let done = 0; done < BIG; done += LOT) {
  const { list, where } = lotOf(bigDraw), u = energies(list);
  where.forEach(([s, w], i) => { bigDrawn[s] += 1; TEMPS.forEach((T, t) => { const y = (Math.exp(-u[i] / (GAS * T)) - 1) * w; bigSums[s][t][0] += y; bigSums[s][t][1] += y * y; }); });
}
for (let done = 0; done < PAIRS; done += LOT) {
  const { list, where } = lotOf(draw);
  const u = energies(list), near = [...where.keys()].filter((i) => where[i][0] < NEAR && u[i] < WALL);
  const some = near.map((i) => list[i]), k = springs(some, near.map((i) => u[i]));
  const coins = some.map(() => Array.from({ length: DRAWS }, () => [0, 1].map(() => Array.from({ length: 6 }, coin))));
  const own = TEMPS.map(() => null), free = TEMPS.map(() => null);
  TEMPS.forEach((T, t) => {
    const wide = (ks) => ks.map((x, q) => E.wideOf(x, KINDS[q], T, HBAR));
    const a = k.map((two) => two.map(wide)), a0 = k.map((two) => two.map(() => wide([0, 0, 0, 0])));
    const W = spreadOf(some, a, coins), W0 = spreadOf(some, a0, coins);
    // the own part of the springs' counts, the two waters'
    own[t] = W.map((x, j) => x + k[j].reduce((s, ks, w) => s + E.phi({ k: ks, a: a[j][w] },
      { mass: KINDS, hbar: HBAR }, T), 0));
    free[t] = W0;
  });
  const at = new Map(near.map((i, j) => [i, j]));
  where.forEach(([s, w], i) => {
    drawn[s] += 1;
    TEMPS.forEach((T, t) => {
      const kT = GAS * T, j = at.get(i), y = (Math.exp(-u[i] / kT) - 1) * w;
      const yo = j === undefined ? y : (Math.exp(-own[t][j] / kT) - 1) * w;
      const yf = j === undefined ? y : (Math.exp(-free[t][j] / kT) - 1) * w;
      [y, yo, yf, yo - y, yf - y].forEach((v, q) => { const c = sums[WHAT[q]][s][t]; c[0] += v; c[1] += v * v; });
    });
  });
}
const total = (v, t, n = drawn) => v.reduce(([a, b], s, k) => {
  const mean = s[t][0] / n[k];
  return [a + mean, b + (((s[t][1] / n[k]) - (mean * mean)) / n[k])];
}, [0, 0]);
// past the last shell: the dipoles' mean, mu^4/(3 (kT)^2 r^6), and the pull's, C6/(kT r^6)
const mu2 = ((2 * head.q * (up - head.seat)) ** 2) * KJ * (A ** 3), pull = head.c6 * KJ * (A ** 6);
const last = (T) => ((((mu2 / (GAS * T)) ** 2) / 3) + (pull / (GAS * T))) / (3 * (SHELLS.at(-1)[1] ** 3));
const K = -2 * Math.PI * NA, rows = TEMPS.map((T, t) => {
  const of = (what, whole = true) => {
    const [a, va] = what === 'big' ? total(bigSums, t, bigDrawn) : total(sums[what], t);
    return [K * (a + (whole ? last(T) - ((SHELLS[0][0] ** 3) / 3) : 0)), -K * Math.sqrt(va)];
  };
  const pairs = of('big'), [moved, movedFree] = [of('moved', false), of('movedFree', false)];
  const on = (mv) => [pairs[0] + mv[0], Math.hypot(pairs[1], mv[1])];
  return { T, B: on(moved), free: on(movedFree), moved, classical: pairs, here: { classical: of('classical'), own: of('own'), free: of('free') } };
});
console.log(`steam's second virial coefficient under the law ${DIGEST}, cm3/mol; ${drawn.reduce((a, b) => a + b)} pairs, the `
  + `spread's move on them added to the classical of ${bigDrawn.reduce((a, b) => a + b)}; the masses ${KINDS.map((x) => x.toFixed(4)).join(' ')}`);
console.log('    T, K    classical         own widths          free widths');
const two = ([y, e]) => `${y.toFixed(1).padStart(9)} ± ${e.toFixed(1).padEnd(6)}`;
for (const r of rows) console.log(`  ${String(r.T).padStart(5)}  ${two(r.classical)} ${two(r.B)} ${two(r.free)}`);
if (flag('--to')) writeFileSync(flag('--to'), `${JSON.stringify(rows)}\n`);
if (OUT) writeFileSync(P5.fileOf(OUT, 'B'), `${JSON.stringify({ unit: 'B', digest: DIGEST, edition: EDITION, scale: SCALE, kernel_sha256: P5.shaOf(WASM),
  pairs: [drawn.reduce((a, b) => a + b), bigDrawn.reduce((a, b) => a + b)], rows })}\n`);
