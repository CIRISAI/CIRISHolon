// SPEC_S1X amendment 6 section 6: the kernel's plants. A fragment plant is an edit to a copy of src/, rebuilt and gated by gatea.mjs
// against the clean pins (pinsra.json) or by the regime check (XA5); a host plant is gatea.mjs's --plant on the clean kernel. Each
// must turn its gate red ("caught"). The unplanted copy is built and gated first (the control).
// usage: node gate_s1x/plantsa.mjs [<XA-P..>,...]     exit 0 if every plant is caught
import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const kdir = join(here, '..');
const A = 'd3_axisx.wat', R = 'd1_blockx.wat', K = 'd2_kreadx.wat', MEM = '00_memory.wat';
const one = (a, b) => (s) => { const k = s.split(a).length - 1; if (k !== 1) return k; return s.replace(a, () => b); };
const BASE = '(f64.const 0x1.279a74590331dp-1)'; // 1.0 / 3f64.sqrt(), bits 3fe279a74590331d
const snBase = `\n(func $r_sn_base (param $s i32) (result f64 f64 f64 f64 f64 f64 f64 f64)\n  ${BASE} (f64.const 0.0)\n  ${BASE} (f64.neg ${BASE})\n  ${BASE} ${BASE}\n  (f64.neg ${BASE}) (f64.const 0.0))\n`;
const sxsBase = (s) => { const a = s.indexOf('(func $r_sxs '), b = s.indexOf('\n;; m2_add', a); return '\n' + s.slice(a, b).replace('(func $r_sxs ', '(func $r_sxs_base ').split('(call $r_sn (local.get $s))').join('(call $r_sn_base (local.get $s))') + '\n'; };
const kvBase = (s) => { const a = s.indexOf('(func $k_v '), b = s.indexOf('\n(func (export "sxr_kread")', a); return '\n' + s.slice(a, b).replace('(func $k_v ', '(func $k_v_base ').replace(/\(f64\.load offset=(40|48|56) \(local\.get \$s\)\)/g, BASE) + '\n'; };
const plants = {
  'XA-P4': ['sxr_axis zeroes RHO', ['XA2', 'XA1'], [[A, one('  (i32.store offset=36 (local.get $s) (i32.const 0))\n  (i32.const 1))',
    '  (call $r_zero (i32.add (local.get $s) (i32.const 0x10000)) (i32.shl (i32.mul (i32.load offset=16 (local.get $s)) (i32.load offset=16 (local.get $s))) (i32.const 4)))\n  (i32.store offset=36 (local.get $s) (i32.const 0))\n  (i32.const 1))')]]],
  'XA-P5': ['sxr_axis does not clear out_ok', ['XA3'], [[A, one('  (i32.store offset=36 (local.get $s) (i32.const 0))\n  (i32.const 1))', '  (i32.const 1))')]]],
  'XA-P6k': ['sxr_axis stores n1 at 56 and n2 at 48', ['XA1'], [[A, one('  (f64.store offset=48 (local.get $s) (local.get $n1))\n  (f64.store offset=56 (local.get $s) (local.get $n2))',
    '  (f64.store offset=56 (local.get $s) (local.get $n1))\n  (f64.store offset=48 (local.get $s) (local.get $n2))')]]],
  'XA-P7a': ['an import', ['XA5'], [[MEM, one('(memory (export "memory") 1786 1786)', '(import "Math" "sin" (func $plant_sin (param f64) (result f64)))\n(memory (export "memory") 1786 1786)')]]],
  'XA-P7b': ['a memory.grow in a dead function', ['XA5'], [[A, one('(func $sxr_axis_s ', '(func $plant_grow (result i32) (memory.grow (i32.const 1)))\n(func $sxr_axis_s ')]]],
  'XA-P8': ['sxr_axis without the $r_fin test', ['XA3'], [[A, one('  (if (i32.eqz (i32.and (i32.and (call $r_fin (local.get $n0)) (call $r_fin (local.get $n1))) (call $r_fin (local.get $n2))))\n    (then (return (call $r_refuse (local.get $s)))))\n', '')]]],
  'XA-P9': ['sxr_axis stores the axis before its checks', ['XA3'], [[A, (s) => {
    const st = '  (f64.store offset=40 (local.get $s) (local.get $n0))\n  (f64.store offset=48 (local.get $s) (local.get $n1))\n  (f64.store offset=56 (local.get $s) (local.get $n2))\n';
    const t = one(st, '')(s); if (typeof t === 'number') return t;
    return one('(result i32)\n  (if (i32.eqz (i32.load offset=28', '(result i32)\n' + st + '  (if (i32.eqz (i32.load offset=28')(t); }]]],
  // sxr_deriv reads the axis in two places: channel A through sfull's entries ($r_sent, called only by $r_ps and $r_sp, which only
  // $r_deriv_a uses) and the other channels through $r_sxs at $r_deriv_g; the plant takes the base axis at both
  'XA-P10': ["sxr_deriv forms s_n from the base axis", ['XA6'], [[R, (s) => {
    let t = one('\n      (call $r_sxs (local.get $s) (local.get $b0)', '\n      (call $r_sxs_base (local.get $s) (local.get $b0)')(s);
    if (typeof t === 'number') return t;
    t = one('(then (return (f64.const 0.0) (f64.const 0.0))))\n  (call $r_sn (local.get $s))', '(then (return (f64.const 0.0) (f64.const 0.0))))\n  (call $r_sn_base (local.get $s))')(t);
    return typeof t === 'number' ? t : t + snBase + sxsBase(s); }]]],
  'XA-P11': ["sxr_branch forms s_n from the base axis", ['XA6'], [[R, (s) => {
    const t = one('(local.set $st (f64.sqrt (local.get $tp)))\n  (call $r_sn (local.get $s))', '(local.set $st (f64.sqrt (local.get $tp)))\n  (call $r_sn_base (local.get $s))')(s);
    return typeof t === 'number' ? t : t + snBase; }]]],
  'XA-P12': ["sxr_kread forms s_n from the base axis", ['XA6'], [[K, (s) => {
    const t = one('(call $k_v (local.get $s) (local.get $si) (local.get $t))', '(call $k_v_base (local.get $s) (local.get $si) (local.get $t))')(s);
    return typeof t === 'number' ? t : t + kvBase(s); }]]],
};
function build(name, edits) {
  const dir = join(kdir, 'build', 'planta_' + name);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(kdir, 'src'))) fs.copyFileSync(join(kdir, 'src', f), join(dir, f));
  for (const [file, fn] of edits) {
    const p = join(dir, file); const r = fn(fs.readFileSync(p, 'utf8'));
    if (typeof r === 'number') throw new Error(`${name}: the edit of ${file} matched ${r} times, want 1`);
    fs.writeFileSync(p, r);
  }
  const out = join(kdir, 'build', 'planta_' + name + '.wasm');
  const b = spawnSync('bash', [join(kdir, 'build.sh'), dir, out], { encoding: 'utf8' });
  return b.status === 0 ? { out, dir } : { out: null, log: (b.stderr + b.stdout).trim().split('\n').pop() };
}
function regime(wasm, dir) {
  const src = fs.readdirSync(dir).filter((f) => f.endsWith('.wat')).map((f) => fs.readFileSync(join(dir, f), 'utf8')).join('\n');
  const mod = new WebAssembly.Module(fs.readFileSync(wasm));
  const imp = WebAssembly.Module.imports(mod).length;
  const grow = src.split('\n').filter((l) => !/^\s*;;/.test(l) && l.includes('memory.grow')).length;
  let pages;
  try { const i = new WebAssembly.Instance(mod, {}); const a = i.exports.memory.buffer.byteLength / 65536; i.exports.sxr_axis(0, 0, 1); pages = `${a} ${i.exports.memory.buffer.byteLength / 65536}`; } catch (e) { pages = 'instantiation fails: ' + e.message.slice(0, 50); }
  return { ok: imp === 0 && grow === 0 && pages === '1786 1786', line: `imports ${imp}, memory.grow ${grow}, pages before/after ${pages}` };
}
const gate = (wasm, extra = []) => spawnSync('node', [join(here, 'gatea.mjs'), wasm, join(kdir, 'pinsra.json'), ...extra], { encoding: 'utf8', timeout: 3600000 });
const which = (process.argv[2] || ['XA-P1', 'XA-P2', 'XA-P3', ...Object.keys(plants)].join(',')).split(',');
const ctl = build('control', []);
const c = gate(ctl.out); const rc = regime(ctl.out, ctl.dir);
console.log(`control: gatea ${c.status === 0 ? 'GREEN' : 'RED'}; regime ${rc.ok ? 'GREEN' : 'RED'} (${rc.line})`);
if (c.status !== 0 || !rc.ok) process.exit(2);
let missed = 0;
const reds = (out) => { const r = (out.match(/^RED: (.*?)( \(plant.*)?$/m) || [, ''])[1]; return r.split('; ').filter(Boolean); };
for (const name of which) {
  let out, what, need;
  if (['XA-P1', 'XA-P2', 'XA-P3'].includes(name)) {
    what = { 'XA-P1': 'the host skips sxr_axis at beat 32', 'XA-P2': "the turn's sign reversed", 'XA-P3': 'the beat index off by one' }[name];
    need = ['XA1'];
    out = gate(join(kdir, 'kernel.wasm'), ['--plant', name]).stdout || '';
  } else {
    const [w, n, edits] = plants[name]; what = w; need = n;
    const r = build(name, edits);
    if (!r.out) { console.log(`PLANT ${name} (${what}): CAUGHT at build (${r.log})`); continue; }
    if (need[0] === 'XA5') { const g = regime(r.out, r.dir); console.log(`PLANT ${name} (${what}): XA5 ${g.ok ? 'GREEN -- MISSED' : 'RED -- CAUGHT'} (${g.line})`); if (g.ok) missed++; continue; }
    out = gate(r.out).stdout || '';
  }
  const rd = reds(out);
  const caught = need.every((g) => rd.includes(g));
  const lines = out.split('\n').filter((l) => need.some((g) => l.startsWith(g + ':'))).map((l) => l.slice(0, 190)).join(' | ');
  console.log(`PLANT ${name} (${what}): red ${rd.join(', ') || 'none'}; needs ${need.join(' and ')} -> ${caught ? 'CAUGHT' : 'MISSED'}; ${lines}`);
  if (!caught) missed++;
}
console.log(`plants: ${missed} missed`);
process.exit(missed ? 1 : 0);
