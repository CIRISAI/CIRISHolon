// SPEC_S1X amendment 2 (lane R) section 8: the kernel's plants. Each is an edit to a copy of src/, the kernel is rebuilt, and the named
// gate is run on it; it must exit non-zero ("caught"). The unplanted copy is built and gated first and must be green (the control).
// usage: node plantsr.mjs <XR-P..>[,<XR-P..>] [planted pins for XR-P10k]     (writes build/plantr_<name>/ and build/plantr_<name>.wasm)
import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const R = 'd1_blockx.wat', MEM = '00_memory.wat', TL1 = 'b1_table_l1.wat';
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ws = (str) => new RegExp(str.trim().split(/\s+/).map(esc).join('\\s+'), 'g');
const edit = (anchor, repl) => (s) => { const k = (s.match(ws(anchor)) || []).length; if (k !== 1) return k; return s.replace(ws(anchor), () => repl); };

// [what, gate, scripts, edits]; gate: 'gater' (XR1 on the named scripts), 'gater-pins' (XR1 against a planted referee's pins), 'gatex' (XR4's regime)
const plants = {
  'XR-P1': ['walk with B_j in place of B_j^dag', 'gater', 'read', [[R, edit(
    `(f64.load offset=0 (local.get $bj)) (f64.neg (f64.load offset=8 (local.get $bj)))
        (f64.load offset=32 (local.get $bj)) (f64.neg (f64.load offset=40 (local.get $bj)))
        (f64.load offset=16 (local.get $bj)) (f64.neg (f64.load offset=24 (local.get $bj)))
        (f64.load offset=48 (local.get $bj)) (f64.neg (f64.load offset=56 (local.get $bj))))`,
    `(f64.load offset=0 (local.get $bj)) (f64.load offset=8 (local.get $bj))
        (f64.load offset=16 (local.get $bj)) (f64.load offset=24 (local.get $bj))
        (f64.load offset=32 (local.get $bj)) (f64.load offset=40 (local.get $bj))
        (f64.load offset=48 (local.get $bj)) (f64.load offset=56 (local.get $bj)))`)]]],
  'XR-P2': ['phi with + i q sigma', 'gater', 'read', [[R, edit(
    '(local.set $x (f64.neg (f64.div', '(local.set $x (f64.abs (f64.div')]]],
  'XR-P3': ['the phase reduced mod L in place of 2L', 'gater', 'trig', [[R, edit(
    '(local.set $r (i32.rem_s (i32.mul (local.get $m) (local.get $sigma2)) (local.get $two_l)))\n    (if (i32.lt_s (local.get $r) (i32.const 0)) (then (local.set $r (i32.add (local.get $r) (local.get $two_l)))))',
    '(local.set $r (i32.rem_s (i32.mul (local.get $m) (local.get $sigma2)) (local.get $l)))\n    (if (i32.lt_s (local.get $r) (i32.const 0)) (then (local.set $r (i32.add (local.get $r) (local.get $l)))))')]]],
  'XR-P4': ["read's c = 1 - sqrt(1 - 2p) taken as sqrt(2p)", 'gater', 'read', [[R, edit(
    '(local.set $c (f64.sub (f64.const 1.0) (f64.sqrt (f64.sub (f64.const 1.0) (local.get $tp)))))\n  (local.set $p (i32.add (local.get $s) (i32.const 0x90000)))\n  (local.set $k0',
    '(local.set $c (f64.sqrt (local.get $tp)))\n  (local.set $p (i32.add (local.get $s) (i32.const 0x90000)))\n  (local.set $k0')]]],
  'XR-P5': ['branch 1 without s_n', 'gater', 'read', [[R, edit(
    '(call $sx_cmul (f64.load (local.get $p)) (f64.load offset=8 (local.get $p)) (local.get $s0r) (local.get $s0i))',
    '(call $sx_cmul (f64.load (local.get $p)) (f64.load offset=8 (local.get $p)) (local.get $a0r) (local.get $a0i))'), ],
    [R, edit('(call $sx_cmul (f64.load (local.get $p)) (f64.load offset=8 (local.get $p)) (local.get $s1r) (local.get $s1i))',
    '(call $sx_cmul (f64.load (local.get $p)) (f64.load offset=8 (local.get $p)) (local.get $a1r) (local.get $a1i))')]]],
  'XR-P6': ["read_deriv's 0.5 dropped", 'gater', 'read', [[R, edit(
    '(f64.mul (f64.load (i32.add (local.get $t1) (i32.shl (local.get $i) (i32.const 3)))) (f64.const 0.5))',
    '(f64.load (i32.add (local.get $t1) (i32.shl (local.get $i) (i32.const 3))))')],
    [R, edit('(local.set $hw (f64.mul (f64.const 0.5) (local.get $w)))', '(local.set $hw (local.get $w))')]]],
  'XR-P7': ['B_q at k - q (1,1,1)', 'gater', 'block', [[R, edit(
    '(call $r_beat (local.get $s) (f64.add (local.get $k0) (local.get $q)) (f64.add (local.get $k1) (local.get $q)) (f64.add (local.get $k2) (local.get $q)))',
    '(call $r_beat (local.get $s) (f64.sub (local.get $k0) (local.get $q)) (f64.sub (local.get $k1) (local.get $q)) (f64.sub (local.get $k2) (local.get $q)))')]]],
  'XR-P10k': ["l1_sincos's C1 moved 1e-12 relative in the fragment (the kernel half; XR1 against the planted referee's pins)", 'gater-pins', 'trig,block,read', [[TL1,
    (s) => { const r = /\(global \$L1_C1 f64 \(f64\.const 0x1\.555555555554cp-5\)\)/g; const k = (s.match(r) || []).length; if (k !== 1) return k;
      return s.replace(r, '(global $L1_C1 f64 (f64.const C1PLANT))'); }]]],
  'XR-P12a': ['an import', 'gatex', '', [[MEM, edit('(memory (export "memory") 1785 1785)', '(import "Math" "sin" (func $plant_sin (param f64) (result f64)))\n(memory (export "memory") 1785 1785)')]]],
  'XR-P12b': ['a memory.grow in a dead function', 'gatex', '', [[R, edit('(func $r_refuse (param $s i32) (result i32)', '(func $plant_grow (result i32) (memory.grow (i32.const 1)))\n(func $r_refuse (param $s i32) (result i32)')]]],
  'XR-P19': ['sxr_fid_out reading RHO in place of OUT', 'gater', 'read', [[R, edit(
    '(call $r_fid (local.get $s) (i32.add (local.get $s) (i32.const 0x50000))))', '(call $r_fid (local.get $s) (i32.add (local.get $s) (i32.const 0x10000))))')]]],
};

function build(name, edits, extra) {
  const dir = join(here, 'build', 'plantr_' + name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src'))) fs.copyFileSync(join(here, 'src', f), join(dir, f));
  for (const [file, fn] of edits) {
    const p = join(dir, file); const s = fs.readFileSync(p, 'utf8'); let r = fn(s);
    if (typeof r === 'number') throw new Error(`${name}: the edit of ${file} matched ${r} times, want 1`);
    if (extra) r = extra(r);
    fs.writeFileSync(p, r);
  }
  const out = join(here, 'build', 'plantr_' + name + '.wasm');
  const b = spawnSync('bash', [join(here, 'build.sh'), dir, out], { encoding: 'utf8' });
  if (b.status !== 0) return { out: null, log: b.stderr + b.stdout };
  return { out };
}
const which = (process.argv[2] || Object.keys(plants).join(',')).split(',');
const pinsArg = process.argv[3];
const ctl = build('control', []);
const c = spawnSync('node', [join(here, 'gater.mjs'), ctl.out], { encoding: 'utf8', timeout: 1800000 });
console.log(`control: ${c.status === 0 ? 'GREEN' : 'RED'} (${(c.stdout || '').trim().split('\n').pop()})`);
if (c.status !== 0) process.exit(2);
let missed = 0;
for (const name of which) {
  const [what, gate, scripts, edits] = plants[name];
  let extra = null;
  if (name === 'XR-P10k') {
    const b = new DataView(new ArrayBuffer(8)); b.setBigUint64(0, 0x3fa555555555554cn, true); const c1 = b.getFloat64(0, true) * (1 + 1e-12);
    b.setFloat64(0, c1, true); const bits = b.getBigUint64(0, true);
    const m = (bits & 0xfffffffffffffn).toString(16).padStart(13, '0'); const e = Number((bits >> 52n) & 0x7ffn) - 1023;
    extra = (s) => s.replace('C1PLANT', `0x1.${m}p${e}`);
  }
  const r = build(name, edits, extra);
  if (!r.out) { console.log(`PLANT ${name} (${what}): CAUGHT at build (${r.log.trim().split('\n').pop()})`); continue; }
  let args;
  if (gate === 'gatex') args = [join(here, 'gatex.mjs'), r.out];
  else if (gate === 'gater-pins') args = [join(here, 'gater.mjs'), r.out, pinsArg, '--scripts', scripts];
  else args = [join(here, 'gater.mjs'), r.out, join(here, 'pinsr.json'), '--scripts', scripts];
  const g = spawnSync('node', args, { encoding: 'utf8', timeout: 1800000 });
  const lines = (g.stdout || '').trim().split('\n');
  const redLines = lines.filter((l) => /DIFFERS|TRAP|RED|\(first|FAIL/.test(l)).slice(0, 2).join(' | ').slice(0, 260);
  const caught = g.status !== 0;
  if (gate === 'gater-pins') console.log(`PLANT ${name} (${what}): XR1 against the planted referee's pins ${caught ? 'RED (' + redLines + ')' : 'GREEN (fragment and referee alike, as the table says; XR2 (b) is the gate)'}`);
  else { console.log(`PLANT ${name} (${what}): ${caught ? 'CAUGHT' : 'MISSED'} -- ${redLines || (g.stderr || '').trim().split('\n').slice(-1)[0]}`); if (!caught) missed++; }
}
console.log(`plants: ${missed} missed`);
process.exit(missed ? 1 : 0);
