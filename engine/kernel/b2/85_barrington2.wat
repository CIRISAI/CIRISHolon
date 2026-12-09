;; 85_barrington2.wat -- Tier B2 hand-written WebAssembly kernel for BARRINGTON-2.
;; Stake: conformance/omega/BARRINGTON2_STAKE.md (FROZEN ac950742).
;; Regime: core f64/i32/i64 only, zero imports, checked i64 arithmetic (traps on overflow).
;; Bit-for-bit referee: engine/crates/holon-closure/src/barrington2_ref.rs.

(memory (export "memory") 16 16)

;; ---- Layout globals ----
;; Cyc<N> slot stride: 256 bytes (32 x i64; indices 0..N-1 active)
;; Sc<N>:  offset 0 e:i32, offset 4 pad:i32(0), offset 8.. Cyc<N>
;; Mx2<N>: offset 0 e:i32, offset 4 pad:i32(0), offset 8.. 4 x 256B = 1032B (stride 0x410)
;; Mx4<N>: offset 0 e:i32, offset 4 pad:i32(0), offset 8.. 16 x 256B = 4104B (stride 0x1010)
(global $CYC_T0  i32 (i32.const 0x00100))
(global $CYC_T1  i32 (i32.const 0x00200))
(global $CYC_T2  i32 (i32.const 0x00300))
(global $CYC_T3  i32 (i32.const 0x00400))
(global $CYC_T4  i32 (i32.const 0x00500))
(global $CYC_T5  i32 (i32.const 0x00600))
(global $CYC_T6  i32 (i32.const 0x00700))
(global $CYC_T7  i32 (i32.const 0x00800))

(global $MX2_T0  i32 (i32.const 0x01000))
(global $MX2_T1  i32 (i32.const 0x01500))
(global $MX2_T2  i32 (i32.const 0x01A00))
(global $MX2_T3  i32 (i32.const 0x01F00))
(global $MX2_T4  i32 (i32.const 0x02400))
(global $MX2_T5  i32 (i32.const 0x02900))
(global $MX2_T6  i32 (i32.const 0x02E00))
(global $MX2_T7  i32 (i32.const 0x03300))

(global $MX4_OUT i32 (i32.const 0x04000))
(global $MX4_T0  i32 (i32.const 0x05100))
(global $MX4_T1  i32 (i32.const 0x06200))
(global $MX4_T2  i32 (i32.const 0x07300))
(global $MX4_T3  i32 (i32.const 0x08400))
(global $MX4_T4  i32 (i32.const 0x09500))
(global $MX4_T5  i32 (i32.const 0x0A600))
(global $MX4_T6  i32 (i32.const 0x0B700))
(global $MX4_Q   i32 (i32.const 0x0C800))
(global $MX4_QD  i32 (i32.const 0x0D900))

(global $SC_OUT0 i32 (i32.const 0x10000))
(global $SC_OUT1 i32 (i32.const 0x10200))
(global $SC_OUT2 i32 (i32.const 0x10400))
(global $SC_T0   i32 (i32.const 0x10600))
(global $SC_T1   i32 (i32.const 0x10800))
(global $SC_T2   i32 (i32.const 0x10A00))
(global $SC_T3   i32 (i32.const 0x10C00))
(global $SC_T4   i32 (i32.const 0x10E00))

(global $TAPE    i32 (i32.const 0x20000))
(global $SVE_EXP i32 (i32.const 0x2FF00))
(global $SVE_CUR i32 (i32.const 0x30000))
(global $SVE_SCR i32 (i32.const 0x38000))
(global $SVF_CUR i32 (i32.const 0x40000))
(global $SVF_SCR i32 (i32.const 0x42000))

(global $MX4F_OUT i32 (i32.const 0x44000))
(global $MX4F_T0  i32 (i32.const 0x44100))
(global $MX4F_T1  i32 (i32.const 0x44200))
(global $MX4F_T2  i32 (i32.const 0x44300))
(global $MX4F_T3  i32 (i32.const 0x44400))
(global $MX4F_T4  i32 (i32.const 0x44500))
(global $MX4F_T5  i32 (i32.const 0x44600))
(global $MX4F_T6  i32 (i32.const 0x44700))

(global $MX2F_T0  i32 (i32.const 0x45000))
(global $MX2F_T1  i32 (i32.const 0x45040))
(global $MX2F_T2  i32 (i32.const 0x45080))
(global $MX2F_T3  i32 (i32.const 0x450C0))
(global $MX2F_T4  i32 (i32.const 0x45100))
(global $MX2F_T5  i32 (i32.const 0x45140))

;; 9 exact Mx2<8> at 0x50000 (stride 0x410) and 2 exact Mx4<8> at 0x54000 (stride 0x1010)
(global $TBL1_E   i32 (i32.const 0x50000))
(global $TBL2_E   i32 (i32.const 0x54000))
;; 15 f64 Mx2F at 0x60000 (stride 0x40) and 2 f64 Mx4F at 0x61000 (stride 0x100)
(global $TBL1_F   i32 (i32.const 0x60000))
(global $TBL2_F   i32 (i32.const 0x61000))

(global $H_SQRT2  f64 (f64.const 0x1.6a09e667f3bcdp-1))
(global $PI_2     f64 (f64.const 1.5707963267948966))
(global $PI_4     f64 (f64.const 0.7853981633974483))
(global $PI_8     f64 (f64.const 0.39269908169872414))

;; ============================================================================
;; Checked i64 arithmetic (G3, P-G3)
;; ============================================================================

(func $chk_add (export "b2_checked_add") (param $a i64) (param $b i64) (result i64)
  (local $s i64)
  (local.set $s (i64.add (local.get $a) (local.get $b)))
  (if (i64.lt_s (i64.and (i64.xor (local.get $a) (local.get $s))
                         (i64.xor (local.get $b) (local.get $s)))
                (i64.const 0))
    (then (unreachable)))
  (local.get $s))

(func $chk_sub (export "b2_checked_sub") (param $a i64) (param $b i64) (result i64)
  (local $d i64)
  (local.set $d (i64.sub (local.get $a) (local.get $b)))
  (if (i64.lt_s (i64.and (i64.xor (local.get $a) (local.get $b))
                         (i64.xor (local.get $a) (local.get $d)))
                (i64.const 0))
    (then (unreachable)))
  (local.get $d))

(func $chk_neg (param $a i64) (result i64)
  (call $chk_sub (i64.const 0) (local.get $a)))

(func $chk_mul (export "b2_checked_mul") (param $a i64) (param $b i64) (result i64)
  (local $p i64)
  (if (i64.eqz (local.get $a)) (then (return (i64.const 0))))
  (if (i32.and (i64.eq (local.get $a) (i64.const -1))
               (i64.eq (local.get $b) (i64.const -9223372036854775808)))
    (then (unreachable)))
  (local.set $p (i64.mul (local.get $a) (local.get $b)))
  (if (i64.ne (i64.div_s (local.get $p) (local.get $a)) (local.get $b))
    (then (unreachable)))
  (local.get $p))

;; ============================================================================
;; FNV-1a 64 digest helpers (G0)
;; ============================================================================

(func $fnv_bytes (export "b2_digest") (param $ptr i32) (param $len i32) (result i64)
  (local $h i64) (local $i i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $i (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (local.get $len)))
      (local.set $h
        (i64.mul
          (i64.xor (local.get $h) (i64.load8_u (i32.add (local.get $ptr) (local.get $i))))
          (i64.const 0x100000001b3)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next)))
  (local.get $h))

(func $fnv_feed_bytes (param $h i64) (param $ptr i32) (param $len i32) (result i64)
  (local $i i32)
  (local.set $i (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (local.get $len)))
      (local.set $h
        (i64.mul
          (i64.xor (local.get $h) (i64.load8_u (i32.add (local.get $ptr) (local.get $i))))
          (i64.const 0x100000001b3)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next)))
  (local.get $h))

(func $mx4_digest (export "b2_mx4_digest") (param $N i32) (param $ptr i32) (result i64)
  (local $h i64) (local $k i32) (local $nbytes i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $h (call $fnv_feed_bytes (local.get $h) (local.get $ptr) (i32.const 8)))
  (local.set $nbytes (i32.shl (local.get $N) (i32.const 3)))
  (local.set $k (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $k) (i32.const 16)))
      (local.set $h (call $fnv_feed_bytes
        (local.get $h)
        (i32.add (i32.add (local.get $ptr) (i32.const 8)) (i32.shl (local.get $k) (i32.const 8)))
        (local.get $nbytes)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $next)))
  (local.get $h))

(func $mx2_digest (export "b2_mx2_digest") (param $N i32) (param $ptr i32) (result i64)
  (local $h i64) (local $k i32) (local $nbytes i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $h (call $fnv_feed_bytes (local.get $h) (local.get $ptr) (i32.const 8)))
  (local.set $nbytes (i32.shl (local.get $N) (i32.const 3)))
  (local.set $k (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $k) (i32.const 4)))
      (local.set $h (call $fnv_feed_bytes
        (local.get $h)
        (i32.add (i32.add (local.get $ptr) (i32.const 8)) (i32.shl (local.get $k) (i32.const 8)))
        (local.get $nbytes)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $next)))
  (local.get $h))

(func $sc_digest (export "b2_sc_digest") (param $N i32) (param $ptr i32) (result i64)
  (call $fnv_bytes (local.get $ptr) (i32.add (i32.const 8) (i32.shl (local.get $N) (i32.const 3)))))

;; ============================================================================
;; Cyc<N> operations (slot size = 256 bytes, N <= 32)
;; ============================================================================

(func $cyc_zero (param $N i32) (param $dst i32)
  (local $j i32)
  (local.set $j (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (local.get $N)))
      (i64.store (i32.add (local.get $dst) (i32.shl (local.get $j) (i32.const 3))) (i64.const 0))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next))))

(func $cyc_copy (param $N i32) (param $dst i32) (param $src i32)
  (local $j i32)
  (local.set $j (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (local.get $N)))
      (i64.store
        (i32.add (local.get $dst) (i32.shl (local.get $j) (i32.const 3)))
        (i64.load (i32.add (local.get $src) (i32.shl (local.get $j) (i32.const 3)))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next))))

(func $cyc_pow (param $N i32) (param $dst i32) (param $exp i32)
  (local $twoN i32) (local $m i32)
  (call $cyc_zero (local.get $N) (local.get $dst))
  (local.set $twoN (i32.shl (local.get $N) (i32.const 1)))
  (local.set $m (i32.rem_s (local.get $exp) (local.get $twoN)))
  (if (i32.lt_s (local.get $m) (i32.const 0))
    (then (local.set $m (i32.add (local.get $m) (local.get $twoN)))))
  (if (i32.lt_s (local.get $m) (local.get $N))
    (then (i64.store (i32.add (local.get $dst) (i32.shl (local.get $m) (i32.const 3))) (i64.const 1)))
    (else (i64.store (i32.add (local.get $dst) (i32.shl (i32.sub (local.get $m) (local.get $N)) (i32.const 3))) (i64.const -1)))))

(func $cyc_add (param $N i32) (param $dst i32) (param $a i32) (param $b i32)
  (local $j i32) (local $off i32)
  (local.set $j (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (local.get $N)))
      (local.set $off (i32.shl (local.get $j) (i32.const 3)))
      (i64.store
        (i32.add (local.get $dst) (local.get $off))
        (call $chk_add
          (i64.load (i32.add (local.get $a) (local.get $off)))
          (i64.load (i32.add (local.get $b) (local.get $off)))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next))))

(func $cyc_sub (param $N i32) (param $dst i32) (param $a i32) (param $b i32)
  (local $j i32) (local $off i32)
  (local.set $j (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (local.get $N)))
      (local.set $off (i32.shl (local.get $j) (i32.const 3)))
      (i64.store
        (i32.add (local.get $dst) (local.get $off))
        (call $chk_sub
          (i64.load (i32.add (local.get $a) (local.get $off)))
          (i64.load (i32.add (local.get $b) (local.get $off)))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next))))

(func $cyc_neg (param $N i32) (param $dst i32) (param $a i32)
  (local $j i32) (local $off i32)
  (local.set $j (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (local.get $N)))
      (local.set $off (i32.shl (local.get $j) (i32.const 3)))
      (i64.store
        (i32.add (local.get $dst) (local.get $off))
        (call $chk_neg (i64.load (i32.add (local.get $a) (local.get $off)))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next))))

(func $cyc_conj (param $N i32) (param $dst i32) (param $a i32)
  (local $j i32)
  (i64.store (local.get $dst) (i64.load (local.get $a)))
  (local.set $j (i32.const 1))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (local.get $N)))
      (i64.store
        (i32.add (local.get $dst) (i32.shl (i32.sub (local.get $N) (local.get $j)) (i32.const 3)))
        (call $chk_neg (i64.load (i32.add (local.get $a) (i32.shl (local.get $j) (i32.const 3))))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next))))

;; dst must not alias a or b
(func $cyc_mul (param $N i32) (param $dst i32) (param $a i32) (param $b i32)
  (local $i i32) (local $j i32) (local $k i32) (local $ai i64) (local $bj i64) (local $p i64) (local $addr i32)
  (call $cyc_zero (local.get $N) (local.get $dst))
  (local.set $i (i32.const 0))
  (block $di
    (loop $li
      (br_if $di (i32.ge_u (local.get $i) (local.get $N)))
      (local.set $ai (i64.load (i32.add (local.get $a) (i32.shl (local.get $i) (i32.const 3)))))
      (if (i64.ne (local.get $ai) (i64.const 0))
        (then
          (local.set $j (i32.const 0))
          (block $dj
            (loop $lj
              (br_if $dj (i32.ge_u (local.get $j) (local.get $N)))
              (local.set $bj (i64.load (i32.add (local.get $b) (i32.shl (local.get $j) (i32.const 3)))))
              (if (i64.ne (local.get $bj) (i64.const 0))
                (then
                  (local.set $p (call $chk_mul (local.get $ai) (local.get $bj)))
                  (local.set $k (i32.add (local.get $i) (local.get $j)))
                  (if (i32.lt_u (local.get $k) (local.get $N))
                    (then
                      (local.set $addr (i32.add (local.get $dst) (i32.shl (local.get $k) (i32.const 3))))
                      (i64.store (local.get $addr) (call $chk_add (i64.load (local.get $addr)) (local.get $p))))
                    (else
                      (local.set $addr (i32.add (local.get $dst) (i32.shl (i32.sub (local.get $k) (local.get $N)) (i32.const 3))))
                      (i64.store (local.get $addr) (call $chk_sub (i64.load (local.get $addr)) (local.get $p)))))))
              (local.set $j (i32.add (local.get $j) (i32.const 1)))
              (br $lj)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $li))))

(func $cyc_all_even (param $N i32) (param $a i32) (result i32)
  (local $j i32)
  (local.set $j (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (local.get $N)))
      (if (i64.ne (i64.and (i64.load (i32.add (local.get $a) (i32.shl (local.get $j) (i32.const 3)))) (i64.const 1)) (i64.const 0))
        (then (return (i32.const 0))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next)))
  (i32.const 1))

(func $cyc_halve (param $N i32) (param $a i32)
  (local $j i32) (local $addr i32)
  (local.set $j (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (local.get $N)))
      (local.set $addr (i32.add (local.get $a) (i32.shl (local.get $j) (i32.const 3))))
      (i64.store (local.get $addr) (i64.div_s (i64.load (local.get $addr)) (i64.const 2)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next))))

(func $cyc_shl (param $N i32) (param $dst i32) (param $src i32) (param $shift i32)
  (local $j i32) (local $f i64) (local $off i32)
  (if (i32.ge_u (local.get $shift) (i32.const 63)) (then (unreachable)))
  (local.set $f (i64.shl (i64.const 1) (i64.extend_i32_u (local.get $shift))))
  (local.set $j (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (local.get $N)))
      (local.set $off (i32.shl (local.get $j) (i32.const 3)))
      (i64.store (i32.add (local.get $dst) (local.get $off))
        (call $chk_mul (i64.load (i32.add (local.get $src) (local.get $off))) (local.get $f)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next))))

;; ============================================================================
;; Sc<N> operations
;; ============================================================================

(func $sc_reduce (param $N i32) (param $s i32)
  (local $e i32)
  (local.set $e (i32.load (local.get $s)))
  (block $done
    (loop $next
      (br_if $done (i32.le_s (local.get $e) (i32.const 0)))
      (br_if $done (i32.eqz (call $cyc_all_even (local.get $N) (i32.add (local.get $s) (i32.const 8)))))
      (call $cyc_halve (local.get $N) (i32.add (local.get $s) (i32.const 8)))
      (local.set $e (i32.sub (local.get $e) (i32.const 1)))
      (br $next)))
  (i32.store (local.get $s) (local.get $e))
  (i32.store offset=4 (local.get $s) (i32.const 0)))

(func $sc_sub (param $N i32) (param $dst i32) (param $a i32) (param $b i32)
  (local $ea i32) (local $eb i32)
  (local.set $ea (i32.load (local.get $a)))
  (local.set $eb (i32.load (local.get $b)))
  (if (i32.ge_s (local.get $ea) (local.get $eb))
    (then
      (call $cyc_shl (local.get $N) (global.get $CYC_T6) (i32.add (local.get $b) (i32.const 8)) (i32.sub (local.get $ea) (local.get $eb)))
      (call $cyc_sub (local.get $N) (i32.add (local.get $dst) (i32.const 8)) (i32.add (local.get $a) (i32.const 8)) (global.get $CYC_T6))
      (i32.store (local.get $dst) (local.get $ea)))
    (else
      (call $cyc_shl (local.get $N) (global.get $CYC_T6) (i32.add (local.get $a) (i32.const 8)) (i32.sub (local.get $eb) (local.get $ea)))
      (call $cyc_sub (local.get $N) (i32.add (local.get $dst) (i32.const 8)) (global.get $CYC_T6) (i32.add (local.get $b) (i32.const 8)))
      (i32.store (local.get $dst) (local.get $eb))))
  (call $sc_reduce (local.get $N) (local.get $dst)))

(func $sc_mul (param $N i32) (param $dst i32) (param $a i32) (param $b i32)
  (i32.store (local.get $dst) (i32.add (i32.load (local.get $a)) (i32.load (local.get $b))))
  (call $cyc_mul (local.get $N) (global.get $CYC_T6) (i32.add (local.get $a) (i32.const 8)) (i32.add (local.get $b) (i32.const 8)))
  (call $cyc_copy (local.get $N) (i32.add (local.get $dst) (i32.const 8)) (global.get $CYC_T6))
  (call $sc_reduce (local.get $N) (local.get $dst)))

(func $sc_is_int (param $N i32) (param $s i32) (param $val i64) (result i32)
  (local $j i32)
  (if (i32.ne (i32.load (local.get $s)) (i32.const 0)) (then (return (i32.const 0))))
  (if (i64.ne (i64.load (i32.add (local.get $s) (i32.const 8))) (local.get $val)) (then (return (i32.const 0))))
  (local.set $j (i32.const 1))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (local.get $N)))
      (if (i64.ne (i64.load (i32.add (i32.add (local.get $s) (i32.const 8)) (i32.shl (local.get $j) (i32.const 3)))) (i64.const 0))
        (then (return (i32.const 0))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next)))
  (i32.const 1))

;; ============================================================================
;; Mx2<N> operations
;; ============================================================================

(func $mx2_entry (param $m i32) (param $k i32) (result i32)
  (i32.add (i32.add (local.get $m) (i32.const 8)) (i32.shl (local.get $k) (i32.const 8))))

(func $mx2_reduce (param $N i32) (param $m i32)
  (local $e i32) (local $k i32) (local $ok i32)
  (local.set $e (i32.load (local.get $m)))
  (block $done
    (loop $next
      (br_if $done (i32.le_s (local.get $e) (i32.const 0)))
      (local.set $ok (i32.const 1))
      (local.set $k (i32.const 0))
      (block $ck
        (loop $lk
          (br_if $ck (i32.ge_u (local.get $k) (i32.const 4)))
          (if (i32.eqz (call $cyc_all_even (local.get $N) (call $mx2_entry (local.get $m) (local.get $k))))
            (then (local.set $ok (i32.const 0)) (br $ck)))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br $lk)))
      (br_if $done (i32.eqz (local.get $ok)))
      (local.set $k (i32.const 0))
      (block $hk
        (loop $lh
          (br_if $hk (i32.ge_u (local.get $k) (i32.const 4)))
          (call $cyc_halve (local.get $N) (call $mx2_entry (local.get $m) (local.get $k)))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br $lh)))
      (local.set $e (i32.sub (local.get $e) (i32.const 1)))
      (br $next)))
  (i32.store (local.get $m) (local.get $e))
  (i32.store offset=4 (local.get $m) (i32.const 0)))

(func $mx2_copy (param $N i32) (param $dst i32) (param $src i32)
  (local $k i32)
  (i32.store (local.get $dst) (i32.load (local.get $src)))
  (i32.store offset=4 (local.get $dst) (i32.const 0))
  (local.set $k (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $k) (i32.const 4)))
      (call $cyc_copy (local.get $N) (call $mx2_entry (local.get $dst) (local.get $k)) (call $mx2_entry (local.get $src) (local.get $k)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $next))))

(func $mx2_mul (param $N i32) (param $dst i32) (param $a i32) (param $b i32)
  (local $r i32) (local $c i32) (local $idx i32)
  (i32.store (local.get $dst) (i32.add (i32.load (local.get $a)) (i32.load (local.get $b))))
  (local.set $r (i32.const 0))
  (block $dr
    (loop $lr
      (br_if $dr (i32.ge_u (local.get $r) (i32.const 2)))
      (local.set $c (i32.const 0))
      (block $dc
        (loop $lc
          (br_if $dc (i32.ge_u (local.get $c) (i32.const 2)))
          (local.set $idx (i32.add (i32.shl (local.get $r) (i32.const 1)) (local.get $c)))
          (call $cyc_mul (local.get $N) (global.get $CYC_T0)
            (call $mx2_entry (local.get $a) (i32.shl (local.get $r) (i32.const 1)))
            (call $mx2_entry (local.get $b) (local.get $c)))
          (call $cyc_mul (local.get $N) (global.get $CYC_T1)
            (call $mx2_entry (local.get $a) (i32.add (i32.shl (local.get $r) (i32.const 1)) (i32.const 1)))
            (call $mx2_entry (local.get $b) (i32.add (local.get $c) (i32.const 2))))
          (call $cyc_add (local.get $N) (call $mx2_entry (local.get $dst) (local.get $idx)) (global.get $CYC_T0) (global.get $CYC_T1))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br $lc)))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $lr)))
  (call $mx2_reduce (local.get $N) (local.get $dst)))

(func $mx2_dag (param $N i32) (param $dst i32) (param $a i32)
  (i32.store (local.get $dst) (i32.load (local.get $a)))
  (i32.store offset=4 (local.get $dst) (i32.const 0))
  (call $cyc_conj (local.get $N) (call $mx2_entry (local.get $dst) (i32.const 0)) (call $mx2_entry (local.get $a) (i32.const 0)))
  (call $cyc_conj (local.get $N) (call $mx2_entry (local.get $dst) (i32.const 1)) (call $mx2_entry (local.get $a) (i32.const 2)))
  (call $cyc_conj (local.get $N) (call $mx2_entry (local.get $dst) (i32.const 2)) (call $mx2_entry (local.get $a) (i32.const 1)))
  (call $cyc_conj (local.get $N) (call $mx2_entry (local.get $dst) (i32.const 3)) (call $mx2_entry (local.get $a) (i32.const 3))))

;; frame::<32>(32, [m0, m1, m2]) -> dst (uses MX2_T0..T4 as scratch)
(func $frame32 (export "b2_frame32") (param $m0 i32) (param $m1 i32) (param $m2 i32) (param $dst i32)
  (local $j1 i32) (local $j2 i32) (local $j3 i32) (local $q i32)
  (local.set $q (i32.const 48))
  (local.set $j1 (local.get $m0))
  (local.set $j2 (local.get $m1))
  (local.set $j3 (i32.shl (local.get $m2) (i32.const 1)))

  ;; A in MX2_T0: e=1, [p(j1)+p(-j1), p(-j1)-p(j1), p(-j1)-p(j1), p(j1)+p(-j1)]
  (call $cyc_pow (i32.const 32) (global.get $CYC_T2) (local.get $j1))
  (call $cyc_pow (i32.const 32) (global.get $CYC_T3) (i32.sub (i32.const 0) (local.get $j1)))
  (i32.store (global.get $MX2_T0) (i32.const 1))
  (call $cyc_add (i32.const 32) (call $mx2_entry (global.get $MX2_T0) (i32.const 0)) (global.get $CYC_T2) (global.get $CYC_T3))
  (call $cyc_sub (i32.const 32) (call $mx2_entry (global.get $MX2_T0) (i32.const 1)) (global.get $CYC_T3) (global.get $CYC_T2))
  (call $cyc_copy (i32.const 32) (call $mx2_entry (global.get $MX2_T0) (i32.const 2)) (call $mx2_entry (global.get $MX2_T0) (i32.const 1)))
  (call $cyc_copy (i32.const 32) (call $mx2_entry (global.get $MX2_T0) (i32.const 3)) (call $mx2_entry (global.get $MX2_T0) (i32.const 0)))
  (call $mx2_reduce (i32.const 32) (global.get $MX2_T0))

  ;; B in MX2_T1: e=1, [c2, -s2, s2, c2], s2 = p(j2+q) - p(-j2+q)
  (call $cyc_pow (i32.const 32) (global.get $CYC_T2) (local.get $j2))
  (call $cyc_pow (i32.const 32) (global.get $CYC_T3) (i32.sub (i32.const 0) (local.get $j2)))
  (call $cyc_pow (i32.const 32) (global.get $CYC_T4) (i32.add (local.get $j2) (local.get $q)))
  (call $cyc_pow (i32.const 32) (global.get $CYC_T5) (i32.add (i32.sub (i32.const 0) (local.get $j2)) (local.get $q)))
  (i32.store (global.get $MX2_T1) (i32.const 1))
  (call $cyc_add (i32.const 32) (call $mx2_entry (global.get $MX2_T1) (i32.const 0)) (global.get $CYC_T2) (global.get $CYC_T3))
  (call $cyc_sub (i32.const 32) (call $mx2_entry (global.get $MX2_T1) (i32.const 2)) (global.get $CYC_T4) (global.get $CYC_T5))
  (call $cyc_neg (i32.const 32) (call $mx2_entry (global.get $MX2_T1) (i32.const 1)) (call $mx2_entry (global.get $MX2_T1) (i32.const 2)))
  (call $cyc_copy (i32.const 32) (call $mx2_entry (global.get $MX2_T1) (i32.const 3)) (call $mx2_entry (global.get $MX2_T1) (i32.const 0)))
  (call $mx2_reduce (i32.const 32) (global.get $MX2_T1))

  ;; C in MX2_T2: e=0, [p(-j3), 0, 0, p(j3)]
  (i32.store (global.get $MX2_T2) (i32.const 0))
  (i32.store offset=4 (global.get $MX2_T2) (i32.const 0))
  (call $cyc_pow (i32.const 32) (call $mx2_entry (global.get $MX2_T2) (i32.const 0)) (i32.sub (i32.const 0) (local.get $j3)))
  (call $cyc_zero (i32.const 32) (call $mx2_entry (global.get $MX2_T2) (i32.const 1)))
  (call $cyc_zero (i32.const 32) (call $mx2_entry (global.get $MX2_T2) (i32.const 2)))
  (call $cyc_pow (i32.const 32) (call $mx2_entry (global.get $MX2_T2) (i32.const 3)) (local.get $j3))

  ;; A * B -> T3; T3 * C -> T4; T4 * B -> T3; T3 * A -> dst
  (call $mx2_mul (i32.const 32) (global.get $MX2_T3) (global.get $MX2_T0) (global.get $MX2_T1))
  (call $mx2_mul (i32.const 32) (global.get $MX2_T4) (global.get $MX2_T3) (global.get $MX2_T2))
  (call $mx2_mul (i32.const 32) (global.get $MX2_T3) (global.get $MX2_T4) (global.get $MX2_T1))
  (call $mx2_mul (i32.const 32) (local.get $dst) (global.get $MX2_T3) (global.get $MX2_T0)))

;; Narrow Mx2<32> -> Mx2<8>
(func $mx2_narrow32_8 (param $dst i32) (param $src i32)
  (local $k i32) (local $j i32) (local $v i64) (local $se i32) (local $de i32)
  (i32.store (local.get $dst) (i32.load (local.get $src)))
  (i32.store offset=4 (local.get $dst) (i32.const 0))
  (local.set $k (i32.const 0))
  (block $dk
    (loop $lk
      (br_if $dk (i32.ge_u (local.get $k) (i32.const 4)))
      (local.set $se (call $mx2_entry (local.get $src) (local.get $k)))
      (local.set $de (call $mx2_entry (local.get $dst) (local.get $k)))
      (local.set $j (i32.const 0))
      (block $dj
        (loop $lj
          (br_if $dj (i32.ge_u (local.get $j) (i32.const 32)))
          (local.set $v (i64.load (i32.add (local.get $se) (i32.shl (local.get $j) (i32.const 3)))))
          (if (i32.eqz (i32.and (local.get $j) (i32.const 3)))
            (then (i64.store (i32.add (local.get $de) (i32.shl (i32.shr_u (local.get $j) (i32.const 2)) (i32.const 3))) (local.get $v)))
            (else (if (i64.ne (local.get $v) (i64.const 0)) (then (unreachable)))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $lj)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $lk))))

;; ============================================================================
;; Exact SU(2) density check: w = y x y^-1 x -> SC_OUT2=tr(w), MX2_T7=[w, c w c^-1]
;; ============================================================================

(func $w_word_check (export "b2_w_word_check") (result i32)
  (local $is_id i32) (local $k i32) (local $j i32) (local $v i64) (local $want i64)
  ;; MX2_T5 = x, MX2_T6 = y, MX2_T7 = yi
  (call $frame32 (i32.const 0) (i32.const 0) (i32.const 2) (global.get $MX2_T5))
  (call $frame32 (i32.const 0) (i32.const 4) (i32.const 0) (global.get $MX2_T6))
  (call $frame32 (i32.const 0) (i32.const 28) (i32.const 0) (global.get $MX2_T7))
  ;; w = y * x * yi * x -> MX2_T5 (after copying)
  (call $mx2_mul (i32.const 32) (global.get $MX2_T0) (global.get $MX2_T6) (global.get $MX2_T5))
  (call $mx2_mul (i32.const 32) (global.get $MX2_T1) (global.get $MX2_T0) (global.get $MX2_T7))
  (call $mx2_mul (i32.const 32) (global.get $MX2_T6) (global.get $MX2_T1) (global.get $MX2_T5))
  ;; MX2_T6 now holds w. Compute tr(w) -> SC_OUT2
  (i32.store (global.get $SC_OUT2) (i32.load (global.get $MX2_T6)))
  (call $cyc_add (i32.const 32)
    (i32.add (global.get $SC_OUT2) (i32.const 8))
    (call $mx2_entry (global.get $MX2_T6) (i32.const 0))
    (call $mx2_entry (global.get $MX2_T6) (i32.const 3)))
  (call $sc_reduce (i32.const 32) (global.get $SC_OUT2))

  ;; c -> MX2_T5, ci -> MX2_T7 (careful: frame32 uses T0..T4, preserves T5..T7)
  (call $frame32 (i32.const 0) (i32.const 0) (i32.const 24) (global.get $MX2_T5))
  (call $frame32 (i32.const 0) (i32.const 0) (i32.const 8) (global.get $MX2_T7))
  ;; cwci = c * w * ci -> MX2_T5
  (call $mx2_mul (i32.const 32) (global.get $MX2_T0) (global.get $MX2_T5) (global.get $MX2_T6))
  (call $mx2_mul (i32.const 32) (global.get $MX2_T5) (global.get $MX2_T0) (global.get $MX2_T7))
  ;; comm = w * cwci * w^dag * cwci^dag -> MX2_T7
  (call $mx2_mul (i32.const 32) (global.get $MX2_T0) (global.get $MX2_T6) (global.get $MX2_T5))
  (call $mx2_dag (i32.const 32) (global.get $MX2_T1) (global.get $MX2_T6))
  (call $mx2_dag (i32.const 32) (global.get $MX2_T2) (global.get $MX2_T5))
  (call $mx2_mul (i32.const 32) (global.get $MX2_T3) (global.get $MX2_T0) (global.get $MX2_T1))
  (call $mx2_mul (i32.const 32) (global.get $MX2_T7) (global.get $MX2_T3) (global.get $MX2_T2))

  ;; Check if MX2_T7 == I_2
  (local.set $is_id (i32.eq (i32.load (global.get $MX2_T7)) (i32.const 0)))
  (local.set $k (i32.const 0))
  (block $dk
    (loop $lk
      (br_if $dk (i32.ge_u (local.get $k) (i32.const 4)))
      (local.set $j (i32.const 0))
      (block $dj
        (loop $lj
          (br_if $dj (i32.ge_u (local.get $j) (i32.const 32)))
          (local.set $v (i64.load (i32.add (call $mx2_entry (global.get $MX2_T7) (local.get $k)) (i32.shl (local.get $j) (i32.const 3)))))
          (local.set $want (if (result i64)
            (i32.and (i32.eqz (local.get $j)) (i32.or (i32.eq (local.get $k) (i32.const 0)) (i32.eq (local.get $k) (i32.const 3))))
            (then (i64.const 1)) (else (i64.const 0))))
          (if (i64.ne (local.get $v) (local.get $want)) (then (local.set $is_id (i32.const 0))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $lj)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $lk)))
  (i32.and (i32.ge_s (i32.load (global.get $SC_OUT2)) (i32.const 1)) (i32.eqz (local.get $is_id))))

;; ============================================================================
;; Mx4<N> operations
;; ============================================================================

(func $mx4_entry (param $m i32) (param $k i32) (result i32)
  (i32.add (i32.add (local.get $m) (i32.const 8)) (i32.shl (local.get $k) (i32.const 8))))

(func $mx4_zero (param $N i32) (param $m i32)
  (local $k i32)
  (i32.store (local.get $m) (i32.const 0))
  (i32.store offset=4 (local.get $m) (i32.const 0))
  (local.set $k (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $k) (i32.const 16)))
      (call $cyc_zero (local.get $N) (call $mx4_entry (local.get $m) (local.get $k)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $next))))

(func $mx4_reduce (param $N i32) (param $m i32)
  (local $e i32) (local $k i32) (local $ok i32)
  (local.set $e (i32.load (local.get $m)))
  (block $done
    (loop $next
      (br_if $done (i32.le_s (local.get $e) (i32.const 0)))
      (local.set $ok (i32.const 1))
      (local.set $k (i32.const 0))
      (block $ck
        (loop $lk
          (br_if $ck (i32.ge_u (local.get $k) (i32.const 16)))
          (if (i32.eqz (call $cyc_all_even (local.get $N) (call $mx4_entry (local.get $m) (local.get $k))))
            (then (local.set $ok (i32.const 0)) (br $ck)))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br $lk)))
      (br_if $done (i32.eqz (local.get $ok)))
      (local.set $k (i32.const 0))
      (block $hk
        (loop $lh
          (br_if $hk (i32.ge_u (local.get $k) (i32.const 16)))
          (call $cyc_halve (local.get $N) (call $mx4_entry (local.get $m) (local.get $k)))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br $lh)))
      (local.set $e (i32.sub (local.get $e) (i32.const 1)))
      (br $next)))
  (i32.store (local.get $m) (local.get $e))
  (i32.store offset=4 (local.get $m) (i32.const 0)))

(func $mx4_kron (param $N i32) (param $dst i32) (param $a i32) (param $b i32)
  (local $r1 i32) (local $c1 i32) (local $r2 i32) (local $c2 i32) (local $idx i32)
  (i32.store (local.get $dst) (i32.add (i32.load (local.get $a)) (i32.load (local.get $b))))
  (local.set $r1 (i32.const 0))
  (block $dr1
    (loop $lr1
      (br_if $dr1 (i32.ge_u (local.get $r1) (i32.const 2)))
      (local.set $c1 (i32.const 0))
      (block $dc1
        (loop $lc1
          (br_if $dc1 (i32.ge_u (local.get $c1) (i32.const 2)))
          (local.set $r2 (i32.const 0))
          (block $dr2
            (loop $lr2
              (br_if $dr2 (i32.ge_u (local.get $r2) (i32.const 2)))
              (local.set $c2 (i32.const 0))
              (block $dc2
                (loop $lc2
                  (br_if $dc2 (i32.ge_u (local.get $c2) (i32.const 2)))
                  (local.set $idx (i32.add
                    (i32.shl (i32.add (i32.shl (local.get $r1) (i32.const 1)) (local.get $r2)) (i32.const 2))
                    (i32.add (i32.shl (local.get $c1) (i32.const 1)) (local.get $c2))))
                  (call $cyc_mul (local.get $N)
                    (call $mx4_entry (local.get $dst) (local.get $idx))
                    (call $mx2_entry (local.get $a) (i32.add (i32.shl (local.get $r1) (i32.const 1)) (local.get $c1)))
                    (call $mx2_entry (local.get $b) (i32.add (i32.shl (local.get $r2) (i32.const 1)) (local.get $c2))))
                  (local.set $c2 (i32.add (local.get $c2) (i32.const 1)))
                  (br $lc2)))
              (local.set $r2 (i32.add (local.get $r2) (i32.const 1)))
              (br $lr2)))
          (local.set $c1 (i32.add (local.get $c1) (i32.const 1)))
          (br $lc1)))
      (local.set $r1 (i32.add (local.get $r1) (i32.const 1)))
      (br $lr1)))
  (call $mx4_reduce (local.get $N) (local.get $dst)))

(func $mx4_mul (param $N i32) (param $dst i32) (param $a i32) (param $b i32)
  (local $r i32) (local $c i32) (local $k i32) (local $de i32)
  (i32.store (local.get $dst) (i32.add (i32.load (local.get $a)) (i32.load (local.get $b))))
  (local.set $r (i32.const 0))
  (block $dr
    (loop $lr
      (br_if $dr (i32.ge_u (local.get $r) (i32.const 4)))
      (local.set $c (i32.const 0))
      (block $dc
        (loop $lc
          (br_if $dc (i32.ge_u (local.get $c) (i32.const 4)))
          (local.set $de (call $mx4_entry (local.get $dst) (i32.add (i32.shl (local.get $r) (i32.const 2)) (local.get $c))))
          (call $cyc_zero (local.get $N) (local.get $de))
          (local.set $k (i32.const 0))
          (block $dk
            (loop $lk
              (br_if $dk (i32.ge_u (local.get $k) (i32.const 4)))
              (call $cyc_mul (local.get $N) (global.get $CYC_T0)
                (call $mx4_entry (local.get $a) (i32.add (i32.shl (local.get $r) (i32.const 2)) (local.get $k)))
                (call $mx4_entry (local.get $b) (i32.add (i32.shl (local.get $k) (i32.const 2)) (local.get $c))))
              (call $cyc_add (local.get $N) (local.get $de) (local.get $de) (global.get $CYC_T0))
              (local.set $k (i32.add (local.get $k) (i32.const 1)))
              (br $lk)))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br $lc)))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $lr)))
  (call $mx4_reduce (local.get $N) (local.get $dst)))

(func $mx4_dag (param $N i32) (param $dst i32) (param $a i32)
  (local $r i32) (local $c i32)
  (i32.store (local.get $dst) (i32.load (local.get $a)))
  (i32.store offset=4 (local.get $dst) (i32.const 0))
  (local.set $r (i32.const 0))
  (block $dr
    (loop $lr
      (br_if $dr (i32.ge_u (local.get $r) (i32.const 4)))
      (local.set $c (i32.const 0))
      (block $dc
        (loop $lc
          (br_if $dc (i32.ge_u (local.get $c) (i32.const 4)))
          (call $cyc_conj (local.get $N)
            (call $mx4_entry (local.get $dst) (i32.add (i32.shl (local.get $r) (i32.const 2)) (local.get $c)))
            (call $mx4_entry (local.get $a) (i32.add (i32.shl (local.get $c) (i32.const 2)) (local.get $r))))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br $lc)))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $lr))))

(func $mx4_transpose (param $N i32) (param $dst i32) (param $a i32)
  (local $r i32) (local $c i32)
  (i32.store (local.get $dst) (i32.load (local.get $a)))
  (i32.store offset=4 (local.get $dst) (i32.const 0))
  (local.set $r (i32.const 0))
  (block $dr
    (loop $lr
      (br_if $dr (i32.ge_u (local.get $r) (i32.const 4)))
      (local.set $c (i32.const 0))
      (block $dc
        (loop $lc
          (br_if $dc (i32.ge_u (local.get $c) (i32.const 4)))
          (call $cyc_copy (local.get $N)
            (call $mx4_entry (local.get $dst) (i32.add (i32.shl (local.get $r) (i32.const 2)) (local.get $c)))
            (call $mx4_entry (local.get $a) (i32.add (i32.shl (local.get $c) (i32.const 2)) (local.get $r))))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br $lc)))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $lr))))

(func $mx4_narrow32_8 (param $dst i32) (param $src i32)
  (local $k i32) (local $j i32) (local $v i64) (local $se i32) (local $de i32)
  (i32.store (local.get $dst) (i32.load (local.get $src)))
  (i32.store offset=4 (local.get $dst) (i32.const 0))
  (local.set $k (i32.const 0))
  (block $dk
    (loop $lk
      (br_if $dk (i32.ge_u (local.get $k) (i32.const 16)))
      (local.set $se (call $mx4_entry (local.get $src) (local.get $k)))
      (local.set $de (call $mx4_entry (local.get $dst) (local.get $k)))
      (local.set $j (i32.const 0))
      (block $dj
        (loop $lj
          (br_if $dj (i32.ge_u (local.get $j) (i32.const 32)))
          (local.set $v (i64.load (i32.add (local.get $se) (i32.shl (local.get $j) (i32.const 3)))))
          (if (i32.eqz (i32.and (local.get $j) (i32.const 3)))
            (then (i64.store (i32.add (local.get $de) (i32.shl (i32.shr_u (local.get $j) (i32.const 2)) (i32.const 3))) (local.get $v)))
            (else (if (i64.ne (local.get $v) (i64.const 0)) (then (unreachable)))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $lj)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $lk))))

(func $mx4_build_k_pi4 (param $N i32) (param $dst i32)
  (local $s i32)
  (local.set $s (i32.shr_u (local.get $N) (i32.const 2)))
  (call $mx4_zero (local.get $N) (local.get $dst))
  (call $cyc_pow (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 0)) (i32.sub (i32.const 0) (local.get $s)))
  (call $cyc_pow (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 5)) (local.get $s))
  (call $cyc_pow (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 10)) (local.get $s))
  (call $cyc_pow (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 15)) (i32.sub (i32.const 0) (local.get $s))))

(func $mx4_build_swap (param $N i32) (param $dst i32)
  (call $mx4_zero (local.get $N) (local.get $dst))
  (call $cyc_pow (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 0)) (i32.const 0))
  (call $cyc_pow (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 6)) (i32.const 0))
  (call $cyc_pow (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 9)) (i32.const 0))
  (call $cyc_pow (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 15)) (i32.const 0)))

(func $mx4_build_bell_q (param $N i32) (param $dst i32)
  (local $s i32)
  (local.set $s (i32.shr_u (local.get $N) (i32.const 2)))
  (call $mx4_zero (local.get $N) (local.get $dst))
  (i32.store (local.get $dst) (i32.const 1))
  (call $cyc_pow (local.get $N) (global.get $CYC_T2) (local.get $s))
  (call $cyc_pow (local.get $N) (global.get $CYC_T3) (i32.mul (i32.const 3) (local.get $s)))
  ;; CYC_T4 = one_s = p(s) - p(3s); CYC_T5 = i_s = p(s) + p(3s)
  (call $cyc_sub (local.get $N) (global.get $CYC_T4) (global.get $CYC_T2) (global.get $CYC_T3))
  (call $cyc_add (local.get $N) (global.get $CYC_T5) (global.get $CYC_T2) (global.get $CYC_T3))
  (call $cyc_copy (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 0)) (global.get $CYC_T4))
  (call $cyc_copy (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 3)) (global.get $CYC_T5))
  (call $cyc_copy (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 5)) (global.get $CYC_T5))
  (call $cyc_copy (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 6)) (global.get $CYC_T4))
  (call $cyc_copy (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 9)) (global.get $CYC_T5))
  (call $cyc_neg  (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 10)) (global.get $CYC_T4))
  (call $cyc_copy (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 12)) (global.get $CYC_T4))
  (call $cyc_neg  (local.get $N) (call $mx4_entry (local.get $dst) (i32.const 15)) (global.get $CYC_T5))
  (call $mx4_reduce (local.get $N) (local.get $dst)))

(func $mx4_d2 (param $N i32) (param $dst i32) (param $m i32) (param $r0 i32) (param $r1 i32) (param $c0 i32) (param $c1 i32)
  (call $cyc_mul (local.get $N) (global.get $CYC_T0)
    (call $mx4_entry (local.get $m) (i32.add (i32.shl (local.get $r0) (i32.const 2)) (local.get $c0)))
    (call $mx4_entry (local.get $m) (i32.add (i32.shl (local.get $r1) (i32.const 2)) (local.get $c1))))
  (call $cyc_mul (local.get $N) (global.get $CYC_T1)
    (call $mx4_entry (local.get $m) (i32.add (i32.shl (local.get $r0) (i32.const 2)) (local.get $c1)))
    (call $mx4_entry (local.get $m) (i32.add (i32.shl (local.get $r1) (i32.const 2)) (local.get $c0))))
  (call $cyc_sub (local.get $N) (local.get $dst) (global.get $CYC_T0) (global.get $CYC_T1)))

(func $mx4_det (param $N i32) (param $sc_dst i32) (param $m i32)
  (local $acc i32)
  (local.set $acc (i32.add (local.get $sc_dst) (i32.const 8)))
  (call $cyc_zero (local.get $N) (local.get $acc))
  ;; + d2(0,1,0,1)*d2(2,3,2,3)
  (call $mx4_d2 (local.get $N) (global.get $CYC_T2) (local.get $m) (i32.const 0) (i32.const 1) (i32.const 0) (i32.const 1))
  (call $mx4_d2 (local.get $N) (global.get $CYC_T3) (local.get $m) (i32.const 2) (i32.const 3) (i32.const 2) (i32.const 3))
  (call $cyc_mul (local.get $N) (global.get $CYC_T4) (global.get $CYC_T2) (global.get $CYC_T3))
  (call $cyc_add (local.get $N) (local.get $acc) (local.get $acc) (global.get $CYC_T4))
  ;; - d2(0,1,0,2)*d2(2,3,1,3)
  (call $mx4_d2 (local.get $N) (global.get $CYC_T2) (local.get $m) (i32.const 0) (i32.const 1) (i32.const 0) (i32.const 2))
  (call $mx4_d2 (local.get $N) (global.get $CYC_T3) (local.get $m) (i32.const 2) (i32.const 3) (i32.const 1) (i32.const 3))
  (call $cyc_mul (local.get $N) (global.get $CYC_T4) (global.get $CYC_T2) (global.get $CYC_T3))
  (call $cyc_sub (local.get $N) (local.get $acc) (local.get $acc) (global.get $CYC_T4))
  ;; + d2(0,1,0,3)*d2(2,3,1,2)
  (call $mx4_d2 (local.get $N) (global.get $CYC_T2) (local.get $m) (i32.const 0) (i32.const 1) (i32.const 0) (i32.const 3))
  (call $mx4_d2 (local.get $N) (global.get $CYC_T3) (local.get $m) (i32.const 2) (i32.const 3) (i32.const 1) (i32.const 2))
  (call $cyc_mul (local.get $N) (global.get $CYC_T4) (global.get $CYC_T2) (global.get $CYC_T3))
  (call $cyc_add (local.get $N) (local.get $acc) (local.get $acc) (global.get $CYC_T4))
  ;; + d2(0,1,1,2)*d2(2,3,0,3)
  (call $mx4_d2 (local.get $N) (global.get $CYC_T2) (local.get $m) (i32.const 0) (i32.const 1) (i32.const 1) (i32.const 2))
  (call $mx4_d2 (local.get $N) (global.get $CYC_T3) (local.get $m) (i32.const 2) (i32.const 3) (i32.const 0) (i32.const 3))
  (call $cyc_mul (local.get $N) (global.get $CYC_T4) (global.get $CYC_T2) (global.get $CYC_T3))
  (call $cyc_add (local.get $N) (local.get $acc) (local.get $acc) (global.get $CYC_T4))
  ;; - d2(0,1,1,3)*d2(2,3,0,2)
  (call $mx4_d2 (local.get $N) (global.get $CYC_T2) (local.get $m) (i32.const 0) (i32.const 1) (i32.const 1) (i32.const 3))
  (call $mx4_d2 (local.get $N) (global.get $CYC_T3) (local.get $m) (i32.const 2) (i32.const 3) (i32.const 0) (i32.const 2))
  (call $cyc_mul (local.get $N) (global.get $CYC_T4) (global.get $CYC_T2) (global.get $CYC_T3))
  (call $cyc_sub (local.get $N) (local.get $acc) (local.get $acc) (global.get $CYC_T4))
  ;; + d2(0,1,2,3)*d2(2,3,0,1)
  (call $mx4_d2 (local.get $N) (global.get $CYC_T2) (local.get $m) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 3))
  (call $mx4_d2 (local.get $N) (global.get $CYC_T3) (local.get $m) (i32.const 2) (i32.const 3) (i32.const 0) (i32.const 1))
  (call $cyc_mul (local.get $N) (global.get $CYC_T4) (global.get $CYC_T2) (global.get $CYC_T3))
  (call $cyc_add (local.get $N) (local.get $acc) (local.get $acc) (global.get $CYC_T4))
  (i32.store (local.get $sc_dst) (i32.shl (i32.load (local.get $m)) (i32.const 2)))
  (call $sc_reduce (local.get $N) (local.get $sc_dst)))

(func $mx4_trace (param $N i32) (param $sc_dst i32) (param $m i32)
  (local $d i32)
  (local.set $d (i32.add (local.get $sc_dst) (i32.const 8)))
  (call $cyc_add (local.get $N) (local.get $d) (call $mx4_entry (local.get $m) (i32.const 0)) (call $mx4_entry (local.get $m) (i32.const 5)))
  (call $cyc_add (local.get $N) (local.get $d) (local.get $d) (call $mx4_entry (local.get $m) (i32.const 10)))
  (call $cyc_add (local.get $N) (local.get $d) (local.get $d) (call $mx4_entry (local.get $m) (i32.const 15)))
  (i32.store (local.get $sc_dst) (i32.load (local.get $m)))
  (call $sc_reduce (local.get $N) (local.get $sc_dst)))

;; Exact Makhlin (G1 -> SC_OUT0, G2 -> SC_OUT1) on src in Mx4<32>
(func $mx4_makhlin (export "b2_mx4_makhlin") (param $src i32) (param $drop_det i32)
  (call $mx4_det (i32.const 32) (global.get $SC_T3) (local.get $src))
  (call $mx4_build_bell_q (i32.const 32) (global.get $MX4_Q))
  (call $mx4_dag (i32.const 32) (global.get $MX4_QD) (global.get $MX4_Q))
  ;; ub = QD * src * Q -> MX4_T2
  (call $mx4_mul (i32.const 32) (global.get $MX4_T1) (global.get $MX4_QD) (local.get $src))
  (call $mx4_mul (i32.const 32) (global.get $MX4_T2) (global.get $MX4_T1) (global.get $MX4_Q))
  ;; m = ub^T * ub -> MX4_T3
  (call $mx4_transpose (i32.const 32) (global.get $MX4_T1) (global.get $MX4_T2))
  (call $mx4_mul (i32.const 32) (global.get $MX4_T3) (global.get $MX4_T1) (global.get $MX4_T2))
  ;; tr -> SC_T0; tr^2 -> SC_T1
  (call $mx4_trace (i32.const 32) (global.get $SC_T0) (global.get $MX4_T3))
  (call $sc_mul (i32.const 32) (global.get $SC_T1) (global.get $SC_T0) (global.get $SC_T0))
  ;; m^2 -> MX4_T4; tr(m^2) -> SC_T2
  (call $mx4_mul (i32.const 32) (global.get $MX4_T4) (global.get $MX4_T3) (global.get $MX4_T3))
  (call $mx4_trace (i32.const 32) (global.get $SC_T2) (global.get $MX4_T4))
  ;; G1_raw = tr^2 / 16 -> SC_OUT0
  (i32.store (global.get $SC_OUT0) (i32.add (i32.load (global.get $SC_T1)) (i32.const 4)))
  (call $cyc_copy (i32.const 32) (i32.add (global.get $SC_OUT0) (i32.const 8)) (i32.add (global.get $SC_T1) (i32.const 8)))
  (call $sc_reduce (i32.const 32) (global.get $SC_OUT0))
  ;; G2_raw = (tr^2 - tr(m^2)) / 4 -> SC_OUT1
  (call $sc_sub (i32.const 32) (global.get $SC_OUT1) (global.get $SC_T1) (global.get $SC_T2))
  (i32.store (global.get $SC_OUT1) (i32.add (i32.load (global.get $SC_OUT1)) (i32.const 2)))
  (call $sc_reduce (i32.const 32) (global.get $SC_OUT1))
  (if (i32.eqz (local.get $drop_det))
    (then
      (if (call $sc_is_int (i32.const 32) (global.get $SC_T3) (i64.const -1))
        (then
          (call $cyc_neg (i32.const 32) (i32.add (global.get $SC_OUT0) (i32.const 8)) (i32.add (global.get $SC_OUT0) (i32.const 8)))
          (call $cyc_neg (i32.const 32) (i32.add (global.get $SC_OUT1) (i32.const 8)) (i32.add (global.get $SC_OUT1) (i32.const 8))))
        (else
          (if (i32.eqz (call $sc_is_int (i32.const 32) (global.get $SC_T3) (i64.const 1)))
            (then (unreachable))))))))

;; Build Arm E exact schedules into MX4_OUT (which: 0=Wc, 1=Wci, 2=Wa, 3=Wy, 4=Wx, 5=P1_Wa, 6=P3_Wc, 7=SWAP)
(func $build_w_exact (export "b2_build_w_exact") (param $which i32)
  (if (i32.eq (local.get $which) (i32.const 7))
    (then (call $mx4_build_swap (i32.const 32) (global.get $MX4_OUT)) (return)))
  ;; K(pi/4) -> MX4_T0
  (call $mx4_build_k_pi4 (i32.const 32) (global.get $MX4_T0))
  (if (i32.eq (local.get $which) (i32.const 6))
    (then
      ;; P3: W(c) with U_B(0,0,28) dropped = K(pi/4)
      (call $mx4_build_k_pi4 (i32.const 32) (global.get $MX4_OUT))
      (return)))

  ;; id -> MX2_T5, u28 -> MX2_T6
  (call $frame32 (i32.const 0) (i32.const 0) (i32.const 0) (global.get $MX2_T5))
  (call $frame32 (i32.const 0) (i32.const 0) (i32.const 28) (global.get $MX2_T6))
  (if (i32.eq (local.get $which) (i32.const 5))
    (then
      ;; P1: g=0 -> W(a) = (I x yi)(I x u28)(I x y)
      (call $mx4_kron (i32.const 32) (global.get $MX4_T1) (global.get $MX2_T5) (global.get $MX2_T6))
      (call $frame32 (i32.const 0) (i32.const 4) (i32.const 0) (global.get $MX2_T6))
      (call $frame32 (i32.const 0) (i32.const 28) (i32.const 0) (global.get $MX2_T7))
      (call $mx4_kron (i32.const 32) (global.get $MX4_T2) (global.get $MX2_T5) (global.get $MX2_T6))
      (call $mx4_kron (i32.const 32) (global.get $MX4_T3) (global.get $MX2_T5) (global.get $MX2_T7))
      (call $mx4_mul (i32.const 32) (global.get $MX4_T4) (global.get $MX4_T3) (global.get $MX4_T1))
      (call $mx4_mul (i32.const 32) (global.get $MX4_OUT) (global.get $MX4_T4) (global.get $MX4_T2))
      (return)))

  ;; Wc = (I x u28) * K(pi/4) -> MX4_T1
  (call $mx4_kron (i32.const 32) (global.get $MX4_T2) (global.get $MX2_T5) (global.get $MX2_T6))
  (call $mx4_mul (i32.const 32) (global.get $MX4_T1) (global.get $MX4_T2) (global.get $MX4_T0))
  (if (i32.eq (local.get $which) (i32.const 0))
    (then
      (call $mx4_mul (i32.const 32) (global.get $MX4_OUT) (global.get $MX4_T2) (global.get $MX4_T0))
      (return)))

  ;; Wci = (a x u4) * K(pi/4) * (ai x I) -> MX4_T2
  (call $frame32 (i32.const 8) (i32.const 0) (i32.const 0) (global.get $MX2_T6))
  (call $frame32 (i32.const 0) (i32.const 0) (i32.const 4) (global.get $MX2_T7))
  (call $mx4_kron (i32.const 32) (global.get $MX4_T3) (global.get $MX2_T6) (global.get $MX2_T7))
  (call $frame32 (i32.const 24) (i32.const 0) (i32.const 0) (global.get $MX2_T6))
  (call $mx4_kron (i32.const 32) (global.get $MX4_T4) (global.get $MX2_T6) (global.get $MX2_T5))
  (call $mx4_mul (i32.const 32) (global.get $MX4_T5) (global.get $MX4_T3) (global.get $MX4_T0))
  (call $mx4_mul (i32.const 32) (global.get $MX4_T2) (global.get $MX4_T5) (global.get $MX4_T4))
  (if (i32.eq (local.get $which) (i32.const 1))
    (then
      (call $mx4_mul (i32.const 32) (global.get $MX4_OUT) (global.get $MX4_T5) (global.get $MX4_T4))
      (return)))

  ;; iy -> MX4_T3, iyi -> MX4_T4; Wa -> MX4_T5, Wai -> MX4_T6
  (call $frame32 (i32.const 0) (i32.const 4) (i32.const 0) (global.get $MX2_T6))
  (call $frame32 (i32.const 0) (i32.const 28) (i32.const 0) (global.get $MX2_T7))
  (call $mx4_kron (i32.const 32) (global.get $MX4_T3) (global.get $MX2_T5) (global.get $MX2_T6))
  (call $mx4_kron (i32.const 32) (global.get $MX4_T4) (global.get $MX2_T5) (global.get $MX2_T7))
  (call $mx4_mul (i32.const 32) (global.get $MX4_T0) (global.get $MX4_T4) (global.get $MX4_T1))
  (call $mx4_mul (i32.const 32) (global.get $MX4_T5) (global.get $MX4_T0) (global.get $MX4_T3))
  (if (i32.eq (local.get $which) (i32.const 2))
    (then
      (call $mx4_mul (i32.const 32) (global.get $MX4_OUT) (global.get $MX4_T0) (global.get $MX4_T3))
      (return)))
  (call $mx4_mul (i32.const 32) (global.get $MX4_T0) (global.get $MX4_T4) (global.get $MX4_T2))
  (call $mx4_mul (i32.const 32) (global.get $MX4_T6) (global.get $MX4_T0) (global.get $MX4_T3))

  ;; which == 3: Wy (vy = U(0,2,0), vyi = U(0,30,0)); which == 4: Wx (vx = U(0,0,1), vxi = U(0,0,31))
  (if (i32.eq (local.get $which) (i32.const 3))
    (then
      (call $frame32 (i32.const 0) (i32.const 2) (i32.const 0) (global.get $MX2_T6))
      (call $frame32 (i32.const 0) (i32.const 30) (i32.const 0) (global.get $MX2_T7)))
    (else
      (call $frame32 (i32.const 0) (i32.const 0) (i32.const 1) (global.get $MX2_T6))
      (call $frame32 (i32.const 0) (i32.const 0) (i32.const 31) (global.get $MX2_T7))))
  (call $mx4_kron (i32.const 32) (global.get $MX4_T0) (global.get $MX2_T5) (global.get $MX2_T6))
  (call $mx4_kron (i32.const 32) (global.get $MX4_T1) (global.get $MX2_T5) (global.get $MX2_T7))
  (call $mx4_mul (i32.const 32) (global.get $MX4_T2) (global.get $MX4_T0) (global.get $MX4_T5))
  (call $mx4_mul (i32.const 32) (global.get $MX4_T3) (global.get $MX4_T2) (global.get $MX4_T1))
  (call $mx4_mul (i32.const 32) (global.get $MX4_OUT) (global.get $MX4_T3) (global.get $MX4_T6)))

;; ============================================================================
;; Arm E exact Cyc<8> static-tape state-vector executor
;; ============================================================================

(func $sve_setup_tables (export "b2_sve_setup_tables")
  ;; 0:id, 1:a, 2:ai, 3:x, 4:xi, 5:y, 6:yi, 7:c, 8:ci into TBL1_E (stride 0x410)
  (call $frame32 (i32.const 0) (i32.const 0) (i32.const 0) (global.get $MX2_T5))
  (call $mx2_narrow32_8 (i32.add (global.get $TBL1_E) (i32.mul (i32.const 0) (i32.const 0x410))) (global.get $MX2_T5))
  (call $frame32 (i32.const 8) (i32.const 0) (i32.const 0) (global.get $MX2_T5))
  (call $mx2_narrow32_8 (i32.add (global.get $TBL1_E) (i32.mul (i32.const 1) (i32.const 0x410))) (global.get $MX2_T5))
  (call $frame32 (i32.const 24) (i32.const 0) (i32.const 0) (global.get $MX2_T5))
  (call $mx2_narrow32_8 (i32.add (global.get $TBL1_E) (i32.mul (i32.const 2) (i32.const 0x410))) (global.get $MX2_T5))
  (call $frame32 (i32.const 0) (i32.const 0) (i32.const 2) (global.get $MX2_T5))
  (call $mx2_narrow32_8 (i32.add (global.get $TBL1_E) (i32.mul (i32.const 3) (i32.const 0x410))) (global.get $MX2_T5))
  (call $frame32 (i32.const 0) (i32.const 0) (i32.const 30) (global.get $MX2_T5))
  (call $mx2_narrow32_8 (i32.add (global.get $TBL1_E) (i32.mul (i32.const 4) (i32.const 0x410))) (global.get $MX2_T5))
  (call $frame32 (i32.const 0) (i32.const 4) (i32.const 0) (global.get $MX2_T5))
  (call $mx2_narrow32_8 (i32.add (global.get $TBL1_E) (i32.mul (i32.const 5) (i32.const 0x410))) (global.get $MX2_T5))
  (call $frame32 (i32.const 0) (i32.const 28) (i32.const 0) (global.get $MX2_T5))
  (call $mx2_narrow32_8 (i32.add (global.get $TBL1_E) (i32.mul (i32.const 6) (i32.const 0x410))) (global.get $MX2_T5))
  (call $frame32 (i32.const 0) (i32.const 0) (i32.const 24) (global.get $MX2_T5))
  (call $mx2_narrow32_8 (i32.add (global.get $TBL1_E) (i32.mul (i32.const 7) (i32.const 0x410))) (global.get $MX2_T5))
  (call $frame32 (i32.const 0) (i32.const 0) (i32.const 8) (global.get $MX2_T5))
  (call $mx2_narrow32_8 (i32.add (global.get $TBL1_E) (i32.mul (i32.const 8) (i32.const 0x410))) (global.get $MX2_T5))
  ;; 0:Wc, 1:Wci into TBL2_E (stride 0x1010)
  (call $build_w_exact (i32.const 0))
  (call $mx4_narrow32_8 (global.get $TBL2_E) (global.get $MX4_OUT))
  (call $build_w_exact (i32.const 1))
  (call $mx4_narrow32_8 (i32.add (global.get $TBL2_E) (i32.const 0x1010)) (global.get $MX4_OUT)))

(func $sve_reduce (param $dim i32)
  (local $e i32) (local $i i32) (local $ok i32)
  (local.set $e (i32.load (global.get $SVE_EXP)))
  (block $done
    (loop $next
      (br_if $done (i32.le_s (local.get $e) (i32.const 0)))
      (local.set $ok (i32.const 1))
      (local.set $i (i32.const 0))
      (block $ci
        (loop $li
          (br_if $ci (i32.ge_u (local.get $i) (local.get $dim)))
          (if (i32.eqz (call $cyc_all_even (i32.const 8) (i32.add (global.get $SVE_CUR) (i32.shl (local.get $i) (i32.const 6)))))
            (then (local.set $ok (i32.const 0)) (br $ci)))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $li)))
      (br_if $done (i32.eqz (local.get $ok)))
      (local.set $i (i32.const 0))
      (block $hi
        (loop $lh
          (br_if $hi (i32.ge_u (local.get $i) (local.get $dim)))
          (call $cyc_halve (i32.const 8) (i32.add (global.get $SVE_CUR) (i32.shl (local.get $i) (i32.const 6))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $lh)))
      (local.set $e (i32.sub (local.get $e) (i32.const 1)))
      (br $next)))
  (i32.store (global.get $SVE_EXP) (local.get $e)))

(func $sve_init_basis (export "b2_sve_init_basis") (param $n_qubits i32) (param $w_ctrl i32)
  (local $dim i32) (local $i i32)
  (local.set $dim (i32.shl (i32.const 1) (local.get $n_qubits)))
  (i32.store (global.get $SVE_EXP) (i32.const 0))
  (local.set $i (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (local.get $dim)))
      (call $cyc_zero (i32.const 8) (i32.add (global.get $SVE_CUR) (i32.shl (local.get $i) (i32.const 6))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next)))
  (i64.store (i32.add (global.get $SVE_CUR) (i32.shl (i32.shl (local.get $w_ctrl) (i32.const 1)) (i32.const 6))) (i64.const 1)))

(func $sve_init_plus (export "b2_sve_init_plus") (param $n_qubits i32)
  (local $dim i32) (local $i i32) (local $n_ctrl i32) (local $w i32) (local $nw i32)
  (local.set $n_ctrl (i32.sub (local.get $n_qubits) (i32.const 1)))
  (local.set $dim (i32.shl (i32.const 1) (local.get $n_qubits)))
  (i32.store (global.get $SVE_EXP) (i32.shr_u (local.get $n_ctrl) (i32.const 1)))
  (local.set $i (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (local.get $dim)))
      (call $cyc_zero (i32.const 8) (i32.add (global.get $SVE_CUR) (i32.shl (local.get $i) (i32.const 6))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next)))
  (local.set $nw (i32.shl (i32.const 1) (local.get $n_ctrl)))
  (local.set $w (i32.const 0))
  (block $dw
    (loop $lw
      (br_if $dw (i32.ge_u (local.get $w) (local.get $nw)))
      (i64.store (i32.add (global.get $SVE_CUR) (i32.shl (i32.shl (local.get $w) (i32.const 1)) (i32.const 6))) (i64.const 1))
      (local.set $w (i32.add (local.get $w) (i32.const 1)))
      (br $lw))))

(func $sve_apply_1q (param $dim i32) (param $q i32) (param $u i32)
  (local $bit i32) (local $idx i32) (local $a0 i32) (local $a1 i32) (local $o0 i32) (local $o1 i32) (local $i i32)
  (local.set $bit (i32.shl (i32.const 1) (local.get $q)))
  (local.set $idx (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $idx) (local.get $dim)))
      (if (i32.eqz (i32.and (local.get $idx) (local.get $bit)))
        (then
          (local.set $a0 (i32.add (global.get $SVE_CUR) (i32.shl (local.get $idx) (i32.const 6))))
          (local.set $a1 (i32.add (global.get $SVE_CUR) (i32.shl (i32.or (local.get $idx) (local.get $bit)) (i32.const 6))))
          (local.set $o0 (i32.add (global.get $SVE_SCR) (i32.shl (local.get $idx) (i32.const 6))))
          (local.set $o1 (i32.add (global.get $SVE_SCR) (i32.shl (i32.or (local.get $idx) (local.get $bit)) (i32.const 6))))
          (call $cyc_mul (i32.const 8) (global.get $CYC_T0) (call $mx2_entry (local.get $u) (i32.const 0)) (local.get $a0))
          (call $cyc_mul (i32.const 8) (global.get $CYC_T1) (call $mx2_entry (local.get $u) (i32.const 1)) (local.get $a1))
          (call $cyc_add (i32.const 8) (local.get $o0) (global.get $CYC_T0) (global.get $CYC_T1))
          (call $cyc_mul (i32.const 8) (global.get $CYC_T0) (call $mx2_entry (local.get $u) (i32.const 2)) (local.get $a0))
          (call $cyc_mul (i32.const 8) (global.get $CYC_T1) (call $mx2_entry (local.get $u) (i32.const 3)) (local.get $a1))
          (call $cyc_add (i32.const 8) (local.get $o1) (global.get $CYC_T0) (global.get $CYC_T1))))
      (local.set $idx (i32.add (local.get $idx) (i32.const 1)))
      (br $next)))
  ;; copy SCR -> CUR
  (local.set $i (i32.const 0))
  (block $dc
    (loop $lc
      (br_if $dc (i32.ge_u (local.get $i) (local.get $dim)))
      (call $cyc_copy (i32.const 8)
        (i32.add (global.get $SVE_CUR) (i32.shl (local.get $i) (i32.const 6)))
        (i32.add (global.get $SVE_SCR) (i32.shl (local.get $i) (i32.const 6))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lc)))
  (i32.store (global.get $SVE_EXP) (i32.add (i32.load (global.get $SVE_EXP)) (i32.load (local.get $u))))
  (call $sve_reduce (local.get $dim)))

(func $sve_apply_2q (param $dim i32) (param $qc i32) (param $qt i32) (param $u i32)
  (local $bc i32) (local $bt i32) (local $idx i32) (local $r i32) (local $c i32)
  (local $i0 i32) (local $i1 i32) (local $i2 i32) (local $i3 i32)
  (local $dst i32) (local $src i32) (local $i i32)
  (local.set $bc (i32.shl (i32.const 1) (local.get $qc)))
  (local.set $bt (i32.shl (i32.const 1) (local.get $qt)))
  (local.set $idx (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $idx) (local.get $dim)))
      (if (i32.and (i32.eqz (i32.and (local.get $idx) (local.get $bc)))
                   (i32.eqz (i32.and (local.get $idx) (local.get $bt))))
        (then
          (local.set $i0 (local.get $idx))
          (local.set $i1 (i32.or (local.get $idx) (local.get $bt)))
          (local.set $i2 (i32.or (local.get $idx) (local.get $bc)))
          (local.set $i3 (i32.or (local.get $i2) (local.get $bt)))
          (local.set $r (i32.const 0))
          (block $dr
            (loop $lr
              (br_if $dr (i32.ge_u (local.get $r) (i32.const 4)))
              (local.set $dst (i32.add (global.get $SVE_SCR) (i32.shl
                (if (result i32) (i32.eq (local.get $r) (i32.const 0)) (then (local.get $i0))
                (else (if (result i32) (i32.eq (local.get $r) (i32.const 1)) (then (local.get $i1))
                (else (if (result i32) (i32.eq (local.get $r) (i32.const 2)) (then (local.get $i2))
                (else (local.get $i3))))))) (i32.const 6))))
              (call $cyc_zero (i32.const 8) (local.get $dst))
              (local.set $c (i32.const 0))
              (block $dc
                (loop $lc
                  (br_if $dc (i32.ge_u (local.get $c) (i32.const 4)))
                  (local.set $src (i32.add (global.get $SVE_CUR) (i32.shl
                    (if (result i32) (i32.eq (local.get $c) (i32.const 0)) (then (local.get $i0))
                    (else (if (result i32) (i32.eq (local.get $c) (i32.const 1)) (then (local.get $i1))
                    (else (if (result i32) (i32.eq (local.get $c) (i32.const 2)) (then (local.get $i2))
                    (else (local.get $i3))))))) (i32.const 6))))
                  (call $cyc_mul (i32.const 8) (global.get $CYC_T0)
                    (call $mx4_entry (local.get $u) (i32.add (i32.shl (local.get $r) (i32.const 2)) (local.get $c)))
                    (local.get $src))
                  (call $cyc_add (i32.const 8) (local.get $dst) (local.get $dst) (global.get $CYC_T0))
                  (local.set $c (i32.add (local.get $c) (i32.const 1)))
                  (br $lc)))
              (local.set $r (i32.add (local.get $r) (i32.const 1)))
              (br $lr)))))
      (local.set $idx (i32.add (local.get $idx) (i32.const 1)))
      (br $next)))
  (local.set $i (i32.const 0))
  (block $dcp
    (loop $lcp
      (br_if $dcp (i32.ge_u (local.get $i) (local.get $dim)))
      (call $cyc_copy (i32.const 8)
        (i32.add (global.get $SVE_CUR) (i32.shl (local.get $i) (i32.const 6)))
        (i32.add (global.get $SVE_SCR) (i32.shl (local.get $i) (i32.const 6))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lcp)))
  (i32.store (global.get $SVE_EXP) (i32.add (i32.load (global.get $SVE_EXP)) (i32.load (local.get $u))))
  (call $sve_reduce (local.get $dim)))

(func $sve_run_tape (export "b2_sve_run_tape") (param $n_qubits i32) (param $tape_len i32)
  (local $dim i32) (local $i i32) (local $p i32) (local $op i32) (local $q0 i32) (local $q1 i32) (local $par i32)
  (local.set $dim (i32.shl (i32.const 1) (local.get $n_qubits)))
  (local.set $i (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (local.get $tape_len)))
      (local.set $p (i32.add (global.get $TAPE) (i32.shl (local.get $i) (i32.const 4))))
      (local.set $op  (i32.load offset=0 (local.get $p)))
      (local.set $q0  (i32.load offset=4 (local.get $p)))
      (local.set $q1  (i32.load offset=8 (local.get $p)))
      (local.set $par (i32.load offset=12 (local.get $p)))
      (if (i32.eqz (local.get $op))
        (then
          (call $sve_apply_1q (local.get $dim) (local.get $q0)
            (i32.add (global.get $TBL1_E) (i32.mul (local.get $par) (i32.const 0x410)))))
        (else
          (call $sve_apply_2q (local.get $dim) (local.get $q0) (local.get $q1)
            (i32.add (global.get $TBL2_E) (i32.mul (local.get $par) (i32.const 0x1010))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next))))

(func $sve_apply_h_ctrl (export "b2_sve_apply_h_ctrl") (param $n_qubits i32)
  (local $dim i32) (local $q i32)
  (local.set $dim (i32.shl (i32.const 1) (local.get $n_qubits)))
  ;; Build exact H in MX2_T0 (Cyc<8>): e=1, s2 = p(2) - p(6)
  (call $cyc_pow (i32.const 8) (global.get $CYC_T2) (i32.const 2))
  (call $cyc_pow (i32.const 8) (global.get $CYC_T3) (i32.const 6))
  (call $cyc_sub (i32.const 8) (global.get $CYC_T4) (global.get $CYC_T2) (global.get $CYC_T3))
  (i32.store (global.get $MX2_T0) (i32.const 1))
  (call $cyc_copy (i32.const 8) (call $mx2_entry (global.get $MX2_T0) (i32.const 0)) (global.get $CYC_T4))
  (call $cyc_copy (i32.const 8) (call $mx2_entry (global.get $MX2_T0) (i32.const 1)) (global.get $CYC_T4))
  (call $cyc_copy (i32.const 8) (call $mx2_entry (global.get $MX2_T0) (i32.const 2)) (global.get $CYC_T4))
  (call $cyc_neg  (i32.const 8) (call $mx2_entry (global.get $MX2_T0) (i32.const 3)) (global.get $CYC_T4))
  (call $mx2_reduce (i32.const 8) (global.get $MX2_T0))
  (local.set $q (i32.const 1))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $q) (local.get $n_qubits)))
      (call $sve_apply_1q (local.get $dim) (local.get $q) (global.get $MX2_T0))
      (local.set $q (i32.add (local.get $q) (i32.const 1)))
      (br $next))))

(func $sve_digest (export "b2_sve_digest") (param $n_qubits i32) (result i64)
  (local $h i64) (local $dim i32)
  (local.set $dim (i32.shl (i32.const 1) (local.get $n_qubits)))
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $h (call $fnv_feed_bytes (local.get $h) (global.get $SVE_EXP) (i32.const 4)))
  (call $fnv_feed_bytes (local.get $h) (global.get $SVE_CUR) (i32.shl (local.get $dim) (i32.const 6))))

;; ============================================================================
;; Deterministic f64 trig and Arm S operations (bit-identical to Rust)
;; ============================================================================

(func $b2_cos (export "b2_cos") (param $x f64) (result f64)
  (local $x2 f64) (local $r f64)
  (local.set $x2 (f64.mul (local.get $x) (local.get $x)))
  (local.set $r (f64.div (f64.const 1.0) (f64.const 20922789888000.0)))
  (local.set $r (f64.add (f64.div (f64.const -1.0) (f64.const 87178291200.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const 1.0) (f64.const 479001600.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const -1.0) (f64.const 3628800.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const 1.0) (f64.const 40320.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const -1.0) (f64.const 720.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const 1.0) (f64.const 24.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.const -0.5) (f64.mul (local.get $x2) (local.get $r))))
  (f64.add (f64.const 1.0) (f64.mul (local.get $x2) (local.get $r))))

(func $b2_sin (export "b2_sin") (param $x f64) (result f64)
  (local $x2 f64) (local $r f64)
  (local.set $x2 (f64.mul (local.get $x) (local.get $x)))
  (local.set $r (f64.div (f64.const 1.0) (f64.const 355687428096000.0)))
  (local.set $r (f64.add (f64.div (f64.const -1.0) (f64.const 1307674368000.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const 1.0) (f64.const 6227020800.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const -1.0) (f64.const 39916800.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const 1.0) (f64.const 362880.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const -1.0) (f64.const 5040.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const 1.0) (f64.const 120.0)) (f64.mul (local.get $x2) (local.get $r))))
  (local.set $r (f64.add (f64.div (f64.const -1.0) (f64.const 6.0)) (f64.mul (local.get $x2) (local.get $r))))
  (f64.mul (local.get $x) (f64.add (f64.const 1.0) (f64.mul (local.get $x2) (local.get $r)))))

(func $rot_f64 (param $dst i32) (param $axis i32) (param $theta f64)
  (local $neg i32) (local $a f64) (local $c f64) (local $s f64)
  (local.set $neg (f64.lt (local.get $theta) (f64.const 0.0)))
  (local.set $a (if (result f64) (local.get $neg) (then (f64.neg (local.get $theta))) (else (local.get $theta))))
  (if (f64.eq (local.get $a) (f64.const 0.0))
    (then (local.set $c (f64.const 1.0)) (local.set $s (f64.const 0.0)))
    (else
      (if (f64.lt (f64.abs (f64.sub (local.get $a) (global.get $PI_2))) (f64.const 1e-15))
        (then (local.set $c (f64.const 0.0)) (local.set $s (f64.const 1.0)))
        (else
          (if (f64.lt (f64.abs (f64.sub (local.get $a) (global.get $PI_4))) (f64.const 1e-15))
            (then (local.set $c (global.get $H_SQRT2)) (local.set $s (global.get $H_SQRT2)))
            (else (local.set $c (call $b2_cos (local.get $a))) (local.set $s (call $b2_sin (local.get $a)))))))))
  (if (local.get $neg) (then (local.set $s (f64.neg (local.get $s)))))
  (if (i32.eq (local.get $axis) (i32.const 0))
    (then
      (f64.store offset=0  (local.get $dst) (local.get $c))
      (f64.store offset=8  (local.get $dst) (f64.const 0.0))
      (f64.store offset=16 (local.get $dst) (f64.const 0.0))
      (f64.store offset=24 (local.get $dst) (f64.neg (local.get $s)))
      (f64.store offset=32 (local.get $dst) (f64.const 0.0))
      (f64.store offset=40 (local.get $dst) (f64.neg (local.get $s)))
      (f64.store offset=48 (local.get $dst) (local.get $c))
      (f64.store offset=56 (local.get $dst) (f64.const 0.0)))
    (else
      (if (i32.eq (local.get $axis) (i32.const 1))
        (then
          (f64.store offset=0  (local.get $dst) (local.get $c))
          (f64.store offset=8  (local.get $dst) (f64.const 0.0))
          (f64.store offset=16 (local.get $dst) (f64.neg (local.get $s)))
          (f64.store offset=24 (local.get $dst) (f64.const 0.0))
          (f64.store offset=32 (local.get $dst) (local.get $s))
          (f64.store offset=40 (local.get $dst) (f64.const 0.0))
          (f64.store offset=48 (local.get $dst) (local.get $c))
          (f64.store offset=56 (local.get $dst) (f64.const 0.0)))
        (else
          (f64.store offset=0  (local.get $dst) (local.get $c))
          (f64.store offset=8  (local.get $dst) (f64.neg (local.get $s)))
          (f64.store offset=16 (local.get $dst) (f64.const 0.0))
          (f64.store offset=24 (local.get $dst) (f64.const 0.0))
          (f64.store offset=32 (local.get $dst) (f64.const 0.0))
          (f64.store offset=40 (local.get $dst) (f64.const 0.0))
          (f64.store offset=48 (local.get $dst) (local.get $c))
          (f64.store offset=56 (local.get $dst) (local.get $s)))))))

(func $setup_tbl1_f (export "b2_setup_tbl1_f")
  (local $p16 f64)
  (local.set $p16 (f64.mul (global.get $PI_8) (f64.const 0.5)))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 0)  (i32.const 64))) (i32.const 2) (f64.const 0.0))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 1)  (i32.const 64))) (i32.const 0) (global.get $PI_2))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 2)  (i32.const 64))) (i32.const 0) (f64.neg (global.get $PI_2)))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 3)  (i32.const 64))) (i32.const 2) (global.get $PI_8))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 4)  (i32.const 64))) (i32.const 2) (f64.neg (global.get $PI_8)))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 5)  (i32.const 64))) (i32.const 1) (global.get $PI_4))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 6)  (i32.const 64))) (i32.const 1) (f64.neg (global.get $PI_4)))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 7)  (i32.const 64))) (i32.const 2) (f64.neg (global.get $PI_2)))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 8)  (i32.const 64))) (i32.const 2) (global.get $PI_2))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 9)  (i32.const 64))) (i32.const 1) (global.get $PI_8))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 10) (i32.const 64))) (i32.const 1) (f64.neg (global.get $PI_8)))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 11) (i32.const 64))) (i32.const 2) (local.get $p16))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 12) (i32.const 64))) (i32.const 2) (f64.neg (local.get $p16)))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 13) (i32.const 64))) (i32.const 2) (f64.neg (global.get $PI_4)))
  (call $rot_f64 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 14) (i32.const 64))) (i32.const 2) (global.get $PI_4)))

(func $mx4f_kron (param $dst i32) (param $a i32) (param $b i32)
  (local $r1 i32) (local $c1 i32) (local $r2 i32) (local $c2 i32)
  (local $pa i32) (local $pb i32) (local $pd i32)
  (local $ar f64) (local $ai f64) (local $br f64) (local $bi f64)
  (local.set $r1 (i32.const 0))
  (block $dr1
    (loop $lr1
      (br_if $dr1 (i32.ge_u (local.get $r1) (i32.const 2)))
      (local.set $c1 (i32.const 0))
      (block $dc1
        (loop $lc1
          (br_if $dc1 (i32.ge_u (local.get $c1) (i32.const 2)))
          (local.set $pa (i32.add (local.get $a) (i32.shl (i32.add (i32.shl (local.get $r1) (i32.const 1)) (local.get $c1)) (i32.const 4))))
          (local.set $ar (f64.load offset=0 (local.get $pa)))
          (local.set $ai (f64.load offset=8 (local.get $pa)))
          (local.set $r2 (i32.const 0))
          (block $dr2
            (loop $lr2
              (br_if $dr2 (i32.ge_u (local.get $r2) (i32.const 2)))
              (local.set $c2 (i32.const 0))
              (block $dc2
                (loop $lc2
                  (br_if $dc2 (i32.ge_u (local.get $c2) (i32.const 2)))
                  (local.set $pb (i32.add (local.get $b) (i32.shl (i32.add (i32.shl (local.get $r2) (i32.const 1)) (local.get $c2)) (i32.const 4))))
                  (local.set $br (f64.load offset=0 (local.get $pb)))
                  (local.set $bi (f64.load offset=8 (local.get $pb)))
                  (local.set $pd (i32.add (local.get $dst) (i32.shl (i32.add
                    (i32.shl (i32.add (i32.shl (local.get $r1) (i32.const 1)) (local.get $r2)) (i32.const 2))
                    (i32.add (i32.shl (local.get $c1) (i32.const 1)) (local.get $c2))) (i32.const 4))))
                  (f64.store offset=0 (local.get $pd) (f64.sub (f64.mul (local.get $ar) (local.get $br)) (f64.mul (local.get $ai) (local.get $bi))))
                  (f64.store offset=8 (local.get $pd) (f64.add (f64.mul (local.get $ar) (local.get $bi)) (f64.mul (local.get $ai) (local.get $br))))
                  (local.set $c2 (i32.add (local.get $c2) (i32.const 1)))
                  (br $lc2)))
              (local.set $r2 (i32.add (local.get $r2) (i32.const 1)))
              (br $lr2)))
          (local.set $c1 (i32.add (local.get $c1) (i32.const 1)))
          (br $lc1)))
      (local.set $r1 (i32.add (local.get $r1) (i32.const 1)))
      (br $lr1))))

(func $mx4f_mul (param $dst i32) (param $a i32) (param $b i32)
  (local $r i32) (local $c i32) (local $k i32)
  (local $pa i32) (local $pb i32) (local $pd i32)
  (local $re f64) (local $im f64) (local $ar f64) (local $ai f64) (local $br f64) (local $bi f64)
  (local.set $r (i32.const 0))
  (block $dr
    (loop $lr
      (br_if $dr (i32.ge_u (local.get $r) (i32.const 4)))
      (local.set $c (i32.const 0))
      (block $dc
        (loop $lc
          (br_if $dc (i32.ge_u (local.get $c) (i32.const 4)))
          (local.set $re (f64.const 0.0))
          (local.set $im (f64.const 0.0))
          (local.set $k (i32.const 0))
          (block $dk
            (loop $lk
              (br_if $dk (i32.ge_u (local.get $k) (i32.const 4)))
              (local.set $pa (i32.add (local.get $a) (i32.shl (i32.add (i32.shl (local.get $r) (i32.const 2)) (local.get $k)) (i32.const 4))))
              (local.set $pb (i32.add (local.get $b) (i32.shl (i32.add (i32.shl (local.get $k) (i32.const 2)) (local.get $c)) (i32.const 4))))
              (local.set $ar (f64.load offset=0 (local.get $pa)))
              (local.set $ai (f64.load offset=8 (local.get $pa)))
              (local.set $br (f64.load offset=0 (local.get $pb)))
              (local.set $bi (f64.load offset=8 (local.get $pb)))
              (local.set $re (f64.add (local.get $re) (f64.sub (f64.mul (local.get $ar) (local.get $br)) (f64.mul (local.get $ai) (local.get $bi)))))
              (local.set $im (f64.add (local.get $im) (f64.add (f64.mul (local.get $ar) (local.get $bi)) (f64.mul (local.get $ai) (local.get $br)))))
              (local.set $k (i32.add (local.get $k) (i32.const 1)))
              (br $lk)))
          (local.set $pd (i32.add (local.get $dst) (i32.shl (i32.add (i32.shl (local.get $r) (i32.const 2)) (local.get $c)) (i32.const 4))))
          (f64.store offset=0 (local.get $pd) (local.get $re))
          (f64.store offset=8 (local.get $pd) (local.get $im))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br $lc)))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $lr))))

(func $mx4f_copy (param $dst i32) (param $src i32)
  (local $i i32)
  (local.set $i (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (i32.const 32)))
      (f64.store (i32.add (local.get $dst) (i32.shl (local.get $i) (i32.const 3)))
        (f64.load (i32.add (local.get $src) (i32.shl (local.get $i) (i32.const 3)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next))))

(func $mx4f_build_k (param $dst i32) (param $g f64)
  (local $i i32) (local $cg f64) (local $sg f64)
  (local.set $i (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (i32.const 32)))
      (f64.store (i32.add (local.get $dst) (i32.shl (local.get $i) (i32.const 3))) (f64.const 0.0))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next)))
  (local.set $cg (call $b2_cos (local.get $g)))
  (local.set $sg (call $b2_sin (local.get $g)))
  (f64.store offset=0   (local.get $dst) (local.get $cg))
  (f64.store offset=8   (local.get $dst) (f64.neg (local.get $sg)))
  (f64.store offset=80  (local.get $dst) (local.get $cg))
  (f64.store offset=88  (local.get $dst) (local.get $sg))
  (f64.store offset=160 (local.get $dst) (local.get $cg))
  (f64.store offset=168 (local.get $dst) (local.get $sg))
  (f64.store offset=240 (local.get $dst) (local.get $cg))
  (f64.store offset=248 (local.get $dst) (f64.neg (local.get $sg))))

(func $mx4f_build_kpow (param $dst i32) (param $g f64) (param $m i32)
  (local $i i32)
  ;; MX4F_T6 = K(g); acc = I in dst
  (call $mx4f_build_k (global.get $MX4F_T6) (local.get $g))
  (local.set $i (i32.const 0))
  (block $dz
    (loop $lz
      (br_if $dz (i32.ge_u (local.get $i) (i32.const 32)))
      (f64.store (i32.add (local.get $dst) (i32.shl (local.get $i) (i32.const 3))) (f64.const 0.0))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lz)))
  (f64.store offset=0   (local.get $dst) (f64.const 1.0))
  (f64.store offset=80  (local.get $dst) (f64.const 1.0))
  (f64.store offset=160 (local.get $dst) (f64.const 1.0))
  (f64.store offset=240 (local.get $dst) (f64.const 1.0))
  (local.set $i (i32.const 0))
  (block $dm
    (loop $lm
      (br_if $dm (i32.ge_u (local.get $i) (local.get $m)))
      (call $mx4f_mul (global.get $MX4F_T5) (local.get $dst) (global.get $MX4F_T6))
      (call $mx4f_copy (local.get $dst) (global.get $MX4F_T5))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lm))))

;; Build all 6 Arm S matrices for (g, m):
;; which: 0=K(g), 1=Wc, 2=Wci, 3=Wa, 4=Wy, 5=Wx -> MX4F_OUT (also loads TBL2_F = [Wc, Wci])
(func $build_w_f64 (export "b2_build_w_f64") (param $which i32) (param $g f64) (param $m i32)
  (local $id i32) (local $a i32) (local $ai i32) (local $y i32) (local $yi i32)
  (local $vy i32) (local $vyi i32) (local $vx i32) (local $vxi i32) (local $u28 i32) (local $u4 i32)
  (local.set $id  (i32.add (global.get $TBL1_F) (i32.mul (i32.const 0)  (i32.const 64))))
  (local.set $a   (i32.add (global.get $TBL1_F) (i32.mul (i32.const 1)  (i32.const 64))))
  (local.set $ai  (i32.add (global.get $TBL1_F) (i32.mul (i32.const 2)  (i32.const 64))))
  (local.set $y   (i32.add (global.get $TBL1_F) (i32.mul (i32.const 5)  (i32.const 64))))
  (local.set $yi  (i32.add (global.get $TBL1_F) (i32.mul (i32.const 6)  (i32.const 64))))
  (local.set $vy  (i32.add (global.get $TBL1_F) (i32.mul (i32.const 9)  (i32.const 64))))
  (local.set $vyi (i32.add (global.get $TBL1_F) (i32.mul (i32.const 10) (i32.const 64))))
  (local.set $vx  (i32.add (global.get $TBL1_F) (i32.mul (i32.const 11) (i32.const 64))))
  (local.set $vxi (i32.add (global.get $TBL1_F) (i32.mul (i32.const 12) (i32.const 64))))
  (local.set $u28 (i32.add (global.get $TBL1_F) (i32.mul (i32.const 13) (i32.const 64))))
  (local.set $u4  (i32.add (global.get $TBL1_F) (i32.mul (i32.const 14) (i32.const 64))))

  (if (i32.eq (local.get $which) (i32.const 0))
    (then (call $mx4f_build_k (global.get $MX4F_OUT) (local.get $g)) (return)))

  ;; MX4F_T0 = K(g)^m
  (call $mx4f_build_kpow (global.get $MX4F_T0) (local.get $g) (local.get $m))
  ;; Wc -> TBL2_F + 0
  (call $mx4f_kron (global.get $MX4F_T1) (local.get $id) (local.get $u28))
  (call $mx4f_mul (global.get $TBL2_F) (global.get $MX4F_T1) (global.get $MX4F_T0))
  (if (i32.eq (local.get $which) (i32.const 1))
    (then (call $mx4f_copy (global.get $MX4F_OUT) (global.get $TBL2_F)) (return)))

  ;; Wci -> TBL2_F + 0x100
  (call $mx4f_kron (global.get $MX4F_T1) (local.get $a) (local.get $u4))
  (call $mx4f_kron (global.get $MX4F_T2) (local.get $ai) (local.get $id))
  (call $mx4f_mul (global.get $MX4F_T3) (global.get $MX4F_T1) (global.get $MX4F_T0))
  (call $mx4f_mul (i32.add (global.get $TBL2_F) (i32.const 0x100)) (global.get $MX4F_T3) (global.get $MX4F_T2))
  (if (i32.eq (local.get $which) (i32.const 2))
    (then (call $mx4f_copy (global.get $MX4F_OUT) (i32.add (global.get $TBL2_F) (i32.const 0x100))) (return)))

  ;; iy -> T1, iyi -> T2; Wa -> T3, Wai -> T4
  (call $mx4f_kron (global.get $MX4F_T1) (local.get $id) (local.get $y))
  (call $mx4f_kron (global.get $MX4F_T2) (local.get $id) (local.get $yi))
  (call $mx4f_mul (global.get $MX4F_T5) (global.get $MX4F_T2) (global.get $TBL2_F))
  (call $mx4f_mul (global.get $MX4F_T3) (global.get $MX4F_T5) (global.get $MX4F_T1))
  (if (i32.eq (local.get $which) (i32.const 3))
    (then (call $mx4f_copy (global.get $MX4F_OUT) (global.get $MX4F_T3)) (return)))
  (call $mx4f_mul (global.get $MX4F_T5) (global.get $MX4F_T2) (i32.add (global.get $TBL2_F) (i32.const 0x100)))
  (call $mx4f_mul (global.get $MX4F_T4) (global.get $MX4F_T5) (global.get $MX4F_T1))

  ;; which == 4: Wy; which == 5: Wx
  (if (i32.eq (local.get $which) (i32.const 4))
    (then
      (call $mx4f_kron (global.get $MX4F_T1) (local.get $id) (local.get $vy))
      (call $mx4f_kron (global.get $MX4F_T2) (local.get $id) (local.get $vyi)))
    (else
      (call $mx4f_kron (global.get $MX4F_T1) (local.get $id) (local.get $vx))
      (call $mx4f_kron (global.get $MX4F_T2) (local.get $id) (local.get $vxi))))
  (call $mx4f_mul (global.get $MX4F_T5) (global.get $MX4F_T1) (global.get $MX4F_T3))
  (call $mx4f_mul (global.get $MX4F_T6) (global.get $MX4F_T5) (global.get $MX4F_T2))
  (call $mx4f_mul (global.get $MX4F_OUT) (global.get $MX4F_T6) (global.get $MX4F_T4)))

;; ============================================================================
;; Arm S f64 static-tape state-vector executor
;; ============================================================================

(func $svf_init_basis (export "b2_svf_init_basis") (param $n_qubits i32) (param $w_ctrl i32)
  (local $dim i32) (local $i i32)
  (local.set $dim (i32.shl (i32.const 1) (local.get $n_qubits)))
  (local.set $i (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (i32.shl (local.get $dim) (i32.const 1))))
      (f64.store (i32.add (global.get $SVF_CUR) (i32.shl (local.get $i) (i32.const 3))) (f64.const 0.0))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next)))
  (f64.store (i32.add (global.get $SVF_CUR) (i32.shl (i32.shl (local.get $w_ctrl) (i32.const 1)) (i32.const 4))) (f64.const 1.0)))

(func $svf_init_plus (export "b2_svf_init_plus") (param $n_qubits i32)
  (local $dim i32) (local $i i32) (local $n_ctrl i32) (local $nw i32) (local $w i32) (local $norm f64)
  (local.set $n_ctrl (i32.sub (local.get $n_qubits) (i32.const 1)))
  (local.set $dim (i32.shl (i32.const 1) (local.get $n_qubits)))
  (local.set $i (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (i32.shl (local.get $dim) (i32.const 1))))
      (f64.store (i32.add (global.get $SVF_CUR) (i32.shl (local.get $i) (i32.const 3))) (f64.const 0.0))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next)))
  ;; norm = 0.5^(n_ctrl/2)
  (local.set $norm (f64.const 1.0))
  (local.set $i (i32.const 0))
  (block $dn
    (loop $ln
      (br_if $dn (i32.ge_u (local.get $i) (i32.shr_u (local.get $n_ctrl) (i32.const 1))))
      (local.set $norm (f64.mul (local.get $norm) (f64.const 0.5)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $ln)))
  (local.set $nw (i32.shl (i32.const 1) (local.get $n_ctrl)))
  (local.set $w (i32.const 0))
  (block $dw
    (loop $lw
      (br_if $dw (i32.ge_u (local.get $w) (local.get $nw)))
      (f64.store (i32.add (global.get $SVF_CUR) (i32.shl (i32.shl (local.get $w) (i32.const 1)) (i32.const 4))) (local.get $norm))
      (local.set $w (i32.add (local.get $w) (i32.const 1)))
      (br $lw))))

(func $svf_apply_1q (param $dim i32) (param $q i32) (param $u i32)
  (local $bit i32) (local $idx i32) (local $p0 i32) (local $p1 i32) (local $o0 i32) (local $o1 i32) (local $i i32)
  (local $a0r f64) (local $a0i f64) (local $a1r f64) (local $a1i f64)
  (local $u00r f64) (local $u00i f64) (local $u01r f64) (local $u01i f64)
  (local $u10r f64) (local $u10i f64) (local $u11r f64) (local $u11i f64)
  (local.set $u00r (f64.load offset=0  (local.get $u)))
  (local.set $u00i (f64.load offset=8  (local.get $u)))
  (local.set $u01r (f64.load offset=16 (local.get $u)))
  (local.set $u01i (f64.load offset=24 (local.get $u)))
  (local.set $u10r (f64.load offset=32 (local.get $u)))
  (local.set $u10i (f64.load offset=40 (local.get $u)))
  (local.set $u11r (f64.load offset=48 (local.get $u)))
  (local.set $u11i (f64.load offset=56 (local.get $u)))
  (local.set $bit (i32.shl (i32.const 1) (local.get $q)))
  (local.set $idx (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $idx) (local.get $dim)))
      (if (i32.eqz (i32.and (local.get $idx) (local.get $bit)))
        (then
          (local.set $p0 (i32.add (global.get $SVF_CUR) (i32.shl (local.get $idx) (i32.const 4))))
          (local.set $p1 (i32.add (global.get $SVF_CUR) (i32.shl (i32.or (local.get $idx) (local.get $bit)) (i32.const 4))))
          (local.set $o0 (i32.add (global.get $SVF_SCR) (i32.shl (local.get $idx) (i32.const 4))))
          (local.set $o1 (i32.add (global.get $SVF_SCR) (i32.shl (i32.or (local.get $idx) (local.get $bit)) (i32.const 4))))
          (local.set $a0r (f64.load offset=0 (local.get $p0)))
          (local.set $a0i (f64.load offset=8 (local.get $p0)))
          (local.set $a1r (f64.load offset=0 (local.get $p1)))
          (local.set $a1i (f64.load offset=8 (local.get $p1)))
          (f64.store offset=0 (local.get $o0) (f64.add
            (f64.sub (f64.mul (local.get $u00r) (local.get $a0r)) (f64.mul (local.get $u00i) (local.get $a0i)))
            (f64.sub (f64.mul (local.get $u01r) (local.get $a1r)) (f64.mul (local.get $u01i) (local.get $a1i)))))
          (f64.store offset=8 (local.get $o0) (f64.add
            (f64.add (f64.mul (local.get $u00r) (local.get $a0i)) (f64.mul (local.get $u00i) (local.get $a0r)))
            (f64.add (f64.mul (local.get $u01r) (local.get $a1i)) (f64.mul (local.get $u01i) (local.get $a1r)))))
          (f64.store offset=0 (local.get $o1) (f64.add
            (f64.sub (f64.mul (local.get $u10r) (local.get $a0r)) (f64.mul (local.get $u10i) (local.get $a0i)))
            (f64.sub (f64.mul (local.get $u11r) (local.get $a1r)) (f64.mul (local.get $u11i) (local.get $a1i)))))
          (f64.store offset=8 (local.get $o1) (f64.add
            (f64.add (f64.mul (local.get $u10r) (local.get $a0i)) (f64.mul (local.get $u10i) (local.get $a0r)))
            (f64.add (f64.mul (local.get $u11r) (local.get $a1i)) (f64.mul (local.get $u11i) (local.get $a1r)))))))
      (local.set $idx (i32.add (local.get $idx) (i32.const 1)))
      (br $next)))
  (local.set $i (i32.const 0))
  (block $dc
    (loop $lc
      (br_if $dc (i32.ge_u (local.get $i) (i32.shl (local.get $dim) (i32.const 1))))
      (f64.store (i32.add (global.get $SVF_CUR) (i32.shl (local.get $i) (i32.const 3)))
        (f64.load (i32.add (global.get $SVF_SCR) (i32.shl (local.get $i) (i32.const 3)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lc))))

(func $svf_apply_2q (param $dim i32) (param $qc i32) (param $qt i32) (param $u i32)
  (local $bc i32) (local $bt i32) (local $idx i32) (local $r i32) (local $c i32) (local $i i32)
  (local $i0 i32) (local $i1 i32) (local $i2 i32) (local $i3 i32)
  (local $pu i32) (local $pv i32) (local $pd i32)
  (local $re f64) (local $im f64) (local $ur f64) (local $ui f64) (local $vr f64) (local $vi f64)
  (local.set $bc (i32.shl (i32.const 1) (local.get $qc)))
  (local.set $bt (i32.shl (i32.const 1) (local.get $qt)))
  (local.set $idx (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $idx) (local.get $dim)))
      (if (i32.and (i32.eqz (i32.and (local.get $idx) (local.get $bc)))
                   (i32.eqz (i32.and (local.get $idx) (local.get $bt))))
        (then
          (local.set $i0 (local.get $idx))
          (local.set $i1 (i32.or (local.get $idx) (local.get $bt)))
          (local.set $i2 (i32.or (local.get $idx) (local.get $bc)))
          (local.set $i3 (i32.or (local.get $i2) (local.get $bt)))
          (local.set $r (i32.const 0))
          (block $dr
            (loop $lr
              (br_if $dr (i32.ge_u (local.get $r) (i32.const 4)))
              (local.set $re (f64.const 0.0))
              (local.set $im (f64.const 0.0))
              (local.set $c (i32.const 0))
              (block $dc
                (loop $lc
                  (br_if $dc (i32.ge_u (local.get $c) (i32.const 4)))
                  (local.set $pu (i32.add (local.get $u) (i32.shl (i32.add (i32.shl (local.get $r) (i32.const 2)) (local.get $c)) (i32.const 4))))
                  (local.set $pv (i32.add (global.get $SVF_CUR) (i32.shl
                    (if (result i32) (i32.eq (local.get $c) (i32.const 0)) (then (local.get $i0))
                    (else (if (result i32) (i32.eq (local.get $c) (i32.const 1)) (then (local.get $i1))
                    (else (if (result i32) (i32.eq (local.get $c) (i32.const 2)) (then (local.get $i2))
                    (else (local.get $i3))))))) (i32.const 4))))
                  (local.set $ur (f64.load offset=0 (local.get $pu)))
                  (local.set $ui (f64.load offset=8 (local.get $pu)))
                  (local.set $vr (f64.load offset=0 (local.get $pv)))
                  (local.set $vi (f64.load offset=8 (local.get $pv)))
                  (local.set $re (f64.add (local.get $re) (f64.sub (f64.mul (local.get $ur) (local.get $vr)) (f64.mul (local.get $ui) (local.get $vi)))))
                  (local.set $im (f64.add (local.get $im) (f64.add (f64.mul (local.get $ur) (local.get $vi)) (f64.mul (local.get $ui) (local.get $vr)))))
                  (local.set $c (i32.add (local.get $c) (i32.const 1)))
                  (br $lc)))
              (local.set $pd (i32.add (global.get $SVF_SCR) (i32.shl
                (if (result i32) (i32.eq (local.get $r) (i32.const 0)) (then (local.get $i0))
                (else (if (result i32) (i32.eq (local.get $r) (i32.const 1)) (then (local.get $i1))
                (else (if (result i32) (i32.eq (local.get $r) (i32.const 2)) (then (local.get $i2))
                (else (local.get $i3))))))) (i32.const 4))))
              (f64.store offset=0 (local.get $pd) (local.get $re))
              (f64.store offset=8 (local.get $pd) (local.get $im))
              (local.set $r (i32.add (local.get $r) (i32.const 1)))
              (br $lr)))))
      (local.set $idx (i32.add (local.get $idx) (i32.const 1)))
      (br $next)))
  (local.set $i (i32.const 0))
  (block $dcp
    (loop $lcp
      (br_if $dcp (i32.ge_u (local.get $i) (i32.shl (local.get $dim) (i32.const 1))))
      (f64.store (i32.add (global.get $SVF_CUR) (i32.shl (local.get $i) (i32.const 3)))
        (f64.load (i32.add (global.get $SVF_SCR) (i32.shl (local.get $i) (i32.const 3)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lcp))))

(func $svf_run_tape (export "b2_svf_run_tape") (param $n_qubits i32) (param $tape_len i32)
  (local $dim i32) (local $i i32) (local $p i32) (local $op i32) (local $q0 i32) (local $q1 i32) (local $par i32)
  (local.set $dim (i32.shl (i32.const 1) (local.get $n_qubits)))
  (local.set $i (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (local.get $tape_len)))
      (local.set $p (i32.add (global.get $TAPE) (i32.shl (local.get $i) (i32.const 4))))
      (local.set $op  (i32.load offset=0 (local.get $p)))
      (local.set $q0  (i32.load offset=4 (local.get $p)))
      (local.set $q1  (i32.load offset=8 (local.get $p)))
      (local.set $par (i32.load offset=12 (local.get $p)))
      (if (i32.eqz (local.get $op))
        (then
          (call $svf_apply_1q (local.get $dim) (local.get $q0)
            (i32.add (global.get $TBL1_F) (i32.shl (local.get $par) (i32.const 6)))))
        (else
          (call $svf_apply_2q (local.get $dim) (local.get $q0) (local.get $q1)
            (i32.add (global.get $TBL2_F) (i32.shl (local.get $par) (i32.const 8))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next))))

(func $svf_apply_h_ctrl (export "b2_svf_apply_h_ctrl") (param $n_qubits i32)
  (local $dim i32) (local $q i32)
  (local.set $dim (i32.shl (i32.const 1) (local.get $n_qubits)))
  (f64.store offset=0  (global.get $MX2F_T0) (global.get $H_SQRT2))
  (f64.store offset=8  (global.get $MX2F_T0) (f64.const 0.0))
  (f64.store offset=16 (global.get $MX2F_T0) (global.get $H_SQRT2))
  (f64.store offset=24 (global.get $MX2F_T0) (f64.const 0.0))
  (f64.store offset=32 (global.get $MX2F_T0) (global.get $H_SQRT2))
  (f64.store offset=40 (global.get $MX2F_T0) (f64.const 0.0))
  (f64.store offset=48 (global.get $MX2F_T0) (f64.neg (global.get $H_SQRT2)))
  (f64.store offset=56 (global.get $MX2F_T0) (f64.const 0.0))
  (local.set $q (i32.const 1))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $q) (local.get $n_qubits)))
      (call $svf_apply_1q (local.get $dim) (local.get $q) (global.get $MX2F_T0))
      (local.set $q (i32.add (local.get $q) (i32.const 1)))
      (br $next))))

(func $svf_digest (export "b2_svf_digest") (param $n_qubits i32) (result i64)
  (call $fnv_bytes (global.get $SVF_CUR) (i32.shl (i32.shl (i32.const 1) (local.get $n_qubits)) (i32.const 4))))
