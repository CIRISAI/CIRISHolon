// The gate of the joined law (briefs/JOINED.md, part 5): J0, J1, J2, J4 and J5.
// usage: node gate5j.mjs [kernel_s5j.wasm] [--no-cost] [--no-older] [--src dir]
//   the module is the first argument that is no flag
//   --no-cost leaves the times of FJ1 unread; --no-older leaves out J1's run of gate5z.mjs
//   J0 bits and refusals   the pins' records and the bytes that the fits write; the force as the slope of the energy;
//                          code 9; the regime
//   J1 law 4 back          S5z's scripts and S5z's maps in the new head, against S5z's own records
//   J2 the molecule, far   the charges' dipole against the solve's, and the pairs at 18 bohr
//   J4 no hole             4,000 pairs at 2.2 angstrom and 12 descents
//   J5 the reach           the push of the charges on a liquid and on an ice against a whole sum, the clouds' own
//                          energy, the sheets' push and the pull between two even slabs
// J3 is the walk's own: grow5j.mjs --round reads it.
// The whole sum, the clouds, the far pull and the sheets are written here in this file's own lines, and no number of
// the module's stands in them but its maps' head and its unit. A script that traps is read no further.
import { existsSync, readFileSync } from 'node:fs';
import { execFile, spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './grow5j.mjs';
import * as G5 from './grow5y.mjs';
import * as L from './law5l.mjs';
import * as M from './map5j.mjs';
import * as S from './scripts5j.mjs';
import * as T from './step_time5j.mjs';
import * as Z from './scripts5z.mjs';
import * as GZ from './grow5z.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const si = args.indexOf('--src'), named = args.find((a, i) => !a.startsWith('--') && (si < 0 || i !== si + 1));
const wasmPath = resolve(named ?? join(here, 'kernel_s5j.wasm'));
const COST = !args.includes('--no-cost'), OLDER = !args.includes('--no-older');
const NAMES = { J0: 'bits and refusals', J1: 'law 4 back', J2: 'the molecule, and far', J4: 'no hole',
  J5: 'the reach' };
const GATES = Object.keys(NAMES), fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
// a trap in the module is the test's red, and the tests after it still run
const test = (g, body) => { try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); } };
const sci = (x, n = 1) => x.toExponential(n), sum = (v) => v.reduce((a, b) => a + b, 0.0);
const most = (v) => v.reduce((a, b) => Math.max(a, Math.abs(b)), 0.0);
for (const p of [wasmPath, join(here, 'pins5j.json')]) {
  if (!existsSync(p)) { console.log(`gate5j: ${p} is absent`); process.exit(1); }
}
const mod = new WebAssembly.Module(readFileSync(wasmPath)), { pins } = S;
const words = (m, at, n) => Array.from({ length: n }, (_, i) => m.d.getFloat64(at + (8 * i), true));
const older = OLDER ? new Promise((done) => {
  const all = [join(here, 'gate5z.mjs'), wasmPath, '--no-cost', '--no-older'];
  execFile(process.execPath, all, { encoding: 'utf8', maxBuffer: 1 << 26 }, (e, out) => done(out));
}) : null;

// ---- the module's state -------------------------------------------------------------------------------------------
// law 5 on the module's own maps
let one = null;
const five = () => (one ??= G.start(mod, 5));
// law 5 with a seat and a far pull: on the module's own maps where they hold both, and else on the pins' wide ones
let wide = null;
function wideOne() {
  if (wide) return wide;
  const { seat, c6 } = S.headOf(five());
  if (seat !== 0.0 && c6 !== 0.0) return (wide = five());
  const m = G.opened(mod);
  for (const [w, name] of [['pairs', 'wide_pairs'], ['thirds', 'wide_triples']]) {
    m.u8.set(Buffer.from(pins[name], 'hex'), S.baseOf(w));
  }
  return (wide = G.lay(G.fitted(m), 5));
}
// a twin that holds the same bytes, and one step's pass at the places that stand
let mate = null;
function twin(m) {
  if (!mate) mate = S.fresh(mod);
  mate.u8.set(m.u8);
  return mate;
}
function passAt(m) {
  const { dt } = L.bankRecord(m.d, m.X.l_now());
  L.need(m.X.o_beat(dt, 1, 1) === 0, `o_beat refused, code ${m.X.o_why()}`);
  return m;
}
// the field with its size p0 at 0.0, so that the pass has none of it
const fieldless = (m) => m.d.setFloat64(S.TERM5 + 16, 0.0, true);
const readOf = (m) => ({ e: m.X.m_e_pot(), f: words(m, S.F5, 9 * m.X.m_n()), r: words(m, S.R5, 9 * m.X.m_n()) });

// ---- J0: the pins -------------------------------------------------------------------------------------------------
let records = 0;
want('J0', S.NAMES.join() === Object.keys(pins.scripts).join() && pins.fields.join() === S.FIELDS.join(),
  'the pins name other scripts or fields');
test('J0', () => {
  for (const [n, v] of Object.entries(S.hashes(mod))) {
    want('J0', BigInt.asUintN(64, BigInt(pins.hashes[n])) === BigInt.asUintN(64, BigInt(v)),
      `the hash ${n} is ${L.hex64(v)}, the pins' ${pins.hashes[n]}`);
  }
});
for (const nm of S.NAMES) test('J0', () => {
  const got = S.run(mod, nm, pins.hashes), apart = S.apart(nm, got.recs);
  want('J0', apart === null, apart);
  records += got.recs.length;
});
test('J0', () => {
  const m = five(), theirs = Buffer.from(pins.record5, 'hex'), at = S.REC(5);
  const i = theirs.findIndex((x, o) => x !== m.u8[at + o]);
  want('J0', i < 0, `record 5's byte ${i} is ${m.u8[at + i]}, the pins' ${theirs[i]}`);
  read('J0', `${records} records, and record 5 as the two fits write it`);
});
// the force as the slope of the energy: five waters near each other, each coordinate moved a little
test('J0', () => {
  const m = wideOne(), { x, z } = G.shapeOf(S.headOf(m)), { L: A } = G.unitsOf(m), s = { x: x * A, z: z * A };
  const draw = G5.draws(5), at = [], H = 2 ** -9;
  while (at.length < 5) {
    const o = draw.unit(3).map((v) => v * 4.2 * Math.cbrt(draw.u())), w = G5.pairOf(s, draw.unit(4), o).slice(9);
    if (at.every((v) => Math.hypot(...[0, 1, 2].map((c) => v[c] - w[c])) > 2.7)) at.push(w);
  }
  // the init sets each water to the law's own shape, so that the places are moved after it
  GZ.layWaters(m, at);
  const f = readOf(passAt(m)).f, top = most(f);
  let worst = 0.0;
  for (let q = 0; q < 45; q += 2) {
    const o = S.R5 + (8 * q), was = m.d.getFloat64(o, true);
    const moved = (k) => {
      m.d.setFloat64(o, was + (k * H), true);
      const e = passAt(m).X.m_e_pot();
      m.d.setFloat64(o, was, true);
      return e;
    };
    // the slope from eight places about the point, whose miss is of the eighth power of the step
    const g = ((0.8 * (moved(1) - moved(-1))) - (0.2 * (moved(2) - moved(-2))) + ((4 / 105) * (moved(3) - moved(-3)))
      - ((1 / 280) * (moved(4) - moved(-4)))) / H;
    worst = Math.max(worst, Math.abs(f[q] + g));
  }
  want('J0', worst <= 1e-9 * top, `a force under law 5 is ${worst} kJ/mol a angstrom off its energy's slope, the `
    + `largest ${top}`);
  read('J0', `five waters under law 5: 23 forces are the energy's slope within ${sci(worst / top)} of the largest, `
    + `${top.toFixed(0)} kJ/mol an angstrom`);
});
// code 9: a map whose head is not the other's
test('J0', () => {
  const m = G.opened(mod), n = S.rowsLaid(m, 'thirds');
  for (const [name, o] of S.HEAD) {
    const at = S.baseOf('thirds') + o, was = m.d.getFloat64(at, true);
    m.d.setFloat64(at, was + 0.25, true);
    const ret = m.X.z_fit(n, S.mapHash(m, 'thirds', n)), why = m.X.z_why();
    want('J0', ret === -1 && why === 9, `z_fit of a map whose ${name} is not the pairs' returns ${ret}, code ${why}`);
    m.d.setFloat64(at, was, true);
  }
  read('J0', `code 9 for each of the head's ${S.HEAD.length} words`);
});
// the regime
test('J0', () => {
  want('J0', WebAssembly.Module.imports(mod).length === 0, 'the module imports');
  const { memory } = S.fresh(mod).X, pages = memory.buffer.byteLength / 65536;
  let grew = true;
  try { memory.grow(1); } catch { grew = false; }
  want('J0', pages === S.PAGES && !grew, `the memory holds ${pages} pages, the map ${S.PAGES}`
    + `${grew ? ', and it grows' : ''}`);
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want('J0', v.status === 0, `wasm-tools validate: ${String(v.stderr || v.error).trim().slice(0, 200)}`);
  const got = WebAssembly.Module.exports(mod).map((e) => e.name);
  const was = WebAssembly.Module.exports(new WebAssembly.Module(readFileSync(join(here, 'kernel_s5o.wasm'))));
  const lost = was.map((e) => e.name).filter((n) => !got.includes(n));
  want('J0', !lost.length && got.includes('j_own'), `the exports: S5o's ${lost} absent, or j_own`);
  read('J0', `${got.length} exports, S5o's and ${got.length - was.length} more, ${pages} pages, no import`);
});

// The cloud stands in three texts: a pair in two lanes, a site pair, and an atom with two hydrogens. The first runs
// where each of the slots O-O, O-H and H-H has its row of kind 5. With the O-H row aside two hydrogens go by the
// second, and with the H-H row aside too by the third. The field is one and the same.
test('J0', () => {
  const m = wideOne(), stood = m.u8.slice();
  GZ.column(m, 5, ...G.MELT);
  const laid = m.u8.slice();
  const fieldBy = (aside) => {
    const [all, none] = [false, true].map((off) => {
      m.u8.set(laid);
      for (const row of aside) {   // a row of the slot O-O with no size
        const at = S.TERM5 + (64 * row);
        [4, 8].forEach((o) => m.d.setInt32(at + o, 0, true));
        m.d.setFloat64(at + 16, 0.0, true);
      }
      if (off) fieldless(m);
      return readOf(passAt(m)).f;
    });
    return all.map((x, i) => x - none[i]);
  };
  const lanes = fieldBy([]), top = most(lanes);
  const off = [[5], [5, 6]].map((aside) => most(fieldBy(aside).map((x, i) => x - lanes[i])) / top);
  m.u8.set(stood);
  want('J0', Math.max(...off) <= 1e-11, `the field by site pairs is ${off[0]} of its largest push off the lanes', by `
    + `an atom and two hydrogens ${off[1]}`);
  read('J0', `the cloud's three texts give one field within ${sci(Math.max(...off))} of its largest push`);
});

// ---- J1: law 4 back -----------------------------------------------------------------------------------------------
test('J1', () => {
  const map = S.olderMaps(), head = Object.fromEntries(Object.keys(Z.pins.hashes)
    .map((n) => [n, pins.hashes[n] ?? Z.pins.hashes[n]]));
  let count = 0;
  for (const nm of pins.back.scripts) {
    const got = Z.run(mod, nm, head, { start: (m) => S.layMaps(m, map) });
    count += got.recs.length;
    want('J1', got.recs.length === Z.pins.scripts[nm].length, `${nm} leaves ${got.recs.length} records`);
    got.recs.forEach((r, i) => {
      const p = Z.pins.scripts[nm][i], j = Array.from({ length: Math.max(r.length, p.length) })
        .findIndex((_, q) => String(r[q]) !== String(p[q]));
      want('J1', j < 0, `${nm} call ${i + 1}, ${got.calls[i]}: ${r.length === 1 ? r[0]
        : `${Z.FIELDS[j]} ${r[j]} against ${p[j]}`}`);
    });
  }
  records += count;
  read('J1', `${count} records of S5z's ${pins.back.scripts.join(', ')} are S5z's own, by bits`);
});

// ---- the charges of the head, the clouds and the whole sum --------------------------------------------------------
// what is left of 1 past the error's function of x, by the series whose terms are all positive
function rest(x) {
  let t = x, s = x;
  for (let k = 1; t > 1e-17 * s; k++) { t *= (2.0 * x * x) / ((2 * k) + 1); s += t; }
  return 1.0 - ((2.0 / Math.sqrt(Math.PI)) * Math.exp(-x * x) * s);
}
// The pushes along z of three charges a molecule in a column that repeats across and stands alone along z: near pairs
// with a Gaussian's share, waves for the rest, and an empty height past the column. A molecule has no charge, so the
// whole column's pull on itself through the ends of the tall box has no push. Charges in e, lengths in angstrom,
// pushes in e^2 an angstrom^2.
const RATE = 0.36, REACH = 3.6 / RATE, WAVES = 7.2 * RATE, GAP = 45.0;
function wholePush(at, Q, side) {
  const N = 3 * at.length, R = Float64Array.from(at.flat()), fz = new Float64Array(at.length);
  const near = (x) => x - (side * Math.round(x / side)), c = (2.0 * RATE) / Math.sqrt(Math.PI);
  for (let i = 0; i < N; i++) for (let j = 3 * (Math.floor(i / 3) + 1); j < N; j++) {
    const z = R[(3 * i) + 2] - R[(3 * j) + 2];
    if (Math.abs(z) >= REACH) continue;
    const x = near(R[3 * i] - R[3 * j]), y = near(R[(3 * i) + 1] - R[(3 * j) + 1]), r2 = (x * x) + (y * y) + (z * z);
    if (r2 >= REACH * REACH) continue;
    const r = Math.sqrt(r2), part = (rest(RATE * r) / r) + (c * Math.exp(-RATE * RATE * r2));
    const k = (Q[i % 3] * Q[j % 3] * part) / r2;
    fz[(i / 3) | 0] += k * z; fz[(j / 3) | 0] -= k * z;
  }
  // the waves: half of them, for a wave and the one against it give the same
  const z = Float64Array.from({ length: N }, (_, i) => R[(3 * i) + 2]);
  const tall = (Math.max(...z) - Math.min(...z)) + GAP, g = (2.0 * Math.PI) / side, gz = (2.0 * Math.PI) / tall;
  const V = side * side * tall, last = Math.floor(WAVES / g), re = new Float64Array(N), im = new Float64Array(N);
  const cz = z.map((v) => Math.cos(gz * v)), sz = z.map((v) => Math.sin(gz * v));
  for (let a = 0; a <= last; a++) for (let b = a ? -last : 0; b <= last; b++) {
    const flat = g * g * ((a * a) + (b * b));
    if (flat > WAVES * WAVES) continue;
    const top = Math.floor(Math.sqrt((WAVES * WAVES) - flat) / gz), from = a || b ? -top : 1;
    for (let i = 0; i < N; i++) {
      const t = (g * ((a * R[3 * i]) + (b * R[(3 * i) + 1]))) + (from * gz * z[i]);
      re[i] = Math.cos(t); im[i] = Math.sin(t);
    }
    for (let k = from; k <= top; k++) {
      let C = 0.0, D = 0.0;
      for (let i = 0; i < N; i++) { C += Q[i % 3] * re[i]; D += Q[i % 3] * im[i]; }
      const kz = k * gz, k2 = flat + (kz * kz);
      const w = ((8.0 * Math.PI) / V) * (Math.exp(-k2 / (4.0 * RATE * RATE)) / k2);
      for (let i = 0; i < N; i++) {
        fz[(i / 3) | 0] += w * kz * Q[i % 3] * ((im[i] * C) - (re[i] * D));
        const t = (re[i] * cz[i]) - (im[i] * sz[i]);
        im[i] = (re[i] * sz[i]) + (im[i] * cz[i]); re[i] = t;
      }
    }
  }
  return fz;
}
// the same pushes where each charge wears a cloud of the opposite one that ends at C (B5)
function cloudPush(at, Q, side, C) {
  const N = 3 * at.length, R = Float64Array.from(at.flat()), fz = new Float64Array(at.length);
  const near = (x) => x - (side * Math.round(x / side));
  for (let i = 0; i < N; i++) for (let j = 3 * (Math.floor(i / 3) + 1); j < N; j++) {
    const z = R[(3 * i) + 2] - R[(3 * j) + 2];
    if (Math.abs(z) >= C) continue;
    const x = near(R[3 * i] - R[3 * j]), y = near(R[(3 * i) + 1] - R[(3 * j) + 1]), r2 = (x * x) + (y * y) + (z * z);
    if (r2 >= C * C) continue;
    const u = r2 / (C * C), left = ((35.0 - (42.0 * u)) + (15.0 * u * u)) / (8.0 * (C ** 3));
    const k = Q[i % 3] * Q[j % 3] * ((1.0 / (r2 * Math.sqrt(r2))) - left);
    fz[(i / 3) | 0] += k * z; fz[(j / 3) | 0] -= k * z;
  }
  return fz;
}
// the push across a column, its mean over the planes of the middle half, from the molecules' own pushes
function acrossOf(fz, z, side) {
  const h = Float64Array.from(z).sort(), lo = h[h.length >> 2], hi = h[(3 * h.length) >> 2];
  return sum(Array.from(fz, (f, i) => f * Math.min(1.0, Math.max(0.0, (z[i] - lo) / (hi - lo))))) / (side * side);
}
const MPA = 1660.53906717;   // a kJ/mol an angstrom^3
const chargesOf = ({ q }) => [-2.0 * q, q, q];
// each molecule's nine coordinates with its oxygen's in the place of its seat's
function seated({ arm, cos, seat }, r) {
  const w = seat / (2.0 * arm * cos);
  return Array.from({ length: r.length / 9 }, (_, i) => Array.from({ length: 9 }, (_x, c) => {
    const v = r[(9 * i) + c];
    return c > 2 ? v : ((1.0 - (2.0 * w)) * v) + (w * (r[(9 * i) + 3 + c] + r[(9 * i) + 6 + c]));
  }));
}
const netUp = (f) => Array.from({ length: f.length / 9 }, (_, i) => f[(9 * i) + 2] + f[(9 * i) + 5] + f[(9 * i) + 8]);

// ---- J2: the molecule, and far ------------------------------------------------------------------------------------
test('J2', () => {
  const file = join(here, 'map5j.json'), m = five(), head = S.headOf(m), { E } = G.unitsOf(m);
  L.need(existsSync(file), 'map5j.json is absent: map5j.mjs writes the solved molecule and the pairs at 18 bohr');
  const map = S.readMaps(file);
  want('J2', JSON.stringify(map.head) === JSON.stringify(head) && map.pairs.length === S.rowsLaid(m, 'pairs')
    && map.thirds.length === S.rowsLaid(m, 'thirds'), 'the module\'s maps are not map5j.json\'s');
  L.need(map.molecule, 'map5j.json holds no solved molecule');
  // the charges and the solved dipole, e bohr
  const own = 2.0 * head.q * ((head.arm * head.cos) - head.seat), off = Math.abs((own / map.molecule.dipole) - 1.0);
  want('J2', off <= 1e-12, `the charges give a dipole of ${own} e bohr, the solve ${map.molecule.dipole}`);
  const far = S.rowsOf(m, 'pairs').filter((p) => p.k === S.AFAR), distance = (c) => Math.hypot(...[0, 1, 2]
    .map((x) => c[x] - c[9 + x]));
  const law = (c) => M.fieldOf(head, c) - (head.c6 / (distance(c) ** 6));
  const miss = far.map((p) => (law(p.c) - S.wholeOf('pairs', p)) * E);
  const root = Math.sqrt(sum(miss.map((x) => x * x)) / miss.length);
  want('J2', far.length >= 40 && root <= 0.01, `${far.length} pairs at 18 bohr stand ${root} kJ/mol rms off the `
    + 'charges and the pull');
  read('J2', `the charges give the solve's ${(own * 2.541746473).toFixed(3)} D; ${far.length} pairs at 18 bohr stand `
    + `within ${root.toFixed(4)} kJ/mol rms of the charges and the far pull, the largest miss `
    + `${most(miss).toFixed(4)}; `
    + 'the bar is 0.01');
});

// ---- J4: no hole --------------------------------------------------------------------------------------------------
test('J4', () => {
  const m = five(), { E, L: A } = G.unitsOf(m), s = G.shapeOf(S.headOf(m)), draw = G5.draws(6);
  const energies = (list) => G.pairsBy(m, list.map((c) => ({ k: 0, c }))).map((e) => e * E);
  const near = energies(Array.from({ length: 4000 }, () => G5.placed(draw, s, 2.2 / A))).sort((a, b) => a - b);
  want('J4', near[0] > 0.0 && near.every(Number.isFinite), 'of 4,000 pairs at 2.2 angstrom the least reads '
    + `${near[0]} kJ/mol`);
  // a descent over the second molecule's place and its turn: a step that lowers the energy is taken, and the step is
  // halved where none does
  const place = (v) => G5.pairOf(s, v.slice(3), v.slice(0, 3)), of = (v) => energies([place(v)])[0];
  const ends = Array.from({ length: 12 }, () => {
    let v, e = Infinity;
    for (let k = 0; !(e <= 30.0); k++) {
      L.need(k < 1000, 'no pair of 1,000 drawn stands under 30 kJ/mol');
      const r = (2.3 + (1.5 * draw.u())) / A;
      v = [...draw.unit(3).map((x) => x * r), ...draw.unit(4)];
      e = of(v);
    }
    for (let h = 0.32, k = 0; h > 1e-4 && k < 5000; k++) {
      let lower = false;
      for (let i = 0; i < 14; i++) {
        const w = v.slice(), q = i >> 1;
        w[q] += (i & 1 ? -h : h) * (q < 3 ? 1.0 : 0.5);
        const turn = Math.hypot(...w.slice(3)), t = [...w.slice(0, 3), ...w.slice(3).map((x) => x / turn)], f = of(t);
        if (f < e - 1e-9) { v = t; e = f; lower = true; }
      }
      if (!lower) h /= 2.0;
    }
    return { e, r: Math.hypot(...v.slice(0, 3)) * A };
  }), low = ends.reduce((a, b) => (b.e < a.e ? b : a));
  const others = ends.filter((x) => x.e - low.e > 0.05 || Math.abs(x.r - low.r) > 0.02);
  want('J4', !others.length, `${others.length} of 12 descents end elsewhere than ${low.e} kJ/mol at ${low.r} `
    + `angstrom: ${others[0]?.e} at ${others[0]?.r}`);
  read('J4', `the least of 4,000 pairs at 2.2 angstrom is ${near[0].toFixed(1)} kJ/mol, their median `
    + `${near[2000].toFixed(0)}; 12 descents end at ${low.e.toFixed(2)} kJ/mol, no cut on the field, the oxygens `
    + `${low.r.toFixed(3)} angstrom apart`);
});

// ---- J5: the reach ------------------------------------------------------------------------------------------------
// The charges' part of a pass is the pass less the same pass with the field's size at 0.0. It is this file's own sum
// of the clouds, a molecule at a time, and what it gives across a column is the whole sum's within the bar.
const columns = [];
test('J5', () => {
  const m = wideOne(), head = S.headOf(m), { E, L: A } = G.unitsOf(m), dt = L.bankRecord(m.d, 5).dt;
  const told = [], far = [], FRAMES = 4;
  let worst = 0.0;
  const steps = (kelvin, ps) => { m.X.m_set_bath(1, kelvin, 0.05); m.X.m_advance(Math.round(ps / dt)); };
  const melt = () => { GZ.column(m, 5, ...G.MELT); steps(500.0, 1.0); steps(300.0, 1.5); };
  const freeze = () => { GZ.column(m, 5, G.ICE_SIDE, G.rise(G.ICE_SIDE)); steps(60.0, 0.2); };
  for (const [name, walk, kelvin, apart] of [['a liquid', melt, 300.0, 0.5], ['an ice', freeze, 60.0, 0.1]]) {
    walk();
    const off = [], sums = [];
    for (let k = 0; k < FRAMES; k++) {
      if (k) steps(kelvin, apart);
      passAt(m);
      const all = readOf(m), side = m.X.m_side(), t = twin(m);
      fieldless(t);
      passAt(t);
      const none = readOf(t), field = netUp(all.f.map((x, i) => x - none.f[i])), at = seated(head, all.r);
      const cloud = cloudPush(at, chargesOf(head), side, 14.0 * A).map((v) => v * E * A);
      const miss = most(field.map((v, i) => v - cloud[i])), top = most(field);
      want('J5', miss <= 1e-9 * top, `across ${name} the charges' push on a molecule is ${miss} kJ/mol an angstrom `
        + `off the clouds' own, the largest ${top}`);
      worst = Math.max(worst, miss / top);
      const z = at.map((w) => w[2]), fz = wholePush(at, chargesOf(head), side);
      sums.push(acrossOf(fz, z, side) * E * A * MPA);
      off.push((acrossOf(field, z, side) * MPA) - sums.at(-1));
    }
    const mean = sum(off) / FRAMES;
    told.push(`${mean.toFixed(1)} MPa off the whole sum's ${(sum(sums) / FRAMES).toFixed(0)} across ${name}, the `
      + `frames ${off.map((x) => x.toFixed(1)).join(', ')}`);
    if (Math.abs(mean) >= 6.0) far.push(told.at(-1));
    columns.push(m.u8.slice());
  }
  want('J5', !far.length, `the bar is 6: the charges' push is ${far.join('; ')}`);
  read('J5', `600 molecules, the charges' push ${told.join('; ')}; the bar is 6; a molecule's is `
    + `this file's own sum of the clouds within ${sci(worst)} of the largest`);
});
// what a molecule's three charges hold with their own clouds, kJ/mol
test('J5', () => {
  const m = wideOne(), { q, arm, sin, cos, seat } = S.headOf(m), { E } = G.unitsOf(m), C = 14.0;
  const g = (r) => {
    const u = (r / C) ** 2;
    return (((35.0 - (35.0 * u)) + (21.0 * u * u)) - (5.0 * u * u * u)) / (16.0 * C);
  };
  const [near, far] = [Math.hypot(arm * sin, (arm * cos) - seat), 2.0 * arm * sin];
  const mine = -E * q * q * (((3.0 * g(0.0)) - (4.0 * g(near))) + g(far)), got = m.X.j_own();
  want('J5', Math.abs(got - mine) <= 1e-12 * Math.abs(mine), `j_own gives ${got} kJ/mol a molecule, this file `
    + `${mine}`);
  read('J5', `a molecule's clouds hold ${got.toFixed(3)} kJ/mol, this file's within ${sci(Math.abs(got - mine))}`);
});

// The far pull of a pair of oxygens, and the energy a square angstrom of an even sheet of what its switch leaves out,
// in this file's own lines: kJ/mol and angstrom.
const smooth = (t) => t * t * t * ((10.0 - (15.0 * t)) + (6.0 * t * t));
function farPull(p, [r1, r0]) {
  const v1 = 1.0 / (r1 * r1), v0 = 1.0 / (r0 * r0);
  return (r2) => {   // the push along the pair over its distance
    const v = 1.0 / r2;
    if (v <= v0) return 0.0;
    if (v >= v1) return -6.0 * p * (v ** 4);
    const t = (v1 - v) / (v1 - v0), s = smooth(t), ds = (30.0 * t * t * (1.0 - t) * (1.0 - t)) / (v0 - v1);
    return -2.0 * v * v * ((3.0 * p * v * v * (1.0 - s)) - (p * v * v * v * ds));
  };
}
// the energy of every sheet with every oxygen, each sheet even: (pi / A) times the sum over each two heights, a
// height with itself too, of -(p / 2) times the integral of v S over v from 0 to one over their distance's square
function evenSheets(z, area, p, [r1, r0]) {
  const v1 = 1.0 / (r1 * r1), v0 = 1.0 / (r0 * r0), under = (v) => {
    if (v <= v0) return 0.5 * v * v;
    const n = 40, h = (Math.min(v, v1) - v0) / n;
    const parts = Array.from({ length: n + 1 }, (_, i) => {
      const x = v0 + (i * h);
      return x * smooth(Math.min(1.0, (v1 - x) / (v1 - v0))) * (i % n ? (i % 2 ? 4.0 : 2.0) : 1.0);
    });
    return (0.5 * v0 * v0) + ((h / 3.0) * sum(parts));
  };
  const all = under(v1);
  let s = 0.0;
  for (const a of z) for (const b of z) s += Math.abs(a - b) <= r1 ? all : under(1.0 / ((a - b) ** 2));
  return -((Math.PI * p) / (2.0 * area)) * s;
}
// the sheets' own part: the twin has no far pull, and this file's pairs are taken from the difference
function sheets(m, head) {
  const { E, L: A } = G.unitsOf(m), n = m.X.m_n(), side = m.X.m_side(), t = twin(m);
  t.d.setInt32(S.FAR_ROW, 0, true);   // no row of kind 9, and no sheet
  passAt(t);
  const [a, b] = [readOf(m), readOf(t)], pull = farPull(head.c6 * E * (A ** 6), [12.0 * A, 14.0 * A]);
  const up = new Float64Array(n), near = (x) => x - (side * Math.round(x / side)), most2 = (14.0 * A) ** 2;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const z = a.r[(9 * i) + 2] - a.r[(9 * j) + 2];
    if (z * z >= most2) continue;
    const r2 = (near(a.r[9 * i] - a.r[9 * j]) ** 2) + (near(a.r[(9 * i) + 1] - a.r[(9 * j) + 1]) ** 2) + (z * z);
    if (r2 < most2) { const f = pull(r2) * z; up[i] += f; up[j] -= f; }
  }
  return { up: Array.from(up, (x, i) => (a.f[(9 * i) + 2] - b.f[(9 * i) + 2]) - x), e: m.X.j_sheet(), side, n, a };
}
test('J5', () => {
  const m = wideOne(), head = S.headOf(m), { E, L: A } = G.unitsOf(m);
  L.need(head.c6 !== 0.0, 'the module\'s maps hold no far pull, and its sheets are not read');
  L.need(columns.length, 'no column stands');
  m.u8.set(columns[0]);
  const { up, e, n, a, side } = sheets(passAt(m), head), H = 2 ** -4, top = most(up);
  const heights = Array.from({ length: n }, (_, i) => a.r[(9 * i) + 2]), p = head.c6 * E * (A ** 6);
  const mine = evenSheets(heights, side * side, p, [12.0 * A, 14.0 * A]), off = Math.abs((e / mine) - 1.0);
  want('J5', off <= 0.01, `the sheets hold ${e} kJ/mol, this file's own even ones ${mine}`);
  let worst = 0.0;
  for (let k = 0; k < 24; k++) {
    // the whole water moves, so that its bonds stay: the sheets see its oxygen alone
    // a step stays inside one step of the sheets' grid, where the energy is a polynomial
    const cell = (q) => {
      const x = m.d.getFloat64(S.R5 + (72 * q) + 16, true) * 4.0;
      return Math.abs(x - Math.round(x));
    };
    let i = (97 * k) % n;
    while (cell(i) > 0.3) i = (i + 1) % n;
    const ats = [2, 5, 8].map((c) => S.R5 + (8 * ((9 * i) + c)));
    const was = ats.map((at) => m.d.getFloat64(at, true)), away = (s) => {
      ats.forEach((at, q) => m.d.setFloat64(at, was[q] + (s * H), true));
      return passAt(m).X.j_sheet();
    };
    const g = ((8.0 * (away(0.25) - away(-0.25))) - (away(0.5) - away(-0.5))) / (3.0 * H);
    ats.forEach((at, q) => m.d.setFloat64(at, was[q], true));
    worst = Math.max(worst, Math.abs(up[i] + g));
  }
  want('J5', worst <= 1e-9 * Math.max(1.0, top), `a push of the sheets is ${worst} kJ/mol a angstrom off their `
    + `energy's slope, the largest ${top}`);
  read('J5', `the sheets hold ${(e / n).toFixed(3)} kJ/mol a molecule of a liquid, within ${sci(off)} of this file's `
    + `own even ones, and 24 of their pushes, up to `
    + `${top.toFixed(3)} kJ/mol an angstrom, are its slope within ${sci(worst)}`);
  // two even slabs: the oxygens of each half stand at even heights, and no two halves meet inside the pairs' reach
  const THICK = 12.0, APART = 8.0, half = n / 2, order = Array.from({ length: half }, (_, i) => (i * 137) % half);
  m.u8.set(columns[1]);
  const wide = m.X.m_side();
  for (let i = 0; i < n; i++) {
    const z = (((order[i % half] + 0.5) / half) * THICK) + (i < half ? 0.0 : THICK + APART), at = S.R5 + (72 * i);
    const by = z - m.d.getFloat64(at + 16, true);
    for (const c of [16, 40, 64]) m.d.setFloat64(at + c, m.d.getFloat64(at + c, true) + by, true);
  }
  passAt(m);
  const slab = sheets(m, head), pull = sum(slab.up.slice(half)), rho = half / (wide * wide * THICK);
  const over = (d) => 1.0 / (d ** 3);
  const even = -((Math.PI * p * rho * rho) / 6.0) * wide * wide * ((over(APART) - (2.0 * over(APART + THICK)))
    + over(APART + (2.0 * THICK)));
  want('J5', Math.abs((pull / even) - 1.0) <= 0.01, `two even slabs pull each other by ${pull} kJ/mol an angstrom, `
    + `the integral by ${even}`);
  read('J5', `two even slabs of ${half} molecules, ${THICK} angstrom thick and ${APART} apart, pull each other by `
    + `${(pull / even).toFixed(4)} of the integral's ${Math.abs(even).toFixed(2)} kJ/mol an angstrom`);
});

// ---- J1's older gate, and FJ1's time ------------------------------------------------------------------------------
if (older) {
  const out = await older, line = (w) => [...out.matchAll(new RegExp(`^(Z\\d+) [^:]*: ${w}`, 'gm'))].map((x) => x[1]);
  // the third water's gate reads the maps, the fork and the memory of its own module
  read('J1', `gate5z.mjs on this module: green ${line('PASS').join(', ') || 'none'}, red ${line('FAIL').join(', ')
    || 'none'}, for its texts and its maps are S5z's`);
} else read('J1', 'gate5z.mjs not run (--no-older)');
let cost = 'not read (--no-cost)';
if (COST) test('J0', () => {
  const c = T.costs(wasmPath);
  want('J0', c.law5_over_law4 <= 1.5, `FJ1: the step under law 5 is ${c.law5_over_law4} of law 4's`);
  read('J0', `law 5 over law 4 ${c.law5_over_law4.toFixed(2)}, the bar 1.5`);
  cost = T.costLine(c);
}); else read('J0', 'the times not read (--no-cost)');

for (const g of GATES) {
  // a red test's own readings stand after its miss
  const all = (reads[g] ?? []).join('; ');
  console.log(`${g} ${NAMES[g]}: ${g in fails ? `FAIL (${fails[g]}${all && `; read: ${all}`})` : `PASS (${all})`}`);
}
const green = GATES.filter((g) => !(g in fails)).length, seconds = ((performance.now() - t0) / 1000).toFixed(0);
console.log(`the gate took ${seconds} s`);
console.log(`S5j kernel gates: ${green}/${GATES.length} (${records} records)`);
console.log(`cost: ${cost}`);
process.exit(green === GATES.length ? 0 : 1);
