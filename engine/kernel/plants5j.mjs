// The planted faults of the joined law (briefs/JOINED.md, part 5): the seat, 3; the fits, 3; the field's cloud, 3;
// the far pull and its sheets, 3.
// A fault is an edit of a copy of src_s5j/, each text of it of one match, or of the count that the row names. The
// module is built under its own name and gate5j.mjs is run on it, without the cost and the older gate. A fault is
// caught when a test is red that the module with no fault has green. A plant that nothing catches is a missing test.
// The module with no fault is built and read first, and what it has red is told.
// usage: node plants5j.mjs [name ...] [--edits]
// A row is the fault's name, the brief's words, the file, and the edit: each text as it stands and the text in its
// place. A row whose text does not match once is told as NO EDIT and is not caught. Two modules are gated side by
// side. --edits matches the texts and builds nothing.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const J = '9w_seat5.wat', W = '99_water5.wat', Q = '9q_fit5y.wat';
// every match of a text, where there are as many as the row says
const each = (n, was, now) => (s) => (s.split(was).length - 1 === n ? s.replaceAll(was, () => now) : s);
const both = (f, g) => (s) => { const t = f(s), u = g(t); return t === s || u === t ? s : u; };
const PLANTS = [
  // the seat
  ['seat_on_the_other_side', 'the seat on the other side', J,
    '(local.set $w (f64.load offset=80 (global.get $JROW5)))  ;; p0',
    '(local.set $w (f64.neg (f64.load offset=80 (global.get $JROW5))))  ;; p0'],
  ['w_for_2w', '`w` for `2w`', J,
    '(f64.sub (f64.const 1.0) (f64.mul (f64.const 2.0) (local.get $w))))  ;; v',
    '(f64.sub (f64.const 1.0) (local.get $w)))  ;; v'],
  ['push_left_on_the_seat', 'the push left on the seat', J, both(
    each(2, '(local.set $wg (f64x2.mul (v128.load64_splat offset=0 (global.get $JPASS5)) (local.get $g)))',
      '(local.set $wg (v128.const f64x2 0.0 0.0))'),
    each(2, '(local.set $wz (f64.mul (f64.load offset=0 (global.get $JPASS5)) (local.get $gz)))',
      '(local.set $wz (f64.const 0.0))'))],
  // the fits
  ['walls_at_the_seat', 'the walls read at the seat', Q,
    '(local.set $r (f64.sqrt (call $yf_square (local.get $pa) (local.get $pb))))',
    '(local.set $r (f64.sqrt (call $yf_square (local.get $sa) (local.get $sb))))'],
  ['oxygens_field_in_a_fit', 'the oxygen\'s field left in a fit', Q,
    '(local.set $rs (f64.sqrt (call $yf_square (local.get $sa) (local.get $sb))))',
    '(local.set $rs (local.get $r))'],
  ['the_8_left_in_the_fit', 'the 8 left in the fit', Q,
    '(call $yf_contacts (local.get $row) (local.get $co) (f64.load offset=80 (global.get $YMAP5)))',
    '(call $yf_contacts (local.get $row) (local.get $co) (f64.const 8.0))',
    '(local.get $rate) (f64.load offset=80 (global.get $YMAP5))', '(local.get $rate) (f64.const 8.0)'],
  // the cloud
  ['one_text_left_shifted', 'one of the three texts left shifted', W,
    `(if (local.get $cloud)\n${' '.repeat(30)}(then\n${' '.repeat(32)};; the cloud, the scalar`,
    `(if (i32.const 0)\n${' '.repeat(30)}(then\n${' '.repeat(32)};; the cloud, the scalar`],
  ['5_25_made_5', '5.25 made 5.0', J, '(f64x2.sub (v128.const f64x2 5.25 5.25)',
    '(f64x2.sub (v128.const f64x2 5.0 5.0)'],
  ['own_without_its_pairs', '`j_own` without its pairs', J,
    '(local.set $own (f64.mul (f64.mul (local.get $q0) (local.get $q1)) (local.get $at)))',
    '(local.set $own (f64.const 0.0))',
    '(call $j_cloud (f64.mul (local.get $h) (local.get $h)))', '(f64.const 0.0)'],
  // the far pull and its sheets
  ['far_pulls_sign', 'the far pull\'s sign', J, '(local.set $p0 (f64.load offset=160 (global.get $JPASS5)))  ;; p0',
    '(local.set $p0 (f64.neg (f64.load offset=160 (global.get $JPASS5))))  ;; p0'],
  // a sheet pulls alike under 12 bohr, so that a molecule's own is its number of words at the height 0
  ['sheets_own_molecule_left_out', 'the sheet\'s own molecule left out', J,
    '(f64.store offset=8 (global.get $JW5) (f64.mul (local.get $ca) (local.get $sum)))',
    '(f64.store offset=8 (global.get $JW5) (f64.mul (local.get $ca) (f64.sub (local.get $sum) (f64.mul '
    + '(f64.convert_i32_u (local.get $n)) (f64.load offset=32768 (global.get $JTAB5))))))'],
  ['sheet_at_the_near_clock', 'the sheet at the near clock', W,
    '(i32.or (i32.eqz (local.get $split)) (f64.ne (local.get $wf) (f64.const 0.0))))\n    (then\n      '
    + '(call $j_sheets', '(i32.const 1))\n    (then\n      (call $j_sheets',
    '(call $j_sheets (local.get $n) (select (local.get $wf) (f64.const 1.0) (local.get $split)))',
    '(call $j_sheets (local.get $n) (f64.const 1.0))'],
];
const run = (cmd, args) => new Promise((done) => {
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout: 400000 }, (err, out, e2) => {
    done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 });
  });
});
// the text of a file with a fault's edits in it, or why it takes none
function edited(file, edits) {
  const path = join(here, 'src_s5j', file);
  if (edits[0] === null) return { no: `no text of ${file} is named` };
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
async function plant([name, , file, ...edits]) {
  // its own name, so that builds side by side stage apart
  const own = `plant5j_${name}`, dir = join(here, 'build', own);
  const clear = () => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `src_s5j_${own}`), { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `${own}.wat`), { force: true });
  };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s5j'))) fs.copyFileSync(join(here, 'src_s5j', f), join(dir, f));
  if (file) {
    const { s, no } = edited(file, edits);
    if (no) { clear(); return { name, say: `NO EDIT ${name}: ${no}` }; }
    fs.writeFileSync(join(dir, file), s);
  }
  const wasm = join(dir, `${own}.wasm`), b = await run('bash', ['build_s5j.sh', wasm, dir]);
  if (b.code) { clear(); return { name, say: `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}` }; }
  const g = await run(process.execPath, ['gate5j.mjs', wasm, '--no-cost', '--no-older']);
  const red = [...g.out.matchAll(/^(J\d) [^:]*: FAIL/gm)].map((m) => m[1]);
  clear();
  if (!/^S5j kernel gates: /m.test(g.out)) {
    return { name, say: `NO GATE ${name}: ${String(g.e2 || g.out || g.code).trim().split('\n').pop()}` };
  }
  return { name, red };
}
const args = process.argv.slice(2), named = args.filter((a) => a !== '--edits');
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const unknown = named.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`plants5j: no fault is named ${unknown.join(', ')}`); process.exit(1); }
if (args.includes('--edits')) {
  const no = todo.map(([name, , file, ...e]) => [name, edited(file, e).no]).filter(([, why]) => why);
  no.forEach(([name, why]) => console.log(`NO EDIT ${name}: ${why}`));
  console.log(`S5j edits: ${todo.length - no.length}/${todo.length} match once`);
  process.exit(no.length ? 1 : 0);
}
const control = await plant(['control', 'no fault', null]);
if (!control.red) { console.log(`the module with no fault is not read: ${control.say}`); process.exit(1); }
const known = control.red;
if (known.length) console.log(`the module with no fault has ${known.join(', ')} red, and no fault is caught by them`);
const out = [], left = [...todo.keys()];
await Promise.all([0, 1].map(async () => {
  while (left.length) {
    const i = left.shift(), got = await plant(todo[i]), red = got.red?.filter((g) => !known.includes(g));
    const say = red?.length ? `CAUGHT ${got.name}: red ${red.join(',')}` : `MISSED ${got.name}: ${todo[i][1]}`;
    out[i] = red ? { ...got, red, say } : got;
  }
}));
console.log(out.map((o) => o.say).join('\n'));
const caught = out.filter((o) => o.red?.length), sole = {};
for (const o of caught) if (o.red.length === 1) sole[o.red[0]] = (sole[o.red[0]] ?? 0) + 1;
const alone = Object.entries(sole).sort().map(([g, n]) => `${g} ${n}`).join(', ');
console.log(`caught by one test alone: ${alone || 'none'}`);
console.log(`S5j plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
