// The planted faults of a pair in the next space (briefs/NEXT.md, part 5). Each edit is one match in a copy of
// src_s4h/; the module is built and gate4h.mjs runs its parts on it with --small: no pair of waters and no time. The
// text without a fault goes first, and a test that is red on it catches nothing. Each plant names the test that has
// to go red on it, and it is caught where that one does. "H1 bits" is red on almost any fault, so a plant names
// another where one is there for it, and a line names every test that is red.
// usage: node plants4h.mjs [name ...]
//        node plants4h.mjs --only word   the plants whose name, or whose named test, holds a word
//        node plants4h.mjs 1/3           every third plant from the first, to run the parts side by side
//        node plants4h.mjs --list        what each plant changes, and the test that has to go red
//        --side n                        how many stand side by side, 1 where none is named: a module of a pair
//                                        takes 1.5 GB
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { here } from './scripts4h.mjs';

const argv = process.argv.slice(2);
const option = (name, or) => (argv.includes(name) ? argv.splice(argv.indexOf(name), 2)[1] : or);
const side = +option('--side', 1), only = option('--only', null);
const FOLDER = 'src_s4h';
const M = '00_memory.wat', W = '97b_wide4.wat', L = '97l_squares4.wat', T = '98b_table4h.wat';
// numbers as the table spells their bytes, by the bits of an f64; what the g shell's z^4 holds
const hex = (b) => `\\${b.toString(16).padStart(2, '0')}`;
const bytes = (...x) => [...new Uint8Array(new BigUint64Array(x).buffer)].map(hex).join('');
const MINUS = 1n << 63n, G1 = 0x3fb8fba8a1bf6f96n, G4 = 0x3fd2bcbe794f93b1n;
// the terms of the components from the last of d's to the third of g's
const terms = (...n) => n.map(hex).join('');
// a page more at both ends of the memory
const page = (t) => t.replace(/(\(memory \(export "memory"\)) (\d+) (\d+)\)/,
  (_, head, least, most) => `${head} ${+least + 1} ${+most + 1})`);
// name; the fragment; the fault; the test that has to go red; its edit: the one match and what takes its place, or a
// function of the whole text
const PLANTS = [
  ['g_factor_sign', T, "a g shell's z^4 takes + 3 x^2 z^2", 'H2 second', bytes(G1, G4 | MINUS, G4 | MINUS),
    bytes(G1, G4, G4 | MINUS)],
  ['term_left_out', T, "a g shell's z^4 has five terms of its six", 'H1 bits',
    terms(1, 3, 3, 3, 2, 1, 2, 2, 6, 3, 3), terms(1, 3, 3, 3, 2, 1, 2, 2, 5, 3, 3)],
  ['order_7_unturned', W, 'the Hermite places of order 7 keep their sign', 'H2 second',
    '(i32.lt_u (i32.sub (local.get $t) (i32.const 84)) (i32.const 36))',
    '(i32.lt_u (i32.sub (local.get $t) (i32.const 84)) (i32.const 0))'],
  ['last_order_left_out', W, 'F_22 is 0 at every knot of the table', 'H1 bits',
    '(f64.store offset=176 (local.get $p) (local.get $f))',
    '(f64.store offset=176 (local.get $p) (f64.const 0.0))'],
  ['place_as_a_byte', W, 'the place that a step comes from is read as a byte', 'H2 second',
    '(i32.load16_u offset=0 (local.get $rec))', '(i32.load8_u offset=0 (local.get $rec))'],
  ['list_one_short', W, 'the lists of the steps end an order short, at 15', 'H1 bits',
    '(br_if $order (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (i32.const 17)))',
    '(br_if $order (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (i32.const 16)))'],
  ['bar_at_2^-7', L, 'the squares end at 2^-7 hartree', 'H2 known',
    '(global $l_BAR  f64 (f64.const 0x1p-17))', '(global $l_BAR  f64 (f64.const 0x1p-7))'],
  ['cubes_of_other_spaces', L, "h_pair takes 8/19, the cubes of S4l's two spaces", 'H3 two ways',
    '(call $l_spaces (i32.const 2) (global.get $h_CUBE))', '(call $l_spaces (i32.const 2) (global.get $l_CUBE))'],
  ['limit_as_solved', L, 'the limit is the pair as solved, carried on by the cubes', 'H3 two ways',
    '(f64.store offset=808 (global.get $H4B) (f64.load offset=824 (global.get $H4B)))',
    '(f64.store offset=808 (global.get $H4B) (f64.load offset=816 (global.get $H4B)))'],
  ['water_in_its_own', L, 'B is solved in its own functions the second way too', 'H3 two ways',
    '(i64.const 0x2313332211)', '(i64.const 0x2213332211)'],
  ['one_page_more', M, 'the memory has one page more', 'H1 regime', page],
];
const run = (cmd, args, timeout = 0) => new Promise((done) => {
  const told = (err, out, err2) => done({ code: err ? err.code ?? 'time' : 0, out, err: err2 });
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout, maxBuffer: 1 << 26 }, told);
});
const text = (file) => fs.readFileSync(join(here, FOLDER, file), 'utf8');
// a copy of the text with one fragment changed, built and gated: the build's last word if it fails, else the red
// tests. A build stages its fragments by its output's name, so each copy has a name of its own. The copies stay in
// build/ from run to run: a copy takes the place of the last one, and nothing is removed.
const MINUTES = 20;
async function gated(name, file, changed) {
  const id = `plant4h_${name.replace('^', '')}`, dir = join(here, 'build', id), wasm = join(dir, `${id}.wasm`);
  fs.cpSync(join(here, FOLDER), dir, { recursive: true });
  fs.writeFileSync(join(dir, file), changed);
  const b = await run('bash', ['build_s4h.sh', wasm, dir]);
  if (b.code) return { failed: b.err.trim().split('\n').pop(), red: [] };
  const g = await run(process.execPath, ['gate4h.mjs', '--kernel', wasm, '--small', '--workers', '1'],
    60000 * MINUTES);
  const red = [...g.out.matchAll(/^(H\d [\w ]+), [^:]*: FAIL/gm)].map((m) => m[1]);
  if (!g.out.includes('S4h kernel gates')) red.push(g.code === 'time' || g.code === null
    ? `no end in ${MINUTES} minutes` : 'no start');
  return { red };
}
let sound;
async function plant([name, file, , due, from, to]) {
  const was = text(file), whole = typeof from === 'function';
  const now = whole ? from(was) : was.replace(from, () => to), n = whole ? 1 : was.split(from).length - 1;
  if (n !== 1 || now === was) return `NO EDIT ${name}: ${whole ? 'not one match' : `${n} matches`}`;
  const { failed, red } = await gated(name, file, now), by = red.filter((test) => !sound.red.includes(test));
  if (failed) return `NO BUILD ${name}: ${failed}`;
  const all = by.length ? `red ${by.join(', ')}` : 'nothing red';
  return by.includes(due) ? `CAUGHT ${name} by ${due}: ${all}` : `MISSED ${name}, due ${due}: ${all}`;
}
const part = argv[0]?.match(/^(\d+)\/(\d+)$/);
if (argv[0] === '--list') {
  console.log(PLANTS.map(([name, file, what, due]) => `${name.padEnd(24)}${file.padEnd(20)}${due.padEnd(14)}${what}`)
    .join('\n'));
  process.exit(0);
}
const todo = PLANTS.filter((p, i) => (part ? i % +part[2] === +part[1] - 1 : !argv.length || argv.includes(p[0])))
  .filter(([name, , , due]) => !only || `${name} ${due}`.includes(only));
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
console.log(`S4h plants: ${caught}/${todo.length}`);
process.exit(green && caught === todo.length ? 0 : 1);
