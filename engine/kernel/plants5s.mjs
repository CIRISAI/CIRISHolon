// The planted faults of the fine law (briefs/FINE.md, part 5): the near third, 5; the pair's own numbers, 2; the
// forming, 3; the far third, 1; the second word of a contact, 1; the clock, 1.
// A fault is an edit of a copy of src_s5s/, each text of it of one match, or of the count that the row names. The
// module is built under its own name and gate5s.mjs is run on it, without the cost, the older scripts and the forming
// of the whole file: its part a first, and part b, the walks, where part a has nothing new in red. A fault is caught
// when a test is red that the module with no fault has green. A plant that nothing catches is a missing test. The
// module with no fault is built and read first, and what it has red is told.
// usage: node plants5s.mjs [name ...] [--edits] [--workers n]
// A row is the fault's name, the brief's words, the file, and the edit: each text as it stands and the text in its
// place. A row whose text does not match once is told as NO EDIT and is not caught. The clock's fault edits no file:
// it is a word to the gate, whose walks alone read it. --workers modules are gated side by side, 1 where it is not
// named. --edits matches the texts and builds nothing.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const A = '9i_fine5.wat', B = '9k_field5.wat', F = '9e_form5.wat', L = '9l_law7.wat', T = '9o_turn5.wat';
// every match of a text, where there are as many as the row says
const each = (n, was, now) => (s) => (s.split(was).length - 1 === n ? s.replaceAll(was, () => now) : s);
const CLOSED = '(f64.sub (f64.load offset=0 (local.get $from)) (f64.load offset=11472 (local.get $from)))';
const UNIT = '(i32.load offset=8 (local.get $u))';   // the fold of a unit of a room
const PLANTS = [
  // the near third: the squares, the field's nine, the switch, the sources, the sizes of a contact
  ['own_square_left_in', 'an own square left in', L, CLOSED,
    '(f64.neg (f64.load offset=11472 (local.get $from)))'],
  ['pairs_square_as_the_thirds', '`D` with the third\'s sign', L, CLOSED, CLOSED.replace('f64.sub', 'f64.add')],
  ['near_look_at_the_far_field', 'the field\'s nine of the near look at the far one', A,
    '(select (i32.add (global.get $UFN5) (local.get $row))', '(select (i32.add (global.get $UFW5) (local.get $row))'],
  ['own_square_not_switched', 'the switch of the nine left out of the own square', A,
    '(f64x2.mul (f64x2.mul (local.get $q) (local.get $q)) (local.get $me))', '(local.get $me)',
    '(local.set $u (f64x2.mul (local.get $p) (local.get $q)))', '(local.set $u (local.get $p))'],
  // there and back alike, so that the force stays the energy's slope
  ['sources_field_uphill', 'a source\'s field with the potential\'s sign', B, (s) => each(18,
    '(v128.const f64x2 -300.0 -300.0)', '(v128.const f64x2 300.0 300.0)')(each(17,
    '(v128.const f64x2 -100.0 -100.0)', '(v128.const f64x2 100.0 100.0)')(s))],
  ['second_size_first_slope', 'the second size with the first one\'s slope', A,
    '(f64x2.mul (v128.const f64x2 1.5 1.5) (local.get $sw))', '(local.get $sw)'],
  // the pair's own numbers
  ['turning_without_its_sign', 'a turning\'s `b` without its sign', T,
    '(v128.const f64x2 1.0 -1.0)))\n  (local.set $b', '(v128.const f64x2 1.0 1.0)))\n  (local.set $b'],
  ['finer_pull_undamped', 'the finer pull undamped', T, ...[6, 8, 10].flatMap((n) => [
    `(local.set $d${n} (f64.sub (f64.const 1.0) (f64.mul (local.get $e) (local.get $h))))`,
    `(local.set $d${n} (f64.const 1.0))`])],
  // the forming
  ['slope_row_by_w', 'the slope row by `w`', F,
    '(f64.mul (local.get $w) (f64.sqrt (f64.load offset=560 (global.get $SW5))))', '(local.get $w)'],
  // a twin's second row is told by the numbers of the next fold, which the twin itself has formed
  ['folds_by_the_row', 'the folds by the row and not the twin', F,
    `(call $sf_reads (i32.add (i32.load offset=0 (local.get $u)) (i32.const 256))\n            ${UNIT}`,
    `(call $sf_reads (i32.add (i32.load offset=0 (local.get $u)) (i32.const 256))
            (i32.rem_u (i32.add ${UNIT} (i32.const 1)) (i32.const 10))`],
  ['liquids_rows_left_out', 'the liquid\'s rows left out', F, '(local.set $n (call $sf_liquid (local.get $f)))',
    '(local.set $n (i32.const 0))'],
  // the far third
  ['c9_by_the_bending', '`C9` by the bending times the pull', L,
    '(f64.store offset=72 (local.get $w) (f64.load offset=104 (global.get $SNUM5)))',
    `(f64.store offset=72 (local.get $w)
    (f64.mul (f64.mul (f64.const 0.25) (f64.load offset=288 (local.get $rec)))
      (f64.add (f64.add (f64.load offset=16 (global.get $SNUM5)) (f64.load offset=24 (global.get $SNUM5)))
        (f64.load offset=32 (global.get $SNUM5)))))`],
  // the clock, as the kernel's own pick has it: the far look's kick feeds the fastest turnings
  ['whole_look_at_every_second_step', 'a whole look at every second step', null, { gate: ['--steps', '2'] }],
];
const run = (cmd, args) => new Promise((done) => {
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout: 600000 }, (err, out, e2) => {
    done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 });
  });
});
// the text of a file with a fault's edits in it, or why it takes none
function edited(file, edits) {
  if (!file) return {};
  const path = join(here, 'src_s5s', file);
  if (!fs.existsSync(path)) return { no: `${file} is absent` };
  const was = fs.readFileSync(path, 'utf8');
  let s = was;
  if (typeof edits[0] === 'function') s = edits[0](s);
  else for (let i = 0; i < edits.length; i += 2) {
    const n = s.split(edits[i]).length - 1;
    if (n !== 1) return { no: `${n} matches of ${JSON.stringify(edits[i].slice(0, 60))}` };
    s = s.replace(edits[i], () => edits[i + 1]);
  }
  return s === was ? { no: 'the text is as it was' } : { s };
}
// a plant's reds. known are the module's own with no fault, or null where it is that module, which is read whole
async function plant([name, , file, ...edits], known) {
  // its own name, so that builds side by side stage apart
  const own = `plant5s_${name}`, dir = join(here, 'build', own);
  const clear = () => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `src_s5s_${own}`), { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `${own}.wat`), { force: true });
  };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s5s'))) fs.copyFileSync(join(here, 'src_s5s', f), join(dir, f));
  if (file) {
    const { s, no } = edited(file, edits);
    if (no) { clear(); return { name, say: `NO EDIT ${name}: ${no}` }; }
    fs.writeFileSync(join(dir, file), s);
  }
  const wasm = join(dir, `${own}.wasm`), b = await run('bash', ['build_s5s.sh', wasm, dir]), red = [];
  if (b.code) { clear(); return { name, say: `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}` }; }
  const asked = edits[0]?.gate ?? [];
  for (const part of asked.length ? ['b'] : ['a', 'b']) {
    const g = await run(process.execPath, ['gate5s.mjs', wasm, '--no-cost', '--no-older', '--no-whole', '--part',
      part, ...asked]);
    if (!/^S5s kernel gates: /m.test(g.out)) {
      clear();
      return { name, say: `NO GATE ${name}: ${String(g.e2 || g.out || g.code).trim().split('\n').pop()}` };
    }
    red.push(...[...g.out.matchAll(/^(S\d) [^:]*: FAIL/gm)].map((m) => m[1]));
    if (known && red.some((r) => !known.includes(r))) break;
  }
  clear();
  return { name, red };
}
const args = process.argv.slice(2), at = args.indexOf('--workers');
const workers = at < 0 ? 1 : Number(args.splice(at, 2)[1]), named = args.filter((a) => a !== '--edits');
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const unknown = named.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`plants5s: no fault is named ${unknown.join(', ')}`); process.exit(1); }
if (args.includes('--edits')) {
  const no = todo.map(([name, , file, ...e]) => [name, edited(file, e).no]).filter(([, why]) => why);
  no.forEach(([name, why]) => console.log(`NO EDIT ${name}: ${why}`));
  console.log(`S5s edits: ${todo.length - no.length}/${todo.length} match once`);
  process.exit(no.length ? 1 : 0);
}
const control = await plant(['control', 'no fault', null], null);
if (!control.red) { console.log(`the module with no fault is not read: ${control.say}`); process.exit(1); }
const known = control.red;
if (known.length) console.log(`the module with no fault has ${known.join(', ')} red, and no fault is caught by them`);
const out = [], left = [...todo.keys()];
await Promise.all(Array.from({ length: workers }, async () => {
  while (left.length) {
    const i = left.shift(), got = await plant(todo[i], known), red = got.red?.filter((g) => !known.includes(g));
    const say = red?.length ? `CAUGHT ${got.name}: red ${red.join(',')}` : `MISSED ${got.name}: ${todo[i][1]}`;
    out[i] = red ? { ...got, red, say } : got;
    console.log(out[i].say);
  }
}));
const caught = out.filter((o) => o.red?.length), sole = {};
for (const o of caught) if (o.red.length === 1) sole[o.red[0]] = (sole[o.red[0]] ?? 0) + 1;
const alone = Object.entries(sole).sort().map(([g, n]) => `${g} ${n}`).join(', ');
console.log(`caught by one test alone: ${alone || 'none'}`);
console.log(`S5s plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
