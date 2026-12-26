// The planted faults of the third in a wider space and past second order (briefs/DEEP.md, part 5). Each edit is one
// match in a copy of src_s4w/ or src_s4c/; the module is built and gate4w.mjs runs its parts on it with --small:
// without the times, the older pins' longest scripts and every solve of three waters in a wide space. The two texts
// without a fault go first, and a test that is red on them catches nothing. A plant that nothing catches is a missing
// test. "W1 bits" is red on almost any fault, so a line names every test that is.
// usage: node plants4w.mjs [name ...]
//        node plants4w.mjs 1/3       every third plant from the first, to run the parts side by side
//        node plants4w.mjs --list    what each plant changes
//        --side n                    how many stand side by side, 2 where none is named
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { here } from './scripts4w.mjs';

const argv = process.argv.slice(2);
const option = (name, or) => (argv.includes(name) ? argv.splice(argv.indexOf(name), 2)[1] : or);
const side = +option('--side', 2);
const FOLDER = { wide: 'src_s4w', deep: 'src_s4c' }, BUILD = { wide: 'build_s4w.sh', deep: 'build_s4c.sh' };
const M = '00_memory.wat', A = '01_amps.wat', W = '97w_third4.wat', D = '97bz_deep4.wat';
// a page more at both ends of the memory
const page = (t) => t.replace(/(\(memory \(export "memory"\)) (\d+) (\d+)\)/,
  (_, head, least, most) => `${head} ${+least + 1} ${+most + 1})`);
const RULE = '(f64.mul (f64.const 0.75) (f64.sub (local.get $c) (local.get $c1)))';
// name; the module; the fragment; the fault; its edit: the one match and what takes its place, or a function of the
// whole text
const PLANTS = [
  ['pair_in_its_own', 'wide', W, "A and B are solved in the two's own functions",
    '(i64.const 0x77675737472717)', '(i64.const 0x77675733472717)'],
  ['pair_in_its_own_deep', 'deep', D, "A and B are solved in the two's own functions",
    '(i64.const 0x77675737472717)', '(i64.const 0x77675733472717)'],
  ['rule_on_the_field', 'wide', W, "the 3/4 is laid on the field's last step too", RULE,
    `(f64.add ${RULE}
        (f64.mul (f64.const 0.75) (f64.sub (local.get $f) (local.get $f1))))`],
  ['rule_left_out', 'wide', W, 'the limit is the wider space as solved', '(f64.const 0.75)', '(f64.const 0.0)'],
  ['spaces_exchanged', 'wide', W, 'aug-cc-pVTZ goes first, and aug-cc-pVDZ stands for the wider',
    '(i32.store offset=512 (local.get $h) (local.get $s))',
    '(i32.store offset=512 (local.get $h) (i32.sub (i32.const 3) (local.get $s)))'],
  ['space_left_standing', 'wide', W, 'aug-cc-pVTZ stands after the call',
    `(i32.store offset=512 (local.get $h) (local.get $stood))
  (call $b_zero`, '(call $b_zero'],
  ['level_off_twice', 'deep', D, "C's level leaves with AC and with BC, and is not added again",
    '(f64.load offset=232 (local.get $h))', '(f64.const 0.0)'],
  ['reach_at_second_order', 'deep', D, 'the seven solves end at second order',
    '(i32.load offset=516 (local.get $h))', '(i32.const 1)'],
  ['function_short', 'wide', M, 'the module takes 275 functions',
    '(global $FUNLIM4B  i32 (i32.const 276))', '(global $FUNLIM4B  i32 (i32.const 275))'],
  ['empty_one_short', 'deep', M, 'the module takes 117 empty orbitals',
    '(global $VOIDLIM4B i32 (i32.const 118))', '(global $VOIDLIM4B i32 (i32.const 117))'],
  ['region_on_its_neighbour', 'wide', M, '$PUSH4L begins where $SIDE4L does',
    '(global $PUSH4L  i32 (i32.const 0x8D78600))', '(global $PUSH4L  i32 (i32.const 0x8D78540))'],
  ['region_on_its_neighbour_deep', 'deep', A, '$PVA4 begins where $KVA4 does',
    '(global $PVA4    i32 (i32.const 0x5FD50640))', '(global $PVA4    i32 (i32.const 0x5FD35300))'],
  ['one_page_more', 'wide', M, 'the memory has one page more', page],
  ['one_page_more_deep', 'deep', M, 'the memory has one page more', page],
];
const run = (cmd, args, timeout = 0) => new Promise((done) => {
  const told = (err, out, err2) => done({ code: err ? err.code ?? 'time' : 0, out, err: err2 });
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout, maxBuffer: 1 << 26 }, told);
});
const text = (kind, file) => fs.readFileSync(join(here, FOLDER[kind], file), 'utf8');
// a copy of the text with one fragment changed, built and gated: the build's last word if it fails, else the red
// tests. A build stages its fragments by its output's name, so each copy has a name of its own. The copies stay in
// build/ from run to run: a copy takes the place of the last one, and nothing is removed.
const MINUTES = 12;
async function gated(name, kind, file, changed) {
  const id = `plant4w_${name}`, dir = join(here, 'build', id), wasm = join(dir, `${id}.wasm`);
  fs.cpSync(join(here, FOLDER[kind]), dir, { recursive: true });
  fs.writeFileSync(join(dir, file), changed);
  const b = await run('bash', [BUILD[kind], wasm, dir]);
  if (b.code) return { failed: b.err.trim().split('\n').pop(), red: [] };
  const flags = [`--${kind}`, wasm, '--small', '--only', kind, '--workers', '1'];
  const g = await run(process.execPath, ['gate4w.mjs', ...flags], 60000 * MINUTES);
  const red = [...g.out.matchAll(/^(W\d [\w ]+), [^:]*: FAIL/gm)].map((m) => m[1]);
  if (!g.out.includes('S4w kernel gates')) red.push(g.code === 'time' || g.code === null
    ? `no end in ${MINUTES} minutes` : 'no start');
  return { red };
}
const sound = {};
async function plant([name, kind, file, , from, to]) {
  const was = text(kind, file), whole = typeof from === 'function';
  const now = whole ? from(was) : was.replace(from, () => to), n = whole ? 1 : was.split(from).length - 1;
  if (n !== 1 || now === was) return `NO EDIT ${name}: ${whole ? 'not one match' : `${n} matches`}`;
  const { failed, red } = await gated(name, kind, file, now);
  const by = red.filter((test) => !sound[kind].red.includes(test));
  if (failed) return `NO BUILD ${name}: ${failed}`;
  return by.length ? `CAUGHT ${name}: red ${by.join(', ')}` : `MISSED ${name}`;
}
const part = argv[0]?.match(/^(\d+)\/(\d+)$/);
if (argv[0] === '--list') {
  console.log(PLANTS.map(([name, kind, file, what]) => `${name.padEnd(30)}${kind.padEnd(6)}${file.padEnd(18)}${what}`)
    .join('\n'));
  process.exit(0);
}
const todo = PLANTS.filter((p, i) => (part ? i % +part[2] === +part[1] - 1 : !argv.length || argv.includes(p[0])));
const out = [];
let green = true;
for (const kind of Object.keys(FOLDER)) {
  sound[kind] = await gated(`none_${kind}${part ? `_${part[1]}` : ''}`, kind, M, text(kind, M));
  const { failed, red } = sound[kind], well = !failed && !red.length;
  green &&= well;
  console.log(`the ${kind} text without a fault: ${well ? 'green' : failed ?? `red ${red.join(', ')}`}`);
}
for (let i = 0; i < todo.length; i += side) {
  const said = await Promise.all(todo.slice(i, i + side).map(plant));
  console.log(said.join('\n'));
  out.push(...said);
}
const caught = out.filter((l) => l.startsWith('CAUGHT')).length;
console.log(`S4w plants: ${caught}/${todo.length}`);
process.exit(green && caught === todo.length ? 0 : 1);
