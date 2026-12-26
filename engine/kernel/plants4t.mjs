// The planted faults of the three molecules (briefs/THIRD.md, part 5): the brief's six for this module, then what
// else a hand can get wrong in it. Each edit is one match in a copy of src_s4t/; the module is built under its own
// name and gate4t.mjs is run on it with --small: without the times and the older gate. The text without a fault goes
// first, and a test that is red on it catches nothing. A plant that nothing catches is a missing test. T1 holds every
// bit, so the last line counts the plants that another test catches.
// usage: node plants4t.mjs [name ...]
//        node plants4t.mjs 1/3       every third plant from the first, to run the parts side by side
//        node plants4t.mjs --list    what each plant changes, and which have no edit
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const T = '97t_triple4.wat', M = '00_memory.wat';
// a page more at both ends of the memory
const page = (s) => s.replace(/(\(memory \(export "memory"\)) (\d+) (\d+)\)/,
  (_, head, least, most) => `${head} ${+least + 1} ${+most + 1})`);
// the ladder over the empty orbitals, tau V
const LADDER = `(call $t_prod (i32.add (global.get $LA4T) (i32.mul (local.get $k) (local.get $vs))) (local.get $vs)
      (local.get $p) (local.get $vs) (i32.const 8) (global.get $VL4T) (local.get $vs) (local.get $i)
      (i32.load offset=296 (global.get $H4T)) (local.get $vs))`;
// name; the fragment; the fault; its edit: the one match and what takes its place, or a function of the whole text
const PLANTS = [
  // the brief's
  ['exchange_left_out_of_a_ring', T, 'the ring Y takes the repulsion without its exchange',
    '(call $t_square (global.get $Y4T) (global.get $HT4T) (global.get $L4T))',
    '(call $t_square (global.get $Y4T) (global.get $HT4T) (global.get $K4T))'],
  ['ladder_twice', T, 'the ladder over the empty orbitals is added twice', LADDER, `${LADDER}\n    ${LADDER}`],
  ['stop_at_2_10', T, 'the amplitudes stop at a residual of 2^-10, not 2^-30',
    '(f64.le (local.get $left) (global.get $t_M60))', '(f64.le (local.get $left) (f64.const 0x1p-20))'],
  ['ab_read_for_ac', T, 'the third takes AB in the place of AC',
    '(f64.load offset=160 (global.get $H4T))', '(f64.load offset=152 (global.get $H4T))'],
  ['ones_sign', T, 'the third takes B off, not on',
    '(f64.load offset=136 (global.get $H4T))', '(f64.neg (f64.load offset=136 (global.get $H4T)))'],
  ['one_page_more', M, 'the memory has one page more', page],
  // the integrals and the parts
  ['pull_of_one_side_left_out', T, 'a part misses the attraction to side 2\'s nuclei',
    `(i32.const 1))) (i32.const 3))))
    (f64.store (i32.add (global.get $HONE4T)`,
    `(i32.const 1))) (i32.const 2))))
    (f64.store (i32.add (global.get $HONE4T)`],
  ['nuclei_between_left_out', T, 'the nuclei of two sides do not repel each other',
    '(if (i32.lt_u (local.get $j) (local.get $jend))',
    '(if (i32.and (i32.eq (local.get $s) (local.get $t)) (i32.lt_u (local.get $j) (local.get $jend)))'],
  // the turns
  ['pair_of_singles_left_out', T, 'tau misses the product of two singles',
    '(f64.mul (local.get $x) (f64.load (i32.add (local.get $q) (local.get $b))))', '(f64.const 0.0)'],
  ['mirror_left_out', T, 'the doubles\' residual misses its mirror',
    '(f64.store (i32.add (local.get $r) (local.get $col)) (local.get $e))', ''],
  ['step_sign', T, 'the singles\' step is taken the other way',
    `(f64.store (i32.add (global.get $T4T) (local.get $i))
      (f64.add (f64.load`,
    `(f64.store (i32.add (global.get $T4T) (local.get $i))
      (f64.sub (f64.load`],
  // the bending
  ['one_field_twice', T, 'the bending takes the field of one sign twice',
    '(f64.neg (global.get $t_FIELD))', '(global.get $t_FIELD)'],
  ['rest_counted_once', T, 'the bending takes the energy at rest off once',
    '(f64.mul (f64.const 2.0) (f64.load offset=0 (global.get $ENS4T)))', '(f64.load offset=0 (global.get $ENS4T))'],
  // the calls
  ['pair_not_asked', T, 'a side that has an electron without its pair is taken',
    '(select (i32.const 10) (i32.const 0) (local.get $odd))', '(i32.const 0)'],
  ['refusal_not_counted', T, 'a refused call adds nothing to the count',
    '(i32.add (i32.load offset=20 (global.get $H4T)) (i32.const 1))', '(i32.load offset=20 (global.get $H4T))'],
];
const run = (cmd, args, timeout = 0) => new Promise((done) => {
  const told = (err, out, err2) => done({ code: err ? err.code ?? 'time' : 0, out, err: err2 });
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout }, told);
});
const text = (file) => fs.readFileSync(join(here, 'src_s4t', file), 'utf8');
// A copy of the text with one fragment changed, built and gated: the build's last word if it fails, else the red
// tests. A build stages its fragments by its output's name, so each copy has a name of its own. The copies stay in
// build/ from run to run: a copy takes the place of the last one, and nothing is removed.
async function gated(name, file, changed) {
  const id = `plant4t_${name}`, dir = join(here, 'build', id), wasm = join(dir, `${id}.wasm`);
  fs.cpSync(join(here, 'src_s4t'), dir, { recursive: true });
  fs.writeFileSync(join(dir, file), changed);
  const b = await run('bash', ['build_s4t.sh', wasm, dir]);
  if (b.code) return { failed: b.err.trim().split('\n').pop(), red: [] };
  const g = await run(process.execPath, ['gate4t.mjs', wasm, '--small'], 180000);
  const red = [...g.out.matchAll(/^(T\d) [^:]*: FAIL/gm)].map((m) => m[1]);
  if (!g.out.includes('S4t kernel gates')) red.push(g.code === 'time' ? 'no end in three minutes' : 'no start');
  return { red };
}
async function plant([name, file, , from, to]) {
  if (from === undefined) return `NO EDIT ${name}: none is given`;
  const was = text(file), whole = typeof from === 'function';
  const now = whole ? from(was) : was.replace(from, () => to), n = whole ? 1 : was.split(from).length - 1;
  if (n !== 1 || now === was) return `NO EDIT ${name}: ${whole ? 'no match' : `${n} matches`}`;
  const { failed, red } = await gated(name, file, now), by = red.filter((test) => !sound.red.includes(test));
  if (failed) return `NO BUILD ${name}: ${failed}`;
  return by.length ? `CAUGHT ${name}: red ${by.join(',')}` : `MISSED ${name}`;
}
const named = process.argv.slice(2), part = named[0]?.match(/^(\d+)\/(\d+)$/);
if (named[0] === '--list') {
  const row = ([name, file, what, from]) => `${name.padEnd(29)}${file.padEnd(17)}${what}${from ? '' : ' (no edit)'}`;
  console.log(PLANTS.map(row).join('\n'));
  process.exit(0);
}
const todo = PLANTS.filter((p, i) => (part ? i % +part[2] === +part[1] - 1 : !named.length || named.includes(p[0])));
const sound = await gated(part ? `none_${part[1]}` : 'none', T, text(T)), out = [];
const green = !sound.failed && !sound.red.length;
console.log(`the text without a fault: ${green ? 'green' : sound.failed ?? `red ${sound.red.join(',')}`}`);
for (let i = 0; i < todo.length; i += 2) out.push(...await Promise.all(todo.slice(i, i + 2).map(plant)));
console.log(out.join('\n'));
const caught = out.filter((l) => l.startsWith('CAUGHT')), apart = caught.filter((l) => !/red T1$/.test(l));
console.log(`S4t plants: ${caught.length}/${todo.length}, ${apart.length} of them by a test other than T1`);
process.exit(green && caught.length === todo.length ? 0 : 1);
