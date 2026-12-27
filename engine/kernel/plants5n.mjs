// The planted faults of the count (briefs/COUNT.md, part 5), thirteen: the unit of action and the frame, 3; the take,
// 3; the shares, 4; the count, 2; the memory, 1. A fault is an edit of a copy of src_s5n/, each text of it of one
// match. The module is built under its own name and gate5n.mjs is run on it, without the cost and the older gate. A
// fault is caught when any test is red. A plant that nothing catches is a missing test. The module with no fault is
// built and read first, and it is green.
// usage: node plants5n.mjs [name ...] [--law src_s5y]
// A row is the fault's name, the brief's words, the file, and the edit: each text as it stands and the text in its
// place, or a function on the whole file. A row whose text does not match once is told as NO EDIT and is not caught.
// Two modules are gated side by side.
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), li = args.indexOf('--law');
const LAW = li < 0 ? 'src_s5y' : args[li + 1], V = '9v_count5.wat', M = '00_memory.wat';
const BETWEEN = '(f64.ge (local.get $z) (local.get $lo)) (f64.le (local.get $z) (local.get $hi))';
const PLANTS = [
  // the unit of action, the names and the frame
  ['action_without_accel', 'ħ without ACCEL\'s root', V,
    '(f64.mul (global.get $m_ACCEL) (global.get $u_ME))', '(global.get $u_ME)'],
  ['ends_named', 'the ends\' molecules named', V,
    (s) => s.replaceAll(BETWEEN, '(i32.const 1) (i32.const 1)')],
  ['moments_exchanged', 'two moments exchanged', V,
    '(f64.store offset=40 (local.get $u) (f64.div (f64.const 1.0) (local.get $ix)))',
    '(f64.store offset=40 (local.get $u) (f64.div (f64.const 1.0) (local.get $iy)))',
    '(f64.store offset=48 (local.get $u) (f64.div (f64.const 1.0) (local.get $iy)))',
    '(f64.store offset=48 (local.get $u) (f64.div (f64.const 1.0) (local.get $ix)))'],
  // the take
  ['y_turned', 'the frame\'s y turned', V,
    '(f64x2.mul (local.get $lz) (local.get $az)))\n          (local.get $jy))',
    '(f64x2.mul (local.get $lz) (local.get $az)))\n          (f64x2.neg (local.get $jy)))'],
  ['row_late', 'a row read one take late', V,
    '(i32.sub (i32.wrap_i64 (local.get $taken)) (local.get $k))',
    '(i32.sub (i32.wrap_i64 (local.get $taken)) (i32.add (local.get $k) (i32.const 1)))'],
  ['velocity_written', 'a take that writes a velocity', V,
    '(call $u_motions (call $u_row_at (i32.wrap_i64 (local.get $taken))))',
    '(call $u_motions (call $u_row_at (i32.wrap_i64 (local.get $taken))))\n'
    + '  (f64.store (global.get $V5) (f64.mul (f64.load (global.get $V5)) (f64.const 0x1.0000000000001p+0)))'],
  // the shares
  ['no_window', 'the window left out', V,
    '(f64.add (f64.const 1.0)\n'
    + '              (f64.load offset=0x4000 (i32.add (global.get $UW5) (i32.shl (local.get $k) (i32.const 5)))))',
    '(f64.const 2.0)'],
  ['first_share_whole', 'S_0 whole', V,
    '(f64x2.mul (v128.const f64x2 0.5 0.5) (v128.load offset=0x8000 (local.get $p)))',
    '(v128.load offset=0x8000 (local.get $p))',
    '(f64x2.mul (v128.const f64x2 0.5 0.5) (v128.load offset=0x8010 (local.get $p)))',
    '(v128.load offset=0x8010 (local.get $p))'],
  ['shares_not_divided', 'the shares not divided by their sum', V,
    '(f64x2.div (v128.const f64x2 3.0 1.0) (local.get $ta))', '(v128.const f64x2 3.0 1.0)',
    '(f64x2.div (v128.const f64x2 1.0 1.0) (local.get $tb))', '(v128.const f64x2 1.0 1.0)'],
  ['travel_weighs_1', 'travel weighed 1', V,
    '(f64x2.div (v128.const f64x2 3.0 1.0) (local.get $ta))',
    '(f64x2.div (v128.const f64x2 1.0 1.0) (local.get $ta))'],
  // the count
  ['no_half_count', 'the half count left out', V,
    '(f64.add (local.get $h) (call $xf_ln (f64.div (local.get $d) (local.get $h2))))',
    '(call $xf_ln (f64.div (local.get $d) (local.get $h2)))'],
  ['part_added', 'choice 3\'s part added', V,
    '(f64.sub (call $u_all (local.get $a0) (local.get $b0)) (local.get $part))',
    '(f64.add (call $u_all (local.get $a0) (local.get $b0)) (local.get $part))',
    '(f64.sub (call $u_all (local.get $a1) (local.get $b1)) (local.get $part))',
    '(f64.add (call $u_all (local.get $a1) (local.get $b1)) (local.get $part))'],
  // the memory
  ['one_page_more', 'a page more', M,
    (s) => s.replace(/^\(memory \(export "memory"\) (\d+) \d+\)$/m, (_, n) => {
      const p = Number(n) + 1;
      return `(memory (export "memory") ${p} ${p})`;
    })],
];
const run = (cmd, a) => new Promise((done) => {
  execFile(cmd, a, { encoding: 'utf8', cwd: here, timeout: 600000 }, (err, out, e2) => {
    done({ code: err ? (err.code ?? 'stopped') : 0, out, e2 });
  });
});
async function plant([name, words, file, ...edits]) {
  // its own name, so that builds side by side stage apart
  const own = `plant5n_${name}`, dir = join(here, 'build', own);
  const clear = () => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `src_s5n_${own}`), { recursive: true, force: true });
    fs.rmSync(join(here, 'build', `${own}.wat`), { force: true });
  };
  clear();
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src_s5n'))) fs.copyFileSync(join(here, 'src_s5n', f), join(dir, f));
  if (file) {
    const was = fs.readFileSync(join(dir, file), 'utf8');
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
    fs.writeFileSync(join(dir, file), s);
  }
  const wasm = join(dir, `${own}.wasm`), b = await run('bash', ['build_s5n.sh', wasm, dir, LAW]);
  if (b.code) { clear(); return { name, say: `NO BUILD ${name}: ${b.e2.trim().split('\n').pop()}` }; }
  const g = await run(process.execPath, ['gate5n.mjs', wasm, '--no-cost', '--no-older']);
  const red = [...g.out.matchAll(/^(N\d) [^:]*: FAIL/gm)].map((m) => m[1]);
  clear();
  if (!/^S5n kernel gates: /m.test(g.out)) {
    return { name, say: `NO GATE ${name}: ${String(g.e2 || g.out || g.code).trim().split('\n').pop()}` };
  }
  const say = red.length ? `CAUGHT ${name}: red ${red.join(',')}` : `MISSED ${name}: ${words}`;
  return { name, red, out: g.out, say };
}
const named = args.filter((a, i) => !a.startsWith('--') && (li < 0 || i !== li + 1));
const todo = PLANTS.filter((p) => !named.length || named.includes(p[0]));
const unknown = named.filter((n) => !PLANTS.some((p) => p[0] === n));
if (unknown.length) { console.log(`plants5n: no fault is named ${unknown.join(', ')}`); process.exit(1); }
const control = await plant(['control', 'no fault', null]);
if (!control.red || control.red.length) {
  console.log(`the module with no fault is not green: ${control.say}\n${control.out ?? ''}`);
  process.exit(1);
}
const out = [], left = [...todo.keys()];
await Promise.all([0, 1].map(async () => {
  while (left.length) { const i = left.shift(); out[i] = await plant(todo[i]); console.log(out[i].say); }
}));
const caught = out.filter((o) => o.red?.length), sole = {};
for (const o of caught) if (o.red.length === 1) sole[o.red[0]] = (sole[o.red[0]] ?? 0) + 1;
const alone = Object.entries(sole).sort().map(([g, n]) => `${g} ${n}`).join(', ');
console.log(`caught by one test alone: ${alone || 'none'}`);
console.log(`S5n plants: ${caught.length}/${todo.length}`);
process.exit(caught.length === todo.length ? 0 : 1);
