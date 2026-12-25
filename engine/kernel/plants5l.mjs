// The planted faults of the molecule's law from the atom's tier (briefs/LAW.md, part 5): the call's words, 18; the
// refusals, 10; the pass, 14; the rules, 5; the dimer, 5; the files, 4. A fault is an edit of one match in a copy of
// src_s5l/, or of S4's table put beside it. The module is built under its own name and gate5l.mjs is run on it,
// without the cost and the older gate. A fault is caught when any test is red. A plant that nothing catches is a
// missing test. The module with no fault is built and read first, and it is green.
// usage: node plants5l.mjs [name ...]
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const K = '9k_law5.wat', W = '99_water5.wat', M = '00_memory.wat', T = '9l_table5l.wat', E = '98_table4.wat';
// one byte or one double of a generated table: f changes the bytes of the 32-byte line of the segment at `base`
const line = (base, o, f) => (s) => {
  const ls = s.split('\n'), i = ls.findIndex((l) => l.startsWith(`(data (i32.const ${base})`)) + 1 + (o >> 5);
  const b = Buffer.from(ls[i].match(/"(.*)"/)[1].replaceAll('\\', ''), 'hex');
  f(b, o & 31);
  ls[i] = `  "${[...b].map((x) => `\\${x.toString(16).padStart(2, '0')}`).join('')}"`;
  return ls.join('\n');
};
const PLANTS = [
  // the call's words
  ['field_without_length', K, '(f64.mul (f64.load offset=56 (local.get $rec)) (f64.mul (local.get $E) (local.get $L)))', '(f64.mul (f64.load offset=56 (local.get $rec)) (local.get $E))'],
  ['cut_in_the_records_unit', K, '(f64.store offset=24 (local.get $row) (f64.mul (f64.load offset=64 (local.get $rec)) (local.get $L)))', '(f64.store offset=24 (local.get $row) (f64.load offset=64 (local.get $rec)))'],
  ['wall_by_the_length', K, '(f64.mul (f64.load offset=0 (local.get $slot)) (local.get $E))', '(f64.mul (f64.load offset=0 (local.get $slot)) (local.get $L))'],
  ['rate_times_the_length', K, '(f64.div (f64.load offset=8 (local.get $slot)) (local.get $L))', '(f64.mul (f64.load offset=8 (local.get $slot)) (local.get $L))'],
  ['contact_pushes', K, '(f64.neg (f64.mul (f64.load offset=16 (local.get $slot)) (local.get $E)))', '(f64.mul (f64.load offset=16 (local.get $slot)) (local.get $E))'],
  ['band_left_out', K, '(f64.sub (f64.load offset=64 (local.get $rec)) (f64.load offset=72 (local.get $rec)))', '(f64.load offset=64 (local.get $rec))'],
  ['slot_1_on_slot_2s_row', K, '(i32.shl (i32.add (i32.const 4) (local.get $s)) (i32.const 6))', '(i32.shl (i32.add (i32.const 4) (select (i32.const 2) (local.get $s) (local.get $s))) (i32.const 6))'],
  ['walls_bit_one_low', K, '(i32.shr_u (local.get $on) (i32.add (i32.const 2) (local.get $s)))', '(i32.shr_u (local.get $on) (i32.add (i32.const 1) (local.get $s)))'],
  ['contacts_bit_one_high', K, '(i32.shr_u (local.get $on) (i32.add (i32.const 4) (local.get $s)))', '(i32.shr_u (local.get $on) (i32.add (i32.const 5) (local.get $s)))'],
  ['field_never_left_out', K, '(select (i32.const -1) (i32.const 7) (i32.and (local.get $on) (i32.const 1)))', '(i32.const -1)'],
  ['oxygens_charge_not_written', K, '  (f64.store offset=0 (global.get $SPECIES5) (f64.load offset=80 (local.get $rec)))', ''],
  ['hydrogens_charge_from_q0', K, '(f64.load offset=88 (local.get $rec))', '(f64.load offset=80 (local.get $rec))'],
  ['mass_of_the_next_site', K, '      (local.set $z (i32.load offset=8 (local.get $site)))\n      (local.set $a (i32.load offset=12 (local.get $site)))\n      (local.set $mass', '      (local.set $z (i32.load offset=16 (local.get $site)))\n      (local.set $a (i32.load offset=20 (local.get $site)))\n      (local.set $mass'],
  ['mass_from_the_declared_row', K, '(f64.convert_i32_s (call $c3_count (local.get $z) (local.get $a)))', '(f64.load offset=16 (call $l_nuc (local.get $z) (local.get $a)))'],
  ['arm_in_the_records_unit', K, '(local.set $doh (f64.mul (f64.load offset=120 (local.get $rec)) (local.get $L)))', '(local.set $doh (f64.load offset=120 (local.get $rec)))'],
  ['third_length_by_the_cosine', K, '(f64.mul (f64.mul (f64.const 2.0) (local.get $doh)) (f64.load offset=128 (local.get $rec)))', '(f64.mul (f64.mul (f64.const 2.0) (local.get $doh)) (f64.load offset=136 (local.get $rec)))'],
  ['step_not_written', K, '  (global.set $m_DT (f64.load offset=48 (local.get $rec)))\n', ''],
  ['mask_not_kept', K, '  (i32.store offset=4 (global.get $LW5) (local.get $off))', ''],
  // the refusals
  ['index_not_checked', K, '    (br_if $judged (i32.ge_u (local.get $k) (i32.load offset=0 (global.get $LBANK5))))', ''],
  ['live_scene_not_checked', K, '    (br_if $judged (i32.ne (i32.load offset=640 (global.get $HEAD0)) (i32.const 0)))', ''],
  ['records_hash_not_checked', K, '    (br_if $judged (i64.ne (call $m_fnv (local.get $rec) (i32.const 320)) (local.get $fnv)))', ''],
  ['mask_not_checked', K, '(i32.and (local.get $off) (i32.xor (i32.load offset=4 (local.get $rec)) (i32.const -1)))', '(i32.const 0)'],
  ['nucleus_not_checked', K, '(br_if $judged (i32.eqz (call $l_nuc (local.get $z) (local.get $a))))', ''],
  ['type_row_not_checked', K, '    (br_if $judged (call $l_row_bad))', ''],
  ['dimers_hash_not_checked', K, '    (br_if $judged (i64.ne (call $m_fnv (global.get $LNODE5) (i32.const 9424)) (local.get $fnv)))', ''],
  ['shift_not_checked', K, '        (i32.and\n          (i32.and\n            (f64.le (f64.abs (local.get $sx)) (f64.const 16.0))\n            (f64.le (f64.abs (local.get $sy)) (f64.const 16.0)))\n          (f64.le (f64.abs (local.get $sz)) (f64.const 16.0)))', '        (i32.const 1)'],
  ['box_not_checked', K, '(f64.ge (f64.const 64.0)', '(f64.ge (f64.const 1.0e300)'],
  ['refusal_not_counted', K, '  (i32.store offset=8 (global.get $LW5) (i32.add (i32.load offset=8 (global.get $LW5)) (i32.const 1)))', ''],
  // the pass
  ['slot_from_one_species', W, '(local.set $a (i32.add (i32.load offset=4 (local.get $srow)) (i32.load offset=8 (local.get $srow))))', '(local.set $a (i32.load offset=4 (local.get $srow)))'],
  ['two_lanes_past_the_seam', W, '(i32.eqz (select (local.get $srow1) (local.get $srow2) (i32.eqz (local.get $a))))', '(i32.const 1)'],
  ['switch_starts_at_its_end', W, '(f64.le (local.get $rs) (local.get $p4))', '(f64.le (local.get $rs) (local.get $p5))'],
  ['switch_over_no_width', W, '(f64.div (f64.sub (local.get $rs) (local.get $p4)) (local.get $w))', '(f64.sub (local.get $rs) (local.get $p4))'],
  ['ten_as_fifteen', W, '(f64.mul (f64.const 10.0) (local.get $x3))', '(f64.mul (f64.const 15.0) (local.get $x3))'],
  ['sixty_as_thirty', W, '(f64.mul (f64.const 60.0) (local.get $x3))', '(f64.mul (f64.const 30.0) (local.get $x3))'],
  ['slope_over_no_width', W, '(f64.mul (f64.mul (f64.const 30.0) (local.get $x3)) (local.get $x)))\n                                        (local.get $w))', '(f64.mul (f64.mul (f64.const 30.0) (local.get $x3)) (local.get $x)))\n                                        (f64.const 1.0))'],
  ['contact_at_the_walls_rate', W, '(local.set $xa (f64.mul (local.get $nb2) (local.get $rs)))', '(local.set $xa (f64.mul (local.get $nb1) (local.get $rs)))'],
  ['contacts_slope_by_the_walls_rate', W, '(f64.mul (local.get $nb2) (local.get $t2))', '(f64.mul (local.get $nb1) (local.get $t2))'],
  ['switchs_slope_left_out', W, '(f64.add (f64.mul (local.get $dsw) (local.get $uu))\n                                    (f64.mul (local.get $sw) (local.get $du)))', '(f64.mul (local.get $sw) (local.get $du))'],
  ['force_turned', W, '(f64.div (f64.neg (local.get $ds)) (local.get $rs))', '(f64.div (local.get $ds) (local.get $rs))'],
  ['energy_not_added', W, '(local.set $e (f64.add (local.get $e) (local.get $es)))', ''],
  ['energy_not_the_pairs', W, '(local.set $e (f64.add (local.get $e) (local.get $es)))', '(local.set $e (f64.add (local.get $e) (local.get $es)))\n                            (local.set $u (f64.sub (local.get $u) (local.get $es)))'],
  ['half_the_exponentials_rows', W, '(i64.and (local.get $xki) (i64.const 127)))\n                                  (i32.const 4))', '(i64.and (local.get $xki) (i64.const 63)))\n                                  (i32.const 4))'],
  // the rules
  ['rate_at_zero_taken', W, '  (if (i32.eqz (f64.gt (local.get $p1) (f64.const 0.0))) (then (return (i32.const 1))))\n', ''],
  ['switch_of_no_width_taken', W, '  (if (i32.eqz (f64.gt (local.get $p5) (local.get $p4))) (then (return (i32.const 1))))\n', ''],
  ['two_cuts_taken', W, '  (if (i32.eqz (f64.eq (local.get $p5) (f64.load offset=24 (call $m_term (i32.const 1)))))\n    (then (return (i32.const 1))))\n', ''],
  ['exponential_past_700_taken', W, '  (if (i32.eqz (f64.le (f64.mul (local.get $p1) (local.get $p5)) (f64.const 700.0))) (then (return (i32.const 1))))\n  (if (i32.eqz\n        (i32.or (f64.eq (local.get $p2) (f64.const 0.0))\n          (f64.le (f64.mul (local.get $p3) (local.get $p5)) (f64.const 700.0))))\n    (then (return (i32.const 1))))\n', ''],
  ['side_never_refused', W, '(func $m_side_bad (param $scene i32) (result i32)\n  (local $side f64) (local $ext f64)\n', '(func $m_side_bad (param $scene i32) (result i32)\n  (local $side f64) (local $ext f64)\n  (if (i32.const 1) (then (return (i32.const 0))))\n'],
  // the dimer
  ['velocities_left', W, '  (call $m_zero (global.get $V5) (global.get $SITE_BYTES))\n', ''],
  ['shift_on_the_first_molecule', K, '(f64.store offset=16 (local.get $p) (f64.mul (f64.load offset=16 (local.get $c)) (local.get $U)))', '(f64.store offset=16 (local.get $p) (f64.add (f64.mul (f64.load offset=16 (local.get $c)) (local.get $U)) (local.get $sz)))',
    '\n        (f64.add (f64.mul (f64.load offset=16 (local.get $c)) (local.get $U)) (local.get $sz))', '\n        (f64.mul (f64.load offset=16 (local.get $c)) (local.get $U))'],
  ['unit_left_out', K, '(local.set $U (f64.load offset=8 (global.get $LNODE5)))', '(local.set $U (f64.const 1.0))'],
  ['acceptor_from_the_donors_bytes', K, '  ;; one pass: the second molecule\'s site i, (c U) + s on each axis\n', '  (local.set $c (i32.sub (local.get $c) (i32.const 72)))\n'],
  ['no_pass', K, '  (drop (call $m_forces))\n', ''],
  // the files: 4.8347438199 bohr of dimer 30 to 4.8347438200; a reading of the fork that no script takes; two pages;
  // the lowest bit of row 1's T in S4's exponential
  ['one_decimal_of_a_centre', T, line('0x53F1000', 64 + (144 * 30) + (8 * 14), (b, o) => b.writeDoubleLE(Number((b.readDoubleLE(o) + 1e-10).toFixed(10)), o))],
  ['a_line_outside_the_five_edits', W, '(func $m_e_test (export "m_e_test") (result f64) (f64.load offset=848', '(func $m_e_test (export "m_e_test") (result f64) (f64.load offset=840'],
  ['one_page_more', M, '1344 1344)', '1345 1345)'],
  ['one_byte_of_the_exponential', E, (s) => {
    const i = s.indexOf('"', s.indexOf('0x1E34000')) + 1 + (3 * (64 + 16));
    return s.slice(0, i + 1) + (parseInt(s.slice(i + 1, i + 3), 16) ^ 1).toString(16).padStart(2, '0') + s.slice(i + 3);
  }],
];
const run = (cmd, args) => new Promise((done) => execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout: 120000 }, (err, out, e2) => done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 })));
async function plant([name, file, ...edits]) {
  const own = `plant5l_${name}`, dir = join(here, 'build', own); // its own name, so that builds side by side stage apart
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s5l'))) fs.copyFileSync(join(here, 'src_s5l', f), join(dir, f));
  if (file === E) fs.copyFileSync(join(here, 'src_s5', E), join(dir, E));
  if (file) {
    const was = fs.readFileSync(join(dir, file), 'utf8');
    let s = was;
    if (typeof edits[0] === 'function') s = edits[0](s);
    else for (let i = 0; i < edits.length; i += 2) {
      const n = s.split(edits[i]).length - 1;
      if (n !== 1) return { name, say: `NO EDIT ${name}: ${n} matches` };
      s = s.replace(edits[i], () => edits[i + 1]);
    }
    if (s === was) return { name, say: `NO EDIT ${name}: the text is as it was` };
    fs.writeFileSync(join(dir, file), s);
  }
  const wasm = join(dir, `${own}.wasm`), b = await run('bash', ['build_s5l.sh', wasm, dir]);
  if (b.code) return { name, say: `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}` };
  const g = await run(process.execPath, ['gate5l.mjs', wasm, '--no-cost', '--no-older', '--src', dir]);
  const red = [...g.out.matchAll(/^(L\d) [^:]*: FAIL/gm)].map((m) => m[1]), ended = /^S5l kernel gates: /m.test(g.out);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(join(here, 'build', `src_s5l_${own}`), { recursive: true, force: true });
  fs.rmSync(join(here, 'build', `${own}.wat`), { force: true });
  if (!ended) return { name, say: `NO GATE ${name}: ${(g.e2 || g.out).trim().split('\n').pop()}` };
  return { name, red, say: red.length ? `CAUGHT ${name}: red ${red.join(',')}` : `MISSED ${name}` };
}
const control = await plant(['control', null]);
if (!control.red || control.red.length) { console.log(`the module with no fault is not green: ${control.say}`); process.exit(1); }
const named = process.argv.slice(2), todo = PLANTS.filter((p) => !named.length || named.includes(p[0])), out = [], left = [...todo.keys()];
await Promise.all([0, 1, 2].map(async () => { while (left.length) { const i = left.shift(); out[i] = await plant(todo[i]); } }));
console.log(out.map((o) => o.say).join('\n'));
const caught = out.filter((o) => o.red?.length), sole = {};
for (const o of caught) if (o.red.length === 1) sole[o.red[0]] = (sole[o.red[0]] ?? 0) + 1;
console.log(`caught by one test alone: ${Object.entries(sole).map(([g, n]) => `${g} ${n}`).join(', ') || 'none'}`);
console.log(`S5l plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
