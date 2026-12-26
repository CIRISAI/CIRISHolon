// The gate of the seventh column and the fit (briefs/CROSSING.md, part 5, T1 to T9).
// usage: node gate5x.mjs [kernel_s5x.wasm] [--no-cost] [--no-older] [--src dir]
//   --no-cost leaves T9 unread; --no-older leaves out T2's run of gate5l.mjs; --src names the folder that holds the
//   module's own fragments when it is not src_s5x/ (the planted faults').
// T0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel5x_ref).
// The scripts are scripts5x.mjs's, repeated from the pins' calls and read once for T1, T3, T4, T5 and T8. T3 to T7
// hold the module to the engine's record and to this file's own arithmetic: its own contacts, its own system of 65
// rows and its own slopes. A script that traps is read no further.
import { existsSync, readFileSync } from 'node:fs';
import { execFile, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as L from './law5l.mjs';
import * as S from './scripts5x.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const si = args.indexOf('--src'), SRC = si < 0 ? join(here, 'src_s5x') : resolve(args[si + 1]);
const wasmPath = resolve(args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s5x.wasm'));
const COST = !args.includes('--no-cost'), OLDER = !args.includes('--no-older');
const NAMES = { T1: 'bits', T2: 'nothing moved', T3: 'the reprint', T4: 'the force', T5: 'the tie', T6: 'the sites', T7: 'the bond',
  T8: 'refusals and regime', T9: 'cost' };
const GATES = Object.keys(NAMES).filter((g) => g !== 'T9' || COST), fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
// a trap in the module is the test's red, and the tests after it still run
const test = (g, body) => { try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); } };
const file = (f) => readFileSync(join(here, f)), sci = (x, n = 1) => x.toExponential(n), most = (v) => v.reduce((a, b) => Math.max(a, b), 0.0);
for (const p of [wasmPath, join(here, 'pins5x.json')]) if (!existsSync(p)) { console.log(`gate5x: ${p} is absent`); process.exit(1); }

const { bits, fromBits, hex64, I64, u } = L, { pins } = S, field = (r, f) => r[S.FIELDS.indexOf(f)];
const mod = new WebAssembly.Module(readFileSync(wasmPath)), served = C.engine('compare0/served.json').rows;
const words = (m, at, n) => Array.from({ length: n }, (_, i) => m.d.getFloat64(at + (8 * i), true));
const older = OLDER ? new Promise((done) => {
  execFile(process.execPath, [join(here, 'gate5l.mjs'), wasmPath, '--no-cost', '--no-older'], { encoding: 'utf8', maxBuffer: 1 << 26 }, (e, out) => done(out));
}) : null;

// ---- T8: B3's and B7's list of refuse, call by call ---------------------------------------------------------------
// the code beside each of the 36 calls after the opening two, L counted by the law's words and X by the crossing's;
// 0 for a call that is taken
const REFUSED = ['L1', 'X5', 'X2', 'X3', 'X4', 'X4', 0, 'X5', 'X5', 'L1', 'L3', 'L4', 0, 'L9', 0, 'X1', 'L2', 0, ...Array(14).fill('L10'), 0, 'L10', 0, 0];
const tally = { L: [0, 0], X: [0, 0], inits: 0, calls: 0, refused: 0 };
const digests = (m) => [m.X.l_digest(), m.X.m_state_digest(), m.X.k_digest(), m.X.x_hash()].join();
function readRefusal(m, name, i, r, before) {
  const w = REFUSED[i - 3], where = `refuse call ${i - 2} past the opening two, ${name}`;
  if (name === 'm_boot') tally.inits = 0;
  if (i < 3) return;
  tally.calls++;
  if (w) {
    const t = tally[w[0]];
    t[0]++; t[1] = Number(w.slice(1)); tally.refused++;
    if (name === 'l_dimer') tally.inits++;
    want('T8', digests(m) === before, `${where}: refused, and a digest moved`);
  }
  const ret = name === 'x_pair' ? bits(0.0) : name === 'l_dimer' ? (w ? '0' : '1') : w ? '-1' : '0';
  const got = [String(field(r, 'return')), field(r, 'l_refusals'), field(r, 'l_why'), field(r, 'x_refusals'), field(r, 'x_why'), field(r, 'm_init_refusals')];
  const mine = [ret, ...tally.L, ...tally.X, tally.inits];
  want('T8', got.join() === mine.join(), `${where}: return, l_refusals, l_why, x_refusals, x_why, m_init_refusals ${got}, the brief's ${mine}`);
}

// ---- T4: the eighteen forces of a laid pair against the slopes of the module's own energy -------------------------
// A pair stands on an instance beside the script's as the last of the list, in angstrom, with 1 for the list's unit.
// A site moves by h and by 2 h each way. The third derivative's part of the slope at h is a third of the difference
// of the two slopes, and the bar is twice it and the rounding of two energies over 2 h.
const H = 2 ** -14, ROUND = 2 ** -20, PAIR = 144, LAST = S.LNODE5 + S.NODE_BYTES - PAIR, beside = { off: null, m: null, head: 0n };
const seen = { n: 0, ties: 0, part: 0.0, off: 0.0, most: 0.0, sum: 0.0 };
function energyOf(off, R) {
  if (!beside.m) {
    beside.m = C.start(mod, 2, off); beside.off = off;
    beside.m.d.setFloat64(S.LNODE5 + 8, 1.0, true);
    beside.head = L.fnv(beside.m.u8, S.LNODE5, S.NODE_BYTES - PAIR);
  }
  const { m } = beside;
  if (beside.off !== off) { m.X.m_boot(); C.taken(m, m.X.x_law(2, off, I64(pins.hashes.lf2)) === 0, `x_law(2, ${off})`); beside.off = off; }
  R.forEach((x, i) => m.d.setFloat64(LAST + (8 * i), x, true));
  C.taken(m, m.X.l_dimer(64, 0.0, 0.0, 0.0, I64(L.fnv(m.u8, LAST, PAIR, beside.head))) === 1, 'l_dimer(64)');
  return m.X.m_e_pot();
}
// the four contacts' distances, angstrom, in ct_pair_contacts' order: the first molecule's hydrogens to the second's
// oxygen, then the second's to the first's
const at3 = (R, s) => [R[3 * s], R[(3 * s) + 1], R[(3 * s) + 2]], less = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
const len = (a) => Math.sqrt(dot(a, a)), unit = (a) => { const l = len(a); return a.map((x) => x / l); };
const CONTACTS = [[1, 3], [2, 3], [4, 0], [5, 0]], reachOf = (R) => CONTACTS.map(([h, o]) => len(less(at3(R, h), at3(R, o))));
function readForce(R, F, e, off, where) {
  want('T4', bits(energyOf(off, R)) === bits(e), `${where}: laid from its own sites the pair has another energy`);
  const sums = [0, 1, 2].map((c) => Math.abs([0, 1, 2, 3, 4, 5].reduce((s, a) => s + F[(3 * a) + c], 0.0))), size = most(F.map(Math.abs));
  seen.sum = Math.max(seen.sum, most(sums));
  want('T4', most(sums) <= (1024 * u) * Math.max(size, 1024.0), `${where}: the forces sum to ${most(sums)} kJ/mol a angstrom`);
  const near = reachOf(R).sort((a, b) => a - b);
  // at a tie the shortest contact alone has two slopes, one a side: a pair whose tie stands in the step's reach
  if ((off & C.SHORTEST) && near[1] - near[0] <= 4.0 * H) { seen.ties++; return; }
  for (let i = 0; i < 18; i++) {
    const slope = (h) => {
      const hi = R.slice(), lo = R.slice();
      hi[i] += h; lo[i] -= h;
      return (energyOf(off, lo) - energyOf(off, hi)) / (hi[i] - lo[i]);
    };
    const one = slope(H), two = slope(2.0 * H), third = Math.abs(two - one) / 3.0, apart = Math.abs(F[i] - one), bar = (2.0 * third) + ROUND;
    want('T4', apart <= bar, `${where}: force ${i} is ${F[i]}, the energy's slope ${one}, ${(apart / bar).toFixed(2)} of the bar`);
    seen.part = Math.max(seen.part, apart / bar);
    seen.off = Math.max(seen.off, Math.abs(F[i] - (one - ((two - one) / 3.0))));
  }
  seen.n++; seen.most = Math.max(seen.most, size);
}

// ---- the seven scripts, each on a new instance --------------------------------------------------------------------
const K = { pair: { 0: [], 256: [] }, node: {}, turn: { 0: [], 256: [] } }, SCR5 = 0x1F39000;
let records = 0, table = null;
want('T1', S.NAMES.join() === Object.keys(pins.scripts).join() && pins.fields.join() === S.FIELDS.join(), 'the pins name other scripts or fields');
test('T1', () => { for (const [n, v] of Object.entries(S.hashes(mod))) want('T1', BigInt(pins.hashes[n]) === v, `the hash ${n} is ${hex64(v)}, the pins' ${pins.hashes[n]}`); });
// what the fit writes, byte by byte against the pins', and the first word that is not theirs
function readFit(m) {
  for (const [key, block, at] of [['xtab5', '$XTAB5', S.XTAB5], ['xcon5', '$XCON5', S.XCON5], ['record2', 'record 2', S.REC(2)]]) {
    const b = Buffer.from(pins[key], 'hex'), i = b.findIndex((x, o) => x !== m.u8[at + o]) >> 3;
    if (i >= 0) want('T1', false, `the fit's ${block}: its word ${i} is ${bits(words(m, at + (8 * i), 1)[0])}, the pins' ${hex64(b.readBigUInt64LE(8 * i))}`);
  }
}
for (const nm of S.NAMES) test('T1', () => {
  let before = '', drawn = '';
  const got = S.run(mod, nm, pins.hashes, {
    before: (m) => { if (nm === 'refuse') before = digests(m); drawn = words(m, SCR5, 18).join(); },
    after: (m, i, s, r) => {
      const [name] = s, where = `${nm} call ${i}, ${S.text(s)}`;
      if (nm === 'fit' && i === 3) { readFit(m); table = m; }
      if (nm === 'fit' && name === 'x_pair') K.pair[m.X.l_off()].push(fromBits(field(r, 'return')));
      // x_pair asks for a pair's energy alone, as the pass does of an Out pair: no force enters the pair's scratch
      if (name === 'x_pair') want('T4', words(m, SCR5, 18).join() === drawn, `${where}: the energy alone is asked, and a force is written`);
      if (nm === 'refuse') test('T8', () => readRefusal(m, name, i, r, before));
      if (!['nodes', 'turn', 'sweep'].includes(nm) || name !== 'l_dimer' || field(r, 'return') !== '1') return;
      const off = m.X.l_off(), R = words(m, S.R5, 18), F = words(m, S.F5, 18), e = m.X.m_e_pot();
      if (nm === 'nodes') (K.node[off] ??= []).push(e);
      if (nm === 'turn') K.turn[off].push({ R, F, e });
      test('T4', () => readForce(R, F, e, off, where));
    },
  });
  const apart = S.apart(nm, got.recs);
  want('T1', apart === null, apart);
  records += got.recs.length;
});
read('T1', `${records} records, and the bytes that the fit writes`);
want('T4', seen.n + seen.ties === 260 + 196 + 188, `${seen.n} pairs read and ${seen.ties} left`);
read('T4', `${seen.n} pairs of waters by ${72 * seen.n} energies: a force stands within ${sci(seen.off)} kJ/mol a angstrom of the slope with the third derivative's part out, and within ${seen.part.toFixed(2)} of its bar; the largest is ${seen.most.toFixed(0)}; the six sites' sum is ${sci(seen.sum)} at most; ${seen.ties} pairs whose shortest contact ties in the step's reach are left`);
want('T8', tally.calls === 36 && tally.refused === 29, `${tally.calls} calls of refuse read, ${tally.refused} refused`);

// ---- this file's own reading of the crossing: a contact's four coordinates, the spline and the system -------------
// the hydrogen h, the oxygen o it points at, its own oxygen d and the two hydrogens of o, sites of a pair in bohr
function four(R, k) {
  const [h, o] = CONTACTS[k], d = 3 - o, H1 = at3(R, h), O = at3(R, o), v = less(H1, O), r = len(v), dir = v.map((x) => x / r);
  const arms = [less(at3(R, o + 1), O), less(at3(R, o + 2), O)], back = unit(arms[0].map((x, i) => x + arms[1][i]));
  const normal = unit([0, 1, 2].map((i) => (arms[0][(i + 1) % 3] * arms[1][(i + 2) % 3]) - (arms[0][(i + 2) % 3] * arms[1][(i + 1) % 3])));
  const angle = -dot(unit(less(at3(R, d), H1)), dir), p = dot(dir, back), n = dot(dir, normal);
  return [r, Math.max(-1.0, Math.min(1.0, angle)), p, ((2.0 * n * n) + (p * p)) - 1.0];
}
const apartOf = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + ((x - b[i]) ** 2), 0.0));
// a table: the box, the sites in it, a weight a site, the tail's constant and slopes, c0
const shape = (t, s) => t.sites.reduce((e, x, i) => e + (t.w[i] * (apartOf(s, x) ** 3)), t.tail[0]) + s.reduce((e, x, j) => e + (x * t.tail[1 + j]), 0.0);
const boxed = (t, y) => y.map((x, j) => (x - t.lo[j]) / t.rng[j]), crossing = (t, y) => -shape(t, boxed(t, y)) * Math.exp(-t.c0 * y[0]);
const nearest = (R) => { const r = reachOf(R); return r.indexOf(Math.min(...r)); };
// the module's own table, by its readings and the words of $XTAB5 that have none
function tableOf(m) {
  const n = m.X.x_knots(), at = (o, k) => words(m, S.XTAB5 + o, k);
  return { n, c0: at(8, 1)[0], beta: at(16, 1)[0], lo: at(32, 4), rng: at(64, 4), tail: at(96, 5), sites: Array.from({ length: n }, (_, i) => [0, 1, 2, 3].map((j) => m.X.x_site(i, j))),
    w: Array.from({ length: n }, (_, i) => m.X.x_site(i, 4)) };
}
// the table of the map's fitted pairs: B3's third step, solved here by elimination with the largest pivot and one
// round on what the first answer leaves
function own(m) {
  const pairs = Array.from({ length: C.FITTED }, (_, g) => { const x = words(m, S.ROW(g), 20); return { y: four(x, nearest(x)), e: x[19] }; });
  const lo = [0, 1, 2, 3].map((j) => Math.min(...pairs.map((p) => p.y[j]))), rng = lo.map((x, j) => Math.max(...pairs.map((p) => p.y[j])) - x);
  const t = { c0: m.X.x_const(10), lo, rng, sites: [], of: [], r: [], e: [] };
  for (const p of pairs) {
    const s = boxed(t, p.y), i = t.sites.findIndex((x) => apartOf(s, x) < 1e-9);
    if (i < 0) { t.sites.push(s); t.r.push(p.y[0]); t.e.push([p.e]); t.of.push(t.sites.length - 1); } else { t.e[i].push(p.e); t.of.push(i); }
  }
  const n = t.sites.length, A = [];
  t.n = n; t.value = t.e.map((v) => v.reduce((a, b) => a + b, 0.0) / v.length);
  for (let i = 0; i < n; i++) A.push([...t.sites.map((x) => apartOf(t.sites[i], x) ** 3), 1.0, ...t.sites[i]]);
  for (let j = 0; j < 5; j++) A.push([...t.sites.map((x) => (j ? x[j - 1] : 1.0)), 0.0, 0.0, 0.0, 0.0, 0.0]);
  const b = A.map((_, i) => (i < n ? -t.value[i] * Math.exp(t.c0 * t.r[i]) : 0.0)), first = solve(A, b);
  const left = b.map((x, i) => x - A[i].reduce((s, a, j) => s + (a * first[j]), 0.0)), more = solve(A, left), x = first.map((v, i) => v + more[i]);
  t.w = x.slice(0, n); t.tail = x.slice(n);
  return t;
}
function solve(A, b) {
  const M = A.map((r, i) => [...r, b[i]]), n = M.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j]; }
  }
  const x = Array(n).fill(0.0);
  for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; }
  return x;
}

// ---- T3: the record's 65 pairs ------------------------------------------------------------------------------------
test('T3', () => {
  L.need(table && K.pair[256].length === 65 && [0, 256, 125, 381].every((off) => K.node[off]?.length === 65), 'the 65 pairs are not read');
  const X = table.X, rec = L.bankRecord(table.d, 2), E = rec.E, w = C.engine('ct3/wall_ct3.json'), rc = rec.rc;
  // the fit's amplitudes over the record's, and the field's, whose charge is the map's: the engine finds a contact's
  // amplitude by bisection to 1e-6 of itself
  const part = { served_field: (rec.q[1] / w.q_h) ** 2, wall_oo: X.x_const(0) / w.a, wall_oh: X.x_const(2) / w.a_oh, wall_hh: X.x_const(4) / w.a_hh, contact_ho: X.x_const(15) / w.p, contact_hh: X.x_const(17) / w.p_hh };
  const alone = [], pass = [], total = [], plain = [];
  served.forEach((row, k) => {
    // the field that the record leaves out of its print: the cut's shift and the far copy, the acceptor 40 bohr on
    let cut = 0.0;
    for (const [a, x] of row.donor_centers.entries()) for (const [b, y] of row.acceptor_centers.entries()) {
      const r = len(less(x, y)), far = len(less(x, [y[0] + 40.0, y[1], y[2]]));
      cut += (rec.q[a ? 1 : 0] * rec.q[b ? 1 : 0]) * ((((r - rc) / (rc * rc)) - (1.0 / rc)) + (1.0 / far));
    }
    const columns = row.ct_table + Object.entries(part).reduce((s, [c, q]) => s + (q * row[c]), 0.0), got = K.node[256][k] / E;
    alone.push(Math.abs(K.pair[256][k] - row.ct_table)); pass.push(Math.abs((K.node[381][k] / E) - row.ct_table));
    total.push(Math.abs((got - cut) - columns)); plain.push(Math.abs(got - row.served_total));
  });
  // on the engine's own pairs the bar is its print's; the kernel's stand within 1.6e-10 of them, where both solves stop
  const bar = (k) => (X.x_source() ? 1e-9 : k < C.FITTED ? 1e-13 : 1e-11), over = (v) => v.findIndex((x, k) => !(x <= bar(k)));
  for (const [what, v] of [['x_pair', alone], ['the crossing in the pass', pass], ['the seven columns', total]]) want('T3', over(v) < 0, `${served[Math.max(over(v), 0)].node}: ${what} is ${sci(v[over(v)] ?? 0)} hartree off the record`);
  const split = (v) => `${sci(most(v.slice(0, C.FITTED)))} and ${sci(v[C.FITTED])}`;
  read('T3', `hartree off the record at the 64 pairs and at the one held out: the crossing ${split(alone)}, in the pass ${split(pass)}; the seven columns ${split(total)} with the field's cut out and the contacts' amplitudes the fit's, ${split(plain)} with both in`);
});

// ---- T5: the tie of two contacts ----------------------------------------------------------------------------------
test('T5', () => {
  const arc = pins.calls.turn.filter(([n, a]) => n === 'l_dimer' && a[4] === 'lfn2').map(([, a]) => a.slice(1, 4).map((x) => (typeof x === 'string' ? fromBits(x) : x))), n = arc.length / 2, U = 1.0 / L.bankRecord(table.d, 2).L, E = L.bankRecord(table.d, 2).E;
  const t = tableOf(table), of = (R, k) => E * crossing(t, four(R.map((x) => x * U), k));
  // the energy's change between two places less the work of the force on the acceptor, whose orientation is held
  const steps = (v) => Array.from({ length: n - 1 }, (_, i) => {
    const [a, b] = [v[i], v[i + 1]], way = less(arc[i + 1], arc[i]), pull = [0, 1, 2].map((c) => [3, 4, 5].reduce((s, x) => s + (0.5 * (a.F[(3 * x) + c] + b.F[(3 * x) + c])), 0.0));
    return (b.e - a.e) + dot(pull, way);
  });
  L.need(n === 97 && K.turn[0].length === 98 && K.turn[256].length === 98, `the turn has ${n} places, ${K.turn[0].length} and ${K.turn[256].length} pairs`);
  const blend = steps(K.turn[0]).map(Math.abs), alone = steps(K.turn[256]).map(Math.abs), at = alone.indexOf(most(alone)), R = K.turn[256].slice(at, at + 2).map((p) => p.R), [a, b] = R.map(nearest);
  const jump = Math.abs(0.5 * ((of(R[0], b) - of(R[0], a)) + (of(R[1], b) - of(R[1], a)))), rest = most(alone.filter((_, i) => i !== at));
  want('T5', a !== b, `the shortest contact's largest step stands between two places with the same contact`);
  want('T5', Math.abs(alone[at] - jump) <= 0.01 * jump, `the shortest contact steps by ${alone[at]} kJ/mol at its tie, its two contacts are ${jump} apart`);
  want('T5', most(blend) <= jump / 16 && rest <= jump / 16, `the blend steps by ${most(blend)} kJ/mol over the slope's work, the shortest contact off its tie by ${rest}; the jump is ${jump}`);
  // a tie by the bits: the shortest contact is the first, and the blend is the mean of the two
  const tie = [K.turn[0][97], K.turn[256][97]], r = reachOf(tie[0].R).map(bits), two = [0, 1, 2, 3].filter((k) => r[k] === r[nearest(tie[0].R)]), e = two.map((k) => of(tie[0].R, k));
  L.need(two.length === 2, `the tie has ${two.length} shortest contacts by their bits`);
  want('T5', Math.abs((tie[0].e - tie[1].e) - (0.5 * (e[1] - e[0]))) <= 1e-9, `at the tie the blend stands ${tie[0].e - tie[1].e} kJ/mol from the shortest contact, half of the two's distance is ${0.5 * (e[1] - e[0])}`);
  read('T5', `over the ${n} places the blend's energy leaves its slope's work by ${sci(most(blend))} kJ/mol at most; the shortest contact alone by ${alone[at].toFixed(4)} at its tie, where its two contacts are ${jump.toFixed(4)} apart, and by ${sci(rest)} elsewhere; at a tie by the bits the blend is the mean`);
});

// ---- T6: the sites and the system ---------------------------------------------------------------------------------
test('T6', () => {
  L.need(table, 'no fit is read');
  const mine = own(table), t = tableOf(table);
  L.need(t.n === mine.n && t.n === table.X.x_const(13), `the module has ${t.n} sites, this file ${mine.n}`);
  const place = most(t.sites.map((s, i) => apartOf(s, mine.sites[i]))), box = most([...t.lo, ...t.rng].map((x, i) => Math.abs(x - [...mine.lo, ...mine.rng][i])));
  want('T6', place <= 1e-12 && box <= 1e-12, `a site stands ${place} of the box off this file's, a side of the box ${box}`);
  const values = t.sites.map((s, i) => Math.abs((-shape(t, s) * Math.exp(-t.c0 * mine.r[i])) - mine.value[i])), worst = most(values);
  want('T6', worst <= 1e-12, `at site ${values.indexOf(worst)} the spline is ${worst} hartree off the site's value`);
  // the two answers where no site stands, half way between a site and the next
  const between = mine.sites.slice(1).map((s, i) => s.map((x, j) => 0.5 * (x + mine.sites[i][j]))), size = most(mine.w.map(Math.abs));
  const apart = most(between.map((s) => Math.abs(shape(t, s) - shape(mine, s)) * Math.exp(-t.c0 * (t.lo[0] + (s[0] * t.rng[0])))));
  want('T6', apart <= 1e-12, `between two sites the module's spline is ${apart} hartree off this file's`);
  const off = most([...t.w, ...t.tail].map((x, i) => Math.abs(x - [...mine.w, ...mine.tail][i]))) / size;
  want('T6', off <= 1e-9, `a weight is ${off} of the largest off this file's`);
  const spread = most(mine.e.map((v) => Math.max(...v) - Math.min(...v)));
  want('T6', Math.abs(table.X.x_const(14) - spread) <= 1e-15, `the largest spread of a site is ${table.X.x_const(14)}, this file's ${spread}`);
  read('T6', `${t.n} sites of ${C.FITTED} pairs; the spline within ${sci(worst)} hartree of the sites' values and within ${sci(apart)} of this file's between them; the weights within ${sci(off)} of the largest`);
});

// ---- T7: the bond -------------------------------------------------------------------------------------------------
test('T7', () => {
  const [six, seven] = [1, 2].map((k) => ({ m: C.start(mod, k, 0), E: 0.0 })), A = 2.6, B = 3.1, LEAST = -4e-3;
  for (const s of [six, seven]) { s.E = L.bankRecord(s.m.d, 1).E; s.b = C.bond(s.m, 2.2, 7.2); }
  const holds = (s) => s.b.inside && s.b.r >= A && s.b.r <= B && s.b.e / s.E <= LEAST;
  want('T7', holds(seven), `under law 2 the least energy is ${seven.b.e / seven.E} hartree at ${seven.b.r} angstrom`);
  want('T7', !holds(six), `under law 1 a bond of ${six.b.e / six.E} hartree stands at ${six.b.r} angstrom`);
  const say = (s) => `${sci(s.b.e / s.E, 2)} hartree, ${s.b.e.toFixed(2)} kJ/mol, at ${s.b.r.toFixed(3)} angstrom`;
  read('T7', `the least energy under law 2 ${say(seven)}; under law 1 ${say(six)}`);
});

// ---- T2: the older bytes, and the fork ----------------------------------------------------------------------------
// a water text, form by form: a form is a func or a global with the comment lines over it
function forms(text) {
  const o = new Map([['the header', []]]);
  let note = [], cur = o.get('the header'), first = true;
  for (const l of text.split('\n')) {
    const f = /^\((func|global) (\$\w+)/.exec(l);
    if (f) { if (first) { cur.push(...note); first = false; o.set(f[2], cur = [l]); } else o.set(f[2], cur = [...note, l]); note = []; } else if (/^(;;|$)/.test(l)) note.push(l); else cur.push(l);
  }
  return o.set('the end', note);
}
const code = (ls) => ls.map((l) => l.replace(/;;.*$/, '').trim().replace(/\s+/g, ' ')).filter(Boolean);
// the lines of a that a longest common run of lines with b leaves out
function lost(a, b) {
  const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), o = [];
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  for (let i = 0, j = 0; i < n;) { if (j < m && a[i] === b[j]) { i++; j++; } else if (j < m && T[i][j + 1] >= T[i + 1][j]) j++; else o.push(a[i++]); }
  return o;
}
test('T2', () => {
  const sha = (b) => createHash('sha256').update(b).digest('hex');
  for (const l of ['pins5l.sha256', 'pins5x.sha256'].filter((f) => existsSync(join(here, f)))) for (const row of file(l).toString().trim().split('\n')) {
    const [sum, f] = row.trim().split(/\s+/);
    want('T2', sha(file(f)) === sum, `${f} is not the bytes that ${l} lists`);
  }
  const law = forms(file('src_s5l/99_water5.wat').toString()), fork = forms(readFileSync(join(SRC, '99_water5.wat'), 'utf8'));
  const added = [...fork.keys()].filter((n) => !law.has(n)), kept = [...fork.keys()].filter((n) => law.has(n)), EDITED = ['$m_forces', '$m_tables_bad'];
  want('T2', kept.join() === [...law.keys()].join(), 'the fork does not hold the law\'s functions and globals in the law\'s order');
  let same = 0, more = 0;
  for (const [n, a] of law) {   // the edits put lines in, and every line of the law's code stands in the law's order
    const ca = code(a), cb = code(fork.get(n) ?? []);
    if (ca.join('\n') === cb.join('\n')) { same++; continue; }
    want('T2', EDITED.includes(n), `${n} is outside B5's three edits, and the fork changes it`);
    const gone = lost(ca, cb);
    want('T2', gone.length === 0, `${n}: the law's line is not in the fork: ${gone[0]}`);
    more += cb.length - ca.length;
  }
  const calls = code([...fork.values()].flat()).join('\n').split('(call $x_term').length - 1;
  want('T2', calls === 1, `the fork calls $x_term at ${calls} places`);
  read('T2', `the fork leaves the code of ${same} of the law's ${law.size} forms as it is and puts ${more} lines in the others${added.length ? `, and adds ${added.join(', ')}` : ''}`);
});

// ---- T8, on: the regime -------------------------------------------------------------------------------------------
test('T8', () => {
  const names = (m) => WebAssembly.Module.exports(m).map((e) => e.name), got = names(mod);
  const all = [...names(new WebAssembly.Module(file('kernel_s5l.wasm'))), ...['fit', 'law', 'const', 'site', 'knots', 'hash', 'pair', 'source', 'refusals', 'why'].map((n) => `x_${n}`)];
  want('T8', [...got].sort().join() === [...all].sort().join(), `the exports: more ${got.filter((x) => !all.includes(x))}, missing ${all.filter((x) => !got.includes(x))}`);
  want('T8', WebAssembly.Module.imports(mod).length === 0, 'the module imports');
  const { X } = S.fresh(mod), pages = X.memory.buffer.byteLength / 65536;
  let grew = true;
  try { X.memory.grow(1); } catch { grew = false; }
  want('T8', pages === 1354 && !grew, `the memory holds ${pages} pages${grew ? ' and grows' : ''}`);
  const v = spawnSync('wasm-tools', ['validate', '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types', wasmPath], { encoding: 'utf8' });
  want('T8', v.status === 0, `wasm-tools validate: ${String(v.stderr || v.error).trim().slice(0, 200)}`);
  const text = spawnSync('wasm-tools', ['print', wasmPath], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout;
  const base = Object.fromEntries([...text.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)].map((m) => [m[1], Number(m[2]) >>> 0]));
  const regions = Object.entries({ LW5: [S.LW5, 256], LBANK5: [S.LBANK5, 992], LNODE5: [S.LNODE5, S.NODE_BYTES], XW5: [S.XW5, 64], XSCR5: [S.XSCR5, 768], XTAB5: [S.XTAB5, S.TAB_BYTES],
    XCON5: [S.XCON5, S.CON_BYTES], XMAP5: [S.XMAP5, S.MAP_BYTES], XWORK5: [S.XWORK5, 589824] });
  want('T8', base.SCR5 === SCR5, `the base SCR5 is ${base.SCR5}, the gate reads ${SCR5}`);
  regions.forEach(([n, [a, size]], i) => {
    want('T8', base[n] === a, `the base ${n} is ${base[n]}, B1's ${a}`);
    want('T8', a + size <= (regions[i + 1]?.[1][0] ?? 1354 * 65536), `${n} runs into ${regions[i + 1]?.[0] ?? 'the end'}`);
    for (const [o, at] of Object.entries(base)) want('T8', regions.some(([r]) => r === o) || !(at >= a && at < a + size), `the base ${o} stands inside ${n}`);
  });
  read('T8', `${tally.refused} refused of ${tally.calls} calls; ${got.length} exports, ${pages} pages`);
});

// ---- T2's older gate, and T9 --------------------------------------------------------------------------------------
if (older) {
  const out = await older, line = (w) => [...out.matchAll(new RegExp(`^(L\\d+) [^:]*: ${w}`, 'gm'))].map((m) => m[1]);
  want('T2', line('FAIL').join() === 'L8' && line('PASS').length === 7, `gate5l.mjs on this module: red ${line('FAIL')}, ${line('PASS').length} green`);
  read('T2', `gate5l.mjs green but ${line('FAIL')}`);
} else read('T2', 'gate5l.mjs not run (--no-older)');
let cost = 'not read (--no-cost)';
if (COST) test('T9', () => {
  const c = C.costs(wasmPath);
  want('T9', c.law2_over_law1 <= 2.0, `FX1: the step under law 2 is ${c.law2_over_law1} of law 1's`);
  want('T9', c.fit_ms <= 1500.0, `FX2: x_fit takes ${c.fit_ms} ms`);
  want('T9', c.law1_over_older <= 0.9, `FX5: the step under law 1 is ${c.law1_over_older} of the law module's`);
  want('T9', c.same === 1, 'the two modules part under law 1');
  read('T9', `law 2 over law 1 ${c.law2_over_law1.toFixed(2)}, x_fit ${c.fit_ms.toFixed(0)} ms, law 1 over the law module's ${c.law1_over_older.toFixed(2)}`);
  cost = C.costLine(c);
});

for (const g of GATES) console.log(`${g} ${NAMES[g]}: ${g in fails ? `FAIL (${fails[g]})` : `PASS (${(reads[g] ?? []).join('; ')})`}`);
const green = GATES.filter((g) => !(g in fails)).length;
console.log(`S5x kernel gates: ${green}/${GATES.length} (${records} records${COST ? '' : '; T9 not read'}; ${((performance.now() - t0) / 1000).toFixed(0)} s)`);
console.log(`cost: ${cost}`);
process.exit(green === GATES.length ? 0 : 1);
