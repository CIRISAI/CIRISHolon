import { readFileSync, writeFileSync } from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const once = (text, a, b) => { const n = text.split(a).length - 1; if (n !== 1) throw new Error(`anchor matched ${n} times: ${a.slice(0, 60)}`); return text.replace(a, () => b); };
let s = readFileSync(`${W}/60_reader_simd.wat`, 'utf8');
s = once(s, `;; becomes cos(angle) spin - i sin(angle) (n.sigma) spin. In place.
;; Codes: 1 no such tier, 2 the axis or the angle out of range.`, `;; becomes cos(angle) spin - i sin(angle) (n.sigma) spin. In place.
;; The table keeps [cos, sin] and the unit axis the call used.
;; Codes: 1 no such tier, 2 the axis or the angle out of range.`);
s = once(s, `  (local $r f64)
  (local $u v128)
  (local $d v128)
  (local $au v128)`, `  (local $r f64)
  (local $ax f64)
  (local $ay f64)
  (local $u v128)
  (local $d v128)
  (local $au v128)`);
s = once(s, `  (local.set $up
    (call $complex
      (f64.div (local.get $nx) (local.get $r))
      (f64.neg (f64.div (local.get $ny) (local.get $r)))))
  (local.set $dn
    (call $complex
      (f64.div (local.get $nx) (local.get $r))
      (f64.div (local.get $ny) (local.get $r))))
  (local.set $az (f64x2.splat (f64.div (local.get $nz) (local.get $r))))
  (local.set $rot (call $cis (local.get $angle)))`, `  (local.set $ax (f64.div (local.get $nx) (local.get $r)))
  (local.set $ay (f64.div (local.get $ny) (local.get $r)))
  (local.set $az (f64x2.splat (f64.div (local.get $nz) (local.get $r))))
  (local.set $up (call $complex (local.get $ax) (f64.neg (local.get $ay))))
  (local.set $dn (call $complex (local.get $ax) (local.get $ay)))
  (local.set $rot (call $cis (local.get $angle)))
  (v128.store (global.get $RDTAB) (local.get $rot))
  (f64.store offset=16 (global.get $RDTAB) (local.get $ax))
  (f64.store offset=24 (global.get $RDTAB) (local.get $ay))
  (v128.store offset=32 (global.get $RDTAB) (local.get $az))`);
writeFileSync(`${W}/60_reader_simd.wat`, s);
