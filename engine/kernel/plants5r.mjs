// S5r plants (SCAFFOLD.md section 15.6's table as SPEC_S5.md Amendment 19 item 2 lists it): each edit is made to a
// copy of src_s5/, the module is rebuilt by build.sh, and gate5r.mjs is run on it with --no-r2 --no-cost. The FIRST-
// named gate must be red, and no gate outside the list may be. A gate line that says "(not run" is a consequence
// of a missing instance, not a reading, and is not counted red. Every edit must match exactly once.
// The lists are Amendment 19's, derived there before any gate run: the first-named gate, the gates the fault turns
// red with it, and the gates a run that halts under the fault turns red (R5, and R4, which a halt leaves unread).
// The control: gate5r.mjs on the unplanted kernel_s5.wasm runs first, and under each plant the gate lines and read
// lines that differ from the control's are printed (R10, which carries timings, is left out of the comparison).
// usage: node plants5r.mjs [--build-only] [name ...]   (from engine/kernel; no names: all 12)
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const W = '99_water5.wat', M = '00_memory.wat';
const sub = (o, n) => (s) => { const k = s.split(o).length - 1; if (k !== 1) return k; return s.replace(o, () => n); };
// an edit made inside one function's text: from its "(func $name" to the next function's
const within = (name, ed) => (s) => {
  const head = new RegExp(`\\(func \\$${name}(?=\\s)`, 'g');
  const c = (s.match(head) ?? []).length;
  if (c !== 1) return c;
  const a = s.search(head);
  const next = s.indexOf('\n(func ', a + 1);
  const b = next < 0 ? s.length : next;
  const r = ed(s.slice(a, b));
  return typeof r === 'number' ? r : s.slice(0, a) + r + s.slice(b);
};
const STEPS5 = `  (i64.store offset=672 (global.get $HEAD0)
    (i64.add (i64.load offset=672 (global.get $HEAD0)) (i64.const 1)))  ;; steps5
`;
const KB = `      (f64.store offset=832 (global.get $HEAD0)
        (f64.add (f64.load offset=832 (global.get $HEAD0))
          (f64.sub (f64.load offset=760 (global.get $HEAD0)) (local.get $kpre))))))  ;; kb5`;
const SXY = '(local.set $sxy (f64x2.add (local.get $sxy) (f64x2.add (v128.load offset=0 (local.get $pf)) (v128.const f64x2 0 0))))';
const SZ = '(local.set $sz (f64.add (local.get $sz) (f64.add (f64.load offset=16 (local.get $pf)) (f64.const 0.0))))';
const MATH = '(import "Math" "exp" (func $plant_exp (param f64) (result f64)))\n(memory (export "memory") 489 489)';

// [name, the stake's row, the list (first-named first), edits]
const plants = [
  ['handover_before_the_kick', 'under rules 1 and 2 the hand-over put back before the kick (S5a\'s order)', ['R4', 'R1', 'R5'],
    [[W, within('m_step', sub('      (if (i32.eqz (local.get $rule))\n        (then (call $m_refresh)))))', '      (call $m_refresh)))'))],
      [W, within('m_step', sub('      (local.set $kpre (f64.load offset=760 (global.get $HEAD0)))  ;; ekin5\n      (call $m_refresh)', '      (local.set $kpre (f64.load offset=760 (global.get $HEAD0)))  ;; ekin5\n      (nop)'))]]],
  ['kb_carry_dropped', 'the hand-over\'s kinetic change not carried into kb', ['R1'],
    [[W, within('m_step', sub(KB, '      (nop)))'))]]],
  ['refresh_row_stamped_early', 'the refresh row stamped before the step counter is incremented', ['R4', 'R1'],
    [[W, within('m_step', sub(STEPS5, ''))],
      [W, within('m_step', sub('  (local.set $asum (call $m_forces))\n', `${STEPS5}  (local.set $asum (call $m_forces))\n`))]]],
  ['refine_without_the_bank', 'the refine\'s v + RELV dropped', ['R4', 'R1', 'R5'],
    [0, 8, 16].map((o) => [W, within('m_refresh', sub(`(f64.store offset=${o} (local.get $pv) (f64.add (f64.load offset=${o} (local.get $pv)) (f64.load offset=${o} (local.get $pr))))`, '(nop)'))])],
  ['rule1_pair_test_without_the_element', 'rule 1\'s pair test without the element (grp_i = grp_j dropped: S5a\'s skip)', ['R4', 'R1', 'R5'],
    [[W, within('m_forces', sub('(if (local.get $elem)', '(if (i32.const 0)'))]]],
  ['rule1_coarse_through_shake', 'rule 1\'s coarse sites sent through SHAKE and the velocity rewrite', ['R3', 'R1', 'R4', 'R5'],
    [[W, within('m_step', sub('      (if (local.get $rule)\n        (then\n          (if (i32.load offset=0 (call $m_mol (local.get $m)))  ;; coarse', '      (if (i32.eq (local.get $rule) (i32.const 2))\n        (then\n          (if (i32.load offset=0 (call $m_mol (local.get $m)))  ;; coarse'))]]],
  ['rule2_elements_on_their_own_velocity', 'rule 2\'s coarse elements moved each on its own velocity', ['R4', 'R1', 'R3', 'R5'],
    [[W, within('m_step', sub('  (if (i32.eq (local.get $rule) (i32.const 2))\n    (then (call $m_object (local.get $dt))))', '  (nop)'))],
      [W, within('m_step', sub('(if (i32.ne (local.get $rule) (i32.const 2))', '(if (i32.const 1)'))],
      [W, within('m_step', sub('(if (i32.eq (local.get $rule) (i32.const 1))\n                (then (call $m_glide (local.get $m) (local.get $dt))))', '(call $m_glide (local.get $m) (local.get $dt))'))]]],
  ['rule2_dv_from_first_coarse_molecule', 'rule 2\'s dv from the first coarse molecule\'s force alone', ['R1', 'R4', 'R5'],
    [[W, within('m_object', sub(SXY, `(if (i32.eq (local.get $m) (local.get $first)) (then\n                ${SXY}))`))],
      [W, within('m_object', sub(SZ, `(if (i32.eq (local.get $m) (local.get $first)) (then\n                ${SZ}))`))]]],
  ['rule2_v_the_plain_mean', 'rule 2\'s V the plain mean of the coarse sites\' velocities', ['R1'],
    [[W, within('m_object', sub('(local $sxy v128) (local $sz f64) (local $mall f64) (local $mk f64) (local $a f64)', '(local $sxy v128) (local $sz f64) (local $mall f64) (local $mk f64) (local $a f64) (local $np f64)'))],
      [W, within('m_object', sub('(local.set $mk (call $m_mass (local.get $row) (local.get $k)))', '(local.set $mk (f64.const 1.0))\n              (local.set $np (f64.add (local.get $np) (f64.const 1.0)))'))],
      [W, within('m_object', sub('(f64x2.div (local.get $pxy) (f64x2.splat (local.get $mall)))', '(f64x2.div (local.get $pxy) (f64x2.splat (local.get $np)))'))],
      [W, within('m_object', sub('(f64.div (local.get $pz) (local.get $mall))', '(f64.div (local.get $pz) (local.get $np))'))]]],
  ['set_rule_2_stores_1', 'm_set_rule(2) stores 1', ['R1', 'R3'],
    [[W, within('m_set_rule', sub('(select (local.get $k) (i32.const 0)', '(select (i32.const 1) (i32.const 0)'))]]],
  ['set_rule_stores_0', 'm_set_rule stores 0 whatever k (S5a\'s law runs)', ['R5', 'R1', 'R4', 'R3'],
    [[W, within('m_set_rule', sub('(select (local.get $k) (i32.const 0)', '(select (i32.const 0) (i32.const 0)'))]]],
  ['one_math_import', 'one math import (Amendment 19 item 2: R9\'s plant, S5a\'s)', ['R9'],
    [[M, sub('(memory (export "memory") 489 489)', MATH)]]],
];

const args = process.argv.slice(2);
const buildOnly = args.includes('--build-only');
const only = args.filter((a) => !a.startsWith('--'));
const todo = only.length ? plants.filter((p) => only.includes(p[0])) : plants;
if (only.length && todo.length !== only.length) { console.log(`unknown plant: ${only.filter((n) => !plants.some((p) => p[0] === n)).join(', ')}`); process.exit(2); }

const RED = /^(R\d+) [^\n]*?: FAIL(?! \(not run)/gm;
const redSet = (out) => [...new Set([...out.matchAll(RED)].map((m) => m[1]))];
// the gate lines and read lines of one gate5r.mjs output, keyed; R10 left out
function keyed(out) {
  const map = new Map(), seen = {};
  for (const l of out.split('\n')) {
    let m = l.match(/^(R\d+) /);
    if (m && m[1] !== 'R10') { map.set(m[1], l); continue; }
    m = l.match(/^ {2}(R\d+) read: /);
    if (m) { const k = (seen[m[1]] = (seen[m[1]] ?? 0) + 1); map.set(`${m[1]} read ${k}`, l); }
  }
  return map;
}
const gate = (wasm) => spawnSync('node', ['gate5r.mjs', wasm, '--no-r2', '--no-cost'], { encoding: 'utf8', maxBuffer: 1 << 26 });

let control = null;
if (!buildOnly) {
  const t0 = Date.now();
  const r = gate('kernel_s5.wasm');
  control = { out: r.stdout, red: redSet(r.stdout), keys: keyed(r.stdout) };
  console.log(`control: gate5r.mjs --no-r2 --no-cost on the unplanted kernel_s5.wasm, exit ${r.status}, red ${control.red.join(',') || 'none'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  for (const l of r.stdout.trimEnd().split('\n')) if (/^R\d+ [^\n]*?: (PASS|FAIL)|kernel gates: /.test(l)) console.log(`  : ${l.length > 200 ? `${l.slice(0, 200)}...` : l}`);
  if (!fs.existsSync('pins5r.json')) console.log('pins5r.json absent: the control is red for want of pins, and a verdict below is read only with pins5r.json');
}

let ok = 0, moved = 0;
for (const [name, row, list, edits] of todo) {
  const dir = `build/plant5r_${name}`;
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync('src_s5')) fs.copyFileSync(`src_s5/${f}`, `${dir}/${f}`);
  for (const [f, ed] of edits) {
    const p = `${dir}/${f}`;
    const s = ed(fs.readFileSync(p, 'utf8'));
    if (s === 0) { console.log(`${name}: EDIT FOUND NOTHING in ${f}`); process.exit(1); }
    if (typeof s === 'number') { console.log(`${name}: EDIT MATCHED ${s} TIMES in ${f} (need exactly 1)`); process.exit(1); }
    fs.writeFileSync(p, s);
  }
  let built;
  try { built = execFileSync('./build.sh', [dir, `${dir}/kernel_s5.wasm`], { stdio: 'pipe', encoding: 'utf8' }); } catch (e) {
    console.log(`${name}: BUILD FAILED: ${(e.stderr || e.message).trim().split('\n').slice(0, 3).join(' / ')}`);
    process.exit(1);
  }
  if (buildOnly) { console.log(`BUILT  ${name}: ${built.trim().split('\n').join(' ')}`); ok++; continue; }
  const t0 = Date.now();
  const r = gate(`${dir}/kernel_s5.wasm`);
  fs.writeFileSync(`${dir}/gate5r.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
  const failed = redSet(r.stdout);
  const good = failed.includes(list[0]) && failed.every((g) => list.includes(g));
  if (good) ok++;
  const outside = failed.filter((g) => !list.includes(g));
  console.log(`${good ? 'CAUGHT' : 'WRONG '} ${name} (${row}): red ${failed.join(',') || 'none'} (named ${list[0]}; allowed ${list.join(',')}`
    + `${outside.length ? `; outside the list ${outside.join(',')}` : ''}; exit ${r.status}, ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  if (r.status !== 0 && r.status !== 1) console.log(`  gate5r.mjs exit ${r.status}: ${(r.stderr || '').trim().split('\n').slice(-3).join(' / ')}`);
  const k = keyed(r.stdout);
  let changed = 0;
  const show = (l) => (l.trim().length > 420 ? `${l.trim().slice(0, 420)}...` : l.trim());
  for (const [key, l] of k) if (control.keys.get(key) !== l) { changed++; console.log(`  + ${show(l)}`); }
  for (const [key, l] of control.keys) if (!k.has(key)) { changed++; console.log(`  - ${show(l)}`); }
  if (changed) moved++; else console.log('  (every gate line and read line equals the control\'s)');
}
if (buildOnly) { console.log(`S5r plants built: ${ok}/${todo.length}`); process.exit(ok === todo.length ? 0 : 1); }
console.log(`S5r plants: ${ok}/${todo.length}; ${moved} of ${todo.length} change a gate line or read line of the control`);
process.exit(ok === todo.length ? 0 : 1);
