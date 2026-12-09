// SPEC_S1X section 7: the kernel's plants. Each is an edit to a copy of src/, the kernel is rebuilt, and the named gate script is run on
// it; it must exit non-zero ("caught"). The unplanted copy is built and gated first and must be green (the control).
// usage: node plantsx.mjs <XP..>[,<XP..>]     (writes build/plantx_<name>/ and build/plantx_<name>.wasm)
import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const MX = 'd0_modex.wat', MEM = '00_memory.wat', TL1 = 'b1_table_l1.wat';
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ws = (str) => new RegExp(str.trim().split(/\s+/).map(esc).join('\\s+'), 'g');
// edit(anchor, replacement): exactly one match (whitespace-tolerant), else the count is returned and the run stops
const edit = (anchor, repl) => (s) => { const k = (s.match(ws(anchor)) || []).length; if (k !== 1) return k; return s.replace(ws(anchor), () => repl); };

const plants = {
  XP9: ['the frame formed mul(mul(mul(mul(a, b), c), b), a) (the shared $sx_frame that driven\'s frame_d calls)', 'gatex', [[MX,
    edit(`;; mul(b, a)
  (call $sx_mul (local.get $b0) (local.get $b1) (local.get $b2) (local.get $b3)
                (local.get $a0) (local.get $a1) (local.get $a2) (local.get $a3))`,
    `;; mul(a, b)
  (call $sx_mul (local.get $a0) (local.get $a1) (local.get $a2) (local.get $a3)
                (local.get $b0) (local.get $b1) (local.get $b2) (local.get $b3))`)]]],
  XP10: ['omega_of formed as sx_acos(w)', 'gatex', [[MX,
    edit(`(func $sx_omega_of (param $q0 f64) (param $q1 f64) (param $q2 f64) (param $q3 f64) (result f64)
  (call $sx_atan2p`, `(func $sx_omega_of (param $q0 f64) (param $q1 f64) (param $q2 f64) (param $q3 f64) (result f64)
  (return (call $sx_acos (local.get $q0)))
  (call $sx_atan2p`)]]],
  XP11: ['driven scaling only the half-angle sub-steps (DRIFT-1\'s fault 1)', 'gatex', [[MX,
    edit(`(f64.mul (select (local.get $f) (f64.const 1.0) (i32.eq (local.get $o2) (local.get $a)))`, `(f64.mul (f64.const 1.0)`)]]],
  XP12: ['run reading p_minus against band + (fault 21\'s twin)', 'gatex', [[MX,
    edit(';; PLANT-XP12-SITE', ';; PLANT-XP12-SITE\n  (local.set $um0r (local.get $up0r)) (local.set $um0i (local.get $up0i)) (local.set $um1r (local.get $up1r)) (local.set $um1i (local.get $up1i))')]]],
  XP13: ['jets with f3 = -(1 + u0 u0) / s^5', 'gatex', [[MX,
    edit(';; f3 = -(1 + 2 u0 u0) / s^5\n  (local.set $f3 (f64.div (f64.neg (f64.add (f64.const 1.0) (f64.mul (f64.mul (f64.const 2.0) (local.get $u0)) (local.get $u0))))',
         ';; f3 = -(1 + 2 u0 u0) / s^5\n  (local.set $f3 (f64.div (f64.neg (f64.add (f64.const 1.0) (f64.mul (local.get $u0) (local.get $u0))))')]]],
  XP14: ['the record refused at |x| >= 64 let through to l1_sincos', 'gatex', [[MX,
    edit(`(if (i32.eqz (f64.lt (f64.abs (local.get $x)) (f64.const 64.0)))
    (then (return (f64.const 0.0) (f64.const 0.0) (i32.const 1))))`, '')]]],
  XP17k: ['L1\'s C1 moved by 1e-12 relative in the fragment (the kernel half of XP17; XG1 against the planted referee\'s pins)', 'gatex-pins', [[TL1,
    (s) => { const r = /\(global \$L1_C1 f64 \(f64\.const 0x1\.555555555554cp-5\)\)/g; const k = (s.match(r) || []).length; if (k !== 1) return k;
      return s.replace(r, '(global $L1_C1 f64 (f64.const C1PLANT))'); }]]],
  P75: ['amendment 2 plant 75: shift returning eps (the kernel)', 'gatex', [[MX,
    edit('(f64.sub (f64.div (local.get $we) (local.get $w0)) (f64.const 1.0))', '(local.get $eps)')]]],
  XP20a: ['an import', 'gatex', [[MEM, edit('(memory (export "memory") 1784 1784)', '(import "Math" "sin" (func $plant_sin (param f64) (result f64)))\n(memory (export "memory") 1784 1784)')]]],
  XP20b: ['a memory.grow in a dead function', 'gatex', [[MX, edit('(func $sx_refusals (export "sx_refusals") (result i32)', '(func $plant_grow (result i32) (memory.grow (i32.const 1)))\n(func $sx_refusals (export "sx_refusals") (result i32)')]]],
};

function build(name, edits, extra) {
  const dir = join(here, 'build', 'plantx_' + name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(here, 'src'))) fs.copyFileSync(join(here, 'src', f), join(dir, f));
  for (const [file, fn] of edits) {
    const p = join(dir, file); const s = fs.readFileSync(p, 'utf8'); let r = fn(s);
    if (typeof r === 'number') throw new Error(`${name}: the edit of ${file} matched ${r} times, want 1`);
    if (extra) r = extra(r);
    fs.writeFileSync(p, r);
  }
  const out = join(here, 'build', 'plantx_' + name + '.wasm');
  const b = spawnSync('bash', [join(here, 'build.sh'), dir, out], { encoding: 'utf8' });
  if (b.status !== 0) return { out: null, log: b.stderr + b.stdout };
  return { out };
}
const which = (process.argv[2] || Object.keys(plants).join(',')).split(',');
const pinsArg = process.argv[3]; // pins file for gatex-pins plants
const ctl = build('control', []);
const c = spawnSync('node', [join(here, 'gatex.mjs'), ctl.out], { encoding: 'utf8' });
console.log(`control: ${c.status === 0 ? 'GREEN' : 'RED'} (${c.stdout.trim().split('\n').pop()})`);
if (c.status !== 0) process.exit(2);
let missed = 0;
for (const name of which) {
  const [what, gate, edits] = plants[name];
  let extra = null;
  if (name === 'XP17k') {
    // C1 * (1 + 1e-12), the same f64 the referee's plant forms
    const b = new DataView(new ArrayBuffer(8)); b.setBigUint64(0, 0x3fa555555555554cn, true); const c1 = b.getFloat64(0, true) * (1 + 1e-12);
    b.setFloat64(0, c1, true); const bits = b.getBigUint64(0, true);
    const m = (bits & 0xfffffffffffffn).toString(16).padStart(13, '0'); const e = Number((bits >> 52n) & 0x7ffn) - 1023;
    extra = (s) => s.replace('C1PLANT', `0x1.${m}p${e}`);
  }
  const r = build(name, edits, extra);
  if (!r.out) { console.log(`PLANT ${name} (${what}): CAUGHT at build (${r.log.trim().split('\n').pop()})`); continue; }
  const args = [join(here, 'gatex.mjs'), r.out]; if (gate === 'gatex-pins') args.push(pinsArg);
  const g = spawnSync('node', args, { encoding: 'utf8', timeout: 600000 });
  const last = (g.stdout || '').trim().split('\n');
  const redLines = last.filter((l) => /DIFFERS|TRAP|RED|[1-9]\d* differ|\(first/.test(l)).slice(0, 3).join(' | ');
  const caught = g.status !== 0;
  if (gate === 'gatex-pins') console.log(`PLANT ${name} (${what}): XG1 against the planted referee's pins ${caught ? 'RED' : 'GREEN (invisible to XG1, as the contract says)'}`);
  else { console.log(`PLANT ${name} (${what}): ${caught ? 'CAUGHT' : 'MISSED'} -- ${redLines || (g.stderr || '').trim().split('\n').slice(-1)[0]}`); if (!caught) missed++; }
}
console.log(`plants: ${missed} missed`);
process.exit(missed ? 1 : 0);
