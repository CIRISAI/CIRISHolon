// The readings of the pressed walks (briefs/PRESSED.md, P2): it reads the kept walks of a folder and forms
// pressed.json of them, by which examples/sheet6b.rs of holon-kernel-ref lays the pressed sheet. It walks nothing.
//
//   node readings6b.mjs [DIR] [--out FILE] [--from PS]    (from engine/kernel)
//     DIR         the folder of the kept walks; water_runs/pressed
//     --out FILE  writes pressed.json to FILE. Without it the readings are printed
//     --from PS   leaves the rows of the first PS ps out of the walks' printed means; 0
//
// A kept walk is a file of press6b.mjs, a line a row. A row is a mean over the time since the row before it, and
// COLUMNS of press6b.mjs names its numbers. Four tables of the walks' means are printed first, an error with each:
// the liquids, the fronts of either ice, and the ices. A liquid is read from its second stage, `on`, alone, and
// press6b.mjs says why. A front that has molten whole is a liquid from there on.
//
// Then stands what pressed.json holds, a line a row there:
//   liquid    the density of every liquid walk by the height of its slab, as liquid6b.mjs finds it
//   vi, vii   the density and the whole energy of an ice, by two thicknesses of one crystal
//   ties      a pressure, GPa, and the temperature at which an ice melts there, with its error, K. All fronts of an
//             ice find them together, and what each front says is printed before them
// Its head holds the join, Pa, where the present water's function gives way, and the sheet's top and coldest row.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FEWEST, JOIN, dot, inverseOf, least, liquidOf, mean, sum } from './liquid6b.mjs';
import { COLUMNS, KEPT, draws, unitsOf } from './press6b.mjs';

const pairsOf = (v) => Array.from({ length: Math.floor(v.length / 2) }, (_, i) => 0.5 * (v[2 * i] + v[(2 * i) + 1]));

// ---- a mean and its error -----------------------------------------------------------------------------------------
// the error of a mean of numbers that know nothing of each other: their scatter over the root of their count
const alone = (v) => {
  const m = mean(v);
  return Math.sqrt(sum(v.map((x) => (x - m) ** 2)) / ((v.length - 1) * v.length));
};
// Rows that follow each other hang together. The error is the larger of two: the rows' own, and the one of the means
// of two rows each. It is NaN for a single row
export function errorOf(v) {
  const pairs = pairsOf(v);
  return pairs.length > 1 ? Math.max(alone(v), alone(pairs)) : alone(v);
}
// The means of a walk by the names of its columns, [mean, error] each, over its rows past `from` ps. A row's order is
// the mean of its ten numbers. A column that the walk does not read is left out
export function meansOf(j, from = 0) {
  const rows = j.rows.filter((row) => row[0] > from), means = {};
  COLUMNS[j.kind].forEach(([name], i) => {
    const v = rows.map((row) => (Array.isArray(row[i]) ? mean(row[i]) : row[i]));
    if (i > 0 && v.length && v.every(Number.isFinite)) means[name] = [mean(v), errorOf(v)];
  });
  return { rows: rows.length, means };
}

// ---- the kept walks -----------------------------------------------------------------------------------------------
// every kept walk of a folder, by its crystal, its push, its temperature, its thickness and its seed
const SORTED = [(j) => j.crystal, (j) => j.gpa, (j) => j.kelvin, (j) => j.n, (j) => j.seed];
export function walksOf(dir = KEPT) {
  const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
  const all = files.map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
  return all.filter((j) => j.unit && j.rows).sort((x, y) => {
    const by = SORTED.find((of) => of(x) !== of(y));
    return by ? (by(x) < by(y) ? -1 : 1) : 0;
  });
}
// A front has molten whole where the ten numbers of its order come to less than GONE in a row. A melt between the
// walls gives 1.0 by ice VII's waves. The rows past the ps of MOLTEN are then a liquid's, and past the first such row
// where a front is not named there
const GONE = { vii: 1.2, vi: 1.1 };
export const MOLTEN = { 'front:420:2.5:3': 10, 'front:460:2.5:3': 8, 'front:560:5.07:3': 8, 'front:620:5.07:3': 5 };
const [ENERGY, ORDER] = ['energy', 'order'].map((x) => COLUMNS.front.findIndex(([name]) => name === x));
const isFront = (j) => ['front', 'front6', 'on6'].includes(j.kind), ice = (row) => sum(row[ORDER]);
export function moltenAt(j) {
  const row = isFront(j) && j.rows.find((x) => ice(x) < GONE[j.crystal]);
  return row ? MOLTEN[j.unit] ?? row[0] : undefined;
}

// ---- the melting places -------------------------------------------------------------------------------------------
// The side of a front that grows tells on which side of the melting line it stands. A front is read by two drifts,
// each the slope of a straight line through the rows of a walk: the sum of its order, which is the ice's share, and
// its energy. All fronts of an ice are held together to one law of growth, after Wilson and Frenkel:
//     the order's drift is A(p) e^(−Q (1/T − 1/Tm(p))) (1 − e^(S (T − Tm(p))/T)), and the energy's is −C times it.
// Tm is the melting place and A the speed there, a number each for every pressure. Q and C are one number an ice. S
// stands for the entropy of melting over the gas constant. It is chosen, and Tm is told for the two of BESIDE as well
const S = 2, BESIDE = [1.5, 3];
// A front is read in its stretches: its own walk from FROM ps on, and all of the walk that takes it further, `on6`.
// Their drifts are set together by their errors. A front of ice VII that has molten whole is left out. One of ice VI
// is read up to the row whose order comes within NEAR of GONE. A stretch of fewer than LEAST rows is none
const FROM = 2, NEAR = 0.4, LEAST = 4;
// what the drifts of a walk differ by from its twin's, the order's and the energy's, times the root of the ps read.
// No drift counts as surer. It comes to 0.02 a ps over twelve
const WANDER = 0.07;
// The error of Tm is the larger of two. One is by the slopes of the fit, widened where the law misses the drifts by
// more than their errors. The other is by the fronts drawn again: DRAWS times as many of each pressure as stand are
// drawn from them, with repeats, and fitted, and it is half of what the middle 68 in 100 of their Tm span
const DRAWS = 200, SEED = 3;

// the slope of a straight line through v at the times t, and its error by what two rows each miss it by, or by what
// one row each does where they are six or fewer
function slopeOf(t, v) {
  const at = mean(t), m = mean(v), dt = t.map((x) => x - at), w = dot(dt, dt);
  const slope = dot(dt, v.map((y) => y - m)) / w, miss = v.map((y, i) => y - m - (slope * dt[i]));
  const [k, by] = v.length > 6 ? [2, pairsOf(miss)] : [1, miss];
  return [slope, Math.sqrt((k * dot(by, by)) / Math.max(by.length - 2, 1) / w)];
}
// the rows of a front, a list for each of its stretches
function stretchesOf(walks, j) {
  const further = walks.filter((x) => x.from === j.unit).map((x) => x.rows), read = [], gone = GONE[j.crystal];
  for (const rows of [j.rows.filter((row) => row[0] >= FROM), ...further]) {
    const whole = !rows.some((row) => ice(row) < gone);
    const held = whole ? rows : rows.slice(0, rows.findIndex((row) => ice(row) < gone + NEAR));
    if (held.length >= LEAST) read.push(held);
    if (!whole) break;
  }
  return read;
}
// a drift by the rows of each stretch, [drift, error], a ps
function driftOf(stretches, of) {
  const v = stretches.map((rows) => {
    const t = rows.map((row) => row[0]), [d, e] = slopeOf(t, rows.map(of));
    return [d, Math.hypot(e, WANDER / Math.sqrt(t.at(-1) - t[0] + 1))];
  }), w = v.map(([, e]) => 1 / (e * e));
  return [dot(w, v.map(([d]) => d)) / sum(w), 1 / Math.sqrt(sum(w))];
}
// the fronts of an ice with the ps that are read and the two drifts of each
export function frontsOf(walks, crystal) {
  const own = walks.filter((j) => j.kind.startsWith('front') && j.crystal === crystal);
  return own.filter((j) => j.kind === 'front6' || !moltenAt(j)).flatMap((j) => {
    const read = stretchesOf(walks, j);
    return read.length ? [{ unit: j.unit, T: j.kelvin, p: j.gpa, ps: sum(read.map((rows) => rows.length)),
      order: driftOf(read, ice), energy: driftOf(read, (row) => row[ENERGY]) }] : [];
  });
}
// The melting places of an ice by all its fronts: for each pressure Tm and its two errors, and the law's numbers. It
// is null where the fronts are too few
export function meltsOf(walks, crystal) {
  const F = frontsOf(walks, crystal), P = [...new Set(F.map((f) => f.p))].sort((a, b) => a - b), k = P.length;
  if (F.length <= k + 1) return null;
  const at = F.map((f) => P.indexOf(f.p)), held = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  // x holds Tm and ln A by the pressures, then Q in thousands of kelvins, and ln C. ln A counts from −6 to 4 and Q
  // from 0 to 12 alone
  const grows = (x, i, s) => {
    const { T } = F[i], Tm = x[at[i]], A = Math.exp(held(x[k + at[i]], -6, 4)), Q = 1000 * held(x[2 * k], 0, 12);
    return A * Math.exp(-Q * ((1 / T) - (1 / Tm))) * (1 - Math.exp((s * (T - Tm)) / T));
  };
  const middles = P.map((p) => mean(F.filter((f) => f.p === p).map((f) => f.T)));
  const start = [...middles, ...P.map(() => Math.log(0.5)), 1.5, Math.log(0.6)];
  const size = start.map((_, i) => (i < k ? 10 : 0.5));
  // a front counts as often as it is drawn
  const fit = (s, from = start, times = F.map(() => 1)) => least((x) => F.flatMap(({ order, energy }, i) => {
    const d = grows(x, i, s), w = Math.sqrt(times[i]);
    return [(w * (order[0] - d)) / order[1], (w * (energy[0] + (Math.exp(x[2 * k + 1]) * d))) / energy[1]];
  }), from, size);
  const { x, r, J } = fit(S), chi2 = dot(r, r), free = r.length - x.length, wide = Math.max(1, chi2 / free);
  const inverse = inverseOf(J);
  const u = draws(SEED), drawn = Array.from({ length: DRAWS }, () => {
    const times = F.map(() => 0);
    P.forEach((p) => {
      const of = F.flatMap((f, i) => (f.p === p ? [i] : []));
      of.forEach(() => { times[of[Math.floor(u() * of.length)]]++; });
    });
    return fit(S, x, times).x;
  });
  const beside = BESIDE.map((s) => fit(s).x), melts = P.map((p, q) => {
    const v = drawn.map((y) => y[q]).sort((a, b) => a - b), part = (f) => v[Math.round(f * (DRAWS - 1))];
    const slopes = size[q] * Math.sqrt(inverse[q][q] * wide), again = 0.5 * (part(0.84) - part(0.16));
    return { p, T: x[q], error: Math.max(slopes, again), slopes, again, beside: beside.map((y) => y[q]) };
  });
  return { ice: crystal, melts, chi2, free, Q: 1000 * x[2 * k], C: Math.exp(x[(2 * k) + 1]),
    fronts: F.map((f, i) => ({ ...f, law: grows(x, i, S) })) };
}
// the ties of the two ices to the liquid, as pressed.json holds them
const tenth = (x) => Math.round(10 * x) / 10;
export const tiesOf = (found) => found.flatMap(({ ice: a, melts }) => melts.map(({ p, T, error }) => (
  { a, b: 'liquid', p, T: [tenth(T), tenth(error)] })));

// ---- pressed.json -------------------------------------------------------------------------------------------------
// g/cm3 of a water in an angstrom^3; the sheet's top, GPa, and the coldest row that is asked of it, K
const WATER = 29.9146, TOP = 7.5, COLD = 170;
// The liquid: every second stage, and the four fronts of MOLTEN past their ps. front:460:3.5:3 melts at its end and
// leaves a single row, which has no error. The molten fronts of ice VI are read for the melting places alone
export function liquidsOf(walks) {
  const all = walks.filter((j) => j.kind === 'on' || j.unit in MOLTEN).map((j) => {
    const { walls, middle, gap } = meansOf(j, MOLTEN[j.unit]).means;
    return { unit: j.unit, T: j.kelvin, room: (j.n * WATER) / (j.side ** 2), push: walls, middle, gap };
  });
  return all.length < FEWEST ? null : liquidOf(all);
}
// An ice stands in two walks of one crystal, one stack of its cells high and two. The walls and the faces bear the
// same in both, so the second less the first is the crystal's inside. Both heights are first brought to one push on
// the walls, by the ice's stiffness along it, GPa. A row stands at the mean of its three pushes. No error counts as
// less than FLOOR's, of a density, g/cm3, and of an energy, kJ/mol
const stiffOf = (gpa) => 40 + (8 * gpa), FLOOR = { rho: 0.002, e: 0.03 };
function insideOf(thin, thick) {
  const two = [thin, thick].map((j) => ({ n: j.n, ...meansOf(j).means })), [a, b] = two, more = b.n - a.n;
  const walls = mean(two.map((x) => x.walls[0])), sides = mean(two.map((x) => x.sides[0])), M = stiffOf(thin.gpa);
  const high = ({ gap, walls: [p] }) => gap[0] * (1 + ((p - walls) / M)), each = (thin.side ** 2) / more;
  const v = each * (high(b) - high(a)), e = ((b.whole[0] * b.n) - (a.whole[0] * a.n)) / more;
  const dv = each * Math.hypot(...two.flatMap(({ gap, walls: [, dp] }) => [gap[1], (gap[0] * dp) / M]));
  const de = Math.hypot(...two.map(({ whole, n }) => whole[1] * n)) / more;
  return { unit: thin.unit.replace(/:1$/, ''), T: thin.kelvin, p: (walls + (2 * sides)) / 3, walls, sides,
    rho: [WATER / v, Math.max((WATER * dv) / (v * v), FLOOR.rho)], e: [e, Math.max(de, FLOOR.e)] };
}
// the rows of an ice, the coldest first
export const icesOf = (walks, crystal) => walks.filter((j) => j.kind === 'ice' && j.crystal === crystal)
  .flatMap((thin) => {
    const thick = thin.stacks === 1 && walks.find((j) => j.unit === thin.unit.replace(/:1$/, ':2'));
    return thick ? [insideOf(thin, thick)] : [];
  }).sort((a, b) => a.T - b.T || a.p - b.p);
// all that is read of the walks, the liquid null where its walks are too few; pressed.json's numbers of it, which
// want the liquid; and its text
export const readOf = (walks) => ({ liquid: liquidsOf(walks), vi: icesOf(walks, 'vi'), vii: icesOf(walks, 'vii'),
  melts: ['vii', 'vi'].map((crystal) => meltsOf(walks, crystal)).filter(Boolean) });
export function pressedOf({ liquid, vi, vii, melts }) {
  if (!liquid) throw new Error(`pressed.json wants ${FEWEST} walks of the liquid or more`);
  const to = (x, k) => Number(x.toFixed(k)), row = ({ T, p, rho, e }) => ({ T, p: to(p, 4),
    rho: rho.map((x) => to(x, 5)), ...(e && { e: e.map((x) => to(x, 4)) }) });
  return { join: JOIN, top: TOP, cold: COLD, liquid: liquid.rows.map(row), vi: vi.map(row), vii: vii.map(row),
    ties: tiesOf(melts) };
}
const spaced = (x) => JSON.stringify(x).replace(/[:,]/g, '$& ');
export function textOf({ join: pj, top, cold, ...lists }) {
  const of = Object.entries(lists).map(([name, rows]) => `"${name}": [\n  ${rows.map(spaced).join(',\n  ')}\n ]`);
  return `{\n ${spaced({ join: pj, top, cold }).slice(1, -1)},\n ${of.join(',\n ')}\n}\n`;
}

// ---- what is printed ----------------------------------------------------------------------------------------------
// a table: its title, the walks that it takes, the columns of theirs that it leaves out, and the ps past which it
// takes a walk's rows
const TABLES = [
  ['the liquids', (j) => j.kind === 'on' || moltenAt(j), ['layers'], (j) => moltenAt(j)],
  ['the fronts of ice VII', (j) => j.kind === 'front', ['sides']],
  ['the fronts of ice VI', (j) => j.kind === 'front6' || j.kind === 'on6', ['sides', 'layers']],
  ['the ices', (j) => j.kind === 'ice', []],
];
const WIDE = 17, told = (at, places) => {
  if (!at) return 'none';
  return `${at[0].toFixed(places)} ± ${Number.isFinite(at[1]) ? at[1].toFixed(places) : 'none'}`;
};
function printed([title, takes, not, past = () => 0], walks, from) {
  const of = walks.filter(takes);
  if (!of.length) return;
  const columns = COLUMNS[of[0].kind].slice(1).filter(([name]) => !not.includes(name));
  const heads = columns.map(([name, unit]) => (unit ? `${name}, ${unit}` : name).padStart(WIDE));
  console.log(`\n${title}, ${of.length}`);
  console.log(['unit'.padEnd(24), 'waters', 'rows', ...heads].join(' '));
  for (const j of of) {
    const { rows, means } = meansOf(j, Math.max(from, past(j) ?? 0));
    const cells = columns.map(([name, , places]) => told(means[name], places).padStart(WIDE));
    console.log([j.unit.padEnd(24), `${j.n}`.padStart(6), `${rows}`.padStart(4), ...cells].join(' '));
  }
}
const line = (cells) => console.log(cells.map((x, i) => (i ? x.padStart(WIDE) : x.padEnd(24))).join(' '));
function toldLiquid({ all, taken, rows }) {
  console.log(`\nthe liquid by the heights of its slabs, ${rows.length} walks. The forms of its volume:`);
  for (const f of all) {
    const form = f.form.map((d, i) => `C${i + 2} ${d < 0 ? 'none' : `of degree ${d}`}`).join(', ');
    console.log(`  ${form.padEnd(30)} chi2 ${f.chi2.toFixed(1)} for ${f.free}, ${f.left.toFixed(3)} on readings left `
      + `out, least cp ${f.cp.toFixed(0)} and cv ${f.cv.toFixed(0)} J/kg/K${f === taken ? ', taken' : ''}`);
  }
  line(['unit', 'K', 'GPa', 'density, g/cm3', 'by the gap', 'in the middle', 'by the form']);
  for (const { unit, T, p, rho, height, middle, law } of rows) {
    line([unit, `${T}`, p.toFixed(4), told(rho, 4), ...[height, middle, law].map((x) => x.toFixed(4))]);
  }
}
function toldIce(name, rows) {
  if (!rows.length) return;
  console.log(`\nice ${name.toUpperCase()} by two thicknesses, ${rows.length}`);
  line(['unit', 'K', 'GPa', 'walls, GPa', 'sides, GPa', 'density, g/cm3', 'whole, kJ/mol']);
  for (const { unit, T, p, walls, sides, rho, e } of rows) {
    line([unit, `${T}`, ...[p, walls, sides].map((x) => x.toFixed(4)), told(rho, 4), told(e, 3)]);
  }
}
function toldMelts({ ice: name, melts, chi2, free, Q, C, fronts }) {
  console.log(`\nice ${name.toUpperCase()} beside its melt, ${fronts.length} fronts by one law of growth: chi2 `
    + `${chi2.toFixed(1)} for ${free}, Q ${Q.toFixed(0)} K, C ${C.toFixed(3)} kJ/mol`);
  for (const { p, T, error, slopes, again, beside } of melts) {
    const others = beside.map((x, i) => `S ${BESIDE[i]}: ${x.toFixed(1)} K`).join(', ');
    console.log(`  ${p.toFixed(2)} GPa: ${told([T, error], 1)} K. The error is ${slopes.toFixed(1)} by the slopes `
      + `and ${again.toFixed(1)} by the draws. ${others}`);
  }
  line(['unit', 'ps read', 'order, a ps', 'by the law', 'kJ/mol a ps', 'by the law']);
  for (const { unit, ps, order, energy, law } of fronts) {
    line([unit, `${ps}`, told(order, 3), law.toFixed(3), told(energy, 3), (-C * law).toFixed(3)]);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2), flags = ['--from', '--out'];
  const [from, out] = flags.map((x) => (argv.includes(x) ? argv[argv.indexOf(x) + 1] : undefined));
  const dir = argv.find((x, k) => !x.startsWith('--') && !flags.includes(argv[k - 1]));
  const walks = walksOf(dir ? resolve(dir) : KEPT), all = readOf(walks);
  if (out) {
    const pressed = pressedOf(all), count = ['liquid', 'vi', 'vii', 'ties'].map((x) => `${pressed[x].length} ${x}`);
    writeFileSync(out, textOf(pressed));
    console.log(`${out}: ${count.join(', ')}, by ${walks.length} walks of ${unitsOf().length} units`);
  } else {
    for (const table of TABLES) printed(table, walks, Number(from ?? 0));
    const first = walks.filter((j) => j.on && !walks.some((x) => x.unit === j.on)).map((j) => j.unit);
    if (first.length) console.log(`\nnot read, for their second stages are not kept: ${first.join(', ')}`);
    if (!walks.length) console.log('no kept walk stands');
    if (all.liquid) toldLiquid(all.liquid);
    toldIce('vi', all.vi); toldIce('vii', all.vii); all.melts.forEach(toldMelts);
    if (all.melts.length) console.log(`\nthe ties\n${tiesOf(all.melts).map((x) => JSON.stringify(x)).join('\n')}`);
  }
}
