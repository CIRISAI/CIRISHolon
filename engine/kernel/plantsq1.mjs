// The planted faults of tier Q1 (briefs/CHARGE.md part 5). Each is one edit, matched once, in a copy of src_q1/; the
// module is built and gateq1.mjs is run on it without the cost. A plant is caught when any test is red, and where the
// brief's table names tests that are not G1, those have to be red. The unedited copy is built and run first, as the
// control: it is green. A plant that nothing catches is a missing test.
// usage: node plantsq1.mjs [--build-only] [name ...]
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const Q = 'q1_charge.wat', M = '00_memory.wat';
const i32 = (n) => `(i32.const ${n})`;
const FIELDS = `  (if (i32.lt_u (local.get $a) (i32.const 2)) (then
    (call $q_by_four)
    (i32.store offset=8 (global.get $HEADQ) (i32.add (i32.load offset=8 (global.get $HEADQ)) (i32.const 1)))))
  (call $q_sums (local.get $a) (local.get $n))
  (block $done
    (loop $fields
      (br_if $done (i32.ge_u (local.get $s) (i32.const 16)))
      (if (i32.load offset=128 (i32.add (global.get $HEADQ) (i32.shl (local.get $s) (i32.const 2)))) (then
`;
const THREE = ['(call $q_deposit (local.get $s) (local.get $a) (local.get $n))', '(call $q_move (local.get $s) (local.get $a) (local.get $n))', '(call $q_copy (local.get $s))'];
// the one call that forms the links' sums, and the loop over the fields that follows it, whole
const SUMS = '  (call $q_sums (local.get $a) (local.get $n))\n';
const inOrder = (l) => l.join('\n        ');
// axis 1's block from its first sum to its last store, as the fragment has it, and the same for the rule with -sigma_2:
// each pairing of a u with a d changes its sign, and so do both of the new d's
const fragment = fs.readFileSync(join(here, 'src_q1', Q), 'utf8');
const LOOP = fragment.slice(fragment.indexOf(SUMS) + SUMS.length, fragment.indexOf('  (call $q_form_emax)\n  (i32.store offset=20'));
const run1 = fragment.slice(fragment.indexOf('(func $q_run1 '), fragment.indexOf(';; $q_run2('));
const swap = (s, a, b) => { if (s.split(a).length !== 2) throw new Error(`axis 1's block: ${a}`); return s.replace(a, () => b); };
const minusSigma2 = [
  ['(i32.add (i32.load offset=0 (local.get $m)) (i32.load offset=12 (local.get $m)))', '(i32.sub (i32.load offset=0 (local.get $m)) (i32.load offset=12 (local.get $m)))'],
  ['(i32.sub (i32.load offset=4 (local.get $m)) (i32.load offset=8 (local.get $m)))', '(i32.add (i32.load offset=4 (local.get $m)) (i32.load offset=8 (local.get $m)))'],
  ['(i32.sub (i32.load offset=0 (local.get $p)) (i32.load offset=12 (local.get $p)))', '(i32.add (i32.load offset=0 (local.get $p)) (i32.load offset=12 (local.get $p)))'],
  ['(i32.add (i32.load offset=4 (local.get $p)) (i32.load offset=8 (local.get $p)))', '(i32.sub (i32.load offset=4 (local.get $p)) (i32.load offset=8 (local.get $p)))'],
  ['(i32.sub (local.get $qim) (local.get $pim))', '(i32.sub (local.get $pim) (local.get $qim))'],
  ['(i32.sub (local.get $pre) (local.get $qre))', '(i32.sub (local.get $qre) (local.get $pre))'],
].reduce((s, [a, b]) => swap(s, a, b), run1);

// name, the tests the table names, the file, the text, the text in its place
const PLANTS = [
  ['gauge_leaves_the_links', 'G4', Q, `(i32.sub (call $q_g (local.get $seed) (call $q_up (local.get $x) (local.get $b))) (call $q_g (local.get $seed) (local.get $x)))`, i32(0)],
  ['back_part_turned_forward', 'G4', Q, `(local.set $qb (i32.sub (i32.const 0) (local.get $q)))`, `(local.set $qb (local.get $q))`],
  ['kb_from_m', 'G4', Q, `(local.set $b0 (local.get $c))`, `(local.set $b0 (local.get $f0))`],
  ['kf_from_x', 'G4', Q, `(local.set $f0 (call $q_wrap (local.get $c) (i32.sub (i32.const 0) (local.get $n))))`, `(local.set $f0 (local.get $c))`],
  ['kf_without_the_second_link', 'G4,G6', Q, `(local.set $hf (i32.sub (i32.const 1) (local.get $n)))`, `(local.set $hf (i32.const 0))`],
  ['sums_a_sub_step_late', 'G4', Q, SUMS + LOOP, LOOP + SUMS],
  ['sums_formed_once', 'G4', Q, SUMS, `  (if (i32.eqz (i32.load offset=20 (global.get $HEADQ))) (then (call $q_sums (local.get $a) (local.get $n))))\n`],
  ['kb_from_the_site_above', 'G4', Q, `(local.set $b0 (local.get $c))`, `(local.set $b0 (call $q_wrap (local.get $c) (local.get $n)))`],
  ['kb_read_from_kf', 'G4', Q, `(i32.and (i32.load (local.get $b1)) (local.get $hb))) (i32.const 3)) (i32.const 2))))`,
    `(i32.and (i32.load (local.get $b1)) (local.get $hb))) (i32.const 3)) (i32.const 0))))`],
  ['charge_in_sixths', 'G4', Q, `(local.set $q (i32.load offset=64 (i32.add (global.get $HEADQ) (i32.shl (local.get $s) (i32.const 2)))))`,
    `(local.set $q (i32.shl (i32.load offset=64 (i32.add (global.get $HEADQ) (i32.shl (local.get $s) (i32.const 2)))) (i32.const 1)))`],
  ['no_deposit_on_axis_2', 'G2', Q, THREE[0], `(if (i32.ne (local.get $a) (i32.const 2)) (then ${THREE[0]}))`],
  ['no_factor_four', 'G2', Q, `    (call $q_by_four)\n`, ''],
  ['factor_four_once_a_field', 'G2', Q, FIELDS + '        ' + THREE[0],
    FIELDS.replace('    (call $q_by_four)\n', '') + '        (if (i32.lt_u (local.get $a) (i32.const 2)) (then (call $q_by_four)))\n        ' + THREE[0]],
  ['deposit_after_the_copy', 'G2', Q, inOrder(THREE), inOrder([THREE[1], THREE[2], THREE[0]])],
  ['no_factor_two_on_axis_1', 'G2', Q, `(i32.load offset=8 (local.get $r)))))
      (i64.store (local.get $e) (i64.sub (i64.load (local.get $e)) (i64.mul (local.get $q) (i64.shl
        (i64.sub (i64.add (i64.mul (local.get $a) (local.get $a)) (i64.mul (local.get $b) (local.get $b)))
                 (i64.add (i64.mul (local.get $c) (local.get $c)) (i64.mul (local.get $d) (local.get $d))))
        (i64.const 1)))))`, `(i32.load offset=8 (local.get $r)))))
      (i64.store (local.get $e) (i64.sub (i64.load (local.get $e)) (i64.mul (local.get $q) (i64.shl
        (i64.sub (i64.add (i64.mul (local.get $a) (local.get $a)) (i64.mul (local.get $b) (local.get $b)))
                 (i64.add (i64.mul (local.get $c) (local.get $c)) (i64.mul (local.get $d) (local.get $d))))
        (i64.const 0)))))`],
  ['string_with_the_other_sign', 'G2', Q, `(i64.extend_i32_s (local.get $k))))\n`, `(i64.extend_i32_s (i32.sub (i32.const 0) (local.get $k)))))\n`],
  ['string_does_not_go_round', 'G2', Q, `(local.set $site (call $q_up (local.get $site) (local.get $a)))`, `(local.set $site (i32.add (local.get $site) (call $q_stride (local.get $a))))`],
  ['axis_1_for_minus_sigma_2', 'G2,G3', Q, run1, minusSigma2],
  ['wrap_by_a_mask', 'G2,G3,G6', Q, `(local.set $t (i32.add (local.get $c) (local.get $d)))`,
    `(local.set $t (i32.and (i32.add (local.get $c) (local.get $d)) (i32.sub (local.get $l) (i32.const 1))))`],
  ['deposit_takes_a_loop', 'G3', Q, `  ;; one pass is one place j of the hop, 0 to n - 1`, `  (block $ld (loop $ln
    (br_if $ld (i32.ge_u (local.get $y) (i32.load offset=4 (global.get $HEADQ))))
    (local.set $e (i32.add (call $q_e_at (local.get $a)) (i32.shl (local.get $y) (i32.const 3))))
    (i64.store (local.get $e) (i64.sub (i64.load (local.get $e)) (i64.const 1)))
    (local.set $y (i32.add (local.get $y) (i32.const 1)))
    (br $ln)))
  ;; one pass is one place j of the hop, 0 to n - 1`],
  ['even_leaves_the_seam', 'G6', Q, `(i32.store (i32.add (call $q_k_at (local.get $a)) (i32.shl (local.get $x) (i32.const 2))) (local.get $k))`,
    `(if (i32.ne (call $q_co (local.get $x) (local.get $a)) (i32.sub (i32.load offset=0 (global.get $HEADQ)) (i32.const 1))) (then
        (i32.store (i32.add (call $q_k_at (local.get $a)) (i32.shl (local.get $x) (i32.const 2))) (local.get $k))))`],
  ['link_on_the_next_axis', 'G1', Q, `(i32.store (i32.add (call $q_k_at (local.get $a)) (i32.shl (local.get $site) (i32.const 2))) (local.get $k))`,
    `(i32.store (i32.add (call $q_k_at (i32.rem_u (i32.add (local.get $a) (i32.const 1)) (i32.const 3))) (i32.shl (local.get $site) (i32.const 2))) (local.get $k))`],
  ['string_stride_of_axis_1', 'G2', Q, `(local.set $site (call $q_up (local.get $site) (local.get $a)))`,
    `(local.set $site (call $q_up (local.get $site) (select (i32.const 1) (local.get $a) (i32.eq (local.get $a) (i32.const 2)))))`],
  ['string_by_its_size', 'G2', Q, `(i64.extend_i32_s (local.get $k))))\n`,
    `(i64.extend_i32_s (select (i32.sub (i32.const 0) (local.get $k)) (local.get $k) (i32.lt_s (local.get $k) (i32.const 0))))))\n`],
  ['component_and_two', 'G1', Q, `(i32.shl (local.get $c) (i32.const 2))))\n`, `(i32.shl (i32.and (local.get $c) (i32.const 2)) (i32.const 2))))\n`],
  ['count_ends_at_the_first', 'G2', Q, `(local.set $open (i32.add (local.get $open) (i64.ne (local.get $g) (i64.const 0))))`,
    `(local.set $open (i32.add (local.get $open) (i64.ne (local.get $g) (i64.const 0)))) (br_if $done (local.get $open))`],
  ['reset_takes_any_side', 'G7', Q, `(if (call $q_out (local.get $l) (i32.const 6) (i32.const 32)) (then (return (call $q_end (i32.const 3)))))`, ''],
  ['no_refusal_1', 'G7,G8', Q, `(if (i32.load offset=12 (global.get $HEADQ)) (then (return (i32.const 1))))`, ''],
  ['no_refusal_2', 'G7', Q, `(if (i32.gt_u (local.get $v) (i32.const 28)) (then (return (i32.const 2))))`, ''],
  ['no_refusal_4', 'G7', Q, `(then (return (call $q_end (i32.const 4)))))`, `(then))`],
  ['no_refusal_6', 'G7', Q, `(i32.or (i32.gt_u (i32.load offset=20 (global.get $HEADQ)) (i32.const 0)) (i32.ne (local.get $held) (i32.const 0)))`, i32(0)],
  ['odd_side_left_out', 'G7', Q, `(i32.or (i32.and (local.get $l) (i32.const 1))`, `(i32.or (i32.const 0)`],
  ['no_refusal_5_stepping', 'G7', Q, `  (if (i64.gt_s (local.get $lay) (i64.shr_u (i64.const 0x7fffffffffffffff) (local.get $two))) (then (return (i32.const 5))))\n`,
    `  (if (i32.const 1) (then (return (i32.const 0))))\n`],
  ['no_refusal_5_string', 'G7', Q, `(i64.const 127))\n    (then (return (call $q_end (i32.const 5)))))`, `(i64.const 127))\n    (then))`],
  ['beat_halves_as_a_frame', 'G7', Q, `(call $q_look (i32.const 10) (i32.const 5))`, `(call $q_look (i32.const 4) (i32.const 5))`],
  ['beat_lays_as_a_frame', 'G7', Q, `(call $q_look (i32.const 10) (i32.const 5))`, `(call $q_look (i32.const 10) (i32.const 2))`],
  ['emax_not_formed', 'G2', Q, `  (call $q_form_emax)\n  (i32.store offset=20`, `  (i32.store offset=20`],
  ['flux_a_half_cell', 'G1', Q, `(i32.shr_u (call $q_co (local.get $x) (local.get $a)) (i32.const 1))`, `(call $q_co (local.get $x) (local.get $a))`],
  ['ledger_digest_of_one_axis', 'G1', Q, `(call $q_fnv (call $q_fnv (call $q_fnv (global.get $Q_FNV0)
    (call $q_e_at (i32.const 0)) (local.get $n))
    (call $q_e_at (i32.const 1)) (local.get $n))
    (call $q_e_at (i32.const 2)) (local.get $n))`, `(call $q_fnv (global.get $Q_FNV0) (call $q_e_at (i32.const 0)) (local.get $n))`],
  ['one_float_instruction', 'G9', Q, `(func $q_gauss (export "q_gauss") (result i32)\n`, `(func $q_gauss (export "q_gauss") (result i32)\n  (if (i32.const 0) (then (drop (f64.const 0))))\n`],
  ['one_page_more', 'G9', M, `635 635)`, `635 636)`],
];
const run = (cmd, args) => new Promise((done) => execFile(cmd, args, { encoding: 'utf8', cwd: here, maxBuffer: 1 << 26 }, (err, out, e2) => done({ code: err ? err.code : 0, out, e2 })));
const args = process.argv.slice(2), only = args.includes('--build-only'), named = args.filter((a) => !a.startsWith('--'));
async function plant([name, tests, file, from, to]) {
  const dir = join(here, 'build', `plantq1_${name}`), wasm = join(dir, `plantq1_${name}.wasm`); // its own name, so that builds side by side stage apart
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_q1'))) fs.copyFileSync(join(here, 'src_q1', f), join(dir, f));
  if (file) {
    const s = fs.readFileSync(join(dir, file), 'utf8');
    if (s.split(from).length !== 2) return `NO EDIT ${name}: ${s.split(from).length - 1} matches`;
    fs.writeFileSync(join(dir, file), s.replace(from, () => to));
  }
  const b = await run('bash', ['build_q1.sh', wasm, dir]);
  const g = b.code || only ? null : await run(process.execPath, ['gateq1.mjs', wasm, '--no-cost']);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(join(here, 'build', `src_q1_plantq1_${name}`), { recursive: true, force: true });
  fs.rmSync(join(here, 'build', `plantq1_${name}.wat`), { force: true });
  if (b.code) return `NO BUILD ${name}: ${b.e2.trim().split('\n').slice(-3).join(' / ')}`;
  if (only) return `BUILT ${name}`;
  if (!/^Q1 kernel gates: \d\/9 /m.test(g.out)) return `NO VERDICT ${name}: ${g.e2.trim().split('\n').slice(0, 5).join(' / ')}`;
  const red = [...g.out.matchAll(/^(G\d) [^:]*: FAIL/gm)].map((m) => m[1]);
  if (!file) return red.length ? `RED ${name}: red ${red.join(',')}` : `GREEN ${name}: 9 of 9`;
  if (!red.length) return `MISSED ${name}`;
  const off = tests.split(',').filter((t) => !red.includes(t));
  // the table says of the closed loop that G2 does not see it. G2's sums do not: no site is open, and its red is its
  // other clause, that `free` and the other sets that cancel end with no field on any link
  if (name === 'deposit_takes_a_loop' && !/^G2 [^:]*: FAIL \(\S+ ends with field on \d+ links\)$/m.test(g.out)) off.push('no open site in G2');
  return off.length ? `CAUGHT BY OTHERS ${name}: red ${red.join(',')}; the table names ${tests}` : `CAUGHT ${name}: red ${red.join(',')} (the table: ${tests})`;
}
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const control = await plant(['control', '', null]);
const out = [];
for (let i = 0; i < todo.length; i += 3) out.push(...await Promise.all(todo.slice(i, i + 3).map(plant)));
console.log([control, ...out].join('\n'));
const good = out.filter((l) => l.startsWith(only ? 'BUILT' : 'CAUGHT ')).length, asNamed = out.filter((l) => /^CAUGHT \w+:/.test(l)).length;
console.log(only ? `Q1 plants: ${good}/${todo.length} built` : `Q1 plants: ${good}/${todo.length}, ${asNamed} by the tests the brief's table names`);
process.exit(good === todo.length && (only || asNamed === todo.length) && /^(GREEN|BUILT)/.test(control) ? 0 : 1);
