// The planted faults of what a third water adds and its fit (briefs/THIRD.md, part 5): the fit, 12; the term, 13;
// the law's row and the fork, 9; the files, 2. A fault is an edit of a copy of src_s5z/, each text of it of one
// match. The module is built under its own name and gate5z.mjs is run on it, without the cost and the older gate. The
// module with no fault is built and read first, and no test but Z7 is red on it: Z7 reads FZ3, the term's miss on
// its walk's triples. A fault is caught when a test is red that is green with no fault. A plant that nothing catches
// is a missing test.
// usage: node plants5z.mjs [name ...] [--edits]
// A row is the fault's name, the brief's words, the file, and the edit: each text as it stands and the text in its
// place, or a function on the whole file. A row whose edit is null, or whose text does not match once, is told as NO
// EDIT and is not caught. Two modules are gated side by side. --edits matches the texts and builds nothing.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const Q = '9t_fit5z.wat', P = '9s_sum5.wat', W = '99_water5.wat', M = '00_memory.wat', D = '9u_map5z.wat';
// the lowest bit of byte o of the map
const byte = (o) => (s) => {
  const ls = s.split('\n'), i = ls.findIndex((l) => l.startsWith('(data (i32.const 0x56B1000)')) + 1 + (o >> 5);
  const at = ls[i].indexOf('\\') + (3 * (o & 31)) + 1, x = parseInt(ls[i].slice(at, at + 2), 16) ^ 1;
  ls[i] = ls[i].slice(0, at) + x.toString(16).padStart(2, '0') + ls[i].slice(at + 2);
  return ls.join('\n');
};
const PLANTS = [
  // the fit: the rows
  ['bending_left_in_the_remainder', '`α` left in the remainder', Q,
    '(call $zf_remainder (local.get $third))', '(local.get $third)'],
  ['one_lines_bending_for_anothers', 'x\'s bending read for y\'s', Q,
    '(f64.mul (f64.load offset=24 (global.get $ZMAP5))', '(f64.mul (f64.load offset=16 (global.get $ZMAP5))'],
  ['product_without_its_exchange', 'a column without a_n b_m', Q,
    '(i32.ne (local.get $m) (local.get $n))', '(i32.const 0)'],
  // the fit: the system
  ['scales_1', 'every scale 1', Q, '(f64.eq (local.get $x) (f64.const 0.0))', '(i32.const 1)'],
  ['four_rows_past_the_last', 'four rows taken where one is left', Q,
    '(i32.le_u (i32.add (local.get $g) (i32.const 4)) (local.get $n))', '(i32.const 1)'],
  ['ridge_left_out', 'the ridge left out', Q,
    '(call $zf_factor (f64.mul (local.get $ridge) (local.get $of)))', '(call $zf_factor (f64.const 0.0))'],
  ['ridge_without_its_count', 'the ridge without the count of triples', Q,
    '(f64.mul (local.get $ridge) (local.get $of))', '(local.get $ridge)'],
  ['left_out_without_its_divisor', 'the left-out error without its divisor', Q,
    '(f64x2.sub (v128.const f64x2 1.0 1.0) (call $zf_down', '(f64x2.max (v128.const f64x2 1.0 1.0) (call $zf_down'],
  ['greatest_for_the_least', 'the greatest error taken for the least', Q,
    '(if (f64.lt (local.get $left) (local.get $best))',
    '(if (i32.or (f64.eq (local.get $best) (f64.const inf)) (f64.gt (local.get $left) (local.get $best)))'],
  ['last_rate_not_tried', 'the last rate not tried', Q,
    '(br_if $rates (i32.lt_u (local.get $i) (i32.const 5)))',
    '(br_if $rates (i32.lt_u (local.get $i) (i32.const 4)))'],
  // the fit: what it writes
  ['numbers_without_their_scales', 'the numbers without their scales', Q,
    '(f64.mul (f64.load offset=0x8E2A0 (local.get $j)) (f64.load offset=0x877B0 (local.get $j)))',
    '(f64.load offset=0x8E2A0 (local.get $j))'],
  ['corners_sign', 'the bending\'s corner with its sign turned', Q,
    '(local.set $x\n              (f64.neg', '(local.set $x\n              (f64.abs'],
  // the term
  ['second_arms_sign', 'the second arm\'s sign', P,
    '(v128.store offset=16 (local.get $to) (f64x2.sub (local.get $l) (local.get $h)))',
    '(v128.store offset=16 (local.get $to) (f64x2.add (local.get $l) (local.get $h)))'],
  ['second_arms_sign_in_the_slope', 'the second arm\'s sign, in the slope alone', P,
    '(local.set $hsign (v128.const i64x2 0 0x8000000000000000))\n  (local.set $u0 ',
    '(local.set $hsign (v128.const i64x2 0 0))\n  (local.set $u0 '],
  ['contacts_switchs_slope_left_out', 'a switch\'s slope, the contact\'s', P,
    '(f64x2.mul (f64x2.sub (local.get $dsw) (f64x2.mul (local.get $ra) (local.get $sw))) (local.get $ex))',
    '(f64x2.mul (f64x2.neg (f64x2.mul (local.get $ra) (local.get $sw))) (local.get $ex))'],
  ['fields_switchs_slope_left_out', 'a switch\'s slope, the field\'s', P,
    '(v128.store64_lane offset=32 0 (local.get $k) (f64x2.mul (local.get $ds) (local.get $i0)))',
    '(f64.store offset=32 (local.get $k) (f64.const 0.0))'],
  ['number_6_from_4', 'number 6 from 4 bohr for 5', P,
    '(f64.sub (local.get $r) (f64.const 5.0))', '(f64.sub (local.get $r) (f64.const 4.0))'],
  ['oxygens_charge_halved', 'the oxygen\'s charge a hydrogen\'s', P,
    '(f64x2.neg (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $charge))))\n  (local.set $one ',
    '(f64x2.neg (local.get $charge)))\n  (local.set $one '],
  ['out_pair_that_gathers', 'an Out pair that gathers', P,
    '(if (i32.eqz (i32.and (local.get $flags) (i32.const 8)))\n      (then\n        (v128.store offset=336',
    '(if (i32.const 1)\n      (then\n        (v128.store offset=336'],
  ['in_pairs_sign_in_the_ledger', 'an In pair\'s sign in the differences', P,
    '(select (f64.const 1.0) (f64.const -1.0) (i32.and (local.get $flags) (i32.const 8)))', '(f64.const 1.0)'],
  ['own_part_left_on_the_slope', 'a neighbour\'s own part left on, in the slope', P,
    '(f64x2.sub (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))\n'
    + '        (local.get $y))',
    '(i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))'],
  ['own_part_left_on', 'a neighbour\'s own part left on', P,
    '(local.set $e (f64.sub (local.get $e) (local.get $half)))', ''],
  ['frames_turning_left_out', 'the frame\'s turning left out', P,
    '(call $z_turned (local.get $t) (local.get $n))', '(f64.const 0.0)'],
  ['out_pair_that_takes_a_slope', 'an Out pair that takes a slope', P,
    '(local.set $moved (f64.add (local.get $moved) (local.get $half)))\n              (br $done)',
    '(local.set $moved (f64.add (local.get $moved) (f64.add (local.get $half) (local.get $half))))'],
  ['differences_without_their_square', 'the differences\' own half left out of the ledger', P,
    '(f64.mul (f64.const 0.5) (f64.load offset=288 (local.get $y)))))))\n            (local.set $y',
    '(f64.const 0.0)))))\n            (local.set $y'],
  // the law's row and the fork
  ['ledger_without_the_third', 'the moved pairs\' third left out of the ledger', W,
    '(f64.add (local.get $gone) (call $z_third (local.get $n) (local.get $kept) (local.get $moved)))',
    '(f64.add (local.get $gone)\n          (f64.mul (f64.const 0.0) '
    + '(call $z_third (local.get $n) (local.get $kept) (local.get $moved))))'],
  ['energy_not_booked', 'the energy not booked', W,
    '(local.set $ep (f64.add (local.get $ep) (f64.load offset=16 (global.get $ZW5))))', ''],
  ['out_pair_unmarked', 'an Out pair that carries no mark', W,
    '(i32.shl (i32.eq (local.get $kind) (i32.const 2)) (i32.const 3))', '(i32.const 0)'],
  ['shift_with_its_sign_turned', 'the box\'s shift with its sign turned', W,
    '(f64.store offset=8 (local.get $kp) (f64.mul (local.get $shx) (local.get $over3)))',
    '(f64.store offset=8 (local.get $kp) (f64.neg (f64.mul (local.get $shx) (local.get $over3))))'],
  ['third_left_under_law_3', 'the term left under law 3', P,
    '(call $m_zero (global.get $ZROW5) (i32.const 64))\n      (return (i32.const 0))', '(return (i32.const 0))'],
  ['bit_256_not_read', 'the bit that leaves the term out not read', P,
    '(if (i32.eqz (i32.and (local.get $off) (i32.const 256)))', '(if (i32.const 1)'],
  ['fields_cut_at_13', 'the field\'s cut at 13 bohr', P,
    '(f64.const 12.0) (f64.const 14.0)', '(f64.const 12.0) (f64.const 13.0)'],
  ['refusal_not_counted', 'a refusal not counted', P,
    '(i32.add (i32.load offset=0 (global.get $ZW5)) (i32.const 1))', '(i32.load offset=0 (global.get $ZW5))'],
  ['row_of_kind_8_not_judged', 'the row of kind 8 not judged', W,
    '(if (i32.eqz (local.get $bad)) (then (local.set $bad (call $m_third_bad))))', ''],
  // the files: the last coordinate but three of triple 30, and one page
  ['one_byte_of_the_map', 'one byte of the map', D, byte(64 + (256 * 30) + (8 * 23))],
  ['one_page_more', 'one page more', M, '1587 1587)', '1588 1588)'],
];
const run = (cmd, args) => new Promise((done) => {
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout: 400000 }, (err, out, e2) => {
    done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 });
  });
});
// the text of a file with a fault's edits in it, or why it takes none
function edited(file, edits) {
  const path = join(here, 'src_s5z', file);
  if (edits[0] === null) return { no: `no text of ${file} is named` };
  if (!fs.existsSync(path)) return { no: `${file} is absent` };
  const was = fs.readFileSync(path, 'utf8');
  let s = was;
  if (typeof edits[0] === 'function') s = edits[0](s);
  else for (let i = 0; i < edits.length; i += 2) {
    const n = s.split(edits[i]).length - 1;
    if (n !== 1) return { no: `${n} matches of ${JSON.stringify(edits[i].slice(0, 60))}` };
    s = s.replace(edits[i], () => edits[i + 1]);
  }
  return s === was ? { no: 'the text is as it was' } : { s };
}
async function plant([name, words, file, ...edits]) {
  // its own name, so that builds side by side stage apart
  const own = `plant5z_${name}`, dir = join(here, 'build', own);
  const clear = () => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `src_s5z_${own}`), { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `${own}.wat`), { force: true });
  };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s5z'))) fs.copyFileSync(join(here, 'src_s5z', f), join(dir, f));
  if (file) {
    const { s, no } = edited(file, edits);
    if (no) { clear(); return { name, say: `NO EDIT ${name}: ${no}` }; }
    fs.writeFileSync(join(dir, file), s);
  }
  const wasm = join(dir, `${own}.wasm`), b = await run('bash', ['build_s5z.sh', wasm, dir]);
  if (b.code) { clear(); return { name, say: `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}` }; }
  const g = await run(process.execPath, ['gate5z.mjs', wasm, '--no-cost', '--no-older', '--src', dir]);
  const red = [...g.out.matchAll(/^(Z\d) [^:]*: FAIL/gm)].map((m) => m[1]);
  clear();
  if (!/^S5z kernel gates: /m.test(g.out)) {
    return { name, say: `NO GATE ${name}: ${String(g.e2 || g.out || g.code).trim().split('\n').pop()}` };
  }
  const say = red.length ? `CAUGHT ${name}: red ${red.join(',')}` : `MISSED ${name}: ${words}`;
  return { name, words, red, out: g.out, say };
}
const args = process.argv.slice(2), named = args.filter((a) => a !== '--edits');
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const unknown = named.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`plants5z: no fault is named ${unknown.join(', ')}`); process.exit(1); }
if (args.includes('--edits')) {
  const no = todo.map(([name, , file, ...e]) => [name, edited(file, e).no]).filter(([, why]) => why);
  no.forEach(([name, why]) => console.log(`NO EDIT ${name}: ${why}`));
  console.log(`S5z edits: ${todo.length - no.length}/${todo.length} match once`);
  process.exit(no.length ? 1 : 0);
}
const control = await plant(['control', 'no fault', null]);
if (!control.red || control.red.some((z) => z !== 'Z7')) {
  console.log(`the module with no fault is not green: ${control.say}\n${control.out ?? ''}`);
  process.exit(1);
}
const out = [], left = [...todo.keys()];
await Promise.all([0, 1].map(async () => {
  while (left.length) { const i = left.shift(); out[i] = await plant(todo[i]); }
}));
const stood = control.red;
console.log(`no fault: ${stood.length ? `red ${stood.join(',')}` : 'green'}`);
for (const o of out) if (o.red) {
  o.red = o.red.filter((z) => !stood.includes(z));
  o.say = `${o.red.length ? `CAUGHT ${o.name}: red ${o.red.join(',')}` : `MISSED ${o.name}: ${o.words}`}`;
}
console.log(out.map((o) => o.say).join('\n'));
const caught = out.filter((o) => o.red?.length), sole = {};
for (const o of caught) if (o.red.length === 1) sole[o.red[0]] = (sole[o.red[0]] ?? 0) + 1;
const alone = Object.entries(sole).sort().map(([g, n]) => `${g} ${n}`).join(', ');
console.log(`caught by one test alone: ${alone || 'none'}`);
console.log(`S5z plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
