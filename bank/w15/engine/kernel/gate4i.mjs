// The gate of the inner electrons and the light (briefs/INNER.md, part 5, I1 to I6, and part 6's FI1).
// usage: node gate4i.mjs [kernel_s4i.wasm] [--kernel FILE] [--no-cost] [--small] [--part a/b] [--only word]
//          [--workers n] [--wide n] [--runs dir] [--parts]
//   The module is the first argument that is no flag, or --kernel's; kernel_s4i.wasm beside this file where none is
//   named. --no-cost leaves the time out. --small is the run of the CI and of the planted faults: I1 whole, I2 on a
//   lone water, I3 to I5 on a lone water, on a water beside a pair of hydrogens and on two such pairs, I6's lines;
//   past the pins no pair of waters is solved, and no time is read. --part a/b runs part a of b of the work, from 1,
//   so that several processes share it; a test's line stands for its share. --only runs the parts whose name holds
//   a word. --workers is how many processes stand side by side, 2 where none is named, and --wide how many of them
//   solve two waters, 1 where none is named. --runs is the folder of run4i.mjs's lines, s4i_runs where none is
//   named. --parts prints the seconds of each.
// I0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel4i_ref).
// I1 holds the module to its pins (PINS4I_SHAPE.md), to B2's words on a refused call, and to the regime. I2 holds a
// lone water to a published program's numbers. I3 holds the outer sum to kernel_s4h.wasm's second order in
// aug-cc-pVDZ, and i_part to the levels of the solves that i_pair is made of. I4 holds the light's slope of the mean
// field to its mean. I5 solves pairs whose answers are known. I6 reads every line, and solves three of them again:
// the strongest word, the middle one and the weakest. The cost is the median of five solves of two waters, each in a
// process of its own, and the third line solved again is no part of it. A part runs in a process of its own, for a
// module's memory leaves with it; a trap or a dead process is its part's red, and the rest still run. wasm-tools
// stands on the path.
import { readFileSync } from 'node:fs';
import { fork, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOND, EMPTY, FIELDS, INNER, KERNEL, KJ, RUNS, SHARES, aloneOf, bits, byHand, cleared, digest, f64, here, hex,
  innerOf, key, kept, lay, levels, lines, load, most, named, oxygens, pinsAt, record, same, sidesOf, told, upTo,
  used } from './scripts4i.mjs';
import { KERNEL as OLDER, aloneOf as olderAlone } from './scripts4h.mjs';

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
// S4b's rigid water, its arms 1.826444 bohr and 103.94 degrees apart; and a pair of hydrogens out of every plane of
// it: the place of the pins' script "pair"
const WATER = [0, 0, 0, 1.4386685438495574, 0, 1.1252246469366878, -1.4386685438495574, 0, 1.1252246469366878];
const BESIDE = [[[...O, 0, 0, 0], [...H, WATER[3], 0, WATER[5]], [...H, WATER[6], 0, WATER[8]]],
  [[...H, 0.4, 3.9, 0.9], [...H, 1.1, 4.6, 1.9]]];
const sci = (x) => x.toExponential(1);
// seconds of a processor
const timed = (f) => { const from = used(), got = f(); return { got, seconds: used() - from }; };

let failed;
const want = (ok, msg) => { if (!ok) failed ??= msg; return ok; };

// ---- I1: the scripts on a fresh module, a record after every call
const PINS = pinsAt('pins4i.json') ?? { calls: {} };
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

// ---- I1: what B2 says of a refused call: its return, its code, one more counted, no reading moved but the solves
// in hand; the space and the reach stand after i_pair; every init takes the readings away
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
  // 5: no nucleus, and a side with none
  for (const f of ['e_solve', 't_solve', 't_bend', 'i_pair']) no(0, 5, 'no nucleus', f);
  for (const sides of [[h2(), []], [[], h2()]]) {
    start('p', sides);
    no(0, 5, 'a side with no nucleus', 'i_pair');
  }
  start('p', TWO);
  want(X.i_pair() === 1, `i_pair refuses two H2, code ${X.p_why()}`);
  const parts = () => bits(upTo(8, (k) => X.i_part(k))).join(), was = parts();
  stands('i_pair');
  // 1 to 4, beside two H2 that i_pair has solved, whose stages are the smaller to read
  start('p', TWO);
  want(X.i_pair() === 1 && parts() === was, `i_pair of two H2 is not itself again, code ${X.p_why()}`);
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
    && [-1, 8, 1000].every((k) => X.i_part(k) === 0) && [-1, 2].every((k) => X.l_squares(k) === 0)
    && [-1, 2, 1000].every((k) => X.e_light(k) === 0), 'a reading past the last is not 0');
  want([-1, 8, 1000].every((k) => hex(X.b_stage(k)) === EMPTY), 'a stage past the last has bytes');
  // 11, an odd electron; 7, four hydrogens in 1/64 of a bohr; 12, a field without an end, and a share that is no
  // number
  start('p', [h2(), h2(4).slice(1)]);
  no(0, 11, 'an odd electron', 'i_pair');
  start('p', [[[...H, near, 0, 0], [...H, -near, 0, 0]], [[...H, 0, near, 0], [...H, 0, -near, 0]]]);
  no(0, 7, 'four hydrogens on one spot', 'i_pair');
  start('p', TWO);
  X.b_field(0, 0, Infinity, 0, 0, 0);
  no(0, 12, 'a field without an end', 'i_pair');
  stands('a refused i_pair');
  start('p', TWO);
  X.b_light(NaN);
  no(0, 12, 'a share that is no number', 'p_solve', 3);
  // b_basis and every init take the nuclei, the field, the share and the readings away; stage 0 alone stands
  for (const [f, ...a] of [['b_basis', 0], ['e_init'], ['p_init'], ['t_init']]) {
    start('p', TWO);
    X.b_light(0.125);
    want(X.i_pair() === 1, `two H2 refused, code ${X.p_why()}`);
    X[f](...a);
    const left = record(X), none = FIELDS.filter((g, j) => g !== 'stage 0' && left[j] !== cleared(j));
    want(!none.length && left[FIELDS.indexOf('stage 0')] !== EMPTY, `${f} leaves ${none.join(', ')}`);
  }
  return { refused: n };
};

// ---- I1: the regime: the imports, the validator, the exports beside S4h's, the page map
const PAGE = 65536, FIRST = 0x7000000;
const GONE = ['h_pair', 'l_pair', 'l_third', 'l_part'], NEW = ['b_light', 'e_light', 'i_pair', 'i_part'];
const exported = (at) => WebAssembly.Module.exports(new WebAssembly.Module(readFileSync(at))).map((e) => e.name);
const regime = () => {
  want(!WebAssembly.Module.imports(new WebAssembly.Module(readFileSync(path))).length, 'the module imports');
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, path], { encoding: 'utf8' });
  want(v.status === 0, `the validator: ${String(v.stderr || v.error).trim().split('\n').pop()}`);
  const got = exported(path), names = [...exported(OLDER).filter((x) => !GONE.includes(x)), ...NEW];
  const extra = got.filter((x) => !names.includes(x)), gone = names.filter((x) => !got.includes(x));
  want(!extra.length && !gone.length, `exports: more, ${extra.join(' ')}; missing, ${gone.join(' ')}`);
  // The page map: no two regions meet, and the memory ends with the last. 00_memory.wat gives a region's bytes
  // behind its name, or behind the list of names that share the number, or before the names as "N each". $BASE4B's
  // numbers are the end of $BOYS4B's.
  const said = readFileSync(join(here, 'src_s4i/00_memory.wat'), 'utf8').match(/^;;.*$/gm)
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

// ---- I2: S4b's rigid water in the third space by a published program on the exact integrals: the mean field, what
// the outer sum and the whole sum add, and the mass's part and the contact's of the light's mean on the mean
// field's density, hartree. Five constants of a trial outside the tree
const PUBLISHED = { is: [-76.05559754, -0.26862724, -0.32001739, -0.25146258, 0.19989004], bar: 1e-5,
  names: ['the mean field', 'the outer sum', 'the whole sum', 'the mass', 'the contact'] };
const alone = (X, space, share = 0) => {
  const got = aloneOf(X, space, WATER, share);
  if (got.why) throw new Error(`a lone water is refused, code ${got.why}`);
  return got.said;
};
const published = () => {
  const said = alone(fresh(), INNER), is = [said[0], said[1], said[2], said[4], said[5]];
  const off = is.map((v, k) => Math.abs(v - PUBLISHED.is[k]));
  off.forEach((v, k) => want(v < PUBLISHED.bar, `${PUBLISHED.names[k]} of a lone water is ${is[k]}, ${sci(v)} `
    + `hartree off a published program's, bar ${sci(PUBLISHED.bar)}`));
  return { said: `${PUBLISHED.names.map((name, k) => `${name} ${sci(off[k])}`).join(', ')} hartree off a published `
    + `program's, bar ${sci(PUBLISHED.bar)}` };
};

// ---- I3: one solve, two sums. The outer sum is kernel_s4h.wasm's second order, whose inner orbitals are left out,
// in aug-cc-pVDZ: a lone water, and the five solves of a pair. The modules' Boys tables end at other orders, so a
// level is met within NEAR and not by its bits
const NEAR = 1e-9, WIDE = 1;
const fives = (X, sides) => {
  X.b_basis(WIDE);
  X.b_reach(1);
  lay(X, 'p', sides);
  if (X.p_solve(4) !== 1) throw new Error(`p_solve(4) refused, code ${X.p_why()}`);
  return levels(X, 5).flatMap((l) => l.slice(0, 2));
};
const frozen = (name, sides) => {
  const read = (X, lone) => {
    if (sides) return fives(X, sides);
    const got = lone(X, WIDE, WATER);
    if (got.why) throw new Error(`a lone water is refused, code ${got.why}`);
    return got.said.slice(0, 2);
  };
  const a = read(fresh(), aloneOf), b = read(load(OLDER), olderAlone), off = most(a.map((v, k) => v - b[k]));
  want(a.length === b.length && off < NEAR, `${name}: a level is ${sci(off)} hartree off kernel_s4h.wasm's, bar `
    + `${sci(NEAR)}`);
  return { said: `${name} ${sci(off)} hartree off kernel_s4h.wasm's` };
};
// i_part beside the solves that i_pair is made of: the host lays the three shares itself and forms the eight
// numbers from the levels, a rounding for a rounding. The five at no share are met by their bits. A solve at a share
// ends where its start leads, and i_pair starts it on the columns that stand, so the slopes are met within END
const END = 1e-10, STILL = [1, 4, 5, 6, 7], SLOPES = [0, 2, 3];
const pair = (X, sides) => {
  const got = innerOf(X, sides);
  if (got.why) throw new Error(`i_pair refused, code ${got.why}`);
  return got;
};
const made = () => {
  const { said } = pair(fresh(), BESIDE), hand = byHand(fresh(), BESIDE), of = (list, v) => list.map((k) => v[k]);
  const off = most(SLOPES.map((k) => said[k] - hand[k]));
  want(same(of(STILL, said), of(STILL, hand)), `i_part at no share is not the levels of its solves: `
    + `${of(STILL, said)} against ${of(STILL, hand)}`);
  want(off < END, `a slope of i_part is ${sci(off)} hartree off the levels of its solves, bar ${sci(END)}`);
  return { said: `a water beside H2, i_part is the levels of its solves, by its bits at no share and a slope `
    + `${sci(off)} hartree off` };
};
// two H2 have no inner electron: the two sums are one
const none = () => {
  const p = named(pair(fresh(), TWO).said);
  want(p.inner === 0 && same([p.outer], [p.whole]) && p.word === p.light, `two H2 hold ${p.inner} hartree of inner `
    + 'electrons, or their two sums differ');
  return { said: 'two H2 hold no inner part' };
};

// ---- I4: the light's slope of the mean field, the share 1/4 less the share -1/4 times 2, is the light's mean on
// the mean field's density at no share, hartree
const SLOPE = 2e-6;
const sloped = (name, slope, mean) => {
  const off = Math.abs(slope - mean);
  want(off < SLOPE && Math.abs(mean) > 1e-7, `${name}: the slope ${slope} and the mean ${mean} are ${sci(off)} `
    + `hartree apart, bar ${sci(SLOPE)}`);
  return `${name} ${sci(off)}`;
};
const slopes = () => {
  const X = fresh(), [zero, plus, minus] = SHARES.map((s) => alone(X, INNER, s));
  return { said: sloped('a lone water', (plus[0] - minus[0]) * 2.0, zero[3]) };
};
const slopeOf = (name, sides) => {
  const { got, seconds } = timed(() => pair(fresh(), sides)), p = named(got.said);
  return { said: sloped(name, p.slope, p.mean), cost: [seconds] };
};

// ---- I5: pairs whose answers are known: turned, and 200 bohr apart. A pair's numbers here are its word, its inner
// electrons and the light, kJ/mol
const turned = ([x, y, z]) => {
  const [a, b] = [0.7, 1.1].map((t) => [Math.cos(t), Math.sin(t)]);
  const [u, v] = [a[0] * x - a[1] * y, a[1] * x + a[0] * y];
  return [b[0] * u + b[1] * z, v, b[0] * z - b[1] * u];
};
const HOW = {
  far: { bar: 1e-4, to: ([p, q]) => [p, q.map(([z, a, x, ...r]) => [z, a, x + 200, ...r])], what: '200 bohr apart' },
  turned: { bar: 0.002, to: (sides) => sides.map((m) => m.map(([z, a, ...r]) => [z, a, ...turned(r)])),
    what: 'turned' },
};
const WAY = ['the word', 'the inner electrons', 'the light'];
const numbersOf = (said) => said.slice(0, 3).map((v) => KJ * v);
const known = (how, name, sides, stood) => {
  const { bar, to, what } = HOW[how], X = fresh(), cost = [];
  const one = (list) => {
    const { got, seconds } = timed(() => pair(X, list));
    cost.push(seconds);
    return numbersOf(got.said);
  };
  const base = how === 'far' ? upTo(3, () => 0) : stood ? numbersOf(stood) : one(sides);
  const off = one(to(sides)).map((v, k) => Math.abs(v - base[k]));
  off.forEach((v, k) => want(v < bar, `${name} ${what}: ${WAY[k]} is ${sci(v)} kJ/mol off, bar ${bar}`));
  return { said: `${name} ${what} ${sci(off[0])}, a part ${sci(most(off))}`, cost };
};
// The kept lines, the strongest word first. They are of the module beside this file, whichever build runs
const module = () => digest(KERNEL).slice(0, 16);
const stood = () => [...kept(runs, 'pairs', module()).values()].sort((a, b) => a.said[0] - b.said[0]);
const watersKnown = (how) => {
  const line = stood()[0], x = line?.x ?? BOND;
  return known(how, 'two waters', sidesOf(x), line?.said);
};

// ---- I6: every line is its module's, and three are solved again
const kindsOf = { pairs: [18, 8], water: [9, 6] };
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
  const list = stood(), line = list.length > k ? list[[0, list.length >> 1, list.length - 1][k]] : null;
  if (!line) return { none: true };
  const { got, seconds } = timed(() => pair(fresh(), sidesOf(line.x)));
  const at = `the pair at ${oxygens(line.x).toFixed(3)} angstrom`;
  want(same(got.said, line.said) && key(got.columns) === key(line.columns), `${at} is not its line again: `
    + `${got.said} against ${line.said}`);
  return { again: at, cost: k < 2 ? [seconds] : [] };
};

// ---- the parts: a test's name, a part's, its work, and whether it solves two waters. The longest come first.
const PARTS = [
  ...(small ? [] : [['I5 known', 'waters turned', () => watersKnown('turned'), true],
    ...upTo(3, (k) => ['I6 runs', `again ${k + 1}`, () => again(k), true]),
    ['I5 known', 'waters far', () => watersKnown('far'), true],
    ['I4 slope', 'two waters', () => slopeOf('two waters', sidesOf(BOND)), true],
    ['I3 two sums', 'two waters', () => frozen('the five solves of two waters', sidesOf(BOND))]]),
  ...Object.keys(PINS.calls).map((name) => ['I1 bits', name, () => script(name)]),
  ['I1 refusals', 'refusals', refusals], ['I1 regime', 'regime', regime],
  ['I2 known', 'a water', published],
  ['I3 two sums', 'a water', () => frozen('a lone water')],
  ['I3 two sums', 'beside', () => frozen('the five solves of a water beside H2', BESIDE)],
  ['I3 two sums', 'made', made], ['I3 two sums', 'two H2', none],
  ['I4 slope', 'a water', slopes], ['I4 slope', 'beside', () => slopeOf('a water beside H2', BESIDE)],
  ...Object.keys(HOW).map((how) => ['I5 known', `beside ${how}`, () => known(how, 'a water beside H2', BESIDE)]),
  ['I6 runs', 'the lines', every],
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
  const TESTS = { 'I1 bits': 'the pins', 'I1 refusals': "B2's words", 'I1 regime': 'the module',
    'I2 known': 'a lone water by a published program', 'I3 two sums': 'one solve, two sums',
    'I4 slope': "the light's slope and its mean", 'I5 known': 'turned, apart', 'I6 runs': 'the lines' };
  const of = (test) => done.filter((_, i) => PARTS[i][0] === test).map((d) => d.got).filter(Boolean);
  const records = of('I1 bits').reduce((s, d) => s + d.records, 0);
  const reads = {
    'I1 bits': (d) => `${records} records of ${FIELDS.length} fields in ${d.length} scripts`,
    'I1 refusals': (d) => `${d.reduce((s, p) => s + p.refused, 0)} refused calls`,
    'I4 slope': (d) => `in hartree, the slope less the mean: ${d.map((p) => p.said).join('; ')}`,
    'I5 known': (d) => `in kJ/mol: ${d.map((p) => p.said).join('; ')}`,
    'I6 runs': (d) => [...d.filter((p) => p.lines !== undefined).map((p) => `${p.lines} lines`),
      ...d.filter((p) => p.again).map((p) => `${p.again} solved again${failed ? '' : ' to its bits'}`),
      ...d.filter((p) => p.none).map(() => 'no line to solve again')].join('; '),
  };
  let green = 0;
  const pinned = Object.keys(PINS.calls).length;
  const has = (test) => PARTS.some((p) => p[0] === test) || (test === 'I1 bits' && !pinned);
  const tests = Object.keys(TESTS).filter(has);
  for (const test of tests) {
    failed = undefined;
    if (test === 'I1 bits') want(pinned, 'pins4i.json is absent, or it holds no script');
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

  // ---- the cost, part 6's FI1: the median of the solves of two waters above, each on a module of its own part
  const t = done.flatMap((d, i) => (PARTS[i][3] ? d.got?.cost ?? [] : [])).sort((a, b) => a - b);
  const middle = t[t.length >> 1], dear = !noCost && t.length > 0 && !(middle < 18);
  console.log(noCost || !t.length ? 'cost: not read' : `cost: FI1 i_pair of two waters, `
    + `${t.map((s) => s.toFixed(1)).join(', ')} s, foretold 9, bar 18; processor time, the median of ${t.length} `
    + `processes ${middle.toFixed(1)}${dear ? ': OVER ITS BAR' : ''}`);
  console.log(`S4i kernel gates: ${green}/${tests.length} (${records} records)`);
  process.exit(green === tests.length && !dear ? 0 : 1);
}
