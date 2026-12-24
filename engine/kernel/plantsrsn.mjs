// The reasoning process's planted faults (briefs/REASON.md part 5): each is an edit made to a copy of src_rsn/, the
// module rebuilt by build_rsn.sh, or one byte changed in a copy of a file the gate reads; gatersn.mjs is run whole
// on it. A fault is caught when any test is red; a fault nothing catches is a missing test. Every edit must match
// exactly once.
// The control, gatersn.mjs on the committed module, runs first: a verdict is read only on a green control.
// T0 reads the committed files' digests, so a planted module does not turn it red by being another module.
// The builds are made one at a time; the gate runs go --jobs at a time (default 2), each two processes of
// gate5t.mjs at its longest.
// usage: node plantsrsn.mjs [--build-only] [--jobs N] [name ...]   (from engine/kernel; no names: all)
import fs from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';

const RS = 'src_rsn/9f_reason5.wat', MM = 'src_rsn/00_memory.wat';
const sub = (o, n) => (s) => { const k = s.split(o).length - 1; if (k !== 1) return k; return s.replace(o, () => n); };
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
const REFUSE6 = '          (drop (call $r_refuse (i32.const 6)))\n';
const PUT_BACK = '          (call $m_copy\n            (i32.add (global.get $RSN) (i32.const 64))\n            (i32.add (global.get $RSN) (i32.const 406336))\n            (i32.const 256))\n';
const ADD_E = '      (if (local.get $e)\n        (then\n          (local.set $acc\n            (f64.add (local.get $acc) (f64.load (i32.add (local.get $e) (local.get $o)))))))\n';
const PRODUCTS = '      (local.set $acc (call $r_sum (local.get $acc) (local.get $ap) (local.get $k)))\n';
const REFUSE9 = '  (if (i32.eqz (local.get $fin))\n    (then (return (call $r_refuse (i32.const 9)))))\n';

// [name, the fault, edits [file, edit]], or [name, the fault, { byte: file }]: that file's copy with one byte changed
const plants = [
  ['next_map', 'a step that reads map (s + 1) mod 5',
    [[RS, within('r_step', sub('(call $r_sub (local.get $j)\n',
      '(call $r_sub (i32.rem_u (i32.add (local.get $j) (i32.const 1)) (select (local.get $per) (i32.const 5) (local.get $mode)))\n'))]]],
  ['turn_other_way', 'a turn the other way: group 0 to 2, 1 to 0, 2 to 1',
    [[RS, within('r_turn', seq(
      sub('(call $m_copy (i32.add (local.get $c) (local.get $w)) (local.get $x) (local.get $w))',
        '(call $m_copy (i32.add (local.get $c) (i32.shl (local.get $w) (i32.const 1))) (local.get $x) (local.get $w))'),
      sub('    (i32.add (local.get $c) (i32.shl (local.get $w) (i32.const 1)))\n    (i32.add (local.get $x) (local.get $w))\n',
        '    (local.get $c)\n    (i32.add (local.get $x) (local.get $w))\n'),
      sub('    (local.get $c)\n    (i32.add (local.get $x) (i32.shl (local.get $w) (i32.const 1)))\n',
        '    (i32.add (local.get $c) (local.get $w))\n    (i32.add (local.get $x) (i32.shl (local.get $w) (i32.const 1)))\n')))]]],
  ['turn_at_3', 'a turn at j = 3',
    [[RS, within('r_step', sub('(i32.eq (local.get $j) (i32.const 4))', '(i32.eq (local.get $j) (i32.const 3))'))]]],
  ['beat_of_14', 'a beat of 14',
    [[RS, within('r_step', sub('(i32.const 15) (local.get $mode)', '(i32.const 14) (local.get $mode)'))]]],
  ['sum_down', 'a sum taken from m = k - 1 down',
    [[RS, within('r_sum', sub('(local.set $o (i32.shl (local.get $m) (i32.const 3)))',
      '(local.set $o (i32.shl (i32.sub (i32.sub (local.get $k) (i32.const 1)) (local.get $m)) (i32.const 3)))'))]]],
  ['e_after_products', 'E added after the products',
    [[RS, within('r_sub', sub(ADD_E + PRODUCTS, PRODUCTS + ADD_E))]]],
  ['e_every_substep', 'E added in every sub-step',
    [[RS, within('r_step', sub('(select (i32.const 0) (local.get $e) (local.get $q))', '(local.get $e)'))]]],
  ['refusal_advances_t', 'a refusal that still advances t',
    [[RS, within('r_step', sub(REFUSE6, `          (i64.store offset=16 (global.get $RSN) (i64.add (local.get $t) (i64.const 1)))\n${REFUSE6}`))]]],
  ['refused_step_leaves_c', 'a refused step that leaves c changed',
    [[RS, within('r_step', sub(PUT_BACK, ''))]]],
  ['code9_not_refused', 'a logit that is not finite, not refused',
    [[RS, within('r_logits', sub(REFUSE9, ''))]]],
  ['code9_writes_lg', 'a refused read that has already written lg',
    [[RS, within('r_logits', sub('(f64.store offset=406592', '(f64.store offset=404032'))],
      [RS, within('r_logits', sub('(i32.add (global.get $RSN) (i32.const 406592))', '(i32.add (global.get $RSN) (i32.const 404032))'))]]],
  ['digest_without_s', 'a digest that leaves out s',
    [[RS, within('r_digest', sub('(i32.add (global.get $RSN) (i32.const 36)) (i32.const 4))', '(i32.add (global.get $RSN) (i32.const 36)) (i32.const 0))'))]]],
  ['count_by_two', 'a step that counts two bytes',
    [[RS, within('r_step', sub('(i64.add (local.get $t) (i64.const 1))', '(i64.add (local.get $t) (i64.const 2))'))]]],
  ['set_in_fixed_order', 'a hand-over written in the fixed order: r_set turned by s div 5 places in mode 0',
    [[RS, within('r_set', sub('(i32.shl (local.get $i) (i32.const 3))',
      `(i32.shl (i32.rem_u
      (i32.add (local.get $i)
        (i32.mul (i32.load offset=28 (global.get $RSN)) (i32.div_u (i32.load offset=36 (global.get $RSN)) (i32.const 5))))
      (i32.load offset=4 (global.get $RSN))) (i32.const 3))`))]]],
  ['code4_last_map', 'a law that does not read the last map\'s rate',
    [[RS, within('r_law', sub('(br_if $d (i32.ge_s (local.get $j) (local.get $p)))', '(br_if $d (i32.ge_s (local.get $j) (i32.sub (local.get $p) (i32.const 1))))'))]]],
  ['code4_too_wide', 'a law refused for a number of W outside the shape',
    [[RS, within('r_law', sub('(i32.const 336448)) (i32.const 256) (local.get $k))', '(i32.const 336448)) (i32.const 256) (i32.const 32))'))]]],
  ['code5_one_late', 'the count of bytes let past 2^62',
    [[RS, within('r_step', sub('(i64.const 4611686018427387904)', '(i64.const 4611686018427387905)'))]]],
  ['page_more', 'a module of 579 pages',
    [[MM, sub('(memory (export "memory") 578 578)', '(memory (export "memory") 579 579)')]]],
  ['one_import', 'a module with one import',
    [[MM, sub('(memory (export "memory") 578 578)', '(import "env" "plant" (func $plant))\n(memory (export "memory") 578 578)')]]],
  ['clock_region_moved', 'the clock\'s last region 8 bytes on, which changes no bit of the clock\'s scripts',
    [[MM, sub('(global $CW5      i32 (i32.const 0x2381000))', '(global $CW5      i32 (i32.const 0x2381008))')]]],
  ['writes_below', 'a step that also writes t in the 8 bytes below $RSN',
    [[RS, within('r_step', sub('  (i64.store offset=16 (global.get $RSN) (local.get $t))  ;; t\n',
      '  (i64.store offset=16 (global.get $RSN) (local.get $t))  ;; t\n  (i64.store (i32.sub (global.get $RSN) (i32.const 8)) (local.get $t))\n'))]]],
  ['pins_one_byte', 'one byte of pinsrsn.json changed', { byte: 'pinsrsn.json' }],
  ['shared_one_byte', 'one byte of a fragment pins5t.sha256 lists changed', { byte: 'src_s5/99_water5.wat' }],
  ['clock_one_byte', 'one byte of the clock\'s own fragment changed', { byte: 'src_s5t/9d_clock5.wat' }],
];

const args = process.argv.slice(2);
const buildOnly = args.includes('--build-only');
const ji = args.indexOf('--jobs');
const JOBS = ji >= 0 ? Math.max(1, Number(args[ji + 1]) | 0) : 2;
const only = args.filter((a, i) => !a.startsWith('--') && !(ji >= 0 && i === ji + 1));
const todo = only.length ? plants.filter((p) => only.includes(p[0])) : plants;
if (only.length && todo.length !== only.length) { console.log(`unknown fault: ${only.filter((n) => !plants.some((p) => p[0] === n)).join(', ')}`); process.exit(2); }

const dirOf = (name) => `build/plantrsn_${name}`;
const redSet = (out) => [...out.matchAll(/^(T\d+a?) [^\n:]*: FAIL/gm)].map((m) => m[1]);
const LIMIT_MS = 30 * 60 * 1000;
const gate = (gargs) => new Promise((done) => {
  const t0 = Date.now();
  const c = spawn(process.execPath, ['gatersn.mjs', ...gargs], { stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '', stderr = '', over = false;
  c.stdout.on('data', (b) => { stdout += b; });
  c.stderr.on('data', (b) => { stderr += b; });
  const timer = setTimeout(() => { over = true; c.kill('SIGKILL'); }, LIMIT_MS);
  c.on('close', (status) => { clearTimeout(timer); done({ stdout, stderr, status, over, s: (Date.now() - t0) / 1000 }); });
});

// ---- the builds, one at a time ---------------------------------------------------------------------
for (const [name, , edits] of todo) {
  const dir = dirOf(name);
  fs.rmSync(dir, { recursive: true, force: true });
  if (edits.byte) {
    // one digit of the middle of the file, changed to another
    const b = fs.readFileSync(edits.byte);
    let i = b.length >> 1;
    while (b[i] < 48 || b[i] > 57) i++;
    b[i] = b[i] === 57 ? 48 : b[i] + 1;
    fs.mkdirSync(`${dir}/${edits.byte}`.replace(/\/[^/]*$/, ''), { recursive: true });
    fs.writeFileSync(`${dir}/${edits.byte}`, b);
    if (buildOnly) console.log(`BUILT  ${name}: ${edits.byte} with byte ${i} of ${b.length} changed`);
    continue;
  }
  fs.mkdirSync(`${dir}/src_rsn`, { recursive: true });
  for (const f of fs.readdirSync('src_rsn')) fs.copyFileSync(`src_rsn/${f}`, `${dir}/src_rsn/${f}`);
  for (const [f, ed] of edits) {
    const s = ed(fs.readFileSync(`${dir}/${f}`, 'utf8'));
    if (typeof s === 'number') { console.log(`${name}: EDIT MATCHED ${s} TIMES in ${f}`); process.exit(1); }
    fs.writeFileSync(`${dir}/${f}`, s);
  }
  try {
    const out = execFileSync('bash', ['build_rsn.sh', `${dir}/kernel_rsn.wasm`, `${dir}/src_rsn`], { stdio: 'pipe', encoding: 'utf8' });
    if (buildOnly) console.log(`BUILT  ${name}: kernel_rsn.wasm ${out.trim().split('\n').filter((l) => !l.startsWith('sha256=')).join(' ')}`);
  } catch (e) {
    console.log(`${name}: BUILD FAILED: ${(e.stderr || e.message).trim().split('\n').slice(0, 3).join(' / ')}`);
    process.exit(1);
  }
}
if (buildOnly) { console.log(`planted faults built: ${todo.length}/${todo.length}`); process.exit(0); }

// ---- the control, then the gate runs ---------------------------------------------------------------
const r0 = await gate([]), green = r0.status === 0;
console.log(`control: gatersn.mjs on the committed module, exit ${r0.status}, red ${redSet(r0.stdout).join(',') || 'none'} (${r0.s.toFixed(0)} s)`);
if (!green) { console.log(r0.stdout + r0.stderr); console.log('the control is not green: no verdict below is read'); }

let ok = 0, next = 0;
const results = new Array(todo.length), seen = new Set();
if (green) {
  await Promise.all(Array.from({ length: Math.min(JOBS, todo.length) }, async () => {
    while (next < todo.length) {
      const i = next++, [name, , edits] = todo[i], dir = dirOf(name);
      const r = await gate(edits.byte ? ['--from', dir] : [`${dir}/kernel_rsn.wasm`]);
      fs.writeFileSync(`${dir}/gatersn.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
      results[i] = r;
    }
  }));
  todo.forEach(([name, row], i) => {
    const r = results[i], red = redSet(r.stdout);
    // caught: the gate ran to its last line and a test is red
    const ended = /^rsn kernel gates: \d+\/\d+$/m.test(r.stdout), good = !r.over && ended && r.status === 1 && red.length > 0;
    if (good) { ok++; for (const t of red) seen.add(t); }
    console.log(`${good ? 'CAUGHT' : 'MISSED'} ${name} (${row}): red ${red.join(',') || 'none'} (exit ${r.status}${r.over ? ', stopped at the limit' : ''}${ended ? '' : ', the gate did not reach its last line'}, ${r.s.toFixed(0)} s)`);
    for (const l of r.stdout.split('\n')) if (/^T\d+a? [^\n:]*: FAIL/.test(l)) console.log(`  + ${l.length > 300 ? `${l.slice(0, 300)}...` : l}`);
  });
}
// every test is turned red by some fault, read when all the faults ran
const tests = [...r0.stdout.matchAll(/^(T\d+a?) [^\n:]*: (?:PASS|FAIL)/gm)].map((m) => m[1]);
const never = only.length || !green ? [] : tests.filter((t) => !seen.has(t));
if (never.length) console.log(`no fault turns ${never.join(', ')} red`);
console.log(`planted faults caught: ${ok}/${todo.length}`);
process.exit(ok === todo.length && !never.length ? 0 : 1);
