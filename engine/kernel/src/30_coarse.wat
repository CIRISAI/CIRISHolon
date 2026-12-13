;; =====================================================================================================
;; 30_coarse.wat -- tier S0, the coarse law: the walk's limit shape.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   After many frames the walk's cloud takes a fixed shape that only stretches: at frame t, the share
;;   of the thing found within x t cells of the start is the same curve for every t. This file computes
;;   that curve, and from it how much of the thing sits in any run of cells, without stepping the walk
;;   at all. A coarse view draws these shares in place of the cells.
;;
;; WHY IT EXISTS.
;;   When the view is coarse (20_acuity.wat) the cells are banked and the marks still have to show
;;   where the thing is. The coarse law gives each bin of cells its mass in closed form. Gate K3 reads
;;   it: the second moment over t^2 at frame 300 is 0.564117 against 1 - b = 0.564110 at a = 0.9, and
;;   the kernel's atan, cumulative and bin masses match the referee through the coarse mark bytes
;;   (S0_RESULTS.md; SPEC.md 10, script zoom(a)).
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 1, "space and time come in pieces" (engine/crates/holon-draw-ladder/src/story.rs, scene 1):
;;   the zoomed-out cloud of the one-axis walk. No rung loads this kernel today; scene 1 draws from
;;   holon_closure::walk3::Walk3. Straight line step 1: the cloud holds nothing beyond x = a, inside
;;   the one cell per frame of light (a <= 1).
;;
;; LEAN.    none found (Konno's limit law is not in lean/CIRISHolon).
;;
;; SPEC.    engine/kernel/SPEC.md section 5 (the coarse law); section 3 (header a @16, b @24, t @8).
;; REFEREE. engine/crates/holon-kernel-ref/src/coarse.rs, `atan`, `cdf`, `bin_mass`, operation for
;;          operation. Bit for bit. The limit law is Konno's: in x = j / t the density for this coin and
;;          this start is b / (pi (1 - x^2) sqrt(a^2 - x^2)) on |x| < a (SPEC.md 5). $atan is fdlibm's
;;          s_atan.c (Sun Microsystems), written once here and once in the referee.
;;
;; MEMORY IT OWNS. none. Reads header (base 0) t @8, a @16, b @24 (written by 10_walk.wat's init).
;;
;; CALLS.     nothing outside this fragment. Reads global $INV_PI (00_memory).
;; CALLED BY. 40_marks.wat: $bin_mass (from $marks_coarse).
;; EXPORTS.   none.
;; CERTIFIED. engine/kernel/S0_RESULTS.md (K3); pins.sha256; gate.mjs; plants.sh coarse_wrong_coin
;;          (the cumulative reads b where a belongs; K3 red).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every operation is the referee's, in the referee's order: the polynomials are Horner forms nested
;;   exactly as written (s1 in the even coefficients times z, s2 in the odd ones times w), the
;;   reduction formulas are the four of s_atan.c, and the final sum is hi minus ((xx (s1 + s2) - lo)
;;   minus xx). No regrouping, no fused multiply-add, no host atan. The branch thresholds are exact
;;   binary numbers, so the tests on |x| equal fdlibm's tests on the high word.
;;
;; CONSTANTS. (every one is written by its exact bits; decimals are the shortest round trip)
;;   Branch thresholds on |x|: 2^66 (hex float), 2^-29 (hex float), 0.4375 = 7/16, 0.6875 = 11/16,
;;     1.1875 = 19/16, 2.4375 = 39/16 (all exact in binary).
;;   atanhi[id], atanlo[id]: atan at the reduction point, split into a high part and a low part that
;;     carries the rounding error of the high part (fdlibm):
;;     id 0, point 1/2:   hi bits 0x3FDDAC670561BB4F = 0.4636476090008061 (atan 1/2),
;;                        lo bits 0x3C7A2B7F222F65E2 = 2.2698777452961687e-17
;;     id 1, point 1:     hi bits 0x3FE921FB54442D18 = 0.7853981633974483 (pi/4),
;;                        lo bits 0x3C81A62633145C07 = 3.061616997868383e-17
;;     id 2, point 3/2:   hi bits 0x3FEF730BD281F69B = 0.982793723247329 (atan 3/2),
;;                        lo bits 0x3C7007887AF0CBBD = 1.3903311031230998e-17
;;     id 3, point inf:   hi bits 0x3FF921FB54442D18 = 1.5707963267948966 (pi/2),
;;                        lo bits 0x3C91A62633145C07 = 6.123233995736766e-17
;;   aT0 to aT10, the eleven coefficients of atan(x) = x - x (s1 + s2) on [-7/16, 7/16] (fdlibm):
;;     aT0  0x3FD555555555550D =  0.3333333333333293     aT1  0xBFC999999998EBC4 = -0.19999999999876483
;;     aT2  0x3FC24924920083FF =  0.14285714272503466    aT3  0xBFBC71C6FE231671 = -0.11111110405462356
;;     aT4  0x3FB745CDC54C206E =  0.09090887133436507    aT5  0xBFB3B0F2AF749A6D = -0.0769187620504483
;;     aT6  0x3FB10D66A0D03D51 =  0.06661073137387531    aT7  0xBFADDE2D52DEFD9A = -0.058335701337905735
;;     aT8  0x3FA97B4B24760DEB =  0.049768779946159324   aT9  0xBFA2B4442C6A6C2F = -0.036531572744216916
;;     aT10 0x3F90AD3AE322DA11 =  0.016285820115365782
;;   $INV_PI = 1/pi (00_memory.wat). 0.5, 1.0, 1.5, 2.0, -1.0: short decimals, exact.
;; =====================================================================================================

;; $atan(x) -> f64: the arctangent, fdlibm s_atan.c (SPEC.md 5; referee `coarse::atan`).
;;   x: any f64 but NaN. The cumulative passes finite values; an infinite x takes the huge branch and
;;      gives plus or minus pi/2.
;; Result: atan x in radians, in [-pi/2, pi/2].
;; Reads nothing. Writes nothing.
;; Must not break: the reduction picks id from |x| exactly as s_atan.c; the result for id 0 to 3 is
;; hi - ((xx (s1 + s2) - lo) - xx), signed at the end.
(func $atan (param $x f64) (result f64)
  (local $ax f64) (local $xx f64) (local $z f64) (local $w f64)
  (local $s1 f64) (local $s2 f64) (local $hi f64) (local $lo f64)
  (local $id i32) (local $neg i32) (local $r f64)
  ;; ax = |x|; neg = 1 if x < 0 (a -0.0 counts as not negative, as in the referee)
  (local.set $ax (f64.abs (local.get $x)))
  (local.set $neg (f64.lt (local.get $x) (f64.const 0)))
  ;; huge: |x| >= 2^66 -> atanhi[3] + atanlo[3], signed
  (if (f64.ge (local.get $ax) (f64.const 0x1p66))
    (then
      (local.set $r (f64.add
        (f64.reinterpret_i64 (i64.const 0x3FF921FB54442D18))     ;; atanhi[3]
        (f64.reinterpret_i64 (i64.const 0x3C91A62633145C07))))   ;; atanlo[3]
      (if (local.get $neg) (then (local.set $r (f64.neg (local.get $r)))))
      (return (local.get $r))))
  ;; argument reduction: xx is the reduced argument, id the reduction point (-1 for none)
  (local.set $xx (local.get $x))
  (if (f64.lt (local.get $ax) (f64.const 0.4375))
    (then
      ;; tiny: |x| < 2^-29 -> x (atan x = x to the last bit)
      (if (f64.lt (local.get $ax) (f64.const 0x1p-29))
        (then (return (local.get $x))))
      ;; |x| < 7/16: no reduction, the polynomial on x itself
      (local.set $id (i32.const -1)))
    (else
      (if (f64.lt (local.get $ax) (f64.const 1.1875))
        (then
          (if (f64.lt (local.get $ax) (f64.const 0.6875))
            (then
              ;; 7/16 <= |x| < 11/16: about 1/2
              (local.set $id (i32.const 0))
              ;; (2.0*ax - 1.0) / (2.0 + ax)
              (local.set $xx (f64.div
                (f64.sub (f64.mul (f64.const 2) (local.get $ax)) (f64.const 1))
                (f64.add (f64.const 2) (local.get $ax)))))
            (else
              ;; 11/16 <= |x| < 19/16: about 1
              (local.set $id (i32.const 1))
              ;; (ax - 1.0) / (ax + 1.0)
              (local.set $xx (f64.div
                (f64.sub (local.get $ax) (f64.const 1))
                (f64.add (local.get $ax) (f64.const 1)))))))
        (else
          (if (f64.lt (local.get $ax) (f64.const 2.4375))
            (then
              ;; 19/16 <= |x| < 39/16: about 3/2
              (local.set $id (i32.const 2))
              ;; (ax - 1.5) / (1.0 + 1.5*ax)
              (local.set $xx (f64.div
                (f64.sub (local.get $ax) (f64.const 1.5))
                (f64.add (f64.const 1) (f64.mul (f64.const 1.5) (local.get $ax))))))
            (else
              ;; 39/16 <= |x| < 2^66: about infinity
              (local.set $id (i32.const 3))
              ;; -1.0 / ax
              (local.set $xx (f64.div (f64.const -1) (local.get $ax)))))))))
  ;; z = xx*xx, w = z*z
  (local.set $z (f64.mul (local.get $xx) (local.get $xx)))
  (local.set $w (f64.mul (local.get $z) (local.get $z)))
  ;; s1 = z*(aT0 + w*(aT2 + w*(aT4 + w*(aT6 + w*(aT8 + w*aT10)))))
  ;;    Horner in w, innermost first; bits of each coefficient in the header's CONSTANTS.
  (local.set $s1 (f64.mul (local.get $z)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FD555555555550D))            ;; aT0
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FC24924920083FF))            ;; aT2
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FB745CDC54C206E))            ;; aT4
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FB10D66A0D03D51))            ;; aT6
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FA97B4B24760DEB))            ;; aT8
    (f64.mul (local.get $w)
             (f64.reinterpret_i64 (i64.const 0x3F90AD3AE322DA11)))))))))))))) ;; aT10
  ;; s2 = w*(aT1 + w*(aT3 + w*(aT5 + w*(aT7 + w*aT9))))
  ;;    Horner in w, innermost first.
  (local.set $s2 (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFC999999998EBC4))            ;; aT1
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFBC71C6FE231671))            ;; aT3
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFB3B0F2AF749A6D))            ;; aT5
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFADDE2D52DEFD9A))            ;; aT7
    (f64.mul (local.get $w)
             (f64.reinterpret_i64 (i64.const 0xBFA2B4442C6A6C2F))))))))))))     ;; aT9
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

;; $cdf(x) -> f64: the share of the thing at or left of x t cells, at large t (SPEC.md 5; referee
;; `coarse::cdf`). x <= -a: 0; x >= a: 1; else 0.5 + INV_PI * atan((b*x) / sqrt(a*a - x*x)).
;;   x: the position over the frame count, j / t, no unit.
;; Result: a share of one thing, in [0, 1].
;; Reads header a @16, b @24. Writes nothing.
;; Must not break: the operand order of SPEC.md 5, b times x over the square root of (a a minus x x);
;; then INV_PI times the atan, then 0.5 plus that. The derivative of this curve is Konno's density
;; b / (pi (1 - x^2) sqrt(a^2 - x^2)) (with a^2 + b^2 = 1).
(func $cdf (param $x f64) (result f64)
  (local $a f64) (local $b f64)
  (local.set $a (f64.load offset=16 (i32.const 0)))
  (local.set $b (f64.load offset=24 (i32.const 0)))
  ;; outside the cone |x| < a the share is all or nothing
  (if (f64.le (local.get $x) (f64.neg (local.get $a))) (then (return (f64.const 0))))
  (if (f64.ge (local.get $x) (local.get $a)) (then (return (f64.const 1))))
  (f64.add (f64.const 0.5)
    (f64.mul (global.get $INV_PI)
      (call $atan
        (f64.div
          (f64.mul (local.get $b) (local.get $x))
          (f64.sqrt (f64.sub
            (f64.mul (local.get $a) (local.get $a))
            (f64.mul (local.get $x) (local.get $x)))))))))

;; $bin_mass(j0, j1) -> f64: the mass in centred cells j0..=j1 at frame t (SPEC.md 5; referee
;; `coarse::bin_mass`).
;;   j0, j1: the first and last centred cell of the bin, j = i - 300, j0 <= j1.
;; Result: a share of one thing.
;; Reads header t @8, b @24 (and a, b through $cdf). Writes nothing.
;; Must not break: the three cases in this order (t = 0, then b = 0, then the curve); in the photon
;; case the left half is added to the right half; in the curve case the bin is the cell edges
;; j1 + 0.5 and j0 - 0.5 over t, and the result is cdf(upper) minus cdf(lower).
(func $bin_mass (param $j0 i32) (param $j1 i32) (result f64)
  (local $t i64) (local $lo i64) (local $hi i64) (local $ft f64) (local $m1 f64) (local $m2 f64)
  (local.set $t (i64.load offset=8 (i32.const 0)))
  (local.set $lo (i64.extend_i32_s (local.get $j0)))
  (local.set $hi (i64.extend_i32_s (local.get $j1)))
  ;; 1. t = 0: the whole thing is in the start cell; 1.0 if j0 <= 0 <= j1, else 0.0
  (if (i64.eqz (local.get $t))
    (then
      (return (select (f64.const 1) (f64.const 0)
        (i32.and
          (i64.le_s (local.get $lo) (i64.const 0))
          (i64.le_s (i64.const 0) (local.get $hi)))))))
  ;; 2. b = 0, a photon (a = 1): the coin never turns a mover around, so half the thing sits at -t
  ;;    and half at +t, exactly. m1 = 0.5 if j0 <= -t <= j1; m2 = 0.5 if j0 <= t <= j1; m1 + m2.
  (if (f64.eq (f64.load offset=24 (i32.const 0)) (f64.const 0))
    (then
      (local.set $m1 (select (f64.const 0.5) (f64.const 0)
        (i32.and
          (i64.le_s (local.get $lo) (i64.sub (i64.const 0) (local.get $t)))
          (i64.le_s (i64.sub (i64.const 0) (local.get $t)) (local.get $hi)))))
      (local.set $m2 (select (f64.const 0.5) (f64.const 0)
        (i32.and
          (i64.le_s (local.get $lo) (local.get $t))
          (i64.le_s (local.get $t) (local.get $hi)))))
      (return (f64.add (local.get $m1) (local.get $m2)))))
  ;; 3. otherwise: cdf((f64(j1) + 0.5) / f64(t)) - cdf((f64(j0) - 0.5) / f64(t))
  ;;    The bin covers the cells' outer edges, j0 - 0.5 to j1 + 0.5, scaled to x = j / t.
  (local.set $ft (f64.convert_i64_s (local.get $t)))
  (f64.sub
    (call $cdf (f64.div
      (f64.add (f64.convert_i32_s (local.get $j1)) (f64.const 0.5))
      (local.get $ft)))
    (call $cdf (f64.div
      (f64.sub (f64.convert_i32_s (local.get $j0)) (f64.const 0.5))
      (local.get $ft)))))
