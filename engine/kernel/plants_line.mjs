// The plants of tier LINE (SPEC_LINE.md section 3): each edit is made to a copy of src_line/ (or of the pin file, or
// of the scene's source), the module is rebuilt, gate_line.mjs is run on it for the plant's gates, and every named
// gate must turn RED, with the number it shows. The unplanted copy is built and run first on every gate and must be
// GREEN (the control). Every edit is an exact-string replacement (whitespace-tolerant) that must match the stated
// number of times, else the run stops.
// usage: node plants_line.mjs [--only P-LN1,P-LN3] [--no-control]
import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const work = join(here, 'build', 'plants_line');
const argv = process.argv.slice(2);
const oi = argv.indexOf('--only'); const only = oi >= 0 ? argv[oi + 1].split(',') : null;
const noControl = argv.includes('--no-control');
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ws = (str) => new RegExp(str.trim().split(/\s+/).map(esc).join('\\s+'), 'g');
const edit = (anchor, repl, times = 1) => (s) => { const k = (s.match(ws(anchor)) || []).length; if (k !== times) return k; return s.replace(ws(anchor), () => repl); };

const W = '20_walk.wat', K = '30_consolidate.wat', M = '40_marks.wat';
const scene = join(here, '..', 'crates', 'holon-draw-ladder', 'src', 'scenes', 'frame', 'mesh.rs');
// [id, what, gates, edits on src_line, extra]: extra.pins flips a byte of the pin file; extra.scene edits the scene
const plants = [
  ['P-LN0', 'a 21st export', ['G-LN0'], [[M, edit('(func $cp_t (export "cp_t")', '(func $ln_extra (export "ln_extra") (result i32) (i32.const 0))\n(func $cp_t (export "cp_t")')]]],
  ['P-LN1', 'one byte of one pinned mark record flipped', ['G-LN1'], [], { pins: true }],
  ['P-LN1b', "the y row's R_d' written with - for +", ['G-LN1', 'G-LN3'], [[W, edit(
    '(v128.store offset=128 (local.get $p) (f64x2.add (f64x2.mul (local.get $vc) (local.get $rd)) (local.get $wru)))',
    '(v128.store offset=128 (local.get $p) (f64x2.sub (f64x2.mul (local.get $vc) (local.get $rd)) (local.get $wru)))')]]],
  ['P-LN2', "the consolidator's by written as (u_im d_re) - (u_re d_im)", ['G-LN1'], [[K, edit(
    '(f64x2.sub (f64x2.mul (local.get $ru) (local.get $id)) (f64x2.mul (local.get $iu) (local.get $rd)))',
    '(f64x2.sub (f64x2.mul (local.get $iu) (local.get $rd)) (f64x2.mul (local.get $ru) (local.get $id)))', 3)]]],
  ['P-LN2b', 'cp_set_read stores lax <- 3 in place of 0', ['G-LN2'], [[W, edit(
    '(i32.store offset=28 (global.get $HEADC) (i32.const 0))    ;; lax: the plain read (SPEC_LINE 2)',
    '(i32.store offset=28 (global.get $HEADC) (i32.const 3))')]]],
  ['P-LN3', "sigma_a taken as 1 in ln_now (the plain row)", ['G-LN3'], [[W, edit(
    '(call $cp_read (local.get $c) (local.get $cc) (local.get $ss) (i32.add (local.get $a) (i32.const 1)))',
    '(call $cp_read (local.get $c) (local.get $cc) (local.get $ss) (i32.const 0))')]]],
  ['P-LN4', "the mirror's rows with the sign of s flipped", ['G-LN4'], [[W, edit(
    '(local.set $vs (f64x2.splat (local.get $s)))',
    '(local.set $vs (f64x2.mul (f64x2.splat (local.get $s)) (v128.const f64x2 1.0 -1.0)))')]]],
  ['P-LN5', 'the read applied to copy (c + 1) mod 3', ['G-LN5'], [[W, edit(
    '(call $cp_read (local.get $c) (local.get $cc) (local.get $ss) (i32.add (local.get $a) (i32.const 1)))',
    '(call $cp_read (i32.rem_s (i32.add (local.get $c) (i32.const 1)) (i32.const 3)) (local.get $cc) (local.get $ss) (i32.add (local.get $a) (i32.const 1)))')]]],
  ['P-LN6', 'ln_now stores ss <- ss x 1.5', ['G-LN6', 'G-LN3'], [[W, edit(
    '(f64.store offset=0 (global.get $LINEB) (local.get $cc))',
    '(local.set $ss (f64.mul (local.get $ss) (f64.const 1.5)))\n  (f64.store offset=0 (global.get $LINEB) (local.get $cc))')]]],
  ['P-LN7', "ln_clear also stores +0.0 in lane 0's d_im", ['G-LN7'], [[W, edit(
    '(f64.store offset=200 (local.get $p) (f64.const 0.0))',
    '(f64.store offset=200 (local.get $p) (f64.const 0.0))\n    (f64.store offset=192 (local.get $p) (f64.const 0.0))')]]],
  ['P-LN8', 'the scene sends u = 0.25', ['G-LN8'], [], { scene: edit('const LINE_U: f64 = 0.125;', 'const LINE_U: f64 = 0.25;') }],
  ['P-LN10', 'scene 2 reads every second frame', ['G-LN10'], [], { scene: edit('const READ_EVERY: i32 = 1;', 'const READ_EVERY: i32 = 2;') }],
  ['P-LN10b', 'ln_now stores ss <- ss x 1.5, on scene 2\'s stream', ['G-LN10'], [[W, edit(
    '(f64.store offset=0 (global.get $LINEB) (local.get $cc))',
    '(local.set $ss (f64.mul (local.get $ss) (f64.const 1.5)))\n  (f64.store offset=0 (global.get $LINEB) (local.get $cc))')]]],
  ['P-LN9', 'cp_back applies the plain row whatever the logged lax', ['G-LN9'], [[W, edit(
    '(f64.const -1.0)) (i32.load offset=4 (local.get $lg))',
    '(f64.const -1.0)) (i32.const 0)', 2)]]],
];

const build = (dir, out) => {
  const r = spawnSync('bash', [join(here, 'build_line.sh'), dir, out], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`build failed: ${r.stderr}`);
};
const gate = (wasm, ids, extra = []) => {
  const r = spawnSync(process.execPath, [join(here, 'gate_line.mjs'), wasm, '--only', ids.join(','), ...extra], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const lines = {};
  for (const l of r.stdout.split('\n')) { const m = l.match(/^(G-LN\d+) [^:]*: (GREEN|RED)\s+(.*)$/); if (m) lines[m[1]] = { v: m[2], n: m[3] }; }
  return { status: r.status, lines, out: r.stdout + r.stderr };
};

fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });
const src = join(here, 'src_line');
const copySrc = (to) => { fs.mkdirSync(to, { recursive: true }); for (const f of fs.readdirSync(src)) fs.copyFileSync(join(src, f), join(to, f)); };

const ALL = ['G-LN0', 'G-LN1', 'G-LN2', 'G-LN3', 'G-LN4', 'G-LN5', 'G-LN6', 'G-LN7', 'G-LN8', 'G-LN9', 'G-LN10'];
if (!only && !noControl) {
  const ctlDir = join(work, 'control'), ctlWasm = join(work, 'control.wasm');
  copySrc(ctlDir); build(ctlDir, ctlWasm);
  const ctl = gate(ctlWasm, ALL);
  console.log(`control (unplanted): ${ctl.status === 0 ? 'G-LN0 to G-LN10 GREEN' : 'NOT GREEN'}`);
  if (ctl.status !== 0) { console.log(ctl.out); process.exit(1); }
}

let allCaught = true;
for (const [id, what, gs, edits, extra = {}] of plants) {
  if (only && !only.includes(id)) continue;
  const dir = join(work, id), wasm = join(work, `${id}.wasm`);
  copySrc(dir);
  for (const [file, fn] of edits) {
    const s = fs.readFileSync(join(dir, file), 'utf8');
    const t = fn(s);
    if (typeof t === 'number') throw new Error(`${id}: anchor in ${file} matched ${t} times`);
    fs.writeFileSync(join(dir, file), t);
  }
  build(dir, wasm);
  const args = [];
  if (extra.pins) {
    const pd = join(work, `${id}_pins`); fs.mkdirSync(pd, { recursive: true });
    for (const f of ['pins_line.json', 'pins_line_cells.bin', 'pins_line_tail.bin']) fs.symlinkSync(join(here, f), join(pd, f));
    const mb = fs.readFileSync(join(here, 'pins_line_marks.bin'));
    // the first record of the first script's first marks: byte 0 of its pos.x
    mb[0] ^= 0x01;
    fs.writeFileSync(join(pd, 'pins_line_marks.bin'), mb);
    args.push('--pins', pd);
  }
  if (extra.scene) {
    const s = fs.readFileSync(scene, 'utf8'); const t = extra.scene(s);
    if (typeof t === 'number') throw new Error(`${id}: anchor in mesh.rs matched ${t} times`);
    const sp = join(work, `${id}_mesh.rs`); fs.writeFileSync(sp, t); args.push('--scene', sp);
  }
  const res = gate(wasm, gs, args);
  const caught = gs.every((g) => res.lines[g] && res.lines[g].v === 'RED');
  if (!caught) allCaught = false;
  console.log(`${id} (${what}) -> ${gs.join(', ')}: ${caught ? 'RED, caught' : 'NOT CAUGHT'}`);
  for (const g of gs) console.log(`    ${g}: ${res.lines[g] ? `${res.lines[g].v}  ${res.lines[g].n}` : '(no line) ' + res.out.slice(0, 300)}`);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(join(work, `${id}_pins`), { recursive: true, force: true });
}
console.log(allCaught ? 'LINE plants: every named gate turned RED' : 'LINE plants: a plant was NOT caught');
process.exit(allCaught ? 0 : 1);
