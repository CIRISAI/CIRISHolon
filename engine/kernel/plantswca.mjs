// SPEC_WC amendment 1's kernel plants (SPEC_WC_AMEND1.md section 8): each a one-line change to a copy of src/, built, gated by
// gatewca.mjs against the unplanted pins; a plant is caught when every gate it names reads red. The referee's plants
// (WA-P1, P4, P5 on WA2) are plantswca_ref.rs's; WA-P9 runs through pinwc's planted rows, the kernel and gatewca_ref (WA4);
// WA-P8 (the lane) is plantswca_gpu.sh's.
// usage: node plantswca.mjs [WA-P1 WA-P2 ...]   (env CARGO_TARGET_DIR for WA-P9)
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const C0 = 'c0_words.wat';

function rep(src, file, oldS, newS, within) {
  const p = join(src, file);
  let s = readFileSync(p, 'utf8');
  let lo = 0, hi = s.length;
  if (within) { lo = s.indexOf(within); if (lo < 0) throw new Error('PLANT: function not found ' + within); hi = s.indexOf('\n(func', lo + 1); if (hi < 0) hi = s.length; }
  const i = s.slice(lo, hi).indexOf(oldS);
  if (i < 0) throw new Error(`PLANT EDIT FOUND NOTHING in ${file}: ${oldS.slice(0, 80)}`);
  s = s.slice(0, lo + i) + newS + s.slice(lo + i + oldS.length);
  writeFileSync(p, s);
}
const AXIS = '(func $wc_set_axis';

const PLANTS = [
  ['WA-P1', ['WA1'], (s) => {
    rep(s, C0, '(f64.store offset=64 (global.get $HEADWC) (local.get $n0))\n  (f64.store offset=72 (global.get $HEADWC) (local.get $n2))',
      '(f64.store offset=64 (global.get $HEADWC) (local.get $n2))\n  (f64.store offset=72 (global.get $HEADWC) (local.get $n0))', AXIS);
  }],
  ['WA-P2', ['WA1'], (s) => {
    rep(s, C0, `      (f64.store (i32.add (global.get $WCF0) (local.get $o)) (local.get $n0))
      (f64.store (i32.add (global.get $WCF1) (local.get $o)) (f64.const 0.0))
      (f64.store (i32.add (global.get $WCF2) (local.get $o)) (local.get $n2))
`, '', AXIS);
  }],
  ['WA-P3', ['WA1'], (s) => rep(s, C0, '(f64.const 0x1p-51))', '(f64.const inf))', AXIS)],
  ['WA-P4', ['WA1'], (s) => {
    rep(s, C0, '(local.set $n2 (f64.load offset=72 (global.get $HEADWC)))', '(local.set $n2 (global.get $WC_N2))', '(func $wc_dot');
  }],
  ['WA-P7', ['WA3'], (s) => {
    rep(s, C0, '  (f64.store offset=64 (global.get $HEADWC) (global.get $WC_N0))\n  (f64.store offset=72 (global.get $HEADWC) (global.get $WC_N2))\n', '', '(func (export "wc_init")');
  }],
  ['WA-P5', ['WA1'], (s) => rep(s, C0,
    '(i32.shl (i32.add (i32.mul (i32.load (i32.add (global.get $WCMETA) (i32.shl (local.get $i) (i32.const 3)))) (i32.const 15))\n                        (local.get $s)) (i32.const 3))',
    '(i32.shl (i32.add (i32.mul (local.get $s) (i32.load offset=96 (global.get $HEADWC)))\n                        (i32.load (i32.add (global.get $WCMETA) (i32.shl (local.get $i) (i32.const 3))))) (i32.const 3))', '(func $wc_g')],
  ['WA-P10', ['WA1'], (s) => rep(s, C0, '(i32.store (i32.add (global.get $WCMTAB) (i32.shl (local.get $i) (i32.const 2))) (local.get $m))',
    '(i32.store (i32.add (global.get $WCMETA) (i32.shl (local.get $i) (i32.const 3))) (local.get $m))', '(func (export "wc_mode")')],
  // WA-P9: NODES45's approach states with the q = 0.1 slot at 0.12, through pinwc's planted rows, the kernel and gatewca_ref
  ['WA-P9', ['WA4iv'], null],
  ['WA-P6', ['WA1'], (s) => rep(s, C0,
    '(local.set $ht (f64.mul (f64.load offset=88 (global.get $HEADWC)) (local.get $ht)))\n      (local.set $ht1 (f64.mul (f64.load offset=88 (global.get $HEADWC)) (local.get $ht1)))',
    '(local.set $dl (f64.mul (f64.load offset=88 (global.get $HEADWC)) (local.get $dl)))', '(func (export "wc_beat")')],
  ['WA-P11', ['WA1'], (s) => rep(s, C0, '\n      (local.set $ht1 (f64.mul (f64.load offset=88 (global.get $HEADWC)) (local.get $ht1)))', '', '(func (export "wc_beat")')],
  ['WA-P12', ['WA1'], (s) => {
    rep(s, C0, `      (f64.store (i32.add (global.get $WCB0) (local.get $o)) (local.get $n0))
      (f64.store (i32.add (global.get $WCB1) (local.get $o)) (f64.const 0.0))
      (f64.store (i32.add (global.get $WCB2) (local.get $o)) (local.get $n2))
`, '', AXIS);
  }],
  ['WA-P13', ['WA1'], (s) => {
    rep(s, C0, '  (i64.store offset=16 (global.get $HEADWC) (i64.const 0))\n  (i32.const 1))', '  (i32.const 1))', AXIS);
  }],
  ['WA-P14a', ['WA6'], (s) => rep(s, '00_memory.wat', '(memory (export "memory") 509 509)',
    '(import "env" "sin" (func $plant_sin (param f64) (result f64)))\n(memory (export "memory") 509 509)')],
  ['WA-P14b', ['WA6'], (s) => rep(s, C0, ';; c0_words.wat', '(func $plant_dead (drop (memory.grow (i32.const 1))))\n;; c0_words.wat')],
];

function plantP9() {
  const ex = join(process.env.CARGO_TARGET_DIR ?? '', 'release', 'examples');
  const dir = join(here, 'build', 'plantwca_WA-P9');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const rowsP = join(dir, 'rows.json'), pinsP = join(dir, 'pins.json'), dumpP = join(dir, 'dump.json');
  const a = spawnSync(join(ex, 'pinwc'), ['--stage', 'a1', '--plant', '9', '--rows-out', rowsP, '--out', pinsP], { encoding: 'utf8' });
  const g = spawnSync('node', [join(here, 'gatewca.mjs'), join(here, 'kernel_wc.wasm'), join(here, 'pinswca.json'), '--rows', rowsP, '--dump', dumpP, '--json', '--skip=WA3,WA7'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const r = spawnSync(join(ex, 'gatewca_ref'), ['--rows', rowsP, '--cols', dumpP, '--only', 'WA4'], { encoding: 'utf8' });
  const last = (r.stdout || '').trim().split('\n').pop();
  let js = {};
  try { js = JSON.parse(last); } catch { return { red: {}, note: 'gatewca_ref did not finish: ' + (r.stderr || r.stdout).slice(-300) }; }
  const red = Object.fromEntries(Object.entries(js).map(([k, v]) => [k, !v]));
  const gl = (g.stdout || '').trim().split('\n').pop();
  try { for (const [k, v] of Object.entries(JSON.parse(gl))) red[k] = !v; } catch { /* the kernel host's verdict is reported only */ }
  const detail = [(a.stderr || '').split('\n').find((l) => l.includes('plant 9')) ?? '', ...(r.stdout || '').split('\n').filter((l) => /^WA4(iv|rec)/.test(l))].join(' | ');
  return { red, note: '', detail };
}

const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
let caught = 0, total = 0;
const lines = [];
for (const [name, gates, edit] of PLANTS) {
  if (only.length && !only.includes(name)) continue;
  total++;
  const dir = join(here, 'build', 'plantwca_' + name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  cpSync(join(here, 'src_wc'), join(dir, 'src'), { recursive: true });
  let red = {}, note = "", detail = "";
  if (edit === null) { ({ red, note, detail } = plantP9()); }
  else try {
    edit(join(dir, "src"));
    execFileSync(join(here, 'build.sh'), [join(dir, 'src'), join(dir, 'kernel.wasm')], { stdio: 'pipe' });
    const skip = gates.includes('WA3') ? '--skip=WA7' : '--skip=WA3,WA7';
    const r = spawnSync('node', [join(here, 'gatewca.mjs'), join(dir, 'kernel.wasm'), join(here, 'pinswca.json'), '--json', skip], { encoding: 'utf8', maxBuffer: 1 << 28 });
    const out = r.stdout.trim().split('\n');
    let js = {};
    try { js = JSON.parse(out[out.length - 1]); } catch { note = 'gate did not finish: ' + (r.stderr || r.stdout).slice(-300).replace(/\n/g, ' '); }
    for (const [g, ok] of Object.entries(js)) red[g] = !ok;
    detail = out.filter((l) => /^WA\d: FAIL/.test(l)).map((l) => l.slice(0, 220)).join(' | ');
  } catch (e) { note = 'build or edit failed: ' + String(e.message).slice(0, 300); }
  const reds = Object.keys(red).filter((g) => red[g]);
  const ok = !note && gates.every((g) => red[g]);
  if (ok) caught++;
  lines.push(`${name}: named ${gates.join(',')}; ${ok ? 'RED (caught)' : 'NOT CAUGHT'}; red gates: ${reds.join(',') || 'none'}${note ? '; ' + note : ''}${detail ? '\n    ' + detail : ''}`);
}
for (const l of lines) console.log(l);
console.log(`WC amendment 1 kernel plants: ${caught} of ${total} caught`);
process.exit(caught === total ? 0 : 1);
