;; The CELL tier (kernel/SPEC_CELL.md): the entropy of a cut of a walk's filled band. Hand-written.
;; A kernel of its own: 0 imports, core f64, i32 and i64 only. Section numbers are the specification's.
(memory (export "mem") 306)

;; section 1: the constants of the sine and cosine, the bits of kernel/SPEC_L1.md section 7
(global $L1_INVPIO2 f64 (f64.const 0x1.45f306dc9c883p-1)) ;; 6.36619772367581382433e-01 bits 0x3fe45f306dc9c883
(global $L1_PIO2_1 f64 (f64.const 0x1.921fb54400000p0)) ;; 1.57079632673412561417e+00 bits 0x3ff921fb54400000
(global $L1_PIO2_1T f64 (f64.const 0x1.0b4611a626331p-34)) ;; 6.07710050650619224932e-11 bits 0x3dd0b4611a626331
(global $L1_S1 f64 (f64.const -0x1.5555555555549p-3)) ;; -1.66666666666666324348e-01 bits 0xbfc5555555555549
(global $L1_S2 f64 (f64.const 0x1.111111110f8a6p-7)) ;; 8.33333333332248946124e-03 bits 0x3f8111111110f8a6
(global $L1_S3 f64 (f64.const -0x1.a01a019c161d5p-13)) ;; -1.98412698298579493134e-04 bits 0xbf2a01a019c161d5
(global $L1_S4 f64 (f64.const 0x1.71de357b1fe7dp-19)) ;; 2.75573137070700676789e-06 bits 0x3ec71de357b1fe7d
(global $L1_S5 f64 (f64.const -0x1.ae5e68a2b9cebp-26)) ;; -2.50507602534068634195e-08 bits 0xbe5ae5e68a2b9ceb
(global $L1_S6 f64 (f64.const 0x1.5d93a5acfd57cp-33)) ;; 1.58969099521155010221e-10 bits 0x3de5d93a5acfd57c
(global $L1_C1 f64 (f64.const 0x1.555555555554cp-5)) ;; 4.16666666666666019037e-02 bits 0x3fa555555555554c
(global $L1_C2 f64 (f64.const -0x1.6c16c16c15177p-10)) ;; -1.38888888888741095749e-03 bits 0xbf56c16c16c15177
(global $L1_C3 f64 (f64.const 0x1.a01a019cb1590p-16)) ;; 2.48015872894767294178e-05 bits 0x3efa01a019cb1590
(global $L1_C4 f64 (f64.const -0x1.27e4f809c52adp-22)) ;; -2.75573143513906633035e-07 bits 0xbe927e4f809c52ad
(global $L1_C5 f64 (f64.const 0x1.1ee9ebdb4b1c4p-29)) ;; 2.08757232129817482790e-09 bits 0x3e21ee9ebdb4b1c4
(global $L1_C6 f64 (f64.const -0x1.8fae9be8838d4p-37)) ;; -1.13596475577881948265e-11 bits 0xbda8fae9be8838d4
(global $L1_PI f64 (f64.const 0x1.921fb54442d18p1)) ;; 3.141592653589793 bits 0x400921fb54442d18
(global $L1_TWO_PI f64 (f64.const 0x1.921fb54442d18p2)) ;; 6.283185307179586 bits 0x401921fb54442d18
(global $LN2 f64 (f64.const 0x1.62e42fefa39efp-1))   ;; 0.6931471805599453
(global $SQRT2 f64 (f64.const 0x1.6a09e667f3bcdp0))  ;; 1.4142135623730951
(global $EPS f64 (f64.const 0x1p-52))
(global $TINY f64 (f64.const 1e-300))
(global $PROG i32 (i32.const 0x100))
(global $NH i32 (i32.const 0x400))
(global $TAB i32 (i32.const 0x10000))
(global $NT i32 (i32.const 0x30000))
(global $T i32 (i32.const 0x60000))
(global $D i32 (i32.const 0x70000))
(global $E i32 (i32.const 0x74000))
(global $A i32 (i32.const 0x100000))

;; section 2: l1_sincos of kernel/SPEC_L1.md section 1, copied whole from src/b0_loop1.wat
(func $l1_sincos (param $x f64) (result f64 f64)
  (local $n f64) (local $r f64) (local $w f64) (local $y0 f64) (local $y1 f64)
  (local $z f64) (local $v f64) (local $q f64) (local $ks f64) (local $kc f64)
  (local $ww f64) (local $hz f64) (local $w1 f64) (local $m i32)
  (if (i32.eqz (f64.lt (f64.abs (local.get $x)) (f64.const 64.0))) (then (unreachable)))
  (local.set $n (f64.nearest (f64.mul (local.get $x) (global.get $L1_INVPIO2))))
  (local.set $r (f64.sub (local.get $x) (f64.mul (local.get $n) (global.get $L1_PIO2_1))))
  (local.set $w (f64.mul (local.get $n) (global.get $L1_PIO2_1T)))
  (local.set $y0 (f64.sub (local.get $r) (local.get $w)))
  (local.set $y1 (f64.sub (f64.sub (local.get $r) (local.get $y0)) (local.get $w)))
  (local.set $z (f64.mul (local.get $y0) (local.get $y0)))
  ;; ks: v = z y0; q = S2 + z (S3 + z (S4 + z (S5 + z S6)))
  (local.set $v (f64.mul (local.get $z) (local.get $y0)))
  (local.set $q
    (f64.add (global.get $L1_S2)
      (f64.mul (local.get $z)
        (f64.add (global.get $L1_S3)
          (f64.mul (local.get $z)
            (f64.add (global.get $L1_S4)
              (f64.mul (local.get $z)
                (f64.add (global.get $L1_S5) (f64.mul (local.get $z) (global.get $L1_S6))))))))))
  ;; ks = y0 - ((z (0.5 y1 - v q) - y1) - v S1)
  (local.set $ks
    (f64.sub (local.get $y0)
      (f64.sub
        (f64.sub
          (f64.mul (local.get $z)
            (f64.sub (f64.mul (f64.const 0.5) (local.get $y1)) (f64.mul (local.get $v) (local.get $q))))
          (local.get $y1))
        (f64.mul (local.get $v) (global.get $L1_S1)))))
  ;; kc: ww = z z; q = z (C1 + z (C2 + z C3)) + (ww ww) (C4 + z (C5 + z C6))
  (local.set $ww (f64.mul (local.get $z) (local.get $z)))
  (local.set $q
    (f64.add
      (f64.mul (local.get $z)
        (f64.add (global.get $L1_C1)
          (f64.mul (local.get $z)
            (f64.add (global.get $L1_C2) (f64.mul (local.get $z) (global.get $L1_C3))))))
      (f64.mul (f64.mul (local.get $ww) (local.get $ww))
        (f64.add (global.get $L1_C4)
          (f64.mul (local.get $z)
            (f64.add (global.get $L1_C5) (f64.mul (local.get $z) (global.get $L1_C6))))))))
  (local.set $hz (f64.mul (f64.const 0.5) (local.get $z)))
  (local.set $w1 (f64.sub (f64.const 1.0) (local.get $hz)))
  ;; kc = w1 + (((1 - w1) - hz) + (z q - y0 y1))
  (local.set $kc
    (f64.add (local.get $w1)
      (f64.add
        (f64.sub (f64.sub (f64.const 1.0) (local.get $w1)) (local.get $hz))
        (f64.sub (f64.mul (local.get $z) (local.get $q)) (f64.mul (local.get $y0) (local.get $y1))))))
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

(func (export "cell_sin") (param $x f64) (result f64)
  (call $l1_sincos (local.get $x))
  (drop))

(func (export "cell_cos") (param $x f64) (result f64)
  (local $s f64)
  (call $l1_sincos (local.get $x))
  (local.set $s)
  (drop)
  (local.get $s))

;; section 3: the logarithm of a normal positive number
(func $ln (export "cell_ln") (param $x f64) (result f64)
  (local $b i64) (local $e i64) (local $m f64) (local $s f64) (local $z f64) (local $p f64) (local $j i32)
  (if (i32.eqz (i32.and (f64.ge (local.get $x) (f64.const 0x1p-1022)) (f64.lt (local.get $x) (f64.const inf))))
    (then (unreachable)))
  (local.set $b (i64.reinterpret_f64 (local.get $x)))
  (local.set $e (i64.sub (i64.and (i64.shr_u (local.get $b) (i64.const 52)) (i64.const 0x7ff)) (i64.const 1023)))
  (local.set $m (f64.reinterpret_i64
    (i64.or (i64.and (local.get $b) (i64.const 0x000fffffffffffff)) (i64.const 0x3ff0000000000000))))
  (if (f64.gt (local.get $m) (global.get $SQRT2))
    (then
      (local.set $m (f64.mul (f64.const 0.5) (local.get $m)))
      (local.set $e (i64.add (local.get $e) (i64.const 1)))))
  (local.set $s (f64.div (f64.sub (local.get $m) (f64.const 1)) (f64.add (local.get $m) (f64.const 1))))
  (local.set $z (f64.mul (local.get $s) (local.get $s)))
  (local.set $p (f64.div (f64.const 1) (f64.const 23)))
  (local.set $j (i32.const 10))
  (loop $lp
    (local.set $p
      (f64.add
        (f64.div (f64.const 1)
          (f64.convert_i32_s (i32.add (i32.mul (i32.const 2) (local.get $j)) (i32.const 1))))
        (f64.mul (local.get $z) (local.get $p))))
    (local.set $j (i32.sub (local.get $j) (i32.const 1)))
    (br_if $lp (i32.ge_s (local.get $j) (i32.const 0))))
  (f64.add
    (f64.mul (f64.convert_i64_s (local.get $e)) (global.get $LN2))
    (f64.mul (f64.mul (f64.const 2) (local.get $s)) (local.get $p))))

;; section 4: the walk's quaternion for the program in PROG at a momentum; NH filled; the size returned
(func $walk (export "cell_size") (param $nsub i32) (param $q0 f64) (param $q1 f64) (param $q2 f64) (result f64)
  (local $i i32) (local $ax i32) (local $w f64) (local $qa f64) (local $s f64) (local $c f64)
  (local $a0 f64) (local $a1 f64) (local $a2 f64)
  (local $w2 f64) (local $b0 f64) (local $b1 f64) (local $b2 f64)
  (local $dot f64) (local $c0 f64) (local $c1 f64) (local $c2 f64) (local $nw f64) (local $sz f64)
  (if (i32.or (i32.lt_s (local.get $nsub) (i32.const 1)) (i32.gt_s (local.get $nsub) (i32.const 32)))
    (then (unreachable)))
  (local.set $w2 (f64.const 1))
  (local.set $b0 (f64.const 0)) (local.set $b1 (f64.const 0)) (local.set $b2 (f64.const 0))
  (local.set $i (i32.const 0))
  (loop $sub
    (local.set $ax (i32.load (i32.add (global.get $PROG) (i32.shl (local.get $i) (i32.const 4)))))
    (local.set $w (f64.load (i32.add (i32.add (global.get $PROG) (i32.shl (local.get $i) (i32.const 4))) (i32.const 8))))
    (if (i32.gt_u (local.get $ax) (i32.const 2)) (then (unreachable)))
    (local.set $qa (local.get $q0))
    (if (i32.eq (local.get $ax) (i32.const 1)) (then (local.set $qa (local.get $q1))))
    (if (i32.eq (local.get $ax) (i32.const 2)) (then (local.set $qa (local.get $q2))))
    (call $l1_sincos (f64.mul (local.get $w) (local.get $qa)))
    (local.set $c)
    (local.set $s)
    (local.set $a0 (f64.const 0)) (local.set $a1 (f64.const 0)) (local.set $a2 (f64.const 0))
    (if (i32.eqz (local.get $ax)) (then (local.set $a0 (local.get $s))))
    (if (i32.eq (local.get $ax) (i32.const 1)) (then (local.set $a1 (local.get $s))))
    (if (i32.eq (local.get $ax) (i32.const 2)) (then (local.set $a2 (local.get $s))))
    ;; qmul((c, a), (w2, b))
    (local.set $dot
      (f64.add
        (f64.add (f64.mul (local.get $a0) (local.get $b0)) (f64.mul (local.get $a1) (local.get $b1)))
        (f64.mul (local.get $a2) (local.get $b2))))
    (local.set $c0 (f64.sub (f64.mul (local.get $a1) (local.get $b2)) (f64.mul (local.get $a2) (local.get $b1))))
    (local.set $c1 (f64.sub (f64.mul (local.get $a2) (local.get $b0)) (f64.mul (local.get $a0) (local.get $b2))))
    (local.set $c2 (f64.sub (f64.mul (local.get $a0) (local.get $b1)) (f64.mul (local.get $a1) (local.get $b0))))
    (local.set $nw (f64.sub (f64.mul (local.get $c) (local.get $w2)) (local.get $dot)))
    (local.set $c0
      (f64.add (f64.add (f64.mul (local.get $c) (local.get $b0)) (f64.mul (local.get $w2) (local.get $a0))) (local.get $c0)))
    (local.set $c1
      (f64.add (f64.add (f64.mul (local.get $c) (local.get $b1)) (f64.mul (local.get $w2) (local.get $a1))) (local.get $c1)))
    (local.set $c2
      (f64.add (f64.add (f64.mul (local.get $c) (local.get $b2)) (f64.mul (local.get $w2) (local.get $a2))) (local.get $c2)))
    (local.set $w2 (local.get $nw))
    (local.set $b0 (local.get $c0)) (local.set $b1 (local.get $c1)) (local.set $b2 (local.get $c2))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $sub (i32.lt_s (local.get $i) (local.get $nsub))))
  (f64.store (global.get $NH) (local.get $w2))
  (f64.store (i32.add (global.get $NH) (i32.const 8)) (local.get $b0))
  (f64.store (i32.add (global.get $NH) (i32.const 16)) (local.get $b1))
  (f64.store (i32.add (global.get $NH) (i32.const 24)) (local.get $b2))
  (local.set $sz
    (f64.sqrt
      (f64.add
        (f64.add (f64.mul (local.get $b0) (local.get $b0)) (f64.mul (local.get $b1) (local.get $b1)))
        (f64.mul (local.get $b2) (local.get $b2)))))
  (if (f64.lt (local.get $sz) (global.get $TINY))
    (then
      (f64.store (i32.add (global.get $NH) (i32.const 32)) (f64.const 0))
      (f64.store (i32.add (global.get $NH) (i32.const 40)) (f64.const 0))
      (f64.store (i32.add (global.get $NH) (i32.const 48)) (f64.const 1))
      (local.set $sz (f64.const 0)))
    (else
      (f64.store (i32.add (global.get $NH) (i32.const 32)) (f64.div (local.get $b0) (local.get $sz)))
      (f64.store (i32.add (global.get $NH) (i32.const 40)) (f64.div (local.get $b1) (local.get $sz)))
      (f64.store (i32.add (global.get $NH) (i32.const 48)) (f64.div (local.get $b2) (local.get $sz)))))
  (f64.store (i32.add (global.get $NH) (i32.const 56)) (local.get $sz))
  (local.get $sz))

;; section 5: the size at qvec(axis, qa, qb, qc); NH filled
(func $at (param $nsub i32) (param $axis i32) (param $qa f64) (param $qb f64) (param $qc f64) (result f64)
  (if (i32.gt_u (local.get $axis) (i32.const 2)) (then (unreachable)))
  (if (i32.eqz (local.get $axis))
    (then (return (call $walk (local.get $nsub) (local.get $qa) (local.get $qb) (local.get $qc)))))
  (if (i32.eq (local.get $axis) (i32.const 1))
    (then (return (call $walk (local.get $nsub) (local.get $qb) (local.get $qa) (local.get $qc)))))
  (call $walk (local.get $nsub) (local.get $qb) (local.get $qc) (local.get $qa)))

(func $pow2 (param $m i32)
  (if (i32.or
        (i32.or (i32.lt_s (local.get $m) (i32.const 1)) (i32.gt_s (local.get $m) (i32.const 8192)))
        (i32.ne (i32.and (local.get $m) (i32.sub (local.get $m) (i32.const 1))) (i32.const 0)))
    (then (unreachable))))

;; section 5: the table NT
(func $fill (export "cell_fill") (param $nsub i32) (param $axis i32) (param $qb f64) (param $qc f64) (param $m i32)
  (local $j i32) (local $q f64) (local $p i32)
  (call $pow2 (local.get $m))
  (local.set $j (i32.const 0))
  (loop $lp
    (local.set $q
      (f64.sub
        (f64.div (f64.mul (global.get $L1_TWO_PI) (f64.convert_i32_s (local.get $j))) (f64.convert_i32_s (local.get $m)))
        (global.get $L1_PI)))
    (drop (call $at (local.get $nsub) (local.get $axis) (local.get $q) (local.get $qb) (local.get $qc)))
    (local.set $p (i32.add (global.get $NT) (i32.mul (local.get $j) (i32.const 24))))
    (f64.store (local.get $p) (f64.load (i32.add (global.get $NH) (i32.const 32))))
    (f64.store (i32.add (local.get $p) (i32.const 8)) (f64.load (i32.add (global.get $NH) (i32.const 40))))
    (f64.store (i32.add (local.get $p) (i32.const 16)) (f64.load (i32.add (global.get $NH) (i32.const 48))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $lp (i32.lt_s (local.get $j) (local.get $m)))))

(func $pyth (param $a f64) (param $b f64) (result f64)
  (f64.sqrt (f64.add (f64.mul (local.get $a) (local.get $a)) (f64.mul (local.get $b) (local.get $b)))))

(func $dg (param $i i32) (result f64) (f64.load (i32.add (global.get $D) (i32.shl (local.get $i) (i32.const 3)))))
(func $ds (param $i i32) (param $v f64) (f64.store (i32.add (global.get $D) (i32.shl (local.get $i) (i32.const 3))) (local.get $v)))
(func $eg (param $i i32) (result f64) (f64.load (i32.add (global.get $E) (i32.shl (local.get $i) (i32.const 3)))))
(func $es (param $i i32) (param $v f64) (f64.store (i32.add (global.get $E) (i32.shl (local.get $i) (i32.const 3))) (local.get $v)))

;; section 6: the eigenvalues of the n x n matrix at A, into D, ascending
(func $eig (param $n i32)
  (local $i i32) (local $l i32) (local $j i32) (local $k i32) (local $m i32) (local $iter i32) (local $under i32)
  (local $rowi i32) (local $rowj i32) (local $pa i32) (local $pb i32) (local $pe i32) (local $stride i32)
  (local $h f64) (local $scale f64) (local $f f64) (local $g f64) (local $hh f64) (local $t f64)
  (local $r f64) (local $s f64) (local $c f64) (local $p f64) (local $b f64) (local $dd f64) (local $x f64)
  (local.set $stride (i32.shl (local.get $n) (i32.const 3)))
  ;; Householder reduction, i = n - 1 down to 1
  (local.set $i (i32.sub (local.get $n) (i32.const 1)))
  (block $hdone
    (loop $hi
      (br_if $hdone (i32.lt_s (local.get $i) (i32.const 1)))
      (local.set $l (i32.sub (local.get $i) (i32.const 1)))
      (local.set $h (f64.const 0))
      (local.set $rowi (i32.add (global.get $A) (i32.mul (local.get $i) (local.get $stride))))
      (if (i32.gt_s (local.get $l) (i32.const 0))
        (then
          (local.set $scale (f64.const 0))
          (local.set $k (i32.const 0))
          (loop $sc
            (local.set $scale
              (f64.add (local.get $scale)
                (f64.abs (f64.load (i32.add (local.get $rowi) (i32.shl (local.get $k) (i32.const 3)))))))
            (local.set $k (i32.add (local.get $k) (i32.const 1)))
            (br_if $sc (i32.le_s (local.get $k) (local.get $l))))
          (if (f64.eq (local.get $scale) (f64.const 0))
            (then
              (call $es (local.get $i) (f64.load (i32.add (local.get $rowi) (i32.shl (local.get $l) (i32.const 3))))))
            (else
              (local.set $k (i32.const 0))
              (loop $nm
                (local.set $pa (i32.add (local.get $rowi) (i32.shl (local.get $k) (i32.const 3))))
                (local.set $t (f64.div (f64.load (local.get $pa)) (local.get $scale)))
                (f64.store (local.get $pa) (local.get $t))
                (local.set $h (f64.add (local.get $h) (f64.mul (local.get $t) (local.get $t))))
                (local.set $k (i32.add (local.get $k) (i32.const 1)))
                (br_if $nm (i32.le_s (local.get $k) (local.get $l))))
              (local.set $pa (i32.add (local.get $rowi) (i32.shl (local.get $l) (i32.const 3))))
              (local.set $f (f64.load (local.get $pa)))
              (if (f64.ge (local.get $f) (f64.const 0))
                (then (local.set $g (f64.neg (f64.sqrt (local.get $h)))))
                (else (local.set $g (f64.sqrt (local.get $h)))))
              (call $es (local.get $i) (f64.mul (local.get $scale) (local.get $g)))
              (local.set $h (f64.sub (local.get $h) (f64.mul (local.get $f) (local.get $g))))
              (f64.store (local.get $pa) (f64.sub (local.get $f) (local.get $g)))
              (local.set $f (f64.const 0))
              (local.set $j (i32.const 0))
              (loop $jl
                (local.set $g (f64.const 0))
                (local.set $rowj (i32.add (global.get $A) (i32.mul (local.get $j) (local.get $stride))))
                ;; k = 0 .. j: g += a[j][k] a[i][k]
                (local.set $pa (local.get $rowj))
                (local.set $pb (local.get $rowi))
                (local.set $pe (i32.add (local.get $rowj) (i32.shl (local.get $j) (i32.const 3))))
                (loop $k1
                  (local.set $g (f64.add (local.get $g) (f64.mul (f64.load (local.get $pa)) (f64.load (local.get $pb)))))
                  (local.set $pa (i32.add (local.get $pa) (i32.const 8)))
                  (local.set $pb (i32.add (local.get $pb) (i32.const 8)))
                  (br_if $k1 (i32.le_u (local.get $pa) (local.get $pe))))
                ;; k = j + 1 .. l: g += a[k][j] a[i][k]
                (local.set $k (i32.add (local.get $j) (i32.const 1)))
                (if (i32.le_s (local.get $k) (local.get $l))
                  (then
                    (local.set $pa
                      (i32.add (i32.add (global.get $A) (i32.mul (local.get $k) (local.get $stride)))
                        (i32.shl (local.get $j) (i32.const 3))))
                    (loop $k2
                      (local.set $g (f64.add (local.get $g) (f64.mul (f64.load (local.get $pa)) (f64.load (local.get $pb)))))
                      (local.set $pa (i32.add (local.get $pa) (local.get $stride)))
                      (local.set $pb (i32.add (local.get $pb) (i32.const 8)))
                      (local.set $k (i32.add (local.get $k) (i32.const 1)))
                      (br_if $k2 (i32.le_s (local.get $k) (local.get $l))))))
                (local.set $t (f64.div (local.get $g) (local.get $h)))
                (call $es (local.get $j) (local.get $t))
                (local.set $f
                  (f64.add (local.get $f)
                    (f64.mul (local.get $t) (f64.load (i32.add (local.get $rowi) (i32.shl (local.get $j) (i32.const 3)))))))
                (local.set $j (i32.add (local.get $j) (i32.const 1)))
                (br_if $jl (i32.le_s (local.get $j) (local.get $l))))
              (local.set $hh (f64.div (local.get $f) (f64.add (local.get $h) (local.get $h))))
              (local.set $j (i32.const 0))
              (loop $j2
                (local.set $f (f64.load (i32.add (local.get $rowi) (i32.shl (local.get $j) (i32.const 3)))))
                (local.set $g (f64.sub (call $eg (local.get $j)) (f64.mul (local.get $hh) (local.get $f))))
                (call $es (local.get $j) (local.get $g))
                ;; k = 0 .. j: a[j][k] -= f e[k] + g a[i][k]
                (local.set $pa (i32.add (global.get $A) (i32.mul (local.get $j) (local.get $stride))))
                (local.set $pb (local.get $rowi))
                (local.set $pe (global.get $E))
                (local.set $k (i32.const 0))
                (loop $k3
                  (f64.store (local.get $pa)
                    (f64.sub (f64.load (local.get $pa))
                      (f64.add
                        (f64.mul (local.get $f) (f64.load (local.get $pe)))
                        (f64.mul (local.get $g) (f64.load (local.get $pb))))))
                  (local.set $pa (i32.add (local.get $pa) (i32.const 8)))
                  (local.set $pb (i32.add (local.get $pb) (i32.const 8)))
                  (local.set $pe (i32.add (local.get $pe) (i32.const 8)))
                  (local.set $k (i32.add (local.get $k) (i32.const 1)))
                  (br_if $k3 (i32.le_s (local.get $k) (local.get $j))))
                (local.set $j (i32.add (local.get $j) (i32.const 1)))
                (br_if $j2 (i32.le_s (local.get $j) (local.get $l)))))))
        (else
          (call $es (local.get $i) (f64.load (i32.add (local.get $rowi) (i32.shl (local.get $l) (i32.const 3)))))))
      (local.set $i (i32.sub (local.get $i) (i32.const 1)))
      (br $hi)))
  (call $es (i32.const 0) (f64.const 0))
  (local.set $i (i32.const 0))
  (loop $dl
    (call $ds (local.get $i)
      (f64.load (i32.add (i32.add (global.get $A) (i32.mul (local.get $i) (local.get $stride))) (i32.shl (local.get $i) (i32.const 3)))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $dl (i32.lt_s (local.get $i) (local.get $n))))
  (local.set $i (i32.const 1))
  (block $shd
    (loop $sh
      (br_if $shd (i32.ge_s (local.get $i) (local.get $n)))
      (call $es (i32.sub (local.get $i) (i32.const 1)) (call $eg (local.get $i)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $sh)))
  (call $es (i32.sub (local.get $n) (i32.const 1)) (f64.const 0))
  ;; implicit QL
  (local.set $l (i32.const 0))
  (loop $ll
    (local.set $iter (i32.const 0))
    (block $ldone
      (loop $again
        (local.set $m (local.get $l))
        (block $mfound
          (loop $ms
            (br_if $mfound (i32.ge_s (i32.add (local.get $m) (i32.const 1)) (local.get $n)))
            (local.set $dd
              (f64.add (f64.abs (call $dg (local.get $m))) (f64.abs (call $dg (i32.add (local.get $m) (i32.const 1))))))
            (br_if $mfound (f64.le (f64.abs (call $eg (local.get $m))) (f64.mul (global.get $EPS) (local.get $dd))))
            (local.set $m (i32.add (local.get $m) (i32.const 1)))
            (br $ms)))
        (br_if $ldone (i32.eq (local.get $m) (local.get $l)))
        (local.set $iter (i32.add (local.get $iter) (i32.const 1)))
        (br_if $ldone (i32.gt_s (local.get $iter) (i32.const 200)))
        (local.set $g
          (f64.div
            (f64.sub (call $dg (i32.add (local.get $l) (i32.const 1))) (call $dg (local.get $l)))
            (f64.mul (f64.const 2) (call $eg (local.get $l)))))
        (local.set $r (call $pyth (local.get $g) (f64.const 1)))
        (if (f64.ge (local.get $g) (f64.const 0))
          (then (local.set $t (f64.abs (local.get $r))))
          (else (local.set $t (f64.neg (f64.abs (local.get $r))))))
        (local.set $g
          (f64.add
            (f64.sub (call $dg (local.get $m)) (call $dg (local.get $l)))
            (f64.div (call $eg (local.get $l)) (f64.add (local.get $g) (local.get $t)))))
        (local.set $s (f64.const 1)) (local.set $c (f64.const 1)) (local.set $p (f64.const 0))
        (local.set $i (local.get $m))
        (local.set $under (i32.const 0))
        (block $idone
          (loop $il
            (br_if $idone (i32.le_s (local.get $i) (local.get $l)))
            (local.set $i (i32.sub (local.get $i) (i32.const 1)))
            (local.set $f (f64.mul (local.get $s) (call $eg (local.get $i))))
            (local.set $b (f64.mul (local.get $c) (call $eg (local.get $i))))
            (local.set $r (call $pyth (local.get $f) (local.get $g)))
            (call $es (i32.add (local.get $i) (i32.const 1)) (local.get $r))
            (if (f64.eq (local.get $r) (f64.const 0))
              (then
                (call $ds (i32.add (local.get $i) (i32.const 1))
                  (f64.sub (call $dg (i32.add (local.get $i) (i32.const 1))) (local.get $p)))
                (call $es (local.get $m) (f64.const 0))
                (local.set $under (i32.const 1))
                (br $idone)))
            (local.set $s (f64.div (local.get $f) (local.get $r)))
            (local.set $c (f64.div (local.get $g) (local.get $r)))
            (local.set $g (f64.sub (call $dg (i32.add (local.get $i) (i32.const 1))) (local.get $p)))
            (local.set $r
              (f64.add
                (f64.mul (f64.sub (call $dg (local.get $i)) (local.get $g)) (local.get $s))
                (f64.mul (f64.mul (f64.const 2) (local.get $c)) (local.get $b))))
            (local.set $p (f64.mul (local.get $s) (local.get $r)))
            (call $ds (i32.add (local.get $i) (i32.const 1)) (f64.add (local.get $g) (local.get $p)))
            (local.set $g (f64.sub (f64.mul (local.get $c) (local.get $r)) (local.get $b)))
            (br $il)))
        (br_if $again (local.get $under))
        (call $ds (local.get $l) (f64.sub (call $dg (local.get $l)) (local.get $p)))
        (call $es (local.get $l) (local.get $g))
        (call $es (local.get $m) (f64.const 0))
        (br $again)))
    (local.set $l (i32.add (local.get $l) (i32.const 1)))
    (br_if $ll (i32.lt_s (local.get $l) (local.get $n))))
  ;; insertion sort, ascending
  (local.set $i (i32.const 1))
  (block $sdone
    (loop $so
      (br_if $sdone (i32.ge_s (local.get $i) (local.get $n)))
      (local.set $x (call $dg (local.get $i)))
      (local.set $j (local.get $i))
      (block $ins
        (loop $sj
          (br_if $ins (i32.le_s (local.get $j) (i32.const 0)))
          (br_if $ins (i32.eqz (f64.gt (call $dg (i32.sub (local.get $j) (i32.const 1))) (local.get $x))))
          (call $ds (local.get $j) (call $dg (i32.sub (local.get $j) (i32.const 1))))
          (local.set $j (i32.sub (local.get $j) (i32.const 1)))
          (br $sj)))
      (call $ds (local.get $j) (local.get $x))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $so))))

;; section 5: the projector's entry idx of the vector at address p: (re, im)
(func $proj (param $p i32) (param $idx i32) (result f64 f64)
  (if (i32.eqz (local.get $idx))
    (then (return
      (f64.div (f64.sub (f64.const 1) (f64.load (i32.add (local.get $p) (i32.const 16)))) (f64.const 2))
      (f64.const 0))))
  (if (i32.eq (local.get $idx) (i32.const 1))
    (then (return
      (f64.div (f64.neg (f64.load (local.get $p))) (f64.const 2))
      (f64.div (f64.load (i32.add (local.get $p) (i32.const 8))) (f64.const 2)))))
  (if (i32.eq (local.get $idx) (i32.const 2))
    (then (return
      (f64.div (f64.neg (f64.load (local.get $p))) (f64.const 2))
      (f64.div (f64.neg (f64.load (i32.add (local.get $p) (i32.const 8)))) (f64.const 2)))))
  (f64.div (f64.add (f64.const 1) (f64.load (i32.add (local.get $p) (i32.const 16)))) (f64.const 2))
  (f64.const 0))

;; sections 5 to 7: the entropy of a block of L sites from NT on M points
(func $seg (export "cell_seg") (param $l i32) (param $m i32) (result f64)
  (local $j i32) (local $dx i32) (local $ab i32) (local $pidx i32) (local $pt i32) (local $mask i32)
  (local $x i32) (local $y i32) (local $aa i32) (local $bb i32) (local $n i32) (local $mm i32) (local $stride i32)
  (local $ii i32) (local $jj i32) (local $k i32)
  (local $sr f64) (local $si f64) (local $c f64) (local $s f64) (local $pr f64) (local $pi f64) (local $g f64)
  (local $cr f64) (local $ci f64) (local $v f64) (local $sseg f64) (local $fm f64)
  (call $pow2 (local.get $m))
  (if (i32.or (i32.lt_s (local.get $l) (i32.const 1)) (i32.gt_s (local.get $l) (i32.const 384))) (then (unreachable)))
  (local.set $mask (i32.sub (local.get $m) (i32.const 1)))
  (local.set $fm (f64.convert_i32_s (local.get $m)))
  ;; TAB[j] = (cos, sin)((TWO_PI j) / M)
  (local.set $j (i32.const 0))
  (loop $tb
    (call $l1_sincos (f64.div (f64.mul (global.get $L1_TWO_PI) (f64.convert_i32_s (local.get $j))) (local.get $fm)))
    (local.set $c)
    (local.set $s)
    (local.set $pt (i32.add (global.get $TAB) (i32.shl (local.get $j) (i32.const 4))))
    (f64.store (local.get $pt) (local.get $c))
    (f64.store (i32.add (local.get $pt) (i32.const 8)) (local.get $s))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $tb (i32.lt_s (local.get $j) (local.get $m))))
  ;; T[dx][ab]
  (local.set $dx (i32.const 0))
  (loop $dxl
    (local.set $ab (i32.const 0))
    (loop $abl
      (local.set $pidx
        (i32.add (i32.shl (i32.and (local.get $ab) (i32.const 1)) (i32.const 1)) (i32.shr_u (local.get $ab) (i32.const 1))))
      (local.set $sr (f64.const 0)) (local.set $si (f64.const 0))
      (local.set $j (i32.const 0))
      (loop $jl
        (local.set $pt
          (i32.add (global.get $TAB)
            (i32.shl (i32.and (i32.mul (local.get $j) (local.get $dx)) (local.get $mask)) (i32.const 4))))
        (local.set $c (f64.load (local.get $pt)))
        (local.set $s (f64.load (i32.add (local.get $pt) (i32.const 8))))
        (call $proj (i32.add (global.get $NT) (i32.mul (local.get $j) (i32.const 24))) (local.get $pidx))
        (local.set $pi)
        (local.set $pr)
        (local.set $sr
          (f64.add (local.get $sr)
            (f64.add (f64.mul (local.get $c) (local.get $pr)) (f64.mul (local.get $s) (local.get $pi)))))
        (local.set $si
          (f64.add (local.get $si)
            (f64.sub (f64.mul (local.get $c) (local.get $pi)) (f64.mul (local.get $s) (local.get $pr)))))
        (local.set $j (i32.add (local.get $j) (i32.const 1)))
        (br_if $jl (i32.lt_s (local.get $j) (local.get $m))))
      (local.set $g (f64.const 1))
      (if (i32.and (local.get $dx) (i32.const 1)) (then (local.set $g (f64.const -1))))
      (local.set $pt
        (i32.add (global.get $T) (i32.shl (i32.add (i32.shl (local.get $dx) (i32.const 2)) (local.get $ab)) (i32.const 4))))
      (f64.store (local.get $pt) (f64.div (f64.mul (local.get $g) (local.get $sr)) (local.get $fm)))
      (f64.store (i32.add (local.get $pt) (i32.const 8)) (f64.div (f64.mul (local.get $g) (local.get $si)) (local.get $fm)))
      (local.set $ab (i32.add (local.get $ab) (i32.const 1)))
      (br_if $abl (i32.lt_s (local.get $ab) (i32.const 4))))
    (local.set $dx (i32.add (local.get $dx) (i32.const 1)))
    (br_if $dxl (i32.lt_s (local.get $dx) (local.get $l))))
  ;; the matrix
  (local.set $n (i32.shl (local.get $l) (i32.const 1)))
  (local.set $mm (i32.shl (local.get $l) (i32.const 2)))
  (local.set $stride (i32.shl (local.get $mm) (i32.const 3)))
  (local.set $x (i32.const 0))
  (loop $xl
    (local.set $y (i32.const 0))
    (loop $yl
      (local.set $aa (i32.const 0))
      (loop $al
        (local.set $bb (i32.const 0))
        (loop $bl
          (if (i32.ge_s (local.get $x) (local.get $y))
            (then
              (local.set $pt
                (i32.add (global.get $T)
                  (i32.shl
                    (i32.add (i32.shl (i32.sub (local.get $x) (local.get $y)) (i32.const 2))
                      (i32.add (i32.shl (local.get $aa) (i32.const 1)) (local.get $bb)))
                    (i32.const 4))))
              (local.set $cr (f64.load (local.get $pt)))
              (local.set $ci (f64.load (i32.add (local.get $pt) (i32.const 8)))))
            (else
              (local.set $pt
                (i32.add (global.get $T)
                  (i32.shl
                    (i32.add (i32.shl (i32.sub (local.get $y) (local.get $x)) (i32.const 2))
                      (i32.add (i32.shl (local.get $bb) (i32.const 1)) (local.get $aa)))
                    (i32.const 4))))
              (local.set $cr (f64.load (local.get $pt)))
              (local.set $ci (f64.neg (f64.load (i32.add (local.get $pt) (i32.const 8)))))))
          (local.set $ii (i32.add (i32.shl (local.get $x) (i32.const 1)) (local.get $aa)))
          (local.set $jj (i32.add (i32.shl (local.get $y) (i32.const 1)) (local.get $bb)))
          ;; A[I][J] = cr
          (f64.store
            (i32.add (i32.add (global.get $A) (i32.mul (local.get $ii) (local.get $stride))) (i32.shl (local.get $jj) (i32.const 3)))
            (local.get $cr))
          ;; A[I + n][J + n] = cr
          (f64.store
            (i32.add (i32.add (global.get $A) (i32.mul (i32.add (local.get $ii) (local.get $n)) (local.get $stride)))
              (i32.shl (i32.add (local.get $jj) (local.get $n)) (i32.const 3)))
            (local.get $cr))
          ;; A[I + n][J] = ci
          (f64.store
            (i32.add (i32.add (global.get $A) (i32.mul (i32.add (local.get $ii) (local.get $n)) (local.get $stride)))
              (i32.shl (local.get $jj) (i32.const 3)))
            (local.get $ci))
          ;; A[I][J + n] = -ci
          (f64.store
            (i32.add (i32.add (global.get $A) (i32.mul (local.get $ii) (local.get $stride)))
              (i32.shl (i32.add (local.get $jj) (local.get $n)) (i32.const 3)))
            (f64.neg (local.get $ci)))
          (local.set $bb (i32.add (local.get $bb) (i32.const 1)))
          (br_if $bl (i32.lt_s (local.get $bb) (i32.const 2))))
        (local.set $aa (i32.add (local.get $aa) (i32.const 1)))
        (br_if $al (i32.lt_s (local.get $aa) (i32.const 2))))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br_if $yl (i32.lt_s (local.get $y) (local.get $l))))
    (local.set $x (i32.add (local.get $x) (i32.const 1)))
    (br_if $xl (i32.lt_s (local.get $x) (local.get $l))))
  (call $eig (local.get $mm))
  ;; the entropy over the eigenvalues of even index
  (local.set $sseg (f64.const 0))
  (local.set $k (i32.const 0))
  (loop $el
    (local.set $v (call $dg (local.get $k)))
    (if (f64.lt (local.get $v) (f64.const 0)) (then (local.set $v (f64.const 0))))
    (if (f64.gt (local.get $v) (f64.const 1)) (then (local.set $v (f64.const 1))))
    (if (i32.and (f64.gt (local.get $v) (global.get $TINY)) (f64.lt (local.get $v) (f64.const 1)))
      (then
        (local.set $sseg
          (f64.sub (local.get $sseg)
            (f64.add
              (f64.mul (local.get $v) (call $ln (local.get $v)))
              (f64.mul (f64.sub (f64.const 1) (local.get $v)) (call $ln (f64.sub (f64.const 1) (local.get $v)))))))))
    (local.set $k (i32.add (local.get $k) (i32.const 2)))
    (br_if $el (i32.lt_s (local.get $k) (local.get $mm))))
  (local.get $sseg))

;; section 8: the gap of a chain
(func $gap (export "cell_gap") (param $nsub i32) (param $axis i32) (param $qb f64) (param $qc f64) (result f64)
  (local $j i32) (local $q f64) (local $v f64) (local $best f64) (local $bq f64)
  (local $h f64) (local $lo f64) (local $hi f64) (local $m1 f64) (local $m2 f64) (local $f1 f64) (local $f2 f64)
  (local.set $best (f64.const 0x1.fffffffffffffp1023))
  (local.set $bq (f64.const 0))
  (local.set $j (i32.const 0))
  (loop $sc
    (local.set $q
      (f64.sub
        (f64.div (f64.mul (global.get $L1_TWO_PI) (f64.convert_i32_s (local.get $j))) (f64.const 512))
        (global.get $L1_PI)))
    (local.set $v (call $at (local.get $nsub) (local.get $axis) (local.get $q) (local.get $qb) (local.get $qc)))
    (if (f64.lt (local.get $v) (local.get $best))
      (then (local.set $best (local.get $v)) (local.set $bq (local.get $q))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $sc (i32.lt_s (local.get $j) (i32.const 512))))
  (local.set $h (f64.div (global.get $L1_TWO_PI) (f64.const 512)))
  (local.set $lo (f64.sub (local.get $bq) (local.get $h)))
  (local.set $hi (f64.add (local.get $bq) (local.get $h)))
  (local.set $j (i32.const 0))
  (loop $tn
    (local.set $m1 (f64.add (local.get $lo) (f64.div (f64.sub (local.get $hi) (local.get $lo)) (f64.const 3))))
    (local.set $m2 (f64.sub (local.get $hi) (f64.div (f64.sub (local.get $hi) (local.get $lo)) (f64.const 3))))
    (local.set $f1 (call $at (local.get $nsub) (local.get $axis) (local.get $m1) (local.get $qb) (local.get $qc)))
    (local.set $f2 (call $at (local.get $nsub) (local.get $axis) (local.get $m2) (local.get $qb) (local.get $qc)))
    (if (f64.lt (local.get $f1) (local.get $f2))
      (then (local.set $hi (local.get $m2)))
      (else (local.set $lo (local.get $m1))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $tn (i32.lt_s (local.get $j) (i32.const 40))))
  (local.set $v
    (call $at (local.get $nsub) (local.get $axis)
      (f64.mul (f64.const 0.5) (f64.add (local.get $lo) (local.get $hi))) (local.get $qb) (local.get $qc)))
  (if (result f64) (f64.lt (local.get $v) (local.get $best))
    (then (local.get $v))
    (else (local.get $best))))

;; section 8: the chain's length
(func $len (export "cell_len") (param $gap f64) (param $lfac f64) (param $lcap i32) (result i32)
  (local $want f64)
  (local.set $want (f64.const 1e9))
  (if (f64.gt (local.get $gap) (f64.const 0))
    (then (local.set $want (f64.ceil (f64.div (local.get $lfac) (local.get $gap))))))
  (if (f64.lt (local.get $want) (f64.const 24)) (then (local.set $want (f64.const 24))))
  (if (f64.gt (local.get $want) (f64.convert_i32_s (local.get $lcap)))
    (then (local.set $want (f64.convert_i32_s (local.get $lcap)))))
  (i32.trunc_f64_s (local.get $want)))

;; section 8: the entropy of one cut
(func $scut (export "cell_scut") (param $nsub i32) (param $axis i32) (param $qb f64) (param $qc f64)
    (param $lfac f64) (param $lcap i32) (result f64)
  (local $l i32) (local $m i32)
  (local.set $l
    (call $len (call $gap (local.get $nsub) (local.get $axis) (local.get $qb) (local.get $qc))
      (local.get $lfac) (local.get $lcap)))
  (local.set $m (i32.const 128))
  (block $md
    (loop $ml
      (br_if $md (i32.ge_s (local.get $m) (i32.shl (local.get $l) (i32.const 4))))
      (local.set $m (i32.shl (local.get $m) (i32.const 1)))
      (br $ml)))
  (call $fill (local.get $nsub) (local.get $axis) (local.get $qb) (local.get $qc) (local.get $m))
  (f64.mul (f64.const 0.5) (call $seg (local.get $l) (local.get $m))))

;; section 8: the sum over rows i0 .. i1 - 1 of a g x g grid
(func (export "cell_rows") (param $nsub i32) (param $axis i32) (param $g i32) (param $lfac f64) (param $lcap i32)
    (param $i0 i32) (param $i1 i32) (result f64)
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
      (local.set $j (i32.const 0))
      (loop $jl
        (local.set $qc
          (f64.div
            (f64.mul (global.get $L1_TWO_PI) (f64.add (f64.convert_i32_s (local.get $j)) (f64.const 0.5)))
            (local.get $fg)))
        (local.set $s
          (f64.add (local.get $s)
            (call $scut (local.get $nsub) (local.get $axis) (local.get $qb) (local.get $qc) (local.get $lfac) (local.get $lcap))))
        (local.set $j (i32.add (local.get $j) (i32.const 1)))
        (br_if $jl (i32.lt_s (local.get $j) (local.get $g))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $il)))
  (local.get $s))
