// SPEC_GOLDWORM section 12, the kernel's plants of step 3: GWP1, GWP2, GWP3, GWP3b, GWP4, GWP7 (an import; a memory.grow in a
// dead function), GWP9, GWP12. Each is a change to a copy of the fragments in a scratch directory, built by build.sh and run
// through the gate the section names, which must turn red on every pin it names. A plant not applied exactly once, or not
// convicted, FAILS. Prints every plant's red rows.
//   node plantsgw.mjs --data <dir> --work <scratch dir> [--only GWP1,...]
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';

const here = path.dirname(new URL(import.meta.url).pathname);
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const data = opt('--data', null), work = opt('--work', null), only = opt('--only', null);
if (!data || !work) { console.error('plantsgw.mjs: --data and --work are required'); process.exit(2); }

const one = (from, to) => (s) => {
  const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(`anchor found ${n} times: ${from.slice(0, 80)}`);
  return s.replace(from, () => to);
};
const READ_NORMALISED = `(func $read_axis_f32 (param $f i32) (param $a i32) (param $e f32) (param $n i32) (param $out i32) (param $across i32)
  (local $d f32) (local $i i32) (local $o i32) (local $along f32) (local $ac f32) (local $r f32)
  ;; GWP12: n = a / sqrt(a . a), d = f . n, along_i = n_i * d
  (local.set $r (f32.sqrt (call $osum_dot_f32 (local.get $a) (i32.const 1) (local.get $a) (i32.const 1) (local.get $n))))
  (local.set $d (f32.const 0))
  (block $d0 (loop $l0
    (br_if $d0 (i32.ge_u (local.get $i) (local.get $n)))
    (local.set $o (i32.shl (local.get $i) (i32.const 2)))
    (local.set $d (f32.add (local.get $d) (f32.mul (f32.load (i32.add (local.get $f) (local.get $o)))
                                                   (f32.div (f32.load (i32.add (local.get $a) (local.get $o))) (local.get $r)))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l0)))
  (local.set $i (i32.const 0))
  (block $done
    (loop $l
      (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $o (i32.shl (local.get $i) (i32.const 2)))
      (local.set $along (f32.mul (f32.div (f32.load (i32.add (local.get $a) (local.get $o))) (local.get $r)) (local.get $d)))
      (local.set $ac (f32.sub (f32.load (i32.add (local.get $f) (local.get $o))) (local.get $along)))
      (f32.store (i32.add (local.get $across) (local.get $o)) (local.get $ac))
      (f32.store (i32.add (local.get $out) (local.get $o)) (f32.add (local.get $along) (f32.mul (local.get $e) (local.get $ac))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l))))
`;
// name: [what, fragment, edit, gate ('gategw' with --only pins, or 'gw4'), the pins that must each show a red row]
const PLANTS = {
  GWP1: ['a one-bit change in a hash constant (0xBF58476D1CE4E5B9 written 0xBF58476D1CE4E5B8)', '01_splitmix.wat',
    one('(i64.const 0xBF58476D1CE4E5B9)', '(i64.const 0xBF58476D1CE4E5B8)'), 'gategw', ['GW-SM', 'gw-hash', 'gw-codes', 'gw-logits']],
  GWP2: ['one atom index off by one: idx = (h rem_u atoms) + 1', 'g0_goldworm.wat',
    one('(i32.wrap_i64 (i64.rem_u (local.get $h) (i64.extend_i32_u (local.get $atoms))))',
      '(i32.add (i32.wrap_i64 (i64.rem_u (local.get $h) (i64.extend_i32_u (local.get $atoms)))) (i32.const 1))'),
    'gategw', ['gw-codes', 'gw-logits']],
  GWP3: ['a reordered sum: $osum_dot_f32 from index n - 1 down to 0', 'g0_goldworm.wat',
    one(`      (local.set $s (f32.add (local.get $s) (f32.mul (f32.load (local.get $a)) (f32.load (local.get $b)))))`,
      `      (local.set $s (f32.add (local.get $s) (f32.mul (f32.load (i32.add (local.get $a) (i32.mul (i32.sub (i32.sub (local.get $n) (i32.const 1)) (i32.shl (local.get $i) (i32.const 1))) (local.get $sa)))) (f32.load (i32.add (local.get $b) (i32.mul (i32.sub (i32.sub (local.get $n) (i32.const 1)) (i32.shl (local.get $i) (i32.const 1))) (local.get $sb)))))))`),
    'gategw', ['gw-dot', 'gw-read', 'gw-logits']],
  GWP3b: ["CODE's j loop run 3, 2, 1, 0", 'g0_goldworm.wat',
    one('(call $sm64_at (i64.or (local.get $key) (i64.extend_i32_u (local.get $j))) (i64.const 1))',
      '(call $sm64_at (i64.or (local.get $key) (i64.extend_i32_u (i32.sub (i32.const 3) (local.get $j)))) (i64.const 1))'),
    'gategw', ['gw-codes']],
  GWP4: ["a dropped sign bit: $trace_term_f32's negation removed", 'g0_goldworm.wat',
    one('      (if (local.get $neg) (then (local.set $r (f32.neg (local.get $r)))))\n', ''), 'gategw', ['gw-codes', 'gw-logits']],
  GWP7a: ['an import', '00_memory.wat',
    one('(memory (export "memory") 1206 1206)', '(import "Math" "exp" (func $plant_exp (param f64) (result f64)))\n(memory (export "memory") 1206 1206)'),
    'gw4', ['imports']],
  GWP7b: ['a memory.grow in a dead function', 'g0_goldworm.wat',
    one('(func $gw_pos (export "gw_pos")', '(func $gw_plant_grow (result i32) (memory.grow (i32.const 1)))\n(func $gw_pos (export "gw_pos")'),
    'gw4', ['memory.grow']],
  GWP9: ["gw_step's pos = 256 refusal removed", 'g0_goldworm.wat',
    one('  (if (i32.ge_u (i32.load offset=12 (global.get $HEADGW)) (i32.const 256)) (then (call $gw_refuse (i32.const 3)) (return (i32.const 0))))\n', ''),
    'gategw', ['gw-refuse']],
  GWP12: ['the read normalised: n = a / sqrt(a . a), d = f . n', 'g0_goldworm.wat',
    (s) => { const a = s.indexOf('(func $read_axis_f32'), b = s.indexOf(';; EXP(x)'); if (a < 0 || b < a) throw new Error('read anchor'); return s.slice(0, a) + READ_NORMALISED + '\n' + s.slice(b); },
    'gategw', ['gw-read', 'gw-logits']],
};
const onlyPins = { 'GW-SM': 'hash', 'gw-hash': 'hash', 'gw-codes': 'codes', 'gw-logits': 'logits', 'gw-dot': 'dot', 'gw-read': 'read', 'gw-refuse': 'refuse' };

let failed = 0;
for (const [name, [what, frag, edit, gate, pinsMust]] of Object.entries(PLANTS)) {
  if (only && !only.split(',').includes(name)) continue;
  const dir = path.join(work, name, 'src');
  fs.rmSync(path.join(work, name), { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(path.join(here, 'src'))) fs.copyFileSync(path.join(here, 'src', f), path.join(dir, f));
  let applied = true;
  try { fs.writeFileSync(path.join(dir, frag), edit(fs.readFileSync(path.join(dir, frag), 'utf8'))); }
  catch (e) { applied = false; console.log(`PLANT ${name} NOT APPLIED: ${e.message}`); }
  if (!applied) { failed++; continue; }
  const wasm = path.join(work, name, 'kernel.wasm');
  const b = spawnSync('bash', [path.join(here, 'build.sh'), dir, wasm], { encoding: 'utf8' });
  if (b.status !== 0) { console.log(`PLANT ${name} build failed: ${(b.stderr || b.stdout).trim().split('\n').slice(-2).join(' | ')}`); failed++; continue; }
  let r;
  if (gate === 'gw4') r = spawnSync('node', [path.join(here, 'gate_gw', 'gw4.mjs'), wasm], { encoding: 'utf8' });
  else r = spawnSync('node', [path.join(here, 'gategw.mjs'), '--wasm', wasm, '--data', data,
    '--only', [...new Set(pinsMust.map((p) => onlyPins[p]))].join(',')], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const out = (r.stdout || '') + (r.stderr || '');
  fs.writeFileSync(path.join(work, name, 'gate.log'), out);
  const reds = out.split('\n').filter((l) => / RED row: /.test(l));
  const missing = pinsMust.filter((p) => !reds.some((l) => (p === 'GW-SM' ? l.startsWith('GW-SM RED') : l.includes(p))));
  const caught = r.status !== 0 && missing.length === 0;
  console.log(`plant ${name} (${what}) on ${gate}: ${caught ? 'CAUGHT' : 'MISSED'}; ${reds.length} red rows${missing.length ? `; no red row on ${missing.join(', ')}` : ''}`);
  for (const l of reds.slice(0, 12)) console.log(`  ${l.slice(0, 200)}`);
  if (!caught) failed++;
}
console.log(failed ? `plantsgw: ${failed} FAILED` : 'plantsgw: every plant caught');
process.exit(failed ? 1 : 0);
