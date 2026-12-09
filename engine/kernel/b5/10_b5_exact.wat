;; 10_b5_exact.wat -- tier B5, exact arithmetic (BARRINGTON5_AMEND1.md). Referee: holon_closure::frames_exact and
;; barrington5_ref (gates D2, line N3, the Chebyshev trace). Checked i64 throughout: traps where R panics.
;; Copied unchanged from engine/kernel/b2/85_barrington2.wat (export names changed): the checked i64 operations,
;; Cyc<N>, Mx2<N> and frame32. Written here: equality, BFS closure, derived subgroups, commutators, mx_add/mx_sub,
;; the BARRINGTON-1 program builder and runner, the Amitsur-Levitzki S_4.

(func $chk_add (export "b5_checked_add") (param $a i64) (param $b i64) (result i64)
  (local $s i64)
  (local.set $s (i64.add (local.get $a) (local.get $b)))
  (if (i64.lt_s (i64.and (i64.xor (local.get $a) (local.get $s))
                         (i64.xor (local.get $b) (local.get $s)))
                (i64.const 0))
    (then (unreachable)))
  (local.get $s))

(func $chk_sub  (param $a i64) (param $b i64) (result i64)
  (local $d i64)
  (local.set $d (i64.sub (local.get $a) (local.get $b)))
  (if (i64.lt_s (i64.and (i64.xor (local.get $a) (local.get $b))
                         (i64.xor (local.get $a) (local.get $d)))
                (i64.const 0))
    (then (unreachable)))
  (local.get $d))

(func $chk_neg (param $a i64) (result i64)
  (call $chk_sub (i64.const 0) (local.get $a)))

(func $chk_mul (export "b5_checked_mul") (param $a i64) (param $b i64) (result i64)
  (local $p i64)
  (if (i64.eqz (local.get $a)) (then (return (i64.const 0))))
  (if (i32.and (i64.eq (local.get $a) (i64.const -1))
               (i64.eq (local.get $b) (i64.const -9223372036854775808)))
    (then (unreachable)))
  (local.set $p (i64.mul (local.get $a) (local.get $b)))
  (if (i64.ne (i64.div_s (local.get $p) (local.get $a)) (local.get $b))
    (then (unreachable)))
  (local.get $p))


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


;; ============================================================================
;; Layout of the exact part (Mx2<32> stride 0x410 = 8 + 4 x 256 bytes)
;; ============================================================================
(global $CYC_T0  i32 (i32.const 0xC2000))
(global $CYC_T1  i32 (i32.const 0xC2100))
(global $CYC_T2  i32 (i32.const 0xC2200))
(global $CYC_T3  i32 (i32.const 0xC2300))
(global $CYC_T4  i32 (i32.const 0xC2400))
(global $CYC_T5  i32 (i32.const 0xC2500))
(global $CYC_T6  i32 (i32.const 0xC2600))
(global $CYC_T7  i32 (i32.const 0xC2700))
(global $MX2_T0  i32 (i32.const 0xBD000))
(global $MX2_T1  i32 (i32.const 0xBD410))
(global $MX2_T2  i32 (i32.const 0xBD820))
(global $MX2_T3  i32 (i32.const 0xBDC30))
(global $MX2_T4  i32 (i32.const 0xBE040))
(global $MX2_T5  i32 (i32.const 0xBE450))
(global $MX2_T6  i32 (i32.const 0xBE860))
(global $MX2_T7  i32 (i32.const 0xBEC70))
(global $CM0     i32 (i32.const 0xC0000))
(global $CM1     i32 (i32.const 0xC0410))
(global $CM2     i32 (i32.const 0xC0820))
(global $XTMP    i32 (i32.const 0xC0C30))
(global $XTMP2   i32 (i32.const 0xC1040))
(global $XID     i32 (i32.const 0xC1450))
(global $XNEGID  i32 (i32.const 0xC1860))
(global $BUF_GENS i32 (i32.const 0x30000)) ;; 64 Mx
(global $BUF_ALLG i32 (i32.const 0x41000)) ;; 128 Mx
(global $BUF_A    i32 (i32.const 0x62000)) ;; 64 Mx each
(global $BUF_B    i32 (i32.const 0x73000))
(global $BUF_C    i32 (i32.const 0x84000))
(global $BUF_D    i32 (i32.const 0x95000))
(global $BUF_COMM i32 (i32.const 0xA6000))
(global $BUF_CG   i32 (i32.const 0xC6000)) ;; commutator generators, 64 Mx (to 0xD6400)
(global $PARTS    i32 (i32.const 0xB7000)) ;; 9 Mx
(global $S4M      i32 (i32.const 0xBA000)) ;; a, y, x, c, P01, P012, PROD, ACC, ACC2, B
(global $PROG     i32 (i32.const 0xC3000)) ;; 512 x 16 bytes
(global $RUN_A    i32 (i32.const 0xD7000))
(global $RUN_B    i32 (i32.const 0xD7410))
(global $ORD      i32 (i32.const 0xD8000)) ;; i32 orders of a derived series
(global $M3       i32 (i32.const 0xD8100)) ;; 3x3 i64 matrices, 72 bytes each, 10 slots

;; Amitsur-Levitzki: 24 permutations of [0,1,2,3] with sign (1 = +, 0 = -), R's PERMS_S4 order
(global $PERMS i32 (i32.const 0xD8400))
(data (i32.const 0xD8400)
  "\00\01\02\03\01" "\00\01\03\02\00" "\00\02\01\03\00" "\00\02\03\01\01" "\00\03\01\02\01" "\00\03\02\01\00"
  "\01\00\02\03\00" "\01\00\03\02\01" "\01\02\00\03\01" "\01\02\03\00\00" "\01\03\00\02\00" "\01\03\02\00\01"
  "\02\00\01\03\01" "\02\00\03\01\00" "\02\01\00\03\00" "\02\01\03\00\01" "\02\03\00\01\01" "\02\03\01\00\00"
  "\03\00\01\02\00" "\03\00\02\01\01" "\03\01\00\02\01" "\03\01\02\00\00" "\03\02\00\01\00" "\03\02\01\00\01")

(func $mx_at (param $base i32) (param $k i32) (result i32)
  (i32.add (local.get $base) (i32.mul (local.get $k) (i32.const 0x410))))

(func $mx_copy (param $dst i32) (param $src i32)
  (call $mx2_copy (i32.const 32) (local.get $dst) (local.get $src)))

(func $mx_mul (param $dst i32) (param $a i32) (param $b i32)
  (call $mx2_mul (i32.const 32) (local.get $dst) (local.get $a) (local.get $b)))

(func $mx_dag (param $dst i32) (param $a i32)
  (call $mx2_dag (i32.const 32) (local.get $dst) (local.get $a)))

;; Mx equality as R's derived Eq: e and the 4 x 32 coefficients
(func $mx_eq (param $a i32) (param $b i32) (result i32)
  (local $j i32)
  (if (i32.ne (i32.load (local.get $a)) (i32.load (local.get $b))) (then (return (i32.const 0))))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (i32.const 128)))
      (if (i64.ne (i64.load offset=8 (i32.add (local.get $a) (i32.shl (local.get $j) (i32.const 3))))
                  (i64.load offset=8 (i32.add (local.get $b) (i32.shl (local.get $j) (i32.const 3)))))
        (then (return (i32.const 0))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next)))
  (i32.const 1))

(func $mx_set_zero (param $dst i32)
  (local $j i32)
  (i32.store (local.get $dst) (i32.const 0))
  (i32.store offset=4 (local.get $dst) (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (i32.const 128)))
      (i64.store offset=8 (i32.add (local.get $dst) (i32.shl (local.get $j) (i32.const 3))) (i64.const 0))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next))))

(func $mx_set_scalar (param $dst i32) (param $v i64)
  (call $mx_set_zero (local.get $dst))
  (i64.store (call $mx2_entry (local.get $dst) (i32.const 0)) (local.get $v))
  (i64.store (call $mx2_entry (local.get $dst) (i32.const 3)) (local.get $v)))

(func $mx_is_zero (param $m i32) (result i32)
  (local $j i32)
  (if (i32.ne (i32.load (local.get $m)) (i32.const 0)) (then (return (i32.const 0))))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $j) (i32.const 128)))
      (if (i64.ne (i64.load offset=8 (i32.add (local.get $m) (i32.shl (local.get $j) (i32.const 3)))) (i64.const 0))
        (then (return (i32.const 0))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $next)))
  (i32.const 1))

(func $exact_init
  (call $mx_set_scalar (global.get $XID) (i64.const 1))
  (call $mx_set_scalar (global.get $XNEGID) (i64.const -1)))

;; commutator(a, b) = a b a^dag b^dag, left to right (R: a.mul(b).mul(&a.dagger()).mul(&b.dagger()))
(func $comm (param $dst i32) (param $a i32) (param $b i32)
  (call $mx_mul (global.get $CM0) (local.get $a) (local.get $b))
  (call $mx_dag (global.get $CM1) (local.get $a))
  (call $mx_mul (global.get $CM2) (global.get $CM0) (global.get $CM1))
  (call $mx_dag (global.get $CM1) (local.get $b))
  (call $mx_mul (local.get $dst) (global.get $CM2) (global.get $CM1)))

(func $mx_find (param $base i32) (param $n i32) (param $v i32) (result i32)
  (local $k i32)
  (block $done
    (loop $next
      (br_if $done (i32.ge_s (local.get $k) (local.get $n)))
      (if (call $mx_eq (call $mx_at (local.get $base) (local.get $k)) (local.get $v)) (then (return (local.get $k))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $next)))
  (i32.const -1))

;; group_bfs_cap: closure of gens (and their daggers) from the identity; -1 (None) once the count exceeds cap
(func $bfs (param $gens i32) (param $ng i32) (param $cap i32) (param $out i32) (result i32)
  (local $k i32) (local $n i32) (local $head i32) (local $g i32) (local $u i32)
  (block $dg
    (loop $lg
      (br_if $dg (i32.ge_s (local.get $k) (local.get $ng)))
      (call $mx_copy (call $mx_at (global.get $BUF_ALLG) (i32.shl (local.get $k) (i32.const 1)))
                     (call $mx_at (local.get $gens) (local.get $k)))
      (call $mx_dag (call $mx_at (global.get $BUF_ALLG) (i32.add (i32.shl (local.get $k) (i32.const 1)) (i32.const 1)))
                    (call $mx_at (local.get $gens) (local.get $k)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $lg)))
  (call $mx_copy (local.get $out) (global.get $XID))
  (local.set $n (i32.const 1))
  (block $dq
    (loop $lq
      (br_if $dq (i32.ge_s (local.get $head) (local.get $n)))
      (local.set $u (call $mx_at (local.get $out) (local.get $head)))
      (local.set $head (i32.add (local.get $head) (i32.const 1)))
      (local.set $g (i32.const 0))
      (block $dgg
        (loop $lgg
          (br_if $dgg (i32.ge_s (local.get $g) (i32.shl (local.get $ng) (i32.const 1))))
          (call $mx_mul (global.get $XTMP) (local.get $u) (call $mx_at (global.get $BUF_ALLG) (local.get $g)))
          (if (i32.lt_s (call $mx_find (local.get $out) (local.get $n) (global.get $XTMP)) (i32.const 0))
            (then
              (call $mx_copy (call $mx_at (local.get $out) (local.get $n)) (global.get $XTMP))
              (local.set $n (i32.add (local.get $n) (i32.const 1)))
              (if (i32.gt_s (local.get $n) (local.get $cap)) (then (return (i32.const -1))))))
          (local.set $g (i32.add (local.get $g) (i32.const 1)))
          (br $lgg)))
      (br $lq)))
  (local.get $n))

;; derived_subgroup: the BFS closure (cap n) of the distinct commutators of g; R panics (expect) if it exceeds n
(func $derived (param $g i32) (param $n i32) (param $out i32) (result i32)
  (local $a i32) (local $b i32) (local $k i32) (local $r i32)
  (block $da
    (loop $la
      (br_if $da (i32.ge_s (local.get $a) (local.get $n)))
      (local.set $b (i32.const 0))
      (block $db
        (loop $lb
          (br_if $db (i32.ge_s (local.get $b) (local.get $n)))
          (call $comm (global.get $XTMP2) (call $mx_at (local.get $g) (local.get $a)) (call $mx_at (local.get $g) (local.get $b)))
          (if (i32.lt_s (call $mx_find (global.get $BUF_CG) (local.get $k) (global.get $XTMP2)) (i32.const 0))
            (then
              (if (i32.ge_s (local.get $k) (i32.const 64)) (then (unreachable)))
              (call $mx_copy (call $mx_at (global.get $BUF_CG) (local.get $k)) (global.get $XTMP2))
              (local.set $k (i32.add (local.get $k) (i32.const 1)))))
          (local.set $b (i32.add (local.get $b) (i32.const 1)))
          (br $lb)))
      (local.set $a (i32.add (local.get $a) (i32.const 1)))
      (br $la)))
  (local.set $r (call $bfs (global.get $BUF_CG) (local.get $k) (local.get $n) (local.get $out)))
  (if (i32.lt_s (local.get $r) (i32.const 0)) (then (unreachable)))
  (local.get $r))

(func $mx_copy_n (param $dst i32) (param $src i32) (param $n i32)
  (local $k i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_s (local.get $k) (local.get $n)))
      (call $mx_copy (call $mx_at (local.get $dst) (local.get $k)) (call $mx_at (local.get $src) (local.get $k)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l))))

;; derived_series_orders of the n elements at g: orders to ORD (i32); returns their count. Uses BUF_C, BUF_D.
(func $derived_series (param $g i32) (param $n i32) (result i32)
  (local $cnt i32) (local $cur i32) (local $nx i32)
  (i32.store (global.get $ORD) (local.get $n))
  (local.set $cnt (i32.const 1))
  (call $mx_copy_n (global.get $BUF_C) (local.get $g) (local.get $n))
  (local.set $cur (local.get $n))
  (block $done
    (loop $next
      (local.set $nx (call $derived (global.get $BUF_C) (local.get $cur) (global.get $BUF_D)))
      (br_if $done (i32.eq (local.get $nx) (local.get $cur)))
      (i32.store (i32.add (global.get $ORD) (i32.shl (local.get $cnt) (i32.const 2))) (local.get $nx))
      (local.set $cnt (i32.add (local.get $cnt) (i32.const 1)))
      (call $mx_copy_n (global.get $BUF_C) (global.get $BUF_D) (local.get $nx))
      (local.set $cur (local.get $nx))
      (br_if $done (i32.eq (local.get $cur) (i32.const 1)))
      (br $next)))
  (local.get $cnt))

;; the 64 frames of the full 4-grid (m in {0, 8, 16, 24}, m1 outer) into BUF_GENS
(func $gens_q8
  (local $a i32) (local $b i32) (local $c i32) (local $k i32)
  (block $da (loop $la (br_if $da (i32.ge_s (local.get $a) (i32.const 4)))
    (local.set $b (i32.const 0))
    (block $db (loop $lb (br_if $db (i32.ge_s (local.get $b) (i32.const 4)))
      (local.set $c (i32.const 0))
      (block $dc (loop $lc (br_if $dc (i32.ge_s (local.get $c) (i32.const 4)))
        (call $frame32 (i32.shl (local.get $a) (i32.const 3)) (i32.shl (local.get $b) (i32.const 3))
                       (i32.shl (local.get $c) (i32.const 3)) (call $mx_at (global.get $BUF_GENS) (local.get $k)))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (local.set $c (i32.add (local.get $c) (i32.const 1))) (br $lc)))
      (local.set $b (i32.add (local.get $b) (i32.const 1))) (br $lb)))
    (local.set $a (i32.add (local.get $a) (i32.const 1))) (br $la))))

;; <a, y, u4> of the axis 8-grid into BUF_GENS
(func $gens_o2
  (call $frame32 (i32.const 8) (i32.const 0) (i32.const 0) (call $mx_at (global.get $BUF_GENS) (i32.const 0)))
  (call $frame32 (i32.const 0) (i32.const 4) (i32.const 0) (call $mx_at (global.get $BUF_GENS) (i32.const 1)))
  (call $frame32 (i32.const 0) (i32.const 0) (i32.const 4) (call $mx_at (global.get $BUF_GENS) (i32.const 2))))

;; ============================================================================
;; BARRINGTON-1 programs (frames_exact::Parts with id 0, a 1, ai 2, x 3, xi 4, y 5, yi 6, c 7, ci 8)
;; ============================================================================

;; S4M slots: 0 a, 1 y, 2 x, 3 c, 4 P01, 5 P012, 6 PROD, 7 ACC, 8 ACC2, 9 b
(func $s4m (param $k i32) (result i32) (call $mx_at (global.get $S4M) (local.get $k)))

;; a, y, x, b = x a x^dag, c = [a, b] into S4M slots 0, 1, 2, 9, 3
(func $build_ayxc
  (call $frame32 (i32.const 8) (i32.const 0) (i32.const 0) (call $s4m (i32.const 0)))
  (call $frame32 (i32.const 0) (i32.const 4) (i32.const 0) (call $s4m (i32.const 1)))
  (call $frame32 (i32.const 0) (i32.const 0) (i32.const 2) (call $s4m (i32.const 2)))
  (call $mx_mul (call $s4m (i32.const 4)) (call $s4m (i32.const 2)) (call $s4m (i32.const 0)))
  (call $mx_dag (call $s4m (i32.const 5)) (call $s4m (i32.const 2)))
  (call $mx_mul (call $s4m (i32.const 9)) (call $s4m (i32.const 4)) (call $s4m (i32.const 5)))
  (call $comm (call $s4m (i32.const 3)) (call $s4m (i32.const 0)) (call $s4m (i32.const 9))))

;; the table [id, a_used, a_used^dag, x, x^dag, y, y^dag, c, c^dag]; a_used = id under the plant (c from the real a)
(func $build_parts (param $plant_a_id i32)
  (call $build_ayxc)
  (call $mx_copy (call $mx_at (global.get $PARTS) (i32.const 0)) (global.get $XID))
  (if (local.get $plant_a_id)
    (then (call $mx_copy (call $mx_at (global.get $PARTS) (i32.const 1)) (global.get $XID)))
    (else (call $mx_copy (call $mx_at (global.get $PARTS) (i32.const 1)) (call $s4m (i32.const 0)))))
  (call $mx_dag (call $mx_at (global.get $PARTS) (i32.const 2)) (call $mx_at (global.get $PARTS) (i32.const 1)))
  (call $mx_copy (call $mx_at (global.get $PARTS) (i32.const 3)) (call $s4m (i32.const 2)))
  (call $mx_dag (call $mx_at (global.get $PARTS) (i32.const 4)) (call $s4m (i32.const 2)))
  (call $mx_copy (call $mx_at (global.get $PARTS) (i32.const 5)) (call $s4m (i32.const 1)))
  (call $mx_dag (call $mx_at (global.get $PARTS) (i32.const 6)) (call $s4m (i32.const 1)))
  (call $mx_copy (call $mx_at (global.get $PARTS) (i32.const 7)) (call $s4m (i32.const 3)))
  (call $mx_dag (call $mx_at (global.get $PARTS) (i32.const 8)) (call $s4m (i32.const 3))))

;; program entry: kind (0 fixed, 1 pick), bit, f1, f0
(func $pe (param $pos i32) (result i32) (i32.add (global.get $PROG) (i32.shl (local.get $pos) (i32.const 4))))
(func $pw_fixed (param $pos i32) (param $f i32) (result i32)
  (if (i32.ge_s (local.get $pos) (i32.const 512)) (then (unreachable)))
  (i32.store (call $pe (local.get $pos)) (i32.const 0))
  (i32.store offset=4 (call $pe (local.get $pos)) (i32.const 0))
  (i32.store offset=8 (call $pe (local.get $pos)) (local.get $f))
  (i32.store offset=12 (call $pe (local.get $pos)) (i32.const 0))
  (i32.add (local.get $pos) (i32.const 1)))
(func $inv_frame (param $f i32) (result i32)
  (if (result i32) (i32.eqz (local.get $f))
    (then (i32.const 0))
    (else (if (result i32) (i32.and (local.get $f) (i32.const 1))
      (then (i32.add (local.get $f) (i32.const 1)))
      (else (i32.sub (local.get $f) (i32.const 1)))))))
;; append the inverse of entries [s, e) at pos: reversed, every frame inverted
(func $pw_inverse (param $pos i32) (param $s i32) (param $e i32) (result i32)
  (local $k i32) (local $src i32) (local $dst i32)
  (local.set $k (i32.sub (local.get $e) (i32.const 1)))
  (block $d
    (loop $l
      (br_if $d (i32.lt_s (local.get $k) (local.get $s)))
      (if (i32.ge_s (local.get $pos) (i32.const 512)) (then (unreachable)))
      (local.set $src (call $pe (local.get $k)))
      (local.set $dst (call $pe (local.get $pos)))
      (i32.store (local.get $dst) (i32.load (local.get $src)))
      (i32.store offset=4 (local.get $dst) (i32.load offset=4 (local.get $src)))
      (i32.store offset=8 (local.get $dst) (call $inv_frame (i32.load offset=8 (local.get $src))))
      (i32.store offset=12 (local.get $dst) (call $inv_frame (i32.load offset=12 (local.get $src))))
      (local.set $pos (i32.add (local.get $pos) (i32.const 1)))
      (local.set $k (i32.sub (local.get $k) (i32.const 1)))
      (br $l)))
  (local.get $pos))

;; nand_tree(d, lo) written at pos; returns the end. not(and(P, Q)) = [a] pa qb inv(pa) inv(qb) [ci, ai],
;; pa = [yi] P [y], qb = [x, yi] Q [y, xi]
(func $nb (param $d i32) (param $lo i32) (param $pos i32) (result i32)
  (local $h i32) (local $pa_s i32) (local $pa_e i32) (local $qb_s i32) (local $qb_e i32) (local $p i32)
  (if (i32.eqz (local.get $d))
    (then
      (if (i32.ge_s (local.get $pos) (i32.const 512)) (then (unreachable)))
      (i32.store (call $pe (local.get $pos)) (i32.const 1))
      (i32.store offset=4 (call $pe (local.get $pos)) (local.get $lo))
      (i32.store offset=8 (call $pe (local.get $pos)) (i32.const 7))
      (i32.store offset=12 (call $pe (local.get $pos)) (i32.const 0))
      (return (i32.add (local.get $pos) (i32.const 1)))))
  (local.set $h (i32.shl (i32.const 1) (i32.sub (local.get $d) (i32.const 1))))
  (local.set $p (call $pw_fixed (local.get $pos) (i32.const 1)))
  (local.set $pa_s (local.get $p))
  (local.set $p (call $pw_fixed (local.get $p) (i32.const 6)))
  (local.set $p (call $nb (i32.sub (local.get $d) (i32.const 1)) (local.get $lo) (local.get $p)))
  (local.set $p (call $pw_fixed (local.get $p) (i32.const 5)))
  (local.set $pa_e (local.get $p))
  (local.set $qb_s (local.get $p))
  (local.set $p (call $pw_fixed (local.get $p) (i32.const 3)))
  (local.set $p (call $pw_fixed (local.get $p) (i32.const 6)))
  (local.set $p (call $nb (i32.sub (local.get $d) (i32.const 1)) (i32.add (local.get $lo) (local.get $h)) (local.get $p)))
  (local.set $p (call $pw_fixed (local.get $p) (i32.const 5)))
  (local.set $p (call $pw_fixed (local.get $p) (i32.const 4)))
  (local.set $qb_e (local.get $p))
  (local.set $p (call $pw_inverse (local.get $p) (local.get $pa_s) (local.get $pa_e)))
  (local.set $p (call $pw_inverse (local.get $p) (local.get $qb_s) (local.get $qb_e)))
  (local.set $p (call $pw_fixed (local.get $p) (i32.const 8)))
  (call $pw_fixed (local.get $p) (i32.const 2)))

(func $nand_val (param $d i32) (param $lo i32) (param $w i64) (result i32)
  (local $h i32)
  (if (i32.eqz (local.get $d))
    (then (return (i32.wrap_i64 (i64.and (i64.shr_u (local.get $w) (i64.extend_i32_u (local.get $lo))) (i64.const 1))))))
  (local.set $h (i32.shl (i32.const 1) (i32.sub (local.get $d) (i32.const 1))))
  (i32.eqz (i32.and (call $nand_val (i32.sub (local.get $d) (i32.const 1)) (local.get $lo) (local.get $w))
                    (call $nand_val (i32.sub (local.get $d) (i32.const 1)) (i32.add (local.get $lo) (local.get $h)) (local.get $w)))))

;; run(prog, table, w): the product of the frames picked, in order; returns the buffer holding it
(func $run_prog (param $len i32) (param $w i64) (result i32)
  (local $i i32) (local $e i32) (local $f i32) (local $cur i32) (local $nx i32) (local $t i32)
  (local.set $cur (global.get $RUN_A))
  (local.set $nx (global.get $RUN_B))
  (call $mx_copy (local.get $cur) (global.get $XID))
  (block $d
    (loop $l
      (br_if $d (i32.ge_s (local.get $i) (local.get $len)))
      (local.set $e (call $pe (local.get $i)))
      (local.set $f (i32.load offset=8 (local.get $e)))
      (if (i32.load (local.get $e))
        (then
          (if (i64.eqz (i64.and (i64.shr_u (local.get $w) (i64.extend_i32_u (i32.load offset=4 (local.get $e)))) (i64.const 1)))
            (then (local.set $f (i32.load offset=12 (local.get $e)))))))
      (call $mx_mul (local.get $nx) (local.get $cur) (call $mx_at (global.get $PARTS) (local.get $f)))
      (local.set $t (local.get $cur)) (local.set $cur (local.get $nx)) (local.set $nx (local.get $t))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (local.get $cur))

(global $NAND_LEN (mut i32) (i32.const 0))
(global $NAND_OK (mut i32) (i32.const 0))
(global $NAND_TOTAL (mut i32) (i32.const 0))

;; check_nand_tree(d, plant): (len, ok, total) into the three globals
(func $check_nand (param $d i32) (param $plant i32)
  (local $len i32) (local $total i32) (local $w i32) (local $ok i32) (local $v i32) (local $want i32)
  (call $build_parts (local.get $plant))
  (local.set $len (call $nb (local.get $d) (i32.const 0) (i32.const 0)))
  (local.set $total (i32.shl (i32.const 1) (i32.shl (i32.const 1) (local.get $d))))
  (block $dw
    (loop $lw
      (br_if $dw (i32.ge_s (local.get $w) (local.get $total)))
      (local.set $v (call $run_prog (local.get $len) (i64.extend_i32_u (local.get $w))))
      (local.set $want
        (if (result i32) (call $nand_val (local.get $d) (i32.const 0) (i64.extend_i32_u (local.get $w)))
          (then (call $mx_at (global.get $PARTS) (i32.const 7)))
          (else (global.get $XID))))
      (if (call $mx_eq (local.get $v) (local.get $want)) (then (local.set $ok (i32.add (local.get $ok) (i32.const 1)))))
      (local.set $w (i32.add (local.get $w) (i32.const 1)))
      (br $lw)))
  (global.set $NAND_LEN (local.get $len))
  (global.set $NAND_OK (local.get $ok))
  (global.set $NAND_TOTAL (local.get $total)))

;; mx_add / mx_sub: e = max, both scaled to it by 2^shift (checked), entrywise, then Mx::new's reduction
(func $mx_addsub (param $dst i32) (param $a i32) (param $b i32) (param $sub i32)
  (local $ea i32) (local $eb i32) (local $e i32) (local $k i32)
  (local.set $ea (i32.load (local.get $a)))
  (local.set $eb (i32.load (local.get $b)))
  (local.set $e (select (local.get $ea) (local.get $eb) (i32.gt_u (local.get $ea) (local.get $eb))))
  (i32.store (local.get $dst) (local.get $e))
  (i32.store offset=4 (local.get $dst) (i32.const 0))
  (block $d
    (loop $l
      (br_if $d (i32.ge_s (local.get $k) (i32.const 4)))
      (call $cyc_shl (i32.const 32) (global.get $CYC_T2) (call $mx2_entry (local.get $a) (local.get $k)) (i32.sub (local.get $e) (local.get $ea)))
      (call $cyc_shl (i32.const 32) (global.get $CYC_T3) (call $mx2_entry (local.get $b) (local.get $k)) (i32.sub (local.get $e) (local.get $eb)))
      (if (local.get $sub)
        (then (call $cyc_sub (i32.const 32) (call $mx2_entry (local.get $dst) (local.get $k)) (global.get $CYC_T2) (global.get $CYC_T3)))
        (else (call $cyc_add (i32.const 32) (call $mx2_entry (local.get $dst) (local.get $k)) (global.get $CYC_T2) (global.get $CYC_T3))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  (call $mx2_reduce (i32.const 32) (local.get $dst)))

;; eval_s4_walk_frames() == mx_zero: 1 or 0
(func $s4_walk_is_zero (result i32)
  (local $k i32) (local $pp i32) (local $m i32)
  (call $build_ayxc)
  (call $mx_set_zero (call $s4m (i32.const 7)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_s (local.get $k) (i32.const 24)))
      (local.set $pp (i32.add (global.get $PERMS) (i32.mul (local.get $k) (i32.const 5))))
      (call $mx_mul (call $s4m (i32.const 4)) (call $s4m (i32.load8_u (local.get $pp))) (call $s4m (i32.load8_u offset=1 (local.get $pp))))
      (call $mx_mul (call $s4m (i32.const 5)) (call $s4m (i32.const 4)) (call $s4m (i32.load8_u offset=2 (local.get $pp))))
      (call $mx_mul (call $s4m (i32.const 6)) (call $s4m (i32.const 5)) (call $s4m (i32.load8_u offset=3 (local.get $pp))))
      (call $mx_addsub (call $s4m (i32.const 8)) (call $s4m (i32.const 7)) (call $s4m (i32.const 6))
                       (i32.eqz (i32.load8_u offset=4 (local.get $pp))))
      (call $mx_copy (call $s4m (i32.const 7)) (call $s4m (i32.const 8)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  (call $mx_is_zero (call $s4m (i32.const 7))))

;; 3 x 3 i64 matrices at M3 (72 bytes per slot); unchecked as R's mat3i_*
(func $m3 (param $k i32) (result i32) (i32.add (global.get $M3) (i32.mul (local.get $k) (i32.const 72))))
(func $m3_get (param $m i32) (param $r i32) (param $c i32) (result i64)
  (i64.load (i32.add (local.get $m) (i32.shl (i32.add (i32.mul (local.get $r) (i32.const 3)) (local.get $c)) (i32.const 3)))))
(func $m3_set (param $m i32) (param $r i32) (param $c i32) (param $v i64)
  (i64.store (i32.add (local.get $m) (i32.shl (i32.add (i32.mul (local.get $r) (i32.const 3)) (local.get $c)) (i32.const 3))) (local.get $v)))
(func $m3_zero (param $m i32)
  (local $k i32)
  (block $d (loop $l (br_if $d (i32.ge_s (local.get $k) (i32.const 9)))
    (i64.store (i32.add (local.get $m) (i32.shl (local.get $k) (i32.const 3))) (i64.const 0))
    (local.set $k (i32.add (local.get $k) (i32.const 1))) (br $l))))
(func $m3_mul (param $dst i32) (param $a i32) (param $b i32)
  (local $i i32) (local $j i32)
  (block $di (loop $li (br_if $di (i32.ge_s (local.get $i) (i32.const 3)))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj (br_if $dj (i32.ge_s (local.get $j) (i32.const 3)))
      (call $m3_set (local.get $dst) (local.get $i) (local.get $j)
        (i64.add (i64.add
          (i64.mul (call $m3_get (local.get $a) (local.get $i) (i32.const 0)) (call $m3_get (local.get $b) (i32.const 0) (local.get $j)))
          (i64.mul (call $m3_get (local.get $a) (local.get $i) (i32.const 1)) (call $m3_get (local.get $b) (i32.const 1) (local.get $j))))
          (i64.mul (call $m3_get (local.get $a) (local.get $i) (i32.const 2)) (call $m3_get (local.get $b) (i32.const 2) (local.get $j)))))
      (local.set $j (i32.add (local.get $j) (i32.const 1))) (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1))) (br $li))))

(global $S4_3X3_E13 (mut i64) (i64.const 0))

;; S_4(E12, E22, E23, E33) through the same permutation loop; returns 1 if zero; [0][2] into S4_3X3_E13
(func $s4_plant_3x3 (result i32)
  (local $k i32) (local $pp i32) (local $z i32) (local $acc i32) (local $prod i32)
  (call $m3_zero (call $m3 (i32.const 0))) (call $m3_set (call $m3 (i32.const 0)) (i32.const 0) (i32.const 1) (i64.const 1))
  (call $m3_zero (call $m3 (i32.const 1))) (call $m3_set (call $m3 (i32.const 1)) (i32.const 1) (i32.const 1) (i64.const 1))
  (call $m3_zero (call $m3 (i32.const 2))) (call $m3_set (call $m3 (i32.const 2)) (i32.const 1) (i32.const 2) (i64.const 1))
  (call $m3_zero (call $m3 (i32.const 3))) (call $m3_set (call $m3 (i32.const 3)) (i32.const 2) (i32.const 2) (i64.const 1))
  (local.set $acc (call $m3 (i32.const 7)))
  (local.set $prod (call $m3 (i32.const 6)))
  (call $m3_zero (local.get $acc))
  (block $d
    (loop $l
      (br_if $d (i32.ge_s (local.get $k) (i32.const 24)))
      (local.set $pp (i32.add (global.get $PERMS) (i32.mul (local.get $k) (i32.const 5))))
      (call $m3_mul (call $m3 (i32.const 4)) (call $m3 (i32.load8_u (local.get $pp))) (call $m3 (i32.load8_u offset=1 (local.get $pp))))
      (call $m3_mul (call $m3 (i32.const 5)) (call $m3 (i32.const 4)) (call $m3 (i32.load8_u offset=2 (local.get $pp))))
      (call $m3_mul (local.get $prod) (call $m3 (i32.const 5)) (call $m3 (i32.load8_u offset=3 (local.get $pp))))
      (local.set $z (i32.const 0))
      (block $dz (loop $lz (br_if $dz (i32.ge_s (local.get $z) (i32.const 9)))
        (i64.store (i32.add (local.get $acc) (i32.shl (local.get $z) (i32.const 3)))
          (if (result i64) (i32.load8_u offset=4 (local.get $pp))
            (then (i64.add (i64.load (i32.add (local.get $acc) (i32.shl (local.get $z) (i32.const 3))))
                           (i64.load (i32.add (local.get $prod) (i32.shl (local.get $z) (i32.const 3))))))
            (else (i64.sub (i64.load (i32.add (local.get $acc) (i32.shl (local.get $z) (i32.const 3))))
                           (i64.load (i32.add (local.get $prod) (i32.shl (local.get $z) (i32.const 3))))))))
        (local.set $z (i32.add (local.get $z) (i32.const 1))) (br $lz)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  (global.set $S4_3X3_E13 (call $m3_get (local.get $acc) (i32.const 0) (i32.const 2)))
  (local.set $z (i32.const 0))
  (block $dz2 (loop $lz2 (br_if $dz2 (i32.ge_s (local.get $z) (i32.const 9)))
    (if (i64.ne (i64.load (i32.add (local.get $acc) (i32.shl (local.get $z) (i32.const 3)))) (i64.const 0))
      (then (return (i32.const 0))))
    (local.set $z (i32.add (local.get $z) (i32.const 1))) (br $lz2)))
  (i32.const 1))
