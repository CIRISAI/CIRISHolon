;; =====================================================================================================
;; 10_trig.wat -- tier LANDSCAPE, the carried sine, cosine and angle.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The turn of one sub-step is a sine and a cosine; the read's turn is another. The carrier's gap is an
;;   angle read off a point. This file holds the three routines the tier needs, carried here so that the
;;   module calls nothing outside itself: the kernel's own sine and cosine and its own angle.
;;
;; WHY IT EXISTS.
;;   SPEC_LANDSCAPE section 2: the tier is self-contained, as tier COPIES is. Gate G-LS7 checks the
;;   referee's copies of these against the certified routines bit for bit at every argument the table and
;;   the scripts form; G-LS1 checks this fragment against the referee.
;;
;; LADDER AND STRAIGHT LINE.
;;   Scene 17, why light keeps one speed. Straight line step 2 (the beat's turns).
;;
;; LEAN.    none (arithmetic routines).
;;
;; SPEC.    engine/kernel/SPEC_LANDSCAPE.md section 2; SPEC_L1 section 1; SPEC_L2 section 1; SPEC.md 5.
;; REFEREE. engine/crates/holon-kernel-ref/src/landscape.rs, `sincos`, `atan`, `atan2`. Bit for bit.
;;   `$ls_sincos` is b0_loop1's `$l1_sincos` token for token; `$ls_atan` is 30_coarse's `$atan`;
;;   `$ls_atan2` is d0_hand1's `$h1_atan2` (L2's `$b2_atan2`) token for token.
;;
;; MEMORY IT OWNS. none.
;;
;; CALLS.     nothing outside this fragment. Reads $LS_PI, $LS_PIO2, $LS_PILO (00_memory).
;; CALLED BY. 20_walk.wat.
;; EXPORTS.   none.
;; CERTIFIED. engine/kernel/LANDSCAPE_RESULTS.md (G-LS1, G-LS7).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every operation is the certified routine's, in its order. No regrouping, no host trig.
;;
;; CONSTANTS.
;;   The $LS_* polynomial and reduction constants are b1_table_l1's $L1_* globals bit for bit (its
;;   decimals beside each). The atan constants are 30_coarse's, by their bits.
;; =====================================================================================================

(global $LS_INVPIO2 f64 (f64.const 0x1.45f306dc9c883p-1)) ;; 6.36619772367581382433e-01 bits 0x3fe45f306dc9c883
(global $LS_PIO2_1 f64 (f64.const 0x1.921fb54400000p0)) ;; 1.57079632673412561417e+00 bits 0x3ff921fb54400000
(global $LS_PIO2_1T f64 (f64.const 0x1.0b4611a626331p-34)) ;; 6.07710050650619224932e-11 bits 0x3dd0b4611a626331
(global $LS_S1 f64 (f64.const -0x1.5555555555549p-3)) ;; -1.66666666666666324348e-01 bits 0xbfc5555555555549
(global $LS_S2 f64 (f64.const 0x1.111111110f8a6p-7)) ;; 8.33333333332248946124e-03 bits 0x3f8111111110f8a6
(global $LS_S3 f64 (f64.const -0x1.a01a019c161d5p-13)) ;; -1.98412698298579493134e-04 bits 0xbf2a01a019c161d5
(global $LS_S4 f64 (f64.const 0x1.71de357b1fe7dp-19)) ;; 2.75573137070700676789e-06 bits 0x3ec71de357b1fe7d
(global $LS_S5 f64 (f64.const -0x1.ae5e68a2b9cebp-26)) ;; -2.50507602534068634195e-08 bits 0xbe5ae5e68a2b9ceb
(global $LS_S6 f64 (f64.const 0x1.5d93a5acfd57cp-33)) ;; 1.58969099521155010221e-10 bits 0x3de5d93a5acfd57c
(global $LS_C1 f64 (f64.const 0x1.555555555554cp-5)) ;; 4.16666666666666019037e-02 bits 0x3fa555555555554c
(global $LS_C2 f64 (f64.const -0x1.6c16c16c15177p-10)) ;; -1.38888888888741095749e-03 bits 0xbf56c16c16c15177
(global $LS_C3 f64 (f64.const 0x1.a01a019cb1590p-16)) ;; 2.48015872894767294178e-05 bits 0x3efa01a019cb1590
(global $LS_C4 f64 (f64.const -0x1.27e4f809c52adp-22)) ;; -2.75573143513906633035e-07 bits 0xbe927e4f809c52ad
(global $LS_C5 f64 (f64.const 0x1.1ee9ebdb4b1c4p-29)) ;; 2.08757232129817482790e-09 bits 0x3e21ee9ebdb4b1c4
(global $LS_C6 f64 (f64.const -0x1.8fae9be8838d4p-37)) ;; -1.13596475577881948265e-11 bits 0xbda8fae9be8838d4

;; $ls_sincos(x) -> (f64 f64): (sin x, cos x), the turn of one sub-step and the read's turn (SPEC_L1
;; section 1; referee `landscape::sincos`, which is `loop1::sincos`). The FreeBSD and musl kernel sine and
;; cosine without the small-argument shortcut, after a Cody-Waite reduction by pi/2 in two parts.
;;   x: an angle in radians, |x| < 64; a larger one or a NaN traps (unreachable).
;; Result: sin x, then cos x. Reads: the $LS_* globals. Writes: nothing.
;; Must not break: b0_loop1's $l1_sincos token for token.
(func $ls_sincos (param $x f64) (result f64 f64)
  (local $n f64) (local $r f64) (local $w f64) (local $y0 f64) (local $y1 f64)
  (local $z f64) (local $v f64) (local $q f64) (local $ks f64) (local $kc f64)
  (local $ww f64) (local $hz f64) (local $w1 f64) (local $m i32)
  (if (i32.eqz (f64.lt (f64.abs (local.get $x)) (f64.const 64.0))) (then (unreachable)))
  ;; reduce: n = nearest(x 2/pi); r = x - n PIO2_1; w = n PIO2_1T; y0 = r - w; y1 = (r - y0) - w
  (local.set $n (f64.nearest (f64.mul (local.get $x) (global.get $LS_INVPIO2))))
  (local.set $r (f64.sub (local.get $x) (f64.mul (local.get $n) (global.get $LS_PIO2_1))))
  (local.set $w (f64.mul (local.get $n) (global.get $LS_PIO2_1T)))
  (local.set $y0 (f64.sub (local.get $r) (local.get $w)))
  (local.set $y1 (f64.sub (f64.sub (local.get $r) (local.get $y0)) (local.get $w)))
  (local.set $z (f64.mul (local.get $y0) (local.get $y0)))
  ;; ks: v = z y0; q = S2 + z (S3 + z (S4 + z (S5 + z S6)))
  (local.set $v (f64.mul (local.get $z) (local.get $y0)))
  (local.set $q
    (f64.add (global.get $LS_S2)
      (f64.mul (local.get $z)
        (f64.add (global.get $LS_S3)
          (f64.mul (local.get $z)
            (f64.add (global.get $LS_S4)
              (f64.mul (local.get $z)
                (f64.add (global.get $LS_S5) (f64.mul (local.get $z) (global.get $LS_S6))))))))))
  ;; ks = y0 - ((z (0.5 y1 - v q) - y1) - v S1)
  (local.set $ks
    (f64.sub (local.get $y0)
      (f64.sub
        (f64.sub
          (f64.mul (local.get $z)
            (f64.sub (f64.mul (f64.const 0.5) (local.get $y1)) (f64.mul (local.get $v) (local.get $q))))
          (local.get $y1))
        (f64.mul (local.get $v) (global.get $LS_S1)))))
  ;; kc: ww = z z; q = z (C1 + z (C2 + z C3)) + (ww ww) (C4 + z (C5 + z C6))
  (local.set $ww (f64.mul (local.get $z) (local.get $z)))
  (local.set $q
    (f64.add
      (f64.mul (local.get $z)
        (f64.add (global.get $LS_C1)
          (f64.mul (local.get $z)
            (f64.add (global.get $LS_C2) (f64.mul (local.get $z) (global.get $LS_C3))))))
      (f64.mul (f64.mul (local.get $ww) (local.get $ww))
        (f64.add (global.get $LS_C4)
          (f64.mul (local.get $z)
            (f64.add (global.get $LS_C5) (f64.mul (local.get $z) (global.get $LS_C6))))))))
  (local.set $hz (f64.mul (f64.const 0.5) (local.get $z)))
  (local.set $w1 (f64.sub (f64.const 1.0) (local.get $hz)))
  ;; kc = w1 + (((1 - w1) - hz) + (z q - y0 y1))
  (local.set $kc
    (f64.add (local.get $w1)
      (f64.add
        (f64.sub (f64.sub (f64.const 1.0) (local.get $w1)) (local.get $hz))
        (f64.sub (f64.mul (local.get $z) (local.get $q)) (f64.mul (local.get $y0) (local.get $y1))))))
  ;; m = n and 3 on the two's complement of n
  (local.set $m (i32.wrap_i64 (i64.and (i64.trunc_f64_s (local.get $n)) (i64.const 3))))
  ;; m = 0: (ks, kc); 1: (kc, -ks); 2: (-ks, -kc); 3: (-kc, ks)
  (block $m3
    (block $m2
      (block $m1
        (block $m0
          (br_table $m0 $m1 $m2 $m3 (local.get $m)))
        (return (local.get $ks) (local.get $kc)))
      (return (local.get $kc) (f64.neg (local.get $ks))))
    (return (f64.neg (local.get $ks)) (f64.neg (local.get $kc))))
  (f64.neg (local.get $kc))
  (local.get $ks))

;; $ls_atan(x) -> f64: the arctangent, fdlibm s_atan.c (SPEC.md 5; referee `landscape::atan`, which is
;; `coarse::atan`). 30_coarse's $atan token for token.
;;   x: any f64 but NaN.
;; Result: atan x in radians. Reads nothing. Writes nothing.
;; Must not break: the reduction picks id from |x| exactly as s_atan.c; the result for id 0 to 3 is
;; hi - ((xx (s1 + s2) - lo) - xx), signed at the end.
(func $ls_atan (param $x f64) (result f64)
  (local $ax f64) (local $xx f64) (local $z f64) (local $w f64)
  (local $s1 f64) (local $s2 f64) (local $hi f64) (local $lo f64)
  (local $id i32) (local $neg i32) (local $r f64)
  (local.set $ax (f64.abs (local.get $x)))
  (local.set $neg (f64.lt (local.get $x) (f64.const 0)))
  ;; huge: |x| >= 2^66 -> atanhi[3] + atanlo[3], signed
  (if (f64.ge (local.get $ax) (f64.const 0x1p66))
    (then
      (local.set $r (f64.add
        (f64.reinterpret_i64 (i64.const 0x3FF921FB54442D18))
        (f64.reinterpret_i64 (i64.const 0x3C91A62633145C07))))
      (if (local.get $neg) (then (local.set $r (f64.neg (local.get $r)))))
      (return (local.get $r))))
  ;; argument reduction: xx is the reduced argument, id the reduction point (-1 for none)
  (local.set $xx (local.get $x))
  (if (f64.lt (local.get $ax) (f64.const 0.4375))
    (then
      (if (f64.lt (local.get $ax) (f64.const 0x1p-29))
        (then (return (local.get $x))))
      (local.set $id (i32.const -1)))
    (else
      (if (f64.lt (local.get $ax) (f64.const 1.1875))
        (then
          (if (f64.lt (local.get $ax) (f64.const 0.6875))
            (then
              (local.set $id (i32.const 0))
              (local.set $xx (f64.div
                (f64.sub (f64.mul (f64.const 2) (local.get $ax)) (f64.const 1))
                (f64.add (f64.const 2) (local.get $ax)))))
            (else
              (local.set $id (i32.const 1))
              (local.set $xx (f64.div
                (f64.sub (local.get $ax) (f64.const 1))
                (f64.add (local.get $ax) (f64.const 1)))))))
        (else
          (if (f64.lt (local.get $ax) (f64.const 2.4375))
            (then
              (local.set $id (i32.const 2))
              (local.set $xx (f64.div
                (f64.sub (local.get $ax) (f64.const 1.5))
                (f64.add (f64.const 1) (f64.mul (f64.const 1.5) (local.get $ax))))))
            (else
              (local.set $id (i32.const 3))
              (local.set $xx (f64.div (f64.const -1) (local.get $ax)))))))))
  (local.set $z (f64.mul (local.get $xx) (local.get $xx)))
  (local.set $w (f64.mul (local.get $z) (local.get $z)))
  ;; s1 = z (aT0 + w (aT2 + w (aT4 + w (aT6 + w (aT8 + w aT10)))))
  (local.set $s1 (f64.mul (local.get $z)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FD555555555550D))
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FC24924920083FF))
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FB745CDC54C206E))
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FB10D66A0D03D51))
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FA97B4B24760DEB))
    (f64.mul (local.get $w)
             (f64.reinterpret_i64 (i64.const 0x3F90AD3AE322DA11))))))))))))))
  ;; s2 = w (aT1 + w (aT3 + w (aT5 + w (aT7 + w aT9))))
  (local.set $s2 (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFC999999998EBC4))
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFBC71C6FE231671))
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFB3B0F2AF749A6D))
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFADDE2D52DEFD9A))
    (f64.mul (local.get $w)
             (f64.reinterpret_i64 (i64.const 0xBFA2B4442C6A6C2F))))))))))))
  ;; id < 0: x - x*(s1+s2)
  ;;    No reduction: the sign is already in xx = x, so no sign is applied.
  (if (i32.lt_s (local.get $id) (i32.const 0))
    (then
      (return (f64.sub (local.get $xx)
        (f64.mul (local.get $xx) (f64.add (local.get $s1) (local.get $s2)))))))
  ;; atanhi[id], atanlo[id]
  ;;    The four table entries, written by their bits (header CONSTANTS); exactly one branch is taken.
  (if (i32.eq (local.get $id) (i32.const 0))
    (then
      (local.set $hi (f64.reinterpret_i64 (i64.const 0x3FDDAC670561BB4F)))
      (local.set $lo (f64.reinterpret_i64 (i64.const 0x3C7A2B7F222F65E2)))))
  (if (i32.eq (local.get $id) (i32.const 1))
    (then
      (local.set $hi (f64.reinterpret_i64 (i64.const 0x3FE921FB54442D18)))
      (local.set $lo (f64.reinterpret_i64 (i64.const 0x3C81A62633145C07)))))
  (if (i32.eq (local.get $id) (i32.const 2))
    (then
      (local.set $hi (f64.reinterpret_i64 (i64.const 0x3FEF730BD281F69B)))
      (local.set $lo (f64.reinterpret_i64 (i64.const 0x3C7007887AF0CBBD)))))
  (if (i32.eq (local.get $id) (i32.const 3))
    (then
      (local.set $hi (f64.reinterpret_i64 (i64.const 0x3FF921FB54442D18)))
      (local.set $lo (f64.reinterpret_i64 (i64.const 0x3C91A62633145C07)))))
  ;; r = hi - ((xx*(s1+s2) - lo) - xx)
  ;;    The reduction used |x|, so the sign is applied last.
  (local.set $r (f64.sub (local.get $hi)
    (f64.sub
      (f64.sub (f64.mul (local.get $xx) (f64.add (local.get $s1) (local.get $s2))) (local.get $lo))
      (local.get $xx))))
  (if (local.get $neg) (then (local.set $r (f64.neg (local.get $r)))))
  (local.get $r))

;; $ls_atan2(y, x) -> f64: the angle of the point (x, y), fdlibm e_atan2.c (SPEC_L2 section 1;
;; d0_hand1's $h1_atan2 token for token but on the branch k > 60, where the quadrant is kept as SPEC_L2
;; section 1 and bk_trig::atan2_k keep it (amendment 2); referee `landscape::atan2`, which is
;; `bk_trig::atan2_k`, bit for bit). Called with y = sn >= +0.0 and x = cs: the result is Phi in [0, pi].
;; Result: radians. Reads $LS_PI, $LS_PIO2, $LS_PILO. Calls $ls_atan.
;; Must not break: fdlibm's branch order and its two-step pi - (z - pi_lo).
(func $ls_atan2 (param $y f64) (param $x f64) (result f64)
  (local $hx i32) (local $lx i32) (local $hy i32) (local $ly i32) (local $ix i32) (local $iy i32)
  (local $m i32) (local $k i32) (local $z f64)
  ;; the high and low words of x and y, their magnitudes, and the quadrant m: bit 0 the sign of y,
  ;; bit 1 the sign of x
  (local.set $hx (i32.wrap_i64 (i64.shr_u (i64.reinterpret_f64 (local.get $x)) (i64.const 32))))
  (local.set $lx (i32.wrap_i64 (i64.reinterpret_f64 (local.get $x))))
  (local.set $hy (i32.wrap_i64 (i64.shr_u (i64.reinterpret_f64 (local.get $y)) (i64.const 32))))
  (local.set $ly (i32.wrap_i64 (i64.reinterpret_f64 (local.get $y))))
  (local.set $ix (i32.and (local.get $hx) (i32.const 0x7fffffff)))
  (local.set $iy (i32.and (local.get $hy) (i32.const 0x7fffffff)))
  (local.set $m (i32.or (i32.and (i32.shr_s (local.get $hy) (i32.const 31)) (i32.const 1))
                        (i32.and (i32.shr_s (local.get $hx) (i32.const 30)) (i32.const 2))))
  ;; y is zero: y itself when x has no sign bit, pi for y = +0 and x negative, -pi for y = -0
  (if (i32.eqz (i32.or (local.get $iy) (local.get $ly)))
    (then
      (if (i32.lt_u (local.get $m) (i32.const 2)) (then (return (local.get $y))))
      (if (i32.eq (local.get $m) (i32.const 2)) (then (return (global.get $LS_PI))))
      (return (f64.neg (global.get $LS_PI)))))
  ;; x is zero and y is not: pi / 2 with y's sign
  (if (i32.eqz (i32.or (local.get $ix) (local.get $lx)))
    (then
      (if (i32.lt_s (local.get $hy) (i32.const 0)) (then (return (f64.neg (global.get $LS_PIO2)))))
      (return (global.get $LS_PIO2))))
  ;; k: the difference of the binary exponents of y and x; z: the angle in the first quadrant
  (local.set $k (i32.shr_s (i32.sub (local.get $iy) (local.get $ix)) (i32.const 20)))
  (if (i32.gt_s (local.get $k) (i32.const 60))
    (then
      ;; the quadrant is kept (SPEC_L2 section 1, SPEC_LANDSCAPE amendment 2), as bk_trig::atan2_k
      (local.set $z (f64.add (global.get $LS_PIO2) (f64.mul (f64.const 0.5) (global.get $LS_PILO)))))
    (else
      (if (i32.and (i32.lt_s (local.get $hx) (i32.const 0)) (i32.lt_s (local.get $k) (i32.const -60)))
        (then (local.set $z (f64.const 0.0)))
        (else (local.set $z (call $ls_atan (f64.abs (f64.div (local.get $y) (local.get $x)))))))))
  ;; the quadrant: m 0 z, m 1 -z, m 2 pi - (z - pi_lo), m 3 (z - pi_lo) - pi
  (if (i32.eqz (local.get $m)) (then (return (local.get $z))))
  (if (i32.eq (local.get $m) (i32.const 1)) (then (return (f64.neg (local.get $z)))))
  (if (i32.eq (local.get $m) (i32.const 2))
    (then (return (f64.sub (global.get $LS_PI) (f64.sub (local.get $z) (global.get $LS_PILO))))))
  (f64.sub (f64.sub (local.get $z) (global.get $LS_PILO)) (global.get $LS_PI)))
