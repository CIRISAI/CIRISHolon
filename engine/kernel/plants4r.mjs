// The planted faults of what pulls an arm (briefs/PULLS.md, part 5): the answer, 3; the columns and the targets, 3;
// the words, 3; the own word, 1; the solves and the rows, 2.
// A fault is an edit of a copy of a file, each text of it of one match: a fragment of src_s4r/, or scripts4r.mjs,
// which lays the solves and the rows. A fragment's module is built under its own name and gate4r.mjs is run on it,
// without the cost and the forming of the whole file. A host's fault runs the gate in a folder of links to this
// one's files with the edited host in the place of its link, on the module with no fault. The gate's part a comes
// first, and part b, the formings, where part a has nothing new in red. A fault is caught when a test is red that the
// module with no fault has green. A plant that nothing catches is a missing test. The module with no fault is built
// and read first, and what it has red is told.
// usage: node plants4r.mjs [name ...] [--edits] [--workers n]
// A row is the fault's name, the brief's words, the file, and the edit: each text as it stands and the text in its
// place. A row whose text does not match once is told as NO EDIT and is not caught. --workers modules are gated side
// by side, 1 where it is not named. --edits matches the texts and builds nothing.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), P = '9r_pulls4.wat', H = 'scripts4r.mjs';
const REST = `(f64.mul (local.get $c) (f64.load offset=224 (i32.add (global.get $RNUM4) (local.get $k))))`;
const AT_REST = `(f64.add (f64.load offset=0 (i32.add (local.get $p) (local.get $k)))
          ${REST})`;
const APART = `(f64.store offset=8 (local.get $to)
    (f64.sub (f64x2.extract_lane 0 (local.get $y0)) (f64x2.extract_lane 0 (local.get $y4))))`;
const LAST = '(f64.sub (local.get $e) (call $r_feel (local.get $q)))';
const TWO = '(f64.sub (f64.load offset=224 (local.get $row)) (f64.load offset=216 (local.get $row)))';
const PLANTS = [
  // the answer
  ['curve_without_its_half', 'the curve without its half', P,
    '(f64x2.splat (f64.mul (f64.const 0.5) (local.get $c)))', '(f64x2.splat (local.get $c))'],
  ['rest_left_out_of_the_slope', '`δ` left out of the slope', P, AT_REST,
    '(f64.load offset=0 (i32.add (local.get $p) (local.get $k)))'],
  ['rest_the_other_way', '`δ` with the other sign', P, AT_REST, AT_REST.replace('f64.add', 'f64.sub')],
  // the columns and the targets
  ['odd_target_on_even_columns', 'an odd target formed on the even columns', P,
    '(if (i32.lt_u (local.get $t) (i32.const 4))\n    (then (call $r_even',
    '(if (i32.lt_u (local.get $t) (i32.const 6))\n    (then (call $r_even'],
  ['difference_as_the_sum', 'the difference of the arms with the sign of the sum', P, APART,
    APART.replace('f64.sub', 'f64.add')],
  ['far_pull_undamped', 'the far pull undamped', P,
    '(call $sf_finer (local.get $r) (f64.const 1.0) ', '(call $sf_finer (local.get $r) (f64.const 1000.0) '],
  // the words
  ['step_on_the_wider_part', 'the step on the aug-cc-pVTZ part', P,
    '(local.set $nb (i32.shl (call $r_many (i32.add (local.get $t) (i32.const 10))) (i32.const 3)))',
    '(local.set $nb (i32.shl (call $r_many (i32.add (local.get $t) (i32.const 16))) (i32.const 3)))'],
  ['triple_without_a_single', 'a triple\'s word without one of its singles', P, LAST, '(local.get $e)'],
  ['own_word_by_the_sum', 'the own word by the sum of its two solves', P, TWO, TWO.replace('f64.sub', 'f64.add')],
  // the own word's one number
  ['k_left_out', '`k` left out', P,
    '(f64.mul (f64.load offset=248 (global.get $RNUM4)) (f64.load offset=256 (global.get $RNUM4)))',
    '(f64.load offset=256 (global.get $RNUM4))'],
  // the solves and the rows, which the host lays
  ['lone_move_left_in', 'the lone water\'s move left in', H, '.map((x, k) => (x - l[0]) - own[k])',
    '.map((x) => x - l[0])'],
  ['two_rows_in_two_folds', 'the pair\'s two rows in two folds', H,
    'for (let r = 0; r < columns[0].length; r++) columns.forEach((c) => out.push(c[r]));',
    'columns.forEach((c) => out.push(...c));'],
];
const run = (cmd, args) => new Promise((done) => {
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout: 600000 }, (err, out, e2) => {
    done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 });
  });
});
// the text of a file with a fault's edits in it, or why it takes none
function edited(file, edits) {
  const path = file === H ? join(here, H) : join(here, 'src_s4r', file);
  if (!fs.existsSync(path)) return { no: `${file} is absent` };
  let s = fs.readFileSync(path, 'utf8');
  for (let i = 0; i < edits.length; i += 2) {
    const n = s.split(edits[i]).length - 1;
    if (n !== 1) return { no: `${n} matches of ${JSON.stringify(edits[i].slice(0, 60))}` };
    s = s.replace(edits[i], () => edits[i + 1]);
  }
  return { s };
}
// a plant's reds. known are the module's own with no fault, or null where it is that module, which is read whole
async function plant([name, , file, ...edits], known) {
  // its own name, so that builds side by side stage apart
  const own = `plant4r_${name}`, dir = join(here, 'build', own), wasm = join(dir, `${own}.wasm`), red = [];
  const clear = () => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `src_s4r_${own}`), { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `${own}.wat`), { force: true });
  };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  const { s, no } = file ? edited(file, edits) : {};
  if (no) { clear(); return { name, say: `NO EDIT ${name}: ${no}` }; }
  let gate = ['gate4r.mjs', wasm];
  if (file === H) {
    // links to every file of this folder, and the edited host
    for (const f of fs.readdirSync(here)) if (f !== 'build' && f !== H) fs.symlinkSync(join(here, f), join(dir, f));
    fs.writeFileSync(join(dir, H), s);
    gate = ['--preserve-symlinks', '--preserve-symlinks-main', join(dir, 'gate4r.mjs')];
  } else {
    for (const f of fs.readdirSync(join(here, 'src_s4r'))) fs.copyFileSync(join(here, 'src_s4r', f), join(dir, f));
    if (file) fs.writeFileSync(join(dir, file), s);
    const b = await run('bash', ['build_s4r.sh', wasm, dir]);
    if (b.code) { clear(); return { name, say: `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}` }; }
  }
  for (const part of ['a', 'b']) {
    const g = await run(process.execPath, [...gate, '--no-cost', '--no-whole', '--part', part]);
    if (!/^S4r kernel gates: /m.test(g.out)) {
      clear();
      return { name, say: `NO GATE ${name}: ${String(g.e2 || g.out || g.code).trim().split('\n').pop()}` };
    }
    red.push(...[...g.out.matchAll(/^(R\d) [^:]*: FAIL/gm)].map((m) => m[1]));
    if (known && red.some((r) => !known.includes(r))) break;
  }
  clear();
  return { name, red };
}
const args = process.argv.slice(2), at = args.indexOf('--workers');
const workers = at < 0 ? 1 : Number(args.splice(at, 2)[1]), named = args.filter((a) => a !== '--edits');
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const unknown = named.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`plants4r: no fault is named ${unknown.join(', ')}`); process.exit(1); }
if (args.includes('--edits')) {
  const no = todo.map(([name, , file, ...e]) => [name, edited(file, e).no]).filter(([, why]) => why);
  no.forEach(([name, why]) => console.log(`NO EDIT ${name}: ${why}`));
  console.log(`S4r edits: ${todo.length - no.length}/${todo.length} match once`);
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
console.log(`S4r plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
