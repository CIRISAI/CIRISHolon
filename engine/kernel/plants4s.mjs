// The planted faults of the arms' shared answer (briefs/SHARED.md, part 5).
// A fault is an edit of a copy of src_s4s/9t_shared4.wat, a text of it of one match. Its module is built under its
// own name and gate4s.mjs is run on it, without the cost, without S4m's own gate and without Q4, which reads files.
// A fault is caught when a test is red that the module with no fault has green. A plant that nothing catches is a
// missing test. The module with no fault is built and read first, and what it has red is told. Four are built at
// once.
// usage: node plants4s.mjs [name ...] [--edits]
// A row is the fault's name, the brief's words, and the edit: the text as it stands and the text in its place. A row
// whose text does not match once is told as NO EDIT and is not caught. --edits matches the texts and builds nothing.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), P = '9t_shared4.wat';
const HALF = '(f64.mul (f64.const 0.5) (local.get $give))', RATIO = '(f64.sub (f64.const 1.0) (local.get $e))';
const PLANTS = [
  ['half_left_on', 'the half of what two share left on', HALF, '(f64.mul (f64.const 0.0) (local.get $give))'],
  ['half_taken_twice', 'the half taken twice', HALF, '(f64.mul (f64.const 1.0) (local.get $give))'],
  ['square_without_its_half', 'the square\'s part without its half',
    '(f64.mul (f64.mul (f64.const 0.5) (f64.mul (local.get $g) (f64.load offset=0xE08 (local.get $o))))',
    '(f64.mul (f64.mul (f64.const 1.0) (f64.mul (local.get $g) (f64.load offset=0xE08 (local.get $o))))'],
  ['second_lowest_state', 'the state\'s second lowest vector', '(call $t_means (local.get $at))',
    '(call $t_means (i32.add (local.get $at) (i32.const 1)))'],
  ['turns_not_kept', 'the turns not kept', '(br_if $kept (i32.lt_u (local.get $r) (i32.const 20))))',
    '(br_if $kept (i32.lt_u (local.get $r) (i32.const 1))))'],
  ['rest_left_out_of_a_growth', 'the rest\'s move left out of a growth',
    '(f64.store offset=0xD48 (local.get $o) (f64.add (local.get $d) (local.get $x)))',
    '(f64.store offset=0xD48 (local.get $o) (local.get $x))'],
  ['ratio_with_signs_exchanged', 'the ratio with the signs exchanged', RATIO,
    '(f64.sub (local.get $e) (f64.const 1.0))'],
  ['turning_inward', 'the turning\'s pull inward', '(local.set $f (f64.neg (local.get $f)))',
    '(local.set $f (local.get $f))'],
  ['turning_free_left_in', 'the turning\'s own free part left in',
    '(f64.sub (f64.sub (local.get $c) (local.get $b)) (local.get $t))', '(f64.sub (local.get $c) (local.get $b))'],
  ['line_without_its_constant', 'a line\'s constant left out',
    '(f64.add (f64.load offset=8 (local.get $n)) (f64.mul (f64.load offset=16 (local.get $n)) (local.get $a)))',
    '(f64.mul (f64.load offset=16 (local.get $n)) (local.get $a))'],
  ['two_words_exchanged', 'the triples\' two words exchanged',
    '(f64.add (f64.mul (f64.load offset=24 (global.get $TNUM4)) (local.get $a))',
    '(f64.add (f64.mul (f64.load offset=24 (global.get $TNUM4)) (local.get $b))'],
  ['pull_at_rest_left_on', 'the added pull at rest not taken off',
    '(call $t_slope (local.get $e) (i32.shl (local.get $a) (i32.const 1)) (local.get $h))',
    '(f64.mul (f64.const 0.0) (call $t_slope (local.get $e) (i32.shl (local.get $a) (i32.const 1)) (local.get $h)))'],
  ['spread_halved', 'the neighbours\' spread halved', '(f64.sub (local.get $b) (local.get $a)))  ;; SA word 48',
    '(f64.mul (f64.const 0.5) (f64.sub (local.get $b) (local.get $a))))  ;; SA word 48'],
];
const run = (cmd, args) => new Promise((done) => {
  execFile(cmd, args, { encoding: 'utf8', cwd: here, maxBuffer: 1 << 26 }, (err, out, bad) => done({ err, out,
    bad }));
});
function edited([, , from, to]) {
  const text = fs.readFileSync(join(here, 'src_s4s', P), 'utf8'), n = text.split(from).length - 1;
  return n === 1 ? { text: text.replace(from, () => to) } : { no: `${n} matches` };
}
async function plant(row) {
  const name = row[0], dir = join(here, 'build', `plant4s_${name}`), wasm = `${dir}.wasm`;
  const e = row[2] === null ? { text: null } : edited(row);
  if (e.no) return { name, say: `NO EDIT ${name}: ${e.no}` };
  fs.rmSync(dir, { recursive: true, force: true });
  fs.cpSync(join(here, 'src_s4s'), dir, { recursive: true });
  if (e.text !== null) fs.writeFileSync(join(dir, P), e.text);
  const built = await run('bash', [join(here, 'build_s4s.sh'), wasm, dir]);
  if (built.err) return { name, say: `NO BUILD ${name}: ${built.bad.trim().split('\n').pop()}` };
  const { out } = await run(process.execPath, [join(here, 'gate4s.mjs'), wasm, '--no-cost', '--no-older',
    '--no-solves']);
  fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(wasm, { force: true });
  fs.rmSync(join(here, 'build', `src_s4s_plant4s_${name}`), { recursive: true, force: true });
  if (!/^S4s kernel gates: /m.test(out)) return { name, say: `NO GATE ${name}` };
  return { name, red: [...out.matchAll(/^(Q\d) [^:]*: FAIL/gm)].map((m) => m[1]) };
}
const args = process.argv.slice(2), named = args.filter((a) => a !== '--edits');
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
if (args.includes('--edits')) {
  const no = todo.map((p) => [p[0], edited(p).no]).filter(([, why]) => why);
  no.forEach(([name, why]) => console.log(`NO EDIT ${name}: ${why}`));
  console.log(`S4s edits: ${todo.length - no.length}/${todo.length} match once`);
  process.exit(no.length ? 1 : 0);
}
fs.mkdirSync(join(here, 'build'), { recursive: true });
const control = await plant(['control', 'no fault', null]);
if (!control.red) { console.log(`the module with no fault is not read: ${control.say}`); process.exit(1); }
if (control.red.length) console.log(`the module with no fault has ${control.red.join(', ')} red, and no fault is `
  + 'caught by them');
const got = [], left = todo.map((row, i) => [row, i]);
await Promise.all([0, 1, 2, 3].map(async () => { while (left.length) { const [row, i] = left.shift();
  got[i] = await plant(row); } }));
let caught = 0;
got.forEach((g, i) => {
  const red = g.red?.filter((q) => !control.red.includes(q));
  if (red?.length) caught += 1;
  console.log(g.red ? (red.length ? `CAUGHT ${g.name}: red ${red.join(',')}` : `MISSED ${g.name}: ${todo[i][1]}`)
    : g.say);
});
console.log(`S4s plants: ${caught}/${todo.length}`);
process.exit(caught === todo.length ? 0 : 1);
