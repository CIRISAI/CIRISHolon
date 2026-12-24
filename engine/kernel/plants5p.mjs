// S5p planted faults (briefs/PHASES.md section 5): each edit is made to a copy of src_s5p/, the phases module is
// rebuilt (build_s5p.sh), and gate5p.mjs is run on it. A fault is caught when any test is red; a fault nothing
// catches is a missing test. Every edit must match exactly once.
// The first 27 are the brief's list, made in B5's to B11's own text. Eleven are the table's and the hint's: B8
// writes a hint's test and its state a second time, in p_vu, from the table's row, so six of the 27 are planted
// there too, and five are the table's own. Three more, so that each part of P2 and P8 has a fault that turns it
// red: an older module with one byte changed (P2's digests), the clock's tick writing a byte of the reader's
// words (P2's run of gate5t.mjs, read with that run, alone), and an idle loop in every read (P8, read with the
// cost, alone, after the others).
// The control: gate5p.mjs --no-cost --no-clock on the unplanted module runs first. Under each fault the tests that
// are red are listed, and the test lines that differ from the control's are printed.
// The builds are made one at a time; the gate runs go --jobs at a time (default 3), each in a process of its own.
// usage: node plants5p.mjs [--build-only] [--jobs N] [name ...]   (from engine/kernel; no names: all 41)
import fs from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';

const PH = 'src_s5p/9e_phase5.wat', CK = 'src_s5t/9d_clock5.wat';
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
// text added before a named function's own text
const before = (name, text) => (s) => {
  const head = new RegExp(`\\(func \\$${name}(?=\\s)`, 'g');
  const c = (s.match(head) ?? []).length;
  if (c !== 1) return c;
  const a = s.search(head);
  return s.slice(0, a) + text + s.slice(a);
};

// 200 turns of a multiply and an add; the sum is kept in a global of the plant's own, so no byte of memory moves
const PLANT_IDLE = `(global $plant_s (mut i64) (i64.const 0))
(func $plant_idle
  (local $k i32) (local $s i64)
  (local.set $s (global.get $plant_s))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $k) (i32.const 200)))
      (local.set $s
        (i64.add (i64.mul (local.get $s) (i64.const 6364136223846793005)) (i64.extend_i32_u (local.get $k))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  (global.set $plant_s (local.get $s)))

`;
const TICKS = '      (i64.store offset=128 (global.get $CLK5)\n        (i64.add (i64.load offset=128 (global.get $CLK5)) (i64.const 1)))  ;; ticks\n';
const FIN_VU = '  (if (i32.eqz\n        (i32.and (f64.eq (f64.sub (local.get $v) (local.get $v)) (f64.const 0))\n'
  + '          (f64.eq (f64.sub (local.get $u) (local.get $u)) (f64.const 0))))\n    (then (return (call $p_refuse (i32.const 2)))))\n';
const SLOT12 = (x, y) => `(f64.store offset=248 (global.get $PH5)  ;; OUT[12] = (1 - s) u_d + s u_c\n        (f64.add (f64.mul (local.get $s1) (f64.load offset=8 (local.get $${x})))\n`
  + `          (f64.mul (local.get $s) (f64.load offset=8 (local.get $${y})))))`;
const C1ROW = (op) => `(f64.store offset=112 (local.get $r)  ;; c1 = ex fy - ey fx\n          (f64.${op} (f64.mul (local.get $ex) (local.get $fy)) (f64.mul (local.get $ey) (local.get $fx))))`;

// [name, the brief's words, edits [file, edit], how]: how is absent (--no-cost --no-clock), 'older', 'clock' or 'cost'
const plants = [
  ['disc_two', 'the discriminant read as k1 k1 - 2 k0 k2',
    [[PH, within('p_inv', sub('(f64.mul (f64.mul (f64.const 4) (local.get $k0)) (local.get $k2))', '(f64.mul (f64.mul (f64.const 2) (local.get $k0)) (local.get $k2))'))]]],
  ['second_root_first', 'the second root tried first',
    [[PH, within('p_inv', sub('        (if (result f64) (local.get $r)\n          (then (f64.div (local.get $q) (local.get $k2)))',
      '        (if (result f64) (i32.eqz (local.get $r))\n          (then (f64.div (local.get $q) (local.get $k2)))'))]]],
  ['first_width_1e9', 'the first width read as 1e-9',
    [[PH, within('p_read', subAll('(f64.const 1.0e-14)', '(f64.const 1.0e-9)', 3))]]],
  ['second_width_1e14', 'the second width read as 1e-14',
    [[PH, within('p_read', sub('(local.set $eps (f64.const 1.0e-9))', '(local.set $eps (f64.const 1.0e-14))'))]]],
  ['box_grown_0', 'an element\'s box grown by 0',
    [[PH, within('p_grid', subAll('(f64.mul (f64.const 1.0e-8) ', '(f64.mul (f64.const 0) ', 2))]]],
  ['list_one_short', 'a bucket\'s list read one entry short',
    [[PH, within('p_read', sub('(br_if $id (i32.ge_u (local.get $i) (local.get $end)))', '(br_if $id (i32.ge_u (i32.add (local.get $i) (i32.const 1)) (local.get $end)))'))]]],
  ['fourth_neighbour', 'the hint\'s fourth neighbour not tried',
    [[PH, within('p_read', sub('(br_if $nd (i32.ge_u (local.get $i) (i32.const 4)))', '(br_if $nd (i32.ge_u (local.get $i) (i32.const 3)))'))]]],
  ['hint_above_ne', 'a hint above ne not turned away',
    [[PH, within('p_read', sub('(if (i32.lt_u (local.get $hint) (i32.load offset=20 (global.get $PH5)))  ;; 0 <= hint < ne',
      '(if (i32.lt_u (local.get $hint) (i32.const 0x7fffffff))  ;; 0 <= hint < ne'))]]],
  ['steam_p_as_others', 'steam\'s pressure interpolated as the others\'',
    [[PH, within('p_fill', subAll('(if (result f64) (i32.eqz (i32.load8_s offset=17 (local.get $el)))', '(if (result f64) (i32.const 0)', 2))]]],
  ['shares_swapped', 'a two-phase element\'s shares swapped',
    [[PH, within('p_fill', seq(
      sub('(f64.store offset=192 (global.get $PH5) (local.get $t1))  ;; OUT[5] = 1 - t', '(f64.store offset=192 (global.get $PH5) (local.get $t))  ;; OUT[5] = 1 - t'),
      sub('(f64.store offset=200 (global.get $PH5) (local.get $t))  ;; OUT[6]', '(f64.store offset=200 (global.get $PH5) (local.get $t1))  ;; OUT[6]')))]]],
  ['slot12_side_a', 'slot 12 written with side a\'s energy',
    [[PH, within('p_fill', sub(SLOT12('d', 'c'), SLOT12('a', 'b')))]]],
  ['tri_share_not_held', 'a triangle\'s first share not held at 0 from below',
    [[PH, within('p_in_vu', sub('      (local.set $w0 (select (f64.const 0) (local.get $w0) (f64.lt (local.get $w0) (f64.const 0))))\n', ''))]]],
  ['dense_step_own_p', 'the step at the dense side answered with the element\'s own pressure',
    [[PH, within('p_in_ph', sub('          (f64.store offset=160 (global.get $PH5) (local.get $p))  ;; OUT[1] = p\n', ''))]]],
  ['c2_plus', 'p_c2 with p pu + pv',
    [[PH, within('p_c2', sub('(f64.sub (f64.mul (local.get $p) (local.get $pu)) (local.get $pv))))', '(f64.add (f64.mul (local.get $p) (local.get $pu)) (local.get $pv))))'))]]],
  ['c2_not_held', 'p_c2 not held at 0 from below',
    [[PH, within('p_c2', sub('  (select (local.get $r) (f64.const 0) (f64.gt (local.get $r) (f64.const 0))))', '  (local.get $r))'))]]],
  ['tp_79', 'p_tp with 79 halvings',
    [[PH, within('p_tp', sub('(br_if $hd2 (i32.ge_u (local.get $i) (i32.const 80)))', '(br_if $hd2 (i32.ge_u (local.get $i) (i32.const 79)))'))]]],
  ['tp_warm_end', 'p_tp returning the warm end',
    [[PH, within('p_tp', sub('  (local.set $h (f64.mul (f64.const 0.5) (f64.add (local.get $lo) (local.get $hi))))\n', '  (local.set $h (local.get $hi))\n'))]]],
  ['lens_mode1_steam', 'p_lens mode 1 taking steam\'s elements',
    [[PH, within('p_lens', sub('(if (result i32) (local.get $mode)', '(if (result i32) (i32.const 0)'))]]],
  ['boot_p_zero', 'a node with p = 0 booted',
    [[PH, within('p_boot', sub('(i32.and (f64.gt (local.get $t) (f64.const 0)) (f64.gt (local.get $p) (f64.const 0))))))',
      '(i32.and (f64.gt (local.get $t) (f64.const 0)) (f64.ge (local.get $p) (f64.const 0))))))'))]]],
  ['boot_n1_n0', 'an element with n1 = n0 booted',
    [[PH, within('p_shape', sub('        (i32.or (call $p_at (local.get $a) (local.get $b)) (call $p_at (local.get $c) (local.get $d)))\n',
      '        (call $p_at (local.get $c) (local.get $d))\n'))]]],
  ['boot_one_short', 'a sheet one byte short booted',
    [[PH, within('p_boot', sub('  (if (i32.ne (local.get $len)\n        (i32.add (i32.const 16)', '  (if (i32.lt_u (i32.add (local.get $len) (i32.const 1))\n        (i32.add (i32.const 16)'))]]],
  ['second_boot', 'a second boot not refused',
    [[PH, within('p_boot', sub('  (if (i32.eq (i32.load (global.get $PH5)) (i32.const 1))\n    (then (return (call $p_refuse (i32.const 9)))))',
      '  (if (i32.eq (i32.load (global.get $PH5)) (i32.const 2))\n    (then (return (call $p_refuse (i32.const 9)))))'))]]],
  ['counts_not_zeroed', 'the boot\'s counts not set to 0 before a grid is counted',
    [[PH, within('p_boot', sub('      (call $m_zero (global.get $PGC5) (i32.const 16384))\n', ''))]]],
  ['nan_not_refused', 'a NaN read and not refused',
    [[PH, within('p_vu', sub(FIN_VU, ''))]]],
  ['refused_clears_out', 'a refused read clearing OUT',
    [[PH, within('p_refuse', sub('  (i32.const -2))', '  (call $m_zero (i32.add (global.get $PH5) (i32.const 152)) (i32.const 112))\n  (i32.const -2))'))]]],
  ['read_writes_clock', 'a read writing the clock\'s first word',
    [[PH, within('p_read', sub('  ;; (a)\n', '  (i32.store (global.get $CLK5) (i32.const 1))\n  ;; (a)\n'))]]],
  ['digest_no_hhi', 'the digest without HHI',
    [[PH, within('p_digest', sub('  (local.set $h (call $m_fnv_on (local.get $h) (global.get $PHHI5) (i32.shl (local.get $ne) (i32.const 3))))\n', ''))]]],
  ['hint_disc_two', 'the hint\'s discriminant read as k1 k1 - 2 k0 k2 (the hint)',
    [[PH, within('p_vu', sub('(f64.mul (f64.mul (f64.const 4) (local.get $k0)) (local.get $k2))', '(f64.mul (f64.mul (f64.const 2) (local.get $k0)) (local.get $k2))'))]]],
  ['hint_second_root_first', 'the hint\'s second root tried first (the hint)',
    [[PH, within('p_vu', seq(
      sub('    (local.set $t (f64.div (local.get $k0) (local.get $q)))\n    (block $got', '    (local.set $t (f64.div (local.get $q) (local.get $k2)))\n    (block $got'),
      sub('        (local.set $t (f64.div (local.get $q) (local.get $k2)))\n        (br $root)))', '        (local.set $t (f64.div (local.get $k0) (local.get $q)))\n        (br $root)))')))]]],
  ['hint_width_1e9', 'the hint\'s own width read as 1e-9 (the hint)',
    [[PH, within('p_vu', seq(
      subAll('(f64.const 1.0e-14)', '(f64.const 1.0e-9)', 4),
      subAll('(f64.const -1.0e-14)', '(f64.const -1.0e-9)', 2),
      subAll('(f64.const 1.00000000000001)', '(f64.const 1.000000001)', 2)))]]],
  ['hint_steam_p_as_others', 'the hint\'s state with steam\'s pressure interpolated as the others\' (the hint)',
    [[PH, within('p_vu', subAll('            (i32.load8_u offset=2 (local.get $r))))', '            (i32.const 0)))', 2))]]],
  ['hint_shares_swapped', 'the hint\'s state with a two-phase element\'s shares swapped (the hint)',
    [[PH, within('p_vu', seq(
      sub('(f64.store offset=192 (local.get $o) (local.get $t1))  ;; OUT[5] = 1 - t', '(f64.store offset=192 (local.get $o) (local.get $t))  ;; OUT[5] = 1 - t'),
      sub('(f64.store offset=200 (local.get $o) (local.get $t))  ;; OUT[6]', '(f64.store offset=200 (local.get $o) (local.get $t1))  ;; OUT[6]')))]]],
  ['hint_slot12_side_a', 'the hint\'s state with slot 12 written with side a\'s energy (the hint)',
    [[PH, within('p_vu', sub('(f64.add (f64.mul (local.get $s1) (local.get $yd)) (f64.mul (local.get $s) (local.get $yc))))', '(f64.add (f64.mul (local.get $s1) (local.get $ya)) (f64.mul (local.get $s) (local.get $yb))))'))]]],
  ['row_c1_plus', 'a row\'s c1 laid as ex fy + ey fx (the table)',
    [[PH, within('p_table', sub(C1ROW('sub'), C1ROW('add')))]]],
  ['hint_k1_gy', 'the hint\'s test taking gy for gx in k1 (the hint)',
    [[PH, within('p_vu', sub('        (f64.mul (local.get $hy) (local.get $gx))))\n    (local.set $k0', '        (f64.mul (local.get $hy) (local.get $gy))))\n    (local.set $k0'))]]],
  ['first_row_not_laid', 'the first element\'s row not laid (the table)',
    [[PH, within('p_table', sub('  (block $done\n    (loop $next\n', '  (local.set $e (i32.const 1))\n  (block $done\n    (loop $next\n'))]]],
  ['table_before_count', 'the table laid before a grid\'s list is counted (the table)',
    [[PH, within('p_boot', sub('  ;; the two grids: for each in turn', '  (call $p_table (local.get $ne))\n  ;; the two grids: for each in turn'))]]],
  ['hint_tb_from_ub', 'the hint\'s state taking T_b from the row\'s u_b (the hint)',
    [[PH, within('p_vu', sub('(f64.mul (local.get $w1) (f64.load offset=176 (local.get $r))))', '(f64.mul (local.get $w1) (f64.load offset=168 (local.get $r))))'))]]],
  ['older_module_one_byte', 'kernel_s5m.wasm with one byte changed (added)', [], 'older'],
  ['tick_writes_ph5', 'the clock\'s tick writing a byte of the reader\'s words (added)',
    [[CK, within('c_tick', sub(TICKS, `${TICKS}      (i64.store offset=2048 (global.get $PH5) (i64.const 1))\n`))]], 'clock'],
  ['read_idles', 'an idle loop of 200 turns in every read by volume and energy (added)',
    [[PH, before('p_vu', PLANT_IDLE)], [PH, within('p_vu', sub('  (local.set $o (global.get $PH5))\n', '  (local.set $o (global.get $PH5))\n  (call $plant_idle)\n'))]], 'cost'],
];

const args = process.argv.slice(2);
const buildOnly = args.includes('--build-only');
const ji = args.indexOf('--jobs');
const JOBS = ji >= 0 ? Math.max(1, Number(args[ji + 1]) | 0) : 3;
const only = args.filter((a, i) => !a.startsWith('--') && !(ji >= 0 && i === ji + 1));
const todo = only.length ? plants.filter((p) => only.includes(p[0])) : plants;
if (only.length && todo.length !== only.length) { console.log(`unknown fault: ${only.filter((n) => !plants.some((p) => p[0] === n)).join(', ')}`); process.exit(2); }

const RED = /^(P\d+) [^\n]*?: FAIL/gm;
const redSet = (out) => [...new Set([...out.matchAll(RED)].map((m) => m[1]))];
// the test lines of one gate5p.mjs output, keyed (the P8 report, which carries script times, is left out)
function keyed(out) {
  const map = new Map();
  for (const l of out.split('\n')) {
    const m = l.match(/^(P\d+) /);
    if (m && !l.startsWith('P8 report')) map.set(m[1], l);
  }
  return map;
}
const LIMIT_MS = 60 * 60 * 1000;
const gate = (gargs) => new Promise((done) => {
  const t0 = Date.now();
  const c = spawn('node', ['gate5p.mjs', ...gargs], { stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '', stderr = '', over = false;
  c.stdout.on('data', (b) => { stdout += b; });
  c.stderr.on('data', (b) => { stderr += b; });
  const timer = setTimeout(() => { over = true; c.kill('SIGKILL'); }, LIMIT_MS);
  c.on('close', (status) => { clearTimeout(timer); done({ stdout, stderr, status, over, s: (Date.now() - t0) / 1000 }); });
});
const dirOf = (name) => `build/plant5p_${name}`;
// the gate's arguments under a fault
const gateArgs = (name, how) => (how === 'older' ? ['kernel_s5p.wasm', '--no-cost', '--no-clock', '--older-from', dirOf(name)]
  : how === 'clock' ? [`${dirOf(name)}/kernel_s5p.wasm`, '--no-cost']
    : how === 'cost' ? [`${dirOf(name)}/kernel_s5p.wasm`, '--no-clock'] : [`${dirOf(name)}/kernel_s5p.wasm`, '--no-cost', '--no-clock']);
const OLDER = ['kernel_s5.wasm', 'kernel_s5m.wasm', 'kernel_s5w.wasm', 'kernel_s5t.wasm', 'src_s5/99_water5.wat', 'src_s5/9a_table5.wat', 'src_s5/9b_table5b.wat',
  'src_s5/00_memory.wat', 'src_s5m/00_memory.wat', 'src_s5w/00_memory.wat', 'src_s5w/9c_walk5.wat', 'src_s5t/00_memory.wat', 'src_s5t/9d_clock5.wat'];

// ---- the builds, one at a time ---------------------------------------------------------------------
let built = 0;
for (const [name, , edits, how] of todo) {
  const dir = dirOf(name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(`${dir}/src_s5p`, { recursive: true });
  fs.mkdirSync(`${dir}/src_s5t`, { recursive: true });
  if (how === 'older') {
    for (const f of OLDER) { fs.mkdirSync(`${dir}/${f}`.replace(/\/[^/]*$/, ''), { recursive: true }); fs.copyFileSync(f, `${dir}/${f}`); }
    const b = fs.readFileSync('kernel_s5m.wasm');
    b[b.length - 1] ^= 1;
    fs.writeFileSync(`${dir}/kernel_s5m.wasm`, b);
    built++;
    if (buildOnly) console.log(`BUILT  ${name}: kernel_s5m.wasm with its last byte changed, ${b.length} bytes`);
    continue;
  }
  for (const f of fs.readdirSync('src_s5p')) fs.copyFileSync(`src_s5p/${f}`, `${dir}/src_s5p/${f}`);
  for (const f of fs.readdirSync('src_s5t')) fs.copyFileSync(`src_s5t/${f}`, `${dir}/src_s5t/${f}`);
  for (const [f, ed] of edits) {
    const p = `${dir}/${f}`;
    const s = ed(fs.readFileSync(p, 'utf8'));
    if (s === 0) { console.log(`${name}: EDIT FOUND NOTHING in ${f}`); process.exit(1); }
    if (typeof s === 'number') { console.log(`${name}: EDIT MATCHED ${s < 0 ? 1 : s} TIMES in ${f}`); process.exit(1); }
    fs.writeFileSync(p, s);
  }
  let out;
  try {
    out = execFileSync('./build_s5p.sh', [`${dir}/kernel_s5p.wasm`, 'src_s5', 'src_s5w', `${dir}/src_s5t`, `${dir}/src_s5p`], { stdio: 'pipe', encoding: 'utf8' });
  } catch (e) {
    console.log(`${name}: BUILD FAILED: ${(e.stderr || e.message).trim().split('\n').slice(0, 3).join(' / ')}`);
    process.exit(1);
  }
  built++;
  if (buildOnly) console.log(`BUILT  ${name}: kernel_s5p.wasm ${out.trim().split('\n').filter((l) => !l.startsWith('sha256=')).join(' ')}`);
}
if (buildOnly) { console.log(`S5p planted faults built: ${built}/${todo.length}`); process.exit(built === todo.length ? 0 : 1); }

// ---- the control, then the gate runs ---------------------------------------------------------------
const r0 = await gate(['kernel_s5p.wasm', '--no-cost', '--no-clock']);
const control = { red: redSet(r0.stdout), keys: keyed(r0.stdout) };
console.log(`control: gate5p.mjs --no-cost --no-clock on the unplanted kernel_s5p.wasm, exit ${r0.status}, red ${control.red.join(',') || 'none'} (${r0.s.toFixed(0)} s)`);
for (const l of r0.stdout.trimEnd().split('\n')) if (/^P\d+ [^\n]*?: (PASS|FAIL)|kernel tests: /.test(l)) console.log(`  : ${l.length > 200 ? `${l.slice(0, 200)}...` : l}`);
if (control.red.length || r0.status !== 0) console.log('the control is not green: a verdict below is read only on a green control');

const results = new Array(todo.length);
// the faults read without the cost and without the clock's gate, --jobs at a time; then the two read alone
const quick = todo.map((p, i) => i).filter((i) => todo[i][3] !== 'cost' && todo[i][3] !== 'clock');
const slow = todo.map((p, i) => i).filter((i) => todo[i][3] === 'clock').concat(todo.map((p, i) => i).filter((i) => todo[i][3] === 'cost'));
let nextJob = 0;
async function worker() {
  for (;;) {
    const j = nextJob++;
    if (j >= quick.length) return;
    const i = quick[j], dir = dirOf(todo[i][0]);
    const r = await gate(gateArgs(todo[i][0], todo[i][3]));
    fs.writeFileSync(`${dir}/gate5p.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
    results[i] = r;
  }
}
await Promise.all(Array.from({ length: Math.min(JOBS, quick.length) }, worker));
for (const i of slow) {
  const r = await gate(gateArgs(todo[i][0], todo[i][3]));
  fs.writeFileSync(`${dirOf(todo[i][0])}/gate5p.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
  results[i] = r;
}

let ok = 0, own = 0;
todo.forEach(([name, row, , how], i) => {
  const r = results[i];
  const failed = redSet(r.stdout);
  // caught: the gate ran to its end (exit 1, its last line read) and a test is red
  const ended = /^S5p kernel tests: \d+\/\d+/m.test(r.stdout);
  const good = !r.over && ended && r.status === 1 && failed.length > 0 && control.red.length === 0;
  if (good) ok++;
  if (good && failed.some((g) => g !== 'P1')) own++;
  console.log(`${good ? 'CAUGHT' : 'MISSED'} ${name} (${row}): red ${failed.join(',') || 'none'}${how ? ` [read ${how === 'older' ? 'with the changed copy' : how === 'clock' ? 'with gate5t.mjs' : 'with the cost'}]` : ''}`
    + ` (exit ${r.status}${r.over ? ', stopped at the limit' : ''}${ended ? '' : ', the gate did not reach its last line'}, ${r.s.toFixed(0)} s)`);
  if (r.status !== 0 && r.status !== 1) console.log(`  gate5p.mjs exit ${r.status}: ${(r.stderr || '').trim().split('\n').slice(-3).join(' / ')}`);
  const k = keyed(r.stdout);
  const show = (l) => (l.trim().length > 420 ? `${l.trim().slice(0, 420)}...` : l.trim());
  for (const [key, l] of k) if (control.keys.get(key) !== l && /^P\d+$/.test(key)) console.log(`  + ${show(l)}`);
});
console.log(`S5p planted faults: ${ok}/${todo.length} caught; ${own} of them turn a test other than P1 red`);
process.exit(ok === todo.length ? 0 : 1);
