// Tier X2's fragment plants (SPEC_B2X section 10): each is a one-line change to a copy of the kernel's fragments, built to a
// scratch module, run under gatex2.mjs's own gate, which must turn RED. (XG1's plant is the host's and XG8's the referee's,
// both in gatex2.mjs; XG6's and XG7's are their own gates'.)
// Usage: node engine/kernel/plantsx2.mjs <scratch_dir>
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const scratch = process.argv[2];
if (!scratch) { console.error('usage: plantsx2.mjs <scratch_dir>'); process.exit(2); }

const PLANTS = [
  ['XG0', 'a Math.cos import', '00_memory.wat', '(memory (export "memory") 1785 1785)',
    '(import "Math" "cos" (func $plant_cos (param f64) (result f64)))\n(memory (export "memory") 1785 1785)'],
  ['XG2', 'a: the Fourier sum with zeta^(+...)', 'c0_x2.wat', '(local.set $k (i64.sub (i64.const 0)', '(local.set $k (i64.add (i64.const 0)'],
  ['XG2', "b: x2_frame(1) applied to side 0's index", 'c0_x2.wat',
    '(call $x2_symbol (i32.load (i32.add (global.get $HEAD2X) (i32.shl (local.get $side) (i32.const 2)))))',
    '(call $x2_symbol (i32.load (i32.add (global.get $HEAD2X) (i32.shl (local.get $side) (i32.const 2)))))\n  (local.set $side (i32.const 0))'],
  ['XG3', 'the contact on e_3 in place of n_S1R', 'c0_x2.wat',
    '(then (local.set $n0 (f64.reinterpret_i64 (i64.const 0x3FEBB67AE8584CAA))) (local.set $n2 (f64.const 0.5)))',
    '(then (local.set $n0 (f64.const 0.0)) (local.set $n2 (f64.const 1.0)))'],
  ['XG4', 't2 written h (not halved)', 'c0_x2.wat', '(local.set $t2 (f64.mul (f64.const 0.5) (local.get $h)))', '(local.set $t2 (local.get $h))'],
  ['XG5', 'the domain test written h <= 2.5', 'c0_x2.wat',
    '(if (i32.or (i32.eqz (i32.and (f64.gt (local.get $h) (f64.const 0.0)) (f64.le (local.get $h) (f64.const 2.0))))',
    '(if (i32.or (i32.eqz (i32.and (f64.gt (local.get $h) (f64.const 0.0)) (f64.le (local.get $h) (f64.const 2.5))))'],
  ['XG9', 'the f64 contact written with +i sg', 'c0_x2.wat', '(then (f64.neg (f64.mul (local.get $sg) (local.get $v))))',
    '(then (f64.mul (local.get $sg) (local.get $v)))'],
];

let bad = 0;
for (const [gate, what, file, from, to] of PLANTS) {
  const dir = join(scratch, `plant_${gate}_${what.slice(0, 1)}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(join(here, 'src'))) if (f.endsWith('.wat')) copyFileSync(join(here, 'src', f), join(dir, f));
  const text = readFileSync(join(dir, file), 'utf8');
  const n = text.split(from).length - 1;
  if (n !== 1) { console.log(`${gate} plant (${what}): the line to change occurs ${n} times, want 1 -> FAILED`); bad++; continue; }
  writeFileSync(join(dir, file), text.replace(from, to));
  const wasm = join(scratch, `plant_${gate}_${what.slice(0, 1)}.wasm`);
  execFileSync('bash', [join(here, 'build.sh'), dir, wasm], { stdio: 'pipe' });
  const r = spawnSync('node', [join(here, 'gatex2.mjs'), '--wasm', wasm, '--only', gate], { encoding: 'utf8' });
  const out = (r.stdout || '').trim().split('\n');
  const line = out.find((l) => l.startsWith(`${gate} RED`) || l.startsWith('X2 module has')) || out[out.length - 1];
  const convicted = r.status !== 0 && (out.some((l) => l.startsWith(`${gate} RED`)) || (gate === 'XG0' && out.some((l) => l.startsWith('X2 module has 1 imports'))));
  console.log(`${gate} plant (${what}): ${line} -> ${convicted ? 'CONVICTED' : 'FAILED'}`);
  if (!convicted) bad++;
}
console.log(bad ? `PLANTS: ${bad} FAILED` : `PLANTS: ${PLANTS.length}/${PLANTS.length} CONVICTED`);
process.exit(bad ? 1 : 0);
