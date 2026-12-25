// The planted faults of the electrons' solve (briefs/EXACT.md, part 5). Each edit is one match in a copy of src_s4e/;
// the module is built and gate4e.mjs is run on it without its cost. A plant that nothing catches is a missing test.
// usage: node plants4e.mjs [name ...]
//        node plants4e.mjs 1/3       every third plant from the first, to run the parts side by side
//        node plants4e.mjs --list    what each plant changes, and which have no edit
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const E = '97e_exact4.wat', T = '98e_table4e.wat', M = '00_memory.wat';
// the lowest bit of oxygen's first exponent, 48 bytes an element of the table; a page more at both ends of the memory
const bit = (s) => {
  const i = s.indexOf('"') + 1 + 3 * (48 * 7), byte = parseInt(s.slice(i + 1, i + 3), 16) ^ 1;
  return s.slice(0, i + 1) + byte.toString(16).padStart(2, '0') + s.slice(i + 3);
};
const page = (s) => s.replace(/(\(memory \(export "memory"\)) (\d+) (\d+)\)/,
  (_, head, least, most) => `${head} ${+least + 1} ${+most + 1})`);
// name; the fragment; the fault; its edit: the one match and what takes its place, or a function of the whole text
const PLANTS = [
  ['boys_knot_one_off', E, 'the row of the Boys table after the nearest one is read',
    `(global.get $BOYS4E))
  (local.set $near`,
    `(i32.add (global.get $BOYS4E) (i32.const 96)))
  (local.set $near`],
  ['taylor_term_left_out', E, 'the seventh term of the series from the knot is left out',
    '(f64x2.mul (local.get $d) (local.get $k6))', '(v128.const i64x2 0 0)'],
  ['far_from_20', E, 'the formula for T of 36 and over is taken from 20 on',
    '(global $e_FAR   f64 (f64.const 36.0))', '(global $e_FAR   f64 (f64.const 20.0))'],
  ['pair_factor_dropped', E, 'e^(-ab|AB|^2/p) of a pair of Gaussians is 1',
    '(call $e_exp (f64.neg (f64.mul (f64.mul (local.get $ea) (local.get $ub)) (local.get $r2))))', '(f64.const 1.0)'],
  ['one_over_p', E, '1/(2p) of a pair of Gaussians is 1/p',
    '(local.set $h (f64.mul (f64.const 0.5) (local.get $ip)))', '(local.set $h (local.get $ip))'],
  ['odd_signs_dropped', E, 'the first pair\'s odd orders keep their sign in the repulsion',
    '(f64.load offset=552 (i32.add (global.get $TAB4E) (i32.shl (local.get $k) (i32.const 3))))', '(f64.const 1.0)'],
  ['member_wrong_power', E, 'one of the 35 Hermite integrals takes y where it owes x',
    'offset=208 (local.get $r) (f64x2.mul (local.get $y) (local.get $bx))',
    'offset=208 (local.get $r) (f64x2.mul (local.get $y) (local.get $by))'],
  ['root_p_q_dropped', E, '1/sqrt(p + q) of the repulsion is 1',
    '(f64x2.mul (local.get $t) (f64x2.sqrt (local.get $s)))', '(local.get $t)'],
  ['pair_counted_once', E, 'on one shell (a, b) and (b, a) count once',
    '(if (i32.and (local.get $same) (i32.ne (local.get $i) (local.get $j)))', '(if (i32.const 0)'],
  ['kinetic_sign', E, 'the kinetic energy\'s first term is taken away',
    '(f64.add (f64.load offset=128 (local.get $f))\n', '(f64.sub (f64.load offset=128 (local.get $f))\n'],
  ['moment_about_centre', E, 'the moment of z is about the first function\'s centre, not the origin',
    '(f64.mul (local.get $e) (local.get $cz))', '(f64.mul (local.get $e) (local.get $paz))'],
  ['attraction_by_a', E, 'a nucleus attracts by its nucleons, not its charge',
    '(f64.convert_i32_u (i32.load offset=24 (local.get $nuc)))',
    `(f64.convert_i32_u (i32.shl (i32.load offset=24 (local.get $nuc))
      (i32.gt_u (i32.load offset=24 (local.get $nuc)) (i32.const 1))))`],
  ['electrons_from_a', E, 'a nucleus brings an electron a nucleon',
    '(i32.shl (i32.div_s (local.get $q) (i32.sub (i32.const 0) (call $c_q6 (i32.const 0)))) (i32.const 8))',
    '(i32.shl (local.get $a) (i32.const 8))'],
  ['repulsion_left_out', E, 'the energy is read without the nuclei\'s repulsion',
    '(f64.add (f64.load offset=256 (global.get $H4E)) (f64.load offset=40 (global.get $H4E)))',
    '(f64.load offset=256 (global.get $H4E))'],
  ['overlap_not_used', E, 'the orbitals start without the overlap\'s factor',
    '(local.set $x (v128.load64_splat (i32.add (local.get $li) (local.get $k))))',
    '(local.set $x (v128.const i64x2 0 0))'],
  ['two_sweeps', E, 'the mean field takes two sweeps, not three',
    '(br_if $sweep (i32.lt_u (local.tee $sweep (i32.add (local.get $sweep) (i32.const 1))) (i32.const 3)))',
    '(br_if $sweep (i32.lt_u (local.tee $sweep (i32.add (local.get $sweep) (i32.const 1))) (i32.const 2)))'],
  ['orbital_sign_left', E, 'an orbital\'s largest member keeps its sign',
    '(if (f64.lt (f64.load (local.get $best)) (f64.const 0.0))', '(if (i32.const 0)'],
  ['move_sign_one_place', E, 'the count between two orbitals takes one of the two in',
    '(i32.shl (i32.const 2) (local.get $q))', '(i32.shl (i32.const 1) (local.get $q))'],
  ['first_moves_no_field', E, 'the first spin\'s moves miss the field of the second spin\'s electrons',
    `(local.set $ks (i32.shl (i32.load offset=212 (global.get $H4E)) (i32.const 3)))
  (local.set $nb`,
    `(local.set $ks (i32.const 0))
  (local.set $nb`],
  ['h_without_half', E, 'h\' takes the whole of the exchange sum, not half',
    '(f64.mul (f64.const 0.5) (local.get $x))', '(local.get $x)'],
  ['two_moves_without_half', E, 'two moves of one spin count twice',
    '(local.set $x (f64.mul (f64.const 0.5) (f64.load (i32.add (local.get $o) (local.get $k)))))',
    '(local.set $x (f64.load (i32.add (local.get $o) (local.get $k))))'],
  ['second_spin_alone_left_out', E, 'the pass misses the second spin\'s own matrix',
    `(loop $second
            (local.set $c (v128.load64_splat (local.get $k)))`,
    `(loop $second
            (local.set $c (v128.const i64x2 0 0))`],
  ['both_spins_left_out', E, 'the pass misses the two spins\' moves against each other',
    '(if (i32.eqz (i32.mul (local.get $nl) (i32.load offset=228 (global.get $H4E)))) (then (return)))',
    '(if (i32.const 1) (then (return)))'],
  ['pq_rs_as_pr_qs', E, 'one read of (pr|rq) takes (pq|rr)',
    `(i32.mul (i32.load (i32.add (local.get $tp) (local.get $r))) (local.get $sp)))
                (i32.shl (i32.load (i32.add (local.get $tq) (local.get $r))) (i32.const 3))`,
    `(i32.mul (i32.load (i32.add (local.get $tp) (local.get $q))) (local.get $sp)))
                (i32.shl (i32.load (i32.add (global.get $TRI4E) (i32.mul (local.get $r) (i32.const 17))))
                  (i32.const 3))`],
  ['start_without_pattern', E, 'the start is one determinant and nothing else',
    '(f64.mul (f64.const 0x1.0624dd2f1a9fcp-10)', '(f64.mul (f64.const 0.0)'],
  ['part_along_state_left', E, 'the new direction keeps its part along the state',
    '(local.set $eps (f64.div (f64.load offset=8 (global.get $LINE4E)) (f64.load offset=16 (global.get $LINE4E))))',
    '(local.set $eps (f64.const 0.0))'],
  ['stop_at_2_20', E, 'the residual stops at 2^-20, not 2^-36',
    '(if (f64.lt (local.get $s) (f64.const 0x1p-72))', '(if (f64.lt (local.get $s) (f64.const 0x1p-40))'],
  ['last_step_not_kept', E, 'the last step is dropped before the next',
    '(f64.mul (local.get $q) (local.get $y1)) (f64.mul (local.get $q) (local.get $y2)) (local.get $s))',
    '(f64.const 0.0) (f64.const 0.0) (f64.const 0.0))'],
  ['density_of_one_spin', E, 'the density misses the second spin\'s electrons where they stand',
    '(f64.load (i32.add (global.get $LEVEL4E) (i32.shl (local.get $j) (i32.const 3))))', '(f64.const 0.0)'],
  ['dipole_without_nuclei', E, 'the dipole misses the nuclei',
    '(f64.convert_i32_s (i32.load offset=24 (local.get $o)))', '(f64.const 0.0)'],
  ['charge_without_two', E, 'the charge is the dipole over z, not over 2z',
    '(f64.add (local.get $z) (local.get $z))))  ;; charge', '(local.get $z)))  ;; charge'],
  ['cross_term_left_out', E, 'Newton\'s step takes the cross curvature as 0',
    '(f64.const 0x1p-15)', '(f64.const inf)'],
  ['second_order_slope', E, 'the slope in x is taken from one pair of points',
    `(f64.mul (f64.const 8.0) (f64.sub (f64.load offset=0 (local.get $o)) (f64.load offset=8 (local.get $o))))
          (f64.sub (f64.load offset=16 (local.get $o)) (f64.load offset=24 (local.get $o))))`,
    `(f64.mul (f64.const 6.0) (f64.sub (f64.load offset=0 (local.get $o)) (f64.load offset=8 (local.get $o))))
          (f64.const 0.0))`],
  ['second_lane_not_taken', E, 'a sum in two lanes gives its first lane alone',
    '\n  (f64.add (f64x2.extract_lane 0 (local.get $s)) (f64x2.extract_lane 1 (local.get $s))))',
    '\n  (f64x2.extract_lane 0 (local.get $s)))'],
  ['refusal_not_counted', E, 'a refused call adds nothing to the count',
    '(i32.store offset=24 (global.get $H4E) (i32.add (i32.load offset=24 (global.get $H4E)) (i32.const 1)))',
    '(i32.store offset=24 (global.get $H4E) (i32.load offset=24 (global.get $H4E)))'],
  ['code_not_stored', E, 'a refused call leaves the last code',
    '(i32.store offset=28 (global.get $H4E) (local.get $code))',
    '(i32.store offset=28 (global.get $H4E) (i32.load offset=28 (global.get $H4E)))'],
  ['refused_solve_writes', E, 'a solve refused with code 8 writes its energy',
    '(if (i32.eqz (local.get $passes)) (then (return',
    `(if (i32.eqz (local.get $passes)) (then
      (f64.store offset=32 (global.get $H4E) (f64.load offset=256 (global.get $H4E))) (return`],
  ['basis_one_bit', T, 'the lowest bit of oxygen\'s first exponent is turned', bit],
  ['one_page_more', M, 'the memory has one page more', page],
];
const run = (cmd, args, timeout = 0) => new Promise((done) => {
  const told = (err, out, err2) => done({ code: err ? err.code ?? 'time' : 0, out, err: err2 });
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout }, told);
});
async function plant([name, file, , from, to]) {
  if (from === undefined) return `NO EDIT ${name}: none is given`;
  // a build stages its fragments by its output's name, so each plant has a name of its own. The copies stay in build/
  // from run to run: a copy takes the place of the last one, and nothing is removed
  const id = `plant4e_${name}`, dir = join(here, 'build', id), wasm = join(dir, `${id}.wasm`);
  fs.cpSync(join(here, 'src_s4e'), dir, { recursive: true });
  const was = fs.readFileSync(join(dir, file), 'utf8'), whole = typeof from === 'function';
  const n = whole ? 1 : was.split(from).length - 1, now = whole ? from(was) : was.replace(from, () => to);
  let line = n !== 1 || now === was ? `NO EDIT ${name}: ${n} matches` : '';
  if (!line) {
    fs.writeFileSync(join(dir, file), now);
    const b = await run('bash', ['build_s4e.sh', wasm, dir]);
    if (b.code) line = `NO BUILD ${name}: ${b.err.trim().split('\n').pop()}`;
  }
  if (!line) {
    const g = await run(process.execPath, ['gate4e.mjs', wasm, '--no-cost'], 180000);
    const red = [...g.out.matchAll(/^(X\d) [^:]*: FAIL/gm)].map((m) => m[1]);
    const ended = g.out.includes('S4e kernel gates');
    if (red.length) line = `CAUGHT ${name}: red ${red.join(',')}`;
    else if (ended) line = `MISSED ${name}`;
    else line = `CAUGHT ${name}: the gate does not ${g.code === 'time' ? 'end in three minutes' : 'start'}`;
  }
  return line;
}
const named = process.argv.slice(2), part = named[0]?.match(/^(\d+)\/(\d+)$/);
if (named[0] === '--list') {
  const row = ([name, file, what, from]) => `${name.padEnd(28)}${file.padEnd(18)}${what}${from ? '' : ' (no edit)'}`;
  console.log(PLANTS.map(row).join('\n'));
  process.exit(0);
}
const todo = PLANTS.filter((p, i) => (part ? i % +part[2] === +part[1] - 1 : !named.length || named.includes(p[0])));
const out = [];
for (let i = 0; i < todo.length; i += 3) out.push(...await Promise.all(todo.slice(i, i + 3).map(plant)));
console.log(out.join('\n'));
const caught = out.filter((l) => l.startsWith('CAUGHT')).length;
console.log(`S4e plants: ${caught}/${todo.length}`);
process.exit(caught === todo.length ? 0 : 1);
