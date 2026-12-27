// The planted faults of the spread walk (briefs/SPREAD.md, part 5), nine: the sides, 3; the widths, 2; the baths,
// 1; the draw, 1; the readings, 2. A fault is an edit of a copy of src_s5g/, each text of it of one match. The module
// is built under its own name and gate5g.mjs is run on it, without the cost and the long walks. A fault is caught
// when any test is red. A plant that nothing catches is a missing test. The module with no fault is built and read
// first, and it is green.
// usage: node plants5g.mjs [name ...]
// A row is the fault's name, the brief's words, the file, and the edit: each text as it stands and the text in its
// place. A row whose text does not match once is told as NO EDIT and is not caught. One module is gated at a time.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), Z = '9z_spread5.wat';
const CARRY = (at) => '(f64.mul (f64.sub (local.get $sx) (f64.const 1.0)) '
  + `(f64.load offset=${at} (global.get $g_FR)))`;
const TURN = (width, draw) => `(f64.mul (f64.mul (local.get $sg) (f64.load offset=${width} (global.get $g_WV))) `
  + `(f64.load offset=${draw} (local.get $c)))`;
const FACTOR = (at) => `(f64.sub (f64.load offset=${at} (global.get $g_LAM)) (f64.const 1.0))`;
const PLANTS = [
  // the sides
  ['one_side', 'one side only', Z,
    '  (call $g_lay (f64.const -1.0))', '  (call $g_lay (f64.const 1.0))'],
  ['no_moment', 'the moment not sent back', Z,
    '  (call $m_zero (i32.add (local.get $out) (i32.const 72)) (i32.const 48))',
    '  (call $m_zero (i32.add (local.get $out) (i32.const 72)) (i32.const 48))\n'
    + '  (call $m_zero (global.get $g_AL) (i32.const 24))'],
  // the turns about y and about z take each other's widths
  ['turn_changed', 'the turns about two axes with their widths changed over', Z,
    TURN(16, 32), TURN(24, 32), TURN(24, 40), TURN(16, 40)],
  // the widths
  ['free_width', 'the free width for all', Z,
    '      (then (local.set $k (f64.div (local.get $num) (local.get $den)))))',
    '      (then (local.set $k (f64.const 0.0))))'],
  ['classical_unread', 'the classical walk\'s own springs not read', Z,
    '          (call $g_finish (i64.ne (local.get $step) (i64.load offset=48 (local.get $g))))',
    '          (drop (i64.ne (local.get $step) (i64.load offset=48 (local.get $g))))'],
  // the baths: the three turnings take travel's factor
  ['one_bath', 'one bath for all', Z,
    FACTOR(8), FACTOR(0), FACTOR(16), FACTOR(0), FACTOR(24), FACTOR(0)],
  // the draw: a molecule's motions share their keys two by two
  ['key_twice', 'a draw\'s key used twice', Z,
    '(i32.add (i32.add (i32.mul (local.get $m) (i32.const 6)) (local.get $q)) (i32.const 1))',
    '(i32.add (i32.add (i32.mul (local.get $m) (i32.const 6)) (i32.and (local.get $q) (i32.const 6))) '
    + '(i32.const 1))'],
  // the readings: the carry by the side's own centre, and a third look at every pass
  ['spread_stretched', 'the push with the spread stretched', Z,
    CARRY(72), '(f64.mul (f64.sub (local.get $sx) (f64.const 1.0)) (f64.add (f64.load offset=72 (global.get $g_FR)) '
    + '(f64.load offset=0 (global.get $g_SHP))))',
    CARRY(80), '(f64.mul (f64.sub (local.get $sx) (f64.const 1.0)) (f64.add (f64.load offset=80 (global.get $g_FR)) '
    + '(f64.load offset=8 (global.get $g_SHP))))'],
  ['gap_every_pass', 'the gap read at every pass', Z,
    '(i32.and (i64.eqz (i64.rem_s (local.get $step) (local.get $every))) (local.get $whole))',
    '(i32.and (i32.const 1) (local.get $whole))'],
];
const run = (cmd, a) => {
  try {
    return { code: 0, out: execFileSync(cmd, a, { encoding: 'utf8', cwd: here, stdio: ['ignore', 'pipe', 'pipe'] }) };
  } catch (e) { return { code: e.status ?? 'stopped', out: String(e.stdout ?? ''), e2: String(e.stderr ?? '') }; }
};
function plant([name, words, file, ...edits]) {
  const own = `plant5g_${name}`, dir = join(here, 'build', own);
  const clear = () => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `src_s5g_${own}`), { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `${own}.wat`), { force: true });
  };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s5g'))) fs.copyFileSync(join(here, 'src_s5g', f), join(dir, f));
  if (file) {
    const was = fs.readFileSync(join(dir, file), 'utf8');
    let s = was;
    for (let i = 0; i < edits.length; i += 2) {
      const n = s.split(edits[i]).length - 1;
      if (n !== 1) {
        clear();
        return { name, say: `NO EDIT ${name}: ${n} matches of ${JSON.stringify(edits[i].slice(0, 60))}` };
      }
      s = s.replace(edits[i], () => edits[i + 1]);
    }
    if (s === was) { clear(); return { name, say: `NO EDIT ${name}: the text is as it was` }; }
    fs.writeFileSync(join(dir, file), s);
  }
  const wasm = join(dir, `${own}.wasm`), b = run('bash', ['build_s5g.sh', wasm, dir]);
  if (b.code) { clear(); return { name, say: `NO BUILD ${name}: ${String(b.e2).trim().split('\n').pop()}` }; }
  const g = run(process.execPath, ['gate5g.mjs', wasm, '--no-cost', '--no-walks']);
  const red = [...g.out.matchAll(/^(T\d) [^:]*: FAIL/gm)].map((m) => m[1]);
  clear();
  if (!/^S5g kernel gates: /m.test(g.out)) {
    return { name, say: `NO GATE ${name}: ${String(g.e2 || g.out || g.code).trim().split('\n').pop()}` };
  }
  const say = red.length ? `CAUGHT ${name}: red ${red.join(',')}` : `MISSED ${name}: ${words}`;
  return { name, red, out: g.out, say };
}
const todo = PLANTS.filter((p) => !args.length || args.includes(p[0]));
const unknown = args.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`plants5g: no fault is named ${unknown.join(', ')}`); process.exit(1); }
const control = plant(['control', 'no fault', null]);
if (!control.red || control.red.length) {
  console.log(`the module with no fault is not green: ${control.say}\n${control.out ?? ''}`);
  process.exit(1);
}
const out = todo.map((p) => { const o = plant(p); console.log(o.say); return o; });
const caught = out.filter((o) => o.red?.length), sole = {};
for (const o of caught) if (o.red.length === 1) sole[o.red[0]] = (sole[o.red[0]] ?? 0) + 1;
const alone = Object.entries(sole).sort().map(([g, n]) => `${g} ${n}`).join(', ');
console.log(`caught by one test alone: ${alone || 'none'}`);
console.log(`S5g plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
