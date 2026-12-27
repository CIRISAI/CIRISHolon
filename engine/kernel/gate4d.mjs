// The gate of what the arms answer (briefs/ARMS.md, part 5, V1 to V5).
// usage: node gate4d.mjs [kernel_s4d.wasm] [--no-cost] [--no-older] [--small]
//   --no-cost leaves out the times. --no-older leaves out the calls of S4b's own pins, its script "small". --small
//   leaves both out, and V4 and the lines of the runs: the planted faults' runs.
// V1 holds the module to the referee's pins (PINS4D_SHAPE.md), to the words on a refused call, and to the regime. V2
// reads springs, Morse's curve and one water against this file's own arithmetic. V3 to V5 are the brief's. A solve
// is the module's own, in STO-3G, where a pair takes 0.02 s; V5 reads the kept lines of the runs (run4d.mjs) too. A
// trap is its test's red, and the rest still run. wasm-tools stands on the path.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import * as S from './scripts4d.mjs';
import { kept } from './run4d.mjs';
import { FLAT, H, KJ, O, bits, f64, here, moved, rms, solved, upTo, used, with1 } from './scripts4d.mjs';

const args = process.argv.slice(2), small = args.includes('--small');
const noCost = small || args.includes('--no-cost'), noOlder = small || args.includes('--no-older');
const wasmPath = args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s4d.wasm');
const fresh = () => S.load(wasmPath);
const sum = (list, f) => list.reduce((s, v, i) => s + f(v, i), 0), sci = (x) => x.toExponential(1);
const most = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - (b ? b[i] : 0))));
let failed, records = 0, green = 0, tests = 0;
const want = (ok, msg) => { if (!ok) failed ??= msg; return ok; };
const test = (name, f) => {
  let said = '';
  failed = undefined;
  tests++;
  try { said = f(); } catch (e) { failed ??= (e instanceof WebAssembly.RuntimeError ? 'trap: ' : '') + e.message; }
  green += +(failed === undefined);
  console.log(`${name}: ${failed === undefined ? 'PASS' : 'FAIL'} (${failed ?? said})`);
};

// ---- this file's own arithmetic: symmetric matrices ---------------------------------------------------------------
const dot = (a, b, n = a.length) => { let s = 0; for (let i = 0; i < n; i++) s += a[i] * b[i]; return s; };
// the levels, rising, and the states as rows, by turns of two rows at a time
function eigen(M) {
  const n = M.length, a = M.map((r) => Float64Array.from(r)), v = upTo(n, (i) => upTo(n, (j) => +(i === j)));
  for (let turn = 0; turn < 60; turn++) {
    let off = 0, all = 0;
    a.forEach((r, i) => r.forEach((x, j) => { all += x * x; if (i !== j) off += x * x; }));
    if (off <= 1e-32 * all) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (a[p][q] === 0) continue;
      const w = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = (w < 0 ? -1 : 1) / (Math.abs(w) + Math.sqrt(w * w + 1));
      const c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) [a[k][p], a[k][q]] = [c * a[k][p] - s * a[k][q], s * a[k][p] + c * a[k][q]];
      for (let k = 0; k < n; k++) [a[p][k], a[q][k]] = [c * a[p][k] - s * a[q][k], s * a[p][k] + c * a[q][k]];
      for (let k = 0; k < n; k++) [v[p][k], v[q][k]] = [c * v[p][k] - s * v[q][k], s * v[p][k] + c * v[q][k]];
    }
  }
  const o = upTo(n, (i) => i).sort((i, j) => a[i][i] - a[j][j]);
  return { w: o.map((i) => a[i][i]), v: o.map((i) => v[i]) };
}
// Cholesky's factor by rows, and x of L Lt x = b in place
function factor(M) {
  const L = M.map((r) => Float64Array.from(r));
  L.forEach((a, j) => {
    for (let k = 0; k < j; k++) a[k] = (a[k] - dot(a, L[k], k)) / L[k][k];
    a[j] = Math.sqrt(a[j] - dot(a, a, j));
    if (!(a[j] > 0)) throw new Error('this file\'s own matrix has a level under its shift');
  });
  return L;
}
function solve(L, x) {
  const n = L.length;
  for (let i = 0; i < n; i++) x[i] = (x[i] - dot(L[i], x, i)) / L[i][i];
  for (let i = n - 1; i >= 0; i--) {
    const a = L[i], y = x[i] /= a[i];
    for (let k = 0; k < i; k++) x[k] -= a[k] * y;
  }
  return x;
}
// the lowest states of a large one: (M - shift)^-1 taken again and again on a block
function lowest(M, shift, keep) {
  const n = M.length, wide = keep + 10;
  const L = factor(M.map((r, i) => { const f = Float64Array.from(r); f[i] -= shift; return f; }));
  let v = upTo(wide, (k) => Float64Array.from({ length: n }, (_, i) => Math.cos((k + 1) * (i + 1) * 0.7))), w = [];
  for (let turn = 0; turn < 60; turn++) {
    v.forEach((x) => solve(L, x));
    v.forEach((x, k) => {
      for (let twice = 0; twice < 2; twice++) for (let j = 0; j < k; j++) {
        const y = v[j], c = dot(x, y);
        for (let i = 0; i < n; i++) x[i] -= c * y[i];
      }
      const c = 1 / Math.sqrt(dot(x, x));
      for (let i = 0; i < n; i++) x[i] *= c;
    });
    const y = v.map((x) => M.map((r) => dot(r, x))), E = eigen(v.map((x) => y.map((z) => dot(x, z))));
    v = E.v.map((c) => Float64Array.from({ length: n }, (_, i) => sum(c, (q, k) => q * v[k][i])));
    const still = w.length && most(E.w.slice(0, keep), w) < 1e-13;
    w = E.w;
    if (still) return { w: w.slice(0, keep), v: v.slice(0, keep) };
  }
  throw new Error('this file\'s own levels do not settle');
}

// ---- one motion, one water, and a pull on it, on n places a coordinate --------------------------------------------
const MH = 1822.888486, MO = 16 * MH, GA = 1 / MH + 1 / MO;
const gt = (r, t) => 2 / (MH * r * r) + 2 * (1 - Math.cos(t)) / (MO * r * r), sign = (i) => (i % 2 ? -1 : 1);
const LINE = [upTo(16, (i) => -0.62 + 0.108 * i), upTo(16, (i) => -0.85 + 1.7 * i / 15)];
// the energies on a line's sixteen places to n places: the levels, the width, the places and the slope between them
function curve(x, V, G, n) {
  const d = x[1] - x[0], E = eigen(x.map((_, i) => x.map((__, j) => (i === j ? G * Math.PI ** 2 / (6 * d * d) + V[i]
    : G * sign(i - j) / (d * (i - j)) ** 2)))), u = E.v.slice(0, n);
  const Q = eigen(u.map((a) => u.map((b) => sum(x, (v, k) => v * a[k] * b[k]))));
  const bell = Q.v.map((q) => x.map((_, k) => sum(u, (s, m) => q[m] * s[k])));
  const mean = sum(x, (v, k) => v * u[0][k] ** 2), square = sum(x, (v, k) => v * v * u[0][k] ** 2);
  const D = bell.map((a) => bell.map((b) => sum(a, (p, i) => p * sum(b, (q, j) => (i === j ? 0
    : q * sign(i - j) / (d * (i - j)))))));
  return { w: E.w, x: Q.w, D, width: Math.sqrt(square - mean * mean) };
}
// the two curves of a water that `one` solves, on n places
const lines = (one, arm, n) => LINE.map((line, k) => {
  const e = line.map((x) => one(k ? [0, 0, x] : [x, 0, 0])), low = Math.min(...e);
  return curve(line, e.map((v) => v - low), k ? gt(Math.hypot(...arm), 2 * Math.atan2(...arm)) : GA, n);
});
// one water, its energy V(a, b, t) at places a, b of the arms and t of the angle: its lowest states, and in them the
// matrices of each coordinate and of each two coordinates' product
function water(arm, ang, [ax, az], V, keep = 10) {
  const n = arm.x.length, H3 = upTo(n ** 3, () => new Float64Array(n ** 3)), to = (a, b, t) => (a * n + b) * n + t;
  const r = arm.x.map((x) => Math.hypot(ax, az) + x), th = ang.x.map((t) => 2 * Math.atan2(ax, az) + t);
  const A = arm.D, T = ang.D, range = upTo(n, (i) => i), G12 = th.map((t) => Math.cos(t) / MO);
  const G13 = th.map((t) => -Math.sin(t) / MO);
  const both = upTo(n, (p) => upTo(n, (q) => GA / 2 * sum(A, (l) => l[p] * l[q])));
  const G33 = (a, b, t) => GA * (1 / r[a] ** 2 + 1 / r[b] ** 2) - 2 * Math.cos(th[t]) / (MO * r[a] * r[b]);
  const cross = (i, j, v) => { H3[i][j] += v; H3[j][i] += v; };
  for (const a of range) for (const b of range) for (const t of range) {
    const i = to(a, b, t);
    H3[i][i] += V([a, b, t], [arm.x[a], arm.x[b], ang.x[t]]);
    for (const q of range) {
      H3[i][to(q, b, t)] += both[a][q];
      H3[i][to(a, q, t)] += both[b][q];
      H3[i][to(a, b, q)] += sum(range, (k) => T[k][t] * G33(a, b, k) * T[k][q]) / 2;
      // p_i G_ij p_j with a, b, t between the two: one side stands off in i, the other in j
      for (const u of range) {
        cross(to(q, b, t), to(a, u, t), A[a][q] * G12[t] * A[b][u] / 2);
        cross(to(q, b, t), to(a, b, u), A[a][q] * G13[t] / r[b] * T[t][u] / 2);
        cross(to(a, q, t), to(a, b, u), A[b][q] * G13[t] / r[a] * T[t][u] / 2);
      }
    }
  }
  const { w, v } = lowest(H3, 2 * arm.w[0] + ang.w[0] - 0.01, keep);
  const x = range.flatMap((a) => range.flatMap((b) => range.map((t) => [arm.x[a], arm.x[b], ang.x[t]])));
  const over = (f) => { const g = x.map(f); return v.map((p) => v.map((q) => sum(g, (y, i) => y * p[i] * q[i]))); };
  return { w, x: upTo(3, (k) => over((y) => y[k])), xx: upTo(3, (k) => upTo(3, (l) => over((y) => y[k] * y[l]))) };
}
// a slope and a curve from the pull at -h and at +h; the answer to a water's three, with cross slopes where given
const pull = ([d, e], h) => [(e - d) / (2 * h), (e + d) / (h * h)];
const pulled = (W, p, more = []) => W.w.map((w, i) => W.w.map((_, j) => (i === j ? w : 0)
  + sum(p, ([g, c], k) => g * W.x[k][i][j] + c / 2 * W.xx[k][k][i][j])
  + sum(more, ([k, l, f]) => f * W.xx[k][l][i][j])));
const answer = (W, p) => eigen(pulled(W, p)).w[0] - W.w[0];

// ---- the bodies of the solves: STO-3G on its own shape, and the record's bond, linear_R2.9 ------------------------
const BOND = [0, 0, 0, 0, 0, 1.94357384, 1.9300704789, 0, -0.2287077129, 0, 0, 5.4802057614, 1.4529262884, 0,
  6.7711296445, -1.4529262884, 0, 6.7711296445];
let stands;
const scene = () => {
  if (stands) return stands;
  const X = fresh();
  X.b_basis(0);
  X.e_init();
  if (X.e_bent(...O, ...H, 1.5, 1) !== 1) throw new Error(`the shape is refused, code ${X.e_why()}`);
  const arm = [X.e_arm_x(), X.e_arm_z()], bond = S.body(BOND, arm);
  const one = (by) => solved(X, 'e', [moved(FLAT, arm, by)])[0][3];
  const two = (ws) => solved(X, 'e', [ws.flat()])[0][3];
  S.lone(X, arm, (_, __, by) => one(by));
  return stands = { X, arm, bond, one, two };
};
const answers = (ws) => {
  const { X, arm, two } = scene();
  return S.pair(X, (_, by, w) => two(with1(ws, arm, w, by)));
};

// ---- V1: the pins, S4b's own, the refusals, the regime ------------------------------------------------------------
const pins = () => {
  const { scripts, calls } = S.pinned(), names = Object.keys(calls);
  want(names.length > 0 && Object.keys(scripts).join() === names.join(), 'the pins\' two halves name other scripts');
  for (const name of names) {
    const X = fresh();
    want(scripts[name].length === calls[name].length, `${name}: ${scripts[name].length} pins, not a call each`);
    calls[name].forEach((k, i) => {
      const got = S.record(X, S.call(X, k)), pin = scripts[name][i] ?? [];
      const bad = S.FIELDS.flatMap((_, j) => (got[j] === pin[j] ? [] : [j])), j = bad[0];
      const told = (x) => (String(x).startsWith('0x') && j < 32 ? f64(x) : x);
      records++;
      want(!bad.length, `${name}, call ${i}, ${k[0]}: ${S.FIELDS[j]} ${told(got[j])} against ${told(pin[j])}; `
        + `off are ` + bad.map((b) => S.FIELDS[b]).join(', '));
    });
  }
  return `${records} records of ${S.FIELDS.length} fields in ${names.length} scripts`;
};
// S4b's pins on this module: its script "small", the solves, levels, energies and stages of each record
const older = () => {
  const P = JSON.parse(readFileSync(join(here, 'pins4b.json'), 'utf8')), X = fresh();
  const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');
  P.calls.small.forEach(([f, ...a], i) => {
    const ret = X[f](...a.map((x) => (typeof x === 'string' ? f64(x) : x))) ?? 0, pin = P.small[i];
    const got = [ret, ...bits(upTo(28, (j) => X.b_level(j >> 2, j & 3))), ...upTo(12, (k) => hex(X.b_stage(k)))];
    want(got.join() === [pin[0], ...pin.slice(10, 38), ...pin.slice(67)].join(), `S4b's small, call ${i}, ${f}, is `
      + 'another');
  });
  return P.calls.small.length;
};
const refusals = () => {
  const X = fresh();
  let n = 0, all = 0;
  const no = (code, f, ...a) => {
    const before = S.record(X, 0), ret = X[f](...a), after = S.record(X, 0), what = `${f}(${a})`;
    n++, all++;
    want(ret === 0 && X.v_why() === code && X.v_refusals() === n, `${what}: ${ret}, code ${X.v_why()}, refusals `
      + `${X.v_refusals()}, not 0, ${code} and ${n}`);
    // the first of the pairs of a third that stands is a water answered before the call is refused
    const off = S.FIELDS.filter((g, j) => j > 2 && before[j] !== after[j]);
    want(!off.length, `${what}, refused with ${code}, moved ${off.join(', ')}`);
  };
  const none = (f, ...a) => want(X[f](...a) === 0, `${f}(${a}) reads ${X[f](...a)} where nothing stands`);
  for (const [f, ...a] of [['v_step', 0], ['v_step', 9], ['v_mean', 0], ['v_width', 1], ['v_level', 2, 0],
    ['v_const', 3], ['v_number', 13], ['v_left', 0], ['v_stands', 0]]) none(f, ...a);
  // nothing stands: 2
  no(2, 'v_curve', 0), no(2, 'v_lone'), no(2, 'v_answer', 0, 0, 0, 0, 0, 0), no(2, 'v_water', 3, 0), no(2, 'v_pair');
  no(2, 'v_third'), no(2, 'v_held', 1, 1, 1, 1, 1), no(2, 'v_form'), no(2, 'v_part'), no(2, 'v_place', 2, 0, 0);
  // past a list: 1
  S.PLACES.forEach((many, kind) => { no(1, 'v_put', kind, many, 0); no(1, 'v_put', kind, -1, 0); });
  no(1, 'v_put', 8, 0, 0), no(1, 'v_put', -1, 0, 0), no(1, 'v_curve', 2), no(1, 'v_curve', -1);
  no(1, 'v_water', 2, 0), no(1, 'v_water', 3, 2), no(1, 'v_water', 4, 3), no(1, 'v_water', 8, 0);
  no(1, 'v_place', 0, 0, 3);
  no(1, 'v_place', 0, 16, 0), no(1, 'v_place', 8, 0, 0);
  // no number: 3
  for (const e of [NaN, Infinity, -Infinity]) {
    no(3, 'v_put', 0, 0, e), no(3, 'v_charge', e, 1, 1), no(3, 'v_init', 1, e);
  }
  no(3, 'v_init', 0, 1), no(3, 'v_init', NaN, 1), no(3, 'v_charge', 1, 1, 0);
  // a curve without a place, 2; with one over 64 hartree, 3
  want(X.v_init(1.4, 1.1) === 1, 'the shape is refused');
  n = 0;
  LINE[0].slice(1).forEach((x, i) => X.v_put(0, i, x * x));
  no(2, 'v_curve', 0);
  X.v_put(0, 15, 65);
  no(3, 'v_curve', 0);
  // a water of springs: a mean place over two widths off, 4, and the last answer stands; then the marks taken away
  const flat = (_, __, by) => 0.09 * (by[0] ** 2 + by[1] ** 2) + 0.04 * by[2] ** 2;
  S.lone(X, [1.4, 1.1], flat);
  n = 0;
  no(3, 'v_answer', 0, 0, NaN, 0, 0, 0), no(3, 'v_held', 1, 1, NaN, 1, 1), no(2, 'v_water', 3, 0);
  const near = upTo(6, (k) => flat(0, 0, S.moves(X, 2, k < 4 ? 197 + k % 2 : 195 + k)));
  want(X.v_answer(...near) === 0, 'a water with no pull is refused or answers');
  // the angle's pull alone reaches so far: ten states hold too few of an arm's
  no(4, 'v_answer', ...near.slice(0, 4), near[4] - 0.2, near[5] + 0.2);
  for (let i = 0; i < 13; i++) X.v_put(3, i, 0);
  X.v_put(3, 0, 0);
  no(2, 'v_pair');
  X.v_put(0, 3, X.v_place(0, 3, 0) ** 2);
  no(2, 'v_lone'), no(2, 'v_answer', ...near);
  // the function: no charge, too few rows, a row past the last, two sites in one place
  S.page(X, S.places().pairs[0].c);
  for (let i = 0; i < 14; i++) want(X.v_row(0.001 * i, 0.0001 * i) === i + 1, `row ${i} is refused`);
  want(X.v_charge(0.3, 0.74, 0.73) === 1, 'the charge is refused');
  no(2, 'v_form'), no(3, 'v_row', NaN, 0), no(3, 'v_row', 0, Infinity);
  for (let i = 14; i < 512; i++) X.v_row(0, 0);
  no(1, 'v_row', 0, 0);
  return all;
};
const regime = () => {
  const module = new WebAssembly.Module(readFileSync(wasmPath)), P = 65536;
  want(WebAssembly.Module.imports(module).length === 0, 'the module imports');
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want(v.status === 0, `the validator: ${String(v.stderr || v.error).trim().split('\n').pop()}`);
  const S4b = new WebAssembly.Module(readFileSync(join(here, 'kernel_s4b.wasm'))), names = (m) =>
    WebAssembly.Module.exports(m).map((e) => e.name), got = names(module), due = [...names(S4b), ...S.CALLS];
  const extra = got.filter((x) => !due.includes(x)), gone = due.filter((x) => !got.includes(x));
  want(!extra.length && !gone.length, `exports: more, ${extra.join(' ')}; missing, ${gone.join(' ')}`);
  const { stdout } = spawnSync('wasm-tools', ['print', wasmPath], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const print = stdout ?? '';
  const [, least, last] = print.match(/\(memory \(;0;\) (\d+)(?: (\d+))?\)/) ?? [];
  // S4b's memory ends where the arms' begins, and the arms' regions end on the last page
  const own = [...print.matchAll(/\(global \$(\w+4D) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)].map((m) => +m[2]);
  want(own.length > 0 && Math.min(...own) === 24360 * P, 'the arms\' regions do not begin past S4b\'s memory');
  want(+least === 24380 && +last === 24380 && Math.max(...own) < 24380 * P && Math.max(...own) >= 24379 * P,
    `a memory of ${least} to ${last} pages, not 24380 to 24380`);
  want(own.every((g, i) => g % 16 === 0 && (!i || g > own[i - 1])),
    'a region is not on 16 bytes, or not past the last');
  return `${own.length} regions, ${least} pages, ${got.length} exports`;
};

// ---- V2: springs, Morse's curve, and one water -------------------------------------------------------------------
const known = () => {
  const X = fresh(), arm = [1.4, 1.1], G = [GA, gt(Math.hypot(...arm), 2 * Math.atan2(...arm))];
  const line = (k, V) => { LINE[k].forEach((x, i) => X.v_put(k, i, V(x))); return X.v_curve(k); };
  want(X.v_init(...arm) === 1, 'the shape is refused');
  // two arms and an angle on springs about the middle of their places: half of what the three swing with. A curve's
  // levels stand over the least of its sixteen energies
  const least = (k, V) => Math.min(...LINE[k].map(V)), w = [0.02, 0.0105], middle = [0.19, 0];
  const C = [0, 1].map((k) => {
    const V = (x) => (w[k] * (x - middle[k])) ** 2 / (2 * G[k]);
    want(line(k, V) === 1, `curve ${k} is refused`);
    return X.v_level(k, 0) + least(k, V);
  });
  const springs = 2 * C[0] + C[1] - (2 * w[0] + w[1]) / 2;
  want(Math.abs(springs) < 1e-9, `three springs are ${springs} hartree off half of what they swing with`);
  const off = [0, 1].map((k) => X.v_width(k) - Math.sqrt(G[k] / (2 * w[k])));
  want(most(off) < 1e-6, `the springs' widths are ${off} off`);
  // Morse's curve: a (n + 1/2) - b (n + 1/2)^2
  const depth = 0.19, steep = 1.2, a = steep * Math.sqrt(2 * depth * GA), b = steep ** 2 * GA / 2;
  const deep = (x) => depth * (1 - Math.exp(-steep * x)) ** 2;
  want(line(0, deep) === 1, 'Morse\'s curve is refused');
  const morse = X.v_level(0, 0) + least(0, deep) - (a / 2 - b / 4);
  want(Math.abs(morse) < 1e-7, `Morse's lowest level is ${morse} hartree off its closed form`);
  // the module's lone water, its answers and its mean places, by this file on its own seven places
  const { X: M, arm: shape, one, bond, two } = scene(), colours = S.colours(M);
  const curves = lines(one, shape, 7);
  const places = curves.map((c, k) => most(c.x, upTo(7, (a7) => M.v_place(2, k ? a7 : 7 * a7, k ? 2 : 1))));
  want(most(places) < 1e-8, `the seven places are ${places} off`);
  const rest = one([0, 0, 0]), seen = new Map(), net = ([p, q, t], by) => {
    const key = [Math.min(p, q), Math.max(p, q), t].join();
    if (!seen.has(key)) seen.set(key, one(by) - rest);
    return seen.get(key);
  };
  const W = water(...curves, shape, net), low = Math.min(...seen.values());
  const lone = Math.abs(W.w[0] - low - M.v_level(2, 0)), steps = most(W.w.map((v) => v - W.w[0]).slice(1),
    upTo(9, (j) => M.v_level(2, j + 1) - M.v_level(2, 0)));
  want(lone < 1e-9 && steps < 1e-8, `the lone water's lowest level is ${lone} off, a step ${steps}`);
  const h = curves.map((c) => Math.sqrt(3) * c.width), pair = two(bond);
  const by = (k, s) => upTo(3, (j) => (j === k ? s * h[k >> 1] : 0));
  const felt = (m, k, s) => (two(with1(bond, shape, m, by(k, s))) - pair) - (one(by(k, s)) - rest);
  const mine = sum([0, 1], (m) => answer(W, upTo(3, (k) => pull([felt(m, k, -1), felt(m, k, 1)], h[k >> 1]))));
  const theirs = answers(bond);
  want(Math.abs(mine - theirs) < 1e-9, `a bond answers ${theirs}, and by this file ${mine}`);
  return `in hartree: three springs ${sci(springs)} off, Morse ${sci(morse)}; one water in STO-3G, `
    + `${colours.map((v) => v.toFixed(0)).join(', ')} a cm, its steps `
    + `within ${sci(steps)} of this file's, a bond's answer within ${sci(Math.abs(mine - theirs))}`;
};

// ---- V3: no pull, and a pair turned, exchanged, its hydrogens named the other way ---------------------------------
const turned = () => {
  const { X, arm, one, bond } = scene(), rest = one([0, 0, 0]);
  const same = upTo(6, (k) => one(S.moves(X, 2, k < 4 ? 197 + k % 2 : 195 + k)) - rest), still = X.v_answer(...same);
  want(bits(still) === bits(0), `no pull answers ${still}`);
  want(X.v_stands(3) === 1 && X.v_refusals() === 0, 'the water without a pull is refused');
  const turn = ([x, y, z]) => {
    const [u, v] = [0.6 * x - 0.8 * y, 0.8 * x + 0.6 * y];
    return [u + 1.25, 0.8 * v - 0.6 * z - 0.5, 0.6 * v + 0.8 * z + 3];
  };
  const a = answers(bond), again = [bond.map((m) => m.map(turn)), [bond[1], bond[0]],
    bond.map(([o, h, g]) => [o, g, h])], off = again.map((ws) => KJ * (answers(ws) - a));
  want(most(off) < 1e-6, `turned, exchanged and renamed, the bond's answer moves by ${off} kJ/mol`);
  want(Math.abs(KJ * a) > 0.01, `a bond answers ${KJ * a} kJ/mol`);
  // a third water 800 bohr away, named last and then first: what the near two answer is their pair's, and nothing is
  // a third's. By second order, the thirds' own method, a third falls as the cube of the distance; by CCSD it stops
  // at 3e-5 kJ/mol. The lone water's places are by the same method, and by CCSD(T) again after them
  const far = moved(FLAT, arm).map(([x, y, z]) => [x + 800, y, z]);
  const by = (k) => S.five(X, (_, __, off) => solved(X, 'e', [moved(FLAT, arm, off)])[0][k]);
  by(1);
  const none = [[...bond, far], [far, ...bond]].map((three) => KJ * S.third(X, (_, off, w) => {
    const l = solved(X, 't', with1(three, arm, w, off));
    return [6, 3, 4, 5].map((j) => l[j][1]);
  }));
  by(3);
  want(most(none) < 1e-6, `a third with one water 800 bohr away answers ${none.join(', ')} kJ/mol`);
  return `no pull answers 0; a third with its last or its first water 800 bohr away `
    + `${none.map(sci).join(', ')} kJ/mol; a bond in `
    + `STO-3G answers ${(KJ * a).toFixed(4)} kJ/mol, turned, exchanged and its hydrogens renamed it moves by `
    + `${off.map(sci).join(', ')}`;
};

// ---- V4: nine places in the place of seven, and the six motions of a bond together --------------------------------
const whole = () => {
  const { X, arm, one, bond, two } = scene(), theirs = answers(bond);
  const h = [0, 0, 1].map((k) => Math.sqrt(3) * X.v_width(k)), rest = one([0, 0, 0]), pair = two(bond);
  const curves = lines(one, arm, 9);
  const seen = new Map(), W = water(...curves, arm, ([p, q, t], by) => {
    const key = [Math.min(p, q), Math.max(p, q), t].join();
    if (!seen.has(key)) seen.set(key, one(by) - rest);
    return seen.get(key);
  });
  // the pair's energy where some of its six coordinates stand off rest, less what the two alone have there
  const more = (...off) => {
    const by = [0, 1].map((m) => upTo(3, (k) => sum(off, ([j, s]) => (j === 3 * m + k ? s * h[k] : 0))));
    return (two(bond.map((w, m) => moved(w, arm, by[m]))) - pair) - (one(by[0]) - rest) - (one(by[1]) - rest);
  };
  const pulls = upTo(6, (j) => pull([more([j, -1]), more([j, 1])], h[j % 3]));
  const of = [pulls.slice(0, 3), pulls.slice(3)];
  const nine = answer(W, of[0]) + answer(W, of[1]);
  const f = upTo(6, (i) => upTo(i, (j) => [j, i, sum([[1, 1], [-1, -1], [1, -1], [-1, 1]], ([s, t]) =>
    s * t * more([j, s], [i, t])) / (4 * h[j % 3] * h[i % 3])])).flat();
  const inside = (m) => f.filter(([j, i]) => (j >= 3) === (i >= 3) && (i >= 3) === (m === 1))
    .map(([j, i, v]) => [j % 3, i % 3, v]);
  const parts = [0, 1].map((m) => pulled(W, of[m], inside(m))), n = W.w.length;
  const across = f.filter(([j, i]) => j < 3 && i > 2);
  const all = upTo(n * n, (p) => upTo(n * n, (q) => {
    const [i, k, j, l] = [Math.floor(p / n), p % n, Math.floor(q / n), q % n];
    return (k === l ? parts[0][i][j] : 0) + (i === j ? parts[1][k][l] : 0)
      + sum(across, ([a, b, v]) => v * W.x[a][i][j] * W.x[b - 3][k][l]);
  }));
  const six = lowest(all, 2 * W.w[0] - 0.01, 1).w[0] - 2 * W.w[0];
  const off = [nine - theirs, six - nine].map((v) => KJ * v);
  want(Math.abs(off[0]) < 0.005, `nine places move the bond's answer by ${off[0]} kJ/mol`);
  want(Math.abs(off[1]) < 0.03, `the six motions together move the bond's answer by ${off[1]} kJ/mol`);
  return `a bond of ${(KJ * theirs).toFixed(4)} kJ/mol in STO-3G: nine places move it by ${off[0].toFixed(5)}, its `
    + `six motions together by ${off[1].toFixed(4)}`;
};

// ---- V5: the function, against this file's own fit; the pairs of the runs; a far pair -----------------------------
const field = (c) => { const z = [-2, 1, 1], s = upTo(6, (i) => c.slice(3 * i, 3 * i + 3)); return sum(z, (p, a) =>
  sum(z, (q, b) => p * q / Math.hypot(...s[a].map((v, k) => v - s[3 + b][k])))); };
const contacts = (c) => {
  const s = upTo(6, (i) => c.slice(3 * i, 3 * i + 3)), less = (a, b) => a.map((v, k) => v - b[k]);
  const unit = (a) => { const l = Math.sqrt(dot(a, a)); return a.map((v) => v / l); };
  return [[0, 1, 3], [0, 2, 3], [3, 4, 0], [3, 5, 0]].map(([o, h, at]) => {
    const d = less(s[h], s[at]), r = Math.hypot(...d), u = unit(d), b = [1, 2].map((k) => less(s[at + k], s[at]));
    const by = (k, l) => b[0][k] * b[1][l] - b[0][l] * b[1][k], n = unit([by(1, 2), by(2, 0), by(0, 1)]);
    const p = dot(u, unit(b[0].map((v, k) => v + b[1][k]))), t = Math.min(1, Math.max(0, (r - 6) / 2));
    return { r, c: -dot(unit(less(s[o], s[h])), u), p, w: 2 * dot(u, n) ** 2 + p * p - 1,
      s: 1 - t ** 3 * (10 - 15 * t + 6 * t * t) };
  });
};
const columns = (c, rate) => [1, 2].flatMap((k) => ['1', 'c', 'p', 'w', 'cc', 'cp', 'pp'].map((m) => sum(contacts(c),
  (q) => q.s * Math.exp(-rate * k * q.r) * [...m].reduce((v, l) => v * (l === '1' ? 1 : q[l]), 1))));
const weight = (e) => 1 / (1 + Math.max(0, e) / (4 * 9.278758e-4));
// the fit by the brief's words: the grid's place, the root of the mean square left out, the numbers
const formedHere = (rows, more) => {
  const wt = rows.map((r) => weight(r.e)), y = rows.map((r, i) => wt[i] * (r.a - more * field(r.c)));
  let best = { left: Infinity };
  for (const rate of [0.4, 0.6, 0.8, 1, 1.3]) {
    const v = rows.map((r) => columns(r.c, rate)), s = v[0].map((_, j) => 1 / rms(v.map((r) => r[j])));
    const z = v.map((r, i) => r.map((q, j) => q * s[j] * wt[i]));
    const N = s.map((_, i) => s.map((__, j) => sum(z, (r) => r[i] * r[j])));
    const g = s.map((_, j) => sum(z, (r, i) => r[j] * y[i]));
    for (let ridge = 1e-8, l = 0; l < 8; l++, ridge *= 10) {
      const L = factor(N.map((r, i) => r.map((q, j) => q + (i === j ? ridge * rows.length : 0))));
      const x = solve(L, [...g]);
      const out = z.map((r, i) => (dot(r, x) - y[i]) / (1 - dot(r, solve(L, [...r])))), left = rms(out);
      if (left < best.left) best = { left, rate, ridge, n: x.map((q, j) => q * s[j]) };
    }
  }
  return best;
};
const read = (F, more, c) => dot(columns(c, F.rate), F.n) + more * field(c);
const theFunction = () => {
  const X = fresh(), list = S.places().pairs, e = list.map((p) => f64(p.e[2]) - f64(p.e[0]) - f64(p.e[1]));
  const charge = 0.3248746557079328, held = 0.7323, rest = 0.7311, more = charge ** 2 * ((held / rest) ** 2 - 1);
  // answers of a known function with a roughness laid on it, so that no ridge is without its cost
  const n = [-0.4, 0.9, -0.3, 0.1, -1.1, 0.5, 0.2, 2, -3, 1, 0.7, 4, -2, -1];
  const rows = list.map(({ c }, i) => ({ c, e: e[i], a: 0.01 * dot(columns(c, 0.6), n) + more * field(c)
    + 4e-6 * Math.sin(37 * i) }));
  const check = (V, F, k, what) => {
    want(Math.abs(V.v_const(1) - F.rate) < 1e-12 && Math.abs(V.v_const(2) / F.ridge - 1) < 1e-9, `${what}: the rate `
      + `and the ridge are ${V.v_const(1)} and ${V.v_const(2)}, by this file ${F.rate} and ${F.ridge}`);
    want(Math.abs(V.v_const(3) / F.left - 1) < 1e-6, `${what}: the left-out error is ${V.v_const(3)}, not ${F.left}`);
    const off = most(k.map((r) => S.part(V, r.c)), k.map((r) => read(F, more, r.c)));
    want(off < 1e-9, `${what}: a part is ${off} hartree off this file's`);
    return off;
  };
  S.formed(X, { charge, held, rest }, rows);
  const F = formedHere(rows, more), off = check(X, F, rows.slice(0, 40), 'a known function');
  // past eight bohr from every contact: the charges alone, and by bits none of the function
  const c = rows[0].c, far = c.map((v, i) => (i === 11 || i === 14 || i === 17 ? v + 30 : v)), part = S.part(X, far);
  want(Math.abs(part - more * field(far)) < 1e-15 && part !== 0, `a far pair answers ${part}, its charges alone `
    + `${more * field(far)}`);
  const said = `on ${rows.length} places a known function's parts are this file's within ${sci(off)} hartree; a far `
    + 'pair answers as its charges alone';
  if (small) return said;
  const run = kept(fresh());
  want(run.pairs.length === list.length, `${run.pairs.length} of the runs' ${list.length} pairs stand in s4d_runs`);
  if (failed) return said;
  S.formed(X, run.charge, run.pairs);
  const bound = run.pairs.flatMap((r, i) => (r.e < 0 ? [KJ * X.v_left(i) / weight(r.e)] : []));
  want(rms(bound) < 0.15, `a bound pair left out stands ${rms(bound)} kJ/mol rms off`);
  return `${said}; of the runs a bound pair left out stands within ${rms(bound).toFixed(3)} kJ/mol rms, `
    + `${bound.length} of ${run.pairs.length}, at the rate ${X.v_const(1).toFixed(1)} and the ridge `
    + `${sci(X.v_const(2))}`;
};

// ---- the tests, and the times -------------------------------------------------------------------------------------
test('V1 bits, the pins', () => {
  const said = pins();
  return noOlder || failed ? said : `${said}; ${older()} of S4b's own calls as they stand`;
});
test('V1 refusals, the words on a refused call', () => `${refusals()} refused calls`);
test('V1 regime, the module', regime);
test('V2 known levels', known);
test('V3 nothing, turned', turned);
if (!small) test('V4 the net, the whole', whole);
test('V5 the function', theFunction);
let cost = 'cost: not read';
if (!noCost) {
  try {
    const { X, arm } = scene(), spring = (_, __, by) => 0.09 * (by[0] ** 2 + by[1] ** 2) + 0.04 * by[2] ** 2;
    const time = (n, f) => { const from = used(); for (let i = 0; i < n; i++) f(); return (used() - from) / n; };
    const all = time(3, () => S.lone(X, arm, spring)), one = time(300, () => X.v_answer(0, 0, 0, 0, 0, 0));
    cost = `cost: a lone water with its curves ${all.toFixed(2)} s of a processor, an answer `
      + `${(1000 * one).toFixed(3)} ms`;
  } catch (e) { cost = `cost: ${e.message}`; }
}
console.log(`S4d kernel gates: ${green}/${tests} (${records} records)`);
console.log(cost);
process.exit(green === tests ? 0 : 1);
