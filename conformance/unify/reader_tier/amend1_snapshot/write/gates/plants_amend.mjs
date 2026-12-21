// plants_reader_proto.mjs: the plants of the reader tier on the scratch prototype.
// Each edit is an exact-string replacement (whitespace-tolerant) that must match exactly once in its
// fragment. The unplanted copy is built and run first and every check must be GREEN (the control).
// Then each planted copy is built and its named check must be RED.
import fs from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const FAM = '/tmp/claude-0/s/139123152730/scratchpad/work/amend1/write/fam_a';
const work = '/tmp/claude-0/s/139123152730/scratchpad/work/amend1/write/gates/build/plants';
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ws = (str) => new RegExp(str.trim().split(/\s+/).map(esc).join('\\s+'), 'g');
const edit = (anchor, repl) => (s) => { const k = (s.match(ws(anchor)) || []).length; if (k !== 1) return k; return s.replace(ws(anchor), () => repl); };

const A = '60_reader_simd.wat', M = '70_reader_marks_simd.wat';
const plants = [
  ['P-RD0', 'a bulk-memory instruction in rd_init', 'G-RD0', A,
    '(call $zero16 (global.get $RDH) (i32.const 256))',
    '(memory.fill (global.get $RDH) (i32.const 0) (i32.const 256))'],
  ['P-RD1', "the family's field pointer given back wrong", 'G-RD1', A,
    '(global.set $SRC (global.get $rd_keep_src))',
    '(global.set $SRC (global.get $rd_keep_dst))'],
  ['P-RD2', 'the schedule one sub-step late (the old places, in the tier)', 'G-RD2', A,
    '(if (call $fd_hit (local.get $h)) (then (call $fd_encounter (i32.const 0))))',
    '(if (call $fd_hit (i32.sub (local.get $h) (i32.const 1))) (then (call $fd_encounter (i32.const 0))))'],
  ['P-RD2c', "the family's old places (in the family's fragment)", 'G-RD2', 'F',
    '(i32.eq (global.get $SCHEDULE) (i32.const 1))) (i32.add (local.get $h) (i32.const 1)))',
    '(i32.eq (global.get $SCHEDULE) (i32.const 1))) (local.get $h))'],
  ['P-RD2b', 'the forward pulse in the backward hop', 'G-RD2', A,
    '(call $fd_encounter (i32.const 1))',
    '(call $fd_encounter (i32.const 0))'],
  ['P-RD3', 'the view divided by root 27 in place of multiplied by its reciprocal (a last-bit change)', 'G-RD3', A,
    '(f64x2.mul (local.get $sum) (f64x2.splat (global.get $INVROOT27)))',
    '(f64x2.div (local.get $sum) (f64x2.splat (f64.const 5.196152422706632)))'],
  ['P-RD4', 'a bare hop always of weight 1', 'G-RD4', A,
    '(call $shift (local.get $axis) (local.get $w) (local.get $inv))',
    '(call $shift (local.get $axis) (i32.const 1) (local.get $inv))'],
  ['P-RD5', "the coarse reader begins at its second frame", 'G-RD5', A,
    '(i32.store offset=4 (local.get $t) (i32.const 0))',
    '(i32.store offset=4 (local.get $t) (i32.const 5))'],
  ['P-RD6', "a higher tier's fine norm taken from what the tier below kept", 'G-RD6', A,
    '(else (f64.load offset=96 (i32.add (local.get $p) (i32.shl (local.get $c) (i32.const 3)))))',
    '(else (call $sqnorm (local.get $v)))'],
  ['P-RD6b', 'the twist turned the wrong way on a child past the x edge', 'G-RD6', A,
    '(call $cmul (local.get $v) (v128.load (global.get $TW)))',
    '(call $cmul (local.get $v) (call $conj (v128.load (global.get $TW))))'],
  ['P-RD7', 'the kick about z turns up and down the same way', 'G-RD7', A,
    '(call $cmul (local.get $d) (call $conj (local.get $rot)))',
    '(call $cmul (local.get $d) (local.get $rot))'],
  ['P-RD7b', 'the mode read with the phase unconjugated in the density', 'G-RD7', A,
    '(f64.sub (local.get $r1) (f64.mul (local.get $rho) (f64x2.extract_lane 1 (local.get $ph))))',
    '(f64.add (local.get $r1) (f64.mul (local.get $rho) (f64x2.extract_lane 1 (local.get $ph))))'],
  ['P-RD8', 'the lightest ranked first', 'G-RD8', M,
    '(f64.lt (local.get $wa) (local.get $wb))',
    '(f64.gt (local.get $wa) (local.get $wb))'],
  ['P-RD8b', "the kind left to the family's style table", 'G-RD8', M,
    '(call $put52 (i32.const 7)',
    '(call $put52 (i32.load offset=12 (global.get $STYLE))'],
  ['P-RD9', "the defect written over the beat count", 'G-RD9', A,
    '(f64.store offset=32 (global.get $RDH) (local.get $d0))',
    '(f64.store offset=8 (global.get $RDH) (local.get $d0))'],
  ['P-RD10', 'the backward clock wraps to hop 13', 'G-RD10', A,
    '(local.set $h (i32.const 14))',
    '(local.set $h (i32.const 13))'],
  ['P-RD11', 'a side of 56 accepted', 'G-RD11', A,
    '(i32.gt_u (local.get $side) (i32.const 54))',
    '(i32.gt_u (local.get $side) (i32.const 56))'],
  ['P-RD8c', 'the count of lit sites stops at the cap', 'G-RD8', M,
    '(local.set $lit (i32.add (local.get $lit) (i32.const 1)))',
    '(local.set $lit (local.get $n))'],
  ['P-RD11b', 'the hop table answers for a sixteenth hop', 'G-RD11', A,
    '(if (i32.gt_u (local.get $p) (i32.const 14))',
    '(if (i32.gt_u (local.get $p) (i32.const 15))'],
  ['P-RD13', "the read's axis with y unconjugated on the upper row (not Hermitian)", 'G-RD13', A,
    '(local.set $up (call $complex (local.get $ax) (f64.neg (local.get $ay))))',
    '(local.set $up (call $complex (local.get $ax) (local.get $ay)))'],
  ['P-RD8d', 'the marks call closes the buffer at the count of lit sites', 'G-RD8', M,
    '(i32.store offset=16 (global.get $RDH) (local.get $lit))',
    '(i32.store offset=16 (global.get $RDH) (local.get $lit)) (i32.store (i32.const 20) (local.get $lit))'],
  ['P-RD8e', 'the lighter sphere taken one mark early', 'G-RD8', M,
    '(i32.gt_u (local.get $n) (i32.const 512))',
    '(i32.ge_u (local.get $n) (i32.const 512))'],
];

const build = (dir, out, fam = FAM) => spawnSync('bash', [join(W, 'build_reader_simd.sh'), fam, dir, out], { encoding: 'utf8', env: { ...process.env, READER_BUILD_DIR: join(work, 'joined') } });
const gate = (wasm, only) => {
  const a = ['/tmp/claude-0/s/139123152730/scratchpad/work/amend1/write/gates/t_reader_amend.mjs', wasm]; if (only) a.push(`--only=${only}`);
  const r = spawnSync(process.execPath, a, { encoding: 'utf8', maxBuffer: 1 << 26 });
  const lines = {};
  for (const l of r.stdout.split('\n')) { const m = l.match(/^(G-RD\d+) .*?: (GREEN|RED) (.*)$/); if (m) lines[m[1]] = { v: m[2], n: m[3] }; }
  return { status: r.status, lines, out: r.stdout + r.stderr };
};

fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });
const src = join(W, 'src_reader_simd');
const copySrc = (to) => { fs.mkdirSync(to, { recursive: true }); for (const f of fs.readdirSync(src)) fs.copyFileSync(join(src, f), join(to, f)); };

const ctlDir = join(work, 'control'), ctlWasm = join(work, 'control.wasm');
copySrc(ctlDir); const cb = build(ctlDir, ctlWasm);
if (cb.status !== 0) { console.log('control build failed', cb.stderr); process.exit(1); }
const ctl = gate(ctlWasm, 'G-RD1,G-RD2,G-RD3,G-RD4,G-RD5,G-RD6,G-RD7,G-RD8,G-RD9,G-RD10,G-RD11,G-RD13');
console.log(ctl.out.trim());
console.log(`control (unplanted): ${ctl.status === 0 ? 'every check GREEN' : 'NOT GREEN'}`);
if (ctl.status !== 0) { console.log(ctl.out); process.exit(1); }

let all = true;
for (const [id, what, g, frag, anchor, repl] of plants) {
  const dir = join(work, id), wasm = join(work, `${id}.wasm`);
  copySrc(dir);
  let famDir = FAM;
  if (frag === 'F') { famDir = join(dir, 'fam'); fs.mkdirSync(famDir, { recursive: true }); for (const f of fs.readdirSync(FAM)) fs.copyFileSync(join(FAM, f), join(famDir, f)); }
  const p = frag === 'F' ? join(famDir, '20_encounter_simd.wat') : join(dir, frag), s = fs.readFileSync(p, 'utf8'), t = edit(anchor, repl)(s);
  if (typeof t === 'number') { console.log(`${id}: the anchor matches ${t} times, not once`); all = false; continue; }
  fs.writeFileSync(p, t);
  const b = build(dir, wasm, famDir);
  if (b.status !== 0) {
    const caught = g === 'G-RD0';
    console.log(`${id} (${what}) -> ${g}: ${caught ? 'CAUGHT' : 'BUILD FAILED'} build exit ${b.status}: ${(b.stderr || b.stdout).trim().split('\n').slice(-1)[0].slice(0, 160)}`);
    if (!caught) all = false; continue;
  }
  const r = gate(wasm, g), line = r.lines[g];
  const caught = line && line.v === 'RED';
  console.log(`${id} (${what}) -> ${g}: ${caught ? 'CAUGHT' : 'MISSED'} [${fs.existsSync(wasm) ? (await import('node:crypto')).createHash('sha256').update(fs.readFileSync(wasm)).digest('hex').slice(0, 16) : '-'}] ${line ? line.n.slice(0, 200) : r.out.trim().split('\n').slice(-2).join(' | ').slice(0, 300)}`);
  if (!caught) all = false;
}
console.log(all ? 'every plant caught' : 'A PLANT WAS MISSED');
process.exit(all ? 0 : 1);
