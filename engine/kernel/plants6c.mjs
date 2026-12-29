// The planted faults of the read's two clauses (briefs/OPEN.md, part 5). A fault is an edit of a copy of
// src_s6c/9f_flow5.wat, of one match. The module is built under its own name by build_s6c.sh, and gate6c.mjs is run
// on it without the cost: X1, X2 and X3 first, and X4 and X5 where none of the three is red. A fault is caught when a
// test is red, and the tests that catch it are printed. Each fault is one of the rule, so X3 runs on it alone as well
// and is red by itself. A plant that nothing catches is a missing test. The module with no fault is built and read
// first, by all five tests, and it is green.
// The build needs wasm-tools on the PATH.
// usage: node plants6c.mjs [--build-only] [--jobs n] [name ...]
// A row is the fault's name, the brief's words, the tests that catch it alone, and the edit: the text as it stands
// and the text in its place. A row whose text does not match once is told as NO EDIT and is not caught.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), SRC = join(here, 'src_s6c'), TEXT = '9f_flow5.wat';
// the clause, and the test that stands before it: a full composite stays full where it is closed or not under the air
const SHARE = '(f64.mul (f64.const 0.98) (local.get $pamb))', CLAUSE = `(f64.lt (local.get $p0) (f64.sub ${SHARE}
                                  (f64.const 1013250)))`;
// the second clause: a composite that was not full and whose read is lost takes the air's push in three words
const LOST = '(if (i32.ne (local.get $was) (i32.const 2))';
const TWO = `(f64.store (i32.add (global.get $aPT) (local.get $c8)) (local.get $pamb))
                    (f64.store (i32.add (global.get $aPL) (local.get $c8)) (local.get $pamb))`;
const PLANTS = [
  ['no_rule', 'no rule', ['X3'], CLAUSE, '(i32.const 0)'],
  ['bar_of_0', 'the bar at 0', ['X3'], CLAUSE, CLAUSE.replace('1013250', '0')],
  ['bar_too_high', 'the bar a hundred times too high', ['X3'], CLAUSE, CLAUSE.replace('1013250', '101325000')],
  ['sign_turned', 'the lack read with its sign turned', ['X3'], CLAUSE, CLAUSE.replace('f64.sub', 'f64.add')],
  ['closed_too', 'closed composites taken with the open ones', ['X3'],
    '(i32.or (f64.ge (local.get $p0) (local.get $pamb)) (i32.eqz (local.get $open)))',
    `(i32.or (f64.ge (local.get $p0) (local.get $pamb))
                        (i32.and (i32.eqz (local.get $open)) (i32.eqz ${CLAUSE})))`],
  ['one_atmosphere', 'the bar against 1 atm in place of the air', ['X3'],
    CLAUSE, CLAUSE.replace('(local.get $pamb)', '(f64.const 101325)')],
  ['no_fiftieth', 'the fiftieth of the air\'s push left out', ['X3'],
    CLAUSE, CLAUSE.replace(SHARE, '(local.get $pamb)')],
  ['lost_stays', 'a lost composite that keeps its old push', ['X3'], LOST, '(if (i32.const 0)'],
  ['lost_full_too', 'a lost full composite that takes the air\'s push as well', ['X3'], LOST, '(if (i32.const 1)'],
  ['one_word_only', 'a lost composite\'s P laid, but not its PT and its PL', ['X3'], TWO, ''],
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
  const g = await run(process.execPath, ['gate6c.mjs', wasm, '--no-cost', '--only', only]);
  const red = [...g.out.matchAll(/^(X\d) [^:]*: FAIL -- (.*)/gm)].map((m) => [m[1], m[2]]);
  return { out: g.out, red: /^S6c kernel gates: /m.test(g.out) ? red : null, say: last(g.e2 || g.out || g.code) };
}
async function plant([name, words, alone, ...edits], sets) {
  // its own name, so that builds side by side stage apart
  const own = `plant6c_${name}`, dir = join(here, 'build', own), wasm = join(dir, `${own}.wasm`);
  const stages = [own, `s6c_${own}`, `src_s5h_s6c_${own}`, `src_s5h_${own}`, `${own}.wat`];
  const clear = () => {
    for (const p of stages) fs.rmSync(join(here, 'build', p), { recursive: true, force: true });
  };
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
  const b = await run('bash', ['build_s6c.sh', wasm, dir]);
  if (b.code) return end({ say: `NO BUILD ${name}: ${last(b.e2)}` });
  if (BUILD_ONLY) return end({ caught: true, say: `BUILT ${name}` });
  const same = fs.readFileSync(wasm).equals(fs.readFileSync(join(here, 'kernel_s6c.wasm')));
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
if (unknown.length) { console.log(`plants6c: no fault is named ${unknown.join(', ')}`); process.exit(1); }
if (!BUILD_ONLY) {
  const control = await plant(['control', 'no fault', []], ['X1,X2,X3,X4,X5']);
  if (!control.red || control.red.length) {
    console.log(`the module with no fault is not green: ${control.say}\n${control.out ?? ''}`);
    process.exit(1);
  }
  console.log(`control: the module with no fault is green, and its bytes are ${control.same ? '' : 'not '}`
    + 'kernel_s6c.wasm\'s');
}
const out = [], left = [...todo.keys()];
await Promise.all(Array.from({ length: JOBS }, async () => {
  while (left.length) {
    const i = left.shift(); out[i] = await plant(todo[i], ['X1,X2,X3', 'X4,X5']); console.log(out[i].say);
  }
}));
const caught = out.filter((o) => o.caught);
console.log(`S6c plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
