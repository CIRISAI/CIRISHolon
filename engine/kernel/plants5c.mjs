// The planted faults of the count with the walk's step right (briefs/STEP.md, part 5), nine: the step, 3; the weigh,
// 3; a step of zero, 2; u_step, 1. A fault is an edit of a copy of src_s5c/, each text of it of one match. The
// module is built under its own name and gate5c.mjs is run on it, without the cost. A fault is caught when a test is
// red, and its row names the tests that are red for it: a row whose named tests are not all red is told as NOT AS
// NAMED and counts as missed. A plant that nothing catches is a missing test. The module with no fault is built and
// read first, and it is green.
// usage: node plants5c.mjs [name ...] [--walks DIR FILE [--ps N]] [--one]
//   --walks DIR FILE  G1 and G2 too: DIR is the folder of `node row5s.mjs fold DIR`, and FILE the walks that
//                     `node gate5c.mjs --walk MODULE --heard FILE` kept. Each fault is built once more on law 7 and
//                     weighs the kept sums. Without it the gate runs with --no-walk, and the tests named G1 and G2
//                     in a row are not asked of it. --ps N is the span of FILE's walks where it is not 120 ps.
// A row is the fault's name, the brief's words, the tests that are red for it, and the edit: each text as it stands
// and the text in its place. Two modules are gated side by side, and with --one a single one at a time.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), wi = args.indexOf('--walks');
const FOLD = wi < 0 ? null : resolve(args[wi + 1]), HEARD = wi < 0 ? null : resolve(args[wi + 2]);
const pi = args.indexOf('--ps'), PS = pi < 0 ? [] : ['--ps', args[pi + 1]];
const V = '9v_count5.wat', STEPPED = '(if (f64.ne (local.get $step) (f64.const 0.0))';
const PLANTS = [
  // the step
  ['step_left_out', 'the step left out', 'G1 G2 G4 G5 G6',
    '(local.set $step (f64.load offset=352 (global.get $UW5)))  ;; the step', '(local.set $step (f64.const 0.0))'],
  ['weight_left_out', 'the weight y cos y / sin y left out', 'G1 G4 G5 G6',
    '(local.set $g (f64x2.splat (f64.div (call $u_turn (local.get $y2) (f64.const 0.0)) (local.get $sinc))))',
    '(local.set $g (f64x2.splat (f64.const 1.0)))'],
  ['wrong_gap', 'the wrong gap: y as though a reading stood at every step', 'G2 G4 G5',
    '(local.set $ht (f64.mul (f64.const 0.5) (local.get $step)))',
    '(local.set $ht (f64.mul (f64.const 0.5) (f64.load offset=336 (global.get $UW5))))'],
  // the weigh
  ['motion_not_whole', 'a motion not made whole', 'G1 G4 G5 G6',
    '(local.set $ha (f64x2.div (v128.const f64x2 3.0 1.0) (local.get $na)))',
    '(local.set $ha (v128.const f64x2 1.0 1.0))'],
  ['width_heard', 'the width over the heard frequency', 'G4 G5',
    '(local.set $x (f64x2.splat (f64.div (local.get $held) (f64.mul (local.get $w) (local.get $w)))))',
    '(local.set $x (f64x2.splat (f64.div (local.get $held) (f64.mul (local.get $om) (local.get $om)))))'],
  // one term short and two move no bit of the pins: the sums hold two terms more than a quarter turn needs
  ['sums_short', 'the two sums three terms short', 'G4',
    '(local.set $k (i32.const 12))', '(local.set $k (i32.const 9))'],
  // a step of zero
  ['zero_cooled', 'a step of zero cooled', 'G3',
    (s) => s.replaceAll(STEPPED, '(if (i32.const 1)')],
  ['heats_at_zero', 'the heats written at a step of zero', 'G3 G6',
    '  (local.set $ht (f64.mul (f64.const 0.5) (local.get $step)))',
    '  (local.set $ht (f64.mul (f64.const 0.5) (local.get $step)))\n'
    + '  (local.set $ha (v128.const f64x2 1.0 1.0))\n  (local.set $hb (v128.const f64x2 1.0 1.0))'],
  // u_step
  ['step_over_bound', 'u_step that takes a step over its bound', 'G4 G6',
    '(f64.le (local.get $t) (f64.load offset=336 (global.get $UW5)))))\n'
    + '    (then (return (call $u_refuse (i32.const 10))))',
    '(f64.le (local.get $t) (f64.const 1.0e9))))\n    (then (return (call $u_refuse (i32.const 10))))'],
];
const run = (cmd, a) => new Promise((done) => {
  execFile(cmd, a, { encoding: 'utf8', cwd: here, timeout: 900000, maxBuffer: 1 << 26 }, (err, out, e2) => {
    done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 });
  });
});
async function plant([name, words, due, ...edits]) {
  // its own name, so that builds side by side stage apart
  const own = `plant5c_${name}`, dir = join(here, 'build', own);
  const clear = () => {
    fs.rmSync(dir, { recursive: true, force: true });
    for (const n of [own, `${own}_7`]) {
      fs.rmSync(join(here, 'build', `src_s5c_${n}`), { recursive: true, force: true });
      fs.rmSync(join(here, 'build', `${n}.wat`), { force: true });
    }
  };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s5c'))) fs.copyFileSync(join(here, 'src_s5c', f), join(dir, f));
  if (edits.length) {
    const was = fs.readFileSync(join(dir, V), 'utf8');
    let s = was;
    if (typeof edits[0] === 'function') s = edits[0](s);
    else for (let i = 0; i < edits.length; i += 2) {
      const n = s.split(edits[i]).length - 1;
      if (n !== 1) {
        clear();
        return { name, say: `NO EDIT ${name}: ${n} matches of ${JSON.stringify(edits[i].slice(0, 60))}` };
      }
      s = s.replace(edits[i], () => edits[i + 1]);
    }
    if (s === was) { clear(); return { name, say: `NO EDIT ${name}: the text is as it was` }; }
    fs.writeFileSync(join(dir, V), s);
  }
  const wasm = join(dir, `${own}.wasm`), seven = join(dir, `${own}_7.wasm`), walk = [];
  let b = await run('bash', ['build_s5c.sh', wasm, dir]);
  if (!b.code && FOLD) {
    b = await run('bash', ['build_s5c.sh', seven, dir, 's5v', '--law', FOLD]);
    walk.push('--walk', seven, '--heard', HEARD, ...PS);
  } else walk.push('--no-walk');
  if (b.code) { clear(); return { name, say: `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}` }; }
  const g = await run(process.execPath, ['gate5c.mjs', wasm, '--no-cost', ...walk]);
  const red = [...g.out.matchAll(/^(G\d) [^:]*: FAIL/gm)].map((m) => m[1]);
  clear();
  if (!/^S5c kernel gates: /m.test(g.out)) {
    return { name, say: `NO GATE ${name}: ${String(g.e2 || g.out || g.code).trim().split('\n').pop()}` };
  }
  const named = due.split(' ').filter((t) => t && (FOLD || (t !== 'G1' && t !== 'G2')));
  const lost = named.filter((t) => !red.includes(t)), more = red.filter((t) => !named.includes(t));
  const as = lost.length ? `NOT AS NAMED (${lost.join(',')} not red)`
    : `as named${more.length ? `, and ${more}` : ''}`;
  const say = red.length ? `CAUGHT ${name}: red ${red.join(',')}; ${as}` : `MISSED ${name}: ${words}`;
  return { name, red, out: g.out, say, ok: red.length > 0 && !lost.length };
}
const named = args.filter((a, i) => !a.startsWith('--') && (wi < 0 || (i !== wi + 1 && i !== wi + 2))
  && (pi < 0 || i !== pi + 1));
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const unknown = named.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`plants5c: no fault is named ${unknown.join(', ')}`); process.exit(1); }
if (FOLD && !fs.existsSync(HEARD ?? '')) {
  console.log(`plants5c: ${HEARD} is absent: gate5c.mjs --heard keeps it`);
  process.exit(1);
}
const control = await plant(['control', 'no fault', '']);
if (!control.red || control.red.length) {
  console.log(`the module with no fault is not green: ${control.say}\n${control.out ?? ''}`);
  process.exit(1);
}
const out = [], left = [...todo.keys()];
await Promise.all((args.includes('--one') ? [0] : [0, 1]).map(async () => {
  while (left.length) { const i = left.shift(); out[i] = await plant(todo[i]); console.log(out[i].say); }
}));
const caught = out.filter((o) => o.ok), by = {};
for (const o of out) for (const g of o.red ?? []) by[g] = (by[g] ?? 0) + 1;
const tests = FOLD ? ['G1', 'G2', 'G3', 'G4', 'G5', 'G6'] : ['G3', 'G4', 'G5', 'G6'];
const reds = tests.map((g) => `${g} ${by[g] ?? 0}`).join(', ');
console.log(`red by test: ${reds}${FOLD ? '' : '; G1 and G2 not walked'}`);
const bare = tests.filter((g) => !by[g]);
if (bare.length && !named.length) console.log(`no fault turns ${bare.join(', ')} red`);
console.log(`S5c plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length && (named.length || !bare.length) ? 0 : 1);
