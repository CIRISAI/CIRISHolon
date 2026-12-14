;; =====================================================================================================
;; 80_exact3.wat -- tier S1, the three-axis walk in whole numbers.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The same walk as 60_walk3, on a smaller box of 32 by 32 by 32 half-cells, done with whole
;;   numbers only. Every "half" of the float walk is left out, so each number is the float walk's
;;   amplitude times a power of two, and nothing is ever rounded. After 7 frames the two walks are
;;   compared site by site, and the graphics card is asked to do the same 7 frames: all three agree.
;;
;; WHY IT EXISTS.
;;   It proves the float walk of 60_walk3 has no rounding in it at all: every float cell at frame 7,
;;   times 2^28, equals the integer here (SPEC_S1 4 and 6, script tie), and the integer norm is
;;   exactly 2^(8t). The same integers come back from a WebGPU shader, so the walk is the same on a
;;   graphics card. The gates that read it: gate3.mjs Y1 exact (the integer norm is 2^(8t) for 7
;;   frames), Y2 the tie (131072 values), and the browser gate Y3 device (gpu/exact3.html).
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 1, "space and time come in pieces" (engine/crates/holon-draw-ladder/src/story.rs, scene 1):
;;   "Light moves one cell every frame, and nothing goes faster." The rung's live scene is drawn from
;;   holon_closure::walk3::Walk3; this fragment is the exact witness of the same frame. Straight line
;;   step 1 (one cell per frame) and the frame of step 2 (five steps, sizes 1 1 2 1 1). The beat
;;   (S1P's cycle) is not ported to this arm (SPEC_S1P, "What this tier is not").
;;
;; LEAN.
;;   lean/CIRISHolon/StraightLine.lean, `frame` at r = 0 (the five sub-steps, axes 0 1 2 1 0, sizes
;;   1 1 2 1 1): $x3_step runs it. `step1_one_cell_per_frame`: after n frames a site depends only on
;;   sites within n cells; here in exact integers.
;;
;; SPEC.    engine/kernel/SPEC_S1.md section 4 (the exact arm), section 1 (the sub-steps), section 6
;;          (scripts exact3 and tie).
;; REFEREE. engine/crates/holon-kernel-ref/src/exact3.rs, `Exact3::init`, `Exact3::step`,
;;          `Exact3::norm`, `Exact3::t`, `Exact3::digest`. Bit for bit. Device: gpu/exact3.wgsl
;;          (one sub-step per dispatch, five a frame), compared by gpu/exact3.html.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat; layout SPEC_S1 3).
;;   $XC3 0x1D00000, 32768 sites x 16 bytes = 524288 bytes: per site u_re @0, u_im @4, d_re @8,
;;        d_im @12, i32 each. Site (x, y, z) has index x + 32 (y + 32 z), at $XC3 + 16 x index;
;;        neighbours wrap mod 32. The centre is (16, 16, 16).
;;   $XS3 0x1D80000, same layout: the target of each sub-step.
;;   Header (base 0): x3_t i32 @172, the frames taken. It is reached by its bare address.
;;
;; CALLS.     nothing outside this fragment. Reads globals $XN3 $XC3 $XS3 (00_memory).
;; CALLED BY. nothing; the host calls the exports.
;; EXPORTS.   x3_init, x3_step, x3_norm, x3_t, x3_digest.
;; CERTIFIED. engine/kernel/S1_RESULTS.md (Y1, Y2, Y3); pins3.json, pins3.sha256; gate3.mjs,
;;            plants3.mjs (exact_unwidened, exact_sigma2_sign); gpu/exact3.wgsl, gpu/exact3.html.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK. Integer arithmetic only, i32 for the walk, i64 for the
;; norm. Each sub-step is SPEC_S1 1's with the 0.5 factors dropped: four halving sub-steps a frame
;; (axes 1 and 2), so the stored integer is the amplitude times 2^(4t). Since the norm is one, no
;; amplitude is larger than 1, and at frame 7 no integer is larger than 2^28 in size. Each square of
;; the norm is taken after widening to i64. Every site is visited in ascending index, every sub-step.
;;
;; CONSTANTS.
;;   31, shifts 5 and 10: a coordinate is 5 bits (32 = 2^5 half-cells an axis); axis a's coordinate
;;       sits at shift 5 a with stride 2^(5 a): 0 and 1, 5 and 32, 10 and 1024.
;;   shift 4: 16 bytes a site (four i32). shift 2: 4 bytes an i32.
;;   32: added before the wrap so that c - n is never negative (c - n + 32 >= 30 for n <= 2).
;;   16912 = 16 + 32 (16 + 32 x 16): the centre's index.
;;   7: the frame cap (SPEC_S1 4), the frame of the tie.
;;   0xcbf29ce484222325, 0x100000001b3: FNV-1a 64's offset basis and prime (SPEC.md 7).
;; =====================================================================================================
;; i32 on a 32^3 lattice, centre (16,16,16), site index x + 32 (y + 32 z), 16 bytes per site at XC3:
;; u_re, u_im, d_re, d_im. The 0.5 factors are dropped, so the stored integer is the amplitude times
;; 2^(4t). x3_t is header @172.

;; $x3_sub(axis, n): one sub-step S_axis(n) in integers, the travel along one axis (SPEC_S1 1 and 4;
;; referee `Exact3::step`, its sub-step). Read XC3, write XS3 for every site, copy XS3 to XC3.
;;   axis: 0, 1, 2 for SPEC axes 1, 2, 3 (x, y, z). n: the hop in half-cells, 1 or 2.
;; Reads XC3.  Writes XS3, then XC3.
;; Must not break: every new value reads only XC3, which is not written until all of XS3 is; each
;; new value is one add or subtract of the two partial sums, as SPEC_S1 1 without the 0.5.
;; one sub-step S_axis(n) (axis 0, 1, 2 = SPEC axes 1, 2, 3): read XC3, write XS3, copy XS3 to XC3
(func $x3_sub (param $axis i32) (param $n i32)
  (local $i i32) (local $end i32) (local $sh i32) (local $st i32) (local $c i32) (local $base i32)
  (local $pm i32) (local $pp i32) (local $po i32)
  (local $mur i32) (local $mui i32) (local $mdr i32) (local $mdi i32)
  (local $pur i32) (local $pui i32) (local $pdr i32) (local $pdi i32)
  (local $t1r i32) (local $t1i i32) (local $t2r i32) (local $t2i i32)
  (local $ar i32) (local $ai i32) (local $br i32) (local $bi i32)
  ;; shift of the axis coordinate and its stride: 0/1, 5/32, 10/1024
  (local.set $sh (i32.mul (local.get $axis) (i32.const 5)))
  (local.set $st (i32.shl (i32.const 1) (local.get $sh)))
  (local.set $end (global.get $XN3))
  (local.set $i (i32.const 0))
  ;; THE TRAVEL. One pass per site, i = 0 .. 32767 ascending; tested at the top.
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (local.get $end)))
      ;; c: the site's coordinate on the axis; base: its index with that coordinate set to 0
      (local.set $c (i32.and (i32.shr_u (local.get $i) (local.get $sh)) (i32.const 31)))
      (local.set $base (i32.sub (local.get $i) (i32.mul (local.get $c) (local.get $st))))
      ;; minus site m = c - n, plus site p = c + n, both wrapped & 31 (c - n + 32 >= 30, never negative)
      (local.set $pm (i32.add (global.get $XC3)
        (i32.shl (i32.add (local.get $base)
          (i32.mul (i32.and (i32.sub (i32.add (local.get $c) (i32.const 32)) (local.get $n)) (i32.const 31))
                   (local.get $st))) (i32.const 4))))
      (local.set $pp (i32.add (global.get $XC3)
        (i32.shl (i32.add (local.get $base)
          (i32.mul (i32.and (i32.add (local.get $c) (local.get $n)) (i32.const 31))
                   (local.get $st))) (i32.const 4))))
      (local.set $po (i32.add (global.get $XS3) (i32.shl (local.get $i) (i32.const 4))))
      ;; the minus site's four values and the plus site's four values
      (local.set $mur (i32.load offset=0 (local.get $pm)))
      (local.set $mui (i32.load offset=4 (local.get $pm)))
      (local.set $mdr (i32.load offset=8 (local.get $pm)))
      (local.set $mdi (i32.load offset=12 (local.get $pm)))
      (local.set $pur (i32.load offset=0 (local.get $pp)))
      (local.set $pui (i32.load offset=4 (local.get $pp)))
      (local.set $pdr (i32.load offset=8 (local.get $pp)))
      (local.set $pdi (i32.load offset=12 (local.get $pp)))
      (if (i32.eq (local.get $axis) (i32.const 0))
        (then
          ;; axis 1: t1 = u(m) + d(m); t2 = u(p) - d(p); u' = t1 + t2; d' = t1 - t2
          (local.set $t1r (i32.add (local.get $mur) (local.get $mdr)))
          (local.set $t1i (i32.add (local.get $mui) (local.get $mdi)))
          (local.set $t2r (i32.sub (local.get $pur) (local.get $pdr)))
          (local.set $t2i (i32.sub (local.get $pui) (local.get $pdi)))
          ;; u'_re, u'_im, d'_re, d'_im
          (i32.store offset=0 (local.get $po) (i32.add (local.get $t1r) (local.get $t2r)))
          (i32.store offset=4 (local.get $po) (i32.add (local.get $t1i) (local.get $t2i)))
          (i32.store offset=8 (local.get $po) (i32.sub (local.get $t1r) (local.get $t2r)))
          (i32.store offset=12 (local.get $po) (i32.sub (local.get $t1i) (local.get $t2i))))
        (else
          (if (i32.eq (local.get $axis) (i32.const 1))
            (then
              ;; axis 2: p = (u_re(m) + d_im(m), u_im(m) - d_re(m)); q = (u_re(p) - d_im(p), u_im(p) + d_re(p))
              ;;    held as a = p and b = q; then u' = a + b, d'_re = b_im - a_im, d'_im = a_re - b_re
              (local.set $ar (i32.add (local.get $mur) (local.get $mdi)))
              (local.set $ai (i32.sub (local.get $mui) (local.get $mdr)))
              (local.set $br (i32.sub (local.get $pur) (local.get $pdi)))
              (local.set $bi (i32.add (local.get $pui) (local.get $pdr)))
              (i32.store offset=0 (local.get $po) (i32.add (local.get $ar) (local.get $br)))
              (i32.store offset=4 (local.get $po) (i32.add (local.get $ai) (local.get $bi)))
              (i32.store offset=8 (local.get $po) (i32.sub (local.get $bi) (local.get $ai)))
              (i32.store offset=12 (local.get $po) (i32.sub (local.get $ar) (local.get $br))))
            (else
              ;; axis 3: u' = u(m); d' = d(p)
              ;;    no halving on this axis, so no factor is dropped; values move unchanged
              (i32.store offset=0 (local.get $po) (local.get $mur))
              (i32.store offset=4 (local.get $po) (local.get $mui))
              (i32.store offset=8 (local.get $po) (local.get $pdr))
              (i32.store offset=12 (local.get $po) (local.get $pdi))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next)))
  ;; copy XS3 to XC3, one i32 at a time
  ;;    131072 values = 32768 sites x 4; one pass copies one i32; tested at the top.
  (local.set $i (i32.const 0))
  (local.set $end (i32.shl (global.get $XN3) (i32.const 2)))
  (block $dc
    (loop $lc
      (br_if $dc (i32.ge_u (local.get $i) (local.get $end)))
      (i32.store
        (i32.add (global.get $XC3) (i32.shl (local.get $i) (i32.const 2)))
        (i32.load (i32.add (global.get $XS3) (i32.shl (local.get $i) (i32.const 2)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lc))))

;; x3_init (export): start the exact walk: XC3 and XS3 zeroed, the centre's u_re = 1, x3_t = 0
;; (SPEC_S1 4; referee `Exact3::init`).
;; Writes XC3, XS3 (524288 bytes each, by i32), header x3_t @172.
(func $x3_init (export "x3_init")
  (local $p i32) (local $end i32)
  ;; zero XC3: one pass stores one i32; tested at the top
  (local.set $p (global.get $XC3))
  (local.set $end (i32.add (global.get $XC3) (i32.shl (global.get $XN3) (i32.const 4))))
  (block $d0
    (loop $l0
      (br_if $d0 (i32.ge_u (local.get $p) (local.get $end)))
      (i32.store (local.get $p) (i32.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 4)))
      (br $l0)))
  ;; zero XS3, the same way
  (local.set $p (global.get $XS3))
  (local.set $end (i32.add (global.get $XS3) (i32.shl (global.get $XN3) (i32.const 4))))
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $p) (local.get $end)))
      (i32.store (local.get $p) (i32.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 4)))
      (br $l1)))
  ;; centre site 16 + 32 (16 + 32 * 16) = 16912: u_re = 1
  (i32.store offset=0
    (i32.add (global.get $XC3) (i32.shl (i32.const 16912) (i32.const 4)))
    (i32.const 1))
  (i32.store (i32.const 172) (i32.const 0)))   ;; x3_t = 0

;; x3_step (export): one frame in integers, S_1(1) S_2(1) S_3(2) S_2(1) S_1(1), then x3_t + 1
;; (SPEC_S1 4; referee `Exact3::step`; Lean `frame 0`). Does nothing once x3_t >= 7.
;; Reads and writes XC3, XS3, header x3_t @172.
;; one frame: S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)
(func $x3_step (export "x3_step")
  (if (i32.ge_s (i32.load (i32.const 172)) (i32.const 7)) (then (return)))
  ;; THE TRAVEL: axes 1 2 3 2 1 (here 0 1 2 1 0), sizes 1 1 2 1 1 half-cells
  (call $x3_sub (i32.const 0) (i32.const 1))
  (call $x3_sub (i32.const 1) (i32.const 1))
  (call $x3_sub (i32.const 2) (i32.const 2))
  (call $x3_sub (i32.const 1) (i32.const 1))
  (call $x3_sub (i32.const 0) (i32.const 1))
  (i32.store (i32.const 172) (i32.add (i32.load (i32.const 172)) (i32.const 1))))   ;; x3_t

;; x3_norm -> i64 (export): the sum of the squares of all 131072 integers, each widened to i64 before
;; it is squared; it equals 2^(8t) exactly (SPEC_S1 4; gate Y1; referee `Exact3::norm`).
;; Reads XC3.  Sum order: i = 0 .. 131071 over the i32 values in memory order (site by site, u_re,
;; u_im, d_re, d_im), from 0. $i and $s start at 0 (locals start at zero).
;; Must not break: the widening before the square (plant exact_unwidened, gate Y1): a value larger
;; than 46340 in size squares past i32, and the norm at frame 7 is 2^56.
(func $x3_norm (export "x3_norm") (result i64)
  (local $i i32) (local $end i32) (local $s i64) (local $v i64)
  (local.set $end (i32.shl (global.get $XN3) (i32.const 2)))
  ;; one pass adds one square; tested at the top
  (block $dn
    (loop $ln
      (br_if $dn (i32.ge_u (local.get $i) (local.get $end)))
      (local.set $v (i64.extend_i32_s
        (i32.load (i32.add (global.get $XC3) (i32.shl (local.get $i) (i32.const 2))))))
      (local.set $s (i64.add (local.get $s) (i64.mul (local.get $v) (local.get $v))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $ln)))
  (local.get $s))

;; x3_t -> i32 (export): the frames taken (SPEC_S1 4; referee `Exact3::t`). Reads header x3_t @172.
(func $x3_t (export "x3_t") (result i32)
  (i32.load (i32.const 172)))

;; x3_digest -> i64 (export): FNV-1a 64 (SPEC.md 7) over XC3's 524288 bytes, byte by byte (SPEC_S1 4;
;; referee `Exact3::digest`). Reads XC3.
;; FNV-1a 64 over XC3's 524288 bytes
(func $x3_digest (export "x3_digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (global.get $XC3))
  (local.set $end (i32.add (global.get $XC3) (i32.shl (global.get $XN3) (i32.const 4))))
  ;; one pass folds one byte: h <- (h xor byte) * prime; tested at the top
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul
          (i64.xor (local.get $h) (i64.load8_u (local.get $p)))
          (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l1)))
  (local.get $h))
