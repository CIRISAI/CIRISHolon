// The runs of a pair in the next space (briefs/NEXT.md, B6).
// usage: node run4h.mjs pairs a/b --places FILE   h_pair of every place: second order in aug-cc-pVTZ and
//                                                 aug-cc-pVQZ, both ways, and the limit of the two
//        node run4h.mjs water a/b                 a lone water at thirteen shapes in three spaces, and its rest
//        node run4h.mjs far a/b                   h_pair of a map's pairs whose oxygens stand at 18 bohr
//        node run4h.mjs read                      part 6's table: FH1 to FH5, and the far pull
//        node run4h.mjs rule                      the limit by seven numbers of a pair that aug-cc-pVDZ and
//                                                 aug-cc-pVTZ alone have solved; --out writes them
//        node run4h.mjs rows --out FILE           the limit of each pair that stands, for map5u.mjs --limit
//        node run4h.mjs show                      the demo: one bond, its two ways in both spaces, where they meet
//   a/b is slice a of b, from 1; a slice is one process, and 1/1 stands where none is named.
//   --places FILE    {"pairs": [[..., x 18], ...]}, a row's last 18 numbers its place, or [{i, at}, ...] or [{i, c},
//                    ...]; bohr, O H H a water. `read` and `rows` take the places of this file alone where it stands
//   --map FILE       the map that `far` takes its pairs from, map5j.json beside this file where none is named
//   --out FILE       where `rows` and `rule` write
//   --short          `rows` writes with places missing, and says how many; without it nothing is written
//   --runs DIR       the folder of the lines, s4h_runs beside this file where none is named
//   --kernel FILE    another build of the module
//   --most m         a slice ends after m solves
//
// A slice appends a line a place to <runs>/<pairs, far or water>_<a>of<b>.jsonl the moment it is solved. At its
// start it reads every file of its part, so a slice that stopped goes on where it stood, under the same b or
// another. A line is a JSON object in the form of run4l.mjs's: { "part", "module", "x", "why", "said", "columns",
// "seconds" }.
//   x are the coordinates, and the line stands for them. module is the first 16 digits of the module's
//   sha-256, and a line of another module is passed over. why is 0, or the code of a refusal, and then the line ends
//   there; a refused place is tried again. said are l_part(0) to (11) in hartree, f64 by their bits
//   (PINS4H_SHAPE.md). columns are l_squares(0) and (1) after h_pair. seconds are a processor's, of h_pair alone.
//   A pair has "narrower" as well: the field and the correlation in aug-cc-pVDZ, as solved and then in the pair's
//   functions, by p_solve(4) of the same module, f64 by their bits. With it a line holds LIMIT.md's limit too, so
//   the shift from that limit and that tier's own gap are read of one line.
//   A lone water has "space", 1 to 3 as b_basis has them, and "shape", its arm in angstrom and its angle in degrees.
//   Its x are 9 coordinates, and its said are the field and the correlation.
// `rows` writes {"pairs": [[limit, x 18], ...]}: the limit whole, in the pair's functions, hartree. A row's shift is
// that number less the limit that the row holds.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOHR, BOND, KERNEL, KJ, RUNS, SPACES, aloneOf, bits, bonded, digest, gapOf, here, kept, key, keyOf, lines,
  load, mean, most, named, nearest, nextOf, olderRule, oxygens, placesOf, rms, sidesOf, spaceOf, upTo, used, waterAt,
  whole } from './scripts4h.mjs';

const stop = (why) => { console.log(`S4h runs: ${why}`); process.exit(1); };
const kj = (v, d = 3) => (KJ * v).toFixed(d);

// ---- the places of the three parts
const FAR = 18.0;   // bohr
const farOf = (map) => JSON.parse(readFileSync(map, 'utf8')).pairs.map((r) => ({ x: r.slice(-18) }))
  .filter(({ x }) => Math.abs(oxygens(x) / BOHR - FAR) < 1e-6);
// thirteen shapes: nine on a square of arms and angles, and one more step out along both
const ABOUT = [0.96, 104.5], STEP = [0.012, 2.5];
const SHAPES = [[0, 0], ...[-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => [i, j])).filter(([i, j]) => i || j),
  [-2, 0], [2, 0], [0, -2], [0, 2]];
const LONE = SHAPES.flatMap(([i, j]) => [1, 2, 3].map((space) => {
  const shape = [ABOUT[0] + i * STEP[0], ABOUT[1] + j * STEP[1]];
  return { space, shape, at: [i, j], x: waterAt(...shape) };
}));
function placed(part, run) {
  if (part === 'water') return LONE;
  if (part === 'far') return farOf(run.map);
  if (!run.places) stop('--places names the file of the pairs');
  return placesOf(run.places).map(({ x }) => ({ x }));
}

// ---- a slice
const timed = (f) => { const from = used(), got = f(); return { got, seconds: used() - from }; };
function pairSolved(X, { x }) {
  const { got, seconds } = timed(() => nextOf(X, sidesOf(x)));
  if (got.why) return { ...got, seconds };
  const D = spaceOf(X, 1, sidesOf(x));
  return D.why ? { why: D.why, seconds } : { ...got, narrower: D.numbers, seconds };
}
function loneSolved(X, { space, x }) {
  const { got, seconds } = timed(() => aloneOf(X, space, x));
  return { ...got, seconds };
}
function told({ x, shape, space }, { said, narrower }) {
  if (shape) {
    return `${shape[0].toFixed(3)} angstrom, ${shape[1].toFixed(1)} degrees, ${SPACES[space]}: the field `
      + `${said[0].toFixed(8)}, the correlation ${said[1].toFixed(8)} hartree`;
  }
  const p = named(said, narrower);
  return `${oxygens(x).toFixed(3)} angstrom, ${kj(p.limit)} at the limit, ${kj(p.limit - olderRule(p).limit)} from `
    + `LIMIT.md's, ${kj(p.cubes.solved)} by the cubes as solved kJ/mol`;
}
function slice(part, [one, of], run) {
  const module = digest(run.kernel).slice(0, 16), mine = placed(part, run).filter((_, i) => i % of === one - 1);
  const done = kept(run.dir, part, module), todo = mine.filter((p) => !done.has(keyOf(p)));
  mkdirSync(run.dir, { recursive: true });
  const own = join(run.dir, `${part}_${one}of${of}.jsonl`);
  if (existsSync(own) && !readFileSync(own, 'utf8').endsWith('\n')) appendFileSync(own, '\n');
  console.log(`S4h ${part} ${one}/${of}: ${todo.length} of ${mine.length} to solve`);
  const X = todo.length ? load(run.kernel) : null, list = todo.slice(0, run.most);
  let refused = 0;
  list.forEach((p, i) => {
    const got = (part === 'water' ? loneSolved : pairSolved)(X, p), { why, said, columns, narrower } = got;
    const lone = part === 'water' ? { space: p.space, shape: p.shape } : {};
    appendFileSync(own, `${JSON.stringify({ part, module, ...lone, x: p.x, why, ...(why ? {} : { said: bits(said),
      columns, seconds: +got.seconds.toFixed(2), ...(narrower ? { narrower: bits(narrower) } : {}) }) })}\n`);
    refused += +(why !== 0);
    console.log(`${part} ${i + 1} of ${todo.length}: ${why ? `refused, code ${why}` : told(p, got)}; `
      + `${got.seconds.toFixed(1)} s`);
  });
  console.log(`S4h ${part} ${one}/${of}: ${list.length - refused} solved, ${refused} refused`);
  if (part === 'water') rests(run);
  process.exit(refused ? 1 : 0);
}

// ---- where a lone water rests: the lowest point of a polynomial of third order in the arm and the angle, laid by
// least squares on the thirteen shapes. u and v are steps of the arm and of the angle
const TERMS = [[0, 0], [1, 0], [0, 1], [2, 0], [1, 1], [0, 2], [3, 0], [2, 1], [1, 2], [0, 3]];
// M v = y by elimination with the largest pivot
function solve(M, y) {
  const n = y.length, A = M.map((r, i) => [...r, y[i]]);
  for (let i = 0; i < n; i++) {
    let at = i;
    for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[at][i])) at = j;
    [A[i], A[at]] = [A[at], A[i]];
    for (let j = 0; j < n; j++) {
      const f = j === i ? 0 : A[j][i] / A[i][i];
      if (f) A[j] = A[j].map((w, k) => w - f * A[i][k]);
    }
  }
  return A.map((r, i) => r[n] / r[i]);
}
export function lowest(points, energies) {
  const G = points.map(([u, v]) => TERMS.map(([p, q]) => u ** p * v ** q)), base = energies[0];
  const y = energies.map((e) => e - base), each = TERMS.map((_, k) => k);
  const c = solve(each.map((k) => each.map((l) => G.reduce((s, r) => s + r[k] * r[l], 0))),
    each.map((k) => G.reduce((s, r, i) => s + r[k] * y[i], 0)));
  // a term of the polynomial, or of its slopes, at a place
  const by = (u, v, a, b) => TERMS.reduce((s, [p, q], k) => {
    const fall = (n, m) => (m > n ? 0 : upTo(m, (i) => n - i).reduce((x, w) => x * w, 1));
    const f = fall(p, a) * fall(q, b);
    return f ? s + c[k] * f * u ** (p - a) * v ** (q - b) : s;
  }, 0);
  let at = [0, 0];
  for (let i = 0; i < 40; i++) {
    const [u, v] = at, step = solve([[by(u, v, 2, 0), by(u, v, 1, 1)], [by(u, v, 1, 1), by(u, v, 0, 2)]],
      [-by(u, v, 1, 0), -by(u, v, 0, 1)]);
    at = [u + step[0], v + step[1]];
  }
  return { at, energy: base + by(...at, 0, 0), off: rms(G.map((r, i) => r.reduce((s, g, k) => s + g * c[k], 0)
    - y[i])) };
}
// the energies of a lone water at its limit, from what it has in three spaces: [field, correlation] each
const RESTS = [
  ['aug-cc-pVDZ', ([D]) => D[0] + D[1]], ['aug-cc-pVTZ', ([, T]) => T[0] + T[1]],
  ['aug-cc-pVQZ', ([, , Q]) => Q[0] + Q[1]],
  ["LIMIT.md's rule", ([D, T]) => T[0] + (T[1] + 0.75 * (T[1] - D[1]))],
  ['the limit', ([, T, Q]) => Q[0] + (Q[1] + (27 / 37) * (Q[1] - T[1]))],
];
const FH5 = { arm: 0.9580, angle: 104.37, bars: [0.0002, 0.05] };
function rests(run) {
  const by = kept(run.dir, 'water', digest(run.kernel).slice(0, 16)), has = LONE.filter((p) => by.has(keyOf(p)));
  console.log(`S4h water: ${has.length} of ${LONE.length} solves stand, second order, the 1s frozen`);
  if (has.length < LONE.length) return;
  const said = SHAPES.map((_, s) => upTo(3, (k) => by.get(keyOf(LONE[3 * s + k])).said));
  row('', 'arm, A', 'angle, deg', 'hartree', 'off its fit');
  for (const [name, rule] of RESTS) {
    const { at, energy, off } = lowest(SHAPES, said.map(rule));
    const [arm, angle] = at.map((v, k) => ABOUT[k] + v * STEP[k]);
    row(`  ${name}`, arm.toFixed(5), angle.toFixed(3), energy.toFixed(6), off.toExponential(1));
    if (name !== 'the limit') continue;
    const [a, b] = [Math.abs(arm - FH5.arm), Math.abs(angle - FH5.angle)];
    console.log(`FH5: a lone water rests at ${arm.toFixed(4)} angstrom, ${angle.toFixed(2)} degrees, foretold `
      + `${FH5.arm.toFixed(4)} and ${FH5.angle}, bars ${FH5.bars.join(' and ')}: `
      + `${a <= FH5.bars[0] && b <= FH5.bars[1] ? 'in' : 'PAST'} them`);
  }
}

// ---- what stands: the module's lines, those of the places where a file names them
function standing(run) {
  const module = digest(run.kernel).slice(0, 16), by = kept(run.dir, 'pairs', module);
  const other = lines(run.dir, 'pairs').filter((l) => l.module !== module).length;
  if (other) console.log(`${other} lines are of another module and are passed over`);
  const places = run.places && placesOf(run.places).map(({ x }) => key(x));
  return { module, all: places?.length ?? by.size,
    got: places ? places.filter((k) => by.has(k)).map((k) => by.get(k)) : [...by.values()] };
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
const twinsIn = (list) => {
  let at = 0;
  return list.map((l, i) => (l.file === LIQUID ? `twin ${at++ >> 1}` : `pair ${i}`));
};

// ---- part 6's table, kJ/mol
const row = (name, ...v) => console.log(`${name.padEnd(28)}${v.map((w) => `${w}`.padStart(12)).join('')}`);
// part 2's shifts by the oxygens' distance, bonded and not
const FH3 = [[0, 2.6, 0.33], [2.6, 2.75, 0.27], [2.75, 2.9, 0.23], [2.9, 3.1, 0.28, null], [3.1, 3.3, 0.18, 0.18],
  [3.3, 3.7, 0.05, 0.11], [3.7, 4.2, null, 0.07], [4.2, 4.8, null, 0.02], [4.8, 6.4, null, 0.0], [6.4, Infinity]];
const FH2 = { due: -20.857, bar: 0.02 }, FH4 = { due: 0.44, bar: 0.8 };
const inIt = (yes) => (yes ? 'in' : 'PAST');
function read(run) {
  const { all, got, module } = standing(run), twin = twinsIn(got);
  const P = got.map((l, i) => {
    const p = named(l.said, l.narrower), older = olderRule(p);
    return { twin: twin[i], R: oxygens(l.x), bond: bonded(l.x),
      limit: KJ * p.limit, shift: KJ * (p.limit - older.limit),
      gap: KJ * gapOf(p.cubes), first: KJ * gapOf(older.cubes), seconds: l.seconds };
  });
  console.log(`S4h: ${P.length} of ${all} pairs at their limit by second order, aug-cc-pVTZ and aug-cc-pVQZ in the `
    + 'pair\'s functions, kJ/mol');
  const time = P.map((p) => p.seconds).sort((a, b) => a - b), middle = time[time.length >> 1];
  if (P.length) {
    console.log(`FH1: a pair takes ${middle.toFixed(0)} s of a processor, the median, ${time[0].toFixed(0)} to `
      + `${time.at(-1).toFixed(0)}, foretold 240, bar 420: ${inIt(middle < 420)} it`);
  }
  const bond = got.find((l) => key(l.x) === key(BOND));
  if (bond) {
    const limit = KJ * named(bond.said).limit;
    console.log(`FH2: the bond at ${oxygens(BOND).toFixed(2)} angstrom is ${limit.toFixed(3)} at its limit, `
      + `foretold ${FH2.due}, bar ${FH2.bar}: ${inIt(Math.abs(limit - FH2.due) <= FH2.bar)} it`);
  }
  if (P.length) {
    row('the oxygens, angstrom', 'pairs', 'shift, mean', 'its error', 'foretold', '', 'the gap,', 'the gap,',
      'LIMIT.md\'s,', 'share,');
    row('', '', '', '', '', '', 'mean', 'most', 'mean', 'most');
  }
  for (const [kind, k] of [['bonded', 2], ['not bonded', 3]]) {
    const of = P.filter((p) => p.bond === (k === 2)), say = (name, v, due) => {
      if (!v.length) return;
      const m = mean(v.map((p) => p.shift)), error = errorOf(v.map((p) => ({ twin: p.twin, x: p.shift })));
      const on = due === undefined || due === null || !error ? '' : inIt(Math.abs(m - due) <= 2 * error);
      row(name, v.length, m.toFixed(3), error ? error.toFixed(3) : '', due?.toFixed(2) ?? '', on,
        mean(v.map((p) => p.gap)).toFixed(3), most(v.map((p) => p.gap)).toFixed(3),
        mean(v.map((p) => p.first)).toFixed(3), most(v.map((p) => p.gap / p.first)).toFixed(2));
    };
    say(`${kind}, all`, of);
    for (const r of FH3) {
      const name = r[0] === 0 ? `under ${r[1]}` : r[1] === Infinity ? `past ${r[0]}` : `${r[0]} to ${r[1]}`;
      say(`  ${name}`, of.filter((p) => p.R >= r[0] && p.R < r[1]), r[k]);
    }
  }
  if (P.length) console.log("FH3: a shift is the limit less LIMIT.md's of the same pair, the bar twice its error");
  const gaps = P.filter((p) => p.bond).map((p) => p.gap);
  if (gaps.length) {
    console.log(`FH4: the two ways of a bonded pair stand ${mean(gaps).toFixed(3)} apart in the mean, `
      + `${most(gaps).toFixed(3)} at the most, foretold ${FH4.due}, bar ${FH4.bar}: ${inIt(most(gaps) <= FH4.bar)} `
      + 'it');
  }
  rests(run);
  return pull(run, module);
}

// ---- the far pull: C6 of the pairs at 18 bohr, by map5j.mjs's least squares, which takes out the quadrupole and
// the octupole that the head's charges miss. The head holds the charge of another space, so the charge that leaves
// the least is found beside them, by golden sections
async function pull(run, module) {
  const has = kept(run.dir, 'far', module), all = farOf(run.map), got = all.filter((p) => has.has(keyOf(p)))
    .map((p) => has.get(keyOf(p)));
  console.log(`S4h far: ${got.length} of ${all.length} pairs at ${FAR} bohr stand`);
  if (got.length < 12) return;
  const { pullOf } = await import('./map5j.mjs'), { head } = JSON.parse(readFileSync(run.map, 'utf8'));
  row('', 'C6', 'its error', 'the charge');
  const parts = got.map((l) => ({ x: l.x, p: named(l.said, l.narrower) }));
  for (const [name, of] of [['  aug-cc-pVTZ', (p) => whole(p.T.both)], ['  aug-cc-pVQZ', (p) => whole(p.Q.both)],
    ["  LIMIT.md's rule", (p) => olderRule(p).limit], ['  the limit', (p) => p.limit]]) {
    const at = (q) => pullOf({ ...head, q }, parts.map(({ x, p }) => ({ c: x, e: of(p) })), FAR);
    const g = (Math.sqrt(5) - 1) / 2;
    let [lo, hi] = [0.8 * head.q, 1.2 * head.q];
    while (hi - lo > 1e-9) {
      const [a, b] = [hi - g * (hi - lo), lo + g * (hi - lo)];
      if (at(a).error < at(b).error) hi = b; else lo = a;
    }
    const q = (lo + hi) / 2, { c6, error } = at(q);
    row(name, c6.toFixed(2), error.toFixed(2), q.toFixed(4));
  }
  console.log('hartree bohr^6, the whole pull that falls by the sixth power, the bending\'s share in it');
}

// ---- the rule: the limit of a pair that aug-cc-pVDZ and aug-cc-pVTZ alone have solved. What the next space adds in
// the pair's functions goes by what aug-cc-pVTZ added there, the field's and the correlation's, by the two
// themselves, by the nearest O to H and by the oxygens' distance. It is formed on the twins of LIQUID, and twins.json
// holds the step of the spread's logarithm and how many such pairs a molecule has. What the two rows of a twin have
// in common and what they differ by weigh each by what is left of it at its distance, and the whole liquid's energy
// and push weigh HOLD times their own error. A twin is read with the numbers formed on the other nine tenths
const TENTHS = 10, ROUNDS = 8, LEAST = [0.002, 0.0005], HOLD = 10;
// the push of a molecule's energy that rises by 1 kJ/mol a unit of the spread's logarithm, 1.06 g/cm^3, MPa
const PUSH = -19.6;
const columnsOf = ({ D, T }, x) => {
  const past = nearest(x) - 2, gain = (w) => KJ * (T.both[w] - D.both[w]);
  return [gain('field'), gain('correlation'), KJ * T.both.field, KJ * T.both.correlation, Math.exp(-3 * past),
    Math.exp(-4 * past), (3 / oxygens(x)) ** 6];
};
const dot = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0);
const added = (rows) => rows.reduce((s, r) => r.map((v, k) => v + (s[k] ?? 0)), []);
function formed(P) {
  const each = P[0].a.map((_, k) => k), sum = (f) => P.reduce((s, p) => s + p.w * f(p), 0);
  const size = each.map((k) => Math.sqrt(sum((p) => p.a[k] ** 2)));
  return solve(each.map((k) => each.map((l) => sum((p) => p.a[k] * p.a[l]) / (size[k] * size[l]))),
    each.map((k) => sum((p) => p.a[k] * p.y) / size[k])).map((v, k) => v / size[k]);
}
// the twins: `a` and `y` of a row and of the next, their middle and their difference
function twinsOf(run) {
  const module = digest(run.kernel).slice(0, 16), file = join(run.dir, 'twins.json');
  if (!existsSync(file)) stop(`${file} is absent: the rule is formed on whole twins`);
  const { spread, weights } = JSON.parse(readFileSync(file, 'utf8'));
  const P = lines(run.dir, 'pairs').filter((l) => l.file === LIQUID && l.module === module && l.why === 0)
    .map((l) => {
      const n = named(l.said, l.narrower), R = oxygens(l.x);
      return { shell: FH3.findIndex((r) => R >= r[0] && R < r[1]), a: columnsOf(n, l.x),
        y: KJ * (n.limit - whole(n.T.both)), shift: KJ * (n.limit - olderRule(n).limit) };
    });
  if (P.length !== 2 * weights.length) stop(`${P.length} pairs stand for ${weights.length} twins`);
  const two = (one, next, f) => ({ a: one.a.map((v, k) => f(v, next.a[k])), y: f(one.y, next.y) });
  return { P, spread, T: weights.map((many, t) => {
    const pair = [P[2 * t], P[2 * t + 1]];
    return { many, tenth: t % TENTHS, shell: pair[0].shell, pair, parts: [two(...pair, (a, b) => (a + b) / 2),
      two(...pair, (a, b) => b - a)] };
  }) };
}
function rule(run) {
  const { P, T, spread } = twinsOf(run), over = [(t) => t.many, (t) => PUSH * t.many / spread];
  for (const t of T) t.size = [0.01, 0.005];
  // the rows of some twins: each one's middle and difference, and the liquid's energy and push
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
    FH3.forEach((_, shell) => {
      const of = T.filter((t) => t.shell === shell);
      const size = LEAST.map((l, k) => Math.max(l, rms(of.map((t) => t.left[k]))));
      for (const t of of) t.size = size;
    });
  }
  const c = formed(rowsOf(T)), N = c.map((v) => v.toFixed(4));
  T.forEach((t, twin) => t.pair.forEach((p, k) => { p.twin = twin; p.left = t.left[0] + (k - 0.5) * t.left[1]; }));
  console.log(`S4h rule: ${P.length} pairs, kJ/mol. A pair at its limit is its field and its correlation in `
    + `aug-cc-pVTZ, in the pair's functions,\nand ${N[0]} of what the field gained from aug-cc-pVDZ, ${N[1]} of what `
    + `the correlation gained, ${N[2]} of the field,\n${N[3]} of the correlation, ${N[4]} exp(-3 (r - 2)), `
    + `${N[5]} exp(-4 (r - 2)) and ${N[6]} (3/R)^6,\nr the nearest O to H and R the oxygens, angstrom`);
  row('the oxygens, angstrom', 'pairs', 'shift, mean', 'left, mean', 'its error', 'left, rms');
  const say = (name, v) => {
    if (!v.length) return;
    const left = v.map((p) => p.left), off = errorOf(v.map(({ twin, left: x }) => ({ twin, x })));
    row(name, v.length, ...[mean(v.map((p) => p.shift)), mean(left), off, rms(left)].map((x) => x.toFixed(4)));
  };
  FH3.forEach(([from, to], k) => say(from === 0 ? `  under ${to}` : to === Infinity ? `  past ${from}`
    : `  ${from} to ${to}`, P.filter((p) => p.shell === k)));
  say('  all', P);
  // a sum over the liquid and its error, the twins of a shell for each other
  const liquid = (parts) => over.map((f, k) => {
    const v = T.map((t) => ({ shell: t.shell, x: f(t) * parts(t)[k] }));
    return [v.reduce((s, { x }) => s + x, 0), Math.sqrt(FH3.reduce((s, _, shell) => {
      const of = v.filter((u) => u.shell === shell).map((u) => u.x), m = of.length ? mean(of) : 0;
      return s + of.reduce((q, x) => q + (x - m) ** 2, 0);
    }, 0))];
  });
  for (const [name, parts] of [['the shift', (t) => [(t.pair[0].shift + t.pair[1].shift) / 2,
    t.pair[1].shift - t.pair[0].shift]], ['what the rule leaves', (t) => t.left]]) {
    const [energy, push] = liquid(parts).map((v, k) => v.map((x) => x.toFixed(k ? 1 : 3)).join(' +- '));
    console.log(`over the liquid ${name} is ${energy} kJ/mol a molecule and ${push} MPa`);
  }
  if (run.out) {
    writeFileSync(run.out, `${JSON.stringify({ what: 'the limit of a pair less its field and its correlation in '
      + "aug-cc-pVTZ in the pair's functions, kJ/mol: these numbers times what the field gained there from "
      + 'aug-cc-pVDZ, what the correlation gained, the field, the correlation, exp(-3 (r - 2)), exp(-4 (r - 2)) and '
      + '(3/R)^6, r the nearest O to H and R the oxygens, angstrom', module: digest(run.kernel), pairs: P.length,
    left: rms(P.map((p) => p.left)), numbers: c })}\n`);
  }
}

// ---- the rows
function rows(run) {
  if (!run.out) stop('`rows` asks for --out, the file that it writes');
  const { all, got } = standing(run), lacks = all - got.length;
  if (lacks && !run.short) stop(`missing ${lacks} of ${all} pairs; --short writes what stands`);
  writeFileSync(run.out, `{"what":"a pair of waters at its limit by second order in the pair's functions, `
    + `aug-cc-pVTZ and aug-cc-pVQZ carried on by the cubes, hartree, then its coordinates in bohr, O H H a water",`
    + `"module":"${digest(run.kernel)}",\n"pairs":[\n`
    + `${got.map((l) => JSON.stringify([named(l.said).limit, ...l.x])).join(',\n')}\n]}\n`);
  console.log(`S4h rows: ${got.length} of ${all} pairs are in ${run.out}`);
}

// ---- the demo
function show(run) {
  const X = load(run.kernel), { why, said, columns, seconds } = (() => {
    const { got, seconds: s } = timed(() => nextOf(X, sidesOf(BOND)));
    return { ...got, seconds: s };
  })();
  if (why) stop(`the bond is refused, code ${why}`);
  const p = named(said), f2 = (v) => kj(v, 2);
  console.log(`one hydrogen bond, its oxygens ${oxygens(BOND).toFixed(2)} angstrom apart, solved in `
    + `${seconds.toFixed(0)} s, ${columns[0]} squares for the wider space`);
  const line = (name, ...v) => console.log(`${name.padEnd(40)}${v.map((c) => c.padStart(24)).join('')}`);
  line('kJ/mol, by second order', 'each in its own functions', 'each in those of both');
  line('aug-cc-pVTZ, 92 functions a water', f2(whole(p.T.solved)), f2(whole(p.T.both)));
  line('aug-cc-pVQZ, 172', f2(whole(p.Q.solved)), f2(whole(p.Q.both)));
  line('these two carried on by the cubes', f2(p.cubes.solved), f2(p.cubes.both));
  console.log(`the limit is the one in the pair's functions: ${f2(p.limit)}, ${f2(p.shift)} from aug-cc-pVTZ as `
    + `solved; the two ways stand ${f2(gapOf(p.cubes))} apart there`);
}

function main(args) {
  const option = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
  const flag = (name) => { const k = args.indexOf(name); return k >= 0 && args.splice(k, 1).length > 0; };
  const path = (v) => v && resolve(v);
  const run = { places: path(option('--places', null)), map: resolve(option('--map', join(here, 'map5j.json'))),
    out: path(option('--out', null)), dir: resolve(option('--runs', RUNS)),
    kernel: resolve(option('--kernel', KERNEL)), most: +option('--most', Infinity), short: flag('--short') };
  const [verb, share = '1/1'] = args, part = share.match(/^(\d+)\/(\d+)$/)?.slice(1).map(Number) ?? [];
  if (!existsSync(run.kernel)) stop(`${run.kernel} is absent: --kernel names the module`);
  if (verb === 'read') return read(run);
  if (verb === 'rule') return rule(run);
  if (verb === 'rows') return rows(run);
  if (verb === 'show') return show(run);
  if (!['pairs', 'water', 'far'].includes(verb)) stop('one of pairs, water, far, read, rule, rows, show');
  if (!(part[0] >= 1 && part[0] <= part[1])) stop(`"${share}" is no slice a/b`);
  return slice(verb, part, run);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
