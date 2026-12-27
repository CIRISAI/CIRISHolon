// The runs of the third in a wider space and past second order (briefs/DEEP.md, B4).
// usage: node run4w.mjs wide a/b --places FILE   w_third of every place: by second order in aug-cc-pVDZ and in
//                                                aug-cc-pVTZ, and the limit
//        node run4w.mjs deep a/b --places FILE   w_solve of every place in aug-cc-pVDZ, to CCSD(T)
//        node run4w.mjs read                     FW3, the shift by shell, and FW4, the far pull's third, and what
//                                                both move in the liquid, by twins.json and twins_deep.json
//        node run4w.mjs show                     the demo: one ring of three by both, part by part, some 6 minutes
//   a/b is slice a of b, from 1; a slice is one process, and 1/1 stands where none is named.
//   --places FILE    {"thirds": [[..., x 27], ...]}, a row's last 27 numbers its place, or [{i, c}, ...] or [{i, at},
//                    ...]; bohr, O H H a water. i is a place's number, its row's where the file names none. `read`
//                    takes from it the coordinates of a line that holds its number alone
//   --runs DIR       the folder of the lines, s4w_runs beside this file where none is named
//   --kernel FILE    another build of the part's module
//   --most n         a slice ends after n solves
//
// A slice appends a line a place to <runs>/<wide or deep>_<a>of<b>.jsonl the moment it is solved. At its start it
// reads every file of its part, so a slice that stopped goes on where it stood, under the same b or another. A line
// is a JSON object: { "part", "module", "i", "c", "why", "said", ..., "seconds" }.
//   module is the first 16 digits of the module's sha-256, and a line of another module is passed over. c are the 27
//   coordinates, and the line stands for them. why is 0, or the code of a refusal, and a refused place is tried
//   again. seconds are a processor's.
//   A wide line's said are l_part(0) to (7) in hartree, f64 by their bits: the shift, the limit, then the third, the
//   field's and the correlation's in aug-cc-pVDZ and in aug-cc-pVTZ. columns are l_squares(0) and (1).
//   A deep line's said are the third by the field, second order, CCSD and CCSD(T), hartree, decimals. level is
//   b_level(j, k), a row a part of A, B, C, AB, AC, BC, ABC, f64 by their bits. `deep` lays each water at the shape
//   that kernel_s4b.wasm finds for it, its oxygen, its bisector and its plane kept; c are the coordinates before it.
// A module takes 0.8 GB, wide, or 1.6 GB, deep, and a place some 60 s or 256 s of a processor.
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C9, KERNELS, KJ, METHODS, RING, RUNS, SOLVES, bits, digest, far, formed, kept, lines, load, mean, middle,
  named, placesOf, rms, used } from './scripts4w.mjs';

const stop = (why) => { console.log(`S4w runs: ${why}`); process.exit(1); };
const kj = (v, d = 5) => (KJ * v).toFixed(d);

// ---- a slice
function slice(part, [one, of], run) {
  const wasm = run.kernel ?? KERNELS[part], module = digest(wasm).slice(0, 16);
  const mine = placesOf(run.places).filter((_, k) => k % of === one - 1);
  // a place is done by its coordinates, or by its number where a line has no other word of it
  const solved = lines(run.dir, part).filter((l) => l.why === 0 && l.module === module);
  const done = new Set(solved.map((l) => (l.c ? l.c.join() : l.i)));
  const todo = mine.filter(({ i, c }) => !done.has(c.join()) && !done.has(i));
  mkdirSync(run.dir, { recursive: true });
  const own = join(run.dir, `${part}_${one}of${of}.jsonl`);
  if (existsSync(own) && !readFileSync(own, 'utf8').endsWith('\n')) appendFileSync(own, '\n');
  console.log(`S4w ${part} ${one}/${of}: ${todo.length} of ${mine.length} to solve`);
  const X = load(wasm);
  let refused = 0;
  todo.slice(0, run.most).forEach(({ i, c }) => {
    const from = used(), { why, said, columns, level } = SOLVES[part](X, c), seconds = used() - from;
    const got = why ? {} : part === 'wide' ? { said: bits(said), columns } : { said, level: bits(level) };
    appendFileSync(own, `${JSON.stringify({ part, module, i, c, why, ...got, seconds: +seconds.toFixed(2) })}\n`);
    refused += +(why !== 0);
    const told = why ? `refused, code ${why}` : part === 'wide'
      ? `the third ${kj(said[2])}, wider ${kj(said[5])}, the shift ${kj(said[0])} kJ/mol; ${columns[0]} columns`
      : `${said.map((v) => kj(v)).join(' ')}, past second order ${kj(said[3] - said[1])} kJ/mol`;
    console.log(`${part} ${i}: ${middle(c).toFixed(2)} angstrom, ${told}; ${seconds.toFixed(1)} s`);
  });
  console.log(`S4w ${part} ${one}/${of}: ${Math.min(todo.length, run.most) - refused} solved, ${refused} refused`);
  process.exit(refused ? 1 : 0);
}

// ---- FW3 and FW4, kJ/mol
const row = (name, ...v) => console.log(`${name.padEnd(30)}${v.map((w) => `${w}`.padStart(13)).join('')}`);
const shells = (ends) => [...ends, Infinity].map((to, k) => ({ from: k ? ends[k - 1] : 0, to,
  name: k === 0 ? `under ${to} angstrom` : to === Infinity ? `past ${ends[k - 1]}` : `${ends[k - 1]} to ${to}` }));
// what a reading of the thirds moves in a molecule of the liquid that the twins are drawn from: its energy, and by
// the two spreads its push. A shell's error is its own scatter. Two draws can meet one place, and each keeps its line
const SHIFT = [['the shift', (p) => p.shift], ["the field's", (p) => p.wide.field - p.narrow.field],
  ["the rest's", (p) => p.limit - p.wide.field - p.narrow.correlation]];
// the far pull's third stands here as the sixth law holds it, damped by 2.3 a bohr
const PAST = [['past second order', (p) => p.said[3] - p.said[1]], ["the far pull's third", (p) => far(p.c, 2.3)],
  ['the one less the other', (p) => p.said[3] - p.said[1] - far(p.c, 2.3)]];
function moves(dir, part, twinsOf, readings) {
  const file = join(dir, twinsOf);
  if (!existsSync(file)) return;
  const { ends, spread, push, drawn, twins } = JSON.parse(readFileSync(file, 'utf8'));
  const module = digest(KERNELS[part]).slice(0, 16), list = lines(dir, part);
  const by = new Map(list.filter((l) => l.why === 0 && l.module === module)
    .map((l) => [l.i, part === 'wide' ? named(l.said) : l]));
  const stand = twins.filter(([i]) => by.has(i) && by.has(i + 1));
  if (stand.length < 2 * drawn.length) return;
  console.log(`  ${stand.length} of ${twins.length} stand at two spreads; as a molecule of the liquid meets them:`);
  row('', 'kJ/mol', 'its error', 'push, MPa', 'its error');
  for (const [name, f] of readings) {
    const shell = drawn.map((n, s) => {
      const v = stand.filter((t) => t[1] === s).map(([i, , c]) => {
        const [near, far] = [by.get(i), by.get(i + 1)].map((p) => KJ * f(p));
        return [(c * n * (near + far)) / 2, (c * n * push * (near - far)) / spread];
      });
      return [0, 1].map((k) => {
        const m = mean(v.map((x) => x[k])), square = v.reduce((q, x) => q + (x[k] - m) ** 2, 0);
        return { m, e: square / (v.length - 1) / v.length };
      });
    });
    const [e, p] = [0, 1].map((k) => ({ m: shell.reduce((s, x) => s + x[k].m, 0),
      d: Math.sqrt(shell.reduce((s, x) => s + x[k].e, 0)) }));
    row(name, e.m.toFixed(3), e.d.toFixed(3), p.m.toFixed(1), p.d.toFixed(1));
    if (name === readings.at(part === 'wide' ? 0 : -1)[0]) {
      const [each, pushes] = [[0, 3], [1, 1]].map(([k, d]) => shell.map((x) => x[k].m.toFixed(d)).join(', '));
      const past = ends.length < drawn.length ? ' and past' : '';
      console.log(`    by shell, to ${ends.join(', ')} angstrom${past}: ${each} kJ/mol; ${pushes} MPa`);
    }
  }
}
function read(run) {
  const places = run.places ? placesOf(run.places) : [];
  const [wide, deep] = ['wide', 'deep'].map((part) => {
    const module = digest(KERNELS[part]).slice(0, 16), all = kept(run.dir, part, module, places);
    const has = all.filter((l) => l.c), other = lines(run.dir, part).filter((l) => l.module !== module).length;
    const bare = all.length - has.length;
    if (bare) console.log(`${bare} ${part} lines hold no coordinates: --places names their file`);
    if (other) console.log(`${other} ${part} lines are of another module and are passed over`);
    return has;
  });
  console.log(`FW3: the limit less aug-cc-pVDZ, by second order, of ${wide.length} triples, kJ/mol`);
  if (wide.length) {
    const t = wide.map((l) => ({ side: middle(l.c), ...named(l.said) }));
    row('the middle side', 'triples', 'shift, mean', 'its rms', 'the field\'s', 'the rest\'s', 'limit, rms');
    const told = (name, v) => v.length && row(name, v.length, kj(mean(v.map((p) => p.shift)), 4),
      ...[(p) => p.shift, (p) => p.wide.field - p.narrow.field,
        (p) => p.limit - p.wide.field - p.narrow.correlation, (p) => p.limit].map((f) => kj(rms(v.map(f)), 4)));
    for (const { from, to, name } of shells([3.0, 3.3, 3.8, 4.6, 5.6])) {
      told(name, t.filter((p) => p.side >= from && p.side < to));
    }
    told('all', t);
    for (const [name, v, due] of [['under 3.3 angstrom', t.filter((p) => p.side < 3.3), 0.05],
      ['past 4.6', t.filter((p) => p.side >= 4.6), 0.005]]) {
      if (!v.length) continue;
      const r = KJ * rms(v.map((p) => p.shift));
      const verdict = r <= 2 * due ? 'in' : 'PAST';
      console.log(`  ${name} ${r.toFixed(4)} rms, foretold ${due}, bar ${2 * due}: ${verdict} it`);
    }
  }
  moves(run.dir, 'wide', 'twins.json', SHIFT);
  console.log(`\nFW4: CCSD(T) less second order of ${deep.length} triples in aug-cc-pVDZ, kJ/mol, on the far pull's `
    + `third, C9 = ${C9.toFixed(1)} hartree bohr^9`);
  if (!deep.length) return;
  const c = deep.map((l) => l.c), added = deep.map(({ said }) => said[3] - said[1]);
  row('', 'triples', 'mean', 'rms');
  for (const [name, f] of [['CCSD less second order', (s) => s[2] - s[1]], ['the triples\' part', (s) => s[3] - s[2]],
    ['the two together', (s) => s[3] - s[1]]]) {
    const v = deep.map(({ said }) => f(said));
    row(name, v.length, kj(mean(v), 4), kj(rms(v), 4));
  }
  row('', 'strength s', 'damping b', 'left, rms');
  for (const [name, how] of [['as it stands', {}], ['the damping formed', { damping: true }],
    ['the strength formed', { strength: true }], ['both formed', { strength: true, damping: true }]]) {
    const { s, b, left } = formed(c, added, how);
    row(name, s.toFixed(3), b ? b.toFixed(2) : 'none', kj(left, 4));
    if (how.strength && how.damping) {
      console.log(`  ${kj(left, 4)} rms left, foretold 0.03, bar 0.05: ${KJ * left <= 0.05 ? 'in' : 'PAST'} it`);
    }
  }
  moves(run.dir, 'deep', 'twins_deep.json', PAST);
}

// ---- the demo
function show() {
  const [wide, deep] = ['wide', 'deep'].map((part) => {
    const X = load(KERNELS[part]), from = used(), got = SOLVES[part](X, RING);
    if (got.why) stop(`the ring is refused by ${part}, code ${got.why}`);
    return { ...got, seconds: used() - from };
  });
  const { shift, limit, narrow, wide: wider } = named(wide.said), n = (v) => kj(v, 3);
  console.log(`three waters in a ring, their oxygens ${middle(RING).toFixed(2)} angstrom apart; each of the seven `
    + 'parts stands in the functions of all three; kJ/mol');
  console.log(`\nby squares and second order, ${wide.columns[0]} columns, ${wide.seconds.toFixed(0)} s:`);
  row('the third', 'the field', 'correlation', 'the two');
  row('aug-cc-pVDZ, 123 functions', n(narrow.field), n(narrow.correlation), n(narrow.third));
  row('aug-cc-pVTZ, 276', n(wider.field), n(wider.correlation), n(wider.third));
  row('the limit, by the rule', n(wider.field), n(limit - wider.field), n(limit));
  console.log(`the limit is ${n(shift)} from the narrower space`);
  console.log(`\nby whole integrals in aug-cc-pVDZ, ${deep.seconds.toFixed(0)} s, each part by the field and what `
    + 'each method adds to the one before:');
  row('a part', METHODS[0], ...METHODS.slice(1).map((m) => `+ ${m}`));
  ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'].forEach((part, j) => row(part, n(deep.level[j][0]),
    ...[1, 2, 3].map((m) => n(deep.level[j][m] - deep.level[j][m - 1]))));
  row('the third', n(deep.said[0]), ...[1, 2, 3].map((m) => n(deep.said[m] - deep.said[m - 1])));
  const [, second, , last] = deep.said;
  console.log(`the third is ${n(last)} by CCSD(T), ${n(last - second)} of it past second order`);
}

function main(args) {
  const option = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
  const path = (v) => v && resolve(v);
  const run = { places: path(option('--places', null)), dir: resolve(option('--runs', RUNS)),
    kernel: path(option('--kernel', null)), most: +option('--most', Infinity) };
  const [verb, cut = '1/1'] = args, part = cut.match(/^(\d+)\/(\d+)$/)?.slice(1).map(Number) ?? [];
  if (verb === 'read') return read(run);
  if (verb === 'show') return show();
  if (!(verb in SOLVES)) stop('one of wide, deep, read, show');
  if (!(part[0] >= 1 && part[0] <= part[1])) stop(`"${cut}" is no slice a/b`);
  if (!run.places) stop('--places names the file of the triples');
  if (!existsSync(run.kernel ?? KERNELS[verb])) stop(`the module of ${verb} is absent: --kernel names it`);
  return slice(verb, part, run);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
