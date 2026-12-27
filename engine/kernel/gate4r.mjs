// The gate of what pulls an arm (briefs/PULLS.md, part 5): R0 to R7.
// usage: node gate4r.mjs [kernel_s4r.wasm] [--no-cost] [--no-whole] [--part a|b] [--rows rows4r.json]
//   the module is the first argument that is no flag
//   --no-cost leaves FR5's times unread; --no-whole leaves the forming of the whole file of rows out of R3
//   --part a reads R0, R1, R2, R5, R6 and R7 alone, --part b the formings' R3 and R4
//   --rows names the file of rows, s4r_runs/rows4r.json where none is named
//   R0 bits         the pins of the pulls, and S5s's own records on this module
//   R1 the states   S4d's 120 pairs with the rest where S4d has it, and the moved rest and the held water
//   R2 turned       the words of a pair turned, mirrored and exchanged, and of a triple in another order
//   R3 the forming  a small set against this file's own least squares, and the whole file against the record
//   R4 fresh rows   pairs and twins of triples that no fold holds
//   R5 alone        a water 60 bohr off
//   R6 two for 19   the own word of two solves against the whole one
//   R7 the rest     the refusals, the exports, the memory and the regions
// The columns, the answer and the least squares stand here and in scripts4r.mjs in the gate's own lines. No number of
// the module's stands in them but its record. A test runs in a guard: a trap in the module is that test's red, and
// the tests after it still run.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M from './map5s.mjs';
import * as R from './scripts4r.mjs';
import * as S from './scripts5s.mjs';
import { KJ, cpu, inner, mean, need, rms, sum, upTo } from './scripts4r.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me), args = process.argv.slice(2), t0 = performance.now();
const take = (f) => { const i = args.indexOf(f); return i < 0 ? null : args.splice(i, 2)[1]; };
const part = take('--part'), rowsFile = resolve(take('--rows') ?? R.ROWS), spend = take('--spend');
const wasmPath = resolve(args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s4r.wasm'));
const COST = !args.includes('--no-cost') && !part, WHOLE = !args.includes('--no-whole');
const ALL = { R0: 'bits', R1: 'the states', R2: 'turned', R3: 'the forming', R4: 'fresh rows', R5: 'alone',
  R6: 'two for nineteen', R7: 'the rest' };
const FORMINGS = ['R3', 'R4'];
const GATES = Object.keys(ALL).filter((g) => !part || FORMINGS.includes(g) === (part === 'b'));
const fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
const test = async (g, body) => {
  if (!GATES.includes(g)) return;
  try { await body(); } catch (e) { want(g, false, `stopped: ${e.message}`); }
};
const sci = (x, n = 1) => x.toExponential(n), most = (v) => v.reduce((a, b) => Math.max(a, Math.abs(b)), 0.0);
if (!existsSync(wasmPath)) { console.log(`gate4r: ${wasmPath} is absent`); process.exit(1); }
const mod = new WebAssembly.Module(readFileSync(wasmPath)), rows = R.readRows(rowsFile), { water } = rows.json;
const law = R.lawOf(rows.json);
const opened = () => { const m = R.FRESH(mod); m.X.m_boot(); m.X.k_reset(); return m; };
const some = (list, n) => { const step = Math.ceil(list.length / n); return list.filter((_, i) => i % step === 0); };
const exchanged = (x) => [...x.slice(9, 18), ...x.slice(0, 9), ...x.slice(18)];
const near = (a, b) => Math.abs(a - b) / Math.max(1e-9, Math.abs(b));

// ---- what FR5 times, in a process of its own ----------------------------------------------------------------------
const MANY = { pairs: 8000, thirds: 56000 };
if (spend) {
  const m = opened();
  let spent = 0.0;
  if (spend === 'form') { const from = cpu(); R.formed(m, rows); spent = cpu() - from; }
  else {
    const file = M.readRows(), list = M.KINDS.flatMap((w) => {
      const all = upTo(file.counts[w], (i) => ({ x: M.rowOf(file, w, i).c }));
      return upTo(MANY[w], (i) => all[i % all.length]);
    }), from = cpu();
    R.wordsOf(m, list);
    spent = cpu() - from;
  }
  console.log(spent);
  process.exit(0);
}

// ---- R0: the pins -------------------------------------------------------------------------------------------------
let records = 0;
await test('R0', () => {
  need(R.pins, 'pins4r.json is absent');
  const its = R.pinned(mod);
  want('R0', its.apart === null, its.apart);
  records += its.count;
  read('R0', `${its.count} answers of ${Object.keys(R.pins.scripts).length} scripts are the pins'`);
});
await test('R0', () => {
  let n = 0;
  for (const nm of S.NAMES) {
    const { recs } = S.run(mod, nm, S.pins.hashes), apart = S.apart(nm, recs);
    want('R0', apart === null, `S5s's ${apart}`);
    n += recs.length;
  }
  const its = S.formings(mod);
  want('R0', its.apart === null, `S5s's ${its.apart}`);
  records += n + its.count;
  read('R0', `${n} records of S5s's and ${its.count} answers of its forming are theirs by bits`);
});

// ---- R1: the states -----------------------------------------------------------------------------------------------
// The lone water's lowest state is the first of its ten, so a mean over it is the first number of a square
await test('R1', async () => {
  const all = await R.ofS4d(), still = opened(), m = opened(), off = [0.0, 0.0, 0.0];
  R.layHead(still, rows.json, { rest: [0.0, 0.0, 0.0] });
  const held = R.layHead(m, rows.json);
  for (const { e, a } of all) {
    const pulls = e.map((v) => R.pullOf(water.step, v)), A = pulls.map((p) => still.X.r_answer(...p));
    off[0] = Math.max(off[0], KJ * Math.abs((A[0] + A[1]) - a));
    pulls.forEach((p) => {
      const mine = R.answerBy(water, water.rest, p), its = m.X.r_answer(...p);
      off[1] = Math.max(off[1], KJ * Math.abs(its - mine.a));
      off[2] = Math.max(off[2], most(mine.means.map((x, k) => x - m.X.r_said(6 + k))));
    });
  }
  want('R1', all.length === 120 && off[0] <= 1e-9, `with the rest of S4d ${all.length} pairs answer ${off[0]} kJ/mol `
    + 'off S4d\'s own');
  // the kernel turns a state until its level stands, and the level feels a miss of the state by its square alone
  want('R1', off[1] <= 1e-9 && off[2] <= 1e-7, `about the moved rest an answer is ${off[1]} kJ/mol and a mean place `
    + `${off[2]} bohr off this file's own`);
  // the held water: its dipole and its bendings in this file's lines
  const F = R.FIELD, E = water.fields, own = rows.json.lone['CCSD(T)'].map((x) => x / KJ);
  const mu = upTo(7, (n) => (E[2][0][n] - E[2][1][n]) / (2.0 * F));
  const its = R.pullOf(water.step, [1, 2, 1, 2, 5, 6].map((n) => mu[n] - mu[0]));
  const dipole = mu[0] + sum([0, 1, 2].map((k) => {
    const [x, xx, r] = [water.places[k][0], water.squares[k][0], water.rest[k]];
    return (its[k] * (x + r)) + (0.5 * its[3 + k] * (xx + (2.0 * x * r) + (r * r)));
  }));
  const bend = E.map((two) => -(((two[0][0] + two[1][0]) - (2.0 * water.bare)) + sum(two.map((l) => R.answerBy(water,
    water.rest, R.pullOf(water.step, l.slice(1).map((x, k) => (x - l[0]) - own[k]))).a))) / (F * F));
  const miss = [held.charge - ((water.charge * dipole) / mu[0]), ...held.bend.map((x, k) => x - bend[k])];
  want('R1', most(miss) <= 1e-7, `the held water's charge and bendings are ${miss} off this file's own`);
  read('R1', `with the rest of S4d its ${all.length} pairs answer as S4d says within ${sci(off[0])} kJ/mol; about `
    + `the moved rest an answer is this file's within ${sci(off[1])} and a mean place within ${sci(off[2])} bohr; `
    + `held, ${held.charge.toFixed(5)} e and ${held.bend.map((x) => x.toFixed(3)).join(', ')} bohr^3, within `
    + `${sci(most(miss))}`);
});

// ---- R2: turned ---------------------------------------------------------------------------------------------------
// three turns that no axis of a row stands on, about its first oxygen, and the mirror of x
const TURN = [0.7, -1.1, 2.3].map((a, k) => (v) => {
  const [i, j] = [(k + 1) % 3, (k + 2) % 3], [c, s] = [Math.cos(a), Math.sin(a)], out = v.slice();
  out[i] = (c * v[i]) - (s * v[j]); out[j] = (s * v[i]) + (c * v[j]);
  return out;
});
const each3 = (x, f) => upTo(x.length / 3, (i) => f(x.slice(3 * i, (3 * i) + 3))).flat();
const turned = (x) => each3(x, (v) => TURN.reduce((u, f) => f(u), v));
const mirrored = (x) => each3(x, ([a, b, c]) => [-a, b, c]);
// a water's two hydrogens exchanged, waters in another order, and the last water moved along x
const crossed = (x) => upTo(x.length / 9, (w) => [0, 2, 1].flatMap((k) => x.slice((9 * w) + (3 * k),
  (9 * w) + (3 * k) + 3))).flat();
const ordered = (x, by) => by.flatMap((w) => x.slice(9 * w, (9 * w) + 9));
const pushed = (x, by) => x.map((v, i) => (i >= x.length - 9 && i % 3 === 0 ? v + by : v));
const pairsOf = (n) => some(rows.pulls, n).map((r) => r.x), triplesOf = (n) => some(rows.own, n).map((r) => r.x);
await test('R2', () => {
  const m = opened(), two = [...pairsOf(60), ...pairsOf(8).map((x) => pushed(x, 24.0))], three = triplesOf(40);
  const ways = [['turned', turned], ['mirrored', mirrored], ['with its hydrogens exchanged', crossed]], told = [];
  const against = (list, by, what) => {
    const say = (l) => R.wordsOf(m, l.map((x) => ({ x }))), [a, b] = [say(list), say(list.map(by))];
    const off = most(a.map((v, i) => v - b[i]));
    want('R2', off <= 1e-9, `${what} has a word ${off} kJ/mol off`);
    told.push(off);
    return a;
  };
  for (const [w, by] of ways) {
    for (const [n, l] of [['a pair', two], ['a triple', three]]) against(l, by, `${n} ${w}`);
  }
  const words = against(two, exchanged, 'a pair with its waters exchanged');
  for (const by of [[1, 0, 2], [0, 2, 1], [2, 1, 0], [1, 2, 0], [2, 0, 1]]) {
    against(three, (x) => ordered(x, by), `a triple in the order ${by}`);
  }
  want('R2', rms(words) > 0.1, `the pairs' words are ${rms(words)} kJ/mol rms: they say nothing`);
  read('R2', `${two.length} pairs of ${rms(words).toFixed(2)} kJ/mol rms and ${three.length} triples, turned, `
    + `mirrored, exchanged and in another order: a word moves by ${sci(most(told))} kJ/mol at the most`);
});

// ---- R3: the forming ----------------------------------------------------------------------------------------------
// The gate's own least squares (B5) over a list of rows { z, y, s, flag }: the columns, the line, the shell, a twin's
// spread. The sums stand over the lines and not over the columns: with fewer lines than numbers that is the shorter
// square, and it is another arithmetic than the kernel's.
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
function solved(L, n, b) {
  const x = Float64Array.from(b);
  for (let i = 0; i < n; i++) { for (let k = 0; k < i; k++) x[i] -= L[(n * i) + k] * x[k]; x[i] /= L[(n * i) + i]; }
  for (let i = n - 1; i >= 0; i--) {
    for (let k = i + 1; k < n; k++) x[i] -= L[(n * k) + i] * x[k];
    x[i] /= L[(n * i) + i];
  }
  return x;
}
const FOLDS = 10;
function leastOf(list, ridges, shells) {
  const W = list[0].z.length, units = [], y = list.map((r) => r.y);
  list.forEach((r, i) => { if (r.flag !== 2) units.push([i, ...(r.flag ? [i + 1] : [])]); });
  const twins = units.filter((u) => u.length > 1), shellsOf = (d) => {
    const v = upTo(shells, (s) => {
      const on = d.filter((_, i) => list[i].s === s);
      return on.length ? rms(on) : null;
    });
    const first = v.find((x) => x !== null);
    return v.reduce((o, x) => [...o, x ?? o.at(-1) ?? first], []).map((x) => x || 1.0);
  };
  const ratioOf = (d) => {   // the squares of twice a twin's mean over those of its difference
    const v = shellsOf(d), at = [0.0, 0.0];
    for (const [i, j] of twins) {
      const w = v[list[i].s] ** -2;
      at[0] += w * ((d[i] + d[j]) ** 2); at[1] += w * ((d[j] - d[i]) ** 2);
    }
    return at[1] ? at[0] / at[1] : 1.0;
  };
  let d = y, mu = 1.0, out = null;
  const size = shellsOf(d);
  for (let pass = 1; pass < 4; pass++) {
    if (pass > 1) mu = ratioOf(d);
    // the first pass has one size for every shell, the root of the mean square of all the lines
    const one = rms(d), weight = pass === 1 ? size.map(() => one) : shellsOf(d);
    const w = list.map((r) => 1.0 / weight[r.s]), scale = new Float64Array(W), lines = [], root = Math.sqrt(mu);
    units.forEach(([i, j], q) => {
      const f = q % FOLDS;
      if (j === undefined) { lines.push({ f, z: list[i].z.map((x) => x * w[i]), y: y[i] * w[i], by: 1.0 }); return; }
      const [a, b] = [list[i].z, list[j].z], by = Math.sqrt((w[i] * w[j]) / 2.0);
      lines.push({ f, z: a.map((x, k) => (x + b[k]) * by), y: (y[i] + y[j]) * by, by: 1.0 },
        { f, z: a.map((x, k) => (b[k] - x) * by * root), y: (y[j] - y[i]) * by * root, by: 1.0 / mu });
    });
    // a column's own size, a twin's difference without its ratio
    for (const l of lines) l.z.forEach((x, k) => { scale[k] += x * x * l.by; });
    for (let k = 0; k < W; k++) scale[k] = scale[k] ? 1.0 / Math.sqrt(scale[k] / list.length) : 1.0;
    for (const l of lines) for (let k = 0; k < W; k++) l.z[k] *= scale[k];
    const n = lines.length, gram = new Float64Array(n * n);
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      gram[(n * i) + j] = gram[(n * j) + i] = inner(lines[i].z, lines[j].z);
    }
    // the answer of a ridge without a fold, or whole for fold 10
    const answer = (f, ridge) => {
      const on = [...lines.keys()].filter((i) => lines[i].f !== f), N = on.length, Q = new Float64Array(N * N);
      for (let i = 0; i < N; i++) {
        for (let j = 0; j <= i; j++) Q[(N * i) + j] = gram[(n * on[i]) + on[j]];
        Q[(N * i) + i] += ridge * list.length;
      }
      if (!factored(Q, N)) return null;
      const a = solved(Q, N, on.map((i) => lines[i].y)), x = new Float64Array(W);
      on.forEach((l, i) => { for (let c = 0; c < W; c++) x[c] += a[i] * lines[l].z[c]; });
      return x.map((v, c) => v * scale[c]);
    };
    const best = ridges.map((ridge) => {
      const xs = upTo(FOLDS, (f) => answer(f, ridge));
      if (xs.some((x) => !x)) return null;
      const left = new Array(list.length);
      units.forEach((u, q) => u.forEach((i) => { left[i] = y[i] - inner(list[i].z, xs[q % FOLDS]); }));
      return { ridge, left, score: mean(left.map((e, i) => (w[i] * e) ** 2)) };
    }).filter(Boolean).reduce((a, b) => (b.score < a.score ? b : a));
    d = best.left;
    out = { x: answer(FOLDS, best.ridge), ridge: best.ridge, mu };
  }
  const told = upTo(shells, (s) => d.filter((_, i) => list[i].s === s));
  return { ...out, next: ratioOf(d), shells: told.map((v) => (v.length ? rms(v) : 0.0)),
    count: told.map((v) => v.length), rows: list.length, twins: twins.length };
}
const RIDGES = [[1e-7, 1e-6, 1e-5, 1e-4], [1e-4, 1e-3, 1e-2, 1e-1]];
// the rows of a kind as the gate's least squares take them: a pull's six energies stand in the file
function pullLines(list, columns, p, t) {
  return list.map((r, i) => ({ z: columns[i][t < 4 ? 0 : 1].slice(0, R.widthOf(p, t)), s: R.shellOf(r.x), flag: 0,
    y: R.targetsOf(R.pullOf(water.step, r.e.map((x) => x / KJ)))[t] }));
}
const thirdLines = (list) => list.map((r) => ({ z: S.thirdOf(law, r.x), s: R.shellOf(r.x), flag: r.flag,
  y: r.words[27] }));
const said = (its, mine) => [near(its.mu, mine.mu), ...(mine.twins ? [near(its.next, mine.next)] : []),
  ...mine.shells.map((x, i) => (x ? near(its.shells[i], x * KJ) : 0.0))];
await test('R3', () => {
  // every group's rows in one fold, but for the pairs that a count which is no whole number of twenties leaves
  const split = [0, 1, 2].map((p) => {
    const at = new Map();
    R.pullRows(R.ofPart(rows, p)).forEach((r, i) => at.set(r.group, (at.get(r.group) ?? new Set()).add(i % FOLDS)));
    return [...at.values()].filter((v) => v.size > 1).length;
  });
  want('R3', most(split) <= 2, `the rows of ${split} pairs of the three parts stand in more than one fold`);
  const m = opened(), sets = [120, 100, 40].map((n, p) => R.pullRows(some(R.ofPart(rows, p), n)));
  R.layHead(m, rows.json);
  const mine = {}, told = [];
  for (const [p, list] of sets.entries()) {
    const columns = list.map((r) => R.columnsOf(law, r.x)), off = [];
    for (let t = 0; t < 6; t++) {
      const kind = 4 + (6 * p) + t;
      R.formKind(m, kind, R.roomed(list));
      const own = leastOf(pullLines(list, columns, p, t), RIDGES[p ? 1 : 0], M.SHELLS.pairs.length);
      const its = R.leftOf(m, kind);
      mine[kind] = own;
      want('R3', its.rows === own.rows && its.count.join() === own.count.join() && near(its.ridge, own.ridge) < 1e-9,
        `kind ${kind}: ${its.rows} rows, the ridge ${its.ridge}, the shells ${its.count}; this file has ${own.rows}, `
        + `${own.ridge}, ${own.count}`);
      off.push(...said(its, own));
    }
    want('R3', most(off) <= 1e-6, `${R.PART[p]}: the errors left out are ${most(off)} of their size off this file's`);
    told.push(`${list.length} rows of ${R.PART[p]} within ${sci(most(off))} of the errors left out`);
  }
  // each row's pull as the record says it, and as this file's own numbers do, the three parts together
  const its = sets.flat(), pulls = its.map((r) => {
    const z = R.columnsOf(law, r.x), own = R.plus(...[0, 1, 2].map((p) => R.pullBy(upTo(6, (t) => (
      inner(mine[4 + (6 * p) + t].x, z[t < 4 ? 0 : 1]))))));
    const { g, c } = R.saidOf(m, r.x, 0);
    return most([...g, ...c].map((x, k) => x - (KJ * own[k])));
  });
  want('R3', most(pulls) <= 1e-6, `the record says a pull ${most(pulls)} kJ/mol a bohr off this file's own least `
    + 'squares');
  // the own word of three
  const s = R.recordOf(opened()).word(32), all = R.ownRows(opened(), rows, rows.own.map(() => 0.0), s);
  const twins = all.slice(2 * Math.floor(rows.own.length / 2)), few = some(upTo(twins.length / 2, (i) => i), 70)
    .flatMap((i) => twins.slice(2 * i, (2 * i) + 2));
  const alone = some(twins.filter((_, i) => i % 2), 40).map((r) => ({ ...r, flag: 0, draw: 0, meets: 0.0 }));
  const list = [...alone, ...few], own = leastOf(thirdLines(list), RIDGES[1], M.SHELLS.thirds.length);
  R.formKind(m, R.OWN, R.roomed(list));
  const left = R.leftOf(m, R.OWN), off = said(left, own);
  want('R3', left.rows === own.rows && left.twins === own.twins && left.count.join() === own.count.join()
    && near(left.ridge, own.ridge) < 1e-9 && most(off) <= 1e-6, `the own word: ${left.rows} rows, ${left.twins} `
    + `twins, the ridge ${left.ridge}, mu ${left.mu}, the shells ${left.shells}; this file has ${own.rows}, `
    + `${own.twins}, ${own.ridge}, ${own.mu}, ${own.shells.map((x) => x * KJ)}`);
  const words = list.map((r) => {
    R.layRows(m, [{ x: r.x }]);
    return KJ * (m.X.r_third(0) - inner(own.x, S.thirdOf(law, r.x)));
  });
  want('R3', most(words) <= 1e-6, `the record says an own word ${most(words)} kJ/mol off this file's`);
  told.push(`${list.length} triples within ${sci(most(off))}`);
  // the whole word of a triple and of a pair, in this file's own lines, by the module's own record
  const w = opened(), record = R.recordOf(w), sums = (x) => R.plus(...R.partsBy(record, R.columnsOf(law, x)));
  const answer = (p) => R.answerBy(water, water.rest, p).a, three = triplesOf(12), two = pairsOf(12);
  const own3 = three.map((x) => {
    const seen = (a, b) => sums(ordered(x, [a, b])), [from, n] = R.numbersOf(R.OWN), z = S.thirdOf(law, x);
    return sum([[1, 2], [0, 2], [0, 1]].map(([a, b], v) => { const [p, q] = [seen(v, a), seen(v, b)];
      return (answer(R.plus(p, q)) - answer(p)) - answer(q); })) + inner(upTo(n, (i) => record.word(from + i)), z);
  }), own2 = two.map((x) => answer(sums(x)) + answer(sums(exchanged(x))));
  const apart = most([...R.wordsOf(w, three.map((x) => ({ x }))).map((v, i) => v - (KJ * own3[i])),
    ...R.wordsOf(w, two.map((x) => ({ x }))).map((v, i) => v - (KJ * own2[i]))]);
  want('R3', apart <= 1e-6, `a word of the record is ${apart} kJ/mol off this file's own lines`);
  read('R3', `a small set, ${told.join('; ')}; every pull is this file's within ${sci(most(pulls))} kJ/mol a bohr, `
    + `every own word within ${sci(most(words))} kJ/mol; ${two.length} pairs' and ${three.length} triples' words of `
    + `the record within ${sci(apart)}; the pairs that two folds hold are ${split.join(', ')}`);
});
if (WHOLE) await test('R3', () => {
  const m = opened(), bytes = () => m.u8.slice(R.RNUM4, R.RNUM4 + R.RECORD_BYTES), was = bytes(), from = cpu();
  R.formed(m, rows);
  const at = bytes().findIndex((x, i) => x !== was[i]), old = new DataView(was.buffer).getBigUint64(R.DIGEST, true);
  want('R3', at < 0, `${basename(rowsFile)} forms the digest ${R.hexOf(R.recordOf(m).digest)}, the module's is `
    + `${R.hexOf(old)}, first apart at byte ${at}`);
  read('R3', `the whole file forms ${at < 0 ? 'the module\'s record by bits' : 'another record than the module\'s'} `
    + `in ${(cpu() - from).toFixed(0)} s of processor`);
});

// ---- R4: fresh rows -----------------------------------------------------------------------------------------------
// A pair that stands aside in the file is read against what its shell's folds leave out. Of the triples every tenth
// twin of the liquid is left out of a forming of the own word here, and read by it. A shell is read where eight rows
// or more stand
const shellText = (which, s) => (M.SHELLS[which][s] === Infinity ? 'the last' : `${M.SHELLS[which][s]}`);
const FEW = 8;
await test('R4', () => {
  const m = opened(), told = [];
  let shells = 0;
  // the folds' errors stand in no module: the pairs' second order is formed again
  R.layHead(m, rows.json);
  const rooms = R.roomed(R.pullRows(R.ofPart(rows, 0)));
  for (let kind = 4; kind < 10; kind++) R.formKind(m, kind, rooms);
  const step = R.recordOf(opened()), held = new Set(R.ofPart(rows, 0).map((l) => l.x.join()));
  want('R4', R.ofPart(rows, 0, 1).every((l) => !held.has(l.x.join())), 'a pair that stands aside is in the forming');
  const pairs = R.freshOf(m, rows, step);
  pairs.forEach((v, s) => {
    if (2 * v.n < FEW) return;
    shells++;
    want('R4', v.ratio < 1.5, `the pairs to ${shellText('pairs', s)} angstrom miss by ${v.ratio} times what the `
      + 'folds leave out');
  });
  told.push(`${sum(pairs.map((v) => v.n))} pairs, ${pairs.map((v, s) => (2 * v.n < FEW ? null
    : `${v.ratio.toFixed(2)} to ${shellText('pairs', s)}`)).filter(Boolean).join(', ')}`);
  const w = opened(), s = R.recordOf(w).word(32), all = R.ownRows(w, rows, R.ownWords(w, rows.own), s);
  const from = rows.own.length, aside = (i) => i >= from && Math.floor((i - from) / 2) % 10 === 5;
  const fresh = all.filter((_, i) => aside(i)), t = opened();
  R.layHead(t, rows.json);
  R.formKind(t, R.OWN, R.roomed(all.filter((_, i) => !aside(i))));
  const left = R.leftOf(t, R.OWN).shells, by = left.map(() => []);
  fresh.forEach((r) => { R.layRows(t, [{ x: r.x }]); by[R.shellOf(r.x)].push(KJ * (t.X.r_third(0) - r.words[27])); });
  const ratio = by.map((v, i) => (v.length < FEW ? null : rms(v) / left[i]));
  ratio.forEach((r, i) => {
    if (r === null) return;
    shells++;
    want('R4', r < 1.5, `the triples to ${shellText('thirds', i)} angstrom miss by ${r} times what the folds leave `
      + 'out');
  });
  told.push(`${fresh.length / 2} twins of triples, ${ratio.map((r, i) => (r === null ? null
    : `${r.toFixed(2)} to ${shellText('thirds', i)}`)).filter(Boolean).join(', ')}`);
  want('R4', shells >= 12, `${shells} shells are read`);
  read('R4', `the miss over what the folds leave out, a shell: ${told.join('; ')}; the bar is 1.5`);
});

// ---- R5: alone ----------------------------------------------------------------------------------------------------
await test('R5', () => {
  const m = opened(), out = (x) => { const d = x.at(-9) - x[0]; return pushed(x, 60.0 - d); };
  const [two, three] = [pairsOf(40), triplesOf(40)].map((l) => R.wordsOf(m, l.map((x) => ({ x: out(x) }))));
  want('R5', most(two) < 1e-3, `a pair 60 bohr off has a word of ${most(two)} kJ/mol`);
  want('R5', most(three) < 1e-3, `a triple whose third water is 60 bohr off has a word of ${most(three)} kJ/mol`);
  read('R5', `60 bohr off, ${two.length} pairs have a word under ${sci(most(two))} kJ/mol and ${three.length} `
    + `triples under ${sci(most(three))}; the bar is 1e-3`);
});

// ---- R6: two solves for nineteen ----------------------------------------------------------------------------------
await test('R6', () => {
  const m = opened(), both = R.bothOf(rows), s = R.recordOf(m).word(32), own = R.ownWords(m, both.map((r) => (
    rows.own[r.of]))), by = M.SHELLS.thirds.map(() => []), size = M.SHELLS.thirds.map(() => []);
  R.movedWords(m, both).forEach((w, i) => {
    const at = R.shellOf(both[i].x);
    by[at].push(KJ * ((w / s) - own[i])); size[at].push(KJ * own[i]);
  });
  want('R6', by[0].length >= 8 && rms(by[0]) < 0.03, `in the nearest shell ${by[0].length} triples' words of two `
    + `solves miss the whole ones by ${rms(by[0])} kJ/mol`);
  read('R6', `${both.length} triples: the word of two solves misses that of nineteen by ${by.map((v) => (
    rms(v).toFixed(4))).join(', ')} kJ/mol rms a shell, of ${size.map((v) => rms(v).toFixed(3)).join(', ')}; the bar `
    + 'is 0.03 in the first');
});

// ---- R7: the refusals ---------------------------------------------------------------------------------------------
await test('R7', () => {
  const m = opened(), { X, d, u8 } = m, at = X.s_room();
  let told = 0;
  const no = (code, answer, name, ...a) => {
    const count = X.s_refused(), was = X.r_hash(), got = X[name](...a), where = `${name}(${a.join(', ')})`;
    told++;
    want('R7', got === answer && X.s_reason() === code && X.s_refused() === count + 1, `${where} gives ${got}, code `
      + `${X.s_reason()}, ${X.s_refused() - count} refusals; the brief's is ${answer}, code ${code}, 1`);
    want('R7', X.r_hash() === was, `${where} is refused, and a number of the record moved`);
  };
  const held = (o, bytes, x, body) => {
    const [f, g] = bytes === 4 ? ['getInt32', 'setInt32'] : ['getFloat64', 'setFloat64'], was = d[f](o, true);
    d[g](o, x, true); body(); d[g](o, was, true);
  };
  want('R7', R.recordOf(m).bits === R.ALL && X.r_hash() === d.getBigInt64(R.RNUM4 + R.DIGEST, true),
    'the module\'s record is not whole, or its digest is another\'s');
  // rows past the room, half a triple, an index past a list
  R.layRows(m, [{ x: rows.own[0].x }, { x: [] }]);
  for (const f of ['r_words', 'r_own', 'r_moved']) { no(12, -1, f, 2049); no(12, -1, f, -1); }
  no(12, -1, 'r_own', 1); no(6, 0.0, 'r_share', 2, 1); no(12, 0.0, 'r_share', 0, 2049);
  no(6, 0.0, 'r_pull', 2048, 0, 0); no(6, 0.0, 'r_pull', 0, 3, 0); no(6, 0.0, 'r_pull', 0, 0, 3);
  no(6, 0.0, 'r_said', 10); no(6, 0.0, 'r_third', 2048); no(6, 0.0, 'r_number', 9873);
  R.layRows(m, [{ x: rows.own[0].x, words: { 27: 0.0, 28: 1.0 } }]);
  no(12, 0.0, 'r_share', 0, 1);
  // a pull that is no number, a form or a head that does not stand, a digest that is not the numbers'
  no(3, 0.0, 'r_answer', NaN, 0.0, 0.0, 0.0, 0.0, 0.0);
  held(R.RNUM4 + (8 * 700), 8, 1.0, () => { no(13, -1, 'r_words', 1); no(13, -1, 'r_own', 2); });
  held(R.RNUM4, 4, R.ALL & ~(1 << R.OWN), () => { no(5, -1, 'r_words', 1); no(5, 0.0, 'r_third', 0); });
  held(R.RNUM4, 4, R.ALL & ~16, () => {
    no(5, -1, 'r_words', 1); no(5, -1, 'r_own', 2); no(5, 0.0, 'r_pull', 0, 0, 0);
  });
  held(R.RNUM4 + 128, 8, 0.0, () => {
    no(5, 0.0, 'r_answer', 0.0, 0.0, 0.0, 0.0, 0.0, 0.0); no(5, 0.0, 'r_held', 0.0, 0.0, 0.0, 0.0, 0.0);
    no(5, -1, 'r_moved', 1); no(5, 0.0, 'r_share', 0, 1);
  });
  // the forming: each head's own kinds, a kind twice, calls out of order
  const law5 = u8.slice(S.SNUM5, S.SNUM5 + 128);
  no(5, -1, 's_open', 4, 0);
  u8.set(law5, at);
  want('R7', X.s_head() === 0, 's_head refuses the head of S5s\'s record');
  no(5, -1, 's_open', 4, 0); no(5, -1, 's_open', 22, 0);
  R.layHead(m, rows.json);
  no(5, -1, 's_open', 0, 0); no(5, -1, 's_open', 23, 0); no(5, -1, 's_open', 20, 1);
  const list = R.pullRows(some(R.ofPart(rows, 2), 24));
  R.formKind(m, 20, R.roomed(list));
  no(5, -1, 's_open', 20, 0);
  want('R7', X.s_open(21, 0) === 0, 's_open(21, 0) is refused');
  R.layRows(m, list);
  no(12, -1, 's_sum', 2049);
  want('R7', X.s_sum(12) === 0, 'a room of twelve rows is refused');
  no(3, -1, 's_close');
  R.layRows(m, [{ x: rows.own[0].x }]);
  no(5, -1, 'r_words', 1);
  read('R7', `${told} calls refused by the codes 3, 5, 6, 12 and 13`);
});
// the regime
await test('R7', () => {
  want('R7', WebAssembly.Module.imports(mod).length === 0, 'the module imports');
  const { memory } = R.FRESH(mod).X, pages = memory.buffer.byteLength / 65536;
  let grew = true;
  try { memory.grow(1); } catch { grew = false; }
  want('R7', pages === R.PAGES && !grew, `the memory holds ${pages} pages, the map ${R.PAGES}${grew ? ', and it grows'
    : ''}`);
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want('R7', v.status === 0, `wasm-tools validate: ${String(v.stderr || v.error).trim().slice(0, 200)}`);
  const names = (x) => WebAssembly.Module.exports(x).map((e) => e.name), got = names(mod);
  const was = names(new WebAssembly.Module(readFileSync(join(here, 'kernel_s5s.wasm'))));
  const lost = was.filter((n) => !got.includes(n)), more = got.filter((n) => !was.includes(n));
  const own = ['head', 'answer', 'held', 'words', 'own', 'moved', 'share', 'pull', 'said', 'third', 'number', 'hash',
    'columns'].map((n) => `r_${n}`);
  want('R7', !lost.length && [...own].sort().join() === [...more].sort().join(), `the exports: S5s's ${lost} absent; `
    + `more than the brief's ${more.filter((n) => !own.includes(n))}; `
    + `missing ${own.filter((n) => !more.includes(n))}`);
  // the regions that the text names stand where the scripts have them, and none runs into the next
  const wat = readFileSync(join(here, 'src_s4r', '00_memory.wat'), 'utf8');
  const base = Object.fromEntries([...wat.matchAll(/\(global \$(\w+)\s+i32 \(i32\.const (0x[0-9A-Fa-f]+|\d+)\)\)/g)]
    .map((x) => [x[1], Number(x[2])]));
  R.REGIONS.forEach(([n, a, size], i) => {
    const next = R.REGIONS[i + 1]?.[1] ?? pages * 65536;
    want('R7', base[n] === a && a % 16 === 0 && a + size <= next, `the region ${n} stands at ${base[n]}, the map's `
      + `${a}, and ends at ${a + size} before ${next}`);
  });
  want('R7', S.PAGES * 65536 <= R.REGIONS[0][1], 'the first region stands on a page of S5s\'s');
  read('R7', `${got.length} exports, S5s's and ${more.length} more, ${pages} pages, no import, ${R.REGIONS.length} `
    + 'regions past S5s\'s last page');
});

// ---- the lines ----------------------------------------------------------------------------------------------------
if (!WHOLE && GATES.includes('R3')) read('R3', 'the whole file not formed (--no-whole)');
let cost = 'not read (--no-cost)';
if (COST) await test('R7', () => {
  const BAR = { form: 120, words: 60 }, middle = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
  const of = (what) => middle(upTo(5, () => {
    const v = spawnSync(process.execPath, [me, wasmPath, '--rows', rowsFile, '--spend', what], { encoding: 'utf8' });
    need(v.status === 0, `a process of the cost ends in ${v.status}: ${String(v.stderr).trim().split('\n').pop()}`);
    return +v.stdout;
  }));
  const [form, words] = Object.keys(BAR).map(of), over = form < BAR.form && words < BAR.words;
  cost = `the forming ${form.toFixed(1)} s, the words of ${MANY.thirds} triples and ${MANY.pairs} pairs `
    + `${words.toFixed(1)} s of processor, the median of five processes, FR5, the bars ${BAR.form} and ${BAR.words}`
    + `${over ? '' : ': over a bar'}`;
  want('R7', over, `FR5: ${cost}`);
});
for (const g of GATES) {
  // a red test's own readings stand after its miss
  const all = (reads[g] ?? []).join('; ');
  console.log(`${g} ${ALL[g]}: ${g in fails ? `FAIL (${fails[g]}${all && `; read: ${all}`})` : `PASS (${all})`}`);
}
const green = GATES.filter((g) => !(g in fails)).length, seconds = ((performance.now() - t0) / 1000).toFixed(0);
console.log(`the gate took ${seconds} s`);
console.log(`S4r kernel gates: ${green}/${GATES.length} (${records} records)`);
console.log(`cost: ${cost}`);
process.exit(green === GATES.length ? 0 : 1);
