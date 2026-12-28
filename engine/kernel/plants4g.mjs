// The planted faults of the electrons' lag (briefs/LAG.md, part 5). Each edit is one match in a copy of src_s4g/;
// the module is built and gate4g.mjs runs on it with --no-cost. The text without a fault goes first, and a test
// that is red on it catches nothing. A plant that nothing catches is a missing test. "G1" is red on almost any
// fault, so a line names every test that is.
// usage: node plants4g.mjs [name ...]
//        node plants4g.mjs --list         what each plant changes
//        node plants4g.mjs --build-only   every edit matches once and every module builds
//        --side n                         how many stand side by side, 2 where none is named
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const option = (name, or) => (argv.includes(name) ? argv.splice(argv.indexOf(name), 2)[1] : or);
const side = +option('--side', 2), buildOnly = argv.includes('--build-only');
if (buildOnly) argv.splice(argv.indexOf('--build-only'), 1);
const M = '00_memory.wat', G = '97g_lag4.wat';
// the second of two matches takes the edit
const second = (from, to) => (t) => {
  const k = t.indexOf(from, t.indexOf(from) + 1);
  return k < 0 || t.split(from).length !== 3 ? t : t.slice(0, k) + to + t.slice(k + from.length);
};
const FULL = '(local.set $full (i32.add (i32.load offset=664 (local.get $h)) (i32.load offset=668 (local.get $h))))';
const MASS = '(if (f64.gt (local.get $v) (f64.const 0.0)) (then (local.set $mass (local.get $v))))';
// name; the fragment; the fault; its edit: the one match and what takes its place, or a function of the whole text
const PLANTS = [
  ['pa_sign', G, "pa keeps the sign of the nuclei's distance",
    '(local.set $pa (f64.neg (f64.mul (f64.mul (local.get $eb) (local.get $ip)) (local.get $ab))))',
    '(local.set $pa (f64.mul (f64.mul (local.get $eb) (local.get $ip)) (local.get $ab)))'],
  ['first_power_count', G, 'x(i, 0) gains (hh i) x(i - 2, 0)',
    '(f64.convert_i32_u (i32.sub (local.get $pi) (i32.const 1))))', '(f64.convert_i32_u (local.get $pi)))'],
  ['power_of_another_axis', G, "a term's power along y is read from x",
    '(i32.load8_u offset=0xD21 (local.get $pi))', '(i32.load8_u offset=0xD20 (local.get $pi))'],
  ['wrong_gaussian', G, "the second shell's coefficient is its Gaussian i's",
    `(i32.mul (local.get $nb) (i32.add (local.get $qb) (i32.const 1)))
                                    (local.get $j))`,
    `(i32.mul (local.get $nb) (i32.add (local.get $qb) (i32.const 1)))
                                    (local.get $i))`],
  ['root_left_out', G, 'cc is q exp(-t)', '(f64.mul (local.get $q) (f64.sqrt (local.get $q)))', '(local.get $q)'],
  ['end_at_24', G, 'a pair of Gaussians past 24 is left out',
    '(if (f64.le (local.get $tt) (global.get $b_END))', '(if (f64.le (local.get $tt) (f64.const 24.0))'],
  ['kept_from_hand', G, 'the kept orbitals are those of the solve in hand',
    '(local.set $o (i32.add (global.get $GKEPT4G) (i32.shl (i32.mul (local.get $p) (local.get $n)) (i32.const 3))))',
    '(local.set $o (i32.add (global.get $ORB4B) (i32.mul (local.get $p) (local.get $st8))))'],
  ['frozen_left_out', G, 'the filled orbitals are counted without the frozen',
    (t) => t.replaceAll(FULL, '(local.set $full (i32.load offset=668 (local.get $h)))')],
  ['pivot_first_row', G, "the pivot is the diagonal's own number", '(then (local.set $best (local.get $r))))',
    '(then (local.set $best (local.get $best))))'],
  ['exchange_keeps_sign', G, 'two rows change places and the sign stands',
    '(local.set $det (f64.neg (local.get $det)))', '(local.set $det (local.get $det))'],
  ['det_for_its_square', G, 'the overlap of the states is det',
    '(f64.sub (f64.const 1.0) (f64.mul (local.get $det) (local.get $det)))',
    '(f64.sub (f64.const 1.0) (local.get $det))'],
  ['h2_for_2h2', G, 'the square of the slope is over h h',
    '(f64.mul (f64.mul (f64.const 2.0) (local.get $h)) (local.get $h))', '(f64.mul (local.get $h) (local.get $h))'],
  ['second_place_plus', G, 'the second place of a move is x0 + h',
    '(f64.store (local.get $p) (f64.sub (f64.load (local.get $s)) (local.get $h)))',
    '(f64.store (local.get $p) (f64.add (f64.load (local.get $s)) (local.get $h)))'],
  ['place_not_put_back', G, 'a nucleus stays at x0 - h',
    '(call $g_set (local.get $with) (local.get $one) (local.get $d) (i32.const 3))', '(nop)'],
  ['kind_for_another', G, "hydrogen takes oxygen's mass and oxygen hydrogen's",
    `(local.set $kind
      (i32.ne`, `(local.set $kind
      (i32.eq`],
  ['one_not_read', G, "g_one's mass is not read", second(MASS, '(nop)')],
  ['start_left_out', G, 'side 0 alone is not solved before sides together',
    '(i32.const 0x442211)', '(i32.const 0x442210)'],
  ['one_page_less', M, 'the memory has one page less',
    (t) => t.replace('(memory (export "memory") 12710 12710)', '(memory (export "memory") 12709 12709)')],
];
const run = (cmd, args, timeout = 0) => new Promise((done) => {
  const told = (err, out, err2) => done({ code: err ? err.code ?? 'time' : 0, out, err: err2 });
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout, maxBuffer: 1 << 26 }, told);
});
const text = (file) => fs.readFileSync(join(here, 'src_s4g', file), 'utf8');
// a copy of the text with one fragment changed, built and gated: the build's last word if it fails, else the red
// tests. The copies stay in build/ from run to run: a copy takes the place of the last one, and nothing is removed.
const MINUTES = 5;
async function gated(name, file, changed) {
  const id = `plant4g_${name}`, dir = join(here, 'build', id), wasm = join(dir, `${id}.wasm`);
  fs.cpSync(join(here, 'src_s4g'), dir, { recursive: true });
  fs.writeFileSync(join(dir, file), changed);
  const b = await run('bash', ['build_s4g.sh', wasm, dir]);
  if (b.code) return { failed: (b.err.trim().split('\n').pop() || 'the build ends with a code'), red: [] };
  if (buildOnly) return { red: ['built'] };
  const g = await run(process.execPath, ['gate4g.mjs', '--module', wasm, '--no-cost'], 60000 * MINUTES);
  const red = [...g.out.matchAll(/^RED +(F?G\d)/gm)].map((m) => m[1]);
  if (!g.out.includes('S4g kernel gates')) red.push(g.code === 'time' ? `no end in ${MINUTES} minutes` : 'no end');
  return { red };
}
let sound = { red: [] };
async function plant([name, file, , from, to]) {
  const was = text(file), whole = typeof from === 'function';
  const now = whole ? from(was) : was.replace(from, () => to), n = whole ? 1 : was.split(from).length - 1;
  if (n !== 1 || now === was) return `NO EDIT ${name}: ${whole ? 'no change' : `${n} matches`}`;
  const { failed, red } = await gated(name, file, now);
  const by = red.filter((test) => !sound.red.includes(test));
  if (failed) return `NO BUILD ${name}: ${failed}`;
  return by.length ? `CAUGHT ${name}: red ${by.join(', ')}` : `MISSED ${name}`;
}
if (argv[0] === '--list') {
  console.log(PLANTS.map(([name, file, what]) => `${name.padEnd(24)}${file.padEnd(16)}${what}`).join('\n'));
  process.exit(0);
}
const todo = PLANTS.filter((p) => !argv.length || argv.includes(p[0]));
const out = [];
if (!buildOnly) sound = await gated('none', M, text(M));
const well = !sound.failed && !sound.red.length;
const fault = sound.failed ?? `red ${sound.red.join(', ')}`;
if (!buildOnly) console.log(`the text without a fault: ${well ? 'green' : fault}`);
for (let i = 0; i < todo.length; i += side) {
  const said = await Promise.all(todo.slice(i, i + side).map(plant));
  console.log(said.join('\n'));
  out.push(...said);
}
const caught = out.filter((l) => l.startsWith('CAUGHT')).length;
console.log(`S4g plants: ${caught}/${todo.length}`);
process.exit(well && caught === todo.length ? 0 : 1);
