// The planted faults of what the arms answer (briefs/ARMS.md, part 5). Each edit is one match in a copy of src_s4d/;
// the module is built and gate4d.mjs is run on it with --small: without the times, S4b's own calls, V4 and the lines
// of the runs. The text without a fault goes first, and a test that is red on it catches nothing. A plant that
// nothing catches is a missing test. "V1 bits" is red on almost any fault, so a line names every test that is.
// usage: node plants4d.mjs [name ...]
//        node plants4d.mjs 1/3       every third plant from the first, to run the parts side by side
//        node plants4d.mjs --list    what each plant changes, and which have no edit
//        --side n                    how many stand side by side, 2 where none is named
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const option = (name, or) => (argv.includes(name) ? argv.splice(argv.indexOf(name), 2)[1] : or);
const side = +option('--side', 2), A = '97d_arms4.wat', M = '00_memory.wat';
// a page more at both ends of the memory
const page = (t) => t.replace(/(\(memory \(export "memory"\)) (\d+) (\d+)\)/,
  (_, head, least, most) => `${head} ${+least + 1} ${+most + 1})`);
// name; the fragment; the fault; its edit: the one match and what takes its place, or a function of the whole text
const PLANTS = [
  // the brief's
  ['oxygen_for_hydrogen', A, 'an arm moves with 2/m_O, not 1/m_H + 1/m_O',
    '(f64.add (f64.div (f64.const 1.0) (global.get $v_MH))',
    '(f64.add (f64.div (f64.const 1.0) (global.get $v_MO))'],
  ['G_12_out', A, 'the two arms do not feel each other through the oxygen',
    '(f64.mul (f64.mul (local.get $ac) (local.get $bd)) (call $v_get (global.get $GC4D) (local.get $t)))',
    '(f64.const 0.0)'],
  ['half_of_the_curve', A, 'the first arm takes c x^2, not half of it',
    '(f64.mul (f64.mul (f64.const 0.5) (local.get $c0))',
    '(f64.mul (f64.mul (f64.const 1.0) (local.get $c0))'],
  ['root_three_as_one', A, 'an arm is moved by one width, not by sqrt(3)',
    '(f64.sqrt (f64.const 3.0))', '(f64.const 1.0)'],
  ['coordinates_exchanged', A, 'the second arm takes the angle\'s two energies, and the angle the arm\'s',
    '(local.set $at (i32.add (global.get $UU4D) (i32.shl (local.get $k) (i32.const 4))))',
    `(local.set $at (i32.add (global.get $UU4D)
      (i32.shl (i32.rem_u (i32.sub (i32.const 3) (local.get $k)) (i32.const 3)) (i32.const 4))))`],
  ['lone_level_left_on', A, 'an answer is the lowest level itself',
    '(f64.sub (local.get $low) (f64.load offset=0 (global.get $LN4D)))', '(local.get $low)'],
  ['pair_left_in_a_third', A, 'a third keeps what each water answers in its second pair',
    '(f64.add (local.get $sum) (f64.sub (local.get $own) (f64.load offset=0 (global.get $LA4D))))',
    '(f64.add (local.get $sum) (local.get $own))'],
  ['sign', A, 'a slope is the energy at -h less that at +h',
    '(f64.sub (local.get $plus) (local.get $minus))', '(f64.sub (local.get $minus) (local.get $plus))'],
  ['one_page_more', M, 'the memory has one page more', page],
  // the motion
  ['fifth_for_a_sixth', A, 'a place\'s own motion is a fifth of G pi^2 / d^2, not a sixth',
    '(f64.const 0x1.3bd3cc9be45dep+3)) (f64.const 6.0))', '(f64.const 0x1.3bd3cc9be45dep+3)) (f64.const 5.0))'],
  ['angle_blind_to_one_arm', A, 'the angle\'s motion misses its part with the first arm, G_13',
    '(f64.mul (f64.mul (local.get $ac) (local.get $ts))', '(f64.mul (f64.mul (local.get $ac) (f64.const 0.0))'],
  ['odd_block_as_even', A, 'the odd block adds the mirror\'s motion',
    '(then (local.set $v (f64.sub (local.get $v) (local.get $w))))',
    '(then (local.set $v (f64.add (local.get $v) (local.get $w))))'],
  ['mirror_weight', A, 'a pair of places that is its own mirror weighs 1 in a row of others',
    '(then (local.set $v (f64.mul (local.get $v) (global.get $v_HALF))))', '(then (local.set $v (local.get $v)))'],
  // the answer
  ['lone_pull_left_on', A, 'a water\'s own energy at +h stays in its pull',
    '(f64.sub (f64.load offset=8 (local.get $at)) (f64.sub (f64.load offset=8 (local.get $lone)) (local.get $rest)))',
    '(f64.load offset=8 (local.get $at))'],
  ['no_place_too_far', A, 'a mean place is let stand at any width',
    '(if (i32.eqz (local.get $good)) (then (return (call $v_refuse (i32.const 4)))))', ''],
  // the function
  ['weight_1', A, 'a pair that pushes weighs as much as one that is bound',
    '(select (local.get $w) (f64.const 0.0) (f64.gt (local.get $w) (f64.const 0.0)))', '(f64.const 0.0)'],
  ['charges_left_in_the_fit', A, 'the function is formed on the answers with the charges\' part in them',
    '(f64.mul (f64.load offset=56 (global.get $SH4D)) (f64.load offset=160 (local.get $row)))', '(f64.const 0.0)'],
  ['charges_part_out', A, 'a part misses what the charges answer',
    '(f64.add (local.get $s) (f64.mul (f64.load offset=56 (global.get $SH4D)) (local.get $f)))', '(local.get $s)'],
  ['ridge_not_times_n', A, 'the ridge is not times the rows',
    '(f64.mul (local.get $ridge) (f64.convert_i32_u (local.get $n)))', '(local.get $ridge)'],
  ['held_as_rigid', A, 'the charges\' factor is the ratio less one, not its square',
    '(f64.sub (f64.mul (local.get $ratio) (local.get $ratio)) (f64.const 1.0))',
    '(f64.sub (local.get $ratio) (f64.const 1.0))'],
];
const run = (cmd, args, timeout = 0) => new Promise((done) => {
  const told = (err, out, err2) => done({ code: err ? err.code ?? 'time' : 0, out, err: err2 });
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout, maxBuffer: 1 << 26 }, told);
});
const text = (file) => fs.readFileSync(join(here, 'src_s4d', file), 'utf8');
// a copy of the text with one fragment changed, built and gated: the build's last word if it fails, else the red
// tests. A build stages its fragments by its output's name, so each copy has a name of its own. The copies stay in
// build/ from run to run: a copy takes the place of the last one, and nothing is removed.
const MINUTES = 10;
async function gated(name, file, changed) {
  const id = `plant4d_${name}`, dir = join(here, 'build', id), wasm = join(dir, `${id}.wasm`);
  fs.cpSync(join(here, 'src_s4d'), dir, { recursive: true });
  fs.writeFileSync(join(dir, file), changed);
  const b = await run('bash', ['build_s4d.sh', wasm, dir]);
  if (b.code) return { failed: b.err.trim().split('\n').pop(), red: [] };
  const g = await run(process.execPath, ['gate4d.mjs', wasm, '--small'], 60000 * MINUTES);
  const red = [...g.out.matchAll(/^(V\d \w+)[^:]*: FAIL/gm)].map((m) => m[1]);
  if (!g.out.includes('S4d kernel gates')) red.push(g.code === 'time' || g.code === null
    ? `no end in ${MINUTES} minutes` : 'no start');
  return { red };
}
async function plant([name, file, , from, to]) {
  if (from === undefined) return `NO EDIT ${name}: none is given`;
  const was = text(file), whole = typeof from === 'function';
  const now = whole ? from(was) : was.replace(from, () => to), n = whole ? 1 : was.split(from).length - 1;
  if (n !== 1 || now === was) return `NO EDIT ${name}: ${whole ? 'not one match' : `${n} matches`}`;
  const { failed, red } = await gated(name, file, now), by = red.filter((test) => !sound.red.includes(test));
  if (failed) return `NO BUILD ${name}: ${failed}`;
  return by.length ? `CAUGHT ${name}: red ${by.join(', ')}` : `MISSED ${name}`;
}
const part = argv[0]?.match(/^(\d+)\/(\d+)$/);
if (argv[0] === '--list') {
  const row = ([name, file, what, from]) => `${name.padEnd(28)}${file.padEnd(18)}${what}${from ? '' : ' (no edit)'}`;
  console.log(PLANTS.map(row).join('\n'));
  process.exit(0);
}
const todo = PLANTS.filter((p, i) => (part ? i % +part[2] === +part[1] - 1 : !argv.length || argv.includes(p[0])));
const sound = await gated(part ? `none_${part[1]}` : 'none', M, text(M)), out = [];
const green = !sound.failed && !sound.red.length;
console.log(`the text without a fault: ${green ? 'green' : sound.failed ?? `red ${sound.red.join(', ')}`}`);
for (let i = 0; i < todo.length; i += side) {
  const said = await Promise.all(todo.slice(i, i + side).map(plant));
  console.log(said.join('\n'));
  out.push(...said);
}
const caught = out.filter((l) => l.startsWith('CAUGHT')).length;
console.log(`S4d plants: ${caught}/${todo.length}`);
process.exit(green && caught === todo.length ? 0 : 1);
