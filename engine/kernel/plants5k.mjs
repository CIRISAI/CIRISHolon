// S5k planted faults (briefs/BENCH.md section 5): each edit is made to a copy of src_s5k/, the bench module is
// rebuilt (build_s5k.sh), and gate5k.mjs is run on it. A fault is caught when any test is red; a fault nothing
// catches is a missing test. Every edit must match exactly once (or the count it names).
// The faults are the brief's list, made in the kernel's own text one at a time: the column (9), the hold (3), the
// zones (9), the bins (4), the calls (6); then three so that every part of K2 and the table's reading has a fault
// that turns it red: one code of the ice table changed to a bond its neighbour already holds, in the table's
// bytes (the gate hands k_column the digest of the module's own bytes, so the column is laid); an older module
// with one byte changed; a step writing a byte in the flow's region. And one for K9: an idle loop of 4,096 turns a
// molecule in every step, read with the cost, alone, after the others.
// The control: gate5k.mjs --no-cost --no-flow on the unplanted module runs first. Under each fault the tests that
// are red are listed, and the test lines that differ from the control's are printed.
// The idle loop is read against a control of its own, the unplanted module with the cost: it is caught when K9 is
// red under the fault and green in that control.
// The builds are made one at a time; the gate runs go --jobs at a time (default 2), each in a process of its own.
// usage: node plants5k.mjs [--build-only] [--first] [--jobs N] [name ...]   (from engine/kernel; no names: all)
//   --first hands gate5k.mjs its --first: the gate stops at its first red test (a quick reading of caught or not)
import fs from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';

const BF = 'src_s5k/9i_bench5.wat', TB = 'src_s5k/9j_table5k.wat';
const sub = (o, n) => (s) => { const k = s.split(o).length - 1; if (k !== 1) return k; return s.replace(o, () => n); };
// every one of exactly k occurrences
const subAll = (o, n, k) => (s) => { const c = s.split(o).length - 1; if (c !== k) return c === 1 ? -1 : c; return s.split(o).join(n); };
// edits made one after another
const seq = (...eds) => (s) => { for (const ed of eds) { s = ed(s); if (typeof s === 'number') return s; } return s; };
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
// an edit made in the text of one function from one mark to another (each found once in it)
const between = (name, from, to, ed) => within(name, (s) => {
  const ka = s.split(from).length - 1, kb = s.split(to).length - 1;
  if (ka !== 1) return ka;
  if (kb !== 1) return kb;
  const a = s.indexOf(from), b = s.indexOf(to);
  if (b < a) return 0;
  const r = ed(s.slice(a, b));
  return typeof r === 'number' ? r : s.slice(0, a) + r + s.slice(b);
});
// text added before a named function's own text
const before = (name, text) => (s) => {
  const head = new RegExp(`\\(func \\$${name}(?=\\s)`, 'g');
  const c = (s.match(head) ?? []).length;
  if (c !== 1) return c;
  const a = s.search(head);
  return s.slice(0, a) + text + s.slice(a);
};
// the ice table's bytes changed by a function, the file written again in pin5k's lines
const tableBytes = (change) => (s) => {
  const a = s.indexOf('(data '), head = s.slice(0, a), first = s.slice(a, s.indexOf('\n', a) + 1);
  if (a < 0) return 0;
  const bytes = [];
  for (const line of s.slice(a).matchAll(/"((?:\\[0-9a-f]{2})+)"/g)) for (const b of line[1].matchAll(/\\([0-9a-f]{2})/g)) bytes.push(parseInt(b[1], 16));
  if (bytes.length !== 1328) return bytes.length || 0;
  if (!change(bytes)) return 0;
  let out = head + first;
  for (let i = 0; i < bytes.length; i += 32) out += `  "${bytes.slice(i, i + 32).map((b) => `\\${b.toString(16).padStart(2, '0')}`).join('')}"\n`;
  return `${out})\n`;
};

// the kinetic energy of a molecule's site 0 alone, $k_ke_on's first term
const PLANT_KE0 = `(func $plant_ke0 (param $m i32) (result f64)
  (local $p i32)
  (local.set $p (i32.add (global.get $V5) (i32.mul (local.get $m) (i32.const 72))))
  (f64.div
    (f64.mul
      (f64.mul (f64.const 0.5) (call $m_mass (call $m_row (local.get $m)) (i32.const 0)))
      (call $m_dot (f64.load offset=0 (local.get $p)) (f64.load offset=8 (local.get $p)) (f64.load offset=16 (local.get $p))
        (f64.load offset=0 (local.get $p)) (f64.load offset=8 (local.get $p)) (f64.load offset=16 (local.get $p))))
    (global.get $m_ACCEL)))

`;
// 4,096 turns of a multiply and an add for each molecule; the sum is kept in a global of the plant's own, so no
// byte of memory moves
const PLANT_IDLE = `(global $plant_s (mut i64) (i64.const 0))
(func $plant_idle
  (local $k i32) (local $n i32) (local $s i64)
  (local.set $n (i32.shl (i32.load offset=640 (global.get $HEAD0)) (i32.const 12)))
  (local.set $s (global.get $plant_s))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $k) (local.get $n)))
      (local.set $s (i64.add (i64.mul (local.get $s) (i64.const 6364136223846793005)) (i64.extend_i32_u (local.get $k))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  (global.set $plant_s (local.get $s)))

`;
const STEP = '      (call $m_step (global.get $m_DT))\n';

// [name, the brief's row, [[file, edit]...], how]: how is absent (the gate without the cost), 'older' (a changed
// copy of an older module, read with --older-from) or 'cost' (read with the cost)
const plants = [
  // ---- the column ----
  ['x_side6', 'side/10.0 written side/6.0 for x',
    [[BF, between('k_column', '(local.set $ox', '(local.set $oy', sub('(f64.const 10.0)', '(f64.const 6.0)'))]]],
  ['z16_y6', 'Z16 and Y6 exchanged',
    [[BF, within('k_column', seq(sub('(call $k_z16 (local.get $t))', '(call $PLANT (local.get $t))'), sub('(call $k_y6 (local.get $t))', '(call $k_z16 (local.get $t))'),
      sub('(call $PLANT (local.get $t))', '(call $k_y6 (local.get $t))')))]]],
  ['rise_out', 'rise left out of a bond\'s z',
    [[BF, within('k_unit', sub('(local.get $rise))', '(f64.const 1.0))'))]]],
  ['h2_plus', 'hydrogen 2 with +',
    [[BF, within('k_column', seq(
      sub('(f64.store offset=48 (local.get $p)\n        (f64.sub (f64.add (local.get $ox)', '(f64.store offset=48 (local.get $p)\n        (f64.add (f64.add (local.get $ox)'),
      sub('(f64.store offset=56 (local.get $p)\n        (f64.sub (f64.add (local.get $oy)', '(f64.store offset=56 (local.get $p)\n        (f64.add (f64.add (local.get $oy)'),
      sub('(f64.store offset=64 (local.get $p)\n        (f64.sub (f64.add (local.get $oz)', '(f64.store offset=64 (local.get $p)\n        (f64.add (f64.add (local.get $oz)')))]]],
  ['sinh_cosh', 'sinh and cosh exchanged',
    [[BF, within('k_column', seq(sub('(local.set $sn (f64.load offset=0 (global.get $CONST5)))', '(local.set $sn (f64.load offset=8 (global.get $CONST5)))'),
      sub('(local.set $cs (f64.load offset=8 (global.get $CONST5)))', '(local.set $cs (f64.load offset=0 (global.get $CONST5)))')))]]],
  ['k2_low', 'the code\'s k2 read from bits 0 and 1',
    [[BF, within('k_column', sub('(call $k_unit (local.get $t) (i32.and (i32.shr_u (local.get $kc) (i32.const 2)) (i32.const 3))', '(call $k_unit (local.get $t) (i32.and (local.get $kc) (i32.const 3))'))]]],
  ['hash_unchecked', 'the table\'s hash not checked',
    [[BF, within('k_column', sub('    (br_if $chk (i64.ne (call $m_fnv (global.get $KICE5) (i32.const 4096)) (local.get $fnv)))\n', ''))]]],
  ['ceil_no_head', 'ceil5 without head',
    [[BF, within('k_column', sub('    (f64.add (f64.mul (f64.convert_i32_s (local.get $nz)) (local.get $rise)) (local.get $head)))  ;; ceil5', '    (f64.mul (f64.convert_i32_s (local.get $nz)) (local.get $rise)))  ;; ceil5'))]]],
  ['n_plus_1', 'n5 <- 120 nz + 1',
    [[BF, within('k_column', sub('(local.set $n (i32.mul (local.get $nz) (i32.const 120)))', '(local.set $n (i32.add (i32.mul (local.get $nz) (i32.const 120)) (i32.const 1)))'))]]],
  // ---- the hold ----
  ['mass_in_sites', 'M counted in sites',
    [[BF, within('k_hold_step', sub('(call $m_mtot (call $m_row (local.get $m)))', '(f64.convert_i32_s (call $m_nsites (call $m_row (local.get $m))))'))]]],
  ['vc_from_x', 'vc taken from x alone',
    [[BF, within('k_hold_step', seq(sub('(local.set $vcy (call $m_pax (i32.const 8)))', '(local.set $vcy (call $m_pax (i32.const 0)))'),
      sub('(local.set $vcz (call $m_pax (i32.const 16)))', '(local.set $vcz (call $m_pax (i32.const 0)))')))]]],
  ['kheld_not_added', 'kheld not added',
    [[BF, within('k_hold_step', sub('    (f64.add (f64.load offset=24 (global.get $KB5))\n      (f64.sub (f64.load offset=760 (global.get $HEAD0)) (local.get $before)))))  ;; kheld',
      '    (f64.sub (f64.load offset=760 (global.get $HEAD0)) (local.get $before))))  ;; kheld'))]]],
  // ---- the zones ----
  ['zone_le', 'lo <= z <= hi',
    [[BF, within('k_zone_step', subAll('(f64.lt (local.get $h) (local.get $hi))', '(f64.le (local.get $h) (local.get $hi))', 2))]]],
  ['height_site1', 'the height read from site 1',
    [[BF, within('k_height', sub('(f64.load offset=16 (i32.add', '(f64.load offset=40 (i32.add'))]]],
  ['dof_all', 'dof of all molecules',
    [[BF, within('k_zone_step', sub(
      '          (local.set $row (call $m_row (local.get $m)))\n          (local.set $dof\n            (i32.add (local.get $dof)\n              (i32.sub (i32.mul (i32.const 3) (call $m_nsites (local.get $row))) (call $m_ncons (local.get $row)))))\n          (local.set $members (i32.add (local.get $members) (i32.const 1)))))\n',
      '          (local.set $members (i32.add (local.get $members) (i32.const 1)))))\n      (local.set $row (call $m_row (local.get $m)))\n      (local.set $dof\n        (i32.add (local.get $dof)\n          (i32.sub (i32.mul (i32.const 3) (call $m_nsites (local.get $row))) (call $m_ncons (local.get $row)))))\n'))]]],
  ['lambda_no_root', 'lambda without its root',
    [[BF, within('k_zone_step', sub('        (f64.sqrt\n          (f64.max', '        (f64.abs\n          (f64.max'))]]],
  ['tau_over_dt', 'DT/tau written tau/DT',
    [[BF, within('k_zone_step', sub('(f64.div (global.get $m_DT) (f64.load offset=40 (local.get $z)))', '(f64.div (f64.load offset=40 (local.get $z)) (global.get $m_DT))'))]]],
  ['heat_lambda', 'heat with lambda - 1.0',
    [[BF, within('k_zone_step', sub('(f64.sub (f64.mul (local.get $lam) (local.get $lam)) (f64.const 1.0))', '(f64.sub (local.get $lam) (f64.const 1.0))'))]]],
  ['heat_to_first', 'the second zone\'s heat added to the first',
    [[BF, within('k_zone_step', sub('      (f64.store offset=48 (local.get $z)\n        (f64.add (f64.load offset=48 (local.get $z))',
      '      (f64.store offset=48 (call $k_zp (i32.const 0))\n        (f64.add (f64.load offset=48 (call $k_zp (i32.const 0)))'))]]],
  ['ekin_unset', 'ekin5 not set after the zones',
    [[BF, within('k_steps', sub('      (if (local.get $any)\n        (then (f64.store offset=760 (global.get $HEAD0) (call $m_ekin))))  ;; ekin5\n', ''))]]],
  ['tz_after', 'tz after the reset',
    [[BF, within('k_zone_step', sub('  (f64.store offset=56 (local.get $z) (local.get $tz)))  ;; tz', '  (f64.store offset=56 (local.get $z) (f64.mul (local.get $tz) (f64.mul (local.get $lam) (local.get $lam)))))  ;; tz'))]]],
  // ---- the bins ----
  ['bin_no_lo', 'the bin from z/kbw',
    [[BF, within('k_bin_step', sub('(f64.div (f64.sub (call $k_height (local.get $m)) (local.get $lo)) (local.get $bw))', '(f64.div (call $k_height (local.get $m)) (local.get $bw))'))]]],
  ['bin_no_top', 'q < f64(knb) left out',
    [[BF, within('k_bin_step', sub('(i32.and (f64.ge (local.get $q) (f64.const 0.0)) (f64.lt (local.get $q) (local.get $nbf)))', '(f64.ge (local.get $q) (f64.const 0.0))'))]]],
  ['bin_ke_site0', 'ke of site 0 alone',
    [[BF, seq(before('k_bin_step', PLANT_KE0), within('k_bin_step', sub('(call $k_ke_on (f64.const 0.0) (local.get $m))', '(call $plant_ke0 (local.get $m))')))]]],
  ['bin_dof3', 'dof + 3',
    [[BF, within('k_bin_step', sub('(i32.sub (i32.mul (i32.const 3) (call $m_nsites (local.get $row))) (call $m_ncons (local.get $row)))', '(i32.const 3)'))]]],
  // ---- the calls ----
  ['zone_keeps_heat', 'k_zone keeping the old heat',
    [[BF, within('k_zone', sub('  (f64.store offset=48 (local.get $z) (f64.const 0.0))  ;; heat\n', ''))]]],
  ['refused_stores', 'a refused call storing its range',
    [[BF, within('k_zone', sub('        (then (return (call $k_refuse (i32.const 9)))))', '        (then (f64.store offset=24 (call $k_zp (local.get $i)) (local.get $hi)) (return (call $k_refuse (i32.const 9)))))'))]]],
  ['steps_framed', 'k_steps under a frame',
    [[BF, within('k_steps', sub('  (if (i32.load offset=688 (global.get $HEAD0))  ;; framed5\n    (then (return (call $k_refuse (i32.const 13)))))\n', ''))]]],
  ['steps_uncounted', 'k_steps without the count',
    [[BF, within('k_steps', sub('      (i64.store offset=16 (global.get $KB5)\n        (i64.add (i64.load offset=16 (global.get $KB5)) (i64.const 1)))  ;; kcount\n', ''))]]],
  ['reset_keeps_bins', 'k_reset leaving the bins',
    [[BF, within('k_reset', sub('  (call $m_zero (global.get $KB5) (i32.const 4096))\n  (call $m_zero (global.get $KBIN5) (i32.const 1536)))', '  (call $m_zero (global.get $KB5) (i32.const 4096)))'))]]],
  ['digest_no_bins', 'k_digest without the bins',
    [[BF, within('k_digest', sub('  (call $m_fnv_on\n    (call $m_fnv (i32.add (global.get $KB5) (i32.const 8)) (i32.const 312))\n    (global.get $KBIN5) (i32.const 1536)))',
      '  (call $m_fnv (i32.add (global.get $KB5) (i32.const 8)) (i32.const 312)))'))]]],
  // ---- every part of K2 and the table's reading; the cost ----
  ['table_code', 'one code of the table changed to a bond its neighbour already holds',
    // molecule 124's first hydrogen moved to the lowest bond that neither of its hydrogens lay on
    [[TB, tableBytes((b) => { const c = b[128 + 124], k1 = c & 3, k2 = (c >> 2) & 3, k3 = [0, 1, 2, 3].find((k) => k !== k1 && k !== k2); b[128 + 124] = k3 + 4 * k2; return true; })]]],
  ['older_byte', 'an older module with one byte changed', [], 'older'],
  ['flow_byte', 'a step writing a byte in the flow\'s region',
    [[BF, within('k_steps', sub(STEP, `${STEP}      (i32.store8 (i32.add (global.get $FW5) (i32.const 256)) (i32.const 1))\n`))]]],
  ['idle_loop', 'an idle loop of 4,096 turns a molecule in every step',
    [[BF, seq(before('k_steps', PLANT_IDLE), within('k_steps', sub(STEP, `${STEP}      (call $plant_idle)\n`)))]], 'cost'],
];

const args = process.argv.slice(2);
const buildOnly = args.includes('--build-only'), FIRST = args.includes('--first');
const ji = args.indexOf('--jobs');
const JOBS = ji >= 0 ? Math.max(1, Number(args[ji + 1]) | 0) : 2;
const only = args.filter((a, i) => !a.startsWith('--') && !(ji >= 0 && i === ji + 1));
{
  const seen = new Set();
  for (const p of plants) { if (seen.has(p[0])) { console.log(`two faults are named ${p[0]}`); process.exit(2); } seen.add(p[0]); }
}
const todo = only.length ? plants.filter((p) => only.includes(p[0])) : plants;
if (only.length && todo.length !== only.length) { console.log(`unknown fault: ${only.filter((n) => !plants.some((p) => p[0] === n)).join(', ')}`); process.exit(2); }

const RED = /^(K\d+) [^\n]*?: FAIL/gm;
const redSet = (out) => [...new Set([...out.matchAll(RED)].map((m) => m[1]))];
// the test lines of one gate5k.mjs output, keyed (the K9 report, which carries times, is left out)
function keyed(out) {
  const map = new Map();
  for (const l of out.split('\n')) {
    const m = l.match(/^(K\d+) /);
    if (m && !l.startsWith('K9 report') && !l.startsWith('K9 ratio')) map.set(m[1], l);
  }
  return map;
}
const ratioOf = (out) => { const l = out.split('\n').find((x) => x.startsWith('K9 ratio: ')); return l ? Number(l.slice(10)) : null; };
const LIMIT_MS = 20 * 60 * 1000;
const gate = (gargs) => new Promise((done) => {
  const t0 = Date.now();
  const c = spawn('node', ['gate5k.mjs', ...gargs], { stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '', stderr = '', over = false;
  c.stdout.on('data', (b) => { stdout += b; });
  c.stderr.on('data', (b) => { stderr += b; });
  const timer = setTimeout(() => { over = true; c.kill('SIGKILL'); }, LIMIT_MS);
  c.on('close', (status) => { clearTimeout(timer); done({ stdout, stderr, status, over, s: (Date.now() - t0) / 1000 }); });
});
const dirOf = (name) => `build/plant5k_${name}`;
// the gate's arguments under a fault
const gateArgs = (name, how) => (how === 'older' ? ['kernel_s5k.wasm', '--no-cost', '--no-flow', '--older-from', dirOf(name)]
  : how === 'cost' ? [`${dirOf(name)}/kernel_s5k.wasm`, '--no-flow']
    : [`${dirOf(name)}/kernel_s5k.wasm`, '--no-cost', '--no-flow']).concat(FIRST && how !== 'cost' ? ['--first'] : []);
const OLDER = ['kernel_s5.wasm', 'kernel_s5m.wasm', 'kernel_s5w.wasm', 'kernel_s5t.wasm', 'kernel_s5p.wasm', 'kernel_s5f.wasm', 'src_s5/00_memory.wat', 'src_s5/99_water5.wat',
  'src_s5/9a_table5.wat', 'src_s5/9b_table5b.wat', 'src_s5m/00_memory.wat', 'src_s5w/00_memory.wat', 'src_s5w/9c_walk5.wat', 'src_s5t/00_memory.wat',
  'src_s5t/9d_clock5.wat', 'src_s5p/00_memory.wat', 'src_s5p/9e_phase5.wat', 'src_s5f/00_memory.wat', 'src_s5f/9f_flow5.wat'];

// ---- the builds, one at a time ---------------------------------------------------------------------
let built = 0;
for (const [name, , edits, how] of todo) {
  const dir = dirOf(name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(`${dir}/src_s5k`, { recursive: true });
  if (how === 'older') {
    for (const f of OLDER) { fs.mkdirSync(`${dir}/${f}`.replace(/\/[^/]*$/, ''), { recursive: true }); fs.copyFileSync(f, `${dir}/${f}`); }
    const b = fs.readFileSync('kernel_s5m.wasm');
    b[b.length - 1] ^= 1;
    fs.writeFileSync(`${dir}/kernel_s5m.wasm`, b);
    built++;
    if (buildOnly) console.log(`BUILT  ${name}: kernel_s5m.wasm with its last byte changed, ${b.length} bytes`);
    continue;
  }
  for (const f of fs.readdirSync('src_s5k')) fs.copyFileSync(`src_s5k/${f}`, `${dir}/src_s5k/${f}`);
  for (const [f, ed] of edits) {
    const p = `${dir}/${f}`;
    const s = ed(fs.readFileSync(p, 'utf8'));
    if (s === 0) { console.log(`${name}: EDIT FOUND NOTHING in ${f}`); process.exit(1); }
    if (typeof s === 'number') { console.log(`${name}: EDIT MATCHED ${s < 0 ? 1 : s} TIMES in ${f}`); process.exit(1); }
    fs.writeFileSync(p, s);
  }
  let out;
  try {
    out = execFileSync('./build_s5k.sh', [`${dir}/kernel_s5k.wasm`, `${dir}/src_s5k`], { stdio: 'pipe', encoding: 'utf8' });
  } catch (e) {
    console.log(`${name}: BUILD FAILED: ${(e.stderr || e.message).trim().split('\n').slice(0, 3).join(' / ')}`);
    process.exit(1);
  }
  built++;
  if (buildOnly) console.log(`BUILT  ${name}: kernel_s5k.wasm ${out.trim().split('\n').filter((l) => !l.startsWith('sha256=')).join(' ')}`);
}
if (buildOnly) { console.log(`S5k planted faults built: ${built}/${todo.length}`); process.exit(built === todo.length ? 0 : 1); }

// ---- the control, then the gate runs ---------------------------------------------------------------
const r0 = await gate(['kernel_s5k.wasm', '--no-cost', '--no-flow']);
const control = { red: redSet(r0.stdout), keys: keyed(r0.stdout) };
console.log(`control: gate5k.mjs --no-cost --no-flow on the unplanted kernel_s5k.wasm, exit ${r0.status}, red ${control.red.join(',') || 'none'} (${r0.s.toFixed(0)} s)`);
for (const l of r0.stdout.trimEnd().split('\n')) if (/^K\d+ [^\n]*?: (PASS|FAIL)|kernel tests: /.test(l)) console.log(`  : ${l.length > 200 ? `${l.slice(0, 200)}...` : l}`);
if (control.red.length || r0.status !== 0) console.log('the control is not green: a verdict below is read only on a green control');

const results = new Array(todo.length);
// the faults read without the cost, --jobs at a time; then the one read with the cost, alone
const quick = todo.map((p, i) => i).filter((i) => todo[i][3] !== 'cost');
const slow = todo.map((p, i) => i).filter((i) => todo[i][3] === 'cost');
let nextJob = 0;
async function worker() {
  for (;;) {
    const j = nextJob++;
    if (j >= quick.length) return;
    const i = quick[j], dir = dirOf(todo[i][0]);
    const r = await gate(gateArgs(todo[i][0], todo[i][3]));
    fs.writeFileSync(`${dir}/gate5k.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
    results[i] = r;
  }
}
await Promise.all(Array.from({ length: Math.min(JOBS, quick.length) }, worker));
// the cost's control: the unplanted module read with the cost
let cost0 = null;
if (slow.length) {
  const rc = await gate(['kernel_s5k.wasm', '--no-flow']);
  cost0 = { red: redSet(rc.stdout), keys: keyed(rc.stdout), ratio: ratioOf(rc.stdout) };
  console.log(`control with the cost: gate5k.mjs --no-flow on the unplanted kernel_s5k.wasm, exit ${rc.status}, red ${cost0.red.join(',') || 'none'}, K9's ratio ${cost0.ratio ?? 'not read'} (${rc.s.toFixed(0)} s)`);
  if (cost0.red.length) console.log('the control with the cost is not green: the idle loop\'s verdict is read only on a green control');
}
for (const i of slow) {
  const r = await gate(gateArgs(todo[i][0], todo[i][3]));
  fs.writeFileSync(`${dirOf(todo[i][0])}/gate5k.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
  results[i] = r;
}

let ok = 0, own = 0;
todo.forEach(([name, row, , how], i) => {
  const r = results[i];
  const failed = redSet(r.stdout);
  // caught: the gate ran to its end (exit 1, its last line read) and a test is red
  const ended = /^S5k kernel tests: (\d+\/\d+|red at K\d+)/m.test(r.stdout);
  let good = !r.over && ended && r.status === 1 && failed.length > 0 && control.red.length === 0;
  // with the cost: K9 red here and the control with the cost green
  if (how === 'cost') good = good && failed.includes('K9') && cost0 !== null && cost0.red.length === 0;
  if (good) ok++;
  if (good && failed.some((g) => g !== 'K1')) own++;
  console.log(`${good ? 'CAUGHT' : 'MISSED'} ${name} (${row}): red ${failed.join(',') || 'none'}${how ? ` [read ${how === 'older' ? 'with the changed copy' : 'with the cost'}]` : ''}`
    + `${how === 'cost' ? `; K9's ratio ${ratioOf(r.stdout) ?? 'not read'} against the control's ${cost0?.ratio ?? 'not read'}` : ''}`
    + ` (exit ${r.status}${r.over ? ', stopped at the limit' : ''}${ended ? '' : ', the gate did not reach its last line'}, ${r.s.toFixed(0)} s)`);
  if (r.status !== 0 && r.status !== 1) console.log(`  gate5k.mjs exit ${r.status}: ${(r.stderr || '').trim().split('\n').slice(-3).join(' / ')}`);
  const k = keyed(r.stdout);
  const base = how === 'cost' && cost0 ? cost0.keys : control.keys;
  const show = (l) => (l.trim().length > 420 ? `${l.trim().slice(0, 420)}...` : l.trim());
  for (const [key, l] of k) if (base.get(key) !== l && /^K\d+$/.test(key)) console.log(`  + ${show(l)}`);
});
console.log(`S5k planted faults: ${ok}/${todo.length} caught; ${own} of them turn a test other than K1 red${FIRST ? ' (each run stopped at its first red test)' : ''}`);
process.exit(ok === todo.length ? 0 : 1);
