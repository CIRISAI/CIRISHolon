// The gate of the books of a fusion (briefs/FUSE.md, F1 to F8). usage: node gate3f.mjs [kernel_s3f.wasm]
// F0 is the referee's own test (cargo test -p holon-kernel-ref --test kernel3f_ref). F1 and F7 read pins; F2 to F6 form
// every number again from the calls and from the table's bytes. The last line is a cost, no bar.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] ?? join(here, 'kernel_s3f.wasm');
const pins = JSON.parse(readFileSync(join(here, 'pins3f.json'), 'utf8'));
const NAMES = { F1: 'bits', F2: 'the books', F3: 'the closing', F4: 'the energies', F5: 'what leaves and what is loose',
                F6: 'the refusals', F7: 'nothing moved', F8: 'regime' };
const fails = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
// a trap in the module is the test's red, and the tests after it still run
const test = (g, body) => { try { body(); } catch (e) { want(g, false, `trap: ${e.message}`); } };

const module = new WebAssembly.Module(readFileSync(wasmPath));
const X = new WebAssembly.Instance(module, {}).exports;
const dv = () => new DataView(X.memory.buffer);
const NUC3 = 0x1E20000, SET3 = 0x1E21000, FUSE3 = 0x1E21100;
const region = (at, n) => Buffer.from(X.memory.buffer, at, n).toString('hex');
const bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return '0x' + d.getBigUint64(0).toString(16).padStart(16, '0'); };
const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

// ---- S3's ten rows, read from the module's table
const U_MEV = dv().getFloat64(NUC3 + 16, true);
const table = [];
for (let k = 0; k < dv().getInt32(NUC3, true); k++) {
  const p = NUC3 + 64 + 32 * k;
  table.push({ z: dv().getInt32(p, true), a: dv().getInt32(p + 4, true), mass: dv().getFloat64(p + 16, true) });
}
const rowOf = (z, a) => table.find((r) => r.z === z && r.a === a);

// ---- the scripts of F4. A reaction is written [atoms in, free words in, atoms out, free words out]
const H = (n) => [1, 1, n], HE = (n) => [2, 4, n], LI = [3, 7, 1], BE = [4, 9, 1], B = [5, 11, 1], C = (n) => [6, 12, n],
      O = [8, 16, 1], F = [9, 19, 1], NE = [10, 20, 1], NU = (n) => [8, n];
const ROWS = [H(1), HE(1), LI, BE, B, C(1), [7, 14, 1], O, F, NE];
const write = ([ai, wi, ao, wo]) => [['f_begin'], ...ai.map((x) => ['f_atom', 0, ...x]), ...wi.map((x) => ['f_lepton', 0, ...x]),
  ...ao.map((x) => ['f_atom', 1, ...x]), ...wo.map((x) => ['f_lepton', 1, ...x]), ['f_close']];
const SUN = [[[H(4)], [], [HE(1)], [NU(2)]], [[H(4), C(1)], [], [HE(1), C(1)], [NU(2)]], [[HE(3)], [], [C(1)], []], [[C(1), HE(1)], [], [O], []]];
const MORE = [[[LI, H(1)], [], [HE(2)], []], [[B, H(1)], [], [HE(3)], []], [[O, HE(1)], [], [NE], []], [[C(2)], [], [NE, HE(1)], []],
  [[F, H(1)], [], [O, HE(1)], []], [[LI, HE(1)], [], [B], []], [[HE(1)], [NU(2)], [H(4)], []], [[HE(1)], [], [HE(1)], []]];
const NOROW = [[[H(2)], [], [[1, 2, 1]], [NU(1)]], [[BE, HE(1)], [], [C(1), [0, 1, 1]], []],
  [[[1, 2, 2]], [], [HE(1)], []]];
const REFUSED = [[[H(4)], [], [HE(1)], []], [[H(4)], [], [HE(1)], [[15, 2], NU(2)]], [[H(4)], [], [HE(1)], [[0, 2]]],
  [[H(4)], [], [HE(1)], [[15, 2]]], [[H(1)], [], [], [[15, 2], [0, 2]]], [[HE(2)], [], [C(1)], []], [[H(4)], [], [HE(1)], [[7, 2]]]];
const PAIRS = [];
for (let k = 0; k < 10; k++) for (let l = k; l < 10; l++) for (let m = 0; m < 10; m++) PAIRS.push([[ROWS[k], ROWS[l]], [], [ROWS[m]], []]);
const SCRIPTS = {
  sun: SUN.flatMap(write),
  more: MORE.flatMap(write),
  pairs: PAIRS.flatMap(write),
  norow: NOROW.flatMap(write),
  fence: [...REFUSED.flatMap(write),
    ['f_begin'], ['f_atom', 0, 1, 1, 1], ['f_close'], ['f_begin'], ['f_atom', 1, 1, 1, 1], ['f_close'], ['f_begin'], ['f_close'], ['f_begin'],
    ['f_atom', 2, 1, 1, 1], ['f_atom', -1, 1, 1, 1],
    ...[[2, 1], [1, 513], [-1, 1], [1, 0]].map((x) => ['f_atom', 0, ...x, 1]), ...[0, -3, 4097].map((n) => ['f_atom', 0, 1, 1, n]),
    ...[0, 1, 2].map(() => ['f_atom', 0, 512, 512, 4096]), ['f_lepton', 0, 0, 1], ['f_lepton', 1, 0, 1], ['f_begin'],
    ...[-1, 16, 14, 6, 1, 9].map((w) => ['f_lepton', 0, w, 1]), ['f_lepton', 0, 8, 0],
    ...write(SUN[0]), ['f_atom', 0, 1, 1, 1], ['f_lepton', 1, 8, 1], ['f_close'], ...write(SUN[0])],
};

// ---- the gate's own count of a reaction, from the calls alone. A side holds how many it has of each of the sixteen words
const popcount = (w) => (w & 1) + (w >> 1 & 1) + (w >> 2 & 1);
const empty = () => ({ sets: 0, has: new Array(16).fill(0), nuclei: 0, electrons: 0, nus: 0, norow: 0, over: 0 });
const own = () => ({ side: [empty(), empty()], closed: false, energy: 0, refusals: 0, why: 0 });
const total = (s, f) => s.has.reduce((t, n, w) => t + n * f(w), 0);
const books = (s) => [s.sets, total(s, () => 1), total(s, (w) => w >> 3), total(s, popcount)];
const apart = (m) => { const [a, b] = m.side.map(books); return a.findIndex((v, i) => v !== b[i]) + 1; };
const within = (n) => n >= 1 && n <= 4096;
// what a call is refused with, or 0
function codeOf(m, [f, s, x, y, n]) {
  if (f === 'f_begin') return 0;
  if (m.closed) return 6;
  if (f === 'f_close') {
    if (m.side.some((d) => total(d, () => 1) === 0)) return 7;
    return apart(m) ? 50 + apart(m) : m.side.some((d) => d.norow) ? 8 : 0;
  }
  if (s !== 0 && s !== 1) return 1;
  if (f === 'f_lepton') return ![0, 7, 8, 15].includes(x) ? 3 : within(y) && total(m.side[s], () => 1) + y <= 2 ** 24 ? 0 : 4;
  if (y < 1 || y > 512 || x < 0 || x > y) return 2;
  return within(n) && total(m.side[s], () => 1) + n * (3 * y + x) <= 2 ** 24 ? 0 : 4;
}
// lay the call in the gate's own count; the answer is the code
function lay(m, call) {
  const [f, s, x, y, n] = call, code = codeOf(m, call), d = m.side[s];
  if (code) { m.refusals++; m.why = code; }
  else if (f === 'f_begin') Object.assign(m, { side: [empty(), empty()], closed: false, energy: 0 });
  else if (f === 'f_close') { m.closed = true; m.energy = m.side[0].over - m.side[1].over; }
  else if (f === 'f_lepton') { d.has[x] += y; if (x === 8) d.nus += y; }
  else {
    d.sets += n * y; d.nuclei += n; d.electrons += n * x;
    for (const [words, k] of [[[14, 13, 3], x], [[14, 5, 3], y - x], [[0], x]]) for (const w of words) d.has[w] += n * k;
    const r = rowOf(x, y);
    if (r) d.over += n * (r.mass - r.a); else d.norow += n;
  }
  return code;
}
// every script from c_init and f_init: look(name, call, ret, the gate's own count, its code, the index)
const play = (look, names = Object.keys(SCRIPTS)) => names.forEach((name) => {
  X.c_init(); X.f_init();
  const m = own();
  SCRIPTS[name].forEach((call, i) => { const ret = X[call[0]](...call.slice(1)); look(name, call, ret, m, lay(m, call), i); });
});
const last = (list) => list.map(() => null); // one place a reaction, filled at its close

// ---- F1, and F8's spare bytes: one record a call
const side = (s) => [X.f_sets(s), X.f_words(s), X.f_beats(s), X.f_places(s), X.f_charge6(s), X.f_nuclei(s), X.f_electrons(s)];
let records = 0;
want('F1', Object.keys(pins).join() === Object.keys(SCRIPTS).join(), 'the pins name other scripts');
for (const name of Object.keys(SCRIPTS)) test('F1', () => {
  want('F1', pins[name]?.length === SCRIPTS[name].length, `${name}: ${pins[name]?.length} pins for ${SCRIPTS[name].length} calls`);
  play((_, call, ret, m, code, i) => {
    const got = [ret ?? null, ...side(0), ...side(1), X.f_books(), X.f_closed(), bits(X.f_energy_u()), bits(X.f_energy_mev()),
                 X.f_neutrinos(), X.f_refusals(), X.f_why(), hex(X.f_digest()), hex(X.c_digest())];
    const pin = pins[name]?.[i] ?? [];
    want('F1', got.length === pin.length, `${name} ${call}: ${pin.length} fields pinned`);
    got.forEach((v, j) => want('F1', v === pin[j], `${name} ${call} field ${j}: ${v} against ${pin[j]}`));
    records++;
  }, [name]);
  want('F8', /^0*$/.test(region(FUSE3 + 108, 20)), `${name}: a spare byte of $FUSE3 is not 0`);
});

// ---- F2: the four books and the charge, both sides, after every call
test('F2', () => {
  X.c_init();
  const q = Array.from({ length: 16 }, (_, w) => X.c_word(w));
  play((name, call, ret, m) => {
    for (const s of [0, 1]) {
      const d = m.side[s], mine = [...books(d), total(d, (w) => q[w]), d.nuclei, d.electrons];
      want('F2', same(side(s), mine), `${name} ${call} side ${s}: ${side(s)} against ${mine}`);
      const [nus, norow] = [24, 28].map((o) => dv().getInt32(FUSE3 + 32 * s + o, true)); // the two that no reading gives alone
      want('F2', nus === d.nus && norow === d.norow, `${name} ${call} side ${s}: nus ${nus}, norow ${norow} against ${d.nus}, ${d.norow}`);
    }
    want('F2', X.f_books() === apart(m), `${name} ${call}: f_books ${X.f_books()} against ${apart(m)}`);
  });
  for (const s of [2, -1, 32]) want('F2', side(s).every((v) => v === -1), `side ${s} reads ${side(s)}`);
});

// ---- F3: which of the 550 close, by the charge and the count of the rows alone
let closing = 0;
test('F3', () => {
  let k = 0;
  play((name, call, ret) => {
    if (call[0] !== 'f_close') return;
    const [[x, y], , [to]] = PAIRS[k++], z = x[0] + y[0] - to[0], a = x[1] + y[1] - to[1];
    const code = a !== 0 ? 51 : z !== 0 ? 52 : 0;
    want('F3', ret === (code ? 0 : 1) && X.f_closed() === ret && (ret === 1 || X.f_why() === code),
      `(${x}) and (${y}) to (${to}): ${ret}, closed ${X.f_closed()}, why ${X.f_why()} against ${code}`);
    if (ret === 1) closing++;
  }, ['pairs']);
  want('F3', k === 550, `${k} reactions`);
});

// ---- F4: the energies, from the table's bytes
const reads = { sun: last(SUN), more: last(MORE) };
test('F4', () => {
  let k = {};
  play((name, call, ret, m) => {
    want('F4', bits(X.f_energy_u()) === bits(m.energy) && bits(X.f_energy_mev()) === bits(m.energy * U_MEV),
      `${name} ${call}: ${X.f_energy_u()} u, ${X.f_energy_mev()} MeV against ${m.energy}, ${m.energy * U_MEV}`);
    if (call[0] === 'f_close' && name in reads) {
      want('F4', ret === 1, `${name}: a reaction of the table does not close, why ${X.f_why()}`);
      reads[name][k[name] = (k[name] ?? -1) + 1] = { u: X.f_energy_u(), mev: X.f_energy_mev(), nu: X.f_neutrinos() };
    }
  });
  const [a, b] = reads.sun, printed = reads.sun.map((r) => r.mev.toFixed(4)).join();
  want('F4', printed === '26.7310,26.7310,7.2747,7.1619', `the four of sun: ${printed}`);
  want('F4', bits(a.u) === bits(b.u) && bits(a.mev) === bits(b.mev), 'the carbon-helped reaction is not the first by bits');
  want('F4', bits(reads.more[6].u) === bits(-a.u) && bits(reads.more[6].mev) === bits(-a.mev), `the reversed reaction: ${reads.more[6].mev}`);
  want('F4', reads.more[7].u === 0 && reads.more[7].mev === 0, `helium-4 to helium-4: ${reads.more[7].mev}`);
});

// ---- F5: the neutrinos that leave, and an atom's free pieces
test('F5', () => {
  want('F5', reads.sun.map((r) => r?.nu).join() === '2,2,0,0', `neutrinos ${reads.sun.map((r) => r?.nu)}`);
  want('F5', reads.more[6]?.nu === -2, `the reversed reaction: ${reads.more[6]?.nu} neutrinos`);
  want('F5', table.length === 10, `${table.length} rows`);
  for (const r of table) for (const s of [0, 1]) {
    X.f_begin();
    X.f_atom(s, r.z, r.a, 1);
    want('F5', X.f_nuclei(s) === 1 && X.f_electrons(s) === r.z && X.f_nuclei(1 - s) === 0, `(${r.z}, ${r.a}): ${X.f_nuclei(s)} nuclei, ${X.f_electrons(s)} electrons`);
  }
});

// ---- F6: a refused call returns 0, counts one, keeps its code and moves no other byte of $FUSE3 and none of $SET3
let refused = 0;
test('F6', () => {
  const shot = () => [region(FUSE3, 128), region(SET3, 64)];
  const one = (m, call) => {
    const code = codeOf(m, call), before = shot(), ret = X[call[0]](...call.slice(1)), after = shot();
    lay(m, call);
    if (!code) return want('F6', (ret ?? 1) === 1 && X.f_refusals() === m.refusals && X.f_why() === m.why, `${call}: ${ret}, refusals ${X.f_refusals()}, why ${X.f_why()}`);
    refused++;
    want('F6', ret === 0 && X.f_why() === code && X.f_refusals() === m.refusals, `${call}: ${ret}, why ${X.f_why()} against ${code}, refusals ${X.f_refusals()} against ${m.refusals}`);
    want('F6', before[0].slice(0, 200) === after[0].slice(0, 200) && before[0].slice(216) === after[0].slice(216) && before[1] === after[1], `${call} moved a byte`);
  };
  for (const name of Object.keys(SCRIPTS)) {
    X.c_init(); X.f_init();
    const m = own();
    for (const call of SCRIPTS[name]) one(m, call);
  }
  // beyond the scripts: a free word on no side and past the most, and the order of the checks where two faults meet
  X.f_init();
  const m = own();
  for (const call of [['f_atom', 1, 2, 4, 3], ['f_lepton', 2, 8, 1], ['f_lepton', -1, 8, 1], ['f_lepton', 1, 8, 4097], ['f_lepton', 1, 8, -1],
    ['f_lepton', 1, 8, 4096], ['f_atom', 2, 2, 1, 0], ['f_atom', 0, 2, 1, 0], ['f_atom', 0, -1, 512, 1], ['f_lepton', 2, 14, 0], ['f_lepton', 1, 14, 0],
    ...Array.from({ length: 16 }, (_, w) => ['f_lepton', 0, w, 1]), ['f_close'], ...write([[[1, 2, 1]], [], [HE(1)], []]),
    ...write(SUN[2]), ['f_atom', 2, 2, 1, 0], ['f_lepton', 2, 14, 0], ['f_close']]) one(m, call);
  // a reading changes no byte
  const before = shot();
  for (const s of [0, 1, 2]) side(s);
  X.f_books(); X.f_closed(); X.f_energy_u(); X.f_energy_mev(); X.f_neutrinos(); X.f_refusals(); X.f_why(); X.f_digest();
  want('F6', same(before, shot()), 'a reading moved a byte');
});

// ---- F7: the older tiers' bytes, and S3c's five scripts on this module
const OLDER = {
  'src/95_nucleus3.wat': '2fb54c949b7584c49a21b872f0cf78efded7201960e25cc71ea1f9221b331214',
  'src/96_table3n.wat': '06258988a956577e40f127d21068798c5b5bc0d58d25c012159ea752a6bdccde',
  'src_s3c/95c_closed3.wat': 'dca32adac08aa69e73a6f37abe218dfd27cff33f44600dc57f8398cc44eb2dcb',
  'pins3n.json': '48f6759fb784d3dd7ab116ac5d1eb86a0027f3c4435b0d3b26814e121e84c468',
  'pins3c.json': '38beddb90015295071b119a32cde817aa0717493725fd7dd38685f83b4debe6d',
};
let older = 0;
test('F7', () => {
  for (const [f, sha] of Object.entries(OLDER))
    want('F7', createHash('sha256').update(readFileSync(join(here, f))).digest('hex') === sha, `${f} is not the committed bytes`);
  const triples = Array.from({ length: 4096 }, (_, i) => [i & 15, (i >> 4) & 15, i >> 8]);
  const nuc = (list) => list.map(([z, a]) => ['c_nucleus', z, a]);
  const S3C = {
    words: Array.from({ length: 18 }, (_, i) => ['c_word', i - 1]),
    sets: [...triples, [16, 13, 3], [14, -1, 3], [14, 13, 19]].map((w) => ['c_close', ...w]),
    ten: nuc(ROWS),
    more: nuc([[0, 1], [1, 2], [2, 3], [8, 16], [8, 18], [92, 238], [512, 512]]),
    fence: nuc([[0, 0], [-1, 1], [2, 1], [1, 513], [1, -4], [8, 16]]),
  };
  const pin = JSON.parse(readFileSync(join(here, 'pins3c.json'), 'utf8'));
  for (const [name, calls] of Object.entries(S3C)) {
    X.c_init();
    want('F7', pin[name].length === calls.length, `${name}: ${pin[name].length} pins for ${calls.length} calls`);
    calls.forEach(([f, ...args], i) => {
      const ret = X[f](...args);
      const got = [ret, X.c_charge6(), X.c_words(), X.c_leptons(), X.c_row(), X.c_refusals(), X.c_why(), bits(X.c_mass()),
                   bits(X.c_over()), bits(X.c_over_mev()), hex(X.c_digest())];
      want('F7', same(got, pin[name][i]), `S3c ${name} ${f}(${args}): ${got} against ${pin[name][i]}`);
      older++;
    });
  }
  want('F7', older === 4140, `${older} of S3c's records`);
});

// ---- F8: the regime
test('F8', () => {
  const exported = (f) => [...readFileSync(join(here, f), 'utf8').replace(/;;.*$/gm, '').matchAll(/\(export "(\w+)"\)/g)].map((m) => m[1]);
  const mine = ['init', 'begin', 'atom', 'lepton', 'close', 'sets', 'words', 'beats', 'places', 'charge6', 'nuclei', 'electrons',
                'books', 'closed', 'energy_u', 'energy_mev', 'neutrinos', 'refusals', 'why', 'digest'].map((x) => `f_${x}`);
  const c = exported('src_s3c/95c_closed3.wat');
  const names = ['memory', ...exported('src/95_nucleus3.wat'), ...c, ...mine].sort();
  const got = WebAssembly.Module.exports(module).map((e) => e.name).sort();
  want('F8', c.length === 14 && mine.length === 20 && got.join() === names.join(), `exports ${got.filter((x) => !names.includes(x))} / ${names.filter((x) => !got.includes(x))}`);
  want('F8', WebAssembly.Module.imports(module).length === 0, 'the module imports');
  const v = spawnSync('wasm-tools', ['validate', '--features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types', wasmPath], { encoding: 'utf8' });
  want('F8', v.status === 0, `the validator: ${String(v.stderr || v.error).trim().split('\n').pop()}`);
  let grew = true;
  try { X.memory.grow(1); } catch { grew = false; }
  want('F8', X.memory.buffer.byteLength === 483 * 65536 && !grew, `${X.memory.buffer.byteLength / 65536} pages`);
});

for (const g of Object.keys(NAMES)) console.log(`${g} ${NAMES[g]}: ${g in fails ? 'FAIL (' + fails[g] + ')' : 'PASS'}`);
const green = Object.keys(NAMES).length - Object.keys(fails).length;
console.log(`pairs: ${closing} of 550 close; refused calls read: ${refused}; S3c's records: ${older}`);
console.log(`S3f kernel gates: ${green}/${Object.keys(NAMES).length} (${records} records)`);
if (green === Object.keys(NAMES).length) {
  const t = []; // the kernel's own time for the sun's reaction, five calls
  for (let r = 0; r < 25; r++) {
    const s = performance.now();
    for (let i = 0; i < 20000; i++) { X.f_begin(); X.f_atom(0, 1, 1, 4); X.f_atom(1, 2, 4, 1); X.f_lepton(1, 8, 2); X.f_close(); }
    t.push((performance.now() - s) / 20000 * 1e6);
  }
  console.log(`cost: 4 hydrogen-1 to helium-4 and 2 neutrinos ${t.sort((a, b) => a - b)[12].toFixed(0)} ns`);
}
process.exit(green === Object.keys(NAMES).length ? 0 : 1);
