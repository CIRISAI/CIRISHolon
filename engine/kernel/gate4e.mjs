// The gate of a molecule's electrons solved in the kernel (briefs/EXACT.md, X1 to X9).
// usage: node gate4e.mjs [kernel_s4e.wasm] [--no-cost]     --no-cost leaves X9 out: the planted faults' runs
// X0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel4e_ref). X1 holds the module to
// the pins (PINS4E_SHAPE.md). X2 to X7 are this file's own arithmetic on the module's words, its integrals over the
// orbitals, its state and its energies. X9 is five processes in turn. A trap is a test's red, and the rest still run.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const wasmPath = args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s4e.wasm');
const module = new WebAssembly.Module(readFileSync(wasmPath));
const fresh = () => new WebAssembly.Instance(module, {}).exports;

// ---- numbers and digests
const cell = new DataView(new ArrayBuffer(8));
const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const bits = (x) => { cell.setFloat64(0, x); return hex(cell.getBigUint64(0)); };
const f64 = (h) => { cell.setBigUint64(0, BigInt(h)); return cell.getFloat64(0); };
const sci = (x) => x.toExponential(1);
const sum = (list, f) => list.reduce((s, v, i) => s + f(v, i), 0);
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

// ---- what the module says after a call, in the order of a pin's record
const FIELDS = ['return', 'atoms', 'electrons', 'orbitals', 'dets', 'steps', 'solves', 'refusals', 'why', 'energy',
  'repulsion', 'resid', 'dipole x', 'dipole y', 'dipole z', 'trace', 'arm x', 'arm z', 'slope x', 'slope z', 'charge',
  ...Array.from({ length: 9 }, (_, k) => `stage ${k}`)];
const dipole = (X) => [0, 1, 2].map((k) => X.e_dipole(k));
const stages = (X) => Array.from({ length: 9 }, (_, k) => hex(X.e_stage(k)));
const record = (X, ret) => [ret ?? 0, X.e_atoms(), X.e_electrons(), X.e_orbitals(), X.e_dets(), X.e_steps(),
  X.e_solves(), X.e_refusals(), X.e_why(), ...[X.e_energy(), X.e_repulsion(), X.e_resid(), ...dipole(X), X.e_trace(),
    X.e_arm_x(), X.e_arm_z(), X.e_slope(0), X.e_slope(1), X.e_charge()].map(bits), ...stages(X)];

// ---- molecules, a row a nucleus: Z, A, x, y, z in bohr
const at = (z, a) => (x, y, w) => [z, a, x, y, w];
const H = at(1, 1), Li = at(3, 7), C = at(6, 12), N = at(7, 14), O = at(8, 16), F = at(9, 19);
const solve = (X, atoms) => {
  X.e_init();
  atoms.forEach((a, i) => { if (X.e_atom(...a) !== i) throw new Error(`e_atom(${a}) refused, ${X.e_why()}`); });
  if (X.e_solve() !== 1) throw new Error(`e_solve refused, ${X.e_why()}`);
  return X.e_energy();
};
const arms = (x, z) => [O(0, 0, 0), H(x, 0, z), H(-x, 0, z)];
const bent = (r, t) => arms(r * Math.sin(t / 2), r * Math.cos(t / 2));
// the engine's water: the arm, the angle (holon-render/src/field.rs) and the bits of its charge
const PIN = { arm: 1.94357384, angle: 1.6887434037, charge: f64('0x3fcd9ddf3d95dae0') };
const water = bent(PIN.arm, PIN.angle);

// ---- the time, in a process of its own: the median of 25 turns of 20 solves, and of 5 shapes, in milliseconds
const mid = (t) => t.sort((a, b) => a - b)[t.length >> 1];
if (args.includes('--time')) {
  const X = fresh();
  const turn = (n, f) => {
    const s = performance.now();
    for (let i = 0; i < n; i++) f();
    return (performance.now() - s) / n;
  };
  const shape = () => { X.e_init(); X.e_bent(8, 16, 1, 1, 1.5, 1.0); };
  solve(X, water);
  turn(200, X.e_solve);
  const one = Array.from({ length: 25 }, () => turn(20, X.e_solve));
  console.log(JSON.stringify([mid(one), mid(Array.from({ length: 5 }, () => turn(1, shape)))]));
  process.exit(0);
}

const NAMES = { X1: 'bits', X2: 'whole numbers', X3: "the gate's own matrix", X4: 'the served curve', X5: 'the frame',
                X6: 'the shape', X7: 'the refusals', X8: 'regime', X9: 'cost' };
if (args.includes('--no-cost')) delete NAMES.X9;
const fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const test = (g, body) => {
  try { reads[g] = body(); } catch (e) {
    want(g, false, (e instanceof WebAssembly.RuntimeError ? 'trap: ' : '') + e.message);
  }
};

// ---- the page map as the module holds it: every base from this tier's first page on
const print = spawnSync('wasm-tools', ['print', wasmPath], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout ?? '';
const bases = [...print.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (\d+)\)/g)]
  .map((m) => ({ name: m[1], at: +m[2] })).filter((b) => b.at >= 0x7000000).sort((p, q) => p.at - q.at);
// a stage's numbers stand at the base whose bytes have the digest that e_stage gives
const found = {};
const numbers = (X, k, count) => {
  const digest = hex(X.e_stage(k)), bytes = (p) => new Uint8Array(X.memory.buffer, p, 8 * count);
  const holds = (p) => p !== undefined && fnv(bytes(p)) === digest;
  if (!holds(found[k])) found[k] = bases.find((b) => holds(b.at))?.at;
  if (found[k] === undefined) throw new Error(`no base holds ${count} numbers of stage ${k}`);
  return new Float64Array(X.memory.buffer, found[k], count);
};

// ---- X1, and X2 at every solve that stands: every script of B10 on a fresh module, a record after every call
const even = (n) => (n + 1) & ~1;
const choose = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c; };
// a nucleus's electrons: the charges of its words, 14, 13, 3 a proton and 14, 5, 3 a neutron, over an electron's
let words;
const charge = (set) => sum(set, (w) => (words ??= fresh()).c_word(w));
const electrons = (z, a) => (z * charge([14, 13, 3]) + (a - z) * charge([14, 5, 3])) / -charge([0]);
const PINS = JSON.parse(readFileSync(join(here, 'pins4e.json'), 'utf8'));
const SCRIPTS = ['atoms', 'pairs', 'many', 'turned', 'bent', 'refuse'];
let records = 0, solves = 0, trace = 0;
const whole = (X, atoms, what) => {
  const each = atoms.map(([z, a]) => electrons(z, a)), e = sum(each, (k) => k), n = sum(each, (k) => (k > 2 ? 5 : 1));
  const rows = choose(n, (e + 1) >> 1), cols = choose(n, e >> 1), off = Math.abs(X.e_trace() - e);
  want('X2', X.e_electrons() === e, `${what}: ${X.e_electrons()} electrons, and its words close with ${e}`);
  want('X2', X.e_orbitals() === n && X.e_dets() === rows * cols,
    `${what}: ${X.e_orbitals()} orbitals and ${X.e_dets()} determinants, not ${n} and ${rows} x ${cols}`);
  want('X2', off < 1e-12, `${what}: the trace is ${X.e_trace()}`);
  numbers(X, 7, rows * even(cols)); // the state is a row a string of the first spin, a number a string of the second
  solves++;
  trace = Math.max(trace, off);
};
const script = (name) => {
  const X = fresh(), calls = PINS.calls[name], pins = PINS[name];
  let atoms = [];
  want('X1', pins.length === calls.length, `${name}: ${pins.length} pins for ${calls.length} calls`);
  calls.forEach(([f, ...a], i) => {
    const v = a.map((x) => (typeof x === 'string' ? f64(x) : x)), ret = X[f](...v);
    const got = record(X, ret), pin = pins[i] ?? [], bad = FIELDS.filter((_, j) => got[j] !== pin[j]);
    const j = FIELDS.indexOf(bad[0]);
    want('X1', !bad.length,
      `${name}, call ${i}, ${f}(${v}): ${bad[0]} ${got[j]} against ${pin[j]}; off are ${bad.join(', ')}`);
    records++;
    if (f === 'e_init') atoms = [];
    if (f === 'e_atom' && ret >= 0) atoms.push(v);
    if (f === 'e_bent' && ret === 1) atoms = [v.slice(0, 2), v.slice(2, 4), v.slice(2, 4)];
    if (ret === 1 && (f === 'e_solve' || f === 'e_bent')) test('X2', () => whole(X, atoms, `${name}, call ${i}`));
  });
};
want('X1', Object.keys(PINS).join() === [...SCRIPTS, 'calls'].join(), 'the pins name other scripts');
for (const name of SCRIPTS) test('X1', () => script(name));
reads.X1 = `${records} records of ${FIELDS.length} fields`;
want('X2', solves > 0, 'no solve stands');
reads.X2 = `${solves} solves, the trace at the most ${sci(trace)} off`;

// ---- X3: every element of the Hamiltonian by the rules for determinants, over spin orbitals: the first spin's n,
// then the second's. The integrals and the state are the module's; the masks, the signs and the sums this file's.
const tri = (p, q) => (p >= q ? p * (p + 1) / 2 + q : q * (q + 1) / 2 + p);
const count = (m) => { let c = 0; for (; m; m &= m - 1) c++; return c; };
const full = (m) => { const l = []; for (let i = 0; m >> i; i++) if (m >> i & 1) l.push(i); return l; };
function matrix(X) {
  const n = X.e_orbitals(), e = X.e_electrons(), np = n * (n + 1) / 2, sp = even(np);
  const strings = (k) => Array.from({ length: 1 << n }, (_, m) => m).filter((m) => count(m) === k);
  const A = strings((e + 1) >> 1), B = strings(e >> 1), wide = even(B.length);
  const over = Float64Array.from(numbers(X, 5, (np + 1) * sp)), state = numbers(X, 7, A.length * wide);
  const dets = A.flatMap((a) => B.map((b) => a | b << n));
  const x = A.flatMap((_, i) => B.map((_, j) => state[i * wide + j]));
  const same = (p, q) => (p < n) === (q < n);
  const h = (p, q) => (same(p, q) ? over[tri(p % n, q % n)] : 0);
  const g = (p, q, r, s) => (same(p, q) && same(r, s) ? over[(tri(p % n, q % n) + 1) * sp + tri(r % n, s % n)] : 0);
  const under = (d, p) => count(d & (1 << p) - 1); // an odd count of full places below an orbital turns the sign
  const element = (I, J) => {
    const k = count(I & ~J);
    if (k > 2) return 0;
    const left = full(I & ~J), came = full(J & ~I), both = full(I & J), [p, r] = left, [q, s] = came;
    if (k === 0) return sum(both, (a) => h(a, a) + 0.5 * sum(both, (b) => g(a, a, b, b) - g(a, b, b, a)));
    const sign = (-1) ** (sum(left, (o) => under(I, o)) + sum(came, (o) => under(J, o)));
    if (k === 1) return sign * (h(p, q) + sum(both, (a) => g(p, q, a, a) - g(p, a, a, q)));
    return sign * (g(p, q, r, s) - g(p, s, r, q));
  };
  const M = dets.map(() => new Float64Array(dets.length));
  dets.forEach((I, i) => { for (let j = 0; j <= i; j++) M[i][j] = M[j][i] = element(I, dets[j]); });
  return { M, x };
}
// L D L^T in place; the least of D. Every pivot over 0 says that no eigenvalue is under 0.
function pivots(M) {
  let least = Infinity;
  M.forEach((top, k) => {
    least = Math.min(least, top[k]);
    for (let i = k + 1; i < M.length; i++) {
      const f = top[i] / top[k], row = M[i];
      if (f !== 0) for (let j = i; j < M.length; j++) row[j] -= f * top[j];
    }
  });
  return least;
}
const open = [H(1.5, 0, 1.25), H(-1.5, 0, 1.25)];
const SMALL = { water, LiH: [Li(0, 0, 0), H(0, 0, 3)], HF: [F(0, 0, 0), H(0, 0, 1.75)],
                NH2: [N(0, 0, 0), ...open], CH2: [C(0, 0, 0), ...open] };
test('X3', () => Object.entries(SMALL).map(([name, atoms]) => {
  const X = fresh(), energy = solve(X, atoms), { M, x } = matrix(X), y = M.map((row) => sum(x, (v, j) => row[j] * v));
  const long = sum(x, (v) => v * v), E = sum(x, (v, i) => v * y[i]) / long;
  const rest = Math.sqrt(sum(y, (v, i) => (v - E * x[i]) ** 2));
  // the nuclei against each other, by this file
  const apart = (p, q) => Math.hypot(p[2] - q[2], p[3] - q[3], p[4] - q[4]);
  const push = sum(atoms, (p, i) => sum(atoms.slice(0, i), (q) => p[0] * q[0] / apart(p, q)));
  const off = Math.abs(E + push - energy);
  want('X3', Math.abs(long - 1) < 1e-12 && off < 1e-12,
    `${name}: a state of length ${Math.sqrt(long)} at ${E + push} hartree, not ${energy}`);
  want('X3', rest < 2 ** -36 + 1e-12, `${name}: a residual of ${rest}`);
  M.forEach((row, i) => { row[i] -= E - 1e-9; });
  const least = pivots(M);
  want('X3', least > 0, `${name}: a pivot of ${least}, so a state lies lower`);
  return `${name} of ${x.length}, ${sci(off)} hartree off, residual ${sci(rest)}, least pivot ${sci(least)}`;
}).join('; '));

// ---- X4: hydrogen's pair at S4's 192 knots, slot 1 of the table in the module's own memory
test('X4', () => {
  const X = fresh(), table = new DataView(X.memory.buffer), two = 2 * solve(X, [H(0, 0, 0)]);
  let most = 0, last = 0;
  for (let k = 0; k < 192; k++) {
    const r = table.getFloat64(0x1E32080 + 8 * k, true), e = table.getFloat64(0x1E32880 + 8 * k, true);
    const off = Math.abs(solve(X, [H(0, 0, 0), H(0, 0, r)]) - two - e);
    want('X4', r > last && off < 1e-11, `knot ${k}, ${r} bohr: ${off} hartree off`);
    [most, last] = [Math.max(most, off), r];
  }
  want('X4', last === 12, `the last knot stands at ${last} bohr`);
  return `at the most ${sci(most)} hartree off`;
});

// ---- X5: water moved, turned about z and then about x, and with its hydrogens exchanged
test('X5', () => {
  const aboutZ = ([x, y, z]) => [0.6 * x - 0.8 * y, 0.8 * x + 0.6 * y, z];
  const aboutX = ([x, y, z]) => [x, 0.8 * y - 0.6 * z, 0.6 * y + 0.8 * z];
  const turn = (r) => aboutX(aboutZ(r)), stay = (r) => r, put = (f) => water.map(([z, a, ...r]) => [z, a, ...f(r)]);
  const X = fresh(), energy = solve(X, water), mu = dipole(X);
  return [['moved', put(([x, y, z]) => [x + 1.25, y - 0.5, z + 3]), stay], ['turned', put(turn), turn],
    ['exchanged', [water[0], water[2], water[1]], stay]].map(([name, atoms, f]) => {
    const e = Math.abs(solve(X, atoms) - energy), there = f(mu);
    const d = Math.max(...dipole(X).map((v, k) => Math.abs(v - there[k])));
    want('X5', e < 1e-11 && d < 1e-10, `${name}: the energy ${e} hartree off, the dipole ${d} e bohr`);
    return `${name} ${sci(e)} hartree and ${sci(d)} e bohr off`;
  }).join(', ');
});

// ---- X6: the shape, by slopes and curvatures of this file at a step of 2^-7
test('X6', () => {
  const X = fresh(), h = 2 ** -7, near = (a, b, bar) => Math.abs(a - b) < bar;
  const [a, b] = [[1.5, 1.0], [1.4, 1.3]].map(([x0, z0]) => {
    X.e_init();
    want('X6', X.e_bent(8, 16, 1, 1, x0, z0) === 1, `e_bent from (${x0}, ${z0}) refused, ${X.e_why()}`);
    const x = X.e_arm_x(), z = X.e_arm_z(), q = X.e_charge();
    want('X6', q === X.e_dipole(2) / (2 * z), `the charge ${q} is not the dipole over twice ${z}`);
    return { x, z, q, arm: Math.hypot(x, z), angle: 2 * Math.atan2(x, z) };
  });
  want('X6', near(a.arm, b.arm, 2 ** -26) && near(a.angle / 2, b.angle / 2, 2 ** -26),
    `the two starts end at arms of ${a.arm} and ${b.arm} bohr, angles of ${a.angle} and ${b.angle}`);
  // the slope from three pairs of points, to sixth order; the curvature from two pairs and the point
  const slope = (f) => (45 * (f(h) - f(-h)) - 9 * (f(2 * h) - f(-2 * h)) + (f(3 * h) - f(-3 * h))) / (60 * h);
  const curve = (f) => (16 * (f(h) + f(-h)) - (f(2 * h) + f(-2 * h)) - 30 * f(0)) / (12 * h * h);
  const gx = slope((d) => solve(X, arms(a.x + d, a.z))), gz = slope((d) => solve(X, arms(a.x, a.z + d)));
  want('X6', near(gx, 0, 1e-8) && near(gz, 0, 1e-8), `slopes of ${gx} and ${gz} hartree a bohr at the shape`);
  const kr = curve((d) => solve(X, bent(a.arm + d, a.angle))), kt = curve((d) => solve(X, bent(a.arm, a.angle + d)));
  want('X6', kr > 0 && kt > 0 && near(a.arm, PIN.arm, 1e-6 / kr) && near(a.angle, PIN.angle, 1e-6 / kt),
    `an arm of ${a.arm} bohr, not ${PIN.arm}, an angle of ${a.angle}, not ${PIN.angle}; curvatures ${kr}, ${kt}`);
  solve(X, water);
  const q = X.e_dipole(2) / (2 * water[1][4]);
  want('X6', near(q, PIN.charge, 1e-9), `a charge of ${q} e at the engine's pin, against ${PIN.charge}`);
  const degrees = (a.angle * 180 / Math.PI).toFixed(5), off = (v, bar) => `${sci(v)} of ${sci(bar)}`;
  return [`arm ${a.arm.toFixed(9)} bohr, angle ${degrees} degrees, charge ${a.q.toFixed(9)} e`,
    `slopes ${sci(gx)} and ${sci(gz)} hartree a bohr`,
    `the starts ${sci(Math.abs(a.arm - b.arm))} bohr and ${sci(Math.abs(a.angle - b.angle))} rad apart`,
    `off the engine's pin ${off(a.arm - PIN.arm, 1e-6 / kr)} bohr and ${off(a.angle - PIN.angle, 1e-6 / kt)} rad`,
    `off its charge there ${off(q - PIN.charge, 1e-9)} e`].join('; ');
});

// ---- X7: what B3 says of every refused call: its return, its code, one more counted, and no reading moved but those
// named: S the stages past the first, N the nuclei that e_bent sets, R what its own last solve that stood reads
const MOVES = { S: /^stage [1-8]$/, N: /^(atoms|electrons)$/,
                R: /^(orbitals|dets|steps|solves|energy|repulsion|resid|dipole .|trace)$/ };
test('X7', () => {
  const X = fresh(), pair = [H(0, 0, 0), H(0, 0, 1.5)];
  let n = 0, total = 0;
  const lay = (atoms, solved = false) => {
    X.e_init();
    n = 0;
    for (const a of atoms) want('X7', X.e_atom(...a) >= 0, `e_atom(${a}) refused, ${X.e_why()}`);
    if (solved) want('X7', X.e_solve() === 1, `the solve of ${atoms.length} nuclei refused, ${X.e_why()}`);
  };
  const no = (ret, code, moves, f, ...a) => {
    const before = record(X), got = X[f](...a), after = record(X), what = `${f}(${a})`;
    n++, total++;
    want('X7', got === ret && X.e_why() === code && X.e_refusals() === n,
      `${what}: ${got}, why ${X.e_why()}, refusals ${X.e_refusals()}`);
    const free = (g) => /^(return|refusals|why)$/.test(g) || [...moves].some((m) => MOVES[m].test(g));
    const moved = FIELDS.filter((g, j) => before[j] !== after[j] && !free(g));
    want('X7', !moved.length, `${what} moved ${moved.join(', ')}`);
  };
  // the stages that have bytes, a digit a stage
  const reached = (digits) => want('X7', stages(X).map((s) => +(s !== fnv([]))).join('') === digits,
    `why ${X.e_why()}: the stages with bytes are not ${digits}`);
  lay([]);
  no(0, 5, '', 'e_solve');
  lay(pair, true);
  const energy = X.e_energy();
  for (const za of [[2, 1], [-1, 1], [1, 0], [1, 513]]) no(-1, 1, '', 'e_atom', ...za, 0, 0, 4);
  for (const za of [[0, 1], [11, 23], [92, 238]]) no(-1, 2, '', 'e_atom', ...za, 0, 0, 4);
  for (const r of [[NaN, 0, 4], [0, NaN, 4], [0, 0, NaN], [Infinity, 0, 4], [0, -Infinity, 4], [0, 0, Infinity],
    [0, 0, 1.5078125], [0, 0.0099, 0]]) no(-1, 4, '', 'e_atom', 1, 1, ...r);
  want('X7', X.e_atoms() === 2 && X.e_solve() === 1 && X.e_energy() === energy,
    'the refused nuclei changed the two that stood');
  lay(pair, true);
  for (const z of [4, 7]) X.e_atom(...O(0, 0, z));
  no(0, 6, '', 'e_solve');
  for (const [code, ...a] of [[1, 2, 1, 1, 1, 1.5, 1], [1, 8, 16, 2, 1, 1.5, 1], [2, 0, 1, 1, 1, 1.5, 1],
    [2, 8, 16, 0, 1, 1.5, 1], [4, 8, 16, 1, 1, NaN, 1], [4, 8, 16, 1, 1, 1.5, Infinity], [4, 8, 16, 1, 1, 0, 1.5],
    [4, 8, 16, 1, 1, 0.0049, 1.5], [4, 8, 16, 1, 1, 0.006, 0.006]]) no(0, code, '', 'e_bent', ...a);
  no(0, 6, 'N', 'e_bent', 8, 16, 8, 16, 1.5, 1);
  no(0, 8, 'NS', 'e_bent', 8, 16, 1, 1, 4, 4);
  want('X7', X.e_atoms() === 3 && X.e_electrons() === 10,
    `after e_bent ${X.e_atoms()} nuclei and ${X.e_electrons()} electrons stand`);
  no(0, 9, 'NSR', 'e_bent', 8, 16, 1, 1, 1, 1);
  const left = () => record(X).filter((_, j) => !/^(return|solves)$/.test(FIELDS[j])).join(), was = left();
  want('X7', X.e_solve() === 1 && left() === was, 'the readings e_bent left are not those of the nuclei it left');
  lay(pair, true);
  for (const k of [1, 2, 3]) X.e_atom(...H(0, 0, k / 64));
  no(0, 7, 'S', 'e_solve');
  reached('111100000');
  lay([O(0, 0, 0), H(4, 0, 0)], true);
  X.e_atom(...H(0, 4, 0));
  no(0, 8, 'S', 'e_solve');
  reached('111111100');
  lay(Array.from({ length: 10 }, (_, i) => H(0, 0, 1.5 * i)));
  no(-1, 3, '', 'e_atom', ...H(0, 0, 15));
  return `${total} refused calls`;
});

// ---- X8: the regime
const OWN = ['init', 'atom', 'solve', 'bent', 'atoms', 'electrons', 'orbitals', 'dets', 'steps', 'energy',
  'repulsion', 'resid', 'dipole', 'trace', 'arm_x', 'arm_z', 'slope', 'charge', 'solves', 'refusals', 'why',
  'stage'].map((s) => `e_${s}`);
const OLDER = { 'src/95_nucleus3.wat': '2fb54c949b7584c49a21b872f0cf78efded7201960e25cc71ea1f9221b331214',
                'src/96_table3n.wat': '06258988a956577e40f127d21068798c5b5bc0d58d25c012159ea752a6bdccde',
                'src_s3c/95c_closed3.wat': 'dca32adac08aa69e73a6f37abe218dfd27cff33f44600dc57f8398cc44eb2dcb',
                'src/98_table4.wat': '19be2ed932282ea77bd8a099710cba62e9939e7da5dfe6951ffce5eb069e3dee' };
test('X8', () => {
  want('X8', WebAssembly.Module.imports(module).length === 0, 'the module imports');
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want('X8', v.status === 0, `the validator: ${String(v.stderr || v.error).trim().split('\n').pop()}`);
  const text = Object.entries(OLDER).map(([f, sha]) => {
    const s = readFileSync(join(here, f), 'utf8');
    want('X8', createHash('sha256').update(s).digest('hex') === sha, `${f} is not the committed bytes`);
    return s;
  }).join('\n');
  const names = ['memory', ...[...text.matchAll(/\(export "(\w+)"\)/g)].map((m) => m[1]), ...OWN];
  const got = WebAssembly.Module.exports(module).map((e) => e.name);
  const more = got.filter((x) => !names.includes(x)), missing = names.filter((x) => !got.includes(x));
  want('X8', !more.length && !missing.length, `exports: more, ${more.join(' ')}; missing, ${missing.join(' ')}`);
  // the page map: no two regions meet, and the memory ends with the last. 00_memory.wat gives a region's bytes behind
  // its name or its list of names, or before the list as "bytes each". Two regions stand inside another.
  const lines = readFileSync(join(here, 'src_s4e/00_memory.wat'), 'utf8').match(/^;;.*$/gm);
  const map = lines.map((l) => l.slice(2).trim()).join(' ');
  const size = (name) => {
    const own = map.match(new RegExp(`\\$${name}(?:, \\$\\w+)*(?: stage \\d,)? (\\d[\\d,]*)(?= bytes| each|:)`));
    const each = [...map.slice(0, Math.max(0, map.indexOf(`$${name} `))).matchAll(/(\d[\d,]*) bytes each/g)].pop();
    return +((own ?? each)?.[1].replaceAll(',', '') ?? 0);
  };
  const INSIDE = { TRI4E: 'H4E', BASE4E: 'BOYS4E' };
  let end = 0x7000000;
  for (const { name, at } of bases) {
    const bytes = size(name), hexAt = `$${name} at 0x${at.toString(16)}`;
    if (name in INSIDE) want('X8', at + bytes < end, `${hexAt} is not inside $${INSIDE[name]}`);
    else {
      want('X8', bytes > 0, `00_memory.wat gives no size for $${name}`);
      want('X8', at >= end && at % 64 === 0, `${hexAt} is not on 64 bytes past 0x${end.toString(16)}`);
      end = at + bytes;
    }
  }
  const pages = Math.ceil(end / 65536), [, least, most] = print.match(/\(memory \(;0;\) (\d+)(?: (\d+))?\)/) ?? [];
  want('X8', bases.length > 0 && +least === pages && +most === pages,
    `a memory of ${least} to ${most} pages, and the regions end on page ${pages}`);
  return `${bases.length} regions, ${pages} pages, ${got.length} exports`;
});

// ---- X9: the cost
let cost = 'cost: not read (--no-cost)';
if (NAMES.X9) test('X9', () => {
  const me = [fileURLToPath(import.meta.url), wasmPath, '--time'];
  const run = () => JSON.parse(spawnSync(process.execPath, me, { encoding: 'utf8' }).stdout);
  const runs = Array.from({ length: 5 }, run), [one, shape] = [0, 1].map((k) => mid(runs.map((r) => r[k])));
  want('X9', one < 3 && shape < 200, `one solve ${one} ms against 3, the shape ${shape} ms against 200`);
  cost = `cost: one solve of water ${(1000 * one).toFixed(0)} us, bar 3,000; its shape from (1.5, 1.0) `
    + `${shape.toFixed(1)} ms, bar 200; the median of five processes`;
  return 'under both bars';
});

for (const [g, name] of Object.entries(NAMES)) {
  console.log(`${g} ${name}: ${g in fails ? 'FAIL' : 'PASS'} (${fails[g] ?? reads[g]})`);
}
const all = Object.keys(NAMES).length, green = all - Object.keys(fails).length;
console.log(`S4e kernel gates: ${green}/${all} (${records} records)`);
console.log(cost);
process.exit(green === all ? 0 : 1);
