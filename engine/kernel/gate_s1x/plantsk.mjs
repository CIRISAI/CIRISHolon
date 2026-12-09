// SPEC_S1X amendment 5 section 7: the kernel's plants. A fragment plant is an edit to a copy of src/, rebuilt and gated by gatek.mjs
// (XK1, XK6) or by the regime check (XK5); it must turn its gate red ("caught"). The unplanted copy is built and gated first (control).
// XK-P4 (the host's weights of h/2) is read with the unplanted kernel against pins written by a planted pin writer (its path given).
// usage: node gate_s1x/plantsk.mjs [<XK-P..>,...] [--p4-pins <pinsrk.json of the planted writer>]   exit 0 if every plant is caught
import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const kdir = join(here, '..');
const K = 'd2_kreadx.wat', MEM = '00_memory.wat';
const one = (a, b) => (s) => { const k = s.split(a).length - 1; if (k !== 1) return k; return s.replace(a, () => b); };
const kmul = (s) => s.slice(s.indexOf('(func $k_mul '), s.indexOf(';; the checks of section 1'));
const rev = (s) => {
  let r = kmul(s).replace('(func $k_mul ', '(func $k_mul_rev ');
  r = r.replace('    (local.set $k (i32.const 0))\n    (loop $lk', '    (local.set $k (i32.sub (local.get $n) (i32.const 1)))\n    (loop $lk');
  r = r.replace('      (local.set $k (i32.add (local.get $k) (i32.const 1)))\n      (br_if $lk (i32.lt_s (local.get $k) (local.get $n))))', '      (local.set $k (i32.sub (local.get $k) (i32.const 1)))\n      (br_if $lk (i32.ge_s (local.get $k) (i32.const 0))))');
  return r;
};
const plants = {
  'XK-P1': ["K0's weight taken as +c0", ['XK1', 'XK6'], [[K, one('(local.set $mc0 (f64.neg (local.get $c0)))', '(local.set $mc0 (local.get $c0))')]]],
  'XK-P2': ['dag read on the fly without the conjugate', ['XK1'], [[K, one('(local.set $yr (f64.load (local.get $q))) (local.set $yi (f64.neg (f64.load offset=8 (local.get $q)))))',
    '(local.set $yr (f64.load (local.get $q))) (local.set $yi (f64.load offset=8 (local.get $q))))')]]],
  'XK-P3': ["K0.mul(RHO)'s k summed in falling order", ['XK1'], [[K, (s) => {
    const t = one('(call $k_mul (local.get $s) (local.get $lp) (local.get $k0) (i32.add (local.get $s) (i32.const 0x10000)) (i32.const 0))',
      '(call $k_mul_rev (local.get $s) (local.get $lp) (local.get $k0) (i32.add (local.get $s) (i32.const 0x10000)) (i32.const 0))')(s);
    return typeof t === 'number' ? t : t + '\n' + rev(s); }]]],
  'XK-P7a': ['an import', ['XK5'], [[MEM, one('(memory (export "memory") 1206 1206)', '(import "Math" "sin" (func $plant_sin (param f64) (result f64)))\n(memory (export "memory") 1206 1206)')]]],
  'XK-P7b': ['a memory.grow in a dead function', ['XK5'], [[K, one('(func $k_at ', '(func $plant_grow (result i32) (memory.grow (i32.const 1)))\n(func $k_at ')]]],
  'XK-P8': ['Y written over RHO before Z is formed', ['XK1'], [[K, one('(local.set $y (local.get $t2))', '(local.set $y (i32.add (local.get $s) (i32.const 0x10000)))')]]],
};
function build(name, edits) {
  const dir = join(kdir, 'build', 'plantk_' + name);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(kdir, 'src'))) fs.copyFileSync(join(kdir, 'src', f), join(dir, f));
  for (const [file, fn] of edits) {
    const p = join(dir, file); const r = fn(fs.readFileSync(p, 'utf8'));
    if (typeof r === 'number') throw new Error(`${name}: the edit of ${file} matched ${r} times, want 1`);
    fs.writeFileSync(p, r);
  }
  const out = join(kdir, 'build', 'plantk_' + name + '.wasm');
  const b = spawnSync('bash', [join(kdir, 'build.sh'), dir, out], { encoding: 'utf8' });
  return b.status === 0 ? { out, dir } : { out: null, log: (b.stderr + b.stdout).trim().split('\n').pop() };
}
function regime(wasm, dir) {
  const src = fs.readdirSync(dir).filter((f) => f.endsWith('.wat')).map((f) => fs.readFileSync(join(dir, f), 'utf8')).join('\n');
  const imp = WebAssembly.Module.imports(new WebAssembly.Module(fs.readFileSync(wasm))).length;
  const grow = src.split('\n').filter((l) => !/^\s*;;/.test(l) && l.includes('memory.grow')).length;
  let pages = 'not instantiated';
  try { const i = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(wasm)), {}); pages = i.exports.memory.buffer.byteLength / 65536; } catch (e) { pages = 'instantiation fails: ' + e.message.slice(0, 60); }
  const ok = imp === 0 && grow === 0 && pages === 1206;
  return { ok, line: `imports ${imp}, memory.grow ${grow}, pages ${pages}` };
}
const gate = (wasm, pins, only) => spawnSync('node', [join(here, 'gatek.mjs'), wasm, pins, ...(only ? ['--only', only] : [])], { encoding: 'utf8', timeout: 7200000 });
const args = process.argv.slice(2);
const which = (args[0] && !args[0].startsWith('--') ? args[0] : [...Object.keys(plants), 'XK-P4'].join(',')).split(',');
const p4pins = args.includes('--p4-pins') ? args[args.indexOf('--p4-pins') + 1] : null;
const pins = join(kdir, 'pinsrk.json');
const ctl = build('control', []);
const c = gate(ctl.out, pins); const rc = regime(ctl.out, ctl.dir);
console.log(`control: gatek ${c.status === 0 ? 'GREEN' : 'RED'}; regime ${rc.ok ? 'GREEN' : 'RED'} (${rc.line})`);
if (c.status !== 0 || !rc.ok) process.exit(2);
let missed = 0;
for (const name of which) {
  if (name === 'XK-P4') {
    if (!p4pins) { console.log('PLANT XK-P4: no planted pins given'); missed++; continue; }
    const g = gate(join(kdir, 'kernel.wasm'), p4pins, 'xk1');
    const l = (g.stdout || '').split('\n').filter((x) => /XK1 kread|RED/.test(x)).join(' | ').slice(0, 260);
    console.log(`PLANT XK-P4 (the host's weights of h/2; the unplanted kernel against the planted writer's pins): ${g.status !== 0 ? 'CAUGHT' : 'MISSED'} -- ${l}`);
    if (g.status === 0) missed++;
    continue;
  }
  const [what, gates, edits] = plants[name];
  const r = build(name, edits);
  if (!r.out) { console.log(`PLANT ${name} (${what}): CAUGHT at build (${r.log})`); continue; }
  if (gates[0] === 'XK5') {
    const g = regime(r.out, r.dir);
    console.log(`PLANT ${name} (${what}): XK5 ${g.ok ? 'GREEN -- MISSED' : 'RED -- CAUGHT'} (${g.line})`);
    if (g.ok) missed++;
    continue;
  }
  const g = gate(r.out, pins);
  const out = (g.stdout || '').split('\n');
  const red1 = out.some((l) => /^XK1 (kread|beside|krefuse):/.test(l) && /first:/.test(l));
  const xk6 = out.find((l) => l.startsWith('XK6:')) || '';
  const red6 = !/; 0 over$/.test(xk6);
  const need = gates.map((x) => [x, x === 'XK1' ? red1 : red6]);
  const caught = need.every(([, v]) => v);
  console.log(`PLANT ${name} (${what}): ${need.map(([x, v]) => `${x} ${v ? 'red' : 'green'}`).join(', ')} -> ${caught ? 'CAUGHT' : 'MISSED'}; ${out.filter((l) => /first:|XK6:/.test(l)).map((l) => l.slice(0, 200)).join(' | ')}`);
  if (!caught) missed++;
}
console.log(`plants: ${missed} missed`);
process.exit(missed ? 1 : 0);
