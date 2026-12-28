// The gate of the final law's tier (briefs/EIGHT.md, parts 5 and 8): its rows and their host, L0 to L8; the law they
// form, L9 to L12; the walk on its record, W1 to W4.
// usage: node gate5a.mjs [kernel_s5a.wasm] [--no-cost] [--host map5a.mjs] [--words words5a.mjs] [--past past5a.mjs]
//          [--numbers FILE] [--fault short]
//   the module is the first argument that is no flag
//   --no-cost leaves the times of L8 and W4 unread
//   --host names the map's host and --words the words', the ones beside this file; the planted faults hand in an
//   edited copy
//   --numbers names the fragment of law 7's numbers that L0 stages, src_s5s/9n_numbers5.wat
//   --fault short is the planted fault of W2, a velocity turned back a thousandth short
//   L0 the text         staged with law 7's numbers the build writes kernel_s5g.wasm; law 7's pins hold on it; the
//                       module parts from it in the record's bytes alone
//   L1 the old file     law 7's rows in the new host: its rooms, its record and its fragment by bits
//   L2 a word alone     one pair's inner or lag, and one triple's past, move one line by 0.1 kJ/mol and no other byte
//   L3 the words' hosts every inner and every lag of map5a.json is this file's own number; the kept rows' arms
//   L4 the line         the host's line is this file's own solve, and the arms' words are the line's by bits
//   L5 the words' rows  the binding, a file of other rows refused, four files in every order
//   L6 the mass         every row's lag is this file's own 32-bit number at two masses of hydrogen
//   L7 a draw by name   forty twins of ice's bonds join, are checked, laid twice and held in the forming
//   L8 the cost         the forming of every row beside law 7's own
//   L9 the slabs        the law on 32 slabs of 600 waters beside what the slabs ask for
//   L10 the wall        the least of a descent at four approaches
//   L11 fresh triples   1,288 and 9,586 thirds that no row holds, beside what the folds leave
//   L12 past second order  the word again from its solves; a column is the near third's; a row's word is the file's
//   W1 the slope        the pushes and the moments of the spread walk are its potential's slope
//   W2 the way back     forty beats turn back
//   W3 the heats        the four baths' heats, under the noise with its steer and at rates of zero
//   W4 the cost         a step beside kernel_s5g.wasm's
// The module's record, law 7's hosts and the kernel's own readings are used as they stand. The sums, the digests and
// the 32-bit numbers that a test is held to are formed here. A test runs in a guard: a stop is that test's red, and
// the tests after it still run.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as G from './grow5s.mjs';
import * as G5 from './grow5y.mjs';
import * as M7 from './map5s.mjs';
import * as S from './scripts5s.mjs';
import * as K from './look5o.mjs';
import * as V from './scripts5g.mjs';
import * as C from './step_time5g.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const take = (f) => { const i = args.indexOf(f); return i < 0 ? null : args.splice(i, 2)[1]; };
const hostPath = resolve(take('--host') ?? join(here, 'map5a.mjs'));
const wordsPath = resolve(take('--words') ?? join(here, 'words5a.mjs')), fault = take('--fault');
const pastPath = resolve(take('--past') ?? join(here, 'past5a.mjs'));
const numbers = resolve(take('--numbers') ?? join(here, 'src_s5s', '9n_numbers5.wat'));
const COST = !args.includes('--no-cost');
const wasmPath = resolve(args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s5a.wasm'));
const ALL = { L0: 'the text', L1: 'the old file', L2: 'a word alone', L5: 'the words\' rows', L6: 'the mass',
  L3: 'the words\' hosts', L4: 'the line', L7: 'a draw by name', L8: 'the cost', L9: 'the slabs', L10: 'the wall',
  L11: 'fresh triples', L12: 'past second order', W1: 'the slope', W2: 'the way back',
  W3: 'the heats', W4: 'the walk\'s cost' };
const TIMES = ['L8', 'W4'], GATES = Object.keys(ALL).filter((g) => COST || !TIMES.includes(g));
const fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
const test = async (g, body) => {
  if (!GATES.includes(g)) return;
  try { await body(); } catch (e) { want(g, false, `stopped: ${e.message}`); }
};
const sha = (b) => createHash('sha256').update(b).digest('hex'), sci = (x) => x.toExponential(1);
const sum = (v) => v.reduce((a, b) => a + b, 0.0);
const same = (a, b) => a.length === b.length && Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.length),
  Buffer.from(b.buffer, b.byteOffset, b.length)) === 0;
for (const f of [wasmPath, hostPath, wordsPath, pastPath, numbers]) {
  if (!existsSync(f)) { console.log(`gate5a: ${f} is absent`); process.exit(1); }
}
const M = await import(pathToFileURL(hostPath).href), { KJ } = M7;
const W = await import(pathToFileURL(wordsPath).href);
const mod = new WebAssembly.Module(readFileSync(wasmPath));
const law7 = new WebAssembly.Module(readFileSync(join(here, 'kernel_s5s.wasm')));
const tmp = join(here, 'build', `gate5a_${process.pid}`);
rmSync(tmp, { recursive: true, force: true });
mkdirSync(join(tmp, 'src_s5s'), { recursive: true });
const run = (cmd, a) => spawnSync(cmd, a, { cwd: here, encoding: 'utf8', maxBuffer: 1 << 26 });
const host = (...a) => run(process.execPath, [hostPath, ...a]);
const done = (r, what) => { if (r.status !== 0) throw new Error(`${what}: ${String(r.stdout || r.stderr).trim()
  .split('\n').pop()}`); return r.stdout; };
const bytes = (f) => new Uint8Array(readFileSync(f)), binOf = (f) => f.replace(/\.json$/, '.bin');
const DIGEST7 = 0x7f9d1a3a6df4f7e3n, START = join(tmp, 'map.json');
// law 7's rows in the new form, written once by the host's own call; each test reads them anew
let started = null;
const rows7 = () => {
  started ??= done(host('--start', join(here, 'map5s.json'), '--out', START), '--start');
  return M.readRows(START);
};

// ---- this file's own readings of a file of rows -------------------------------------------------------------------
// a pair's row is 60 bytes: 28 of its body, six words, what a molecule meets, the draw and the flag; a triple's
// 88: 56, six words and the same two
const PAIR = 60, THIRD = 88, WORD = { solve: 28, limit: 32, step: 36, arms: 40, inner: 44, lag: 48 };
const pairWord = (file, i, w) => new DataView(file.rows.pairs.buffer, file.rows.pairs.byteOffset)
  .getFloat32((PAIR * i) + WORD[w], true);
const THIRDS = { third: 56, arms: 60, wide: 64, deep: 68, past: 72, far: 76 };
const thirdWord = (file, i, w) => new DataView(file.rows.thirds.buffer, file.rows.thirds.byteOffset)
  .getFloat32((THIRD * i) + THIRDS[w], true);
function bindingOf(file) {
  const h = createHash('sha256'), { pairs, thirds } = file.rows;
  for (const [b, size, body] of [[pairs, PAIR, 28], [thirds, THIRD, 56]]) {
    for (let at = 0; at < b.length; at += size) {
      h.update(b.subarray(at, at + body));
      h.update(b.subarray(at + size - 8, at + size));
    }
  }
  return h.digest('hex');
}
const roomsBytes = (host5, file, stream) => host5.roomsOf(file, stream).map((r) => r.bytes);
const lineAt = (rooms, i) => new DataView(rooms[Math.floor(i / 2048)].buffer).getFloat64((256 * (i % 2048)) + 216,
  true) * KJ;
// words drawn for a file's rows: the four files that the host lays
function wordsFor(file, seed) {
  const draw = G5.draws(seed), n = file.counts, rows = bindingOf(file), some = (k, f) => Array.from({ length: k }, f);
  return { arms: { rows, by: 'the gate\'s arms', head: { q: 0.55, bend: [10.0, 9.0, 9.5] },
    pairs: some(n.pairs, () => draw.u() - 0.5), thirds: some(n.thirds, () => 0.1 * (draw.u() - 0.5)) },
  inner: { rows, by: 'the gate\'s inner', pairs: some(n.pairs, () => 0.2 * (draw.u() - 0.5)) },
  lag: { rows, by: 'the gate\'s lag', pairs: some(n.pairs, () => [0.3 * (draw.u() - 0.5), 0.5 * (draw.u()
    - 0.5)]) },
  past: { rows, by: 'the gate\'s past', thirds: some(n.thirds, () => 0.05 * (draw.u() - 0.5)),
    deep: some(n.thirds, (_, i) => i).filter((i) => !Number.isNaN(thirdWord(file, i, 'deep'))).map((i) => [i,
      0.01 * draw.u()]) } };
}
const LAYS = { arms: 'armed', inner: 'innered', lag: 'lagged', past: 'passed' };
const written = (file, name) => {
  const to = join(tmp, `${name}.json`);
  M.writeRows(to, file);
  return [readFileSync(to), readFileSync(binOf(to))];
};

// ---- L0: the text -------------------------------------------------------------------------------------------------
let records = 0, seven = null;                          // the module staged with law 7's numbers
await test('L0', () => {
  for (const pins of ['pins5s.sha256', 'pins5g.sha256', 'pins5a.sha256']) {
    const r = run('sha256sum', ['-c', '--quiet', pins]);
    want('L0', r.status === 0, `${pins} does not hold: ${String(r.stdout).trim().split('\n')[0]}`);
  }
  // a build stages under its module's name, so each gate's two modules have names of their own
  const dir = join(tmp, 'numbers7'), out = join(tmp, `staged7_${process.pid}.wasm`), own = join(tmp,
    `own_${process.pid}.wasm`);
  mkdirSync(dir);
  writeFileSync(join(dir, '9n_numbers5.wat'), readFileSync(numbers));
  done(run('bash', ['build_s5a.sh', out, dir]), 'build_s5a.sh on law 7\'s numbers');
  const built = bytes(out), was = bytes(join(here, 'kernel_s5g.wasm'));
  want('L0', same(built, was), `staged with law 7's numbers the build writes ${sha(built).slice(0, 16)}, and `
    + `kernel_s5g.wasm is ${sha(was).slice(0, 16)}`);
  seven = new WebAssembly.Module(built);
  done(run('bash', ['build_s5a.sh', own]), 'build_s5a.sh');
  want('L0', same(bytes(own), bytes(wasmPath)), `src_s5a/ builds ${sha(bytes(own)).slice(0, 16)}, and the module is `
    + sha(bytes(wasmPath)).slice(0, 16));
  // the record of law 7 has one place in the text, and past it the module is that text
  const m = S.fresh(seven);
  m.X.m_boot(); m.X.k_reset();
  const record = Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + S.RECORD_BYTES)), text = Buffer.from(was);
  const at = text.indexOf(record), mine = bytes(wasmPath), end = at + S.RECORD_BYTES;
  want('L0', at > 0 && text.indexOf(record, at + 1) < 0, 'law 7\'s record has no one place in kernel_s5g.wasm');
  want('L0', mine.length === was.length && same(mine.subarray(0, at), was.subarray(0, at)) && same(mine.subarray(end),
    was.subarray(end)), 'the module parts from kernel_s5g.wasm past the record\'s bytes');
  read('L0', `staged with law 7's numbers the build writes kernel_s5g.wasm's ${was.length} bytes; src_s5a/ builds `
    + `the module, which parts from it in the record's ${S.RECORD_BYTES} bytes alone; pins5s.sha256, pins5g.sha256 `
    + 'and pins5a.sha256 hold');
});
for (const nm of S.NAMES) await test('L0', () => {
  const { recs } = S.run(seven, nm, S.pins.hashes), apart = S.apart(nm, recs);
  want('L0', apart === null, apart);
  records += recs.length;
});
await test('L0', () => {
  const its = S.formings(seven);
  want('L0', its.apart === null, its.apart);
  read('L0', `law 7's pins hold on that text at ${records} records of ${S.NAMES.length} scripts and `
    + `${its.count} answers of the forming`);
  records += its.count;
});

// ---- L1: the old file ---------------------------------------------------------------------------------------------
await test('L1', () => {
  const file = rows7(), old = M7.readRows(join(here, 'map5s.json'));
  // a triple's 80 bytes stand, with 0.0 for `past` and no `far` before what a molecule meets
  const triples = Array.from({ length: old.counts.thirds }, (_, i) => i).every((i) => same(file.rows.thirds.subarray(
    THIRD * i, (THIRD * i) + 72), old.rows.thirds.subarray(80 * i, (80 * i) + 72)) && Object.is(thirdWord(file, i,
    'past'), 0) && Number.isNaN(thirdWord(file, i, 'far')) && same(file.rows.thirds.subarray(
    (THIRD * i) + 80, THIRD * (i + 1)), old.rows.thirds.subarray((80 * i) + 72, 80 * (i + 1))));
  want('L1', file.counts.pairs === old.counts.pairs && file.rows.pairs.length === PAIR * old.counts.pairs
    && triples, 'the rows of --start are not law 7\'s in number or in the triples');
  // every room of every stream, and every pair's line by this file's own sum of law 7's four words
  let rooms = 0, lines = 0;
  for (const stream of Object.keys(M7.STREAM)) {
    const a = roomsBytes(M, file, stream), b = roomsBytes(M7, old, stream);
    const at = a.findIndex((x, i) => !b[i] || !same(x, b[i]));
    want('L1', a.length === b.length && at < 0, `the ${stream}' room ${at} is not law 7's`);
    rooms += a.length;
  }
  const pairs = roomsBytes(M, file, 'pairs'), was = new DataView(old.rows.pairs.buffer, old.rows.pairs.byteOffset);
  for (let i = 0; i < old.counts.pairs; i++) {
    const f = (k) => was.getFloat32((52 * i) + 28 + (4 * k), true), mine = (((f(0) + f(1)) + f(2)) + f(3)) / KJ;
    const its = new DataView(pairs[Math.floor(i / 2048)].buffer).getFloat64((256 * (i % 2048)) + 216, true);
    lines += Object.is(mine, its) || (mine === 0 && its === 0);
    want('L1', pairWord(file, i, 'inner') === 0 && pairWord(file, i, 'lag') === 0, `pair ${i} has a word by rule`);
  }
  want('L1', lines === old.counts.pairs, `${old.counts.pairs - lines} pairs' lines are not law 7's four words' sum`);
  // the forming and the laying by the host's own call, on law 7's module
  const out = done(host('--lay', '--file', START, '--out', join(tmp, 'laid.json'), '--wasm', join(here,
    'kernel_s5s.wasm'), '--wat', join(tmp, 'src_s5s')), '--lay');
  const digest = /the digest (0x[0-9a-f]{16})/.exec(out)?.[1];
  want('L1', digest !== undefined && BigInt(digest) === DIGEST7, `law 7's rows form the digest ${digest}, and law `
    + `7's is 0x${DIGEST7.toString(16)}`);
  want('L1', same(bytes(join(tmp, 'src_s5s', '9n_numbers5.wat')), bytes(join(here, 'src_s5s', '9n_numbers5.wat'))),
    '--lay does not write src_s5s/9n_numbers5.wat byte for byte');
  // the committed rows form the module's own record
  const m = S.fresh(mod), own = M.readRows(join(here, 'map5a.json'));
  m.X.m_boot(); m.X.k_reset();
  const before = m.u8.slice(S.SNUM5, S.SNUM5 + S.RECORD_BYTES);
  M.formed(m, own);
  const at = m.u8.slice(S.SNUM5, S.SNUM5 + S.RECORD_BYTES).findIndex((x, i) => x !== before[i]);
  want('L1', at < 0, `map5a.json forms another record than the module's, first apart at byte ${at}`);
  want('L1', own.json.bound === bindingOf(own) && own.json.sha256 === sha(bytes(join(here, 'map5a.bin'))),
    'map5a.json does not name its rows\' digest or their binding');
  read('L1', `law 7's ${old.counts.pairs} pairs and ${old.counts.thirds} triples in the new host: ${rooms} rooms are `
    + `law 7's by bits, every pair's line is its four words' sum, they form the digest ${digest}, and --lay writes `
    + `src_s5s/9n_numbers5.wat byte for byte; map5a.json's ${own.counts.pairs} pairs and ${own.counts.thirds} `
    + 'triples form the module\'s record by bits');
});

// ---- L2: a word alone ---------------------------------------------------------------------------------------------
await test('L2', () => {
  const told = [];
  for (const [word, at] of [['inner', 1234], ['lag', 7836], ['inner', 0]]) {
    const file = rows7(), n = file.counts.pairs, rows = bindingOf(file), { H } = file.head.mass;
    const before = { pairs: roomsBytes(M, file, 'pairs'), thirds: roomsBytes(M, file, 'thirds'),
      bin: file.rows.pairs.slice() };
    const v = Array.from({ length: n }, (_, i) => (i === at ? 0.1 : 0.0));
    if (word === 'inner') M.innered(file, { rows, by: 'L2', pairs: v });
    else M.lagged(file, { rows, by: 'L2', pairs: v.map((x) => [x * H, 0.0]) });
    const after = roomsBytes(M, file, 'pairs'), moved = lineAt(after, at) - lineAt(before.pairs, at);
    want('L2', Math.abs(moved - 0.1) <= 1e-6, `pair ${at}'s ${word} at 0.1 kJ/mol moves its line by ${moved}`);
    // no other byte of a room, and no other byte of the file
    let off = 0;
    after.forEach((room, r) => room.forEach((x, k) => {
      const row = (2048 * r) + Math.floor(k / 256), mine = row === at && k % 256 >= 216 && k % 256 < 224;
      off += !mine && x !== before.pairs[r][k];
    }));
    const thirds = roomsBytes(M, file, 'thirds').every((x, i) => same(x, before.thirds[i]));
    let bin = 0;
    file.rows.pairs.forEach((x, k) => {
      const mine = Math.floor(k / PAIR) === at && k % PAIR >= WORD[word] && k % PAIR < WORD[word] + 4;
      bin += !mine && x !== before.bin[k];
    });
    want('L2', off === 0 && thirds && bin === 0, `pair ${at}'s ${word} moves ${off} other bytes of the pairs' rooms `
      + `and ${bin} of the file${thirds ? '' : ', and the triples\' rooms'}`);
    want('L2', Math.abs(M.lineOf('pairs', M.rowOf(file, 'pairs', at)) - lineAt(after, at)) <= 1e-9,
      `pair ${at}'s line by lineOf is not the room's`);
    told.push(`${word} of pair ${at} by ${sci(Math.abs(moved - 0.1))}`);
  }
  // a triple's word past second order
  const file = rows7(), at = 4321, was = roomsBytes(M, file, 'thirds');
  M.passed(file, { rows: bindingOf(file), by: 'L2', thirds: Array.from({ length: file.counts.thirds }, (_, i) =>
    (i === at ? 0.1 : 0.0)) });
  const now = roomsBytes(M, file, 'thirds'), moved = lineAt(now, at) - lineAt(was, at);
  const off = sum(now.map((room, r) => room.reduce((n, x, k) => n + (x !== was[r][k] && !((2048 * r)
    + Math.floor(k / 256) === at && k % 256 >= 216 && k % 256 < 224)), 0)));
  want('L2', Math.abs(moved - 0.1) <= 1e-6 && off === 0, `triple ${at}'s past at 0.1 kJ/mol moves its line by `
    + `${moved}, and ${off} other bytes`);
  told.push(`past of triple ${at} by ${sci(Math.abs(moved - 0.1))}`);
  read('L2', `a word at 0.1 kJ/mol moves its row's line by 0.1 within, kJ/mol: ${told.join(', ')}; no other byte of `
    + 'a room or of the file moves');
});

// ---- L3: the words' hosts -----------------------------------------------------------------------------------------
const BOHR = 0.529177210903, json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const runs = (f) => join(here, 's5a_runs', f), PARTS = join(here, 's4f_runs', 'words4f.json');
const apartOf = (c, a, b) => Math.hypot(c[3 * a] - c[3 * b], c[(3 * a) + 1] - c[(3 * b) + 1], c[(3 * a) + 2]
  - c[(3 * b) + 2]) * BOHR;
await test('L3', () => {
  const file = M.readRows(join(here, 'map5a.json')), n = file.counts.pairs, { H, O } = file.head.mass;
  const [near, light] = json(join(here, 's4i_runs', 'rule.json')).numbers, form = json(join(here, 's4g_runs',
    'form.json'));
  const kinds = [['far', 0, 3, 0], ...[4, 5].map((h) => ['', 0, h, 1]), ...[1, 2].map((h) => ['', h, 3, 1]),
    ...[[1, 4], [1, 5], [2, 4], [2, 5]].map(([a, b]) => ['', a, b, 2])];
  const by = (part, c) => sum(kinds.map(([, a, b, k]) => (part.strengths[k] * Math.exp((2.0 - apartOf(c, a, b))
    * part.rates[k])) + (part.far[k] / apartOf(c, a, b))));
  const its = { inner: W.innerWords(file).pairs, lag: W.lagWords(file).pairs }, off = { inner: 0, lag: 0, host: 0 };
  // S4i's 600 solved pairs keep their solve, found by the row's own 28 bytes of places
  const solved = new Map(readFileSync(join(here, 's4i_runs', 'pairs_liquid.jsonl'), 'utf8').trim().split('\n')
    .map((l) => JSON.parse(l)).map(({ x, said }) => [Buffer.from(Float32Array.from(M7.packed(file.head, x)).buffer)
      .toString('hex'), KJ * V.fromBits(said[0])]));
  const bodyOf = (i) => Buffer.from(file.rows.pairs.subarray(PAIR * i, (PAIR * i) + 28)).toString('hex');
  let none = 0, found = 0;
  for (let i = 0; i < n; i++) {
    const { c, solve, limit, step } = M.rowOf(file, 'pairs', i), R = apartOf(c, 0, 3);
    const its600 = solved.get(bodyOf(i)), contacts = [[0, 4], [0, 5], [3, 1], [3, 2]].map(([a, b]) =>
      Math.exp(6.0 - (3.0 * apartOf(c, a, b))));
    const inner = its600 ?? (near * sum(contacts)) + (light * Math.exp(9.0 - (3.0 * R)));
    const held = solve + limit + step <= 25.0 && R <= 7.5;
    // squares by masses of 1 and 16 u, over the masses that the head declares
    const lag = held ? Math.fround((by(form.hydrogens, c) / H) + ((16.0 * by(form.oxygens, c)) / O)) : 0.0;
    none += !held; found += its600 !== undefined;
    off.inner += Math.fround(inner) !== pairWord(file, i, 'inner');
    off.lag += lag !== pairWord(file, i, 'lag');
    const [h, o] = its.lag[i];
    off.host += Math.fround(its.inner[i]) !== Math.fround(inner) || Math.fround((h / H) + (o / O)) !== lag;
  }
  want('L3', off.inner === 0 && off.lag === 0, `${off.inner} rows' inner and ${off.lag} rows' lag in map5a.json are `
    + 'not this file\'s own number');
  want('L3', off.host === 0, `words5a.mjs gives another inner or another lag than this file at ${off.host} rows`);
  want('L3', found === solved.size, `${found} of ${solved.size} solved pairs of S4i stand among the rows`);
  want('L3', none > 0 && none < n / 4, `${none} rows have no lag`);
  // the kept rows hold law 7's word, and the others the parts' by the line
  const old = M7.readRows(join(here, 'map5s.json')), { kept } = json(PARTS);
  const was = new DataView(old.rows.pairs.buffer, old.rows.pairs.byteOffset);
  const other = kept.filter((i) => pairWord(file, i, 'arms') !== was.getFloat32((52 * i) + 40, true)).length;
  want('L3', kept.length > 0 && other === 0, `${other} of ${kept.length} kept rows have another word than law 7's`);
  read('L3', `${n} rows' inner, ${found} by S4i's solves and the rest by its rule, and lag by S4g's form `
    + `are this file's own 32-bit numbers, ${none} of `
    + `them with no lag; ${kept.length} rows keep law 7's word of the arms`);
});

// ---- L4: the line -------------------------------------------------------------------------------------------------
// this file's own solve: the weighted rows made square to each other one after another. A slab's energy is known to
// 0.024 kJ/mol and its slope to 0.15
function ownLine({ slabs }) {
  const rows = slabs.flatMap((s) => [0.024, 0.15].map((e, q) => [s.pairs[q], s.both[q], s.own[q], s.wanted[q]]
    .map((x) => x / e)));
  const q = [0, 1, 2, 3].map((c) => rows.map((r) => r[c])), R = [[], [], []];
  for (let a = 0; a < 3; a++) {
    const size = Math.hypot(...q[a]);
    q[a] = q[a].map((x) => x / size);
    R[a][a] = size;
    for (let b = a + 1; b < 4; b++) {
      R[a][b] = sum(q[a].map((x, i) => x * q[b][i]));
      q[b] = q[b].map((x, i) => x - (R[a][b] * q[a][i]));
    }
  }
  const x = [0, 0, 0];
  for (let a = 2; a >= 0; a--) x[a] = (R[a][3] - sum([1, 2].filter((b) => b > a).map((b) => R[a][b] * x[b])))
    / R[a][a];
  return x;
}
const slabsAt = runs('slabs.json'), partsAt = PARTS, armsAt = runs('arms.json');
await test('L4', () => {
  const s4f = json(join(here, 's4f_runs', 'slabs4f.json')), told = [];
  for (const [name, at] of [['S4f\'s own sums', s4f], ['the sums heard here', json(slabsAt)]]) {
    const mine = ownLine(at), { line } = W.lineOf(at), off = Math.max(...mine.map((x, i) => Math.abs(x - line[i])));
    want('L4', off <= 1e-9, `on ${name} the host's line stands ${sci(off)} from this file's own solve`);
    if (at === s4f) {
      want('L4', [0.9092, 1.2445, 1.4023].every((x, i) => Math.abs(x - line[i]) <= 1e-4), `on S4f's own sums `
        + `the line is ${line.join(', ')}`);
    }
    told.push(`on ${name} ${mine.map((x) => x.toFixed(4)).join(', ')} within ${sci(off)}`);
  }
  const arms = json(armsAt), parts = json(partsAt), kept = new Set(parts.kept), [a, b, c] = arms.line;
  const mine = ownLine(json(slabsAt)), file = M.readRows(join(here, 'map5a.json'));
  want('L4', arms.line.every((x, i) => Math.abs(x - mine[i]) <= 1e-4), `the arms' words are by the line `
    + `${arms.line.join(', ')}, and the sums ask for ${mine.join(', ')}`);
  let off = 0;
  arms.pairs.forEach((x, i) => {
    off += (!kept.has(i) && x !== a * parts.pairs[i]) || Math.fround(x) !== pairWord(file, i, 'arms');
  });
  const thirds = new DataView(file.rows.thirds.buffer, file.rows.thirds.byteOffset);
  const where = 56 + (4 * M.WORDS.thirds.indexOf('arms'));
  arms.thirds.forEach((x, i) => {
    off += x !== (b * parts.both[i]) + (c * parts.own[i]) || Math.fround(x) !== thirds.getFloat32((THIRD * i) + where,
      true);
  });
  want('L4', off === 0, `${off} rows' word of the arms is not the line's of the parts`);
  read('L4', `the host's line is this file's own solve, ${told.join(' and ')}; the arms' words of `
    + `${arms.pairs.length} pairs and ${arms.thirds.length} triples are the line's by bits`);
});

// ---- L5: the words' rows ------------------------------------------------------------------------------------------
await test('L5', () => {
  const file = rows7(), mine = bindingOf(file), w = wordsFor(file, 51);
  want('L5', M.boundOf(file) === mine, `the binding is ${M.boundOf(file).slice(0, 16)}, this file's ${mine.slice(0,
    16)}`);
  // a word moves it not; a place, what a molecule meets, a draw or a flag moves it
  const poke = (which, at) => {
    const f = rows7();
    f.rows[which] = f.rows[which].slice();
    f.rows[which][at] ^= 1;
    return [M.boundOf(f), bindingOf(f)];
  };
  const quiet = Object.values(WORD).map((o) => poke('pairs', (PAIR * 77) + o));
  const third = Object.values(THIRDS).map((o) => poke('thirds', (THIRD * 99) + o));
  want('L5', [...quiet, ...third].every(([a, b]) => a === mine && b === mine), 'a word moves the binding');
  const loud = [poke('pairs', PAIR * 77), poke('pairs', (PAIR * 77) + 27), poke('pairs', (PAIR * 77) + 52),
    poke('pairs', (PAIR * 77) + 56), poke('thirds', THIRD * 99), poke('thirds', (THIRD * 99) + 80),
    poke('thirds', (THIRD * 99) + 84)];
  want('L5', loud.every(([a, b]) => a !== mine && a === b), 'a place, a count of meets, a draw or a flag does not '
    + 'move the binding as this file\'s own digest moves');
  // a file of other rows, and one of another count, are refused and leave the rows as they stand
  let refused = 0;
  const no = (name, body, other = rows7()) => {
    if (name === 'meets') { other.rows.pairs = other.rows.pairs.slice(); other.rows.pairs[(PAIR * 5) + 52] ^= 1; }
    const was = joinedBin(other);
    try { M[LAYS[name === 'meets' ? 'inner' : name]](other, body); } catch { refused += same(joinedBin(other), was); }
  };
  no('meets', w.inner);
  for (const k of Object.keys(LAYS)) no(k, { ...w[k], rows: sha(joinedBin(file)) });
  for (const k of Object.keys(LAYS)) {
    const which = k === 'past' ? 'thirds' : 'pairs';
    no(k, { ...w[k], [which]: w[k][which].slice(1) });
  }
  no('arms', { ...w.arms, thirds: w.arms.thirds.slice(1) });
  no('past', { ...w.past, deep: w.past.deep.slice(1) });
  want('L5', refused === 11, `${refused} of 11 files of other rows or of another count are refused`);
  // the four files in every order, and laid again, give one file
  const every = (v) => (v.length < 2 ? [v] : v.flatMap((x) => every(v.filter((y) => y !== x)).map((r) => [x, ...r])));
  const orders = every(Object.keys(LAYS)), outs = orders.map((order, k) => {
    const f = rows7();
    for (const name of order) M[LAYS[name]](f, w[name]);
    want('L5', M.boundOf(f) === mine, 'a file of words moves the binding');
    if (k === 0) for (const name of order) M[LAYS[name]](f, w[name]);
    return written(f, `order${k}`);
  });
  const one = outs.every(([j, b]) => same(j, outs[0][0]) && same(b, outs[0][1]));
  want('L5', one, 'the four files laid in another order give another file');
  // the host's own calls, a file each
  for (const name of Object.keys(LAYS)) writeFileSync(join(tmp, `${name}.words`), JSON.stringify(w[name]));
  const to = join(tmp, 'called.json'), call = (name, from) => done(host(`--${name}`, join(tmp, `${name}.words`),
    '--file', from, '--out', to), `--${name}`);
  call('inner', START); call('arms', to); call('past', to); call('lag', to); call('arms', to);
  want('L5', same(readFileSync(to), outs[0][0]) && same(readFileSync(binOf(to)), outs[0][1]),
    'the host\'s calls give another file than its functions');
  const laid = M.readRows(to), d = (i, word) => pairWord(laid, i, word);
  const kept = [0, 1, 7836].every((i) => d(i, 'arms') === Math.fround(w.arms.pairs[i]) && d(i, 'inner')
    === Math.fround(w.inner.pairs[i]) && thirdWord(laid, i, 'past') === Math.fround(w.past.thirds[i]));
  const names = Object.entries({ arms: [w.arms.head.q, w.arms.head.bend, w.arms.pairs, w.arms.thirds],
    inner: w.inner.pairs, lag: w.lag.pairs, past: [w.past.thirds, w.past.deep] }).every(([k, v]) =>
    laid.json.digests[k] === sha(JSON.stringify(v)));
  const who = ['inner', 'lag', 'past'].every((k) => laid.json.words[k] === `the gate's ${k}`);
  want('L5', kept && names && who && laid.head.q === 0.55, 'a laid word, the charge, a file\'s digest or the name of '
    + 'who read a word is not the file\'s');
  read('L5', `the binding ${mine.slice(0, 16)} is this file's own digest; 12 words leave it and 7 places, counts, `
    + `draws and flags move it; ${refused} files of other rows or counts refused; the four `
    + `files in ${orders.length} orders, `
    + 'laid again and laid by the host\'s calls, give one file by bits');
});
function joinedBin(file) {
  const out = new Uint8Array(file.rows.pairs.length + file.rows.thirds.length);
  out.set(file.rows.pairs); out.set(file.rows.thirds, file.rows.pairs.length);
  return out;
}

// ---- L6: the mass -------------------------------------------------------------------------------------------------
await test('L6', () => {
  const H = 1.00782503223, O = 15.9949146196, w = wordsFor(rows7(), 61).lag, told = [];
  let halved = 0, parts = 0;
  for (const [name, mH] of [['declared', H], ['doubled', 2.0 * H]]) {
    const file = rows7();
    want('L6', file.head.mass.H === H && file.head.mass.O === O && file.json.head.mass.H === H,
      `the head names the masses ${file.head.mass.H} and ${file.head.mass.O} u`);
    file.head.mass = { H: mH, O };
    M.lagged(file, w);
    let off = 0;
    w.pairs.forEach(([h, o], i) => {
      const mine = Math.fround((h / mH) + (o / O));
      off += !Object.is(mine, pairWord(file, i, 'lag'));
      if (name === 'doubled') { halved += (h / mH) === (h / H) / 2.0; parts += (o / O) !== 0.0; }
    });
    want('L6', off === 0, `at hydrogen's ${name} mass ${off} rows' lag are not this file's own 32-bit number`);
    told.push(`${w.pairs.length} at the ${name} mass`);
    if (name === 'declared') continue;
    // the host's own call with --mass
    writeFileSync(join(tmp, 'lag.mass'), JSON.stringify(w));
    const to = join(tmp, 'massed.json');
    done(host('--lag', join(tmp, 'lag.mass'), '--mass', `${mH},${O}`, '--file', START, '--out', to), '--lag');
    const called = M.readRows(to);
    want('L6', same(called.rows.pairs, file.rows.pairs) && called.head.mass.H === mH && called.head.mass.O === O,
      'the host\'s call with --mass gives other rows or another head than its function');
  }
  want('L6', halved === w.pairs.length && parts === w.pairs.length,
    `${halved} of the hydrogens' parts halve by bits`);
  read('L6', `every row's lag is this file's own 32-bit number by bits, ${told.join(' and ')}; hydrogen's mass `
    + `doubled halves the hydrogens' part of ${halved} rows by bits, and the oxygens' part stands`);
});

// ---- L7: a draw by name -------------------------------------------------------------------------------------------
// Forty bonds of an ice's column, each at -2% and +2% in volume: the oxygens scaled about the first water's, each
// water rigid. A line is law 7's own reading and a planted miss, 0.3 kJ/mol a pair and 0.2 more at the wider spread
const LN = Math.log(1.02 / 0.98) / 3.0, TWINS = 40, NAME = 'the gate\'s ice, at -2% and +2% in volume';
function iceDraw(m) {
  const col = G.column(G.opened(law7), 1, G.ICE_SIDE, G.rise(G.ICE_SIDE)), n = col.X.m_n(), { L: A } = G.unitsOf(col);
  const r = Array.from(new Float64Array(col.u8.slice(S.R5, S.R5 + (72 * n)).buffer), (x) => x / A), bonds = [];
  const far = (i, j) => Math.hypot(...[0, 1, 2].map((k) => r[(9 * i) + k] - r[(9 * j) + k]));
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (far(i, j) * A < 3.0) bonds.push([i, j]);
  const step = Math.floor(bonds.length / TWINS), places = [];
  for (let k = 0; k < TWINS; k++) {
    const [i, j] = bonds[k * step], a = r.slice(9 * i, 9 * (i + 1)), b = r.slice(9 * j, 9 * (j + 1));
    for (const v of [0.98, 1.02]) {
      const s = Math.cbrt(v) - 1.0, by = [0, 1, 2].map((x) => s * (b[x] - a[x]));
      places.push([...a, ...b.map((x, q) => x + by[q % 3])]);
    }
  }
  const draw = G5.draws(71), e = G.pairsBy(m, places.map((c) => ({ c }))).map((x) => x * KJ);
  const lines = places.map((c, q) => [1 + (q % 2), 2.0 / TWINS, (e[q] + 0.3) + (q % 2 ? 0.2 : 0.0)
    + (0.02 * (draw.u() - 0.5)), 0.0, 0.0, 0.0, ...c]);
  return { file: { draw: { name: NAME, twins: TWINS, ln: LN, of: 'oxygens' }, pairs: lines }, bonds: bonds.length };
}
await test('L7', () => {
  const m7 = G.opened(law7), { file: draw, bonds } = iceDraw(m7), from = join(tmp, 'ice.add'), to = join(tmp,
    'iced.json');
  writeFileSync(from, JSON.stringify(draw));
  const joined = done(host('--add', from, '--file', START, '--out', to), '--add');
  want('L7', joined.includes(`${2 * TWINS} pairs join as "${NAME}"`), `--add says ${joined.trim().split('\n')[0]}`);
  const first = [readFileSync(to), readFileSync(binOf(to))], check = host('--check', '--file', to);
  want('L7', check.status === 0 && / whole; /.test(check.stdout),
    `--check says ${check.stdout.trim().split('\n')[0]}`);
  done(host('--add', from, '--file', to), '--add again');
  want('L7', same(readFileSync(to), first[0]) && same(readFileSync(binOf(to)), first[1]),
    'the draw laid twice gives another file');
  const file = M.readRows(to), n7 = rows7().counts.pairs, entry = file.json.draws.at(-1);
  want('L7', file.counts.pairs === n7 + (2 * TWINS) && entry.name === NAME && entry.of === 'oxygens' && entry.rows
    === 2 * TWINS && same(file.rows.pairs.subarray(0, PAIR * n7), rows7().rows.pairs), 'the draw is not the last of '
    + 'the file, or an older row moved');
  // every twin's two rows side by side, by this file's own reading of the bytes
  const last = (i) => new DataView(file.rows.pairs.buffer, file.rows.pairs.byteOffset).getUint32((PAIR * i) + 56,
    true), k = file.json.draws.filter((d) => d.kind === 'pairs').length - 1;
  let beside = 0;
  for (let q = 0; q < TWINS; q++) {
    beside += last(n7 + (2 * q)) === (4 * k) + 1 && last(n7 + (2 * q) + 1) === (4 * k) + 2;
  }
  want('L7', beside === TWINS, `${beside} of ${TWINS} twins have their two rows side by side`);
  // the same twins with no word of what goes apart are refused by the check
  const plain = join(tmp, 'plain.json'), centers = join(tmp, 'centers.add');
  writeFileSync(centers, JSON.stringify({ ...draw, draw: { ...draw.draw, of: undefined } }));
  done(host('--add', centers, '--file', START, '--out', plain), '--add with no word');
  const refused = host('--check', '--file', plain);
  want('L7', refused.status === 1 && /stand .* apart, and the draw says/.test(refused.stdout),
    'the check takes twins of scaled oxygens as twins of scaled centers');
  // formed, the law says the draw's energy and its push within the draw's own noise
  const m = S.fresh(mod);
  m.X.m_boot(); m.X.k_reset();
  M.formed(m, file);
  const sums = (inst) => {
    const e = G.pairsBy(inst, draw.pairs.map((l) => ({ c: l.slice(6) }))).map((x) => x * KJ);
    const d = draw.pairs.map((l, q) => l[2] - e[q]), c = 2.0 / TWINS, twins = Array.from({ length: TWINS }, (_, q) =>
      [0.5 * c * (d[2 * q] + d[(2 * q) + 1]), ((-19.6 * c) / LN) * (d[(2 * q) + 1] - d[2 * q])]);
    return [0, 1].map((w) => {
      const p = twins.map((t) => t[w]), all = sum(p);
      return { all, noise: Math.sqrt(sum(p.map((x) => x * x)) - ((all * all) / TWINS)) };
    });
  };
  const [e7, p7] = sums(m7), [e8, p8] = sums(m);
  want('L7', Math.abs(e8.all) <= e8.noise && Math.abs(p8.all) <= p8.noise, `formed, the law misses the draw's energy `
    + `by ${e8.all} kJ/mol a molecule, its noise ${e8.noise}, and its push by ${p8.all} MPa, its noise ${p8.noise}`);
  want('L7', Math.abs(e7.all) > 10.0 * e7.noise && Math.abs(p7.all) > 10.0 * p7.noise, 'law 7 says the planted miss '
    + 'within its noise: the draw tests nothing');
  read('L7', `${TWINS} twins of ${bonds} bonds of an ice join by --add, are whole by --check with "of": "oxygens" `
    + `and refused without it, and laid twice give one file; law 7 misses the draw by ${e7.all.toFixed(3)} kJ/mol a `
    + `molecule and ${p7.all.toFixed(0)} MPa, the planted miss; formed with it the law misses by `
    + `${e8.all.toFixed(4)} kJ/mol, its noise ${e8.noise.toFixed(4)}, and ${p8.all.toFixed(1)} MPa, its noise `
    + `${p8.noise.toFixed(1)}`);
});

// ---- L8: the cost -------------------------------------------------------------------------------------------------
// five processes of each host in turn, each alone: the seconds of processor that the host's own last line tells
let cost = 'not read (--no-cost)';
await test('L8', () => {
  const BAR = 1.2, median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1], t = { a: [], s: [] };
  const told = (r, what) => Number(/([0-9.]+) s of processor in all/.exec(done(r, what))[1]);
  rows7();
  for (let k = 0; k < 5; k++) {
    t.s.push(told(run(process.execPath, ['map5s.mjs', '--form']), 'map5s.mjs --form'));
    t.a.push(told(host('--form', '--file', START, '--wasm', wasmPath), '--form'));
  }
  const ratio = median(t.a) / median(t.s);
  cost = `the forming of every row takes ${median(t.a).toFixed(1)} s of processor beside law 7's `
    + `${median(t.s).toFixed(1)}, ${ratio.toFixed(2)} of it, the bar ${BAR}`;
  want('L8', ratio <= BAR, cost);
});

// ---- L9: the slabs ------------------------------------------------------------------------------------------------
// the law less the law with no word of the arms, beside what the arms' words have to give on each slab
await test('L9', async () => {
  const { slabs } = json(slabsAt), arms = json(armsAt), parts = json(partsAt), file = M.readRows(join(here,
    'map5a.json'));
  const [none, law] = await W.heardAll([W.armsBy(file, parts, [0, 0, 0]), arms], { wasm: wasmPath, from: join(here,
    'map5a.json'), slabs, shares: 2 });
  const off = slabs.map((s, i) => [0, 1].map((q) => (law[i][q] - none[i][q]) - s.wanted[q])), told = [];
  const phases = [...new Set(slabs.map((s) => s.phase))], of = (p, q) => off.filter((_, i) => slabs[i].phase === p)
    .map((x) => x[q]);
  const middle = (v) => sum(v) / v.length;
  for (const p of phases) for (const [q, what] of [[0, 'energy'], [1, 'slope']]) {
    const v = of(p, q), at = middle(v), e = Math.sqrt(sum(v.map((x) => (x - at) ** 2)) / (v.length * (v.length - 1)));
    want('L9', v.length === 16 && Math.abs(at) <= 2.0 * e, `on ${p} the law's ${what} stands ${at.toFixed(4)} ± `
      + `${e.toFixed(4)} from what the slabs ask for, ${(Math.abs(at) / e).toFixed(1)} of its error, the bar 2`);
    told.push(`${p} ${what} ${at.toFixed(q ? 3 : 4)} ± ${e.toFixed(q ? 3 : 4)}`);
  }
  read('L9', `${slabs.length} slabs of 600 waters, the law less what they ask for, kJ/mol a molecule and `
    + `that a unit of ln V: ${told.join(', ')}; the bar twice the error`);
});

// ---- L10: the wall ------------------------------------------------------------------------------------------------
// the law that the host forms of the committed rows, which L1 holds to the module's record
const formedLaw = (file, streams) => {
  const m = G.opened(mod);
  m.X.k_reset();
  M.formed(m, file, streams ? { streams } : {});
  G.taken(m, m.X.s_law(7, 0, m.X.s_hash()) === 0, 's_law');
  return m;
};
await test('L10', () => {
  const m = formedLaw(M.readRows(join(here, 'map5a.json'))), told = [];
  for (const [d, bar] of [[0.7, 40.0], [0.9, 40.0], [1.1, 30.0], [1.25, 10.0]]) {
    const [least] = G.wallAt(m, d, { draw: G5.draws(41), each: 1, from: 1000 });
    want('L10', least.law > bar, `at an approach of ${d} angstrom a descent ends at ${least.law.toFixed(1)} kJ/mol, `
      + `the oxygens ${least.R.toFixed(2)} angstrom apart; the bar is ${bar}`);
    told.push(`${least.law.toFixed(1)} at ${d}`);
  }
  read('L10', `the least of a descent, kJ/mol at an approach in angstrom: ${told.join(', ')}; the bars 40, 40, 30, `
    + '10');
});

// ---- L11: fresh triples -------------------------------------------------------------------------------------------
await test('L11', () => {
  // the fresh thirds are solves, so the rows are formed with no word of the arms, none past
  // second order and no shift of the wider space
  const file = M.readRows(join(here, 'map5a.json')), zeros = (k) => Array(k).fill(0.0);
  M.armed(file, { rows: M.boundOf(file), by: 'none', head: file.head, pairs: zeros(file.counts.pairs),
    thirds: zeros(file.counts.thirds) });
  M.passed(file, { rows: M.boundOf(file), by: 'none', thirds: zeros(file.counts.thirds) });
  const m = formedLaw(file, ['thirds', 'deep', 'pairs']), left = M.leftOf(m, 'thirds').shells;
  const middle = (c) => [[0, 3], [0, 6], [3, 6]].map(([a, b]) => apartOf(c, a, b)).sort((a, b) => a - b)[1];
  const ends = M.SHELLS.thirds, last = ends.map((x) => (x === Infinity ? 'the last' : x)), told = [];
  for (const [name, count] of [['fresh.json', 1288], ['seconds.json', 9586]]) {
    const { rows } = json(runs(name)), shells = ends.map(() => []);
    for (let at = 0; at < rows.length; at += 1024) {
      const some = rows.slice(at, at + 1024), e = G.thirdsBy(m, some.map(([, ...c]) => ({ c })));
      some.forEach(([line, ...c], i) => shells[ends.findIndex((x) => middle(c) < x)].push((KJ * e[i]) - line));
    }
    const over = shells.map((v, s) => {
      const rms = Math.sqrt(sum(v.map((x) => x * x)) / v.length), r = rms / left[s];
      want('L11', v.length >= 8 && r < 1.5, `the ${v.length} triples of ${name} to ${last[s]} angstrom miss by `
        + `${rms.toFixed(4)} kJ/mol, ${r.toFixed(2)} of what the folds leave out`);
      return r.toFixed(2);
    });
    want('L11', rows.length === count, `${rows.length} rows stand in ${name}`);
    told.push(`${count} triples ${over.join(', ')}`);
  }
  read('L11', `the miss over what the folds leave out, the shells to ${last.join(', ')} angstrom: `
    + `${told.join('; ')}; the bar 1.5`);
});

// ---- L12: past second order ---------------------------------------------------------------------------------------
await test('L12', async () => {
  const P = await import(pathToFileURL(pastPath).href), file = M.readRows(join(here, 'map5a.json')), told = [];
  const n = file.counts.thirds, word = json(runs('past.json')), to = join(tmp, 'past.json');
  // the word again from the committed solves by the host's own call
  done(run(process.execPath, [pastPath, to]), 'past5a.mjs');
  const again = json(to), far = Math.max(...again.thirds.map((x, i) => Math.abs(x - word.thirds[i])));
  want('L12', again.solves === word.solves && again.thirds.length === n && far <= 1e-9, `the word formed again from `
    + `${again.solves} solves stands ${sci(far)} kJ/mol from s5a_runs/past.json's of ${word.solves}`);
  const deep = again.deep.every(([i, x], q) => i === word.deep[q][0] && Math.abs(x - word.deep[q][1]) <= 1e-9);
  want('L12', deep && again.deep.length === word.deep.length, 'the deep rows\' far thirds formed again are others');
  told.push(`the word and ${word.deep.length} far thirds formed again from ${again.solves} solves within ${sci(far)} `
    + `kJ/mol, the field's own third at ${word.field.toFixed(4)} of law 7's`);
  // the columns under law 8's own C are law 8's near third of a triple less its pairs', where all are under 12 bohr
  const law = S.lawOf(formedLaw(file)), free = { ...law, D: law.D.map((d) => d.map(() => 0.0)) };
  let most = 0.0, size = 0.0, count = 0;
  for (let i = 0; i < n && count < 40; i += 97) {
    const c = Array.from(M.rowOf(file, 'thirds', i).c);
    if ([[0, 3], [0, 6], [3, 6]].some(([a, b]) => apartOf(c, a, b) >= 12.0 * BOHR)) continue;
    const mine = KJ * S.nearOf(free, c, { every: true });
    const its = sum(Array.from(P.columns(law, c).subarray(0, S.PLACES.length), (x, q) => {
      const [k, a, b] = S.PLACES[q], m = Math.round(Math.sqrt(law.C[k].length));
      return x * law.C[k][(a * m) + b]; }));
    most = Math.max(most, Math.abs(mine - its)); size = Math.max(size, Math.abs(mine)); count++;
  }
  want('L12', count === 40 && most <= 1e-9 * Math.max(1.0, size), `on ${count} triples the columns stand `
    + `${sci(most)} kJ/mol from the near third, whose largest is ${size.toFixed(3)}`);
  told.push(`its columns are the near third of ${count} triples within ${sci(most)} of ${size.toFixed(2)}`);
  // the rows hold it, the line has it, and a word of zeros gives the line without it
  // (a room ends before a twin that it cannot hold whole, so the rooms are read as one)
  const f = (i, w) => thirdWord(file, i, w), linesOf = () => {
    const all = new DataView(new Uint8Array(Buffer.concat(roomsBytes(M, file, 'thirds'))).buffer);
    return Array.from({ length: n }, (_, i) => all.getFloat64((256 * i) + 216, true));
  };
  const lines = linesOf();
  let off = 0;
  for (let i = 0; i < n; i++) {
    off += f(i, 'past') !== Math.fround(word.thirds[i]) || lines[i]
      !== ((f(i, 'third') + f(i, 'arms')) + f(i, 'past')) / KJ;
  }
  want('L12', off === 0, `${off} triples do not hold the word, or not in their line`);
  // C9 is the line through the deep rows' far thirds, here by this file's own bare pull. The word's far thirds fade
  // from 12.1 to 14 bohr as the law's do, and the kernel's line has no fade (s_ninth), so the few rows with a longer
  // side hold it a little under the strength times law 7's
  const { damp, seat, arm, cos } = file.head, bare = (r) => {
    const s = sum([1, 1, 2, 6, 24, 120, 720].map((q, m) => ((damp * r) ** m) / q));
    return (1.0 - (Math.exp(-damp * r) * s)) / (r ** 3);
  };
  const at = (c, a) => [0, 1, 2].map((k) => c[(9 * a) + k] + ((seat / (2.0 * arm * cos)) * ((c[(9 * a) + 3 + k]
    + c[(9 * a) + 6 + k]) - (2.0 * c[(9 * a) + k]))));
  const lineBy = word.deep.reduce(([up, down], [i, x]) => {
    const { c } = M.rowOf(file, 'thirds', i), v = [0, 1, 2].map((a) => at(c, a));
    const [a, b, d] = [[0, 1], [0, 2], [1, 2]].map(([p, q]) => Math.hypot(...v[p].map((y, k) => y - v[q][k])));
    const turn = (((a * a) + (b * b) - (d * d)) * ((a * a) + (d * d) - (b * b)) * ((b * b) + (d * d) - (a * a)))
      / (8.0 * a * a * b * b * d * d), F = KJ * bare(a) * bare(b) * bare(d) * (1.0 + (3.0 * turn));
    return [up + (F * x), down + (F * F)];
  }, [0.0, 0.0]);
  const own9 = lineBy[0] / lineBy[1], its9 = law.c9 / own9, seven7 = S.lawOf(G.opened(law7)).c9;
  const held = new Map(word.deep);
  for (let i = 0; i < n; i++) {
    off += held.has(i) !== !Number.isNaN(f(i, 'deep')) || !Object.is(f(i, 'far'), Math.fround(held.get(i)));
  }
  want('L12', off === 0, `${off} rows hold another far third than the word's`);
  want('L12', Math.abs(its9 - 1.0) <= 1e-6, `C9 is ${law.c9.toFixed(3)}, and the word's far thirds `
    + `ask for ${own9.toFixed(3)} hartree bohr^9`);
  told.push(`C9 is ${law.c9.toFixed(3)} hartree bohr^9, this file's own line within `
    + `${sci(Math.abs(its9 - 1.0))}, and the strength times law 7's is ${(word.c9 * seven7).toFixed(3)}`);
  M.passed(file, { rows: bindingOf(file), by: 'none', thirds: Array(n).fill(0.0) });
  linesOf().forEach((x, i) => { off += x !== (f(i, 'third') + f(i, 'arms')) / KJ; });
  want('L12', off === 0, `with zeros laid ${off} lines are not the ones without the word`);
  told.push(`${n} rows hold it and have it in their line, and zeros give the line without it by bits`);
  read('L12', told.join('; '));
});

// ---- W1: the slope ------------------------------------------------------------------------------------------------
// gate5g.mjs's own test of T1 on this record: 120 waters at 300 K, their free widths, three molecules moved and
// turned
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]), less = (a, b) => a.map((x, i) => x - b[i]);
const over = (a, b) => [0, 1, 2].map((i) => (a[(i + 1) % 3] * b[(i + 2) % 3]) - (a[(i + 2) % 3] * b[(i + 1) % 3]));
const sitesOf = (r, q) => [0, 1, 2].map((s) => [0, 1, 2].map((x) => r[(9 * q) + (3 * s) + x]));
const liquid = (steps) => {
  const m = V.column(V.seven(mod), 1, 300.0);
  V.need(m.X.o_beat(0.005, 1, 1) === 0 && m.X.k_steps(steps) === 0, 'the start', m);
  return m;
};
await test('W1', () => {
  for (const kind of [1, 2]) {
    const m = liquid(200), { X } = m, w = [0, 1, 2].map((s) => m.d.getFloat64(0x1E8F900 + 32 + (8 * s), true));
    const H = 1e-4;
    V.spread(m, { kind, seed: 77, widths: 'free', kelvin: 300.0, hold: 1.0, every: 0, mode: 1 });
    V.need(X.k_steps(40) === 0, 'k_steps', m);
    const pass = () => { V.need(X.o_beat(0.0025, 1, 1) === 0, 'o_beat', m); return X.m_e_pot(); };
    const r0 = V.nine(m, V.R5), e0 = pass(), f0 = V.nine(m, V.F5);
    let worst = 0.0, most = 0.0;
    for (const q of [0, 57, 119]) {
      const p = sitesOf(r0, q), c = [0, 1, 2].map((x) => sum(p.map((s, i) => w[i] * s[x])) / sum(w));
      const arms = p.map((x) => less(x, c)), f = sitesOf(f0, q), push = [0, 1, 2].map((x) => sum(f.map((s) => s[x])));
      const moment = arms.map((d, s) => over(d, f[s])).reduce((u, v) => u.map((x, i) => x + v[i]));
      const slope = (place) => {
        const [a, b] = [-H, H].map((h) => { const r = Float64Array.from(r0); place(r, h); V.lay(m, V.R5, r);
          return pass(); });
        return (a - b) / (2.0 * H);
      };
      for (let axis = 0; axis < 3; axis++) {
        const unit = [0, 1, 2].map((x) => (x === axis ? 1.0 : 0.0));
        const travel = slope((r, h) => { for (let s = 0; s < 3; s++) r[(9 * q) + (3 * s) + axis] += h; });
        const turn = slope((r, h) => arms.forEach((d, s) => {
          const kd = over(unit, d), on = dot(unit, d);
          for (let x = 0; x < 3; x++) r[(9 * q) + (3 * s) + x] = c[x] + (d[x] * Math.cos(h)) + (kd[x] * Math.sin(h))
            + (unit[x] * on * (1.0 - Math.cos(h)));
        }));
        worst = Math.max(worst, Math.abs(travel - push[axis]), Math.abs(turn - moment[axis]));
        most = Math.max(most, Math.abs(push[axis]), Math.abs(moment[axis]));
      }
    }
    V.lay(m, V.R5, r0);
    want('W1', Object.is(pass(), e0), 'a pass made again at one step is another pass');
    want('W1', worst <= 1e-5 * most, `kind ${kind}: a push or a moment stands ${sci(worst)} from the slope, the `
      + `largest ${most.toFixed(1)}`);
    read('W1', `the pushes and the moments on three molecules are the spread potential's slope within `
      + `${sci(worst / most)} of the largest, by ${kind === 1 ? 'coins' : 'three values'}`);
  }
});

// ---- W2: the way back ---------------------------------------------------------------------------------------------
// gate5s.mjs's own test of S6 on this record, the spread off. A step leaves the velocity half a step past its look,
// so the walk back starts from the sites of the last look and the velocities of the step after it, turned
await test('W2', () => {
  const told = [], turn = fault === 'short' ? -0.999 : -1.0;
  for (const [beat, n] of [[0.005, 1], [0.01, 4], [0.005, 2]]) {
    const m = G.column(G.opened(mod), 1, ...G.MELT), { X } = m, tau = beat / n;
    G.bathed(m, 500.0, 0.5, G.HOT); G.bathed(m, 300.0, 0.5, G.HOT); K.free(m);
    K.need(m, X.o_beat(tau, n, 1) === 0, 'o_beat');
    const from = V.nine(m, V.R5);
    X.o_beats(40);
    const at = V.nine(m, V.R5);
    X.m_advance(1);
    const turned = V.nine(m, V.V5).map((x) => turn * x);
    V.lay(m, V.R5, at);
    K.need(m, X.o_beat(tau, n, 1) === 0, 'o_beat');
    V.lay(m, V.V5, turned);
    X.o_beats(40);
    const most = (v) => v.reduce((a, x, i) => Math.max(a, Math.abs(x - from[i])), 0.0);
    const [off, gone] = [most(V.nine(m, V.R5)), most(at)];
    want('W2', off <= 1e-6 && gone > 0.1, `at ${1000 * beat} fs in ${n} a site stands ${sci(off)} angstrom off where `
      + `it stood, ${gone.toFixed(2)} at the turn`);
    told.push(`${1000 * beat} fs in ${n} within ${sci(off)}`);
  }
  read('W2', `120 waters, 40 beats out and 40 back, the spread off, angstrom: ${told.join(', ')}`);
});

// ---- W3: the heats ------------------------------------------------------------------------------------------------
// under the noise a bath is held by its steer, and at rates of zero by its factor: a walk of each
await test('W3', () => {
  const told = [];
  for (const [what, bath] of [[`the noise at ${C.RATES.join(' and ')} a ps and the steer`, C.RATES], ['no noise',
    [0, 0]]]) {
    const m = liquid(200), { X } = m, steps = (ps) => V.need(X.k_steps(Math.round(ps / 0.005)) === 0, 'k_steps', m);
    V.spread(m, { kind: 1, seed: 5, widths: 'own', kelvin: 300.0, keep: 200, hold: 0.25, every: 20, mode: 1, bath });
    steps(2.0);
    const from = V.marks(m);
    steps(20.0);
    const heats = V.heats(m, from), say = heats.map((h) => h.toFixed(2)).join(', ');
    want('W3', heats.every((h) => Math.abs(h - 300.0) <= 1.0), `under ${what} the four heats are ${say} K in a bath `
      + 'of 300 K');
    told.push(`under ${what} ${say}`);
  }
  read('W3', `120 waters at 300 K, their own widths, a hold of 0.25 ps, one walk each of 20 ps past 2: the heats of `
    + `travel and of the three turnings, K, ${told.join('; ')}; the bar 1 K`);
});

// ---- W4: the walk's cost ------------------------------------------------------------------------------------------
let step = 'not read (--no-cost)';
await test('W4', () => {
  const BAR = 1.05, c = C.costs(wasmPath, join(here, 'kernel_s5g.wasm'), 1, [0, 0], true);
  step = `a step of 600 molecules under the spread walk ${c.is.toFixed(1)} ms, `
    + `kernel_s5g.wasm's ${c.was.toFixed(1)} ms: `
    + `${c.ratio.toFixed(3)} of it, the bar ${BAR}; the medians of five processes`;
  want('W4', c.ratio <= BAR, step);
});

// ---- the lines ----------------------------------------------------------------------------------------------------
rmSync(tmp, { recursive: true, force: true });
for (const g of GATES) {
  const all = (reads[g] ?? []).join('; ');
  if (TIMES.includes(g)) { console.log(`${g} ${ALL[g]}: ${g in fails ? 'FAIL' : 'PASS'} (see the costs)`); continue; }
  console.log(`${g} ${ALL[g]}: ${g in fails ? `FAIL (${fails[g]}${all && `; read: ${all}`})` : `PASS (${all})`}`);
}
const green = GATES.filter((g) => !(g in fails)).length, seconds = ((performance.now() - t0) / 1000).toFixed(0);
console.log(`the gate took ${seconds} s`);
console.log(`S5a kernel gates: ${green}/${GATES.length} (${records} records)`);
console.log(`cost: ${cost}`);
console.log(`the walk's cost: ${step}`);
process.exit(green === GATES.length ? 0 : 1);
