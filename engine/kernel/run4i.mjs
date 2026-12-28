// The runs of the inner electrons and the light (briefs/INNER.md, B6).
// usage: node run4i.mjs pairs a/b --places FILE   i_pair of every place: second order with every electron's pairs,
//                                                 at three shares of the light, in the pair's functions
//        node run4i.mjs water a/b                 a lone water at thirteen shapes at the three shares, and the two
//                                                 moves of its rest
//        node run4i.mjs gather --places FILE      the lines of the places, in their order, as pairs_liquid.jsonl
//        node run4i.mjs read                      part 6's table: FI1 to FI4, FI5's first number and FI6
//        node run4i.mjs rule                      choice 5's two numbers, formed on the whole twins; --out writes
//                                                 them
//        node run4i.mjs rows --map FILE --out FILE   the word of every pair of a map's rows, for the next law's map
//        node run4i.mjs show                      the demo: one bond, its field, its outer electrons, its inner
//                                                 electrons, the light
//   a/b is slice a of b, from 1; a slice is one process, and 1/1 stands where none is named.
//   --places FILE    {"pairs": [[..., x 18], ...]}, a row's last 18 numbers its place, or [{i, at}, ...] or [{i, c},
//                    ...]; bohr, O H H a water. `read` takes the places of this file alone where it stands
//   --map FILE       the rows that `rows` reads, map5s.json beside this file where none is named
//   --rule FILE      the two numbers that `rows` takes, rule.json of the runs' folder where none is named
//   --out FILE       where `rows` and `rule` write
//   --runs DIR       the folder of the lines, s4i_runs beside this file where none is named
//   --kernel FILE    another build of the module
//   --most m         a slice ends after m solves
//
// A slice appends a line a place to <runs>/<pairs or water>_<a>of<b>.jsonl the moment it is solved. At its start it
// reads every file of its part, so a slice that stopped goes on where it stood, under the same b or another. A line
// is a JSON object in the form of run4h.mjs's: { "part", "module", "x", "why", "said", "columns", "seconds" }.
//   x are the coordinates, and the line stands for them. module is the first 16 digits of the module's sha-256, and
//   a line of another module is passed over. why is 0, or the code of a refusal, and then the line ends there; a
//   refused place is tried again. said are i_part(0) to (7) in hartree, f64 by their bits (PINS4I_SHAPE.md). columns
//   are l_squares(0) and (1) after i_pair. seconds are a processor's, of i_pair alone.
//   A lone water has "share", the light's, and "shape", its arm in angstrom and its angle in degrees. Its x are 9
//   coordinates, and its said are the field, what the outer sum and the whole sum add, the light's mean on the
//   field's density, and the mass's part and the contact's of that mean.
// `gather` writes pairs_liquid.jsonl, the lines of a walked liquid's pairs twin after twin, as s4h_runs has them;
// twins.json beside it holds the step of the spread's logarithm and how many such pairs a molecule has.
// `rows` writes { "rows": the SHA-256 of the map's .bin file, "numbers", "solved", "pairs": [kJ/mol a row] }: a
// row's word as i_pair solved it where its place stands among the lines, and by the function of choice 5 elsewhere.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOND, KERNEL, KJ, RUNS, SHARES, SPACES, INNER, aloneOf, bits, bonded, columnsOf, digest, here, innerOf, kept,
  key, keyOf, lines, load, mean, named, oxygens, placesOf, rms, sidesOf, upTo, used, waterAt, wordBy }
  from './scripts4i.mjs';
import { lowest } from './run4h.mjs';

const stop = (why) => { console.log(`S4i runs: ${why}`); process.exit(1); };
const kj = (v, d = 3) => (KJ * v).toFixed(d);
const BOHR = 0.529177210903;

// ---- the places of the two parts
// thirteen shapes, NEXT.md's: nine on a square of arms and angles, and one more step out along both
const ABOUT = [0.96, 104.5], STEP = [0.012, 2.5];
const SHAPES = [[0, 0], ...[-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => [i, j])).filter(([i, j]) => i || j),
  [-2, 0], [2, 0], [0, -2], [0, 2]];
const LONE = SHAPES.flatMap(([i, j]) => SHARES.map((share) => {
  const shape = [ABOUT[0] + i * STEP[0], ABOUT[1] + j * STEP[1]];
  return { share, shape, at: [i, j], x: waterAt(...shape) };
}));
function placed(part, run) {
  if (part === 'water') return LONE;
  if (!run.places) stop('--places names the file of the pairs');
  return placesOf(run.places).map(({ x }) => ({ x }));
}

// ---- a slice
const timed = (f) => { const from = used(), got = f(); return { got, seconds: used() - from }; };
function told({ x, shape, share }, { said }) {
  if (shape) {
    return `${shape[0].toFixed(3)} angstrom, ${shape[1].toFixed(1)} degrees, the share ${share}: the field `
      + `${said[0].toFixed(8)}, the outer sum ${said[1].toFixed(8)}, the whole ${said[2].toFixed(8)} hartree`;
  }
  const p = named(said);
  return `${oxygens(x).toFixed(3)} angstrom, the word ${kj(p.word, 4)}: the inner electrons ${kj(p.inner, 4)}, the `
    + `light ${kj(p.light, 4)} kJ/mol`;
}
function slice(part, [one, of], run) {
  const module = digest(run.kernel).slice(0, 16), mine = placed(part, run).filter((_, i) => i % of === one - 1);
  const done = kept(run.dir, part, module), todo = mine.filter((p) => !done.has(keyOf(p)));
  mkdirSync(run.dir, { recursive: true });
  const own = join(run.dir, `${part}_${one}of${of}.jsonl`);
  if (existsSync(own) && !readFileSync(own, 'utf8').endsWith('\n')) appendFileSync(own, '\n');
  console.log(`S4i ${part} ${one}/${of}: ${todo.length} of ${mine.length} to solve`);
  const X = todo.length ? load(run.kernel) : null, list = todo.slice(0, run.most);
  let refused = 0;
  list.forEach((p, i) => {
    const { got, seconds } = timed(() => (part === 'water' ? aloneOf(X, INNER, p.x, p.share)
      : innerOf(X, sidesOf(p.x)))), { why, said, columns } = got;
    const lone = part === 'water' ? { share: p.share, shape: p.shape } : {};
    appendFileSync(own, `${JSON.stringify({ part, module, ...lone, x: p.x, why, ...(why ? {} : { said: bits(said),
      columns, seconds: +seconds.toFixed(2) }) })}\n`);
    refused += +(why !== 0);
    console.log(`${part} ${i + 1} of ${todo.length}: ${why ? `refused, code ${why}` : told(p, got)}; `
      + `${seconds.toFixed(1)} s`);
  });
  console.log(`S4i ${part} ${one}/${of}: ${list.length - refused} solved, ${refused} refused`);
  if (part === 'water') rests(run);
  process.exit(refused ? 1 : 0);
}

// ---- where a lone water rests, and the two moves of it: the lowest point of run4h.mjs's polynomial on the thirteen
// shapes, of second order's energy with the outer sum, with the whole sum, and with the whole sum and the light. The
// light is the slope in the share of the field with the whole sum, twice what the two shares differ by
const row = (name, ...v) => console.log(`${name.padEnd(34)}${v.map((w) => `${w}`.padStart(13)).join('')}`);
const FI6 = { arm: -0.0008, angle: 0.05, bars: [0.0001, 0.01] };
const inIt = (yes) => (yes ? 'in' : 'PAST');
export function rests(run, say = true) {
  const by = kept(run.dir, 'water', digest(run.kernel).slice(0, 16)), has = LONE.filter((p) => by.has(keyOf(p)));
  if (say) console.log(`S4i water: ${has.length} of ${LONE.length} solves stand, second order, ${SPACES[INNER]}`);
  if (has.length < LONE.length) return null;
  const said = SHAPES.map((_, s) => SHARES.map((_, k) => by.get(keyOf(LONE[3 * s + k])).said));
  const all = ([f, , w]) => f + w;
  const RESTS = [
    ['the outer sum', ([zero]) => zero[0] + zero[1]],
    ['the whole sum', ([zero]) => all(zero)],
    ['the whole sum and the light', ([zero, plus, minus]) => all(zero) + (all(plus) - all(minus)) * 2.0],
    ["the same, the light by its mean", ([zero]) => all(zero) + zero[3]],
  ];
  const at = RESTS.map(([name, rule]) => {
    const { at: [u, v], energy, off } = lowest(SHAPES, said.map(rule));
    const [arm, angle] = [ABOUT[0] + u * STEP[0], ABOUT[1] + v * STEP[1]];
    return { name, arm, angle, energy, off };
  });
  const move = (a, b) => [at[a].arm - at[b].arm, at[a].angle - at[b].angle];
  const moves = { inner: move(1, 0), light: move(2, 1), both: move(2, 0) };
  // the record's units: bohr and radians
  const inBohr = ([arm, angle]) => [arm / BOHR, angle * (Math.PI / 180)];
  if (say) {
    row('a lone water rests, by', 'arm, A', 'angle, deg', 'hartree', 'off its fit');
    for (const r of at) row(`  ${r.name}`, r.arm.toFixed(5), r.angle.toFixed(3), r.energy.toFixed(6),
      r.off.toExponential(1));
    row('the moves of its rest', 'arm, A', 'angle, deg', 'arm, bohr', 'angle, rad');
    for (const [name, key_] of [['  the inner electrons', 'inner'], ['  the light', 'light'], ['  both', 'both']]) {
      const m = moves[key_], b = inBohr(m);
      row(name, m[0].toFixed(5), m[1].toFixed(3), b[0].toFixed(6), b[1].toFixed(6));
    }
    const [a, b] = [Math.abs(moves.both[0] - FI6.arm), Math.abs(moves.both[1] - FI6.angle)];
    console.log(`FI6: the two moves together are ${moves.both[0].toFixed(4)} angstrom and `
      + `${moves.both[1].toFixed(2)} degrees, foretold ${FI6.arm} and +${FI6.angle}, bars ${FI6.bars.join(' and ')}: `
      + `${inIt(a <= FI6.bars[0] && b <= FI6.bars[1])} them`);
  }
  return { at, moves, record: Object.fromEntries(Object.entries(moves).map(([k, m]) => [k, inBohr(m)])) };
}

// ---- what stands: the module's lines, those of the places where a file names them
function standing(run) {
  const module = digest(run.kernel).slice(0, 16), by = kept(run.dir, 'pairs', module);
  const other = lines(run.dir, 'pairs').filter((l) => l.module !== module).length;
  if (other) console.log(`${other} lines are of another module and are passed over`);
  const places = run.places && placesOf(run.places).map(({ x }) => key(x));
  return { module, by, all: places?.length ?? by.size,
    got: places ? places.filter((k) => by.has(k)).map((k) => by.get(k)) : [...by.values()] };
}
function gather(run) {
  if (!run.places) stop('`gather` asks for --places, the pairs in their order');
  const { all, got } = standing(run);
  if (got.length < all) stop(`${all - got.length} of ${all} places are not solved`);
  const to = join(run.dir, LIQUID);
  writeFileSync(to, got.map(({ part, module, x, why, said, columns, seconds }) => `${JSON.stringify({ part, module,
    x, why, said: bits(said), columns, seconds })}\n`).join(''));
  console.log(`S4i gather: ${got.length} lines are in ${to}`);
}

// ---- the pairs of a walked liquid stand in LIQUID, twin after twin: a twin is one pair at two spreads of it.
// Its two rows miss together, so an error counts a twin once
const LIQUID = 'pairs_liquid.jsonl';
const errorOf = (v) => {
  const by = new Map();
  for (const { twin, x } of v) by.set(twin, [...(by.get(twin) ?? []), x]);
  const m = [...by.values()].map(mean), all = mean(m), n = m.length;
  return n > 1 ? Math.sqrt(m.reduce((q, x) => q + (x - all) ** 2, 0) / (n * (n - 1))) : 0;
};
// the shells of the oxygens' distance, angstrom, and part 6's words of them
const SHELLS = [[0, 2.6, -0.255], [2.6, 2.75, -0.177], [2.75, 2.9, -0.121], [2.9, 3.1, -0.073], [3.1, 3.3, -0.028],
  [3.3, 3.7, -0.014], [3.7, 4.2, -0.003], [4.2, 4.8], [4.8, 6.4], [6.4, Infinity]];
const shellOf = (R) => SHELLS.findIndex((r) => R >= r[0] && R < r[1]);
const nameOf = ([from, to]) => (from === 0 ? `under ${to}` : to === Infinity ? `past ${from}` : `${from} to ${to}`);
// the push of a molecule's energy that rises by 1 kJ/mol a unit of the spread's logarithm, 1.06 g/cm^3, MPa
const PUSH = -19.6;
// the twins of LIQUID: a row and the next, their middle and their difference, and how many such a molecule has
function twinsOf(run, must = true) {
  const module = digest(run.kernel).slice(0, 16), file = join(run.dir, 'twins.json');
  const P = lines(run.dir, 'pairs').filter((l) => l.file === LIQUID && l.module === module && l.why === 0)
    .map((l) => ({ x: l.x, R: oxygens(l.x), shell: shellOf(oxygens(l.x)), a: columnsOf(l.x),
      y: KJ * named(l.said).word, inner: KJ * named(l.said).inner, light: KJ * named(l.said).light }));
  if (!existsSync(file) || !P.length) {
    if (must) stop(`${file} or ${LIQUID} is absent: the rule is formed on whole twins`);
    return null;
  }
  const { spread, weights } = JSON.parse(readFileSync(file, 'utf8'));
  if (P.length !== 2 * weights.length) stop(`${P.length} pairs stand for ${weights.length} twins`);
  const two = (one, next, f) => ({ a: one.a.map((v, k) => f(v, next.a[k])), y: f(one.y, next.y) });
  P.forEach((p, i) => { p.twin = i >> 1; });
  return { P, spread, T: weights.map((many, t) => {
    const pair = [P[2 * t], P[2 * t + 1]];
    return { many, tenth: t % TENTHS, shell: pair[0].shell, pair, parts: [two(...pair, (a, b) => (a + b) / 2),
      two(...pair, (a, b) => b - a)] };
  }) };
}
// a sum over the liquid and its error, the twins of a shell for each other: a molecule's energy, kJ/mol, and its
// push at places that stand still, MPa
function liquid(T, spread, parts) {
  return [(t) => t.many, (t) => PUSH * t.many / spread].map((f, k) => {
    const v = T.map((t) => ({ shell: t.shell, x: f(t) * parts(t)[k] }));
    return [v.reduce((s, { x }) => s + x, 0), Math.sqrt(SHELLS.reduce((s, _, shell) => {
      const of = v.filter((u) => u.shell === shell).map((u) => u.x), m = of.length ? mean(of) : 0;
      return s + of.reduce((q, x) => q + (x - m) ** 2, 0);
    }, 0))];
  });
}

// ---- the rule (choice 5): a pair's word by two numbers, one of its four contacts and one of its oxygens. It is
// formed on the twins of LIQUID as run4h.mjs forms its rule: what the two rows of a twin have in common and what
// they differ by weigh each by what is left of it at its distance, and the whole liquid's energy and push weigh HOLD
// times their own error. A twin is read with the numbers formed on the other nine tenths
const TENTHS = 10, ROUNDS = 8, LEAST = [0.0005, 0.0002], HOLD = 10;
const dot = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0);
const added = (rows) => rows.reduce((s, r) => r.map((v, k) => v + (s[k] ?? 0)), []);
// two numbers by least squares
function formed(P) {
  const sum = (f) => P.reduce((s, p) => s + p.w * f(p), 0);
  const [aa, ab, bb] = [sum((p) => p.a[0] ** 2), sum((p) => p.a[0] * p.a[1]), sum((p) => p.a[1] ** 2)];
  const [ay, by] = [sum((p) => p.a[0] * p.y), sum((p) => p.a[1] * p.y)], det = aa * bb - ab * ab;
  return [(ay * bb - by * ab) / det, (by * aa - ay * ab) / det];
}
function ruled(run, must = true) {
  const twins = twinsOf(run, must);
  if (!twins) return null;
  const { P, T, spread } = twins, over = [(t) => t.many, (t) => PUSH * t.many / spread];
  for (const t of T) t.size = [0.01, 0.005];
  const rowsOf = (some) => [0, 1].flatMap((k) => {
    const held = some.map((t) => ({ f: over[k](t), ...t.parts[k], size: t.size[k] }));
    return [...held.map((h) => ({ a: h.a, y: h.y, w: 1 / h.size ** 2 })),
      { a: added(held.map((h) => h.a.map((v) => h.f * v))), y: held.reduce((s, h) => s + h.f * h.y, 0),
        w: HOLD ** 2 / held.reduce((s, h) => s + (h.f * h.size) ** 2, 0) }];
  });
  for (let round = 0; round < ROUNDS; round++) {
    for (let tenth = 0; tenth < TENTHS; tenth++) {
      const c = formed(rowsOf(T.filter((t) => t.tenth !== tenth)));
      for (const t of T) if (t.tenth === tenth) t.left = t.parts.map((q) => q.y - dot(c, q.a));
    }
    SHELLS.forEach((_, shell) => {
      const of = T.filter((t) => t.shell === shell);
      const size = LEAST.map((l, k) => Math.max(l, rms(of.map((t) => t.left[k]))));
      for (const t of of) t.size = size;
    });
  }
  const numbers = formed(rowsOf(T));
  T.forEach((t) => t.pair.forEach((p, k) => { p.left = t.left[0] + (k - 0.5) * t.left[1]; }));
  return { P, T, spread, numbers };
}
const FI4 = { due: 0.006, of: 0.111, bar: 0.012 };
function rule(run) {
  const { P, T, spread, numbers } = ruled(run), N = numbers.map((v) => v.toFixed(5));
  console.log(`S4i rule: ${P.length} pairs, kJ/mol. A pair's word is ${N[0]} times the sum over its four contacts `
    + `of exp(-3 (r - 2)),\nan oxygen to a hydrogen of the other water, and ${N[1]} exp(-3 (R - 3)), R the oxygens, `
    + 'angstrom');
  row('the oxygens, angstrom', 'pairs', 'word, mean', 'left, mean', 'its error', 'left, rms', 'word, rms');
  const say = (name, v) => {
    if (!v.length) return;
    const left = v.map((p) => p.left), off = errorOf(v.map(({ twin, left: x }) => ({ twin, x })));
    row(name, v.length, ...[mean(v.map((p) => p.y)), mean(left), off, rms(left), rms(v.map((p) => p.y))]
      .map((x) => x.toFixed(4)));
  };
  SHELLS.forEach((s, k) => say(`  ${nameOf(s)}`, P.filter((p) => p.shell === k)));
  say('  all', P);
  const near = P.filter((p) => bonded(p.x));
  say('  the bonded ones', near);
  for (const [name, parts] of [['the word', (t) => t.parts.map((q) => q.y)],
    ['what the rule leaves', (t) => t.left]]) {
    const [energy, push] = liquid(T, spread, parts).map((v, k) => v.map((x) => x.toFixed(k ? 1 : 3)).join(' +- '));
    console.log(`over the liquid ${name} is ${energy} kJ/mol a molecule and ${push} MPa at places that stand still`);
  }
  const [left, size] = [rms(near.map((p) => p.left)), rms(near.map((p) => p.y))];
  console.log(`FI4: of the bonded pairs the function leaves ${left.toFixed(4)} of ${size.toFixed(4)} kJ/mol rms out, `
    + `foretold ${FI4.due} of ${FI4.of}, bar ${FI4.bar}: ${inIt(left <= FI4.bar)} it`);
  if (run.out) {
    writeFileSync(run.out, `${JSON.stringify({ what: "a pair's word of its inner electrons and of the light's first "
      + 'order, kJ/mol: the first number times the sum over its four contacts of exp(-3 (r - 2)), an oxygen to a '
      + 'hydrogen of the other water, and the second times exp(-3 (R - 3)), R the oxygens, angstrom',
    module: digest(run.kernel), pairs: P.length, left: rms(P.map((p) => p.left)), numbers })}\n`);
  }
}

// ---- part 6's table, kJ/mol
const FI1 = { due: 9, bar: 18 }, FI2 = { due: [-0.145, 0.052, -0.100], bar: 0.003 };
const FI5 = { due: -0.240, bar: 0.020 };
function read(run) {
  const { all, got, by } = standing(run);
  console.log(`S4i: ${got.length} of ${all} pairs by i_pair, second order in ${SPACES[INNER]}, every part in the `
    + "pair's functions, kJ/mol");
  const time = got.map((l) => l.seconds).sort((a, b) => a - b), middle = time[time.length >> 1];
  if (got.length) {
    console.log(`FI1: a pair takes ${middle.toFixed(1)} s of a processor, the median of ${time.length} lines, `
      + `${time[0].toFixed(1)} to ${time.at(-1).toFixed(1)}, foretold ${FI1.due}, bar ${FI1.bar}: `
      + `${inIt(middle < FI1.bar)} it`);
  }
  const bond = by.get(key(BOND));
  if (bond) {
    const p = named(bond.said), is = [p.inner, p.slope, p.word].map((v) => KJ * v);
    console.log(`FI2: the bond at ${oxygens(BOND).toFixed(2)} angstrom: the inner electrons ${is[0].toFixed(4)}, `
      + `the light on the field ${is[1].toFixed(4)}, the word ${is[2].toFixed(4)}, foretold `
      + `${FI2.due.join(', ')}, bar ${FI2.bar} each: `
      + `${is.map((v, k) => inIt(Math.abs(v - FI2.due[k]) <= FI2.bar)).join(', ')}`);
    console.log(`     its field ${kj(p.field, 4)}, its outer sum ${kj(p.outer, 4)}, the light with the whole sum `
      + `${kj(p.light, 4)}, the light's mean on the field's density ${kj(p.mean, 4)}`);
  }
  const twins = twinsOf(run, false);
  if (twins) {
    const { P, T, spread } = twins;
    row('the oxygens, angstrom', 'pairs', 'word, mean', 'its error', 'foretold', '', 'inner', 'light');
    SHELLS.forEach((s, k) => {
      const v = P.filter((p) => p.shell === k);
      if (!v.length) return;
      const m = mean(v.map((p) => p.y)), error = errorOf(v.map((p) => ({ twin: p.twin, x: p.y })));
      const on = s[2] === undefined || !error ? '' : inIt(Math.abs(m - s[2]) <= 2 * error);
      row(`  ${nameOf(s)}`, v.length, m.toFixed(4), error ? error.toFixed(4) : '', s[2]?.toFixed(3) ?? '', on,
        mean(v.map((p) => p.inner)).toFixed(4), mean(v.map((p) => p.light)).toFixed(4));
    });
    console.log('FI3: a row is the mean word of its pairs, the bar twice its error, a twin counted once');
    const [[energy, error], [push, pushError]] = liquid(T, spread, (t) => t.parts.map((q) => q.y));
    console.log(`FI5: a molecule of the liquid holds ${energy.toFixed(3)} +- ${error.toFixed(3)} kJ/mol of the word, `
      + `foretold ${FI5.due}, bar ${FI5.bar}: ${inIt(Math.abs(energy - FI5.due) <= FI5.bar)} it; its push at places `
      + `that stand still is ${push.toFixed(1)} +- ${pushError.toFixed(1)} MPa`);
  }
  rests(run);
}

// ---- the rows: the word of every pair of a map's rows
async function rows(run) {
  if (!run.out) stop('`rows` asks for --out, the file that it writes');
  const M = await import('./map5s.mjs'), file = M.readRows(run.map), { by } = standing(run);
  const numbers = JSON.parse(readFileSync(run.rule, 'utf8')).numbers;
  // a solved place by its body as the map keeps it, 32-bit floats
  const bodyKey = (body) => JSON.stringify(body.map(Math.fround)), solved = new Map();
  for (const l of by.values()) {
    const body = M.packed(file.head, l.x);
    if (typeof body !== 'string') solved.set(bodyKey(body), KJ * named(l.said).word);
  }
  let found = 0;
  const pairs = upTo(file.counts.pairs, (i) => {
    const p = M.rowOf(file, 'pairs', i), word = solved.get(bodyKey(p.body));
    found += +(word !== undefined);
    return word ?? wordBy(numbers, p.c);
  });
  const bin = readFileSync(run.map.replace(/\.json$/, '.bin'));
  writeFileSync(run.out, `${JSON.stringify({ what: "a pair's word of its inner electrons and of the light's first "
    + 'order, kJ/mol a row of the pairs, in the rows\' order: as i_pair solved it where the place stands among the '
    + 'lines, and by the two numbers elsewhere', rows: createHash('sha256').update(bin).digest('hex'),
  by: `kernel_s4i.wasm ${digest(run.kernel).slice(0, 16)}`, numbers, solved: found, pairs })}\n`);
  console.log(`S4i rows: ${pairs.length} words are in ${run.out}, ${found} of them solved and the rest by the `
    + 'function');
}

// ---- the demo
function show(run) {
  const X = load(run.kernel), { got, seconds } = timed(() => innerOf(X, sidesOf(BOND)));
  if (got.why) stop(`the bond is refused, code ${got.why}`);
  const p = named(got.said), f = (v) => kj(v, 3).padStart(10);
  console.log(`one hydrogen bond, its oxygens ${oxygens(BOND).toFixed(2)} angstrom apart, solved eleven times in `
    + `${seconds.toFixed(0)} s on ${got.columns[0]} squares; kJ/mol, the pair less its two waters`);
  console.log(`  the field                          ${f(p.field)}`);
  console.log(`  the outer electrons step aside     ${f(p.outer)}`);
  console.log(`  the inner electrons step aside too ${f(p.inner)}`);
  console.log(`  light has a speed                  ${f(p.light)}`);
  console.log(`the last two are the word that law 7's pairs lack: ${kj(p.word, 3)}`);
}

async function main(args) {
  const option = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
  const path = (v) => v && resolve(v);
  const dir = resolve(option('--runs', RUNS));
  const run = { places: path(option('--places', null)), map: resolve(option('--map', join(here, 'map5s.json'))),
    rule: resolve(option('--rule', join(dir, 'rule.json'))), out: path(option('--out', null)), dir,
    kernel: resolve(option('--kernel', KERNEL)), most: +option('--most', Infinity) };
  const [verb, share = '1/1'] = args, part = share.match(/^(\d+)\/(\d+)$/)?.slice(1).map(Number) ?? [];
  if (!existsSync(run.kernel)) stop(`${run.kernel} is absent: --kernel names the module`);
  if (verb === 'read') return read(run);
  if (verb === 'rule') return rule(run);
  if (verb === 'rows') return rows(run);
  if (verb === 'gather') return gather(run);
  if (verb === 'show') return show(run);
  if (!['pairs', 'water'].includes(verb)) stop('one of pairs, water, gather, read, rule, rows, show');
  if (!(part[0] >= 1 && part[0] <= part[1])) stop(`"${share}" is no slice a/b`);
  return slice(verb, part, run);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
