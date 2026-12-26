// The gate of two molecules solved together in the kernel (briefs/PAIR.md, P1 to P9).
// usage: node gate4p.mjs [kernel_s4p.wasm] [--no-cost] [--no-map] [--small]
//   --no-cost leaves P9 out, --no-map P6. --small leaves out both and P1's two waters: the planted faults' runs.
// P0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel4p_ref). P1 holds the module to
// the pins (PINS4P_SHAPE.md). P2 forms two pairs again from the integrals over the basis, in this file's arithmetic,
// and P4 the field of two clouds from its own moments; both take those integrals and densities from e_solve, which
// gate4e.mjs holds. P6 reads the map that map4p.mjs wrote. P9 is five processes in turn. A trap is a test's red, and
// the rest still run. wasm-tools stands on the path: P2, P4 and P8 read the page map it prints.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Map4 from './map4p.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me);
const args = process.argv.slice(2);
const wasmPath = args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s4p.wasm');
const module = new WebAssembly.Module(readFileSync(wasmPath));
const fresh = () => new WebAssembly.Instance(module, {}).exports;

// ---- numbers and digests
const { bits } = Map4;
const cell = new DataView(new ArrayBuffer(8));
const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const f64 = (h) => { cell.setBigUint64(0, BigInt(h)); return cell.getFloat64(0); };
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
const upTo = (n, f) => Array.from({ length: n }, (_, k) => f(k));
const ENERGY = ['E_A', 'E_B', 'E_es', 'E_HL', 'E_no', 'E'];
const FIELDS = ['return', 'atoms', 'electrons', 'strings', 'determinants', 'passes', 'refusals', 'why', ...ENERGY,
  ...upTo(4, (k) => `step ${k}`), 'resid', 'norm', ...upTo(6, (k) => `stage ${k}`)];
const energies = (X) => upTo(6, (k) => X.p_energy(k));
const record = (X, ret) => [ret ?? 0, X.p_atoms(), X.p_electrons(), X.p_strings(), X.p_dets(), X.p_passes(),
  X.p_refusals(), X.p_why(), ...bits([...energies(X), ...upTo(4, (k) => X.p_step(k)), X.p_resid(), X.p_norm()]),
  ...upTo(6, (k) => hex(X.p_stage(k)))];

// ---- molecules, a row a nucleus: Z, A, x, y, z in bohr; a pair is two of them
const at = (z, a) => (x, y, w) => [z, a, x, y, w];
const H = at(1, 1), He = at(2, 4), Be = at(4, 9), C = at(6, 12), O = at(8, 16), F = at(9, 19);
const H2 = [H(0, 0, 0), H(0, 0, 1.4)], HF = [F(0, 0, 0), H(0, 0, 1.75)];
const TWO_H2 = [H2, [H(3, 0, 0), H(3, 0, 1.4)]], HF_H2 = [HF, [H(0.7, 0, 5.25), H(-0.7, 0, 5.25)]];
const FAR = [[H(0.7, 0, 0), H(-0.7, 0, 0)], [F(0, 0, 40), H(0, 0, 41.75)]];
const BOND = [[O(0, 0, 0), H(0, 0, 1.94357384), H(1.9300704789, 0, -0.2287077129)],
  [O(0, 0, 5.4802057614), H(1.4529262884, 0, 6.7711296445), H(-1.4529262884, 0, 6.7711296445)]];
const lay = (X, pair) => {
  X.p_init();
  pair.forEach((m, side) => m.forEach((a, i) => {
    if (X.p_atom(side, ...a) !== i) throw new Error(`p_atom(${side}, ${a}) refused, ${X.p_why()}`);
  }));
};
const solve = (X, pair, depth = 3) => {
  lay(X, pair);
  if (X.p_solve(depth) !== 1) throw new Error(`p_solve(${depth}) refused, ${X.p_why()}`);
  return energies(X);
};

// ---- the time, in a process of its own: two waters at depth 3, and a pass over every string, in seconds. The passes
// of depth 3 past those of depth 2 are over every string; each is counted with the sums that go with it.
const mid = (t) => t.sort((a, b) => a - b)[t.length >> 1];
if (args.includes('--time')) {
  const X = fresh();
  const run = (depth) => {
    const s = performance.now();
    if (X.p_solve(depth) !== 1) throw new Error(`p_solve(${depth}) refused, ${X.p_why()}`);
    return [(performance.now() - s) / 1000, X.p_passes()];
  };
  lay(X, BOND);
  run(1);
  run(1);
  const [[stay, few], [all, many]] = [run(2), run(3)];
  console.log(JSON.stringify([all, (all - stay) / (many - few)]));
  process.exit(0);
}

const NAMES = { P1: 'bits', P2: "the gate's own table", P3: 'the order', P4: 'far apart', P5: 'the frame',
                P6: "the engine's record", P7: 'the refusals', P8: 'regime', P9: 'cost' };
const small = args.includes('--small');
if (small || args.includes('--no-map')) delete NAMES.P6;
if (small || args.includes('--no-cost')) delete NAMES.P9;
const fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const test = (g, body) => {
  try { reads[g] = body(); } catch (e) {
    want(g, false, (e instanceof WebAssembly.RuntimeError ? 'trap: ' : '') + e.message);
  }
};

// ---- P1, and P3 at every record: every script of B9 on a fresh module, a record after every call
const PINS = JSON.parse(readFileSync(join(here, 'pins4p.json'), 'utf8'));
const SCRIPTS = ['small', 'waters', 'far', 'swapped', 'refuse'];
let records = 0, stood = 0;
// each state is allowed one thing more than the one before; the steps are the differences; past the depth all is 0
const inOrder = (X, depth, what) => {
  const [a, b, es, hl, no, e] = energies(X), step = upTo(4, (k) => X.p_step(k));
  want('P3', !(depth > 1) || no <= hl, `${what}: E_no ${no} over E_HL ${hl}`);
  want('P3', !(depth > 2) || e <= no, `${what}: E ${e} over E_no ${no}`);
  want('P3', (depth > 1 || no === 0) && (depth > 2 || e === 0) && (depth > 0 || hl === 0),
    `${what}: energies ${[hl, no, e]} at depth ${depth}`);
  const due = [es, hl - a - b - es, depth > 1 ? no - hl : 0, depth > 2 ? e - no : 0];
  want('P3', due.every((v, k) => v === step[k]), `${what}: the steps ${step} are not ${due}`);
};
const script = (name) => {
  const X = fresh(), calls = PINS.calls[name], pins = PINS[name];
  let depth = 0;
  want('P1', pins.length === calls.length, `${name}: ${pins.length} pins for ${calls.length} calls`);
  calls.forEach(([f, ...a], i) => {
    const v = a.map((x) => (typeof x === 'string' ? f64(x) : x)), ret = X[f](...v);
    const got = record(X, ret), pin = pins[i] ?? [], bad = FIELDS.filter((_, j) => got[j] !== pin[j]);
    const j = FIELDS.indexOf(bad[0]);
    want('P1', !bad.length,
      `${name}, call ${i}, ${f}(${v}): ${bad[0]} ${got[j]} against ${pin[j]}; off are ${bad.join(', ')}`);
    records++;
    if (f === 'p_init') depth = 0;
    if (f === 'p_solve' && ret === 1) [depth, stood] = [Math.min(Math.max(v[0], 1), 3), stood + 1];
    inOrder(X, depth, `${name}, call ${i}`);
  });
};
want('P1', Object.keys(PINS).join() === [...SCRIPTS, 'calls'].join(), 'the pins name other scripts');
for (const name of SCRIPTS) if (!small || name !== 'waters') test('P1', () => script(name));
reads.P1 = `${records} records of ${FIELDS.length} fields`;
want('P3', stood > 0, 'no solve stands');
reads.P3 = `${stood} solves in ${records} records`;

// ---- a molecule alone, by e_solve: its integrals over the basis and its density. Each stage stands at the base of
// the page map whose bytes have the digest that e_stage gives.
const printed = spawnSync('wasm-tools', ['print', wasmPath], { encoding: 'utf8', maxBuffer: 1 << 28 });
const print = printed.stdout ?? '';
const bases = [...print.matchAll(/\(global \$(\w+4[EP]) \(;\d+;\) i32 i32\.const (\d+)\)/g)]
  .map((m) => ({ name: m[1], at: +m[2] })).sort((p, q) => p.at - q.at);
const found = {};
const numbers = (X, k, count) => {
  if (!bases.length) throw new Error(`no page map of the module: ${printed.error ?? printed.stderr}`);
  const digest = hex(X.e_stage(k)), room = X.memory.buffer.byteLength - 8 * count;
  const holds = (p) => p !== undefined && p <= room && fnv(new Uint8Array(X.memory.buffer, p, 8 * count)) === digest;
  if (!holds(found[k])) found[k] = bases.find((b) => holds(b.at))?.at;
  if (found[k] === undefined) throw new Error(`no base holds ${count} numbers of e_solve's stage ${k}`);
  return new Float64Array(X.memory.buffer, found[k], count).slice();
};
const tri = (p, q) => (p >= q ? p * (p + 1) / 2 + q : q * (q + 1) / 2 + p);
const each = (rows, cols, f) => upTo(rows, (i) => upTo(cols, (j) => f(i, j)));
const alone = (X, atoms) => {
  X.e_init();
  atoms.forEach((a, i) => { if (X.e_atom(...a) !== i) throw new Error(`e_atom(${a}) refused, ${X.e_why()}`); });
  if (X.e_solve() !== 1) throw new Error(`e_solve refused, ${X.e_why()}`);
  const n = X.e_orbitals(), np = n * (n + 1) / 2, sp = np + np % 2;
  const one = numbers(X, 2, 6 * sp), two = numbers(X, 3, np * sp), dens = numbers(X, 8, sp);
  const square = (f) => each(n, n, (i, j) => f(tri(i, j)));
  return { n, k: X.e_electrons() / 2, atoms, energy: X.e_energy(), dipole: upTo(3, (k) => X.e_dipole(k)),
    over: square((a) => one[a]), pull: square((a) => one[2 * sp + a]), dens: square((a) => dens[a]),
    own: square((a) => one[sp + a] + one[2 * sp + a]), push: (i, j, k, l) => two[tri(i, j) * sp + tri(k, l)] };
};
const between = (p, q) => Math.hypot(p[2] - q[2], p[3] - q[3], p[4] - q[4]);
const nuclei = (list) => sum(list, (p, i) => sum(list.slice(0, i), (q) => p[0] * q[0] / between(p, q)));

// ---- P2: matrices as lists of rows
const times = (A, B) => A.map((row) => {
  const out = new Float64Array(B[0].length);
  for (let k = 0; k < row.length; k++) {
    const v = row[k], from = B[k];
    if (v !== 0) for (let j = 0; j < out.length; j++) out[j] += v * from[j];
  }
  return out;
});
const flip = (A) => each(A[0].length, A.length, (i, j) => A[j][i]);
const around = (W, A) => times(times(W, A), flip(W));
// Cholesky's factor of a symmetric matrix, and the inverse of a lower triangle
const lower = (S) => {
  const L = each(S.length, S.length, () => 0);
  S.forEach((row, i) => {
    for (let j = 0; j <= i; j++) {
      const s = row[j] - sum(L[j].slice(0, j), (v, k) => v * L[i][k]);
      L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j];
    }
  });
  return L;
};
const inverse = (L) => {
  const W = each(L.length, L.length, () => 0);
  L.forEach((row, i) => W.forEach((_, j) => {
    if (j <= i) W[i][j] = ((i === j ? 1 : 0) - sum(row.slice(0, i), (v, k) => v * W[k][j])) / row[i];
  }));
  return W;
};
// a determinant, by elimination with the largest pivot
const det = (A) => {
  const M = A.map((r) => [...r]);
  let d = 1;
  for (let k = 0; k < M.length; k++) {
    let p = k;
    for (let i = k + 1; i < M.length; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
    if (M[p][k] === 0) return 0;
    if (p !== k) [M[p], M[k], d] = [M[k], M[p], -d];
    d *= M[k][k];
    for (let i = k + 1; i < M.length; i++) {
      const f = M[i][k] / M[k][k];
      for (let j = k; j < M.length; j++) M[i][j] -= f * M[k][j];
    }
  }
  return d;
};
// L D L^T in place; the least of D. Every pivot over 0 says that no eigenvalue is under 0.
const pivots = (M) => {
  let least = Infinity;
  M.forEach((top, k) => {
    least = Math.min(least, top[k]);
    for (let i = k + 1; i < M.length; i++) {
      const f = top[i] / top[k], row = M[i];
      if (f !== 0) for (let j = i; j < M.length; j++) row[j] -= f * top[j];
    }
  });
  return least;
};
// The lowest state of a symmetric matrix: the inverse of the matrix less a number that no eigenvalue is under, taken
// on a start with a part of every determinant until the state stands. Its energy is x M x.
const lowest = (M) => {
  const n = M.length, top = Math.min(...M.map((r, i) => r[i]));
  for (let under = 0.25; under < 1e4; under *= 2) {
    const F = M.map((r) => Float64Array.from(r)), from = top - under;
    F.forEach((r, i) => { r[i] -= from; });
    if (!(pivots(F) > 0)) continue;
    let x = Float64Array.from({ length: n }, (_, i) => 1 + (i * 0.6180339887498949) % 1);
    for (let turn = 0; turn < 60; turn++) {
      for (let k = 0; k < n; k++) for (let j = k + 1; j < n; j++) x[j] -= F[k][j] / F[k][k] * x[k];
      for (let k = n - 1; k >= 0; k--) {
        for (let j = k + 1; j < n; j++) x[k] -= F[k][j] * x[j];
        x[k] /= F[k][k];
      }
      const long = Math.sqrt(sum([...x], (v) => v * v));
      x = x.map((v) => v / long);
    }
    return { x, energy: sum(M, (r, i) => x[i] * r.reduce((s, v, j) => s + v * x[j], 0)) };
  }
  throw new Error('no lowest state');
};

// ---- P2: determinants
const count = (m) => { let c = 0; for (; m; m &= m - 1) c++; return c; };
const places = (m) => { const l = []; for (let i = 0; m >> i; i++) if (m >> i & 1) l.push(i); return l; };
const strings = (n, k) => upTo(1 << n, (m) => m).filter((m) => count(m) === k);
// the whole Hamiltonian of k electrons a spin by the rules for determinants, over spin orbitals: the first spin's n,
// then the second's; h and g are the integrals over the orbitals
const matrix = (n, k, h, g) => {
  const one = strings(n, k), dets = one.flatMap((a) => one.map((b) => a | b << n));
  const same = (p, q) => (p < n) === (q < n);
  const single = (p, q) => (same(p, q) ? h[p % n][q % n] : 0);
  const pair = (p, q, r, s) => (same(p, q) && same(r, s) ? g[p % n][q % n][r % n][s % n] : 0);
  const under = (d, p) => count(d & (1 << p) - 1); // an odd count of full places below an orbital turns the sign
  const element = (I, J) => {
    const far = count(I & ~J);
    if (far > 2) return 0;
    const left = places(I & ~J), came = places(J & ~I), both = places(I & J), [p, r] = left, [q, s] = came;
    if (far === 0) {
      return sum(both, (a) => single(a, a) + 0.5 * sum(both, (b) => pair(a, a, b, b) - pair(a, b, b, a)));
    }
    const sign = (-1) ** (sum(left, (o) => under(I, o)) + sum(came, (o) => under(J, o)));
    if (far === 1) return sign * (single(p, q) + sum(both, (a) => pair(p, q, a, a) - pair(p, a, a, q)));
    return sign * (pair(p, q, r, s) - pair(p, s, r, q));
  };
  const M = dets.map(() => new Float64Array(dets.length));
  dets.forEach((I, i) => { for (let j = 0; j <= i; j++) M[i][j] = M[j][i] = element(I, dets[j]); });
  return M;
};
// a molecule's Hamiltonian over the orbitals W, a row an orbital over the basis; the repulsion is turned two by two
const over = ({ n, k, own, push }, W) => {
  const half = each(n, n, (p, q) => around(W, each(n, n, (i, j) => push(i, j, p, q))));
  const g = each(n, n, (p, q) => around(W, each(n, n, (r, s) => half[r][s][p][q])));
  return matrix(n, k, around(W, own), g);
};

// The pair's readings again, from the integrals over the basis alone. Each molecule's orbitals are Cholesky's of its
// own overlap, and the pair's are those of the overlap of both. A member of the space with no crossing is a pair of
// determinants, one a spin, with each molecule's own electrons in its own orbitals; its numbers over the pair's
// determinants are minors, and so are the overlaps of two members.
const again = (X, pair) => {
  const both = alone(X, pair.flat()), [A, B] = pair.map((atoms) => alone(X, atoms)), n = both.n;
  const [WA, WB] = [A, B].map((m) => inverse(lower(m.over))), L = lower(both.over);
  const mine = each(n, n, (q, j) => (q < A.n ? WA[q][j] : WB[q - A.n][j - A.n]) ?? 0);
  const T = times(mine, L), whole = over(both, inverse(L)), all = strings(n, both.k);
  const pairs = strings(A.n, A.k).flatMap((a, i) => strings(B.n, B.k).map((b, j) => ({ i, j, mask: a | b << A.n })));
  const minor = pairs.map(({ mask }) => all.map((J) => det(places(mask).map((q) => places(J).map((p) => T[q][p])))));
  const members = pairs.flatMap((a) => pairs.map((b) => [a, b]));
  const Q = minor.flatMap((a) => minor.map((b) => Float64Array.from(a.flatMap((v) => b.map((w) => v * w)))));
  const kept = times(times(Q, whole), flip(Q)), metric = times(Q, flip(Q)), W = inverse(lower(metric));
  // the product of the two lowest states, over the members
  const [a, b] = [[A, WA], [B, WB]].map(([m, w]) => lowest(over(m, w)));
  const [na, nb] = [A, B].map((m) => strings(m.n, m.k).length);
  const c = members.map(([p, q]) => a.x[p.i * na + q.i] * b.x[p.j * nb + q.j]);
  const mean = (M) => sum(times([c], M)[0], (v, i) => v * c[i]);
  // the two clouds: each density in the field of the other's nuclei, the one against the other, the nuclei
  const cloud = (m, o) => sum(m.dens, (row, i) => sum(row, (d, j) => d * (both.pull[o + i][o + j] - m.pull[i][j])));
  const field = A.dens.map((_, i) => A.dens.map((__, j) => {
    return sum(B.dens, (row, k) => sum(row, (d, l) => d * both.push(i, j, A.n + k, A.n + l)));
  }));
  const against = sum(A.dens, (row, i) => sum(row, (d, j) => d * field[i][j]));
  const cross = sum(pair[0], (p) => sum(pair[1], (q) => p[0] * q[0] / between(p, q)));
  const rep = nuclei(pair.flat());
  return { strings: all.length, joined: both.energy, norm: Math.sqrt(mean(metric)),
    energies: [a.energy + nuclei(pair[0]), b.energy + nuclei(pair[1]), cloud(A, 0) + cloud(B, A.n) + against + cross,
      mean(kept) / mean(metric) + rep, lowest(around(W, kept)).energy + rep, lowest(whole).energy + rep] };
};
test('P2', () => [['H2 with H2', TWO_H2], ['HF with H2', HF_H2]].map(([name, pair]) => {
  const X = fresh(), mine = again(X, pair), theirs = solve(X, pair), off = apart(mine.energies, theirs);
  const k = mine.energies.findIndex((v, i) => !(Math.abs(v - theirs[i]) < 1e-10));
  want('P2', k < 0, `${name}: ${ENERGY[k]} is ${theirs[k]} hartree, and ${mine.energies[k]} here`);
  want('P2', Math.abs(mine.energies[5] - mine.joined) < 1e-10,
    `${name}: e_solve on all its nuclei gives ${mine.joined} hartree, and E here is ${mine.energies[5]}`);
  want('P2', Math.abs(X.p_norm() - mine.norm) < 1e-10,
    `${name}: the product's length is ${X.p_norm()}, and ${mine.norm} here`);
  want('P2', X.p_strings() === mine.strings, `${name}: ${X.p_strings()} strings, not ${mine.strings}`);
  return `${name} of ${mine.strings ** 2}, the six energies ${sci(off)} hartree off at the most`;
}).join('; '));

// ---- P4: two molecules 40 bohr apart. This file forms each cloud's moments from its density and the basis, about
// the middle of its nuclei, and lets the dipole and the quadrupole of one stand in the field of the other's.
const KNOTS = 577 * 12, ELEMENT = 15; // of e_solve's stage 0: the numbers of the Boys table; those of an element
const functions = (X, atoms) => atoms.flatMap(([z, , ...r]) => {
  const e = numbers(X, 0, KNOTS + 10 * ELEMENT).slice(KNOTS + ELEMENT * (z - 1)), S = [0, 0, 0];
  const f = (from, coef, l) => ({ r, a: e.slice(from, from + 3), c: e.slice(coef, coef + 3), l });
  const sp = [f(3, 9, S), ...S.map((_, k) => f(3, 12, S.map((__, j) => +(j === k))))];
  return [f(0, 6, S), ...(z > 2 ? sp : [])];
});
// one axis of a product of two Gaussians: (x - u)^l (x - v)^m (x - c)^p e^(-a (x - u)^2 - b (x - v)^2) over all x
const along = (a, u, l, b, v, m, c, p) => {
  const s = a + b, mid = (a * u + b * v) / s;
  let poly = [1];
  for (const [d, k] of [[mid - u, l], [mid - v, m], [mid - c, p]]) {
    for (let i = 0; i < k; i++) poly = [...poly, 0].map((w, j) => w * d + (poly[j - 1] ?? 0));
  }
  const [p0, , p2 = 0, , p4 = 0] = poly;
  return Math.exp(-a * b / s * (u - v) ** 2) * Math.sqrt(Math.PI / s) * (p0 + p2 / (2 * s) + 3 * p4 / (4 * s * s));
};
const moments = (X, atoms) => {
  const m = alone(X, atoms), fun = functions(X, atoms), axes = [0, 1, 2];
  const c = axes.map((k) => sum(atoms, (a) => a[2 + k]) / atoms.length);
  const element = (f, g, p) => sum([...f.a], (a, i) => sum([...g.a], (b, j) => axes.reduce(
    (s, k) => s * along(a, f.r[k], f.l[k], b, g.r[k], g.l[k], c[k], p[k]), f.c[i] * g.c[j])));
  // the nuclei's less the electrons', of (x - c_x)^p_0 (y - c_y)^p_1 (z - c_z)^p_2
  const mean = (p) => sum(atoms, ([z, , ...r]) => axes.reduce((s, k) => s * (r[k] - c[k]) ** p[k], z))
    - sum(m.dens, (row, i) => sum(row, (d, j) => d * element(fun[i], fun[j], p)));
  const power = (...on) => axes.map((k) => on.filter((i) => i === k).length);
  const dipole = axes.map((i) => mean(power(i))), second = each(3, 3, (i, j) => mean(power(i, j)));
  const trace = sum(axes, (k) => second[k][k]);
  want('P4', Math.abs(mean([0, 0, 0])) < 1e-11 && apart(dipole, m.dipole) < 1e-10,
    `a cloud of charge ${mean([0, 0, 0])} and dipole ${dipole}, not e_dipole's ${m.dipole}`);
  return { c, dipole, quad: second.map((row, i) => row.map((v, j) => (3 * v - (i === j ? trace : 0)) / 2)) };
};
// the field at a place r from a cloud's middle, and the energy of another cloud in it by its slopes and curvatures
const coupled = (P, Q) => {
  const dot = (a, b) => sum(a, (v, i) => v * b[i]), h = 0.125, axes = [0, 1, 2];
  const field = (r) => {
    const far = Math.hypot(...r);
    return dot(P.dipole, r) / far ** 3 + dot(r, P.quad.map((q) => dot(q, r))) / far ** 5;
  };
  const there = (...by) => field(Q.c.map((v, k) => v - P.c[k] + h * sum(by, ([i, s]) => (i === k ? s : 0))));
  const slope = (i) => (there([i, 1]) - there([i, -1])) / (2 * h);
  const curve = (i, j) => (there([i, 1], [j, 1]) - there([i, 1], [j, -1]) - there([i, -1], [j, 1])
    + there([i, -1], [j, -1])) / (4 * h * h);
  return sum(axes, (i) => Q.dipole[i] * slope(i) + sum(axes, (j) => Q.quad[i][j] * curve(i, j) / 3));
};
test('P4', () => {
  const X = fresh(), [P, Q] = FAR.map((atoms) => moments(X, atoms)), [, , es] = solve(X, FAR), due = coupled(P, Q);
  const steps = [1, 2, 3].map((k) => X.p_step(k));
  want('P4', steps.every((v) => Math.abs(v) < 1e-9), `the steps past the field are ${steps} hartree`);
  want('P4', Math.abs(es / due - 1) < 0.01, `E_es is ${es} hartree, and the dipoles' and quadrupoles' ${due}`);
  return `E_es ${es.toExponential(4)} hartree, ${(100 * (es / due - 1)).toFixed(2)}% off the dipoles' and `
    + `quadrupoles'; the other steps ${steps.map(sci).join(', ')}`;
});

// ---- P5: HF with H2, its sides exchanged, moved, and turned about z and then about x
test('P5', () => {
  const aboutZ = ([x, y, z]) => [0.6 * x - 0.8 * y, 0.8 * x + 0.6 * y, z];
  const aboutX = ([x, y, z]) => [x, 0.8 * y - 0.6 * z, 0.6 * y + 0.8 * z];
  const put = (f) => HF_H2.map((m) => m.map(([z, a, ...r]) => [z, a, ...f(r)]));
  const X = fresh(), first = solve(X, HF_H2), [a, b, ...rest] = first;
  return [['exchanged', [HF_H2[1], HF_H2[0]], [b, a, ...rest]],
    ['moved', put(([x, y, z]) => [x + 1.25, y - 0.5, z + 3]), first],
    ['turned', put((r) => aboutX(aboutZ(r))), first]].map(([name, pair, due]) => {
    const off = apart(solve(X, pair), due);
    want('P5', off < 1e-10, `${name}: an energy ${off} hartree off`);
    return `${name} ${sci(off)}`;
  }).join(', ') + ' hartree off';
});

// ---- P6: map4p.json against the engine's record. A row's place, its energies and what is formed from them are held
// to the files; two of the pairs, two of the walls and the charge are solved again.
if (NAMES.P6) test('P6', () => {
  const map = JSON.parse(readFileSync(join(here, 'map4p.json'), 'utf8')), X = fresh(), { pairs, walls } = Map4.jobs();
  want('P6', map.module === Map4.digest(wasmPath), `map4p.json is of the module ${map.module}`);
  want('P6', map.q === bits(Map4.charge(X)), `the charge ${map.q} is not the module's`);
  const file = (name) => JSON.parse(readFileSync(join(here, '..', name), 'utf8'));
  // the record's E_A, E_B, E_HL, E_no and E of a pair; its E_A, E_B, E_HL and E_es of a wall's geometry
  const ofPair = (row) => {
    const s = file(row.sector_source), { e_a0, e_b0, e_hl_undeformed } = s.sector ?? s;
    return [e_a0, e_b0, e_hl_undeformed, row.e_noct, row.e_exact];
  };
  const ofWall = ({ e_a0, e_b0, e_hl, e_es }) => [e_a0, e_b0, e_hl, e_es];
  // the largest miss of each energy
  const hold = (rows, list, names, pick, of, what) => {
    const most = names.map(() => 0);
    want('P6', rows.length === list.length, `${rows.length} ${what}, not ${list.length}`);
    list.forEach((job, i) => {
      const got = rows[i], same = (m) => bits(job[m]).join() === got[m].join();
      want('P6', got.node === job.node && same('donor') && same('acceptor'),
        `row ${i} of the ${what} is ${got.node}, not the record's ${job.node} or not in its place`);
      const e = got.energies.map(f64), due = of(job.row);
      pick(e).forEach((v, k) => {
        const off = Math.abs(v - due[k]);
        want('P6', off < 2e-9, `${job.node}: ${names[k]} is ${off} hartree off the record`);
        most[k] = Math.max(most[k], off);
      });
      const [a, b, es, hl, no, all] = e;
      if (e.length > 4) {
        want('P6', all <= no && no <= hl, `${job.node}: ${all}, ${no} and ${hl} are out of order`);
        want('P6', f64(got.de) === all - a - b && f64(got.ct) === all - no,
          `${job.node}: de or ct is not its energies'`);
      } else want('P6', f64(got.exch) === hl - a - b - es, `${job.node}: exch is not its energies'`);
    });
    return `${rows.length} ${what} off the record at the most by `
      + `${names.map((name, k) => `${name} ${sci(most[k])}`).join(', ')} hartree`;
  };
  const said = [hold(map.pairs, pairs, ['E_A', 'E_B', 'E_HL', 'E_no', 'E'],
    ([a, b, , hl, no, e]) => [a, b, hl, no, e], ofPair, 'pairs'),
  hold(map.walls, walls, ['E_A', 'E_B', 'E_HL', 'E_es'], ([a, b, es, hl]) => [a, b, hl, es], ofWall, 'walls')];
  // the shortest bond, the pair the engine held out of its fits, and a tilt and a twist of the walls
  const twice = [[map.pairs, pairs, 2], [map.pairs, pairs, 64], [map.walls, walls, 0], [map.walls, walls, 47]];
  const names = twice.map(([rows, list, i]) => {
    want('P6', bits(Map4.solve(X, list[i]).energies).join() === rows[i].energies.join(),
      `${list[i].node} solved again gives other energies`);
    return list[i].node;
  });
  return `${said.join('; ')}; solved again ${names.join(', ')}; the map took ${map.passes} passes, ${map.seconds} s, `
    + `${map.processor_seconds} s of the processors`;
});

// ---- P7: what B3 says of every refused call: its return, its code, one more counted, and no reading moved. A
// refused solve leaves the stages of the one before it; or none, where a molecule alone or the overlap of the two
// refused; or those it laid, where the passes over the pair ran out.
test('P7', () => {
  const X = fresh();
  const NONE = '000000'; // which of the six stages a refused solve leaves
  let n = 0, total = 0;
  const start = (pair, depth) => {
    lay(X, pair);
    n = 0;
    if (depth) want('P7', X.p_solve(depth) === 1, `the solve of ${pair.flat().length} nuclei refused, ${X.p_why()}`);
  };
  const no = (ret, code, stages, f, ...a) => {
    const before = record(X), got = X[f](...a), after = record(X), what = `${f}(${a})`;
    n++, total++;
    want('P7', got === ret && X.p_why() === code && X.p_refusals() === n,
      `${what}: ${got}, why ${X.p_why()}, refusals ${X.p_refusals()}, not ${ret}, ${code} and ${n}`);
    const free = (g) => /^(return|refusals|why)$/.test(g) || (stages !== 'stay' && /^stage/.test(g));
    const moved = FIELDS.filter((g, j) => before[j] !== after[j] && !free(g));
    want('P7', !moved.length, `${what}, refused with ${code}, moved ${moved.join(', ')}`);
    if (stages !== 'stay') {
      const left = after.slice(-6).map((s) => +(s !== EMPTY)).join('');
      want('P7', left === stages, `${what}, refused with ${code}, left the stages ${left}, not ${stages}`);
    }
  };
  const more = (side, ...atoms) => atoms.forEach((a) => {
    want('P7', X.p_atom(side, ...a) >= 0, `p_atom(${side}, ${a}) refused, ${X.p_why()}`);
  });
  // 5: no nucleus, none on the second side, none on the first
  for (const pair of [[[], []], [H2, []], [[], H2]]) { start(pair); no(0, 5, NONE, 'p_solve', 3); }
  // 1 to 4, beside two H2 that are solved: a bad word, a side that is neither, a place that is no number, and a
  // nucleus within 0.01 bohr of one of its own molecule or of the other
  start(TWO_H2, 3);
  const was = energies(X);
  for (const side of [0, 1]) {
    for (const za of [[2, 1], [-1, 1], [1, 0], [1, 513]]) no(-1, 1, 'stay', 'p_atom', side, ...za, 0, 0, 6);
    for (const za of [[0, 1], [11, 23], [92, 238]]) no(-1, 2, 'stay', 'p_atom', side, ...za, 0, 0, 6);
    for (const r of [[NaN, 0, 6], [0, NaN, 6], [0, 0, NaN], [Infinity, 0, 6], [0, -Infinity, 6], [0, 0, Infinity],
      [0, 0, 1.4078125], [0, 0.0099, 0], [3.0078125, 0, 0], [3, -0.0099, 1.4]]) {
      no(-1, 4, 'stay', 'p_atom', side, 1, 1, ...r);
    }
  }
  for (const side of [2, -1, 1000]) no(-1, 3, 'stay', 'p_atom', side, 1, 1, 0, 0, 6);
  no(-1, 1, 'stay', 'p_atom', 2, 2, 1, 0, 0, 6);
  no(-1, 3, 'stay', 'p_atom', 2, 1, 1, NaN, 0, 6);
  want('P7', X.p_atoms() === 4 && X.p_solve(3) === 1 && bits(energies(X)).join() === bits(was).join(),
    'the refused nuclei changed the four that stood');
  // the readers past their places
  want('P7', [-1, 6, 1000].every((k) => X.p_energy(k) === 0) && [-1, 4, 1000].every((k) => X.p_step(k) === 0),
    'an energy or a step past the last is not 0');
  want('P7', [-1, 6, 1000].every((k) => hex(X.p_stage(k)) === EMPTY), 'a stage past the last has bytes');
  // 10, 6 and 9 leave the solve before them whole: an electron without its pair, 17 orbitals on a side, 3,003 strings
  more(0, H(0, 3, 0));
  no(0, 10, 'stay', 'p_solve', 3);
  more(0, H(0, 3, 1.4), O(0, 0, 9), O(0, 0, 12), O(0, 0, 15));
  no(0, 6, 'stay', 'p_solve', 3);
  start(TWO_H2, 2);
  more(0, Be(0, 0, -9));
  more(1, Be(3, 0, -9));
  no(0, 9, 'stay', 'p_solve', 1);
  // the readings stand and the stages are gone: 10, a molecule whose lowest state is a triplet; 8, a water that 200
  // passes do not settle; 7, four hydrogens within 0.016 bohr of each other, all on one side or two on each
  start(TWO_H2, 3);
  more(1, C(3, 0, 9), H(4.5, 0, 10.25), H(1.5, 0, 10.25));
  no(0, 10, NONE, 'p_solve', 3);
  start([H2, [H(4, 0, 9), H(0, 4, 9)]], 3);
  more(1, O(0, 0, 9));
  no(0, 8, NONE, 'p_solve', 3);
  const near = 1 / 128, [left, right] = [[H(near, 0, 0), H(-near, 0, 0)], [H(0, near, 0), H(0, -near, 0)]];
  for (const side of [0, 1]) {
    start([left, [He(20, 0, 0)]], 3);
    more(side, ...right);
    no(0, 7, NONE, 'p_solve', 3);
  }
  // 8 for a pair that 100 passes do not settle, a third H2 at 0.012 bohr from the first: the product's stages stay
  start([H2, [H(4, 0, 0), H(4, 0, 1.4)]], 3);
  more(1, H(1.5 * near, 0, 0), H(1.5 * near, 0, 1.4));
  no(0, 8, '111100', 'p_solve', 3);
  // 3 at ten a side, which leaves room on the other
  start([upTo(10, (i) => H(0, 0, 1.5 * i)), []]);
  no(-1, 3, 'stay', 'p_atom', 0, ...H(0, 0, 15));
  more(1, H(4, 0, 0));
  X.p_init();
  want('P7', record(X).join() === [...Array(8).fill(0), ...bits(Array(12).fill(0)), ...Array(6).fill(EMPTY)].join(),
    'p_init leaves a reading');
  return `${total} refused calls`;
});

// ---- P8: the regime, and the tier below on this module: its own gate, red at its regime alone, which counts exports
const OWN = ['init', 'atom', 'solve', 'atoms', 'electrons', 'strings', 'dets', 'energy', 'step', 'passes', 'resid',
  'norm', 'refusals', 'why', 'stage'].map((s) => `p_${s}`);
test('P8', () => {
  want('P8', WebAssembly.Module.imports(module).length === 0, 'the module imports');
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want('P8', v.status === 0, `the validator: ${String(v.stderr || v.error).trim().split('\n').pop()}`);
  const told = (m) => WebAssembly.Module.exports(m).map((e) => e.name);
  const names = [...told(new WebAssembly.Module(readFileSync(join(here, 'kernel_s4e.wasm')))), ...OWN];
  const got = told(module), past = (p, q) => p.filter((x) => !q.includes(x));
  const extra = past(got, names), gone = past(names, got);
  want('P8', !extra.length && !gone.length, `exports: more, ${extra.join(' ')}; missing, ${gone.join(' ')}`);
  const below = spawnSync(process.execPath, [join(here, 'gate4e.mjs'), wasmPath, '--no-cost'], { encoding: 'utf8' });
  const lines = [...below.stdout.matchAll(/^(X\d) [^:]*: (PASS|FAIL)(.*)$/gm)];
  const red = lines.filter((l) => l[2] === 'FAIL');
  want('P8', lines.length === 8 && red.map((l) => l[1]).join() === 'X8' && /exports: more, p_/.test(red[0][3]),
    `gate4e.mjs: ${red.map((l) => l[0]).join('; ') || below.stderr.trim().split('\n').pop()}`);
  // the page map: no two regions meet, and the memory ends with the last. 00_memory.wat's comments give a region's
  // bytes behind its name, or behind the list of names that share the number; the head of 97p_pair4.wat has the
  // address between. Two regions stand inside another.
  const said = ['00_memory.wat', '97p_pair4.wat'].map((file) => {
    const lines = readFileSync(join(here, 'src_s4p', file), 'utf8').match(/^;;.*$/gm);
    return lines.map((l) => l.slice(2).trim()).join(' ');
  });
  const size = (name) => {
    const at = '(?: 0x[\\dA-F]+)?', list = `\\$${name}${at}(?:(?:,| and) \\$\\w+${at})*,?`;
    const form = new RegExp(`${/^H?[XWP]4E$/.test(name) ? 'the six vectors' : list}(?: stage \\d,)? ([1-9][\\d,]*)`);
    return +(said.map((text) => text.match(form)?.[1]).find(Boolean) ?? '0').replaceAll(',', '');
  };
  const INSIDE = { TRI4E: 'H4E', BASE4E: 'BOYS4E' }, regions = bases.filter((b) => b.at >= 0x7000000);
  let end = 0x7000000;
  for (const { name, at } of regions) {
    const bytes = size(name), hexAt = `$${name} at 0x${at.toString(16)}`;
    if (name in INSIDE) want('P8', at + bytes < end, `${hexAt} is not inside $${INSIDE[name]}`);
    else {
      want('P8', bytes > 0, `no comment gives $${name}'s bytes`);
      want('P8', at >= end && at % 64 === 0, `${hexAt} is not on 64 bytes past 0x${end.toString(16)}`);
      end = at + bytes;
    }
  }
  const pages = Math.ceil(end / 65536), [, least, most] = print.match(/\(memory \(;0;\) (\d+)(?: (\d+))?\)/) ?? [];
  want('P8', regions.length > 0 && +least === pages && +most === pages,
    `a memory of ${least} to ${most} pages, and the regions end on page ${pages}`);
  return `${regions.length} regions, ${pages} pages, ${got.length} exports; gate4e.mjs green but for its regime`;
});

// ---- P9: the cost
let cost = 'cost: not read';
if (NAMES.P9) test('P9', () => {
  const run = () => JSON.parse(spawnSync(process.execPath, [me, wasmPath, '--time'], { encoding: 'utf8' }).stdout);
  const runs = upTo(5, run), [pair, pass] = [0, 1].map((k) => mid(runs.map((r) => r[k])));
  want('P9', pass < 0.5 && pair < 14, `a pass ${pass} s against 0.5, two waters ${pair} s against 14`);
  cost = `cost: a pass over 1,002,001 determinants ${pass.toFixed(3)} s, bar 0.5; the energies of two waters `
    + `${pair.toFixed(1)} s, bar 14; the median of five processes`;
  return 'under both bars';
});

for (const [g, name] of Object.entries(NAMES)) {
  console.log(`${g} ${name}: ${g in fails ? 'FAIL' : 'PASS'} (${fails[g] ?? reads[g]})`);
}
const all = Object.keys(NAMES).length, green = all - Object.keys(fails).length;
console.log(`S4p kernel gates: ${green}/${all} (${records} records)`);
console.log(cost);
process.exit(green === all ? 0 : 1);
