// S1P plants (SPEC_S1P section 6): each edit is an exact single-occurrence replacement in a copy of src/, the kernel is rebuilt
// with build.sh, gate3p.mjs --json is run, and a plant PASSES iff its first-named gate is red and every red gate is in its
// allowed list (gates red on the unpatched kernel are allowed for every plant).
// node plants3p.mjs
import fs from 'node:fs'; import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const pins = JSON.parse(fs.readFileSync(path.join(here, 'pins3p.json'), 'utf8'));
const G = ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7'];

function build(name, edits) {
  const dir = path.join(here, 'build', `plant3p_${name}`);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(path.join(here, 'src'))) fs.copyFileSync(path.join(here, 'src', f), path.join(dir, f));
  for (const [f, o, n] of edits) {
    const p = path.join(dir, f); const s = fs.readFileSync(p, 'utf8');
    const k = s.split(o).length - 1;
    if (k !== 1) return { dir, err: `NOT APPLIED: ${k} occurrences in ${f} of ${JSON.stringify(o.slice(0, 70))}` };
    fs.writeFileSync(p, s.replace(o, () => n));
  }
  try { execFileSync(path.join(here, 'build.sh'), [dir, path.join(dir, 'kernel.wasm')], { stdio: 'pipe', cwd: here }); }
  catch (e) { return { dir, err: `BUILD FAILED: ${String(e.stderr || e.message).slice(0, 300)}` }; }
  return { dir };
}
function gate(dir) {
  const r = spawnSync('node', [path.join(here, 'gate3p.mjs'), path.join(dir, 'kernel.wasm'), path.join(here, 'pins3p.json'), '--json'], { encoding: 'utf8', cwd: here });
  const last = (r.stdout || '').trim().split('\n').pop();
  try { const j = JSON.parse(last); return G.filter((g) => !j[g]); }
  catch { return null; }
}

// the baseline: the unpatched kernel, built the same way
const b = build('baseline', []);
if (b.err) { console.log(`baseline ${b.err}`); process.exit(1); }
const baseRed = gate(b.dir);
if (!baseRed) { console.log('baseline: gate3p.mjs gave no JSON line'); process.exit(1); }
console.log(`baseline red set (allowed for every plant): ${baseRed.join(',') || 'none'}`);

// order of the axes by r = t3 mod 3 (60_walk3.wat $w3_step)
const R0 = '(if (i32.eq (local.get $r) (i32.const 0))\n    (then\n      (call $w3_sub1 (i32.const 1))';
const R0_NEW = '(if (i32.ne (local.get $r) (i32.const 1))\n    (then\n      (call $w3_sub1 (i32.const 1))';
const R2 = '(if (i32.eq (local.get $r) (i32.const 2))\n    (then\n      (call $w3_sub3 (i32.const 1))';
const R2_NEW = '(if (i32.eq (local.get $r) (i32.const 9))\n    (then\n      (call $w3_sub3 (i32.const 1))';
const flip = (h) => h.slice(0, -1) + (parseInt(h.slice(-1), 16) ^ 1).toString(16);
const VPB = pins.vp_bits.toLowerCase();

const plants = [
  // [name, first-named gate, allowed list, edits]
  ['third_order_as_first', 'Q1', ['Q1', 'Q5', 'Q6'], [['60_walk3.wat', R0, R0_NEW], ['60_walk3.wat', R2, R2_NEW]]],
  // replay order by frames replayed: header i64 @184 (free in S1P; scratch, patched copy only) holds the replay's start t
  // (set in $w3_refine before the loop, cleared after); $w3_step takes r = (t3 - [184]) mod 3. Zero outside a replay.
  ['replay_by_count', 'Q6', ['Q6', 'Q1'], [
    ['60_walk3.wat', '(i64.rem_u (i64.load offset=128 (i32.const 0)) (i64.const 3))',
     '(i64.rem_u (i64.sub (i64.load offset=128 (i32.const 0)) (i64.load offset=184 (i32.const 0))) (i64.const 3))'],
    ['70_acuity3.wat', '  (i64.store offset=128 (i32.const 0) (i64.load offset=144 (i32.const 0)))\n  (block $done',
     '  (i64.store offset=128 (i32.const 0) (i64.load offset=144 (i32.const 0)))\n  (i64.store offset=184 (i32.const 0) (i64.load offset=144 (i32.const 0)))\n  (block $done'],
    ['70_acuity3.wat', '  (i32.store offset=136 (i32.const 0) (i32.const 0))\n  (call $w3_post (i32.const 2)',
     '  (i64.store offset=184 (i32.const 0) (i64.const 0))\n  (i32.store offset=136 (i32.const 0) (i32.const 0))\n  (call $w3_post (i32.const 2)'],
  ]],
  ['s1_1_for_s1_2_r1', 'Q1', ['Q1', 'Q5', 'Q6'], [['60_walk3.wat', '(call $w3_sub1 (i32.const 2))', '(call $w3_sub1 (i32.const 1))']]],
  ['vp_bits_one_bit', 'Q4', ['Q4', 'Q1'], [['62_table3p.wat', `0x${VPB.slice(2)}`, `0x${flip(VPB.slice(2))}`]]],
  ['coarse_reads_V3_while_cycling', 'Q1', ['Q1', 'Q5'], [['70_acuity3.wat', '(select (global.get $V3P_BITS) (global.get $V3_BITS)', '(select (global.get $V3_BITS) (global.get $V3_BITS)']]],
  ['cycle_after_first_frame', 'Q2', ['Q2'], [['60_walk3.wat', '(i64.eqz (i64.load offset=128 (i32.const 0)))', '(i32.const 1)']]],
  ['init_keeps_cycle3', 'Q2', ['Q2'], [['60_walk3.wat', '  (i32.store offset=168 (i32.const 0) (i32.const 262144))\n  (i32.store offset=176 (i32.const 0) (i32.const 0)))', '  (i32.store offset=168 (i32.const 0) (i32.const 262144)))']]],
];

let ok = 0;
for (const [name, first, list, edits] of plants) {
  const r = build(name, edits);
  if (r.err) { console.log(`WRONG  ${name}: ${r.err}`); continue; }
  const red = gate(r.dir);
  if (!red) { console.log(`WRONG  ${name}: gate3p.mjs gave no JSON line (crash)`); continue; }
  const allowed = new Set([...list, ...baseRed]);
  const named = red.includes(first) && !baseRed.includes(first);
  const stray = red.filter((g) => !allowed.has(g));
  const good = named && stray.length === 0;
  if (good) ok++;
  console.log(`${good ? 'CAUGHT' : 'WRONG '} ${name}: red ${red.join(',') || 'none'} (named ${first}${baseRed.includes(first) ? ', BASELINE-RED so not distinguishable' : ''}; allowed ${list.join(',')}${stray.length ? '; stray ' + stray.join(',') : ''})`);
}
console.log(`plants3p: ${ok} of 7`);
process.exit(ok === 7 ? 0 : 1);
