// S5t planted faults (briefs/CLOCK.md section 5): each edit is made to a copy of src_s5t/, the clock module is
// rebuilt (build_s5t.sh), and gate5t.mjs is run on it. A fault is caught when any test is red; a fault nothing
// catches is a missing test. Every edit must match exactly once.
// The first 16 are the brief's list. Three were added here so that every part of every test has a fault that
// turns it red: an older module with one byte changed (C2's digests), the fold's bank moved inside the clock
// module (C2's run of gate5w.mjs, read with that run, alone), and an idle loop in every tick (C8, read with the
// cost, alone, after the others).
// The control: gate5t.mjs --no-cost --no-fold on the unplanted module runs first. Under each fault the tests that
// are red are listed, and the test lines and read lines that differ from the control's are printed.
// The builds are made one at a time; the gate runs go --jobs at a time (default 3), each in a process of its own.
// usage: node plants5t.mjs [--build-only] [--jobs N] [name ...]   (from engine/kernel; no names: all 19)
import fs from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';

const CK = 'src_s5t/9d_clock5.wat', MM = 'src_s5t/00_memory.wat';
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
// a function added before a named function's own text
const before = (name, text) => (s) => {
  const head = new RegExp(`\\(func \\$${name}(?=\\s)`, 'g');
  const c = (s.match(head) ?? []).length;
  if (c !== 1) return c;
  const a = s.search(head);
  return s.slice(0, a) + text + s.slice(a);
};

// $c_leaf without its refusal of the refined cell
const PLANT_LEAF = `(func $plant_leaf (param $l i32) (param $j i32) (result i32)
  (local $n i32)
  (if (i32.eqz (call $c_present (local.get $l))) (then (return (i32.const 0))))
  (local.set $n (call $c_n (local.get $l)))
  (if (i32.or
        (i32.lt_s (local.get $j) (i32.const 0))
        (i32.ge_s (local.get $j) (i32.mul (i32.mul (local.get $n) (local.get $n)) (local.get $n))))
    (then (return (i32.const 0))))
  (i32.add (call $c_base (local.get $l)) (i32.shl (local.get $j) (i32.const 4))))

`;
// 200,000 turns of a multiply and an add; the sum goes to the first word of $CW5, which every step writes
// before it reads
const PLANT_IDLE = `(func $plant_idle
  (local $k i32) (local $s i64)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $k) (i32.const 200000)))
      (local.set $s
        (i64.add (i64.mul (local.get $s) (i64.const 6364136223846793005)) (i64.extend_i32_u (local.get $k))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  (i64.store (global.get $CW5) (local.get $s)))

`;
const DELIVER = '          (local.set $cp (i32.add (local.get $rowb) (i32.shl (local.get $s) (i32.const 3))))\n'
  + '          (local.set $r (i64.load (local.get $cp)))\n'
  + '          (local.set $c (call $c_floor (local.get $r) (local.get $d)))\n';
const TICKS = '      (i64.store offset=128 (global.get $CLK5)\n        (i64.add (i64.load offset=128 (global.get $CLK5)) (i64.const 1)))  ;; ticks\n';
const FINEST_STEP = '      (call $c_step (local.get $f) (f64.const 1))\n';

// [name, the brief's words, edits [file, edit], how]: how is absent (--no-cost --no-fold), 'older', 'fold' or 'cost'
const plants = [
  ['reg_emptied', 'a register emptied when it is delivered',
    [[CK, within('c_step', sub(`${DELIVER}          (i64.store (local.get $cp) (i64.sub (local.get $r) (i64.mul (local.get $c) (local.get $d))))\n`,
      `${DELIVER}          (i64.store (local.get $cp) (i64.const 0))\n`))]]],
  ['side_flux_lost', 'a side\'s flux taken from the composite and not put in the register',
    [[CK, within('c_step', sub('(i64.store (local.get $cp) (i64.add (i64.load (local.get $cp)) (local.get $acc)))', '(drop (local.get $acc))'))]]],
  ['divisor_26', 'a register delivered with the divisor 26',
    [[CK, within('c_step', sub('          (local.set $lb (i32.sub (local.get $l) (i32.const 1)))\n          (local.set $d (i64.const 27))))',
      '          (local.set $lb (i32.sub (local.get $l) (i32.const 1)))\n          (local.set $d (i64.const 26))))'))]]],
  ['handup_rem_dropped', 'a hand-up\'s remainder dropped',
    [[CK, within('c_value', sub('  (i64.store offset=48 (local.get $row)\n    (i64.add (i64.load offset=48 (local.get $row))\n'
      + '      (i64.sub (local.get $s) (i64.mul (local.get $h) (i64.const 27)))))  ;; rem[l - 1]\n', ''))]]],
  ['handdown_plus_one', 'a hand-down gives a child the parent\'s h plus one unit',
    [[CK, within('c_value', seq(
      sub('                  (return\n                    (i64.load\n                      (i32.add\n                        (i32.add (global.get $CLEV5)',
        '                  (return\n                    (i64.add (i64.extend_i32_u (i32.ne (local.get $m) (local.get $l)))\n                    (i64.load\n'
        + '                      (i32.add\n                        (i32.add (global.get $CLEV5)'),
      sub('                        (i32.shl (local.get $j) (i32.const 4)))))))))))', '                        (i32.shl (local.get $j) (i32.const 4))))))))))))')))]]],
  ['settle_whole_step', 'a settle steps a level by its whole step',
    [[CK, within('c_settle_all', sub('(call $c_step (local.get $l) (local.get $e))', '(call $c_step (local.get $l) (f64.const 1))'))]]],
  ['upper_fo_ninth', 'a level above the finest exchanges with its equals at Fo/9',
    [[CK, within('c_step', seq(
      sub('(local $jr i32) (local $k f64) (local $kz f64)', '(local $jr i32) (local $k f64) (local $kz f64) (local $pk f64) (local $pkz f64)'),
      sub('  ;; (b)\n', '  (local.set $pk (local.get $k))\n  (local.set $pkz (local.get $kz))\n  (if (i32.ne (local.get $l) (local.get $f))\n    (then\n'
        + '      (local.set $k (f64.div (local.get $k) (f64.const 9)))\n      (local.set $kz (f64.div (local.get $kz) (f64.const 9)))))\n  ;; (b)\n'),
      sub('  ;; (c)\n', '  (local.set $k (local.get $pk))\n  (local.set $kz (local.get $pkz))\n  ;; (c)\n')))]]],
  ['coarser_distance_a', 'the distance to a coarser leaf read as a_L',
    [[CK, within('c_facing', sub('            (f64.div (f64.const 2)\n              (f64.add (f64.const 1)\n'
      + '                (f64.convert_i64_s (call $c_pow3 (i32.sub (local.get $m) (local.get $l)))))))))', '            (f64.const 1))))'))]]],
  ['wall_whole_edge', 'a held wall read at a whole edge',
    [[CK, within('c_facing', sub('        (call $c_wu (f64.load offset=168 (i32.add (global.get $CLK5) (i32.shl (local.get $s) (i32.const 3)))))\n        (f64.const 2))))',
      '        (call $c_wu (f64.load offset=168 (i32.add (global.get $CLK5) (i32.shl (local.get $s) (i32.const 3)))))\n        (f64.const 1))))'))]]],
  ['coarser_after_step', 'a coarser leaf\'s value read after its step',
    [[CK, within('c_tick', seq(sub(FINEST_STEP, ''),
      sub('      (local.set $n (i64.sub (local.get $n) (i64.const 1)))\n', `${FINEST_STEP}      (local.set $n (i64.sub (local.get $n) (i64.const 1)))\n`)))]]],
  ['latent_one_and_half', 'the latent heat read as 1.5 ell',
    [[CK, within('c_wu', subAll('(f64.load offset=32 (global.get $CLK5))', '(f64.mul (f64.const 1.5) (f64.load offset=32 (global.get $CLK5)))', 2))]]],
  ['solid_w_liquid_alpha', 'the solid\'s w read with the liquid\'s alpha',
    [[CK, within('c_wu', sub('(then (f64.mul (f64.load offset=64 (global.get $CLK5)) (local.get $u)))', '(then (f64.mul (f64.load offset=72 (global.get $CLK5)) (local.get $u)))'))]]],
  ['fo_not_refused', 'Fo above 1/12 not refused',
    [[CK, within('c_begin', sub('(f64.le (f64.mul (f64.const 12) (local.get $fo)) (f64.const 1))', '(f64.le (f64.mul (f64.const 12) (local.get $fo)) (f64.const 100))'))]]],
  ['refined_painted', 'a refined child painted',
    [[CK, before('c_paint', PLANT_LEAF)],
      [CK, within('c_paint', sub('(local.set $cp (call $c_leaf (local.get $l) (local.get $j)))', '(local.set $cp (call $plant_leaf (local.get $l) (local.get $j)))'))]]],
  ['words_over_bank', 'the clock\'s words written over the bank\'s last record',
    [[MM, sub('(global $CLK5     i32 (i32.const 0x22E0000))', '(global $CLK5     i32 (i32.const 0x22DD7D0))')]]],
  ['tick_writes_epot5', 'a tick writes epot5',
    [[CK, within('c_tick', sub(TICKS, `${TICKS}      (f64.store offset=752 (global.get $HEAD0) (f64.const 1.5))  ;; epot5\n`))]]],
  ['older_module_one_byte', 'kernel_s5m.wasm with one byte changed (added)', [], 'older'],
  ['bank_base_at_scratch', 'the fold\'s bank at the scratch window\'s base, inside the clock module (added)',
    [[MM, sub('(global $BANK5    i32 (i32.const 0x205D000))', '(global $BANK5    i32 (i32.const 0x1FEC000))')]], 'fold'],
  ['tick_idles', 'an idle loop of 200,000 turns in every tick (added)',
    [[CK, before('c_tick', PLANT_IDLE)], [CK, within('c_tick', sub(FINEST_STEP, `      (call $plant_idle)\n${FINEST_STEP}`))]], 'cost'],
];

const args = process.argv.slice(2);
const buildOnly = args.includes('--build-only');
const ji = args.indexOf('--jobs');
const JOBS = ji >= 0 ? Math.max(1, Number(args[ji + 1]) | 0) : 3;
const only = args.filter((a, i) => !a.startsWith('--') && !(ji >= 0 && i === ji + 1));
const todo = only.length ? plants.filter((p) => only.includes(p[0])) : plants;
if (only.length && todo.length !== only.length) { console.log(`unknown fault: ${only.filter((n) => !plants.some((p) => p[0] === n)).join(', ')}`); process.exit(2); }

const RED = /^(C\d+) [^\n]*?: FAIL/gm;
const redSet = (out) => [...new Set([...out.matchAll(RED)].map((m) => m[1]))];
// the test lines and read lines of one gate5t.mjs output, keyed (the C8 report, which carries script times, is left out)
function keyed(out) {
  const map = new Map(), seen = {};
  for (const l of out.split('\n')) {
    let m = l.match(/^(C\d+) /);
    if (m && !l.startsWith('C8 report')) { map.set(m[1], l); continue; }
    m = l.match(/^ {2}(C\d+) read: /);
    if (m) { const k = (seen[m[1]] = (seen[m[1]] ?? 0) + 1); map.set(`${m[1]} read ${k}`, l); }
  }
  return map;
}
const LIMIT_MS = 60 * 60 * 1000;
const gate = (gargs) => new Promise((done) => {
  const t0 = Date.now();
  const c = spawn('node', ['gate5t.mjs', ...gargs], { stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '', stderr = '', over = false;
  c.stdout.on('data', (b) => { stdout += b; });
  c.stderr.on('data', (b) => { stderr += b; });
  const timer = setTimeout(() => { over = true; c.kill('SIGKILL'); }, LIMIT_MS);
  c.on('close', (status) => { clearTimeout(timer); done({ stdout, stderr, status, over, s: (Date.now() - t0) / 1000 }); });
});
const dirOf = (name) => `build/plant5t_${name}`;
// the gate's arguments under a fault
const gateArgs = (name, how) => (how === 'older' ? ['kernel_s5t.wasm', '--no-cost', '--no-fold', '--older-from', dirOf(name)]
  : how === 'fold' ? [`${dirOf(name)}/kernel_s5t.wasm`, '--no-cost']
    : how === 'cost' ? [`${dirOf(name)}/kernel_s5t.wasm`, '--no-fold'] : [`${dirOf(name)}/kernel_s5t.wasm`, '--no-cost', '--no-fold']);
const OLDER = ['kernel_s5.wasm', 'kernel_s5m.wasm', 'kernel_s5w.wasm', 'src_s5/99_water5.wat', 'src_s5/9a_table5.wat', 'src_s5/9b_table5b.wat',
  'src_s5/00_memory.wat', 'src_s5m/00_memory.wat', 'src_s5w/00_memory.wat', 'src_s5w/9c_walk5.wat'];

// ---- the builds, one at a time ---------------------------------------------------------------------
let built = 0;
for (const [name, , edits, how] of todo) {
  const dir = dirOf(name);
  fs.rmSync(dir, { recursive: true, force: true });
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
    out = execFileSync('./build_s5t.sh', [`${dir}/kernel_s5t.wasm`, 'src_s5', 'src_s5w', `${dir}/src_s5t`], { stdio: 'pipe', encoding: 'utf8' });
  } catch (e) {
    console.log(`${name}: BUILD FAILED: ${(e.stderr || e.message).trim().split('\n').slice(0, 3).join(' / ')}`);
    process.exit(1);
  }
  built++;
  if (buildOnly) console.log(`BUILT  ${name}: kernel_s5t.wasm ${out.trim().split('\n').filter((l) => !l.startsWith('sha256=')).join(' ')}`);
}
if (buildOnly) { console.log(`S5t planted faults built: ${built}/${todo.length}`); process.exit(built === todo.length ? 0 : 1); }

// ---- the control, then the gate runs ---------------------------------------------------------------
const r0 = await gate(['kernel_s5t.wasm', '--no-cost', '--no-fold']);
const control = { red: redSet(r0.stdout), keys: keyed(r0.stdout) };
console.log(`control: gate5t.mjs --no-cost --no-fold on the unplanted kernel_s5t.wasm, exit ${r0.status}, red ${control.red.join(',') || 'none'} (${r0.s.toFixed(0)} s)`);
for (const l of r0.stdout.trimEnd().split('\n')) if (/^C\d+ [^\n]*?: (PASS|FAIL)|kernel tests: /.test(l)) console.log(`  : ${l.length > 200 ? `${l.slice(0, 200)}...` : l}`);
if (control.red.length || r0.status !== 0) console.log('the control is not green: a verdict below is read only on a green control');

const results = new Array(todo.length);
// the faults read without the cost and without the fold's gate, --jobs at a time; then the two read alone
const quick = todo.map((p, i) => i).filter((i) => todo[i][3] !== 'cost' && todo[i][3] !== 'fold');
const slow = todo.map((p, i) => i).filter((i) => todo[i][3] === 'fold').concat(todo.map((p, i) => i).filter((i) => todo[i][3] === 'cost'));
let nextJob = 0;
async function worker() {
  for (;;) {
    const j = nextJob++;
    if (j >= quick.length) return;
    const i = quick[j], dir = dirOf(todo[i][0]);
    const r = await gate(gateArgs(todo[i][0], todo[i][3]));
    fs.writeFileSync(`${dir}/gate5t.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
    results[i] = r;
  }
}
await Promise.all(Array.from({ length: Math.min(JOBS, quick.length) }, worker));
for (const i of slow) {
  const r = await gate(gateArgs(todo[i][0], todo[i][3]));
  fs.writeFileSync(`${dirOf(todo[i][0])}/gate5t.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
  results[i] = r;
}

let ok = 0, own = 0;
todo.forEach(([name, row, , how], i) => {
  const r = results[i];
  const failed = redSet(r.stdout);
  // caught: the gate ran to its end (exit 1, its last line read) and a test is red
  const ended = /^S5t kernel tests: \d+\/\d+/m.test(r.stdout);
  const good = !r.over && ended && r.status === 1 && failed.length > 0 && control.red.length === 0;
  if (good) ok++;
  if (good && failed.some((g) => g !== 'C1')) own++;
  console.log(`${good ? 'CAUGHT' : 'MISSED'} ${name} (${row}): red ${failed.join(',') || 'none'}${how ? ` [read ${how === 'older' ? 'with the changed copy' : how === 'fold' ? 'with gate5w.mjs' : 'with the cost'}]` : ''}`
    + ` (exit ${r.status}${r.over ? ', stopped at the limit' : ''}${ended ? '' : ', the gate did not reach its last line'}, ${r.s.toFixed(0)} s)`);
  if (r.status !== 0 && r.status !== 1) console.log(`  gate5t.mjs exit ${r.status}: ${(r.stderr || '').trim().split('\n').slice(-3).join(' / ')}`);
  const k = keyed(r.stdout);
  const show = (l) => (l.trim().length > 420 ? `${l.trim().slice(0, 420)}...` : l.trim());
  for (const [key, l] of k) if (control.keys.get(key) !== l && /^C\d+$/.test(key)) console.log(`  + ${show(l)}`);
});
console.log(`S5t planted faults: ${ok}/${todo.length} caught; ${own} of them turn a test other than C1 red`);
process.exit(ok === todo.length ? 0 : 1);
