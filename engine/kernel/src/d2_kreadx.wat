;; d2_kreadx.wat -- SPEC_S1X amendment 5: sxr_kread(sigma2, c0, s1), one_read::apply(&one_read::kraus(&A, e), &RHO) on lane R's block,
;; with the host's weights. Every product is CMat::mul's loop (i, then k, then j; a left factor equal to [0, 0] skipped; each sum from
;; [+0, +0] by cadd). Scratch, packed n x n stride n (n <= 64): A at T1, A2 then K0 at T1 + 0x10000, K1 at T1 + 0x20000, the left
;; product at T1 + 0x30000, Y at T2, Z at T2 + 0x10000.

;; packed entry (r, c) of a matrix at $m, stride n
(func $k_at (param $s i32) (param $m i32) (param $r i32) (param $c i32) (result i32)
  (i32.add (local.get $m) (i32.shl (i32.add (i32.mul (local.get $r) (i32.load offset=16 (local.get $s))) (local.get $c)) (i32.const 4))))

;; $dst <- $x . $y (CMat::mul); $xrho / $yrho: the operand is RHO (stride n at RHO, which is the same packing); $ydag: the right factor
;; is read as conj($y[j][k]) (dag on the fly)
(func $k_mul (param $s i32) (param $dst i32) (param $x i32) (param $y i32) (param $ydag i32)
  (local $n i32) (local $i i32) (local $k i32) (local $j i32) (local $p i32) (local $q i32) (local $d i32)
  (local $xr f64) (local $xi f64) (local $yr f64) (local $yi f64) (local $pr f64) (local $pi f64)
  (local.set $n (i32.load offset=16 (local.get $s)))
  ;; zeros
  (local.set $i (i32.const 0))
  (loop $lz
    (local.set $p (i32.add (local.get $dst) (i32.shl (local.get $i) (i32.const 4))))
    (f64.store (local.get $p) (f64.const 0.0)) (f64.store offset=8 (local.get $p) (f64.const 0.0))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $lz (i32.lt_s (local.get $i) (i32.mul (local.get $n) (local.get $n)))))
  (local.set $i (i32.const 0))
  (loop $li
    (local.set $k (i32.const 0))
    (loop $lk
      (local.set $p (call $k_at (local.get $s) (local.get $x) (local.get $i) (local.get $k)))
      (local.set $xr (f64.load (local.get $p))) (local.set $xi (f64.load offset=8 (local.get $p)))
      (if (i32.eqz (i32.and (f64.eq (local.get $xr) (f64.const 0.0)) (f64.eq (local.get $xi) (f64.const 0.0))))
        (then
          (local.set $j (i32.const 0))
          (loop $lj
            (if (local.get $ydag)
              (then
                (local.set $q (call $k_at (local.get $s) (local.get $y) (local.get $j) (local.get $k)))
                (local.set $yr (f64.load (local.get $q))) (local.set $yi (f64.neg (f64.load offset=8 (local.get $q)))))
              (else
                (local.set $q (call $k_at (local.get $s) (local.get $y) (local.get $k) (local.get $j)))
                (local.set $yr (f64.load (local.get $q))) (local.set $yi (f64.load offset=8 (local.get $q)))))
            (call $sx_cmul (local.get $xr) (local.get $xi) (local.get $yr) (local.get $yi))
            (local.set $pi) (local.set $pr)
            (local.set $d (call $k_at (local.get $s) (local.get $dst) (local.get $i) (local.get $j)))
            (f64.store (local.get $d) (f64.add (f64.load (local.get $d)) (local.get $pr)))
            (f64.store offset=8 (local.get $d) (f64.add (f64.load offset=8 (local.get $d)) (local.get $pi)))
            (local.set $j (i32.add (local.get $j) (i32.const 1)))
            (br_if $lj (i32.lt_s (local.get $j) (local.get $n))))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br_if $lk (i32.lt_s (local.get $k) (local.get $n))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $li (i32.lt_s (local.get $i) (local.get $n)))))

;; the checks of section 1, in order; 1 if accepted
(func $k_ok (param $s i32) (param $sigma2 i32) (param $c0 f64) (param $s1 f64) (result i32)
  (local $r f64)
  (if (i32.or (i32.eqz (i32.load offset=28 (local.get $s))) (i32.eqz (i32.load offset=32 (local.get $s)))) (then (return (i32.const 0))))
  (if (i32.gt_s (i32.load offset=8 (local.get $s)) (i32.const 16)) (then (return (i32.const 0))))
  (if (i32.eqz (call $r_sig_ok (local.get $sigma2))) (then (return (i32.const 0))))
  (if (i32.eqz (i32.and (call $r_fin (local.get $c0))
        (i32.and (f64.ge (local.get $c0) (f64.const 0.0)) (f64.le (local.get $c0) (f64.const 0x1.2bec333018866p-2))))) (then (return (i32.const 0))))
  (if (i32.eqz (i32.and (call $r_fin (local.get $s1))
        (i32.and (f64.ge (local.get $s1) (f64.const 0.0)) (f64.le (local.get $s1) (f64.const 0x1.6a09e667f3bcdp-1))))) (then (return (i32.const 0))))
  (local.set $r (f64.sub (f64.const 1.0) (local.get $c0)))
  (local.set $r (f64.sub (f64.add (f64.mul (local.get $r) (local.get $r)) (f64.mul (local.get $s1) (local.get $s1))) (f64.const 1.0)))
  (if (f64.gt (f64.abs (local.get $r)) (f64.const 0x1p-51)) (then (return (i32.const 0))))
  (i32.const 1))

(func $sxr_kread_s (param $s i32) (param $sigma2 i32) (param $c0 f64) (param $s1 f64) (result i32)
  (local $n i32) (local $nq i32) (local $i i32) (local $si i32) (local $j i32) (local $t i32) (local $p i32) (local $q i32) (local $e i32)
  (local $pr f64) (local $pi f64) (local $vr f64) (local $vi f64) (local $xr f64) (local $xi f64) (local $mc0 f64)
  (local $t1 i32) (local $t2 i32) (local $a i32) (local $k0 i32) (local $k1 i32) (local $lp i32) (local $y i32) (local $z i32)
  (if (i32.eqz (call $k_ok (local.get $s) (local.get $sigma2) (local.get $c0) (local.get $s1))) (then (return (call $r_refuse (local.get $s)))))
  (local.set $n (i32.load offset=16 (local.get $s)))
  (local.set $nq (i32.load offset=12 (local.get $s)))
  (local.set $t1 (i32.add (local.get $s) (i32.const 0x90000)))
  (local.set $t2 (i32.add (local.get $s) (i32.const 0xD0000)))
  (local.set $a (local.get $t1))
  (local.set $k0 (i32.add (local.get $t1) (i32.const 0x10000)))
  (local.set $k1 (i32.add (local.get $t1) (i32.const 0x20000)))
  (local.set $lp (i32.add (local.get $t1) (i32.const 0x30000)))
  (local.set $y (local.get $t2))
  (local.set $z (i32.add (local.get $t2) (i32.const 0x10000)))
  ;; step 1: PHI
  (call $r_phi_set (local.get $s) (local.get $sigma2))
  ;; step 2: A[2i + si][2j + t] = (PHI_i conj(PHI_j)) v_{si t}
  (local.set $i (i32.const 0))
  (loop $li
    (local.set $si (i32.const 0))
    (loop $ls
      (local.set $j (i32.const 0))
      (loop $lj
        (local.set $t (i32.const 0))
        (loop $lt
          (local.set $p (call $r_phi (local.get $s) (local.get $i)))
          (local.set $q (call $r_phi (local.get $s) (local.get $j)))
          (call $sx_cmul (f64.load (local.get $p)) (f64.load offset=8 (local.get $p)) (f64.load (local.get $q)) (f64.neg (f64.load offset=8 (local.get $q))))
          (local.set $pi) (local.set $pr)
          (call $k_v (local.get $s) (local.get $si) (local.get $t))
          (local.set $vi) (local.set $vr)
          (local.set $e (call $k_at (local.get $s) (local.get $a) (i32.add (i32.shl (local.get $i) (i32.const 1)) (local.get $si)) (i32.add (i32.shl (local.get $j) (i32.const 1)) (local.get $t))))
          (call $sx_cmul (local.get $pr) (local.get $pi) (local.get $vr) (local.get $vi))
          (local.set $xi) (local.set $xr)
          (f64.store (local.get $e) (local.get $xr)) (f64.store offset=8 (local.get $e) (local.get $xi))
          (local.set $t (i32.add (local.get $t) (i32.const 1)))
          (br_if $lt (i32.lt_s (local.get $t) (i32.const 2))))
        (local.set $j (i32.add (local.get $j) (i32.const 1)))
        (br_if $lj (i32.lt_s (local.get $j) (local.get $nq))))
      (local.set $si (i32.add (local.get $si) (i32.const 1)))
      (br_if $ls (i32.lt_s (local.get $si) (i32.const 2))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $li (i32.lt_s (local.get $i) (local.get $nq))))
  ;; step 3: A2 = A A (at K0's slot)
  (call $k_mul (local.get $s) (local.get $k0) (local.get $a) (local.get $a) (i32.const 0))
  ;; step 4: K0 = cadd(I, cmul(A2, [-c0, +0])), over A2 entry by entry; K1 = cmul(A, [s1, +0])
  (local.set $mc0 (f64.neg (local.get $c0)))
  (local.set $i (i32.const 0))
  (loop $l4i
    (local.set $j (i32.const 0))
    (loop $l4j
      (local.set $e (call $k_at (local.get $s) (local.get $k0) (local.get $i) (local.get $j)))
      (call $sx_cmul (f64.load (local.get $e)) (f64.load offset=8 (local.get $e)) (local.get $mc0) (f64.const 0.0))
      (local.set $xi) (local.set $xr)
      (f64.store (local.get $e) (f64.add (select (f64.const 1.0) (f64.const 0.0) (i32.eq (local.get $i) (local.get $j))) (local.get $xr)))
      (f64.store offset=8 (local.get $e) (f64.add (f64.const 0.0) (local.get $xi)))
      (local.set $p (call $k_at (local.get $s) (local.get $a) (local.get $i) (local.get $j)))
      (call $sx_cmul (f64.load (local.get $p)) (f64.load offset=8 (local.get $p)) (local.get $s1) (f64.const 0.0))
      (local.set $xi) (local.set $xr)
      (local.set $e (call $k_at (local.get $s) (local.get $k1) (local.get $i) (local.get $j)))
      (f64.store (local.get $e) (local.get $xr)) (f64.store offset=8 (local.get $e) (local.get $xi))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br_if $l4j (i32.lt_s (local.get $j) (local.get $n))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $l4i (i32.lt_s (local.get $i) (local.get $n))))
  ;; the state moves: out_ok <- 0 before RHO is written
  (i32.store offset=36 (local.get $s) (i32.const 0))
  ;; step 5: Y = (K0 RHO) K0^dag; Z = (K1 RHO) K1^dag; RHO <- Y + Z
  (call $k_mul (local.get $s) (local.get $lp) (local.get $k0) (i32.add (local.get $s) (i32.const 0x10000)) (i32.const 0))
  (call $k_mul (local.get $s) (local.get $y) (local.get $lp) (local.get $k0) (i32.const 1))
  (call $k_mul (local.get $s) (local.get $lp) (local.get $k1) (i32.add (local.get $s) (i32.const 0x10000)) (i32.const 0))
  (call $k_mul (local.get $s) (local.get $z) (local.get $lp) (local.get $k1) (i32.const 1))
  (local.set $i (i32.const 0))
  (loop $l5
    (local.set $p (i32.add (local.get $y) (i32.shl (local.get $i) (i32.const 4))))
    (local.set $q (i32.add (local.get $z) (i32.shl (local.get $i) (i32.const 4))))
    (local.set $e (i32.add (i32.add (local.get $s) (i32.const 0x10000)) (i32.shl (local.get $i) (i32.const 4))))
    (f64.store (local.get $e) (f64.add (f64.load (local.get $p)) (f64.load (local.get $q))))
    (f64.store offset=8 (local.get $e) (f64.add (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $q))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $l5 (i32.lt_s (local.get $i) (i32.mul (local.get $n) (local.get $n)))))
  (i32.const 1))

;; v = pauli_dot(n)[si][t] from the header's axis: [[(n2, 0), (n0, -n1)], [(n0, n1), (-n2, 0)]]
(func $k_v (param $s i32) (param $si i32) (param $t i32) (result f64 f64)
  (if (result f64 f64) (i32.eqz (local.get $si))
    (then (if (result f64 f64) (i32.eqz (local.get $t))
      (then (f64.load offset=56 (local.get $s)) (f64.const 0.0))
      (else (f64.load offset=40 (local.get $s)) (f64.neg (f64.load offset=48 (local.get $s))))))
    (else (if (result f64 f64) (i32.eqz (local.get $t))
      (then (f64.load offset=40 (local.get $s)) (f64.load offset=48 (local.get $s)))
      (else (f64.neg (f64.load offset=56 (local.get $s))) (f64.const 0.0))))))

(func (export "sxr_kread") (param $sigma2 i32) (param $c0 f64) (param $s1 f64) (result i32)
  (call $sxr_kread_s (global.get $HEADR) (local.get $sigma2) (local.get $c0) (local.get $s1)))
