// The runs of a pair's step in the wider space (briefs/NATURAL.md, B7).
// usage: node run4n.mjs pairs a/b --places FILE   d_pair of every place: CCSD(T) less second order in aug-cc-pVTZ
//        node run4n.mjs read [--held FILE]        FN3 and FN5: the step, half the two ways' gap and the shift, by the
//                                                 oxygens' distance
//        node run4n.mjs held --places FILE --out FILE
//                                                 the step in aug-cc-pVDZ of every place, a line [hartree as solved,
//                                                 hartree in the pair's functions, x 18]: a file for --held
//        node run4n.mjs rule --held FILE          FN4: the shift by three numbers of a pair's older solves, each pair
//                                                 left out of its own reading
//        node run4n.mjs rows --out FILE           the step of each place that stands, a line [hartree, x 18], for a
//                                                 word of its own: map5u.mjs --add takes the number of a line for
//                                                 the pair's whole energy
//        node run4n.mjs cut [--places FILE]       what a bar on an orbital's electrons takes from the step, for each
//                                                 pair that stands with a bar and without one
//        node run4n.mjs show                      the demo: one bond and one pair at 3.9 angstrom, the step in both
//                                                 spaces, both ways
//   a/b is slice a of b, from 1; a slice is one process, and 1/1 stands where none is named.
//   --places FILE    {"pairs": [[..., x 18], ...]}, a row's last 18 numbers its place, or [{i, at}, ...] or [{i, c},
//                    ...]; bohr, O H H a water. i is a place's number, its row's where the file names none. `read`
//                    and `rows` take the places of this file alone where it is named
//   --held FILE      {"pairs": [[hartree, ..., x 18], ...]}: a row's first number is the step in aug-cc-pVDZ that the
//                    map holds for its place. The shift is the step here less that one. Several files stand with a
//                    comma between them. `rule` takes the rows that hold S4l's correlation after it, as
//                    s4n_runs/held_deep.json does: in aug-cc-pVTZ as solved and in the pair's functions, and in
//                    aug-cc-pVDZ in the pair's functions
//   --bar k          `pairs` and `held` keep the orbitals that hold more than 2^-k of an electron, not every one
//   --runs DIR       the folder of the lines, s4n_runs beside this file where none is named
//   --kernel FILE    another build of the module
//   --most n         a slice ends after n solves
//
// A slice appends a line a place to <runs>/pairs_<a>of<b>.jsonl the moment it is solved. At its start it reads every
// file of the folder, so a slice that stopped goes on where it stood, under the same b or another. A line is a JSON
// object: { "part", "module", "i", "x", "why", "said", "functions", "columns", "kept", "seconds" }, and "bar" after
// "i" where --bar names one: `read`, `rows` and the gate take the lines without it.
//   module is the first 16 digits of the module's sha-256, and a line of another module is passed over. x are the 18
//   coordinates, and the line stands for them. why is 0, or the code of a refusal, and then the line ends there; a
//   refused place is tried again. said are d_part(0) to (11), f64 by their bits: the step, as solved, in the pair's
//   functions, CCSD's share of both, the kept orbitals, the electrons left out, second order both ways, the same
//   inside the kept orbitals, and 0; hartree but the two in the middle. columns are l_squares(0) and (1). kept is the
//   count of the pair's kept orbitals. seconds are a processor's.
// A module takes 3.3 GB for a pair of waters.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APART, BOND, KERNEL, KJ, RUNS, bits, digest, kept, key, lines, load, mean, most, named, narrow, oxygens,
  placesOf, rms, solved, used } from './scripts4n.mjs';

const stop = (why) => { console.log(`S4n runs: ${why}`); process.exit(1); };
const kj = (v, d = 4) => (KJ * v).toFixed(d);

// ---- a slice
function slice([one, of], run) {
  const module = digest(run.kernel).slice(0, 16), mine = placesOf(run.places).filter((_, k) => k % of === one - 1);
  const done = kept(run.dir, module, run.bar), todo = mine.filter(({ x }) => !done.has(key(x)));
  mkdirSync(run.dir, { recursive: true });
  const own = join(run.dir, `pairs_${one}of${of}.jsonl`);
  if (existsSync(own) && !readFileSync(own, 'utf8').endsWith('\n')) appendFileSync(own, '\n');
  console.log(`S4n pairs ${one}/${of}: ${todo.length} of ${mine.length} to solve`);
  const X = load(run.kernel);
  let refused = 0;
  todo.slice(0, run.most).forEach(({ i, x }) => {
    const from = used(), { why, said, ...got } = solved(X, x, run.bar), seconds = used() - from;
    appendFileSync(own, `${JSON.stringify({ part: 'pairs', module, i, ...(run.bar ? { bar: run.bar } : {}), x, why,
      ...(why ? {} : { said: bits(said), ...got }), seconds: +seconds.toFixed(2) })}\n`);
    refused += +(why !== 0);
    const p = why || named(said), told = why ? `refused, code ${why}` : `the step ${kj(p.step)} kJ/mol, `
      + `${kj(p.ways.solved)} as solved and ${kj(p.ways.both)} in the pair's functions; ${got.kept} orbitals`;
    console.log(`pair ${i}: ${oxygens(x).toFixed(2)} angstrom, ${told}; ${seconds.toFixed(1)} s`);
  });
  console.log(`S4n pairs ${one}/${of}: ${Math.min(todo.length, run.most) - refused} solved, ${refused} refused`);
  process.exit(refused ? 1 : 0);
}

// ---- what stands: the module's lines, those of the places where a file names them
function standing(run) {
  const module = digest(run.kernel).slice(0, 16), by = kept(run.dir, module);
  const other = lines(run.dir).filter((l) => l.module !== module).length;
  if (other) console.log(`${other} lines are of another module and are passed over`);
  const places = run.places && placesOf(run.places).map(({ x }) => key(x));
  return { all: places?.length ?? by.size, got: places ? places.filter((k) => by.has(k)).map((k) => by.get(k))
    : [...by.values()] };
}

// ---- FN3 and FN5, kJ/mol
const row = (name, ...v) => console.log(`${name.padEnd(20)}${v.map((w) => `${w}`.padStart(11)).join('')}`);
const ENDS = [2.6, 2.75, 2.9, 3.1, 3.35, 3.7, 4.2, 4.8, 5.6, 7.4];
const SHELLS = [...ENDS, Infinity].map((to, k) => ({ from: k ? ENDS[k - 1] : 0, to,
  name: k === 0 ? `under ${to}` : to === Infinity ? `past ${ENDS[k - 1]}` : `${ENDS[k - 1]} to ${to}` }));
const heldRows = (run) => run.held.flatMap((f) => JSON.parse(readFileSync(f, 'utf8')).pairs);
function read(run) {
  const { all, got } = standing(run);
  const held = run.held && new Map(heldRows(run).map((r) => [key(r.slice(-18)), r[0]]));
  const P = got.map((l) => {
    const { step, ways } = named(l.said), narrower = held?.get(key(l.x));
    return { R: oxygens(l.x), step, half: (ways.solved - ways.both) / 2,
      shift: narrower === undefined ? null : step - narrower };
  });
  console.log(`S4n: ${P.length} of ${all} pairs, CCSD(T) less second order in aug-cc-pVTZ, kJ/mol`);
  if (!P.length) return;
  const two = (v) => (v.length ? [kj(mean(v)), kj(rms(v))] : ['', '']);
  row('the oxygens,', 'pairs', 'step,', 'step,', 'half gap,', 'half gap,', 'half gap,',
    ...(held ? ['pairs with', 'shift,', 'shift,', 'its mean\'s'] : []));
  row('  angstrom', '', 'mean', 'rms', 'mean', 'rms', 'most',
    ...(held ? ['a held step', 'mean', 'rms', 'error'] : []));
  const told = (name, v) => {
    if (!v.length) return;
    const s = v.filter((p) => p.shift !== null).map((p) => p.shift), m = s.length ? mean(s) : 0;
    const error = s.length > 1 ? kj(Math.sqrt(s.reduce((q, x) => q + (x - m) ** 2, 0) / (s.length - 1) / s.length))
      : '';
    row(name, v.length, ...two(v.map((p) => p.step)), ...two(v.map((p) => p.half)), kj(most(v.map((p) => p.half))),
      ...(held ? [s.length, ...two(s), error] : []));
  };
  for (const { from, to, name } of SHELLS) told(`  ${name}`, P.filter((p) => p.R >= from && p.R < to));
  told('  all', P);
  const half = KJ * most(P.map((p) => p.half));
  console.log(`FN5: half the two ways' gap is ${half.toFixed(4)} kJ/mol at the most, foretold 0.03, bar 0.05: `
    + `${half <= 0.05 ? 'in' : 'PAST'} it`);
  if (!held) return;
  // FN3: the shift that the brief foretells, by its own shells, and its bar, twice the error of the mean
  for (const [from, to, due] of [[0, 2.75, -0.08], [2.75, 2.9, -0.05], [2.9, 3.1, 0.01], [3.1, 3.4, 0.04],
    [3.4, 3.7, 0.05], [3.7, 4.2, 0.07], [4.2, 4.8, 0.03]]) {
    const s = P.filter((p) => p.shift !== null && p.R >= from && p.R < to).map((p) => KJ * p.shift);
    if (s.length < 2) continue;
    const m = mean(s), bar = 2 * Math.sqrt(s.reduce((q, x) => q + (x - m) ** 2, 0) / (s.length - 1) / s.length);
    console.log(`FN3: from ${from} to ${to} angstrom the shift of ${s.length} pairs is ${m.toFixed(4)}, foretold `
      + `${due.toFixed(2)}, bar ${bar.toFixed(4)}: ${Math.abs(m - due) <= bar ? 'in' : 'PAST'} it`);
  }
}

// ---- FN4: the shift as three numbers of the pair's older solves, by least squares, each pair left out in its turn
function rule(run) {
  if (!run.held) stop('`rule` asks for --held, a file whose rows hold S4l\'s correlation');
  const by = new Map(heldRows(run).filter((r) => r.length === 22).map((r) => [key(r.slice(-18)), r.slice(0, 4)]));
  const P = standing(run).got.filter((l) => by.has(key(l.x))).map((l) => {
    const [held, solvedT, bothT, bothD] = by.get(key(l.x));
    return { R: oxygens(l.x), y: KJ * (named(l.said).step - held),
      a: [solvedT - bothT, bothT - bothD, held].map((v) => KJ * v) };
  });
  if (P.length < 4) stop(`${P.length} pairs stand with S4l's numbers: too few`);
  // the inverse of the three columns' squares, by Cramer's rule
  const N = [0, 1, 2].map((i) => [0, 1, 2].map((j) => P.reduce((s, p) => s + p.a[i] * p.a[j], 0)));
  const minor = (i, j) => {
    const [a, b] = [0, 1, 2].filter((k) => k !== i), [c, d] = [0, 1, 2].filter((k) => k !== j);
    return (N[a][c] * N[b][d] - N[a][d] * N[b][c]) * ((i + j) % 2 ? -1 : 1);
  };
  const det = [0, 1, 2].reduce((s, j) => s + N[0][j] * minor(0, j), 0);
  const inv = [0, 1, 2].map((i) => [0, 1, 2].map((j) => minor(j, i) / det));
  const g = [0, 1, 2].map((i) => P.reduce((s, p) => s + p.a[i] * p.y, 0));
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], c = inv.map((r) => dot(r, g));
  for (const p of P) p.left = (p.y - dot(p.a, c)) / (1 - dot(p.a, inv.map((r) => dot(r, p.a))));
  console.log(`S4n: the shift of ${P.length} pairs is ${c[0].toFixed(3)} of what each water borrows in aug-cc-pVTZ, `
    + `${c[1].toFixed(3)} of what\nthe correlation gains from aug-cc-pVDZ and ${c[2].toFixed(3)} of the step there; `
    + 'kJ/mol');
  row('the oxygens,', 'pairs', 'shift,', 'shift,', 'left out,', 'left out,', 'its');
  row('  angstrom', '', 'mean', 'rms', 'mean', 'rms', 'error');
  const told = (name, v) => {
    if (!v.length) return;
    const y = v.map((p) => p.y), left = v.map((p) => p.left), m = mean(left);
    const error = Math.sqrt(left.reduce((q, x) => q + (x - m) ** 2, 0) / Math.max(1, v.length - 1) / v.length);
    row(name, v.length, ...[mean(y), rms(y), m, rms(left), error].map((x) => x.toFixed(4)));
  };
  for (const { from, to, name } of SHELLS) told(`  ${name}`, P.filter((p) => p.R >= from && p.R < to));
  told('  all', P);
  const all = rms(P.map((p) => p.left));
  console.log(`FN4: ${all.toFixed(4)} kJ/mol rms are left, foretold 0.02, bar 0.04: `
    + `${all <= 0.04 ? 'in' : 'PAST'} it`);
}

// ---- the step in the narrow space, whose word as solved is what the law's map holds
function narrower(run) {
  if (!run.places || !run.out) stop('`held` asks for --places and for --out, the file that it writes');
  const X = load(run.kernel), from = used();
  const got = placesOf(run.places).map(({ i, x }) => {
    const { why, ways } = narrow(X, x, run.bar);
    if (why) stop(`pair ${i} is refused in aug-cc-pVDZ, code ${why}`);
    return [ways.solved, ways.both, ...x];
  });
  writeFileSync(run.out, `{"what":"what CCSD(T) adds to second order in a pair of waters in aug-cc-pVDZ, hartree, `
    + `as solved and in the pair's functions, then its coordinates in bohr, O H H a water","module":`
    + `"${digest(run.kernel)}",\n"pairs":[\n${got.map((v) => JSON.stringify(v)).join(',\n')}\n]}\n`);
  console.log(`S4n held: ${got.length} pairs are in ${run.out}, ${(used() - from).toFixed(0)} s of a processor`);
}

// ---- the rows
function rows(run) {
  if (!run.out) stop('`rows` asks for --out, the file that it writes');
  const { all, got } = standing(run);
  writeFileSync(run.out, `{"what":"what CCSD(T) adds to second order in a pair of waters in aug-cc-pVTZ, hartree, `
    + `then its coordinates in bohr, O H H a water","module":"${digest(run.kernel)}",\n"pairs":[\n`
    + `${got.map((l) => JSON.stringify([l.said[0], ...l.x])).join(',\n')}\n]}\n`);
  console.log(`S4n rows: ${got.length} of ${all} pairs are in ${run.out}`);
}

// ---- what a bar takes from the step, kJ/mol: its step less the one with every orbital
function cut(run) {
  const { got } = standing(run), whole = new Map(got.map((l) => [key(l.x), l]));
  const over = lines(run.dir).filter((l) => l.why === 0 && l.bar && whole.has(key(l.x)))
    .sort((a, b) => oxygens(a.x) - oxygens(b.x) || a.bar - b.bar);
  row('the oxygens,', 'the bar', 'kept', 'the step', 'its step', 'as solved', 'the pair\'s', 'the step');
  row('  angstrom', '2^-k', '', 'every one', 'at the bar', 'less', 'less', 'less');
  for (const l of over) {
    const a = named(l.said), b = named(whole.get(key(l.x)).said);
    row(`  ${oxygens(l.x).toFixed(3)}`, l.bar, l.kept, kj(b.step), kj(a.step), kj(a.ways.solved - b.ways.solved),
      kj(a.ways.both - b.ways.both), kj(a.step - b.step));
  }
}

// ---- the demo
function show(run) {
  console.log('what CCSD(T) adds to second order in a pair of waters, kJ/mol: as solved, each water in its own '
    + 'functions;\nin the pair\'s, each water in the functions of both; and the middle, which is the step');
  for (const [name, x] of [['one bond', BOND], ['a pair that no hydrogen joins', APART]]) {
    console.log(`\n${name}, its oxygens ${oxygens(x).toFixed(2)} angstrom apart`);
    row('', 'as solved', 'the pair\'s', 'the step', 'seconds');
    const told = (space, got, { step, ways }, seconds) => {
      if (got.why) stop(`${name} is refused in ${space}, code ${got.why}`);
      row(space, kj(ways.solved, 3), kj(ways.both, 3), kj(step, 3), seconds.toFixed(0));
      return step;
    };
    const X = load(run.kernel);
    let from = used();
    const less = narrow(X, x), one = told('aug-cc-pVDZ', less, less, used() - from);
    from = used();
    const got = solved(X, x), two = told('aug-cc-pVTZ', got, got.why ? got : named(got.said), used() - from);
    console.log(`the wider space moves the step by ${kj(two - one, 3)}, on all ${got.kept} empty orbitals of `
      + `${got.functions} functions`);
  }
}

function main(args) {
  const option = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
  const path = (v) => v && resolve(v);
  const run = { places: path(option('--places', null)),
    held: option('--held', null)?.split(',').map((f) => resolve(f)),
    out: path(option('--out', null)), dir: resolve(option('--runs', RUNS)),
    kernel: resolve(option('--kernel', KERNEL)), most: +option('--most', Infinity), bar: +option('--bar', 0) };
  const [verb, share = '1/1'] = args, part = share.match(/^(\d+)\/(\d+)$/)?.slice(1).map(Number) ?? [];
  if (!existsSync(run.kernel)) stop(`${run.kernel} is absent: --kernel names the module`);
  if (verb === 'read') return read(run);
  if (verb === 'rule') return rule(run);
  if (verb === 'rows') return rows(run);
  if (verb === 'held') return narrower(run);
  if (verb === 'cut') return cut(run);
  if (verb === 'show') return show(run);
  if (verb !== 'pairs') stop('one of pairs, read, held, rule, rows, cut, show');
  if (!(part[0] >= 1 && part[0] <= part[1])) stop(`"${share}" is no slice a/b`);
  if (!run.places) stop('--places names the file of the pairs');
  return slice(part, run);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
