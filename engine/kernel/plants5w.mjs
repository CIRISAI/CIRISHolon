// S5w plants (SCAFFOLD.md section 15.8's table as SPEC_S5.md Amendment 29 lists it): each edit is made to a copy of
// src_s5w/ (and, for one plant, of src_s5/), the walk module is rebuilt (build_s5w.sh), and gate5w.mjs is run on it
// with --no-cost. The FIRST-named gate must be red, and no gate outside the list may be. Every edit must match
// exactly once. The lists are Amendment 29's, derived there from the gates' rows before the first run of this file:
// the first-named gate, the gates the fault turns red with it, and the gates a script that halts under the fault
// (a refused placement, a trap) turns red. One list was widened after that run, as its comment says.
// Two plants edit no text of the fold: W2's hands the gate a copy of kernel_s5m.wasm with one byte changed, and
// W10's puts an idle loop in every step and is read with the cost, alone, after the others.
// The control: gate5w.mjs --no-cost on the unplanted module runs first, and under each plant the gate lines and
// read lines that differ from the control's are printed (the W10 report, which carries script times, is left out).
// The builds are made one at a time; the gate runs go --jobs at a time (default 3), each in a process of its own.
// usage: node plants5w.mjs [--build-only] [--jobs N] [name ...]   (from engine/kernel; no names: all 23)
import fs from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';

const WK = 'src_s5w/9c_walk5.wat', MM = 'src_s5w/00_memory.wat', S5 = 'src_s5/99_water5.wat';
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
// a function added before a named function's own text
const before = (name, text) => (s) => {
  const head = new RegExp(`\\(func \\$${name}(?=\\s)`, 'g');
  const c = (s.match(head) ?? []).length;
  if (c !== 1) return c;
  const a = s.search(head);
  return s.slice(0, a) + text + s.slice(a);
};

// a bank record's rows: each RELV5 (72 bytes at 144) written from the row's V5 (at 72)
const PLANT_RELV = `(func $plant_relv (param $p i32) (param $cnt i32)
  (block $d
    (loop $l
      (br_if $d (i32.eqz (local.get $cnt)))
      (call $m_copy (i32.add (local.get $p) (i32.const 144)) (i32.add (local.get $p) (i32.const 72)) (i32.const 72))
      (local.set $p (i32.add (local.get $p) (i32.const 320)))
      (local.set $cnt (i32.sub (local.get $cnt) (i32.const 1)))
      (br $l))))

`;
// $w_kept with the column's members taken from the last to the first
const PLANT_KEPT_REV = `(func $plant_kept_rev (param $c i32) (param $p i32) (result i32)
  (local $cnt i32) (local $k i32)
  (local.set $cnt (i32.load (call $w_cnt (local.get $c))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $k) (local.get $cnt)))
      (call $w_out
        (call $w_member (local.get $c) (i32.sub (i32.sub (local.get $cnt) (i32.const 1)) (local.get $k)))
        (local.get $p))
      (local.set $p (i32.add (local.get $p) (i32.const 320)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  (local.get $p))

`;
// $w_install without the store of an element's first, under another name, before m_walk_place: ELEM5 is zeroed,
// so every element's first reads 0 after a placement
const FIRST_STORE = '              (i32.store offset=8 (local.get $ep) (local.get $m))  ;; first\n';
const plantInstall = (s) => {
  const a = s.indexOf('(func $w_install ');
  if (a < 0) return 0;
  if (s.indexOf('(func $w_install ', a + 1) >= 0) return 2;
  const b = s.indexOf('\n\n', a);
  if (b < 0) return 0;
  const f = s.slice(a, b);
  const k = f.split(FIRST_STORE).length - 1;
  if (k !== 1) return k;
  const g = f.replace('(func $w_install ', '(func $plant_install ').replace(FIRST_STORE, '');
  return before('m_walk_place', `${g}\n\n`)(s);
};
// an idle loop: 8,000,000 turns of a multiply and an add, its last word stored in the walk's scratch word
const PLANT_IDLE = `(func $plant_idle
  (local $k i32) (local $s i64)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $k) (i32.const 8000000)))
      (local.set $s
        (i64.add (i64.mul (local.get $s) (i64.const 6364136223846793005)) (i64.extend_i32_u (local.get $k))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  (i32.store offset=92 (global.get $WALK5) (i32.wrap_i64 (local.get $s))))

`;
const LOOK_X = '      (f64.mul (f64.convert_i64_s (i64.rem_u (i64.load offset=0 (global.get $WALK5)) (i64.const 9))) (local.get $E))';
const lookOff = (k) => `      (f64.mul
        (f64.convert_i64_s (i64.add (i64.rem_u (i64.load offset=0 (global.get $WALK5)) (i64.const 9)) (i64.const ${k})))
        (local.get $E))`;
const SINCE_BANK = '              (local.set $since (i64.load offset=32 (local.get $rp)))  ;; closes';
const SINCE_GEN = '              (local.set $since (i64.load offset=24 (local.get $w)))))  ;; gen_closes';
const ROW_COPY = `              (call $m_copy (local.get $p) (i32.add (local.get $src) (i32.mul (local.get $k) (i32.const 320)))
                (i32.const 320))`;
const PLACE_LOCALS = '(local $p i32) (local $cnt i32) (local $src i32) (local $mp i32) (local $since i64)';

// [name, the stake's row, the list (first-named first), edits, how the gate is run]
const plants = [
  ['bank_relv_from_v', 'a banked member\'s RELV5 written from its V5', ['W4', 'W1'],
    [[WK, before('m_walk_place', PLANT_RELV)],
      [WK, within('m_walk_place', sub('          (drop (call $w_kept (local.get $c) (i32.add (local.get $rp) (i32.const 48))))',
        '          (drop (call $w_kept (local.get $c) (i32.add (local.get $rp) (i32.const 48))))\n          (call $plant_relv (i32.add (local.get $rp) (i32.const 48)) (local.get $cnt))'))]]],
  ['bank_returned_reversed', 'a banked stack\'s members returned in reverse order', ['W4', 'W1'],
    [[WK, within('m_walk_place', sub(PLACE_LOCALS, `${PLACE_LOCALS} (local $rev i32)`))],
      [WK, within('m_walk_place', sub(SINCE_BANK, `${SINCE_BANK}\n              (local.set $rev (i32.const 1))`))],
      [WK, within('m_walk_place', sub(SINCE_GEN, '              (local.set $since (i64.load offset=24 (local.get $w)))  ;; gen_closes\n              (local.set $rev (i32.const 0))))'))],
      [WK, within('m_walk_place', sub(ROW_COPY, `              (call $m_copy (local.get $p)
                (i32.add (local.get $src)
                  (i32.mul
                    (select (i32.sub (i32.sub (local.get $cnt) (i32.const 1)) (local.get $k)) (local.get $k) (local.get $rev))
                    (i32.const 320)))
                (i32.const 320))`))]]],
  ['returning_closes_not_advanced', 'a returning member\'s closes not advanced', ['W4', 'W1'],
    [[WK, within('m_walk_place', sub(SINCE_BANK, '              (local.set $since (i64.load offset=680 (global.get $HEAD0)))  ;; closes5 now'))]]],
  ['generated_closes_not_advanced', 'a generated member\'s closes not advanced', ['W4', 'W1'],
    [[WK, within('m_walk_place', sub(SINCE_GEN, '              (local.set $since (i64.load offset=680 (global.get $HEAD0)))))  ;; closes5 now'))]]],
  ['work_not_restarted', 'm_work not started again at a placement', ['W4', 'W1'],
    [[WK, within('m_walk_place', sub('  (f64.store offset=768 (global.get $HEAD0) (f64.const 0.0))  ;; work5\n', ''))]]],
  ['no_column_keeps_order', 'a placement of no column leaves the window\'s order as it stands', ['W4', 'W1'],
    [[WK, within('m_walk_place', sub('  (call $w_install (local.get $newn))', '  (if (local.get $nchg) (then (call $w_install (local.get $newn))))'))]]],
  ['bank_key_low_32', 'the bank\'s key compared on its low 32 bits', ['W3', 'W1'],
    [[WK, within('w_find', sub('              (i64.eq (i64.load offset=0 (local.get $rp)) (local.get $x)))',
      '              (i32.eq (i32.wrap_i64 (i64.load offset=0 (local.get $rp))) (i32.wrap_i64 (local.get $x))))'))]]],
  ['layer_left_out', 'the layer left out of the bank\'s key and of a column\'s stack', ['W3', 'W1', 'W7'],
    [[WK, within('w_find', sub(`            (i32.and (i64.eq (i64.load offset=8 (local.get $rp)) (local.get $y))
              (i64.eq (i64.load offset=16 (local.get $rp)) (local.get $z))))`,
    '            (i64.eq (i64.load offset=8 (local.get $rp)) (local.get $y)))'))],
    [WK, within('m_walk_place', sub(`        (i32.or
          (i32.or (i64.ne (local.get $ox) (local.get $nx)) (i64.ne (local.get $oy) (local.get $ny)))
          (i64.ne (local.get $fz) (local.get $z))))`,
    '        (i32.or (i64.ne (local.get $ox) (local.get $nx)) (i64.ne (local.get $oy) (local.get $ny))))'))]]],
  ['tripling_drops_carry', 'the carry dropped where a count is tripled', ['W5', 'W1'],
    [[WK, within('w_add', sub(`  (i64.add (i64.add (local.get $ahi) (local.get $bhi))
    (i64.extend_i32_u (i64.lt_u (local.get $lo) (local.get $alo)))))`,
    '  (i64.add (local.get $ahi) (local.get $bhi)))'))]]],
  ['count_step_9_for_27', 'a generated count stepped by 9 for 27 at one level', ['W5', 'W1'],
    [[WK, within('m_walk_begin', sub(`      (call $w_triple (local.get $lo) (local.get $hi))
      (call $w_triple)
      (call $w_triple)`,
    `      (call $w_triple (local.get $lo) (local.get $hi))
      (call $w_triple)
      (if (param i64 i64) (result i64 i64) (i32.ne (local.get $l) (i32.const 8)) (then (call $w_triple)))`))]]],
  ['window_left_out_of_count', 'the window\'s columns left out of a composite\'s count', ['W5', 'W1'],
    [[WK, within('m_walk_count', sub(`          (local.set $d
            (i64.add (local.get $d)
              (i64.extend_i32_s
                (i32.sub (i32.load (call $w_cnt (local.get $c))) (i32.load (call $w_gcount (local.get $c)))))))))`,
    '          (nop)))'))]]],
  ['rest_not_tested', 'a placement\'s test of rest left out', ['W7', 'W1'],
    [[WK, within('m_walk_place', sub('            (then (return (call $w_refuse (i32.const 4)))))))', '            (then (nop)))))'))]]],
  ['closed_frame_not_tested', 'a placement\'s test of the closed frame left out', ['W7', 'W1'],
    [[WK, within('m_walk_place', sub('    (then (return (call $w_refuse (i32.const 2)))))', '    (then (nop)))'))]]],
  ['outside_not_refused', 'an address outside the cube\'s interior not refused', ['W7', 'W1'],
    [[WK, within('w_interior', sub('(i32.and (i64.ge_s (local.get $x) (i64.const 4)) (i64.le_s (local.get $x) (i64.const 2541865828324)))',
      '(i32.and (i64.ge_s (local.get $x) (i64.const 0)) (i64.le_s (local.get $x) (i64.const 2541865828324)))'))]]],
  ['look_four_stacks_off', 'the look\'s centre four stacks from the focus', ['W6', 'W1', 'W3', 'W5', 'W7'],
    [[WK, within('m_walk_look', sub(LOOK_X, lookOff(4)))]]],
  ['look_next_column', 'the look\'s centre in the column after the focus\'s', ['W1', 'W3', 'W5', 'W6', 'W7'],
    [[WK, within('m_walk_look', sub(LOOK_X, lookOff(1)))]]],
  ['kept_column_reversed', 'a kept column\'s molecules ordered in reverse', ['W1'],
    [[WK, before('m_walk_place', PLANT_KEPT_REV)],
      [WK, within('m_walk_place', sub('        (then (local.set $p (call $w_kept (local.get $c) (local.get $p))))',
        '        (then (local.set $p (call $plant_kept_rev (local.get $c) (local.get $p))))'))]]],
  ['arriving_cprev_zero', 'an arriving member\'s cprev left 0', ['W1', 'W4'],
    [[WK, within('m_walk_place', sub('              (i32.store offset=292 (local.get $p) (i32.const 1))  ;; cprev',
      '              (i32.store offset=292 (local.get $p) (i32.const 0))  ;; cprev'))]]],
  ['record_before_hand_up', 'the generator\'s record taken before the hand-up', ['W1', 'W5'],
    [[WK, within('m_walk_begin', sub(`    (f64.div (f64.load offset=648 (global.get $HEAD0)) (f64.const 12.0)))  ;; side5
  (drop (call $m_frame (i32.const 1)))`,
    '    (f64.div (f64.load offset=648 (global.get $HEAD0)) (f64.const 12.0)))  ;; side5'))]]],
  // read at the first run: walk's placement before frame 257 is refused with code 4 (no element is handed up
  // after a placement, so the columns that leave hold fine molecules) and the three walks halt: W3, W5 and W7
  // read them and are red with W1 and W6. Amendment 29 listed W1 and W6.
  ['first_not_rebuilt', 'an element\'s first not rebuilt at a placement', ['W1', 'W3', 'W5', 'W6', 'W7'],
    [[WK, plantInstall],
      [WK, within('m_walk_place', sub('  (call $w_install (local.get $newn))', '  (call $plant_install (local.get $newn))'))]]],
  ['bank_base_at_scratch', 'the bank\'s base at the scratch window\'s', ['W9', 'W1', 'W3', 'W4', 'W5', 'W6', 'W7'],
    [[MM, sub('(global $BANK5    i32 (i32.const 0x205D000))', '(global $BANK5    i32 (i32.const 0x1FEC000))')]]],
  ['older_module_one_byte', 'kernel_s5m.wasm with one byte changed (added)', ['W2'], [], 'older'],
  ['step_idles', 'an idle loop of 8,000,000 turns in every step (added)', ['W10'],
    [[S5, before('m_step', PLANT_IDLE)],
      [S5, within('m_step', sub('  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5\n  ;; 1. the refresh when framed;',
        '  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5\n  (call $plant_idle)\n  ;; 1. the refresh when framed;'))]], 'cost'],
];

const args = process.argv.slice(2);
const buildOnly = args.includes('--build-only');
const ji = args.indexOf('--jobs');
const JOBS = ji >= 0 ? Math.max(1, Number(args[ji + 1]) | 0) : 3;
const only = args.filter((a, i) => !a.startsWith('--') && !(ji >= 0 && i === ji + 1));
const todo = only.length ? plants.filter((p) => only.includes(p[0])) : plants;
if (only.length && todo.length !== only.length) { console.log(`unknown plant: ${only.filter((n) => !plants.some((p) => p[0] === n)).join(', ')}`); process.exit(2); }

const RED = /^(W\d+) [^\n]*?: FAIL/gm;
const redSet = (out) => [...new Set([...out.matchAll(RED)].map((m) => m[1]))];
// the gate lines and read lines of one gate5w.mjs output, keyed
function keyed(out) {
  const map = new Map(), seen = {};
  for (const l of out.split('\n')) {
    let m = l.match(/^(W\d+) /);
    if (m && !l.startsWith('W10 report')) { map.set(m[1], l); continue; }
    m = l.match(/^ {2}(W\d+) read: /);
    if (m) { const k = (seen[m[1]] = (seen[m[1]] ?? 0) + 1); map.set(`${m[1]} read ${k}`, l); }
  }
  return map;
}
const LIMIT_MS = 60 * 60 * 1000;
const gate = (gargs) => new Promise((done) => {
  const t0 = Date.now();
  const c = spawn('node', ['gate5w.mjs', ...gargs], { stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '', stderr = '', over = false;
  c.stdout.on('data', (b) => { stdout += b; });
  c.stderr.on('data', (b) => { stderr += b; });
  const timer = setTimeout(() => { over = true; c.kill('SIGKILL'); }, LIMIT_MS);
  c.on('close', (status) => { clearTimeout(timer); done({ stdout, stderr, status, over, s: (Date.now() - t0) / 1000 }); });
});
const dirOf = (name) => `build/plant5w_${name}`;
// the gate's arguments under a plant: the planted walk module; W2's plant: the unplanted walk module, kernel_s5.wasm
// and the changed copy of kernel_s5m.wasm; W10's plant: the cost read
const gateArgs = (name, how) => (how === 'older' ? ['kernel_s5w.wasm', 'kernel_s5.wasm', `${dirOf(name)}/kernel_s5m.wasm`, '--no-cost']
  : how === 'cost' ? [`${dirOf(name)}/kernel_s5w.wasm`] : [`${dirOf(name)}/kernel_s5w.wasm`, '--no-cost']);

// ---- the builds, one at a time ---------------------------------------------------------------------
let built = 0;
for (const [name, , , edits, how] of todo) {
  const dir = dirOf(name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(`${dir}/src_s5`, { recursive: true });
  fs.mkdirSync(`${dir}/src_s5w`, { recursive: true });
  if (how === 'older') {
    const b = fs.readFileSync('kernel_s5m.wasm');
    b[b.length - 1] ^= 1;
    fs.writeFileSync(`${dir}/kernel_s5m.wasm`, b);
    built++;
    if (buildOnly) console.log(`BUILT  ${name}: kernel_s5m.wasm with its last byte changed, ${b.length} bytes`);
    continue;
  }
  for (const f of fs.readdirSync('src_s5')) fs.copyFileSync(`src_s5/${f}`, `${dir}/src_s5/${f}`);
  for (const f of fs.readdirSync('src_s5w')) fs.copyFileSync(`src_s5w/${f}`, `${dir}/src_s5w/${f}`);
  for (const [f, ed] of edits) {
    const p = `${dir}/${f}`;
    const s = ed(fs.readFileSync(p, 'utf8'));
    if (s === 0) { console.log(`${name}: EDIT FOUND NOTHING in ${f}`); process.exit(1); }
    if (typeof s === 'number') { console.log(`${name}: EDIT MATCHED ${s} TIMES in ${f} (need exactly 1)`); process.exit(1); }
    fs.writeFileSync(p, s);
  }
  let out;
  try {
    out = execFileSync('./build_s5w.sh', [`${dir}/kernel_s5w.wasm`, `${dir}/src_s5`, `${dir}/src_s5w`], { stdio: 'pipe', encoding: 'utf8' });
  } catch (e) {
    console.log(`${name}: BUILD FAILED: ${(e.stderr || e.message).trim().split('\n').slice(0, 3).join(' / ')}`);
    process.exit(1);
  }
  built++;
  if (buildOnly) console.log(`BUILT  ${name}: kernel_s5w.wasm ${out.trim().split('\n').filter((l) => !l.startsWith('sha256=')).join(' ')}`);
}
if (buildOnly) { console.log(`S5w plants built: ${built}/${todo.length}`); process.exit(built === todo.length ? 0 : 1); }

// ---- the control, then the gate runs ---------------------------------------------------------------
const r0 = await gate(['kernel_s5w.wasm', '--no-cost']);
const control = { red: redSet(r0.stdout), keys: keyed(r0.stdout) };
console.log(`control: gate5w.mjs --no-cost on the unplanted kernel_s5w.wasm, exit ${r0.status}, red ${control.red.join(',') || 'none'} (${r0.s.toFixed(0)} s)`);
for (const l of r0.stdout.trimEnd().split('\n')) if (/^W\d+ [^\n]*?: (PASS|FAIL)|kernel gates: /.test(l)) console.log(`  : ${l.length > 200 ? `${l.slice(0, 200)}...` : l}`);
if (!fs.existsSync('pins5w.json')) console.log('pins5w.json absent: the control is red for want of pins, and a verdict below is read only with pins5w.json');

const results = new Array(todo.length);
// the plants read without the cost, --jobs at a time; then the plant read with it, alone
const quick = todo.map((p, i) => i).filter((i) => todo[i][4] !== 'cost'), slow = todo.map((p, i) => i).filter((i) => todo[i][4] === 'cost');
let nextJob = 0;
async function worker() {
  for (;;) {
    const j = nextJob++;
    if (j >= quick.length) return;
    const i = quick[j], dir = dirOf(todo[i][0]);
    const r = await gate(gateArgs(todo[i][0], todo[i][4]));
    fs.writeFileSync(`${dir}/gate5w.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
    results[i] = r;
  }
}
await Promise.all(Array.from({ length: Math.min(JOBS, quick.length) }, worker));
for (const i of slow) {
  const r = await gate(gateArgs(todo[i][0], todo[i][4]));
  fs.writeFileSync(`${dirOf(todo[i][0])}/gate5w.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
  results[i] = r;
}

let ok = 0, moved = 0;
todo.forEach(([name, row, list], i) => {
  const r = results[i];
  const failed = redSet(r.stdout);
  const good = !r.over && failed.includes(list[0]) && failed.every((g) => list.includes(g));
  if (good) ok++;
  const outside = failed.filter((g) => !list.includes(g));
  console.log(`${good ? 'CAUGHT' : 'WRONG '} ${name} (${row}): red ${failed.join(',') || 'none'} (named ${list[0]}; allowed ${list.join(',')}`
    + `${outside.length ? `; outside the list ${outside.join(',')}` : ''}; exit ${r.status}${r.over ? ', stopped at the limit' : ''}, ${r.s.toFixed(0)} s)`);
  if (r.status !== 0 && r.status !== 1) console.log(`  gate5w.mjs exit ${r.status}: ${(r.stderr || '').trim().split('\n').slice(-3).join(' / ')}`);
  const k = keyed(r.stdout);
  let changed = 0;
  const show = (l) => (l.trim().length > 420 ? `${l.trim().slice(0, 420)}...` : l.trim());
  for (const [key, l] of k) if (control.keys.get(key) !== l) { changed++; console.log(`  + ${show(l)}`); }
  for (const [key, l] of control.keys) if (!k.has(key)) { changed++; console.log(`  - ${show(l)}`); }
  if (changed) moved++; else console.log('  (every gate line and read line equals the control\'s)');
});
console.log(`S5w plants: ${ok}/${todo.length}; ${moved} of ${todo.length} change a gate line or read line of the control`);
process.exit(ok === todo.length ? 0 : 1);
