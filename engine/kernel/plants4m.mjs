// The planted faults of the summed pull (briefs/SUMMED.md, part 5): the answer on twenty states, 5; the columns and
// the own pull, 3; a molecule's sums, 4.
// A fault is an edit of a copy of src_s4m/9s_summed4.wat, a text of it of one match. Its module is built under its own
// name and gate4m.mjs is run on it, without the cost and without S4r's own gate. A fault is caught when a test is
// red that the module with no fault has green. A plant that nothing catches is a missing test. The module with no
// fault is built and read first, and what it has red is told.
// usage: node plants4m.mjs [name ...] [--edits]
// A row is the fault's name, the brief's words, and the edit: the text as it stands and the text in its place. A row
// whose text does not match once is told as NO EDIT and is not caught. --edits matches the texts and builds nothing.
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), P = '9s_summed4.wat';
const HALF = `(f64.mul (f64.mul (f64.const 0.5) (f64.load offset=24 (i32.add (local.get $v) (local.get $k))))
                (f64.load offset=9792`;
const REST = `(f64.add (f64.load offset=0 (i32.add (local.get $v) (local.get $k)))
            (f64.mul (f64.load offset=24 (i32.add (local.get $v) (local.get $k)))
              (f64.load offset=8 (i32.add (global.get $MNUM4) (local.get $k)))))`;
const SECOND = '(f64.mul (f64.load offset=0 (i32.add (local.get $a) (local.get $q))) (local.get $bp))';
const SINGLE = '(then (local.set $t (f64.sub (local.get $t) (call $r_told (i32.add (local.get $w) (i32.const 0x9E00)))))))';
const JOIN = '  (call $a_add (i32.add (local.get $w) (i32.const 0x9D40)))  ;; OW\n';
const PLANTS = [
  // the answer on twenty states
  ['curve_without_its_half', 'the curve without its half', HALF, HALF.replace('(f64.const 0.5)', '(f64.const 1.0)')],
  ['rest_left_out_of_the_slope', 'the rest\'s move left out of the slope', REST,
    '(f64.load offset=0 (i32.add (local.get $v) (local.get $k)))'],
  ['one_sweep', 'one sweep in the stead of ten', '(br_if $sweeps (i32.lt_u (local.get $sweep) (i32.const 10))))',
    '(br_if $sweeps (i32.lt_u (local.get $sweep) (i32.const 1))))'],
  ['turn_the_other_way', 'the turn of a negative angle with the other sign', '(f64.div (f64.const -1.0)',
    '(f64.div (f64.const 1.0)'],
  ['highest_level', 'the highest of the diagonal', '(if (f64.lt (local.get $x) (local.get $low))',
    '(if (f64.gt (local.get $x) (local.get $low))'],
  // the columns and the own pull
  ['column_without_its_second_product', 'a column of one kind without its second product', SECOND, '(f64.const 0.0)'],
  ['neighbours_exchanged', 'what 1 gathers of 2 in the place of what 2 gathers of 1',
    '(local.set $e (i32.add (local.get $a) (i32.const 2176)))', '(local.set $e (i32.add (local.get $a) (i32.const 2720)))'],
  ['difference_as_the_sum', 'the difference of the arms with the sign of the sum',
    '(f64.store offset=8 (local.get $o) (f64.sub (local.get $y0) (local.get $y4)))',
    '(f64.store offset=8 (local.get $o) (f64.add (local.get $y0) (local.get $y4)))'],
  // a molecule's sums
  ['own_pull_not_joined', 'the own pull left out of the sum', JOIN, ''],
  ['triple_without_a_single', 'a triple\'s word without one of its singles', SINGLE,
    '(then (drop (call $r_told (i32.add (local.get $w) (i32.const 0x9E00))))))'],
  ['far_water_kept', 'the far water\'s pull kept', `(if (i32.eqz (local.get $far))
      (then
        (local.set $t
          (f64.add`, `(if (i32.const 1)
      (then
        (local.set $t
          (f64.add`],
  ['held_added', 'what the words hold added to the level', '(f64.sub (local.get $a) (f64.load offset=0 (local.get $t))))',
    '(f64.add (local.get $a) (f64.load offset=0 (local.get $t))))'],
];
function edited([, , from, to]) {
  const text = fs.readFileSync(join(here, 'src_s4m', P), 'utf8'), n = text.split(from).length - 1;
  return n === 1 ? { text: text.replace(from, () => to) } : { no: `${n} matches` };
}
function gate(wasm) {
  const g = spawnSync(process.execPath, [join(here, 'gate4m.mjs'), wasm, '--no-cost', '--no-older'], {
    encoding: 'utf8', cwd: here });
  if (!/^S4m kernel gates: /m.test(g.stdout ?? '')) return null;
  return [...g.stdout.matchAll(/^(M\d) [^:]*: FAIL/gm)].map((m) => m[1]);
}
function plant(row) {
  const name = row[0], dir = join(here, 'build', `plant4m_${name}`), wasm = join(here, 'build', `plant4m_${name}.wasm`);
  const e = row[2] === null ? { text: null } : edited(row);
  if (e.no) return { name, say: `NO EDIT ${name}: ${e.no}` };
  fs.rmSync(dir, { recursive: true, force: true });
  fs.cpSync(join(here, 'src_s4m'), dir, { recursive: true });
  if (e.text !== null) fs.writeFileSync(join(dir, P), e.text);
  try { execFileSync('bash', [join(here, 'build_s4m.sh'), wasm, dir], { encoding: 'utf8', stdio: 'pipe' }); } catch (err) {
    return { name, say: `NO BUILD ${name}: ${String(err.stderr ?? err).trim().split('\n').pop()}` };
  }
  const red = gate(wasm);
  fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(wasm, { force: true });
  fs.rmSync(join(here, 'build', `src_s4m_plant4m_${name}`), { recursive: true, force: true });
  return red ? { name, red } : { name, say: `NO GATE ${name}` };
}
const args = process.argv.slice(2), named = args.filter((a) => a !== '--edits');
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
if (args.includes('--edits')) {
  const no = todo.map((p) => [p[0], edited(p).no]).filter(([, why]) => why);
  no.forEach(([name, why]) => console.log(`NO EDIT ${name}: ${why}`));
  console.log(`S4m edits: ${todo.length - no.length}/${todo.length} match once`);
  process.exit(no.length ? 1 : 0);
}
const control = plant(['control', 'no fault', null]);
if (!control.red) { console.log(`the module with no fault is not read: ${control.say}`); process.exit(1); }
if (control.red.length) console.log(`the module with no fault has ${control.red.join(', ')} red, and no fault is `
  + 'caught by them');
let caught = 0;
for (const row of todo) {
  const got = plant(row), red = got.red?.filter((g) => !control.red.includes(g));
  if (red?.length) caught += 1;
  console.log(got.red ? (red.length ? `CAUGHT ${got.name}: red ${red.join(',')}` : `MISSED ${got.name}: ${row[1]}`)
    : got.say);
}
console.log(`S4m plants: ${caught}/${todo.length}`);
process.exit(caught === todo.length ? 0 : 1);
