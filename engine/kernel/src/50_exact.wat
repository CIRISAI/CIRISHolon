;; 50_exact.wat: the exact-integer arm (SPEC section 8). Hadamard coin, i32 amplitudes.
;; Cell i is 16 bytes at XCELLS + 16*i: r_re, r_im, l_re, l_im (i32 each).

(func $exact_init (export "exact_init")
  (local $p i32) (local $end i32)
  ;; zero XCELLS and XSCRATCH, 121*16 bytes each, one i32 at a time
  (local.set $p (global.get $XCELLS))
  (local.set $end (i32.add (global.get $XCELLS) (i32.mul (global.get $XWIDTH) (i32.const 16))))
  (block $d0
    (loop $l0
      (br_if $d0 (i32.ge_u (local.get $p) (local.get $end)))
      (i32.store (local.get $p) (i32.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 4)))
      (br $l0)))
  (local.set $p (global.get $XSCRATCH))
  (local.set $end (i32.add (global.get $XSCRATCH) (i32.mul (global.get $XWIDTH) (i32.const 16))))
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $p) (local.get $end)))
      (i32.store (local.get $p) (i32.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 4)))
      (br $l1)))
  ;; cell XHALF: r = (1, 0), l = (0, 1)
  (local.set $p (i32.add (global.get $XCELLS) (i32.mul (global.get $XHALF) (i32.const 16))))
  (i32.store offset=0 (local.get $p) (i32.const 1))
  (i32.store offset=12 (local.get $p) (i32.const 1))
  (i32.store (i32.const 72) (i32.const 0)))

(func $exact_step (export "exact_step")
  (local $i i32) (local $p i32) (local $q i32) (local $end i32)
  (local $rr i32) (local $ri i32) (local $lr i32) (local $li i32)
  (if (i32.ge_s (i32.load (i32.const 72)) (i32.const 60)) (then (return)))
  ;; read: r' = r + l, l' = r - l, from the old values, in place
  (local.set $i (i32.const 0))
  (block $dr
    (loop $lr_
      (br_if $dr (i32.ge_u (local.get $i) (global.get $XWIDTH)))
      (local.set $p (i32.add (global.get $XCELLS) (i32.mul (local.get $i) (i32.const 16))))
      (local.set $rr (i32.load offset=0 (local.get $p)))
      (local.set $ri (i32.load offset=4 (local.get $p)))
      (local.set $lr (i32.load offset=8 (local.get $p)))
      (local.set $li (i32.load offset=12 (local.get $p)))
      (i32.store offset=0 (local.get $p) (i32.add (local.get $rr) (local.get $lr)))
      (i32.store offset=4 (local.get $p) (i32.add (local.get $ri) (local.get $li)))
      (i32.store offset=8 (local.get $p) (i32.sub (local.get $rr) (local.get $lr)))
      (i32.store offset=12 (local.get $p) (i32.sub (local.get $ri) (local.get $li)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lr_)))
  ;; travel: zero scratch
  (local.set $q (global.get $XSCRATCH))
  (local.set $end (i32.add (global.get $XSCRATCH) (i32.mul (global.get $XWIDTH) (i32.const 16))))
  (block $dz
    (loop $lz
      (br_if $dz (i32.ge_u (local.get $q) (local.get $end)))
      (i32.store (local.get $q) (i32.const 0))
      (local.set $q (i32.add (local.get $q) (i32.const 4)))
      (br $lz)))
  ;; right-movers to i+1 (if i+1 < 121), left-movers to i-1 (if i > 0)
  (local.set $i (i32.const 0))
  (block $dt
    (loop $lt
      (br_if $dt (i32.ge_u (local.get $i) (global.get $XWIDTH)))
      (local.set $p (i32.add (global.get $XCELLS) (i32.mul (local.get $i) (i32.const 16))))
      (if (i32.lt_u (i32.add (local.get $i) (i32.const 1)) (global.get $XWIDTH))
        (then
          (local.set $q (i32.add (global.get $XSCRATCH) (i32.mul (i32.add (local.get $i) (i32.const 1)) (i32.const 16))))
          (i32.store offset=0 (local.get $q) (i32.load offset=0 (local.get $p)))
          (i32.store offset=4 (local.get $q) (i32.load offset=4 (local.get $p)))))
      (if (i32.gt_u (local.get $i) (i32.const 0))
        (then
          (local.set $q (i32.add (global.get $XSCRATCH) (i32.mul (i32.sub (local.get $i) (i32.const 1)) (i32.const 16))))
          (i32.store offset=8 (local.get $q) (i32.load offset=8 (local.get $p)))
          (i32.store offset=12 (local.get $q) (i32.load offset=12 (local.get $p)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lt)))
  ;; copy scratch to cells
  (local.set $i (i32.const 0))
  (local.set $end (i32.mul (global.get $XWIDTH) (i32.const 4)))
  (block $dc
    (loop $lc
      (br_if $dc (i32.ge_u (local.get $i) (local.get $end)))
      (i32.store
        (i32.add (global.get $XCELLS) (i32.shl (local.get $i) (i32.const 2)))
        (i32.load (i32.add (global.get $XSCRATCH) (i32.shl (local.get $i) (i32.const 2)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lc)))
  (i32.store (i32.const 72) (i32.add (i32.load (i32.const 72)) (i32.const 1))))

(func $exact_norm (export "exact_norm") (result i64)
  (local $i i32) (local $end i32) (local $s i64) (local $v i64)
  (local.set $end (i32.mul (global.get $XWIDTH) (i32.const 4)))
  (block $dn
    (loop $ln
      (br_if $dn (i32.ge_u (local.get $i) (local.get $end)))
      (local.set $v (i64.extend_i32_s
        (i32.load (i32.add (global.get $XCELLS) (i32.shl (local.get $i) (i32.const 2))))))
      (local.set $s (i64.add (local.get $s) (i64.mul (local.get $v) (local.get $v))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $ln)))
  (local.get $s))

(func $exact_t (export "exact_t") (result i32)
  (i32.load (i32.const 72)))
