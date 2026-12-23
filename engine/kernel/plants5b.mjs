// S5b plants (SPEC_S5.md Amendment 13 item 11, Amendment 17): each edit is made to a copy of src_s5/, the module is rebuilt by build.sh,
// and both gate files are run on it: gate5b.mjs reads M8, M12, M13 and M9 and, for M13's reading (viii), runs gate5.mjs on
// the same module and relays its lines behind "  | ". The red set is the two files' red gates together (M9 is one name
// in both). The FIRST-named gate must be red, and no gate outside the list may be. A gate line that says "(not run" is a
// consequence of a missing instance, not a reading, and is not counted red. Every edit must match exactly once.
// M5 and M5b are not read on a planted module (--no-horizon), and M10's timing is left out (--no-cost). The one
// exception is Amendment 17's plant, the twelfth: it is read with horizon5 on, against a control with horizon5 on.
// The lists are Amendment 13 item 11's table, derived there before any run: the stake's (SCAFFOLD.md section 15.5), each
// with the gates its own gate rows turn red; an "M13 may" or "M4 may" is in the list. M1, M4 and M6 in a list are S5a's.
// The control: gate5b.mjs on the unplanted kernel_s5.wasm runs first, and under each plant the gate lines and read lines
// that differ from the control's are printed (M10, which carries timings, is left out of the comparison).
// usage: node plants5b.mjs [--build-only] [name ...]   (from engine/kernel; no names: all 12)
import fs from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const W = '99_water5.wat';
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ws = (str) => new RegExp(str.trim().split(/\s+/).map(esc).join('\\s+'), 'g');
const sub = (o, n) => (s) => { const k = s.split(o).length - 1; if (k !== 1) return k; return s.replace(o, () => n); };
const re = (str, n) => (s) => { const r = ws(str); const k = (s.match(r) ?? []).length; if (k !== 1) return k; return s.replace(r, () => n); };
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

// [name, Amendment 13 item 11's row, the list (first-named first), edits, 'horizon' where horizon5 is read]
const plants = [
  ['wall_force_not_in_element_kick', 'the wall force left out of the element\'s kick sum', ['M12', 'M1', 'M13'],
    [[W, sub('(if (f64.ne (local.get $push) (f64.const 0.0))', '(if (i32.and (f64.ne (local.get $push) (f64.const 0.0)) (i32.eqz (i32.load offset=0 (call $m_mol (local.get $m)))))')]]],
  ['bath_left_on_under_frame', 'the bath left on under a frame', ['M12', 'M13', 'M1', 'M6', 'M4'],
    [[W, within('m_set_frame', sub('(i32.store offset=728 (global.get $HEAD0) (i32.const 0))', '(nop)'))]]],
  ['mass_from_water_row', 'a type\'s mass read from the water row', ['M13', 'M1'],
    [[W, within('m_mass', sub('(f64.load offset=32 (i32.add (local.get $row) (i32.shl (local.get $k) (i32.const 3))))', '(f64.load offset=32 (i32.add (global.get $MOLTYPE5) (i32.shl (local.get $k) (i32.const 3))))'))]]],
  ['nsites_read_as_3', 'nsites read as 3', ['M13', 'M1'],
    [[W, within('m_nsites', sub('(i32.load offset=0 (local.get $row))', '(i32.const 3)'))]]],
  ['ncons_read_as_3', 'ncons read as 3', ['M13', 'M1'],
    [[W, within('m_ncons', sub('(i32.load offset=4 (local.get $row))', '(i32.const 3)'))]]],
  ['bond_d_from_first_row', 'the constraint d read from the first row', ['M13', 'M1'],
    [[W, within('m_bond', sub('(f64.load offset=80 (local.get $p))', '(f64.load offset=80 (i32.add (global.get $MOLTYPE5) (i32.shl (local.get $c) (i32.const 4))))'))]]],
  ['bits_order_reversed', 'Bits compared with < instead of >', ['M8'],
    [[W, within('m_before', sub('(return (i64.gt_s (local.get $l) (local.get $r)))', '(return (i64.lt_s (local.get $l) (local.get $r)))'))]]],
  ['ring_passes_over', 'Ring passing over a composite that does not fit', ['M8'],
    [[W, within('m_alloc', sub('(br_if $pd (i32.eqz (local.get $kind)))', '(nop)'))]]],
  ['mode2_reads_the_box', 'mode 2 reading the frame\'s box in place of afine (added)', ['M8'],
    [[W, within('m_refresh', sub('(if (i32.eq (i32.load offset=692 (global.get $HEAD0)) (i32.const 2))', '(if (i32.const 0)'))]]],
  ['type_refusal_left_out', 'the refusal of a type left out (added)', ['M13'],
    [[W, within('m_init', sub('(local.set $bad (i32.or (local.get $bad) (call $m_type_bad (global.get $MOLTYPE5))))', '(nop)'))],
      [W, within('m_init_b', re('(local.set $bad (i32.or (local.get $bad) (call $m_type_bad (i32.add (global.get $MOLTYPE5) (i32.mul (local.get $t) (i32.const 168))))))', '(nop)'))]]],
  ['lanes_whatever_row0', 'the lanes taken whatever row 0 holds (added)', ['M13'],
    [[W, within('m_step', sub('(local.set $wat (call $m_water0))', '(local.set $wat (i32.const 1))'))]]],
  ['cell_conversion_saturates', 'the cell conversions written as saturating (Amendment 17)', ['M5b'],
    [[W, sub('(i32.trunc_f64_s (f64.div (local.get $ux) (local.get $E)))', '(i32.trunc_sat_f64_s (f64.div (local.get $ux) (local.get $E)))')],
      [W, sub('(i32.trunc_f64_s (f64.div (local.get $uy) (local.get $E)))', '(i32.trunc_sat_f64_s (f64.div (local.get $uy) (local.get $E)))')],
      [W, re('(i32.trunc_f64_s (f64.floor (f64.div (f64.sub (f64.load offset=16 (local.get $p)) (local.get $fl)) (local.get $E))))',
        '(i32.trunc_sat_f64_s (f64.floor (f64.div (f64.sub (f64.load offset=16 (local.get $p)) (local.get $fl)) (local.get $E))))')]],
    'horizon'],
];

const args = process.argv.slice(2);
const buildOnly = args.includes('--build-only');
const only = args.filter((a) => !a.startsWith('--'));
const todo = only.length ? plants.filter((p) => only.includes(p[0])) : plants;
if (only.length && todo.length !== only.length) { console.log(`unknown plant: ${only.filter((n) => !plants.some((p) => p[0] === n)).join(', ')}`); process.exit(2); }

// S5b's gate lines start the line; S5a's are relayed behind "  | "
const RED = /^(?: {2}\| )?(M\d+b?) [^\n]*?: FAIL(?! \(not run)/gm;
const redSet = (out) => [...new Set([...out.matchAll(RED)].map((m) => m[1]))];
// the gate lines and read lines of one gate5b.mjs output (its own and the relayed ones), keyed; M0 and M10 left out
function keyed(out) {
  const map = new Map(), seen = {};
  for (const l of out.split('\n')) {
    const from = l.startsWith('  | ') ? 'S5a ' : '';
    const t = from ? l.slice(4) : l;
    let m = t.match(/^(M\d+b?) /);
    if (m && m[1] !== 'M0' && m[1] !== 'M10') { map.set(from + m[1], l); continue; }
    m = t.match(/^ {2}(M\d+b?) read: /);
    if (m) { const k = (seen[from + m[1]] = (seen[from + m[1]] ?? 0) + 1); map.set(`${from}${m[1]} read ${k}`, l); }
  }
  return map;
}
const gate = (wasm, horizon) => spawnSync('node', ['gate5b.mjs', wasm, ...(horizon ? [] : ['--no-horizon']), '--no-cost'], { encoding: 'utf8', maxBuffer: 1 << 26 });

// one control without horizon5 and, where a plant to run reads it, one with
const controls = {};
function controlOf(horizon) {
  const t0 = Date.now();
  const r = gate('kernel_s5.wasm', horizon);
  const c = { out: r.stdout, red: redSet(r.stdout), keys: keyed(r.stdout) };
  console.log(`control${horizon ? ', horizon5 on' : ''}: gate5b.mjs (and gate5.mjs inside it) on the unplanted kernel_s5.wasm, exit ${r.status}, red ${c.red.join(',') || 'none'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  for (const l of r.stdout.trimEnd().split('\n')) if (/^(?: {2}\| )?M\d+b? [^\n]*?: (PASS|FAIL)|kernel gates: /.test(l)) console.log(`  : ${l.length > 200 ? `${l.slice(0, 200)}...` : l}`);
  return c;
}
if (!buildOnly) {
  if (todo.some((p) => !p[4])) controls.plain = controlOf(false);
  if (todo.some((p) => p[4])) controls.horizon = controlOf(true);
  if (!fs.existsSync('pins5b.json')) console.log('pins5b.json absent: the control is red for want of pins, and a verdict below is read only with pins5b.json');
  if (todo.some((p) => p[4]) && !fs.existsSync('pins5b_h.json')) console.log('pins5b_h.json absent: M5 and M5b are not read, and the plant that reads them has no verdict');
}

let ok = 0, moved = 0;
for (const [name, row, list, edits, horizon] of todo) {
  const control = buildOnly ? null : (horizon ? controls.horizon : controls.plain);
  const dir = `build/plant5b_${name}`;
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
  if (buildOnly) { console.log(`BUILT  ${name} (${row}): ${built.trim().split('\n').join(' ')}`); ok++; continue; }
  const t0 = Date.now();
  const r = gate(`${dir}/kernel_s5.wasm`, horizon);
  fs.writeFileSync(`${dir}/gate5b.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
  const failed = redSet(r.stdout);
  const good = failed.includes(list[0]) && failed.every((g) => list.includes(g));
  if (good) ok++;
  const outside = failed.filter((g) => !list.includes(g));
  console.log(`${good ? 'CAUGHT' : 'WRONG '} ${name} (${row}): red ${failed.join(',') || 'none'} (named ${list[0]}; allowed ${list.join(',')}`
    + `${outside.length ? `; outside the list ${outside.join(',')}` : ''}; exit ${r.status}, ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  if (r.status !== 0 && r.status !== 1) console.log(`  gate5b.mjs exit ${r.status}: ${(r.stderr || '').trim().split('\n').slice(-3).join(' / ')}`);
  if (control) {
    const k = keyed(r.stdout);
    let changed = 0;
    const show = (l) => (l.trim().length > 420 ? `${l.trim().slice(0, 420)}...` : l.trim());
    for (const [key, l] of k) if (control.keys.get(key) !== l) { changed++; console.log(`  + ${show(l)}`); }
    for (const [key, l] of control.keys) if (!k.has(key)) { changed++; console.log(`  - ${show(l)}`); }
    if (changed) moved++; else console.log('  (every gate line and read line equals the control\'s)');
  }
}
if (buildOnly) { console.log(`S5b plants built: ${ok}/${todo.length}`); process.exit(ok === todo.length ? 0 : 1); }
console.log(`S5b plants: ${ok}/${todo.length}; ${moved} of ${todo.length} change a gate line or read line of the control`);
process.exit(ok === todo.length ? 0 : 1);
