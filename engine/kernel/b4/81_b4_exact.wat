;; 81_b4_exact.wat -- tier B4's exact arithmetic (BARRINGTON4_AMEND1.md). Copied from Tier B2
;; (b2/85_barrington2.wat, bit for bit with holon_closure::barrington2_ref and frames_exact): checked i64,
;; Cyc<N>, Sc<N>, Mx2<N>, frame32, the SU(2) density check, Mx4<N> and the exact Makhlin invariants. Export names dropped;
;; $mx4_makhlin takes N (B2 hard-wired N = 32; BARRINGTON-4 R5 reads Mx4::<8>::k_pi4().makhlin(false)).

(func $chk_add (param $a i64) (param $b i64) (result i64)
  (local $s i64)
  (local.set $s (i64.add (local.get $a) (local.get $b)))
  (if (i64.lt_s (i64.and (i64.xor (local.get $a) (local.get $s))
                         (i64.xor (local.get $b) (local.get $s)))
                (i64.const 0))
    (then (unreachable)))
  (local.get $s))

(func $chk_sub (param $a i64) (param $b i64) (result i64)
  (local $d i64)
  (local.set $d (i64.sub (local.get $a) (local.get $b)))
  (if (i64.lt_s (i64.and (i64.xor (local.get $a) (local.get $b))
                         (i64.xor (local.get $a) (local.get $d)))
                (i64.const 0))
    (then (unreachable)))
  (local.get $d))

(func $chk_neg (param $a i64) (result i64)
  (call $chk_sub (i64.const 0) (local.get $a)))

(func $chk_mul (param $a i64) (param $b i64) (result i64)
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
(func $frame32 (param $m0 i32) (param $m1 i32) (param $m2 i32) (param $dst i32)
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


;; Exact SU(2) density check: w = y x y^-1 x -> SC_OUT2=tr(w), MX2_T7=[w, c w c^-1]
;; ============================================================================

(func $w_word_check (result i32)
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
(func $mx4_makhlin (param $N i32) (param $src i32) (param $drop_det i32)
  (call $mx4_det (local.get $N) (global.get $SC_T3) (local.get $src))
  (call $mx4_build_bell_q (local.get $N) (global.get $MX4_Q))
  (call $mx4_dag (local.get $N) (global.get $MX4_QD) (global.get $MX4_Q))
  ;; ub = QD * src * Q -> MX4_T2
  (call $mx4_mul (local.get $N) (global.get $MX4_T1) (global.get $MX4_QD) (local.get $src))
  (call $mx4_mul (local.get $N) (global.get $MX4_T2) (global.get $MX4_T1) (global.get $MX4_Q))
  ;; m = ub^T * ub -> MX4_T3
  (call $mx4_transpose (local.get $N) (global.get $MX4_T1) (global.get $MX4_T2))
  (call $mx4_mul (local.get $N) (global.get $MX4_T3) (global.get $MX4_T1) (global.get $MX4_T2))
  ;; tr -> SC_T0; tr^2 -> SC_T1
  (call $mx4_trace (local.get $N) (global.get $SC_T0) (global.get $MX4_T3))
  (call $sc_mul (local.get $N) (global.get $SC_T1) (global.get $SC_T0) (global.get $SC_T0))
  ;; m^2 -> MX4_T4; tr(m^2) -> SC_T2
  (call $mx4_mul (local.get $N) (global.get $MX4_T4) (global.get $MX4_T3) (global.get $MX4_T3))
  (call $mx4_trace (local.get $N) (global.get $SC_T2) (global.get $MX4_T4))
  ;; G1_raw = tr^2 / 16 -> SC_OUT0
  (i32.store (global.get $SC_OUT0) (i32.add (i32.load (global.get $SC_T1)) (i32.const 4)))
  (call $cyc_copy (local.get $N) (i32.add (global.get $SC_OUT0) (i32.const 8)) (i32.add (global.get $SC_T1) (i32.const 8)))
  (call $sc_reduce (local.get $N) (global.get $SC_OUT0))
  ;; G2_raw = (tr^2 - tr(m^2)) / 4 -> SC_OUT1
  (call $sc_sub (local.get $N) (global.get $SC_OUT1) (global.get $SC_T1) (global.get $SC_T2))
  (i32.store (global.get $SC_OUT1) (i32.add (i32.load (global.get $SC_OUT1)) (i32.const 2)))
  (call $sc_reduce (local.get $N) (global.get $SC_OUT1))
  (if (i32.eqz (local.get $drop_det))
    (then
      (if (call $sc_is_int (local.get $N) (global.get $SC_T3) (i64.const -1))
        (then
          (call $cyc_neg (local.get $N) (i32.add (global.get $SC_OUT0) (i32.const 8)) (i32.add (global.get $SC_OUT0) (i32.const 8)))
          (call $cyc_neg (local.get $N) (i32.add (global.get $SC_OUT1) (i32.const 8)) (i32.add (global.get $SC_OUT1) (i32.const 8))))
        (else
          (if (i32.eqz (call $sc_is_int (local.get $N) (global.get $SC_T3) (i64.const 1)))
            (then (unreachable))))))))

