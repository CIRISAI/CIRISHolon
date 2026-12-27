// The gate of what a third water adds (briefs/THIRD.md, part 5): the brief's Z1 to Z5 in seven tests.
// usage: node gate5z.mjs [kernel_s5z.wasm] [--no-cost] [--no-older] [--src dir]
//   the module is the first argument that is no flag
//   --no-cost leaves the times of Z6 unread; --no-older leaves out Z2's run of gate5y.mjs; --src names the folder
//   that holds the module's own fragments when it is not src_s5z/ (the planted faults').
// Z0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel5z_ref).
//   Z1 bits                the pins' records and the bytes that the fit writes (the brief's Z1)
//   Z2 nothing moved       S5y's gate on this module, the older files, the fork (the brief's Z1)
//   Z3 the fit             the fit by reflections, and the first map's last sixty under the numbers before them (Z0)
//   Z4 the sum             the term as the sum over every triple, moved pairs too, and its force as the slope (Z3)
//   Z5 no hole             descents of three waters and of eight (Z4)
//   Z6 the rest            refusals, regime and time (Z5)
//   Z7 the walk's triples  the sixty of walk5z.json, a walk of law 4's own that no row of the map holds (Z2, FZ3)
// The scripts are scripts5z.mjs's, repeated from the pins' calls and read once for every test. Z3 to Z5 hold the
// module to this file's own arithmetic: its own frames and numbers, its own triangle by reflections in the place of a
// normal matrix, its own sum over triples, its own slopes. A script that traps is read no further.
import { existsSync, readFileSync } from 'node:fs';
import { execFile, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './grow5z.mjs';
import * as G5 from './grow5y.mjs';
import * as L from './law5l.mjs';
import * as S from './scripts5z.mjs';
import * as T from './step_time5z.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const si = args.indexOf('--src'), SRC = si < 0 ? join(here, 'src_s5z') : resolve(args[si + 1]);
const named = args.find((a, i) => !a.startsWith('--') && (si < 0 || i !== si + 1));
const wasmPath = resolve(named ?? join(here, 'kernel_s5z.wasm'));
const COST = !args.includes('--no-cost'), OLDER = !args.includes('--no-older');
const NAMES = { Z1: 'bits', Z2: 'nothing moved', Z3: 'the fit', Z4: 'the sum', Z5: 'no hole',
  Z6: 'the rest', Z7: 'the walk\'s triples' };
const GATES = Object.keys(NAMES), fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
// a trap in the module is the test's red, and the tests after it still run
const test = (g, body) => { try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); } };
const file = (f) => readFileSync(join(here, f)), sci = (x, n = 1) => x.toExponential(n);
const most = (v) => v.reduce((a, b) => Math.max(a, Math.abs(b)), 0.0), sum = (v) => v.reduce((a, b) => a + b, 0.0);
for (const p of [wasmPath, join(here, 'pins5z.json')]) {
  if (!existsSync(p)) { console.log(`gate5z: ${p} is absent`); process.exit(1); }
}

const { bits, fromBits, hex64, u } = L, { pins } = S, field = (r, f) => r[S.FIELDS.indexOf(f)];
const mod = new WebAssembly.Module(readFileSync(wasmPath));
const words = (m, at, n) => Array.from({ length: n }, (_, i) => m.d.getFloat64(at + (8 * i), true));
const older = OLDER ? new Promise((done) => {
  const all = [join(here, 'gate5y.mjs'), wasmPath, '--no-cost', '--no-older'];
  execFile(process.execPath, all, { encoding: 'utf8', maxBuffer: 1 << 26 }, (e, out) => done(out));
}) : null;

// ---- Z6: the brief's codes on the script `refuse`, call by call ---------------------------------------------------
// the code beside each of the 104 calls after the opening two, L counted by the law's words, X by the crossing's, Y
// by the grown law's and Z by this module's; 0 for a call that is taken
const times = (n, s) => Array(n).fill(s).join(' ');
const REFUSED = [times(1, 'Z5'), times(6, 'Z6'), '0 Z5 0 L1', 'Z2', times(3, 'Z3'), 'Z4 Z6 0 Z4', times(5, '0'),
  times(5, '0 Z6 Z6'), 'Z6 Z6', 'Z7 Z7 Y7 L1 L3 L4 L4 0', 'L9 0 Z1 Y1 L2 0', times(15, 'L10 Z8'), '0 L10 0 0 0',
  times(3, '0 0 0'), '0 L1 0 0 0'].join(' ').split(' ');
const tally = { L: [0, 0], X: [0, 0], Y: [0, 0], Z: [0, 0], inits: 0, calls: 0, refused: 0 };
// what a refused call leaves as it was: the digests, and the bytes of the row, the table, the constants and the bank
const STAYS = [[S.ZROW5, S.ZROW_BYTES], [S.ZTAB5, S.ZTAB_BYTES], [S.ZCON5, S.ZCON_BYTES], [S.LBANK5, S.BANK_BYTES]];
const kept = ({ X, u8 }) => [X.l_digest(), X.m_state_digest(), X.k_digest(), X.x_hash(), X.y_hash(), X.z_hash(),
  ...STAYS.map(([at, n]) => Buffer.from(u8.slice(at, at + n)).toString('base64'))].join();
function readRefusal(m, name, i, r, before) {
  const code = REFUSED[i - 3], where = `refuse call ${i - 2} past the opening two, ${name}`, no = code !== '0';
  if (name === 'm_boot') tally.inits = 0;
  if (i < 3) return;
  tally.calls++;
  if (no) {
    const t = tally[code[0]];
    t[0]++; t[1] = Number(code.slice(1)); tally.refused++;
    if (name === 'l_dimer' || code === 'Z8') tally.inits++;
    want('Z6', kept(m) === before, `${where}: refused, and a digest or a byte of what the fit wrote moved`);
  }
  // the return of a reading that is taken is its own, and Z1 has it
  const real = S.REALS.includes(name), ret = real ? (no ? bits(0.0) : field(r, 'return'))
    : name === 'l_dimer' || name === 'z_lay' ? (no ? '0' : '1') : no ? '-1' : '0';
  const got = ['return', 'l_refusals', 'l_why', 'x_refusals', 'x_why', 'y_refusals', 'y_why', 'z_refusals', 'z_why',
    'm_init_refusals'];
  const mine = [ret, ...tally.L, ...tally.X, ...tally.Y, ...tally.Z, tally.inits];
  const theirs = got.map((f) => field(r, f));
  want('Z6', theirs.join() === mine.join(), `${where}: ${got} are ${theirs}, the brief's ${mine}`);
}

// ---- this file's own reading of the 18 numbers (B4) ---------------------------------------------------------------
// A water is nine coordinates in bohr, O, H, H. The four kinds of numbers, their places and their sizes, and the
// blocks of the matrix, each full, a row after a row.
const PHI = 18, OFF = [0, 8, 13, 16], LEN = [8, 5, 3, 2], AT = [0, 64, 89, 98], NUMS = 57, MATRIX = 102;
const FIELD_CUT = 14.0;
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
const over = (a, b) => [(a[1] * b[2]) - (a[2] * b[1]), (a[2] * b[0]) - (a[0] * b[2]), (a[0] * b[1]) - (a[1] * b[0])];
const from = (a, s, b, t) => [a[3 * s] - b[3 * t], a[(3 * s) + 1] - b[(3 * t) + 1], a[(3 * s) + 2] - b[(3 * t) + 2]];
// 1 up to `on`, 0 from two bohr past it
const fade = (r, on) => {
  const x = Math.min(1.0, Math.max(0.0, (r - on) / 2.0));
  return 1.0 - ((x ** 3) * ((10.0 - (15.0 * x)) + (6.0 * (x * x))));
};
// x across a water's arms, y out of its plane, z along its bisector, each of length 1 at the law's own shape
function frame({ x, z }, w) {
  const across = from(w, 1, w, 2).map((v) => v / (2.0 * x));
  const up = [0, 1, 2].map((c) => ((w[3 + c] + w[6 + c]) - (2.0 * w[c])) / (2.0 * z));
  return [across, over(up, across), up];
}
// what water i gathers from water j: own is the rate, the charge and the shape, fi and fj the two frames
function gathers(own, i, fi, j, fj) {
  const v = new Float64Array(PHI), arm = Math.sqrt((own.x ** 2) + (own.z ** 2)), [X, Y, Z] = fi;
  for (const [a, sign] of [[1, 1.0], [2, -1.0]]) {
    // given: the contact points from j's oxygen to i's hydrogen
    let d = from(i, a, j, 0), r = Math.sqrt(dot(d, d));
    if (r < 8.0) {
      const n = d.map((x) => x / r), s = fade(r, 6.0) * Math.exp(-own.rate * r), out = -dot(n, Y);
      const three = [s, s * (-dot(from(i, a, i, 0), n) / arm), s * dot(n, fj[2])];
      three.forEach((x, k) => { v[k] += x; v[8 + k] += sign * x; });
      v[14] += s * out; v[17] += sign * s * out;
    }
    // taken: from i's oxygen to j's hydrogen
    d = from(j, a, i, 0); r = Math.sqrt(dot(d, d));
    if (r < 8.0) {
      const n = d.map((x) => x / r), s = fade(r, 6.0) * Math.exp(-own.rate * r), nx = dot(n, X), ny = dot(n, Y);
      v[3] += s; v[4] += s * (-dot(from(j, a, j, 0), n) / arm); v[5] += s * dot(n, Z);
      v[11] += s * nx; v[13] += s * ny; v[16] += (s * nx) * ny;
    }
  }
  const oo = from(i, 0, j, 0), r = Math.sqrt(dot(oo, oo)), e = [0.0, 0.0, 0.0], on = fade(r, 12.0);
  if (r < 10.0) v[6] = fade(r, 8.0) * Math.exp(-1.4 * (r - 5.0));
  [-2.0 * own.q, own.q, own.q].forEach((q, k) => {
    const d = from(i, 0, j, k), f = q / (dot(d, d) ** 1.5);
    d.forEach((x, c) => { e[c] += f * x; });
  });
  v[12] = on * dot(e, X); v[15] = on * dot(e, Y); v[7] = on * dot(e, Z);
  return v;
}
// the matrix times a water's numbers, and a sum of products
function times18(C, v) {
  const out = new Float64Array(PHI);
  for (let q = 0; q < 4; q++) for (let a = 0; a < LEN[q]; a++) {
    let t = 0.0;
    for (let b = 0; b < LEN[q]; b++) t += C[AT[q] + (LEN[q] * a) + b] * v[OFF[q] + b];
    out[OFF[q] + a] = t;
  }
  return out;
}
const along = (a, b) => { let t = 0.0; for (let k = 0; k < PHI; k++) t += a[k] * b[k]; return t; };
// the oxygens inside the field's cut, across the sides of a box, or with none where side is 0
function pairsOf(at, side) {
  const out = [], one = (x) => (side ? side * Math.round(x / side) : 0.0);
  for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
    const d = from(at[i], 0, at[j], 0), sh = [one(d[0]), one(d[1])];
    const r2 = ((d[0] - sh[0]) ** 2) + ((d[1] - sh[1]) ** 2) + (d[2] ** 2);
    if (r2 < FIELD_CUT * FIELD_CUT) out.push([i, j, sh]);
  }
  return out;
}
// The plain sum over every triple: a water and each two of its neighbours, hartree. `gone` names the pairs that are
// left out, by their two waters. `only`, where it is given, names a water, and the sum holds the triples of its own
// and of its neighbours' numbers alone, which are all that a site of it moves.
function plain(own, C, at, pairs, { gone = () => false, only = -1 } = {}) {
  const near = at.map(() => []), frames = at.map((w) => frame(own, w));
  const about = new Set(only < 0 ? at.keys() : [only]);
  if (only >= 0) for (const [i, j] of pairs) if (i === only || j === only) { about.add(i); about.add(j); }
  for (const [i, j, [x, y]] of pairs) {
    if (gone(i, j) || !(about.has(i) || about.has(j))) continue;
    const there = at[j].map((v, c) => v + (c % 3 === 0 ? x : c % 3 === 1 ? y : 0.0));
    if (about.has(i)) near[i].push(gathers(own, at[i], frames[i], there, frames[j]));
    if (about.has(j)) near[j].push(gathers(own, there, frames[j], at[i], frames[i]));
  }
  let e = 0.0;
  for (const v of near) {
    const w = v.map((x) => times18(C, x));
    for (let k = 0; k < v.length; k++) for (let l = 0; l < k; l++) e += along(v[k], w[l]);
  }
  return e;
}
// the slope of the plain sum at coordinate c of water i, from four places about it
const NUDGE = 2 ** -10;
function slopeAt(own, C, at, pairs, i, c) {
  const here = at[i][c];
  const away = (k) => { at[i][c] = here + (k * NUDGE); return plain(own, C, at, pairs, { only: i }); };
  const g = ((8.0 * (away(1) - away(-1))) - (away(2) - away(-2))) / (12.0 * NUDGE);
  at[i][c] = here;
  return g;
}
const THREE = [[0, 1, [0.0, 0.0]], [0, 2, [0.0, 0.0]], [1, 2, [0.0, 0.0]]];
const watersOf = (c, by = 1.0) => Array.from({ length: c.length / 9 }, (_, i) => {
  return Array.from(c.slice(9 * i, (9 * i) + 9), (x) => x * by);
});

// ---- the five scripts, each on a new instance ---------------------------------------------------------------------
const fit = { fits: 0, z_const: [], z_number: [], z_left: [], z_doubt: [], z_triple: [], later: [], few: 0 };
const laid = { bare: false, with: new Map(), without: new Map() }, box = { calm: null, framed: null, frames: 0 };
let records = 0;
want('Z1', S.NAMES.join() === Object.keys(pins.scripts).join() && pins.fields.join() === S.FIELDS.join(),
  'the pins name other scripts or fields');
test('Z1', () => {
  for (const [n, v] of Object.entries(S.hashes(mod))) {
    want('Z1', BigInt(pins.hashes[n]) === v, `the hash ${n} is ${hex64(v)}, the pins' ${pins.hashes[n]}`);
  }
});
// what the fit writes, byte by byte against the pins', and the first word that is not theirs
const WRITES = [['ztab5', '$ZTAB5', S.ZTAB5], ['zcon5', '$ZCON5', S.ZCON5], ['record4', 'record 4', S.REC(4)]];
function readFit(m) {
  for (const [key, block, at] of WRITES) {
    const b = Buffer.from(pins[key], 'hex'), i = b.findIndex((x, o) => x !== m.u8[at + o]) >> 3;
    if (i < 0) continue;
    const mine = hex64(m.d.getBigUint64(at + (8 * i), true));
    want('Z1', false, `the fit's ${block}: its word ${i} is ${mine}, the pins' ${hex64(b.readBigUInt64LE(8 * i))}`);
  }
  Object.assign(fit, { rows: Array.from({ length: G.laidRows(m) }, (_, i) => G.rowOf(m, i)), unit: G.unitsOf(m),
    q: m.d.getFloat64(S.ZMAP5 + 8, true), alpha: words(m, S.ZMAP5 + 16, 3), shape: G5.shape(m) });
}
for (const nm of S.NAMES) test('Z1', () => {
  let before = '';
  const got = S.run(mod, nm, pins.hashes, {
    before: (m) => { if (nm === 'refuse') before = kept(m); },
    after: (m, i, s, r) => {
      const [name, [first, second]] = s;
      if (nm === 'refuse') test('Z6', () => readRefusal(m, name, i, r, before));
      if (nm === 'fit' && name === 'z_fit') {
        if (++fit.fits === 1) readFit(m); else if (fit.fits === 2) fit.few = first;
      } else if (nm === 'fit' && name.startsWith('z_') && fit.fits < 3) {
        (fit.fits === 1 ? fit[name] : fit.later).push(fromBits(field(r, 'return')));
      }
      if (nm === 'lay' && name === 'z_law') laid.bare = second === G.THIRD_OFF;
      if (nm === 'lay' && name === 'z_lay') {
        (laid.bare ? laid.without : laid.with).set(first, { e: m.X.m_e_pot(), f: words(m, S.F5, 27) });
      }
      // the box: its state before the window stands, and after the window's fourth call
      if (nm === 'box' && name === 'k_steps') box.calm = m.u8.slice();
      if (nm === 'box' && name === 'm_frame' && ++box.frames === 4) box.framed = m.u8.slice();
    },
  });
  const apart = S.apart(nm, got.recs);
  want('Z1', apart === null, apart);
  records += got.recs.length;
});
read('Z1', `${records} records, and the bytes that the fit writes`);
want('Z6', tally.calls === REFUSED.length && tally.refused === REFUSED.filter((x) => x !== '0').length,
  `${tally.calls} calls of refuse read, ${tally.refused} refused`);

// ---- Z3: the fit in this file's own arithmetic --------------------------------------------------------------------
const RATES = [0.7, 0.9, 1.1, 1.3, 1.5], RIDGES = [1e-6, 1e-5, 1e-4, 1e-3, 1e-2];
// the six lots of numbers of a triple: for each water the numbers it gathers from the other two
function lotsOf(own, c) {
  const w = watersOf(c), f = w.map((x) => frame(own, x)), of = (i, j) => gathers(own, w[i], f[i], w[j], f[j]);
  return [[of(0, 1), of(0, 2)], [of(1, 0), of(1, 2)], [of(2, 0), of(2, 1)]];
}
// the 57 columns of a triple, the corner of each of the three field's numbers left to the bending
function columnsOf(lots) {
  const v = [];
  for (let q = 0; q < 4; q++) for (let m = OFF[q], end = m + LEN[q]; m < end; m++) for (let n = m; n < end; n++) {
    if (m === n && [7, 12, 15].includes(m)) continue;
    v.push(sum(lots.map(([a, b]) => (m === n ? a[m] * b[m] : (a[m] * b[n]) + (a[n] * b[m])))));
  }
  return v;
}
const bentOf = ([ax, ay, az], lots) => -sum(lots.map(([a, b]) => (ax * a[12] * b[12]) + (ay * a[15] * b[15])
  + (az * a[7] * b[7])));
// a matrix by its columns goes to its triangle by reflections, in place, the side b with it
function triangle(A, b) {
  const n = b.length;
  A.forEach((a, j) => {
    let s = 0.0;
    for (let i = j; i < n; i++) s += a[i] * a[i];
    const r = a[j] > 0.0 ? -Math.sqrt(s) : Math.sqrt(s), top = a[j] - r;
    a[j] = top;
    for (const c of [...A.slice(j + 1), b]) {
      let t = 0.0;
      for (let i = j; i < n; i++) t += a[i] * c[i];
      t /= r * top;
      for (let i = j; i < n; i++) c[i] += t * a[i];
    }
    a[j] = r;
  });
}
// the fit of a list at a rate and at each ridge: the numbers, |L^-1 z|^2 of each row and the errors left out
function placesAt(list, own, alpha) {
  const lots = list.map((p) => lotsOf(own, p.c)), V = lots.map(columnsOf), n = list.length;
  const y = list.map((p, i) => p.e - bentOf(alpha, lots[i]));
  const s = Array.from({ length: NUMS }, (_, j) => 1.0 / Math.sqrt(sum(V.map((v) => v[j] * v[j])) / n));
  const Z = V.map((v) => v.map((x, j) => x * s[j]));
  const A = s.map((_, j) => Float64Array.from(Z, (z) => z[j])), b = Float64Array.from(y);
  triangle(A, b);
  return RIDGES.map((ridge) => {
    // the ridge's rows stand under the triangle, and one more run of reflections takes them in
    const R = A.map((a, j) => {
      const t = new Float64Array(2 * NUMS);
      t.set(a.subarray(0, j + 1)); t[NUMS + j] = Math.sqrt(ridge * n);
      return t;
    }), g = new Float64Array(2 * NUMS), x = new Float64Array(NUMS), h = [], left = [];
    g.set(b.subarray(0, NUMS));
    triangle(R, g);
    for (let i = NUMS - 1; i >= 0; i--) {
      let t = g[i];
      for (let k = i + 1; k < NUMS; k++) t -= R[k][i] * x[k];
      x[i] = t / R[i][i];
    }
    Z.forEach((z, i) => {
      const w = new Float64Array(NUMS);
      let e = -y[i], hh = 0.0;
      for (let k = 0; k < NUMS; k++) {
        let t = z[k];
        for (let j = 0; j < k; j++) t -= R[k][j] * w[j];
        w[k] = t / R[k][k]; hh += w[k] * w[k]; e += z[k] * x[k];
      }
      h.push(hh); left.push(e / (1.0 - hh));
    });
    return { h, left, numbers: Array.from(x, (v, j) => v * s[j]), square: sum(left.map((e) => e * e)) / n };
  });
}
// the numbers of a place in the matrix's order, each block full, the bending's corners with their sign turned
function matrixOf(numbers, [ax, ay, az]) {
  const C = new Float64Array(MATRIX), corner = [-az, -ax, -ay];
  let j = 0;
  for (let q = 0; q < 4; q++) for (let m = 0; m < LEN[q]; m++) for (let n = m; n < LEN[q]; n++) {
    const x = q < 3 && m === LEN[q] - 1 ? corner[q] : numbers[j++];
    C[AT[q] + (LEN[q] * m) + n] = x; C[AT[q] + (LEN[q] * n) + m] = x;
  }
  return C;
}
const ownAt = (rate) => ({ rate, q: fit.q, ...fit.shape });
test('Z3', () => {
  const { rows, alpha, z_const: K, z_number: N, unit: { E } } = fit, n = rows.length;
  const whole = [fit.z_left, fit.z_doubt, fit.z_triple].every((v) => v.length === n);
  L.need(n && K.length === 64 && N.length === MATRIX && whole, 'the fit\'s readings are not read');
  const grid = RATES.flatMap((rate) => placesAt(rows, ownAt(rate), alpha));
  const at = grid.reduce((b, g, i) => (g.square < grid[b].square ? i : b), 0);
  const rate = RATES[Math.floor(at / 5)], ridge = RIDGES[at % 5], g = grid[at];
  want('Z3', K[5] === at && Math.abs(K[1] - rate) < 1e-15 && Math.abs((K[2] / ridge) - 1.0) < 1e-15,
    `the least left-out error is at the rate ${rate} and the ridge ${ridge}, the module's at ${K[1]} and ${K[2]}`);
  const squares = grid.map((p, i) => Math.abs((K[8 + i] / p.square) - 1.0)), worst = squares.indexOf(most(squares));
  want('Z3', squares[worst] <= 1e-8, `at place ${worst} of the grid the mean square is ${K[8 + worst]}, this file's `
    + `${grid[worst].square}`);
  const C = matrixOf(g.numbers, alpha), own = ownAt(rate);
  const mine = rows.map((p) => plain(own, C, watersOf(p.c), THREE));
  const [a, b, c, e] = [g.left.map((v, i) => v - fit.z_left[i]), g.h.map((v, i) => v - fit.z_doubt[i]),
    mine.map((v, i) => v - fit.z_triple[i]), Array.from(C, (v, i) => (v - N[i]) / most(C))].map(most);
  // the fit's own condition is under 1e6 at the ridge it takes: 1e-12 hartree is a millionth of the least miss
  want('Z3', a <= 1e-12, `a left-out error is ${a} hartree off this file's`);
  want('Z3', b <= 1e-9, `a doubt is ${b} off this file's`);
  want('Z3', c <= 1e-13, `the term's energy of a triple is ${c} hartree off this file's`);
  want('Z3', e <= 1e-9, `a word of the matrix is ${e} of the largest off this file's`);
  read('Z3', `${n} triples; the least of ${grid.length} places is the rate ${rate} and the ridge ${ridge}, `
    + `${(Math.sqrt(g.square) * E).toFixed(3)} kJ/mol a triple left out, the mean squares within `
    + `${sci(squares[worst])} of this file's; the left-out errors within ${sci(a)} hartree, the doubts within `
    + `${sci(b)}, the term within ${sci(c)} hartree`);
  const { few, later } = fit;
  L.need(few && later.length === n - few, `${later.length} triples read past the first ${few}`);
  // the first map's rows stand first: its kinds are law 3's liquid and its ice
  const last = rows.slice(few, rows.filter((p) => p.k < 2).length), miss = last.map((p, i) => (later[i] - p.e) * E);
  const root = (v) => Math.sqrt(sum(v.map((x) => x * x)) / v.length), r = root(miss);
  want('Z3', r <= 0.61, `the first ${few} rows read the last ${last.length} within ${r} kJ/mol rms`);
  read('Z3', `the numbers of the first ${few} triples read the first map's last ${last.length}, of `
    + `${root(last.map((p) => p.e * E)).toFixed(3)} kJ/mol rms, within ${r.toFixed(3)}, the largest miss `
    + `${most(miss).toFixed(2)}; the bar is 0.61`);
});

// ---- Z7: the last round's own triples -----------------------------------------------------------------------------
test('Z7', () => {
  const m = G.start(mod, 4), { rows } = G.readMap(join(here, 'walk5z.json')), { E } = G.unitsOf(m), held = new Set();
  for (let i = 0; i < G.laidRows(m); i++) held.add(G.rowOf(m, i).c.join());
  want('Z7', rows.length === 60 && !rows.some((p) => held.has(p.c.join())), 'the map holds a triple of walk5z.json');
  const term = G.beside(m, rows, (i) => m.X.z_triple(i)), miss = term.map((x, i) => (x - rows[i].e) * E);
  const root = (v) => Math.sqrt(sum(v.map((x) => x * x)) / v.length), r = root(miss);
  const say = `${rows.length} triples of law 4's walk that no fit holds, of `
    + `${root(rows.map((p) => p.e * E)).toFixed(3)} kJ/mol rms: the term within ${r.toFixed(3)}, the largest miss `
    + `${most(miss).toFixed(2)}; the bar is 0.61`;
  want('Z7', r <= 0.61, say);
  read('Z7', say);
});

// ---- Z4: the sum over every triple --------------------------------------------------------------------------------
// The module's part of the third water is read as a difference: a step of the same bytes with the row of kind 8 and
// with its kind word 0. The kick and the drift read the forces of the pass before, so the two steps' places are one.
const twins = [];
function steps(bytes, n) {
  if (!twins.length) twins.push(G.start(mod, 4), G.start(mod, 4));
  return twins.map((m, i) => {
    m.u8.set(bytes);
    if (n > 1) m.X.m_advance(n - 1);
    const was = Array.from({ length: m.X.m_n() }, (_, q) => m.X.m_coarse(q) !== 0);
    if (i) m.d.setInt32(S.ZROW5, 0, true);
    m.X.m_advance(1);
    return { m, was, now: was.map((_, q) => m.X.m_coarse(q) !== 0), e: m.X.m_e_pot(), work: m.X.m_work(),
      f: words(m, S.F5, 9 * m.X.m_n()), r: words(m, S.R5, 9 * m.X.m_n()), side: m.X.m_side() };
  });
}
test('Z4', () => {
  const { unit: { E, L: A }, z_number: C, z_const: K } = fit, own = ownAt(K[1]);
  L.need(C.length === MATRIX && laid.with.size && laid.with.size === laid.without.size, 'no triple is laid');
  // the triples laid: the energy and the 27 forces
  const seen = { e: 0.0, f: 0.0, sum: 0.0, top: 0.0 };
  for (const [i, one] of laid.with) {
    const bare = laid.without.get(i), at = watersOf(fit.rows[i].c), e = plain(own, C, at, THREE) * E;
    seen.e = Math.max(seen.e, Math.abs((one.e - bare.e) - e));
    const f = one.f.map((x, q) => x - bare.f[q]);
    f.forEach((x, q) => {
      const g = -slopeAt(own, C, at, THREE, Math.floor(q / 9), q % 9) * (E / A);
      seen.f = Math.max(seen.f, Math.abs(x - g)); seen.top = Math.max(seen.top, Math.abs(x));
    });
    seen.sum = Math.max(seen.sum, most([0, 1, 2].map((c) => sum(f.filter((_, q) => q % 3 === c)))));
  }
  want('Z4', seen.e <= 1e-9, `a laid triple's third is ${seen.e} kJ/mol off the sum over its waters`);
  want('Z4', seen.f <= 1e-7, `a force of a laid triple is ${seen.f} kJ/mol a angstrom off the sum's slope`);
  want('Z4', seen.sum <= 1e-9, `the nine forces of a laid triple sum to ${seen.sum} kJ/mol a angstrom`);
  read('Z4', `${laid.with.size} triples laid: the third is the sum's within ${sci(seen.e)} kJ/mol and its forces, up `
    + `to ${seen.top.toFixed(0)} kJ/mol an angstrom, the slope within ${sci(seen.f)}`);
  // the box, no window
  L.need(box.calm && box.framed, 'the box is not walked');
  const [a, b] = steps(box.calm, 1), n = a.was.length;
  want('Z4', a.r.every((x, i) => x === b.r[i]), 'the two steps end in two places');
  let at = watersOf(a.r, 1.0 / A), pairs = pairsOf(at, a.side / A);
  const e = plain(own, C, at, pairs) * E, off = Math.abs((a.e - b.e) - e), told = Math.abs(a.m.X.z_energy() - e);
  want('Z4', off <= 1e-7 && told <= 1e-7, `over ${n} waters the pass adds ${a.e - b.e} kJ/mol and tells `
    + `${a.m.X.z_energy()}, the sum over every triple is ${e}`);
  want('Z4', a.m.X.z_kept(0) === pairs.length, `the pass keeps ${a.m.X.z_kept(0)} pairs, this file ${pairs.length}`);
  let worst = 0.0, top = 0.0;
  for (let k = 0; k < 45; k++) {
    const i = (37 * k) % n, c = (4 * k) % 9, f = a.f[(9 * i) + c] - b.f[(9 * i) + c];
    worst = Math.max(worst, Math.abs(f + (slopeAt(own, C, at, pairs, i, c) * (E / A))));
    top = Math.max(top, Math.abs(f));
  }
  want('Z4', worst <= 1e-6, `a force over ${n} waters is ${worst} kJ/mol a angstrom off the sum's slope`);
  read('Z4', `${n} waters, ${pairs.length} pairs: ${(e / n).toFixed(3)} kJ/mol a molecule by the pass and by the sum `
    + `over every triple, ${sci(off / n)} apart; 45 forces, up to ${top.toFixed(0)}, are the slope `
    + `within ${sci(worst)}`);
  // the window: of 120 steps the one that lets the most pairs out, and the one that takes the most in; the walk goes
  // on, to 1,200 steps, until it has both
  const scan = twinOf(box.framed), both = (v, i, j) => v[i] && v[j], peak = { out: { n: 0 }, in: { n: 0 } };
  for (let k = 2, was = scan(); k <= 120 || (k <= 1200 && !(peak.out.n && peak.in.n)); k++) {
    const now = scan(), all = pairsOf(watersOf(words(twins[0], S.R5, 9 * n), 1.0 / A), a.side / A);
    const moved = { out: all.filter(([i, j]) => both(now, i, j) && !both(was, i, j)).length,
      in: all.filter(([i, j]) => both(was, i, j) && !both(now, i, j)).length };
    for (const w of ['out', 'in']) if (moved[w] > peak[w].n) peak[w] = { n: moved[w], k };
    was = now;
  }
  L.need(peak.out.n && peak.in.n, 'no step of 1,200 lets pairs out, or none takes pairs in');
  const told2 = Object.entries(peak).map(([w, { n: count, k }]) => {
    const [c, d] = steps(box.framed, k);
    at = watersOf(c.r, 1.0 / A); pairs = pairsOf(at, c.side / A);
    const now = plain(own, C, at, pairs, { gone: (i, j) => both(c.now, i, j) }) * E;
    const then = plain(own, C, at, pairs, { gone: (i, j) => both(c.was, i, j) }) * E;
    const [eo, wo] = [Math.abs((c.e - d.e) - now), Math.abs((c.work - d.work) - (now - then))];
    want('Z4', eo <= 1e-7, `with a window the pass adds ${c.e - d.e} kJ/mol, the sum without the skipped pairs `
      + `${now}`);
    want('Z4', wo <= 1e-7, `the ledger takes ${c.work - d.work} kJ/mol of the third water's, the sum's change is `
      + `${now - then}`);
    return `${count} pairs ${w}: the sum without the skipped pairs is the pass's within ${sci(eo)} kJ/mol, and its `
      + `change of ${(now - then).toFixed(3)} is the ledger's within ${sci(wo)}`;
  });
  read('Z4', `with a window, ${told2.join('; ')}`);
});
// the first twin on these bytes, a step a call, and the waters outside the window after it
function twinOf(bytes) {
  const [m] = twins;
  m.u8.set(bytes);
  return () => { m.X.m_advance(1); return Array.from({ length: m.X.m_n() }, (_, q) => m.X.m_coarse(q) !== 0); };
}

// ---- Z5: no hole --------------------------------------------------------------------------------------------------
// Waters drawn at random in a ball, no two oxygens under 2.5 angstrom and no more than 30 kJ/mol a water, go down
// under law 4: the bath at 1 K takes what the fall gives, until the energy rests.
test('Z5', () => {
  const m = G.start(mod, 4), { X } = m, draw = G5.draws(9), { x, z } = G5.shape(m), { L: A } = G.unitsOf(m);
  const s = { x: x * A, z: z * A }, apart = (r) => G.nearest({ r, side: 64.0 }), ends = [];
  for (const [n, ball, count] of [[3, 3.0, 12], [8, 4.5, 4]]) for (let q = 0; q < count; q++) {
    for (let tries = 0, high = true; high; tries++) {
      L.need(tries < 100000, `no ${n} waters of 100,000 drawn stand apart`);
      const waters = [];
      for (let far = 0; waters.length < n && far < 200; far++) {
        const l = ball * Math.cbrt(draw.u()), o = draw.unit(3).map((v) => v * l);
        const w = G5.pairOf(s, draw.unit(4), o).slice(9);
        if (apart([...waters, w].flat()) >= 2.5) waters.push(w);
      }
      if (waters.length < n) continue;
      G.layWaters(m, waters);
      high = !(X.m_e_pot() <= 30.0 * n);
    }
    const start = X.m_e_pot() / n;
    let e = Infinity, now = X.m_e_pot(), low = apart(G.placesOf(m)), ps = 0;
    X.m_set_bath(1, 1.0, 0.02);
    for (; (ps < 5 || e - now >= 1e-3) && ps < 60; ps++) {
      e = now;
      for (let k = 0; k < 10; k++) { X.m_advance(40); low = Math.min(low, apart(G.placesOf(m))); }
      now = X.m_e_pot();
    }
    ends.push({ n, start, e: now / n, r: apart(G.placesOf(m)), low, ps, third: X.z_energy() / n });
  }
  const bad = ends.find((v) => !(v.r >= 2.4) || !Number.isFinite(v.e));
  want('Z5', !bad, `a descent of ${bad?.n} waters ends at ${bad?.e} kJ/mol a water with two oxygens ${bad?.r} `
    + 'angstrom apart');
  const of = (n) => {
    const v = ends.filter((t) => t.n === n), least = v.reduce((a, b) => (b.e < a.e ? b : a));
    return `${v.length} descents of ${n} waters from ${Math.max(...v.map((t) => t.start)).toFixed(0)} kJ/mol a water `
      + `at the most end with no two oxygens under ${Math.min(...v.map((t) => t.r)).toFixed(3)} angstrom, the lowest `
      + `at ${least.e.toFixed(2)} kJ/mol a water, ${least.third.toFixed(2)} of it the third's`;
  };
  read('Z5', `${of(3)}; ${of(8)}; on the way no two under ${Math.min(...ends.map((t) => t.low)).toFixed(3)}`);
});

// ---- Z2: the older bytes, and the fork ----------------------------------------------------------------------------
// a water text as its forms: a form is a list of words and of forms, and a comment is none
function forms(text) {
  const open = [[]];
  for (const [w] of text.matchAll(/;;[^\n]*|"(?:[^"\\]|\\.)*"|[()]|[^\s()";]+/g)) {
    if (w === '(') open.push([]);
    else if (w === ')') { const f = open.pop(); open.at(-1).push(f); }
    else if (!w.startsWith(';;')) open.at(-1).push(w);
  }
  return new Map(open[0].map((f, i) => [f[0] === 'func' || f[0] === 'global' ? f[1] : `form ${i}, ${f[0]}`, f]));
}
// B7's edits taken back: in $m_forces the words that the third water's pairs, its call and its part of the ledger
// use; in $m_grown_bad the second law that a row of kind 7 stands under; in $m_tables_bad the rule of the row of 8
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const LAW = ['i32.load', 'offset=0', ['global.get', '$LW5']];
const NEW = ['$third', '$cut3', '$over3', '$kept', '$moved', '$kp', '$gone', '$m_third_bad'];
const PART = ['f64.sub', ['local.get', '$pe_in'], ['local.get', '$pe_out']];
const is = (k) => ['i32.eq', LAW, ['i32.const', String(k)]];
const names = (f) => (Array.isArray(f) ? f.some(names) : NEW.includes(f));
const back = (f) => {
  if (!Array.isArray(f)) return f;
  if (same(f, ['local.get', '$gone'])) return PART;
  if (same(f, ['i32.eqz', ['i32.or', is(3), is(4)]])) return ['i32.ne', LAW, ['i32.const', '3']];
  // an edit's own word, or an arm that held nothing else
  const gone = (x) => (x[0] === 'if' && same(x.at(-1), ['then']))
    || (['local', 'local.set', 'if'].includes(x[0]) && names(x));
  return f.map(back).filter((x) => !(Array.isArray(x) && gone(x)));
};
test('Z2', () => {
  const sha = (b) => createHash('sha256').update(b).digest('hex');
  for (const l of ['pins5x.sha256', 'pins5y.sha256', 'pins5z.sha256'].filter((f) => existsSync(join(here, f)))) {
    for (const row of file(l).toString().trim().split('\n')) {
      const [is, f] = row.trim().split(/\s+/);
      want('Z2', sha(file(f)) === is, `${f} is not the bytes that ${l} lists`);
    }
  }
  const old = forms(file('src_s5y/99_water5.wat').toString());
  const fork = forms(readFileSync(join(SRC, '99_water5.wat'), 'utf8'));
  const added = [...fork.keys()].filter((n) => !old.has(n)), edited = [];
  const EDITED = ['$m_forces', '$m_grown_bad', '$m_tables_bad'];
  want('Z2', added.join() === '$m_third_bad', `the fork adds ${added}`);
  for (const [n, f] of old) {
    const now = fork.get(n) ?? [];
    if (same(now, f)) continue;
    edited.push(n);
    want('Z2', EDITED.includes(n), `${n} is outside B7's edits, and the fork changes it`);
    want('Z2', same(back(now), f), `${n} differs from the grown law's by more than B7's edits`);
  }
  want('Z2', same(edited, EDITED), `the fork changes ${edited.join(', ') || 'nothing'}`);
  read('Z2', `the fork is the grown law's ${old.size} forms with B7's edits in ${edited.join(', ')} and the rule `
    + `${added}`);
});

// ---- Z6, on: the regime -------------------------------------------------------------------------------------------
test('Z6', () => {
  const namesOf = (m) => WebAssembly.Module.exports(m).map((e) => e.name), got = namesOf(mod);
  const all = [...namesOf(new WebAssembly.Module(file('kernel_s5y.wasm'))), ...['fit', 'law', 'lay', 'triple', 'left',
    'doubt', 'number', 'const', 'energy', 'kept', 'hash', 'refusals', 'why'].map((n) => `z_${n}`)];
  want('Z6', same([...got].sort(), [...all].sort()),
    `the exports: more ${got.filter((x) => !all.includes(x))}, missing ${all.filter((x) => !got.includes(x))}`);
  want('Z6', WebAssembly.Module.imports(mod).length === 0, 'the module imports');
  const { memory } = S.fresh(mod).X, pages = memory.buffer.byteLength / 65536;
  let grew = true;
  try { memory.grow(1); } catch { grew = false; }
  want('Z6', pages === S.PAGES && !grew, `the memory holds ${pages} pages${grew ? ' and grows' : ''}`);
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want('Z6', v.status === 0, `wasm-tools validate: ${String(v.stderr || v.error).trim().slice(0, 200)}`);
  const text = spawnSync('wasm-tools', ['print', wasmPath], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout;
  const base = Object.fromEntries([...text.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)]
    .map((m) => [m[1], Number(m[2]) >>> 0]));
  const regions = Object.entries({ LW5: [S.LW5, 256], LBANK5: [S.LBANK5, S.BANK_BYTES],
    LNODE5: [S.LNODE5, S.NODE_BYTES], XW5: [S.XW5, 64], XSCR5: [S.XSCR5, 768], XTAB5: [S.XTAB5, 3072],
    XCON5: [S.XCON5, 1024],
    XMAP5: [S.XMAP5, S.MAP_BYTES], XWORK5: [S.XWORK5, 589824], YW5: [S.YW5, 64], YTAB5: [S.YTAB5, S.YTAB_BYTES],
    YSCR5: [S.YSCR5, 640], YCON5: [S.YCON5, S.YCON_BYTES], YMAP5: [S.YMAP5, S.YMAP_BYTES],
    YWORK5: [S.YWORK5, S.YWORK_BYTES], ZW5: [S.ZW5, 64], ZROW5: [S.ZROW5, S.ZROW_BYTES],
    ZTAB5: [S.ZTAB5, S.ZTAB_BYTES], ZCON5: [S.ZCON5, S.ZCON_BYTES], ZSCR5: [S.ZSCR5, 1024],
    ZMAP5: [S.ZMAP5, S.ZMAP_BYTES],
    ZWORK5: [S.ZWORK5, S.ZWORK_BYTES], ZMOL5: [S.ZMOL5, S.ZMOL_BYTES], ZDIF5: [S.ZDIF5, S.ZDIF_BYTES],
    ZPAIR5: [S.ZPAIR5, S.ZPAIR_BYTES], ZNEAR5: [S.ZNEAR5, S.ZNEAR_BYTES] });
  regions.forEach(([n, [a, size]], i) => {
    want('Z6', base[n] === a && a % 64 === 0, `the base ${n} is ${base[n]}, the map's ${a}`);
    const [next, [end]] = regions[i + 1] ?? ['the end', [S.PAGES * 65536]];
    want('Z6', a + size <= end, `${n} runs into ${next}`);
    for (const [o, at] of Object.entries(base)) {
      want('Z6', regions.some(([r]) => r === o) || !(at >= a && at < a + size), `the base ${o} stands inside ${n}`);
    }
  });
  read('Z6', `${tally.refused} refused of ${tally.calls} calls; ${got.length} exports, ${pages} pages, no import`);
});

// ---- Z2's older gate, and Z6's times ------------------------------------------------------------------------------
if (older) {
  const out = await older, line = (w) => [...out.matchAll(new RegExp(`^(Y\\d+) [^:]*: ${w}`, 'gm'))].map((m) => m[1]);
  want('Z2', line('FAIL').join() === 'Y7' && line('PASS').length === 6,
    `gate5y.mjs on this module: red ${line('FAIL')}, ${line('PASS').length} green`);
  read('Z2', `gate5y.mjs green but ${line('FAIL')}, which holds S5y's own exports and memory`);
} else read('Z2', 'gate5y.mjs not run (--no-older)');
let cost = 'not read (--no-cost)';
if (COST) test('Z6', () => {
  const c = T.costs(wasmPath);
  want('Z6', c.law4_over_law3 <= 1.6, `FZ1: the step under law 4 is ${c.law4_over_law3} of law 3's`);
  want('Z6', c.same === 1, 'this module and the grown one part under law 3');
  read('Z6', `law 4 over law 3 ${c.law4_over_law3.toFixed(2)}, the bar 1.6`);
  cost = T.costLine(c);
}); else read('Z6', 'the times not read (--no-cost)');

for (const g of GATES) {
  console.log(`${g} ${NAMES[g]}: ${g in fails ? `FAIL (${fails[g]})` : `PASS (${(reads[g] ?? []).join('; ')})`}`);
}
const green = GATES.filter((g) => !(g in fails)).length, seconds = ((performance.now() - t0) / 1000).toFixed(0);
console.log(`the gate took ${seconds} s`);
console.log(`S5z kernel gates: ${green}/${GATES.length} (${records} records)`);
console.log(`cost: ${cost}`);
process.exit(green === GATES.length ? 0 : 1);
