// SPEC_S1X amendment 8 step 3's kernel plants: each a one-line change to a copy of the fragments, built with build.sh into the
// scratch directory and read by gatew.mjs (XW1, XW4's module lines) on the scripts it names. A plant FAILS if its gate stays green.
// WP7 (the referee's kernel mode on Rust's ln) is gate_w/plant_wp7.sh.
// usage: node plantsw.mjs <tables_dir> <scratch_dir> [WP1,WP2,...]
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [tdir, sdir, only] = process.argv.slice(2);
const W = 'd8_walkw.wat', MEM = '00_memory.wat';
const sub = (a, b) => (s) => { const k = s.split(a).length - 1; return k === 1 ? s.replace(a, b) : k; };
const PL = {
  WP1: ['the rungs exchanged in section 2.2', 'w-aphys,w-grid,w-solve', [[W, sub(
    '(f64.sub (f64.mul (f64.const 2.0) (f64.mul (f64.load offset=136 (local.get $w)) (local.get $n2)))\n             (f64.mul (f64.load offset=128 (local.get $w)) (local.get $n1)))',
    '(f64.sub (f64.mul (f64.const 2.0) (f64.mul (f64.load offset=128 (local.get $w)) (local.get $n1)))\n             (f64.mul (f64.load offset=136 (local.get $w)) (local.get $n2)))')]]],
  WP2: ["der(0) as the forward difference", 'w-solve', [[W, sub(
    `      (f64.div (f64.sub (f64.add (f64.mul (f64.const -3.0) (call $w_arr (local.get $y) (i32.const 0)))
                                 (f64.mul (f64.const 4.0) (call $w_arr (local.get $y) (i32.const 1))))
                        (call $w_arr (local.get $y) (i32.const 2)))
               (f64.sub (call $w_arr (local.get $x) (i32.const 2)) (call $w_arr (local.get $x) (i32.const 0)))))))`,
    `      (f64.div (f64.sub (call $w_arr (local.get $y) (i32.const 1)) (call $w_arr (local.get $y) (i32.const 0)))
               (f64.sub (call $w_arr (local.get $x) (i32.const 1)) (call $w_arr (local.get $x) (i32.const 0)))))))`)]]],
  WP3: ['the lower extension constant', 'w-solve', [[W, sub(
    `    (then (return (f64.div (f64.mul (call $w_arr (local.get $y) (i32.const 0)) (local.get $kap))
                           (call $a_exp (call $w_arr (local.get $x) (i32.const 0)))))))`,
    `    (then (return (call $w_arr (local.get $y) (i32.const 0)))))`)]]],
  WP4: ['the bisection midpoint 0.5 (a + b)', 'w-solve', [[W, sub(
    '(local.set $mm (f64.sqrt (f64.mul (local.get $a) (local.get $b))))',
    '(local.set $mm (f64.mul (f64.const 0.5) (f64.add (local.get $a) (local.get $b))))')]]],
  WP5: ["geomspace without its two end assignments", 'w-grid,w-solve', [[W, sub(
    `  (if (i32.eqz (local.get $i)) (then (local.set $v (local.get $a))))
  (if (i32.eq (local.get $i) (i32.sub (local.get $n) (i32.const 1))) (then (local.set $v (local.get $b))))`, '')]]],
  WP6: ['kappa_of_n as c (y y)', 'w-solve', [[W, sub(
    '(f64.mul (f64.mul (f64.mul (f64.load offset=144 (local.get $w)) (f64.load offset=152 (local.get $w))) (f64.load offset=152 (local.get $w)))',
    '(f64.mul (f64.mul (f64.load offset=144 (local.get $w)) (f64.mul (f64.load offset=152 (local.get $w)) (f64.load offset=152 (local.get $w))))')]]],
  WP10a: ['an import', 'w-net', [[MEM, sub('(memory (export "memory") 1784 1784)', '(import "Math" "exp" (func $plant_exp (param f64) (result f64)))\n(memory (export "memory") 1784 1784)')]]],
  WP10b: ['a memory.grow in a dead function', 'w-net', [[W, sub('(func $w_zero ', '(func $plant_grow (result i32) (memory.grow (i32.const 1)))\n(func $w_zero ')]]],
  WP11: ["sxw_frames not checking SV's 1e300 bound", 'w-refuse', [[W, sub(
    '(i32.eqz (f64.gt (f64.abs (call $w_arr (i32.add (local.get $tab) (i32.const 0x400000)) (local.get $k))) (f64.const 1e300)))',
    '(i32.const 1)')]]],
  WP12: ['a refused f64 export returning +0.0', 'w-refuse', [[W, sub('  (f64.const -inf))', '  (f64.const 0.0))')]]],
  WP16: ['sxw_frames leaving ok[t] set when refused', 'w-refuse', [[W, sub(
    `      (i32.store offset=28 (i32.add (local.get $h) (i32.shl (local.get $t) (i32.const 2))) (i32.const 0))
      (return (call $w_refuse_i))))`, `      (return (call $w_refuse_i))))`)]]],
  WP17: ["GRID's strictly increasing check dropped", 'w-refuse', [[W, sub(
    `    (if (i32.eqz (f64.gt (call $w_arr (local.get $x) (local.get $i)) (call $w_arr (local.get $x) (i32.sub (local.get $i) (i32.const 1)))))
      (then (return (i32.const 1))))`, '')]]],
};
const want = only ? only.split(',') : Object.keys(PL);
let missed = 0;
for (const k of want) {
  const [what, scripts, edits] = PL[k];
  const d = join(sdir, 'plant_' + k); rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true });
  cpSync(join(here, 'src'), join(d, 'src'), { recursive: true });
  let okEdit = true;
  for (const [f, fn] of edits) {
    const s = readFileSync(join(d, 'src', f), 'utf8'); const r = fn(s);
    if (typeof r !== 'string') { console.log(`${k}: the edit matched ${r} times in ${f}, want 1`); okEdit = false; } else writeFileSync(join(d, 'src', f), r);
  }
  if (!okEdit) { missed++; console.log(`${k} NOT APPLIED`); continue; }
  const b = spawnSync('bash', [join(here, 'build.sh'), join(d, 'src'), join(d, 'kernel.wasm')], { encoding: 'utf8' });
  if (b.status !== 0) { console.log(`${k}: build failed: ${(b.stdout + b.stderr).trim().split('\n').slice(-2).join(' | ')}`); missed++; continue; }
  const g = spawnSync('node', [join(here, 'gatew.mjs'), tdir, '--wasm', join(d, 'kernel.wasm'), '--scripts', scripts, '--no-xw5', '--src', join(d, 'src')], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const out = (g.stdout + g.stderr).trim().split('\n');
  const red = g.status !== 0;
  console.log(`${k} (${what}) on ${scripts}: ${out.filter((l) => /XW1 w-|XW4 module|GATEW|XW1 RED/.test(l)).slice(0, 8).join(' | ')}`);
  console.log(`${k} ${red ? 'CAUGHT' : 'MISSED'}`);
  if (!red) missed++;
}
console.log(missed ? `PLANTSW: ${missed} missed or not applied` : 'PLANTSW: every plant caught');
process.exit(missed ? 1 : 0);
