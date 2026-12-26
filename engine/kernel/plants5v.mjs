// The planted faults of the book of the push and of the handing (briefs/SHEET.md, part 5): the book, 6; the handing,
// 5; the law under the walk, 1; the runs, 1. A fault is an edit of a copy, each text of it of one match: of a file of
// src_s5v/, of the law's 9p_poly5.wat, which then takes that fragment's place, or of press5v.mjs.
// The module is built under its own name and gate5v.mjs is run on it, without the cost and
// the older scripts. A fault is caught when either
// test is red. A plant that nothing catches is a missing test. The module with no fault is built and read first, and
// it is green. The brief's other two faults are of the sheet, and its own plants hold them.
// usage: node plants5v.mjs [name ...]
// A row is the fault's name, the brief's words, the file, and the edit: each text as it stands and the text in its
// place. A row whose text does not match once is told as NO EDIT and is not caught. Two modules are gated side by side.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const B = '9v_book5.wat', F = '9f_flow5.wat', P = 'press5v.mjs', LAW = { '9p_poly5.wat': 'src_s5y' };
const PLANTS = [
  // the book
  ['speeds_left_out', 'the speeds left out', B,
    '(f64.div (f64.mul (f64.mul (local.get $mt) (local.get $v)) (local.get $v)) (global.get $m_ACCEL))', '(f64.const 0.0)'],
  ['oxygens_height', 'the oxygen\'s height for the centre of mass\'s', B,
    '(call $v_centre (i32.add (global.get $R5) (local.get $at)) (local.get $ns)\n'
    + '          (local.get $w0) (local.get $w1) (local.get $w2) (local.get $mt))',
    '(f64.load offset=16 (i32.add (global.get $R5) (local.get $at)))'],
  ['one_wall_dropped', 'one wall dropped', B, '(if (f64.gt (local.get $z) (local.get $hi))', '(if (i32.const 0)'],
  ['walls_part_left', 'the walls\' part left in the second sum', B,
    '(f64.mul (local.get $up) (f64.sub (local.get $f) (local.get $w)))', '(f64.mul (local.get $up) (local.get $f))'],
  ['book_not_cleared', 'the book not cleared', B,
    '(call $m_zero (i32.add (global.get $VW5) (i32.const 8)) (i32.const 48))', ''],
  ['sums_before_the_step', 'the sums before the step', B,
    '(if (call $k_steps (i32.const 1)) (then (return (i32.const -1))))\n'
    + '      (if (i32.eqz (i32.load offset=640 (global.get $HEAD0))) (then (return (i32.const 0))))  ;; n5\n'
    + '      (call $v_book)',
    '(if (i32.load offset=640 (global.get $HEAD0)) (then (call $v_book)))\n'
    + '      (if (call $k_steps (i32.const 1)) (then (return (i32.const -1))))\n'
    + '      (if (i32.eqz (i32.load offset=640 (global.get $HEAD0))) (then (return (i32.const 0))))'],
  // the handing
  ['kIce_for_kLiq', '`kIce` for `kLiq`', F,
    '(f64.mul (local.get $fl) (local.get $kLiq))', '(f64.mul (local.get $fl) (local.get $kIce))'],
  ['handing_without_its_range', 'a number out of range taken', F, '(then (return (call $f_refuse (i32.const 6)))))', '(then))'],
  ['box_before_the_handing', 'a box laid before the handing', F, '(then (return (call $f_refuse (i32.const 7)))))', '(then))'],
  ['guards_heat_typed', 'the guards\' heat typed', F,
    '(local.set $cLiq (f64.load offset=96 (global.get $VW5)))\n  (local.set $nc', '(local.set $cLiq (f64.const 4186))\n  (local.set $nc'],
  ['vapours_heat_typed', 'the vapour\'s heat typed', F,
    '(local.set $cVap (f64.load offset=104 (global.get $VW5)))', '(local.set $cVap (f64.const 1900))'],
  // the law under the walk: its call answers as if the law were laid
  ['law_3_not_laid', 'law 3 not laid', '9p_poly5.wat',
    '(func $y_law (export "y_law") (param $k i32) (param $off i32) (param $fnv i64) (result i32)\n',
    '(func (export "y_law") (param $k i32) (param $off i32) (param $fnv i64) (result i32) (i32.const 0))\n'
    + '(func $y_law (param $k i32) (param $off i32) (param $fnv i64) (result i32)\n'],
  // the runs
  ['density_over_the_whole', 'a box\'s density over its whole length', P, 'MIDDLE = [1, 2]', 'MIDDLE = [0, 1, 2, 3]'],
];
const run = (cmd, args) => new Promise((done) => {
  execFile(cmd, args, { encoding: 'utf8', cwd: here, timeout: 300000 }, (err, out, e2) => {
    done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 });
  });
});
async function plant([name, words, file, ...edits]) {
  // its own name, so that builds side by side stage apart
  const own = `plant5v_${name}`, dir = join(here, 'build', own), press = join(here, `build_${own}.mjs`);
  const clear = () => {
    for (const p of [dir, join(here, 'build', `src_s5v_${own}`), join(here, 'build', `${own}.wat`), press]) fs.rmSync(p, { recursive: true, force: true });
  };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s5v'))) fs.copyFileSync(join(here, 'src_s5v', f), join(dir, f));
  if (file) {
    let s = fs.readFileSync(join(here, file === P ? '.' : LAW[file] ?? 'src_s5v', file), 'utf8');
    for (let i = 0; i < edits.length; i += 2) {
      const n = s.split(edits[i]).length - 1;
      if (n !== 1) { clear(); return { name, say: `NO EDIT ${name}: ${n} matches of ${JSON.stringify(edits[i].slice(0, 60))}` }; }
      s = s.replace(edits[i], () => edits[i + 1]);
    }
    // a planted copy of the runs' file stands beside it, for its imports are by the folder it is in
    fs.writeFileSync(file === P ? press : join(dir, file), s);
  }
  const wasm = join(dir, `${own}.wasm`), b = await run('bash', ['build_s5v.sh', wasm, dir]);
  if (b.code) { clear(); return { name, say: `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}` }; }
  const g = await run(process.execPath, ['gate5v.mjs', wasm, '--no-cost', '--no-older', ...(file === P ? ['--press', press] : [])]);
  const red = [...g.out.matchAll(/^(V\d) [^:]*: FAIL -- (.*)/gm)].map((m) => [m[1], m[2]]);
  clear();
  if (!/^S5v kernel gates: /m.test(g.out)) return { name, say: `NO GATE ${name}: ${String(g.e2 || g.out || g.code).trim().split('\n').pop()}` };
  return { name, red, out: g.out, say: red.length ? `CAUGHT ${name}: red ${red.map(([v]) => v).join(',')}` : `MISSED ${name}: ${words}` };
}
const named = process.argv.slice(2), todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const unknown = named.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`plants5v: no fault is named ${unknown.join(', ')}`); process.exit(1); }
const control = await plant(['control', 'no fault', null]);
if (!control.red || control.red.length) {
  console.log(`the module with no fault is not green: ${control.say}\n${control.out ?? ''}`);
  process.exit(1);
}
const out = [], left = [...todo.keys()];
await Promise.all([0, 1].map(async () => {
  while (left.length) { const i = left.shift(); out[i] = await plant(todo[i]); console.log(out[i].say); }
}));
const caught = out.filter((o) => o.red?.length);
console.log(`S5v plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
