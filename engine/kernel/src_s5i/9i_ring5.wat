;; =====================================================================================================
;; 9i_ring5.wat -- tier S5i, the ring of copies.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   P copies of a column of rigid molecules walk as one ring. Each nucleus is tied to itself in the next copy
;;   by a spring that its mass and the unit of action fix. The mean over the copies is the quantum mean. This
;;   fragment holds the springs, the mover, the bath, the readings of energy and push, and the part of the
;;   count that P copies hold. A ring has at least three copies.
;;
;; WHY IT EXISTS.
;;   briefs/RING.md (brief 35): the exact referee of the nuclei's motion, read beside the count and the spread
;;   walk. gate5i.mjs reads it (I0 to I5), and ring5i.mjs walks it with the passes of a law's module.
;;
;; LADDER AND STRAIGHT LINE. none.
;; LEAN.    none.
;; SPEC.    briefs/RING.md section 4, B2 to B9.
;; REFEREE. engine/crates/holon-kernel-ref/src/ring5i.rs: `Ring::i_law`, `i_open`, `i_one`, `i_hold`, `i_move`,
;;          `i_seat`, `i_well`, `i_field`, `i_walk`, `i_read`, `i_spread`, `i_push`, `i_free`, `i_const`,
;;          `i_digest`, and the free `i_part`, `i_all`, `exp`, `ln`, `sin`, `mode`. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat). All of it; the layout stands in 00_memory.wat.
;;
;; CALLS. none.   CALLED BY. none.
;; EXPORTS. i_law i_open i_one i_hold i_move i_seat i_well i_field i_walk i_read i_spread i_push i_free i_const
;;          i_part i_all i_why i_refusals i_steps i_digest i_r i_v i_f i_e i_w.
;; CERTIFIED. pins5i.json, pins5i.sha256, gate5i.mjs, plants5i.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every sum runs from 0.0 in the order written: copies, molecules, nuclei, x y z ascending. One copy's
;;   travel is S5's own ($m_step, $m_con of src_s5s/99_water5.wat): the same operations in the same order, so
;;   that one copy is S5's step by bits. A ring's travel is $i_glide, the same places within S5's bound on an
;;   arm. The bath draws in the order copies, molecules, nuclei, x y z.
;;
;; CONSTANTS.
;;   0x1.1072c479b44f6p-7 = 0.0083144626, K_B, kJ/mol a kelvin, S5's own.
;;   0x1.c7b8dcf4623d1p+10 = 1822.888486, the electron masses in one mass unit, the count's own.
;;   0x1.921fb54442d18p+1 = pi. 0x1.62e42fefa39efp-1 = ln 2. 0x1.6a09e667f3bcdp+0 = the square root of 2.
;;   0x1p-31 and 0x1.6a09e667f3bcdp-32 = the square root of 2 over 2^32, a draw's two widths, each by a coin:
;;     a sum of four whole draws less its mean, times one of them, has variance 1 and a Gaussian's fourth
;;     moment, 3. 8589934590 = twice 2^32 - 1, that mean.
;;   0x1.dea23f81bd5d6p+4 = 18.015 x 1.66053907, a molecule in g/cm3 times a cubic angstrom.
;;   0x1.9f228013965fdp+10 = 1660.53906717, MPa in one kJ/mol a cubic angstrom.
;;   0x1.19799812dea11p-40 = 1e-12, S5's bound on an arm. 200, S5's sweeps. 50, the glide's steps: a step
;;     takes the arms' error to under its twentieth part. 0x1.0c6f7a0b5ed8dp-20 = 1e-6.
;;   0x9E3779B9, 0x12345678, 0x9ABCDEF1: the generator's three fixed words beside the seed. 16 draws are let go.
;;   0xcbf29ce484222325 and 0x100000001b3: the digest's start and its prime.
;; =====================================================================================================
(global $i_ACCEL f64 (f64.const 100.0))
(global $i_KB f64 (f64.const 0x1.1072c479b44f6p-7))
(global $i_ME f64 (f64.const 0x1.c7b8dcf4623d1p+10))
(global $i_PI f64 (f64.const 0x1.921fb54442d18p+1))
(global $i_LN2 f64 (f64.const 0x1.62e42fefa39efp-1))
(global $i_SQRT2 f64 (f64.const 0x1.6a09e667f3bcdp+0))
(global $i_K1 f64 (f64.const 0x1.6a09e667f3bcdp-32))
(global $i_MASS f64 (f64.const 0x1.dea23f81bd5d6p+4))
(global $i_MPA f64 (f64.const 0x1.9f228013965fdp+10))
(global $i_TOL f64 (f64.const 0x1.19799812dea11p-40))

;; ---------------------------------------------------------------------------------------------
;; the series (RING.md B8)

;; $i_exp(x) -> f64: the exponential: x = k ln 2 + r, fourteen terms in r from the last, times 2^k.
;; 0.0 under -700, infinity over 700.
(func $i_exp (param $x f64) (result f64)
  (local $k f64) (local $r f64) (local $p f64) (local $j i32)
  (if (f64.lt (local.get $x) (f64.const -700.0)) (then (return (f64.const 0.0))))
  (if (f64.gt (local.get $x) (f64.const 700.0)) (then (return (f64.const inf))))
  (local.set $k (f64.nearest (f64.div (local.get $x) (global.get $i_LN2))))
  (local.set $r (f64.sub (local.get $x) (f64.mul (local.get $k) (global.get $i_LN2))))
  (local.set $p (f64.const 1.0))
  (local.set $j (i32.const 14))
  (loop $term
    (local.set $p
      (f64.add (f64.const 1.0)
        (f64.div (f64.mul (local.get $r) (local.get $p)) (f64.convert_i32_s (local.get $j)))))
    (br_if $term (i32.gt_s (local.tee $j (i32.sub (local.get $j) (i32.const 1))) (i32.const 0))))
  (f64.mul (local.get $p)
    (f64.reinterpret_i64
      (i64.shl (i64.add (i64.trunc_f64_s (local.get $k)) (i64.const 1023)) (i64.const 52)))))

;; $i_ln(x) -> f64: the logarithm of a positive normal number: x = m 2^e, m brought under the square root of 2,
;; s = (m - 1) / (m + 1), twelve terms in s^2 from the last: e ln 2 + (2 s) (1 + s^2/3 + ... + s^22/23).
(func $i_ln (param $x f64) (result f64)
  (local $bits i64) (local $e i64) (local $m f64) (local $s f64) (local $z f64) (local $q f64) (local $d i32)
  (local.set $bits (i64.reinterpret_f64 (local.get $x)))
  (local.set $e
    (i64.sub (i64.and (i64.shr_u (local.get $bits) (i64.const 52)) (i64.const 0x7ff)) (i64.const 1023)))
  (local.set $m
    (f64.reinterpret_i64
      (i64.or (i64.and (local.get $bits) (i64.const 0x000fffffffffffff)) (i64.const 0x3ff0000000000000))))
  (if (f64.gt (local.get $m) (global.get $i_SQRT2))
    (then
      (local.set $m (f64.mul (local.get $m) (f64.const 0.5)))
      (local.set $e (i64.add (local.get $e) (i64.const 1)))))
  (local.set $s
    (f64.div (f64.sub (local.get $m) (f64.const 1.0)) (f64.add (local.get $m) (f64.const 1.0))))
  (local.set $z (f64.mul (local.get $s) (local.get $s)))
  (local.set $q (f64.div (f64.const 1.0) (f64.const 23.0)))
  (local.set $d (i32.const 21))
  (loop $term
    (local.set $q
      (f64.add (f64.div (f64.const 1.0) (f64.convert_i32_s (local.get $d)))
        (f64.mul (local.get $z) (local.get $q))))
    (br_if $term (i32.ge_s (local.tee $d (i32.sub (local.get $d) (i32.const 2))) (i32.const 3))))
  (local.set $q (f64.add (f64.const 1.0) (f64.mul (local.get $z) (local.get $q))))
  (f64.add
    (f64.mul (f64.convert_i64_s (local.get $e)) (global.get $i_LN2))
    (f64.mul (f64.mul (f64.const 2.0) (local.get $s)) (local.get $q))))

;; $i_sin(y) -> f64: the sine of y in 0 to pi/2: y (1 - y^2/(2 3) (1 - y^2/(4 5) (...))), twelve terms.
(func $i_sin (param $y f64) (result f64)
  (local $z f64) (local $p f64) (local $j i32)
  (local.set $z (f64.mul (local.get $y) (local.get $y)))
  (local.set $p (f64.const 1.0))
  (local.set $j (i32.const 11))
  (loop $term
    (local.set $p
      (f64.sub (f64.const 1.0)
        (f64.div (f64.mul (local.get $z) (local.get $p))
          (f64.convert_i32_s
            (i32.mul (i32.shl (local.get $j) (i32.const 1))
              (i32.add (i32.shl (local.get $j) (i32.const 1)) (i32.const 1)))))))
    (br_if $term (i32.gt_s (local.tee $j (i32.sub (local.get $j) (i32.const 1))) (i32.const 0))))
  (f64.mul (local.get $y) (local.get $p)))

;; $i_mode(k, p) -> f64: l_k = 4 P^2 sin^2(pi k / P), the square of the ring's k-th frequency over (kT/hbar)^2.
;; k over P/2 is read as P - k, the same sine.
(func $i_mode (param $k i32) (param $p i32) (result f64)
  (local $pf f64) (local $s f64)
  (if (i32.gt_s (i32.shl (local.get $k) (i32.const 1)) (local.get $p))
    (then (local.set $k (i32.sub (local.get $p) (local.get $k)))))
  (local.set $pf (f64.convert_i32_s (local.get $p)))
  (local.set $s
    (call $i_sin
      (f64.div (f64.mul (global.get $i_PI) (f64.convert_i32_s (local.get $k))) (local.get $pf))))
  (f64.mul (f64.mul (f64.mul (f64.mul (f64.const 4.0) (local.get $pf)) (local.get $pf)) (local.get $s))
    (local.get $s)))

;; i_part(x, p, kind) -> f64 (export): THE COUNT'S PART FOR P COPIES at x = hbar omega / kT, the springs' own
;; sum over k = 1 to P - 1: kind 0 the free energy over kT, 1/2 ln(1 + x^2/l_k); kind 1 the energy over kT,
;; x^2 / (l_k + x^2). 0.0 for P outside 3 to 16 or another kind: a ring has at least three copies.
(func $i_part (export "i_part") (param $x f64) (param $p i32) (param $kind i32) (result f64)
  (local $k i32) (local $x2 f64) (local $l f64) (local $sum f64)
  (if (i32.or (i32.lt_s (local.get $p) (i32.const 3)) (i32.gt_s (local.get $p) (i32.const 16)))
    (then (return (f64.const 0.0))))
  (if (i32.gt_u (local.get $kind) (i32.const 1)) (then (return (f64.const 0.0))))
  (local.set $x2 (f64.mul (local.get $x) (local.get $x)))
  (local.set $k (i32.const 1))
  (loop $next
    (local.set $l (call $i_mode (local.get $k) (local.get $p)))
    (if (local.get $kind)
      (then
        (local.set $sum
          (f64.add (local.get $sum) (f64.div (local.get $x2) (f64.add (local.get $l) (local.get $x2))))))
      (else
        (local.set $sum
          (f64.add (local.get $sum)
            (f64.mul (f64.const 0.5)
              (call $i_ln (f64.add (f64.const 1.0) (f64.div (local.get $x2) (local.get $l)))))))))
    (br_if $next (i32.lt_s (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $p))))
  (local.get $sum))

;; i_all(x, kind) -> f64 (export): THE COUNT'S WHOLE at x, in the count's own forms, h = x/2, e = exp(-2h):
;; kind 0 h + ln((1 - e) / 2h); kind 1 h (1 + e) / (1 - e) - 1. 0.0 unless x is over 1e-6, and for another kind.
(func $i_all (export "i_all") (param $x f64) (param $kind i32) (result f64)
  (local $h f64) (local $h2 f64) (local $e f64) (local $d f64)
  (if (i32.eqz (f64.gt (local.get $x) (f64.const 0x1.0c6f7a0b5ed8dp-20))) (then (return (f64.const 0.0))))
  (local.set $h (f64.mul (f64.const 0.5) (local.get $x)))
  (local.set $h2 (f64.mul (f64.const 2.0) (local.get $h)))
  (local.set $e (call $i_exp (f64.neg (local.get $h2))))
  (local.set $d (f64.sub (f64.const 1.0) (local.get $e)))
  (if (i32.eqz (local.get $kind))
    (then (return (f64.add (local.get $h) (call $i_ln (f64.div (local.get $d) (local.get $h2)))))))
  (if (i32.eq (local.get $kind) (i32.const 1))
    (then
      (return
        (f64.sub
          (f64.div (f64.mul (local.get $h) (f64.add (f64.const 1.0) (local.get $e))) (local.get $d))
          (f64.const 1.0)))))
  (f64.const 0.0))

;; ---------------------------------------------------------------------------------------------
;; vectors of three reals in memory

;; $i_dot3(a, b) -> f64: ((a0 b0) + (a1 b1)) + (a2 b2), S5's order.
(func $i_dot3 (param $a i32) (param $b i32) (result f64)
  (f64.add
    (f64.add
      (f64.mul (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $b)))
      (f64.mul (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
    (f64.mul (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b)))))

;; $i_cross3(o, a, b): o = a x b; o is neither a nor b.
(func $i_cross3 (param $o i32) (param $a i32) (param $b i32)
  (f64.store offset=0 (local.get $o)
    (f64.sub
      (f64.mul (f64.load offset=8 (local.get $a)) (f64.load offset=16 (local.get $b)))
      (f64.mul (f64.load offset=16 (local.get $a)) (f64.load offset=8 (local.get $b)))))
  (f64.store offset=8 (local.get $o)
    (f64.sub
      (f64.mul (f64.load offset=16 (local.get $a)) (f64.load offset=0 (local.get $b)))
      (f64.mul (f64.load offset=0 (local.get $a)) (f64.load offset=16 (local.get $b)))))
  (f64.store offset=16 (local.get $o)
    (f64.sub
      (f64.mul (f64.load offset=0 (local.get $a)) (f64.load offset=8 (local.get $b)))
      (f64.mul (f64.load offset=8 (local.get $a)) (f64.load offset=0 (local.get $b))))))

;; $i_sub3(o, a, b): o = a - b.
(func $i_sub3 (param $o i32) (param $a i32) (param $b i32)
  (f64.store offset=0 (local.get $o)
    (f64.sub (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $b))))
  (f64.store offset=8 (local.get $o)
    (f64.sub (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
  (f64.store offset=16 (local.get $o)
    (f64.sub (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b)))))

;; $i_add3(o, a): o = o + a.
(func $i_add3 (param $o i32) (param $a i32)
  (f64.store offset=0 (local.get $o)
    (f64.add (f64.load offset=0 (local.get $o)) (f64.load offset=0 (local.get $a))))
  (f64.store offset=8 (local.get $o)
    (f64.add (f64.load offset=8 (local.get $o)) (f64.load offset=8 (local.get $a))))
  (f64.store offset=16 (local.get $o)
    (f64.add (f64.load offset=16 (local.get $o)) (f64.load offset=16 (local.get $a)))))

;; $i_div3(o, k): o = o / k.
(func $i_div3 (param $o i32) (param $k f64)
  (f64.store offset=0 (local.get $o) (f64.div (f64.load offset=0 (local.get $o)) (local.get $k)))
  (f64.store offset=8 (local.get $o) (f64.div (f64.load offset=8 (local.get $o)) (local.get $k)))
  (f64.store offset=16 (local.get $o) (f64.div (f64.load offset=16 (local.get $o)) (local.get $k))))

;; $i_set3(o, x, y, z): o = (x, y, z).
(func $i_set3 (param $o i32) (param $x f64) (param $y f64) (param $z f64)
  (f64.store offset=0 (local.get $o) (local.get $x))
  (f64.store offset=8 (local.get $o) (local.get $y))
  (f64.store offset=16 (local.get $o) (local.get $z)))

;; $i_copy3(o, a): o = a.
(func $i_copy3 (param $o i32) (param $a i32)
  (call $i_set3 (local.get $o)
    (f64.load offset=0 (local.get $a)) (f64.load offset=8 (local.get $a)) (f64.load offset=16 (local.get $a))))

;; ---------------------------------------------------------------------------------------------
;; the head and the regions

;; $i_refuse(code) -> i32: why <- code, refusals gains one. Result: -1.
(func $i_refuse (param $code i32) (result i32)
  (i32.store offset=12 (i32.const 0) (local.get $code))  ;; why
  (i32.store offset=16 (i32.const 0) (i32.add (i32.load offset=16 (i32.const 0)) (i32.const 1)))  ;; refusals
  (i32.const -1))

;; $i_good(x) -> i32: 1 where x is over 0.0 and under infinity.
(func $i_good (param $x f64) (result i32)
  (i32.and (f64.gt (local.get $x) (f64.const 0.0)) (f64.lt (local.get $x) (f64.const inf))))

;; $i_at(base, s) -> i32: copy s of a region.
(func $i_at (param $base i32) (param $s i32) (result i32)
  (i32.add (local.get $base) (i32.mul (local.get $s) (global.get $i_STRIDE))))

;; i_r(s), i_v(s), i_f(s) -> i32 (exports): copy s's places, velocities, forces; 0 where no such copy stands.
(func $i_open_copy (param $s i32) (result i32)
  (i32.and (i32.ne (i32.load offset=20 (i32.const 0)) (i32.const 0))  ;; open
    (i32.lt_u (local.get $s) (i32.load offset=0 (i32.const 0)))))  ;; P
(func $i_r (export "i_r") (param $s i32) (result i32)
  (if (result i32) (call $i_open_copy (local.get $s))
    (then (call $i_at (global.get $i_R) (local.get $s))) (else (i32.const 0))))
(func $i_v (export "i_v") (param $s i32) (result i32)
  (if (result i32) (call $i_open_copy (local.get $s))
    (then (call $i_at (global.get $i_V) (local.get $s))) (else (i32.const 0))))
(func $i_f (export "i_f") (param $s i32) (result i32)
  (if (result i32) (call $i_open_copy (local.get $s))
    (then (call $i_at (global.get $i_F) (local.get $s))) (else (i32.const 0))))
;; i_e() -> i32 (export): the copies' potentials, the host's to lay after each pass. i_w(): the copy laid for
;; the push.
(func $i_e (export "i_e") (result i32) (global.get $i_E))
(func $i_w (export "i_w") (result i32) (global.get $i_W))

(func $i_why (export "i_why") (result i32) (i32.load offset=12 (i32.const 0)))
(func $i_refusals (export "i_refusals") (result i32) (i32.load offset=16 (i32.const 0)))
(func $i_steps (export "i_steps") (result i32) (i32.load offset=40 (i32.const 0)))

;; i_hold(on) (export): while it is on, each step of a ring takes the ring's drift off.
(func $i_hold (export "i_hold") (param $on i32)
  (i32.store offset=44 (i32.const 0) (i32.ne (local.get $on) (i32.const 0))))

;; i_const(k) -> f64 (export): 0 hbar, 1 kO, 2 kH, 3 cs, 4 cc, 5 I1, 6 I2, 7 I3, 8 mu, 9 c1, 10 c2O, 11 c2H,
;; 12 di, 13 cp = cg / P; 0.0 for another k.
(func $i_const (export "i_const") (param $k i32) (result f64)
  (if (i32.gt_u (local.get $k) (i32.const 13)) (then (return (f64.const 0.0))))
  (if (i32.eq (local.get $k) (i32.const 13)) (then (return (f64.load offset=360 (i32.const 0)))))
  (if (i32.lt_u (local.get $k) (i32.const 3))
    (then
      (return
        (f64.load
          (select (i32.const 120)
            (i32.add (i32.const 128) (i32.shl (local.get $k) (i32.const 3)))
            (i32.eqz (local.get $k)))))))
  (if (i32.lt_u (local.get $k) (i32.const 8))
    (then (return (f64.load (i32.add (i32.const 160) (i32.shl (local.get $k) (i32.const 3)))))))
  (if (i32.eq (local.get $k) (i32.const 8)) (then (return (f64.load offset=128 (i32.const 0)))))
  (if (i32.eq (local.get $k) (i32.const 12)) (then (return (f64.load offset=72 (i32.const 0)))))
  (f64.load (i32.add (i32.const 80) (i32.shl (local.get $k) (i32.const 3)))))

;; ---------------------------------------------------------------------------------------------
;; RING.md B2: the law's numbers

;; i_law(mO, mH, OH, HH, E, L) -> i32 (export): THE LAW'S NUMBERS. The masses (u), the arm and the hydrogens'
;; distance (angstroms), the law's units of energy (kJ/mol) and length (angstroms).
;;   hbar = L sqrt(E / (ACCEL 1822.888486)), the count's own form, kJ/mol ps.
;;   The molecule about its centre: O at (0, 0, zo), H at (+-xg, 0, zh); the moments I1 about the hydrogens'
;;   line, I3 about the arms' middle line, I2 = I1 + I3 across the plane.
;;   A1 = 1/I1 + 1/I2 + 1/I3. A2 = I1/(I2 I3) + I2/(I3 I1) + I3/(I1 I2). S = A1 - A2/2, the turnings' own
;;   curvature. With hq = hbar^2 ACCEL: cs = hq A1/8, the springs' form's constant of many copies; cc =
;;   -hq S/12, the middle's; cg = hq (A1 - A2/4)/2, what P copies lack of cs, times P.
;;   The arms' own matrix at rest, for the ring's travel: with p = OH^2, h = HH^2, wo = 1/mO, wh = 1/mH,
;;   a = 2 p (wo + wh), b = 2 (p - h/2) wo, e = h wh, f = 4 h wh, w = f (a + b) - 2 e^2, dn = (a - b) w:
;;   u11 = (a f - e^2)/dn, u12 = (e^2 - b f)/dn, u13 = -e/w, u33 = (a + b)/w.
;; Result: 0; -1 with code 6 for a number that is not over 0 and finite, or HH not under 2 OH.
;; Writes the head; closes any ring.
(func $i_law (export "i_law")
  (param $mo f64) (param $mh f64) (param $oh f64) (param $hh f64) (param $e f64) (param $l f64) (result i32)
  (local $hb f64) (local $x f64) (local $z f64) (local $mt f64) (local $c f64) (local $zo f64) (local $zh f64)
  (local $i1 f64) (local $i2 f64) (local $i3 f64) (local $s f64) (local $a1 f64) (local $a2 f64)
  (local $hq f64) (local $p f64) (local $h f64) (local $wo f64) (local $wh f64) (local $a f64) (local $b f64)
  (local $e2 f64) (local $f f64) (local $w f64) (local $dn f64)
  (if
    (i32.eqz
      (i32.and
        (i32.and
          (i32.and (call $i_good (local.get $mo)) (call $i_good (local.get $mh)))
          (i32.and (call $i_good (local.get $oh)) (call $i_good (local.get $hh))))
        (i32.and
          (i32.and (call $i_good (local.get $e)) (call $i_good (local.get $l)))
          (f64.lt (local.get $hh) (f64.mul (f64.const 2.0) (local.get $oh))))))
    (then (return (call $i_refuse (i32.const 6)))))
  (local.set $hb
    (f64.mul (local.get $l)
      (f64.sqrt (f64.div (local.get $e) (f64.mul (global.get $i_ACCEL) (global.get $i_ME))))))
  (local.set $x (f64.mul (f64.const 0.5) (local.get $hh)))
  (local.set $z
    (f64.sqrt (f64.sub (f64.mul (local.get $oh) (local.get $oh)) (f64.mul (local.get $x) (local.get $x)))))
  (local.set $mt (f64.add (local.get $mo) (f64.mul (f64.const 2.0) (local.get $mh))))
  (local.set $c
    (f64.div (f64.mul (f64.mul (f64.const 2.0) (local.get $mh)) (local.get $z)) (local.get $mt)))
  (local.set $zo (f64.sub (f64.const 0.0) (local.get $c)))
  (local.set $zh (f64.sub (local.get $z) (local.get $c)))
  (local.set $i1
    (f64.add
      (f64.mul (f64.mul (f64.const 2.0) (local.get $mh)) (f64.mul (local.get $zh) (local.get $zh)))
      (f64.mul (local.get $mo) (f64.mul (local.get $zo) (local.get $zo)))))
  (local.set $i3 (f64.mul (f64.mul (f64.const 2.0) (local.get $mh)) (f64.mul (local.get $x) (local.get $x))))
  (local.set $i2 (f64.add (local.get $i1) (local.get $i3)))
  (local.set $a1
    (f64.add
      (f64.add (f64.div (f64.const 1.0) (local.get $i1)) (f64.div (f64.const 1.0) (local.get $i2)))
      (f64.div (f64.const 1.0) (local.get $i3))))
  (local.set $a2
    (f64.add
      (f64.add
        (f64.div (local.get $i1) (f64.mul (local.get $i2) (local.get $i3)))
        (f64.div (local.get $i2) (f64.mul (local.get $i3) (local.get $i1))))
      (f64.div (local.get $i3) (f64.mul (local.get $i1) (local.get $i2)))))
  (local.set $s (f64.sub (local.get $a1) (f64.mul (f64.const 0.5) (local.get $a2))))
  ;; the rigid molecule's constant: hbar^2 in kJ/mol u A^2
  (local.set $hq (f64.mul (f64.mul (local.get $hb) (local.get $hb)) (global.get $i_ACCEL)))
  (f64.store offset=88 (i32.const 0) (local.get $mo))
  (f64.store offset=96 (i32.const 0) (local.get $mh))
  (f64.store offset=104 (i32.const 0) (local.get $oh))
  (f64.store offset=112 (i32.const 0) (local.get $hh))
  (f64.store offset=120 (i32.const 0) (local.get $hb))
  (f64.store offset=184 (i32.const 0)  ;; cs
    (f64.div (f64.mul (local.get $hq) (local.get $a1)) (f64.const 8.0)))
  (f64.store offset=192 (i32.const 0)  ;; cc
    (f64.sub (f64.const 0.0) (f64.div (f64.mul (local.get $hq) (local.get $s)) (f64.const 12.0))))
  (f64.store offset=352 (i32.const 0)  ;; cg
    (f64.div
      (f64.mul (local.get $hq) (f64.sub (local.get $a1) (f64.mul (f64.const 0.25) (local.get $a2))))
      (f64.const 2.0)))
  (f64.store offset=200 (i32.const 0) (local.get $i1))
  (f64.store offset=208 (i32.const 0) (local.get $i2))
  (f64.store offset=216 (i32.const 0) (local.get $i3))
  (f64.store offset=224 (i32.const 0) (local.get $x))  ;; xg
  (f64.store offset=232 (i32.const 0) (local.get $zo))
  (f64.store offset=240 (i32.const 0) (local.get $zh))
  (f64.store offset=248 (i32.const 0) (local.get $mt))
  ;; the arms' own matrix at rest, [[a, b, e], [b, a, e], [e, e, f]], and its inverse
  (local.set $p (f64.mul (local.get $oh) (local.get $oh)))
  (local.set $h (f64.mul (local.get $hh) (local.get $hh)))
  (local.set $wo (f64.div (f64.const 1.0) (local.get $mo)))
  (local.set $wh (f64.div (f64.const 1.0) (local.get $mh)))
  (local.set $a (f64.mul (f64.mul (f64.const 2.0) (local.get $p)) (f64.add (local.get $wo) (local.get $wh))))
  (local.set $b
    (f64.mul
      (f64.mul (f64.const 2.0) (f64.sub (local.get $p) (f64.mul (f64.const 0.5) (local.get $h))))
      (local.get $wo)))
  (local.set $e2 (f64.mul (local.get $h) (local.get $wh)))
  (local.set $f (f64.mul (f64.mul (f64.const 4.0) (local.get $h)) (local.get $wh)))
  (local.set $w
    (f64.sub (f64.mul (local.get $f) (f64.add (local.get $a) (local.get $b)))
      (f64.mul (f64.mul (f64.const 2.0) (local.get $e2)) (local.get $e2))))
  (local.set $dn (f64.mul (f64.sub (local.get $a) (local.get $b)) (local.get $w)))
  (f64.store offset=304 (i32.const 0)  ;; u11
    (f64.div
      (f64.sub (f64.mul (local.get $a) (local.get $f)) (f64.mul (local.get $e2) (local.get $e2)))
      (local.get $dn)))
  (f64.store offset=312 (i32.const 0)  ;; u12
    (f64.div
      (f64.sub (f64.mul (local.get $e2) (local.get $e2)) (f64.mul (local.get $b) (local.get $f)))
      (local.get $dn)))
  (f64.store offset=320 (i32.const 0)  ;; u13
    (f64.div (f64.sub (f64.const 0.0) (local.get $e2)) (local.get $w)))
  (f64.store offset=328 (i32.const 0)  ;; u33
    (f64.div (f64.add (local.get $a) (local.get $b)) (local.get $w)))
  (f64.store offset=336 (i32.const 0) (local.get $wo))
  (f64.store offset=344 (i32.const 0) (local.get $wh))
  (i32.store offset=48 (i32.const 0) (i32.const 1))  ;; lawed
  (i32.store offset=20 (i32.const 0) (i32.const 0))  ;; open
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; RING.md B6: the generator and the bath's draw

;; $i_next() -> i32: xoshiro128++ on the head's four words.
(func $i_next (result i32)
  (local $s0 i32) (local $s1 i32) (local $s2 i32) (local $s3 i32) (local $r i32) (local $t i32)
  (local.set $s0 (i32.load offset=24 (i32.const 0)))
  (local.set $s1 (i32.load offset=28 (i32.const 0)))
  (local.set $s2 (i32.load offset=32 (i32.const 0)))
  (local.set $s3 (i32.load offset=36 (i32.const 0)))
  (local.set $r
    (i32.add (i32.rotl (i32.add (local.get $s0) (local.get $s3)) (i32.const 7)) (local.get $s0)))
  (local.set $t (i32.shl (local.get $s1) (i32.const 9)))
  (local.set $s2 (i32.xor (local.get $s2) (local.get $s0)))
  (local.set $s3 (i32.xor (local.get $s3) (local.get $s1)))
  (local.set $s1 (i32.xor (local.get $s1) (local.get $s2)))
  (local.set $s0 (i32.xor (local.get $s0) (local.get $s3)))
  (local.set $s2 (i32.xor (local.get $s2) (local.get $t)))
  (local.set $s3 (i32.rotl (local.get $s3) (i32.const 11)))
  (i32.store offset=24 (i32.const 0) (local.get $s0))
  (i32.store offset=28 (i32.const 0) (local.get $s1))
  (i32.store offset=32 (i32.const 0) (local.get $s2))
  (i32.store offset=36 (i32.const 0) (local.get $s3))
  (local.get $r))

;; $i_xi() -> f64: a draw of mean 0, variance 1 and a Gaussian's fourth moment, 3: four draws a, b, c, d as
;; whole numbers and a fifth, whose top bit picks the width: (((a + b) + (c + d)) - 8589934590) times 2^-31
;; where the bit is set and (sqrt 2) / 2^32 where it is clear.
(func $i_xi (result f64)
  (local $a f64) (local $b f64) (local $c f64) (local $d f64)
  (local.set $a (f64.convert_i32_u (call $i_next)))
  (local.set $b (f64.convert_i32_u (call $i_next)))
  (local.set $c (f64.convert_i32_u (call $i_next)))
  (local.set $d (f64.convert_i32_u (call $i_next)))
  (f64.mul
    (f64.sub
      (f64.add (f64.add (local.get $a) (local.get $b)) (f64.add (local.get $c) (local.get $d)))
      (f64.const 8589934590.0))
    (select (f64.const 0x1p-31) (global.get $i_K1) (i32.shr_u (call $i_next) (i32.const 31)))))

;; ---------------------------------------------------------------------------------------------
;; RING.md B3: the start

;; $i_clear(p, n): the forces of p copies of n molecules to 0.0, the copies' potentials to 0.0, steps, hold and
;; the known spring off.
(func $i_clear (param $p i32) (param $n i32)
  (local $s i32) (local $at i32) (local $end i32)
  (block $done
    (loop $copy
      (br_if $done (i32.ge_u (local.get $s) (local.get $p)))
      (local.set $at (call $i_at (global.get $i_F) (local.get $s)))
      (local.set $end (i32.add (local.get $at) (i32.mul (local.get $n) (i32.const 72))))
      (block $filled
        (loop $fill
          (br_if $filled (i32.ge_u (local.get $at) (local.get $end)))
          (f64.store (local.get $at) (f64.const 0.0))
          (local.set $at (i32.add (local.get $at) (i32.const 8)))
          (br $fill)))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $copy)))
  (local.set $at (global.get $i_E))
  (local.set $end (i32.add (local.get $at) (i32.const 256)))
  (loop $fill
    (f64.store (local.get $at) (f64.const 0.0))
    (br_if $fill (i32.lt_u (local.tee $at (i32.add (local.get $at) (i32.const 8))) (local.get $end))))
  (i32.store offset=40 (i32.const 0) (i32.const 0))  ;; steps
  (i32.store offset=44 (i32.const 0) (i32.const 0))  ;; hold
  (f64.store offset=176 (i32.const 0) (f64.const 0.0)))  ;; w2

;; i_open(P, n, T, dt, inner, gamma, seed) -> i32 (export): OPEN A RING and draw its velocities.
;;   P: the copies, 3 to 16: A RING HAS AT LEAST THREE COPIES. n: the molecules. T: kelvin. dt: the pass's step,
;;   ps. inner: the springs' steps in one of the pass's, even, 2 to 64. gamma: the bath's rate, a ps.
;;   mu = P: a copy walks at P times its mass. k = m (P kT / hbar)^2 / ACCEL, the spring of a nucleus.
;;   c1 = exp(-gamma dt); c2 = sqrt((1 - c1^2) (K_B (P T)) ACCEL / (mu m)), the bath's stroke at P T.
;;   The generator starts at (seed, 0x9E3779B9, 0x12345678, 0x9ABCDEF1) and lets 16 draws go. Each velocity is
;;   sqrt(K_B (P T) ACCEL / (mu m)) times a draw, in the bath's order.
;; Result: 0; -1 when refused, by the first code that holds: 1 P outside 3 to 16; 2 no law; 3 n outside 1 to
;; 1,200; 4 T, dt or gamma not over 0 and finite, or inner odd or outside 2 to 64.
;; Writes the head, the forces (0.0) and the velocities. The places stand as they are: the host lays them.
(func $i_open (export "i_open")
  (param $p i32) (param $n i32) (param $t f64) (param $dt f64) (param $inner i32) (param $gamma f64)
  (param $seed i32) (result i32)
  (local $pf f64) (local $mu f64) (local $kt f64) (local $wp f64) (local $c1 f64) (local $hot f64)
  (local $keep f64) (local $mo f64) (local $mh f64) (local $do f64) (local $dh f64)
  (local $s i32) (local $j i32) (local $end i32) (local $at i32)
  (if (i32.or (i32.lt_s (local.get $p) (i32.const 3)) (i32.gt_s (local.get $p) (i32.const 16)))
    (then (return (call $i_refuse (i32.const 1)))))
  (if (i32.eqz (i32.load offset=48 (i32.const 0))) (then (return (call $i_refuse (i32.const 2)))))  ;; lawed
  (if (i32.or (i32.lt_s (local.get $n) (i32.const 1)) (i32.gt_s (local.get $n) (i32.const 1200)))
    (then (return (call $i_refuse (i32.const 3)))))
  (if
    (i32.or
      (i32.eqz
        (i32.and
          (i32.and (call $i_good (local.get $t)) (call $i_good (local.get $dt)))
          (call $i_good (local.get $gamma))))
      (i32.or
        (i32.or (i32.lt_s (local.get $inner) (i32.const 2)) (i32.gt_s (local.get $inner) (i32.const 64)))
        (i32.and (local.get $inner) (i32.const 1))))
    (then (return (call $i_refuse (i32.const 4)))))
  (local.set $mo (f64.load offset=88 (i32.const 0)))
  (local.set $mh (f64.load offset=96 (i32.const 0)))
  (i32.store offset=0 (i32.const 0) (local.get $p))
  (i32.store offset=4 (i32.const 0) (local.get $n))
  (i32.store offset=8 (i32.const 0) (local.get $inner))
  (f64.store offset=56 (i32.const 0) (local.get $t))
  (f64.store offset=64 (i32.const 0) (local.get $dt))
  (f64.store offset=80 (i32.const 0) (local.get $gamma))
  (f64.store offset=72 (i32.const 0) (f64.div (local.get $dt) (f64.convert_i32_s (local.get $inner))))  ;; di
  (local.set $pf (f64.convert_i32_s (local.get $p)))
  ;; a copy walks at P times its mass
  (local.set $mu (local.get $pf))
  (local.set $kt (f64.mul (global.get $i_KB) (local.get $t)))
  (f64.store offset=256 (i32.const 0) (local.get $pf))
  (f64.store offset=128 (i32.const 0) (local.get $mu))
  (f64.store offset=264 (i32.const 0) (local.get $kt))
  (f64.store offset=360 (i32.const 0) (f64.div (f64.load offset=352 (i32.const 0)) (local.get $pf)))  ;; cp
  (local.set $wp (f64.div (f64.mul (local.get $pf) (local.get $kt)) (f64.load offset=120 (i32.const 0))))
  ;; the springs' constants, kJ/mol/A^2
  (f64.store offset=136 (i32.const 0)
    (f64.div (f64.mul (local.get $mo) (f64.mul (local.get $wp) (local.get $wp))) (global.get $i_ACCEL)))
  (f64.store offset=144 (i32.const 0)
    (f64.div (f64.mul (local.get $mh) (f64.mul (local.get $wp) (local.get $wp))) (global.get $i_ACCEL)))
  (local.set $c1 (call $i_exp (f64.sub (f64.const 0.0) (f64.mul (local.get $gamma) (local.get $dt)))))
  (local.set $hot
    (f64.mul (f64.mul (global.get $i_KB) (f64.mul (local.get $pf) (local.get $t))) (global.get $i_ACCEL)))
  (local.set $keep (f64.sub (f64.const 1.0) (f64.mul (local.get $c1) (local.get $c1))))
  (f64.store offset=152 (i32.const 0) (local.get $c1))
  (f64.store offset=160 (i32.const 0)
    (f64.sqrt
      (f64.div (f64.mul (local.get $keep) (local.get $hot)) (f64.mul (local.get $mu) (local.get $mo)))))
  (f64.store offset=168 (i32.const 0)
    (f64.sqrt
      (f64.div (f64.mul (local.get $keep) (local.get $hot)) (f64.mul (local.get $mu) (local.get $mh)))))
  (i32.store offset=24 (i32.const 0) (local.get $seed))
  (i32.store offset=28 (i32.const 0) (i32.const 0x9E3779B9))
  (i32.store offset=32 (i32.const 0) (i32.const 0x12345678))
  (i32.store offset=36 (i32.const 0) (i32.const 0x9ABCDEF1))
  (local.set $j (i32.const 16))
  (loop $warm
    (drop (call $i_next))
    (br_if $warm (i32.gt_s (local.tee $j (i32.sub (local.get $j) (i32.const 1))) (i32.const 0))))
  (call $i_clear (local.get $p) (local.get $n))
  (i32.store offset=20 (i32.const 0) (i32.const 2))  ;; open
  (local.set $do (f64.sqrt (f64.div (local.get $hot) (f64.mul (local.get $mu) (local.get $mo)))))
  (local.set $dh (f64.sqrt (f64.div (local.get $hot) (f64.mul (local.get $mu) (local.get $mh)))))
  (local.set $end (i32.mul (local.get $n) (i32.const 9)))
  ;; one pass: copy s, real j
  (loop $copy
    (local.set $at (call $i_at (global.get $i_V) (local.get $s)))
    (local.set $j (i32.const 0))
    (loop $real
      (f64.store (i32.add (local.get $at) (i32.shl (local.get $j) (i32.const 3)))
        (f64.mul
          (select (local.get $dh) (local.get $do)
            (i32.ge_u (i32.rem_u (local.get $j) (i32.const 9)) (i32.const 3)))
          (call $i_xi)))
      (br_if $real (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $end))))
    (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p))))
  (i32.const 0))

;; i_one(n, dt) -> i32 (export): ONE COPY without springs and bath, the classical walk's own mover, for the
;; test of bits alone. It is no ring: every reading of a ring gives 0.0 on it.
;; Result: 0; -1 when refused: 2 no law; 3 n outside 1 to 1,200; 4 dt not over 0 and finite.
;; Writes the head, the forces and the velocities of one copy (0.0). The host lays places, velocities, forces.
(func $i_one (export "i_one") (param $n i32) (param $dt f64) (result i32)
  (local $at i32) (local $end i32)
  (if (i32.eqz (i32.load offset=48 (i32.const 0))) (then (return (call $i_refuse (i32.const 2)))))  ;; lawed
  (if (i32.or (i32.lt_s (local.get $n) (i32.const 1)) (i32.gt_s (local.get $n) (i32.const 1200)))
    (then (return (call $i_refuse (i32.const 3)))))
  (if (i32.eqz (call $i_good (local.get $dt))) (then (return (call $i_refuse (i32.const 4)))))
  (i32.store offset=0 (i32.const 0) (i32.const 1))
  (i32.store offset=4 (i32.const 0) (local.get $n))
  (i32.store offset=8 (i32.const 0) (i32.const 1))
  (f64.store offset=56 (i32.const 0) (f64.const 0.0))
  (f64.store offset=64 (i32.const 0) (local.get $dt))
  (f64.store offset=72 (i32.const 0) (local.get $dt))
  (f64.store offset=80 (i32.const 0) (f64.const 0.0))
  (f64.store offset=256 (i32.const 0) (f64.const 1.0))
  (f64.store offset=128 (i32.const 0) (f64.const 1.0))
  (f64.store offset=264 (i32.const 0) (f64.const 0.0))
  (f64.store offset=360 (i32.const 0) (f64.const 0.0))  ;; cp
  (call $i_clear (i32.const 1) (local.get $n))
  (local.set $at (global.get $i_V))
  (local.set $end (i32.add (local.get $at) (i32.mul (local.get $n) (i32.const 72))))
  (loop $fill
    (f64.store (local.get $at) (f64.const 0.0))
    (br_if $fill (i32.lt_u (local.tee $at (i32.add (local.get $at) (i32.const 8))) (local.get $end))))
  (i32.store offset=20 (i32.const 0) (i32.const 1))  ;; open
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; RING.md B4 to B6: the step

;; $i_kick(): THE KICK by the pass's force, every copy: v = v + ((f a) dt), a = ACCEL / (mu m).
(func $i_kick
  (local $s i32) (local $p i32) (local $j i32) (local $end i32) (local $v i32) (local $f i32)
  (local $ao f64) (local $ah f64) (local $dt f64) (local $mu f64)
  (local.set $p (i32.load offset=0 (i32.const 0)))
  (local.set $end (i32.mul (i32.load offset=4 (i32.const 0)) (i32.const 9)))
  (local.set $mu (f64.load offset=128 (i32.const 0)))
  (local.set $dt (f64.load offset=64 (i32.const 0)))
  (local.set $ao (f64.div (global.get $i_ACCEL) (f64.mul (local.get $mu) (f64.load offset=88 (i32.const 0)))))
  (local.set $ah (f64.div (global.get $i_ACCEL) (f64.mul (local.get $mu) (f64.load offset=96 (i32.const 0)))))
  (loop $copy
    (local.set $v (call $i_at (global.get $i_V) (local.get $s)))
    (local.set $f (call $i_at (global.get $i_F) (local.get $s)))
    (local.set $j (i32.const 0))
    (loop $real
      (f64.store (local.get $v)
        (f64.add (f64.load (local.get $v))
          (f64.mul
            (f64.mul (f64.load (local.get $f))
              (select (local.get $ah) (local.get $ao)
                (i32.ge_u (i32.rem_u (local.get $j) (i32.const 9)) (i32.const 3))))
            (local.get $dt))))
      (local.set $v (i32.add (local.get $v) (i32.const 8)))
      (local.set $f (i32.add (local.get $f) (i32.const 8)))
      (br_if $real (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $end))))
    (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p)))))

;; $i_skick(t): THE SPRINGS' KICK over t, every copy: g = k ((next + last) - (2 r)), v = v + ((g a) t).
;; The places are read and no place is written, so the copies' order does not matter.
(func $i_skick (param $t f64)
  (local $s i32) (local $p i32) (local $j i32) (local $end i32) (local $v i32) (local $r i32) (local $up i32)
  (local $dn i32) (local $h i32) (local $ao f64) (local $ah f64) (local $mu f64) (local $ko f64) (local $kh f64)
  (local.set $p (i32.load offset=0 (i32.const 0)))
  (local.set $end (i32.mul (i32.load offset=4 (i32.const 0)) (i32.const 9)))
  (local.set $mu (f64.load offset=128 (i32.const 0)))
  (local.set $ao (f64.div (global.get $i_ACCEL) (f64.mul (local.get $mu) (f64.load offset=88 (i32.const 0)))))
  (local.set $ah (f64.div (global.get $i_ACCEL) (f64.mul (local.get $mu) (f64.load offset=96 (i32.const 0)))))
  (local.set $ko (f64.load offset=136 (i32.const 0)))
  (local.set $kh (f64.load offset=144 (i32.const 0)))
  (loop $copy
    (local.set $v (call $i_at (global.get $i_V) (local.get $s)))
    (local.set $r (call $i_at (global.get $i_R) (local.get $s)))
    (local.set $up
      (call $i_at (global.get $i_R) (i32.rem_u (i32.add (local.get $s) (i32.const 1)) (local.get $p))))
    (local.set $dn
      (call $i_at (global.get $i_R)
        (i32.rem_u (i32.sub (i32.add (local.get $s) (local.get $p)) (i32.const 1)) (local.get $p))))
    (local.set $j (i32.const 0))
    (loop $real
      (local.set $h (i32.ge_u (i32.rem_u (local.get $j) (i32.const 9)) (i32.const 3)))
      (f64.store (local.get $v)
        (f64.add (f64.load (local.get $v))
          (f64.mul
            (f64.mul
              (f64.mul (select (local.get $kh) (local.get $ko) (local.get $h))
                (f64.sub
                  (f64.add (f64.load (local.get $up)) (f64.load (local.get $dn)))
                  (f64.mul (f64.const 2.0) (f64.load (local.get $r)))))
              (select (local.get $ah) (local.get $ao) (local.get $h)))
            (local.get $t))))
      (local.set $v (i32.add (local.get $v) (i32.const 8)))
      (local.set $r (i32.add (local.get $r) (i32.const 8)))
      (local.set $up (i32.add (local.get $up) (i32.const 8)))
      (local.set $dn (i32.add (local.get $dn) (i32.const 8)))
      (br_if $real (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $end))))
    (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p)))))

;; $i_con(r, q, a, b, d2, ma, mb) -> f64: ONE ARM HELD, S5's $m_con: s = r_a - r_b of the new places, o = q_a -
;; q_b of the old; diff = d2 - s.s; g = diff / ((2 (s.o)) ((1/ma) + (1/mb))); r_a = r_a + ((g o) / ma), r_b =
;; r_b - ((g o) / mb), x then y then z. Result: |diff / d2|.
;;   r, q: a molecule's new and old places. a, b: the two nuclei's byte offsets, 0, 24 or 48.
(func $i_con (param $r i32) (param $q i32) (param $a i32) (param $b i32) (param $d2 f64) (param $ma f64)
  (param $mb f64) (result f64)
  (local $ra i32) (local $rb i32) (local $sx f64) (local $sy f64) (local $sz f64) (local $ox f64)
  (local $oy f64) (local $oz f64) (local $diff f64) (local $g f64)
  (local.set $ra (i32.add (local.get $r) (local.get $a)))
  (local.set $rb (i32.add (local.get $r) (local.get $b)))
  (local.set $sx (f64.sub (f64.load offset=0 (local.get $ra)) (f64.load offset=0 (local.get $rb))))
  (local.set $sy (f64.sub (f64.load offset=8 (local.get $ra)) (f64.load offset=8 (local.get $rb))))
  (local.set $sz (f64.sub (f64.load offset=16 (local.get $ra)) (f64.load offset=16 (local.get $rb))))
  (local.set $ox
    (f64.sub (f64.load offset=0 (i32.add (local.get $q) (local.get $a)))
      (f64.load offset=0 (i32.add (local.get $q) (local.get $b)))))
  (local.set $oy
    (f64.sub (f64.load offset=8 (i32.add (local.get $q) (local.get $a)))
      (f64.load offset=8 (i32.add (local.get $q) (local.get $b)))))
  (local.set $oz
    (f64.sub (f64.load offset=16 (i32.add (local.get $q) (local.get $a)))
      (f64.load offset=16 (i32.add (local.get $q) (local.get $b)))))
  (local.set $diff
    (f64.sub (local.get $d2)
      (f64.add
        (f64.add (f64.mul (local.get $sx) (local.get $sx)) (f64.mul (local.get $sy) (local.get $sy)))
        (f64.mul (local.get $sz) (local.get $sz)))))
  (local.set $g
    (f64.div (local.get $diff)
      (f64.mul
        (f64.mul (f64.const 2.0)
          (f64.add
            (f64.add (f64.mul (local.get $sx) (local.get $ox)) (f64.mul (local.get $sy) (local.get $oy)))
            (f64.mul (local.get $sz) (local.get $oz))))
        (f64.add (f64.div (f64.const 1.0) (local.get $ma)) (f64.div (f64.const 1.0) (local.get $mb))))))
  (f64.store offset=0 (local.get $ra)
    (f64.add (f64.load offset=0 (local.get $ra))
      (f64.div (f64.mul (local.get $g) (local.get $ox)) (local.get $ma))))
  (f64.store offset=0 (local.get $rb)
    (f64.sub (f64.load offset=0 (local.get $rb))
      (f64.div (f64.mul (local.get $g) (local.get $ox)) (local.get $mb))))
  (f64.store offset=8 (local.get $ra)
    (f64.add (f64.load offset=8 (local.get $ra))
      (f64.div (f64.mul (local.get $g) (local.get $oy)) (local.get $ma))))
  (f64.store offset=8 (local.get $rb)
    (f64.sub (f64.load offset=8 (local.get $rb))
      (f64.div (f64.mul (local.get $g) (local.get $oy)) (local.get $mb))))
  (f64.store offset=16 (local.get $ra)
    (f64.add (f64.load offset=16 (local.get $ra))
      (f64.div (f64.mul (local.get $g) (local.get $oz)) (local.get $ma))))
  (f64.store offset=16 (local.get $rb)
    (f64.sub (f64.load offset=16 (local.get $rb))
      (f64.div (f64.mul (local.get $g) (local.get $oz)) (local.get $mb))))
  (f64.abs (f64.div (local.get $diff) (local.get $d2))))

;; $i_gap2(a, b) -> f64: the square of the distance of the places at a and b: with d = a - b, ((dx dx) + (dy dy)) +
;; (dz dz).
(func $i_gap2 (param $a i32) (param $b i32) (result f64)
  (local $x f64) (local $y f64) (local $z f64)
  (local.set $x (f64.sub (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $b))))
  (local.set $y (f64.sub (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
  (local.set $z (f64.sub (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b))))
  (f64.add
    (f64.add (f64.mul (local.get $x) (local.get $x)) (f64.mul (local.get $y) (local.get $y)))
    (f64.mul (local.get $z) (local.get $z))))

;; $i_glide(r, v, t): THE RING'S TRAVEL of one molecule over t: the same places as S5's travel within its bound,
;; by steps of the arms' own matrix at rest in the place of sweeps. The old places q are kept; r = q + (v t); the
;; old arms o1 = O - H1, o2 = O - H2, o3 = H1 - H2. A step: with s the new arms, f1 = OH^2 - s1.s1, f2 = OH^2 -
;; s2.s2, f3 = HH^2 - s3.s3; the worst of |f1 / OH^2|, |f2 / OH^2|, |f3 / HH^2| from 0.0; under 1e-12 the steps end;
;; g1 = ((u11 f1) + (u12 f2)) + (u13 f3), g2 = ((u12 f1) + (u11 f2)) + (u13 f3), g3 = (u13 (f1 + f2)) + (u33 f3);
;; x then y then z: a1 = g1 o1, a2 = g2 o2, a3 = g3 o3; O gains (a1 + a2) wo, the first H gains (a3 - a1) wh, the
;; second H loses (a2 + a3) wh. Up to 50 steps. Then v = (r - q) (1 / t).
;;   r, v: the molecule's places and velocities, 72 bytes each.
;; Scratch at $i_Q: +0 the old places, +72 the old arms.
(func $i_glide (param $r i32) (param $v i32) (param $t f64)
  (local $q i32) (local $j i32) (local $n i32) (local $it f64) (local $oh2 f64) (local $hh2 f64)
  (local $ioh f64) (local $ihh f64) (local $u11 f64) (local $u12 f64) (local $u13 f64) (local $u33 f64)
  (local $wo f64) (local $wh f64) (local $f1 f64) (local $f2 f64) (local $f3 f64) (local $g1 f64)
  (local $g2 f64) (local $g3 f64) (local $worst f64) (local $off f64) (local $a1 f64) (local $a2 f64)
  (local $a3 f64) (local $at i32)
  (local.set $q (global.get $i_Q))
  (local.set $it (f64.div (f64.const 1.0) (local.get $t)))
  (local.set $oh2 (f64.mul (f64.load offset=104 (i32.const 0)) (f64.load offset=104 (i32.const 0))))
  (local.set $hh2 (f64.mul (f64.load offset=112 (i32.const 0)) (f64.load offset=112 (i32.const 0))))
  (local.set $ioh (f64.div (f64.const 1.0) (local.get $oh2)))
  (local.set $ihh (f64.div (f64.const 1.0) (local.get $hh2)))
  (local.set $u11 (f64.load offset=304 (i32.const 0)))
  (local.set $u12 (f64.load offset=312 (i32.const 0)))
  (local.set $u13 (f64.load offset=320 (i32.const 0)))
  (local.set $u33 (f64.load offset=328 (i32.const 0)))
  (local.set $wo (f64.load offset=336 (i32.const 0)))
  (local.set $wh (f64.load offset=344 (i32.const 0)))
  (loop $move
    (f64.store (i32.add (local.get $q) (local.get $j)) (f64.load (i32.add (local.get $r) (local.get $j))))
    (f64.store (i32.add (local.get $r) (local.get $j))
      (f64.add (f64.load (i32.add (local.get $q) (local.get $j)))
        (f64.mul (f64.load (i32.add (local.get $v) (local.get $j))) (local.get $t))))
    (br_if $move (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (i32.const 72))))
  (call $i_sub3 (i32.add (local.get $q) (i32.const 72)) (local.get $q) (i32.add (local.get $q) (i32.const 24)))
  (call $i_sub3 (i32.add (local.get $q) (i32.const 96)) (local.get $q) (i32.add (local.get $q) (i32.const 48)))
  (call $i_sub3 (i32.add (local.get $q) (i32.const 120))
    (i32.add (local.get $q) (i32.const 24)) (i32.add (local.get $q) (i32.const 48)))
  (block $held
    (loop $again
      (br_if $held (i32.ge_u (local.get $n) (i32.const 50)))
      (local.set $f1
        (f64.sub (local.get $oh2) (call $i_gap2 (local.get $r) (i32.add (local.get $r) (i32.const 24)))))
      (local.set $f2
        (f64.sub (local.get $oh2) (call $i_gap2 (local.get $r) (i32.add (local.get $r) (i32.const 48)))))
      (local.set $f3
        (f64.sub (local.get $hh2)
          (call $i_gap2 (i32.add (local.get $r) (i32.const 24)) (i32.add (local.get $r) (i32.const 48)))))
      (local.set $worst (f64.const 0.0))
      (local.set $off (f64.abs (f64.mul (local.get $f1) (local.get $ioh))))
      (if (f64.gt (local.get $off) (local.get $worst)) (then (local.set $worst (local.get $off))))
      (local.set $off (f64.abs (f64.mul (local.get $f2) (local.get $ioh))))
      (if (f64.gt (local.get $off) (local.get $worst)) (then (local.set $worst (local.get $off))))
      (local.set $off (f64.abs (f64.mul (local.get $f3) (local.get $ihh))))
      (if (f64.gt (local.get $off) (local.get $worst)) (then (local.set $worst (local.get $off))))
      (br_if $held (f64.lt (local.get $worst) (global.get $i_TOL)))
      (local.set $g1
        (f64.add
          (f64.add (f64.mul (local.get $u11) (local.get $f1)) (f64.mul (local.get $u12) (local.get $f2)))
          (f64.mul (local.get $u13) (local.get $f3))))
      (local.set $g2
        (f64.add
          (f64.add (f64.mul (local.get $u12) (local.get $f1)) (f64.mul (local.get $u11) (local.get $f2)))
          (f64.mul (local.get $u13) (local.get $f3))))
      (local.set $g3
        (f64.add
          (f64.mul (local.get $u13) (f64.add (local.get $f1) (local.get $f2)))
          (f64.mul (local.get $u33) (local.get $f3))))
      (local.set $j (i32.const 0))
      (loop $axis
        (local.set $a1 (f64.mul (local.get $g1) (f64.load offset=72 (i32.add (local.get $q) (local.get $j)))))
        (local.set $a2 (f64.mul (local.get $g2) (f64.load offset=96 (i32.add (local.get $q) (local.get $j)))))
        (local.set $a3 (f64.mul (local.get $g3) (f64.load offset=120 (i32.add (local.get $q) (local.get $j)))))
        (local.set $at (i32.add (local.get $r) (local.get $j)))
        (f64.store offset=0 (local.get $at)
          (f64.add (f64.load offset=0 (local.get $at))
            (f64.mul (f64.add (local.get $a1) (local.get $a2)) (local.get $wo))))
        (f64.store offset=24 (local.get $at)
          (f64.add (f64.load offset=24 (local.get $at))
            (f64.mul (f64.sub (local.get $a3) (local.get $a1)) (local.get $wh))))
        (f64.store offset=48 (local.get $at)
          (f64.sub (f64.load offset=48 (local.get $at))
            (f64.mul (f64.add (local.get $a2) (local.get $a3)) (local.get $wh))))
        (br_if $axis (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (i32.const 24))))
      (local.set $n (i32.add (local.get $n) (i32.const 1)))
      (br $again)))
  (local.set $j (i32.const 0))
  (loop $speed
    (f64.store (i32.add (local.get $v) (local.get $j))
      (f64.mul
        (f64.sub (f64.load (i32.add (local.get $r) (local.get $j)))
          (f64.load (i32.add (local.get $q) (local.get $j))))
        (local.get $it)))
    (br_if $speed (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (i32.const 72)))))

;; $i_travel(t): THE TRAVEL over t, every molecule of every copy. A ring's molecule travels by $i_glide. One
;; copy travels by S5's own: the old places q are kept; r = q + (v t); up to 200 sweeps of the three arms in
;; S5's order, O to the first H, O to the second, H to H, a sweep's worst from 0.0, until the worst is under
;; 1e-12; v = (r - q) / t.
(func $i_travel (param $t f64)
  (local $s i32) (local $p i32) (local $i i32) (local $n i32) (local $r i32) (local $v i32) (local $q i32)
  (local $j i32) (local $sweep i32) (local $worst f64) (local $off f64) (local $oh2 f64) (local $hh2 f64)
  (local $mo f64) (local $mh f64) (local $ring i32)
  (local.set $p (i32.load offset=0 (i32.const 0)))
  (local.set $n (i32.load offset=4 (i32.const 0)))
  (local.set $ring (i32.eq (i32.load offset=20 (i32.const 0)) (i32.const 2)))  ;; open
  (local.set $mo (f64.load offset=88 (i32.const 0)))
  (local.set $mh (f64.load offset=96 (i32.const 0)))
  (local.set $oh2 (f64.mul (f64.load offset=104 (i32.const 0)) (f64.load offset=104 (i32.const 0))))
  (local.set $hh2 (f64.mul (f64.load offset=112 (i32.const 0)) (f64.load offset=112 (i32.const 0))))
  (local.set $q (global.get $i_Q))
  (loop $copy
    (local.set $r (call $i_at (global.get $i_R) (local.get $s)))
    (local.set $v (call $i_at (global.get $i_V) (local.get $s)))
    (local.set $i (i32.const 0))
    (loop $molecule
      (if (local.get $ring)
        (then (call $i_glide (local.get $r) (local.get $v) (local.get $t)))
        (else
          (local.set $j (i32.const 0))
          (loop $move
            (f64.store (i32.add (local.get $q) (local.get $j)) (f64.load (i32.add (local.get $r) (local.get $j))))
            (f64.store (i32.add (local.get $r) (local.get $j))
              (f64.add (f64.load (i32.add (local.get $q) (local.get $j)))
                (f64.mul (f64.load (i32.add (local.get $v) (local.get $j))) (local.get $t))))
            (br_if $move (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (i32.const 72))))
          (local.set $sweep (i32.const 0))
          (block $held
            (loop $again
              (br_if $held (i32.ge_u (local.get $sweep) (i32.const 200)))
              (local.set $worst (f64.const 0.0))
              (local.set $off
                (call $i_con (local.get $r) (local.get $q) (i32.const 0) (i32.const 24) (local.get $oh2)
                  (local.get $mo) (local.get $mh)))
              (if (f64.gt (local.get $off) (local.get $worst)) (then (local.set $worst (local.get $off))))
              (local.set $off
                (call $i_con (local.get $r) (local.get $q) (i32.const 0) (i32.const 48) (local.get $oh2)
                  (local.get $mo) (local.get $mh)))
              (if (f64.gt (local.get $off) (local.get $worst)) (then (local.set $worst (local.get $off))))
              (local.set $off
                (call $i_con (local.get $r) (local.get $q) (i32.const 24) (i32.const 48) (local.get $hh2)
                  (local.get $mh) (local.get $mh)))
              (if (f64.gt (local.get $off) (local.get $worst)) (then (local.set $worst (local.get $off))))
              (br_if $held (f64.lt (local.get $worst) (global.get $i_TOL)))
              (local.set $sweep (i32.add (local.get $sweep) (i32.const 1)))
              (br $again)))
          (local.set $j (i32.const 0))
          (loop $speed
            (f64.store (i32.add (local.get $v) (local.get $j))
              (f64.div
                (f64.sub (f64.load (i32.add (local.get $r) (local.get $j)))
                  (f64.load (i32.add (local.get $q) (local.get $j))))
                (local.get $t)))
            (br_if $speed (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (i32.const 72))))))
      (local.set $r (i32.add (local.get $r) (i32.const 72)))
      (local.set $v (i32.add (local.get $v) (i32.const 72)))
      (br_if $molecule (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
    (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p)))))

;; $i_bath(): THE BATH's stroke, every real of every copy in order: v = (c1 v) + (c2 xi), c2 the nucleus's.
(func $i_bath
  (local $s i32) (local $p i32) (local $j i32) (local $end i32) (local $v i32)
  (local $c1 f64) (local $co f64) (local $ch f64) (local $x f64)
  (local.set $p (i32.load offset=0 (i32.const 0)))
  (local.set $end (i32.mul (i32.load offset=4 (i32.const 0)) (i32.const 9)))
  (local.set $c1 (f64.load offset=152 (i32.const 0)))
  (local.set $co (f64.load offset=160 (i32.const 0)))
  (local.set $ch (f64.load offset=168 (i32.const 0)))
  (loop $copy
    (local.set $v (call $i_at (global.get $i_V) (local.get $s)))
    (local.set $j (i32.const 0))
    (loop $real
      (local.set $x (call $i_xi))
      (f64.store (local.get $v)
        (f64.add (f64.mul (local.get $c1) (f64.load (local.get $v)))
          (f64.mul
            (select (local.get $ch) (local.get $co)
              (i32.ge_u (i32.rem_u (local.get $j) (i32.const 9)) (i32.const 3)))
            (local.get $x))))
      (local.set $v (i32.add (local.get $v) (i32.const 8)))
      (br_if $real (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $end))))
    (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p)))))

;; $i_half(): HALF THE INNER STEPS, a mirror of itself: travel di/2; inner/2 - 1 times the springs' kick di and
;; travel di; the springs' kick di; travel di/2.
(func $i_half
  (local $j i32) (local $di f64) (local $hd f64)
  (local.set $di (f64.load offset=72 (i32.const 0)))
  (local.set $hd (f64.mul (f64.const 0.5) (local.get $di)))
  (call $i_travel (local.get $hd))
  (local.set $j (i32.const 1))
  (block $done
    (loop $inner
      (br_if $done
        (i32.ge_u (local.get $j) (i32.shr_u (i32.load offset=8 (i32.const 0)) (i32.const 1))))  ;; inner / 2
      (call $i_skick (local.get $di))
      (call $i_travel (local.get $di))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $inner)))
  (call $i_skick (local.get $di))
  (call $i_travel (local.get $hd)))

;; $i_drift(): THE HOLD: an axis a pass, the ring's momentum p = the sum from 0.0 of m v over copies, molecules,
;; nuclei; vc = p / ((P n) mt); every v = v - vc.
(func $i_drift
  (local $x i32) (local $s i32) (local $p i32) (local $j i32) (local $end i32) (local $v i32)
  (local $sum f64) (local $vc f64) (local $all f64)
  (local.set $p (i32.load offset=0 (i32.const 0)))
  (local.set $end (i32.mul (i32.load offset=4 (i32.const 0)) (i32.const 3)))
  (local.set $all
    (f64.mul
      (f64.mul (f64.load offset=256 (i32.const 0)) (f64.convert_i32_s (i32.load offset=4 (i32.const 0))))
      (f64.load offset=248 (i32.const 0))))
  (loop $axis
    (local.set $sum (f64.const 0.0))
    (local.set $s (i32.const 0))
    (loop $copy
      (local.set $v (i32.add (call $i_at (global.get $i_V) (local.get $s)) (local.get $x)))
      (local.set $j (i32.const 0))
      (loop $nucleus
        (local.set $sum
          (f64.add (local.get $sum)
            (f64.mul
              (select (f64.load offset=96 (i32.const 0)) (f64.load offset=88 (i32.const 0))
                (i32.rem_u (local.get $j) (i32.const 3)))
              (f64.load (local.get $v)))))
        (local.set $v (i32.add (local.get $v) (i32.const 24)))
        (br_if $nucleus (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $end))))
      (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p))))
    (local.set $vc (f64.div (local.get $sum) (local.get $all)))
    (local.set $s (i32.const 0))
    (loop $copy
      (local.set $v (i32.add (call $i_at (global.get $i_V) (local.get $s)) (local.get $x)))
      (local.set $j (i32.const 0))
      (loop $nucleus
        (f64.store (local.get $v) (f64.sub (f64.load (local.get $v)) (local.get $vc)))
        (local.set $v (i32.add (local.get $v) (i32.const 24)))
        (br_if $nucleus (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $end))))
      (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p))))
    (br_if $axis (i32.lt_u (local.tee $x (i32.add (local.get $x) (i32.const 8))) (i32.const 24)))))

;; i_move() -> i32 (export): ONE STEP (RING.md B4). The kick by the pass's force. One copy: one travel of dt,
;; S5's step. A ring: half the inner steps, the bath, the other half, and the hold where it is on.
;; Result: 0; -1 with code 5 before a start. The host lays the new places' forces before the next step.
(func $i_move (export "i_move") (result i32)
  (local $open i32)
  (local.set $open (i32.load offset=20 (i32.const 0)))
  (if (i32.eqz (local.get $open)) (then (return (call $i_refuse (i32.const 5)))))
  (call $i_kick)
  (if (i32.eq (local.get $open) (i32.const 1))
    (then (call $i_travel (f64.load offset=64 (i32.const 0))))
    (else
      (call $i_half)
      (call $i_bath)
      (call $i_half)
      (if (i32.load offset=44 (i32.const 0)) (then (call $i_drift)))))  ;; hold
  (i32.store offset=40 (i32.const 0) (i32.add (i32.load offset=40 (i32.const 0)) (i32.const 1)))  ;; steps
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; RING.md B9: a known spring

;; i_seat(a) -> i32 (export): EVERY COPY AT REST ON A GRID of a angstroms, 16 by 16 a layer: molecule i's centre
;; at (a (i mod 16), a ((i / 16) mod 16), a (i / 256)), O at (0, 0, zo) of it, the hydrogens at (+-xg, 0, zh).
;; The seats of a known spring are the same places.
;; Result: 0; -1 when refused: 5 before a start; 4 a not over 0 and finite. Writes the places and the seats.
(func $i_seat (export "i_seat") (param $a f64) (result i32)
  (local $i i32) (local $n i32) (local $s i32) (local $p i32) (local $o i32) (local $j i32) (local $to i32)
  (local $cx f64) (local $cy f64) (local $cz f64) (local $xg f64) (local $zo f64) (local $zh f64)
  (if (i32.eqz (i32.load offset=20 (i32.const 0))) (then (return (call $i_refuse (i32.const 5)))))
  (if (i32.eqz (call $i_good (local.get $a))) (then (return (call $i_refuse (i32.const 4)))))
  (local.set $p (i32.load offset=0 (i32.const 0)))
  (local.set $n (i32.load offset=4 (i32.const 0)))
  (local.set $xg (f64.load offset=224 (i32.const 0)))
  (local.set $zo (f64.load offset=232 (i32.const 0)))
  (local.set $zh (f64.load offset=240 (i32.const 0)))
  (loop $molecule
    (local.set $cx (f64.mul (local.get $a) (f64.convert_i32_u (i32.and (local.get $i) (i32.const 15)))))
    (local.set $cy
      (f64.mul (local.get $a)
        (f64.convert_i32_u (i32.and (i32.shr_u (local.get $i) (i32.const 4)) (i32.const 15)))))
    (local.set $cz (f64.mul (local.get $a) (f64.convert_i32_u (i32.shr_u (local.get $i) (i32.const 8)))))
    (local.set $o (i32.add (global.get $i_A) (i32.mul (local.get $i) (i32.const 72))))
    (call $i_set3 (local.get $o) (local.get $cx) (local.get $cy) (f64.add (local.get $cz) (local.get $zo)))
    (call $i_set3 (i32.add (local.get $o) (i32.const 24))
      (f64.add (local.get $cx) (local.get $xg)) (local.get $cy) (f64.add (local.get $cz) (local.get $zh)))
    (call $i_set3 (i32.add (local.get $o) (i32.const 48))
      (f64.sub (local.get $cx) (local.get $xg)) (local.get $cy) (f64.add (local.get $cz) (local.get $zh)))
    (local.set $s (i32.const 0))
    (loop $copy
      (local.set $to
        (i32.add (call $i_at (global.get $i_R) (local.get $s)) (i32.mul (local.get $i) (i32.const 72))))
      (local.set $j (i32.const 0))
      (loop $real
        (f64.store (i32.add (local.get $to) (local.get $j)) (f64.load (i32.add (local.get $o) (local.get $j))))
        (br_if $real (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (i32.const 72))))
      (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p))))
    (br_if $molecule (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (i32.const 0))

;; i_well(w2) -> i32 (export): A KNOWN SPRING: each nucleus is held to its seat by m w2 / ACCEL, w2 in 1/ps^2,
;; so the centre swings at the square root of w2 in three directions. 0.0 is a free molecule.
;; Result: 0; -1 when refused: 5 before a start; 4 w2 under 0, not finite or no number.
(func $i_well (export "i_well") (param $w2 f64) (result i32)
  (if (i32.eqz (i32.load offset=20 (i32.const 0))) (then (return (call $i_refuse (i32.const 5)))))
  (if (i32.eqz (i32.and (f64.ge (local.get $w2) (f64.const 0.0)) (f64.lt (local.get $w2) (f64.const inf))))
    (then (return (call $i_refuse (i32.const 4)))))
  (f64.store offset=176 (i32.const 0) (local.get $w2))
  (i32.const 0))

;; i_field() (export): THE KNOWN SPRING'S FORCES AND ENERGIES of every copy, in the pass's place. A nucleus off
;; its seat by d: f = 0.0 - (kw d), kw = (m w2) / ACCEL; the copy's energy gains (0.5 kw) (d.d). The centre off
;; its seat by dc = (((mO d_O) + (mH d_H1)) + (mH d_H2)) / mt: the centres' part gains (0.5 kc) (dc.dc), kc =
;; (mt w2) / ACCEL. Writes the forces, the copies' potentials and the centres' parts.
(func $i_field (export "i_field")
  (local $s i32) (local $p i32) (local $i i32) (local $n i32) (local $k i32) (local $r i32) (local $f i32)
  (local $a i32) (local $d i32) (local $dc i32) (local $w2 f64) (local $kw f64) (local $kc f64) (local $e f64)
  (local $ec f64) (local $mo f64) (local $mh f64) (local $mt f64) (local $x i32)
  (local.set $p (i32.load offset=0 (i32.const 0)))
  (local.set $n (i32.load offset=4 (i32.const 0)))
  (local.set $w2 (f64.load offset=176 (i32.const 0)))
  (local.set $mo (f64.load offset=88 (i32.const 0)))
  (local.set $mh (f64.load offset=96 (i32.const 0)))
  (local.set $mt (f64.load offset=248 (i32.const 0)))
  (local.set $kc (f64.div (f64.mul (local.get $mt) (local.get $w2)) (global.get $i_ACCEL)))
  (local.set $dc (i32.add (global.get $i_Q) (i32.const 2192)))
  (loop $copy
    (local.set $e (f64.const 0.0))
    (local.set $ec (f64.const 0.0))
    (local.set $r (call $i_at (global.get $i_R) (local.get $s)))
    (local.set $f (call $i_at (global.get $i_F) (local.get $s)))
    (local.set $a (global.get $i_A))
    (local.set $i (i32.const 0))
    (loop $molecule
      (local.set $k (i32.const 0))
      (loop $nucleus
        (local.set $kw
          (f64.div
            (f64.mul (select (local.get $mh) (local.get $mo) (local.get $k)) (local.get $w2))
            (global.get $i_ACCEL)))
        ;; d_k stands at $i_Q + 2120 + 24 k
        (local.set $d (i32.add (i32.add (global.get $i_Q) (i32.const 2120)) (i32.mul (local.get $k) (i32.const 24))))
        (call $i_sub3 (local.get $d) (local.get $r) (local.get $a))
        (f64.store offset=0 (local.get $f)
          (f64.sub (f64.const 0.0) (f64.mul (local.get $kw) (f64.load offset=0 (local.get $d)))))
        (f64.store offset=8 (local.get $f)
          (f64.sub (f64.const 0.0) (f64.mul (local.get $kw) (f64.load offset=8 (local.get $d)))))
        (f64.store offset=16 (local.get $f)
          (f64.sub (f64.const 0.0) (f64.mul (local.get $kw) (f64.load offset=16 (local.get $d)))))
        (local.set $e
          (f64.add (local.get $e)
            (f64.mul (f64.mul (f64.const 0.5) (local.get $kw)) (call $i_dot3 (local.get $d) (local.get $d)))))
        (local.set $r (i32.add (local.get $r) (i32.const 24)))
        (local.set $f (i32.add (local.get $f) (i32.const 24)))
        (local.set $a (i32.add (local.get $a) (i32.const 24)))
        (br_if $nucleus (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 3))))
      (local.set $d (i32.add (global.get $i_Q) (i32.const 2120)))
      (local.set $x (i32.const 0))
      (loop $axis
        (f64.store (i32.add (local.get $dc) (local.get $x))
          (f64.div
            (f64.add
              (f64.add
                (f64.mul (local.get $mo) (f64.load offset=0 (i32.add (local.get $d) (local.get $x))))
                (f64.mul (local.get $mh) (f64.load offset=24 (i32.add (local.get $d) (local.get $x)))))
              (f64.mul (local.get $mh) (f64.load offset=48 (i32.add (local.get $d) (local.get $x)))))
            (local.get $mt)))
        (br_if $axis (i32.lt_u (local.tee $x (i32.add (local.get $x) (i32.const 8))) (i32.const 24))))
      (local.set $ec
        (f64.add (local.get $ec)
          (f64.mul (f64.mul (f64.const 0.5) (local.get $kc)) (call $i_dot3 (local.get $dc) (local.get $dc)))))
      (br_if $molecule (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
    (f64.store (i32.add (global.get $i_E) (i32.shl (local.get $s) (i32.const 3))) (local.get $e))
    (f64.store offset=128 (i32.add (global.get $i_E) (i32.shl (local.get $s) (i32.const 3))) (local.get $ec))
    (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p)))))

;; i_walk(n) -> i32 (export): n steps of a ring under the known spring: i_move, then i_field.
;; Result: 0; -1 with code 5 unless a ring is open.
(func $i_walk (export "i_walk") (param $n i32) (result i32)
  (if (i32.ne (i32.load offset=20 (i32.const 0)) (i32.const 2)) (then (return (call $i_refuse (i32.const 5)))))
  (block $done
    (loop $step
      (br_if $done (i32.le_s (local.get $n) (i32.const 0)))
      (drop (call $i_move))
      (call $i_field)
      (local.set $n (i32.sub (local.get $n) (i32.const 1)))
      (br $step)))
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; RING.md B7: the readings

;; $i_springs() -> f64: the springs' energy over the copies, a molecule, kJ/mol: the sum from 0.0 over copies
;; and reals of (0.5 k) (d d), d = r - the next copy's, over (P n).
(func $i_springs (result f64)
  (local $s i32) (local $p i32) (local $j i32) (local $end i32) (local $r i32) (local $up i32)
  (local $d f64) (local $sum f64) (local $ko f64) (local $kh f64)
  (local.set $p (i32.load offset=0 (i32.const 0)))
  (local.set $end (i32.mul (i32.load offset=4 (i32.const 0)) (i32.const 9)))
  (local.set $ko (f64.load offset=136 (i32.const 0)))
  (local.set $kh (f64.load offset=144 (i32.const 0)))
  (loop $copy
    (local.set $r (call $i_at (global.get $i_R) (local.get $s)))
    (local.set $up
      (call $i_at (global.get $i_R) (i32.rem_u (i32.add (local.get $s) (i32.const 1)) (local.get $p))))
    (local.set $j (i32.const 0))
    (loop $real
      (local.set $d (f64.sub (f64.load (local.get $r)) (f64.load (local.get $up))))
      (local.set $sum
        (f64.add (local.get $sum)
          (f64.mul
            (f64.mul (f64.const 0.5)
              (select (local.get $kh) (local.get $ko)
                (i32.ge_u (i32.rem_u (local.get $j) (i32.const 9)) (i32.const 3))))
            (f64.mul (local.get $d) (local.get $d)))))
      (local.set $r (i32.add (local.get $r) (i32.const 8)))
      (local.set $up (i32.add (local.get $up) (i32.const 8)))
      (br_if $real (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $end))))
    (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p))))
  (f64.div (local.get $sum)
    (f64.mul (f64.load offset=256 (i32.const 0)) (f64.convert_i32_s (i32.load offset=4 (i32.const 0))))))

;; $i_mid(): THE SUMS READ BY THE MIDDLE OF THE RING, into the head's 272 to 296. A molecule at a time:
;;   each copy's centre c = (((mO rO) + (mH r1)) + (mH r2)) / mt and frame X = (r1 - r2) / its length, Z =
;;   (((r1 + r2) 0.5) - rO) / its length, Y = Z x X; the mean centre rm = the sum / P; the mean frame xb = the
;;   sum of X / its length, zb = the sum of Z less its part along xb, / its length, yb = zb x xb;
;;   each copy's turning off the mean frame v = 0.5 (((xb x X) + (yb x Y)) + (zb x Z)), w = v.v, th = v ((1 +
;;   w/6) + (3 (w w))/40); its pull ft = the sum of its three forces and twist tau = the sum of (r - c) x f;
;;   272 gains ft.(c - rm); 280 gains tau.th; 288 gains (c - rm).(c - rm);
;;   each hydrogen's mean place m over the copies: 296 gains (r - m).(r - m).
;; Scratch at $i_Q: +128 the centres, 24 bytes a copy; +512 the frames, 72 a copy; +1664 on, vectors of 24.
(func $i_mid
  (local $i i32) (local $n i32) (local $s i32) (local $p i32) (local $k i32) (local $x i32) (local $o i32)
  (local $rs i32) (local $fs i32) (local $cen i32) (local $fr i32) (local $rk i32) (local $q i32)
  (local $mo f64) (local $mh f64) (local $mt f64) (local $pf f64) (local $c f64) (local $w f64)
  (local $grow f64) (local $t f64) (local $ac f64) (local $at f64) (local $sc f64) (local $sh f64)
  (local $rm i32) (local $xm i32) (local $zm i32) (local $xb i32) (local $zb i32) (local $yb i32)
  (local $c0 i32) (local $c1 i32) (local $c2 i32) (local $vv i32) (local $th i32) (local $ft i32)
  (local $tau i32) (local $dd i32) (local $cc i32) (local $dr i32) (local $mm i32) (local $xx i32)
  (local $zz i32)
  (local.set $q (global.get $i_Q))
  (local.set $rm (i32.add (local.get $q) (i32.const 1664)))
  (local.set $xm (i32.add (local.get $q) (i32.const 1688)))
  (local.set $zm (i32.add (local.get $q) (i32.const 1712)))
  (local.set $xb (i32.add (local.get $q) (i32.const 1736)))
  (local.set $zb (i32.add (local.get $q) (i32.const 1760)))
  (local.set $yb (i32.add (local.get $q) (i32.const 1784)))
  (local.set $c0 (i32.add (local.get $q) (i32.const 1808)))
  (local.set $c1 (i32.add (local.get $q) (i32.const 1832)))
  (local.set $c2 (i32.add (local.get $q) (i32.const 1856)))
  (local.set $vv (i32.add (local.get $q) (i32.const 1880)))
  (local.set $th (i32.add (local.get $q) (i32.const 1904)))
  (local.set $ft (i32.add (local.get $q) (i32.const 1928)))
  (local.set $tau (i32.add (local.get $q) (i32.const 1952)))
  (local.set $dd (i32.add (local.get $q) (i32.const 1976)))
  (local.set $cc (i32.add (local.get $q) (i32.const 2000)))
  (local.set $dr (i32.add (local.get $q) (i32.const 2024)))
  (local.set $mm (i32.add (local.get $q) (i32.const 2048)))
  (local.set $xx (i32.add (local.get $q) (i32.const 2072)))
  (local.set $zz (i32.add (local.get $q) (i32.const 2096)))
  (local.set $p (i32.load offset=0 (i32.const 0)))
  (local.set $n (i32.load offset=4 (i32.const 0)))
  (local.set $mo (f64.load offset=88 (i32.const 0)))
  (local.set $mh (f64.load offset=96 (i32.const 0)))
  (local.set $mt (f64.load offset=248 (i32.const 0)))
  (local.set $pf (f64.load offset=256 (i32.const 0)))
  (loop $molecule
    (local.set $o (i32.mul (local.get $i) (i32.const 72)))
    (call $i_set3 (local.get $rm) (f64.const 0.0) (f64.const 0.0) (f64.const 0.0))
    (call $i_set3 (local.get $xm) (f64.const 0.0) (f64.const 0.0) (f64.const 0.0))
    (call $i_set3 (local.get $zm) (f64.const 0.0) (f64.const 0.0) (f64.const 0.0))
    ;; one pass: each copy's centre and frame
    (local.set $s (i32.const 0))
    (loop $copy
      (local.set $rs (i32.add (call $i_at (global.get $i_R) (local.get $s)) (local.get $o)))
      (local.set $cen (i32.add (i32.add (local.get $q) (i32.const 128)) (i32.mul (local.get $s) (i32.const 24))))
      (local.set $fr (i32.add (i32.add (local.get $q) (i32.const 512)) (i32.mul (local.get $s) (i32.const 72))))
      (local.set $x (i32.const 0))
      (loop $axis
        (local.set $rk (i32.add (local.get $rs) (local.get $x)))
        (local.set $c
          (f64.div
            (f64.add
              (f64.add
                (f64.mul (local.get $mo) (f64.load offset=0 (local.get $rk)))
                (f64.mul (local.get $mh) (f64.load offset=24 (local.get $rk))))
              (f64.mul (local.get $mh) (f64.load offset=48 (local.get $rk))))
            (local.get $mt)))
        (f64.store (i32.add (local.get $cen) (local.get $x)) (local.get $c))
        (f64.store (i32.add (local.get $rm) (local.get $x))
          (f64.add (f64.load (i32.add (local.get $rm) (local.get $x))) (local.get $c)))
        (f64.store (i32.add (local.get $xx) (local.get $x))
          (f64.sub (f64.load offset=24 (local.get $rk)) (f64.load offset=48 (local.get $rk))))
        (f64.store (i32.add (local.get $zz) (local.get $x))
          (f64.sub
            (f64.mul (f64.add (f64.load offset=24 (local.get $rk)) (f64.load offset=48 (local.get $rk)))
              (f64.const 0.5))
            (f64.load offset=0 (local.get $rk))))
        (br_if $axis (i32.lt_u (local.tee $x (i32.add (local.get $x) (i32.const 8))) (i32.const 24))))
      (call $i_div3 (local.get $xx) (f64.sqrt (call $i_dot3 (local.get $xx) (local.get $xx))))
      (call $i_div3 (local.get $zz) (f64.sqrt (call $i_dot3 (local.get $zz) (local.get $zz))))
      (call $i_add3 (local.get $xm) (local.get $xx))
      (call $i_add3 (local.get $zm) (local.get $zz))
      (call $i_copy3 (local.get $fr) (local.get $xx))
      (call $i_cross3 (i32.add (local.get $fr) (i32.const 24)) (local.get $zz) (local.get $xx))
      (call $i_copy3 (i32.add (local.get $fr) (i32.const 48)) (local.get $zz))
      (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p))))
    ;; the mean centre and the mean frame
    (local.set $t (f64.sqrt (call $i_dot3 (local.get $xm) (local.get $xm))))
    (call $i_div3 (local.get $rm) (local.get $pf))
    (call $i_copy3 (local.get $xb) (local.get $xm))
    (call $i_div3 (local.get $xb) (local.get $t))
    (local.set $t (call $i_dot3 (local.get $zm) (local.get $xb)))
    (call $i_set3 (local.get $zb)
      (f64.sub (f64.load offset=0 (local.get $zm)) (f64.mul (local.get $t) (f64.load offset=0 (local.get $xb))))
      (f64.sub (f64.load offset=8 (local.get $zm)) (f64.mul (local.get $t) (f64.load offset=8 (local.get $xb))))
      (f64.sub (f64.load offset=16 (local.get $zm))
        (f64.mul (local.get $t) (f64.load offset=16 (local.get $xb)))))
    (call $i_div3 (local.get $zb) (f64.sqrt (call $i_dot3 (local.get $zb) (local.get $zb))))
    (call $i_cross3 (local.get $yb) (local.get $zb) (local.get $xb))
    ;; one pass: each copy's pull and twist against its place and turning off the mean
    (local.set $s (i32.const 0))
    (loop $copy
      (local.set $rs (i32.add (call $i_at (global.get $i_R) (local.get $s)) (local.get $o)))
      (local.set $fs (i32.add (call $i_at (global.get $i_F) (local.get $s)) (local.get $o)))
      (local.set $cen (i32.add (i32.add (local.get $q) (i32.const 128)) (i32.mul (local.get $s) (i32.const 24))))
      (local.set $fr (i32.add (i32.add (local.get $q) (i32.const 512)) (i32.mul (local.get $s) (i32.const 72))))
      (call $i_cross3 (local.get $c0) (local.get $xb) (local.get $fr))
      (call $i_cross3 (local.get $c1) (local.get $yb) (i32.add (local.get $fr) (i32.const 24)))
      (call $i_cross3 (local.get $c2) (local.get $zb) (i32.add (local.get $fr) (i32.const 48)))
      (local.set $x (i32.const 0))
      (loop $axis
        (f64.store (i32.add (local.get $vv) (local.get $x))
          (f64.mul (f64.const 0.5)
            (f64.add
              (f64.add (f64.load (i32.add (local.get $c0) (local.get $x)))
                (f64.load (i32.add (local.get $c1) (local.get $x))))
              (f64.load (i32.add (local.get $c2) (local.get $x))))))
        (br_if $axis (i32.lt_u (local.tee $x (i32.add (local.get $x) (i32.const 8))) (i32.const 24))))
      (local.set $w (call $i_dot3 (local.get $vv) (local.get $vv)))
      (local.set $grow
        (f64.add
          (f64.add (f64.const 1.0) (f64.div (local.get $w) (f64.const 6.0)))
          (f64.div (f64.mul (f64.const 3.0) (f64.mul (local.get $w) (local.get $w))) (f64.const 40.0))))
      (call $i_set3 (local.get $th)
        (f64.mul (f64.load offset=0 (local.get $vv)) (local.get $grow))
        (f64.mul (f64.load offset=8 (local.get $vv)) (local.get $grow))
        (f64.mul (f64.load offset=16 (local.get $vv)) (local.get $grow)))
      (call $i_set3 (local.get $ft) (f64.const 0.0) (f64.const 0.0) (f64.const 0.0))
      (call $i_set3 (local.get $tau) (f64.const 0.0) (f64.const 0.0) (f64.const 0.0))
      (local.set $k (i32.const 0))
      (loop $nucleus
        (call $i_sub3 (local.get $dd) (i32.add (local.get $rs) (local.get $k)) (local.get $cen))
        (call $i_cross3 (local.get $cc) (local.get $dd) (i32.add (local.get $fs) (local.get $k)))
        (call $i_add3 (local.get $ft) (i32.add (local.get $fs) (local.get $k)))
        (call $i_add3 (local.get $tau) (local.get $cc))
        (br_if $nucleus (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 24))) (i32.const 72))))
      (call $i_sub3 (local.get $dr) (local.get $cen) (local.get $rm))
      (local.set $ac (f64.add (local.get $ac) (call $i_dot3 (local.get $ft) (local.get $dr))))
      (local.set $at (f64.add (local.get $at) (call $i_dot3 (local.get $tau) (local.get $th))))
      (local.set $sc (f64.add (local.get $sc) (call $i_dot3 (local.get $dr) (local.get $dr))))
      (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p))))
    ;; the hydrogens' spread
    (local.set $k (i32.const 24))
    (loop $hydrogen
      (call $i_set3 (local.get $mm) (f64.const 0.0) (f64.const 0.0) (f64.const 0.0))
      (local.set $s (i32.const 0))
      (loop $copy
        (call $i_add3 (local.get $mm)
          (i32.add (i32.add (call $i_at (global.get $i_R) (local.get $s)) (local.get $o)) (local.get $k)))
        (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p))))
      (call $i_div3 (local.get $mm) (local.get $pf))
      (local.set $s (i32.const 0))
      (loop $copy
        (call $i_sub3 (local.get $dd)
          (i32.add (i32.add (call $i_at (global.get $i_R) (local.get $s)) (local.get $o)) (local.get $k))
          (local.get $mm))
        (local.set $sh (f64.add (local.get $sh) (call $i_dot3 (local.get $dd) (local.get $dd))))
        (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p))))
      (br_if $hydrogen (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 24))) (i32.const 72))))
    (br_if $molecule (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (f64.store offset=272 (i32.const 0) (local.get $ac))
  (f64.store offset=280 (i32.const 0) (local.get $at))
  (f64.store offset=288 (i32.const 0) (local.get $sc))
  (f64.store offset=296 (i32.const 0) (local.get $sh)))

;; i_read(k) -> f64 (export): THE READINGS OF A RING, a molecule (RING.md B7). pn = P n.
;;   0 the potential, the copies' sum / pn, kJ/mol. 5 the centres' part in a known spring, the same.
;;   1 the kinetic energy by the middle with the rigid constant: ((3 kT) - ((ac + at) / (2 pn))) + cc.
;;   2 the springs' energy over the copies. 3 the kinetic energy by the springs: (((3 P) kT) - springs) + (cs -
;;   cp).
;;   4 the centre's part of 1: (1.5 kT) - (ac / (2 pn)).
;;   6 the centres' spread, sc / pn, A^2. 7 the hydrogens' spread, sh / (2 pn), A^2.
;;   8 the copies' speeds as a temperature: (((mu sum) / ACCEL) / (((6 n) P) K_B)) / P, sum of m (v.v), kelvin.
;; 0.0 for another k, and for every k unless a ring is open: one copy is no ring.
(func $i_read (export "i_read") (param $k i32) (result f64)
  (local $pn f64) (local $pf f64) (local $nf f64) (local $kt f64) (local $sum f64) (local $s i32) (local $p i32)
  (local $j i32) (local $end i32) (local $v i32) (local $at i32)
  (if (i32.ne (i32.load offset=20 (i32.const 0)) (i32.const 2)) (then (return (f64.const 0.0))))
  (local.set $p (i32.load offset=0 (i32.const 0)))
  (local.set $pf (f64.load offset=256 (i32.const 0)))
  (local.set $nf (f64.convert_i32_s (i32.load offset=4 (i32.const 0))))
  (local.set $pn (f64.mul (local.get $pf) (local.get $nf)))
  (local.set $kt (f64.load offset=264 (i32.const 0)))
  (if (i32.or (i32.eqz (local.get $k)) (i32.eq (local.get $k) (i32.const 5)))
    (then
      (local.set $at (i32.add (global.get $i_E) (select (i32.const 128) (i32.const 0) (local.get $k))))
      (loop $copy
        (local.set $sum
          (f64.add (local.get $sum)
            (f64.load (i32.add (local.get $at) (i32.shl (local.get $s) (i32.const 3))))))
        (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p))))
      (return (f64.div (local.get $sum) (local.get $pn)))))
  (if (i32.eq (local.get $k) (i32.const 2)) (then (return (call $i_springs))))
  (if (i32.eq (local.get $k) (i32.const 3))
    (then
      (return
        (f64.add
          (f64.sub (f64.mul (f64.mul (f64.const 3.0) (local.get $pf)) (local.get $kt)) (call $i_springs))
          (f64.sub (f64.load offset=184 (i32.const 0)) (f64.load offset=360 (i32.const 0)))))))  ;; cs - cp
  (if (i32.eq (local.get $k) (i32.const 8))
    (then
      (local.set $end (i32.mul (i32.load offset=4 (i32.const 0)) (i32.const 3)))
      (loop $copy
        (local.set $v (call $i_at (global.get $i_V) (local.get $s)))
        (local.set $j (i32.const 0))
        (loop $nucleus
          (local.set $sum
            (f64.add (local.get $sum)
              (f64.mul
                (select (f64.load offset=96 (i32.const 0)) (f64.load offset=88 (i32.const 0))
                  (i32.rem_u (local.get $j) (i32.const 3)))
                (call $i_dot3 (local.get $v) (local.get $v)))))
          (local.set $v (i32.add (local.get $v) (i32.const 24)))
          (br_if $nucleus (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $end))))
        (br_if $copy (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $p))))
      (return
        (f64.div
          (f64.div
            (f64.div (f64.mul (f64.load offset=128 (i32.const 0)) (local.get $sum)) (global.get $i_ACCEL))
            (f64.mul (f64.mul (f64.mul (f64.const 6.0) (local.get $nf)) (local.get $pf)) (global.get $i_KB)))
          (local.get $pf)))))
  (if (i32.or
        (i32.or (i32.eq (local.get $k) (i32.const 1)) (i32.eq (local.get $k) (i32.const 4)))
        (i32.or (i32.eq (local.get $k) (i32.const 6)) (i32.eq (local.get $k) (i32.const 7))))
    (then
      (call $i_mid)
      (if (i32.eq (local.get $k) (i32.const 1))
        (then
          (return
            (f64.add
              (f64.sub (f64.mul (f64.const 3.0) (local.get $kt))
                (f64.div
                  (f64.add (f64.load offset=272 (i32.const 0)) (f64.load offset=280 (i32.const 0)))
                  (f64.mul (f64.const 2.0) (local.get $pn))))
              (f64.load offset=192 (i32.const 0))))))  ;; cc
      (if (i32.eq (local.get $k) (i32.const 4))
        (then
          (return
            (f64.sub (f64.mul (f64.const 1.5) (local.get $kt))
              (f64.div (f64.load offset=272 (i32.const 0)) (f64.mul (f64.const 2.0) (local.get $pn)))))))
      (if (i32.eq (local.get $k) (i32.const 6))
        (then (return (f64.div (f64.load offset=288 (i32.const 0)) (local.get $pn)))))
      (return (f64.div (f64.load offset=296 (i32.const 0)) (f64.mul (f64.const 2.0) (local.get $pn))))))
  (f64.const 0.0))

;; i_spread(s, k) -> i32 (export): COPY s MOVED FOR THE PUSH into $i_W: x and y of each nucleus plus k times
;; the mean over the copies of the oxygen's x and y, the sum from 0.0 over the copies / P; z as it stands. No
;; spring is stretched: every copy of a molecule moves by the same step.
;; Result: 1; 0 unless a ring is open and s is one of its copies.
(func $i_spread (export "i_spread") (param $s i32) (param $k f64) (result i32)
  (local $i i32) (local $n i32) (local $p i32) (local $c i32) (local $x i32) (local $o i32) (local $from i32)
  (local $to i32) (local $mid f64) (local $shift f64) (local $pf f64)
  (if (i32.ne (i32.load offset=20 (i32.const 0)) (i32.const 2)) (then (return (i32.const 0))))
  (local.set $p (i32.load offset=0 (i32.const 0)))
  (if (i32.ge_u (local.get $s) (local.get $p)) (then (return (i32.const 0))))
  (local.set $n (i32.load offset=4 (i32.const 0)))
  (local.set $pf (f64.load offset=256 (i32.const 0)))
  (loop $molecule
    (local.set $o (i32.mul (local.get $i) (i32.const 72)))
    (local.set $x (i32.const 0))
    (loop $axis
      (local.set $shift (f64.const 0.0))
      (if (i32.lt_u (local.get $x) (i32.const 16))
        (then
          (local.set $mid (f64.const 0.0))
          (local.set $c (i32.const 0))
          (loop $copy
            (local.set $mid
              (f64.add (local.get $mid)
                (f64.load
                  (i32.add (i32.add (call $i_at (global.get $i_R) (local.get $c)) (local.get $o))
                    (local.get $x)))))
            (br_if $copy (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $p))))
          (local.set $shift (f64.mul (local.get $k) (f64.div (local.get $mid) (local.get $pf))))))
      (local.set $from
        (i32.add (i32.add (call $i_at (global.get $i_R) (local.get $s)) (local.get $o)) (local.get $x)))
      (local.set $to (i32.add (i32.add (global.get $i_W) (local.get $o)) (local.get $x)))
      (f64.store offset=0 (local.get $to) (f64.add (f64.load offset=0 (local.get $from)) (local.get $shift)))
      (f64.store offset=24 (local.get $to) (f64.add (f64.load offset=24 (local.get $from)) (local.get $shift)))
      (f64.store offset=48 (local.get $to) (f64.add (f64.load offset=48 (local.get $from)) (local.get $shift)))
      (br_if $axis (i32.lt_u (local.tee $x (i32.add (local.get $x) (i32.const 8))) (i32.const 24))))
    (br_if $molecule (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (i32.const 1))

;; i_push(ep, em, k, rho) -> f64 (export): THE PUSH ON THE SIDES, MPa: (((2 kT) - ((ep - em) / (2 k))) / (2
;; (MASS / rho))) MPA. ep, em: the mean potential a molecule a copy at the sides times 1 + k and 1 - k, kJ/mol.
;; rho: the density, g/cm3. The first term is the middles' own push, classical in the ring's mean.
(func $i_push (export "i_push") (param $ep f64) (param $em f64) (param $k f64) (param $rho f64) (result f64)
  (f64.mul
    (f64.div
      (f64.sub
        (f64.mul (f64.const 2.0) (f64.load offset=264 (i32.const 0)))
        (f64.div (f64.sub (local.get $ep) (local.get $em)) (f64.mul (f64.const 2.0) (local.get $k))))
      (f64.mul (f64.const 2.0) (f64.div (global.get $i_MASS) (local.get $rho))))
    (global.get $i_MPA)))

;; i_free() -> f64 (export): A FREE MOLECULE'S SPRINGS OVER THE COPIES, the closed form through hbar^2, kJ/mol:
;; ((3 (P - 1)) kT) + ((cs - cc) - cp). 0.0 unless a ring is open.
(func $i_free (export "i_free") (result f64)
  (if (i32.ne (i32.load offset=20 (i32.const 0)) (i32.const 2)) (then (return (f64.const 0.0))))
  (f64.add
    (f64.mul
      (f64.mul (f64.const 3.0) (f64.sub (f64.load offset=256 (i32.const 0)) (f64.const 1.0)))
      (f64.load offset=264 (i32.const 0)))
    (f64.sub
      (f64.sub (f64.load offset=184 (i32.const 0)) (f64.load offset=192 (i32.const 0)))
      (f64.load offset=360 (i32.const 0)))))

;; ---------------------------------------------------------------------------------------------
;; the digest

;; $i_eat(h, at, bytes) -> i64: FNV-1a over bytes at at: h = (h xor byte) 0x100000001b3, a byte at a time.
(func $i_eat (param $h i64) (param $at i32) (param $bytes i32) (result i64)
  (local $end i32)
  (local.set $end (i32.add (local.get $at) (local.get $bytes)))
  (block $done
    (loop $byte
      (br_if $done (i32.ge_u (local.get $at) (local.get $end)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $at))) (i64.const 0x100000001b3)))
      (local.set $at (i32.add (local.get $at) (i32.const 1)))
      (br $byte)))
  (local.get $h))

;; i_digest() -> i64 (export): FNV-1a from 0xcbf29ce484222325 over the generator's four words and the steps
;; (the head's bytes 24 to 44), then each copy's places and its velocities in turn, 72 n bytes each.
(func $i_digest (export "i_digest") (result i64)
  (local $h i64) (local $s i32) (local $p i32) (local $bytes i32)
  (local.set $h (call $i_eat (i64.const 0xcbf29ce484222325) (i32.const 24) (i32.const 20)))
  (local.set $p (i32.load offset=0 (i32.const 0)))
  (local.set $bytes (i32.mul (i32.load offset=4 (i32.const 0)) (i32.const 72)))
  (block $done
    (loop $copy
      (br_if $done (i32.ge_u (local.get $s) (local.get $p)))
      (local.set $h
        (call $i_eat (local.get $h) (call $i_at (global.get $i_R) (local.get $s)) (local.get $bytes)))
      (local.set $h
        (call $i_eat (local.get $h) (call $i_at (global.get $i_V) (local.get $s)) (local.get $bytes)))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $copy)))
  (local.get $h))
