// The gate of the electrons' lag behind the nuclei (briefs/LAG.md, part 5, G1 to G7, and part 6's FG2).
// usage: node gate4g.mjs [--module kernel_s4g.wasm] [--no-cost]
//   --module names another build of the module. --no-cost leaves the time out, and the last line says so.
// G0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel4g_ref).
// G1 holds the module to its pins (PINS4G_SHAPE.md), to its codes, to the regime and to the committed digests. G2
// meets a place with itself. G3 moves hydrogen's pair whole. G4 halves the step. G5 forms the lag again in this
// file's arithmetic. G6 moves and turns a water. G7 sets a hydrogen pair 200 bohr off. A trap is its test's red, and
// the rest still run. wasm-tools stands on the path.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const me = fileURLToPath(import.meta.url), here = dirname(me), args = process.argv.slice(2);
const option = (name, other) => { const k = args.indexOf(name); return k < 0 ? other : args.splice(k, 2)[1]; };
const path = option('--module', join(here, 'kernel_s4g.wasm')), timed = args.includes('--time');
const noCost = args.includes('--no-cost');
const KJ = 2625.4996394799, U = 1822.888486209;
const H = [1, 1], O = [8, 16];
const two = new DataView(new ArrayBuffer(8));
const f64 = (hex) => { two.setBigUint64(0, BigInt(hex)); return two.getFloat64(0); };
const bits = (x) => { two.setFloat64(0, x); return `0x${two.getBigUint64(0).toString(16).padStart(16, '0')}`; };
const hex = (x) => `0x${BigInt.asUintN(64, x).toString(16).padStart(16, '0')}`;
// water at S4e's pin, by its bits
const PIN_X = f64('0x3ff73f2fa2c5bdc2'), PIN_Z = f64('0x3ff4a79fcd36b3e2');
const fresh = () => new WebAssembly.Instance(new WebAssembly.Module(readFileSync(path)), {}).exports;
const water = (o = [0, 0, 0], turn = (r) => r) => [[0, 0, 0], [PIN_X, 0, PIN_Z], [-PIN_X, 0, PIN_Z]]
  .map((r, i) => [...(i ? H : O), ...turn(r).map((x, k) => x + o[k])]);
const h2 = (x = 0, y = 0, z = 0) => [[...H, x, y, z], [...H, x, y, z + 1.4]];
const lay = (X, sides, space) => {
  if (space !== undefined) X.b_basis(space);
  X.t_init();
  sides.forEach((list, s) => list.forEach((n) => {
    if (X.t_atom(s, ...n) < 0) throw new Error(`a nucleus is refused, code ${X.t_why()}`);
  }));
};
const ok = (X, call, ...a) => {
  if (X[call](...a) !== 1) throw new Error(`${call}(${a}) is refused, code ${X.t_why()}`);
};
// the lag by this file's own sum: a nucleus's three squares over twice its mass, hartree
const own = (X, mass) => {
  let sum = 0;
  for (let m = 0; m < X.g_nuclei(); m++) {
    sum = sum + (((X.g_part(m, 0) + X.g_part(m, 1)) + X.g_part(m, 2)) / (2.0 * mass(m)));
  }
  return sum;
};
const count = (charges) => (m) => (charges[m] === 1 ? U : 16.0 * U);
const body = (X) => (X.g_whole(0) + X.g_whole(1)) + X.g_whole(2);

// ---- a time, in a process of its own: seconds of a processor for a bonded pair's lag in aug-cc-pVDZ, the pair and
// each water in the pair's functions
const bond = () => {
  const calls = JSON.parse(readFileSync(join(here, 'pins4l.json'), 'utf8')).calls.limit;
  const sides = [[], []];
  for (const [f, s, z, a, ...r] of calls) if (f === 'p_atom') sides[s].push([z, a, ...r.map(f64)]);
  return sides;
};
if (timed) {
  const X = fresh();
  lay(X, bond(), 1);
  const from = process.cpuUsage();
  for (const [w, o] of [[3, 3], [3, 1], [3, 2]]) ok(X, 'g_lag', w, o);
  const used = process.cpuUsage(from);
  console.log(JSON.stringify((used.user + used.system) / 1e6));
  process.exit(0);
}

let failed;
const want = (cond, msg) => { if (!cond) failed ??= msg; return cond; };
const FIELDS = ['return', 'atoms', 'electrons', 'functions', 'solves', 'refusals', 'why', 'nuclei',
  "the call's solves", 'energy', 'step', 'det', 'lag', 'body x', 'body y', 'body z', 'kinetic', 'stage 4 of the solve', 'stage 0',
  'stage 1', 'stage 2', 'stage 3'];
const record = (X, f, ret) => {
  const solved = ['e_solve', 'g_lag', 'g_body'].includes(f) && ret === 1;
  return [ret ?? 0, X.e_atoms(), X.e_electrons(), X.e_orbitals(), X.e_solves(), X.e_refusals(), X.e_why(),
    X.g_nuclei(), X.g_solves(),
    ...[X.e_energy(), X.g_size(), X.g_det(), X.g_energy(), X.g_whole(0), X.g_whole(1), X.g_whole(2),
      solved ? X.g_kinetic() : 0].map(bits),
    hex(X.b_stage(4)), ...[0, 1, 2, 3].map((k) => hex(X.g_stage(k)))];
};
const PINS = JSON.parse(readFileSync(join(here, 'pins4g.json'), 'utf8'));
let records = 0;

const TESTS = {
  'G1 bits, refusals, regime': () => {
    for (const [name, calls] of Object.entries(PINS.calls)) {
      const X = fresh(), due = PINS.records[name];
      want(due.length === calls.length, `${name}: ${due.length} pins for ${calls.length} calls`);
      for (const [i, [f, ...a]] of calls.entries()) {
        const got = record(X, f, X[f](...a.map((x) => (typeof x === 'string' ? f64(x) : x)))), pin = due[i] ?? [];
        const bad = FIELDS.filter((_, j) => got[j] !== pin[j]);
        const j = FIELDS.indexOf(bad[0]);
        want(!bad.length && pin.length === got.length, `${name}, call ${i}, ${f}: ${bad.length} of ${pin.length} `
          + `fields off, the first ${bad[0]}, ${got[j]} against ${pin[j]}`);
        records++;
      }
    }
    // the codes, and a refused call's places: every nucleus stands by its bits, and no part is written
    const X = fresh(), mem = () => Buffer.from(new Uint8Array(X.memory.buffer, 0x7001000, 960)).toString('hex');
    lay(X, [h2(), []], 0);
    const no = (code, f, ...a) => {
      const [before, part, n] = [mem(), X.g_stage(3), X.e_refusals()];
      const got = X[f](...a);
      want(got === 0 && X.e_why() === code && X.e_refusals() === n + 1,
        `${f}(${a}): ${got}, code ${X.e_why()}, not 0 and ${code}`);
      want(mem() === before && X.g_stage(3) === part, `${f}(${a}), refused, moved a nucleus or a part`);
    };
    no(5, 'g_lag', 2, 2);
    no(5, 'g_lag', 1, 2);
    no(5, 'g_body', 4, 4);
    no(15, 'g_meet');
    lay(X, [[h2()[0]], h2(4)], 0);
    no(11, 'g_lag', 1, 1);
    no(11, 'g_lag', 3, 3);
    no(11, 'g_body', 3, 1);
    ok(X, 'g_lag', 2, 2);
    const stood = mem();
    ok(X, 'g_body', 2, 2);
    want(mem() === stood, 'a move leaves a nucleus off its place');
    // the regime, the limits and the committed bytes
    const text = spawnSync('wasm-tools', ['print', path], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout ?? '';
    want(text.length > 0 && !text.includes('(import'), 'the module has an import, or wasm-tools does not print it');
    const valid = spawnSync('wasm-tools',
      ['validate', '--features=simd,-relaxed-simd,-bulk-memory,-threads,-reference-types', path]);
    want(valid.status === 0, 'the module is not in the regime');
    want(X.memory.buffer.byteLength === 12710 * 65536, `the memory is ${X.memory.buffer.byteLength / 65536} pages`);
    const map = readFileSync(join(here, 'src_s4g/00_memory.wat'), 'utf8');
    const at = (name) => +map.match(new RegExp(`\\(global \\$${name} +i32 \\(i32.const (0x[0-9A-F]+)\\)\\)`))[1];
    const regions = [['COL4L', 628555776], ['G4G', 4096], ['GKEPT4G', 33120], ['GS4G', 609408], ['GX4G', 33120],
      ['GM4G', 1800], ['GT4G', 600]];
    regions.forEach(([name, bytes], i) => {
      const end = at(name) + bytes, next = regions[i + 1] ? at(regions[i + 1][0]) : 12710 * 65536;
      want(end <= next, `$${name} reaches the region behind it`);
    });
    if (path === join(here, 'kernel_s4g.wasm')) {
      for (const sums of ['pins4g.sha256', 'pins4w.sha256']) {
        const sum = spawnSync('sha256sum', ['-c', '--quiet', sums], { cwd: here, encoding: 'utf8' });
        want(sum.status === 0, `${sums}: ${(sum.stdout + sum.stderr).trim().split('\n')[0]}`);
      }
    }
    return `${records} records; codes 5, 11 and 15; a refused move leaves every nucleus where it stood`;
  },
  'G2 one place': () => {
    const X = fresh(), bar = 2 ** -40;
    lay(X, [water()], 2);
    ok(X, 'e_solve');
    X.g_keep();
    ok(X, 'g_meet');
    const n = X.e_orbitals(), one = new Float64Array(X.memory.buffer, 0x79A9880, 38364);
    const row = (i) => 2 * (((i + 1) >> 1) * ((i >> 1) + 1));
    let most = 0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        most = Math.max(most, Math.abs(X.g_over(i, j) - one[i >= j ? row(i) + j : row(j) + i]));
      }
    }
    want(n === 92 && most < bar && Math.abs(X.g_det() - 1) < bar,
      `${n} functions, the overlaps off by ${most}, det less 1 is ${X.g_det() - 1}`);
    const one0 = X.g_det() - 1;
    // two hydrogen pairs far apart, the longer one first and then second: the filled orbitals change places, and
    // the determinant is the product of the two orbitals' overlaps with its sign turned
    const pairs = (a, b) => [[[...H, 0, 0, 0], [...H, 0, 0, a], [...H, 8, 0, 0], [...H, 8, 0, b]]];
    lay(X, pairs(1.4, 1.8), 0);
    ok(X, 'e_solve');
    X.g_keep();
    lay(X, pairs(1.8, 1.4));
    ok(X, 'e_solve');
    ok(X, 'g_meet');
    const det = X.g_det();
    want(det < -0.9 && det > -1, `two orbitals that change places give det ${det}`);
    return `92 functions with f shells: the overlaps are stage 2's within ${most.toExponential(1)}, `
      + `det less 1 is ${one0.toExponential(1)}; the bar 2^-40; two orbitals that change places: det `
      + `${det.toFixed(6)}`;
  },
  'G3 the exact answer': () => {
    const X = fresh(), b = [];
    lay(X, [h2(0.1, -0.2, 0.3)], 1);
    for (const k of [6, 7, 8]) {
      X.g_step(k);
      ok(X, 'g_body', 1, 1);
      b.push(body(X));
    }
    ok(X, 'e_solve');
    const twice = 2 * X.g_kinetic();
    // what is left falls as h^4 and then as h^6: two steps of the same rule take both away
    const [r1, r2] = [((4 * b[1]) - b[0]) / 3, ((4 * b[2]) - b[1]) / 3], end = ((16 * r2) - r1) / 15;
    const off = Math.abs((end - twice) / twice);
    want(off < 2 ** -20, `the axes sum to ${end}, twice the kinetic energy is ${twice}`);
    return `H2 moved whole: the axes sum to ${end.toFixed(9)}, twice the kinetic energy is ${twice.toFixed(9)}, `
      + `off by ${off.toExponential(1)} of it; the bar 2^-20`;
  },
  'G4 the step, G5 the masses, G6 moved and turned': () => {
    const X = fresh(), w = [1, 1], charges = [8, 1, 1];
    lay(X, [water()], 1);
    X.g_step(7);
    ok(X, 'g_lag', ...w);
    const l7 = X.g_energy();
    // G5: the sum by bits, a nucleus of twice the mass, heavy water, and back
    want(X.g_nuclei() === 3 && bits(own(X, count(charges))) === bits(l7), 'the lag is not the sum of its parts');
    const term = ((X.g_part(1, 0) + X.g_part(1, 1)) + X.g_part(1, 2)) / (2.0 * U);
    X.g_one(1, 2 * U);
    want(bits(X.g_energy()) === bits(own(X, (m) => (m === 1 ? 2 * U : count(charges)(m)))),
      'a nucleus of twice the mass is not weighed so');
    want(bits(((X.g_part(1, 0) + X.g_part(1, 1)) + X.g_part(1, 2)) / (2.0 * (2 * U))) === bits(term / 2),
      'twice the mass does not halve the term');
    X.g_one(1, 0);
    X.g_kind(1, 2 * U);
    const heavy = X.g_energy();
    want(bits(heavy) === bits(own(X, (m) => (charges[m] === 1 ? 2 * U : 16.0 * U))), 'a kind is not weighed so');
    X.g_kind(1, 0);
    want(bits(X.g_energy()) === bits(l7), 'the masses do not stand again');
    // G4
    X.g_step(8);
    ok(X, 'g_lag', ...w);
    const l8 = X.g_energy(), step = Math.abs(l8 - l7);
    want(step < 0.005 * l7, `the step halved moves the lag by ${step / l7} of it`);
    // G6: moved whole, and turned whole about an axis that is none of the three
    X.g_step(7);
    lay(X, [water([0.3, -0.2, 0.5])]);
    ok(X, 'g_lag', ...w);
    const moved = Math.abs(X.g_energy() - l7) / l7;
    want(moved < 2 ** -20, `a water moved whole has ${moved} of its lag more or less`);
    const [c, s] = [Math.cos(0.7), Math.sin(0.7)], [c2, s2] = [Math.cos(1.1), Math.sin(1.1)];
    const turn = ([x, y, z]) => {
      const [x1, z1] = [(c * x) - (s * z), (s * x) + (c * z)];
      return [(c2 * x1) - (s2 * y), (s2 * x1) + (c2 * y), z1];
    };
    lay(X, [water([0, 0, 0], turn)]);
    ok(X, 'g_lag', ...w);
    const turned = Math.abs(X.g_energy() - l7);
    want(turned < step, `a water turned whole has ${turned} hartree more or less, the step's own error is ${step}`);
    return `a water in aug-cc-pVDZ: ${(l7 * KJ).toFixed(4)} kJ/mol, ${(heavy * KJ).toFixed(4)} with deuterium; the `
      + `step halved moves it by ${(100 * step / l7).toFixed(2)}%, the bar 0.5%; moved whole by `
      + `${moved.toExponential(1)} of it, the bar 2^-20; turned whole by ${(100 * turned / l7).toFixed(3)}%, the `
      + `bar the step's ${(100 * step / l7).toFixed(2)}%`;
  },
  'G7 the sides': () => {
    const X = fresh(), e = [];
    lay(X, [water(), h2(0, 0, 200)], 0);
    for (const [w, o] of [[1, 1], [2, 2], [3, 3]]) {
      ok(X, 'g_lag', w, o);
      e.push(X.g_energy());
    }
    const off = Math.abs(e[2] - (e[0] + e[1])) / e[0];
    want(X.g_nuclei() === 5 && off < 2 ** -20, `a hydrogen pair 200 bohr off adds ${off} of a water's lag`);
    return `a hydrogen pair 200 bohr off adds ${off.toExponential(1)} of a water's lag; the bar 2^-20`;
  },
  'FG2 the cost': () => {
    const secs = [];
    for (let k = 0; k < 5; k++) {
      const got = spawnSync(process.execPath, [me, '--time', '--module', path], { encoding: 'utf8' });
      secs.push(JSON.parse(got.stdout || 'null'));
    }
    want(secs.every((s) => s !== null), 'a timed process ends without a time');
    const middle = [...secs].sort((a, b) => a - b)[2];
    want(middle < 64, `a pair's lag takes ${middle} s, over 64`);
    return `a bonded pair's lag in aug-cc-pVDZ, 108 solves: ${secs.map((s) => s.toFixed(1)).join(', ')} s, the `
      + `middle ${middle.toFixed(1)}; the bar 64 s`;
  },
};

let green = 0;
const keys = Object.keys(TESTS).filter((k) => !(noCost && k.startsWith('FG2')));
for (const key of keys) {
  failed = undefined;
  let said;
  try { said = TESTS[key](); } catch (e) { failed ??= String(e.message ?? e); }
  if (!failed) green++;
  console.log(`${failed ? 'RED  ' : 'green'} ${key}: ${failed ?? said}`);
}
console.log(`S4g kernel gates: ${green}/${keys.length} (${records} records)${noCost ? ', the cost not read' : ''}`);
process.exit(green === keys.length ? 0 : 1);
