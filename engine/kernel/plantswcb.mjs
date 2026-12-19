// SPEC_WC amendment 2's kernel and host plants (SPEC_WC_AMEND2.md section 7). A kernel plant is a one-line change to a copy of src/,
// built, gated by gatewcb.mjs (and gatewcb_ref for WA4 (iii)); a host plant is a planted bmats file written by pinwc's stage a2
// (--plant N --bmats-out), run on the unplanted kernel and read by the named gate. A plant is caught when its named gate reads red.
// WB-P4, WB-P5 and WB-P2's referee half are plantswcb_ref.rs's; WB-P7 (the lane) is plantswcb_gpu.sh's.
// usage: CARGO_TARGET_DIR=<dir> node plantswcb.mjs [WB-P1 WB-P3 ...]
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const ex = join(process.env.CARGO_TARGET_DIR ?? '', 'release', 'examples');
const C0 = 'c0_words.wat';

function rep(src, file, oldS, newS, within, all = false) {
  const p = join(src, file);
  let s = readFileSync(p, 'utf8');
  let lo = 0, hi = s.length;
  if (within) { lo = s.indexOf(within); if (lo < 0) throw new Error('PLANT: function not found ' + within); hi = s.indexOf('\n(func', lo + 1); if (hi < 0) hi = s.length; }
  let body = s.slice(lo, hi);
  if (!body.includes(oldS)) throw new Error(`PLANT EDIT FOUND NOTHING in ${file}: ${oldS.slice(0, 80)}`);
  body = all ? body.split(oldS).join(newS) : body.replace(oldS, newS);
  writeFileSync(p, s.slice(0, lo) + body + s.slice(hi));
}
const BEAT = '(func (export "wc_beat")';
const KEPT = (nq) => `(f64.add (f64.mul (local.get ${nq}) (local.get $d))\n                (f64.mul (local.get $e)`;

function last(r) { const l = (r.stdout || '').trim().split('\n').reverse().find((x) => x.startsWith('{')); try { return JSON.parse(l); } catch { return null; } }
function lines(r, re) { return (r.stdout || '').split('\n').filter((l) => re.test(l)).map((l) => l.slice(0, 260)).join(' | '); }
function build(dir, edit) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  cpSync(join(here, 'src_wc'), join(dir, 'src'), { recursive: true });
  edit(join(dir, 'src'));
  execFileSync(join(here, 'build.sh'), [join(dir, 'src'), join(dir, 'kernel.wasm')], { stdio: 'pipe' });
  return join(dir, 'kernel.wasm');
}
const gatewcb = (args) => spawnSync('node', [join(here, 'gatewcb.mjs'), ...args, '--json'], { encoding: 'utf8', maxBuffer: 1 << 28 });
const gatewcbRef = (args) => spawnSync(join(ex, 'gatewcb_ref'), args, { encoding: 'utf8', maxBuffer: 1 << 26 });
const pinwcA2 = (plant, bmatsOut, out) => spawnSync(join(ex, 'pinwc'), ['--stage', 'a2', '--plant', String(plant), '--bmats-out', bmatsOut, '--out', out], { encoding: 'utf8' });

// [name, named gates, run(dir) -> { red: {gate: bool}, detail }]
const kernelPlant = (edit, skip) => (dir) => {
  const k = build(dir, edit);
  const r = gatewcb([k, join(here, 'pinswcb.json'), `--skip=${skip}`]);
  const v = last(r) ?? {};
  return { red: Object.fromEntries(Object.entries(v).map(([g, ok]) => [g, !ok])), detail: lines(r, /: FAIL/) || (r.stderr || '').slice(-200) };
};
const originPlant = (edit) => (dir) => {
  const k = build(dir, edit);
  const dump = join(dir, 'dump.json');
  gatewcb([k, join(here, 'pinswcb.json'), '--skip=WB0', '--dump', dump]);
  const r = gatewcbRef(['--dump', dump, '--only', 'WA4']);
  const v = last(r) ?? {};
  return { red: Object.fromEntries(Object.entries(v).map(([g, ok]) => [g, !ok])), detail: lines(r, /^WA4|^    /) };
};

const PLANTS = [
  ['WB-P1', ['WB0'], kernelPlant((s) => {
    rep(s, C0, '(if (i32.eqz (local.get $rk))', '(if (local.get $rk)', BEAT, true);
  }, 'WB1')],
  ['WB-P3', ['WB1'], kernelPlant((s) => rep(s, C0,
    `  (f64.add (f64.add (f64.mul (f64.load offset=0 (local.get $r)) (local.get $f0))
                    (f64.mul (f64.load offset=8 (local.get $r)) (local.get $f1)))
           (f64.mul (f64.load offset=16 (local.get $r)) (local.get $f2))))`,
    `  (f64.add (f64.mul (f64.load offset=0 (local.get $r)) (local.get $f0))
           (f64.add (f64.mul (f64.load offset=8 (local.get $r)) (local.get $f1))
                    (f64.mul (f64.load offset=16 (local.get $r)) (local.get $f2)))))`, '(func $wc_brow'), 'WB0')],
  ['WB-P6', ['WB1'], kernelPlant((s) => rep(s, C0, '    (then (i32.store offset=108 (global.get $HEADWC) (i32.const 0))))\n  (local.get $total))', '    (then (nop)))\n  (local.get $total))', BEAT), 'WB0')],
  ['WB-P8a', ['WB5'], kernelPlant((s) => rep(s, '00_memory.wat', '(memory (export "memory") 509 509)', '(import "env" "sin" (func $plant_sin (param f64) (result f64)))\n(memory (export "memory") 509 509)'), 'WB0,WB1')],
  ['WB-P8b', ['WB5'], kernelPlant((s) => rep(s, C0, ';; c0_words.wat', '(func $plant_dead (drop (memory.grow (i32.const 1))))\n;; c0_words.wat'), 'WB0,WB1')],
  // the kept term of kind 0's stationary read, n_q (d (1 -+ 2^-48)) (ONE-READ-1's A2-P1, A2-P5)
  ['WB-P9a', ['WA4iii_k0'], originPlant((s) => {
    for (const nq of ['$n0', '$n2']) rep(s, C0, `              (local.set ${nq === '$n0' ? '$f0' : '$f2'} (f64.add (f64.mul (local.get ${nq}) (local.get $d))`, `              (local.set ${nq === '$n0' ? '$f0' : '$f2'} (f64.add (f64.mul (local.get ${nq}) (f64.mul (local.get $d) (f64.sub (f64.const 1.0) (f64.const 0x1p-48))))`, BEAT);
  })],
  ['WB-P9b', ['WA4iii_k0'], originPlant((s) => {
    for (const nq of ['$n0', '$n2']) rep(s, C0, `              (local.set ${nq === '$n0' ? '$f0' : '$f2'} (f64.add (f64.mul (local.get ${nq}) (local.get $d))`, `              (local.set ${nq === '$n0' ? '$f0' : '$f2'} (f64.add (f64.mul (local.get ${nq}) (f64.mul (local.get $d) (f64.add (f64.const 1.0) (f64.const 0x1p-48))))`, BEAT);
  })],
  ['WB-P10', ['WB1'], kernelPlant((s) => rep(s, C0, "  ;; amendment 2: an accepted setter clears the matrix slots' count\n  (i32.store offset=108 (global.get $HEADWC) (i32.const 0))\n", '', '(func (export "wc_params")'), 'WB0')],
  ['WB-P12', ['WB1'], kernelPlant((s) => rep(s, C0, '(br_if $done (i32.ge_u (local.get $k) (i32.const 0x70)))', '(br_if $done (i32.ge_u (local.get $k) (i32.const 0x68)))', '(func (export "wc_init")'), 'WB0')],
  // host plants: a planted matrices file, the unplanted kernel
  ['WB-P11', ['WA4iii_k1'], (dir) => {
    rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    const bm = join(dir, 'bmats.json'), pins = join(dir, 'pins.json'), dump = join(dir, 'dump.json');
    pinwcA2(11, bm, pins);
    gatewcb([join(here, 'kernel_wc.wasm'), pins, '--bmats', bm, '--skip=WB0', '--dump', dump]);
    const r = gatewcbRef(['--bmats', bm, '--dump', dump, '--only', 'WA4']);
    const v = last(r) ?? {};
    return { red: Object.fromEntries(Object.entries(v).map(([g, ok]) => [g, !ok])), detail: lines(r, /^WA4|^    /) };
  }],
  ['WB-P13', ['WB3moving', 'WB2host'], (dir) => {
    rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    const bm = join(dir, 'bmats.json'), pins = join(dir, 'pins.json');
    pinwcA2(13, bm, pins);
    const k = gatewcb([join(here, 'kernel_wc.wasm'), pins, '--bmats', bm, '--skip=WB0']);
    const r = gatewcbRef(['--bmats', bm, '--only', 'WB2,WB3']);
    const red = {};
    for (const [g, ok] of Object.entries(last(r) ?? {})) red[g] = !ok;
    for (const [g, ok] of Object.entries(last(k) ?? {})) red['kernel ' + g] = !ok;
    return { red, detail: [lines(r, /^WB3moving|^WB2host/), lines(k, /^WB2host/)].join(' | ') };
  }],
  // WB-P2, the fragment and the referee together: WB1 cannot see it (recorded); WB3 (moving) reads it (plantswcb_ref.rs)
  ['WB-P2 (WB1, recorded)', [], (dir) => {
    const k = build(dir, (s) => rep(s, C0, '(local.set $bm (select (global.get $WCBM1) (global.get $WCBM0)', '(local.set $bm (select (global.get $WCBM1) (global.get $WCBM1)', BEAT));
    const pins = join(dir, 'pins.json');
    pinwcA2(202, join(dir, 'bmats.json'), pins);
    const r = gatewcb([k, pins, '--skip=WB0']);
    const v = last(r) ?? {};
    return { red: Object.fromEntries(Object.entries(v).map(([g, ok]) => [g, !ok])), detail: `kernel and referee planted together: WB1 ${v.WB1 ? 'green (cannot see it, as section 7 says)' : 'red'}` };
  }],
];

const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
let caught = 0, total = 0;
for (const [name, gates, run] of PLANTS) {
  if (only.length && !only.some((o) => name.startsWith(o))) continue;
  const dir = join(here, 'build', 'plantwcb_' + name.split(' ')[0]);
  let res;
  try { res = run(dir); } catch (e) { res = { red: {}, detail: 'build or run failed: ' + String(e.message).slice(0, 300) }; }
  const reds = Object.keys(res.red).filter((g) => res.red[g]);
  if (gates.length === 0) { console.log(`${name}: ${res.detail}; red gates: ${reds.join(',') || 'none'}`); continue; }
  total++;
  const ok = gates.every((g) => res.red[g]);
  if (ok) caught++;
  console.log(`${name}: named ${gates.join(', ')}; ${ok ? 'RED (caught)' : 'NOT CAUGHT'}; red gates: ${reds.join(',') || 'none'}${res.detail ? '\n    ' + res.detail : ''}`);
}
console.log(`WC amendment 2 kernel and host plants: ${caught} of ${total} caught`);
process.exit(caught === total ? 0 : 1);
