// The readings of the pressed walks (briefs/PRESSED.md, P2): it reads the kept walks of a folder and forms
// pressed.json of them, by which examples/sheet6b.rs of holon-kernel-ref lays the pressed sheet. It walks nothing.
//
//   node readings6b.mjs [DIR] [--out FILE] [--from PS]    (from engine/kernel)
//     DIR         the folder of the kept walks; water_runs/pressed
//     --out FILE  writes pressed.json to FILE. Without it the readings are printed
//     --from PS   leaves the rows of the first PS ps out of the walks' printed means; 0
//
// A kept walk is a file of press6b.mjs, a line a row. A row is a mean over the time since the row before it, and
// COLUMNS of press6b.mjs names its numbers. Nine tables of the walks' means are printed first, an error with each:
// the liquids, the thick cores, the thin ones and the fronts of either ice, ice VII's cores of other sizes, and the
// ices. A liquid is read from its second stage, `on`, alone, and press6b.mjs says why. A front that has molten whole
// is a liquid from there on.
//
// Then stands what pressed.json holds, a line a row there:
//   liquid    the density of every liquid walk by the height of its slab, as liquid6b.mjs finds it
//   vi, vii   the density and the whole energy of an ice, by two thicknesses of one crystal
//   ties      a pressure, GPa, and the temperature at which an ice melts there, with its error, K. All thick cores of
//             an ice find them together. A pressure at which they find none has no tie. Where ice VII's cores of
//             other sizes say that ten layers of ice are too few, its ties stand higher (liftOf). What each core says
//             is printed before them. Beside them stand the places by either face of the thick cores alone, by the
//             thin cores, by the older fronts and by ice VII's cores of other sizes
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
// The side of a front that grows tells on which side of the melting line it stands. A core's crystal stands between
// two layers of its melt and touches no wall, so both of its faces are fronts. The first cores, THIN, have two melts
// of some 12 angstrom, between a face and a wall. At like temperatures their ice melts faster than that of the thick
// ones, whose melts are half as thick again and more. So the thick cores give the melting places, and the thin ones
// stand beside them as the check of size. A core is read by two drifts, each the slope of a straight line through the
// rows of a walk: its order, which is the ice's share, and its energy. All cores of one thickness and of one ice are
// held together to one law of growth, after Wilson and Frenkel:
//     the order's drift is A(p) e^(−Q (1/T − 1/Tm(p))) (1 − e^(S (T − Tm(p))/T)), and the energy's is −C times it.
// Tm is the melting place and A the speed there, a number each for every pressure. Q and C are one number an ice. S
// stands for the entropy of melting over the gas constant. It is chosen, and Tm is told for the two of BESIDE as well
const S = 2, BESIDE = [1.5, 3], THICK = ['thick', 'thick6'], THIN = ['core', 'core6'];
// An order is read from FROM ps on, and a core's energy past SETTLED ps. For a melt goes on settling after 1,500 K:
// the energy of the liquids' first stages at 300 K still moves after 6 to 10 ps, and beside an ice that would be read
// as its growth. The walk that takes a core further, `oncore`, begins the spread anew, and its first ps, FRESH, gives
// no energy: that lies some 0.15 kJ/mol under the later ones. The drifts of the two stretches are set together by
// their errors. A stretch of fewer than LEAST rows is none. A core's order is the sum over its fine slices, as tenths
// of the height. One that comes under WHOLLY has molten whole, for a melt beside ice VII gives 1.4 to 1.7 so and one
// beside ice VI 1.3 to 1.4. (A thick core of ice VI begins at 2.6, for a third of its height is ice, and the others
// at 2.9 to 5.2.) It is read up to the row whose order keeps less than SPENT of what the first row has over the least
// one
const FROM = 2, SETTLED = 10, FRESH = 1, LEAST = 4, SPENT = 0.25;
const WHOLLY = { core: 2, core6: 2, thick: 2, thick6: 1.65, size: 2 };
// what a slice of a crystal has over one of its melt in the order. By it a drift of the order is told as the speed of
// one face
const OVER = { vii: 0.8, vi: 0.4 };
// the Q, K, by which a melt alone slows: of the spreading of its waters at the three pressures, 12 walks an ice's
// melt, on trial and not kept here. The places by it are told beside the cores' own
const SPREADING = { vii: 1590, vi: 1516 };
// The older fronts stand beside the cores and give no tie. Their crystal stands on a wall, and the wall takes order
// from it at every temperature. So a front is read by the side of its melt alone, by the order of its ten slices from
// SIDE up. It is read in its stretches: its own walk, and all of the walk that takes it further, `on6`. Their drifts
// are set together by their errors. A front of ice VII that has molten whole is left out. One of ice VI is read up to
// the row whose order comes within NEAR of GONE
const SIDE = 4, NEAR = 0.4;
// what the drifts of a walk differ by from its twin's, the order's and the energy's, times the root of the ps read.
// No drift counts as surer. It comes to 0.02 a ps over twelve
const WANDER = 0.07;
// The error of Tm is the larger of two. One is by the slopes of the fit, widened where the law misses the drifts by
// more than their errors. The other is by the walks drawn again: DRAWS times as many of each pressure as stand are
// drawn from them, with repeats, and fitted, and it is half of what the middle 68 in 100 of their Tm span
const DRAWS = 200, SEED = 3;
// A place is a reading between the temperatures that were walked at its push, or within REACH kelvins of them, the
// step from one to the next. Farther out the law of growth is only carried on. Such a pressure has no place
const REACH = 10;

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
// The cores of an ice with the ps that are read and their drifts, by the fine slices of one part of the height. The
// energy is the whole core's, so no half has it, and no core that has molten whole too soon. `left` says that ice is
// left at the end. `settled` is the end of the ps of a first stretch whose energies are not read. `kinds` are the
// thick cores or the thin ones, or both
const [FINE, GAP, PUSH] = ['fine', 'gap', 'walls'].map((x) => COLUMNS.core.findIndex(([name]) => name === x));
// K a GPa: how an ice's melting place moves with the push, by the sheet's own lines where the ties stand. The second
// steering's walls push by more than what is asked, some 0.02 to 0.06 GPa where an ice stands and up to 0.2 where it
// melts: they yield by the share of a miss that falls on each water that touches them, and more waters touch where
// the push is high. So a walk has the melting place of its own mean push, and the place that is told is the one at
// the push that is asked
const LINE = { vii: 45, vi: 55 };
const overOf = (stages, { gpa }) => mean(stages.flat().map((row) => row[PUSH])) - gpa;
const WHOLE = [0, 24], LOWER = [0, 12], UPPER = [12, 24];
// a core's set: its kind, or where that is `size` the cells of its box, side and height, and the layers of its ice
const setOf = (j) => (j.kind === 'size' ? [j.na, j.nz, Math.round(2 * j.nz * j.keep)].join(':') : j.kind);
const share = (row, part) => (10 * sum(row[FINE].slice(...part))) / row[FINE].length;
export function coresOf(walks, crystal, { kinds = THICK, part = WHOLE, settled = SETTLED } = {}) {
  const own = walks.filter((j) => j.crystal === crystal), enough = (rows) => rows.length >= LEAST;
  return own.filter((j) => kinds.includes(j.kind)).flatMap((j) => {
    const first = j.rows.filter((row) => row[0] >= FROM), then = own.filter((x) => x.from === j.unit);
    const stages = [first, ...then.map((x) => x.rows)];
    const has = stages.flat().map((row) => share(row, WHOLE)), least = Math.min(...has);
    const spent = (x) => x < least + (SPENT * (has[0] - least));
    const end = least < WHOLLY[j.kind] ? has.findIndex(spent) : has.length;
    const read = stages.map((rows, i) => rows.slice(0, Math.max(0, end - (i ? first.length : 0))));
    const late = read.map((rows, i) => rows.filter((row) => row[0] > (i ? FRESH : settled))).filter(enough);
    const orders = read.filter(enough), energies = part === WHOLE ? late : [];
    return orders.length ? [{ unit: j.unit, set: setOf(j), T: j.kelvin, p: j.gpa, left: least >= WHOLLY[j.kind],
      ps: sum(orders.map((rows) => rows.length)),
      face: mean(orders.flat().map((row) => row[GAP])) / (20 * OVER[crystal]),
      over: overOf(orders, j), order: driftOf(orders, (row) => share(row, part)),
      ...(energies.length > 0 && { energy: driftOf(energies, (row) => row[ENERGY]) }) }] : [];
  });
}
// the older fronts of an ice, by the side of their melt or by another part of their ten slices
export function frontsOf(walks, crystal, part = [SIDE, 10]) {
  const own = walks.filter((j) => j.kind.startsWith('front') && j.crystal === crystal);
  return own.filter((j) => j.kind === 'front6' || !moltenAt(j)).flatMap((j) => {
    const read = stretchesOf(walks, j);
    return read.length ? [{ unit: j.unit, T: j.kelvin, p: j.gpa, ps: sum(read.map((rows) => rows.length)),
      over: overOf(read, j), order: driftOf(read, (row) => sum(row[ORDER].slice(...part))) }] : [];
  });
}
// The melting places of an ice by the drifts of its walks F: for each pressure Tm and its two errors, and the law's
// numbers. Where no walk has an energy C is none. Q is one of the numbers sought, or the one that is handed over. A
// place that is `out` is none. It is null where the walks are too few
export function meltsOf(F, crystal, Q) {
  const P = [...new Set(F.map((f) => f.p))].sort((a, b) => a - b), k = P.length, heat = F.some((f) => f.energy);
  if (F.length <= k + 1) return null;
  const at = F.map((f) => P.indexOf(f.p)), held = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  // x holds Tm and ln A by the pressures, then ln C and Q in thousands of kelvins, each where it is sought. ln A
  // counts from −9 to 4 and Q from 0 to 12 alone. A number that stands at its end is held there
  const seeks = Q === undefined, atC = 2 * k, atQ = atC + (heat ? 1 : 0);
  const Qof = (x) => (seeks ? 1000 * held(x[atQ], 0, 12) : Q), Cof = (x) => (heat ? Math.exp(x[atC]) : NaN);
  const grows = (x, i, s) => {
    const { T, over } = F[i], Tm = x[at[i]], A = Math.exp(held(x[k + at[i]], -9, 4));
    const miss = T - Tm - (LINE[crystal] * over);
    return A * Math.exp(-Qof(x) * ((1 / T) - (1 / Tm))) * (1 - Math.exp((s * miss) / T));
  };
  const middles = P.map((p) => mean(F.filter((f) => f.p === p).map((f) => f.T)));
  const start = [...middles, ...P.map(() => Math.log(0.5)), ...(heat ? [Math.log(0.6)] : []),
    ...(seeks ? [1.5] : [])];
  const size = start.map((_, i) => (i < k ? 10 : 0.5));
  // a walk counts as often as it is drawn
  const fit = (s, from = start, times = F.map(() => 1)) => least((x) => F.flatMap(({ order, energy }, i) => {
    const d = grows(x, i, s), w = Math.sqrt(times[i]);
    return [(w * (order[0] - d)) / order[1], ...(energy ? [(w * (energy[0] + (Cof(x) * d))) / energy[1]] : [])];
  }), from, size);
  const { x, r, J } = fit(S), moves = J.map((a) => dot(a, a) > 0), sought = moves.filter(Boolean).length;
  const chi2 = dot(r, r), free = r.length - sought, wide = Math.max(1, chi2 / free);
  const inverse = inverseOf(J.filter((_, i) => moves[i]));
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
    const at = F.filter((f) => f.p === p).map((f) => f.T), walked = [Math.min(...at), Math.max(...at)];
    return { p, T: x[q], error: Math.max(slopes, again), slopes, again, beside: beside.map((y) => y[q]), walked,
      out: x[q] < walked[0] - REACH || x[q] > walked[1] + REACH };
  });
  return { ice: crystal, melts, chi2, free, Q: Qof(x), C: Cof(x),
    walks: F.map((f, i) => ({ ...f, law: grows(x, i, S) })) };
}
// What stands beside the places of the thick cores, or of the thin ones, with their own Q: those by either of their
// faces alone, those by the older fronts, and their own again with the energies of all ps and with SPREADING's Q
export const besideOf = (walks, crystal, Q, kinds = THICK) => [
  ['the lower face of the cores', coresOf(walks, crystal, { kinds, part: LOWER })],
  ['the upper face', coresOf(walks, crystal, { kinds, part: UPPER })],
  ['the older fronts', frontsOf(walks, crystal)],
  [`energies from ${FROM} ps on`, coresOf(walks, crystal, { kinds, settled: FROM - 1 })],
  [`Q held at ${SPREADING[crystal]} K`, coresOf(walks, crystal, { kinds }), SPREADING[crystal]],
].map(([name, F, q = Q]) => [name, meltsOf(F, crystal, q)]);
// The check of size: how much slower one face of a thick core melts than one of a thin core, angstrom a ps, by the
// cores that were walked at the same temperature and push: for each pressure the mean over the pairs, its error and
// their number. And what one law of growth for both leaves, by the speeds of a face, for the order is told by the
// height, and the two sets' heights are not alike
const weighed = (v) => {
  const w = v.map(([, e]) => 1 / (e * e));
  return [dot(w, v.map(([d]) => d)) / sum(w), 1 / Math.sqrt(sum(w))];
};
const speed = ({ order, face }) => order.map((x) => x * face);
// the pairs of two sets of cores at like temperature and push, and the first one's speed less the second's in each
const alike = (F, G) => F.flatMap((f) => G.filter((g) => g.p === f.p && g.T === f.T).map((g) => {
  const [[a, da], [b, db]] = [f, g].map(speed);
  return { p: f.p, by: [a - b, Math.hypot(da, db)], left: f.left && g.left };
}));
const byPush = (pairs) => [...new Set(pairs.map(({ p }) => p))].sort((a, b) => a - b).map((p) => {
  const v = pairs.filter((x) => x.p === p).map(({ by }) => by);
  return { p, slower: weighed(v), pairs: v.length };
});
export function sizeOf(walks, crystal) {
  const [thick, thin] = [THICK, THIN].map((kinds) => coresOf(walks, crystal, { kinds }));
  if (!thick.length || !thin.length) return null;
  const all = [...thick, ...thin].map((f) => ({ ...f, order: speed(f),
    ...(f.energy && { energy: f.energy.map((x) => x * f.face) }) }));
  return { by: byPush(alike(thick, thin)), thin: meltsOf(thin, crystal), both: meltsOf(all, crystal) };
}
// Ice VII's thick cores have thicker melts than its thin ones, and a narrower box too. The cores of kind `size` part
// the two, and they ask whether ten layers of ice are enough. SETS has all sets of its cores: a name, the cells that
// the box is wide, the layers of ice that were held, the layers of melt beside a face, the set, and the fine slices
// that are read. The uneven cores have five layers of melt under their ice and seventeen over it, so each of their
// faces is read by itself, without the slice of the ice's middle. STEPS has what is set side by side, the first less
// the second
const SETS = {
  narrow: [6, 10, 5, '6:10:10'], seven: [7, 10, 5, '7:10:10'], eight: [8, 8, 5, '8:9:8'], lean: [6, 8, 5, '6:9:8'],
  six: [6, 10, 7, '6:12:10'], thin: [7, 10, 7, 'core'], deep: [6, 18, 7, '6:16:18'], thick: [6, 10, 11, 'thick'],
  under: [6, 10, 5, '6:16:10', [0, 7]], over: [6, 10, 17, '6:16:10', [8, 24]],
};
const STEPS = {
  'a box of 6 cells less one of 7, seven layers of melt': [['six', 'thin']],
  'the same, five layers of melt': [['narrow', 'seven']],
  'the same, both': [['six', 'thin'], ['narrow', 'seven']],
  'a box of 7 cells with ten layers of ice less one of 8 with eight': [['seven', 'eight']],
  'a box of 6 cells less one of 8, eight layers of ice': [['lean', 'eight']],
  'ten layers of ice less eight, five layers of melt': [['narrow', 'lean']],
  'eighteen layers of ice less ten, seven layers of melt': [['deep', 'six']],
  'seventeen layers of melt less eleven': [['over', 'thick']],
  'five layers of melt less five': [['under', 'narrow']],
};
export function setsOf(walks) {
  const sets = Object.fromEntries(Object.entries(SETS).map(([name, [wide, ice, melt, set, part]]) => {
    const F = coresOf(walks, 'vii', { kinds: ['core', 'thick', 'size'], part }).filter((f) => f.set === set);
    // the speed of a face is told for both faces of a core, and a part of its slices has one
    const read = part ? F.map((f) => ({ ...f, face: 2 * f.face })) : F;
    return [name, { wide, ice, melt, one: Boolean(part), F: read }];
  }));
  const steps = Object.entries(STEPS).map(([name, two]) => {
    const pairs = two.flatMap(([a, b]) => alike(sets[a].F, sets[b].F));
    const [all, left] = [pairs, pairs.filter((x) => x.left)].map((v) => ({ pairs: v.length,
      by: v.length ? weighed(v.map((x) => x.by)) : null }));
    return { name, by: byPush(pairs), all, left };
  });
  return { sets, steps };
}
// Ten layers of ice are too few for a tie where a face of eighteen melts slower than one of ten by more than ENOUGH
// errors, the mean over the pairs of the sets deep and six. Then ice VII's ties stand over the thick cores' places by
// what the places of the one set stand over those of the other, at each pressure, and the three errors are joined
const ENOUGH = 2;
export function liftOf({ sets: { deep, six } }) {
  const pairs = alike(deep.F, six.F).map(({ by }) => by), [d, error] = pairs.length ? weighed(pairs) : [0, 1];
  if (d <= ENOUGH * error) return [];
  const [a, b] = [deep, six].map(({ F }) => meltsOf(F, 'vii').melts);
  return a.map((x, i) => ({ p: x.p, T: x.T - b[i].T, error: Math.hypot(x.error, b[i].error) }));
}
// the ties of the two ices to the liquid, as pressed.json holds them
const tenth = (x) => Math.round(10 * x) / 10;
export const tiesOf = (found, lift) => found.flatMap(({ ice: a, melts }) => melts.filter(({ out }) => !out)
  .map(({ p, T, error }) => {
    const more = (a === 'vii' && lift.find((x) => x.p === p)) || { T: 0, error: 0 };
    return { a, b: 'liquid', p, T: [tenth(T + more.T), tenth(Math.hypot(error, more.error))] };
  }));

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
export function readOf(walks) {
  const sizes = setsOf(walks);
  return { liquid: liquidsOf(walks), vi: icesOf(walks, 'vi'), vii: icesOf(walks, 'vii'), sizes, lift: liftOf(sizes),
    melts: ['vii', 'vi'].map((crystal) => meltsOf(coresOf(walks, crystal), crystal)).filter(Boolean) };
}
export function pressedOf({ liquid, vi, vii, melts, lift }) {
  if (!liquid) throw new Error(`pressed.json wants ${FEWEST} walks of the liquid or more`);
  const to = (x, k) => Number(x.toFixed(k)), row = ({ T, p, rho, e }) => ({ T, p: to(p, 4),
    rho: rho.map((x) => to(x, 5)), ...(e && { e: e.map((x) => to(x, 4)) }) });
  return { join: JOIN, top: TOP, cold: COLD, liquid: liquid.rows.map(row), vi: vi.map(row), vii: vii.map(row),
    ties: tiesOf(melts, lift) };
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
  ['the thick cores of ice VII', (j) => j.kind === 'thick' || j.kind === 'onthick', ['sides', 'layers']],
  ['the thick cores of ice VI', (j) => j.kind === 'thick6' || j.kind === 'onthick6', ['sides', 'layers']],
  ['the thin cores of ice VII', (j) => j.kind === 'core' || j.kind === 'oncore', ['sides', 'layers']],
  ['the thin cores of ice VI', (j) => j.kind === 'core6' || j.kind === 'oncore6', ['sides', 'layers']],
  ['the cores of ice VII of other sizes', (j) => j.kind === 'size' || j.kind === 'onsize', ['sides', 'layers']],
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
function toldLaw({ ice: name, melts, chi2, free, Q, C, walks }, which) {
  console.log(`\nice ${name.toUpperCase()} between its melt, ${walks.length} ${which} cores by one law of growth: `
    + `chi2 ${chi2.toFixed(1)} for ${free}, Q ${Q.toFixed(0)} K, C ${C.toFixed(3)} kJ/mol`);
  for (const { p, T, error, slopes, again, beside, walked, out } of melts) {
    const by = beside.map((x, i) => `S ${BESIDE[i]}: ${x.toFixed(1)} K`).join(', ');
    const none = out ? `no place. Walked from ${walked[0]} to ${walked[1]} K, and carried on the law gives ` : '';
    console.log(`  ${p.toFixed(2)} GPa: ${none}${told([T, error], 1)} K. The error is ${slopes.toFixed(1)} by the `
      + `slopes and ${again.toFixed(1)} by the draws. ${by}`);
  }
  line(['unit', 'ps read', 'order, a ps', 'by the law', 'kJ/mol a ps', 'by the law']);
  for (const { unit, ps, order, energy, law } of walks) {
    line([unit, `${ps}`, told(order, 3), law.toFixed(3), told(energy, 3), (-C * law).toFixed(3)]);
  }
}
// the errors that two places stand apart
const apart = (a, b) => ((a.T - b.T) / Math.hypot(a.error, b.error)).toFixed(1);
function toldBeside(melts, others) {
  console.log(`the places read otherwise, K, and the errors that they stand off the cores' own`);
  line(['', ...melts.map(({ p }) => `${p.toFixed(2)} GPa`)]);
  for (const [by, found] of others) {
    line([by, ...melts.map((x) => {
      const y = found?.melts.find(({ p }) => p === x.p);
      return y && !y.out ? `${told([y.T, y.error], 1)}, ${x.out ? 'none' : apart(y, x)}` : 'none';
    })]);
  }
  const [low, high] = others.map(([, found]) => found?.melts), both = (i) => high[i] && !low[i].out && !high[i].out;
  if (low && high) line(['one face off the other', ...low.map((x, i) => (both(i) ? apart(x, high[i]) : 'none'))]);
}
// the thin cores of an ice, and what parts them from the thick ones
function toldSize(walks, { ice: name, melts }, { by, thin, both }) {
  if (thin) {
    toldLaw(thin, 'thin');
    toldBeside(thin.melts, besideOf(walks, name, thin.Q, THIN));
  }
  console.log(`\nthe check of size, ice ${name.toUpperCase()}: how much slower a face of the thick cores melts than `
    + 'one of the thin at like temperatures, and how far their place stands over the thin ones\'');
  for (const { p, slower, pairs } of by) {
    const [x, y] = [melts, thin?.melts ?? []].map((v) => v.find((z) => z.p === p));
    const places = x && y && !x.out && !y.out;
    const K = places && told([x.T - y.T, Math.hypot(x.error, y.error)], 1);
    console.log(`  ${p.toFixed(2)} GPa: ${told(slower, 3)} angstrom a ps, ${pairs} pairs; `
      + (places ? `${K} K, ${apart(x, y)} joint errors` : 'no place of both'));
  }
  if (both) console.log(`  thick and thin cores by one law of growth, in angstrom a ps: chi2 ${both.chi2.toFixed(1)} `
    + `for ${both.free}`);
}
// ice VII's cores by their size: the places by each set's own law of growth, and what one size does to a face
function toldSets({ sets, steps }, lift) {
  console.log("\nice VII's cores by their size: the cells that a box is wide, the layers of ice and those of melt "
    + 'beside a face, and the melting places, K, by the own law of each set');
  line(['set', 'cells', 'ice', 'melt', 'cores', '3.50 GPa', '5.07 GPa', 'chi2']);
  for (const [name, { wide, ice: held, melt, F, one }] of Object.entries(sets)) {
    const G = F.filter((f) => f.p > 3), found = meltsOf(G, 'vii');
    if (!found) continue;
    const places = found.melts.map((x) => (x.out ? 'none' : told([x.T, x.error], 1)));
    line([`${name}${one ? ', one face' : ''}`, ...[wide, held, melt, G.length].map(String), ...places,
      `${found.chi2.toFixed(1)}/${found.free}`]);
  }
  console.log("one face's speed, angstrom a ps, of the first less the second, the mean over the pairs of cores at "
    + 'like temperature');
  for (const { name, by, all, left } of steps) {
    if (!all.pairs) continue;
    const each = by.map(({ p, slower }) => `${told(slower, 3)} at ${p.toFixed(2)} GPa`).join(', ');
    const errors = (all.by[0] / all.by[1]).toFixed(1);
    console.log(`  ${name.padEnd(64)} ${told(all.by, 3)}, ${errors} errors, ${all.pairs} pairs; ${each}; `
      + `${told(left.by, 3)} with ice left in both, ${left.pairs}`);
  }
  const each = lift.map(({ p, T, error }) => `${told([T, error], 1)} K at ${p.toFixed(2)} GPa`).join(', ');
  console.log(each ? `ten layers of ice are too few: ice VII's ties stand over the thick cores' places by ${each}`
    : "ten layers of ice are enough: ice VII's ties are the thick cores' places");
}
// the order that the wall takes from the older fronts, beside what their faces to the melt do
function toldWall({ ice: name, melts }, fronts) {
  console.log(`\nice ${name.toUpperCase()}, the older fronts' order by its two sides, a ps, the mean over them`);
  line(['fronts', 'their number', "the wall's side", 'it falls in', "the melt's side"]);
  // the fronts at a pressure where the cores find no place are left out
  const at = (f) => melts.find(({ p }) => p === f.p), under = (f) => f.T < at(f).T;
  const over = (v) => Math.sqrt(sum(v.map((x) => (x - mean(v)) ** 2)) / (v.length - 1) / v.length);
  for (const [where, of] of [['under the melting place', under], ['over it', (f) => !under(f)]]) {
    const [wall, face] = [[0, SIDE], [SIDE, 10]].map((part) => fronts(part)
      .filter((f) => !at(f).out && of(f)).map(({ order: [d] }) => d));
    const falls = wall.filter((d) => d < 0).length, [a, b] = [wall, face].map((v) => told([mean(v), over(v)], 4));
    line([where, `${wall.length}`, a, `${falls}`, b]);
  }
}
function toldMelts(walks, found, { sizes, lift }) {
  const { ice: name, melts, Q } = found, size = sizeOf(walks, name);
  toldLaw(found, 'thick');
  toldBeside(melts, besideOf(walks, name, Q));
  toldWall(found, (part) => frontsOf(walks, name, part));
  if (size) toldSize(walks, found, size);
  if (name === 'vii' && walks.some((j) => j.kind === 'size')) toldSets(sizes, lift);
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
    toldIce('vi', all.vi); toldIce('vii', all.vii);
    all.melts.forEach((x) => toldMelts(walks, x, all));
    const ties = tiesOf(all.melts, all.lift);
    if (ties.length) console.log(`\nthe ties\n${ties.map((x) => JSON.stringify(x)).join('\n')}`);
  }
}
