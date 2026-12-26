// The gate of three molecules solved together in the kernel (briefs/THIRD.md, T1 to T4).
// usage: node gate4t.mjs [kernel_s4t.wasm] [--no-cost] [--small] [--all]
//   --no-cost leaves the times out. --small leaves out the times and gate4e.mjs: the planted faults' runs.
// T0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel4t_ref). T1 holds the module to
// the pins (PINS4T_SHAPE.md). T2 holds its thirds to exact ones: those that kernel_s4p.wasm and kernel_s4e.wasm solve
// here, and the four rows of HF of SEAM_RESULTS.md. T3 forms the far third from one water's bending and dipole, and
// turns, moves, exchanges and joins the three. T4 is the refusals, the readers, the regime, the tier below on this
// module, and the times of five processes in turn. A trap is a test's red, and the rest still run. --all prints every
// message of a red test. wasm-tools stands on the path: T4 reads the page map it prints.
import { readFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const me = fileURLToPath(import.meta.url), here = dirname(me);
const args = process.argv.slice(2);
const wasmPath = args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s4t.wasm');
const load = (path) => new WebAssembly.Module(readFileSync(path));
const module = load(wasmPath);
const instance = (m) => new WebAssembly.Instance(m, {}).exports;
const fresh = () => instance(module);

// ---- numbers
const KJ = 2625.49964, CUBE = 0.529177210903 ** 3; // kJ/mol a hartree; cubic angstrom a cubic bohr
const cell = new DataView(new ArrayBuffer(8));
const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const bits = (x) => { cell.setFloat64(0, x); return hex(cell.getBigUint64(0)); };
const f64 = (h) => { cell.setBigUint64(0, BigInt(h)); return cell.getFloat64(0); };
const sci = (x) => x.toExponential(1);
const upTo = (n, f) => Array.from({ length: n }, (_, k) => f(k));
const sum = (list, f) => list.reduce((s, v, i) => s + f(v, i), 0);
const apart = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
const EMPTY = '0xcbf29ce484222325'; // FNV-1a 64 of no bytes

// ---- what the module says after a call, in the order of a pin's record
const PARTS = ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'];
const FIELDS = ['return', 'atoms', 'electrons', 'orbitals', 'sweeps', 'turns', 'refusals', 'why',
  ...PARTS.map((p) => `mean ${p}`), ...PARTS.map((p) => `energy ${p}`), 'third', 'alpha x', 'alpha y', 'alpha z',
  'resid', ...upTo(13, (k) => `stage ${k}`)];
const energies = (X) => upTo(7, (k) => X.t_energy(k));
const alphas = (X) => upTo(3, (k) => X.t_alpha(k));
const record = (X, ret) => [ret ?? 0, X.t_atoms(), X.t_electrons(), X.t_orbitals(), X.t_sweeps(), X.t_turns(),
  X.t_refusals(), X.t_why(), ...[...upTo(7, (k) => X.t_mean(k)), ...energies(X), X.t_third(), ...alphas(X),
    X.t_resid()].map(bits), ...upTo(13, (k) => hex(X.t_stage(k)))];

// ---- molecules, a row a nucleus: Z, A, x, y, z in bohr; a triple is three of them
const at = (z, a) => (x, y, w) => [z, a, x, y, w];
const H = at(1, 1), He = at(2, 4), Be = at(4, 9), O = at(8, 16), F = at(9, 19);
const H2 = [H(0, 0, 0), H(0, 0, 1.4)];
const THREE_H2 = [H2, [H(4, 0, 0), H(4.5, 0, 1.25)], [H(2, 3.5, 0), H(2, 4, 1.25)]];
const HF_HF_H2 = [[F(0, 0, 0), H(0, 0, 1.75)], [F(0, 0, 5.25), H(1.5, 0, 6.125)],
  [H(-4.5, 0, 2), H(-4.5, 1.4, 2)]];
const ARM = 1.94357384, ANGLE = 1.6887434037; // the engine's water, its bisector along z, its arms in the plane of x
const [AX, AZ] = [ARM * Math.sin(ANGLE / 2), ARM * Math.cos(ANGLE / 2)];
const water = (z = 0) => [O(0, 0, z), H(AX, 0, z + AZ), H(-AX, 0, z + AZ)];
const quarter = (m) => m.map(([z, a, x, y, w]) => [z, a, -y, x, w]); // a quarter turn about z
const FAR = [water(), quarter(water(16)), water(32)];
const RING = [[0, 0, 0], [1.943574011, 0, 0], [-0.2287084164, -1.9300705678, 0], [5.4802057614, 0, 0],
  [4.5084187559, 1.6831844677, 0], [7.2660501124, 0.7669679852, 0], [2.7401028807, 4.7459974074, 0],
  [1.7683158752, 3.0628129397, 0], [1.1829669461, 5.9090999899, 0]];
const ring = upTo(3, (s) => upTo(3, (k) => (k ? H : O)(...RING[3 * s + k])));

const lay = (X, sides) => {
  X.t_init();
  sides.forEach((m, side) => m.forEach((a, i) => {
    if (X.t_atom(side, ...a) !== i) throw new Error(`t_atom(${side}, ${a}) refused, ${X.t_why()}`);
  }));
};
const solve = (X, sides) => {
  lay(X, sides);
  if (X.t_solve() !== 1) throw new Error(`t_solve refused, ${X.t_why()}`);
  return energies(X);
};
const bend = (X, molecule) => {
  lay(X, [molecule]);
  if (X.t_bend() !== 1) throw new Error(`t_bend refused, ${X.t_why()}`);
  return alphas(X);
};
const third = ([a, b, c, ab, ac, bc, abc]) => abc - ab - ac - bc + a + b + c;

// ---- the time, in a process of its own: the seven energies of three waters in a ring, then one water's bending. A
// time is the seconds the processors gave this thread, so that other work on the machine does not count, and beside
// it the seconds that passed. The thread's clock moves by milliseconds, so a time is over many runs.
const mid = (t) => [...t].sort((a, b) => a - b)[t.length >> 1];
if (args.includes('--time')) {
  const X = fresh(), nothing = () => performance.now() / 1000;
  const worked = () => {
    try { return +readFileSync('/proc/self/schedstat', 'utf8').split(' ')[0] * 1e-9; } catch { return nothing(); }
  };
  const read = (f, n) => {
    f(), f();
    const [s, w] = [performance.now(), worked()];
    for (let i = 0; i < n; i++) if (f() !== 1) throw new Error(`refused, ${X.t_why()}`);
    return [(worked() - w) / n, (performance.now() - s) / 1000 / n];
  };
  lay(X, ring);
  const all = read(() => X.t_solve(), 10);
  lay(X, [water()]);
  console.log(JSON.stringify([...all, ...read(() => X.t_bend(), 200)]));
  process.exit(0);
}

const NAMES = { T1: 'bits', T2: 'the exact third', T3: 'far, and turned', T4: 'the rest' };
const small = args.includes('--small'), timed = !small && !args.includes('--no-cost');
const fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok) (fails[g] ??= []).push(msg); return ok; };
// a part of a test in a guard of its own: what it read, joined with what the test's other parts read
const test = (g, body) => {
  try { (reads[g] ??= []).push(body()); } catch (e) {
    want(g, false, (e instanceof WebAssembly.RuntimeError ? 'trap: ' : '') + e.message);
  }
};
// the tier below on this module runs beside the rest
const below = small ? null : new Promise((done) => {
  const child = spawn(process.execPath, [join(here, 'gate4e.mjs'), wasmPath, '--no-cost']);
  let out = '';
  for (const s of [child.stdout, child.stderr]) s.setEncoding('utf8').on('data', (d) => { out += d; });
  child.on('close', () => done(out));
});

// ---- T1: every script of B8 on a fresh module, a record after every call
const PINS = JSON.parse(readFileSync(join(here, 'pins4t.json'), 'utf8'));
const SCRIPTS = ['few', 'two', 'rows', 'waters', 'bent', 'refuse'];
let records = 0;
const script = (name) => {
  const X = fresh(), calls = PINS.calls[name], pins = PINS[name];
  want('T1', pins.length === calls.length, `${name}: ${pins.length} pins for ${calls.length} calls`);
  calls.forEach(([f, ...a], i) => {
    const v = a.map((x) => (typeof x === 'string' ? f64(x) : x)), ret = X[f](...v);
    const got = record(X, ret), pin = pins[i] ?? [], bad = FIELDS.filter((_, j) => got[j] !== pin[j]);
    const j = FIELDS.indexOf(bad[0]), few = bad.length > 6 ? [...bad.slice(0, 6), `${bad.length} in all`] : bad;
    want('T1', !bad.length,
      `${name}, call ${i}, ${f}(${v}): ${bad[0]} ${got[j]} against ${pin[j]}; off are ${few.join(', ')}`);
    records++;
  });
};
want('T1', Object.keys(PINS).join() === [...SCRIPTS, 'calls'].join(), 'the pins name other scripts');
for (const name of SCRIPTS) test('T1', () => script(name) ?? name);
reads.T1 = [`${records} records of ${FIELDS.length} fields`];

// ---- T2: the exact energies of a triple, by three pairs of kernel_s4p.wasm: the first beside the other two as one
// molecule, beside the second, and beside the third. The second and the third as one are that solve's E_B. The ones
// are kernel_s4e.wasm's, and the pairs' solves give the same.
const exact = (P, E, [A, B, C]) => {
  const pair = (p, q) => {
    P.p_init();
    [p, q].forEach((m, side) => m.forEach((a) => P.p_atom(side, ...a)));
    if (P.p_solve(3) !== 1) throw new Error(`kernel_s4p.wasm: p_solve refused, ${P.p_why()}`);
    return [P.p_energy(0), P.p_energy(1), P.p_energy(5)];
  };
  const ones = [A, B, C].map((m) => {
    E.e_init();
    m.forEach((a) => E.e_atom(...a));
    if (E.e_solve() !== 1) throw new Error(`kernel_s4e.wasm: e_solve refused, ${E.e_why()}`);
    return E.e_energy();
  });
  const [[a, bc, abc], [, b, ab], [, c, ac]] = [pair(A, [...B, ...C]), pair(A, B), pair(A, C)];
  want('T2', apart([a, b, c], ones) < 1e-9, `kernel_s4p.wasm's ones are ${apart([a, b, c], ones)} hartree off`);
  return [...ones, ab, ac, bc, abc];
};
test('T2', () => {
  const X = fresh(), P = instance(load(join(here, 'kernel_s4p.wasm')));
  const E = instance(load(join(here, 'kernel_s4e.wasm')));
  return [['three H2', THREE_H2], ['two HF and H2', HF_HF_H2]].map(([name, sides]) => {
    const due = exact(P, E, sides), got = solve(X, sides), [t, d] = [KJ * X.t_third(), KJ * third(due)];
    want('T2', Math.abs(t - d) < 0.02, `${name}: a third of ${t} kJ/mol, and exactly ${d}`);
    // two electrons are solved whole by singles and doubles
    sides.forEach((m, k) => want('T2', m[0][0] > 1 || Math.abs(got[k] - due[k]) < 1e-9,
      `${name}: H2 as side ${k} has ${got[k]} hartree, and exactly ${due[k]}`));
    return `${name} ${t.toFixed(4)} kJ/mol, exactly ${d.toFixed(4)}`;
  }).join('; ');
});
test('T2', () => {
  const X = fresh(), text = readFileSync(join(here, '../../conformance/water_observatory/SEAM_RESULTS.md'), 'utf8');
  const arm = 1.8794379298, said = [];
  for (const step of [2.6, 2.8, 3.0, 3.5]) {
    const due = KJ * +text.match(new RegExp(`^\\| ${step.toFixed(1)} \\| \\w+ \\| (-?[\\d.e+-]+) \\|`, 'm'))?.[1];
    const d = step / 0.529177210903, row = upTo(3, (k) => [F(0, 0, k * d), H(0, 0, k * d + arm)]);
    solve(X, row);
    const off = KJ * X.t_third() - due;
    want('T2', Math.abs(off) < 0.1, `three HF at ${step} angstrom: ${off} kJ/mol off the record's ${due}`);
    said.push(`${step.toFixed(1)} ${due.toFixed(3)} ${off < 0 ? '-' : '+'} ${Math.abs(off).toFixed(3)}`);
  }
  return `HF in a row, the record's and what is off it, kJ/mol: ${said.join(', ')}`;
});

// ---- T3: three waters 16 bohr from one to the next. Each stands in the field of the other two, each of them three
// charges that have the dipole e_solve gives; it bends by t_alpha along its own axes. The third is what the bending
// in both fields has over the bending in each.
let bent = '';
test('T3', () => {
  const X = fresh(), alpha = bend(X, water()), [x, y, z] = alpha;
  bent = `one water bends by ${alpha.map((a) => (a * CUBE).toFixed(4)).join(', ')} cubic angstrom, x, y, z`;
  want('T3', x > z && z > 20 * y && y > 0, `a water bends by ${alpha} cubic bohr`);
  X.e_init();
  water().forEach((a) => X.e_atom(...a));
  if (X.e_solve() !== 1) throw new Error(`e_solve refused, ${X.e_why()}`);
  const q = X.e_dipole(2) / (2 * AZ), axes = [0, 1, 2];
  want('T3', q > 0.1 && q < 0.5, `a charge of ${q} an arm`);
  const field = (m, r) => axes.map((k) => sum(m, ([Z, , ...p]) => {
    const d = p.map((v, i) => r[i] - v);
    return (Z > 1 ? -2 * q : q) * d[k] / Math.hypot(...d) ** 3;
  }));
  const own = [alpha, [y, x, z], alpha]; // the middle one stands a quarter turn about z
  const due = sum(FAR, (m, i) => {
    const each = FAR.filter((_, j) => j !== i).map((n) => field(n, m[0].slice(2)));
    const gives = (f) => -0.5 * sum(own[i], (a, k) => a * f[k] * f[k]);
    return gives(axes.map((k) => sum(each, (f) => f[k]))) - sum(each, gives);
  });
  solve(X, FAR);
  const got = X.t_third();
  want('T3', Math.abs(got / due - 1) < 0.2, `far waters: a third of ${got} hartree, and ${due} by the bending`);
  return `16 bohr apart ${got.toExponential(3)} hartree, by the bending ${due.toExponential(3)}`;
});
// HF, HF and H2 turned about z and then about x, moved, their sides one place on, and each part as one molecule
test('T3', () => {
  const X = fresh(), first = solve(X, HF_HF_H2), was = X.t_third();
  want('T3', Math.abs(third(first) - was) < 1e-12, `t_third is ${was}, and the seven energies give ${third(first)}`);
  const put = (f) => HF_HF_H2.map((m) => m.map(([z, a, ...r]) => [z, a, ...f(r)]));
  const turn = ([x, y, z]) => {
    const [u, v] = [0.6 * x - 0.8 * y, 0.8 * x + 0.6 * y];
    return [u, 0.8 * v - 0.6 * z, 0.6 * v + 0.8 * z];
  };
  const [A, B, C] = HF_HF_H2, [a, b, c, ab, ac, bc, abc] = first;
  const said = [['turned', put(turn), first], ['moved', put(([x, y, z]) => [x + 1.25, y - 0.5, z + 3]), first],
    ['a side on', [C, A, B], [c, a, b, ac, bc, ab, abc]]].map(([name, sides, due]) => {
    const off = apart([...solve(X, sides), X.t_third()], [...due, was]);
    want('T3', off < 1e-9, `${name}: an energy ${off} hartree off`);
    return `${name} ${sci(off)}`;
  });
  const joined = [[A], [B], [C], [A, B], [A, C], [B, C], [A, B, C]].map((m) => solve(X, [m.flat()])[0]);
  want('T3', apart(joined, first) < 1e-9, `as one molecule: ${joined}, not ${first}`);
  return `${said.join(', ')}, each part as one molecule ${sci(apart(joined, first))} hartree off`;
});
// one water's bending: a quarter turn about z exchanges x and y, and a move changes nothing
test('T3', () => {
  const X = fresh(), [x, y, z] = bend(X, water()), moved = water().map(([q, a, u, v, w]) => [q, a, u + 2, v - 1, w]);
  const off = Math.max(apart(bend(X, quarter(water())), [y, x, z]), apart(bend(X, moved), [x, y, z]));
  want('T3', off < 1e-4, `a water turned or moved bends by ${off} cubic bohr more or less`);
  return `the bending ${sci(off)} cubic bohr off`;
});

// ---- T4, what B2 says of every refused call: its return, its code, one more counted, and no reading moved. A solve
// refused by its nuclei leaves the stages of the solve before it; one whose functions are not independent leaves the
// integrals; one whose turns do not settle leaves all it laid.
test('T4', () => {
  const X = fresh(), INTEGRALS = '1100000000000', ALL = '1'.repeat(13);
  let n = 0, total = 0;
  const start = (sides, solved = true) => {
    lay(X, sides);
    n = 0;
    if (solved) want('T4', X.t_solve() === 1, `the solve of ${sides.flat().length} nuclei refused, ${X.t_why()}`);
    if (solved && sides[0].length) want('T4', X.t_bend() === 1, `the bending refused, ${X.t_why()}`);
  };
  const no = (ret, code, stages, f, ...a) => {
    const before = record(X), got = X[f](...a), after = record(X), what = `${f}(${a})`;
    n++, total++;
    want('T4', got === ret && X.t_why() === code && X.t_refusals() === n,
      `${what}: ${got}, why ${X.t_why()}, refusals ${X.t_refusals()}, not ${ret}, ${code} and ${n}`);
    const free = (g) => /^(return|refusals|why)$/.test(g) || (stages !== 'stay' && /^stage/.test(g));
    const moved = FIELDS.filter((g, j) => before[j] !== after[j] && !free(g));
    want('T4', !moved.length, `${what}, refused with ${code}, moved ${moved.join(', ')}`);
    const left = after.slice(-13).map((s) => +(s !== EMPTY)).join('');
    want('T4', stages === 'stay' || left === stages, `${what}, code ${code}, left the stages ${left}, not ${stages}`);
  };
  const more = (side, ...atoms) => atoms.forEach((a) => {
    want('T4', X.t_atom(side, ...a) >= 0, `t_atom(${side}, ${a}) refused, ${X.t_why()}`);
  });
  // 5: no nucleus; none on side 0 is a bending's alone
  start([], false);
  no(0, 5, 'stay', 't_solve');
  no(0, 5, 'stay', 't_bend');
  start([[], [], H2]);
  no(0, 5, 'stay', 't_bend');
  // 1 to 4, beside two H2 that are solved: a bad word, a nucleus with no row, a side that is none of the three, a
  // place that is no number, and a nucleus within 0.01 bohr of one of any side. The earlier rule is said first.
  const pair = [H2, [], [H(4, 0, 0), H(4, 0, 1.4)]];
  start(pair);
  const was = record(X).slice(8);
  for (const side of [0, 1, 2]) {
    for (const za of [[2, 1], [-1, 1], [1, 0], [1, 513]]) no(-1, 1, 'stay', 't_atom', side, ...za, 0, 0, 6);
    for (const za of [[0, 1], [11, 23], [92, 238]]) no(-1, 2, 'stay', 't_atom', side, ...za, 0, 0, 6);
    for (const r of [[NaN, 0, 6], [0, NaN, 6], [0, 0, NaN], [Infinity, 0, 6], [0, -Infinity, 6], [0, 0, Infinity],
      [0, 0, 1.4078125], [0, 0.0099, 0], [4.0078125, 0, 0], [4, -0.0099, 1.4]]) {
      no(-1, 4, 'stay', 't_atom', side, 1, 1, ...r);
    }
  }
  for (const side of [3, -1, 1000]) no(-1, 3, 'stay', 't_atom', side, 1, 1, 0, 0, 6);
  no(-1, 1, 'stay', 't_atom', 3, 2, 1, 0, 0, 6);
  no(-1, 3, 'stay', 't_atom', 3, 1, 1, NaN, 0, 6);
  want('T4', X.t_atoms() === 4 && X.t_solve() === 1 && X.t_bend() === 1 && record(X).slice(8).join() === was.join(),
    'the refused nuclei changed the four that stood');
  // the readers past their places
  want('T4', [-1, 7, 1000].every((k) => X.t_energy(k) === 0 && X.t_mean(k) === 0)
    && [-1, 3, 1000].every((k) => X.t_alpha(k) === 0), 'an energy or a bending past the last is not 0');
  want('T4', [-1, 13, 1000].every((k) => hex(X.t_stage(k)) === EMPTY), 'a stage past the last has bytes');
  // 10: an electron without its pair on side 1, which a bending does not read; one more on side 2 does not mend it
  start(pair);
  more(1, H(0, 6, 0));
  no(0, 10, 'stay', 't_solve');
  more(2, H(4, 6, 0));
  no(0, 10, 'stay', 't_solve');
  want('T4', X.t_bend() === 1, `a bending refused for another side's electron, ${X.t_why()}`);
  more(0, H(0, 9, 0));
  no(0, 10, 'stay', 't_bend');
  // 6: 22 orbitals, said before 10; on side 0 alone for a bending
  start([H2]);
  more(1, O(0, 0, 6), O(0, 0, 9));
  more(2, O(0, 6, 6), O(0, 6, 9));
  no(0, 6, 'stay', 't_solve');
  more(2, H(0, 6, 12));
  no(0, 6, 'stay', 't_solve');
  start([H2]);
  more(0, O(0, 0, 6), O(0, 0, 9), O(0, 6, 6), O(0, 6, 9));
  no(0, 6, 'stay', 't_bend');
  // 7: two of hydrogen's pairs across each other in 1/64 of a bohr. 8: two beryllium atoms 3 bohr apart
  const d = 1 / 128;
  start([H2]);
  more(1, H(20 + d, 0, 0), H(20 - d, 0, 0), H(20, d, 0), H(20, -d, 0));
  no(0, 7, INTEGRALS, 't_solve');
  start([H2]);
  more(0, H(20 + d, 0, 0), H(20 - d, 0, 0), H(20, d, 0), H(20, -d, 0));
  no(0, 7, INTEGRALS, 't_bend');
  start([H2]);
  more(1, Be(0, 0, 30));
  more(2, Be(0, 0, 33));
  no(0, 8, ALL, 't_solve');
  start([[He(0, 0, 0)]]);
  more(0, Be(0, 0, 30), Be(0, 0, 33));
  no(0, 8, ALL, 't_bend');
  // 3 at nine nuclei, whatever the side
  start([0, 4, 8].map((x) => upTo(3, (i) => H(x, 0, 1.5 * i))), false);
  for (const side of [0, 1, 2]) no(-1, 3, 'stay', 't_atom', side, ...H(0, 6, 0));
  no(-1, 3, 'stay', 't_atom', 0, ...H(0, 0, NaN));
  X.t_init();
  want('T4', record(X).join() === [...Array(8).fill(0), ...Array(19).fill(bits(0)), ...Array(13).fill(EMPTY)].join(),
    't_init leaves a reading');
  // a side with no nucleus adds nothing, and nothing is 0
  const [a, b, c, ab, ac, bc, abc] = solve(X, [[], H2]);
  want('T4', a === 0 && c === 0 && ac === 0 && b < -1 && [ab, bc, abc].every((e) => e === b) && X.t_third() === 0,
    `H2 on side 1 alone: ${[a, b, c, ab, ac, bc, abc, X.t_third()]}`);
  return `${total} refused calls`;
});

// ---- T4, the regime
const OWN = ['init', 'atom', 'solve', 'bend', 'energy', 'mean', 'third', 'alpha', 'atoms', 'electrons', 'orbitals',
  'sweeps', 'turns', 'refusals', 'why', 'resid', 'stage'].map((s) => `t_${s}`);
test('T4', () => {
  want('T4', WebAssembly.Module.imports(module).length === 0, 'the module imports');
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want('T4', v.status === 0, `the validator: ${String(v.stderr || v.error).trim().split('\n').pop()}`);
  const told = (m) => WebAssembly.Module.exports(m).map((e) => e.name);
  const names = [...told(load(join(here, 'kernel_s4e.wasm'))), ...OWN], got = told(module);
  const past = (p, q) => p.filter((x) => !q.includes(x)), extra = past(got, names), gone = past(names, got);
  want('T4', !extra.length && !gone.length, `exports: more, ${extra.join(' ')}; missing, ${gone.join(' ')}`);
  return `${got.length} exports`;
});
// The page map: no two regions meet, and the memory ends with the last. The bytes of this tier's regions are formed
// here from the limits, each array at its longest over every part of o filled and v empty orbitals: 21 at the most
// together, and at the most seven in ten of them empty, as in lithium. S4e's regions have the bytes that the comments
// of src_s4t/00_memory.wat give behind a name or a list of names, or those of src_s4e/00_memory.wat.
const regionBytes = () => {
  const N = 21, even = (n) => n + n % 2, pairs = (n) => n * (n + 1) / 2, NP = pairs(N), SP = even(NP), of = {};
  const put = (bytes, names) => {
    for (const n of names.split(' ')) of[`${n}4T`] = Math.max(of[`${n}4T`] ?? 0, bytes);
  };
  put(512, 'H'), put(3 * 320, 'SIDE'), put(128 * N, 'TRI'), put(4 * N, 'FSIDE WHO'), put(8 * N, 'START');
  put(128, 'ENS'), put(64 * SP, 'ONE'), put(4 * NP, 'AT'), put(8 * SP, 'HONE DENS F');
  put(8 * (N + 1) * even(N), 'ORB'), put(8 * N * even(N), 'LOW EIG TRN SQ'), put(8 * even(N * N), 'QM PM PP');
  put(8 * NP * SP, 'TWO MEAN HALF OVER'), put(8 * N * N * SP, 'WIDA WIDB');
  for (let o = 1; o < N; o++) {
    for (let v = 1; o + v <= N && 10 * v <= 7 * (o + v); v++) {
      const [m, oo, vv, ot] = [o * v, o * o, v * v, pairs(o)], [ms, os, vs] = [m, oo, vv].map(even);
      put(8 * m * ms, 'K KX L YL JX Q U HT QH Y X Z S'), put(8 * (m + 1) * ms, 'T R');
      put(8 * ms, 'DEN NEG FOV UF UB UA ROW'), put(8 * oo * ms, 'A AL AD AX'), put(8 * m * os, 'AC');
      put(8 * vv * ms, 'B BL D'), put(8 * m * vv, 'BK'), put(8 * oo * vs, 'JL TAU'), put(8 * ot * os, 'O W');
      put(8 * vv * os, 'KK'), put(8 * vv * vs, 'VB VL'), put(8 * m * vs, 'NA'), put(8 * oo * os, 'NB');
      put(8 * vv * vv, 'NC'), put(8 * ot * vs, 'LA');
    }
  }
  return of;
};
test('T4', () => {
  const printed = spawnSync('wasm-tools', ['print', wasmPath], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const print = printed.stdout ?? '', mine = regionBytes();
  const bases = [...print.matchAll(/\(global \$(\w+4[ET]) \(;\d+;\) i32 i32\.const (\d+)\)/g)]
    .map((m) => ({ name: m[1], at: +m[2] })).filter((b) => b.at >= 0x7000000).sort((p, q) => p.at - q.at);
  const [own, older] = ['src_s4t', 'src_s4e'].map((dir) => readFileSync(join(here, dir, '00_memory.wat'), 'utf8')
    .match(/^;;.*$/gm).map((l) => l.slice(2).trim()).join(' '));
  const size = (name) => {
    if (mine[name]) return mine[name];
    const list = new RegExp(`\\$${name}(?:(?:,| and) \\$\\w+)*,?(?: stage \\d+,)? ([1-9][\\d,]*)`);
    const above = older.slice(0, Math.max(0, older.indexOf(`$${name} `)));
    const each = [...above.matchAll(/(\d[\d,]*) bytes each/g)].pop();
    return +((own.match(list) ?? older.match(list) ?? each)?.[1] ?? '0').replaceAll(',', '');
  };
  const INSIDE = { TRI4E: 'H4E', BASE4E: 'BOYS4E' };
  let end = 0x7000000;
  for (const { name, at } of bases) {
    const bytes = size(name), hexAt = `$${name} at 0x${at.toString(16)}`;
    if (name in INSIDE) want('T4', at + bytes < end, `${hexAt} is not inside $${INSIDE[name]}`);
    else {
      want('T4', bytes > 0, `nothing gives $${name}'s bytes`);
      want('T4', at >= end && at % 64 === 0, `${hexAt} is not on 64 bytes past 0x${end.toString(16)}`);
      end = at + bytes;
    }
  }
  const pages = Math.ceil(end / 65536), [, least, most] = print.match(/\(memory \(;0;\) (\d+)(?: (\d+))?\)/) ?? [];
  want('T4', bases.length > 0 && +least === pages && +most === pages,
    `a memory of ${least} to ${most} pages, and the regions end on page ${pages}`);
  return `${bases.length} regions, ${pages} pages`;
});
// the tier below: its own gate on this module, red at its regime alone, which counts exports
if (below) {
  const out = await below;
  test('T4', () => {
    const lines = [...out.matchAll(/^(X\d) [^:]*: (PASS|FAIL)(.*)$/gm)], red = lines.filter((l) => l[2] === 'FAIL');
    want('T4', lines.length === 8 && red.map((l) => l[1]).join() === 'X8' && /exports: more, t_/.test(red[0][3]),
      `gate4e.mjs: ${red.map((l) => l[0]).join('; ') || out.trim().split('\n').pop()}`);
    return 'gate4e.mjs green but for its regime';
  });
}
// the times
let cost = 'cost: not read';
if (timed) test('T4', () => {
  const run = () => JSON.parse(spawnSync(process.execPath, [me, wasmPath, '--time'], { encoding: 'utf8' }).stdout);
  const runs = upTo(5, run), [all, passed, one, onePassed] = upTo(4, (k) => mid(runs.map((r) => r[k])));
  want('T4', all < 0.5, `the seven energies of three waters take ${all} s against 0.5`);
  cost = `cost: the seven energies of three waters ${all.toFixed(3)} s of one thread, bar 0.5 `
    + `(${passed.toFixed(3)} s passed); one water's bending ${(1000 * one).toFixed(1)} ms `
    + `(${(1000 * onePassed).toFixed(1)} ms passed); the median of five processes; ${bent}`;
  return 'under the bar of time';
});

for (const [g, name] of Object.entries(NAMES)) {
  const f = fails[g], more = f?.length > 1 ? `; and ${f.length - 1} more` : '';
  console.log(`${g} ${name}: ${f ? 'FAIL' : 'PASS'} (${f ? f[0] + more : reads[g].join('; ')})`);
  if (f && args.includes('--all')) for (const m of f.slice(1)) console.log(`   ${m}`);
}
const all = Object.keys(NAMES).length, green = all - Object.keys(fails).length;
console.log(`S4t kernel gates: ${green}/${all} (${records} records)`);
console.log(cost);
process.exit(green === all ? 0 : 1);
