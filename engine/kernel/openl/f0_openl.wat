;; f0_openl.wat -- lane L, the read's line open at both ends (engine/kernel/SPEC_OPENL.md, committed alone at 29ba80f7).
;; Appended to NU-DOSE-1's fork source (lane R's certified fragments at 53116cda and e0_blockm.wat); nothing above it changes
;; but the memory line (525 -> 1326 pages). Pages of its own from $OL = 0x20D0000. The header is laid out so that lane R's
;; certified $r_rho, $r_blk, $r_blk_store, $r_sxs and $r_refuse find n (16), the spin axis (40, 48, 56) and the refusal
;; count (4) where lane R's slot keeps them. The referee is holon-kernel-ref's openl (OpenLine), bit for bit.
;;
;; Header (offsets from $OL): ready 0, refusals 4, np 8, ring 12, n 16, nsubs 20, axis 24, line_ok 28, state_ok 32 (i32);
;; n0 40, n1 48, n2 56 (f64). SUBS 0x100 (45 x (axis f64, size f64)); COIN 0x1000 (64 bytes a sub); VEC 0x4000 (n complex);
;; RHO 0x10000 and TMP 0x1910000 (n x n complex each, row-major). Index 2x + s is half-cell x, spin s.

(global $OL i32 (i32.const 0x20D0000))

(func $ol_coin (param $s i32) (param $j i32) (result i32)
  (i32.add (i32.add (local.get $s) (i32.const 0x1000)) (i32.shl (local.get $j) (i32.const 6))))
(func $ol_tmp (param $s i32) (param $r i32) (param $c i32) (result i32)
  (i32.add (i32.add (local.get $s) (i32.const 0x1910000))
    (i32.shl (i32.add (i32.mul (local.get $r) (i32.load offset=16 (local.get $s))) (local.get $c)) (i32.const 4))))

;; the source site of a shift: x + dx on a ring (rem_euclid np), or -1 when it leaves an open line
(func $ol_src (param $s i32) (param $x i32) (result i32)
  (local $np i32)
  (local.set $np (i32.load offset=8 (local.get $s)))
  (if (i32.load offset=12 (local.get $s))
    (then
      (local.set $x (i32.rem_s (local.get $x) (local.get $np)))
      (if (i32.lt_s (local.get $x) (i32.const 0)) (then (local.set $x (i32.add (local.get $x) (local.get $np)))))
      (return (local.get $x))))
  (if (i32.or (i32.lt_s (local.get $x) (i32.const 0)) (i32.ge_s (local.get $x) (local.get $np))) (then (return (i32.const -1))))
  (local.get $x))

;; ---------------------------------------------------------------------------------------------
;; ol_line

(func $ol_line_s (param $s i32) (param $nsubs i32) (param $np i32) (param $ring i32) (param $axis i32)
                 (param $k0 f64) (param $k1 f64) (param $k2 f64) (param $n0 f64) (param $n1 f64) (param $n2 f64) (result i32)
  (local $j i32) (local $p i32) (local $ax f64) (local $sz f64) (local $axi i32) (local $th f64) (local $bad i32) (local $n i32)
  (local $w f64) (local $x f64) (local $y f64) (local $z f64) (local $b i32) (local $q i32)
  (if (i32.or (i32.lt_s (local.get $nsubs) (i32.const 1)) (i32.gt_s (local.get $nsubs) (i32.const 45))) (then (return (call $r_refuse (local.get $s)))))
  (if (i32.or (i32.or (i32.lt_s (local.get $np) (i32.const 4)) (i32.gt_s (local.get $np) (i32.const 640)))
              (i32.and (local.get $np) (i32.const 1)))
    (then (return (call $r_refuse (local.get $s)))))
  (if (i32.gt_u (local.get $ring) (i32.const 1)) (then (return (call $r_refuse (local.get $s)))))
  (if (i32.gt_u (local.get $axis) (i32.const 2)) (then (return (call $r_refuse (local.get $s)))))
  (if (i32.eqz (i32.and (i32.and (i32.and (call $r_fin (local.get $k0)) (call $r_fin (local.get $k1))) (i32.and (call $r_fin (local.get $k2)) (call $r_fin (local.get $n0))))
                        (i32.and (call $r_fin (local.get $n1)) (call $r_fin (local.get $n2)))))
    (then (return (call $r_refuse (local.get $s)))))
  ;; first pass: every sub's axis and size, and every coin good
  (loop $l1
    (local.set $p (i32.add (i32.add (local.get $s) (i32.const 0x100)) (i32.shl (local.get $j) (i32.const 4))))
    (local.set $ax (f64.load (local.get $p)))
    (local.set $sz (f64.load offset=8 (local.get $p)))
    (if (i32.eqz (i32.or (f64.eq (local.get $ax) (f64.const 0.0)) (i32.or (f64.eq (local.get $ax) (f64.const 1.0)) (f64.eq (local.get $ax) (f64.const 2.0)))))
      (then (return (call $r_refuse (local.get $s)))))
    (if (i32.eqz (i32.and (i32.and (call $r_fin (local.get $sz)) (f64.eq (f64.trunc (local.get $sz)) (local.get $sz)))
                          (i32.and (f64.ge (local.get $sz) (f64.const 1.0)) (f64.le (local.get $sz) (f64.const 8.0)))))
      (then (return (call $r_refuse (local.get $s)))))
    (local.set $axi (i32.trunc_f64_s (local.get $ax)))
    (local.set $th (f64.div (f64.mul (call $sx_pick (local.get $k0) (local.get $k1) (local.get $k2) (local.get $axi)) (local.get $sz)) (f64.const 2.0)))
    (call $sx_rot (local.get $axi) (local.get $th))
    (local.set $b) (local.set $z) (local.set $y) (local.set $x) (local.set $w)
    (local.set $bad (i32.or (local.get $bad) (local.get $b)))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $l1 (i32.lt_s (local.get $j) (local.get $nsubs))))
  (if (local.get $bad) (then (return (call $r_refuse (local.get $s)))))
  ;; second pass: the coins, su2 [[(w, -z), (-y, -x)], [(y, -x), (w, z)]]
  (local.set $j (i32.const 0))
  (loop $l2
    (local.set $p (i32.add (i32.add (local.get $s) (i32.const 0x100)) (i32.shl (local.get $j) (i32.const 4))))
    (local.set $axi (i32.trunc_f64_s (f64.load (local.get $p))))
    (local.set $th (f64.div (f64.mul (call $sx_pick (local.get $k0) (local.get $k1) (local.get $k2) (local.get $axi)) (f64.load offset=8 (local.get $p))) (f64.const 2.0)))
    (call $sx_rot (local.get $axi) (local.get $th))
    (local.set $b) (local.set $z) (local.set $y) (local.set $x) (local.set $w)
    (local.set $q (call $ol_coin (local.get $s) (local.get $j)))
    (f64.store offset=0 (local.get $q) (local.get $w)) (f64.store offset=8 (local.get $q) (f64.neg (local.get $z)))
    (f64.store offset=16 (local.get $q) (f64.neg (local.get $y))) (f64.store offset=24 (local.get $q) (f64.neg (local.get $x)))
    (f64.store offset=32 (local.get $q) (local.get $y)) (f64.store offset=40 (local.get $q) (f64.neg (local.get $x)))
    (f64.store offset=48 (local.get $q) (local.get $w)) (f64.store offset=56 (local.get $q) (local.get $z))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $l2 (i32.lt_s (local.get $j) (local.get $nsubs))))
  (local.set $n (i32.shl (local.get $np) (i32.const 1)))
  (i32.store offset=8 (local.get $s) (local.get $np))
  (i32.store offset=12 (local.get $s) (local.get $ring))
  (i32.store offset=16 (local.get $s) (local.get $n))
  (i32.store offset=20 (local.get $s) (local.get $nsubs))
  (i32.store offset=24 (local.get $s) (local.get $axis))
  (f64.store offset=40 (local.get $s) (local.get $n0))
  (f64.store offset=48 (local.get $s) (local.get $n1))
  (f64.store offset=56 (local.get $s) (local.get $n2))
  (call $r_zero (i32.add (local.get $s) (i32.const 0x10000)) (i32.shl (i32.mul (local.get $n) (local.get $n)) (i32.const 4)))
  (call $r_zero (i32.add (local.get $s) (i32.const 0x4000)) (i32.shl (local.get $n) (i32.const 4)))
  (i32.store offset=28 (local.get $s) (i32.const 1))
  (i32.store offset=32 (local.get $s) (i32.const 0))
  (i32.store offset=0 (local.get $s) (i32.const 1))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; ol_pure: rho[i][j] = v_i conj(v_j)

(func $ol_pure_s (param $s i32) (result i32)
  (local $n i32) (local $i i32) (local $j i32) (local $pi i32) (local $pj i32) (local $p i32) (local $re f64) (local $im f64)
  (if (i32.eqz (i32.load offset=28 (local.get $s))) (then (return (call $r_refuse (local.get $s)))))
  (local.set $n (i32.load offset=16 (local.get $s)))
  (loop $li
    (local.set $pi (i32.add (i32.add (local.get $s) (i32.const 0x4000)) (i32.shl (local.get $i) (i32.const 4))))
    (local.set $j (i32.const 0))
    (loop $lj
      (local.set $pj (i32.add (i32.add (local.get $s) (i32.const 0x4000)) (i32.shl (local.get $j) (i32.const 4))))
      (local.set $p (call $r_rho (local.get $s) (local.get $i) (local.get $j)))
      (call $sx_cmul (f64.load (local.get $pi)) (f64.load offset=8 (local.get $pi))
                     (f64.load (local.get $pj)) (f64.neg (f64.load offset=8 (local.get $pj))))
      (local.set $im) (local.set $re)
      (f64.store (local.get $p) (local.get $re))
      (f64.store offset=8 (local.get $p) (local.get $im))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br_if $lj (i32.lt_s (local.get $j) (local.get $n))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $li (i32.lt_s (local.get $i) (local.get $n))))
  (i32.store offset=32 (local.get $s) (i32.const 1))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; the shift's projectors. Rows: (P+ a + P- b) with a the pair from x - d, b from x + d. Columns: (v P+ + w P-) with v the pair
;; from y - d, w from y + d. Each returns (out0 re, out0 im, out1 re, out1 im).

(func $ol_prow (param $axis i32) (param $a0r f64) (param $a0i f64) (param $a1r f64) (param $a1i f64)
               (param $b0r f64) (param $b0i f64) (param $b1r f64) (param $b1i f64) (result f64 f64 f64 f64)
  (if (i32.eq (local.get $axis) (i32.const 1))
    (then
      (return
        (f64.mul (f64.add (f64.add (local.get $a0r) (local.get $a1i)) (f64.sub (local.get $b0r) (local.get $b1i))) (f64.const 0.5))
        (f64.mul (f64.add (f64.sub (local.get $a0i) (local.get $a1r)) (f64.add (local.get $b0i) (local.get $b1r))) (f64.const 0.5))
        (f64.mul (f64.add (f64.sub (local.get $a1r) (local.get $a0i)) (f64.add (local.get $b1r) (local.get $b0i))) (f64.const 0.5))
        (f64.mul (f64.add (f64.add (local.get $a1i) (local.get $a0r)) (f64.sub (local.get $b1i) (local.get $b0r))) (f64.const 0.5)))))
  (if (i32.eqz (local.get $axis))
    (then
      (return
        (f64.mul (f64.add (f64.add (local.get $a0r) (local.get $a1r)) (f64.sub (local.get $b0r) (local.get $b1r))) (f64.const 0.5))
        (f64.mul (f64.add (f64.add (local.get $a0i) (local.get $a1i)) (f64.sub (local.get $b0i) (local.get $b1i))) (f64.const 0.5))
        (f64.mul (f64.add (f64.add (local.get $a0r) (local.get $a1r)) (f64.sub (local.get $b1r) (local.get $b0r))) (f64.const 0.5))
        (f64.mul (f64.add (f64.add (local.get $a0i) (local.get $a1i)) (f64.sub (local.get $b1i) (local.get $b0i))) (f64.const 0.5)))))
  ;; axis 2: P+ = diag(1, 0), P- = diag(0, 1)
  (local.get $a0r) (local.get $a0i) (local.get $b1r) (local.get $b1i))

(func $ol_pcol (param $axis i32) (param $v0r f64) (param $v0i f64) (param $v1r f64) (param $v1i f64)
               (param $w0r f64) (param $w0i f64) (param $w1r f64) (param $w1i f64) (result f64 f64 f64 f64)
  (if (i32.eq (local.get $axis) (i32.const 1))
    (then
      (return
        (f64.mul (f64.add (f64.sub (local.get $v0r) (local.get $v1i)) (f64.add (local.get $w0r) (local.get $w1i))) (f64.const 0.5))
        (f64.mul (f64.add (f64.add (local.get $v0i) (local.get $v1r)) (f64.sub (local.get $w0i) (local.get $w1r))) (f64.const 0.5))
        (f64.mul (f64.add (f64.add (local.get $v1r) (local.get $v0i)) (f64.sub (local.get $w1r) (local.get $w0i))) (f64.const 0.5))
        (f64.mul (f64.add (f64.sub (local.get $v1i) (local.get $v0r)) (f64.add (local.get $w1i) (local.get $w0r))) (f64.const 0.5)))))
  (if (i32.eqz (local.get $axis))
    (then
      (return
        (f64.mul (f64.add (f64.add (local.get $v0r) (local.get $v1r)) (f64.sub (local.get $w0r) (local.get $w1r))) (f64.const 0.5))
        (f64.mul (f64.add (f64.add (local.get $v0i) (local.get $v1i)) (f64.sub (local.get $w0i) (local.get $w1i))) (f64.const 0.5))
        (f64.mul (f64.add (f64.add (local.get $v0r) (local.get $v1r)) (f64.sub (local.get $w1r) (local.get $w0r))) (f64.const 0.5))
        (f64.mul (f64.add (f64.add (local.get $v0i) (local.get $v1i)) (f64.sub (local.get $w1i) (local.get $w0i))) (f64.const 0.5)))))
  (local.get $v0r) (local.get $v0i) (local.get $w1r) (local.get $w1i))

;; one shift of distance d: rows of RHO into TMP, then columns of TMP back into RHO
(func $ol_shift (param $s i32) (param $d i32)
  (local $np i32) (local $n i32) (local $axis i32) (local $x i32) (local $c i32) (local $xa i32) (local $xb i32)
  (local $pa i32) (local $pb i32) (local $q i32)
  (local $a0r f64) (local $a0i f64) (local $a1r f64) (local $a1i f64) (local $b0r f64) (local $b0i f64) (local $b1r f64) (local $b1i f64)
  (local $o0r f64) (local $o0i f64) (local $o1r f64) (local $o1i f64)
  (local.set $np (i32.load offset=8 (local.get $s)))
  (local.set $n (i32.load offset=16 (local.get $s)))
  (local.set $axis (i32.load offset=24 (local.get $s)))
  ;; rows: x rising, then every column c
  (loop $lx
    (local.set $xa (call $ol_src (local.get $s) (i32.sub (local.get $x) (local.get $d))))
    (local.set $xb (call $ol_src (local.get $s) (i32.add (local.get $x) (local.get $d))))
    (local.set $c (i32.const 0))
    (loop $lc
      (if (i32.ge_s (local.get $xa) (i32.const 0))
        (then
          (local.set $pa (call $r_rho (local.get $s) (i32.shl (local.get $xa) (i32.const 1)) (local.get $c)))
          (local.set $q (call $r_rho (local.get $s) (i32.add (i32.shl (local.get $xa) (i32.const 1)) (i32.const 1)) (local.get $c)))
          (local.set $a0r (f64.load (local.get $pa))) (local.set $a0i (f64.load offset=8 (local.get $pa)))
          (local.set $a1r (f64.load (local.get $q))) (local.set $a1i (f64.load offset=8 (local.get $q))))
        (else
          (local.set $a0r (f64.const 0.0)) (local.set $a0i (f64.const 0.0)) (local.set $a1r (f64.const 0.0)) (local.set $a1i (f64.const 0.0))))
      (if (i32.ge_s (local.get $xb) (i32.const 0))
        (then
          (local.set $pb (call $r_rho (local.get $s) (i32.shl (local.get $xb) (i32.const 1)) (local.get $c)))
          (local.set $q (call $r_rho (local.get $s) (i32.add (i32.shl (local.get $xb) (i32.const 1)) (i32.const 1)) (local.get $c)))
          (local.set $b0r (f64.load (local.get $pb))) (local.set $b0i (f64.load offset=8 (local.get $pb)))
          (local.set $b1r (f64.load (local.get $q))) (local.set $b1i (f64.load offset=8 (local.get $q))))
        (else
          (local.set $b0r (f64.const 0.0)) (local.set $b0i (f64.const 0.0)) (local.set $b1r (f64.const 0.0)) (local.set $b1i (f64.const 0.0))))
      (call $ol_prow (local.get $axis) (local.get $a0r) (local.get $a0i) (local.get $a1r) (local.get $a1i)
                     (local.get $b0r) (local.get $b0i) (local.get $b1r) (local.get $b1i))
      (local.set $o1i) (local.set $o1r) (local.set $o0i) (local.set $o0r)
      (local.set $q (call $ol_tmp (local.get $s) (i32.shl (local.get $x) (i32.const 1)) (local.get $c)))
      (f64.store (local.get $q) (local.get $o0r)) (f64.store offset=8 (local.get $q) (local.get $o0i))
      (local.set $q (call $ol_tmp (local.get $s) (i32.add (i32.shl (local.get $x) (i32.const 1)) (i32.const 1)) (local.get $c)))
      (f64.store (local.get $q) (local.get $o1r)) (f64.store offset=8 (local.get $q) (local.get $o1i))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br_if $lc (i32.lt_s (local.get $c) (local.get $n))))
    (local.set $x (i32.add (local.get $x) (i32.const 1)))
    (br_if $lx (i32.lt_s (local.get $x) (local.get $np))))
  ;; columns: y (here x) rising, then every row r (here c)
  (local.set $x (i32.const 0))
  (loop $ly
    (local.set $xa (call $ol_src (local.get $s) (i32.sub (local.get $x) (local.get $d))))
    (local.set $xb (call $ol_src (local.get $s) (i32.add (local.get $x) (local.get $d))))
    (local.set $c (i32.const 0))
    (loop $lr
      (if (i32.ge_s (local.get $xa) (i32.const 0))
        (then
          (local.set $pa (call $ol_tmp (local.get $s) (local.get $c) (i32.shl (local.get $xa) (i32.const 1))))
          (local.set $a0r (f64.load (local.get $pa))) (local.set $a0i (f64.load offset=8 (local.get $pa)))
          (local.set $a1r (f64.load offset=16 (local.get $pa))) (local.set $a1i (f64.load offset=24 (local.get $pa))))
        (else
          (local.set $a0r (f64.const 0.0)) (local.set $a0i (f64.const 0.0)) (local.set $a1r (f64.const 0.0)) (local.set $a1i (f64.const 0.0))))
      (if (i32.ge_s (local.get $xb) (i32.const 0))
        (then
          (local.set $pb (call $ol_tmp (local.get $s) (local.get $c) (i32.shl (local.get $xb) (i32.const 1))))
          (local.set $b0r (f64.load (local.get $pb))) (local.set $b0i (f64.load offset=8 (local.get $pb)))
          (local.set $b1r (f64.load offset=16 (local.get $pb))) (local.set $b1i (f64.load offset=24 (local.get $pb))))
        (else
          (local.set $b0r (f64.const 0.0)) (local.set $b0i (f64.const 0.0)) (local.set $b1r (f64.const 0.0)) (local.set $b1i (f64.const 0.0))))
      (call $ol_pcol (local.get $axis) (local.get $a0r) (local.get $a0i) (local.get $a1r) (local.get $a1i)
                     (local.get $b0r) (local.get $b0i) (local.get $b1r) (local.get $b1i))
      (local.set $o1i) (local.set $o1r) (local.set $o0i) (local.set $o0r)
      (local.set $q (call $r_rho (local.get $s) (local.get $c) (i32.shl (local.get $x) (i32.const 1))))
      (f64.store (local.get $q) (local.get $o0r)) (f64.store offset=8 (local.get $q) (local.get $o0i))
      (f64.store offset=16 (local.get $q) (local.get $o1r)) (f64.store offset=24 (local.get $q) (local.get $o1i))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br_if $lr (i32.lt_s (local.get $c) (local.get $n))))
    (local.set $x (i32.add (local.get $x) (i32.const 1)))
    (br_if $ly (i32.lt_s (local.get $x) (local.get $np)))))

;; ---------------------------------------------------------------------------------------------
;; ol_walk: one frame, sub by sub: the coin on every block, then the shift if the sub is on the line axis

(func $ol_walk_s (param $s i32) (result i32)
  (local $np i32) (local $nsubs i32) (local $j i32) (local $x i32) (local $y i32) (local $cp i32) (local $sp i32)
  (local $c0 f64) (local $c1 f64) (local $c2 f64) (local $c3 f64) (local $c4 f64) (local $c5 f64) (local $c6 f64) (local $c7 f64)
  (local $x0 f64) (local $x1 f64) (local $x2 f64) (local $x3 f64) (local $x4 f64) (local $x5 f64) (local $x6 f64) (local $x7 f64)
  (if (i32.or (i32.eqz (i32.load offset=28 (local.get $s))) (i32.eqz (i32.load offset=32 (local.get $s))))
    (then (return (call $r_refuse (local.get $s)))))
  (local.set $np (i32.load offset=8 (local.get $s)))
  (local.set $nsubs (i32.load offset=20 (local.get $s)))
  (loop $lj
    (local.set $cp (call $ol_coin (local.get $s) (local.get $j)))
    (local.set $c0 (f64.load offset=0 (local.get $cp))) (local.set $c1 (f64.load offset=8 (local.get $cp)))
    (local.set $c2 (f64.load offset=16 (local.get $cp))) (local.set $c3 (f64.load offset=24 (local.get $cp)))
    (local.set $c4 (f64.load offset=32 (local.get $cp))) (local.set $c5 (f64.load offset=40 (local.get $cp)))
    (local.set $c6 (f64.load offset=48 (local.get $cp))) (local.set $c7 (f64.load offset=56 (local.get $cp)))
    (local.set $x (i32.const 0))
    (loop $lx
      (local.set $y (i32.const 0))
      (loop $ly
        (call $r_m2mul (local.get $c0) (local.get $c1) (local.get $c2) (local.get $c3) (local.get $c4) (local.get $c5) (local.get $c6) (local.get $c7)
          (call $r_blk (local.get $s) (local.get $x) (local.get $y)))
        (local.set $x7) (local.set $x6) (local.set $x5) (local.set $x4) (local.set $x3) (local.set $x2) (local.set $x1) (local.set $x0)
        (call $r_m2mul (local.get $x0) (local.get $x1) (local.get $x2) (local.get $x3) (local.get $x4) (local.get $x5) (local.get $x6) (local.get $x7)
          (local.get $c0) (f64.neg (local.get $c1)) (local.get $c4) (f64.neg (local.get $c5))
          (local.get $c2) (f64.neg (local.get $c3)) (local.get $c6) (f64.neg (local.get $c7)))
        (call $r_blk_store (local.get $s) (local.get $x) (local.get $y))
        (local.set $y (i32.add (local.get $y) (i32.const 1)))
        (br_if $ly (i32.lt_s (local.get $y) (local.get $np))))
      (local.set $x (i32.add (local.get $x) (i32.const 1)))
      (br_if $lx (i32.lt_s (local.get $x) (local.get $np))))
    (local.set $sp (i32.add (i32.add (local.get $s) (i32.const 0x100)) (i32.shl (local.get $j) (i32.const 4))))
    (if (i32.eq (i32.trunc_f64_s (f64.load (local.get $sp))) (i32.load offset=24 (local.get $s)))
      (then (call $ol_shift (local.get $s) (i32.trunc_f64_s (f64.load offset=8 (local.get $sp))))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $lj (i32.lt_s (local.get $j) (local.get $nsubs))))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; ol_read: channel A at one half-cell site

;; x <- (x - (pr + rp) * c) + e at one complex entry
(func $ol_upd (param $q i32) (param $inr i32) (param $inc i32) (param $c f64) (param $er f64) (param $ei f64)
  (local $xr f64) (local $xi f64)
  (local.set $xr (f64.load (local.get $q))) (local.set $xi (f64.load offset=8 (local.get $q)))
  (f64.store (local.get $q)
    (f64.add (f64.sub (local.get $xr)
                      (f64.mul (f64.add (select (local.get $xr) (f64.const 0.0) (local.get $inr)) (select (local.get $xr) (f64.const 0.0) (local.get $inc)))
                               (local.get $c)))
             (local.get $er)))
  (f64.store offset=8 (local.get $q)
    (f64.add (f64.sub (local.get $xi)
                      (f64.mul (f64.add (select (local.get $xi) (f64.const 0.0) (local.get $inr)) (select (local.get $xi) (f64.const 0.0) (local.get $inc)))
                               (local.get $c)))
             (local.get $ei))))

(func $ol_read_s (param $s i32) (param $sigma2 i32) (param $h f64) (result i32)
  (local $np i32) (local $n i32) (local $sg i32) (local $tp f64) (local $c f64) (local $si i32) (local $t i32) (local $r i32) (local $col i32)
  (local $in i32) (local $er f64) (local $ei f64)
  (local $m0 f64) (local $m1 f64) (local $m2 f64) (local $m3 f64) (local $m4 f64) (local $m5 f64) (local $m6 f64) (local $m7 f64)
  (local $k0 f64) (local $k1 f64) (local $k2 f64) (local $k3 f64) (local $k4 f64) (local $k5 f64) (local $k6 f64) (local $k7 f64)
  (if (i32.or (i32.eqz (i32.load offset=28 (local.get $s))) (i32.eqz (i32.load offset=32 (local.get $s))))
    (then (return (call $r_refuse (local.get $s)))))
  (if (i32.eqz (i32.and (call $r_fin (local.get $h)) (f64.ge (local.get $h) (f64.const 0.0)))) (then (return (call $r_refuse (local.get $s)))))
  (local.set $np (i32.load offset=8 (local.get $s)))
  (local.set $n (i32.load offset=16 (local.get $s)))
  (if (i32.load offset=12 (local.get $s))
    (then
      (local.set $sg (i32.rem_s (local.get $sigma2) (local.get $np)))
      (if (i32.lt_s (local.get $sg) (i32.const 0)) (then (local.set $sg (i32.add (local.get $sg) (local.get $np))))))
    (else
      (if (i32.or (i32.lt_s (local.get $sigma2) (i32.const 0)) (i32.ge_s (local.get $sigma2) (local.get $np))) (then (return (call $r_refuse (local.get $s)))))
      (local.set $sg (local.get $sigma2))))
  (local.set $tp (call $r_tp (local.get $h)))
  (local.set $c (f64.sub (f64.const 1.0) (f64.sqrt (f64.sub (f64.const 1.0) (local.get $tp)))))
  (call $r_blk (local.get $s) (local.get $sg) (local.get $sg))
  (local.set $m7) (local.set $m6) (local.set $m5) (local.set $m4) (local.set $m3) (local.set $m2) (local.set $m1) (local.set $m0)
  (call $r_m2add
    (call $r_m2scale (local.get $m0) (local.get $m1) (local.get $m2) (local.get $m3) (local.get $m4) (local.get $m5) (local.get $m6) (local.get $m7)
                     (f64.mul (local.get $c) (local.get $c)))
    (call $r_m2scale (call $r_sxs (local.get $s) (local.get $m0) (local.get $m1) (local.get $m2) (local.get $m3) (local.get $m4) (local.get $m5) (local.get $m6) (local.get $m7))
                     (local.get $tp)))
  (local.set $k7) (local.set $k6) (local.set $k5) (local.set $k4) (local.set $k3) (local.set $k2) (local.set $k1) (local.set $k0)
  ;; the site's two rows, columns rising
  (loop $ls
    (local.set $r (i32.add (i32.shl (local.get $sg) (i32.const 1)) (local.get $si)))
    (local.set $col (i32.const 0))
    (loop $lc
      (local.set $in (i32.eq (i32.shr_u (local.get $col) (i32.const 1)) (local.get $sg)))
      (local.set $t (i32.and (local.get $col) (i32.const 1)))
      (local.set $er (f64.const 0.0)) (local.set $ei (f64.const 0.0))
      (if (local.get $in)
        (then
          (local.set $er (select (select (local.get $k0) (local.get $k2) (i32.eqz (local.get $t))) (select (local.get $k4) (local.get $k6) (i32.eqz (local.get $t))) (i32.eqz (local.get $si))))
          (local.set $ei (select (select (local.get $k1) (local.get $k3) (i32.eqz (local.get $t))) (select (local.get $k5) (local.get $k7) (i32.eqz (local.get $t))) (i32.eqz (local.get $si))))))
      (call $ol_upd (call $r_rho (local.get $s) (local.get $r) (local.get $col)) (i32.const 1) (local.get $in) (local.get $c) (local.get $er) (local.get $ei))
      (local.set $col (i32.add (local.get $col) (i32.const 1)))
      (br_if $lc (i32.lt_s (local.get $col) (local.get $n))))
    (local.set $si (i32.add (local.get $si) (i32.const 1)))
    (br_if $ls (i32.lt_s (local.get $si) (i32.const 2))))
  ;; the site's two columns outside those rows, rows rising
  (local.set $r (i32.const 0))
  (loop $lr
    (if (i32.ne (i32.shr_u (local.get $r) (i32.const 1)) (local.get $sg))
      (then
        (call $ol_upd (call $r_rho (local.get $s) (local.get $r) (i32.shl (local.get $sg) (i32.const 1))) (i32.const 0) (i32.const 1) (local.get $c) (f64.const 0.0) (f64.const 0.0))
        (call $ol_upd (call $r_rho (local.get $s) (local.get $r) (i32.add (i32.shl (local.get $sg) (i32.const 1)) (i32.const 1))) (i32.const 0) (i32.const 1) (local.get $c) (f64.const 0.0) (f64.const 0.0))))
    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br_if $lr (i32.lt_s (local.get $r) (local.get $n))))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; exports

(func (export "ol_line") (param $nsubs i32) (param $np i32) (param $ring i32) (param $axis i32)
                         (param $k0 f64) (param $k1 f64) (param $k2 f64) (param $n0 f64) (param $n1 f64) (param $n2 f64) (result i32)
  (call $ol_line_s (global.get $OL) (local.get $nsubs) (local.get $np) (local.get $ring) (local.get $axis)
                   (local.get $k0) (local.get $k1) (local.get $k2) (local.get $n0) (local.get $n1) (local.get $n2)))
(func (export "ol_pure") (result i32) (call $ol_pure_s (global.get $OL)))
(func (export "ol_walk") (result i32) (call $ol_walk_s (global.get $OL)))
(func (export "ol_read") (param $sigma2 i32) (param $h f64) (result i32) (call $ol_read_s (global.get $OL) (local.get $sigma2) (local.get $h)))
(func (export "ol_refusals") (result i32) (i32.load offset=4 (global.get $OL)))
