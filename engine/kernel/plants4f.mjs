// The planted faults of the triples' own pull (briefs/OWN.md, part 5).
// A fault is an edit of a copy of src_s4f/9z_own4.wat, a text of it of one match. Its module is built under its own
// name and gate4f.mjs is run on it, without S4s's own gate and without N5 and N6, which read files. A fault is caught
// when a test is red that the module with no fault has green. A plant that nothing catches is a missing test. The
// module with no fault is built and read first, and what it has red is told. Four are built at once.
// usage: node plants4f.mjs [name ...] [--edits]
// A row is the fault's name, the brief's words, and the edit: the text as it stands and the text in its place. A row
// whose text does not match once is told as NO EDIT and is not caught. --edits matches the texts and builds nothing.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), P = '9z_own4.wat';
const room = (f) => `(func $n_${f} (param $r2 f64) (result f64)\n  (local $r f64) (local $s f64) (local $u f64)\n  `
  + '(local.set $r (f64.sqrt (local.get $r2)))\n  (local.set $s ';
const RS = '(f64.load offset=48 (global.get $NNUM4)))', PAIR = '(call $n_bent (i32.const 2) (i32.const 1))';
const OWN = '(f64.neg (call $n_dot (i32.add (local.get $w) (i32.const 0x4A0)) (i32.add (local.get $w) '
  + '(i32.const 0xE00))))', JOIN = '(call $n_join (i32.add (global.get $MWRK4) (i32.const 0x9D40)))';
const TURN = '(call $n_turned (i32.add (local.get $w) (i32.const 0x188))';
const ODD = '(f64.sub (f64.load (local.get $w)) (f64.load offset=32 (local.get $w)))';
const PLANTS = [
  ['own_without_its_sign', 'own without its sign', OWN, OWN.replace('(f64.neg ', '(f64.abs ').replace('f64.abs',
    'f64.add (f64.const 0.0)')],
  ['first_with_one_neighbour', 'first with one neighbour', '(f64.store offset=0xC70 (local.get $n) (f64.add '
    + '(local.get $a) (local.get $b)))', '(f64.store offset=0xC70 (local.get $n) (local.get $a))'],
  ['bending_unturned', 'a neighbour\'s bending turned by the first water\'s axes', TURN, TURN.replace('0x188',
    '0x140')],
  ['a_pair_not_taken_off', 'a pair of seats not taken off', PAIR, `(f64.mul (f64.const 0.0) ${PAIR})`],
  ['own_and_first_left_in_rest', 'own and first left in rest',
    '(f64.sub (f64.sub (f64.sub (local.get $f) (local.get $o)) (local.get $a)) (local.get $b))', '(local.get $f)'],
  ['near_without_its_fall', 'near without its fall', '(f64.mul (local.get $a) (local.get $n1))', '(local.get $a)'],
  ['room_left_out_of_a_charge', 'the seat\'s room left out of b1', `${room('b1')}${RS}`,
    `${room('b1')}(f64.const 0.0))`],
  ['room_left_out_of_a_dipole', 'the seat\'s room left out of b2', `${room('b2')}${RS}`,
    `${room('b2')}(f64.const 0.0))`],
  ['bending_at_rest', 'a shape\'s bending at rest',
    '(call $n_turned (i32.add (local.get $w) (i32.const 0x140)) (i32.add (local.get $s) (i32.const 96))',
    '(call $n_turned (i32.add (local.get $w) (i32.const 0x140)) (i32.add (global.get $NNUM4) (i32.const 200))'],
  ['odd_with_the_evens_sign', 'an odd target with the even\'s sign', ODD, ODD.replace('f64.sub', 'f64.add')],
  ['joined_twice', 'the field\'s part added twice', JOIN, `${JOIN} ${JOIN}`],
  ['row_not_renewed', 'the kept row not renewed', '(i32.store (global.get $NWRK4) (local.get $row))',
    '(if (i32.eqz (i32.load (global.get $NWRK4))) (then (i32.store (global.get $NWRK4) (local.get $row))))'],
];
const run = (cmd, args) => new Promise((done) => {
  execFile(cmd, args, { encoding: 'utf8', cwd: here, maxBuffer: 1 << 26 }, (err, out, bad) => done({ err, out,
    bad }));
});
function edited([, , from, to]) {
  const text = fs.readFileSync(join(here, 'src_s4f', P), 'utf8'), n = text.split(from).length - 1;
  return n === 1 ? { text: text.replace(from, () => to) } : { no: `${n} matches` };
}
async function plant(row) {
  const name = row[0], dir = join(here, 'build', `plant4f_${name}`), wasm = `${dir}.wasm`;
  const e = row[2] === null ? { text: null } : edited(row);
  if (e.no) return { name, say: `NO EDIT ${name}: ${e.no}` };
  fs.rmSync(dir, { recursive: true, force: true });
  fs.cpSync(join(here, 'src_s4f'), dir, { recursive: true });
  if (e.text !== null) fs.writeFileSync(join(dir, P), e.text);
  const built = await run('bash', [join(here, 'build_s4f.sh'), wasm, dir]);
  if (built.err) return { name, say: `NO BUILD ${name}: ${built.bad.trim().split('\n').pop()}` };
  const { out } = await run(process.execPath, [join(here, 'gate4f.mjs'), wasm, '--no-older', '--no-runs']);
  fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(wasm, { force: true });
  fs.rmSync(join(here, 'build', `src_s4f_plant4f_${name}`), { recursive: true, force: true });
  if (!/^S4f kernel gates: /m.test(out)) return { name, say: `NO GATE ${name}` };
  return { name, red: [...out.matchAll(/^(N\d) [^:]*: FAIL/gm)].map((m) => m[1]) };
}
const args = process.argv.slice(2), named = args.filter((a) => a !== '--edits');
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
if (args.includes('--edits')) {
  const no = todo.map((p) => [p[0], edited(p).no]).filter(([, why]) => why);
  no.forEach(([name, why]) => console.log(`NO EDIT ${name}: ${why}`));
  console.log(`S4f edits: ${todo.length - no.length}/${todo.length} match once`);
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
console.log(`S4f plants: ${caught}/${todo.length}`);
process.exit(caught === todo.length ? 0 : 1);
