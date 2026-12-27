// The gate of a pair in the next space (briefs/NEXT.md, part 5, H1 to H4, and part 6's FH1).
// usage: node gate4h.mjs [kernel_s4h.wasm] [--kernel FILE] [--no-cost] [--small] [--part a/b] [--only word]
//          [--workers n] [--wide n] [--runs dir] [--parts]
//   The module is the first argument that is no flag, or --kernel's; kernel_s4h.wasm beside this file where none is
//   named. --no-cost leaves the time out. --small is the run of the CI and of the planted faults: H1 whole, H2 on a
//   lone water and on pairs of H2, H3 on a pair of H2 and on the lines, H4's lines; no pair of waters is solved, and
//   no time is read. --part a/b runs part a of b of the work, from 1, so that several processes share it; a test's
//   line stands for its share. --only runs the parts whose name holds a word. --workers is how many processes stand
//   side by side, 2 where none is named, and --wide how many of them solve two waters, 1 where none is named. --runs
//   is the folder of run4h.mjs's lines, s4h_runs where none is named. --parts prints the seconds of each.
// H0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel4h_ref).
// H1 holds the module to its pins (PINS4H_SHAPE.md), to the energies of S4l's pins, to B2's words on a refused call,
// and to the regime. H2 holds a lone water to a published program's numbers, and solves pairs whose answers are
// known. H3 reads every pair that run4h.mjs has kept and holds its two ways together. H4 reads every line, and
// solves two of them again. The cost is the median of the solves of H2 and H4. A part runs in a process of its own,
// for a module's memory leaves with it; a trap or a dead process is its part's red, and the rest still run.
// wasm-tools stands on the path.
import { readFileSync } from 'node:fs';
import { fork, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOND, EMPTY, FIELDS, KERNEL, KJ, RUNS, aloneOf, bits, cleared, digest, f64, gapOf, here, hex, key, kept,
  lay, levels, lines, load, most, named, nextOf, nextRule, olderRule, oxygens, pinsAt, record, same, sidesOf,
  spaceOf, told, upTo, used, ways, whole } from './scripts4h.mjs';

const me = fileURLToPath(import.meta.url), args = process.argv.slice(2);
const option = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
const only = option('--only', ''), share = option('--part', '1/1'), workers = +option('--workers', 2);
const wides = +option('--wide', 1), task = option('--task', null), runs = option('--runs', RUNS);
const path = option('--kernel', null) ?? args.find((a) => !a.startsWith('--')) ?? KERNEL;
const small = args.includes('--small'), noCost = small || args.includes('--no-cost');
const fresh = () => load(path);
const H = [1, 1], O = [8, 16];
const h2 = (x = 0, y = 0, z = 0) => [[...H, x, y, z], [...H, x, y, z + 1.4]];
// two H2 near each other, turned out of every plane
const TWO = [h2(), [[...H, 0.5, 4.2, 0.3], [...H, 1.4, 5.2, 0.7]]];
const sci = (x) => x.toExponential(1);
// seconds of a processor
const timed = (f) => { const from = used(), got = f(); return { got, seconds: used() - from }; };

let failed;
const want = (ok, msg) => { if (!ok) failed ??= msg; return ok; };

// ---- H1: the scripts on a fresh module, a record after every call
const PINS = pinsAt('pins4h.json') ?? { calls: {} }, OLDER = pinsAt('pins4l.json');
const run = (X, [f, ...a]) => X[f](...a.map((x) => (typeof x === 'string' ? f64(x) : x)));
const script = (name) => {
  const X = fresh(), calls = PINS.calls[name], due = PINS[name];
  want(due.length === calls.length, `${name}: ${due.length} pins for ${calls.length} calls`);
  for (const [i, call] of calls.entries()) {
    const got = record(X, run(X, call)), pin = due[i] ?? [];
    const bad = FIELDS.filter((_, j) => got[j] !== pin[j]), j = FIELDS.indexOf(bad[0]);
    want(!bad.length && pin.length === got.length, `${name}, call ${i}, ${call[0]}: ${bad.length} of ${pin.length} `
      + `fields off, the first ${bad[0]}, ${told(j, got[j])} against ${told(j, pin[j])}`);
  }
  return { records: calls.length };
};

// ---- H1: S4l's scripts of one side and of two. Its records hold other bits: the Boys table goes down from F_22, so
// stage 0 is another and the last bits of every integral with it. So a record is met by its whole numbers and by its
// energies, a hartree's bar for both spaces. The scripts with three sides, with the two waters whose f shells face
// each other, and of its codes are not this module's (PINS4H_SHAPE.md)
const SAME = ['small', 'wide', 'wider', 'turned', 'bent'], NEAR = 1e-9;
const WHOLE = ['return', 'atoms', 'electrons', 'functions', 'solves', 'refusals', 'why'];
const energy = (g) => /^(level|energy|part) |^third$/.test(g);
const older = (name) => {
  const X = fresh();
  let off = 0;
  for (const [i, call] of OLDER.calls[name].entries()) {
    const got = record(X, run(X, call)), pin = OLDER[name][i], at = `S4l's ${name}, call ${i}, ${call[0]}`;
    FIELDS.forEach((g, j) => {
      if (WHOLE.includes(g)) want(got[j] === pin[j], `${at}: ${g} is ${got[j]}, not ${pin[j]}`);
      if (!energy(g)) return;
      const by = Math.abs(f64(got[j]) - f64(pin[j]));
      off = Math.max(off, by);
      want(by < NEAR, `${at}: ${g} is ${by} hartree off S4l's, bar ${NEAR}`);
    });
  }
  return { older: OLDER.calls[name].length, off };
};

// ---- H1: what B2 says of a refused call: its return, its code, one more counted, no reading moved but the solves
// in hand; the space and the reach stand after h_pair; every init takes the readings away
const refusals = () => {
  const X = fresh(), near = 1 / 128;
  let n = 0;
  const start = (tier, sides) => lay(X, tier, sides);
  const no = (ret, code, what, f, ...a) => {
    const before = record(X), got = X[f](...a), after = record(X), at = `${f}(${a}), ${what}`;
    n++;
    want(got === ret && X.p_why() === code && after[5] === before[5] + 1,
      `${at}: ${got}, code ${X.p_why()}, ${after[5] - before[5]} refusals more, not ${ret}, ${code} and 1`);
    const free = (g) => /^(return|refusals|why|solves|stage)/.test(g);
    const moved = FIELDS.filter((g, j) => before[j] !== after[j] && !free(g));
    want(!moved.length, `${at}, refused with ${code}, moved ${moved.join(', ')}`);
  };
  // the space and the reach by what they give: the functions and the levels of a hydrogen pair
  const stands = (f) => {
    start('e', [h2()]);
    want(X.e_solve() === 1 && X.e_orbitals() === 2 && X.b_level(0, 1) === 0, `after ${f} a hydrogen pair has `
      + `${X.e_orbitals()} functions, not 2, or the reach is not 0`);
  };
  X.b_basis(0);
  X.b_reach(0);
  // 5: no nucleus, and a side with none; three sides stand nowhere
  for (const f of ['e_solve', 't_solve', 't_bend', 'h_pair', 'l_pair', 'l_third']) no(0, 5, 'no nucleus', f);
  for (const sides of [[h2(), []], [[], h2()]]) {
    start('p', sides);
    for (const f of ['h_pair', 'l_pair']) no(0, 5, 'a side with no nucleus', f);
  }
  start('p', TWO);
  want(X.h_pair() === 1, `h_pair refuses two H2, code ${X.p_why()}`);
  no(0, 5, 'on two sides', 'l_third');
  stands('h_pair');
  // 1 to 4, beside two H2 that l_pair has solved, whose stages are the smaller to read
  start('p', TWO);
  want(X.l_pair() === 1, `l_pair refuses two H2, code ${X.p_why()}`);
  const parts = () => bits(upTo(12, (k) => X.l_part(k))).join(), was = parts();
  for (const [f, side] of [['p_atom', [0]], ['p_atom', [1]], ['t_atom', [1]], ['e_atom', []]]) {
    for (const za of [[2, 1], [-1, 1], [1, 0], [1, 513]]) no(-1, 1, 'no nucleus', f, ...side, ...za, 0, 0, 6);
    for (const za of [[0, 1], [9, 19], [2, 4]]) no(-1, 2, 'no hydrogen, no oxygen', f, ...side, ...za, 0, 0, 6);
    for (const r of [[NaN, 0, 6], [0, 0, NaN], [Infinity, 0, 6], [0, -Infinity, 6], [0, 0, 1.4078125]]) {
      no(-1, 4, 'no place', f, ...side, 1, 1, ...r);
    }
  }
  for (const [f, side] of [['p_atom', 2], ['p_atom', -1], ['t_atom', 2], ['t_atom', 3], ['t_atom', -1]]) {
    no(-1, 3, 'no such side', f, side, 1, 1, 0, 0, 6);
  }
  want(X.p_atoms() === 4 && parts() === was, 'the refused nuclei changed what stood');
  // the readers past their places
  want([-1, 7, 1000].every((j) => X.b_level(j, 0) === 0) && [-1, 4, 1000].every((k) => X.b_level(0, k) === 0)
    && [-1, 12, 1000].every((k) => X.l_part(k) === 0) && [-1, 2].every((k) => X.l_squares(k) === 0),
  'a reading past the last is not 0');
  want([-1, 8, 1000].every((k) => hex(X.b_stage(k)) === EMPTY), 'a stage past the last has bytes');
  // 11, an odd electron; 7, four hydrogens in 1/64 of a bohr; 12, a field without an end
  start('p', [h2(), h2(4).slice(1)]);
  no(0, 11, 'an odd electron', 'h_pair');
  start('p', [[[...H, near, 0, 0], [...H, -near, 0, 0]], [[...H, 0, near, 0], [...H, 0, -near, 0]]]);
  no(0, 7, 'four hydrogens on one spot', 'h_pair');
  start('p', TWO);
  X.b_field(0, 0, Infinity, 0, 0, 0);
  no(0, 12, 'a field without an end', 'h_pair');
  stands('a refused h_pair');
  // b_basis and every init take the nuclei, the field and the readings away; stage 0 alone stands
  for (const [f, ...a] of [['b_basis', 0], ['e_init'], ['p_init'], ['t_init']]) {
    start('p', TWO);
    want(X.l_pair() === 1, `two H2 refused, code ${X.p_why()}`);
    X[f](...a);
    const left = record(X), none = FIELDS.filter((g, j) => g !== 'stage 0' && left[j] !== cleared(j));
    want(!none.length && left[FIELDS.indexOf('stage 0')] !== EMPTY, `${f} leaves ${none.join(', ')}`);
  }
  return { refused: n };
};

// ---- H1: the regime: the imports, the validator, the exports beside S4l's, the page map
const PAGE = 65536, FIRST = 0x7000000;
const exported = (at) => WebAssembly.Module.exports(new WebAssembly.Module(readFileSync(at))).map((e) => e.name);
const regime = () => {
  want(!WebAssembly.Module.imports(new WebAssembly.Module(readFileSync(path))).length, 'the module imports');
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, path], { encoding: 'utf8' });
  want(v.status === 0, `the validator: ${String(v.stderr || v.error).trim().split('\n').pop()}`);
  const got = exported(path), names = [...exported(join(here, 'kernel_s4l.wasm')), 'h_pair'];
  const extra = got.filter((x) => !names.includes(x)), gone = names.filter((x) => !got.includes(x));
  want(!extra.length && !gone.length, `exports: more, ${extra.join(' ')}; missing, ${gone.join(' ')}`);
  // The page map: no two regions meet, and the memory ends with the last. 00_memory.wat gives a region's bytes
  // behind its name, or behind the list of names that share the number, or before the names as "N each". $BASE4B's
  // numbers are the end of $BOYS4B's.
  const said = readFileSync(join(here, 'src_s4h/00_memory.wat'), 'utf8').match(/^;;.*$/gm)
    .map((l) => l.slice(2).trim()).join(' ');
  const NUMBER = '(\\d{1,3}(?:,\\d{3})+|\\d{2,3})(?![\\d,]*\\d)';
  const size = (name) => {
    const own = new RegExp(`\\$${name}(?:(?:,| and) \\$\\w+)*,?(?: stages? \\d(?: and \\d)?,(?: [a-z ]+,)?)? `
      + NUMBER);
    const at = said.search(new RegExp(`\\$${name}\\b`));
    if (at < 0) return 0;
    const each = [...said.slice(0, at).matchAll(new RegExp(`${NUMBER}(?: bytes)? each`, 'g'))].pop();
    return +(said.match(own)?.[1] ?? each?.[1] ?? '0').replaceAll(',', '');
  };
  const { stdout: print = '' } = spawnSync('wasm-tools', ['print', path], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const regions = [...print.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)]
    .map((m) => ({ name: m[1], at: +m[2] >>> 0 })).filter((g) => g.at >= FIRST && g.name !== 'BASE4B')
    .sort((p, q) => p.at - q.at);
  let end = FIRST;
  for (const { name, at } of regions) {
    const bytes = size(name), hexAt = `$${name} at 0x${at.toString(16)}`;
    want(bytes > 0, `no comment gives $${name}'s bytes`);
    want(at >= end, `${hexAt} begins before 0x${end.toString(16)}, where the region before it ends`);
    want(at % 16 === 0, `${hexAt} is not on 16 bytes`);
    end = at + bytes;
  }
  const pages = Math.ceil(end / PAGE), [, least, limit] = print.match(/\(memory \(;0;\) (\d+)(?: (\d+))?\)/) ?? [];
  want(regions.length > 0 && +least === pages && +limit === pages,
    `a memory of ${least} to ${limit} pages, and the regions end on page ${pages}`);
  return { said: `${regions.length} regions, ${pages} pages, ${got.length} exports` };
};

// ---- H2: a lone water in aug-cc-pVQZ, its arms 1.826444 bohr and 103.94 degrees apart, by a published program on
// the exact integrals, the 1s frozen: the mean field and second order's own part, hartree. Two constants of a trial
// outside the tree
const WATER = [0, 0, 0, 1.4386685438495574, 0, 1.1252246469366878, -1.4386685438495574, 0, 1.1252246469366878];
const PUBLISHED = { is: [-76.065148017470, -0.286662642680], bars: [1e-5, 1e-5] };
const published = (k) => {
  const { why, said } = aloneOf(fresh(), 3, WATER);
  if (why) throw new Error(`a lone water is refused, code ${why}`);
  const off = Math.abs(said[k] - PUBLISHED.is[k]), told = `${sci(off)} hartree off a published program's, bar `
    + `${sci(PUBLISHED.bars[k])}`;
  want(off < PUBLISHED.bars[k], told);
  return { said: told };
};

// ---- H2: pairs whose answers are known: 200 bohr apart, and turned. A pair's numbers here are its limit, and the
// field and the whole of the two ways in both spaces, kJ/mol
const turned = ([x, y, z]) => {
  const [a, b] = [0.7, 1.1].map((t) => [Math.cos(t), Math.sin(t)]);
  const [u, v] = [a[0] * x - a[1] * y, a[1] * x + a[0] * y];
  return [b[0] * u + b[1] * z, v, b[0] * z - b[1] * u];
};
const HOW = {
  far: { bar: 2e-3, to: ([p, q]) => [p, q.map(([z, a, x, ...r]) => [z, a, x + 200, ...r])], what: '200 bohr apart' },
  turned: { bar: 0.03, to: (sides) => sides.map((m) => m.map(([z, a, ...r]) => [z, a, ...turned(r)])),
    what: 'turned' },
};
const numbersOf = (said) => {
  const { limit, T, Q } = named(said);
  return [limit, ...[T.solved, T.both, Q.solved, Q.both].flatMap((w) => [w.field, whole(w)])].map((v) => KJ * v);
};
// the names of the eight after the limit, for a red
const WAY = ['T', 'Q'].flatMap((s) => ['as solved', "in the pair's"].flatMap((w) => ['the field', 'the whole']
  .map((e) => `${e} ${w}, aug-cc-pV${s}Z`)));
const next = (X, sides) => {
  const got = nextOf(X, sides);
  if (got.why) throw new Error(`h_pair refused, code ${got.why}`);
  return got;
};
const known = (how, name, sides, stood) => {
  const { bar, to, what } = HOW[how], X = fresh(), cost = [];
  const one = (list) => {
    const { got, seconds } = timed(() => next(X, list));
    cost.push(seconds);
    return numbersOf(got.said);
  };
  const base = how === 'far' ? upTo(9, () => 0) : stood ? numbersOf(stood) : one(sides);
  const off = one(to(sides)).map((v, k) => Math.abs(v - base[k]));
  off.forEach((v, k) => want(v < bar, `${name} ${what}: ${k ? WAY[k - 1] : 'the limit'}, is ${sci(v)} kJ/mol off, `
    + `the limit ${sci(off[0])}, bar ${bar}`));
  return { said: `${name} ${what} ${sci(off[0])}, a way ${sci(most(off))}`, cost };
};
// The kept lines, the strongest bond first. They are of the module beside this file, whichever build runs
const module = () => digest(KERNEL).slice(0, 16);
const stood = () => [...kept(runs, 'pairs', module()).values()].sort((a, b) => a.said[1] - b.said[1]);
const watersKnown = (how) => {
  const line = stood()[0], x = line?.x ?? BOND;
  return known(how, 'two waters', sidesOf(x), line?.said);
};

// ---- H3: the two ways of a pair. The rule stands in this file's arithmetic, the field as solved is the lower, and
// the cube ways' gap of two waters is under `share` of S4l's on the same pair. Where S4l's own is under `small` the
// two ways cross, and the gap is held to a number, kJ/mol
const WAYS = { floor: 0.01, share: 0.55, small: 0.2, least: 0.15 };
const ruled = (at, p, said) => {
  want(same(nextRule(p), said.slice(0, 4)), `${at}: l_part is not the rule: ${said.slice(0, 4)}, ${nextRule(p)}`);
  const up = ['T', 'Q'].map((s) => KJ * (p[s].solved.field - p[s].both.field));
  want(most(up.map((v) => Math.max(v, 0))) < WAYS.floor,
    `${at}: the field as solved lies ${most(up)} kJ/mol over the pair's functions, bar ${WAYS.floor}`);
};
const held = (at, said, narrower) => {
  const p = named(said, narrower), first = olderRule(p).cubes;
  ruled(at, p, said);
  const gap = KJ * gapOf(p.cubes), was = KJ * gapOf(first);
  want(was < WAYS.small ? gap < WAYS.least : gap < WAYS.share * was, `${at}: the cube ways stand ${gap} kJ/mol `
    + `apart, S4l's ${was}; the bar is ${WAYS.share} of S4l's, or ${WAYS.least} where that is under ${WAYS.small}`);
  return { gap, share: was < WAYS.small ? 0 : gap / was };
};
const theLines = () => {
  const got = stood().map((l) => held(`a pair at ${oxygens(l.x).toFixed(3)} angstrom`, l.said, l.narrower));
  if (!got.length) return { said: 'no line stands' };
  return { said: `${got.length} pairs, the cube ways ${most(got.map((g) => g.gap)).toFixed(3)} kJ/mol apart at the `
    + `most, ${most(got.map((g) => g.share)).toFixed(2)} of S4l's gap at the most where that is ${WAYS.small} or `
    + 'more' };
};
// two H2 beside the solves that h_pair is made of. Each gains in the functions of both. Their cube ways cross
// between S4l's spaces and these, so their gap holds no share
const twoH2 = () => {
  const X = fresh(), { said } = next(X, TWO), { solved, both } = ways(X), l = levels(X, 5), p = named(said);
  const wide = [solved, both].flatMap((w) => [w.field, w.correlation]);
  const gain = [0, 1].map((side) => KJ * (l[side][0] - l[3 + side][0])), { numbers } = spaceOf(X, 2, TWO);
  const off = [most(numbers.map((v, k) => v - said[4 + k])), most(wide.map((v, k) => v - said[8 + k]))];
  want(most(off) < 1e-12, `l_part is ${off.join(' and ')} hartree off the levels of its two spaces`);
  want(Math.min(...gain) > 1e-4, `two H2 gain ${gain.join(' and ')} kJ/mol in the functions of both`);
  ruled('two H2', p, said);
  return { said: `two H2, the rule by its bits, ${(KJ * gapOf(p.cubes)).toFixed(4)} kJ/mol apart, a gain of `
    + `${gain.map((v) => v.toFixed(4)).join(' and ')} in each other's functions` };
};

// ---- H4: every line is its module's, and two are solved again
const kindsOf = { pairs: [18, 12], far: [18, 12], water: [9, 2] };
const every = () => {
  const mine = module(), all = Object.keys(kindsOf).flatMap((part) => lines(runs, part));
  for (const [i, l] of all.entries()) {
    const [x, said] = kindsOf[l.part], at = `line ${i} of ${l.part}`;
    want(l.module === mine, `${at} is of module ${l.module}, not ${mine}`);
    want(l.why === 0 && l.x?.length === x && l.x.every(Number.isFinite), `${at} is refused, or no place`);
    if (l.why === 0) want(l.said.length === said && l.said.every(Number.isFinite), `${at} lacks a number`);
  }
  return { lines: all.length };
};
const again = (k) => {
  const list = stood(), line = list.length > k ? list[k ? list.length >> 1 : 0] : null;
  if (!line) return { none: true };
  const X = fresh(), sides = sidesOf(line.x), { got, seconds } = timed(() => next(X, sides));
  const at = `the pair at ${oxygens(line.x).toFixed(3)} angstrom`;
  want(same(got.said, line.said) && key(got.columns) === key(line.columns), `${at} is not its line again: `
    + `${got.said} against ${line.said}`);
  want(same(spaceOf(X, 1, sides).numbers, line.narrower), `${at} is not its line again in aug-cc-pVDZ`);
  return { again: at, cost: [seconds] };
};

// ---- the parts: a test's name, a part's, its work, and whether it solves two waters. The longest come first.
const PARTS = [
  ...(small ? [] : [['H2 known', 'waters turned', () => watersKnown('turned'), true],
    ...upTo(2, (k) => ['H4 runs', `again ${k + 1}`, () => again(k), true]),
    ['H2 known', 'waters far', () => watersKnown('far'), true]]),
  ...Object.keys(PINS.calls).map((name) => ['H1 bits', name, () => script(name)]),
  ...SAME.map((name) => ['H1 older', `S4l ${name}`, () => older(name)]),
  ['H1 refusals', 'refusals', refusals], ['H1 regime', 'regime', regime], 
  ['H2 field', 'a water', () => published(0)], ['H2 second', 'a water', () => published(1)],
  ...Object.keys(HOW).map((how) => ['H2 known', `H2 ${how}`, () => known(how, 'two H2', TWO)]),
  ['H3 two ways', 'two H2', twoH2], ['H3 two ways', 'the lines', theLines], ['H4 runs', 'the lines', every],
].filter(([test, name]) => !only || `${test} ${name}`.includes(only)).filter((_, i) => {
  const [a, b] = share.split('/').map(Number);
  return i % b === a - 1;
});

if (task !== null) {
  const start = used();
  let got;
  try { got = PARTS[+task][2](); } catch (e) {
    failed ??= (e instanceof WebAssembly.RuntimeError ? 'trap: ' : '') + e.message;
  }
  process.send({ got, failed, seconds: used() - start }, () => process.exit(0));
} else {
  const done = [], flags = process.argv.slice(2);
  const part = (i) => new Promise((end) => {
    let said;
    const w = fork(me, [...flags, '--task', `${i}`]);
    w.on('message', (m) => { said = m; });
    w.on('exit', (code, signal) => end(said ?? { failed: `its process ended with ${signal ?? code}` }));
  });
  // the first --wide workers take the solves of two waters, and then help the others
  const [wide, rest] = [true, false].map((w) => upTo(PARTS.length, (i) => i).filter((i) => !!PARTS[i][3] === w));
  await Promise.all(upTo(workers, async (w) => {
    const take = () => (w < wides && wide.length ? wide : rest).shift();
    for (let i = take(); i !== undefined; i = take()) done[i] = await part(i);
  }));
  for (const i of [...wide]) done[i] = await part(i);

  // ---- the tests: a test is green where every part of it is
  const TESTS = { 'H1 bits': 'the pins', 'H1 older': "S4l's energies", 'H1 refusals': "B2's words",
    'H1 regime': 'the module', 'H2 field': 'a lone water by the mean field',
    'H2 second': "second order's own part", 'H2 known': 'known answers',
    'H3 two ways': 'a pair by its two ways', 'H4 runs': 'the lines' };
  const of = (test) => done.filter((_, i) => PARTS[i][0] === test).map((d) => d.got).filter(Boolean);
  const records = of('H1 bits').reduce((s, d) => s + d.records, 0);
  const reads = {
    'H1 bits': (d) => `${records} records of ${FIELDS.length} fields in ${d.length} scripts`,
    'H1 older': (d) => `${d.reduce((s, p) => s + p.older, 0)} records in ${d.length} scripts, an energy `
      + `${sci(most(d.map((p) => p.off)))} hartree off at the most`,
    'H1 refusals': (d) => `${d.reduce((s, p) => s + p.refused, 0)} refused calls`,
    'H2 known': (d) => `in kJ/mol: ${d.map((p) => p.said).join('; ')}`,
    'H4 runs': (d) => [...d.filter((p) => p.lines !== undefined).map((p) => `${p.lines} lines`),
      ...d.filter((p) => p.again).map((p) => `${p.again} solved again${failed ? '' : ' to its bits'}`),
      ...d.filter((p) => p.none).map(() => 'no line to solve again')].join('; '),
  };
  let green = 0;
  const pinned = Object.keys(PINS.calls).length;
  const has = (test) => PARTS.some((p) => p[0] === test) || (test === 'H1 bits' && !pinned);
  const tests = Object.keys(TESTS).filter(has);
  for (const test of tests) {
    failed = undefined;
    if (test === 'H1 bits') want(pinned, 'pins4h.json is absent, or it holds no script');
    PARTS.forEach((p, i) => { if (p[0] === test && done[i].failed) want(false, `${p[1]}: ${done[i].failed}`); });
    // a red one says its first fault, and then what its parts read
    const got = of(test), read = got.length ? (reads[test] ?? ((d) => d.map((p) => p.said).join('; ')))(got) : '';
    const said = [failed, read].filter(Boolean).join('; ');
    green += +(failed === undefined);
    console.log(`${test}, ${TESTS[test]}: ${failed === undefined ? 'PASS' : 'FAIL'} (${said})`);
  }
  if (args.includes('--parts')) {
    PARTS.forEach((p, i) => console.log(`  ${p[0]} ${p[1]} ${done[i].seconds?.toFixed(1)} s of a processor`));
  }

  // ---- the cost, part 6's FH1: the median of the solves of two waters above, each on a module of its own part
  const t = done.flatMap((d, i) => (PARTS[i][3] ? d.got?.cost ?? [] : [])).sort((a, b) => a - b);
  const middle = t[t.length >> 1], dear = !noCost && t.length > 0 && !(middle < 420);
  console.log(noCost || !t.length ? 'cost: not read' : `cost: FH1 h_pair of two waters, `
    + `${t.map((s) => s.toFixed(0)).join(', ')} s, foretold 240, bar 420; processor time, the median of ${t.length} `
    + `solves ${middle.toFixed(0)}${dear ? ': OVER ITS BAR' : ''}`);
  console.log(`S4h kernel gates: ${green}/${tests.length} (${records} records)`);
  process.exit(green === tests.length && !dear ? 0 : 1);
}
