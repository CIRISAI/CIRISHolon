// The planted faults of the tow (briefs/TOW.md, part 5). A fault is an edit of a copy of src_s6a/9h_beat5.wat, each
// text of it of one match. The module is built under its own name by build_s6a.sh, and gate6a.mjs is run on it
// without the cost: W1, W2 and W3 first, and W4 and W5 where none of the three is red. A fault is caught when a test
// is red, and the tests that catch it are printed. Where a row names tests, each of them runs alone as well and is
// red by itself. A plant that nothing catches is a missing test. The module with no fault is built and read first,
// by all five tests, and it is green.
// The build needs wasm-tools on the PATH.
// usage: node plants6a.mjs [--build-only] [--jobs n] [name ...]
// A row is the fault's name, the brief's words, the tests that catch it alone, and the edit: each text as it stands
// and the text in its place. A row whose text does not match once is told as NO EDIT and is not caught.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), SRC = join(here, 'src_s6a'), TEXT = '9h_beat5.wat';
// every quotient of the slip's list, formed again as $b_slip forms it, from the masses that stand when it is called
const QUOTIENTS_AGAIN = `(func $b_again (param $p i32)
  (local $e i32) (local $b8 i32) (local $nx i32) (local $ny i32) (local $sz i32) (local $i i32) (local $j i32)
  (local $fx i32) (local $fy i32)
  (local.set $nx (i32.load offset=12 (global.get $FW5)))
  (local.set $ny (i32.load offset=16 (global.get $FW5)))
  (local.set $sz (i32.load offset=28 (global.get $FW5)))
  (local.set $e (i32.add (global.get $BW5) (i32.const 0x118000)))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $e) (local.get $p)))
    (local.set $b8 (i32.load (local.get $e)))
    (local.set $i (i32.rem_u (i32.shr_u (local.get $b8) (i32.const 3)) (local.get $sz)))
    (local.set $j (i32.div_u (local.get $i) (local.get $nx)))
    (local.set $i (i32.rem_u (local.get $i) (local.get $nx)))
    (local.set $fx (i32.load offset=64 (local.get $e)))
    (local.set $fy (i32.load offset=68 (local.get $e)))
    (call $b_quots (i32.add (local.get $e) (i32.const 72)) (local.get $b8) (local.get $i) (local.get $j)
      (local.get $nx) (local.get $ny) (local.get $fx) (local.get $fy))
    (if (i64.ne (i64.load offset=56 (local.get $e)) (i64.const 0))
      (then
        (call $b_quots (i32.add (local.get $e) (i32.const 104))
          (i32.add (local.get $b8) (i32.shl (local.get $sz) (i32.const 3))) (local.get $i) (local.get $j)
          (local.get $nx) (local.get $ny)
          (i32.add (local.get $fx) (i32.shl (i32.add (local.get $sz) (local.get $ny)) (i32.const 3)))
          (i32.add (local.get $fy) (i32.shl (i32.add (local.get $sz) (local.get $nx)) (i32.const 3))))))
    (local.set $e (i32.add (local.get $e) (i32.const 136)))
    (br $l))))

`;
const PLANTS = [
  ['no_tow', 'no tow', ['W3', 'W4'],
    '(call $b_tow (local.get $l))', ''],
  ['one_mass', 'the share by one composite\'s mass', [],
    '(i64.add (i64.load (local.get $m)) (i64.load (local.get $n)))', '(i64.load (local.get $m))'],
  ['net_mass', 'the net mass for the gross', [],
    '        ;; the pair is listed where it moves anything\n',
    `        (if (i64.gt_s (local.get $up) (local.get $md))
          (then
            (local.set $up (i64.sub (local.get $up) (local.get $md)))
            (local.set $md (i64.const 0)))
          (else
            (local.set $md (i64.sub (local.get $md) (local.get $up)))
            (local.set $up (i64.const 0))))
`],
  ['late_quotients', 'the quotients formed after the exchanges', [],
    ';; $b_give(p, n): the entries', `${QUOTIENTS_AGAIN};; $b_give(p, n): the entries`,
    '(call $b_tow (local.get $l))', '(call $b_again (local.get $l))\n  (call $b_tow (local.get $l))'],
  ['kept_by_its_face', 'the amount kept by the face it leaves', [],
    '(i64.store (local.get $f) (i64.sub (i64.load (local.get $f)) (local.get $d)))', ''],
  ['no_y_faces', 'the y faces left out', [],
    '(local.set $f (i32.load offset=68 (local.get $e)))',
    '(local.set $f (i32.load offset=68 (local.get $e))) (local.set $u (f64.const 0)) (local.set $w (f64.const 0))'],
  ['no_steam_into_full', 'the steam that enters a full composite left out', [],
    '(i64.store offset=48 (local.get $e) (i64.add (i64.load offset=48 (local.get $e)) (local.get $di)))', ''],
  ['one_tick', 'one tick\'s mass for the beat\'s', [],
    '(i64.mul (local.get $up) (i64.extend_i32_u (local.get $m)))', '(local.get $up)',
    '(i64.mul (local.get $md) (i64.extend_i32_u (local.get $m)))', '(local.get $md)'],
];
const args = process.argv.slice(2), BUILD_ONLY = args.includes('--build-only');
const JOBS = args.includes('--jobs') ? Number(args[args.indexOf('--jobs') + 1]) : 2;
const run = (cmd, a) => new Promise((done) => {
  execFile(cmd, a, { encoding: 'utf8', cwd: here, timeout: 900000, maxBuffer: 1 << 26 }, (err, out, e2) => {
    done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 });
  });
});
const last = (s) => String(s).trim().split('\n').pop();
// the gate on a module: its red tests with their words, or no list where it does not come to its last line
async function gate(wasm, only) {
  const g = await run(process.execPath, ['gate6a.mjs', wasm, '--no-cost', '--only', only]);
  const red = [...g.out.matchAll(/^(W\d) [^:]*: FAIL -- (.*)/gm)].map((m) => [m[1], m[2]]);
  return { out: g.out, red: /^S6a kernel gates: /m.test(g.out) ? red : null, say: last(g.e2 || g.out || g.code) };
}
async function plant([name, words, alone, ...edits], sets) {
  // its own name, so that builds side by side stage apart
  const own = `plant6a_${name}`, dir = join(here, 'build', own), wasm = join(dir, `${own}.wasm`);
  const stages = [own, `s6a_${own}`, `src_s5h_${own}`, `${own}.wat`].map((p) => join(here, 'build', p));
  const clear = () => { for (const p of stages) fs.rmSync(p, { recursive: true, force: true }); };
  const end = (o) => { clear(); return { name, ...o }; };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(SRC)) fs.copyFileSync(join(SRC, f), join(dir, f));
  let s = fs.readFileSync(join(dir, TEXT), 'utf8');
  for (let i = 0; i < edits.length; i += 2) {
    const n = s.split(edits[i]).length - 1;
    if (n !== 1) return end({ say: `NO EDIT ${name}: ${n} matches of ${JSON.stringify(edits[i].slice(0, 70))}` });
    s = s.replace(edits[i], () => edits[i + 1]);
  }
  fs.writeFileSync(join(dir, TEXT), s);
  const b = await run('bash', ['build_s6a.sh', wasm, dir]);
  if (b.code) return end({ say: `NO BUILD ${name}: ${last(b.e2)}` });
  if (BUILD_ONLY) return end({ caught: true, say: `BUILT ${name}` });
  const same = fs.readFileSync(wasm).equals(fs.readFileSync(join(here, 'kernel_s6a.wasm')));
  let red = [], out = '';
  for (const only of sets) {
    const g = await gate(wasm, only); out += g.out;
    if (!g.red) return end({ out, say: `NO GATE ${name}: ${g.say}` });
    red = g.red;
    if (red.length) break;
  }
  const by = [];
  for (const test of alone) {
    const g = await gate(wasm, test);
    if (!g.red) return end({ out: out + g.out, say: `NO GATE ${name}: ${g.say}` });
    if (!g.red.length) return end({ red, out, say: `MISSED ${name}: ${test} alone is green on ${words}` });
    by.push([`${test} alone`, g.red[0][1]]);
  }
  if (!red.length) return end({ red, out, same, say: `MISSED ${name}: ${words}` });
  const tests = [...red.map(([t]) => t), ...by.map(([t]) => t)].join(', ');
  const says = [...red, ...by].map(([t, x]) => `\n  ${t}: ${x.slice(0, 200)}`).join('');
  return end({ red, out, same, caught: true, say: `CAUGHT ${name} (${words}): red ${tests}${says}` });
}
const named = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--jobs');
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const unknown = named.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`plants6a: no fault is named ${unknown.join(', ')}`); process.exit(1); }
if (!BUILD_ONLY) {
  const control = await plant(['control', 'no fault', []], ['W1,W2,W3,W4,W5']);
  if (!control.red || control.red.length) {
    console.log(`the module with no fault is not green: ${control.say}\n${control.out ?? ''}`);
    process.exit(1);
  }
  console.log(`control: the module with no fault is green, and its bytes are ${control.same ? '' : 'not '}`
    + 'kernel_s6a.wasm\'s');
}
const out = [], left = [...todo.keys()];
await Promise.all(Array.from({ length: JOBS }, async () => {
  while (left.length) {
    const i = left.shift(); out[i] = await plant(todo[i], ['W1,W2,W3', 'W4,W5']); console.log(out[i].say);
  }
}));
const caught = out.filter((o) => o.caught);
console.log(`S6a plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
