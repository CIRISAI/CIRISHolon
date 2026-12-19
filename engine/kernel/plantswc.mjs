// WC kernel plants (SPEC_WC.md section 10): each a small edit to a copy of src/, built, gated by gatewc.mjs against
// the unplanted pins; the plant is caught when every kernel gate it names reads red. The referee side (WCG2, WCG2m)
// is plantswc_ref.sh's; WP7 (the lane) is plantswc_gpu.sh's.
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
const repAll = (src, file, oldS, newS, within) => {
  const p = join(src, file);
  let s = readFileSync(p, 'utf8');
  const lo = s.indexOf(within); const hi0 = s.indexOf('\n(func', lo + 1); const hi = hi0 < 0 ? s.length : hi0;
  const part = s.slice(lo, hi);
  if (!part.includes(oldS)) throw new Error('PLANT EDIT FOUND NOTHING: ' + oldS);
  s = s.slice(0, lo) + part.split(oldS).join(newS) + s.slice(hi);
  writeFileSync(p, s);
};

const f = (x) => { const b = Buffer.alloc(8); b.writeDoubleLE(x); return '0x' + b.readBigUInt64LE().toString(16).padStart(16, '0'); };
const half = (c, m) => 1 - Math.cos(c * (2 * Math.PI * (m + 0.5) / 2));

const PLANTS = [
  ['WP1', ['WCG1'], (s) => rep(s, C0, '(local.set $c (call $wc_cum (local.get $i) (local.get $p)))',
    '(local.set $c (call $wc_cum (local.get $i) (i32.add (local.get $p) (i32.const 1))))')],
  ['WP2', ['WCG1', 'WCG3'], (s) => {
    rep(s, C0, '(local $r f64)', '(local $r f64) (local $pe i32)', '(func (export "wc_beat")');
    rep(s, C0, `              (local.set $si (i32.add (local.get $si) (i32.const 1)))
              (br $sl)))`, `              (if (i32.eqz (local.get $si)) (then
                (local.set $bef (call $wc_dot (local.get $f0) (local.get $f1) (local.get $f2)))
                (local.set $f0 (f64.add (local.get $f0) (f64.mul (local.get $a) (f64.sub (global.get $WC_N0) (local.get $f0)))))
                (local.set $f1 (f64.add (local.get $f1) (f64.mul (local.get $a) (f64.sub (f64.const 0.0) (local.get $f1)))))
                (local.set $f2 (f64.add (local.get $f2) (f64.mul (local.get $a) (f64.sub (global.get $WC_N2) (local.get $f2)))))
                (local.set $pe (i32.const 1))))
              (local.set $si (i32.add (local.get $si) (i32.const 1)))
              (br $sl)))
          (if (i32.eqz (local.get $pe)) (then`, '(func (export "wc_beat")');
    rep(s, C0, `          (local.set $f2 (f64.add (local.get $f2) (f64.mul (local.get $a) (f64.sub (global.get $WC_N2) (local.get $f2)))))))`,
      `          (local.set $f2 (f64.add (local.get $f2) (f64.mul (local.get $a) (f64.sub (global.get $WC_N2) (local.get $f2)))))))
          (local.set $pe (i32.const 0))))`, '(local.set $pe (i32.const 1))))');
  }],
  ['WP3', ['WCG1', 'WCG3'], (s) => rep(s, C0, '(call $a_exp (f64.neg (f64.load offset=32 (global.get $HEADWC))))',
    '(f64.sub (f64.const 1.0) (f64.load offset=32 (global.get $HEADWC)))')],
  ['WP4', ['WCG4'], (s) => rep(s, C0, '(call $a_exp (f64.neg (f64.load offset=32 (global.get $HEADWC))))',
    '(call $a_exp (f64.neg (f64.mul (select (f64.const 2.0) (f64.const 1.0) (i32.and (i32.eq (i32.load (global.get $HEADWC)) (i32.const 1)) (i32.and (local.get $i) (i32.const 1)))) (f64.load offset=32 (global.get $HEADWC)))))')],
  ['WP5', ['WCG1', 'WCG5'], (s) => {
    rep(s, C0, '(global.get $WC_G32))', `(f64.reinterpret_i64 (i64.const ${f(half(1, 0))})))`);
    rep(s, C0, '(global.get $WC_G33))', `(f64.reinterpret_i64 (i64.const ${f(half(1, 1))})))`);
    rep(s, C0, '(global.get $WC_G34))', `(f64.reinterpret_i64 (i64.const ${f(half(2, 0))})))`);
    rep(s, C0, '(global.get $WC_G35))', `(f64.reinterpret_i64 (i64.const ${f(half(2, 1))})))`);
  }],
  ['WP6a', ['WCG6'], (s) => rep(s, '00_memory.wat', '(memory (export "memory") 509 509)',
    '(import "env" "sin" (func $plant_sin (param f64) (result f64)))\n(memory (export "memory") 509 509)')],
  ['WP6b', ['WCG6'], (s) => rep(s, C0, ';; c0_words.wat', '(func $plant_dead (drop (memory.grow (i32.const 1))))\n;; c0_words.wat')],
  ['WP8', ['WCG1'], (s) => rep(s, C0, '(local.set $r (f64.sub (local.get $aft) (local.get $bef)))',
    '(local.set $r (f64.mul (local.get $a) (f64.sub (f64.const 1.0) (local.get $aft))))')],
  ['WP9', ['WCG1'], (s) => {
    repAll(s, C0, '(i32.shr_u (local.get $bits) (local.get $i))', '(i32.shr_u (local.get $bits) (i32.sub (i32.const 15) (local.get $i)))', '(func $wc_set (param');
    repAll(s, C0, '(local.set $o (i32.shl (local.get $i) (i32.const 3)))', '(local.set $o (i32.shl (i32.sub (i32.const 15) (local.get $i)) (i32.const 3)))', '(func $wc_set (param');
  }],
  ['WP10', ['WCG1'], (s) => rep(s, C0, '(local.set $after (f64.sub (f64.load offset=120 (global.get $WCPRE)) (local.get $before)))',
    '(local.set $after (f64.sub (f64.load offset=120 (global.get $WCPRE)) (if (result f64) (i32.ge_u (local.get $p) (i32.const 15)) (then (local.get $before)) (else (f64.load offset=8 (i32.add (global.get $WCPRE) (i32.shl (local.get $p) (i32.const 3))))))))')],
];

const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
let caught = 0, total = 0;
const lines = [];
for (const [name, gates, edit] of PLANTS) {
  if (only.length && !only.includes(name)) continue;
  total++;
  const dir = join(here, 'build', 'plant_' + name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  cpSync(join(here, 'src_wc'), join(dir, 'src'), { recursive: true });
  let red = {}, note = '';
  try {
    edit(join(dir, 'src'));
    execFileSync(join(here, 'build.sh'), [join(dir, 'src'), join(dir, 'kernel.wasm')], { stdio: 'pipe' });
    const r = spawnSync('node', [join(here, 'gatewc.mjs'), join(dir, 'kernel.wasm'), join(here, 'pinswc.json'), '--json', '--skip=WCG8'], { encoding: 'utf8', maxBuffer: 1 << 26 });
    const last = r.stdout.trim().split('\n').pop();
    let js = {};
    try { js = JSON.parse(last); } catch { note = 'gate did not finish: ' + (r.stderr || r.stdout).slice(-200).replace(/\n/g, ' '); }
    for (const [g, ok] of Object.entries(js)) red[g] = !ok;
  } catch (e) { note = 'build or edit failed: ' + String(e.message).slice(0, 200); }
  const reds = Object.keys(red).filter((g) => red[g]);
  const ok = !note && gates.every((g) => red[g]);
  if (ok) caught++;
  lines.push(`${name}: named ${gates.join(',')}; ${ok ? 'RED (caught)' : 'NOT CAUGHT'}; red gates: ${reds.join(',') || 'none'}${note ? '; ' + note : ''}`);
}
for (const l of lines) console.log(l);
console.log(`WC kernel plants: ${caught} of ${total} caught`);
process.exit(caught === total ? 0 : 1);
