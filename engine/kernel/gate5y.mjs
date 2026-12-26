// The gate of the contact's function and its fit (briefs/GROWN.md, part 5, Y1 to Y8).
// usage: node gate5y.mjs [kernel_s5y.wasm] [--no-cost] [--no-older] [--src dir]
//   --no-cost leaves Y8 unread; --no-older leaves out Y2's run of gate5x.mjs; --src names the folder that holds the
//   module's own fragments when it is not src_s5y/ (the planted faults').
// Y0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel5y_ref).
// The scripts are scripts5y.mjs's, repeated from the pins' calls and read once for Y1, Y3, Y4, Y5 and Y7. Y3 to Y6
// hold the module to this file's own arithmetic: its own contacts and rows, its own triangles by reflections in the
// place of a normal matrix, its own slopes, its own placements. A script that traps is read no further.
import { existsSync, readFileSync } from 'node:fs';
import { execFile, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './grow5y.mjs';
import * as L from './law5l.mjs';
import * as S from './scripts5y.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const si = args.indexOf('--src'), SRC = si < 0 ? join(here, 'src_s5y') : resolve(args[si + 1]);
const wasmPath = resolve(args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s5y.wasm'));
const COST = !args.includes('--no-cost'), OLDER = !args.includes('--no-older');
const NAMES = { Y1: 'bits', Y2: 'nothing moved', Y3: 'the fit', Y4: 'the walks\' pairs', Y5: 'the force',
  Y6: 'no hole', Y7: 'refusals and regime', Y8: 'cost' };
const GATES = Object.keys(NAMES).filter((g) => g !== 'Y8' || COST), fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
// a trap in the module is the test's red, and the tests after it still run
const test = (g, body) => { try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); } };
const file = (f) => readFileSync(join(here, f)), sci = (x, n = 1) => x.toExponential(n);
const most = (v) => v.reduce((a, b) => Math.max(a, Math.abs(b)), 0.0), sum = (v) => v.reduce((a, b) => a + b, 0.0);
for (const p of [wasmPath, join(here, 'pins5y.json')]) {
  if (!existsSync(p)) { console.log(`gate5y: ${p} is absent`); process.exit(1); }
}

const { bits, fromBits, hex64, I64, u } = L, { pins } = S, field = (r, f) => r[S.FIELDS.indexOf(f)];
const mod = new WebAssembly.Module(readFileSync(wasmPath));
const words = (m, at, n) => Array.from({ length: n }, (_, i) => m.d.getFloat64(at + (8 * i), true));
const older = OLDER ? new Promise((done) => {
  const all = [join(here, 'gate5x.mjs'), wasmPath, '--no-cost', '--no-older'];
  execFile(process.execPath, all, { encoding: 'utf8', maxBuffer: 1 << 26 }, (e, out) => done(out));
}) : null;

// ---- Y7: B3's and B6's list of refuse, call by call ---------------------------------------------------------------
// the code beside each of the 76 calls after the opening two, L counted by the law's words, X by the crossing's and
// Y by this module's; 0 for a call that is taken
const REFUSED = [...'Y5 Y6 Y6 Y6 Y6 Y6 0 L1 Y2 Y3 Y3 Y3 Y4 Y6 0 Y4 0 0 0 0 0 0'.split(' '),
  ...'Y6 Y6 0 Y6 Y6 0 Y6 Y6 0 Y6 Y6 0 Y6 Y6 Y7 Y7 X4 L1 L3 L4 L4 0 L9 0 Y1 X1 L2 0'.split(' '),
  ...Array(12).fill('L10'), ...'0 L10 0 0 0 0 L10 0 0 0 0 L1 0 0'.split(' ')];
const tally = { L: [0, 0], X: [0, 0], Y: [0, 0], inits: 0, calls: 0, refused: 0 };
// what a refused call leaves as it was: the digests, and the bytes of the table, the constants and the bank
const BANK = 1312, STAYS = [[S.YTAB5, S.YTAB_BYTES], [S.YCON5, S.YCON_BYTES], [S.LBANK5, BANK]];
const kept = ({ X, u8 }) => [X.l_digest(), X.m_state_digest(), X.k_digest(), X.x_hash(), X.y_hash(),
  ...STAYS.map(([at, n]) => Buffer.from(u8.slice(at, at + n)).toString('base64'))].join();
function readRefusal(m, name, i, r, before) {
  const code = REFUSED[i - 3], where = `refuse call ${i - 2} past the opening two, ${name}`, no = code !== '0';
  if (name === 'm_boot') tally.inits = 0;
  if (i < 3) return;
  tally.calls++;
  if (no) {
    const t = tally[code[0]];
    t[0]++; t[1] = Number(code.slice(1)); tally.refused++;
    if (name === 'l_dimer') tally.inits++;
    want('Y7', kept(m) === before, `${where}: refused, and a digest or a byte of what the fit wrote moved`);
  }
  // the return of a reading that is taken is its own, and Y1 has it
  const real = S.REALS.includes(name), ret = real ? (no ? bits(0.0) : field(r, 'return'))
    : name === 'l_dimer' || name === 'k_column' ? (no ? '0' : '1') : no ? '-1' : '0';
  const got = ['return', 'l_refusals', 'l_why', 'x_refusals', 'x_why', 'y_refusals', 'y_why', 'm_init_refusals'];
  const mine = [ret, ...tally.L, ...tally.X, ...tally.Y, tally.inits], theirs = got.map((f) => field(r, f));
  want('Y7', theirs.join() === mine.join(), `${where}: ${got} are ${theirs}, the brief's ${mine}`);
}

// ---- Y5: the eighteen forces of a laid pair against the slopes of the module's own energy -------------------------
// A pair stands on an instance beside the script's as the last of the list, in angstrom, with 1 for the list's unit.
// A site moves by h and by 2 h each way. The third derivative's part of the slope at h is a third of the difference
// of the two slopes, and the bar is twice it and the rounding of two energies over 2 h.
const H = 2 ** -14, ROUND = 2 ** -20, PAIR = 144, LAST = S.LNODE5 + S.NODE_BYTES - PAIR;
const beside = { off: null, m: null, head: 0n }, seen = { n: 0, part: 0.0, off: 0.0, most: 0.0, sum: 0.0 };
function energyOf(off, R) {
  if (!beside.m) {
    beside.m = G.start(mod, 3, off); beside.off = off;
    beside.m.d.setFloat64(S.LNODE5 + 8, 1.0, true);
    beside.head = L.fnv(beside.m.u8, S.LNODE5, S.NODE_BYTES - PAIR);
  }
  const { m } = beside;
  if (beside.off !== off) { G.lay(m, 3, off); beside.off = off; }
  R.forEach((x, i) => m.d.setFloat64(LAST + (8 * i), x, true));
  G.taken(m, m.X.l_dimer(64, 0.0, 0.0, 0.0, I64(L.fnv(m.u8, LAST, PAIR, beside.head))) === 1, 'l_dimer(64)');
  return m.X.m_e_pot();
}
function readForce(R, F, e, off, where) {
  want('Y5', bits(energyOf(off, R)) === bits(e), `${where}: laid from its own sites the pair has another energy`);
  const all = most([0, 1, 2].map((c) => sum([0, 1, 2, 3, 4, 5].map((a) => F[(3 * a) + c])))), size = most(F);
  want('Y5', all <= (1024 * u) * Math.max(size, 1024.0), `${where}: the forces sum to ${all} kJ/mol a angstrom`);
  for (let i = 0; i < 18; i++) {
    const slope = (h) => {
      const hi = R.slice(), lo = R.slice();
      hi[i] += h; lo[i] -= h;
      return (energyOf(off, lo) - energyOf(off, hi)) / (hi[i] - lo[i]);
    };
    const one = slope(H), two = slope(2.0 * H), third = (two - one) / 3.0, apart = Math.abs(F[i] - one);
    const bar = (2.0 * Math.abs(third)) + ROUND;
    want('Y5', apart <= bar, `${where}: force ${i} is ${F[i]}, the energy's slope ${one}, `
      + `${(apart / bar).toFixed(2)} of the bar`);
    seen.part = Math.max(seen.part, apart / bar);
    seen.off = Math.max(seen.off, Math.abs(F[i] - (one - third)));
  }
  seen.n++; seen.most = Math.max(seen.most, size); seen.sum = Math.max(seen.sum, all);
}

// ---- the seven scripts, each on a new instance --------------------------------------------------------------------
const FORCED = ['nodes', 'turn', 'sweep'], SCR5 = 0x1F39000;
const fit = { fits: 0, y_const: [], y_number: [], y_left: [], y_doubt: [], y_pair: [], later: [], few: 0 };
let records = 0;
want('Y1', S.NAMES.join() === Object.keys(pins.scripts).join() && pins.fields.join() === S.FIELDS.join(),
  'the pins name other scripts or fields');
test('Y1', () => {
  for (const [n, v] of Object.entries(S.hashes(mod))) {
    want('Y1', BigInt(pins.hashes[n]) === v, `the hash ${n} is ${hex64(v)}, the pins' ${pins.hashes[n]}`);
  }
});
// what the fit writes, byte by byte against the pins', and the first word that is not theirs
const WRITES = [['ytab5', '$YTAB5', S.YTAB5], ['ycon5', '$YCON5', S.YCON5], ['record3', 'record 3', S.REC(3)]];
function readFit(m) {
  for (const [key, block, at] of WRITES) {
    const b = Buffer.from(pins[key], 'hex'), i = b.findIndex((x, o) => x !== m.u8[at + o]) >> 3;
    if (i < 0) continue;
    const mine = hex64(m.d.getBigUint64(at + (8 * i), true));
    want('Y1', false, `the fit's ${block}: its word ${i} is ${mine}, the pins' ${hex64(b.readBigUInt64LE(8 * i))}`);
  }
  Object.assign(fit, { rows: Array.from({ length: G.laidRows(m) }, (_, i) => G.rowOf(m, i)), bare: G.bare(m),
    unit: L.bankRecord(m.d, 1), shape: G.shape(m) });
}
for (const nm of S.NAMES) test('Y1', () => {
  let before = '', drawn = '';
  const got = S.run(mod, nm, pins.hashes, {
    before: (m) => { if (nm === 'refuse') before = kept(m); if (nm === 'fit') drawn = words(m, SCR5, 18).join(); },
    after: (m, i, s, r) => {
      const [name, [first]] = s, where = `${nm} call ${i}, ${S.text(s)}`;
      if (nm === 'refuse') test('Y7', () => readRefusal(m, name, i, r, before));
      if (nm === 'fit' && name === 'y_fit') {
        if (++fit.fits === 1) readFit(m); else if (fit.fits === 2) fit.few = first;
      } else if (nm === 'fit' && S.REALS.includes(name) && fit.fits < 3) {
        (fit.fits === 1 ? fit[name] : fit.later).push(fromBits(field(r, 'return')));
      }
      // y_pair asks for a pair's energy alone, as the pass does of an Out pair: no force enters the pair's scratch
      if (nm === 'fit' && name === 'y_pair') {
        want('Y5', words(m, SCR5, 18).join() === drawn, `${where}: the energy alone is asked, and a force is there`);
      }
      if (!FORCED.includes(nm) || name !== 'l_dimer' || field(r, 'return') !== '1') return;
      test('Y5', () => readForce(words(m, S.R5, 18), words(m, S.F5, 18), m.X.m_e_pot(), m.X.l_off(), where));
    },
  });
  const apart = S.apart(nm, got.recs);
  want('Y1', apart === null, apart);
  records += got.recs.length;
});
read('Y1', `${records} records, and the bytes that the fit writes`);
const due = sum(FORCED.map((nm) => pins.calls[nm].filter(([name]) => name === 'l_dimer').length));
want('Y5', seen.n === due, `${seen.n} pairs read of ${due}`);
read('Y5', `${seen.n} pairs of waters by ${72 * seen.n} energies: a force stands within ${sci(seen.off)} kJ/mol a `
  + `angstrom of the slope with the third derivative's part out, and within ${seen.part.toFixed(2)} of its bar; the `
  + `largest is ${seen.most.toFixed(0)}; the six sites' sum is ${sci(seen.sum)} at most`);
want('Y7', tally.calls === REFUSED.length && tally.refused === REFUSED.filter((x) => x !== '0').length,
  `${tally.calls} calls of refuse read, ${tally.refused} refused`);

// ---- this file's own reading of a row: the contacts, the 136 sums, the remainder, the weight ----------------------
const NUMS = 136, KT = 9.278758e-4, CONTACTS = [[1, 3], [2, 3], [4, 0], [5, 0]], MONO = [];
for (let d = 0; d < 3; d++) for (let b = 0; b + (2 * d) <= 5; b++) {
  for (let i = 0; i + b + (2 * d) <= 5; i++) MONO.push([i, b, d]);
}
const at3 = (c, s) => c.slice(3 * s, (3 * s) + 3), less = (a, b) => a.map((x, i) => x - b[i]);
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
const unit = (a) => { const l = Math.sqrt(dot(a, a)); return a.map((x) => x / l); };
const over = (a, b) => [0, 1, 2].map((i) => (a[(i + 1) % 3] * b[(i + 2) % 3]) - (a[(i + 2) % 3] * b[(i + 1) % 3]));
// the hydrogen h and the oxygen o it points at: the length, the cosine at h, the cosine on the bisector of o's two
// hydrogens, and 2 (u n)^2 + p^2 - 1 by the normal of o's molecule
function four(c, [h, o]) {
  const O = at3(c, o), v = less(at3(c, h), O), way = unit(v), [one, two] = [1, 2].map((i) => less(at3(c, o + i), O));
  const p = dot(way, unit(one.map((x, i) => x + two[i]))), n = dot(way, unit(over(one, two)));
  return [Math.sqrt(dot(v, v)), -dot(unit(less(at3(c, 3 - o), at3(c, h))), way), p, ((2.0 * n * n) + (p * p)) - 1.0];
}
const fade = (r) => {
  const x = Math.max(0.0, (r - 6.0) / 2.0);
  return 1.0 - ((x ** 3) * ((10.0 - (15.0 * x)) + (6.0 * (x * x))));
};
const own = ({ e, c }) => ({ y: e - fit.bare(c), w: 1.0 / (1.0 + (Math.max(0.0, e) / (4.0 * KT))),
  f: CONTACTS.map((k) => four(c, k)).filter(([r]) => r < 8.0)
    .map(([r, a, p, w]) => ({ r, t: MONO.map(([i, b, d]) => fade(r) * ((a ** i) * (p ** b) * (w ** d))) })) });
function sums({ f }, rate) {
  const v = new Float64Array(NUMS);
  for (const { r, t } of f) for (let j = 0; j < NUMS; j++) {
    v[j] += Math.exp(-(rate * (1 + Math.floor(j / MONO.length))) * r) * t[j % MONO.length];
  }
  return v;
}
// ---- and its own fit: a matrix by its columns goes to its triangle by reflections, in place, the side b with it ---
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
// the scaled and weighted rows of a list at a rate, and at each ridge the numbers, |L^-1 z|^2 and the errors left out
function placesAt(list, rate, ridges) {
  const V = list.map((p) => sums(p, rate)), n = list.length;
  const s = Array.from({ length: NUMS }, (_, j) => 1.0 / Math.sqrt(sum(V.map((v) => v[j] * v[j])) / n));
  const Z = V.map((v, i) => v.map((x, j) => (x * s[j]) * list[i].w)), wy = list.map((p) => p.w * p.y);
  const A = s.map((_, j) => Float64Array.from(Z, (z) => z[j])), b = Float64Array.from(wy);
  triangle(A, b);
  return ridges.map((ridge) => {
    const T = A.map((a, j) => {
      const t = new Float64Array(2 * NUMS);
      t.set(a.subarray(0, j + 1)); t[NUMS + j] = Math.sqrt(ridge * NUMS);
      return t;
    }), g = new Float64Array(2 * NUMS), x = new Float64Array(NUMS), q = new Float64Array(NUMS), h = [], left = [];
    g.set(b.subarray(0, NUMS));
    triangle(T, g);
    for (let i = NUMS - 1; i >= 0; i--) {
      let t = g[i];
      for (let k = i + 1; k < NUMS; k++) t -= T[k][i] * x[k];
      x[i] = t / T[i][i];
    }
    Z.forEach((z, i) => {
      let e = -wy[i], hh = 0.0;
      for (let k = 0; k < NUMS; k++) {
        const c = T[k];
        let t = z[k];
        for (let j = 0; j < k; j++) t -= c[j] * q[j];
        q[k] = t / c[k]; hh += q[k] * q[k]; e += z[k] * x[k];
      }
      h.push(hh); left.push(e / (1.0 - hh));
    });
    return { V, Z, s, wy, h, left, square: sum(left.map((e) => e * e)) / n };
  });
}

// ---- Y3: the fit --------------------------------------------------------------------------------------------------
const RATES = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0], RIDGES = [1e-10, 1e-9, 1e-8, 1e-7, 1e-6, 1e-5];
test('Y3', () => {
  const list = fit.rows.map(own), n = list.length, { y_const: K, y_number: N } = fit;
  const whole = [fit.y_left, fit.y_doubt, fit.y_pair].every((v) => v.length === n);
  L.need(n && K.length === 64 && N.length === NUMS && whole, 'the fit\'s readings are not read');
  const grid = RATES.flatMap((rate) => placesAt(list, rate, RIDGES));
  const at = grid.reduce((b, g, i) => (g.square < grid[b].square ? i : b), 0), { V, Z, s, wy, h, left } = grid[at];
  const rate = RATES[Math.floor(at / 6)], ridge = RIDGES[at % 6];
  want('Y3', K[5] === at && Math.abs(K[1] - rate) < 1e-15 && Math.abs((K[2] / ridge) - 1.0) < 1e-15,
    `the least left-out error is at the rate ${rate} and the ridge ${ridge}, the module's at ${K[1]} and ${K[2]}`);
  const squares = grid.map((g, i) => Math.abs((K[8 + i] / g.square) - 1.0)), worst = squares.indexOf(most(squares));
  want('Y3', squares[worst] <= 1e-6, `at place ${worst} of the grid the mean square is ${K[8 + worst]}, this file's `
    + `${grid[worst].square}`);
  // the slope of the weighted square, a term a pair and the ridge's, against the sum of its terms' sizes
  const x = N.map((c, j) => c / s[j]), off = Z.map((z, i) => sum(Array.from(z, (v, j) => v * x[j])) - wy[i]);
  const size = Z.map((z, i) => sum(Array.from(z, (v, j) => Math.abs(v * x[j]))) + Math.abs(wy[i]));
  const parts = x.map((v, j) => {
    const own = (ridge * NUMS) * v, slope = own + sum(Z.map((z, i) => z[j] * off[i]));
    return Math.abs(slope) / (u * (Math.abs(own) + sum(Z.map((z, i) => Math.abs(z[j]) * size[i]))));
  }), high = parts.indexOf(most(parts));
  want('Y3', parts[high] <= 64.0, `the weighted square's slope at number ${high} is ${sci(parts[high])} roundings of `
    + 'its terms');
  const [a, b, c] = [left.map((v, i) => v - fit.y_left[i]), h.map((v, i) => v - fit.y_doubt[i]),
    V.map((v, i) => sum(Array.from(v, (t, j) => t * N[j])) - fit.y_pair[i])].map(most);
  // the rounding of a normal matrix grows as one over its ridge: at a ridge of 1e-7, 1e-10 hartree and 1e-8
  want('Y3', a <= 1e-17 / ridge, `a left-out error is ${a} hartree off this file's`);
  want('Y3', b <= 1e-15 / ridge, `a doubt is ${b} off this file's`);
  want('Y3', c <= 1e-14, `the term's energy of a pair is ${c} hartree off this file's sum`);
  const none = list.filter((p) => !p.f.length).length, all = sum(list.map((p) => p.f.length));
  want('Y3', K[0] === n && K[50] === all && K[51] === none, `the module reads ${K[50]} contacts, this file ${all}`);
  read('Y3', `${n} pairs, ${all} contacts; the slope is within ${parts[high].toFixed(1)} roundings of its terms at `
    + `the ${NUMS} numbers; the least of ${grid.length} places is the rate ${rate} and the ridge ${ridge}, `
    + `${(Math.sqrt(grid[at].square) * fit.unit.E).toFixed(3)} kJ/mol a pair left out, the mean squares within `
    + `${sci(squares[worst])} of this file's; the left-out errors within ${sci(a)} hartree, the doubts within `
    + `${sci(b)}, the term within ${sci(c)} hartree`);
});

// ---- Y4: the last pairs under the numbers formed before them ------------------------------------------------------
test('Y4', () => {
  const { few, later, rows, unit: { E } } = fit;
  L.need(few && later.length === rows.length - few, `${later.length} pairs read past the first ${few}`);
  const last = rows.slice(few).map(own), miss = last.map((p, i) => (later[i] - p.y) * E);
  const off = Math.sqrt(sum(miss.map((x) => x * x)) / last.length);
  want('Y4', off <= 0.61, `the first ${few} rows read the last ${last.length} within ${off} kJ/mol rms`);
  read('Y4', `the numbers of the first ${few} pairs read the last ${last.length} within ${off.toFixed(3)} kJ/mol `
    + `rms, the largest miss ${most(miss).toFixed(2)}; the bar is 0.61`);
});

// ---- Y6: no hole --------------------------------------------------------------------------------------------------
test('Y6', () => {
  const { E, L: A } = fit.unit, s = { x: fit.shape.x * A, z: fit.shape.z * A }, draw = G.draws(6), least = [];
  const energy = (c) => energyOf(0, c);
  for (let a = 18; a < 24; a++) {
    const e = Array.from({ length: 1000 }, () => energy(G.placed(draw, s, (a + draw.u()) / 10.0)));
    least.push(e.reduce((x, y) => (x <= y ? x : y), Infinity));
    want('Y6', e.every((x) => x >= 0.0), `with the oxygens ${a / 10} to ${(a + 1) / 10} angstrom apart a pair reads `
      + `${least.at(-1)} kJ/mol`);
  }
  // a descent over the second molecule's place and its turn: a step that lowers the energy is taken, and the step is
  // halved where none does
  const ends = Array.from({ length: 12 }, () => {
    const of = (v) => energy(G.pairOf(s, v.slice(3), v.slice(0, 3)));
    let v, e = Infinity;
    for (let k = 0; !(e <= 30.0); k++) {
      L.need(k < 1000, 'no pair of 1,000 drawn stands under 30 kJ/mol');
      const r = 2.3 + (1.5 * draw.u());
      v = [...draw.unit(3).map((x) => x * r), ...draw.unit(4)];
      e = of(v);
    }
    for (let h = 0.16, k = 0; h > 5e-5 && k < 5000; k++) {
      let lower = false;
      for (let i = 0; i < 14; i++) {
        const w = v.slice(), q = i >> 1;
        w[q] += (i & 1 ? -h : h) * (q < 3 ? 1.0 : 0.94);
        const turn = Math.sqrt(sum(w.slice(3).map((x) => x * x)));
        const t = [...w.slice(0, 3), ...w.slice(3).map((x) => x / turn)], f = of(t);
        if (f < e - 1e-9) { v = t; e = f; lower = true; }
      }
      if (!lower) h /= 2.0;
    }
    return { e, r: Math.sqrt(sum(v.slice(0, 3).map((x) => x * x))) };
  }), low = ends.reduce((a, b) => (b.e < a.e ? b : a));
  const others = ends.filter((x) => x.e - low.e > 0.05 || Math.abs(x.r - low.r) > 0.02);
  want('Y6', !others.length, `${others.length} of 12 descents end elsewhere than ${low.e} kJ/mol at ${low.r} `
    + `angstrom: ${others[0]?.e} at ${others[0]?.r}`);
  read('Y6', `the least of 1,000 pairs a shell from 1.8 to 2.4 angstrom by 0.1: `
    + `${least.map((x) => x.toFixed(1)).join(', ')} kJ/mol; 12 descents end at ${low.e.toFixed(2)} kJ/mol, the `
    + `field with its cut, ${sci(low.e / E, 2)} hartree, the oxygens ${low.r.toFixed(3)} angstrom apart`);
});

// ---- Y2: the older bytes, and the fork ----------------------------------------------------------------------------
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
// B5's two edits taken back: in $m_forces the word $grown, its part of $cross and the call it chooses; in
// $m_tables_bad the rule of a row of kind 7
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), GROWN = ['local.get', '$grown'];
const edit = (f) => (f[0] === 'local' || f[0] === 'local.set') && f[1] === '$grown'
  || f[0] === 'if' && f[2]?.[0] === 'then' && f[2][1]?.[2]?.[1] === '$m_grown_bad';
const back = (f) => {
  if (!Array.isArray(f)) return f;
  if (f[0] === 'i32.or' && same(f[2], GROWN)) return back(f[1]);
  if (f[0] === 'if' && same(f[2], GROWN)) return back(f[4][1]);
  return f.filter((x) => !(Array.isArray(x) && edit(x))).map(back);
};
test('Y2', () => {
  const sha = (b) => createHash('sha256').update(b).digest('hex');
  for (const l of ['pins5x.sha256', 'pins5y.sha256'].filter((f) => existsSync(join(here, f)))) {
    for (const row of file(l).toString().trim().split('\n')) {
      const [is, f] = row.trim().split(/\s+/);
      want('Y2', sha(file(f)) === is, `${f} is not the bytes that ${l} lists`);
    }
  }
  const old = forms(file('src_s5x/99_water5.wat').toString());
  const fork = forms(readFileSync(join(SRC, '99_water5.wat'), 'utf8'));
  const added = [...fork.keys()].filter((n) => !old.has(n)), EDITED = ['$m_forces', '$m_tables_bad'], edited = [];
  want('Y2', added.join() === '$m_grown_bad', `the fork adds ${added}`);
  for (const [n, f] of old) {
    const now = fork.get(n) ?? [];
    if (same(now, f)) continue;
    edited.push(n);
    want('Y2', EDITED.includes(n), `${n} is outside B5's two edits, and the fork changes it`);
    want('Y2', same(back(now), f), `${n} differs from the crossing's by more than B5's edit`);
  }
  want('Y2', same(edited, EDITED), `the fork changes ${edited.join(', ') || 'nothing'}`);
  read('Y2', `the fork is the crossing's ${old.size} forms with B5's edits in ${edited.join(' and ')} and the rule `
    + `${added}`);
});

// ---- Y7, on: the regime -------------------------------------------------------------------------------------------
test('Y7', () => {
  const names = (m) => WebAssembly.Module.exports(m).map((e) => e.name), got = names(mod);
  const all = [...names(new WebAssembly.Module(file('kernel_s5x.wasm'))),
    ...['fit', 'law', 'doubt', 'const', 'number', 'left', 'hash', 'pair', 'refusals', 'why'].map((n) => `y_${n}`)];
  want('Y7', same([...got].sort(), [...all].sort()),
    `the exports: more ${got.filter((x) => !all.includes(x))}, missing ${all.filter((x) => !got.includes(x))}`);
  want('Y7', WebAssembly.Module.imports(mod).length === 0, 'the module imports');
  const { memory } = S.fresh(mod).X, pages = memory.buffer.byteLength / 65536;
  let grew = true;
  try { memory.grow(1); } catch { grew = false; }
  want('Y7', pages === S.PAGES && !grew, `the memory holds ${pages} pages${grew ? ' and grows' : ''}`);
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want('Y7', v.status === 0, `wasm-tools validate: ${String(v.stderr || v.error).trim().slice(0, 200)}`);
  const text = spawnSync('wasm-tools', ['print', wasmPath], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout;
  const base = Object.fromEntries([...text.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)]
    .map((m) => [m[1], Number(m[2]) >>> 0]));
  const regions = Object.entries({ LW5: [S.LW5, 256], LBANK5: [S.LBANK5, BANK], LNODE5: [S.LNODE5, S.NODE_BYTES],
    XW5: [S.XW5, 64], XSCR5: [S.XSCR5, 768], XTAB5: [S.XTAB5, 3072], XCON5: [S.XCON5, 1024],
    XMAP5: [S.XMAP5, S.MAP_BYTES], XWORK5: [S.XWORK5, 589824], YW5: [S.YW5, 64], YTAB5: [S.YTAB5, S.YTAB_BYTES],
    YSCR5: [S.YSCR5, 640], YCON5: [S.YCON5, S.YCON_BYTES], YMAP5: [S.YMAP5, S.YMAP_BYTES],
    YWORK5: [S.YWORK5, S.YWORK_BYTES] });
  want('Y7', base.SCR5 === SCR5, `the base SCR5 is ${base.SCR5}, the gate reads ${SCR5}`);
  regions.forEach(([n, [a, size]], i) => {
    want('Y7', base[n] === a && a % 64 === 0, `the base ${n} is ${base[n]}, the map's ${a}`);
    const [next, [end]] = regions[i + 1] ?? ['the end', [S.PAGES * 65536]];
    want('Y7', a + size <= end, `${n} runs into ${next}`);
    for (const [o, at] of Object.entries(base)) {
      want('Y7', regions.some(([r]) => r === o) || !(at >= a && at < a + size), `the base ${o} stands inside ${n}`);
    }
  });
  read('Y7', `${tally.refused} refused of ${tally.calls} calls; ${got.length} exports, ${pages} pages`);
});

// ---- Y2's older gate, and Y8 --------------------------------------------------------------------------------------
if (older) {
  const out = await older, line = (w) => [...out.matchAll(new RegExp(`^(T\\d+) [^:]*: ${w}`, 'gm'))].map((m) => m[1]);
  want('Y2', line('FAIL').join() === 'T8' && line('PASS').length === 7,
    `gate5x.mjs on this module: red ${line('FAIL')}, ${line('PASS').length} green`);
  read('Y2', `gate5x.mjs green but ${line('FAIL')}`);
} else read('Y2', 'gate5x.mjs not run (--no-older)');
let cost = 'not read (--no-cost)';
if (COST) test('Y8', () => {
  const c = G.costs(wasmPath);
  want('Y8', c.law3_over_law2 <= 1.0, `FY1: the step under law 3 is ${c.law3_over_law2} of law 2's`);
  want('Y8', c.fit_ms <= 1000.0, `FY2: y_fit takes ${c.fit_ms} ms`);
  want('Y8', c.same === 1, 'the two modules part under law 2');
  read('Y8', `law 3 over law 2 ${c.law3_over_law2.toFixed(2)}, y_fit ${c.fit_ms.toFixed(0)} ms, law 2 over the `
    + `crossing module's ${c.law2_over_older.toFixed(2)}`);
  cost = G.costLine(c);
});

for (const g of GATES) {
  console.log(`${g} ${NAMES[g]}: ${g in fails ? `FAIL (${fails[g]})` : `PASS (${(reads[g] ?? []).join('; ')})`}`);
}
const green = GATES.filter((g) => !(g in fails)).length, seconds = ((performance.now() - t0) / 1000).toFixed(0);
const unread = COST ? '' : '; Y8 not read';
console.log(`S5y kernel gates: ${green}/${GATES.length} (${records} records${unread}; ${seconds} s)`);
console.log(`cost: ${cost}`);
process.exit(green === GATES.length ? 0 : 1);
