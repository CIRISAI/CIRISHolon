// The planted faults of the contact's function and its fit (briefs/GROWN.md, part 5): the fit, 21; the term, 7; the
// law's row and the fork, 4; the files, 2. A fault is an edit of a copy of src_s5y/, each text of it of one match.
// The module is built under its own name and gate5y.mjs is run on it, without the cost and the older gate. A fault is
// caught when any test is red. A plant that nothing catches is a missing test. The module with no fault is built and
// read first, and it is green.
// usage: node plants5y.mjs [name ...]
// A row is the fault's name, the brief's words, the file, and the edit: each text as it stands and the text in its
// place, or a function on the whole file. A row whose edit is null, or whose text does not match once, is told as NO
// EDIT and is not caught. Three modules are gated side by side.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const Q = '9q_fit5y.wat', P = '9p_poly5.wat', W = '99_water5.wat', M = '00_memory.wat', D = '9r_map5y.wat';
// the lowest bit of byte o of the map
const byte = (o) => (s) => {
  const ls = s.split('\n'), i = ls.findIndex((l) => l.startsWith('(data (i32.const 0x54A1000)')) + 1 + (o >> 5);
  const at = ls[i].indexOf('\\') + (3 * (o & 31)) + 1, x = parseInt(ls[i].slice(at, at + 2), 16) ^ 1;
  ls[i] = ls[i].slice(0, at) + x.toString(16).padStart(2, '0') + ls[i].slice(at + 2);
  return ls.join('\n');
};
const PLANTS = [
  // the fit: the rows
  ['weight_1', 'a pair\'s weight 1', Q,
    '(select (local.get $e) (f64.const 0.0) (f64.gt (local.get $e) (f64.const 0.0)))', '(f64.const 0.0)'],
  ['field_left_in_the_remainder', 'the field left in the remainder', Q,
    '(f64.sub (f64.sub (f64.load offset=144 (local.get $row)) (local.get $f)) (local.get $g))',
    '(f64.sub (f64.load offset=144 (local.get $row)) (local.get $g))'],
  ['walls_class_left_out', 'a wall\'s class left out', Q, '(f64.load offset=0 (local.get $wall))',
    '(select (f64.const 0.0) (f64.load offset=0 (local.get $wall))\n'
    + '(i32.and (i32.ne (local.get $a) (i32.const 0)) (i32.ne (local.get $b) (i32.const 0))))'],
  ['switch_not_taken_in_a_row', 'the switch not taken in a row', Q,
    '(if (f64.gt (local.get $r) (f64.const 6.0))', '(if (i32.const 0)'],
  ['one_contact_left_out', 'one contact left out', Q,
    '(br_if $contact (i32.lt_u (local.get $k) (i32.const 4)))',
    '(br_if $contact (i32.lt_u (local.get $k) (i32.const 3)))'],
  ['w_without_its_2', 'w without its 2', Q,
    '(f64.mul (f64.mul (f64.const 2.0) (local.get $un)) (local.get $un))',
    '(f64.mul (local.get $un) (local.get $un))'],
  ['exponents_exchanged', 'a monomial\'s exponents exchanged', Q,
    '(f64.load offset=320 (i32.add (local.get $t) (i32.shl (local.get $b) (i32.const 3))))',
    '(f64.load offset=272 (i32.add (local.get $t) (i32.shl (local.get $b) (i32.const 3))))',
    '(f64.load offset=272 (i32.add (local.get $t) (i32.shl (local.get $i) (i32.const 3))))',
    '(f64.load offset=320 (i32.add (local.get $t) (i32.shl (local.get $i) (i32.const 3))))'],
  // the fit: the system
  ['scale_of_a_column_1', 'the scale of a column 1', Q, '(br_if $scale (i32.lt_u (local.get $s) (local.get $stop))))',
    '(br_if $scale (i32.lt_u (local.get $s) (local.get $stop))))\n'
    + '(f64.store offset=0x13E000 (local.get $w) (f64.const 1.0))'],
  ['rows_past_the_last_left', 'the rows past the last pair left as they stood', Q,
    '(call $m_zero (local.get $last) (i32.mul (local.get $j) (i32.const 1088)))', ''],
  ['ridge_not_added', 'the ridge not added', Q,
    '(f64.store offset=0 (local.get $diag) (f64.add (f64.load offset=0 (local.get $diag)) (local.get $add)))', ''],
  ['ridge_without_its_136', 'the ridge without its 136', Q,
    '(f64.mul (local.get $ridge) (f64.const 136.0))', '(local.get $ridge)'],
  ['product_left_out_of_the_factor', 'a product left out of the factor', Q,
    '(f64x2.mul (v128.load offset=3264 (local.get $s)) (local.get $d))', '(v128.const f64x2 0.0 0.0)'],
  // $yf_down from the last row back: the row starts at its last place, and each step is taken the other way
  ['back_triangle_for_the_forward', 'the back triangle for the forward', Q,
    '(local.set $at (local.get $pg))', '(local.set $at (i32.add (local.get $pg) (i32.const 12960)))',
    '(local.set $diag (local.get $l))',
    '(local.set $diag (local.tee $l (i32.add (local.get $l) (i32.const 147960))))',
    '(local.set $q (local.get $pg))', '(local.set $q (i32.add (local.get $pg) (i32.const 12960)))',
    '(br_if $none (i32.ge_u (local.get $p) (local.get $diag)))',
    '(br_if $none (i32.le_u (local.get $p) (local.get $diag)))',
    '(local.set $q (i32.add (local.get $q) (i32.const 96)))',
    '(local.set $q (i32.add (local.get $q) (i32.const -96)))',
    '(local.set $p (i32.add (local.get $p) (i32.const 8)))\n'
    + '        (br_if $before (i32.lt_u (local.get $p) (local.get $diag)))',
    '(local.set $p (i32.add (local.get $p) (i32.const -8)))\n'
    + '        (br_if $before (i32.gt_u (local.get $p) (local.get $diag)))',
    '(local.set $l (i32.add (local.get $l) (i32.const 1088)))\n'
    + '    (local.set $diag (i32.add (local.get $diag) (i32.const 1096)))\n'
    + '    (local.set $at (i32.add (local.get $at) (i32.const 96)))\n'
    + '    (br_if $line (i32.lt_u (local.get $at) (local.get $end)))',
    '(local.set $l (i32.add (local.get $l) (i32.const -1088)))\n'
    + '    (local.set $diag (i32.add (local.get $diag) (i32.const -1096)))\n'
    + '    (local.set $at (i32.add (local.get $at) (i32.const -96)))\n'
    + '    (br_if $line (i32.ge_u (local.get $at) (local.get $pg)))'],
  ['left_out_without_its_divisor', 'the left-out error without its divisor', Q,
    '(f64.div (local.get $e) (f64.sub (f64.const 1.0) (f64.load offset=96 (local.get $at))))', '(local.get $e)'],
  ['greatest_for_the_least', 'the greatest error taken for the least', Q,
    '(if (f64.lt (local.get $left) (local.get $best))',
    '(if (i32.or (f64.eq (local.get $best) (f64.const inf)) (f64.gt (local.get $left) (local.get $best)))'],
  ['last_rate_not_tried', 'the last rate not tried', Q,
    '(br_if $by_rate (i32.lt_u (local.get $i) (i32.const 7)))',
    '(br_if $by_rate (i32.lt_u (local.get $i) (i32.const 6)))'],
  // the fit: what it writes
  ['numbers_without_their_scales', 'the numbers without their scales', Q,
    '(f64.mul (f64.load offset=0x1AF700 (local.get $from)) (f64.load offset=0x18B0C0 (local.get $from)))',
    '(f64.load offset=0x1AF700 (local.get $from))'],
  ['record_3s_step_a_quarter', 'record 3\'s step a quarter', Q, '(f64.load offset=400 (global.get $LBANK5))',
    '(f64.mul (f64.load offset=400 (global.get $LBANK5)) (f64.const 0.25))'],
  ['contacts_column_left_on', 'a contact\'s column left on', Q,
    '(f64.store offset=224 (local.get $rec) (f64.const 0.0))', ''],
  ['digest_over_the_head_alone', 'the digest over the head alone', Q,
    '(i32.add (i32.const 64) (i32.mul (local.get $n) (i32.const 160)))', '(i32.const 64)'],
  ['refused_fit_that_writes', 'a refused fit that writes', Q, '(if (i32.eqz (call $yf_grid (local.get $n)))',
    '(local.set $m (call $yf_grid (local.get $n)))\n'
    + '(call $m_copy (global.get $YCON5) (i32.add (local.get $w) (i32.const 0x1DAF00)) (i32.const 1024))\n'
    + '(if (i32.eqz (local.get $m))'],
  // the term
  ['blocks_powers_exchanged', 'a block\'s powers exchanged', P,
    '(f64x2.replace_lane 0 (local.get $x2) (local.get $ex))',
    '(f64x2.replace_lane 1 (local.get $x2) (local.get $ex))'],
  ['second_block_without_its_x2', 'the second block without its x²', P,
    '(local.set $xx (f64x2.mul (local.get $xx) (local.get $x2)))', ''],
  ['slope_in_c_left_out', 'the slope in c left out', P,
    '(local.set $c1 (f64.mul (local.get $f) (local.get $gc)))', '(local.set $c1 (f64.const 0.0))'],
  ['slope_in_r_without_the_power', 'the slope in r without the power', P,
    '(f64x2.mul (local.get $kk) (local.get $v))', '(local.get $v)'],
  ['switchs_slope_left_out', 'the switch\'s slope left out', P,
    '(f64.mul (f64.mul (local.get $p0) (local.get $dsw)) (local.get $val))', '(f64.const 0.0)'],
  ['azimuths_slope_left_out', 'the azimuth\'s slope left out', P,
    '(local.set $c3 (f64.mul (local.get $f) (local.get $gw)))', '(local.set $c3 (f64.const 0.0))'],
  ['out_pair_that_writes', 'an Out pair that writes', P,
    '(if (local.get $out) (then (return (f64.mul (local.get $sw) (local.get $val)))))', ''],
  // the law's row and the fork
  ['energy_not_booked', 'the energy not booked', W,
    '(local.set $ep (f64.add (local.get $ep) (local.get $e)))\n'
    + '                    (local.set $asum (f64.add (local.get $asum) (f64.load offset=16 (global.get $XW5))))',
    '(local.set $asum (f64.add (local.get $asum) (f64.load offset=16 (global.get $XW5))))'],
  ['kind_7_under_law_2', 'kind 7 left standing under law 2', P,
    '(return (call $x_law (local.get $k) (local.get $off) (local.get $fnv)))',
    '(local.set $rec (call $x_law (local.get $k) (local.get $off) (local.get $fnv)))\n'
    + '(if (i32.eq (local.get $k) (i32.const 2)) (then (i32.store offset=448 (global.get $TERM5) (i32.const 7))))\n'
    + '(return (local.get $rec))'],
  ['kind_7_taken_for_kind_6', 'kind 7 taken for kind 6', W,
    '(if (result f64) (local.get $grown)', '(if (result f64) (i32.const 0)'],
  ['refusal_not_counted', 'a refusal not counted', P,
    '(i32.add (i32.load offset=0 (global.get $YW5)) (i32.const 1))', '(i32.load offset=0 (global.get $YW5))'],
  // the files: the last coordinate but three of pair 30, and one page
  ['one_byte_of_the_map', 'one byte of the map', D, byte(64 + (160 * 30) + (8 * 14))],
  ['one_page_more', 'one page more', M, '1387 1387)', '1388 1388)'],
];
const run = (cmd, args) => new Promise((done) => {
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout: 180000 }, (err, out, e2) => {
    done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 });
  });
});
async function plant([name, words, file, ...edits]) {
  // its own name, so that builds side by side stage apart
  const own = `plant5y_${name}`, dir = join(here, 'build', own);
  if (edits[0] === null) return { name, say: `NO EDIT ${name}: ${words}, no text of ${file} is named` };
  const clear = () => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `src_s5y_${own}`), { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `${own}.wat`), { force: true });
  };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s5y'))) fs.copyFileSync(join(here, 'src_s5y', f), join(dir, f));
  if (file) {
    const was = fs.readFileSync(join(dir, file), 'utf8');
    let s = was;
    if (typeof edits[0] === 'function') s = edits[0](s);
    else for (let i = 0; i < edits.length; i += 2) {
      const n = s.split(edits[i]).length - 1;
      if (n !== 1) {
        clear();
        return { name, say: `NO EDIT ${name}: ${n} matches of ${JSON.stringify(edits[i].slice(0, 60))}` };
      }
      s = s.replace(edits[i], () => edits[i + 1]);
    }
    if (s === was) { clear(); return { name, say: `NO EDIT ${name}: the text is as it was` }; }
    fs.writeFileSync(join(dir, file), s);
  }
  const wasm = join(dir, `${own}.wasm`), b = await run('bash', ['build_s5y.sh', wasm, dir]);
  if (b.code) { clear(); return { name, say: `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}` }; }
  const g = await run(process.execPath, ['gate5y.mjs', wasm, '--no-cost', '--no-older', '--src', dir]);
  const red = [...g.out.matchAll(/^(Y\d) [^:]*: FAIL/gm)].map((m) => m[1]);
  clear();
  if (!/^S5y kernel gates: /m.test(g.out)) {
    return { name, say: `NO GATE ${name}: ${String(g.e2 || g.out || g.code).trim().split('\n').pop()}` };
  }
  const say = red.length ? `CAUGHT ${name}: red ${red.join(',')}` : `MISSED ${name}: ${words}`;
  return { name, red, out: g.out, say };
}
const named = process.argv.slice(2), todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const unknown = named.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`plants5y: no fault is named ${unknown.join(', ')}`); process.exit(1); }
const control = await plant(['control', 'no fault', null]);
if (!control.red || control.red.length) {
  console.log(`the module with no fault is not green: ${control.say}\n${control.out ?? ''}`);
  process.exit(1);
}
const out = [], left = [...todo.keys()];
await Promise.all([0, 1, 2].map(async () => {
  while (left.length) { const i = left.shift(); out[i] = await plant(todo[i]); }
}));
console.log(out.map((o) => o.say).join('\n'));
const caught = out.filter((o) => o.red?.length), sole = {};
for (const o of caught) if (o.red.length === 1) sole[o.red[0]] = (sole[o.red[0]] ?? 0) + 1;
const alone = Object.entries(sole).sort().map(([g, n]) => `${g} ${n}`).join(', ');
console.log(`caught by one test alone: ${alone || 'none'}`);
console.log(`S5y plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
