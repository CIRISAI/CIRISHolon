import { readFileSync, writeFileSync } from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const once = (text, a, b) => { const n = text.split(a).length - 1; if (n !== 1) throw new Error(`anchor matched ${n} times: ${a.slice(0, 60)}`); return text.replace(a, () => b); };
let s = readFileSync(`${W}/60_reader_simd.wat`, 'utf8');
s = once(s, `;;   time and backward, with the 27-to-1 view of each tier from the one
;;   below, the price of that view, a mode read and a shear kick.`, `;;   time and backward, with the 27-to-1 view of each tier from the one
;;   below, the price of that view, a mode read, a shear kick and the
;;   read as one reader branch sees it.`);
s = once(s, `;;   00: $zero16 $cis $cmul $conj $times_i $sqnorm $dot $angle_ok
;;       $bounded`, `;;   00: $zero16 $complex $cis $cmul $conj $times_i $sqnorm $dot
;;       $angle_ok $bounded`);
s = once(s, `;;   70_reader_marks_simd.wat ($rd_tier $rd_views).`, `;;   70_reader_marks_simd.wat ($rd_tier).`);
s = once(s, `;;   rd_sync rd_view rd_hop rd_hop_inv rd_shift rd_encounter rd_defect
;;   rd_mode rd_kick`, `;;   rd_sync rd_view rd_hop rd_hop_inv rd_shift rd_encounter rd_defect
;;   rd_mode rd_kick rd_read rd_hopcode`);
s = once(s, `;;   found them. No export writes below 0x300000. A view, a defect and a
;;   mode read change no field and no clock.`, `;;   found them. No export writes below 0x300000 but rd_init, which sets
;;   the walk's shared schedule, rotations and twist as fd_init does. A
;;   view, a defect and a mode read change no field and no clock.`);
s += `
;; The read as one reader branch sees it: every site's spin, in each
;; copy, is turned about the axis (nx, ny, nz) by the angle. The spin
;; becomes cos(angle) spin - i sin(angle) (n.sigma) spin. In place.
;; Codes: 1 no such tier, 2 the axis or the angle out of range.
(func (export "rd_read")
  (param $j i32) (param $nx f64) (param $ny f64) (param $nz f64) (param $angle f64)
  (result i32)
  (local $t i32)
  (local $p i32)
  (local $end i32)
  (local $c i32)
  (local $q i32)
  (local $r f64)
  (local $u v128)
  (local $d v128)
  (local $au v128)
  (local $ad v128)
  (local $rot v128)
  (local $co v128)
  (local $si v128)
  (local $az v128)
  (local $up v128)
  (local $dn v128)
  (if (i32.ge_u (local.get $j) (i32.load offset=4 (global.get $RDH)))
    (then (return (i32.const 1))))
  (if (i32.eqz
        (i32.and
          (i32.and (call $bounded (local.get $nx)) (call $bounded (local.get $ny)))
          (i32.and (call $bounded (local.get $nz)) (call $angle_ok (local.get $angle)))))
    (then (return (i32.const 2))))
  (local.set $r
    (f64.sqrt
      (f64.add
        (f64.add
          (f64.mul (local.get $nx) (local.get $nx))
          (f64.mul (local.get $ny) (local.get $ny)))
        (f64.mul (local.get $nz) (local.get $nz)))))
  (if (i32.eqz (f64.gt (local.get $r) (f64.const 0)))
    (then (return (i32.const 2))))
  (local.set $up
    (call $complex
      (f64.div (local.get $nx) (local.get $r))
      (f64.neg (f64.div (local.get $ny) (local.get $r)))))
  (local.set $dn
    (call $complex
      (f64.div (local.get $nx) (local.get $r))
      (f64.div (local.get $ny) (local.get $r))))
  (local.set $az (f64x2.splat (f64.div (local.get $nz) (local.get $r))))
  (local.set $rot (call $cis (local.get $angle)))
  (local.set $co (f64x2.splat (f64x2.extract_lane 0 (local.get $rot))))
  (local.set $si (f64x2.splat (f64x2.extract_lane 1 (local.get $rot))))
  (local.set $t (call $rd_tier (local.get $j)))
  (local.set $p (i32.load offset=16 (local.get $t)))
  (local.set $end
    (i32.add (local.get $p) (i32.mul (i32.load offset=40 (local.get $t)) (i32.const 96))))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $c (i32.const 0))
      (block $cdone
        (loop $cagain
          (br_if $cdone (i32.ge_u (local.get $c) (i32.const 3)))
          (local.set $q (i32.add (local.get $p) (i32.shl (local.get $c) (i32.const 4))))
          (local.set $u (v128.load (local.get $q)))
          (local.set $d (v128.load offset=48 (local.get $q)))
          (local.set $au
            (f64x2.add
              (f64x2.mul (local.get $u) (local.get $az))
              (call $cmul (local.get $d) (local.get $up))))
          (local.set $ad
            (f64x2.sub
              (call $cmul (local.get $u) (local.get $dn))
              (f64x2.mul (local.get $d) (local.get $az))))
          (v128.store (local.get $q)
            (f64x2.sub
              (f64x2.mul (local.get $u) (local.get $co))
              (f64x2.mul (call $times_i (local.get $au)) (local.get $si))))
          (v128.store offset=48 (local.get $q)
            (f64x2.sub
              (f64x2.mul (local.get $d) (local.get $co))
              (f64x2.mul (call $times_i (local.get $ad)) (local.get $si))))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br $cagain)))
      (local.set $p (i32.add (local.get $p) (i32.const 96)))
      (br $again)))
  (i32.const 0))

;; The walk's own table: hop p of the beat is axis * 4 + size.
;; -1 for a p above 14.
(func (export "rd_hopcode") (param $p i32) (result i32)
  (if (i32.gt_u (local.get $p) (i32.const 14))
    (then (return (i32.const -1))))
  (call $hopcode (local.get $p)))
`;
writeFileSync(`${W}/60_reader_simd.wat`, s);
let m = readFileSync(`${W}/70_reader_marks_simd.wat`, 'utf8');
m = once(m, `;;   [0x302000, 0x30a000): the rank heap, 2,048 entries of 16 bytes.`, `;;   [0x302000, 0x30a010): the rank heap, 2,049 entries of 16 bytes
;;   (2,048 kept and the one being weighed). Header word 16: the count
;;   of sites above the floor at the last call.`);
m = once(m, `;;   are equal. No field, view or clock changes.`, `;;   are equal. No field, view or clock changes. A view is drawn as it
;;   was last taken: rd_view, rd_sync or rd_defect takes it.`);
m = once(m, `  (local $rgba i32)
  (local $w f64)`, `  (local $rgba i32)
  (local $lit i32)
  (local $w f64)`);
m = once(m, `  (call $marks_begin (local.get $cap))
  (if (i32.or`, `  (call $marks_begin (local.get $cap))
  (i32.store offset=16 (global.get $RDH) (i32.const 0))
  (if (i32.or`);
m = once(m, `      (if (f64.gt (local.get $w) (f64.const 1e-8))
        (then
          (if (i32.lt_u (local.get $n) (local.get $cap))`, `      (if (f64.gt (local.get $w) (f64.const 1e-8))
        (then
          (local.set $lit (i32.add (local.get $lit) (i32.const 1)))
          (if (i32.lt_u (local.get $n) (local.get $cap))`);
m = once(m, `  ;; Order: the root goes to the end, so the heaviest ends first.`, `  (i32.store offset=16 (global.get $RDH) (local.get $lit))

  ;; Order: the root goes to the end, so the heaviest ends first.`);
writeFileSync(`${W}/70_reader_marks_simd.wat`, m);
let b = readFileSync(`${W}/build_reader_simd.sh`, 'utf8');
console.log(b.split('\n').filter((l) => /15|57|reader_exports|family_exports/.test(l)).join('\n'));
