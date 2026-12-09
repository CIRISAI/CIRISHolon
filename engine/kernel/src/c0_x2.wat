;; c0_x2.wat -- tier X2, the kernel extension {E-SHIFT, E-BATH, E-COUP} (SPEC_B2X.md, frozen dad5233d; amendment 1
;; d7556fba: BASE2X = 0x6F80000, page 1784). Twin: engine/crates/holon-kernel-ref/src/x2.rs, operation for operation.
;; Calls the certified kernel unchanged: $x3_t and XC3 (S1's exact arm, 80_exact3.wat), $l1_sincos (b0_loop1.wat),
;; $atan (30_coarse.wat). Posts nothing to the ledger and writes no marks.

(global $BASE2X i32 (i32.const 0x6F80000))
(global $HEAD2X i32 (i32.const 0x6F80000)) ;; mA @0, mB @4, stale2x @8, imp2x @12, refusals2x @16, e2x @20
(global $AMP2X  i32 (i32.const 0x6F80100)) ;; re, im of |00>, |01>, |10>, |11>
(global $TRIG2X i32 (i32.const 0x6F80200)) ;; COS32[0..31], then SIN32[0..31]
(global $EXA2X  i32 (i32.const 0x6F81000)) ;; four Cyc<32>, 256 B each
(global $IMP2X  i32 (i32.const 0x6F81400)) ;; 125 sites x (u_re, u_im, d_re, d_im) i32
(global $SYME2X i32 (i32.const 0x6F82000)) ;; SYM2X: the symbol's e (i32)
(global $SYM2X  i32 (i32.const 0x6F82008)) ;; the symbol's four Cyc<32> U00, U01, U10, U11
(global $OUT2X  i32 (i32.const 0x6F82410)) ;; SYM2X's product: four Cyc<32>
(global $SCR2X  i32 (i32.const 0x6F84000)) ;; SCRATCH2X: T0 @0, T1 @0x100, T2 @0x200, T3 @0x300, f64 words @0x400

;; ---------------------------------------------------------------------------------------------
;; checked i64 (traps where the referee panics)

(func $x2_chk_add (export "x2_checked_add") (param $a i64) (param $b i64) (result i64)
  (local $s i64)
  (local.set $s (i64.add (local.get $a) (local.get $b)))
  (if (i64.lt_s (i64.and (i64.xor (local.get $a) (local.get $s)) (i64.xor (local.get $b) (local.get $s))) (i64.const 0))
    (then (unreachable)))
  (local.get $s))

(func $x2_chk_sub (param $a i64) (param $b i64) (result i64)
  (local $d i64)
  (local.set $d (i64.sub (local.get $a) (local.get $b)))
  (if (i64.lt_s (i64.and (i64.xor (local.get $a) (local.get $b)) (i64.xor (local.get $a) (local.get $d))) (i64.const 0))
    (then (unreachable)))
  (local.get $d))

(func $x2_chk_mul (export "x2_checked_mul") (param $a i64) (param $b i64) (result i64)
  (local $p i64)
  (if (i64.eqz (local.get $a)) (then (return (i64.const 0))))
  (if (i32.and (i64.eq (local.get $a) (i64.const -1)) (i64.eq (local.get $b) (i64.const -9223372036854775808)))
    (then (unreachable)))
  (local.set $p (i64.mul (local.get $a) (local.get $b)))
  (if (i64.ne (i64.div_s (local.get $p) (local.get $a)) (local.get $b)) (then (unreachable)))
  (local.get $p))

;; ---------------------------------------------------------------------------------------------
;; Cyc<32> on addresses (32 x i64)

(func $x2c_zero (param $p i32)
  (local $j i32)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $j) (i32.const 32)))
    (i64.store (i32.add (local.get $p) (i32.shl (local.get $j) (i32.const 3))) (i64.const 0))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br $l))))

(func $x2c_copy (param $dst i32) (param $src i32)
  (local $j i32)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $j) (i32.const 256)))
    (i64.store (i32.add (local.get $dst) (local.get $j)) (i64.load (i32.add (local.get $src) (local.get $j))))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br $l))))

;; acc += v zeta^k, k reduced mod 64
(func $x2c_addpow (param $p i32) (param $v i64) (param $k i64)
  (local $r i32) (local $a i32)
  (local.set $r (i32.wrap_i64 (i64.rem_s (i64.add (i64.rem_s (local.get $k) (i64.const 64)) (i64.const 64)) (i64.const 64))))
  (if (i32.lt_u (local.get $r) (i32.const 32))
    (then
      (local.set $a (i32.add (local.get $p) (i32.shl (local.get $r) (i32.const 3))))
      (i64.store (local.get $a) (call $x2_chk_add (i64.load (local.get $a)) (local.get $v))))
    (else
      (local.set $a (i32.add (local.get $p) (i32.shl (i32.sub (local.get $r) (i32.const 32)) (i32.const 3))))
      (i64.store (local.get $a) (call $x2_chk_sub (i64.load (local.get $a)) (local.get $v))))))

(func $x2c_pow (param $p i32) (param $k i64)
  (call $x2c_zero (local.get $p))
  (call $x2c_addpow (local.get $p) (i64.const 1) (local.get $k)))

(func $x2c_add (param $dst i32) (param $a i32) (param $b i32)
  (local $j i32)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $j) (i32.const 256)))
    (i64.store (i32.add (local.get $dst) (local.get $j))
      (call $x2_chk_add (i64.load (i32.add (local.get $a) (local.get $j))) (i64.load (i32.add (local.get $b) (local.get $j)))))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br $l))))

(func $x2c_sub (param $dst i32) (param $a i32) (param $b i32)
  (local $j i32)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $j) (i32.const 256)))
    (i64.store (i32.add (local.get $dst) (local.get $j))
      (call $x2_chk_sub (i64.load (i32.add (local.get $a) (local.get $j))) (i64.load (i32.add (local.get $b) (local.get $j)))))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br $l))))

;; dst = -a (dst may equal a)
(func $x2c_neg (param $dst i32) (param $a i32)
  (local $j i32)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $j) (i32.const 256)))
    (i64.store (i32.add (local.get $dst) (local.get $j))
      (call $x2_chk_sub (i64.const 0) (i64.load (i32.add (local.get $a) (local.get $j)))))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br $l))))

;; dst = conj(a): c_0 -> c_0, c_j -> -c_{32-j} (dst != a)
(func $x2c_conj (param $dst i32) (param $a i32)
  (local $j i32)
  (i64.store (local.get $dst) (i64.load (local.get $a)))
  (local.set $j (i32.const 1))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $j) (i32.const 32)))
    (i64.store (i32.add (local.get $dst) (i32.shl (i32.sub (i32.const 32) (local.get $j)) (i32.const 3)))
      (call $x2_chk_sub (i64.const 0) (i64.load (i32.add (local.get $a) (i32.shl (local.get $j) (i32.const 3))))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br $l))))

;; dst = a b, negacyclic (dst distinct from a and b)
(func $x2c_mul (param $dst i32) (param $a i32) (param $b i32)
  (local $i i32) (local $j i32) (local $ai i64) (local $bj i64) (local $p i64) (local $k i32) (local $q i32)
  (call $x2c_zero (local.get $dst))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 32)))
    (local.set $ai (i64.load (i32.add (local.get $a) (i32.shl (local.get $i) (i32.const 3)))))
    (if (i64.ne (local.get $ai) (i64.const 0))
      (then
        (local.set $j (i32.const 0))
        (block $dj (loop $lj
          (br_if $dj (i32.ge_u (local.get $j) (i32.const 32)))
          (local.set $bj (i64.load (i32.add (local.get $b) (i32.shl (local.get $j) (i32.const 3)))))
          (if (i64.ne (local.get $bj) (i64.const 0))
            (then
              (local.set $p (call $x2_chk_mul (local.get $ai) (local.get $bj)))
              (local.set $k (i32.add (local.get $i) (local.get $j)))
              (if (i32.lt_u (local.get $k) (i32.const 32))
                (then
                  (local.set $q (i32.add (local.get $dst) (i32.shl (local.get $k) (i32.const 3))))
                  (i64.store (local.get $q) (call $x2_chk_add (i64.load (local.get $q)) (local.get $p))))
                (else
                  (local.set $q (i32.add (local.get $dst) (i32.shl (i32.sub (local.get $k) (i32.const 32)) (i32.const 3))))
                  (i64.store (local.get $q) (call $x2_chk_sub (i64.load (local.get $q)) (local.get $p)))))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $lj)))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li))))

;; lowest terms over four consecutive Cyc<32> at $v sharing the i32 exponent at $ep
(func $x2_reduce4 (param $ep i32) (param $v i32)
  (local $j i32) (local $even i32)
  (block $done (loop $again
    (br_if $done (i32.le_s (i32.load (local.get $ep)) (i32.const 0)))
    (local.set $even (i32.const 1))
    (local.set $j (i32.const 0))
    (block $d (loop $l
      (br_if $d (i32.ge_u (local.get $j) (i32.const 1024)))
      (if (i64.ne (i64.and (i64.load (i32.add (local.get $v) (local.get $j))) (i64.const 1)) (i64.const 0))
        (then (local.set $even (i32.const 0))))
      (local.set $j (i32.add (local.get $j) (i32.const 8)))
      (br $l)))
    (br_if $done (i32.eqz (local.get $even)))
    (local.set $j (i32.const 0))
    (block $d2 (loop $l2
      (br_if $d2 (i32.ge_u (local.get $j) (i32.const 1024)))
      (i64.store (i32.add (local.get $v) (local.get $j))
        (i64.div_s (i64.load (i32.add (local.get $v) (local.get $j))) (i64.const 2)))
      (local.set $j (i32.add (local.get $j) (i32.const 8)))
      (br $l2)))
    (i32.store (local.get $ep) (i32.sub (i32.load (local.get $ep)) (i32.const 1)))
    (br $again))))

;; ---------------------------------------------------------------------------------------------
;; f64

;; 2^-e, formed by reinterpret ((1023 - e) << 52), 0 <= e <= 1022
(func $x2_pow2neg (param $e i32) (result f64)
  (if (i32.or (i32.lt_s (local.get $e) (i32.const 0)) (i32.gt_s (local.get $e) (i32.const 1022))) (then (unreachable)))
  (f64.reinterpret_i64 (i64.shl (i64.extend_i32_s (i32.sub (i32.const 1023) (local.get $e))) (i64.const 52))))

;; to_f64 of one exact entry under exponent e: re = sum_j f64(c_j) COS32[j] from 0.0, im likewise, each times 2^-e
(func $x2_to_f64 (param $c i32) (param $e i32) (result f64 f64)
  (local $j i32) (local $re f64) (local $im f64) (local $v f64) (local $s f64)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $j) (i32.const 32)))
    (local.set $v (f64.convert_i64_s (i64.load (i32.add (local.get $c) (i32.shl (local.get $j) (i32.const 3))))))
    (local.set $re (f64.add (local.get $re)
      (f64.mul (local.get $v) (f64.load (i32.add (global.get $TRIG2X) (i32.shl (local.get $j) (i32.const 3)))))))
    (local.set $im (f64.add (local.get $im)
      (f64.mul (local.get $v) (f64.load (i32.add (global.get $TRIG2X) (i32.add (i32.const 256) (i32.shl (local.get $j) (i32.const 3))))))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br $l)))
  (local.set $s (call $x2_pow2neg (local.get $e)))
  (f64.mul (local.get $re) (local.get $s))
  (f64.mul (local.get $im) (local.get $s)))

;; L1's $l1_cmul order: (a, b)(c, d) = (a c - b d, a d + b c)
(func $x2_cmul (param $ar f64) (param $ai f64) (param $br f64) (param $bi f64) (result f64 f64)
  (f64.sub (f64.mul (local.get $ar) (local.get $br)) (f64.mul (local.get $ai) (local.get $bi)))
  (f64.add (f64.mul (local.get $ar) (local.get $bi)) (f64.mul (local.get $ai) (local.get $br))))

;; the exact arm into the f64 arm (to_f64 of each amplitude under e2x)
(func $x2_exact_to_f64
  (local $k i32) (local $re f64) (local $im f64)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $k) (i32.const 4)))
    (call $x2_to_f64 (i32.add (global.get $EXA2X) (i32.shl (local.get $k) (i32.const 8))) (i32.load offset=20 (global.get $HEAD2X)))
    (local.set $im)
    (local.set $re)
    (f64.store (i32.add (global.get $AMP2X) (i32.shl (local.get $k) (i32.const 4))) (local.get $re))
    (f64.store offset=8 (i32.add (global.get $AMP2X) (i32.shl (local.get $k) (i32.const 4))) (local.get $im))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $l))))

;; a side's 2 x 2 on the f64 arm: U given as 8 f64 at $u (U00, U01, U10, U11, re then im);
;; side 0 pairs (0, 2), (1, 3); side 1 pairs (0, 1), (2, 3)
(func $x2_apply_f64 (param $side i32) (param $u i32)
  (local $t i32) (local $p i32) (local $q i32)
  (local $a0r f64) (local $a0i f64) (local $a1r f64) (local $a1i f64)
  (local $xr f64) (local $xi f64) (local $yr f64) (local $yi f64)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $t) (i32.const 2)))
    (if (i32.eqz (local.get $side))
      (then (local.set $p (local.get $t)) (local.set $q (i32.add (local.get $t) (i32.const 2))))
      (else (local.set $p (i32.shl (local.get $t) (i32.const 1))) (local.set $q (i32.add (i32.shl (local.get $t) (i32.const 1)) (i32.const 1)))))
    (local.set $a0r (f64.load (i32.add (global.get $AMP2X) (i32.shl (local.get $p) (i32.const 4)))))
    (local.set $a0i (f64.load offset=8 (i32.add (global.get $AMP2X) (i32.shl (local.get $p) (i32.const 4)))))
    (local.set $a1r (f64.load (i32.add (global.get $AMP2X) (i32.shl (local.get $q) (i32.const 4)))))
    (local.set $a1i (f64.load offset=8 (i32.add (global.get $AMP2X) (i32.shl (local.get $q) (i32.const 4)))))
    ;; n0 = U00 a0 + U01 a1
    (call $x2_cmul (f64.load (local.get $u)) (f64.load offset=8 (local.get $u)) (local.get $a0r) (local.get $a0i))
    (local.set $xi) (local.set $xr)
    (call $x2_cmul (f64.load offset=16 (local.get $u)) (f64.load offset=24 (local.get $u)) (local.get $a1r) (local.get $a1i))
    (local.set $yi) (local.set $yr)
    (f64.store (i32.add (global.get $AMP2X) (i32.shl (local.get $p) (i32.const 4))) (f64.add (local.get $xr) (local.get $yr)))
    (f64.store offset=8 (i32.add (global.get $AMP2X) (i32.shl (local.get $p) (i32.const 4))) (f64.add (local.get $xi) (local.get $yi)))
    ;; n1 = U10 a0 + U11 a1
    (call $x2_cmul (f64.load offset=32 (local.get $u)) (f64.load offset=40 (local.get $u)) (local.get $a0r) (local.get $a0i))
    (local.set $xi) (local.set $xr)
    (call $x2_cmul (f64.load offset=48 (local.get $u)) (f64.load offset=56 (local.get $u)) (local.get $a1r) (local.get $a1i))
    (local.set $yi) (local.set $yr)
    (f64.store (i32.add (global.get $AMP2X) (i32.shl (local.get $q) (i32.const 4))) (f64.add (local.get $xr) (local.get $yr)))
    (f64.store offset=8 (i32.add (global.get $AMP2X) (i32.shl (local.get $q) (i32.const 4))) (f64.add (local.get $xi) (local.get $yi)))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br $l))))

;; ---------------------------------------------------------------------------------------------
;; exports (SPEC_B2X section 6)

(func $x2_load_impulse (export "x2_load_impulse") (result i32)
  (local $dz i32) (local $dy i32) (local $dx i32) (local $n i32) (local $src i32) (local $dst i32) (local $j i32)
  (local $x f64) (local $s f64) (local $c f64)
  (if (i32.ne (call $x3_t) (i32.const 1)) (then (return (i32.const 0))))
  (local.set $dz (i32.const -2))
  (block $dzd (loop $dzl
    (br_if $dzd (i32.gt_s (local.get $dz) (i32.const 2)))
    (local.set $dy (i32.const -2))
    (block $dyd (loop $dyl
      (br_if $dyd (i32.gt_s (local.get $dy) (i32.const 2)))
      (local.set $dx (i32.const -2))
      (block $dxd (loop $dxl
        (br_if $dxd (i32.gt_s (local.get $dx) (i32.const 2)))
        (local.set $src (i32.add (global.get $XC3)
          (i32.shl
            (i32.add (i32.add (i32.const 16) (local.get $dx))
              (i32.mul (i32.const 32) (i32.add (i32.add (i32.const 16) (local.get $dy))
                (i32.mul (i32.const 32) (i32.add (i32.const 16) (local.get $dz))))))
            (i32.const 4))))
        (local.set $dst (i32.add (global.get $IMP2X) (i32.shl (local.get $n) (i32.const 4))))
        (i32.store (local.get $dst) (i32.load (local.get $src)))
        (i32.store offset=4 (local.get $dst) (i32.load offset=4 (local.get $src)))
        (i32.store offset=8 (local.get $dst) (i32.load offset=8 (local.get $src)))
        (i32.store offset=12 (local.get $dst) (i32.load offset=12 (local.get $src)))
        (local.set $n (i32.add (local.get $n) (i32.const 1)))
        (local.set $dx (i32.add (local.get $dx) (i32.const 1)))
        (br $dxl)))
      (local.set $dy (i32.add (local.get $dy) (i32.const 1)))
      (br $dyl)))
    (local.set $dz (i32.add (local.get $dz) (i32.const 1)))
    (br $dzl)))
  (i32.store offset=12 (global.get $HEAD2X) (i32.const 1))
  ;; TRIG2X: (SIN32[j], COS32[j]) = l1_sincos((PI * f64(j)) / 32.0)
  (block $td (loop $tl
    (br_if $td (i32.ge_u (local.get $j) (i32.const 32)))
    (local.set $x (f64.div (f64.mul (f64.reinterpret_i64 (i64.const 0x400921FB54442D18)) (f64.convert_i32_s (local.get $j)))
                           (f64.const 32.0)))
    (call $l1_sincos (local.get $x))
    (local.set $c)
    (local.set $s)
    (f64.store (i32.add (global.get $TRIG2X) (i32.shl (local.get $j) (i32.const 3))) (local.get $c))
    (f64.store (i32.add (global.get $TRIG2X) (i32.add (i32.const 256) (i32.shl (local.get $j) (i32.const 3)))) (local.get $s))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br $tl)))
  (i32.const 1))

(func $x2_init (export "x2_init") (param $ma i32) (param $mb i32) (param $kind i32) (result i32)
  (local $k i32)
  (if (i32.ne (i32.load offset=12 (global.get $HEAD2X)) (i32.const 1)) (then (return (i32.const 0))))
  (if (i32.or (i32.lt_s (local.get $ma) (i32.const 0)) (i32.gt_s (local.get $ma) (i32.const 32767))) (then (return (i32.const 0))))
  (if (i32.or (i32.lt_s (local.get $mb) (i32.const 0)) (i32.gt_s (local.get $mb) (i32.const 32767))) (then (return (i32.const 0))))
  (if (i32.or (i32.lt_s (local.get $kind) (i32.const 0)) (i32.gt_s (local.get $kind) (i32.const 6))) (then (return (i32.const 0))))
  (i32.store (global.get $HEAD2X) (local.get $ma))
  (i32.store offset=4 (global.get $HEAD2X) (local.get $mb))
  (i32.store offset=8 (global.get $HEAD2X) (i32.const 0))
  (i32.store offset=16 (global.get $HEAD2X) (i32.const 0))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $k) (i32.const 4)))
    (call $x2c_zero (i32.add (global.get $EXA2X) (i32.shl (local.get $k) (i32.const 8))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $l)))
  (if (i32.lt_s (local.get $kind) (i32.const 4))
    (then
      (i32.store offset=20 (global.get $HEAD2X) (i32.const 0))
      (call $x2c_pow (i32.add (global.get $EXA2X) (i32.shl (local.get $kind) (i32.const 8))) (i64.const 0)))
    (else
      (i32.store offset=20 (global.get $HEAD2X) (i32.const 1))
      (if (i32.eq (local.get $kind) (i32.const 4))
        (then
          (local.set $k (i32.const 0))
          (block $d4 (loop $l4
            (br_if $d4 (i32.ge_u (local.get $k) (i32.const 4)))
            (call $x2c_pow (i32.add (global.get $EXA2X) (i32.shl (local.get $k) (i32.const 8))) (i64.const 0))
            (local.set $k (i32.add (local.get $k) (i32.const 1)))
            (br $l4))))
        (else
          ;; w = zeta^8 - zeta^24 into |00>; |10>: w (kind 5) or zeta^8 + zeta^24 (kind 6)
          (call $x2c_pow (global.get $SCR2X) (i64.const 8))
          (call $x2c_pow (i32.add (global.get $SCR2X) (i32.const 0x100)) (i64.const 24))
          (call $x2c_sub (global.get $EXA2X) (global.get $SCR2X) (i32.add (global.get $SCR2X) (i32.const 0x100)))
          (if (i32.eq (local.get $kind) (i32.const 5))
            (then (call $x2c_sub (i32.add (global.get $EXA2X) (i32.const 0x200)) (global.get $SCR2X) (i32.add (global.get $SCR2X) (i32.const 0x100))))
            (else (call $x2c_add (i32.add (global.get $EXA2X) (i32.const 0x200)) (global.get $SCR2X) (i32.add (global.get $SCR2X) (i32.const 0x100)))))))))
  (call $x2_exact_to_f64)
  (i32.const 1))

(func $x2_shift (export "x2_shift") (param $side i32) (param $d1 i32) (param $d2 i32) (param $d3 i32) (result i32)
  (local $m i32) (local $a i32)
  (if (i32.gt_u (local.get $side) (i32.const 1)) (then (return (i32.const 0))))
  (if (i32.gt_u (local.get $d1) (i32.const 31)) (then (return (i32.const 0))))
  (if (i32.gt_u (local.get $d2) (i32.const 31)) (then (return (i32.const 0))))
  (if (i32.gt_u (local.get $d3) (i32.const 31)) (then (return (i32.const 0))))
  (local.set $a (i32.add (global.get $HEAD2X) (i32.shl (local.get $side) (i32.const 2))))
  (local.set $m (i32.load (local.get $a)))
  (i32.store (local.get $a)
    (i32.add (i32.rem_u (i32.add (i32.rem_u (local.get $m) (i32.const 32)) (local.get $d1)) (i32.const 32))
      (i32.mul (i32.const 32)
        (i32.add (i32.rem_u (i32.add (i32.rem_u (i32.div_u (local.get $m) (i32.const 32)) (i32.const 32)) (local.get $d2)) (i32.const 32))
          (i32.mul (i32.const 32) (i32.rem_u (i32.add (i32.div_u (local.get $m) (i32.const 1024)) (local.get $d3)) (i32.const 32)))))))
  (i32.const 1))

;; S1's frame symbol at mode $mi into SYM2X: alpha, beta from the impulse, then (alpha, -conj beta, beta, conj alpha), e = 4, reduced
(func $x2_symbol (param $mi i32)
  (local $m1 i64) (local $m2 i64) (local $m3 i64) (local $dz i64) (local $dy i64) (local $dx i64) (local $k i64)
  (local $n i32) (local $s i32)
  (local.set $m1 (i64.extend_i32_s (i32.rem_u (local.get $mi) (i32.const 32))))
  (local.set $m2 (i64.extend_i32_s (i32.rem_u (i32.div_u (local.get $mi) (i32.const 32)) (i32.const 32))))
  (local.set $m3 (i64.extend_i32_s (i32.div_u (local.get $mi) (i32.const 1024))))
  (call $x2c_zero (global.get $SYM2X))
  (call $x2c_zero (i32.add (global.get $SYM2X) (i32.const 0x200)))
  (local.set $dz (i64.const -2))
  (block $dzd (loop $dzl
    (br_if $dzd (i64.gt_s (local.get $dz) (i64.const 2)))
    (local.set $dy (i64.const -2))
    (block $dyd (loop $dyl
      (br_if $dyd (i64.gt_s (local.get $dy) (i64.const 2)))
      (local.set $dx (i64.const -2))
      (block $dxd (loop $dxl
        (br_if $dxd (i64.gt_s (local.get $dx) (i64.const 2)))
        (local.set $s (i32.add (global.get $IMP2X) (i32.shl (local.get $n) (i32.const 4))))
        (local.set $k (i64.sub (i64.const 0)
          (i64.add (i64.add (i64.mul (local.get $m1) (local.get $dx)) (i64.mul (local.get $m2) (local.get $dy)))
                   (i64.mul (local.get $m3) (local.get $dz)))))
        (call $x2c_addpow (global.get $SYM2X) (i64.extend_i32_s (i32.load (local.get $s))) (local.get $k))
        (call $x2c_addpow (global.get $SYM2X) (i64.extend_i32_s (i32.load offset=4 (local.get $s))) (i64.add (local.get $k) (i64.const 16)))
        (call $x2c_addpow (i32.add (global.get $SYM2X) (i32.const 0x200)) (i64.extend_i32_s (i32.load offset=8 (local.get $s))) (local.get $k))
        (call $x2c_addpow (i32.add (global.get $SYM2X) (i32.const 0x200)) (i64.extend_i32_s (i32.load offset=12 (local.get $s))) (i64.add (local.get $k) (i64.const 16)))
        (local.set $n (i32.add (local.get $n) (i32.const 1)))
        (local.set $dx (i64.add (local.get $dx) (i64.const 1)))
        (br $dxl)))
      (local.set $dy (i64.add (local.get $dy) (i64.const 1)))
      (br $dyl)))
    (local.set $dz (i64.add (local.get $dz) (i64.const 1)))
    (br $dzl)))
  ;; U01 = -conj(beta), U11 = conj(alpha)
  (call $x2c_conj (global.get $SCR2X) (i32.add (global.get $SYM2X) (i32.const 0x200)))
  (call $x2c_neg (i32.add (global.get $SYM2X) (i32.const 0x100)) (global.get $SCR2X))
  (call $x2c_conj (i32.add (global.get $SYM2X) (i32.const 0x300)) (global.get $SYM2X))
  (i32.store (global.get $SYME2X) (i32.const 4))
  (call $x2_reduce4 (global.get $SYME2X) (global.get $SYM2X)))

(func $x2_frame (export "x2_frame") (param $side i32) (result i32)
  (local $e i32) (local $k i32) (local $u i32) (local $t i32) (local $p i32) (local $q i32) (local $re f64) (local $im f64)
  (if (i32.gt_u (local.get $side) (i32.const 1)) (then (return (i32.const 0))))
  (if (i32.ne (i32.load offset=12 (global.get $HEAD2X)) (i32.const 1)) (then (return (i32.const 0))))
  (call $x2_symbol (i32.load (i32.add (global.get $HEAD2X) (i32.shl (local.get $side) (i32.const 2)))))
  (local.set $e (i32.load (global.get $SYME2X)))
  ;; the f64 symbol at SCRATCH f64 words
  (local.set $u (i32.add (global.get $SCR2X) (i32.const 0x400)))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $k) (i32.const 4)))
    (call $x2_to_f64 (i32.add (global.get $SYM2X) (i32.shl (local.get $k) (i32.const 8))) (local.get $e))
    (local.set $im) (local.set $re)
    (f64.store (i32.add (local.get $u) (i32.shl (local.get $k) (i32.const 4))) (local.get $re))
    (f64.store offset=8 (i32.add (local.get $u) (i32.shl (local.get $k) (i32.const 4))) (local.get $im))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $l)))
  (call $x2_apply_f64 (local.get $side) (local.get $u))
  (if (i32.eqz (i32.load offset=8 (global.get $HEAD2X)))
    (then
      ;; OUT2X <- EXA2X, then per pair out[p] = U00 a0 + U01 a1, out[q] = U10 a0 + U11 a1
      (local.set $k (i32.const 0))
      (block $dc (loop $lc
        (br_if $dc (i32.ge_u (local.get $k) (i32.const 4)))
        (call $x2c_copy (i32.add (global.get $OUT2X) (i32.shl (local.get $k) (i32.const 8))) (i32.add (global.get $EXA2X) (i32.shl (local.get $k) (i32.const 8))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $lc)))
      (local.set $t (i32.const 0))
      (block $dp (loop $lp
        (br_if $dp (i32.ge_u (local.get $t) (i32.const 2)))
        (if (i32.eqz (local.get $side))
          (then (local.set $p (local.get $t)) (local.set $q (i32.add (local.get $t) (i32.const 2))))
          (else (local.set $p (i32.shl (local.get $t) (i32.const 1))) (local.set $q (i32.add (i32.shl (local.get $t) (i32.const 1)) (i32.const 1)))))
        (call $x2c_mul (global.get $SCR2X) (global.get $SYM2X) (i32.add (global.get $EXA2X) (i32.shl (local.get $p) (i32.const 8))))
        (call $x2c_mul (i32.add (global.get $SCR2X) (i32.const 0x100)) (i32.add (global.get $SYM2X) (i32.const 0x100)) (i32.add (global.get $EXA2X) (i32.shl (local.get $q) (i32.const 8))))
        (call $x2c_add (i32.add (global.get $OUT2X) (i32.shl (local.get $p) (i32.const 8))) (global.get $SCR2X) (i32.add (global.get $SCR2X) (i32.const 0x100)))
        (call $x2c_mul (global.get $SCR2X) (i32.add (global.get $SYM2X) (i32.const 0x200)) (i32.add (global.get $EXA2X) (i32.shl (local.get $p) (i32.const 8))))
        (call $x2c_mul (i32.add (global.get $SCR2X) (i32.const 0x100)) (i32.add (global.get $SYM2X) (i32.const 0x300)) (i32.add (global.get $EXA2X) (i32.shl (local.get $q) (i32.const 8))))
        (call $x2c_add (i32.add (global.get $OUT2X) (i32.shl (local.get $q) (i32.const 8))) (global.get $SCR2X) (i32.add (global.get $SCR2X) (i32.const 0x100)))
        (local.set $t (i32.add (local.get $t) (i32.const 1)))
        (br $lp)))
      (local.set $k (i32.const 0))
      (block $db (loop $lb
        (br_if $db (i32.ge_u (local.get $k) (i32.const 4)))
        (call $x2c_copy (i32.add (global.get $EXA2X) (i32.shl (local.get $k) (i32.const 8))) (i32.add (global.get $OUT2X) (i32.shl (local.get $k) (i32.const 8))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $lb)))
      (i32.store offset=20 (global.get $HEAD2X) (i32.add (i32.load offset=20 (global.get $HEAD2X)) (local.get $e)))
      (call $x2_reduce4 (i32.add (global.get $HEAD2X) (i32.const 20)) (global.get $EXA2X))))
  (i32.const 1))

(func $x2_align (export "x2_align") (param $dir i32) (result i32)
  (local $u i32) (local $n0 f64)
  (if (i32.gt_u (local.get $dir) (i32.const 1)) (then (return (i32.const 0))))
  (local.set $n0 (f64.reinterpret_i64 (i64.const 0x3FEBB67AE8584CAA)))
  (local.set $u (i32.add (global.get $SCR2X) (i32.const 0x400)))
  ;; dir 1: [[N0, -0.5], [0.5, N0]]; dir 0: [[N0, 0.5], [-0.5, N0]]; every imaginary part 0.0
  (f64.store (local.get $u) (local.get $n0))
  (f64.store offset=8 (local.get $u) (f64.const 0.0))
  (f64.store offset=16 (local.get $u) (if (result f64) (local.get $dir) (then (f64.const -0.5)) (else (f64.const 0.5))))
  (f64.store offset=24 (local.get $u) (f64.const 0.0))
  (f64.store offset=32 (local.get $u) (if (result f64) (local.get $dir) (then (f64.const 0.5)) (else (f64.const -0.5))))
  (f64.store offset=40 (local.get $u) (f64.const 0.0))
  (f64.store offset=48 (local.get $u) (local.get $n0))
  (f64.store offset=56 (local.get $u) (f64.const 0.0))
  (call $x2_apply_f64 (i32.const 0) (local.get $u))
  (i32.store offset=8 (global.get $HEAD2X) (i32.const 1))
  (i32.const 1))

(func $x2_contact (export "x2_contact") (param $h f64) (param $axis i32) (result i32)
  (local $t2 f64) (local $cg f64) (local $sg f64) (local $n0 f64) (local $n2 f64) (local $v f64)
  (local $r i32) (local $c i32) (local $a i32) (local $b i32) (local $a2 i32) (local $b2 i32)
  (local $ur f64) (local $ui f64) (local $sr f64) (local $si f64) (local $pr f64) (local $pi f64)
  (local $old i32) (local $w i32)
  (if (i32.or (i32.eqz (i32.and (f64.gt (local.get $h) (f64.const 0.0)) (f64.le (local.get $h) (f64.const 2.0))))
              (i32.gt_u (local.get $axis) (i32.const 1)))
    (then
      (i32.store offset=16 (global.get $HEAD2X) (i32.add (i32.load offset=16 (global.get $HEAD2X)) (i32.const 1)))
      (return (i32.const 0))))
  (local.set $t2 (f64.mul (f64.const 0.5) (local.get $h)))
  (local.set $cg (f64.div (f64.const 1.0) (f64.sqrt (f64.add (f64.const 1.0) (local.get $t2)))))
  (local.set $sg (f64.mul (f64.sqrt (local.get $t2)) (local.get $cg)))
  (if (i32.eqz (local.get $axis))
    (then (local.set $n0 (f64.reinterpret_i64 (i64.const 0x3FEBB67AE8584CAA))) (local.set $n2 (f64.const 0.5)))
    (else (local.set $n0 (f64.const 0.0)) (local.set $n2 (f64.const 1.0))))
  ;; old amplitudes to SCRATCH f64 words @0x400
  (local.set $old (i32.add (global.get $SCR2X) (i32.const 0x400)))
  (local.set $w (i32.const 0))
  (block $dw (loop $lw
    (br_if $dw (i32.ge_u (local.get $w) (i32.const 64)))
    (f64.store (i32.add (local.get $old) (local.get $w)) (f64.load (i32.add (global.get $AMP2X) (local.get $w))))
    (local.set $w (i32.add (local.get $w) (i32.const 8)))
    (br $lw)))
  (block $dr (loop $lr
    (br_if $dr (i32.ge_u (local.get $r) (i32.const 4)))
    (local.set $a (i32.shr_u (local.get $r) (i32.const 1)))
    (local.set $b (i32.and (local.get $r) (i32.const 1)))
    (local.set $c (i32.const 0))
    (block $dc (loop $lc
      (br_if $dc (i32.ge_u (local.get $c) (i32.const 4)))
      (local.set $a2 (i32.shr_u (local.get $c) (i32.const 1)))
      (local.set $b2 (i32.and (local.get $c) (i32.const 1)))
      (local.set $ur (if (result f64) (i32.eq (local.get $r) (local.get $c)) (then (local.get $cg)) (else (f64.const 0.0))))
      ;; ns = [[n2, n0], [n0, -n2]]
      (local.set $v
        (if (result f64) (i32.eq (local.get $a) (local.get $a2))
          (then (if (result f64) (i32.eqz (local.get $a)) (then (local.get $n2)) (else (f64.neg (local.get $n2)))))
          (else (local.get $n0))))
      (local.set $ui (if (result f64) (i32.ne (local.get $b) (local.get $b2))
        (then (f64.neg (f64.mul (local.get $sg) (local.get $v)))) (else (f64.const 0.0))))
      (call $x2_cmul (local.get $ur) (local.get $ui)
        (f64.load (i32.add (local.get $old) (i32.shl (local.get $c) (i32.const 4))))
        (f64.load offset=8 (i32.add (local.get $old) (i32.shl (local.get $c) (i32.const 4)))))
      (local.set $pi) (local.set $pr)
      (if (i32.eqz (local.get $c))
        (then (local.set $sr (local.get $pr)) (local.set $si (local.get $pi)))
        (else (local.set $sr (f64.add (local.get $sr) (local.get $pr))) (local.set $si (f64.add (local.get $si) (local.get $pi)))))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $lc)))
    (f64.store (i32.add (global.get $AMP2X) (i32.shl (local.get $r) (i32.const 4))) (local.get $sr))
    (f64.store offset=8 (i32.add (global.get $AMP2X) (i32.shl (local.get $r) (i32.const 4))) (local.get $si))
    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br $lr)))
  (if (i32.and (i32.and (i32.eq (local.get $axis) (i32.const 1)) (f64.eq (local.get $h) (f64.const 2.0)))
               (i32.eqz (i32.load offset=8 (global.get $HEAD2X))))
    (then
      ;; w = zeta^8 - zeta^24 @T2, v = zeta^8 + zeta^24 @T3; out_(a,b) = w amp_(a,b) -+ v amp_(a,1-b)
      (call $x2c_pow (global.get $SCR2X) (i64.const 8))
      (call $x2c_pow (i32.add (global.get $SCR2X) (i32.const 0x100)) (i64.const 24))
      (call $x2c_sub (i32.add (global.get $SCR2X) (i32.const 0x200)) (global.get $SCR2X) (i32.add (global.get $SCR2X) (i32.const 0x100)))
      (call $x2c_add (i32.add (global.get $SCR2X) (i32.const 0x300)) (global.get $SCR2X) (i32.add (global.get $SCR2X) (i32.const 0x100)))
      (local.set $r (i32.const 0))
      (block $de (loop $le
        (br_if $de (i32.ge_u (local.get $r) (i32.const 4)))
        (local.set $a (i32.shr_u (local.get $r) (i32.const 1)))
        (local.set $b (i32.and (local.get $r) (i32.const 1)))
        (call $x2c_mul (global.get $SCR2X) (i32.add (global.get $SCR2X) (i32.const 0x200)) (i32.add (global.get $EXA2X) (i32.shl (local.get $r) (i32.const 8))))
        (call $x2c_mul (i32.add (global.get $SCR2X) (i32.const 0x100)) (i32.add (global.get $SCR2X) (i32.const 0x300))
          (i32.add (global.get $EXA2X) (i32.shl (i32.add (i32.shl (local.get $a) (i32.const 1)) (i32.sub (i32.const 1) (local.get $b))) (i32.const 8))))
        (if (i32.eqz (local.get $a))
          (then (call $x2c_sub (i32.add (global.get $OUT2X) (i32.shl (local.get $r) (i32.const 8))) (global.get $SCR2X) (i32.add (global.get $SCR2X) (i32.const 0x100))))
          (else (call $x2c_add (i32.add (global.get $OUT2X) (i32.shl (local.get $r) (i32.const 8))) (global.get $SCR2X) (i32.add (global.get $SCR2X) (i32.const 0x100)))))
        (local.set $r (i32.add (local.get $r) (i32.const 1)))
        (br $le)))
      (local.set $r (i32.const 0))
      (block $db (loop $lb
        (br_if $db (i32.ge_u (local.get $r) (i32.const 4)))
        (call $x2c_copy (i32.add (global.get $EXA2X) (i32.shl (local.get $r) (i32.const 8))) (i32.add (global.get $OUT2X) (i32.shl (local.get $r) (i32.const 8))))
        (local.set $r (i32.add (local.get $r) (i32.const 1)))
        (br $lb)))
      (i32.store offset=20 (global.get $HEAD2X) (i32.add (i32.load offset=20 (global.get $HEAD2X)) (i32.const 1)))
      (call $x2_reduce4 (i32.add (global.get $HEAD2X) (i32.const 20)) (global.get $EXA2X)))
    (else (i32.store offset=8 (global.get $HEAD2X) (i32.const 1))))
  (i32.const 1))

(func $x2_g (export "x2_g") (param $h f64) (result f64)
  (if (i32.eqz (i32.and (f64.gt (local.get $h) (f64.const 0.0)) (f64.le (local.get $h) (f64.const 2.0))))
    (then (return (f64.const -1.0))))
  (call $atan (f64.sqrt (f64.mul (f64.const 0.5) (local.get $h)))))

(func $x2_amp (export "x2_amp") (param $k i32) (result f64)
  (if (i32.gt_u (local.get $k) (i32.const 7)) (then (return (f64.const 0.0))))
  (f64.load (i32.add (global.get $AMP2X) (i32.shl (local.get $k) (i32.const 3)))))

(func $x2_mode (export "x2_mode") (param $side i32) (result i32)
  (if (i32.gt_u (local.get $side) (i32.const 1)) (then (return (i32.const -1))))
  (i32.load (i32.add (global.get $HEAD2X) (i32.shl (local.get $side) (i32.const 2)))))

(func $x2_stale (export "x2_stale") (result i32) (i32.load offset=8 (global.get $HEAD2X)))
(func $x2_refusals (export "x2_refusals") (result i32) (i32.load offset=16 (global.get $HEAD2X)))
(func $x2_trig_addr (export "x2_trig_addr") (result i32) (global.get $TRIG2X))
(func $x2_amp_addr (export "x2_amp_addr") (result i32) (global.get $AMP2X))
(func $x2_exa_addr (export "x2_exa_addr") (result i32) (global.get $EXA2X))

(func $x2_fnv (param $h i64) (param $p i32) (param $len i32) (result i64)
  (local $i i32)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $i) (local.get $len)))
    (local.set $h (i64.mul (i64.xor (local.get $h) (i64.load8_u (i32.add (local.get $p) (local.get $i)))) (i64.const 0x100000001b3)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l)))
  (local.get $h))

(func $x2_digest (export "x2_digest") (result i64)
  (call $x2_fnv (call $x2_fnv (i64.const 0xcbf29ce484222325) (global.get $HEAD2X) (i32.const 12)) (global.get $AMP2X) (i32.const 64)))

(func $x2_exact_digest (export "x2_exact_digest") (result i64)
  (if (i32.ne (i32.load offset=8 (global.get $HEAD2X)) (i32.const 0)) (then (return (i64.const 0))))
  (call $x2_fnv (call $x2_fnv (i64.const 0xcbf29ce484222325) (i32.add (global.get $HEAD2X) (i32.const 20)) (i32.const 4))
    (global.get $EXA2X) (i32.const 1024)))
