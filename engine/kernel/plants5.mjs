// S5a plants (SCAFFOLD.md section 15.4, lines 525 to 562): each edit is made to a copy of src_s5/, the module is rebuilt
// by build.sh, gate5.mjs is run on it, and the red set is checked: the FIRST-named gate must be red, and no gate outside
// the list may be. A gate line that says "(not run" is a consequence of a missing instance, not a reading, and is not
// counted red. Every edit must match exactly once.
// The lists are SPEC_S5.md Amendments 3, 5 and 8's, the research lead's ruling of 2026-12-21: each plant's list is SCAFFOLD.md's
// as staked (an "M4 may" or "M7 may" is in the list) together with the gates its own gate rows turn red (Amendment 2
// item 7, the `item7` column), the rule standing, and plant :549 naming M1 first. Amendment 8 adds M6 and M4 to ten
// lists (the same column): the reds seen outside them on the pinned gates, M6 reading every dir-3 quantity by bits and
// M4 reading ledger_count against the pinned 2 E.
// SPEC_S5 Amendment 13 item 11: on S5b's source three texts are re-pointed at the same operation, each plant keeping its
// fault and its list: m_round_as_trunc also sets the far image's rounding, written out at two places in the pair loop,
// to the truncation; group_kick_over_first_mass divides by the lowest member's type's mass_total; refusal_not_counted
// matches the refusal's test against the composite's site count.
// The control: gate5.mjs on the unplanted kernel_s5.wasm runs first, and under each plant the gate lines and read lines
// that differ from the control's are printed (M10, which carries timings, is left out of the comparison).
// usage: node plants5.mjs [--build-only] [name ...]   (from engine/kernel; no names: all 36)
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const W = '99_water5.wat', T = '9a_table5.wat', M = '00_memory.wat';
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ws = (str) => new RegExp(str.trim().split(/\s+/).map(esc).join('\\s+'), 'g');
const once = (s, r) => { const m = s.match(r); return m ? m.length : 0; };
// every one of exactly k copies (SPEC_S5 Amendment 9 item 4: a fault written at k places in the moved text)
const subAll = (o, n, k) => (s) => { const c = s.split(o).length - 1; if (c !== k) return c === 1 ? 0 : c; return s.split(o).join(n); };
const sub = (o, n) => (s) => { const k = s.split(o).length - 1; if (k !== 1) return k; return s.replace(o, () => n); };
const re = (str, n) => (s) => { const r = ws(str); const k = once(s, r); if (k !== 1) return k; return s.replace(r, () => n); };
// flip bit 0 of byte k of the data segment written at `base` (every byte of 9a_table5.wat's strings is a \hh escape)
const flipData = (base, k) => (s) => {
  const head = `(data (i32.const ${base}) "`;
  const c = s.split(head).length - 1;
  if (c !== 1) return c;
  const i = s.indexOf(head) + head.length + 3 * k;
  if (s[i] !== '\\') return 0;
  const b = (parseInt(s.slice(i + 1, i + 3), 16) ^ 1).toString(16).padStart(2, '0');
  return s.slice(0, i + 1) + b + s.slice(i + 3);
};

// SCAFFOLD.md:549's helper: the member of m's composite at index (count - 1 - i), i the index of mm among the members
const MIRROR = `;; PLANT (plants5.mjs, SCAFFOLD.md:549): the member of m's composite at index count - 1 - i, i = mm's index.
(func $plant_mirror (param $m i32) (param $mm i32) (result i32)
  (local $n i32) (local $x i32) (local $cnt i32) (local $i i32) (local $t i32)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))
  (local.set $x (local.get $m))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $x) (local.get $n)))
      (if (call $m_member (local.get $m) (local.get $x))
        (then
          (if (i32.lt_u (local.get $x) (local.get $mm)) (then (local.set $i (i32.add (local.get $i) (i32.const 1)))))
          (local.set $cnt (i32.add (local.get $cnt) (i32.const 1)))))
      (local.set $x (i32.add (local.get $x) (i32.const 1)))
      (br $l)))
  (local.set $t (i32.sub (i32.sub (local.get $cnt) (i32.const 1)) (local.get $i)))
  (local.set $x (local.get $m))
  (block $d2
    (loop $l2
      (br_if $d2 (i32.ge_u (local.get $x) (local.get $n)))
      (if (call $m_member (local.get $m) (local.get $x))
        (then
          (if (i32.eqz (local.get $t)) (then (return (local.get $x))))
          (local.set $t (i32.sub (local.get $t) (i32.const 1)))))
      (local.set $x (i32.add (local.get $x) (i32.const 1)))
      (br $l2)))
  (local.get $mm))

`;
const FSUM = `(local.set $fx (f64.add (local.get $fx) (f64.add (f64.load offset=0 (local.get $pf)) (f64.const 0.0))))
 (local.set $fy (f64.add (local.get $fy) (f64.add (f64.load offset=8 (local.get $pf)) (f64.const 0.0))))
 (local.set $fz (f64.add (local.get $fz) (f64.add (f64.load offset=16 (local.get $pf)) (f64.const 0.0))))`;
const MATH = '(import "Math" "exp" (func $plant_exp (param f64) (result f64)))\n(memory (export "memory") 489 489)';

// [name, SCAFFOLD.md line, the staked list (first-named first), Amendment 2 item 7's reds outside it, edits]
const plants = [
  ['m_round_as_trunc', 529, ['M1', 'M3', 'M4'], ['M11', 'M7', 'M6'], [[W, re('(if (result f64) (f64.ge (f64.abs (local.get $fr)) (f64.const 0.5)) (then (f64.add (local.get $t) (f64.copysign (f64.const 1.0) (local.get $x)))) (else (local.get $t))))', '(local.get $t))')],
    [W, sub('(f64.ge (f64.abs (local.get $ox)) (local.get $hlx))', '(f64.ge (f64.abs (local.get $ox)) (local.get $L))')],
    [W, sub('(f64.ge (f64.abs (local.get $oy)) (local.get $hly))', '(f64.ge (f64.abs (local.get $oy)) (local.get $L))')],
    [W, sub('(f64x2.ge (f64x2.abs (local.get $vox)) (local.get $hlxv))', '(f64x2.ge (f64x2.abs (local.get $vox)) (local.get $Lv))')],
    [W, sub('(f64x2.ge (f64x2.abs (local.get $voy)) (local.get $hlyv))', '(f64x2.ge (f64x2.abs (local.get $voy)) (local.get $Lv))')],
    [W, subAll('(f64.ge (f64.abs (f64.sub (local.get $quo) (local.get $qtr))) (f64.const 0.5))', '(i32.const 0)', 2)]]],
  ['shake_stop_1e-9', 530, ['M1', 'M3'], ['M11', 'M4', 'M6'], [[W, subAll('(f64.const 0x1.19799812dea11p-40)', '(f64.const 1e-9)', 2)]]],
  ['shake_second_over_mass_a', 531, ['M1', 'M3', 'M4'], ['M11', 'M6', 'M7'], ['rx', 'ry', 'rz'].map((r) =>
    [W, sub(`(f64.div (f64.mul (local.get $g) (local.get $${r})) (local.get $mb))`, `(f64.div (f64.mul (local.get $g) (local.get $${r})) (local.get $ma))`)])
    .concat(['01', '02'].flatMap((bond) => ['x', 'y', 'z'].map((c) =>
      [W, sub(`(f64x2.div (f64x2.mul (local.get $g) (local.get $r${bond}${c})) (local.get $mh))`, `(f64x2.div (f64x2.mul (local.get $g) (local.get $r${bond}${c})) (local.get $mo))`)])))],
  ['x6_last_bit', 532, ['M2', 'M1', 'M3'], [], [[T, flipData('0x1E60000', 16)]]],
  ['scene1_row143_om_z_last_bit', 533, ['M2', 'M1', 'M4'], ['M11', 'M6'], [[T, flipData('0x1E66000', 32 + 120 * 143 + 8 * 14)]]],
  ['coulomb_without_inv_rc', 534, ['M1', 'M3', 'M4'], ['M11', 'M6'], [[W, re('(f64.sub (local.get $inv) (local.get $irc))', '(local.get $inv)')],
    [W, re('(f64x2.sub (local.get $vinv) (f64x2.splat (local.get $irc)))', '(local.get $vinv)')]]],
  ['flj_c_from_x6_alone', 535, ['M1', 'M3'], ['M11', 'M4', 'M6'], [[W, re('(f64.sub (f64.mul (f64.const 2.0) (local.get $s12c)) (local.get $s6c))', '(f64.neg (local.get $s6c))')]]],
  ['wall_spring_sign_reversed', 536, ['M11', 'M1'], ['M3', 'M4'], [[W, re('(f64.add (f64.load offset=16 (local.get $pf)) (f64.div (f64.mul (local.get $push)', '(f64.sub (f64.load offset=16 (local.get $pf)) (f64.div (f64.mul (local.get $push)')]]],
  ['bath_lambda_t0_minus_t_over_t', 537, ['M1', 'M3'], ['M11'], [[W, sub('(f64.sub (f64.div (f64.load offset=736 (global.get $HEAD0)) (local.get $t)) (f64.const 1.0))', '(f64.div (f64.sub (f64.load offset=736 (global.get $HEAD0)) (local.get $t)) (local.get $t))')]]],
  ['h_charge_from_o_row', 538, ['M11', 'M1', 'M3'], ['M4', 'M6', 'M7'], [[W, sub('(f64.load offset=0 (i32.add (global.get $SPECIES5) (i32.shl (local.get $sp) (i32.const 4))))', '(f64.load offset=0 (global.get $SPECIES5))')]]],
  ['sigma_literal', 539, ['M11'], ['M1'], [[W, sub('(local.set $sig (f64.load offset=16 (local.get $lrow)))', '(local.set $sig (f64.const 3.15061))')]]],
  ['epsilon_literal', 540, ['M11'], ['M1'], [[W, sub('(local.set $eps (f64.load offset=24 (local.get $lrow)))', '(local.set $eps (f64.const 0.6364))')]]],
  ['t0_literal', 540, ['M11'], ['M1'], [[W, sub('(f64.store offset=736 (global.get $HEAD0) (f64.load offset=16 (local.get $brow)))', '(f64.store offset=736 (global.get $HEAD0) (f64.const 300.0))')]]],
  ['k_wall_literal', 541, ['M11'], ['M1'], [[W, sub('(local.set $kw (f64.load offset=16 (local.get $wrow)))', '(local.set $kw (f64.const 40.0))')]]],
  ['kick_f_times_a_dt', 542, ['M1', 'M3'], ['M11', 'M6'], [0, 8, 16].map((o) =>
    [W, sub(`(f64.mul (f64.mul (f64.load offset=${o} (local.get $pf)) (local.get $a)) (local.get $dt))`, `(f64.mul (f64.load offset=${o} (local.get $pf)) (f64.mul (local.get $a) (local.get $dt)))`)])],
  ['solve3_third_cofactor_subtracted', 543, ['M1', 'M3'], [], [[W, re('(result f64) (f64.add (f64.sub (f64.mul (local.get $m00)', '(result f64) (f64.sub (f64.sub (f64.mul (local.get $m00)')]]],
  ['cell_floor_as_trunc', 544, ['M1', 'M7'], ['M6'], [[W, sub('(f64.floor (f64.div (f64.load offset=0 (local.get $p)) (local.get $L)))', '(f64.trunc (f64.div (f64.load offset=0 (local.get $p)) (local.get $L)))')]]],
  ['cell_edge_l_over_4', 545, ['M1', 'M7'], ['M6'], [[W, sub('(local.set $E (f64.div (local.get $L) (f64.const 3.0)))', '(local.set $E (f64.div (local.get $L) (f64.const 4.0)))')]]],
  ['group_kick_over_first_mass', 546, ['M1', 'M4'], ['M6'], [[W, sub('(local.set $a (f64.div (global.get $m_ACCEL) (local.get $mtc)))', '(local.set $a (f64.div (global.get $m_ACCEL) (call $m_mtot (call $m_row (local.get $m)))))')]]],
  ['group_dv_from_first_member', 547, ['M1', 'M4'], ['M6'], [[W, re(FSUM, `(if (i32.eq (local.get $mm) (local.get $m)) (then\n              ${FSUM}))`)]]],
  ['handover_without_bank', 548, ['M6', 'M1', 'M4'], [], [[0, 'vcx'], [8, 'vcy'], [16, 'vcz']].map(([o, v]) =>
    [W, sub(`(f64.store offset=${o} (local.get $pr) (f64.sub (f64.load offset=${o} (local.get $pv)) (local.get $${v})))`, `(f64.store offset=${o} (local.get $pr) (f64.const 0.0))`)])],
  ['relv_to_mirror_member', 549, ['M1', 'M6'], [], [
    [W, sub('(func $m_refresh\n', `${MIRROR}(func $m_refresh\n`)],
    [W, re('(local.set $pr (i32.add (global.get $RELV5) (local.get $c))) (f64.store offset=0 (local.get $pv) (f64.add',
      '(local.set $pr (i32.add (global.get $RELV5) (call $m_site (i32.add (i32.mul (call $plant_mirror (local.get $m) (local.get $mm)) (i32.const 3)) (local.get $k)))))\n                          (f64.store offset=0 (local.get $pv) (f64.add')]]],
  ['lone_molecule_handed_over', 550, ['M6', 'M1', 'M4', 'M7'], [], [[W, re('(if (i32.and (i32.and (i32.eqz (local.get $want)) (i32.eqz (local.get $coarse_c))) (i32.ge_s (local.get $g) (i32.const 0)))', '(if (i32.and (i32.eqz (local.get $want)) (i32.eqz (local.get $coarse_c)))')]]],
  ['refusal_not_counted', 551, ['M6', 'M1'], [], [[W, re('(if (i32.and (i32.gt_s (local.get $insc) (i32.const 0)) (i32.lt_s (local.get $insc) (local.get $tot))) (then (i32.store offset=808 (global.get $HEAD0) (i32.add (i32.load offset=808 (global.get $HEAD0)) (i32.const 1)))))', '(nop)')]]],
  ['straddled_element_handed_up', 552, ['M6', 'M1', 'M4', 'M7'], [], [[W, sub('(local.set $want (i32.gt_s (local.get $insc) (i32.const 0)))', '(local.set $want (i32.eq (local.get $insc) (i32.mul (local.get $cnt) (i32.const 3))))')]]],
  ['out_pair_not_in_pe_out', 553, ['M6', 'M1', 'M4'], [], [[W, sub('(local.set $pe_out (f64.add (local.get $pe_out) (local.get $u)))', '(nop)')]]],
  ['pe_in_pe_out_swapped', 554, ['M6', 'M1', 'M4'], [], [
    [W, re('(local.set $pe_out (f64.add (local.get $pe_out) (local.get $u))) (br $next)', '(local.set $pe_in (f64.add (local.get $pe_in) (local.get $u)))\n                (br $next)')],
    [W, sub('(then (local.set $pe_in (f64.add (local.get $pe_in) (local.get $u)))))', '(then (local.set $pe_out (f64.add (local.get $pe_out) (local.get $u)))))')]]],
  ['out_pair_skip_not_counted', 555, ['M6', 'M1'], [], [[W, re('(local.set $kind (i32.const 2)) (i64.store offset=792 (global.get $HEAD0) (i64.add (i64.load offset=792 (global.get $HEAD0)) (i64.const 1)))', '(local.set $kind (i32.const 2))')]]],
  ['dwell_2', 556, ['M6', 'M1'], ['M4'], [[W, sub('(i32.lt_s (i32.load offset=20 (local.get $mp)) (i32.const 3))', '(i32.lt_s (i32.load offset=20 (local.get $mp)) (i32.const 2))')]]],
  ['gmin5_1', 557, ['M1', 'M7'], [], [[W, sub('(i32.ge_s (local.get $cnt) (i32.const 2))', '(i32.ge_s (local.get $cnt) (i32.const 1))')]]],
  ['ledger_row_every_step', 558, ['M4', 'M1'], ['M6'], [[W, sub('(if (i32.gt_s (local.get $nio) (i32.const 0))', '(if (i32.const 1)')]]],
  ['declared_bit_cleared', 559, ['M7'], ['M1'], [
    [W, sub('(i32.const 0xFF323ACC) (i32.const 0) (i32.const 4)))', '(i32.const 0xFF323ACC) (i32.const 0) (i32.const 0)))')],
    [W, sub('(i32.const 0xFFE8ECEC) (i32.const 0) (i32.const 4))))', '(i32.const 0xFFE8ECEC) (i32.const 0) (i32.const 0))))')],
    [W, re('(i32.or (i32.or (i32.const 1) (i32.shl (i32.load offset=0 (call $m_mol (local.get $m))) (i32.const 1))) (i32.const 4))', '(i32.or (i32.or (i32.const 1) (i32.shl (i32.load offset=0 (call $m_mol (local.get $m))) (i32.const 1))) (i32.const 0))')]]],
  ['tagged_mark_per_molecule', 560, ['M7', 'M1'], [], [[W, re('(br_if $cd (i32.ge_u (local.get $m) (local.get $n))) (if (call $m_lowest (local.get $m))', '(br_if $cd (i32.ge_u (local.get $m) (local.get $n)))\n      (if (i32.const 1)')]]],
  ['one_math_import', 561, ['M9'], [], [[M, sub('(memory (export "memory") 489 489)', MATH)]]],
  // SPEC_S5 Amendment 11 item 1: one relaxed-SIMD instruction on a dropped value; built without build.sh's own check
  ['one_relaxed_madd', 561, ['M9'], [], [[W, sub('  (local.set $dtv (f64x2.splat (local.get $dt)))', '  (local.set $dtv (f64x2.splat (local.get $dt)))\n  (drop (f64x2.relaxed_madd (local.get $dtv) (local.get $dtv) (local.get $dtv)))')]], { noValidate: true }],
  // SPEC_S5 Amendment 25 item 2: on S5m's text the fault traps in the hand-over, fence5 with it, and M2 reads fence5
  ['mol5_over_vb5', 562, ['M9', 'M1'], ['M2', 'M3', 'M4', 'M6', 'M7', 'M11'], [[M, sub('(global $MOL5 i32 (i32.const 0x1E7C000))', '(global $MOL5 i32 (i32.const 0x1E7F000))')]]],
];

const args = process.argv.slice(2);
const buildOnly = args.includes('--build-only');
const only = args.filter((a) => !a.startsWith('--'));
const todo = only.length ? plants.filter((p) => only.includes(p[0])) : plants;
if (only.length && todo.length !== only.length) { console.log(`unknown plant: ${only.filter((n) => !plants.some((p) => p[0] === n)).join(', ')}`); process.exit(2); }

const RED = /^(M\d+) [^\n]*?: FAIL(?! \(not run)/gm;
const redSet = (out) => [...out.matchAll(RED)].map((m) => m[1]);
// the gate lines and read lines of one gate5.mjs output, keyed, M0 and M10 left out
function keyed(out) {
  const map = new Map(), seen = {};
  for (const l of out.split('\n')) {
    let m = l.match(/^(M\d+) /);
    if (m && m[1] !== 'M0' && m[1] !== 'M10') { map.set(m[1], l); continue; }
    m = l.match(/^ {2}(M\d+) read: /);
    if (m) { const k = (seen[m[1]] = (seen[m[1]] ?? 0) + 1); map.set(`${m[1]} read ${k}`, l); }
  }
  return map;
}
const gate = (wasm) => spawnSync('node', ['gate5.mjs', wasm], { encoding: 'utf8', maxBuffer: 1 << 26 });

let control = null;
if (!buildOnly) {
  const t0 = Date.now();
  const r = gate('kernel_s5.wasm');
  control = { out: r.stdout, red: redSet(r.stdout), keys: keyed(r.stdout) };
  console.log(`control: gate5.mjs on the unplanted kernel_s5.wasm, exit ${r.status}, red ${control.red.join(',') || 'none'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  for (const l of r.stdout.trimEnd().split('\n')) console.log(`  | ${l}`);
  if (!fs.existsSync('pins5.json')) console.log('pins5.json absent: the control is red for want of pins, and a verdict below is read only with pins5.json');
}

let ok = 0, moved = 0;
for (const [name, line, staked, item7, edits, opt] of todo) {
  const red = [...staked, ...item7.filter((g) => !staked.includes(g))];
  const dir = `build/plant5_${name}`;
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
  try { built = execFileSync('./build.sh', [dir, `${dir}/kernel_s5.wasm`], { stdio: 'pipe', encoding: 'utf8', env: opt && opt.noValidate ? { ...process.env, KERNEL_SKIP_VALIDATE: '1' } : process.env }); } catch (e) {
    console.log(`${name}: BUILD FAILED: ${(e.stderr || e.message).trim().split('\n').slice(0, 3).join(' / ')}`);
    process.exit(1);
  }
  if (buildOnly) { console.log(`BUILT  ${name} (SCAFFOLD.md:${line}): ${built.trim().split('\n').join(' ')}`); ok++; continue; }
  const t0 = Date.now();
  const r = gate(`${dir}/kernel_s5.wasm`);
  fs.writeFileSync(`${dir}/gate5.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
  const failed = redSet(r.stdout);
  const good = failed.includes(red[0]) && failed.every((g) => red.includes(g));
  if (good) ok++;
  const outside = failed.filter((g) => !red.includes(g));
  console.log(`${good ? 'CAUGHT' : 'WRONG '} ${name} (SCAFFOLD.md:${line}): red ${failed.join(',') || 'none'} (named ${red[0]}; allowed ${red.join(',')}`
    + `${outside.length ? `; outside the list ${outside.join(',')}` : ''}; exit ${r.status}, ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  if (r.status !== 0 && r.status !== 1) console.log(`  gate5.mjs exit ${r.status}: ${(r.stderr || '').trim().split('\n').slice(-3).join(' / ')}`);
  if (control) {
    const k = keyed(r.stdout);
    let changed = 0;
    for (const [key, l] of k) if (control.keys.get(key) !== l) { changed++; console.log(`  + ${l.trim()}`); }
    for (const [key, l] of control.keys) if (!k.has(key)) { changed++; console.log(`  - ${l.trim()}`); }
    if (changed) moved++; else console.log('  (every gate line and read line equals the control\'s)');
  }
}
if (buildOnly) { console.log(`S5a plants built: ${ok}/${todo.length}`); process.exit(ok === todo.length ? 0 : 1); }
console.log(`S5a plants: ${ok}/${todo.length}; ${moved} of ${todo.length} change a gate line or read line of the control`);
process.exit(ok === todo.length ? 0 : 1);
