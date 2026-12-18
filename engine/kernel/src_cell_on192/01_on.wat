;; The read-on fragment of tier CELL (kernel/SPEC_CELL_ON.md): the kept length of a flavour vector under the turn and
;; the read, the table with the read on, and the share of a cut. Hand-written. Section numbers are that specification's.
(global $PAR i32 (i32.const 0x500))
(global $FV i32 (i32.const 0x580))
(global $ON_T0 f64 (f64.const 0x1.bb67ae8584caap-1)) ;; 0.8660254037844386 bits 0x3febb67ae8584caa
(global $ON_T2 f64 (f64.const 0.5))

;; section 1: the parameters
(func $par_delta (result f64) (f64.load (global.get $PAR)))
(func $par_keep (result f64) (f64.load (i32.add (global.get $PAR) (i32.const 8))))
(func $par_a (result f64) (f64.load (i32.add (global.get $PAR) (i32.const 16))))
(func $par_wc (result f64) (f64.load (i32.add (global.get $PAR) (i32.const 24))))
(func $par_beats (result i32) (i32.load (i32.add (global.get $PAR) (i32.const 56))))
(func $par_kind (result i32) (i32.load (i32.add (global.get $PAR) (i32.const 60))))
(func $par_order (result i32) (i32.load (i32.add (global.get $PAR) (i32.const 64))))
(func $par_band (result i32) (i32.load (i32.add (global.get $PAR) (i32.const 68))))
(func $par_check
  (if (i32.gt_u (call $par_kind) (i32.const 2)) (then (unreachable)))
  (if (i32.gt_u (call $par_order) (i32.const 1)) (then (unreachable)))
  (if (i32.gt_u (call $par_band) (i32.const 1)) (then (unreachable)))
  (if (i32.eqz (call $par_kind))
    (then
      (if (i32.or (i32.lt_s (call $par_beats) (i32.const 1)) (i32.gt_s (call $par_beats) (i32.const 65536)))
        (then (unreachable))))))

;; section 2: one axis of Phi, pw ((4 (1 - c1)) + (1 - c2))
(func $on_axis (param $q f64) (param $pw f64) (result f64)
  (local $c1 f64) (local $c2 f64)
  (call $l1_sincos (local.get $q))
  (local.set $c1)
  (drop)
  (call $l1_sincos (f64.mul (f64.const 2) (local.get $q)))
  (local.set $c2)
  (drop)
  (f64.mul (local.get $pw)
    (f64.add
      (f64.mul (f64.const 4) (f64.sub (f64.const 1) (local.get $c1)))
      (f64.sub (f64.const 1) (local.get $c2)))))

;; section 2: Phi at a momentum
(func $on_phi (export "on_phi") (param $q0 f64) (param $q1 f64) (param $q2 f64) (result f64)
  (local $p f64)
  (local.set $p (f64.const 0))
  (local.set $p (f64.add (local.get $p)
    (call $on_axis (local.get $q0) (f64.load (i32.add (global.get $PAR) (i32.const 32))))))
  (local.set $p (f64.add (local.get $p)
    (call $on_axis (local.get $q1) (f64.load (i32.add (global.get $PAR) (i32.const 40))))))
  (local.set $p (f64.add (local.get $p)
    (call $on_axis (local.get $q2) (f64.load (i32.add (global.get $PAR) (i32.const 48))))))
  (local.get $p))

;; section 3: the turn
(func $on_turn (param $f0 f64) (param $f1 f64) (param $f2 f64) (param $s f64) (param $c f64) (param $omc f64)
    (result f64 f64 f64)
  (local $d f64) (local $x0 f64) (local $x1 f64) (local $x2 f64) (local $u f64)
  (local.set $d
    (f64.add (f64.mul (global.get $ON_T0) (local.get $f0)) (f64.mul (global.get $ON_T2) (local.get $f2))))
  (local.set $x0 (f64.neg (f64.mul (global.get $ON_T2) (local.get $f1))))
  (local.set $x1
    (f64.sub (f64.mul (global.get $ON_T2) (local.get $f0)) (f64.mul (global.get $ON_T0) (local.get $f2))))
  (local.set $x2 (f64.mul (global.get $ON_T0) (local.get $f1)))
  (local.set $u (f64.mul (local.get $omc) (local.get $d)))
  (f64.add
    (f64.add (f64.mul (local.get $c) (local.get $f0)) (f64.mul (local.get $s) (local.get $x0)))
    (f64.mul (local.get $u) (global.get $ON_T0)))
  (f64.add (f64.mul (local.get $c) (local.get $f1)) (f64.mul (local.get $s) (local.get $x1)))
  (f64.add
    (f64.add (f64.mul (local.get $c) (local.get $f2)) (f64.mul (local.get $s) (local.get $x2)))
    (f64.mul (local.get $u) (global.get $ON_T2))))

;; section 3: one beat
(func $on_beat (param $f0 f64) (param $f1 f64) (param $f2 f64) (param $s f64) (param $c f64) (param $omc f64)
    (result f64 f64 f64)
  (local $g0 f64) (local $g1 f64) (local $g2 f64) (local $keep f64)
  (local.set $keep (call $par_keep))
  (if (i32.eqz (call $par_order))
    (then
      (call $on_turn (local.get $f0) (local.get $f1) (local.get $f2) (local.get $s) (local.get $c) (local.get $omc))
      (local.set $g2)
      (local.set $g1)
      (local.set $g0)
      (return
        (f64.mul (local.get $keep) (local.get $g0))
        (f64.mul (local.get $keep) (local.get $g1))
        (local.get $g2))))
  (call $on_turn
    (f64.mul (local.get $keep) (local.get $f0))
    (f64.mul (local.get $keep) (local.get $f1))
    (local.get $f2)
    (local.get $s) (local.get $c) (local.get $omc)))

;; section 4: the kept length; FV filled
(func $on_w (export "on_w") (param $q0 f64) (param $q1 f64) (param $q2 f64) (result f64)
  (local $s f64) (local $c f64) (local $omc f64) (local $f0 f64) (local $f1 f64) (local $f2 f64)
  (local $i i32) (local $n i32) (local $oma f64) (local $a f64) (local $det f64)
  (local $m00 f64) (local $m10 f64) (local $m20 f64) (local $m01 f64) (local $m11 f64) (local $m21 f64)
  (local $m02 f64) (local $m12 f64) (local $m22 f64)
  (local $a00 f64) (local $a01 f64) (local $a02 f64) (local $a10 f64) (local $a11 f64) (local $a12 f64)
  (local $a20 f64) (local $a21 f64) (local $a22 f64)
  (call $par_check)
  (if (i32.eq (call $par_kind) (i32.const 2))
    (then
      (f64.store (global.get $FV) (f64.const 0))
      (f64.store (i32.add (global.get $FV) (i32.const 8)) (f64.const 0))
      (f64.store (i32.add (global.get $FV) (i32.const 16)) (call $par_wc))
      (return (call $par_wc))))
  (call $l1_sincos
    (f64.mul (call $par_delta) (call $on_phi (local.get $q0) (local.get $q1) (local.get $q2))))
  (local.set $c)
  (local.set $s)
  (local.set $omc (f64.sub (f64.const 1) (local.get $c)))
  (if (i32.eqz (call $par_kind))
    (then
      (local.set $f0 (f64.const 0))
      (local.set $f1 (f64.const 0))
      (local.set $f2 (f64.const 1))
      (local.set $n (call $par_beats))
      (local.set $i (i32.const 0))
      (loop $lp
        (call $on_beat (local.get $f0) (local.get $f1) (local.get $f2) (local.get $s) (local.get $c) (local.get $omc))
        (local.set $f2)
        (local.set $f1)
        (local.set $f0)
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br_if $lp (i32.lt_s (local.get $i) (local.get $n)))))
    (else
      ;; column j of the beat's matrix is one beat of e_j
      (call $on_beat (f64.const 1) (f64.const 0) (f64.const 0) (local.get $s) (local.get $c) (local.get $omc))
      (local.set $m20)
      (local.set $m10)
      (local.set $m00)
      (call $on_beat (f64.const 0) (f64.const 1) (f64.const 0) (local.get $s) (local.get $c) (local.get $omc))
      (local.set $m21)
      (local.set $m11)
      (local.set $m01)
      (call $on_beat (f64.const 0) (f64.const 0) (f64.const 1) (local.get $s) (local.get $c) (local.get $omc))
      (local.set $m22)
      (local.set $m12)
      (local.set $m02)
      (local.set $a (call $par_a))
      (local.set $oma (f64.sub (f64.const 1) (local.get $a)))
      (local.set $a00 (f64.sub (f64.const 1) (f64.mul (local.get $oma) (local.get $m00))))
      (local.set $a01 (f64.neg (f64.mul (local.get $oma) (local.get $m01))))
      (local.set $a02 (f64.neg (f64.mul (local.get $oma) (local.get $m02))))
      (local.set $a10 (f64.neg (f64.mul (local.get $oma) (local.get $m10))))
      (local.set $a11 (f64.sub (f64.const 1) (f64.mul (local.get $oma) (local.get $m11))))
      (local.set $a12 (f64.neg (f64.mul (local.get $oma) (local.get $m12))))
      (local.set $a20 (f64.neg (f64.mul (local.get $oma) (local.get $m20))))
      (local.set $a21 (f64.neg (f64.mul (local.get $oma) (local.get $m21))))
      (local.set $a22 (f64.sub (f64.const 1) (f64.mul (local.get $oma) (local.get $m22))))
      (local.set $det
        (f64.add
          (f64.sub
            (f64.mul (local.get $a00)
              (f64.sub (f64.mul (local.get $a11) (local.get $a22)) (f64.mul (local.get $a12) (local.get $a21))))
            (f64.mul (local.get $a01)
              (f64.sub (f64.mul (local.get $a10) (local.get $a22)) (f64.mul (local.get $a12) (local.get $a20)))))
          (f64.mul (local.get $a02)
            (f64.sub (f64.mul (local.get $a10) (local.get $a21)) (f64.mul (local.get $a11) (local.get $a20))))))
      (local.set $f0
        (f64.div
          (f64.mul (local.get $a)
            (f64.sub (f64.mul (local.get $a01) (local.get $a12)) (f64.mul (local.get $a02) (local.get $a11))))
          (local.get $det)))
      (local.set $f1
        (f64.div
          (f64.mul (local.get $a)
            (f64.sub (f64.mul (local.get $a02) (local.get $a10)) (f64.mul (local.get $a00) (local.get $a12))))
          (local.get $det)))
      (local.set $f2
        (f64.div
          (f64.mul (local.get $a)
            (f64.sub (f64.mul (local.get $a00) (local.get $a11)) (f64.mul (local.get $a01) (local.get $a10))))
          (local.get $det)))))
  (f64.store (global.get $FV) (local.get $f0))
  (f64.store (i32.add (global.get $FV) (i32.const 8)) (local.get $f1))
  (f64.store (i32.add (global.get $FV) (i32.const 16)) (local.get $f2))
  (f64.sqrt
    (f64.add
      (f64.add (f64.mul (local.get $f0) (local.get $f0)) (f64.mul (local.get $f1) (local.get $f1)))
      (f64.mul (local.get $f2) (local.get $f2)))))

;; the kept length at qvec(axis, qa, qb, qc)
(func $on_wat (param $axis i32) (param $qa f64) (param $qb f64) (param $qc f64) (result f64)
  (if (i32.gt_u (local.get $axis) (i32.const 2)) (then (unreachable)))
  (if (i32.eqz (local.get $axis))
    (then (return (call $on_w (local.get $qa) (local.get $qb) (local.get $qc)))))
  (if (i32.eq (local.get $axis) (i32.const 1))
    (then (return (call $on_w (local.get $qb) (local.get $qa) (local.get $qc)))))
  (call $on_w (local.get $qb) (local.get $qc) (local.get $qa)))

;; section 5: the table with the read on
(func $on_fill (export "on_fill") (param $nsub i32) (param $axis i32) (param $qb f64) (param $qc f64) (param $m i32)
  (local $j i32) (local $q f64) (local $p i32) (local $w f64) (local $n0 f64) (local $n1 f64) (local $n2 f64)
  (call $pow2 (local.get $m))
  (call $par_check)
  (local.set $j (i32.const 0))
  (loop $lp
    (local.set $q
      (f64.sub
        (f64.div (f64.mul (global.get $L1_TWO_PI) (f64.convert_i32_s (local.get $j))) (f64.convert_i32_s (local.get $m)))
        (global.get $L1_PI)))
    (if (i32.eqz (call $par_band))
      (then
        (drop (call $at (local.get $nsub) (local.get $axis) (local.get $q) (local.get $qb) (local.get $qc)))
        (local.set $n0 (f64.load (i32.add (global.get $NH) (i32.const 32))))
        (local.set $n1 (f64.load (i32.add (global.get $NH) (i32.const 40))))
        (local.set $n2 (f64.load (i32.add (global.get $NH) (i32.const 48)))))
      (else
        (local.set $n0 (f64.const 0))
        (local.set $n1 (f64.const 0))
        (local.set $n2 (f64.const 1))))
    (local.set $w (call $on_wat (local.get $axis) (local.get $q) (local.get $qb) (local.get $qc)))
    (local.set $p (i32.add (global.get $NT) (i32.mul (local.get $j) (i32.const 24))))
    (f64.store (local.get $p) (f64.mul (local.get $w) (local.get $n0)))
    (f64.store (i32.add (local.get $p) (i32.const 8)) (f64.mul (local.get $w) (local.get $n1)))
    (f64.store (i32.add (local.get $p) (i32.const 16)) (f64.mul (local.get $w) (local.get $n2)))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $lp (i32.lt_s (local.get $j) (local.get $m)))))

;; section 6: the share of a cut from the table in memory
(func $on_share (export "on_share") (param $l i32) (param $m i32) (result f64)
  (local $s1 f64)
  (if (i32.or (i32.lt_s (local.get $l) (i32.const 1)) (i32.gt_s (local.get $l) (i32.const 192)))
    (then (unreachable)))
  (local.set $s1 (call $seg (local.get $l) (local.get $m)))
  (f64.sub (local.get $s1)
    (f64.mul (f64.const 0.5) (call $seg (i32.shl (local.get $l) (i32.const 1)) (local.get $m)))))

;; section 6: the share of one cut
(func $on_scut (export "on_scut") (param $nsub i32) (param $axis i32) (param $qb f64) (param $qc f64)
    (param $lfac f64) (param $lcap i32) (result f64)
  (local $l i32) (local $m i32)
  (local.set $l
    (call $len (call $gap (local.get $nsub) (local.get $axis) (local.get $qb) (local.get $qc))
      (local.get $lfac) (local.get $lcap)))
  (if (i32.or (i32.lt_s (local.get $l) (i32.const 1)) (i32.gt_s (local.get $l) (i32.const 192)))
    (then (unreachable)))
  (local.set $m (i32.const 128))
  (block $md
    (loop $ml
      (br_if $md (i32.ge_s (local.get $m) (i32.shl (local.get $l) (i32.const 5))))
      (local.set $m (i32.shl (local.get $m) (i32.const 1)))
      (br $ml)))
  (call $on_fill (local.get $nsub) (local.get $axis) (local.get $qb) (local.get $qc) (local.get $m))
  (call $on_share (local.get $l) (local.get $m)))

;; section 6: the sum over rows i0 .. i1 - 1 and columns j0 .. j1 - 1 of a g x g grid
(func (export "on_rows") (param $nsub i32) (param $axis i32) (param $g i32) (param $lfac f64) (param $lcap i32)
    (param $i0 i32) (param $i1 i32) (param $j0 i32) (param $j1 i32) (result f64)
  (local $i i32) (local $j i32) (local $s f64) (local $qb f64) (local $qc f64) (local $fg f64)
  (local.set $fg (f64.convert_i32_s (local.get $g)))
  (local.set $s (f64.const 0))
  (local.set $i (local.get $i0))
  (block $done
    (loop $il
      (br_if $done (i32.ge_s (local.get $i) (local.get $i1)))
      (local.set $qb
        (f64.div
          (f64.mul (global.get $L1_TWO_PI) (f64.add (f64.convert_i32_s (local.get $i)) (f64.const 0.5)))
          (local.get $fg)))
      (local.set $j (local.get $j0))
      (block $jd
        (loop $jl
          (br_if $jd (i32.ge_s (local.get $j) (local.get $j1)))
          (local.set $qc
            (f64.div
              (f64.mul (global.get $L1_TWO_PI) (f64.add (f64.convert_i32_s (local.get $j)) (f64.const 0.5)))
              (local.get $fg)))
          (local.set $s
            (f64.add (local.get $s)
              (call $on_scut (local.get $nsub) (local.get $axis) (local.get $qb) (local.get $qc) (local.get $lfac) (local.get $lcap))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $jl)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $il)))
  (local.get $s))

;; section 6: the sum of the kept length over rows i0 .. i1 - 1 of a g x g x g grid
(func (export "on_wsum") (param $g i32) (param $i0 i32) (param $i1 i32) (result f64)
  (local $i i32) (local $j i32) (local $k i32) (local $s f64) (local $fg f64) (local $qi f64) (local $qj f64)
  (local.set $fg (f64.convert_i32_s (local.get $g)))
  (local.set $s (f64.const 0))
  (local.set $i (local.get $i0))
  (block $done
    (loop $il
      (br_if $done (i32.ge_s (local.get $i) (local.get $i1)))
      (local.set $qi
        (f64.div
          (f64.mul (global.get $L1_TWO_PI) (f64.add (f64.convert_i32_s (local.get $i)) (f64.const 0.5)))
          (local.get $fg)))
      (local.set $j (i32.const 0))
      (block $jd
        (loop $jl
          (br_if $jd (i32.ge_s (local.get $j) (local.get $g)))
          (local.set $qj
            (f64.div
              (f64.mul (global.get $L1_TWO_PI) (f64.add (f64.convert_i32_s (local.get $j)) (f64.const 0.5)))
              (local.get $fg)))
          (local.set $k (i32.const 0))
          (block $kd
            (loop $kl
              (br_if $kd (i32.ge_s (local.get $k) (local.get $g)))
              (local.set $s
                (f64.add (local.get $s)
                  (call $on_w (local.get $qi) (local.get $qj)
                    (f64.div
                      (f64.mul (global.get $L1_TWO_PI) (f64.add (f64.convert_i32_s (local.get $k)) (f64.const 0.5)))
                      (local.get $fg)))))
              (local.set $k (i32.add (local.get $k) (i32.const 1)))
              (br $kl)))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $jl)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $il)))
  (local.get $s))
