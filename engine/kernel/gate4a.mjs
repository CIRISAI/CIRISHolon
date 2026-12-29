// The gate of two nitrogen molecules solved in the kernel (briefs/NITROGEN.md, part 5, A1 to A6).
// usage: node gate4a.mjs [--small] [--wide FILE] [--step FILE] [--host DIR] [--only word] [--workers n] [--runs DIR]
//          [--parts]
//   --small is the run of the CI and of the planted faults: no pair of N2 is solved past aug-cc-pVDZ in the first
//   module nor past STO-3G in the second, and no line is solved again. --wide and --step name other builds of
//   kernel_s4a.wasm and kernel_s4k.wasm. --host is a folder whose scripts4a.mjs or law4a.mjs takes the place of this
//   one's. --only runs the parts whose name holds a word. --workers is how many processes stand side by side, 2 where
//   none is named; a module takes 1.5 GB. --runs is the folder of run4a.mjs's lines. --parts prints each one's
//   seconds.
// A0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel4a_ref, and the older tiers').
// A1 holds both modules to pins4a.json (PINS4A_SHAPE.md) and, with no nitrogen, to pins4h.json and pins4b.json on
// every field but the digest of stage 0, whose front is met by the module's bytes; then the refusals and the regime.
// A2 is a lone N2 beside part 2's numbers. A3 reads the ten places of part 2, and what a pair's parts are. A4 moves
// two N2 as a whole. A5 reads every line, and solves two again. A6 forms the law and the gas from the lines, and
// holds the gas's quantum part to this file's own differences. A part runs in a process of its own; a trap is its
// part's red.
import { existsSync, readFileSync } from 'node:fs';
import { fork, spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BOHR, EMPTY, FIELDS, KERNELS, KJ, N, RUNS, bits, digest, f64, fresh, here, hex, key, kept, lay, levels,
  lines, lone, middles, most, pinsAt, recordOf, rms, run, same, sidesOf, stepAlone, stepPair, told, upTo, used,
  wideAlone, widePair } from './scripts4a.mjs';
import { fnv } from './scripts4l.mjs';
import { FAR, HEAT, TENTHS, TRIAL, everyPlace } from './run4a.mjs';

const me = fileURLToPath(import.meta.url), args = process.argv.slice(2);
const option = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
const only = option('--only', ''), workers = +option('--workers', 2), task = option('--task', null);
const runs = option('--runs', RUNS), host = option('--host', null), small = args.includes('--small');
const path = { wide: option('--wide', KERNELS.wide), step: option('--step', KERNELS.step) };
const hosted = (file) => {
  const other = host && join(resolve(host), file);
  return import(pathToFileURL(other && existsSync(other) ? other : join(here, file)));
};
const { partsOf } = await hosted('scripts4a.mjs'), Law = await hosted('law4a.mjs');
const X = (which) => fresh(path[which]);
const sci = (x) => x.toExponential(1);

let failed;
const want = (ok, msg) => { if (!ok) failed ??= msg; return ok; };
const good = (got, what) => { if (got.why) throw new Error(`${what} is refused, code ${got.why}`); return got; };

// ---- A1: a script on a fresh module, a record after every call
const PINS = pinsAt('pins4a.json') ?? { s4a: { calls: {} }, s4k: { calls: {} } };
const TIER = { wide: 's4a', step: 's4k' };
const script = (which, name) => {
  const pins = PINS[TIER[which]], calls = pins.calls[name], due = pins[name], M = X(which), F = FIELDS[which];
  want(due.length === calls.length, `${TIER[which]} ${name}: ${due.length} pins for ${calls.length} calls`);
  for (const [i, call] of calls.entries()) {
    const got = recordOf[which](M, run(M, call)), pin = due[i] ?? [], bad = F.filter((_, j) => got[j] !== pin[j]);
    const j = F.indexOf(bad[0]);
    want(!bad.length && pin.length === got.length, `${TIER[which]} ${name}, call ${i}, ${call[0]}: ${bad.length} of `
      + `${F.length} fields off, the first ${bad[0]}, ${told(which, j, got[j])} against ${told(which, j, pin[j])}`);
  }
  return { records: calls.length };
};
// The older tier's scripts. Stage 0 is longer by nitrogen's numbers, and its front, `front` f64, is the older one's
const OLDER = {
  wide: { pins: 'pins4h.json', module: 'kernel_s4h.wasm', front: 17940, at: 0x6FC0000 },
  step: { pins: 'pins4b.json', module: 'kernel_s4b.wasm', front: 11615, at: 0x6FE0000 },
};
const older = (which, name) => {
  const { pins, front, at } = OLDER[which], P = pinsAt(pins), calls = P.calls[name], M = X(which), F = FIELDS[which];
  const zero = F.indexOf('stage 0');
  let read = false;
  for (const [i, call] of calls.entries()) {
    const got = recordOf[which](M, run(M, call)), pin = P[name][i];
    const bad = F.filter((g, j) => j !== zero && got[j] !== pin[j]), j = F.indexOf(bad[0]), what = `${pins} ${name}, `
      + `call ${i}, ${call[0]}`;
    want(!bad.length, `${what}: ${bad.length} fields off, the first ${bad[0]}, ${told(which, j, got[j])} against `
      + `${told(which, j, pin[j])}`);
    want((pin[zero] === EMPTY) === (got[zero] === EMPTY), `${what}: stage 0 stands in one alone`);
    if (!read && pin[zero] !== EMPTY) {
      read = true;
      want(fnv(new Uint8Array(M.memory.buffer, at, 8 * front)) === pin[zero], `${what}: stage 0's front is another`);
    }
  }
  want(read, `${pins} ${name}: no stage 0 stands`);
  return { records: calls.length };
};

// ---- A1: what is refused beside the charge 7: the return, the code, one more counted, no reading moved
const refusals = (which) => {
  const M = X(which), tiers = [['p_atom', [0]], ['p_atom', [1]], ['e_atom', []]], F = FIELDS[which];
  let n = 0;
  const no = (ret, code, f, ...a) => {
    const before = recordOf[which](M), got = M[f](...a), after = recordOf[which](M);
    const what = `${TIER[which]}, ${f}(${a})`;
    n++;
    want(got === ret && M.p_why() === code && after[5] === before[5] + 1, `${what}: ${got}, code ${M.p_why()}, not `
      + `${ret} and ${code}`);
    const moved = F.filter((g, j) => before[j] !== after[j] && !/^(return|refusals|why|solves|stage)/.test(g));
    want(!moved.length, `${what}, refused with ${code}, moved ${moved.join(', ')}`);
  };
  M.b_basis(0);
  M.b_reach(1);
  lay(M, 'p', [[[...N, 0, 0, 0], [...N, 0, 0, 2.1]], [[1, 1, 0, 0, 7], [1, 1, 0, 0, 8.4]]]);
  want(M.p_solve(3) === 1, `N2 beside H2 is refused, code ${M.p_why()}`);
  for (const [f, side] of tiers) {
    for (const za of [[7, 6], [7, 0], [7, 513], [-7, 14]]) no(-1, 1, f, ...side, ...za, 0, 4, 0);
    for (const za of [[0, 1], [5, 11], [6, 12], [9, 19]]) no(-1, 2, f, ...side, ...za, 0, 4, 0);
    no(-1, 4, f, ...side, ...N, NaN, 0, 0);
    no(-1, 4, f, ...side, ...N, 0, 0, 0.005);
  }
  no(-1, 3, 'p_atom', 2, ...N, 0, 4, 0);
  // a nitrogen of one side is an odd electron
  lay(M, 'p', [[[...N, 0, 0, 0]], [[...N, 0, 0, 2.1]]]);
  no(0, 11, 'p_solve', 3);
  // two N2 in STO-3G have 14 filled orbitals: past the first module's 12, inside the second's 15
  const two = sidesOf(everyPlace()[0].at);
  lay(M, 'p', two);
  if (which === 'wide') no(0, 11, 'p_solve', 3);
  else want(M.p_solve(3) === 1, `two N2 in STO-3G are refused, code ${M.p_why()}`);
  // three stand nowhere in the first, and past the filled in the second
  lay(M, 't', [...two, []]);
  if (which === 'step') {
    lay(M, 't', [...two, two[0].map(([z, a, x, y, w]) => [z, a, x + 30, y, w])]);
    no(0, 11, 't_solve');
  }
  return { refused: n };
};

// ---- A1: the regime: the imports, the validator, the exports beside the older module's, the page map
const PAGE = 65536, OWNED = 0x2000000;
const FILES = { wide: ['src_s4a/00_memory.wat'], step: ['src_s4k/00_memory.wat', 'src_s4b/01_amps.wat'] };
const exported = (at) => WebAssembly.Module.exports(new WebAssembly.Module(readFileSync(at))).map((e) => e.name);
const limitsOf = (print) => print.match(/\(memory \(;0;\) (\d+)(?: (\d+))?\)/).slice(1).map(Number);
const print = (at) => spawnSync('wasm-tools', ['print', at], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout ?? '';
const regime = (which) => {
  const mine = path[which], old = join(here, OLDER[which].module), tier = TIER[which];
  want(!WebAssembly.Module.imports(new WebAssembly.Module(readFileSync(mine))).length, `${tier} imports`);
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, mine], { encoding: 'utf8' });
  want(v.status === 0, `${tier}, the validator: ${String(v.stderr || v.error).trim().split('\n').pop()}`);
  want(exported(mine).sort().join() === exported(old).sort().join(), `${tier}'s exports are not the older tier's`);
  // No two regions meet. A region's bytes stand in the map's text behind its name, or behind the list of names that
  // share the number, or before the names as "N each"; $BASE4B's numbers are the end of $BOYS4B's
  const said = FILES[which].map((f) => readFileSync(join(here, f), 'utf8').match(/^;;.*$/gm)
    .map((l) => l.slice(2).trim()).join(' '));
  const NUMBER = '(\\d{1,3}(?:,\\d{3})+|\\d{2,3})(?![\\d,]*\\d)';
  const size = (name) => {
    const own = new RegExp(`\\$${name}(?:(?:,| and) \\$\\w+)*,?(?: stages? \\d(?: and \\d)?,(?: [a-z ]+,)?)? `
      + NUMBER);
    for (const text of said) {
      const at = text.search(new RegExp(`\\$${name}\\b`));
      if (at < 0) continue;
      const each = [...text.slice(0, at).matchAll(new RegExp(`${NUMBER}(?: bytes)? each`, 'g'))].pop();
      const n = text.match(own)?.[1] ?? each?.[1];
      if (n) return +n.replaceAll(',', '');
    }
    return 0;
  };
  const text = print(mine);
  const regions = [...text.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)]
    .map((m) => ({ name: m[1], at: +m[2] >>> 0 })).filter((g) => g.at >= OWNED && g.name !== 'BASE4B')
    .sort((p, q) => p.at - q.at);
  let end = OWNED;
  for (const { name, at } of regions) {
    const bytes = size(name), hexAt = `${tier}'s $${name} at 0x${at.toString(16)}`;
    want(bytes > 0, `no comment gives $${name}'s bytes`);
    want(at >= end, `${hexAt} begins before 0x${end.toString(16)}, where the region before it ends`);
    want(at % 16 === 0, `${hexAt} is not on 16 bytes`);
    end = at + bytes;
  }
  want(regions[0]?.name === 'BOYS4B' && regions[1]?.name === 'H4B',
    `${tier}: stage 0 does not stand under the header`);
  const pages = Math.ceil(end / PAGE), [least, limit] = limitsOf(text), [was] = limitsOf(print(old));
  want(least === pages && limit === pages && pages === was,
    `${tier}: a memory of ${least} to ${limit} pages, the regions end on page ${pages}, the older tier has ${was}`);
  return { said: `${tier}: ${regions.length} regions, ${pages} pages, ${exported(mine).length} exports` };
};

// ---- A2: a lone N2 at 2.0851240 bohr beside part 2's numbers, hartree. The brief's bars, 1e-6 and 1e-8, are read in
// the referee (kernel4a_ref.rs); a module's are these: the first ends its squares at 2^-17, the second has the
// published digits of STO-3G where the outside program has two fewer
const LONE = [[-107.4973175656, -0.1561562446, -0.1546596055, -0.0017370648],
  [-108.9598140297, -0.3189227859, -0.3210936683, -0.0136033294], [-108.9834904772, -0.3810436019],
  [-108.9903054451, -0.4032612319]];
const BARS = { wide: () => 1e-5, step: (space) => (space ? 1e-6 : 1e-7) };
const alone = (which, spaces) => {
  const off = spaces.map((space) => {
    let got;
    if (which === 'wide') got = good(wideAlone(X(which), space, lone()), 'a lone N2').said;
    else {
      const [f, two, cc, all] = good(stepAlone(X(which), space, lone()), 'a lone N2').level;
      got = [f, two - f, cc - f, all - cc];
    }
    const by = most(got.map((v, k) => v - LONE[space][k])), bar = BARS[which](space);
    want(by < bar, `${TIER[which]}, a lone N2 in space ${space}: ${sci(by)} hartree off, bar ${bar}`);
    return by;
  });
  return { said: `${TIER[which]} ${off.map(sci).join(', ')}` };
};

// ---- A3: the ten places of part 2, by the lines; and what a pair's parts are, on the small pairs
const mine = () => [KERNELS.wide, KERNELS.step].map((f) => digest(f).slice(0, 16));
const stood = () => {
  const done = kept(runs, 'pairs', mine());
  return everyPlace().flatMap((p) => { const l = done.get(key(p.at)); return l ? [l] : []; });
};
const ten = () => {
  const of = new Map(stood().map((l) => [l.i, l])), off = [];
  for (const [i, apart, limit, more, step] of TRIAL) {
    const l = of.get(i);
    if (!want(l, `place ${i} is in no line`)) continue;
    const r = partsOf(l.said, l.level), by = [KJ * r.limit - limit - more, KJ * r.step - step];
    want(Math.abs(middles(l.x) - apart) < 1e-3, `place ${i} has its middles ${middles(l.x)} angstrom apart`);
    want(Math.abs(by[0]) < 0.02, `place ${i}: the cubes are ${by[0].toFixed(4)} kJ/mol off, bar 0.02`);
    want(Math.abs(by[1]) < 0.01, `place ${i}: the step is ${by[1].toFixed(4)} kJ/mol off, bar 0.01`);
    want(Math.abs(r.whole - r.limit - r.step) < 1e-15, `place ${i}: the whole is not its two parts`);
    off.push(by);
  }
  return { said: `ten places, the cubes ${most(off.map((v) => v[0])).toFixed(4)} and the step `
    + `${most(off.map((v) => v[1])).toFixed(4)} kJ/mol off at the most` };
};
// an N2 beside an H2 by h_pair: l_part is the cubes of the two wide spaces, 27/37, by its bits, and each molecule
// gains in the functions of both
const HIGH = [[[...N, 0, 0, -1.042562], [...N, 0, 0, 1.042562]], [[1, 1, 0.4, -0.7, 5.4], [1, 1, 0.4, -0.7, 6.8]]];
const rule = () => {
  const M = X('wide'), { said } = good(widePair(M, HIGH), 'N2 beside H2'), l = levels(M, 5);
  const cube = (f, e, t) => f + (e + (27 / 37) * (e - t)), both = cube(said[10], said[11], said[7]);
  want(same([said[1], said[2], said[3]], [both, cube(said[8], said[9], said[5]), both]),
    `l_part is not the cubes of its two spaces: ${said.slice(0, 4)}`);
  const gain = [0, 1].map((k) => KJ * (l[k][0] - l[3 + k][0]));
  want(Math.min(...gain) > 1e-4, `the two gain ${gain.join(' and ')} kJ/mol in the functions of both`);
  const by = (k) => l[2][k] - l[3][k] - l[4][k];
  want(Math.abs(by(0) - said[10]) < 1e-12 && Math.abs(by(1) - by(0) - said[11]) < 1e-12,
    'the pair is not less its two in the functions of both');
  return { said: `N2 beside H2 gains ${gain.map((v) => v.toFixed(4)).join(' and ')} kJ/mol in the other's `
    + 'functions' };
};

// ---- A4: two N2 moved as a whole: 200 bohr apart; the sides exchanged; turned as one
const turned = ([x, y, z]) => {
  const [a, b] = [0.7, 1.1].map((t) => [Math.cos(t), Math.sin(t)]);
  const [u, v] = [a[0] * x - a[1] * y, a[1] * x + a[0] * y];
  return [b[0] * u + b[1] * z, v, b[0] * z - b[1] * u];
};
const MOVES = {
  far: { bar: 2e-3, what: '200 bohr apart', to: (at) => at.map(([x, y, z], k) => [x + (k > 1 ? 200 : 0), y, z]) },
  exchanged: { bar: 1e-3, what: 'exchanged', to: (at) => [...at.slice(2), ...at.slice(0, 2)] },
  turned: { bar: 0.03, what: 'turned', to: (at) => at.map(turned) },
};
// a pair's numbers, kJ/mol: whole, by both modules; or in one cheap space, the four levels of its pull
const wholePair = (at) => {
  const { said } = good(widePair(X('wide'), sidesOf(at)), 'two N2');
  const { level } = good(stepPair(X('step'), sidesOf(at)), 'two N2'), r = partsOf(said, level);
  return [r.limit, r.step, r.whole].map((v) => KJ * v);
};
const cheap = (which) => (at) => {
  const M = X(which);
  M.b_basis(which === 'wide' ? 1 : 0);
  M.b_reach(3);
  lay(M, 'p', sidesOf(at));
  if (M.p_solve(4) !== 1) throw new Error(`two N2 are refused, code ${M.p_why()}`);
  const l = levels(M, 5);
  return upTo(which === 'wide' ? 2 : 4, (k) => KJ * (l[2][k] - l[3][k] - l[4][k]));
};
const PLACE = everyPlace().find((p) => p.i === 302);
const moved = (name, by, base) => {
  const { bar, what, to } = MOVES[name], due = name === 'far' ? null : base ?? by(PLACE.at), got = by(to(PLACE.at));
  const off = most(got.map((v, k) => v - (due ? due[k] : 0)));
  want(off < bar, `two N2 ${what}: ${sci(off)} kJ/mol off, bar ${bar}`);
  return { said: `${what} ${sci(off)}` };
};
const wholeMoved = (name) => {
  const l = stood().find((v) => v.i === 302), r = l && partsOf(l.said, l.level);
  return moved(name, wholePair, r && [r.limit, r.step, r.whole].map((v) => KJ * v));
};

// ---- A5: every line is both modules', no place twice or missing; two are solved again to their bits
const every = () => {
  const all = lines(runs, 'pairs'), have = stood(), due = everyPlace(), sha = key(mine());
  for (const [k, l] of all.entries()) {
    want(key(l.modules) === sha, `line ${k} is of the modules ${l.modules}`);
    want(l.why === 0 && [...l.said, ...l.level.flat()].every(Number.isFinite) && l.said.length === 12
      && l.level.length === 5, `line ${k}, place ${l.i}, is refused or lacks a number`);
  }
  want(have.length === due.length && all.length === due.length,
    `${all.length} lines hold ${have.length} of ${due.length} places`);
  const s = all.map((l) => l.seconds[0] + l.seconds[1]).sort((a, b) => a - b), middle = s[s.length >> 1];
  want(middle < 240, `a place takes ${middle.toFixed(0)} s, bar 240`);
  return { said: `${all.length} lines, a place ${middle.toFixed(0)} s in both modules, bar 240` };
};
const again = (i) => {
  const l = stood().find((v) => v.i === i);
  if (!want(l, `place ${i} is in no line`)) return { said: '' };
  const { said, columns } = good(widePair(X('wide'), sidesOf(l.x)), 'a line');
  const { level } = good(stepPair(X('step'), sidesOf(l.x)), 'a line');
  want(same(said, l.said) && key(columns) === key(l.columns) && same(level, l.level),
    `place ${i} is not its line again: ${said} against ${l.said}`);
  return { said: `place ${i} again` };
};

// ---- A6: the law from the lines, its tenths held out; then the gas
const pull = (l) => { const r = partsOf(l.said, l.level); return KJ * r.whole; };
const rows = () => stood().map((l) => ({ a: Law.columns(Law.placed(l.x)), e: pull(l), far: l.i >= FAR }))
  .filter((r) => r.e <= 40);
const at = (c, r) => r.a.reduce((s, v, k) => s + v * c[k], 0);
const FARBAR = 1e-3;     // kJ/mol, what the law leaves on the far places where it has seen them
const law = () => {
  const R = rows(), whole = Law.formed(R);
  const tenths = upTo(TENTHS, (t) => Law.formed(R.filter((_, k) => k % TENTHS !== t)));
  const near = R.map((r, k) => ({ r, off: at(tenths[k % TENTHS], r) - r.e })).filter(({ r }) => !r.far && r.e < 2);
  const left = rms(near.map((v) => v.off)), far = most(R.filter((r) => r.far).map((r) => at(whole, r) - r.e));
  want(left < 0.02, `the law leaves ${left.toFixed(4)} kJ/mol on places held out under 2, bar 0.02`);
  want(far < FARBAR, `the law leaves ${sci(far)} kJ/mol on a far place, bar ${FARBAR}`);
  const file = join(runs, 'law.json');
  if (want(existsSync(file), `${file} is absent`)) {
    const { numbers } = JSON.parse(readFileSync(file, 'utf8'));
    want(same(numbers.map(([, v]) => v), whole), 'law.json is not the law of the lines');
  }
  return { said: `${near.length} places held out leave ${left.toFixed(4)} kJ/mol rms, bar 0.02; the far ones `
    + `${sci(far)}` };
};
const gas = () => {
  const R = rows(), whole = Law.virial(Law.formed(R), HEAT);
  const parts = upTo(TENTHS, (t) => Law.virial(Law.formed(R.filter((_, k) => k % TENTHS !== t)), HEAT));
  const by = most(parts.flatMap((p) => p.map((v, k) => v - whole[k])));
  want(by < 0.3, `a tenth left out moves the second virial coefficient by ${by.toFixed(3)} cm^3/mol, bar 0.3`);
  return { said: `B ${whole.map((v) => v.toFixed(2)).join(', ')} cm^3/mol at ${HEAT.join(', ')} K, a tenth left out `
    + `moves it by ${by.toFixed(3)}, bar 0.3` };
};
// q by this file's own differences of the law's energy, the molecule's two cross axes turned by hand, and the two
// virials, with q and without, on a coarser grid, beside the law's own
const HEAVY = 28, H2 = 0.40332405651, STEP = 1e-3;     // u; hbar^2, kJ/mol u angstrom^2; angstrom and radian
const quantum = () => {
  const c = Law.formed(rows()), e = (p) => Law.energy(c, p), kT = 0.00831446261815324 * 300;
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (v) => v.map((x) => x / Math.hypot(...v));
  const second = (f) => (f(STEP) - 2 * f(0) + f(-STEP)) / STEP ** 2;
  const turn = HEAVY * (2.0851240 * BOHR / 2) ** 2;
  const own = (p) => {
    const place = upTo(3, (k) => second((s) => e({ ...p, apart: p.apart.map((v, i) => v + (i === k ? s : 0)) })));
    const turns = ['a', 'b'].flatMap((w) => {
      const x = p[w], u = unit(cross(x, Math.abs(x[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0])), v = cross(x, u);
      return [u, v].map((d) => second((s) => e({ ...p,
        [w]: x.map((y, i) => y * Math.cos(s) + d[i] * Math.sin(s)) })));
    });
    const sum = (v) => v.reduce((s, x) => s + x, 0);
    return H2 / (24 * kT) * (2 * sum(place) / HEAVY + sum(turns) / turn);
  };
  // the sum over 4 places a tilt and 4 about the line, 0.1 angstrom a step from 3 to 12
  const sums = [0, 0], set = Law.turns(4, 4), all = set.reduce((s, t) => s + t.w, 0);
  for (const { a, b, w } of set) {
    for (let r = 11.95, wall = false; r > 3; r -= 0.1) {
      const p = { apart: [0, 0, r], a, b }, u = wall ? 0 : e(p);
      wall ||= u > 20;
      const f = wall ? [0, 0] : [Math.exp(-(u + own(p)) / kT), Math.exp(-u / kT)];
      f.forEach((v, k) => { sums[k] += w / all * 0.1 * r * r * v; });
    }
  }
  const mine4 = -2 * Math.PI * 0.602214076 * (sums[0] - sums[1]), grid = { tilts: 4, about: 4 };
  const theirs = Law.virial(c, [300], grid)[0] - Law.virial(c, [300], { ...grid, quantum: 0 })[0];
  want(Math.abs(mine4 - theirs) < 0.02 * Math.abs(mine4), `the nuclei's quantum part of B at 300 K is `
    + `${theirs.toFixed(4)} cm^3/mol, and by this file's differences ${mine4.toFixed(4)}, bar 2%`);
  return { said: `the nuclei's quantum part ${theirs.toFixed(3)} cm^3/mol at 300 K, by differences `
    + `${mine4.toFixed(3)}` };
};

// ---- the parts: a test's name, a part's, its work. The longest come first
const LONG = ['place'];
const PARTS = [
  ...(small ? [] : [...Object.keys(MOVES).map((m) => ['A4 moved', `${m}, whole`, () => wholeMoved(m)]),
    ...[243, 9017].map((i) => ['A5 runs', `${i} again`, () => again(i)]),
    ...['wide', 'step'].map((w) => ['A1 bits', `${TIER[w]} place`, () => script(w, 'place')])]),
  ...['step', 'wide'].flatMap((w) => Object.keys(pinsAt(OLDER[w].pins).calls)
    .map((n) => ['A1 older', `${OLDER[w].pins} ${n}`, () => older(w, n)])),
  ...['wide', 'step'].flatMap((w) => Object.keys(PINS[TIER[w]].calls).filter((n) => !LONG.includes(n))
    .map((n) => ['A1 bits', `${TIER[w]} ${n}`, () => script(w, n)])),
  ['A3 pair', 'its parts', rule], ['A6 gas', 'the virial', gas], ['A6 gas', 'the quantum part', quantum],
  ['A2 alone', 'the first module', () => alone('wide', [1, 2, 3])],
  ['A2 alone', 'the second module', () => alone('step', [0, 1])],
  ...Object.keys(MOVES).flatMap((m) => ['wide', 'step'].map((w) => ['A4 moved', `${m}, ${TIER[w]}`,
    () => moved(m, cheap(w))])),
  ...['wide', 'step'].flatMap((w) => [['A1 refusals', TIER[w], () => refusals(w)],
    ['A1 regime', TIER[w], () => regime(w)]]),
  ['A3 pair', 'the ten places', ten], ['A5 runs', 'the lines', every], ['A6 law', 'held out', law],
].filter(([test, name]) => !only || `${test} ${name}`.includes(only));

if (task !== null) {
  const start = used();
  let got;
  try { got = PARTS[+task][2](); } catch (e) {
    failed ??= (e instanceof WebAssembly.RuntimeError ? 'trap: ' : '') + e.message;
  }
  process.send({ got, failed, seconds: used() - start }, () => process.exit(0));
} else {
  const done = [], flags = process.argv.slice(2), todo = upTo(PARTS.length, (i) => i);
  const part = (i) => new Promise((end) => {
    let said;
    const w = fork(me, [...flags, '--task', `${i}`]);
    w.on('message', (m) => { said = m; });
    w.on('exit', (code, signal) => end(said ?? { failed: `its process ended with ${signal ?? code}` }));
  });
  await Promise.all(upTo(workers, async () => {
    for (let i = todo.shift(); i !== undefined; i = todo.shift()) done[i] = await part(i);
  }));
  const TESTS = { 'A1 bits': 'the pins', 'A1 older': 'the older pins but for stage 0', 'A1 refusals': 'the codes',
    'A1 regime': 'the modules', 'A2 alone': 'a lone N2 beside part 2, hartree', 'A3 pair': 'a pair and its parts',
    'A4 moved': 'two N2 moved, kJ/mol', 'A5 runs': 'the lines', 'A6 law': 'the law', 'A6 gas': 'the gas' };
  const sum = (d, k) => d.reduce((s, p) => s + p[k], 0);
  let green = 0, records = 0;
  const tests = Object.keys(TESTS).filter((t) => PARTS.some((p) => p[0] === t));
  for (const test of tests) {
    failed = undefined;
    PARTS.forEach((p, i) => { if (p[0] === test && done[i].failed) want(false, `${p[1]}: ${done[i].failed}`); });
    const got = done.filter((_, i) => PARTS[i][0] === test).map((d) => d.got).filter(Boolean);
    if (test === 'A1 bits') records = sum(got, 'records');
    const read = got[0]?.records ? `${sum(got, 'records')} records in ${got.length} scripts`
      : got[0]?.refused ? `${sum(got, 'refused')} refused calls` : got.map((d) => d.said).join('; ');
    green += +(failed === undefined);
    console.log(`${test}, ${TESTS[test]}: ${failed === undefined ? 'PASS' : 'FAIL'} `
      + `(${[failed, read].filter(Boolean).join('; ')})`);
  }
  if (args.includes('--parts')) {
    PARTS.forEach((p, i) => console.log(`  ${p[0]} ${p[1]} ${done[i].seconds?.toFixed(1)} s of a processor`));
  }
  console.log(`S4a kernel gates: ${green}/${tests.length} (${records} records)`);
  process.exit(green === tests.length ? 0 : 1);
}
