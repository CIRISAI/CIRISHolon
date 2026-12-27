// The gate of a pair's step in the wider space (briefs/NATURAL.md, part 5, N1 to N5, and part 6's FN1).
// usage: node gate4n.mjs [--kernel kernel_s4n.wasm] [--no-cost] [--small] [--part a/b] [--only word] [--workers n]
//          [--wide n] [--runs dir] [--parts]
//   --kernel names another build of the module. --no-cost leaves the time out. --small is the planted faults' run:
//   without the time, S4l's two longest scripts and every solve of two waters. A pair of waters takes 3.3 GB in
//   aug-cc-pVTZ. --part a/b runs part a of b of the work, from 1, so that several processes share it; a test's line
//   stands for its share. --only runs the parts whose name holds a word. --workers is how many processes stand side
//   by side, 2 where none is named, and --wide how many of them solve two waters in aug-cc-pVTZ, 1 where none is
//   named. --runs is the folder of run4n.mjs's lines, s4n_runs where none is named. --parts prints the seconds of
//   each.
// N0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel4n_ref).
// N1 holds the module to its pins (PINS4N_SHAPE.md), to S4l's pins with no reach past 1, to B2's words on a refused
// call, to its limits and to the regime. N2 solves one bond in aug-cc-pVDZ and sets it beside kernel_s4b.wasm. N3
// solves pairs whose steps are known. N4 reads the lines that run4n.mjs has kept with every orbital: the two ways of
// a pair meet. N5 reads every line, and solves two of them again. The cost is the median of the solves of N3 and N5.
// A part runs in a process of its own, for a module's memory leaves with it; a trap or a dead process is its part's
// red, and the rest still run. wasm-tools stands on the path.
import { readFileSync } from 'node:fs';
import { fork, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOND, FIELDS, KERNEL, KJ, RUNS, bits, digest, f64, here, kept, key, lay, levels, lines, load, most, named,
  nuclei, oxygens, parts, pinsAt, record, solved, told, upTo, used, waters } from './scripts4n.mjs';

const me = fileURLToPath(import.meta.url), args = process.argv.slice(2);
const option = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
const only = option('--only', ''), share = option('--part', '1/1'), workers = +option('--workers', 2);
const wides = +option('--wide', 1), task = option('--task', null), runs = option('--runs', RUNS);
const path = option('--kernel', KERNEL), small = args.includes('--small');
const noCost = small || args.includes('--no-cost');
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

// ---- N1: the scripts of a pin file on a fresh module, a record after every call. S4l ends every solve at second
// order, so its scripts are asked for no reach past 1
const PINS = pinsAt('pins4n.json') ?? { calls: {} }, OLDER = pinsAt('pins4l.json');
const script = (pins, name, fields, older) => {
  const X = fresh(), calls = pins.calls[name], due = pins[name];
  want(due.length === calls.length, `${name}: ${due.length} pins for ${calls.length} calls`);
  for (const [i, [f, ...a]] of calls.entries()) {
    const to = older && f === 'b_reach' ? [Math.min(a[0], 1)] : a.map((x) => (typeof x === 'string' ? f64(x) : x));
    const got = record(X, X[f](...to)), pin = due[i] ?? [];
    const bad = fields.filter((_, j) => got[j] !== pin[j]), j = fields.indexOf(bad[0]);
    want(!bad.length && pin.length === fields.length, `${name}, call ${i}, ${f}: ${bad.length} of ${pin.length} `
      + `fields off, the first ${bad[0]}, ${told(j, got[j])} against ${told(j, pin[j])}`);
  }
  return { records: calls.length };
};

// ---- N1: what B2 says of a refused d_pair: 0, the code, one more counted, no reading moved but the solves in hand;
// the space and the reach stand after every call; and the limit on what is filled stands where B1 says
const near = 1 / 128;
const refusals = () => {
  const X = fresh();
  let n = 0;
  const start = (sides) => { X.b_basis(0); X.b_reach(0); lay(X, 'p', sides); };
  // the space and the reach by what they give: the functions and the levels of side 0 alone
  const stands = (f) => {
    lay(X, 'e', [h2()]);
    want(X.e_solve() === 1 && X.e_orbitals() === 2 && X.b_level(0, 1) === 0, `after ${f} a hydrogen pair has `
      + `${X.e_orbitals()} functions, not 2, or the reach is not 0`);
  };
  const no = (code, what, f = 'd_pair', ...a) => {
    const before = record(X), got = X[f](...a), after = record(X);
    n++;
    want(got === 0 && X.p_why() === code && after[5] === before[5] + 1,
      `${f}, ${what}: ${got}, code ${X.p_why()}, ${after[5] - before[5]} refusals more, not 0, ${code} and 1`);
    // the solves of a call before the refused one stand; no reading but their count and their stages moves
    const free = (g) => /^(return|refusals|why|solves|stage)/.test(g);
    const moved = FIELDS.filter((g, j) => before[j] !== after[j] && !free(g));
    want(!moved.length, `${f}, refused with ${code}, moved ${moved.join(', ')}`);
  };
  start([[], []]);
  no(5, 'no nucleus');
  for (const sides of [[h2(), []], [[], h2()]]) {
    start(sides);
    no(5, 'a side with no nucleus');
  }
  start([h2(), h2(4).slice(1)]);
  no(11, 'an odd electron');
  start([[[...H, near, 0, 0], [...H, -near, 0, 0]], [[...H, 0, near, 0], [...H, 0, -near, 0]]]);
  no(7, 'four hydrogens on one spot');
  start(TWO);
  X.b_field(0, 0, Infinity, 0, 0, 0);
  no(12, 'a field without an end');
  stands('a refused d_pair');
  start(TWO);
  want(X.d_pair() === 1, `d_pair refuses two H2, code ${X.p_why()}`);
  stands('d_pair');
  // eight filled orbitals stand past second order, and nine stand by second order alone
  const row = (many) => upTo(2, (s) => upTo(many, (i) => i).filter((i) => i % 2 === s).flatMap((i) => h2(5 * i)));
  start(row(8));
  X.b_reach(3);
  want(X.p_solve(3) === 1 && X.d_kept(0) === 8, `eight H2 in STO-3G are refused with ${X.p_why()}, or keep `
    + `${X.d_kept(0)} empty orbitals of 8`);
  lay(X, 'p', row(9));
  no(11, 'nine filled orbitals', 'p_solve', 3);
  X.b_reach(1);
  want(X.p_solve(3) === 1, `nine H2 by second order are refused with ${X.p_why()}`);
  return { refused: n };
};
// ---- N1: the regime: the imports, the validator, the exports beside S4l's, the page map
const PAGE = 65536, FIRST = 0x7000000, SEAM = 0xAD000000, PAGES = 56623, END = 0x100000000;
const exported = (at) => WebAssembly.Module.exports(new WebAssembly.Module(readFileSync(at))).map((e) => e.name);
const regime = () => {
  want(!WebAssembly.Module.imports(new WebAssembly.Module(readFileSync(path))).length, 'the module imports');
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, path], { encoding: 'utf8' });
  want(v.status === 0, `the validator: ${String(v.stderr || v.error).trim().split('\n').pop()}`);
  const got = exported(path), names = [...exported(join(here, 'kernel_s4l.wasm')), 'd_bar', 'd_pair', 'd_part',
    'd_kept'];
  const extra = got.filter((x) => !names.includes(x)), gone = names.filter((x) => !got.includes(x));
  want(!extra.length && !gone.length, `exports: more, ${extra.join(' ')}; missing, ${gone.join(' ')}`);
  // The page map: no two regions meet, none stands across 0xAD000000, where the amplitudes' half begins, and the
  // memory ends with the last. A map gives a region's bytes behind its name, or behind the list of names that share
  // the number, or before the names as "N each". $BASE4B's numbers are the end of $BOYS4B's.
  const said = ['src_s4n/00_memory.wat', 'src_s4n/01_amps.wat'].map((f) => readFileSync(join(here, f), 'utf8')
    .match(/^;;.*$/gm).map((l) => l.slice(2).trim()).join(' '));
  const NUMBER = '(\\d{1,3}(?:,\\d{3})+|\\d{2,3})(?![\\d,]*\\d)';
  const size = (name) => {
    const own = new RegExp(`\\$${name}(?:(?:,| and) \\$\\w+)*,?(?: stages? \\d+(?: and \\d+)?,(?: [a-z ]+,)?)? `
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
    want(at >= SEAM || at + bytes <= SEAM, `${hexAt} reaches past 0xad000000`);
    end = at + bytes;
  }
  const [, least, limit] = print.match(/\(memory \(;0;\) (\d+)(?: (\d+))?\)/) ?? [];
  want(regions.length > 0 && Math.ceil(end / PAGE) === PAGES && +least === PAGES && +limit === PAGES && end < END,
    `a memory of ${least} to ${limit} pages, and the regions end on page ${Math.ceil(end / PAGE)}, not ${PAGES}`);
  return { said: `${regions.length} regions, ${PAGES} pages, ${got.length} exports` };
};

// ---- N2: a pair by CCSD(T) in aug-cc-pVDZ, every orbital kept, beside whole integrals, each part both ways
const twoWays = (what, sides, empty) => {
  const X = fresh(), Y = load(join(here, 'kernel_s4b.wasm'));
  const [mine, theirs] = [X, Y].map((K) => {
    K.b_basis(1);
    K.b_reach(3);
    lay(K, 'p', sides);
    if (K.p_solve(4) !== 1) throw new Error(`${what}: p_solve refused, code ${K.p_why()}`);
    return parts(levels(K, 5));
  });
  want(X.d_kept(0) === empty, `${what}: ${X.d_kept(0)} orbitals are kept, not all ${empty}`);
  const off = mine.map((row, m) => KJ * most(row.map((v, w) => v - theirs[m][w])));
  want(most(off) < 2e-3, `${what}: the field, second order, CCSD and the triples are ${off} kJ/mol apart`);
  return { said: `${what}, the field, second order, CCSD and the triples ${off.map(sci).join(', ')} kJ/mol apart` };
};

// ---- N3: pairs whose steps are known: 200 bohr apart, with the sides exchanged, and turned
const turned = ([x, y, z]) => {
  const [a, b] = [0.7, 1.1].map((t) => [Math.cos(t), Math.sin(t)]);
  const [u, v] = [a[0] * x - a[1] * y, a[1] * x + a[0] * y];
  return [b[0] * u + b[1] * z, v, b[0] * z - b[1] * u];
};
// bar is the step's. ways is that of its two ways: as solved, a water alone and the pair stand on columns of their
// own, so an exchange of the sides moves that way by what N2 allows a part
const HOW = {
  far: { bar: 1e-3, ways: 1e-3, to: ([p, q]) => [p, q.map(([x, y, z]) => [x + 200, y, z])], what: '200 bohr apart' },
  exchanged: { bar: 1e-3, ways: 2e-3, to: ([p, q]) => [q, p], what: 'with their sides exchanged' },
  turned: { bar: 5e-3, ways: 5e-3, to: ([p, q]) => [p.map(turned), q.map(turned)], what: 'turned' },
};
const stepsOf = (v) => [v.step, v.ways.solved, v.ways.both];
const stepOf = (X) => (X.d_pair() === 1 ? upTo(3, (k) => X.d_part(k)) : null);
const knownH2 = (how) => {
  const { bar, to, what } = HOW[how], X = fresh();
  const one = (sides) => {
    lay(X, 'p', to === null ? sides : sides.map((m) => m.map((r) => [...H, ...r])));
    const got = stepOf(X);
    if (!got) throw new Error(`d_pair refused, code ${X.p_why()}`);
    return got;
  };
  const places = TWO.map((m) => m.map((r) => r.slice(2))), got = one(to(places)), base = how === 'far' ? [0, 0, 0]
    : one(places);
  // the exchange of the sides leaves the two ways, and the middle with them
  const off = KJ * most(got.map((v, k) => v - base[k]));
  want(off < bar, `two H2 ${what} are ${off} kJ/mol off, bar ${bar}`);
  return { said: `two H2 ${what} ${sci(off)}` };
};
// The kept lines with every orbital, the nearest pair first. They are of the module beside this file, whichever build
// runs.
const module = () => digest(KERNEL).slice(0, 16);
const stood = () => [...kept(runs, module()).values()].sort((a, b) => oxygens(a.x) - oxygens(b.x));
const place = (X, x) => {
  const got = solved(X, x);
  if (got.why) throw new Error(`a place is refused, code ${got.why}`);
  return got;
};
const known = (how) => {
  const { bar, ways, to, what } = HOW[how], X = fresh(), line = stood()[0], x = line?.x ?? BOND;
  const base = how === 'far' ? [0, 0, 0] : stepsOf(named((line ?? place(X, x)).said));
  const { got, seconds } = timed(() => stepsOf(named(place(X, to(waters(x)).flat(2)).said)));
  const [off, ...each] = got.map((v, k) => KJ * Math.abs(v - base[k]));
  want(off < bar, `the step of two waters ${what} is ${off} kJ/mol off, bar ${bar}`);
  want(most(each) < ways, `a way of two waters ${what} is ${most(each)} kJ/mol off, bar ${ways}`);
  return { said: `two waters ${what} ${sci(off)}, a way ${sci(most(each))}`, cost: seconds };
};

// ---- N4: the two ways of a pair close on each other: half their gap, over the kept lines with every orbital. A pair
// under 2.7 angstrom has a bar of its own
const NEAR = 2.7;
const theGap = () => {
  const half = (l) => { const { ways } = named(l.said); return KJ * Math.abs(ways.solved - ways.both) / 2; };
  const all = stood(), side = (under) => all.filter((l) => (oxygens(l.x) < NEAR) === under).map(half);
  const said = [['from', side(false), 0.02], ['under', side(true), 0.04]].filter(([, v]) => v.length)
    .map(([where, v, bar]) => {
      want(most(v) < bar, `${where} ${NEAR} angstrom half the two ways' gap is ${most(v)} kJ/mol, bar ${bar}`);
      return `${most(v).toFixed(4)} at the most in ${v.length} pairs ${where} ${NEAR} angstrom`;
    });
  return { said: said.length ? `half the gap ${said.join(', ')}` : 'no line stands' };
};

// ---- N5: every line is its module's, its place's and its own numbers' middle; two are solved again
const held = () => {
  const list = lines(runs), mine = module();
  for (const l of list) {
    const at = `pair ${l.i}`;
    want(l.module === mine, `${at}: the line is of module ${l.module}, not ${mine}`);
    want(l.why === 0 && l.x?.length === 18 && l.x.every(Number.isFinite), `${at}: refused, or no place`);
    if (l.why !== 0) continue;
    const { step, ways, kept: many } = named(l.said);
    want(l.said.length === 12 && l.said[11] === 0 && step === (ways.solved + ways.both) * 0.5 && many === l.kept,
      `${at}: the step is not the middle of its two ways, or the line says another count of orbitals`);
  }
  return { lines: list.length };
};
const again = (k) => {
  const list = stood(), line = list.length > k ? list[k ? list.length - 1 : 0] : null;
  if (!line) return { none: true };
  const { got, seconds } = timed(() => place(fresh(), line.x));
  want(bits(got.said).join() === bits(line.said).join() && got.kept === line.kept && key(got.columns)
    === key(line.columns), `pair ${line.i} is not its line again: ${got.said} against ${line.said}`);
  return { again: `pair ${line.i} at ${oxygens(line.x).toFixed(2)} angstrom`, cost: seconds };
};

// ---- the parts: a test's name, a part's, its work, and whether it is a solve of two waters in aug-cc-pVTZ. The
// longest come first.
const HOWS = Object.keys(HOW), LONG = ['limit', 'third'];
const pinned = Object.keys(PINS.calls).map((name) => ['N1 bits', name, () => script(PINS, name, FIELDS)]);
const PARTS = [
  ...(small ? [] : [...HOWS.map((how) => ['N3 known', `waters ${how}`, () => known(how), true]),
    ...upTo(2, (k) => ['N5 runs', `again ${k + 1}`, () => again(k), true]),
    ['N2 two ways', 'one bond', () => twoWays('one bond', waters(BOND).map(nuclei), 77)]]),
  ...pinned, ...Object.keys(OLDER.calls).filter((name) => !small || !LONG.includes(name))
    .map((name) => ['N1 older', `S4L ${name}`, () => script(OLDER, name, FIELDS.slice(0, 89), true),
      LONG.includes(name)]),
  ['N2 two ways', 'two H2', () => twoWays('two H2', TWO, 35)],
  ...HOWS.map((how) => ['N3 known', `H2 ${how}`, () => knownH2(how)]),
  ['N1 refusals', 'refusals', refusals], ['N1 regime', 'regime', regime], ['N4 the gap', 'the lines', theGap],
  ['N5 runs', 'kept', held],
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
  // the first --wide workers take the solves of two waters in aug-cc-pVTZ, and then help the others
  const [wide, rest] = [true, false].map((w) => upTo(PARTS.length, (i) => i).filter((i) => !!PARTS[i][3] === w));
  await Promise.all(upTo(workers, async (w) => {
    const next = () => (w < wides && wide.length ? wide : rest).shift();
    for (let i = next(); i !== undefined; i = next()) done[i] = await part(i);
  }));

  // ---- the tests: a test is green where every part of it is
  const TESTS = { 'N1 bits': 'the pins', 'N1 older': "S4l's pins", 'N1 refusals': "B2's words",
    'N1 regime': 'the module', 'N2 two ways': 'squares and whole integrals', 'N3 known': 'known answers',
    'N4 the gap': 'a pair by its two ways', 'N5 runs': 'the lines' };
  const of = (test) => done.filter((_, i) => PARTS[i][0] === test).map((d) => d.got).filter(Boolean);
  const count = (test) => of(test).reduce((s, d) => s + d.records, 0), records = count('N1 bits');
  const reads = {
    'N1 bits': (d) => `${records} records in ${d.length} scripts`,
    'N1 older': (d) => `${count('N1 older')} records in ${d.length} scripts`,
    'N1 refusals': (d) => `${d.reduce((s, p) => s + p.refused, 0)} refused calls`,
    'N3 known': (d) => `in kJ/mol: ${d.map((p) => p.said).join('; ')}`,
    'N4 the gap': (d) => `in kJ/mol: ${d.map((p) => p.said).join('; ')}`,
    'N5 runs': (d) => [...d.filter((p) => p.lines !== undefined).map((p) => `${p.lines} lines`),
      ...d.filter((p) => p.again).map((p) => `${p.again} solved again to its bits`),
      ...d.filter((p) => p.none).map(() => 'no line to solve again')].join('; '),
  };
  let green = 0;
  const has = (test) => PARTS.some((p) => p[0] === test) || (test === 'N1 bits' && !pinned.length);
  const tests = Object.keys(TESTS).filter(has);
  for (const test of tests) {
    failed = undefined;
    if (test === 'N1 bits') want(pinned.length, 'pins4n.json is absent, or it holds no script');
    PARTS.forEach(([k, name], i) => { if (k === test && done[i].failed) want(false, `${name}: ${done[i].failed}`); });
    const read = failed ? null : (reads[test] ?? ((d) => d.map((p) => p.said).join('; ')))(of(test));
    const said = [failed, read].filter(Boolean).join('; ');
    green += +(failed === undefined);
    console.log(`${test}, ${TESTS[test]}: ${failed === undefined ? 'PASS' : 'FAIL'} (${said})`);
  }
  if (args.includes('--parts')) {
    PARTS.forEach((p, i) => console.log(`  ${p[0]} ${p[1]} ${done[i].seconds?.toFixed(1)} s of a processor`));
  }

  // ---- the cost, part 6's FN1: the median of the solves of two waters above, each in a process of its own
  const t = done.map((d) => d.got?.cost).filter(Boolean).sort((a, b) => a - b), middle = t[t.length >> 1];
  const dear = !noCost && t.length > 0 && !(middle < 500);
  const cost = noCost || !t.length ? 'cost: not read' : `cost: FN1 d_pair of two waters, `
    + `${t.map((s) => s.toFixed(0)).join(', ')} s, foretold 350, bar 500; processor time, the median of ${t.length} `
    + `processes ${middle.toFixed(0)}${dear ? ': OVER ITS BAR' : ''}`;
  console.log(cost);
  console.log(`S4n kernel gates: ${green}/${tests.length} (${records} records)`);
  process.exit(green === tests.length && !dear ? 0 : 1);
}
