// The planted faults of two nitrogen molecules (briefs/NITROGEN.md, part 5). Each edit is one match in a copy of one
// module's text or of one host file. A module is built from its copy, a host file is laid in a folder of its own, and
// gate4a.mjs runs on it with --small, the test that the plant names alone. A plant is caught where that test is red.
// The text without a fault goes first, through every test of --small, and has to be green whole.
// usage: node plants4a.mjs [name ...]
//        node plants4a.mjs --list        what each plant changes, and the test that has to go red
//        --side n                        how many stand side by side, 1 where none is named: a module takes 1.5 GB
//        --no-sound                      leaves out the text without a fault, where the gate has just been run
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { here } from './scripts4a.mjs';

const argv = process.argv.slice(2);
const option = (name, or) => (argv.includes(name) ? argv.splice(argv.indexOf(name), 2)[1] : or);
const flag = (name) => argv.includes(name) && argv.splice(argv.indexOf(name), 1).length > 0;
const side = +option('--side', 1), sound = !flag('--no-sound'), list = flag('--list');
// where a fault's file stands, and the module that its copy builds
const A = { dir: 'src_s4a', build: 'build_s4a.sh', as: '--wide' };
const K = { dir: 'src_s4k', build: 'build_s4k.sh', as: '--step' };
const W = '97b_wide4.wat', M = '00_memory.wat', L = '97l_squares4.wat';
// numbers as a table spells their bytes
const bytes = (...x) => [...new Uint8Array(new Float64Array(x).buffer)].map((b) => `\\${b.toString(16)
  .padStart(2, '0')}`).join('');
// a page more at both ends of the memory
const page = (t) => t.replace(/(\(memory \(export "memory"\)) (\d+) (\d+)\)/,
  (_, head, least, most) => `${head} ${+least + 1} ${+most + 1})`);
const FROZEN = ['(i32.and (i32.gt_u (local.get $z) (i32.const 1)) (local.get $has))',
  '(i32.and (i32.gt_u (local.get $z) (i32.const 7)) (local.get $has))'];
// name; the module, null for a host file; the file; the fault; the test that has to go red; its edit: the one match
// and what takes its place, or a function of the whole text
const PLANTS = [
  ['d_shell_of_oxygen', A, '98b_table4a.wat', "nitrogen's nearer d shell in aug-cc-pVDZ has oxygen's exponent",
    'A2 alone', bytes(0.817), bytes(1.185)],
  ['d_shell_of_oxygen_too', K, '98b_table4k.wat', 'the same in the second module', 'A2 alone', bytes(0.817),
    bytes(1.185)],
  ['charge_7_as_8', A, W, 'the charge 7 is taken for 8', 'A2 alone', '  (local.get $s))\n\n;; $b_atom',
    '  (select (i32.const 8) (local.get $s) (i32.eq (local.get $s) (i32.const 7))))\n\n;; $b_atom'],
  ['element_one_off', A, W, 'the element of a nucleus is one off: the charge 8 takes the third row', 'A2 alone',
    '(i32.eq (local.get $z) (i32.const 7))', '(i32.eq (local.get $z) (i32.const 8))'],
  ['1s_not_frozen', A, W, "nitrogen's 1s is not frozen", 'A2 alone', ...FROZEN],
  ['1s_not_frozen_too', K, W, 'the same in the second module', 'A2 alone', ...FROZEN],
  ['2p_with_four_thirds', A, '98b_table4a.wat', "nitrogen's 2p start with oxygen's four thirds of an electron each",
    'A1 bits', bytes(2, 2, 0, 0, 0, 0, 1, 0), bytes(2, 2, 0, 0, 0, 0, 4 / 3, 0)],
  ['alone_in_its_own', A, L, 'the second molecule stands in its own functions the second way too', 'A3 pair',
    '(i64.const 0x2313332211)', '(i64.const 0x2213332211)'],
  ['cubes_of_narrower', A, L, 'h_pair takes 8/19, the cubes of the narrower two spaces', 'A3 pair',
    '(call $l_spaces (i32.const 2) (global.get $h_CUBE))', '(call $l_spaces (i32.const 2) (global.get $l_CUBE))'],
  ['step_from_the_limit', null, 'scripts4a.mjs', 'the step is taken from the whole second order, the limit',
    'A3 pair', 'step = by[3] - by[1];', 'step = by[3] - limit;'],
  ['far_left_out', null, 'law4a.mjs', 'the law is formed without the far places', 'A6 law',
    'const held = rows.map(', 'const held = rows.filter((r) => !r.far).map('],
  ['turns_left_out', null, 'law4a.mjs', "the turns' part of q is left out", 'A6 gas',
    'turn += s * s * (lap - two) - 2 * s * one;', 'turn += 0;'],
  ['one_page_more', A, M, 'the first module has one page more', 'A1 regime', page],
];
const run = (cmd, args, timeout = 0) => new Promise((done) => {
  const told = (err, out, err2) => done({ code: err ? err.code ?? 'time' : 0, out, err: err2 });
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout, maxBuffer: 1 << 26 }, told);
});
// a planted file stands beside the others of its module, or in the folder of a fragment that the module shares
const source = (of, file) => join(here, !of ? '' : file === L ? 'src_s4h' : of.dir, file);
const MINUTES = 20;
async function gate(flags) {
  const g = await run(process.execPath, ['gate4a.mjs', '--small', '--workers', '1', ...flags], 60000 * MINUTES);
  const red = [...g.out.matchAll(/^(A\d \w+), [^:]*: FAIL/gm)].map((m) => m[1]);
  if (!g.out.includes('S4a kernel gates')) red.push(`no end, ${g.code}`);
  return { red, said: g.out };
}
// The copies stay in build/ from run to run: a copy takes the place of the last one, and nothing is removed
async function planted([name, of, file, , due, from, to]) {
  const was = readFileSync(source(of, file), 'utf8'), whole = typeof from === 'function';
  const now = whole ? from(was) : was.replace(from, () => to), n = whole ? 1 : was.split(from).length - 1;
  if (n !== 1 || now === was) return `NO EDIT ${name}: ${n} matches`;
  const id = `plant4a_${name}`, dir = join(here, 'build', id);
  mkdirSync(dir, { recursive: true });
  let flags;
  if (of) {
    const wasm = join(dir, `${id}.wasm`), text = join(dir, 'text');
    cpSync(join(here, of.dir), text, { recursive: true });
    writeFileSync(join(text, file), now);
    const b = await run('bash', [of.build, wasm, text]);
    if (b.code) return `NO BUILD ${name}: ${b.err.trim().split('\n').pop()}`;
    flags = [of.as, wasm];
  } else {
    // the copy stands two folders down
    writeFileSync(join(dir, file), now.replaceAll("'./", "'../../"));
    flags = ['--host', dir];
  }
  const { red, said } = await gate([...flags, '--only', due]);
  const why = said.split('\n').find((l) => l.includes(': FAIL'))?.replace(/^.*?FAIL \(/, '').slice(0, 150);
  return red.includes(due) ? `CAUGHT ${name} by ${due}: ${why}` : `MISSED ${name}, due ${due}: red ${red.join(', ')}`;
}
if (list) {
  console.log(PLANTS.map(([name, , file, what, due]) => `${name.padEnd(24)}${file.padEnd(18)}${due.padEnd(12)}${what}`)
    .join('\n'));
  process.exit(0);
}
let green = true;
if (sound) {
  const { red } = await gate([]);
  green = !red.length;
  console.log(`the text without a fault: ${green ? 'green' : `red ${red.join(', ')}`}`);
}
const todo = PLANTS.filter((p) => !argv.length || argv.includes(p[0])), out = [];
await Promise.all(Array.from({ length: side }, async () => {
  for (let p = todo.shift(); p; p = todo.shift()) {
    const said = await planted(p);
    console.log(said);
    out.push(said);
  }
}));
const caught = out.filter((l) => l.startsWith('CAUGHT')).length;
console.log(`S4a plants: ${caught}/${out.length}`);
process.exit(green && caught === out.length ? 0 : 1);
