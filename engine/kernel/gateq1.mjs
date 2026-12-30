// The gate of tier Q1, charge on the links of the walk (briefs/CHARGE.md part 5, G1 to G9, and part 6).
//   node gateq1.mjs [path/to/kernel_q1.wasm] [--no-cost]
// The scripts are Q8's, written here from the brief's table and not read from the pins. G2 to G6 form their sums from
// the module's memory in whole numbers of the gate's own. --no-cost leaves the costs of G9 out, and the last line says
// so (the plants, and CI). The referee is checked against other things than these by its own test
// (cargo test --release -p holon-kernel-ref --test kernelq1_ref).
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { cpus } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const NO_COST = args.includes('--no-cost');
const wasmPath = args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_q1.wasm');
const bytes = readFileSync(wasmPath);
const pins = JSON.parse(readFileSync(join(here, 'pinsq1.json'), 'utf8'));
const NAMES = { G1: 'bits', G2: 'the residual', G3: 'the law and the deposit', G4: 'the transformation', G5: 'no field',
                G6: 'the twist', G7: 'the refusals', G8: 'the hands\' charge lists', G9: NO_COST ? 'the regime' : 'the regime and the cost' };
const fails = {}, reads = Object.fromEntries(Object.keys(NAMES).map((g) => [g, []])), first = [];
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
// a trap in the module, or a state a trap left missing, is the test's red, and the tests after it still run
const test = (g, body) => { try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); } };
const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const abs = (v) => (v < 0n ? -v : v);

// ---- the module's memory (Q1's tables)
const module = new WebAssembly.Module(bytes);
const HEAD = 0x1000, QX = 0x1E00000, QK = 0x2680000, QE = 0x26E0000, PAST = 0x27B0000, XC3 = 0x1D00000;
const open = () => {
  const X = new WebAssembly.Instance(module, {}).exports, buf = X.memory.buffer;
  const word = (o) => new DataView(buf).getInt32(HEAD + o, true);
  return { X, buf, word, laid: () => [...Array(16).keys()].filter((s) => word(128 + 4 * s) === 1) };
};
// a copy of the state: the words, the laid fields, the links' turns and the links' field, as the memory holds them
const look = ({ buf, word, laid }) => {
  const L = word(0), N = word(4);
  return { L, N, W: word(8), RES: word(12), n3: [...Array(16).keys()].map((s) => word(64 + 4 * s)), on: laid(),
    X: Object.fromEntries(laid().map((s) => [s, new Int32Array(buf.slice(QX + s * 0x80000, QX + s * 0x80000 + 16 * N))])),
    K: [0, 1, 2].map((a) => new Int32Array(buf.slice(QK + a * 0x20000, QK + a * 0x20000 + 4 * N))),
    E: [0, 1, 2].map((a) => new BigInt64Array(buf.slice(QE + a * 0x40000, QE + a * 0x40000 + 8 * N))) };
};

// ---- the gate's own whole numbers: the torus by its true modulus, the densities, the residual, the current
const tables = {};
const shift = (L, a, d) => tables[`${L},${a},${d}`] ??= Int32Array.from({ length: L ** 3 }, (_, x) => {
  const st = L ** a, c = Math.floor(x / st) % L;
  return x + (((c + d) % L + L) % L - c) * st;
});
const co = (L, x, a) => Math.floor(x / L ** a) % L;
const sq = (v) => (v === 0 ? 0n : BigInt(v) * BigInt(v));
const density = (f, N) => Array.from({ length: N }, (_, y) => sq(f[4 * y]) + sq(f[4 * y + 1]) + sq(f[4 * y + 2]) + sq(f[4 * y + 3]));
const residual = (S, rho) => {
  const down = [0, 1, 2].map((a) => shift(S.L, a, -1)), g = Array(S.N);
  for (let y = 0; y < S.N; y++) {
    let t = 0n;
    for (let a = 0; a < 3; a++) t += S.E[a][y] - S.E[a][down[a][y]];
    for (const s of S.on) if (rho[s][y] !== 0n) t -= BigInt(S.n3[s]) * rho[s][y];
    g[y] = t;
  }
  return g;
};
// what crosses each link of axis a in a hop of n (Q3's F and R), field s of the state S, at the scale after the step
const current = (S, s, a, n) => {
  const f = S.X[s], up = [], down = [];
  for (let y = 0; y < S.N; y++) {
    const [p, q, r, t] = f.subarray(4 * y, 4 * y + 4);
    if (a === 0) { up.push(2n * (sq(p + r) + sq(q + t))); down.push(2n * (sq(p - r) + sq(q - t))); }
    else if (a === 1) { up.push(2n * (sq(p + t) + sq(q - r))); down.push(2n * (sq(p - t) + sq(q + r))); }
    else { up.push(sq(p) + sq(q)); down.push(sq(r) + sq(t)); }
  }
  const J = Array(S.N).fill(0n);
  for (let j = 0; j < n; j++) {
    const b = shift(S.L, a, -j), u = shift(S.L, a, j + 1);
    for (let y = 0; y < S.N; y++) J[y] += up[b[y]] - down[u[y]];
  }
  return J;
};
const M64 = (1n << 64n) - 1n;
const draw = (seed, n) => { // SplitMix64's output n, its low two bits
  let z = (BigInt(seed) + BigInt(n) * 0x9E3779B97F4A7C15n) & M64;
  z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & M64;
  z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & M64;
  return Number((z ^ (z >> 31n)) & 3n);
};
// field f with site x turned by i^e(x)
const turned = (f, e) => {
  const o = new Int32Array(f.length);
  for (let x = 0; x < f.length / 4; x++) for (let i = 0; i < 4; i += 2) {
    const p = f[4 * x + i], q = f[4 * x + i + 1];
    o.set([[p, q], [-q, p], [-p, -q], [q, -p]][e(x) & 3], 4 * x + i);
  }
  return o;
};
const raw = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
const same = (a, b) => a.length === b.length && raw(a).equals(raw(b));

// ---- Q8: the scripts. A call is its export's name after q_, then its arguments
const at = (L, x, y, z) => x + L * (y + L * z);
const N3 = [-3, -2, -2, -1, -2, -1, -1, 0, 0, 1, 1, 2, 1, 2, 2, 3];
const FRAMES = [[[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]], [[1, 1], [2, 1], [0, 2], [2, 1], [1, 1]], [[2, 1], [0, 1], [1, 2], [0, 1], [2, 1]]];
const subs = (...rs) => rs.flatMap((r) => FRAMES[r].map(([a, n]) => ['sub', a, n]));
const frames = (...rs) => rs.map((r) => ['frame', r]);
const F7 = frames(0, 0, 0, 0, 0, 0, 0), C32 = at(32, 16, 16, 16);
const FREE = [['reset', 32], ['lay', 0, 3, C32, 0], ['lay', 1, -3, C32, 0]];
const BEAT = [['reset', 6], ['lay', 0, 3, at(6, 5, 5, 5), 0], ['lay', 1, -3, at(6, 2, 5, 5), 2], ['string', 0, at(6, 5, 5, 5), 3, 3],
  ['lay', 2, 1, 0, 0], ['lay', 3, -1, 0, 2], ['rand', 41n]];
const ALL = [...Array(16).keys()], PLUS = [0, 7, 8, 15], MINUS = ALL.filter((i) => !PLUS.includes(i));
const set = (ix) => [['reset', 6], ...ix.map((i) => ['lay', i, N3[i], 0, 0]), ['rand', 41n]];
const even = (L, k) => [['reset', L], ['lay', 0, 3, at(L, L - 1, 0, 0), 0], ['lay', 1, -3, at(L, L - 1, 0, 0), 0], ['even', 0, k]];
const SCRIPTS = {
  free: [...FREE, ...F7],
  beat: [...BEAT, ...subs(0, 1, 2, 0, 1)],
  gauge: [...BEAT, ['gauge', 9n], ...subs(0, 1, 2, 0, 1)],
  odd: [['reset', 7], ['lay', 4, -2, at(7, 3, 5, 6), 1], ['lay', 9, 2, at(7, 3, 1, 6), 3], ['string', 1, at(7, 3, 5, 6), 3, -2],
    ['lay', 5, -1, at(7, 0, 0, 5), 3], ['lay', 12, 1, at(7, 0, 0, 1), 1], ['string', 2, at(7, 0, 0, 5), 3, -1], ['rand', 7n],
    ['link', 0, at(7, 2, 5, 6), 3], ['link', 1, at(7, 3, 5, 6), 1], ['link', 2, at(7, 0, 0, 5), 2], ...subs(0, 1, 2)],
  ...Object.fromEntries([[6, 0], [6, 2], [6, 1], [30, 0], [30, 2], [32, 0], [32, 1]].map(([L, k]) => [`twist.${L}.${k}`, [...even(L, k), ...F7]])),
  ...Object.fromEntries([0, 1, 2, 3].map((k) => [`round.${k}`, [...even(6, k), ['sub', 0, 2], ['sub', 0, 2], ['sub', 0, 2]]])),
  plus: [...set(PLUS), ['beat'], ['beat']],
  sixteen: [...set(ALL), ['beat'], ['beat']],
  minus: [...set(MINUS), ...subs(0, 1, 2), ['beat']],
  flux: [...FREE, ['flux', 0, 1, 1], ...F7],
  demo: [['reset', 32], ['lay', 0, 3, at(32, 15, 16, 16), 0], ['lay', 1, -3, at(32, 18, 16, 16), 0], ['string', 0, at(32, 15, 16, 16), 3, 3],
    ['flux', 0, 2, 1], ...frames(0, 1, 2, 0, 1, 2, 0, 1)],
};
// `refuse`: a call and the code written for it
const to = (code, name, ...rows) => rows.map((r) => [[name, ...r], code]);
const done = (calls) => calls.map((c) => [c, 0]);
const loops = (j) => [['reset', 6], ['lay', 0, 3, 0, 0], ['lay', 1, -3, 2, 2], ['string', 0, 0, 2, 3], ...Array(j).fill(['string', 0, 126, 6, 24])];
const REFUSE = [
  ...to(3, 'lay', [0, 3, 0, 0]), ...to(3, 'sub', [0, 1]), ...to(3, 'reset', [5], [33]), ...to(0, 'reset', [6]),
  ...to(3, 'lay', [-1, 3, 0, 0], [16, 3, 0, 0], [0, -4, 0, 0], [0, 4, 0, 0], [0, 3, -1, 0], [0, 3, 216, 0], [0, 3, 0, -1], [0, 3, 0, 4]),
  ...to(3, 'string', [-1, 0, 2, 3], [3, 0, 2, 3], [0, -1, 2, 3], [0, 216, 2, 3], [0, 0, 0, 3], [0, 0, 7, 3], [0, 0, 2, -25], [0, 0, 2, 25]),
  ...to(3, 'link', [-1, 0, 1], [3, 0, 1], [0, -1, 1], [0, 216, 1], [0, 0, -1], [0, 0, 4]),
  ...to(3, 'even', [-1, 1], [3, 1], [0, -1], [0, 4]),
  ...to(3, 'flux', [-1, 1, 1], [3, 1, 1], [0, -1, 1], [0, 3, 1], [0, 1, 0], [0, 1, 4], [1, 1, 1]),
  ...to(3, 'sub', [-1, 1], [3, 1], [0, 0], [0, 3]), ...to(3, 'frame', [-1], [3]),
  ...to(4, 'flux', [0, 1, 1], [0, 1, 2]), ...to(0, 'reset', [9]), ...to(4, 'flux', [0, 1, 1]), ...to(0, 'reset', [30]),
  ...to(4, 'flux', [0, 1, 1]), ...to(0, 'reset', [8]), ...to(0, 'flux', [0, 1, 1], [2, 0, 3]),
  ...to(0, 'reset', [6]), ...to(0, 'lay', [0, 3, 0, 0]), ...to(1, 'sub', [0, 1]), ...to(1, 'frame', [0]), ...to(1, 'beat', []),
  ...to(6, 'lay', [0, 3, 0, 0]), ...to(0, 'lay', [1, -3, 0, 0]), ...to(0, 'sub', [2, 1]),
  ...to(6, 'lay', [5, 0, 0, 0]), ...to(6, 'string', [0, 0, 2, 3]), ...to(6, 'link', [0, 0, 1]), ...to(6, 'even', [0, 1]),
  ...to(6, 'rand', [1n]), ...to(6, 'flux', [0, 1, 1]), ...to(6, 'gauge', [1n]), ...to(3, 'lay', [16, 0, 0, 0]),
  ...done([['reset', 6], ...[0, 1, 4, 5, 8, 9, 12, 13].map((i) => ['lay', i, N3[i], 0, 0])]), ...to(1, 'sub', [0, 1]),
  ...done([...SCRIPTS.beat, ...frames(2, 0, 1)]), ...to(2, 'frame', [1]),
  ...done([['reset', 6], ...ALL.map((s) => ['lay', s, s % 2 ? -3 : 3, 0, 0]), ...frames(0, 0, 0, 1, 2)]), ...to(5, 'beat', []), ...to(0, 'frame', [0]),
  ...done(loops(5)), ...to(5, 'string', [0, 126, 6, 24]), ...done([['rand', 41n], ...frames(0, 0, 0, 0, 0, 0)]), ...to(5, 'frame', [0]), ...to(0, 'sub', [0, 1]),
  ...done([...loops(4), ['rand', 41n], ...F7]), ...to(2, 'sub', [0, 1]), ...to(0, 'sub', [2, 2]),
];
const WHOLE = { ...SCRIPTS, refuse: REFUSE.map((r) => r[0]) };
const steps = (c) => c[0] === 'sub' || c[0] === 'frame' || c[0] === 'beat';

// ---- the runs: every script from an instance of its own. G1's records, G2's sums, G3's lines and G7's bytes are formed
// after each call; the states G4 to G6, G8 and FQ3 read are kept.
const KEEP = (name) => /^(free|beat|gauge|twist|round|flux)/.test(name);
const kept = {}, links = {}, moved = {};
let records = 0;
want('G1', Object.keys(pins).join() === [...Object.keys(WHOLE), 'fq3'].join(), `the pins name ${Object.keys(pins)}`);
want('G7', REFUSE.length === 176, `refuse has ${REFUSE.length} calls`);
for (const [name, calls] of Object.entries(WHOLE)) {
  kept[name] = []; moved[name] = 0;
  test('G1', () => {
    const I = open(), { X } = I, all = pins[name] ?? [];
    want('G1', all.length === calls.length, `${name}: ${all.length} pins for ${calls.length} calls`);
    const lastLay = calls.findIndex(steps) - 1;
    let before = name === 'refuse' ? null : look(I);
    calls.forEach((c, i) => {
      const [f, ...a] = c, who = `${name} call ${i + 1}, q_${f}(${a})`;
      const held = name === 'refuse' && REFUSE[i][1] !== 0 ? { ref: I.word(24), words: Buffer.from(I.buf.slice(HEAD, HEAD + 256)), arrays: Buffer.from(I.buf.slice(QX, PAST)) } : null;
      const ret = X[`q_${f}`](...a);
      if (name === 'refuse') test('G7', () => refused(I, who, i, ret, held));
      const S = name === 'refuse' ? null : look(I), res = I.word(12), on = I.laid();
      // the record of Q8, q_gauss last
      const got = [ret, X.q_w(), res, X.q_emax().toString(), on.map((s) => X.q_norm(s).toString()), on.map((s) => hex(X.q_dig_x(s))),
                   hex(X.q_dig_k()), hex(X.q_dig_e())];
      got.push(X.q_gauss());
      const pin = all[i] ?? [];
      got.forEach((v, j) => want('G1', String(v) === String(pin[j]), `${who}, field ${j}: ${v} against ${pin[j]}`));
      records++;
      if (S) {
        want('G2', ret === 0, `${who} returned ${ret}`);
        test('G2', () => sums(X, S, who, got[8], steps(c) || i === lastLay));
        if (f === 'sub' && (name === 'beat' || name === 'odd' || name === 'minus')) test('G3', () => { moved[name] += law(before, S, who, a[0], a[1]); });
        if (KEEP(name)) kept[name].push(S);
        before = S;
      }
      if (i === calls.length - 1 && S) links[name] = S.E.reduce((t, e) => t + e.reduce((u, v) => u + (v !== 0n), 0), 0);
      if (i === lastLay) kept[`${name} laid`] = res;
    });
    if (name === 'refuse') test('G7', () => { // the reads of a field that is not there: fields 0 and 1 are laid here
      for (const s of [-1, 16, 5]) want('G7', X.q_norm(s) === 0n && X.q_dig_x(s) === 0n, `q_norm(${s}) ${X.q_norm(s)}, q_dig_x(${s}) ${hex(X.q_dig_x(s))}`);
      want('G7', I.laid().join() === '0,1' && X.q_norm(1) !== 0n, `the fields laid at the end of refuse: ${I.laid()}`);
    });
  });
}

// G2, after one call: the count of open sites, the norms and the largest size on a link
function sums(X, S, who, gauss, shut) {
  if (S.N === 0) return want('G2', false, `${who}: no side is set`);
  const rho = Object.fromEntries(S.on.map((s) => [s, density(S.X[s], S.N)]));
  const count = residual(S, rho).reduce((t, g) => t + (g !== 0n), 0);
  want('G2', count === S.RES && count === gauss, `${who}: ${count} open sites, RES ${S.RES}, q_gauss ${gauss}`);
  if (shut) want('G2', count === 0, `${who}: ${count} open sites`);
  for (const s of S.on) {
    const n = rho[s].reduce((t, r) => t + r, 0n);
    want('G2', n === 4n ** BigInt(S.W) && X.q_norm(s) === n, `${who}: field ${s}'s norm ${n}, q_norm ${X.q_norm(s)}, W ${S.W}`);
  }
  let most = 0n;
  for (const e of S.E) for (const v of e) if (abs(v) > most) most = abs(v);
  want('G2', most === X.q_emax(), `${who}: the largest size on a link ${most}, q_emax ${X.q_emax()}`);
}

// G3, one sub-step, from the memory before it and after it: the local law of every field, and every link's field
function law(B, A, who, a, n) {
  const four = a < 2 ? 4n : 1n, down = shift(A.L, a, -1), taken = Array(A.N).fill(0n);
  let went = 0;
  for (const s of A.on) {
    const J = current(B, s, a, n), r0 = density(B.X[s], B.N), r1 = density(A.X[s], A.N);
    for (let y = 0; y < A.N; y++) {
      if (r1[y] !== four * r0[y]) went++;
      want('G3', r1[y] - four * r0[y] + J[y] - J[down[y]] === 0n, `${who}: field ${s}'s density at site ${y} is not what crossed its links`);
      taken[y] += BigInt(A.n3[s]) * J[y];
    }
  }
  for (let b = 0; b < 3; b++) for (let y = 0; y < A.N; y++) {
    const e = four * B.E[b][y] - (b === a ? taken[y] : 0n);
    want('G3', A.E[b][y] === e, `${who}: axis ${b}'s link at site ${y} holds ${A.E[b][y]} against ${e}`);
  }
  return went;
}

// G7, one call of refuse: its code, and at a refused call every byte but REF and LAST where it was
function refused(I, who, i, ret, held) {
  want('G7', ret === REFUSE[i][1] && I.X.q_last() === ret, `call ${i + 1} (${who}) returned ${ret}, q_last ${I.X.q_last()}, against ${REFUSE[i][1]}`);
  if (!held) return;
  want('G7', I.X.q_ref() === held.ref + 1, `${who}: q_ref ${I.X.q_ref()} after ${held.ref}`);
  const words = Buffer.from(I.buf.slice(HEAD, HEAD + 256));
  for (const b of [words, held.words]) b.fill(0, 24, 32); // REF and LAST
  want('G7', words.equals(held.words), `${who}: a refused call moved a word`);
  want('G7', Buffer.from(I.buf, QX, PAST - QX).equals(held.arrays), `${who}: a refused call moved a byte of the arrays`);
}

// ---- G1: the files are the bytes the digest file lists. A module given by another path is a plant's or a trial's, so its
// digest is left unread: read, it would turn G1 red for every plant and no other test would have to
test('G1', () => {
  const rows = readFileSync(join(here, 'pinsq1.sha256'), 'utf8').trim().split('\n').map((l) => l.split(/\s+/));
  want('G1', rows.map((r) => r[1]).join() === 'pinsq1.json,kernel_q1.wasm,src_q1/00_memory.wat,src/01_splitmix.wat,src/80_exact3.wat,src_q1/q1_charge.wat', 'pinsq1.sha256 lists other files');
  const own = resolve(wasmPath) === join(here, 'kernel_q1.wasm');
  for (const [sum, file] of rows) {
    if (file === 'kernel_q1.wasm' && !own) continue;
    const b = readFileSync(join(here, file));
    want('G1', createHash('sha256').update(b).digest('hex') === sum, `${file} is not the file pinsq1.sha256 lists`);
  }
  reads.G1.push(`${records} records of ${Object.keys(WHOLE).length} scripts; ${own ? 'six files by digest' : 'the module is not the committed one, and its digest is not read'}`);
});

// ---- G2, G3: the counts that show the tests saw something
test('G2', () => {
  for (const nm of ['beat', 'gauge', 'odd', 'plus', 'minus', 'demo']) want('G2', links[nm] > 0, `${nm} ends with no field on any link`);
  for (const nm of Object.keys(links).filter((n) => /^(sixteen|free|twist|round|flux)/.test(n))) want('G2', links[nm] === 0, `${nm} ends with field on ${links[nm]} links`);
  reads.G2.push(`links with field at the end: ${Object.entries(links).map(([n, v]) => `${n} ${v}`).join(', ')}`);
});
test('G3', () => {
  for (const nm of ['beat', 'odd', 'minus']) want('G3', moved[nm] > 0, `${nm}: no density moved`);
  reads.G3.push(`sites where a density moved: beat ${moved.beat}, odd ${moved.odd}, minus ${moved.minus}`);
});

// ---- G4: the fields and the links transformed together
test('G4', () => {
  const plain = kept.beat.slice(BEAT.length - 1), dressed = kept.gauge.slice(BEAT.length);
  want('G4', plain.length === 26 && dressed.length === 26, `${plain.length} and ${dressed.length} states`);
  let unlike = 0;
  plain.forEach((p, i) => {
    const d = dressed[i], who = `after ${i} sub-steps`;
    for (const s of p.on) {
      for (let j = 0; j < p.X[s].length; j++) unlike += p.X[s][j] !== d.X[s][j];
      want('G4', same(turned(d.X[s], (x) => -p.n3[s] * draw(9, x)), p.X[s]), `${who} field ${s}, with g taken off, is not beat's`);
    }
    for (let a = 0; a < 3; a++) want('G4', same(d.E[a], p.E[a]), `${who} axis ${a}'s ledger is not beat's`);
  });
  want('G4', unlike > 0, 'the transformation changed no value');
  reads.G4.push(`values unlike before g is taken off: ${unlike}, over 26 states`);
});

// ---- G5: with every link 0 each field is S1's walk
test('G5', () => {
  const s1 = JSON.parse(readFileSync(join(here, 'pins3.json'), 'utf8')).exact3, I = open(), after = kept.free.slice(FREE.length);
  want('G5', s1.length === 7 && after.length === 7, `${s1.length} pins of S1 and ${after.length} frames`);
  const [sum] = readFileSync(join(here, 'pins3.sha256'), 'utf8').split('\n').find((l) => l.endsWith(' pins3.json')).split(/\s+/);
  want('G5', createHash('sha256').update(readFileSync(join(here, 'pins3.json'))).digest('hex') === sum, 'pins3.json is not the file pins3.sha256 lists');
  I.X.x3_init();
  s1.forEach((p, t) => {
    I.X.x3_step();
    want('G5', hex(I.X.x3_digest()) === p.digest && I.X.x3_norm().toString() === p.norm && I.X.x3_t() === p.t, `x3_step in this module, frame ${t + 1}: ${hex(I.X.x3_digest())}`);
    const cells = Buffer.from(I.buf, XC3, 0x80000);
    for (const s of [0, 1]) want('G5', raw(after[t].X[s]).equals(cells) && pins.free[FREE.length + t][5][s] === p.digest, `free's field ${s} at frame ${t + 1} is not S1's walk`);
  });
});

// ---- G6: a uniform twist, on a side the walk goes round and on sides it does not; and once round
test('G6', () => {
  const ran = (name, n) => { const k = kept[name].slice(n); want('G6', k.length > 0, `${name} kept no state`); return k; };
  const dressed = (L, k) => {
    const zero = ran(`twist.${L}.0`, 4), other = ran(`twist.${L}.${k}`, 4);
    for (let t = 0; t < 7; t++) for (const s of [0, 1])
      want('G6', same(turned(zero[t].X[s], (x) => zero[t].n3[s] * k * (co(L, x, 0) - (L - 1))), other[t].X[s]),
        `side ${L}, k = ${k}, frame ${t + 1}: field ${s} is not the k = 0 run with a site phase`);
  };
  dressed(6, 2); dressed(30, 2); dressed(32, 1);
  const zero = ran('twist.6.0', 4), one = ran('twist.6.1', 4);
  const unlike = zero.map((z, t) => { const a = density(z.X[0], z.N), b = density(one[t].X[0], z.N); return a.filter((v, y) => v !== b[y]).length; });
  want('G6', unlike[1] > 0, `side 6: k = 1 has the density of k = 0 through frame 2 (${unlike})`);
  const signs = [0, 1, 2, 3].map((k) => {
    const r = ran(`round.${k}`, 3), [a, b] = [r[0], r[3]];
    const m = [8, -8].find((v) => [0, 1].every((s) => b.X[s].every((w, j) => w === v * a.X[s][j])));
    want('G6', m === (k % 2 ? -8 : 8), `round, k = ${k}: the stored numbers are ${m ?? 'no multiple of 8 or -8'} times their start`);
    return m;
  });
  reads.G6.push(`side 6, k = 1: sites whose density is unlike k = 0's, frames 1 to 7: ${unlike.join(' ')}; once round, k = 0 to 3: ${signs.join(' ')} times the start`);
});

// ---- G8: which hand's list is neutral
test('G8', () => {
  for (const nm of ['plus', 'minus']) {
    want('G8', !WHOLE[nm].some((c) => c[0] === 'string') && kept[`${nm} laid`] === 0, `${nm} is laid with ${kept[`${nm} laid`]} open sites`);
    const I = open();
    want('G8', WHOLE[nm].every(([f, ...a]) => I.X[`q_${f}`](...a) === 0) && I.X.q_w() === 20, `${nm} is not run`);
  }
  const I = open(), codes = WHOLE.refuse.slice(69, 79).map(([f, ...a]) => I.X[`q_${f}`](...a));
  want('G8', codes.join() === '0,0,0,0,0,0,0,0,0,1', `the frame's hand: codes ${codes}`);
});

// ---- G9: the regime. The module's text is walked instruction by instruction, and only whole-number ones are allowed
function floats(b) {
  let p = 8;
  const u = () => { let r = 0, s = 0, v; do { v = b[p++]; r += (v & 127) * 2 ** s; s += 7; } while (v & 128); return r; };
  const type = (v) => { if (v !== 0x7f && v !== 0x7e) throw new Error(`a value of type 0x${v.toString(16)}`); };
  while (p < b.length) {
    const id = b[p++], size = u(), end = p + size;
    if (id === 1) for (let n = u(); n > 0; n--) { p++; for (let k = 0; k < 2; k++) for (let m = u(); m > 0; m--) type(b[p++]); }
    if (id === 6) for (let n = u(); n > 0; n--) { type(b[p]); p += 2; if (b[p] !== 0x41 && b[p] !== 0x42) throw new Error('a global that starts at no whole number'); p++; u(); p++; }
    if (id === 10) for (let n = u(); n > 0; n--) {
      const stop = u() + p;
      for (let m = u(); m > 0; m--) { u(); type(b[p++]); }
      while (p < stop) {
        const op = b[p++];
        if (op >= 0x02 && op <= 0x04) { if (b[p] !== 0x40) type(b[p]); p++; }
        else if (op === 0x0c || op === 0x0d || op === 0x10 || (op >= 0x20 && op <= 0x24) || op === 0x41 || op === 0x42) u();
        else if (op === 0x28 || op === 0x29 || (op >= 0x2c && op <= 0x37) || (op >= 0x3a && op <= 0x3e)) { u(); u(); }
        else if (!(op <= 0x01 || op === 0x05 || op === 0x0b || op === 0x0f || op === 0x1a || op === 0x1b || (op >= 0x45 && op <= 0x5a) ||
                   (op >= 0x67 && op <= 0x8a) || op === 0xa7 || op === 0xac || op === 0xad)) throw new Error(`instruction 0x${op.toString(16)}, which is not one of whole numbers`);
      }
    }
    p = end;
  }
}
test('G9', () => {
  const names = ['memory', 'x3_init', 'x3_step', 'x3_norm', 'x3_t', 'x3_digest', 'q_reset', 'q_lay', 'q_string', 'q_link', 'q_even', 'q_rand', 'q_flux',
    'q_gauge', 'q_sub', 'q_frame', 'q_beat', 'q_gauss', 'q_norm', 'q_w', 'q_emax', 'q_ref', 'q_last', 'q_dig_x', 'q_dig_k', 'q_dig_e'];
  want('G9', WebAssembly.Module.exports(module).map((e) => e.name).sort().join() === names.sort().join(), 'the exports are not Q5\'s and S1\'s');
  want('G9', WebAssembly.Module.imports(module).length === 0, 'the module imports');
  floats(bytes);
  const I = open(), pages = () => I.X.memory.buffer.byteLength / 65536, was = pages();
  for (const [f, ...a] of SCRIPTS.beat) I.X[`q_${f}`](...a);
  want('G9', was === 635 && pages() === 635, `${was} pages before and ${pages()} after`);
  let grew = true;
  try { I.X.memory.grow(1); } catch { grew = false; }
  want('G9', !grew, 'the memory grows past 635 pages');
});

// ---- FQ3: the second moments of field 0, from the memory, against the referee's by bits; and field 1's density
test('G1', () => {
  const end = (name) => { const S = kept[name].at(-1); return [S, density(S.X[0], S.N), density(S.X[1], S.N)]; };
  const M = Object.fromEntries(['free', 'flux'].map((name) => {
    const [S, r0, r1] = end(name);
    want('G1', r0.every((v, y) => v === r1[y]), `${name}, frame 7: field 1's density is not field 0's`);
    const m = [0, 1, 2].map((a) => r0.reduce((t, v, y) => (v === 0n ? t : t + BigInt((co(S.L, y, a) - 16) ** 2) * v), 0n));
    want('G1', m.join() === pins.fq3?.[name]?.join(), `${name}: second moments ${m} against ${pins.fq3?.[name]}`);
    return [name, m];
  }));
  const over = [0, 1, 2].map((a) => Number(M.flux[a]) / Number(M.free[a])), met = M.flux[0] < M.free[0] && M.flux[1] < M.free[1] && M.flux[2] > M.free[2];
  first.push(`FQ3 field 0's second moment in flux over free, frame 7, axes 0 1 2: ${over.map((v) => v.toFixed(6)).join(' ')}; equal by bits to the referee's; bar under 1, under 1, over 1: ${met ? 'met' : 'MISSED'}`);
});

// ---- FQ1 and FQ2: the costs. Each is the median of five processes, one at a time
if (!NO_COST) test('G9', () => {
  const med = (v) => [...v].sort((a, b) => a - b)[2], show = (v) => `${v.map((t) => t.toFixed(3)).join(' ')}, median ${med(v).toFixed(3)}`;
  const five = (...extra) => Array.from({ length: 5 }, () => {
    const r = spawnSync(process.execPath, [join(here, 'step_timeq1.mjs'), wasmPath, '--set', ...extra], { encoding: 'utf8' }), m = /^ms=([0-9.]+)/.exec(r.stdout ?? '');
    if (!m) throw new Error(`step_timeq1.mjs ${extra}: ${(r.stderr || r.stdout || '').trim().split('\n').slice(0, 5).join(' / ')}`);
    return Number(m[1]);
  });
  const demo = five('demo', '--gauss'), pair = five('pair'), sixteen = five('sixteen'), pairG = five('pair', '--gauss'), sixteenG = five('sixteen', '--gauss');
  const cargo = ['run', '-q', '--release', '-p', 'holon-kernel-ref', '--example', 'pinq1', '--', '--time'];
  const ref = Array.from({ length: 5 }, () => {
    const r = spawnSync('cargo', cargo, { encoding: 'utf8', cwd: join(here, '..') }), m = /demo ([0-9.]+) pair ([0-9.]+) sixteen ([0-9.]+)/.exec(r.stdout ?? '');
    if (!m) throw new Error(`pinq1 --time: ${r.error?.message ?? (r.stderr || '').trim().split('\n').pop()}`);
    return m.slice(1).map(Number);
  });
  const R = [0, 1, 2].map((i) => ref.map((r) => r[i])), ratio = med(sixteen) / med(pair);
  want('G9', med(demo) < 16.7, `FQ1 ${med(demo).toFixed(3)} ms is not under 16.7`);
  want('G9', ratio < 8, `FQ2 ${ratio.toFixed(3)} is not under 8`);
  [demo, pairG, sixteenG].forEach((k, i) => want('G9', med(k) < med(R[i]), `${['demo', 'pair', 'sixteen'][i]}: the kernel's ${med(k).toFixed(3)} ms is not under the referee's ${med(R[i]).toFixed(3)}`));
  first.push(`FQ1 q_frame(0) and one q_gauss(), side 32, the demo's set, ms a frame: ${show(demo)}; bar 16.7: ${med(demo) < 16.7 ? 'met' : 'MISSED'}`);
  first.push(`FQ2 q_frame(0) with sixteen fields over a pair: ${ratio.toFixed(3)}; bar 8: ${ratio < 8 ? 'met' : 'MISSED'}. Sixteen, ms: ${show(sixteen)}. Pair, ms: ${show(pair)}`);
  first.push(`the same with one q_gauss() a frame, ms, kernel: pair ${show(pairG)}; sixteen ${show(sixteenG)}`);
  first.push(`the same, the referee: demo ${show(R[0])}; pair ${show(R[1])}; sixteen ${show(R[2])}`);
  first.push(`the machine: ${cpus()[0].model}, ${cpus().length} processors, node ${process.version}; ${spawnSync('uptime', { encoding: 'utf8' }).stdout?.trim()}`);
});

for (const g of Object.keys(NAMES)) {
  console.log(`${g} ${NAMES[g]}: ${g in fails ? `FAIL (${fails[g]})` : 'PASS'}`);
  for (const r of reads[g]) console.log(`  ${g} read: ${r}`);
}
for (const l of first) console.log(l);
const green = Object.keys(NAMES).length - Object.keys(fails).length;
console.log(`Q1 kernel gates: ${green}/${Object.keys(NAMES).length}${NO_COST ? ' (the cost not read)' : ''}`);
process.exit(green === Object.keys(NAMES).length ? 0 : 1);
