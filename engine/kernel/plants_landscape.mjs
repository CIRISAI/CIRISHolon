// The kernel's plants of tier LANDSCAPE (SPEC_LANDSCAPE.md section 10): each edit is made to a copy of src_landscape/,
// the module is rebuilt, gate_landscape.mjs is run on it for the plant's gate, and that gate must turn RED, with the
// number it shows. P-LS1 plants one byte of one pinned record, not the kernel. The unplanted copy is built and run
// first on every gate and must be GREEN (the control). Every edit is an exact-string replacement (whitespace-tolerant)
// that must match the stated number of times, else the run stops. P-LS0 and P-LS7 are the referee's plants (the test
// landscape_ref.rs).
// usage: node plants_landscape.mjs [--only P-LS2,P-LS3]
import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const work = join(here, 'build', 'plants_landscape');
const argv = process.argv.slice(2);
const oi = argv.indexOf('--only'); const only = oi >= 0 ? argv[oi + 1].split(',') : null;
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ws = (str) => new RegExp(str.trim().split(/\s+/).map(esc).join('\\s+'), 'g');
const edit = (anchor, repl, times = 1) => (s) => { const k = (s.match(ws(anchor)) || []).length; if (k !== times) return k; return s.replace(ws(anchor), () => repl); };

const MEM = '00_memory.wat', W = '20_walk.wat', M = '30_marks.wat';
const plants = [
  ['P-LS-B', 'an 18th export', 'G-LS-B', [[M, edit('(func $ls_marks_ptr (export "ls_marks_ptr")', '(func $ls_extra (export "ls_extra") (result i32) (i32.const 0))\n(func $ls_marks_ptr (export "ls_marks_ptr")')]]],
  ['P-LS1', 'one byte of one pinned record flipped (the first record of the first marks of script 0)', 'G-LS1', 'pins'],
  ['P-LS2', 'mlam = lam / 2.0', 'G-LS2', [[W, edit('(local.set $mlam (f64.div (f64.load offset=8 (global.get $HEADL)) (f64.const 3.0)))', '(local.set $mlam (f64.div (f64.load offset=8 (global.get $HEADL)) (f64.const 2.0)))')]]],
  ['P-LS3', 'CLOSE_EPS = 1e-2', 'G-LS3', [[MEM, edit('(global $CLOSE_EPS f64 (f64.const 1e-9))', '(global $CLOSE_EPS f64 (f64.const 1e-2))')]]],
  ['P-LS4', "the origin's rule dropped: l = 30 read in cell (30, 30)", 'G-LS4', [[W, edit('(local.set $origin (i32.and (i32.eq (local.get $i) (i32.const 30)) (i32.eq (local.get $j) (i32.const 30))))', '(local.set $origin (i32.const 0))')]]],
  ['P-LS5', 'G without its (1 - cos 2k) term', 'G-LS5', [[W, edit('(f64.add (f64.mul (f64.const 4.0) (f64.sub (f64.const 1.0) (local.get $cx))) (f64.sub (f64.const 1.0) (local.get $c2x))))', '(f64.add (f64.mul (f64.const 4.0) (f64.sub (f64.const 1.0) (local.get $cx))) (f64.const 0.0)))')]]],
  ['P-LS6', 'VV without its v2 v2 term', 'G-LS6', [[W, edit('(f64.mul (local.get $v2) (local.get $v2)))', '(f64.const 0.0))')]]],
];

const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 26, ...opts });
const gate = (wasm, id, pins = here) => {
  const r = run('node', [join(here, 'gate_landscape.mjs'), wasm, '--only', id, '--pins', pins]);
  const line = (r.stdout || '').split('\n').find((l) => l.startsWith(id + ' ')) || (r.stdout || '').trim().split('\n').pop() || r.stderr;
  return { code: r.status, line };
};
const build = (dir, out) => { const r = run('bash', [join(here, 'build_landscape.sh'), dir, out]); return r.status === 0 ? null : (r.stderr || r.stdout).trim().split('\n').pop(); };

fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });
const src = join(here, 'src_landscape');
const frags = fs.readdirSync(src).filter((f) => f.endsWith('.wat'));

// the control
const ctrlDir = join(work, 'control'); fs.mkdirSync(ctrlDir);
for (const f of frags) fs.copyFileSync(join(src, f), join(ctrlDir, f));
const ctrl = join(work, 'control.wasm');
const cb = build(ctrlDir, ctrl);
if (cb) { console.log(`control: does not build: ${cb}`); process.exit(1); }
const ids = [...new Set(plants.filter((p) => !only || only.includes(p[0])).map((p) => p[2]))];
let ok = true;
for (const id of ids) {
  const g = gate(ctrl, id);
  console.log(`control ${id}: ${g.code === 0 ? 'GREEN' : 'RED'}  ${g.line}`);
  if (g.code !== 0) ok = false;
}
if (!ok) { console.log('the control is not green: no plant is read'); process.exit(1); }

let caught = 0, total = 0;
for (const [pid, what, id, edits] of plants) {
  if (only && !only.includes(pid)) continue;
  total++;
  let g;
  if (edits === 'pins') {
    // a copy of the pins with one byte of the marks side file flipped
    const pd = join(work, pid); fs.mkdirSync(pd);
    fs.copyFileSync(join(here, 'pins_landscape.json'), join(pd, 'pins_landscape.json'));
    const b = fs.readFileSync(join(here, 'pins_landscape_marks.bin'));
    b[7] ^= 1;
    fs.writeFileSync(join(pd, 'pins_landscape_marks.bin'), b);
    g = gate(ctrl, id, pd);
  } else {
    const dir = join(work, pid); fs.mkdirSync(dir);
    for (const f of frags) fs.copyFileSync(join(src, f), join(dir, f));
    for (const [f, fn] of edits) {
      const s = fs.readFileSync(join(dir, f), 'utf8');
      const t = fn(s);
      if (typeof t === 'number') { console.log(`${pid}: the edit matched ${t} times in ${f}; stopped`); process.exit(1); }
      fs.writeFileSync(join(dir, f), t);
    }
    const out = join(work, pid + '.wasm');
    const e = build(dir, out);
    if (e) { console.log(`${pid}: does not build: ${e}`); process.exit(1); }
    g = gate(out, id);
  }
  const red = g.code !== 0;
  if (red) caught++;
  console.log(`${pid} (${what}) -> ${id}: ${red ? 'RED, caught' : 'GREEN, NOT CAUGHT'}  ${g.line}`);
}
console.log(`LANDSCAPE plants: ${caught} of ${total} caught`);
process.exit(caught === total ? 0 : 1);
