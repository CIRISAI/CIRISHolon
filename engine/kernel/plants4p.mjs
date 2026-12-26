// The planted faults of the pair of molecules (briefs/PAIR.md, part 5). Each edit is one match in a copy of src_s4p/;
// the module is built and gate4p.mjs is run on it with --small: without the map, the cost and P1's two waters. The
// text without a fault goes first, and a test that is red on it catches nothing. A plant that nothing catches is a
// missing test.
// usage: node plants4p.mjs [name ...]
//        node plants4p.mjs 1/3       every third plant from the first, to run the parts side by side
//        node plants4p.mjs --list    what each plant changes, and which have no edit
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const P = '97p_pair4.wat', M = '00_memory.wat';
// a page more at both ends of the memory; one fault in two places of the text
const page = (s) => s.replace(/(\(memory \(export "memory"\)) (\d+) (\d+)\)/,
  (_, head, least, most) => `${head} ${+least + 1} ${+most + 1})`);
const both = (...edits) => (s) => {
  const one = edits.every(([from]) => s.split(from).length === 2);
  return one ? edits.reduce((t, [from, to]) => t.replace(from, () => to), s) : s;
};
// name; the fragment; the fault; its edit: the one match and what takes its place, or a function of the whole text
const PLANTS = [
  ['shear_sign', P, 'the shears have no sign on the way forth',
    `(call $p_sign (call $e_odd (local.get $m) (local.get $q) (local.get $p)))))
                (local.set $e (i32.add (local.get $e) (i32.const 16)))))`,
    `(f64.const 1.0)))
                (local.set $e (i32.add (local.get $e) (i32.const 16)))))`],
  ['shear_left_out', P, 'the shears to the first orbital are left out on the way forth',
    '(local.set $x (i32.and (local.get $m) (i32.sub (local.get $bq) (i32.const 1))))',
    '(local.set $x (i32.and (local.get $m) (i32.sub (local.get $bq) (i32.const 2))))'],
  ['shears_forward_on_return', P, 'the way back takes the second molecule\'s orbitals in the forward order',
    both([`(local.set $q (i32.sub (local.get $q) (i32.const 1)))
    (local.set $l`, `(local.set $q
      (select (local.get $na) (i32.add (local.get $q) (i32.const 1)) (i32.eq (local.get $q) (local.get $n))))
    (local.set $l`],
      ['(br_if $orbital (i32.gt_u (local.get $q) (local.get $na)))',
        '(br_if $orbital (i32.lt_u (i32.add (local.get $q) (i32.const 1)) (local.get $n)))'])],
  ['scaling_left_out', P, 'the second molecule\'s first orbital is not scaled on the way forth',
    `(f64.store offset=8 (local.get $o) (local.get $v))
          (local.set $o`,
    `(f64.store offset=8 (local.get $o)
            (select (f64.const 1.0) (local.get $v) (i32.eq (local.get $q) (local.get $na))))
          (local.set $o`],
  ['triangle_transposed', P, 'the way forth reads the triangle by its columns',
    `(f64.load (i32.add (local.get $l) (i32.shl (local.get $p) (i32.const 3))))
                    (call $p_sign (call $e_odd (local.get $m) (local.get $q) (local.get $p)))))
                (local.set $e (i32.add (local.get $e) (i32.const 16)))))`,
    `(f64.load
                      (i32.add
                        (i32.add (global.get $LOW4P)
                          (i32.mul (i32.sub (local.get $p) (local.get $na)) (local.get $st)))
                        (i32.shl (local.get $q) (i32.const 3))))
                    (call $p_sign (call $e_odd (local.get $m) (local.get $q) (local.get $p)))))
                (local.set $e (i32.add (local.get $e) (i32.const 16)))))`],
  ['metric_identity', P, 'the members\' metric is the identity',
    '(call $p_onto (global.get $TC4P) (f64.const 0.5) (local.get $mv))',
    '(call $e_copy (local.get $mv) (local.get $v) (call $p_row (i32.load offset=168 (global.get $H4P))))'],
  ['second_not_orthogonal', P, 'the second molecule\'s orbitals keep their overlap with those before them',
    '(local.set $x (v128.load64_splat (i32.add (local.get $lq) (local.get $p))))',
    '(local.set $x (v128.const i64x2 0 0))'],
  ['place_sign', P, 'two places side by side of a string of one more have one sign where its rows are gathered',
    '(f64x2.replace_lane 1 (f64x2.splat (local.get $f)) (f64.neg (local.get $f)))', '(f64x2.splat (local.get $f))'],
  ['pass_debt_left_out', P, 'the one-electron numbers miss what the pass owes',
    '(f64.add (f64.load (i32.add (global.get $OVER4E) (i32.shl (local.get $a) (i32.const 3)))) (local.get $s))',
    '(f64.load (i32.add (global.get $OVER4E) (i32.shl (local.get $a) (i32.const 3))))'],
  ['half_sum_left', P, 'half of the sum of sums stays on the diagonal',
    '(f64.sub (local.get $d) (f64.mul (f64.const 0.5) (f64.load offset=208 (global.get $H4P))))',
    '(local.get $d)'],
  ['self_counted_whole', P, 'a string of one more against itself counts whole',
    '(select (f64.const 0.5) (f64.const 1.0) (i32.eq (local.get $a) (local.get $b)))', '(f64.const 1.0)'],
  ['self_left_out', P, 'a string of one more against itself counts nothing',
    '(select (f64.const 0.5) (f64.const 1.0) (i32.eq (local.get $a) (local.get $b)))',
    '(select (f64.const 0.0) (f64.const 1.0) (i32.eq (local.get $a) (local.get $b)))'],
  ['pair_to_one_row', P, 'the pair r < s gives to one of its rows alone',
    `(local.set $x (v128.load64_splat (local.get $k)))
              (local.set $r0`,
    `(local.set $x (v128.const i64x2 0 0))
              (local.set $r0`],
  ['rest_not_left_out', P, 'with no crossing a row keeps its entries past the first two parts of the strings',
    `(i32.store (i32.add (global.get $CUT4P) (i32.shl (local.get $j) (i32.const 2)))
            (i32.load (i32.add (global.get $ROOM4P) (i32.shl (local.get $j) (i32.const 2)))))`,
    `(i32.store (i32.add (global.get $CUT4P) (i32.shl (local.get $j) (i32.const 2)))
            (i32.mul (i32.add (local.get $j) (i32.const 1)) (local.get $ne)))`],
  ['root_two_left_out', P, 'the product is packed without its root of 2',
    '(then (local.set $v (f64.mul (global.get $p_R2) (local.get $v)))))', '(then (nop)))'],
  ['one_side_laid', P, 'a state is laid on one side of its table alone',
    '(call $p_mirror (local.get $t) (local.get $m))', '(nop)'],
  ['one_spin_one_side', P, 'the one-spin part goes to one side of its table alone',
    '(br_if $columns (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 12))) (local.get $m))))',
    `(br_if $columns (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 12))) (local.get $m))))
  (local.set $i (i32.const 0))
  (loop $side
    (call $p_blank (global.get $TX4P) (i32.const 0) (local.get $i) (local.get $i) (i32.const 1))
    (br_if $side (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $m))))`],
  ['exchange_sign', P, 'the exchange with the electrons that stay is added in the one-spin matrix',
    `(f64.sub
                  (call $p_two (local.get $pq) (call $e_tri (local.get $r) (local.get $r)))`,
    `(f64.add
                  (call $p_two (local.get $pq) (call $e_tri (local.get $r) (local.get $r)))`],
  ['nuclei_between_left_out', P, 'the nuclei of the two do not repel each other',
    `(loop $before
      (local.set $dx (f64.sub (f64.load offset=0 (local.get $i)) (f64.load offset=0 (local.get $j))))`,
    `(loop $before
      (local.set $dx
        (select (f64.const inf) (f64.sub (f64.load offset=0 (local.get $i)) (f64.load offset=0 (local.get $j)))
          (i32.ne
            (i32.lt_u (local.get $i)
              (i32.add (global.get $NUC4E) (i32.shl (i32.load offset=0 (global.get $SIDE4P)) (i32.const 5))))
            (i32.lt_u (local.get $j)
              (i32.add (global.get $NUC4E) (i32.shl (i32.load offset=0 (global.get $SIDE4P)) (i32.const 5)))))))`],
  ['field_of_three_terms', P, 'E_es misses the first cloud in the field of the second\'s nuclei',
    '(f64.add (f64.add (local.get $s1) (local.get $s0)) (f64.add (local.get $s2) (local.get $s3)))',
    '(f64.add (local.get $s0) (f64.add (local.get $s2) (local.get $s3)))'],
  ['wall_without_field', P, 'the wall\'s step keeps E_es in it',
    `(f64.sub
      (f64.sub (f64.sub (local.get $e0) (local.get $ea)) (local.get $eb))
      (local.get $clouds))`,
    '(f64.sub (f64.sub (local.get $e0) (local.get $ea)) (local.get $eb))'],
  ['exact_from_product', P, 'the lowest state of all begins at the product',
    '(call $p_across (global.get $STAY4P))', '(call $p_across (global.get $PROD4P))'],
  ['stop_at_2_10', P, 'the residual stops at 2^-10, not 2^-18',
    '(f64.lt (local.get $s) (f64.const 0x1p-36))', '(f64.lt (local.get $s) (f64.const 0x1p-20))'],
  ['last_step_not_kept', P, 'the last step is dropped before the next',
    `(f64.mul (local.get $q) (local.get $y1)) (f64.mul (local.get $q) (local.get $y2)) (local.get $s)
      (local.get $n))`,
    `(f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
      (local.get $n))`],
  ['second_lane_not_taken', P, 'the sum of w and H w misses its second lane',
    '(f64x2.mul (v128.load (i32.add (global.get $W4P) (local.get $o))) (local.get $h))',
    '(f64x2.mul (v128.load64_zero (i32.add (global.get $W4P) (local.get $o))) (local.get $h))'],
  ['mirror_not_asked', P, 'a molecule whose state is not symmetric is taken',
    '(then (return (i32.const 10)))', '(then (nop))'],
  ['refusal_not_counted', P, 'a refused call adds nothing to the count',
    '(i32.store offset=20 (global.get $H4P) (i32.add (i32.load offset=20 (global.get $H4P)) (i32.const 1)))',
    '(i32.store offset=20 (global.get $H4P) (i32.load offset=20 (global.get $H4P)))'],
  ['refused_solve_writes', P, 'a solve whose passes run out writes the product\'s energy',
    '(then (return (call $p_refuse (i32.const 8) (i32.const 0))))',
    `(then
      (f64.store offset=56 (global.get $H4P) (f64.load offset=208 (global.get $H4P)))
      (return (call $p_refuse (i32.const 8) (i32.const 0))))`],
  ['one_page_more', M, 'the memory has one page more', page],
];
const run = (cmd, args, timeout = 0) => new Promise((done) => {
  const told = (err, out, err2) => done({ code: err ? err.code ?? 'time' : 0, out, err: err2 });
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout }, told);
});
const text = (file) => fs.readFileSync(join(here, 'src_s4p', file), 'utf8');
// a copy of the text with one fragment changed, built and gated: the build's last word if it fails, else the red
// tests. A build stages its fragments by its output's name, so each copy has a name of its own. The copies stay in
// build/ from run to run: a copy takes the place of the last one, and nothing is removed.
async function gated(name, file, changed) {
  const id = `plant4p_${name}`, dir = join(here, 'build', id), wasm = join(dir, `${id}.wasm`);
  fs.cpSync(join(here, 'src_s4p'), dir, { recursive: true });
  fs.writeFileSync(join(dir, file), changed);
  const b = await run('bash', ['build_s4p.sh', wasm, dir]);
  if (b.code) return { failed: b.err.trim().split('\n').pop(), red: [] };
  const g = await run(process.execPath, ['gate4p.mjs', wasm, '--small'], 180000);
  const red = [...g.out.matchAll(/^(P\d) [^:]*: FAIL/gm)].map((m) => m[1]);
  if (!g.out.includes('S4p kernel gates')) red.push(g.code === 'time' ? 'no end in three minutes' : 'no start');
  return { red };
}
async function plant([name, file, , from, to]) {
  if (from === undefined) return `NO EDIT ${name}: none is given`;
  const was = text(file), whole = typeof from === 'function';
  const now = whole ? from(was) : was.replace(from, () => to), n = whole ? 1 : was.split(from).length - 1;
  if (n !== 1 || now === was) return `NO EDIT ${name}: ${whole ? 'not one match each' : `${n} matches`}`;
  const { failed, red } = await gated(name, file, now), by = red.filter((test) => !sound.red.includes(test));
  if (failed) return `NO BUILD ${name}: ${failed}`;
  return by.length ? `CAUGHT ${name}: red ${by.join(',')}` : `MISSED ${name}`;
}
const named = process.argv.slice(2), part = named[0]?.match(/^(\d+)\/(\d+)$/);
if (named[0] === '--list') {
  const row = ([name, file, what, from]) => `${name.padEnd(28)}${file.padEnd(18)}${what}${from ? '' : ' (no edit)'}`;
  console.log(PLANTS.map(row).join('\n'));
  process.exit(0);
}
const todo = PLANTS.filter((p, i) => (part ? i % +part[2] === +part[1] - 1 : !named.length || named.includes(p[0])));
const sound = await gated(part ? `none_${part[1]}` : 'none', P, text(P)), out = [];
const green = !sound.failed && !sound.red.length;
console.log(`the text without a fault: ${green ? 'green' : sound.failed ?? `red ${sound.red.join(',')}`}`);
for (let i = 0; i < todo.length; i += 3) out.push(...await Promise.all(todo.slice(i, i + 3).map(plant)));
console.log(out.join('\n'));
const caught = out.filter((l) => l.startsWith('CAUGHT')).length;
console.log(`S4p plants: ${caught}/${todo.length}`);
process.exit(green && caught === todo.length ? 0 : 1);
