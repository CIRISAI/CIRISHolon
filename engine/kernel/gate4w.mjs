// The gate of the third in a wider space and past second order (briefs/DEEP.md, part 5, W1 to W5, and part 6's FW1
// and FW2).
// usage: node gate4w.mjs [--wide kernel_s4w.wasm] [--deep kernel_s4c.wasm] [--no-cost] [--small] [--part a/b]
//          [--only word] [--workers n] [--runs dir] [--parts]
//   --wide and --deep name another build of a module. --no-cost leaves the times out. --small is the planted faults'
//   run: without the times, the older pins' longest scripts and every solve of three waters in a wide space. Such a
//   solve takes 60 s in the wide module and 256 s in the deep one. --part a/b runs part a of b of the work, from 1,
//   so that several processes share it; a test's line stands for its share. --only runs the parts whose name holds a
//   word: `wide` and `deep` are the parts of a module. --workers is how many processes stand side by side, 2 where
//   none is named; a deep module takes 1.6 GB. --runs is the folder of run4w.mjs's lines, s4w_runs where none is
//   named. --parts prints the seconds of each.
// W0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel4w_ref).
// W1 holds each module to its pins (PINS4W_SHAPE.md), to the pins of the tier that it widens, to B2's words on a
// refused call, to its limits and to the regime. W2 solves one three by both modules, and beside kernel_s4l.wasm. W3
// solves threes whose thirds are known. W4 reads every line that run4w.mjs has kept, forms its numbers again in this
// file's arithmetic, and solves one of each kind again. W5 takes the far pull's third off the kept triples. A part
// runs in a process of its own, for a module's memory leaves with it; a trap or a dead process is its part's red, and
// the rest still run. wasm-tools stands on the path.
import { readFileSync } from 'node:fs';
import { fork, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KERNELS, KJ, METHODS, RECORDS, RING, RUNS, SOLVES, bits, digest, f64, formed, here, kept, lay, levels, lines,
  load, middle, most, named, nuclei, pinsAt, rms, ruled, thirds, told, upTo, used, waters } from './scripts4w.mjs';

const me = fileURLToPath(import.meta.url), args = process.argv.slice(2);
const option = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
const only = option('--only', ''), share = option('--part', '1/1'), workers = +option('--workers', 2);
const task = option('--task', null), timed = option('--time', null), runs = option('--runs', RUNS);
const PATHS = { wide: option('--wide', KERNELS.wide), deep: option('--deep', KERNELS.deep) };
const small = args.includes('--small'), noCost = small || args.includes('--no-cost');
const fresh = (kind) => load(PATHS[kind]), KINDS = ['wide', 'deep'];
const H = [1, 1], O = [8, 16];
const h2 = (x = 0, y = 0, z = 0) => [[...H, x, y, z], [...H, x, y, z + 1.4]];
// three H2 near enough to hold a third, no two alike
const THREE = [h2(), [[...H, 0.5, 4.2, 0.3], [...H, 1.4, 5.2, 0.7]], [[...H, 4.1, 1.8, 1.0], [...H, 4.9, 1.1, 1.9]]];
const sci = (x) => x.toExponential(1);

// ---- a time, in a process of its own after a warm start: seconds of a processor
if (timed) {
  const X = fresh(timed), call = timed === 'wide' ? 'w_third' : 'w_solve';
  lay(X, 't', THREE);
  X[call]();
  const from = used(), { why } = SOLVES[timed](X, RING);
  console.log(JSON.stringify(why ? null : used() - from));
  process.exit(0);
}

let failed;
const want = (ok, msg) => { if (!ok) failed ??= msg; return ok; };
const placed = (kind, c, X = fresh(kind)) => {
  const got = SOLVES[kind](X, c);
  if (got.why) throw new Error(`${kind}: a place is refused, code ${got.why}`);
  return got;
};

// ---- W1: the scripts of a pin file on a fresh module, a record after every call
const PINS = pinsAt('pins4w.json') ?? {}, OLD = { wide: 'pins4l.json', deep: 'pins4b.json' };
const script = (kind, pins, name, older) => {
  const X = fresh(kind), { fields, of } = RECORDS[kind], calls = pins.calls[name], due = pins[name];
  want(due.length === calls.length, `${name}: ${due.length} pins for ${calls.length} calls`);
  let past = 0;
  for (const [i, [f, ...a]] of calls.entries()) {
    const got = of(X, X[f](...a.map((x) => (typeof x === 'string' ? f64(x) : x)))), pin = due[i] ?? [];
    // the older module refuses what is past its limits, 11, and this one takes some of it: its script ends there
    if (older && pin[6] === 11 && !pin[0] && got[0] === 1) {
      past = calls.length - i;
      break;
    }
    const bad = fields.filter((_, j) => got[j] !== pin[j]), j = fields.indexOf(bad[0]);
    want(!bad.length && pin.length === got.length, `${name}, call ${i}, ${f}: ${bad.length} of ${pin.length} fields `
      + `off, the first ${bad[0]}, ${told(j, got[j])} against ${told(j, pin[j])}`);
  }
  want(past < 2, `${name}: ${past} calls behind the older tier's limits`);
  return { records: calls.length - past, past, older };
};

// ---- W1: what B2 says of a refused w_third and w_solve: 0, the code, one more counted, no reading but the solves in
// hand moved; the space and the reach stand after every call; and the limits stand where B1 says
const near = 1 / 128, SPOT = upTo(9, (i) => [0.02 * (i % 3), 0.02 * Math.floor(i / 3), 0]);
const crowd = (hydrogens) => [...upTo(3, (i) => [...O, ...SPOT[i]]),
  ...upTo(hydrogens, (i) => [...H, ...(SPOT[i + 3] ?? [0.02 * i, 0, 0.02])])];
const refusals = (kind) => {
  const X = fresh(kind), call = kind === 'wide' ? 'w_third' : 'w_solve', { fields, of } = RECORDS[kind];
  let n = 0;
  const start = (sides, space = 0) => { X.b_basis(space); X.b_reach(0); lay(X, 't', sides); };
  // the space and the reach by what they give: the functions and the levels of side 0 alone
  const stands = (f, functions) => {
    lay(X, 'e', [h2()]);
    want(X.e_solve() === 1 && X.e_orbitals() === functions && X.b_level(0, 1) === 0,
      `after ${f} a hydrogen pair has ${X.e_orbitals()} functions, not ${functions}, or the reach is not 0`);
  };
  const no = (code, what, f = call) => {
    const before = of(X), got = X[f](), after = of(X);
    n++;
    want(got === 0 && X.p_why() === code && after[5] === before[5] + 1,
      `${f}, ${what}: ${got}, code ${X.p_why()}, ${after[5] - before[5]} refusals more, not 0, ${code} and 1`);
    // the solves of a call before the refused one stand; no reading but their count and their stages moves
    const free = (g) => /^(return|refusals|why|solves|stage)/.test(g);
    const moved = fields.filter((g, j) => before[j] !== after[j] && !free(g));
    want(code === 7 || code === 12 || !moved.length, `${f}, refused with ${code}, moved ${moved.join(', ')}`);
    want(X.t_third() === 0, `${f}, refused with ${code}, has a third`);
  };
  start([[], [], []]);
  no(5, 'no nucleus');
  if (kind === 'wide') {
    for (const sides of [[h2(), h2(4), []], [[], h2(4), h2(0, 4)], [h2(), [], h2(4)]]) {
      start(sides);
      no(5, 'a side with no nucleus');
    }
  }
  start([h2(), h2(4), h2(0, 4).slice(1)]);
  no(11, 'an odd electron');
  start([[[...H, near, 0, 0], [...H, -near, 0, 0], [...H, 0, near, 0], [...H, 0, -near, 0]], h2(5), h2(0, 5)]);
  no(7, 'four hydrogens on one spot');
  start([h2(), h2(4), h2(0, 4)]);
  X.b_field(0, 0, Infinity, 0, 0, 0);
  no(12, 'a field without an end');
  stands(`a refused ${call}`, 2);
  start([h2(), h2(4), h2(0, 4)]);
  want(X[call]() === 1, `${call} refuses three H2 in STO-3G's space, code ${X.p_why()}`);
  stands(call, 2);
  // the limits of B1: three waters on one spot pass every size and end in 7, and two hydrogens more in 11
  X.b_reach(0);
  const space = kind === 'wide' ? 2 : 1;
  for (const [code, hydrogens] of [[7, 6], [11, 8]]) {
    X.b_basis(space);
    lay(X, 't', [crowd(hydrogens).slice(0, 5), crowd(hydrogens).slice(5), []]);
    want(X.e_atoms() === 3 + hydrogens, 'the crowd is not laid');
    // the two sides alone are smaller; the pair of them has them all
    no(code, `three oxygens and ${hydrogens} hydrogens on one spot`, 't_solve');
  }
  // One water's electrons in the functions of all three fill the limits on what is empty and on what is past the
  // frozen to the last. Three waters in 0.04 bohr stand each alone, and the first of the seven solves ends in 7.
  // w_third meets its own limit on the empty in the solves of three waters, for it ends in aug-cc-pVDZ here.
  if (kind === 'deep') {
    const [one] = waters(RING);
    start([0, 0.02, 0.04].map((d) => nuclei(one).map((r) => [...r.slice(0, -1), r.at(-1) + d])), 1);
    no(7, 'three waters on one spot');
  }
  return { refused: n };
};

// ---- W1: the regime: the imports, the validator, the exports beside the older module's, the page map
const PAGE = 65536, FIRST = 0x7000000, SEAM = 0x40000000;
const REGIME = { wide: { from: 'kernel_s4l.wasm', more: 'w_third', maps: ['src_s4w/00_memory.wat'], pages: 12699 },
  deep: { from: 'kernel_s4b.wasm', more: 'w_solve', maps: ['src_s4c/00_memory.wat', 'src_s4c/01_amps.wat'],
    pages: 24537 } };
const exported = (path) => WebAssembly.Module.exports(new WebAssembly.Module(readFileSync(path))).map((e) => e.name);
const regime = (kind) => {
  const { from, more, maps, pages } = REGIME[kind], path = PATHS[kind];
  want(!WebAssembly.Module.imports(new WebAssembly.Module(readFileSync(path))).length, 'the module imports');
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, path], { encoding: 'utf8' });
  want(v.status === 0, `the validator: ${String(v.stderr || v.error).trim().split('\n').pop()}`);
  const got = exported(path), names = [...exported(join(here, from)), more];
  const extra = got.filter((x) => !names.includes(x)), gone = names.filter((x) => !got.includes(x));
  want(!extra.length && !gone.length, `exports: more, ${extra.join(' ')}; missing, ${gone.join(' ')}`);
  // The page map: no two regions meet, none stands across 0x40000000, where the deep module's second half begins, and
  // the memory ends with the last. A map gives a region's bytes behind its name, or behind the list of names that
  // share the number, or before the names as "N each". $BASE4B's numbers are the end of $BOYS4B's.
  const said = maps.map((f) => readFileSync(join(here, f), 'utf8').match(/^;;.*$/gm).map((l) => l.slice(2).trim())
    .join(' '));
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
  const { stdout: print = '' } = spawnSync('wasm-tools', ['print', path], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const regions = [...print.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)]
    .map((m) => ({ name: m[1], at: +m[2] })).filter((g) => g.at >= FIRST && g.name !== 'BASE4B')
    .sort((p, q) => p.at - q.at);
  let end = FIRST;
  for (const { name, at } of regions) {
    const bytes = size(name), hexAt = `$${name} at 0x${at.toString(16)}`;
    want(bytes > 0, `no comment gives $${name}'s bytes`);
    want(at >= end, `${hexAt} begins before 0x${end.toString(16)}, where the region before it ends`);
    want(at % 16 === 0, `${hexAt} is not on 16 bytes`);
    want(kind === 'wide' || at >= SEAM || at + bytes <= SEAM, `${hexAt} reaches past 0x40000000`);
    end = at + bytes;
  }
  const [, least, limit] = print.match(/\(memory \(;0;\) (\d+)(?: (\d+))?\)/) ?? [];
  want(regions.length > 0 && Math.ceil(end / PAGE) === pages && +least === pages && +limit === pages,
    `a memory of ${least} to ${limit} pages, and the regions end on page ${Math.ceil(end / PAGE)}, not ${pages}`);
  return { said: `${kind} ${regions.length} regions, ${pages} pages, ${got.length} exports` };
};

// ---- W2: one three by both modules by second order in aug-cc-pVDZ, each part in the three's functions; and
// l_third of kernel_s4l.wasm on it, whose three numbers are w_third's parts 2, 3 and 4
const both = (what, sides) => {
  const X = fresh('wide'), Y = fresh('deep'), S = load(join(here, 'kernel_s4l.wasm'));
  const solve = (K, call) => {
    lay(K, 't', sides);
    if (K[call]() !== 1) throw new Error(`${what}: ${call} refused, code ${K.t_why()}`);
  };
  solve(X, 'w_third');
  solve(S, 'l_third');
  const [mine, theirs] = [upTo(3, (k) => X.l_part(k + 2)), upTo(3, (k) => S.l_part(k))];
  want(bits(mine).join() === bits(theirs).join(), `${what}: w_third in aug-cc-pVDZ is ${mine} hartree, and `
    + `l_third of kernel_s4l.wasm ${theirs}`);
  const whole = named(upTo(8, (k) => X.l_part(k))), due = ruled(whole);
  want(most([whole.limit - due.limit, whole.shift - due.shift]) < 1e-12 && X.t_third() === X.l_part(1),
    `${what}: the limit is ${whole.limit} and the shift ${whole.shift} hartree, and the rule gives `
    + `${due.limit} and ${due.shift}`);
  Y.b_basis(1);
  Y.b_reach(1);
  solve(Y, 'w_solve');
  const by = thirds(levels(Y, 7)), off = [KJ * (by[0] - mine[1]), KJ * (by[1] - mine[0])];
  want(most(off) < 1e-3, `${what}: the third by the field and by second order is ${off} kJ/mol apart`);
  want(Math.abs(Y.t_third() - by[1]) < 1e-12, `${what}: t_third is ${Y.t_third()}, and the levels give ${by[1]}`);
  return { said: `${what} ${(KJ * mine[0]).toFixed(4)} kJ/mol by second order, the field ${sci(Math.abs(off[0]))} `
    + `and second order ${sci(Math.abs(off[1]))} apart` };
};

// ---- W3: threes whose thirds are known: 200 bohr apart; and a kept triple, or the ring with one water a bohr off
// its plane, in another order
const spread = (sides) => sides.map((m, s) => m.map((r) => [...r.slice(0, -3), r.at(-3) + (s === 2 ? 200 : 0),
  r.at(-2) + (s === 1 ? 200 : 0), r.at(-1)]));
const all = (got) => got.said.map((v) => KJ * v);
const apartH2 = (kind) => {
  const X = fresh(kind), call = kind === 'wide' ? 'w_third' : 'w_solve';
  X.b_basis(1);
  lay(X, 't', spread([h2(), h2(), h2()]));
  if (X[call]() !== 1) throw new Error(`${call} refused, code ${X.t_why()}`);
  const off = KJ * most(kind === 'wide' ? upTo(8, (k) => X.l_part(k)) : thirds(levels(X, 7)));
  want(off < 1e-3, `${kind}: three H2 200 bohr apart hold ${off} kJ/mol`);
  return { said: `${kind} three H2 200 bohr apart ${sci(off)}` };
};
const apart = (kind) => {
  const off = most(all(placed(kind, spread(waters(RING)).flat(2))));
  want(off < 1e-3, `${kind}: three waters 200 bohr apart hold ${off} kJ/mol`);
  return { said: `${kind} three waters 200 bohr apart ${sci(off)}` };
};
// the kept lines of a kind, the nearest three first; they are of the module beside this file, whichever build runs
const module = (kind) => digest(KERNELS[kind]).slice(0, 16);
const stood = (kind) => kept(runs, kind, module(kind)).filter((l) => l.c)
  .sort((a, b) => middle(a.c) - middle(b.c));
const order = (kind) => {
  const [line] = stood(kind), [a, b, c] = waters(RING), bent = [a, b, c.map(([x, y, z]) => [x, y, z + 1])].flat(2);
  const place = line?.c ?? bent, one = line ?? placed(kind, place), [p, q, r] = waters(place);
  const off = most(all(placed(kind, [r, p, q].flat(2))).map((v, k) => v - all(one)[k]));
  want(off < 1e-3, `${kind}: a three in another order is ${off} kJ/mol off itself`);
  return { said: `${kind} a ${line ? 'kept three' : 'bent ring'} in another order ${sci(off)} off` };
};

// ---- W4: every line is its module's, its place's and its own numbers' sum; one of each kind solved again
const held = (kind) => {
  const list = lines(runs, kind), mine = module(kind);
  for (const l of list) {
    const at = `${kind} ${l.i}`;
    want(l.module === mine, `${at}: the line is of module ${l.module}, not ${mine}`);
    want(l.why === 0 && l.c?.length === 27 && l.c.every(Number.isFinite), `${at}: refused, or no place`);
    if (l.why !== 0) continue;
    if (kind === 'wide') {
      const p = named(l.said), due = ruled(p);
      const off = most([p.limit - due.limit, p.shift - due.shift, ...['narrow', 'wide'].map((s) => p[s].third
        - p[s].field - p[s].correlation)]);
      want(l.said.length === 8 && off < 1e-10, `${at}: l_part is ${off} hartree off the rule`);
    } else {
      want(thirds(l.level).join() === l.said.join(), `${at}: the third is not that of its seven parts`);
    }
  }
  return { lines: list.length, kind };
};
const again = (kind) => {
  const list = stood(kind), line = list[list.length >> 1];
  if (!line) return { none: kind };
  const got = placed(kind, line.c);
  want(bits(got.said).join() === bits(line.said).join() && (!got.level || bits(got.level).join()
    === bits(line.level).join()), `${kind} ${line.i} is not its line again: ${got.said} against ${line.said}`);
  return { again: `${kind} ${line.i}` };
};

// ---- W5: what CCSD(T) adds past second order, less the far third at the strength and the damping that it gives
const handed = () => {
  const list = stood('deep'), added = list.map(({ said }) => said[3] - said[1]);
  if (!want(list.length > 2, `${list.length} deep lines are kept`)) return {};
  const { s, b, left } = formed(list.map((l) => l.c), added, { strength: true, damping: true });
  want(KJ * left < 0.05, `the far third leaves ${KJ * left} kJ/mol rms of ${list.length} triples`);
  return { said: `${list.length} triples, ${(KJ * rms(added)).toFixed(4)} kJ/mol rms by ${METHODS[3]} less `
    + `${METHODS[1]}; the far third at the strength ${s.toFixed(3)} and ${b ? `the damping `
    + `${b.toFixed(2)} a bohr` : 'no damping'} leaves ${(KJ * left).toFixed(4)}` };
};

// ---- the parts: a test's name, a part's, its work. The longest come first.
const LONG = { wide: ['limit', 'third'], deep: ['shape', 'bond'] };
const pinned = KINDS.flatMap((kind) => Object.keys(PINS[kind]?.calls ?? {}).map((name) => ['W1 bits',
  `${kind} ${name}`, () => script(kind, PINS[kind], name)]));
const older = KINDS.flatMap((kind) => {
  const pins = pinsAt(OLD[kind]);
  return Object.keys(pins.calls).filter((name) => !small || !LONG[kind].includes(name)).map((name) => ['W1 older',
    `${kind} as ${OLD[kind].slice(4, 6).toUpperCase()} ${name}`, () => script(kind, pins, name, true)]);
});
const each = (key, name, f) => [...KINDS].reverse().map((kind) => [key, `${kind} ${name}`, () => f(kind)]);
const PARTS = [
  ...(small ? [] : [...each('W3 known', 'order', order), ...each('W3 known', 'far', apart),
    ...each('W4 runs', 'again', again), ['W2 two ways', 'wide and deep ring', () => both('the ring',
      waters(RING).map(nuclei))]]),
  ['W2 two ways', 'wide and deep three', () => both('three H2', THREE)],
  ...pinned, ...older, ...each('W3 known', 'far H2', apartH2), ...each('W1 refusals', 'refusals', refusals),
  ...each('W1 regime', 'regime', regime), ...each('W4 runs', 'kept', held),
  ['W5 handed up', 'deep far third', handed],
].filter(([key, name]) => !only || `${key} ${name}`.includes(only)).filter((_, i) => {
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
  let next = 0;
  const part = (i) => new Promise((end) => {
    let said;
    const w = fork(me, [...flags, '--task', `${i}`]);
    w.on('message', (m) => { said = m; });
    w.on('exit', (code, signal) => end(said ?? { failed: `its process ended with ${signal ?? code}` }));
  });
  const work = async () => { while (next < PARTS.length) { const i = next++; done[i] = await part(i); } };
  await Promise.all(upTo(workers, work));

  // ---- the tests: a test is green where every part of it is
  const TESTS = { 'W1 bits': 'the pins', 'W1 older': "S4l's and S4b's pins", 'W1 refusals': "B2's words",
    'W1 regime': 'the modules', 'W2 two ways': 'one three by both', 'W3 known': 'known answers',
    'W4 runs': 'the lines', 'W5 handed up': 'the far third' };
  const of = (key) => done.filter((_, i) => PARTS[i][0] === key).map((d) => d.got).filter(Boolean);
  const count = (key) => of(key).reduce((s, d) => s + d.records, 0), records = count('W1 bits');
  const reads = {
    'W1 bits': (d) => `${records} records in ${d.length} scripts`,
    'W1 older': (d) => `${count('W1 older')} records in ${d.length} scripts; ${d.reduce((s, p) => s + p.past, 0)} `
      + 'past the older limits',
    'W1 refusals': (d) => `${d.reduce((s, p) => s + p.refused, 0)} refused calls`,
    'W3 known': (d) => `in kJ/mol: ${d.map((p) => p.said).join('; ')}`,
    'W4 runs': (d) => [...d.filter((p) => p.lines !== undefined).map((p) => `${p.lines} ${p.kind} lines`),
      ...d.filter((p) => p.again).map((p) => `${p.again} solved again to its bits`),
      ...d.filter((p) => p.none).map((p) => `no ${p.none} line to solve again`)].join('; '),
  };
  let green = 0;
  const has = (key) => PARTS.some((p) => p[0] === key) || (key === 'W1 bits' && !PINS.wide);
  const keys = Object.keys(TESTS).filter(has);
  for (const key of keys) {
    failed = undefined;
    if (key === 'W1 bits') want(pinned.length, 'pins4w.json is absent, or it holds no script');
    PARTS.forEach(([k, name], i) => { if (k === key && done[i].failed) want(false, `${name}: ${done[i].failed}`); });
    const said = failed ?? (reads[key] ?? ((d) => d.map((p) => p.said).join('; ')))(of(key));
    green += +(failed === undefined);
    console.log(`${key}, ${TESTS[key]}: ${failed === undefined ? 'PASS' : 'FAIL'} (${said})`);
  }
  if (args.includes('--parts')) {
    PARTS.forEach((p, i) => console.log(`  ${p[0]} ${p[1]} ${done[i].seconds?.toFixed(1)} s of a processor`));
  }

  // ---- the cost, part 6's FW1 and FW2: the median of three processes each, one after another
  let cost = 'cost: not read', dear = false;
  if (!noCost) {
    const run = (kind) => {
      const { stdout } = spawnSync(process.execPath, [me, ...flags, '--time', kind], { encoding: 'utf8' });
      try { return JSON.parse(stdout) ?? Infinity; } catch { return Infinity; }
    };
    const [w, d] = KINDS.map((kind) => upTo(3, () => run(kind)).sort((a, b) => a - b));
    const span = (t) => `${t[1].toFixed(0)} s, ${t[0].toFixed(0)} to ${t[2].toFixed(0)}`;
    dear = !(w[1] < 90 && d[1] < 360);
    cost = `cost: FW1 w_third of a ring of waters, ${span(w)}, bar 90; FW2 w_solve of it by CCSD(T), ${span(d)}, bar `
      + `360; processor time, the median of three processes${dear ? ': OVER ITS BAR' : ''}`;
  }
  console.log(cost);
  console.log(`S4w kernel gates: ${green}/${keys.length} (${records} records)`);
  process.exit(green === keys.length && !dear ? 0 : 1);
}
