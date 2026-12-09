// S1R plants (SPEC_S1R.md section 7). Each plant is made on a copy of src/: exact-string patches (each must
// be found exactly once, else NOT APPLIED), build.sh into a temp dir, gate1r.mjs --json, and the plant's
// FIRST-named gate must be red.   usage: node plants1r.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(here, 'src');
const W = 'a0_read1r.wat';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'plants1r-'));

// [name, first-named gate, [[file, old, new], ...]]
const plants = [
  ['read_before_place_plus_1', 'R1', [[W,
    '(if (i32.and (i32.eq (local.get $s) (local.get $place)) (i32.eqz (local.get $skip)))',
    '(if (i32.and (i32.eq (local.get $s) (i32.add (local.get $place) (i32.const 1))) (i32.eqz (local.get $skip)))']]],
  ['substep7_size_1', 'R1', [[W, '(i32.const 0x1084)', '(i32.const 0x1004)']]],
  ['third_frame_order_as_first', 'R1', [[W, '(i32.const 0x21262464)', '(i32.const 0x06462464)']]],
  ['e_is_1_minus_h', 'R1', [
    [W, '(f64.sub (f64.const 1.0) (f64.mul (f64.const 0.5) (local.get $h)))', '(f64.sub (f64.const 1.0) (local.get $h))'],
    [W, '(f64.add (f64.const 1.0) (f64.mul (f64.const 0.5) (local.get $h)))', '(f64.const 1.0)']]],
  ['refine_replays_from_beat0', 'R5', [[W,
    '(i64.store (global.get $HEAD1R) (i64.load offset=24 (global.get $HEAD1R)))',
    '(i64.store (global.get $HEAD1R) (i64.const 0))']]],
  // the bank is never filled at the coarsen, so the refine's restore copies zeros back
  ['bank_not_restored', 'R5', [[W,
    '(call $r1_copy (global.get $BANK1R) (global.get $FLAV1R))',
    '(drop (global.get $BANK1R))']]],
  ['flag0_stuck_on', 'R3', [[W,
    '(local.set $fl (i32.load offset=48 (global.get $HEAD1R)))',
    '(local.set $fl (i32.or (i32.load offset=48 (global.get $HEAD1R)) (i32.const 1)))']]],
  ['math_import', 'R6', [['00_memory.wat',
    '(memory (export "memory") 5788 5788)',
    '(import "Math" "sin" (func (param f64) (result f64)))\n(memory (export "memory") 5788 5788)']]],
];

const count = (s, sub) => s.split(sub).length - 1;
let ok = 0;
plants.forEach(([name, gate, edits], idx) => {
  const dir = path.join(tmp, `src_${idx}`);
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(SRC)) fs.copyFileSync(path.join(SRC, f), path.join(dir, f));
  for (const [f, o, n] of edits) {
    const p = path.join(dir, f);
    const s = fs.readFileSync(p, 'utf8');
    const c = count(s, o);
    if (c !== 1) {
      console.log(`${name}: NOT APPLIED (${c} matches of the old string in ${f}); named ${gate}; not red`);
      return;
    }
    fs.writeFileSync(p, s.replace(o, () => n));
  }
  const wasm = path.join(tmp, `plant_${idx}.wasm`);
  const b = spawnSync('bash', [path.join(here, 'build.sh'), dir, wasm], { encoding: 'utf8' });
  if (b.status !== 0) {
    console.log(`${name}: BUILD FAILED (${(b.stderr || '').trim().split('\n').slice(-2).join(' | ')}); named ${gate}; not red`);
    return;
  }
  const g = spawnSync('node', [path.join(here, 'gate1r.mjs'), wasm, '--json'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const lines = (g.stdout || '').trim().split('\n');
  let res;
  try { res = JSON.parse(lines[lines.length - 1]); } catch {
    console.log(`${name}: GATE OUTPUT UNREADABLE (${(g.stderr || lines.slice(-2).join(' ')).trim().slice(0, 200)}); named ${gate}; not red`);
    return;
  }
  const red = Object.keys(res).filter((k) => !res[k]);
  const hit = red.includes(gate);
  if (hit) ok++;
  console.log(`${name}: named ${gate}; ${hit ? 'RED' : 'NOT RED'}; red gates: ${red.join(',') || 'none'}`);
});
console.log(`plants1r: ${ok} of ${plants.length} turned their named gate red`);
process.exit(ok === plants.length ? 0 : 1);
