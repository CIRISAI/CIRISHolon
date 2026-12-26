// The gate of one, two and three waters in a wider space (briefs/WIDE.md, part 5, Z1 to Z4).
// usage: node gate4b.mjs [kernel_s4b.wasm] [--no-cost] [--small] [--s4t path] [--workers n] [--only part] [--parts]
//   --no-cost leaves out part 6's times. --small leaves them out, and the scripts "shape" and "bond", and takes every
//   eighth of the pairs: the planted faults' runs. --s4t is kernel_s4t.wasm, beside this file where none is named;
//   the test of the thirds is red without it. --workers is how many processes stand side by side, 3 where none is
//   named. --only runs the parts whose name holds a word, and --parts prints the seconds of each.
// Z0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel4b_ref --test kernel4b_amps).
// Z1 holds the module to the pins (PINS4B_SHAPE.md), to B2's words on a refused call, and to the regime. Z2 holds it
// to the pairs of map4p.json and map5y.json, which kernel_s4p.wasm solved exactly, and to the thirds of
// kernel_s4t.wasm. Z3 solves H2 whole in this file's arithmetic, from the numbers of the seam (B5). Z4 reads the
// shapes that Z1's scripts end in and forms the dipole and the bending again from its own fields. The parts run in
// processes of their own; a trap or a dead process is its part's red, and the rest still run. wasm-tools stands on
// the path.
import { existsSync, readFileSync } from 'node:fs';
import { fork, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Map4 from './map4p.mjs';
import { DEBYE, H, KJ, O, bits, f64, lay, nuclei, pairBy, thirdBy, levels, upTo, used, waters } from './run4b.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);
const args = process.argv.slice(2);
const option = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
const s4tPath = option('--s4t', join(here, 'kernel_s4t.wasm')), workers = +option('--workers', 3);
const only = option('--only', ''), task = option('--task', null), timed = option('--time', null);
const small = args.includes('--small'), noCost = small || args.includes('--no-cost');
const wasmPath = args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s4b.wasm');
const fresh = () => Map4.load(wasmPath);

// ---- numbers and digests
const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const sci = (x) => x.toExponential(1);
const sum = (list, f) => list.reduce((s, v, i) => s + f(v, i), 0);
const apart = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
// FNV-1a 64 in two halves of 32 bits; its prime is 2^40 + 435
const fnv = (bytes) => {
  let hi = 0xcbf29ce4, lo = 0x84222325;
  for (const b of bytes) {
    lo = (lo ^ b) >>> 0;
    const p = lo * 435;
    hi = (hi * 435 + Math.floor(p / 2 ** 32) + ((lo << 8) >>> 0)) >>> 0;
    lo = p >>> 0;
  }
  return '0x' + hi.toString(16).padStart(8, '0') + lo.toString(16).padStart(8, '0');
};
const EMPTY = fnv([]);

// ---- what the module says after a call, in the order of a pin's record
const FIELDS = ['return', 'atoms', 'electrons', 'functions', 'solves', 'refusals', 'why', 'steps 0', 'steps 1',
  'passes', ...upTo(28, (i) => `level ${i >> 2} ${i & 3}`), ...upTo(7, (k) => `energy ${k}`), 'third', 'repulsion',
  'resid', 'dipole x', 'dipole y', 'dipole z', 'trace', 'arm x', 'arm z', 'slope x', 'slope z', 'charge',
  ...upTo(7, (k) => `response ${k}`), 'alpha x', 'alpha y', 'alpha z', ...upTo(12, (k) => `stage ${k}`)];
const energies = (X) => upTo(7, (k) => X.t_energy(k));
const record = (X, ret) => [ret ?? 0, X.p_atoms(), X.p_electrons(), X.e_orbitals(), X.e_solves(), X.p_refusals(),
  X.p_why(), X.b_steps(0), X.b_steps(1), X.p_passes(),
  ...bits([...levels(X, 7).flat(), ...energies(X), X.t_third(), X.e_repulsion(), X.e_resid(),
    ...upTo(3, (k) => X.e_dipole(k)), X.e_trace(), X.e_arm_x(), X.e_arm_z(), X.e_slope(0), X.e_slope(1), X.e_charge(),
    ...upTo(7, (k) => X.b_response(k)), ...upTo(3, (k) => X.t_alpha(k))]), ...upTo(12, (k) => hex(X.b_stage(k)))];

// ---- molecules, a row a nucleus: Z, A, x, y, z in bohr; a side is a list of them
const h2 = (x = 0, y = 0, z = 0) => [[...H, x, y, z], [...H, x, y, z + 1.4]];
const solve = (X, tier, sides, depth = 3) => {
  lay(X, tier, sides);
  const ret = tier === 'p' ? X.p_solve(depth) : X[`${tier}_solve`]();
  if (ret !== 1) throw new Error(`${tier}_solve refused, code ${X[`${tier}_why`]()}`);
  return energies(X);
};
const BOND = [0, 0, 0, 0, 0, 1.94357384, 1.9300704789, 0, -0.2287077129, 0, 0, 5.4802057614, 1.4529262884, 0,
  6.7711296445, -1.4529262884, 0, 6.7711296445];
// three waters in a ring, their oxygens 5.5 bohr apart, each a third of a turn from the one before
const RING = [3.175, 0, 0, 2.2, 1.68, 0, 4.2, 0.4, 1.6];
const third = ([x, y, z]) => [-0.5 * x - Math.sqrt(0.75) * y, Math.sqrt(0.75) * x - 0.5 * y, z];
const ring = [waters(RING)[0], waters(RING)[0].map(third), waters(RING)[0].map((r) => third(third(r)))].map(nuclei);
// two more of S4t's scenes: a ring whose every arm lies on its line of oxygens, 5.48 bohr apart; and a row, the first
// giving a bond to the second and the second to the third
const three = (list) => waters(list).map(nuclei);
const CLOSE = three([0, 0, 0, 1.943574011, 0, 0, -0.2287084164, -1.9300705678, 0, 5.4802057614, 0, 0, 4.5084187559,
  1.6831844677, 0, 7.2660501124, 0.7669679852, 0, 2.7401028807, 4.7459974074, 0, 1.7683158752, 3.0628129397, 0,
  1.1829669461, 5.9090999899, 0]);
const ROW = three([0, 0, 0, 0, 0, 1.943574011, 1.9300705678, 0, -0.2287084164, 0, 0, 5.4802057614, 1.4529266448, 0,
  6.7711295008, -1.4529266448, 0, 6.7711295008, 4.0967500722, 0, 9.1201637328, 5.0617853561, -1.4529266448,
  9.9775965301, 5.0617853561, 1.4529266448, 9.9775965301]);

// ---- a time, in a process of its own after a warm start, in seconds of a processor and by the clock
if (timed) {
  const X = fresh();
  X.b_basis(1);
  solve(X, 'p', [nuclei(waters(BOND)[0]), h2(0, 0, 5)]);
  const from = used(), start = performance.now();
  if (timed === 'pair') solve(X, 'p', waters(BOND).map(nuclei));
  else solve(X, 't', ring);
  console.log(JSON.stringify([used() - from, (performance.now() - start) / 1000]));
  process.exit(0);
}

let failed;
const want = (ok, msg) => { if (!ok) failed ??= msg; return ok; };

// ---- Z1: a script of B8 on a fresh module, a record after every call
const SCRIPTS = ['small', 'wide', 'bond', 'turned', 'three', 'bent', 'shape', 'refuse'];
const pinned = () => JSON.parse(readFileSync(join(here, 'pins4b.json'), 'utf8'));
const script = (name) => {
  const PINS = pinned(), X = fresh(), calls = PINS.calls[name], pins = PINS[name], shapes = [];
  want(Object.keys(PINS).join() === [...SCRIPTS, 'calls'].join(), 'the pins name other scripts');
  want(pins.length === calls.length, `${name}: ${pins.length} pins for ${calls.length} calls`);
  calls.forEach(([f, ...a], i) => {
    const v = a.map((x) => (typeof x === 'string' ? f64(x) : x)), ret = X[f](...v), what = `${name}, call ${i}, ${f}`;
    const got = record(X, ret), pin = pins[i] ?? [], bad = FIELDS.filter((_, j) => got[j] !== pin[j]);
    const j = FIELDS.indexOf(bad[0]), told = (x) => (String(x).startsWith('0x') && j < 67 ? f64(x) : x);
    want(!bad.length, `${what}: ${bad[0]} ${told(got[j])} against ${told(pin[j])}; off are ${bad.join(', ')}`);
    // the three tiers read one set of nuclei and one body of code
    for (const g of ['atoms', 'electrons', 'refusals', 'why', 'resid']) {
      const said = ['e', 'p', 't'].flatMap((t) => X[`${t}_${g}`]?.() ?? []);
      want(said.every((x) => x === said[0]), `${what}: ${g} is ${said} on the tiers that read it`);
    }
    const e = energies(X);
    want(X.p_passes() === X.t_passes(), `${what}: the passes are ${X.p_passes()} and ${X.t_passes()}`);
    if (ret === 1 && /^e_(solve|bent)$/.test(f)) want(X.e_energy() === e[0], `${what}: e_energy is ${X.e_energy()}`);
    if (ret === 1 && f === 'p_solve') {
      want([0, 1, 5, 6, 7].every((k, m) => X.p_energy(k) === e[m]), `${what}: p_energy is not the solves'`);
    }
    if (ret === 1 && f === 't_solve') {
      const due = (((((e[6] - e[3]) - e[4]) - e[5]) + e[0]) + e[1]) + e[2];
      want(X.t_third() === due, `${what}: the third is ${X.t_third()}, and the seven energies give ${due}`);
    }
    if (f === 'e_bent' && ret === 1) {
      shapes.push({ arm: [X.e_arm_x(), X.e_arm_z()], response: upTo(7, (k) => X.b_response(k)), e: e[0] });
    }
  });
  return { records: calls.length, shapes };
};

// ---- Z1: what B2 says of a refused call: its return, its code, one more counted, and no reading moved
const refusals = () => {
  const X = fresh();
  let n = 0, total = 0;
  const no = (ret, code, stages, f, ...a) => {
    const before = record(X), got = X[f](...a), after = record(X), what = `${f}(${a})`;
    n++, total++;
    want(got === ret && X.p_why() === code && X.p_refusals() === n,
      `${what}: ${got}, why ${X.p_why()}, refusals ${X.p_refusals()}, not ${ret}, ${code} and ${n}`);
    const free = (g) => /^(return|refusals|why)$/.test(g) || (stages === 'go' && /^(stage|solves)/.test(g));
    const moved = FIELDS.filter((g, j) => before[j] !== after[j] && !free(g));
    want(!moved.length, `${what}, refused with ${code}, moved ${moved.join(', ')}`);
  };
  const start = (tier, sides) => {
    lay(X, tier, sides);
    n = 0;
  };
  X.b_basis(0);
  // 5: nothing stands; a pair with one side alone
  for (const f of ['e_solve', 'p_solve', 't_solve', 't_bend']) no(0, 5, 'stay', f, ...(f === 'p_solve' ? [3] : []));
  start('p', [h2(), []]);
  no(0, 5, 'stay', 'p_solve', 3);
  start('p', [[], h2()]);
  no(0, 5, 'stay', 'p_solve', 3);
  no(0, 5, 'stay', 'e_solve');
  // 1 to 4, beside two H2 that are solved
  start('p', [h2(), h2(3)]);
  want(X.p_solve(3) === 1, `two H2 refused, code ${X.p_why()}`);
  const was = energies(X);
  for (const [f, side] of [['p_atom', [0]], ['p_atom', [1]], ['t_atom', [2]], ['e_atom', []]]) {
    for (const za of [[2, 1], [-1, 1], [1, 0], [1, 513]]) no(-1, 1, 'stay', f, ...side, ...za, 0, 0, 6);
    for (const za of [[0, 1], [9, 19], [2, 4]]) no(-1, 2, 'stay', f, ...side, ...za, 0, 0, 6);
    for (const r of [[NaN, 0, 6], [0, 0, NaN], [Infinity, 0, 6], [0, -Infinity, 6], [0, 0, 1.4078125], [0, 0.0099, 0],
      [3.0078125, 0, 0]]) no(-1, 4, 'stay', f, ...side, 1, 1, ...r);
  }
  for (const [f, side] of [['p_atom', 2], ['p_atom', -1], ['t_atom', 3], ['t_atom', -1]]) {
    no(-1, 3, 'stay', f, side, 1, 1, 0, 0, 6);
  }
  no(0, 1, 'stay', 'e_bent', 2, 1, 1, 1, 1.5, 1);
  no(0, 2, 'stay', 'e_bent', 8, 16, 0, 1, 1.5, 1);
  no(0, 4, 'stay', 'e_bent', 8, 16, 1, 1, NaN, 1);
  no(0, 4, 'stay', 'e_bent', 8, 16, 1, 1, 0, 1.5);
  want(X.p_atoms() === 4 && X.p_solve(3) === 1 && bits(energies(X)).join() === bits(was).join(),
    'the refused nuclei changed the four that stood');
  // the readers past their places
  want([-1, 7, 1000].every((j) => X.b_level(j, 0) === 0) && [-1, 4, 1000].every((k) => X.b_level(0, k) === 0)
    && [-1, 7].every((k) => X.b_response(k) === 0 && X.t_energy(k) === 0) && [-1, 8].every((k) => X.p_energy(k) === 0)
    && [-1, 3].every((k) => X.t_alpha(k) === 0 && X.e_dipole(k) === 0), 'a reading past the last is not 0');
  want([-1, 12, 1000].every((k) => hex(X.b_stage(k)) === EMPTY), 'a stage past the last has bytes');
  // 11, an odd electron; then ten nuclei a side, 3, and eleven oxygens would be past the filled, 11
  want(X.p_atom(0, 1, 1, 0, 3, 0) === 2, 'the third hydrogen is refused');
  for (const f of ['e_solve', 'p_solve', 't_solve']) no(0, 11, 'stay', f, ...(f === 'p_solve' ? [3] : []));
  start('e', [upTo(10, (i) => [...O, 0, 0, 3 * i])]);
  no(-1, 3, 'stay', 'e_atom', ...O, 0, 0, 30);
  no(0, 11, 'stay', 'e_solve');
  // 7, four hydrogens in 1/64 of a bohr; 12, a field without an end
  const near = 1 / 128;
  start('e', [[[...H, near, 0, 0], [...H, -near, 0, 0], [...H, 0, near, 0], [...H, 0, -near, 0]]]);
  no(0, 7, 'go', 'e_solve');
  start('e', [h2()]);
  X.b_field(0, 0, Infinity, 0, 0, 0);
  no(0, 12, 'go', 'e_solve');
  // b_basis and every init take the nuclei, the field and the readings away; stage 0 alone stands
  for (const [f, ...a] of [['b_basis', 0], ['e_init'], ['p_init'], ['t_init']]) {
    solve(X, 'e', [h2()]);
    X[f](...a);
    const left = record(X), none = FIELDS.filter((g, j) => g !== 'stage 0'
      && left[j] !== (j < 10 ? 0 : j < 67 ? bits(0) : EMPTY));
    want(!none.length && left[67] !== EMPTY, `${f} leaves ${none.join(', ')}`);
  }
  return { total };
};

// ---- Z1: the regime: the imports, the validator, the exports, the page map
const OLDER = ['src/95_nucleus3.wat', 'src/96_table3n.wat', 'src_s3c/95c_closed3.wat', 'src/98_table4.wat'];
const OWN = Object.entries({
  b: 'basis reach field level response steps stage',
  e: 'init atom solve bent atoms electrons orbitals steps solves refusals why energy repulsion resid dipole trace '
    + 'arm_x arm_z slope charge',
  p: 'init atom solve atoms electrons passes refusals why energy resid',
  t: 'init atom solve bend energy third alpha passes refusals why',
}).flatMap(([t, names]) => names.split(' ').map((s) => `${t}_${s}`));
const PAGE = 65536, FIRST = 0x7000000, SECOND = 0x40000000;
const printed = () => spawnSync('wasm-tools', ['print', wasmPath], { encoding: 'utf8', maxBuffer: 1 << 28 });
const placed = (text) => [...text.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)]
  .map((m) => ({ name: m[1], at: +m[2] })).filter((g) => g.at >= FIRST).sort((p, q) => p.at - q.at);
const regime = () => {
  const module = new WebAssembly.Module(readFileSync(wasmPath));
  want(WebAssembly.Module.imports(module).length === 0, 'the module imports');
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want(v.status === 0, `the validator: ${String(v.stderr || v.error).trim().split('\n').pop()}`);
  const older = OLDER.map((f) => readFileSync(join(here, f), 'utf8')).join('\n');
  const names = ['memory', ...[...older.matchAll(/\(export "(\w+)"\)/g)].map((m) => m[1]), ...OWN];
  const got = WebAssembly.Module.exports(module).map((e) => e.name);
  const extra = got.filter((x) => !names.includes(x)), gone = names.filter((x) => !got.includes(x));
  want(!extra.length && !gone.length, `exports: more, ${extra.join(' ')}; missing, ${gone.join(' ')}`);
  // The page map: no two regions meet, the second half's stand past 0x40000000, and the memory ends with the last.
  // 00_memory.wat and 01_amps.wat give a region's bytes behind its name, or behind the list of names that share the
  // number, or before the names as "N each". $BASE4B's numbers are the end of $BOYS4B's.
  const said = ['00_memory.wat', '01_amps.wat'].map((file) => readFileSync(join(here, 'src_s4b', file), 'utf8')
    .match(/^;;.*$/gm).map((l) => l.slice(2).trim()).join(' '));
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
  const { stdout: print = '' } = printed(), regions = placed(print).filter((g) => g.name !== 'BASE4B');
  let end = FIRST;
  for (const { name, at } of regions) {
    const bytes = size(name), hexAt = `$${name} at 0x${at.toString(16)}`;
    want(bytes > 0, `no comment gives $${name}'s bytes`);
    want(at >= end, `${hexAt} begins before 0x${end.toString(16)}, where the region before it ends`);
    want(at % 16 === 0, `${hexAt} is not on 16 bytes`);
    want(at >= SECOND || at + bytes <= SECOND, `${hexAt} reaches past 0x40000000`);
    end = at + bytes;
  }
  const pages = Math.ceil(end / PAGE), [, least, most] = print.match(/\(memory \(;0;\) (\d+)(?: (\d+))?\)/) ?? [];
  want(regions.length > 0 && +least === pages && +most === pages,
    `a memory of ${least} to ${most} pages, and the regions end on page ${pages}`);
  want(pages * PAGE < 1.5 * 2 ** 30, `${pages} pages are past 1.5 GB`);
  return { regions: regions.length, pages, exports: got.length };
};

// ---- Z2: a part of the 65 pairs in STO-3G, as map4p.mjs solves a pair, against the exact ones; and of the 456 pairs
// of map5y.json, which kernel_s4p.wasm solved exactly as well, each method's energy less the exact one, kJ/mol
const pairs = (from, step) => {
  const X = fresh(), rows = JSON.parse(readFileSync(join(here, 'map4p.json'), 'utf8')).pairs;
  want(rows.length === 65, `${rows.length} pairs in map4p.json`);
  X.b_basis(0);
  const by = JSON.parse(readFileSync(join(here, 'map5y.json'), 'utf8')).pairs.filter((_, i) => i % step === from)
    .map(([, exact, ...x]) => {
      solve(X, 'p', waters(x).map(nuclei));
      return pairBy(levels(X, 3)).map((v) => KJ * (v - exact));
    });
  return { by, off: rows.filter((_, i) => i % step === from).map((row) => {
    const job = { node: row.node, depth: 3, donor: row.donor_bohr, acceptor: row.acceptor_bohr };
    const { energies: [a, b, , , , e] } = Map4.solve(X, job), [xa, xb, , , , x] = row.energies_hartree;
    return KJ * (e - a - b - (x - xa - xb));
  }) };
};
// ---- Z2: thirds in STO-3G against kernel_s4t.wasm's, its seven energies and its seven mean fields beside them
const thirds = () => {
  if (!want(existsSync(s4tPath), `${s4tPath} does not stand: name kernel_s4t.wasm by --s4t`)) return { off: [0] };
  const X = fresh(), T = Map4.load(s4tPath), water = nuclei(waters(RING)[0]);
  X.b_basis(0);
  return { off: [['a ring of waters', ring], ['a close ring', CLOSE], ['a row', ROW],
    ['a water and two H2', [water, h2(8, 1, 0), h2(3, 5, 0)]]].map(([name, sides]) => {
    const mine = solve(X, 't', sides), theirs = solve(T, 't', sides), level = levels(X, 7);
    const off = Math.abs(X.t_third() - T.t_third());
    const mean = apart(level.map((l) => l[0]), upTo(7, (k) => T.t_mean(k)));
    want(off < 1e-8, `${name}: a third of ${X.t_third()} hartree, and kernel_s4t.wasm's ${T.t_third()}`);
    want(apart(mine, theirs) < 1e-8, `${name}: an energy ${apart(mine, theirs)} hartree off kernel_s4t.wasm's`);
    want(mean < 1e-8, `${name}: a mean field ${mean} hartree off kernel_s4t.wasm's`);
    want(thirdBy(level)[2] === thirdBy(mine.map((e) => [e, e, e]))[2], `${name}: t_energy is not the level of CCSD`);
    return off;
  }) };
};

// ---- Z3: H2 in aug-cc-pVDZ, its two electrons solved whole from the seam's numbers: the levels and the repulsion
// over the orbitals. A state of two electrons with opposite spins is a symmetric table over pairs of orbitals.
const numbers = (X, k, count) => {
  const digest = hex(X.b_stage(k)), text = printed().stdout, bases = placed(text ?? '');
  if (!text) throw new Error('wasm-tools does not run: the regions are not read');
  const at = bases.find(({ at: p }) => fnv(new Uint8Array(X.memory.buffer, p, 8 * count)) === digest)?.at;
  if (at === undefined) throw new Error(`no region holds the ${count} numbers of stage ${k}`);
  return new Float64Array(X.memory.buffer, at, count).slice();
};
// x of (M - shift) x = b by elimination, and how many of its pivots are under 0: as many as the eigenvalues under
// the shift
const eliminate = (M, shift, b) => {
  const A = M.map((r, i) => { const f = Float64Array.from(r); f[i] -= shift; return f; }), x = [...b], n = x.length;
  let under = 0;
  for (let k = 0; k < n; k++) {
    if (A[k][k] < 0) under++;
    for (let i = k + 1; i < n; i++) {
      const f = A[i][k] / A[k][k];
      if (f !== 0) for (let j = k; j < n; j++) A[i][j] -= f * A[k][j];
      x[i] -= f * x[k];
    }
  }
  for (let k = n - 1; k >= 0; k--) {
    for (let j = k + 1; j < n; j++) x[k] -= A[k][j] * x[j];
    x[k] /= A[k][k];
  }
  return { x, under };
};
const exact = () => {
  const X = fresh();
  X.b_basis(1);
  const [energy] = solve(X, 'e', [h2()]), m = X.e_orbitals(), np = m * (m + 1) / 2, sp = np + np % 2;
  const eps = numbers(X, 6, m), g = numbers(X, 7, np * sp);
  const tri = (p, q) => (p >= q ? p * (p + 1) / 2 + q : tri(q, p));
  const push = (p, q, r, s) => g[tri(p, q) * sp + tri(r, s)];
  const one = (p, q) => (p === q ? eps[p] : 0) - 2 * push(p, q, 0, 0) + push(p, 0, 0, q);
  const list = upTo(m, (p) => upTo(p + 1, (q) => [p, q])).flat(), is = (p, q) => +(p === q);
  const M = list.map(([p, q]) => list.map(([r, s]) => {
    const n = 2 * (p === q ? 0.5 : Math.SQRT1_2) * (r === s ? 0.5 : Math.SQRT1_2);
    return n * (one(p, r) * is(q, s) + one(p, s) * is(q, r) + one(q, r) * is(p, s) + one(q, s) * is(p, r)
      + push(p, r, q, s) + push(p, s, q, r));
  }));
  let x = list.map((_, i) => +(i === 0)), e = M[0][0];
  for (let turn = 0; turn < 5; turn++) {
    const { x: y } = eliminate(M, e - 1e-7, x), long = Math.sqrt(sum(y, (v) => v * v));
    x = y.map((v) => v / long);
    e = sum(M, (r, i) => x[i] * sum(r, (v, j) => v * x[j]));
  }
  want(eliminate(M, e - 1e-5, x).under === 0, 'the state found is not the lowest');
  const off = energy - e - X.e_repulsion();
  want(Math.abs(off) < 1e-9, `H2 is ${energy} hartree, and exactly ${e + X.e_repulsion()}`);
  want(X.b_level(0, 3) === X.b_level(0, 2), 'two electrons have triples');
  return { said: `H2 in ${m} functions ${sci(off)} off its exact energy` };
};
const far = () => {
  const X = fresh();
  X.b_basis(1);
  const e = solve(X, 't', [h2(), h2(200), h2(0, 200)]), off = e[6] - e[0] - e[1] - e[2];
  want(Math.abs(off) < 1e-8 && Math.abs(X.t_third()) < 1e-8,
    `three H2 200 bohr apart are ${off} hartree off the three alone, their third ${X.t_third()}`);
  return { said: `three H2 200 bohr apart ${sci(off)}, their third ${sci(X.t_third())}` };
};
// water with H2, moved, turned about z and about x, and its sides exchanged
const turned = () => {
  const X = fresh(), pair = [nuclei(waters(BOND)[1]), h2(0.5, 0.25, 0.5)], put = (f) => pair.map((m) => m.map(
    ([z, a, ...r]) => [z, a, ...f(r)]));
  X.b_basis(1);
  const [a, b, e] = solve(X, 'p', pair), level = levels(X, 3);
  const both = ([x, y, z]) => {
    const [u, v] = [0.6 * x - 0.8 * y, 0.8 * x + 0.6 * y];
    return [u + 1.25, 0.8 * v - 0.6 * z - 0.5, 0.6 * v + 0.8 * z + 3];
  };
  const off = [apart(solve(X, 'p', put(both)).slice(0, 3), [a, b, e]), apart(levels(X, 3).flat(), level.flat()),
    apart(solve(X, 'p', [pair[1], pair[0]]).slice(0, 3), [b, a, e])];
  want(off.every((v) => v < 1e-8), `a pair turned, at its four levels and exchanged is ${off} hartree off itself`);
  return { said: `a pair turned and moved ${sci(Math.max(off[0], off[1]))}, exchanged ${sci(off[2])}` };
};

// ---- Z4: S4e's shape, and the readings of e_bent formed again: the molecule laid at its shape in fields of 2^-8
const again = () => {
  const X = fresh(), E = Map4.load(join(here, 'kernel_s4e.wasm')), h = 1 / 256;
  E.e_init();
  want(E.e_bent(...O, ...H, 1.5, 1) === 1, 'kernel_s4e.wasm refuses the shape');
  X.b_basis(0);
  X.e_init();
  want(X.e_bent(...O, ...H, 1.5, 1) === 1, `e_bent refused, code ${X.e_why()}`);
  const [x, z] = [X.e_arm_x(), X.e_arm_z()], told = [...upTo(7, (k) => X.b_response(k)), X.e_charge() * 2 * z];
  const at = (...field) => {
    lay(X, 'e', [[[...O, 0, 0, 0], [...H, x, 0, z], [...H, -x, 0, z]]]);
    X.b_field(...field);
    want(X.e_solve() === 1, `a water in the field ${field} is refused, code ${X.e_why()}`);
    return X.e_energy();
  };
  const axis = (k, s) => at(...upTo(6, (i) => (i === k ? s * h : 0)));
  const rest = at(0, 0, 0, 0, 0, 0), e = upTo(6, (k) => [axis(k, 1), axis(k, -1)]);
  const dipole = (e[2][1] - e[2][0]) / (2 * h);
  const due = [dipole, ...upTo(3, (k) => (2 * rest - e[k][0] - e[k][1]) / h ** 2),
    ...upTo(3, (k) => (e[3 + k][1] - e[3 + k][0]) / h), dipole];
  want(apart(told, due) < 1e-6, `e_bent reads ${told}, and the fields give ${due}`);
  return { s4e: [E.e_arm_x(), E.e_arm_z()], off: apart(told, due) };
};

// ---- the parts: a test's name, a part's, its work. The longest come first.
const PARTS = [
  ...(small ? [] : [['Z1 bits', 'shape', () => script('shape')], ['Z1 bits', 'bond', () => script('bond')]]),
  ...(small ? [['Z2 pairs', 'pairs', () => pairs(0, 8)]]
    : upTo(3, (k) => ['Z2 pairs', `pairs ${k + 1}/3`, () => pairs(k, 3)])),
  ['Z2 thirds', 'thirds', thirds],
  ...['three', 'wide', 'turned', 'bent', 'refuse', 'small'].map((name) => ['Z1 bits', name, () => script(name)]),
  ['Z3 known', 'far', far], ['Z3 known', 'moved', turned], ['Z3 known', 'exact', exact], ['Z4 shape', 'again', again],
  ['Z1 refusals', 'refusals', refusals], ['Z1 regime', 'regime', regime],
].filter(([key, name]) => !only || `${key} ${name}`.includes(only));

if (task !== null) {
  process.on('message', (i) => {
    const start = performance.now();
    let got;
    failed = undefined;
    try { got = PARTS[i][2](); } catch (e) {
      failed ??= (e instanceof WebAssembly.RuntimeError ? 'trap: ' : '') + e.message;
    }
    process.send({ i, got, failed, seconds: (performance.now() - start) / 1000 });
  });
} else {
  const done = [];
  let next = 0;
  const flags = [wasmPath, ...(small ? ['--small'] : []), '--s4t', s4tPath, '--only', only, '--task', '1'];
  // a process takes the parts one by one; one that dies leaves its part red, and another takes its place
  const work = () => new Promise((end) => {
    let mine;
    const w = fork(me, flags);
    const hand = () => {
      mine = next < PARTS.length ? next++ : undefined;
      return mine === undefined ? w.disconnect() : w.send(mine);
    };
    w.on('message', (said) => { done[said.i] = said; mine = undefined; hand(); });
    w.on('exit', (code, signal) => {
      if (mine === undefined) return end();
      done[mine] = { failed: `its process ended with ${signal ?? code}` };
      return end(work());
    });
    hand();
  });
  await Promise.all(upTo(workers, work));

  // ---- the tests: a test is green where every part of it is, and what the parts read together
  const NAMES = { 'Z1 bits': 'the pins', 'Z1 refusals': "B2's words", 'Z1 regime': 'the module',
    'Z2 pairs': "the kernel's exact pairs", 'Z2 thirds': "kernel_s4t.wasm's", 'Z3 known': 'known answers',
    'Z4 shape': 'the molecule' };
  const of = (key) => done.filter((_, i) => PARTS[i][0] === key).map((d) => d.got).filter(Boolean);
  const named = (name) => done[PARTS.findIndex((p) => p[1] === name)]?.got;
  const records = sum(of('Z1 bits'), (d) => d.records), reads = {
    'Z1 bits': (d) => `${records} records of ${FIELDS.length} fields in ${d.length} scripts`,
    'Z1 refusals': ([d]) => `${d.total} refused calls`,
    'Z1 regime': ([d]) => `${d.regions} regions, ${d.pages} pages, ${d.exports} exports`,
    'Z2 pairs': (d) => {
      const read = (off) => ({ n: off.length, rms: Math.sqrt(sum(off, (v) => v * v) / off.length),
        most: Math.max(...off.map(Math.abs)) });
      const told = ({ rms, most }) => `${rms.toFixed(4)} kJ/mol rms off, ${most.toFixed(4)} at the most`;
      const by = d.flatMap((p) => p.by), record = read(d.flatMap((p) => p.off));
      const [mean, second, ccsd, whole] = upTo(4, (k) => read(by.map((v) => v[k])));
      for (const all of [record, whole]) want(all.rms < 0.15 && all.most < 0.4, `${all.n} pairs ${told(all)}`);
      return `${record.n} pairs ${told(record)}; ${whole.n} of map5y.json ${told(whole)}, by CCSD ${told(ccsd)}, `
        + `by second order ${told(second)}, by the mean field ${told(mean)}`;
    },
    'Z2 thirds': ([d]) => `${d.off.length} thirds ${sci(Math.max(...d.off))} hartree off at the most`,
    'Z3 known': (d) => `in hartree: ${d.map((p) => p.said).join('; ')}`,
    'Z4 shape': ([d]) => {
      const length = ([x, z]) => Math.hypot(x, z), angle = ([x, z]) => Math.atan2(x, z) * 360 / Math.PI;
      const shapes = [['STO-3G', named('bent')?.shapes], ['aug-cc-pVDZ', named('shape')?.shapes]].filter((s) => s[1]);
      want(only || shapes.length === (small ? 1 : 2), 'a script of the shapes did not end');
      const said = shapes.map(([space, [p, q]]) => {
        want(p && q && apart(p.arm, q.arm) < 2 ** -18, `${space}: the two starts end at ${p?.arm} and ${q?.arm}`);
        const { arm, response: r } = q;
        return `${space} ${length(arm).toFixed(4)} bohr, ${angle(arm).toFixed(2)} degrees, `
          + `${(DEBYE * r[0]).toFixed(3)} D, ${((r[1] + r[2] + r[3]) / 3).toFixed(2)} bohr^3, the starts `
          + `${sci(apart(p.arm, arm))} bohr apart`;
      });
      const mine = shapes[0]?.[1][1].arm ?? d.s4e, off = [length(mine) - length(d.s4e), angle(mine) - angle(d.s4e)];
      want(Math.abs(off[0]) < 4e-4 && Math.abs(off[1]) < 0.02, `S4e's shape is ${off} bohr and degrees off`);
      return `${said.join('; ')}; S4e's ${sci(off[0])} bohr and ${sci(off[1])} degrees off; the readings again `
        + `${sci(d.off)}`;
    },
  };
  let green = 0;
  const keys = Object.keys(NAMES).filter((key) => PARTS.some((p) => p[0] === key));
  for (const key of keys) {
    failed = undefined;
    PARTS.forEach(([k, name], i) => { if (k === key && done[i].failed) want(false, `${name}: ${done[i].failed}`); });
    let read = '';
    if (!failed) try { read = reads[key](of(key)); } catch (e) { want(false, e.message); }
    green += +(failed === undefined);
    console.log(`${key}, ${NAMES[key]}: ${failed === undefined ? 'PASS' : 'FAIL'} (${failed ?? read})`);
  }
  if (args.includes('--parts')) PARTS.forEach((p, i) => console.log(`  ${p[1]} ${done[i].seconds?.toFixed(1)} s`));

  // ---- the cost, part 6's FB1 and FB3: the median of five processes, one after another; three waters run once
  let cost = 'cost: not read', dear = false;
  if (!noCost) {
    const run = (what) => {
      const { stdout } = spawnSync(process.execPath, [me, wasmPath, '--time', what], { encoding: 'utf8' });
      try { return JSON.parse(stdout); } catch { return [Infinity, Infinity]; }
    };
    const mid = (t) => t.sort((a, b) => a - b)[t.length >> 1], five = upTo(5, () => run('pair'));
    const [pair, clock] = [0, 1].map((k) => mid(five.map((r) => r[k]))), [three, long] = run('three');
    dear = !(pair < 20 && three < 150);
    cost = `cost: a pair in aug-cc-pVDZ with its two alone, CCSD(T), ${pair.toFixed(1)} s of a processor, bar 20, `
      + `${clock.toFixed(1)} s by the clock, the median of five processes; three waters by CCSD with their pairs and `
      + `ones, one process, ${three.toFixed(1)} s, bar 150, ${long.toFixed(1)} s by the clock`
      + `${dear ? ': OVER ITS BAR' : ''}`;
  }
  console.log(`S4b kernel gates: ${green}/${keys.length} (${records} records)`);
  console.log(cost);
  process.exit(green === keys.length && !dear ? 0 : 1);
}
