// Plants on a copy of the fragments, for the GPU kernel only (the WASM reference stays the unplanted kernel.wasm):
//   GP6   $b2_st5 with fp1 and fm1 exchanged (LP3 on the GPU)
//   LP14  $b2_contact with the second same-axis pair of each run left out
// usage: node wat_plant.mjs <GP6|LP14> <outdir>   (copies ../src to <outdir> and edits c0_beat2.wat there)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { KDIR } from './l2gpu_lib.mjs';
const [plant, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
for (const f of readdirSync(join(KDIR, 'src'))) copyFileSync(join(KDIR, 'src', f), join(out, f));
const p = join(out, 'c0_beat2.wat');
let s = readFileSync(p, 'utf8');
const once = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`${plant}: ${n} matches`); s = s.replace(a, b); };
if (plant === 'GP6') {
  once('(f64.sub (local.get $p1r) (local.get $m1r))', '(f64.sub (local.get $m1r) (local.get $p1r))');
  once('(f64.sub (local.get $p1i) (local.get $m1i))', '(f64.sub (local.get $m1i) (local.get $p1i))');
} else if (plant === 'LP14') {
  once('(local $xp i32) (local $xpl i32) (local $xpm i32)', '(local $xp i32) (local $xpl i32) (local $xpm i32) (local $pc i32)');
  once('    (local.set $b1 (call $b2_re (local.get $b)))\n    (local.set $s (local.get $b0))',
       '    (local.set $b1 (call $b2_re (local.get $b)))\n    (local.set $pc (i32.const 0))\n    (local.set $s (local.get $b0))');
  once('            (call $l1_madd (global.get $M_CONT) (global.get $M_CONT) (global.get $M_R))))',
       '            (local.set $pc (i32.add (local.get $pc) (i32.const 1)))\n            (if (i32.ne (local.get $pc) (i32.const 2)) (then (call $l1_madd (global.get $M_CONT) (global.get $M_CONT) (global.get $M_R))))))');
} else throw new Error('plant ' + plant);
writeFileSync(p, s);
console.log(`${plant} planted in ${p}`);
