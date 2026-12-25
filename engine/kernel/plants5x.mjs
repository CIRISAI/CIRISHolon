// The planted faults of the seventh column and the fit (briefs/CROSSING.md, part 5): the fit, 14; the term, 15; the
// law's row and the fork, 10; the files, 2. A fault is an edit of a copy of src_s5x/, of one match, or of two or three
// of one match each. The module is built under its own name and gate5x.mjs is run on it, without the cost and the
// older gate. A fault is caught when any test is red. A plant that nothing catches is a missing test. The module with
// no fault is built and read first, and it is green.
// usage: node plants5x.mjs [name ...]
// A row is the fault's name, the brief's words, the file, and the edit: each text as it stands and the text in its
// place, or a function on the whole file. A row whose edit is null, or whose text does not match once, is told as NO
// EDIT and is not caught.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const F = '9w_fit5.wat', X = '9x_cross5.wat', W = '99_water5.wat', M = '00_memory.wat', D = '9y_map5x.wat';
// the lowest bit of byte o of the map
const byte = (o) => (s) => {
  const ls = s.split('\n'), i = ls.findIndex((l) => l.startsWith('(data (i32.const 0x5402000)')) + 1 + (o >> 5), at = ls[i].indexOf('\\') + (3 * (o & 31)) + 1;
  ls[i] = ls[i].slice(0, at) + (parseInt(ls[i].slice(at, at + 2), 16) ^ 1).toString(16).padStart(2, '0') + ls[i].slice(at + 2);
  return ls.join('\n');
};
const PLANTS = [
  // the fit
  ['walls_weight_over_e', 'a wall\'s weight 1/E', F, '(f64.div (f64.const 1.0) (f64.mul (local.get $x) (local.get $x))))  ;; WY', '(f64.div (f64.const 1.0) (f64.abs (local.get $x))))  ;; WY'],
  ['last_rate_not_tried', 'the last rate not tried', F, '(br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 71)))', '(br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 70)))'],
  ['amplitude_under_zero_kept', 'a class with an amplitude under 0 kept', F, '(v128.and\n            (v128.and\n              (f64x2.ge (local.get $p0) (v128.const f64x2 0.0 0.0))\n              (f64x2.ge (local.get $p1) (v128.const f64x2 0.0 0.0)))\n            (f64x2.ge (local.get $p2) (v128.const f64x2 0.0 0.0)))', '(v128.const i64x2 -1 -1)'],
  ['exponents_angle_left_out', 'the exponent\'s angle left out', F, '(i32.const 1) (i32.const 64) (local.get $c) (local.get $ch))', '(i32.const 0) (i32.const 64) (local.get $c) (local.get $ch))'],
  ['sites_mean_as_its_first', 'the mean of a site as its first', F, '(f64.add (f64.load offset=0x608C0 (local.get $b)) (local.get $y)))  ;; SUM', '(select (local.get $y) (f64.load offset=0x608C0 (local.get $b)) (f64.eq (f64.load offset=0x608C0 (local.get $b)) (f64.const 0.0))))  ;; SUM', '(f64.add (f64.load offset=0x60AC0 (local.get $b)) (f64.const 1.0)))  ;; CNT', '(f64.const 1.0))  ;; CNT'],
  ['tail_left_out', 'the tail left out of the system', F, '(local.set $size (i32.add (local.get $n) (i32.const 5)))', '(local.set $size (local.get $n))', '(f64.store offset=0x612E8 (local.get $k)', '(f64.store offset=0x612C0 (local.get $k)'],
  ['pivot_not_sought', 'a pivot not sought', F, '(if (f64.gt (local.get $s) (local.get $most))', '(if (i32.const 0)'],
  ['field_left_in_the_remainder', 'the field left in the contacts\' remainder', F, '(f64.sub (f64.sub (f64.load offset=0x5C140 (local.get $b)) (local.get $field)) (local.get $wall))', '(f64.sub (f64.load offset=0x5C140 (local.get $b)) (local.get $wall))'],
  ['far_copy_left_out', 'the far copy left out of the field', F, '(f64.div (f64.const 1.0) (f64.load offset=0xA80 (local.get $b)))', '(f64.const 0.0)'],
  ['cap_not_applied', 'the cap not applied', F, '(local.set $ch (v128.load64_splat offset=0x6D900 (local.get $t)))  ;; PH', '(local.set $ch (v128.const f64x2 1.0e6 1.0e6))  ;; PH'],
  ['walks_kt_left_out', 'the walk\'s kT left out', F, '(f64.const 0x1.e67961b9db0cfp-11)', '(f64.const 0.0)'],
  ['deepest_at_the_coarse_pass', 'the deepest reading at the coarse pass', F, '(call $xf_over (f64.sub (local.get $c) (global.get $xf_STEP)) (f64.const -1.0))\n      (call $xf_under (f64.add (local.get $c) (global.get $xf_STEP)) (f64.const 1.0))\n      (call $xf_over (f64.sub (local.get $p) (global.get $xf_STEP)) (f64.const -1.0))\n      (call $xf_under (f64.add (local.get $p) (global.get $xf_STEP)) (f64.const 1.0))\n      (call $xf_over (f64.sub (local.get $s) (f64.const 0x1.999999999999ap-6)) (f64.const 0.0))\n      (call $xf_under (f64.add (local.get $s) (f64.const 0x1.999999999999ap-6)) (f64.const 1.0))', '(local.get $c) (local.get $c) (local.get $p) (local.get $p) (local.get $s) (local.get $s)'],
  ['beta_from_the_least', 'beta from the least', F, '(if (f64.gt (local.get $x) (local.get $beta))', '(if (i32.or (f64.eq (local.get $beta) (f64.const 0.0)) (f64.lt (local.get $x) (local.get $beta)))'],
  ['step_left_at_law_1s', 'law 2\'s step left at law 1\'s', F, '(f64.mul (f64.load offset=48 (local.get $rec)) (f64.const 0.25)))  ;; dt', '(f64.load offset=48 (local.get $rec)))  ;; dt'],
  // the term
  ['oxygens_slope_without_the_bisector', 'a coordinate\'s slope on the acceptor\'s oxygen without its part through the bisector', X, '(f64x2.sub (f64x2.sub (local.get $fc) (local.get $fu)) (f64x2.add (local.get $f1) (local.get $f2)))', '(f64x2.sub (local.get $fc) (local.get $fu))', '(f64.sub (f64.sub (local.get $fcz) (local.get $fuz)) (f64.add (local.get $f1z) (local.get $f2z)))', '(f64.sub (local.get $fcz) (local.get $fuz))'],
  ['q_without_its_2', 'q without its 2', X, '(f64.mul (f64.mul (f64.const 2.0) (local.get $un)) (local.get $un))', '(f64.mul (local.get $un) (local.get $un))'],
  ['oxygens_exchanged', 'the donor\'s and the acceptor\'s oxygen exchanged', X, '(v128.store offset=0 (local.get $fa) (f64x2.add (v128.load offset=0 (local.get $fa)) (local.get $fx)))\n  (f64.store offset=16 (local.get $fa) (f64.add (f64.load offset=16 (local.get $fa)) (local.get $fxz)))', '(v128.store offset=0 (local.get $fd) (f64x2.add (v128.load offset=0 (local.get $fd)) (local.get $fx)))\n  (f64.store offset=16 (local.get $fd) (f64.add (f64.load offset=16 (local.get $fd)) (local.get $fxz)))', '(v128.store offset=0 (local.get $fd) (f64x2.add (v128.load offset=0 (local.get $fd)) (local.get $fo)))\n  (f64.store offset=16 (local.get $fd) (f64.add (f64.load offset=16 (local.get $fd)) (local.get $foz)))', '(v128.store offset=0 (local.get $fa) (f64x2.add (v128.load offset=0 (local.get $fa)) (local.get $fo)))\n  (f64.store offset=16 (local.get $fa) (f64.add (f64.load offset=16 (local.get $fa)) (local.get $foz)))'],
  ['third_contacts_hydrogens_the_firsts', 'the third contact\'s hydrogens exchanged with the first\'s', X, '(local.set $acc (select (local.get $qj) (local.get $qi) (local.get $i)))', '(local.set $acc (local.get $qj))'],
  ['cube_as_its_square', 'a site\'s cube as its square', X, '(f64x2.mul (local.get $kv) (local.get $sq))', '(f64x2.mul (v128.load offset=2048 (local.get $p)) (local.get $sq))'],
  ['scale_of_one_axis', 'the scale of one axis', X, '(v128.load offset=80 (global.get $XTAB5))))\n  (local.set $fw', '(f64x2.replace_lane 1 (v128.load offset=80 (global.get $XTAB5)) (f64.const 1.0))))\n  (local.set $fw'],
  ['c0_left_out_of_the_slope', 'c0 left out of the slope', X, '(f64.sub (f64x2.extract_lane 0 (local.get $ka)) (f64.mul (local.get $p2) (local.get $shape)))', '(f64x2.extract_lane 0 (local.get $ka))'],
  ['switchs_slope_left_out', 'the switch\'s slope left out', X, '(f64.mul (f64.mul (local.get $fw) (local.get $dsw)) (local.get $se))', '(f64.const 0.0)'],
  ['blend_without_its_second_part', 'the blend without its second part', X, '(local.set $g (f64.mul (f64.load offset=0 (local.get $row)) (local.get $rate)))', '(local.set $g (f64.const 0.0))'],
  ['second_parts_sign', 'its sign', X, '(f64.sub (f64.load offset=40 (local.get $c)) (local.get $e))', '(f64.sub (local.get $e) (f64.load offset=40 (local.get $c)))'],
  ['weight_not_over_the_sum', 'a weight not divided by the sum', X, '(local.set $w (f64.div (f64.load offset=32 (local.get $c)) (local.get $z)))', '(local.set $w (f64.load offset=32 (local.get $c)))'],
  ['skip_at_1', 'the skip at 1 in place of 37', X, '(f64x2.sub (local.get $r0) (local.get $t))) (f64x2.splat (f64.const 37.0))', '(f64x2.sub (local.get $r0) (local.get $t))) (f64x2.splat (f64.const 1.0))', '(f64x2.sub (local.get $r2) (local.get $t))) (f64x2.splat (f64.const 37.0))', '(f64x2.sub (local.get $r2) (local.get $t))) (f64x2.splat (f64.const 1.0))'],
  ['last_two_sites_dropped', 'the last pair of sites dropped', X, '(i32.shl (i32.load offset=0 (global.get $XTAB5)) (i32.const 3))', '(i32.shl (i32.sub (i32.load offset=0 (global.get $XTAB5)) (i32.const 2)) (i32.const 3))'],
  ['force_on_one_site_left_out', 'the force on one site left out', X, '(f64x2.add (v128.load offset=48 (local.get $fa)) (local.get $f2))', '(v128.load offset=48 (local.get $fa))', '(f64.add (f64.load offset=64 (local.get $fa)) (local.get $f2z))', '(f64.load offset=64 (local.get $fa))'],
  ['out_pair_writes_forces', 'an Out pair that writes forces', X, '(if (local.get $out) (then (return (f64.const 0.0))))', ''],
  // the law's row and the fork
  ['energy_not_booked', 'the energy not booked', W, '(local.set $ep (f64.add (local.get $ep) (local.get $e)))\n                    (local.set $asum (f64.add (local.get $asum) (f64.load offset=16 (global.get $XW5))))', '(local.set $asum (f64.add (local.get $asum) (f64.load offset=16 (global.get $XW5))))'],
  ['kind_6_left_under_law_1', 'kind 6 left standing under law 1', X, '(i32.or (i32.lt_u (local.get $k) (i32.const 2)) (i32.and (local.get $off) (i32.const 128)))', '(i32.and (local.get $off) (i32.const 128))'],
  ['shift_not_taken', 'the shift not taken', X, '(local.set $sx (f64x2.splat (local.get $shx)))', '(local.set $sx (f64x2.splat (f64.const 0.0)))'],
  ['refusal_not_counted', 'a refusal not counted', X, '(i32.add (i32.load offset=0 (global.get $XW5)) (i32.const 1))', '(i32.load offset=0 (global.get $XW5))'],
  ['one_lane_with_the_others_exponential', 'one lane of kind 5 with the other\'s exponential', W, '(i32x4.extract_lane 2 (local.get $xi1))', '(i32x4.extract_lane 0 (local.get $xi1))'],
  ['lane_past_the_cut_kept', 'a lane past the cut kept', W, '(local.set $lpx (v128.and (f64x2.mul (local.get $lk) (v128.load offset=256 (local.get $rec))) (local.get $lin)))', '(local.set $lpx (f64x2.mul (local.get $lk) (v128.load offset=256 (local.get $rec))))'],
  ['pairs_sum_in_another_order', 'a pair\'s sum in another order', W, '(f64.add (f64.add (f64.add (local.get $ep) (f64.load offset=384 (global.get $SCR5)))\n                              (f64.load offset=640 (global.get $SCR5))) (f64.load offset=648 (global.get $SCR5))))', '(f64.add (f64.add (f64.add (local.get $ep) (f64.load offset=384 (global.get $SCR5)))\n                              (f64.load offset=648 (global.get $SCR5))) (f64.load offset=640 (global.get $SCR5))))'],
  ['block_in_reach_passed_over', 'a block in reach passed over', W, '\n                              (local.get $rmolv)))\n', '\n                              (local.get $rcv)))\n'],
  ['block_taken_again_under_i', 'the molecules of a block under i taken again', W, '(local.set $keep (i32.shl (i32.const -2) (i32.and (local.get $i) (i32.const 15))))', '(local.set $keep (i32.rotl (i32.const -2) (i32.and (local.get $i) (i32.const 15))))'],
  ['places_past_the_last_molecule', 'the places past the last molecule taken', W, '(if (i32.gt_u (local.get $bnext) (local.get $n))', '(if (i32.const 0)'],
  // the files: the last coordinate but three of pair 30, and two pages
  ['one_byte_of_the_map', 'one byte of the map', D, byte(64 + (160 * 30) + (8 * 14))],
  ['one_page_more', 'one page more', M, '1354 1354)', '1355 1355)'],
];
const run = (cmd, args) => new Promise((done) => execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout: 180000 }, (err, out, e2) => done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 })));
async function plant([name, words, file, ...edits]) {
  const own = `plant5x_${name}`, dir = join(here, 'build', own); // its own name, so that builds side by side stage apart
  if (edits[0] === null) return { name, say: `NO EDIT ${name}: ${words}, no text of ${file} is named` };
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const clear = () => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `src_s5x_${own}`), { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `${own}.wat`), { force: true });
  };
  for (const f of fs.readdirSync(join(here, 'src_s5x'))) fs.copyFileSync(join(here, 'src_s5x', f), join(dir, f));
  if (file) {
    const was = fs.readFileSync(join(dir, file), 'utf8');
    let s = was;
    if (typeof edits[0] === 'function') s = edits[0](s);
    else for (let i = 0; i < edits.length; i += 2) {
      const n = s.split(edits[i]).length - 1;
      if (n !== 1) { clear(); return { name, say: `NO EDIT ${name}: ${n} matches of ${JSON.stringify(edits[i].slice(0, 60))}` }; }
      s = s.replace(edits[i], () => edits[i + 1]);
    }
    if (s === was) { clear(); return { name, say: `NO EDIT ${name}: the text is as it was` }; }
    fs.writeFileSync(join(dir, file), s);
  }
  const wasm = join(dir, `${own}.wasm`), b = await run('bash', ['build_s5x.sh', wasm, dir]);
  if (b.code) { clear(); return { name, say: `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}` }; }
  const g = await run(process.execPath, ['gate5x.mjs', wasm, '--no-cost', '--no-older', '--src', dir]);
  const red = [...g.out.matchAll(/^(T\d) [^:]*: FAIL/gm)].map((m) => m[1]), ended = /^S5x kernel gates: /m.test(g.out);
  clear();
  if (!ended) return { name, say: `NO GATE ${name}: ${(g.e2 || g.out).trim().split('\n').pop()}` };
  return { name, red, out: g.out, say: red.length ? `CAUGHT ${name}: red ${red.join(',')}` : `MISSED ${name}: ${words}` };
}
const control = await plant(['control', 'no fault', null]);
if (!control.red || control.red.length) { console.log(`the module with no fault is not green: ${control.say}\n${control.out ?? ''}`); process.exit(1); }
const named = process.argv.slice(2), todo = PLANTS.filter((p) => !named.length || named.includes(p[0])), out = [], left = [...todo.keys()];
await Promise.all([0, 1, 2].map(async () => { while (left.length) { const i = left.shift(); out[i] = await plant(todo[i]); } }));
console.log(out.map((o) => o.say).join('\n'));
const caught = out.filter((o) => o.red?.length), sole = {};
for (const o of caught) if (o.red.length === 1) sole[o.red[0]] = (sole[o.red[0]] ?? 0) + 1;
console.log(`caught by one test alone: ${Object.entries(sole).map(([g, n]) => `${g} ${n}`).join(', ') || 'none'}`);
console.log(`S5x plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
