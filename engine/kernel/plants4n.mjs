// The planted faults of a pair's step in the wider space (briefs/NATURAL.md, part 5). Each edit is one match in a
// copy of src_s4n/; the module is built and gate4n.mjs runs its parts on it with --small: without the time, S4l's two
// longest scripts and every solve of two waters. The text without a fault goes first, and a test that is red on it
// catches nothing. A plant that nothing catches is a missing test. "N1 bits" is red on almost any fault, so a line
// names every test that is.
// usage: node plants4n.mjs [name ...]
//        node plants4n.mjs 1/3       every third plant from the first, to run the parts side by side
//        node plants4n.mjs --list    what each plant changes
//        --side n                    how many stand side by side, 2 where none is named
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { here } from './scripts4n.mjs';

const argv = process.argv.slice(2);
const option = (name, or) => (argv.includes(name) ? argv.splice(argv.indexOf(name), 2)[1] : or);
const side = +option('--side', 2);
const FOLDER = 'src_s4n';
const M = '00_memory.wat', A = '01_amps.wat', N = '97n_natural4.wat';
// a page more at both ends of the memory
const page = (t) => t.replace(/(\(memory \(export "memory"\)) (\d+) (\d+)\)/,
  (_, head, least, most) => `${head} ${+least + 1} ${+most + 1})`);
// u and u turned without the steps that have their letters exchanged
const twice = (a, b) => [`(f64x2.sub (f64x2.mul (local.get $two) (local.get $${a})) (local.get $${b}))`,
  `(f64x2.mul (local.get $two) (local.get $${a}))`];
const alone = (t) => [twice('q', 'y'), twice('y', 'q')].reduce((s, [from, to]) => s.replace(from, () => to), t);
// name; the fragment; the fault; its edit: the one match and what takes its place, or a function of the whole text
const PLANTS = [
  ['exchange_left_out', N, "t' is left out of D", alone],
  ['bar_not_heard', N, 'every orbital is kept whatever d_bar lays',
    '(i32.or (f64.eq (local.get $bar) (f64.const 0))', '(i32.or (i32.const 1)'],
  ['emptiest_first', N, "the density's orbitals stand the emptiest first",
    '(global.get $FULL4N) (i32.const 1))', '(global.get $FULL4N) (i32.const 0))'],
  ['kept_left_unturned', N, 'the kept orbitals stand as the density gives them, under the turned levels',
    '(local.get $k) (local.get $n) (global.get $PQ4B)', '(local.get $k) (local.get $n) (global.get $PH4B)'],
  ['one_side_turned', N, 'a column is turned to the orbitals on one side alone',
    '(call $b_product (global.get $PH4B) (local.get $n4) (global.get $PC4B)',
    '(call $b_product (global.get $PM4B) (local.get $n4) (global.get $PC4B)'],
  ['mirror_left_out', N, 'the square of integrals has nothing over its diagonal',
    '(call $n4_mirror (global.get $G4N) (local.get $np) (local.get $sp))', ''],
  ['water_in_its_own', N, 'B is solved in its own functions the second way too',
    '(i64.const 0x2313332211)', '(i64.const 0x2213332211)'],
  ['whole_second_order', N, "CCSD's share is taken off second order over every empty orbital",
    '(f64.sub (f64.load offset=8 (global.get $HA4)) (f64.load offset=0 (global.get $HA4)))',
    `(f64.sub (f64.load offset=8 (global.get $HA4))
            (f64.sub (f64.load offset=712 (local.get $h)) (f64.load offset=704 (local.get $h))))`],
  ['reach_at_second_order', N, 'the five solves of d_pair end at second order',
    '(i32.const 5) (i32.const 3) (i32.const 0)', '(i32.const 5) (i32.const 1) (i32.const 0)'],
  ['filled_one_short', A, 'the amplitudes take 7 filled orbitals',
    '(global $FILLA4  i32 (i32.const 8))', '(global $FILLA4  i32 (i32.const 7))'],
  ['region_on_its_neighbour', M, '$UX4N begins where $U4N does',
    '(global $UX4N    i32 (i32.const 0x162F85C0))', '(global $UX4N    i32 (i32.const 0x162B9140))'],
  ['one_page_more', M, 'the memory has one page more', page],
];
const run = (cmd, args, timeout = 0) => new Promise((done) => {
  const told = (err, out, err2) => done({ code: err ? err.code ?? 'time' : 0, out, err: err2 });
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout, maxBuffer: 1 << 26 }, told);
});
const text = (file) => fs.readFileSync(join(here, FOLDER, file), 'utf8');
// a copy of the text with one fragment changed, built and gated: the build's last word if it fails, else the red
// tests. A build stages its fragments by its output's name, so each copy has a name of its own. The copies stay in
// build/ from run to run: a copy takes the place of the last one, and nothing is removed.
const MINUTES = 12;
async function gated(name, file, changed) {
  const id = `plant4n_${name}`, dir = join(here, 'build', id), wasm = join(dir, `${id}.wasm`);
  fs.cpSync(join(here, FOLDER), dir, { recursive: true });
  fs.writeFileSync(join(dir, file), changed);
  const b = await run('bash', ['build_s4n.sh', wasm, dir]);
  if (b.code) return { failed: b.err.trim().split('\n').pop(), red: [] };
  const g = await run(process.execPath, ['gate4n.mjs', '--kernel', wasm, '--small', '--workers', '1'],
    60000 * MINUTES);
  const red = [...g.out.matchAll(/^(N\d [\w ]+), [^:]*: FAIL/gm)].map((m) => m[1]);
  if (!g.out.includes('S4n kernel gates')) red.push(g.code === 'time' || g.code === null
    ? `no end in ${MINUTES} minutes` : 'no start');
  return { red };
}
let sound;
async function plant([name, file, , from, to]) {
  const was = text(file), whole = typeof from === 'function';
  const now = whole ? from(was) : was.replace(from, () => to), n = whole ? 1 : was.split(from).length - 1;
  if (n !== 1 || now === was) return `NO EDIT ${name}: ${whole ? 'not one match' : `${n} matches`}`;
  const { failed, red } = await gated(name, file, now), by = red.filter((test) => !sound.red.includes(test));
  if (failed) return `NO BUILD ${name}: ${failed}`;
  return by.length ? `CAUGHT ${name}: red ${by.join(', ')}` : `MISSED ${name}`;
}
const part = argv[0]?.match(/^(\d+)\/(\d+)$/);
if (argv[0] === '--list') {
  console.log(PLANTS.map(([name, file, what]) => `${name.padEnd(26)}${file.padEnd(18)}${what}`).join('\n'));
  process.exit(0);
}
const todo = PLANTS.filter((p, i) => (part ? i % +part[2] === +part[1] - 1 : !argv.length || argv.includes(p[0])));
const out = [];
sound = await gated(`none${part ? `_${part[1]}` : ''}`, M, text(M));
const green = !sound.failed && !sound.red.length;
console.log(`the text without a fault: ${green ? 'green' : sound.failed ?? `red ${sound.red.join(', ')}`}`);
for (let i = 0; i < todo.length; i += side) {
  const said = await Promise.all(todo.slice(i, i + side).map(plant));
  console.log(said.join('\n'));
  out.push(...said);
}
const caught = out.filter((l) => l.startsWith('CAUGHT')).length;
console.log(`S4n plants: ${caught}/${todo.length}`);
process.exit(green && caught === todo.length ? 0 : 1);
