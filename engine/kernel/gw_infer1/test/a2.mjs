// test/a2.mjs: package A2's development test (README section 12, row A2; Amendment 1, item 5), in named sections.
//   nice -n 19 node engine/kernel/gw_infer1/test/a2.mjs
// The comparer and the normaliser: `cmp.mjs logits` on the pin files of $S/dev/pins/ and on planted copies of them
// the test makes (a comparer reads files; no engine runs on them); `cmp.mjs timing` on hand-written raw files whose
// expected numbers are worked by hand below, and on the neutral module's lines (the timing harness on the neutral
// add-and-xor module, stake section 18 item 2); `normalise.mjs` on the producer records A1's test wrote on the 16
// pins and on hand-made files with planted non-finite steps and refusal records of each producer kind. The tests of
// equality.mjs and of gates G4, G5 and G12 are further sections of this file; those of G2, G3 and G7 are test/a2g.mjs.
// Everything it writes lies under $S/dev/a2/. Every figure printed from an engine's output or about a staked quantity
// is a DEV_SEEN line (README 11), written also to $S/dev/seen/a2.tsv, which the test truncates at its start. No time
// of any engine but the neutral module is taken; no core is read.
// Output: one `ok ...` or `FAIL ...` line per check, then `a2: <n> ok, <m> FAIL`; exit 0 only when m is 0.

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { PRODUCERS, producer as producerRow } from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import { assertAllowed } from '../lib/guard.mjs';
import * as cmp from '../cmp.mjs';
import * as norm from '../normalise.mjs';
import * as neutral from '../arms/neutral.mjs';
import { schedule, warmup, runBlock, digestOut } from '../timing/core.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = join(HERE, '..');
const CMP = join(PKG, 'cmp.mjs');
const WT = paths.repo();
const S = paths.S();
const DEV = join(S, 'dev', 'a2');
const PINS = join(S, 'dev', 'pins');
const A1EQ = join(S, 'dev', 'a1', 'eq');
const A1SEQ = join(S, 'dev', 'a1', 'data', 'seq');
const SEEN = join(S, 'dev', 'seen', 'a2.tsv');
const PIN_JSON = JSON.parse(readFileSync(join(WT, 'engine/kernel/pinsgw.json'), 'utf8'));
const PINNED = ['S16', 'S32', 'S64', 'S32P'];
const PIN_SEQS = ['T1', 'T2', 'T3', 'T4'];
const PIN_STEPS = { T1: 256, T2: 256, T3: 256, T4: 200 };
const DATE = new Date().toISOString().slice(0, 10);

let nOk = 0;
let nFail = 0;
const check = (what, cond, detail = '') => {
  if (cond) { nOk++; console.log(`ok ${what}`); } else { nFail++; console.log(`FAIL ${what}${detail ? ': ' + detail : ''}`); }
};
const sha = (b) => createHash('sha256').update(b).digest('hex');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// README 11: DEV_SEEN<TAB>date<TAB>package<TAB>program<TAB>quantity<TAB>cell<TAB>value<TAB>where-printed; the same line
// without its first field in $S/dev/seen/a2.tsv.
function seen(program, quantity, cell, value, where = 'test/a2.mjs standard output') {
  const row = [DATE, 'A2', program, quantity, cell, String(value), where].join('\t');
  console.log(`DEV_SEEN\t${row}`);
  appendFileSync(SEEN, row + '\n');
}

// Calls a main with standard error captured (a comparer's error message), returning {code, err}.
async function captured(fn) {
  const errs = [];
  const e0 = console.error;
  console.error = (...a) => errs.push(a.join(' '));
  try { return { code: await fn(), err: errs.join('\n') }; } finally { console.error = e0; }
}

const writeJson = (f, o) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(o) + '\n'); };
const writeBytes = (f, b) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, b); };
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));
const pinFile = (c, t) => join(PINS, c, `${t}.logits`);
const pinSha = (c, t) => PIN_JSON['gw-logits'].find((x) => x.core === c && x.seq === t).sha256;
const u32 = (b, step, index) => b.readUInt32LE(step * 1024 + index * 4);
const setU32 = (b, step, index, bits) => b.writeUInt32LE(bits >>> 0, step * 1024 + index * 4);
// The steps `list` of a logits buffer, concatenated in that order.
const stepsOf = (b, list) => Buffer.concat(list.map((t) => b.subarray(t * 1024, (t + 1) * 1024)));
const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i);

// The development directory (README 11, 12): $S/dev/a2/ made afresh; the DEV_SEEN file truncated at the start.
if (!DEV.endsWith(join('dev', 'a2'))) throw new Error('a2: the development directory is not $S/dev/a2');
rmSync(DEV, { recursive: true, force: true });
mkdirSync(DEV, { recursive: true });
mkdirSync(dirname(SEEN), { recursive: true });
writeFileSync(SEEN, '');

// ===============================================================================================================
// Section: cmp logits (sheet section 8; README 3.5, 9.7 (a), 11.1)
// ===============================================================================================================
async function sectionCmpLogits() {
  const dir = join(DEV, 'cmp-logits');
  const pin = readFileSync(pinFile('S32', 'T1'));
  check('pin S32/T1 is 256 steps and equals pinsgw.json', pin.length === 256 * 1024 && sha(pin) === pinSha('S32', 'T1'));
  const f = (n) => join(dir, n);
  writeBytes(f('pin.logits'), pin);

  // Planted copies of the pin file (README 9.7 (a)).
  const oneBit = Buffer.from(pin);
  setU32(oneBit, 0, 0, u32(pin, 0, 0) ^ 1);
  writeBytes(f('onebit.logits'), oneBit);
  const inverted = Buffer.from(pin.map((x) => x ^ 0xff));
  writeBytes(f('inverted.logits'), inverted);
  const oneLogit = Buffer.from(pin);
  setU32(oneLogit, 7, 200, u32(pin, 7, 200) ^ 0x80000001);   // the sign bit and bit 0 of one logit: 1 logit, 2 bits
  writeBytes(f('onelogit.logits'), oneLogit);
  const three = Buffer.from(pin);                               // bit 5 of (2, 10), (2, 11), (250, 255)
  for (const [s, i] of [[2, 10], [2, 11], [250, 255]]) setU32(three, s, i, u32(pin, s, i) ^ 32);
  writeBytes(f('three.logits'), three);
  writeBytes(f('missing5.logits'), Buffer.concat([pin.subarray(0, 5 * 1024), pin.subarray(6 * 1024)]));
  writeBytes(f('first131.logits'), pin.subarray(0, 131 * 1024));
  writeBytes(f('empty1.logits'), Buffer.alloc(0));
  writeBytes(f('empty2.logits'), Buffer.alloc(0));
  writeBytes(f('ragged1.logits'), Buffer.concat([pin, Buffer.from([1, 2, 3])]));
  writeBytes(f('ragged2.logits'), Buffer.concat([pin, Buffer.from([1, 2, 3])]));
  const zero = Buffer.alloc(1024);
  const negZero = Buffer.alloc(1024);
  setU32(negZero, 0, 3, 0x80000000);
  writeBytes(f('zero.logits'), zero);
  writeBytes(f('negzero.logits'), negZero);

  const KEYS = ['bytes_compared', 'logits_compared', 'differing_logits', 'differing_bits', 'per_step', 'cells'];
  const run = async (a, b, out) => captured(() => cmp.main({ command: 'logits', files: [f(a), f(b)], out: f(out) }));

  let r = await run('pin.logits', 'pin.logits', 'equal.json');
  let o = r.code === 0 ? readJson(f('equal.json')) : null;
  check('equal files: exit 0, the sheet\'s six keys in order', o != null && same(Object.keys(o), KEYS));
  check('equal files: 262,144 bytes, 65,536 logits, 0 differing logits, 0 bits, per_step and cells empty',
    o != null && same(o, { bytes_compared: 262144, logits_compared: 65536, differing_logits: 0, differing_bits: 0, per_step: [], cells: [] }));

  // The one-bit pair: bit 0 of logit (0, 0); pinsgw.json holds that logit's bits (`at` of step 0).
  const at0 = PIN_JSON['gw-logits'].find((x) => x.core === 'S32' && x.seq === 'T1').at.find((x) => x.step === 0).logits[0];
  const flipped = (parseInt(at0, 16) ^ 1).toString(16).padStart(8, '0');
  r = await run('pin.logits', 'onebit.logits', 'onebit.json');
  o = r.code === 0 ? readJson(f('onebit.json')) : null;
  check(`one bit: 1 logit, 1 bit, step 0 index 0, a_hex ${at0} (pinsgw.json) and b_hex ${flipped}`,
    o != null && o.differing_logits === 1 && o.differing_bits === 1 && same(o.per_step, [{ step: 0, differing_logits: 1 }])
    && same(o.cells, [{ step: 0, index: 0, a_hex: at0, b_hex: flipped }]));

  r = await run('pin.logits', 'inverted.logits', 'inverted.json');
  o = r.code === 0 ? readJson(f('inverted.json')) : null;
  check('every bit inverted: 65,536 logits, 2,097,152 bits, 256 steps of 256 each',
    o != null && o.differing_logits === 65536 && o.differing_bits === 2097152 && o.per_step.length === 256
    && o.per_step.every((x, i) => x.step === i && x.differing_logits === 256) && o.cells.length === 65536);
  check('every bit inverted: cells in file order, b_hex the complement of a_hex',
    o != null && o.cells.every((c, k) => c.step === Math.floor(k / 256) && c.index === k % 256
      && ((parseInt(c.a_hex, 16) ^ parseInt(c.b_hex, 16)) >>> 0) === 0xffffffff && c.a_hex === u32(pin, c.step, c.index).toString(16).padStart(8, '0')));

  r = await run('pin.logits', 'onelogit.logits', 'onelogit.json');
  o = r.code === 0 ? readJson(f('onelogit.json')) : null;
  check('one logit (sign bit and bit 0 of (7, 200)): 1 logit, 2 bits, step 7 index 200',
    o != null && o.differing_logits === 1 && o.differing_bits === 2 && same(o.per_step, [{ step: 7, differing_logits: 1 }])
    && o.cells.length === 1 && o.cells[0].step === 7 && o.cells[0].index === 200);

  r = await run('pin.logits', 'three.logits', 'three.json');
  o = r.code === 0 ? readJson(f('three.json')) : null;
  check('three logits on two steps: per_step [{2, 2}, {250, 1}], 3 bits, cells by offset',
    o != null && o.differing_logits === 3 && o.differing_bits === 3
    && same(o.per_step, [{ step: 2, differing_logits: 2 }, { step: 250, differing_logits: 1 }])
    && same(o.cells.map((c) => [c.step, c.index]), [[2, 10], [2, 11], [250, 255]]));

  r = await run('zero.logits', 'negzero.logits', 'signedzero.json');
  o = r.code === 0 ? readJson(f('signedzero.json')) : null;
  check('+0.0 against -0.0 differ: 1 logit, 1 bit, a_hex 00000000, b_hex 80000000 (sheet section 8)',
    o != null && o.bytes_compared === 1024 && o.logits_compared === 256 && o.differing_logits === 1 && o.differing_bits === 1
    && same(o.cells, [{ step: 0, index: 3, a_hex: '00000000', b_hex: '80000000' }]));

  // The sheet's errors: never a count, a non-zero exit with a message, and no output file.
  for (const [a, b, what] of [['pin.logits', 'missing5.logits', 'a missing step (255 against 256 steps)'],
    ['first131.logits', 'pin.logits', 'unequal lengths (131 steps against 256)'],
    ['empty1.logits', 'empty2.logits', 'two empty files'],
    ['empty1.logits', 'pin.logits', 'one empty file'],
    ['ragged1.logits', 'ragged2.logits', 'equal lengths not a multiple of 1,024 bytes']]) {
    const out = `err-${a}-${b}.json`;
    r = await run(a, b, out);
    check(`${what}: exit 2 with a message, no output file`, r.code === 2 && r.err.length > 0 && !existsSync(f(out)), `code ${r.code}`);
  }

  // The command line (README 11.1): the same output as main; the errors exit 2 with a message on standard error.
  const cli = (args, env = process.env) => spawnSync(process.execPath, [CMP, ...args], { env, encoding: 'utf8' });
  let c = cli(['logits', f('pin.logits'), f('three.logits'), '--out', f('three.cli.json')]);
  check('command line: exit 0, nothing printed, the output equal to main\'s', c.status === 0 && c.stdout === '' && c.stderr === ''
    && readFileSync(f('three.cli.json'), 'utf8') === readFileSync(f('three.json'), 'utf8'));
  c = cli(['logits', f('first131.logits'), f('pin.logits'), '--out', f('cli-err.json')]);
  check('command line, unequal lengths: exit 2, a message on standard error, no file', c.status === 2 && c.stderr.length > 0 && !existsSync(f('cli-err.json')));
  c = cli(['logits', f('empty1.logits'), f('empty2.logits'), '--out', f('cli-err.json')]);
  check('command line, two empty files: exit 2, a message, no file', c.status === 2 && c.stderr.length > 0 && !existsSync(f('cli-err.json')));
  c = cli(['logits', f('pin.logits'), '--out', f('cli-err.json')]);
  check('command line, one file: exit 2', c.status === 2 && !existsSync(f('cli-err.json')));
  c = cli(['logits', f('pin.logits'), f('pin.logits')]);
  check('command line, no --out: exit 2', c.status === 2);
  c = cli(['logits', f('pin.logits'), f('pin.logits'), '--out', f('cli-noS.json')], Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'GW_INFER1_SCRATCH')));
  check('command line without GW_INFER1_SCRATCH: exit 2, no file (README conventions)', c.status === 2 && !existsSync(f('cli-noS.json')));

  // The pin files of the five Node and native producers A1's test wrote: each against the pin file (G2's files, read
  // by the comparer; no engine runs here).
  for (const p of ['K-S', 'K-J', 'H-R', 'R-N', 'R-W']) {
    let logits = 0;
    let bits = 0;
    let n = 0;
    for (const core of PINNED) {
      for (const t of PIN_SEQS) {
        const x = cmp.compareLogitsFiles(pinFile(core, t), join(A1EQ, p, core, `${t}.logits`));
        logits += x.differing_logits;
        bits += x.differing_bits;
        if (x.bytes_compared === PIN_STEPS[t] * 1024) n++;
      }
    }
    check(`${p}: the 16 pin files compared whole (${n} of 16 of the pin's length), 0 differing logits`, n === 16 && logits === 0 && bits === 0);
    seen('cmp.mjs logits', 'differing logits, 16 pin files', `pin:${p}`, logits);
    seen('cmp.mjs logits', 'differing bits, 16 pin files', `pin:${p}`, bits);
  }
}

// ===============================================================================================================
// Section: cmp timing on hand-written raw files (sheet section 9; stake section 7, "Void, and its scope", "Groups,
// bands and separated"; README 10.3). Every expected number is worked by hand below: each median from its listed
// values, ln_r = Math.log(median_first / median_second) as the sheet writes it.
// ===============================================================================================================
async function sectionCmpTiming() {
  const dir = join(DEV, 'cmp-timing');
  const f = (n) => join(dir, n);
  let block = 0;
  // Lines of one pair, arm, session: one line a value.
  const lines = [];
  const put = (session, cell, pair, arm, values, { ok = true, warm = false } = {}) => {
    block++;
    values.forEach((ms, i) => lines.push({ session, cell, pair, arm, block: warm ? 0 : block, pass: i + 1, warmup: warm, ms, digest_ok: ok }));
  };

  check('median: odd count the middle value ([3, 1, 2] -> 2)', cmp.median([3, 1, 2]) === 2);
  check('median: even count the mean of the two middle values ([4, 1, 3, 2] -> 2.5)', cmp.median([4, 1, 3, 2]) === 2.5);
  check('median: in double precision ([0.2, 0.1] -> (0.1 + 0.2) / 2)', cmp.median([0.2, 0.1]) === (0.1 + 0.2) / 2);

  // X/one: three sessions; real A over B above every null in all three with one sign (separated, sign +1).
  //   s1 real A [20, 22, 21] -> 21, B [10, 10, 11, 9] -> 10; nullA A [21, 20] -> 20.5, A2 [20, 21, 22] -> 21;
  //      nullB B [10, 11] -> 10.5, B2 [10, 10] -> 10
  //   s2 real A [22, 20] -> 21, B [10] -> 10; nullA as s1; nullB B [11, 11] -> 11, B2 [10, 10] -> 10
  //   s3 real A [30, 30] -> 30, B [10, 10] -> 10; nullA and nullB as s1
  //   Warm-up lines with digest_ok false and other times are ignored.
  for (const s of [1, 2, 3]) {
    put(s, 'X/one', 'real', 'A', s === 1 ? [20, 22, 21] : s === 2 ? [22, 20] : [30, 30]);
    put(s, 'X/one', 'real', 'B', s === 1 ? [10, 10, 11, 9] : s === 2 ? [10] : [10, 10]);
    put(s, 'X/one', 'nullA', 'A', [21, 20]);
    put(s, 'X/one', 'nullA', 'A2', [20, 21, 22]);
    put(s, 'X/one', 'nullB', 'B', s === 2 ? [11, 11] : [10, 11]);
    put(s, 'X/one', 'nullB', 'B2', [10, 10]);
    put(s, 'X/one', 'nullA', 'A', [999], { ok: false, warm: true });
    put(s, 'X/one', 'nullB', 'B2', [0.001], { ok: false, warm: true });
  }
  // X/two: real ln 3, ln 1/3, ln 3 (mixed signs: not separated); every null ln 1 = 0.
  for (const s of [1, 2, 3]) {
    put(s, 'X/two', 'real', 'A', [s === 2 ? 10 : 30]);
    put(s, 'X/two', 'real', 'B', [s === 2 ? 30 : 10]);
    for (const [p, a, b] of [['nullA', 'A', 'A2'], ['nullB', 'B', 'B2']]) { put(s, 'X/two', p, a, [10]); put(s, 'X/two', p, b, [10]); }
  }
  // X/three: void in every session, each by its own branch.
  //   s1 nullA holds a line with digest_ok false: nullA void, so the cell is void and every pair of it is void;
  //   s2 real has arm A's lines and none of B: real void, the cell void;
  //   s3 no line: the cell void, its pairs (from s1 and s2) reported void, not absent.
  put(1, 'X/three', 'real', 'A', [10]); put(1, 'X/three', 'real', 'B', [10]);
  put(1, 'X/three', 'nullA', 'A', [10, 10]); put(1, 'X/three', 'nullA', 'A2', [10], { ok: false });
  put(1, 'X/three', 'nullB', 'B', [10]); put(1, 'X/three', 'nullB', 'B2', [10]);
  put(2, 'X/three', 'real', 'A', [10, 11]);
  put(2, 'X/three', 'nullA', 'A', [10]); put(2, 'X/three', 'nullA', 'A2', [10]);
  put(2, 'X/three', 'nullB', 'B', [10]); put(2, 'X/three', 'nullB', 'B2', [10]);
  // X/four: absent pairs and plant pairs.
  //   s1 real A [5] B [4]; nullA A [5, 5] -> 5, A2 [5, 7] -> 6; nullB absent; plant:P2-doubled P [10] A [5],
  //      plant:P14 P [7] A [5], plant:P10b P [6, 4] -> 5, A [5, 4] -> 4.5
  //   s2 real A [6] B [4] only: every other pair absent, the cell not void
  //   s3 plant:P10b has arm P's lines and none of A: that plant pair void, so the cell is void: every pair void,
  //      the absent ones included
  put(1, 'X/four', 'real', 'A', [5]); put(1, 'X/four', 'real', 'B', [4]);
  put(1, 'X/four', 'nullA', 'A', [5, 5]); put(1, 'X/four', 'nullA', 'A2', [5, 7]);
  put(1, 'X/four', 'plant:P2-doubled', 'P', [10]); put(1, 'X/four', 'plant:P2-doubled', 'A', [5]);
  put(1, 'X/four', 'plant:P14', 'P', [7]); put(1, 'X/four', 'plant:P14', 'A', [5]);
  put(1, 'X/four', 'plant:P10b', 'P', [6, 4]); put(1, 'X/four', 'plant:P10b', 'A', [5, 4]);
  put(2, 'X/four', 'real', 'A', [6]); put(2, 'X/four', 'real', 'B', [4]);
  put(3, 'X/four', 'real', 'A', [6]); put(3, 'X/four', 'real', 'B', [4]);
  put(3, 'X/four', 'nullA', 'A', [5]); put(3, 'X/four', 'nullA', 'A2', [5]);
  put(3, 'X/four', 'plant:P10b', 'P', [6]);
  // X/five: named in the group, no line in any session: no pairs, own_L null.
  // X/six: real A [5] over B [10] in every session, ln 0.5 (separated, sign -1); nulls ln 1.
  for (const s of [1, 2, 3]) {
    put(s, 'X/six', 'real', 'A', [5]); put(s, 'X/six', 'real', 'B', [10]);
    for (const [p, a, b] of [['nullA', 'A', 'A2'], ['nullB', 'B', 'B2']]) { put(s, 'X/six', p, a, [7]); put(s, 'X/six', p, b, [7]); }
  }
  // X/seven: real ln 3, ln 1.05, ln 3: session 2 under L (not separated); nulls ln 1.
  for (const s of [1, 2, 3]) {
    put(s, 'X/seven', 'real', 'A', [s === 2 ? 10.5 : 30]); put(s, 'X/seven', 'real', 'B', [10]);
    for (const [p, a, b] of [['nullA', 'A', 'A2'], ['nullB', 'B', 'B2']]) { put(s, 'X/seven', p, a, [3]); put(s, 'X/seven', p, b, [3]); }
  }
  // A cell of no group, with a digest_ok false: read by no group.
  put(1, 'Z/other', 'real', 'A', [1], { ok: false }); put(1, 'Z/other', 'real', 'B', [1]);

  // Two raw files: sessions 1 and 3 in one, session 2 in the other; and a blank line.
  const text = (ls) => ls.map((l) => JSON.stringify(l)).join('\n') + '\n\n';
  writeBytes(f('s13.raw.jsonl'), text(lines.filter((l) => l.session !== 2)));
  writeBytes(f('s2.raw.jsonl'), text(lines.filter((l) => l.session === 2)));
  const files = [f('s13.raw.jsonl'), f('s2.raw.jsonl')];

  const okS = (session, mf, ms) => ({ session, median_first: mf, median_second: ms, ln_r: Math.log(mf / ms), void: false, absent: false });
  const voidS = (session) => ({ session, median_first: null, median_second: null, ln_r: null, void: true, absent: false });
  const absS = (session) => ({ session, median_first: null, median_second: null, ln_r: null, void: false, absent: true });
  const pair = (p, sessions) => ({ pair: p, sessions });
  const nullsOne = Math.log(11 / 10);                // X/one's largest null: s2 nullB 11 over 10
  const nullFour = Math.abs(Math.log(5 / 6));        // X/four's one null: s1 nullA 5 over 6
  const cellOne = { cell: 'X/one', own_L: Math.max(Math.abs(Math.log(20.5 / 21)), Math.log(10.5 / 10), nullsOne), pairs: [
    pair('real', [okS(1, 21, 10), okS(2, 21, 10), okS(3, 30, 10)]),
    pair('nullA', [okS(1, 20.5, 21), okS(2, 20.5, 21), okS(3, 20.5, 21)]),
    pair('nullB', [okS(1, 10.5, 10), okS(2, 11, 10), okS(3, 10.5, 10)])] };
  const cellTwo = { cell: 'X/two', own_L: 0, pairs: [
    pair('real', [okS(1, 30, 10), okS(2, 10, 30), okS(3, 30, 10)]),
    pair('nullA', [okS(1, 10, 10), okS(2, 10, 10), okS(3, 10, 10)]),
    pair('nullB', [okS(1, 10, 10), okS(2, 10, 10), okS(3, 10, 10)])] };
  const cellThree = { cell: 'X/three', own_L: null, pairs: ['real', 'nullA', 'nullB'].map((p) => pair(p, [voidS(1), voidS(2), voidS(3)])) };
  const cellFour = { cell: 'X/four', own_L: nullFour, pairs: [
    pair('real', [okS(1, 5, 4), okS(2, 6, 4), voidS(3)]),
    pair('nullA', [okS(1, 5, 6), absS(2), voidS(3)]),
    pair('plant:P10b', [okS(1, 5, 4.5), absS(2), voidS(3)]),
    pair('plant:P14', [okS(1, 7, 5), absS(2), voidS(3)]),
    pair('plant:P2-doubled', [okS(1, 10, 5), absS(2), voidS(3)])] };
  const cellFive = { cell: 'X/five', own_L: null, pairs: [] };
  const cellSix = { cell: 'X/six', own_L: 0, pairs: [
    pair('real', [okS(1, 5, 10), okS(2, 5, 10), okS(3, 5, 10)]),
    pair('nullA', [okS(1, 7, 7), okS(2, 7, 7), okS(3, 7, 7)]),
    pair('nullB', [okS(1, 7, 7), okS(2, 7, 7), okS(3, 7, 7)])] };
  const cellSeven = { cell: 'X/seven', own_L: 0, pairs: [
    pair('real', [okS(1, 30, 10), okS(2, 10.5, 10), okS(3, 30, 10)]),
    pair('nullA', [okS(1, 3, 3), okS(2, 3, 3), okS(3, 3, 3)]),
    pair('nullB', [okS(1, 3, 3), okS(2, 3, 3), okS(3, 3, 3)])] };
  // M: X/one 6, X/two 6, X/three 0 (void), X/four 1 (s1 nullA; s2 absent; s3 void), X/five 0, X/six 6, X/seven 6.
  const expected = { groups: [
    { name: 'G1', M: 25, L: nullFour, cells: [cellOne, cellTwo, cellThree, cellFour, cellFive, cellSix, cellSeven] },
    { name: 'NOREAD', M: 0, L: null, cells: [{ cell: 'Y/a', own_L: null, pairs: [] }, { cell: 'Y/b', own_L: null, pairs: [] }] },
    { name: 'VOID', M: 0, L: null, cells: [cellThree] },
    { name: 'TWO', M: 12, L: nullsOne, cells: [cellTwo, cellOne] },
  ] };
  const groups = ['G1=X/one,X/two,X/three,X/four,X/five,X/six,X/seven', 'NOREAD=Y/a,Y/b', 'VOID=X/three', 'TWO=X/two,X/one'];
  const r = await captured(() => cmp.main({ command: 'timing', files, group: groups, out: f('out.json') }));
  const o = r.code === 0 ? readJson(f('out.json')) : null;
  check('timing: exit 0 over two raw files and four groups', o != null, r.err);
  const g = (n) => o?.groups.find((x) => x.name === n);
  const cellOf = (n, c) => g(n)?.cells.find((x) => x.cell === c);
  check('timing: key order groups[{name, M, L, cells[{cell, own_L, pairs[{pair, sessions[{session, median_first, median_second, ln_r, void, absent}]}]}]}]',
    o != null && same(Object.keys(o), ['groups']) && same(Object.keys(g('G1')), ['name', 'M', 'L', 'cells'])
    && same(Object.keys(cellOf('G1', 'X/one')), ['cell', 'own_L', 'pairs']) && same(Object.keys(cellOf('G1', 'X/one').pairs[0]), ['pair', 'sessions'])
    && same(Object.keys(cellOf('G1', 'X/one').pairs[0].sessions[0]), ['session', 'median_first', 'median_second', 'ln_r', 'void', 'absent']));
  for (const c of expected.groups[0].cells) {
    check(`timing: G1 ${c.cell} as worked by hand`, same(cellOf('G1', c.cell), c), JSON.stringify(cellOf('G1', c.cell)));
  }
  check('timing: X/one\'s warm-up lines (digest_ok false, other times) are read by no pair', same(cellOf('G1', 'X/one'), cellOne));
  check('timing: X/three void by a null\'s digest (s1), by a real pair with one arm (s2), by no line (s3)', same(cellOf('G1', 'X/three'), cellThree));
  check('timing: X/four nullB, with no line in any session, is none of its pairs; nullA absent in s2 and reported void in s3 (its cell void by a plant pair)',
    same(cellOf('G1', 'X/four').pairs.find((p) => p.pair === 'nullB'), undefined) && same(cellOf('G1', 'X/four'), cellFour));
  check('timing: plant pairs after real and the nulls, by name in byte order (P10b, P14, P2-doubled), out of M and L',
    same(cellOf('G1', 'X/four')?.pairs.map((p) => p.pair), ['real', 'nullA', 'plant:P10b', 'plant:P14', 'plant:P2-doubled']));
  check('timing: G1 M 25 and L = |ln(5/6)| (X/four\'s null), own_L per cell', g('G1')?.M === 25 && g('G1')?.L === nullFour);
  check('timing: a group with no cell read: M 0, L null, its cells with no pairs and own_L null', same(g('NOREAD'), expected.groups[1]));
  check('timing: a group whose one cell is void in every session: M 0, L null', same(g('VOID'), expected.groups[2]));
  check('timing: each group computed alone, cells in the order named (TWO: X/two, X/one; M 12, L ln 1.1)', same(g('TWO'), expected.groups[3]));
  check('timing: the whole output equals the object worked by hand', same(o, expected));

  // Separated (stake section 7): real pair not void in any session, |ln r| > L in all three with one sign.
  const sepOf = (c) => cmp.separated(cellOf('G1', c), g('G1').L);
  check('separated: X/one with one sign, ln r > 0 (sign 1)', o != null && same(sepOf('X/one'), { separated: true, sign: 1 }));
  check('separated: X/six with one sign, ln r < 0 (sign -1)', o != null && same(sepOf('X/six'), { separated: true, sign: -1 }));
  check('separated: X/two with mixed signs is not separated', o != null && same(sepOf('X/two'), { separated: false, sign: null }));
  check('separated: X/seven with one session under L is not separated', o != null && same(sepOf('X/seven'), { separated: false, sign: null }));
  check('separated: X/four with its real pair void in s3 is not separated', o != null && same(sepOf('X/four'), { separated: false, sign: null }));
  check('separated: X/three (void) and X/five (no pair) are not separated', o != null && same(sepOf('X/three'), { separated: false, sign: null })
    && same(sepOf('X/five'), { separated: false, sign: null }));
  check('separated: L null separates nothing', same(cmp.separated(cellOne, null), { separated: false, sign: null }));

  // The command line gives the same file; errors exit 2 with a message on standard error and write nothing.
  const cli = (args) => spawnSync(process.execPath, [CMP, 'timing', ...args], { env: process.env, encoding: 'utf8' });
  let c = cli([...files, ...groups.flatMap((x) => ['--group', x]), '--out', f('out.cli.json')]);
  check('timing command line: exit 0, nothing printed, the file equal to main\'s', c.status === 0 && c.stdout === '' && c.stderr === ''
    && readFileSync(f('out.cli.json'), 'utf8') === readFileSync(f('out.json'), 'utf8'));
  const bad = (name, line) => { writeBytes(f(name), JSON.stringify(line) + '\n'); return f(name); };
  const base = { session: 1, cell: 'X/one', pair: 'real', arm: 'A', block: 1, pass: 1, warmup: false, ms: 1, digest_ok: true };
  const badCases = [
    ['a side line (keys beyond the nine)', bad('side.jsonl', { ...base, inst: 'A' })],
    ['a line without digest_ok', bad('nodigest.jsonl', Object.fromEntries(Object.entries(base).filter(([k]) => k !== 'digest_ok')))],
    ['a pair not of the sheet', bad('pair.jsonl', { ...base, pair: 'nullC' })],
    ['an arm not of its pair (B in nullA)', bad('arm.jsonl', { ...base, pair: 'nullA', arm: 'B' })],
    ['session 4', bad('session.jsonl', { ...base, session: 4 })],
    ['ms not a number', bad('ms.jsonl', { ...base, ms: '1' })],
  ];
  writeBytes(f('notjson.jsonl'), '{"session": 1,\n');
  badCases.push(['a line that is not JSON', f('notjson.jsonl')]);
  for (const [what, file] of badCases) {
    c = cli([file, '--group', 'G=X/one', '--out', f('bad.json')]);
    check(`timing: ${what}: exit 2, a message naming the file and line, no file`,
      c.status === 2 && c.stderr.includes(file) && c.stderr.includes('line 1') && !existsSync(f('bad.json')));
  }
  c = cli([...files, '--out', f('bad.json')]);
  check('timing: no --group: exit 2, no file', c.status === 2 && !existsSync(f('bad.json')));
  c = cli([...files, '--group', 'G=X/one,X/one', '--out', f('bad.json')]);
  check('timing: a cell named twice in a group: exit 2', c.status === 2 && !existsSync(f('bad.json')));
  c = cli([...files, '--group', 'G=X/one']);
  check('timing: no --out: exit 2', c.status === 2);
  // The seal (README 8): a group holding a sealed cell writes only under a directory named `sealed`. The cells here
  // have no line, so no sealed quantity is computed: the test reads only where the program agrees to write.
  c = cli([...files, '--group', 'KS=KS/S16Z', '--out', f('open/ks.json')]);
  check('timing: a group holding a sealed cell (KS/S16Z) with --out outside sealed/: exit 2, no file, no value printed',
    c.status === 2 && !existsSync(f('open/ks.json')) && c.stdout === '' && /sealed/.test(c.stderr));
  c = cli([...files, '--group', 'COLD-OPEN=COLDSTART/ORT,COLDSTART/RT', '--out', f('open/coldopen.json')]);
  check('timing: group COLD-OPEN (unsealed cells only) writes outside sealed/', c.status === 0 && existsSync(f('open/coldopen.json')));
  c = cli([...files, '--group', 'COLD=COLDSTART/KS,COLDSTART/ORT,COLDSTART/RT,COLDSTART/RW', '--out', f('sealed/cmp/cold.json')]);
  check('timing: a group holding a sealed cell writes under sealed/, nothing printed', c.status === 0 && c.stdout === '' && existsSync(f('sealed/cmp/cold.json')));
}

// ===============================================================================================================
// Section: cmp timing on the neutral module's lines (README 12, row A2; stake section 18 item 2: the timing harness
// exercised on the neutral add-and-xor module). One development cell, DEV/NEUTRAL, with A, A2, B, B2 all four
// instances of the neutral module, the cell design of README 7.2 in session 1 on T2 and T3 (README 12). Every figure
// the comparer gives is a DEV_SEEN line; no other engine is timed.
// ===============================================================================================================
async function sectionNeutral() {
  const dir = join(DEV, 'neutral');
  const seqs = { T2: readFileSync(join(A1SEQ, 'T2.seq')), T3: readFileSync(join(A1SEQ, 'T3.seq')) };
  const spec = { id: 'NEUTRAL', module_sha256: neutral.SHA256, core_sha256: null };
  assertAllowed({ engines: ['NEUTRAL'], modules: [{ key: 'neutral', sha256: neutral.SHA256 }], cores: [],
    seqs: [{ name: 'T2', sha256: sha(seqs.T2) }, { name: 'T3', sha256: sha(seqs.T3) }],
    timing: { a: spec, b: spec }, cold: false, recorded_time: false, pageEngine: false });
  const names = ['A', 'A2', 'B', 'B2'];
  const insts = new Map();
  for (const n of names) insts.set(n, await neutral.create({ id: 'NEUTRAL', wasm: neutral.wasmBytes() }));
  // The digest a pass is tied to: one untimed pass's 1,024 bytes (README 7.6 has no NEUTRAL tie; the pass's result is
  // the module's one i32, the same on every call).
  const refOut = new Uint8Array(256 * 1024);
  insts.get('A').pass(seqs.T2, { out: refOut });
  const ref = await digestOut(refOut, 1);
  const raws = [];
  const cell = 'DEV/NEUTRAL';
  const hooks = { after: async (rec, out) => ({ digest_ok: rec.steps === 1 && rec.written === 1 && (await digestOut(out, 1)) === ref }) };
  const plan = schedule({ kind: 'cell', session: 1, seqs: ['T2', 'T3'] });
  const toRaw = (p) => ({ session: 1, cell, pair: p.pair, arm: p.arm, block: p.block, pass: p.pass, warmup: p.warmup, ms: p.ms, digest_ok: p.digest_ok });
  for (const p of await warmup(insts, seqs[plan[0].seq], hooks)) raws.push(toRaw(p));
  for (const b of plan) for (const p of await runBlock(b, insts, seqs, hooks)) raws.push(toRaw(p));
  for (const i of insts.values()) i.dispose();
  writeBytes(join(dir, 'DEV.a1.raw.jsonl'), raws.map((l) => JSON.stringify(l)).join('\n') + '\n');
  check('neutral: 12 warm-up and 72 timed passes, every one digest_ok', raws.length === 84
    && raws.filter((l) => l.warmup).length === 12 && raws.every((l) => l.digest_ok));
  const r = await captured(() => cmp.main({ command: 'timing', files: [join(dir, 'DEV.a1.raw.jsonl')], group: [`DEV=${cell}`], out: join(dir, 'cmp.json') }));
  const o = r.code === 0 ? readJson(join(dir, 'cmp.json')) : null;
  const gr = o?.groups[0];
  const c = gr?.cells[0];
  const s1 = (p) => c?.pairs.find((x) => x.pair === p)?.sessions[0];
  check('neutral: cmp timing exits 0; pairs real, nullA, nullB', c != null && same(c.pairs.map((p) => p.pair), ['real', 'nullA', 'nullB']), r.err);
  check('neutral: session 1 read on every pair, sessions 2 and 3 void (the cell has no line there)',
    c != null && c.pairs.every((p) => !p.sessions[0].void && !p.sessions[0].absent && p.sessions[0].ln_r != null
      && p.sessions[1].void && p.sessions[2].void));
  check('neutral: M 2 (nullA and nullB of session 1), L their largest |ln_r|, own_L equal to L',
    gr != null && gr.M === 2 && gr.L === Math.max(Math.abs(s1('nullA').ln_r), Math.abs(s1('nullB').ln_r)) && c.own_L === gr.L);
  // Each pair's medians are over its own 12 timed passes of each arm (README 7.2: 12 timed passes an instance a pair).
  const per = (pair, arm) => raws.filter((l) => !l.warmup && l.pair === pair && l.arm === arm).map((l) => l.ms);
  check('neutral: every median the median of its arm\'s 12 timed passes in that pair',
    c != null && [['real', 'A', 'B'], ['nullA', 'A', 'A2'], ['nullB', 'B', 'B2']].every(([p, a, b]) =>
      per(p, a).length === 12 && per(p, b).length === 12 && s1(p).median_first === cmp.median(per(p, a)) && s1(p).median_second === cmp.median(per(p, b))));
  if (gr) {
    seen('cmp.mjs timing', 'M', cell, gr.M);
    seen('cmp.mjs timing', 'L (neutral module, A A2 B B2 all neutral)', cell, gr.L);
    seen('cmp.mjs timing', 'own_L', cell, c.own_L);
    for (const p of ['real', 'nullA', 'nullB']) seen('cmp.mjs timing', `ln_r ${p} session 1 (neutral module)`, cell, s1(p).ln_r);
  }
}

// ===============================================================================================================
// Section: normalise on the pins (README 3.4; stake section 6). A1's records and logits of the five Node and native
// producers on the 16 pins are copied under $S/dev/a2/run/eq/ (laid out as $RUN/eq/) and normalised there; no pin has
// a refusal, so each normalised file is the written file and its sha256 is pinsgw.json's.
// ===============================================================================================================
async function sectionNormalisePins() {
  const runDir = join(DEV, 'run');
  const ids = ['K-S', 'K-J', 'H-R', 'R-N', 'R-W'];
  let all = 0;
  let good = 0;
  const bad = [];
  for (const id of ids) {
    const p = producerRow(id);
    for (const core of PINNED) {
      for (const t of PIN_SEQS) {
        for (const e of ['json', 'logits']) {
          const to = paths.at(runDir).eqFile(p.dir, core, t, e);
          mkdirSync(dirname(to), { recursive: true });
          copyFileSync(join(A1EQ, p.dir, core, `${t}.${e}`), to);
        }
        const j = await norm.normaliseRun({ runDir, producer: id, core, seq: t, session: 1 });
        const steps = PIN_STEPS[t];
        const segs = t === 'T4' ? [{ start: 0, end: 100, refusal: null }, { start: 100, end: 200, refusal: null }] : [{ start: 0, end: steps, refusal: null }];
        const nl = readFileSync(paths.at(runDir).eqFile(p.dir, core, t, 'norm.logits'));
        const nj = readJson(paths.at(runDir).eqFile(p.dir, core, t, 'norm.json'));
        const ok = same(nj, j) && j.producer === id && j.core === core && j.seq === t && j.session === 1 && same(j.segments, segs)
          && j.norm_steps === steps && j.norm_bytes === steps * 1024 && j.norm_sha256 === pinSha(core, t) && sha(nl) === pinSha(core, t)
          && same(j.map, [[0, 0, steps]]) && same(j.anomalies, []);
        all++;
        if (ok) good++; else bad.push(`${id}/${core}/${t}`);
      }
    }
  }
  check(`normalise: ${good} of ${all} pin runs (5 producers x 16 pins): segments split at T4's reset, no refusal, map [[0, 0, steps]], no anomaly, norm_sha256 pinsgw.json's`,
    good === all && all === 80, bad.join(' '));
  const nj = readJson(paths.at(runDir).eqFile('K-S', 'S32', 'T4', 'norm.json'));
  check('normalise: the .norm.json keys in README 3.4\'s order',
    same(Object.keys(nj), ['producer', 'core', 'seq', 'session', 'segments', 'norm_steps', 'norm_sha256', 'norm_bytes', 'map', 'anomalies']));
  // H-R's records carry session null (gwrun has no session argument); normalise takes the session given, else the
  // record's.
  const hr = readJson(paths.at(runDir).eqFile('H-R', 'S32', 'T1', 'json'));
  const j0 = await norm.normalise({ producer: 'H-R', record: hr, logits: readFileSync(paths.at(runDir).eqFile('H-R', 'S32', 'T1', 'logits')) });
  check('normalise: H-R\'s record session null kept when no session is given; the session given otherwise', hr.session === null && j0.json.session === null
    && readJson(paths.at(runDir).eqFile('H-R', 'S32', 'T1', 'norm.json')).session === 1);
  // The normalised files of the five producers compared by the comparer (rule 1's comparison on the pins).
  for (const id of ids.slice(1)) {
    let logits = 0;
    let n = 0;
    for (const core of PINNED) {
      for (const t of PIN_SEQS) {
        const x = cmp.compareLogitsFiles(paths.at(runDir).eqFile('K-S', core, t, 'norm.logits'), paths.at(runDir).eqFile(producerRow(id).dir, core, t, 'norm.logits'));
        logits += x.differing_logits;
        n++;
      }
    }
    check(`normalise and cmp: K-S against ${id}, 16 normalised pin files, 0 differing logits`, n === 16 && logits === 0);
    seen('cmp.mjs logits', 'differing logits, 16 normalised pin files', `K-S:${id}`, logits);
  }
}

// ===============================================================================================================
// Section: normalise on hand-made files (README 3.2 to 3.4; stake section 6; SPEC_GOLDWORM GW5). Stand-in logits are
// the pin files' bytes with planted non-finite values; the records are written by hand in README 3.3's form for each
// producer kind: refusal by why (K-S, K-J, H-R, K-S/C, K-J/C), by the non-finite test (R-N, R-W, R-W/C) and by the
// record (B-JS, its own .json beside the wrapper .bjs.json). No engine runs.
// ===============================================================================================================
async function sectionNormaliseHand() {
  const dir = join(DEV, 'hand');
  const NAN = 0x7fc00000;
  const NEG_INF = 0xff800000;
  const POS_INF = 0x7f800000;
  check('nonFiniteBits: +inf, -inf, quiet and signalling NaN of either sign are non-finite',
    [POS_INF, NEG_INF, NAN, 0xffc00000, 0x7f800001, 0xffffffff].every((x) => norm.nonFiniteBits(x)));
  check('nonFiniteBits: the largest finite, a subnormal, -0.0, +0.0 and 1.0 are finite',
    [0x7f7fffff, 0xff7fffff, 0x00000001, 0x80000000, 0, 0x3f800000].every((x) => !norm.nonFiniteBits(x)));

  // Writes the files of one producer run under dir/<case>/<dir>/<core>/<seq> and returns the prefix.
  const record = (id, { core = 'S32', seq, refused, why, logits, written }) => {
    const p = producerRow(id);
    const steps = PIN_STEPS[seq] ?? 256;
    const reset = seq === 'T4' ? 100 : seq === 'T7' ? 173 : null;
    const rec = { producer: id, core, seq, session: 1, steps, reset_step: reset, written: written ?? logits.length / 1024,
      refused: p.refusalBy === 'nonfinite' ? null : refused, why: p.refusalBy === 'why' ? why : null,
      first_refused: p.refusalBy === 'nonfinite' ? null : (refused[0] ?? null), logits_sha256: sha(logits), logits_bytes: logits.length,
      inputs: [], host: p.host === 'chromium' ? 'chromium' : p.host === 'native' ? 'native' : 'node', page_sha256: null, seconds: null };
    return rec;
  };
  const files = (kase, id, rec, logits, own = null) => {
    const prefix = join(dir, kase, producerRow(id).dir, rec.core, rec.seq);
    writeBytes(`${prefix}.logits`, logits);
    if (producerRow(id).refusalBy === 'record') {
      writeJson(`${prefix}.bjs.json`, rec);
      writeJson(`${prefix}.json`, own);
    } else {
      writeJson(`${prefix}.json`, rec);
    }
    return prefix;
  };
  const ownOf = (rec, logits, refused = rec.refused) => ({ core_sha256: '0'.repeat(64), seq_sha256: '0'.repeat(64), steps: rec.steps,
    written: logits.length / 1024, refused, first_refused: refused[0] ?? null, logits_sha256: sha(logits), seconds: null });
  const whyMap = (list, first) => Object.fromEntries(list.map((t) => [String(t), first.includes(t) ? 5 : 4]));

  // Case T4: T4 (200 steps, reset before 100) on the pin S32/T4's bytes, with a refusal at step 40 (segment 0) and at
  // step 150 (segment 1). Steps 40 to 99 and 150 to 199 are not compared: the normalised file is steps 0 .. 39 and
  // 100 .. 149, 90 steps, map [[0, 0, 40], [40, 100, 50]].
  const t4 = readFileSync(pinFile('S32', 'T4'));
  const planted = Buffer.from(t4);
  setU32(planted, 40, 7, NAN);       // segment 0's first non-finite step
  setU32(planted, 60, 0, POS_INF);
  setU32(planted, 150, 0, NEG_INF);  // segment 1's first non-finite step
  setU32(planted, 199, 255, 0xffc00000);
  setU32(planted, 39, 0, 0x7f7fffff); // the largest finite value: no refusal at step 39
  setU32(planted, 120, 1, 0x00000001); // a subnormal: no refusal at step 120
  const keep = [...range(0, 40), ...range(100, 150)];
  const expectBytes = stepsOf(planted, keep);
  const refusedT4 = [...range(40, 100), ...range(150, 200)];
  const expectSeg = [{ start: 0, end: 100, refusal: 40 }, { start: 100, end: 200, refusal: 150 }];
  const expectMap = [[0, 0, 40], [40, 100, 50]];
  const written = stepsOf(planted, range(0, 200).filter((t) => !refusedT4.includes(t)));
  for (const p of PRODUCERS) {
    const id = p.id;
    let prefix;
    if (p.refusalBy === 'nonfinite') {
      prefix = files('t4', id, record(id, { seq: 'T4', logits: planted }), planted);
    } else {
      const rec = record(id, { seq: 'T4', refused: refusedT4, why: whyMap(refusedT4, [40, 150]), logits: written });
      prefix = files('t4', id, rec, written, ownOf(rec, written));
    }
    const j = await norm.normaliseFiles({ prefix, producer: id, session: 1 });
    const nb = readFileSync(`${prefix}.norm.logits`);
    check(`normalise ${id} (${p.refusalBy}): T4 refusals at 40 and 150 read; 90 steps, map [[0, 0, 40], [40, 100, 50]], no anomaly`,
      j.producer === id && same(j.segments, expectSeg) && j.norm_steps === 90 && j.norm_bytes === 92160 && same(j.map, expectMap)
      && same(j.anomalies, []) && Buffer.compare(nb, expectBytes) === 0 && j.norm_sha256 === sha(expectBytes), JSON.stringify(j.anomalies));
    check(`normalise ${id}: refusalText seg0:40,seg1:150`, norm.refusalText(j.segments) === 'seg0:40,seg1:150');
  }

  // Case T7, README 3.4's example (HOT on T7 for a producer that refuses at position 131): K-S refused 131 .. 172 (why
  // 5, then 4), nothing written there; R-N writes every step with a NaN at 131. Stand-in logits: the pin S32/T1's
  // 256 steps. Both give segments [{0, 173, 131}, {173, 256, null}], 214 steps, 219,136 bytes, map
  // [[0, 0, 131], [131, 173, 83]].
  const t1 = readFileSync(pinFile('S32', 'T1'));
  const rnT7 = Buffer.from(t1);
  setU32(rnT7, 131, 0, NAN);
  for (let t = 132; t < 173; t++) setU32(rnT7, t, t % 256, POS_INF);
  const refused7 = range(131, 173);
  const ksT7 = stepsOf(t1, range(0, 256).filter((t) => !refused7.includes(t)));
  const ksPrefix = files('t7', 'K-S', record('K-S', { seq: 'T7', refused: refused7, why: whyMap(refused7, [131]), logits: ksT7 }), ksT7);
  const rnPrefix = files('t7', 'R-N', record('R-N', { seq: 'T7', logits: rnT7 }), rnT7);
  const jk = await norm.normaliseFiles({ prefix: ksPrefix, producer: 'K-S', session: 1 });
  const jr = await norm.normaliseFiles({ prefix: rnPrefix, producer: 'R-N', session: 1 });
  const ex7 = { segments: [{ start: 0, end: 173, refusal: 131 }, { start: 173, end: 256, refusal: null }], norm_steps: 214,
    norm_bytes: 219136, map: [[0, 0, 131], [131, 173, 83]], anomalies: [] };
  const pick = (j) => ({ segments: j.segments, norm_steps: j.norm_steps, norm_bytes: j.norm_bytes, map: j.map, anomalies: j.anomalies });
  check('normalise K-S, README 3.4\'s example (T7, refusal 131): segments, 214 steps, 219,136 bytes, map [[0, 0, 131], [131, 173, 83]]', same(pick(jk), ex7));
  check('normalise R-N on the same run: the same fields, the steps 131 .. 172 dropped', same(pick(jr), ex7));
  check('normalise K-S and R-N on T7: equal norm_sha256 and bytes', jk.norm_sha256 === jr.norm_sha256
    && Buffer.compare(readFileSync(`${ksPrefix}.norm.logits`), readFileSync(`${rnPrefix}.norm.logits`)) === 0);
  const cmpOut = cmp.compareLogitsFiles(`${ksPrefix}.norm.logits`, `${rnPrefix}.norm.logits`);
  check('cmp on the two normalised T7 files: 0 differing logits over 214 steps', cmpOut.differing_logits === 0 && cmpOut.bytes_compared === 219136);
  check('recordToStep on that map: 0 -> 0, 130 -> 130, 131 -> 173, 213 -> 255; 214 is outside',
    norm.recordToStep(jk.map, 0) === 0 && norm.recordToStep(jk.map, 130) === 130 && norm.recordToStep(jk.map, 131) === 173
    && norm.recordToStep(jk.map, 213) === 255 && (() => { try { norm.recordToStep(jk.map, 214); return false; } catch { return true; } })());
  check('refusalText: seg0:131,seg1:- (README 3.5)', norm.refusalText(jk.segments) === 'seg0:131,seg1:-');

  // Anomalies (README 3.4): each reported, none an error.
  const t4kept = stepsOf(planted, range(0, 200).filter((t) => !refusedT4.includes(t)));
  const anomalyCase = async (kase, id, recEdit, own = undefined) => {
    const rec = record(id, { seq: 'T4', refused: refusedT4, why: whyMap(refusedT4, [40, 150]), logits: t4kept });
    // The B-JS own .json is made from the record before the edit, so an edit of the wrapper leaves it as it was.
    const o = own === undefined ? ownOf(rec, t4kept, [...rec.refused]) : own;
    recEdit(rec);
    const j = await norm.normaliseFiles({ prefix: files(kase, id, rec, t4kept, o), producer: id, session: 1 });
    return j;
  };
  let j = await anomalyCase('why6', 'K-S', (r) => { r.why['40'] = 6; });
  check('anomaly: a K-S refusal whose why is 6 (not 5): segment 0 has no refusal step, 60 anomalies (step 40 why 6, steps 41 .. 99 why 4 not after a 5)',
    same(j.segments, [{ start: 0, end: 100, refusal: null }, { start: 100, end: 200, refusal: 150 }]) && j.anomalies.length === 60
    && j.anomalies[0] === 'step 40: refused with why 6, not after a why 5 in its segment' && j.norm_steps === 90, JSON.stringify(j.anomalies.slice(0, 2)));
  j = await anomalyCase('why4', 'K-J', (r) => { r.why['150'] = 4; });
  check('anomaly: K-J with why 4 not after a 5 (step 150 why 4): segment 1 has no refusal step, 50 anomalies',
    j.segments[1].refusal === null && j.anomalies.length === 50 && j.anomalies[0] === 'step 150: refused with why 4, not after a why 5 in its segment');
  j = await anomalyCase('why7after', 'H-R', (r) => { r.why['42'] = 7; });
  check('anomaly: H-R with why 7 after the why 5 (step 42): the refusal stays 40, one anomaly',
    j.segments[0].refusal === 40 && same(j.anomalies, ['step 42: refused with why 7 after the why 5 at step 40 (4 expected)']));
  j = await anomalyCase('whykey', 'K-S/C', (r) => { r.why['3'] = 5; });
  check('anomaly: K-S/C with a why code for a step not refused', same(j.anomalies, ['why names step 3, which is not refused']));
  j = await anomalyCase('nowhy', 'K-J/C', (r) => { r.why = null; });
  check('anomaly: K-J/C with no why codes: no refusal step read, the record\'s lack and every refused step reported',
    j.segments.every((s) => s.refusal === null) && j.anomalies[0] === "K-J/C's record has no why codes" && j.anomalies.length === 111);
  j = await anomalyCase('written', 'K-S', (r) => { r.written = 91; });
  check('anomaly: written 91 against the 90 the refused list leaves', same(j.anomalies, ['written 91, the refused list leaves 90']));
  j = await anomalyCase('first', 'H-R', (r) => { r.first_refused = 41; });
  check('anomaly: first_refused 41 against the refused list\'s first, 40', same(j.anomalies, ['first_refused 41, the refused list starts at 40']));
  j = await anomalyCase('wrapper', 'B-JS', (r) => { r.refused = [40]; });
  check('anomaly: B-JS\'s wrapper refused differs from its own .json (the own list is read: refusals 40 and 150)',
    same(j.segments, expectSeg) && same(j.anomalies, ["the wrapper record's refused differs from B-JS's own .json"]));
  // B-JS writes after its refusal step in segment 0: its refusal stays 40, steps 41 .. 99 are reported and dropped.
  {
    const refusedB = [40];
    const logitsB = stepsOf(t4, range(0, 200).filter((t) => t !== 40));
    const rec = record('B-JS', { seq: 'T4', refused: refusedB, logits: logitsB });
    const prefix = files('bjs-after', 'B-JS', rec, logitsB, ownOf(rec, logitsB));
    j = await norm.normaliseFiles({ prefix, producer: 'B-JS', session: 1 });
    check('anomaly: B-JS writes steps 41 .. 99 after its refusal at 40: 59 anomalies, those steps dropped, 140 steps, map [[0, 0, 40], [40, 100, 100]]',
      same(j.segments, [{ start: 0, end: 100, refusal: 40 }, { start: 100, end: 200, refusal: null }]) && j.anomalies.length === 59
      && j.anomalies[0] === 'step 41: written after the refusal step 40 of its segment' && j.norm_steps === 140
      && same(j.map, [[0, 0, 40], [40, 100, 100]]) && j.norm_sha256 === sha(stepsOf(t4, [...range(0, 40), ...range(100, 200)])));
  }
  {
    const rec = record('R-W', { seq: 'T4', logits: planted });
    rec.refused = [40];
    rec.written = 199;
    const prefix = files('rw-anom', 'R-W', rec, planted);
    j = await norm.normaliseFiles({ prefix, producer: 'R-W', session: 1 });
    check('anomaly: R-W listing a refused step and written 199: both reported, the refusals read from the file (40, 150)',
      same(j.segments, expectSeg) && same(j.anomalies, ['written 199, the file holds 200 steps', 'R-W lists refused steps; it does not refuse (README 3.3)']));
  }

  // Errors of the run (the record cannot be mapped onto its logits, or is another run's): normalise throws.
  const throws = async (fn) => { try { await fn(); return false; } catch (e) { return e.message.startsWith('normalise:') || e.message.startsWith('names:'); } };
  const ksRec = record('K-S', { seq: 'T4', refused: refusedT4, why: whyMap(refusedT4, [40, 150]), logits: t4kept });
  check('error: a logits file longer than the refused list leaves', await throws(() => norm.normalise({ producer: 'K-S', record: ksRec, logits: t4 })));
  check('error: R-N with a file of fewer steps than the sequence', await throws(() => norm.normalise({ producer: 'R-N', record: record('R-N', { seq: 'T4', logits: t4kept }), logits: t4kept })));
  check('error: a record of 256 steps on T4', await throws(() => norm.normalise({ producer: 'K-S', record: { ...ksRec, steps: 256 }, logits: t4kept })));
  check('error: a record whose reset step is not the sequence\'s', await throws(() => norm.normalise({ producer: 'K-S', record: { ...ksRec, reset_step: null }, logits: t4kept })));
  check('error: the record of another producer', await throws(() => norm.normalise({ producer: 'K-J', record: ksRec, logits: t4kept })));
  check('error: a refused list not ascending', await throws(() => norm.normalise({ producer: 'K-S', record: { ...ksRec, refused: [...refusedT4].reverse() }, logits: t4kept })));
  check('error: a refused step outside the sequence', await throws(() => norm.normalise({ producer: 'K-S', record: { ...ksRec, refused: [...refusedT4.slice(0, -1), 200] }, logits: t4kept })));
  check('error: a logits file not a whole number of steps', await throws(() => norm.normalise({ producer: 'K-S', record: ksRec, logits: Buffer.concat([t4kept, Buffer.from([0])]) })));
  check('error: B-JS without its own .json', await throws(() => norm.normalise({ producer: 'B-JS', record: ksRec, logits: t4kept })));
  check('error: an unknown producer', await throws(() => norm.normalise({ producer: 'K-X', record: ksRec, logits: t4kept })));
  check('error: an unknown sequence name', await throws(() => norm.normalise({ producer: 'K-S', record: { ...ksRec, seq: 'T9' }, logits: t4kept })));
}

// The sections in order. Further sections (equality.mjs; gates G4, G5, G12) are added to this list.
const SECTIONS = [
  ['cmp logits', sectionCmpLogits],
  ['cmp timing', sectionCmpTiming],
  ['cmp timing on the neutral module', sectionNeutral],
  ['normalise on the pins', sectionNormalisePins],
  ['normalise on hand-made files', sectionNormaliseHand],
];
for (const [name, fn] of SECTIONS) {
  console.log(`# section: ${name}`);
  try {
    await fn();
  } catch (e) {
    check(`section ${name} ran to its end`, false, e.stack);
  }
}

console.log(`a2: ${nOk} ok, ${nFail} FAIL`);
process.exitCode = nFail === 0 ? 0 : 1;
