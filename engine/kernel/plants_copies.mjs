// The plants of tier COPIES (SPEC_COPIES.md section 10, and P-C1c of SPEC_COPIES_AMEND1.md): each edit is made to a copy of src_copies/, the module is
// rebuilt, gate_copies.mjs is run on it for the plant's gate, and that gate must turn RED, with the number it shows.
// The unplanted copy is built and run first on every gate but G-C7 and must be GREEN (the control). Every edit is an
// exact-string replacement (whitespace-tolerant) that must match the stated number of times, else the run stops.
// P-C0's module is parsed and not validated, since the validator refuses it; G-C0 reads the refusal.
// usage: node plants_copies.mjs [--only P-C1,P-C2]
import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const work = join(here, 'build', 'plants_copies');
const argv = process.argv.slice(2);
const oi = argv.indexOf('--only'); const only = oi >= 0 ? argv[oi + 1].split(',') : null;
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ws = (str) => new RegExp(str.trim().split(/\s+/).map(esc).join('\\s+'), 'g');
// edit(anchor, replacement, times): exactly `times` matches of anchor, else the count
const edit = (anchor, repl, times = 1) => (s) => { const k = (s.match(ws(anchor)) || []).length; if (k !== times) return k; return s.replace(ws(anchor), () => repl); };

const W = '20_walk.wat', K = '30_consolidate.wat', M = '40_marks.wat';
const READ_U = `(v128.store offset=0 (local.get $p)
      (f64x2.add (f64x2.mul (local.get $vc) (local.get $r))
        (f64x2.mul (local.get $vs) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $im) (local.get $im)))))`;
const plants = [
  ['P-C0', 'one f64x2.add of the read written as f64x2.relaxed_madd', 'G-C0', [[W, edit(READ_U,
    `(v128.store offset=0 (local.get $p)
      (f64x2.relaxed_madd (local.get $vc) (local.get $r)
        (f64x2.mul (local.get $vs) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $im) (local.get $im)))))`)]], 'parse'],
  ['P-C0b', 'an 18th export', 'G-C0', [[M, edit('(func $cp_t (export "cp_t")', '(func $cp_extra (export "cp_extra") (result i32) (i32.const 0))\n(func $cp_t (export "cp_t")')]]],
  ['P-C1', "the mirror's weight summed without its d_im term", 'G-C1', [[K, edit(
    '(f64x2.mul (v128.load offset=192 (local.get $p)) (v128.load offset=192 (local.get $p)))',
    '(i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (f64x2.mul (v128.load offset=192 (local.get $p)) (v128.load offset=192 (local.get $p))) (v128.const i64x2 0 0))')]]],
  ['P-C1b', "cp_set_read's range test removed", 'G-C1', [[W, edit(
    '(if (i32.eqz (i32.and (f64.ge (local.get $u) (f64.const -67108864.0)) (f64.le (local.get $u) (f64.const 67108864.0))))',
    '(if (i32.const 0)')]]],
  ['P-C1c', 'one bit of the record past the count flipped after the list is written (amendment 1)', 'G-C1', [[M, edit(
    '(call $cp_block (i32.const 15))',
    '(call $cp_block (i32.const 15))\n  (i32.store8 offset=7 (i32.add (global.get $MARKS) (i32.mul (i32.load offset=16 (global.get $HEADC)) (i32.const 52))) (i32.xor (i32.load8_u offset=7 (i32.add (global.get $MARKS) (i32.mul (i32.load offset=16 (global.get $HEADC)) (i32.const 52)))) (i32.const 1)))')]]],
  ['P-C2', 'q_im = B_uim - B_dre in axis 2', 'G-C2', [[W, edit(
    '(local.set $tw (f64x2.add (local.get $B1) (local.get $B2)))',
    '(local.set $tw (f64x2.sub (local.get $B1) (local.get $B2)))', 4)]]],
  ['P-C2b', "the mirror's frame taken as F_r reversed in place of F_(2 - r) reversed", 'G-C2', [[W, edit(
    '(local.set $h1 (call $cp_hop (i32.sub (i32.const 2) (local.get $r)) (local.get $k)))',
    '(local.set $h1 (call $cp_hop (local.get $r) (local.get $k)))')]]],
  ['P-C3', 'the read applied to copy (cls + 1) mod 3', 'G-C3', [[W, edit(
    '(local.set $p (i32.add (global.get $CELLS) (i32.shl (local.get $cls) (i32.const 4))))',
    '(local.set $p (i32.add (global.get $CELLS) (i32.shl (i32.rem_s (i32.add (local.get $cls) (i32.const 1)) (i32.const 3)) (i32.const 4))))')]]],
  ['P-C4', 'ss <- (u + u) / (1 - q)', 'G-C4', [[W, edit(
    '(local.set $ss (f64.div (f64.add (local.get $u) (local.get $u)) (local.get $w)))',
    '(local.set $ss (f64.div (f64.add (local.get $u) (local.get $u)) (f64.sub (f64.const 1.0) (local.get $q))))')]]],
  ['P-C4b', 'cp_back reads the pending read in place of the log', 'G-C4', [[W, edit(
    '(call $cp_read (i32.load offset=0 (local.get $lg)) (f64.load offset=8 (local.get $lg)) (f64.mul (f64.load offset=16 (local.get $lg)) (f64.const -1.0)))',
    '(call $cp_read (i32.load offset=8 (global.get $HEADC)) (f64.load offset=40 (global.get $HEADC)) (f64.mul (f64.load offset=48 (global.get $HEADC)) (f64.const -1.0)))', 2)]]],
  ['P-C4c', 'cc <- 1 - 2^-53 when u = 0', 'G-C4', [[W, edit(
    '(local.set $cc (f64.div (f64.sub (f64.const 1.0) (local.get $q)) (local.get $w)))',
    '(local.set $cc (f64.div (f64.sub (f64.const 1.0) (local.get $q)) (local.get $w)))\n  (if (f64.eq (local.get $u) (f64.const 0.0)) (then (local.set $cc (f64.const 0x1.fffffffffffffp-1))))')]]],
  ['P-C5', "W summed from the thing's weights alone", 'G-C5', [[K, edit(
    '(local.set $w (f64.add (f64.add (local.get $w0) (local.get $w1)) (local.get $w2)))',
    '(local.set $w (f64.add (f64.add (f64.load offset=0 (global.get $OUT)) (f64.load offset=8 (global.get $OUT))) (f64.load offset=16 (global.get $OUT))))')]]],
  ['P-C6', "the copy's offset f64(v) / 3", 'G-C6', [[M, edit(
    '(local.set $o (f64.div (f64.mul (f64.const 2.0) (f64.convert_i32_s (local.get $v))) (f64.const 3.0)))',
    '(local.set $o (f64.div (f64.convert_i32_s (local.get $v)) (f64.const 3.0)))', 2)]]],
  ['P-C6b', 'the mirror block written only for the pending read copy', 'G-C6', [[M, edit(
    '(call $cp_boxes (local.get $v) (i32.const 1) (i32.const 3) (i32.const 4) (i32.const 3) (local.get $ext))',
    '(if (i32.eq (local.get $v) (i32.load offset=8 (global.get $HEADC))) (then (call $cp_boxes (local.get $v) (i32.const 1) (i32.const 3) (i32.const 4) (i32.const 3) (local.get $ext))))')]]],
  ['P-C7', 'a loop of 10^8 integer adds placed in cp_frame', 'G-C7', [[M, edit(
    '(local.set $room (i32.sub (i32.const 9) (i32.load offset=4 (global.get $HEADC))))',
    `(local.set $room (i32.const 0))
  (block $pl (loop $pa (br_if $pl (i32.ge_s (local.get $room) (i32.const 100000000))) (local.set $room (i32.add (local.get $room) (i32.const 1))) (br $pa)))
  (local.set $room (i32.sub (i32.const 9) (i32.load offset=4 (global.get $HEADC))))`)]]],
];

const build = (dir, out, mode) => {
  if (mode === 'parse') {
    const wat = join(work, `${dir.split('/').pop()}.wat`);
    const frags = fs.readdirSync(dir).filter((f) => f.endsWith('.wat')).sort();
    fs.writeFileSync(wat, '(module\n' + frags.map((f) => fs.readFileSync(join(dir, f), 'utf8')).join('\n') + '\n)\n');
    const r = spawnSync('wasm-tools', ['parse', wat, '-o', out], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`parse failed: ${r.stderr}`);
    return;
  }
  const r = spawnSync('bash', [join(here, 'build_copies.sh'), dir, out], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`build failed: ${r.stderr}`);
};
const gate = (wasm, ids) => {
  const r = spawnSync(process.execPath, [join(here, 'gate_copies.mjs'), wasm, '--only', ids.join(',')], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const lines = {};
  for (const l of r.stdout.split('\n')) { const m = l.match(/^(G-C\d) [^:]*: (GREEN|RED)\s+(.*)$/); if (m) lines[m[1]] = { v: m[2], n: m[3] }; }
  return { status: r.status, lines, out: r.stdout + r.stderr };
};

fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });
const src = join(here, 'src_copies');
const copySrc = (to) => { fs.mkdirSync(to, { recursive: true }); for (const f of fs.readdirSync(src)) fs.copyFileSync(join(src, f), join(to, f)); };

if (!only) {
  const ctlDir = join(work, 'control'), ctlWasm = join(work, 'control.wasm');
  copySrc(ctlDir); build(ctlDir, ctlWasm);
  const ctl = gate(ctlWasm, ['G-C0', 'G-C1', 'G-C2', 'G-C3', 'G-C4', 'G-C5', 'G-C6']);
  console.log(`control (unplanted): ${ctl.status === 0 ? 'G-C0 to G-C6 GREEN' : 'NOT GREEN'}`);
  if (ctl.status !== 0) { console.log(ctl.out); process.exit(1); }
}

let allCaught = true;
for (const [id, what, g, edits, mode] of plants) {
  if (only && !only.includes(id)) continue;
  const dir = join(work, id), wasm = join(work, `${id}.wasm`);
  copySrc(dir);
  for (const [file, fn] of edits) {
    const s = fs.readFileSync(join(dir, file), 'utf8');
    const t = fn(s);
    if (typeof t === 'number') throw new Error(`${id}: anchor in ${file} matched ${t} times`);
    fs.writeFileSync(join(dir, file), t);
  }
  build(dir, wasm, mode);
  const res = gate(wasm, [g]);
  const l = res.lines[g];
  const caught = l && l.v === 'RED';
  if (!caught) allCaught = false;
  console.log(`${id} (${what}) -> ${g}: ${caught ? 'RED, caught' : 'NOT CAUGHT'}  ${l ? l.n : '(no line) ' + res.out.slice(0, 300)}`);
  fs.rmSync(dir, { recursive: true, force: true });
}
console.log(allCaught ? 'COPIES plants: every named gate turned RED' : 'COPIES plants: a plant was NOT caught');
process.exit(allCaught ? 0 : 1);
