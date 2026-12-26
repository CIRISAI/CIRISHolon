// The planted faults of the space's limit (briefs/LIMIT.md, part 5). Each edit is one match in a copy of src_s4l/;
// the module is built and gate4l.mjs is run on it with --small --no-older: without the times, the three longest
// scripts and what is held to S4b's module. The text without a fault goes first, and a test that is red on it catches
// nothing. A plant that nothing catches is a missing test. "L1 bits" is red on almost any fault, so a line names
// every test that is.
// usage: node plants4l.mjs [name ...]
//        node plants4l.mjs 1/3       every third plant from the first, to run the parts side by side
//        node plants4l.mjs --list    what each plant changes
//        --side n                    how many stand side by side, 2 where none is named
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const option = (name, or) => (argv.includes(name) ? argv.splice(argv.indexOf(name), 2)[1] : or);
const side = +option('--side', 2);
const W = '97b_wide4.wat', L = '97l_squares4.wat', M = '00_memory.wat', T = '98b_table4l.wat';
// numbers as the table spells their bytes, by the bits of an f64; what the f shell's x (x^2 - 3 y^2) holds
const hex = (b) => `\\${b.toString(16).padStart(2, '0')}`;
const bytes = (...x) => [...new Uint8Array(new BigUint64Array(x).buffer)].map(hex).join('');
const F5 = 0x3fca20bd700c2c3en, F6 = 0x3fe3988e1409212en, MINUS = 1n << 63n;
// a page more at both ends of the memory
const page = (t) => t.replace(/(\(memory \(export "memory"\)) (\d+) (\d+)\)/,
  (_, head, least, most) => `${head} ${+least + 1} ${+most + 1})`);
// name; the fragment; the fault; its edit: the one match and what takes its place, or a function of the whole text
const PLANTS = [
  ['f_factor_sign', T, "an f shell's x (x^2 - 3 y^2) takes + 3 y^2", bytes(F5, F6 | MINUS), bytes(F5, F6)],
  ['order_5_unturned', W, 'the Hermite places of order 5 keep their sign',
    '(i32.lt_u (i32.sub (local.get $t) (i32.const 35)) (i32.const 21))',
    '(i32.lt_u (i32.sub (local.get $t) (i32.const 35)) (i32.const 0))'],
  ['last_order_left_out', W, 'F_18 is 0 at every knot of the table',
    '(f64.store offset=144 (local.get $p) (local.get $f))',
    '(f64.store offset=144 (local.get $p) (f64.const 0.0))'],
  ['place_as_a_byte', W, 'the place that a step comes from is read as a byte',
    '(i32.load16_u offset=0 (local.get $rec))',
    '(i32.load8_u offset=0 (local.get $rec))'],
  ['bar_at_2^-7', L, 'the squares end at 2^-7 hartree',
    '(global $l_BAR  f64 (f64.const 0x1p-17))',
    '(global $l_BAR  f64 (f64.const 0x1p-7))'],
  ['square_left_on', L, "a column's square stays on the diagonal of what is left",
    `(f64x2.sub (v128.load (i32.add (global.get $DIAG4L) (local.get $o)))
        (f64x2.mul (local.get $v) (local.get $v))))`,
    '(v128.load (i32.add (global.get $DIAG4L) (local.get $o))))'],
  ['columns_of_other_functions', W, 'the columns of the first solve of a call stand for every other',
    '(if (i32.ne (i32.load offset=904 (local.get $h)) (local.get $with))',
    '(if (i32.eqz (i32.load offset=904 (local.get $h)))'],
  ['ghost_charged', W, 'a water that gives its functions alone keeps the charge of its nuclei',
    '(i32.store offset=28 (local.get $in) (i32.mul (local.get $z) (local.get $has)))',
    '(i32.store offset=28 (local.get $in) (local.get $z))'],
  ['root_a_column_short', L, "the density's own factor lacks its last column",
    `    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br $column)))
  (local.get $r))`,
    `    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br $column)))
  (i32.sub (local.get $r) (i32.const 1)))`],
  ['exchanged_for_direct', L, 'second order takes (ib|ja) where (ia|jb) stands',
    `(local.set $x (f64.load (local.get $p)))
          (local.set $s`,
    `(local.set $x (f64.load (local.get $q)))
          (local.set $s`],
  ['rule_on_as_solved', L, 'the 3/4 is laid on the last step as solved',
    '(f64.sub (f64.load offset=56 (local.get $d)) (f64.load offset=24 (local.get $d)))',
    '(f64.sub (f64.load offset=40 (local.get $d)) (f64.load offset=8 (local.get $d)))'],
  ['water_in_its_own', L, "one water of the three is solved in its own functions among the three's",
    '(i64.const 0x77675737472717)',
    '(i64.const 0x77675737472711)'],
  ['one_page_more', M, 'the memory has one page more', page],
];
const run = (cmd, args, timeout = 0) => new Promise((done) => {
  const told = (err, out, err2) => done({ code: err ? err.code ?? 'time' : 0, out, err: err2 });
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout, maxBuffer: 1 << 26 }, told);
});
const text = (file) => fs.readFileSync(join(here, 'src_s4l', file), 'utf8');
// a copy of the text with one fragment changed, built and gated: the build's last word if it fails, else the red
// tests. A build stages its fragments by its output's name, so each copy has a name of its own. The copies stay in
// build/ from run to run: a copy takes the place of the last one, and nothing is removed.
const MINUTES = 12;
async function gated(name, file, changed) {
  const id = `plant4l_${name.replace('^', '')}`, dir = join(here, 'build', id), wasm = join(dir, `${id}.wasm`);
  fs.cpSync(join(here, 'src_s4l'), dir, { recursive: true });
  fs.writeFileSync(join(dir, file), changed);
  const b = await run('bash', ['build_s4l.sh', wasm, dir]);
  if (b.code) return { failed: b.err.trim().split('\n').pop(), red: [] };
  const g = await run(process.execPath, ['gate4l.mjs', wasm, '--small', '--no-older', '--workers', '1'],
    60000 * MINUTES);
  const red = [...g.out.matchAll(/^(L\d \w+), [^:]*: FAIL/gm)].map((m) => m[1]);
  if (!g.out.includes('S4l kernel gates')) red.push(g.code === 'time' || g.code === null
    ? `no end in ${MINUTES} minutes` : 'no start');
  return { red };
}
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
  console.log(PLANTS.map(([name, file, what]) => `${name.padEnd(28)}${file.padEnd(18)}${what}`).join('\n'));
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
console.log(`S4l plants: ${caught}/${todo.length}`);
process.exit(green && caught === todo.length ? 0 : 1);
