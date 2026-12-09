// SPEC_S1X amendment 7 section 8, step 2: the kernel's plants of lanes C and D. Each is a one-line edit to a copy of src/, the kernel is
// rebuilt, and the named gate is run on it; it must exit non-zero ("caught"). The unplanted copy is built and gated first and must be
// green (the control).
// usage: node plantscd.mjs [XC-P1,XC-P2,XC-P6a,XC-P6b,XC-P11,XD-P1a,XD-P1b,XD-P1c,XD-P4,XD-P5,XD-P6,XD-P7]   (writes build/plantcd_<name>/ and build/plantcd_<name>.wasm; XD-P1 kept as control per ruling 4)
import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const C = 'd6_corrx.wat', D = 'd7_digitx.wat', MEM = '00_memory.wat';
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ws = (str) => new RegExp(str.trim().split(/\s+/).map(esc).join('\\s+'), 'g');
const edit = (anchor, repl) => (s) => { const k = (s.match(ws(anchor)) || []).length; if (k !== 1) return k; return s.replace(ws(anchor), () => repl); };

// [what, gate, edits]
const plants = {
  'XC-P1': ['the cascade combining the final stack from the bottom up', 'gatec', [[C, edit(
    `(func $sc_end (param $c i32) (param $n i64) (result f64)
  (local $base i32) (local $d i32) (local $a i32)`,
    `(func $sc_end (param $c i32) (param $n i64) (result f64)
  (local $base i32) (local $d i32) (local $a i32) (local $k i32) (local $acc f64)
  (local.set $base (i32.add (global.get $SC_STACK) (i32.shl (local.get $c) (i32.const 9))))
  (local.set $d (i32.wrap_i64 (i64.popcnt (local.get $n))))
  (local.set $acc (f64.load (local.get $base)))
  (local.set $k (i32.const 1))
  (block $pd (loop $pl (br_if $pd (i32.ge_s (local.get $k) (local.get $d)))
    (local.set $acc (f64.add (local.get $acc) (f64.load (i32.add (local.get $base) (i32.shl (local.get $k) (i32.const 3))))))
    (local.set $k (i32.add (local.get $k) (i32.const 1))) (br $pl)))
  (return (local.get $acc))`)]]],
  'XC-P2': ['the cone test made on |v| < 0.1 in place of the integers', 'gatec', [[C, edit(
    '(local.set $cone (call $sc_cone (local.get $l) (local.get $m0) (local.get $m1) (local.get $m2)))',
    `(local.set $cone (select (select (i32.const 1) (i32.const -1) (f64.gt (local.get $q0) (f64.const 0.0))) (i32.const 0)
      (f64.lt (f64.sqrt (f64.add (f64.add (f64.mul (local.get $q1) (local.get $q1)) (f64.mul (local.get $q2) (local.get $q2))) (f64.mul (local.get $q3) (local.get $q3)))) (f64.const 0.1))))`)]]],
  'XC-P6a': ['an import', 'gatec', [[MEM, (s) => { const r = /\(memory \(export "memory"\) (\d+) (\d+)\)/g; const k = (s.match(r) || []).length; if (k !== 1) return k;
    return s.replace(r, (m) => '(import "Math" "sin" (func $plant_sin (param f64) (result f64)))\n' + m); }]]],
  'XC-P6b': ['a memory.grow in a dead function', 'gatec', [[C, edit('(func $sxc_refuse', '(func $plant_grow (result i32) (memory.grow (i32.const 1)))\n(func $sxc_refuse')]]],
  'XC-P11': ['the float reduction stopped after one pass (ruling 3)', 'gatec', [[C, edit(
    '(br_if $done (i32.ge_s (local.get $n) (i32.const 32)))', '(br_if $done (i32.ge_s (local.get $n) (i32.const 1)))')]]],
  'XD-P1': ['the string product right-multiplied (A_1 A_2 ...; control per ruling 4)', 'gated', [[D, edit(
    '(call $sc_m2mul (local.get $e) (local.get $m) (local.get $q))',
    '(call $sc_m2mul (local.get $m) (local.get $e) (local.get $q))')]]],
  'XD-P1a': ["dsum frame orientation fixed at r = 0 (ruling 4)", 'gated', [[D, edit(
    '(local.set $r (i32.rem_u (local.get $fr) (i32.const 3)))',
    '(local.set $r (i32.const 0))')]]],
  'XD-P1b': ["dsum non-reversing swap A_j ... A_2 A_0 A_1 (ruling 4)", 'gated', [[D, edit(
    '(call $sc_m2mul (local.get $e) (local.get $m) (local.get $q))',
    '(if (i32.eq (local.get $fr) (i32.const 1)) (then (call $sc_m2mul (local.get $m) (local.get $e) (local.get $q))) (else (call $sc_m2mul (local.get $e) (local.get $m) (local.get $q))))')]]],
  'XD-P1c': ["sxd_coh right-multiplied A^(n-1)(D - d) A_{r_n}(d) (ruling 4)", 'gated', [[D, edit(
    `(call $sc_m2mul (i32.add (global.get $HEADD) (i32.const 0xCC0))
                                    (call $sd_coh_at (local.get $cur) (local.get $k) (local.get $e0) (local.get $e1) (local.get $e2))
                                    (local.get $prod))`,
    `(call $sc_m2mul (call $sd_coh_at (local.get $cur) (local.get $k) (local.get $e0) (local.get $e1) (local.get $e2))
                                    (i32.add (global.get $HEADD) (i32.const 0xCC0))
                                    (local.get $prod))`)]]],
  'XD-P5': ['SEED written 0x5249505045533532 (ruling 2)', 'gated', [[D, edit('(global $SD_SEED  i64 (i64.const 0x524950504C455332))', '(global $SD_SEED  i64 (i64.const 0x5249505045533532))')]]],
  'XD-P6': ['the finaliser constant 0xBF58476D1CE4E5B9 written 0xBF58476D1CE4E5B8 in 01_splitmix.wat (ruling 2)', 'gated', [['01_splitmix.wat', edit('(i64.const 0xBF58476D1CE4E5B9)', '(i64.const 0xBF58476D1CE4E5B8)')]]],
  'XD-P7': ["spec's lattice sine through $l1_sincos without $sx_sc's guard (ruling 3)", 'gated', [[D, edit(
    '(call $sx_sc (f64.div (f64.mul (local.get $b) (local.get $ka)) (f64.const 2.0))) (local.set $bad) (drop) (local.set $s1)',
    '(call $l1_sincos (f64.div (f64.mul (local.get $b) (local.get $ka)) (f64.const 2.0))) (i32.const 0) (local.set $bad) (drop) (local.set $s1)')]]],
  'XD-P4': ['an import', 'gated', [[MEM, (s) => { const r = /\(memory \(export "memory"\) (\d+) (\d+)\)/g; const k = (s.match(r) || []).length; if (k !== 1) return k;
    return s.replace(r, (m) => '(import "Math" "cos" (func $plant_cos (param f64) (result f64)))\n' + m); }]]],
};

function build(name, edits) {
  const dir = join(here, 'build', 'plantcd_' + name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src'))) fs.copyFileSync(join(here, 'src', f), join(dir, f));
  for (const [file, fn] of edits) {
    const p = join(dir, file); const s = fs.readFileSync(p, 'utf8'); const r = fn(s);
    if (typeof r === 'number') throw new Error(`${name}: the edit of ${file} matched ${r} times, want 1`);
    fs.writeFileSync(p, r);
  }
  const out = join(here, 'build', 'plantcd_' + name + '.wasm');
  const b = spawnSync('bash', [join(here, 'build.sh'), dir, out], { encoding: 'utf8' });
  if (b.status !== 0) return { out: null, log: b.stderr + b.stdout };
  return { out };
}
const gateArgs = (gate, wasm) => (gate === 'gatec' ? [join(here, 'gatec.mjs'), wasm, join(here, 'pinsc.json')] : [join(here, 'gated.mjs'), wasm, join(here, 'pinsd.json')]);
const gating = Object.keys(plants).filter((k) => k !== 'XD-P1');
const which = (process.argv[2] || gating.join(',')).split(',');
const ctl = build('control', []);
for (const gate of ['gatec', 'gated']) {
  const c = spawnSync('node', gateArgs(gate, ctl.out), { encoding: 'utf8', timeout: 3600000 });
  console.log(`control ${gate}: ${c.status === 0 ? 'GREEN' : 'RED'} (${(c.stdout || '').trim().split('\n').pop()})`);
  if (c.status !== 0) process.exit(2);
}
let missed = 0;
for (const name of which) {
  const [what, gate, edits] = plants[name];
  const r = build(name, edits);
  if (!r.out) { console.log(`PLANT ${name} (${what}): CAUGHT at build (${r.log.trim().split('\n').pop()})`); continue; }
  const g = spawnSync('node', gateArgs(gate, r.out), { encoding: 'utf8', timeout: 3600000 });
  const lines = (g.stdout || '').trim().split('\n');
  const redLines = lines.filter((l) => /\(first|RED|TRAP/.test(l)).slice(0, 2).join(' | ').slice(0, 300);
  const caught = g.status !== 0;
  console.log(`PLANT ${name} (${what}): ${caught ? 'CAUGHT' : 'MISSED'} -- ${redLines || (g.stderr || '').trim().split('\n').slice(-1)[0]}`);
  if (!caught) missed++;
}
console.log(`plants: ${missed} missed`);
process.exit(missed ? 1 : 0);
