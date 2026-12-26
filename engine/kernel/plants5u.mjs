// The planted faults of the whole's law (briefs/WHOLE.md, part 5): the near third, 3; the bending, 2; the clouds and
// the waves, 5; the looks, 1; the far third and the pull, 2; the fits and the doubt, 2.
// A fault is an edit of a copy of src_s5u/, each text of it of one match, or of the count that the row names. The
// module is built under its own name and gate5u.mjs is run on it, without the cost and the older scripts: its part a
// first, and part b, the walks, where part a has nothing new in red. A fault is caught when a test is red that the
// module with no fault has green. A plant that nothing catches is a missing test. The module with no fault is built
// and read first, and what it has red is told.
// usage: node plants5u.mjs [name ...] [--edits] [--workers n]
// A row is the fault's name, the brief's words, the file, and the edit: each text as it stands and the text in its
// place. A row whose text does not match once is told as NO EDIT and is not caught. --workers modules are gated side
// by side, 1 where it is not named. --edits matches the texts and builds nothing.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const F = '9f_fit5u.wat', W = '9g_whole5.wat', A = '9h_answer5.wat';
// every match of a text, where there are as many as the row says
const each = (n, was, now) => (s) => (s.split(was).length - 1 === n ? s.replaceAll(was, () => now) : s);
const PLANTS = [
  // the near third
  ['own_part_left_in', 'the own part of the contacts left in', A, (s) => each(1,
    '(local.set $wv (f64x2.splat (local.get $wn)))', '(local.set $wv (v128.const f64x2 0.0 0.0))')(each(2,
    '(f64.mul (f64.const 0.5)\n            (call $u_square',
    '(f64.mul (f64.const 0.0)\n            (call $u_square')(s))],
  ['field_on_field_off', 'field on field taken off', A,
    (s) => s.replace(/  \(f64\.store offset=5864 [^]*?offset=7832 [^\n]*\n/, '')],
  // each word of the seat's square takes the number after it
  ['seats_square_left_in', 'the seat\'s square left in', F, (s) => s.replace(/\(func \$uf_table[^]*?\n\n/,
    each(1, '(if (i32.eqz (i32.and (i32.eq (local.get $m) (local.get $corner)) '
      + '(i32.eq (local.get $n) (local.get $m))))', '(if (i32.const 1)'))],
  // the bending
  ['one_round', 'one round', A, '(local.set $off (i32.load offset=16 (local.get $u)))\n  (local.set $whole',
    '(local.set $off (i32.or (i32.const 8192) (i32.load offset=16 (local.get $u))))\n  (local.set $whole'],
  ['bent_seats_without_waves', 'the bent seats without waves', A,
    '(call $u_dipoles (local.get $n) (i32.const 0))', '(nop)', '(call $u_dipoles (local.get $n) (i32.const 1))',
    '(nop)'],
  // the clouds and the waves
  ['small_cloud_a_point', 'the small cloud a point', W,
    '(call $u_cloud (local.get $p) (f64x2.splat (f64.load offset=56 (global.get $WU5))))',
    '(call $u_cloud (local.get $p) (f64x2.splat (f64.const 0x1p-20)))'],
  ['b3_of_the_point', '`b3` of the point inside `r_s`', W, '(local.set $b3 (f64.load offset=64 (local.get $ps)))',
    '(nop)'],
  ['own_clouds_in_the_waves', 'the own clouds left in the waves', W,
    '(local.set $own (f64.mul (f64.const 4.375) (f64.load offset=128 (local.get $ps))))',
    '(local.set $own (f64.const 0.0))'],
  ['waves_without_the_answers', 'the waves without the answer\'s', W,
    '(call $u_push (local.get $n) (local.get $wf))\n', '(nop)\n'],
  // the looks
  ['near_less_the_whole', 'the near less the whole', A,
    '(local.set $w (f64.sub (local.get $wn) (local.get $wf)))',
    '(local.set $w (f64.sub (local.get $wf) (local.get $wn)))'],
  // the far third and the pull
  ['damping_of_1_2', 'a damping of 1.2', A, '(local.set $b (f64.load offset=64 (global.get $WU5)))',
    '(local.set $b (f64.const 1.2))'],
  ['c6_for_its_rest', '`C6` for `C6\'`', F, '(f64.load offset=472 (global.get $UCON5)))  ;; C6\'',
    '(f64.load offset=72 (global.get $ZMAP5)))  ;; C6'],
  // the fits and the doubt
  ['weights_typed', 'the weights typed', F, `(call $uf_sizes
      (local.get $n) (i32.add (global.get $UWORK5) (i32.const 0x772CC0))
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x77EB20)) (i32.mul (local.get $p) (i32.const 56))))`,
    Array.from({ length: 7 }, (_, k) => `(f64.store offset=${8 * k}
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x77EB20)) (i32.mul (local.get $p) (i32.const 56)))
      (f64.const 2e-5))`).join('\n    ')],
  ['push_by_one_spread', 'the push of the doubt by one spread', F,
    '(call $uf_spread (local.get $n) (f64.const -0.004) (local.get $side))',
    '(call $uf_spread (local.get $n) (f64.const 0.0) (local.get $side))'],
];
const run = (cmd, args) => new Promise((done) => {
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout: 600000 }, (err, out, e2) => {
    done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 });
  });
});
// the text of a file with a fault's edits in it, or why it takes none
function edited(file, edits) {
  const path = join(here, 'src_s5u', file);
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
  const own = `plant5u_${name}`, dir = join(here, 'build', own);
  const clear = () => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `src_s5u_${own}`), { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `${own}.wat`), { force: true });
  };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s5u'))) fs.copyFileSync(join(here, 'src_s5u', f), join(dir, f));
  if (file) {
    const { s, no } = edited(file, edits);
    if (no) { clear(); return { name, say: `NO EDIT ${name}: ${no}` }; }
    fs.writeFileSync(join(dir, file), s);
  }
  const wasm = join(dir, `${own}.wasm`), b = await run('bash', ['build_s5u.sh', wasm, dir]), red = [];
  if (b.code) { clear(); return { name, say: `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}` }; }
  for (const part of ['a', 'b']) {
    const g = await run(process.execPath, ['gate5u.mjs', wasm, '--no-cost', '--no-older', '--part', part]);
    if (!/^S5u kernel gates: /m.test(g.out)) {
      clear();
      return { name, say: `NO GATE ${name}: ${String(g.e2 || g.out || g.code).trim().split('\n').pop()}` };
    }
    red.push(...[...g.out.matchAll(/^(U\d) [^:]*: FAIL/gm)].map((m) => m[1]));
    if (known && red.some((r) => !known.includes(r))) break;
  }
  clear();
  return { name, red };
}
const args = process.argv.slice(2), at = args.indexOf('--workers');
const workers = at < 0 ? 1 : Number(args.splice(at, 2)[1]), named = args.filter((a) => a !== '--edits');
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const unknown = named.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`plants5u: no fault is named ${unknown.join(', ')}`); process.exit(1); }
if (args.includes('--edits')) {
  const no = todo.map(([name, , file, ...e]) => [name, edited(file, e).no]).filter(([, why]) => why);
  no.forEach(([name, why]) => console.log(`NO EDIT ${name}: ${why}`));
  console.log(`S5u edits: ${todo.length - no.length}/${todo.length} match once`);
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
console.log(`S5u plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
