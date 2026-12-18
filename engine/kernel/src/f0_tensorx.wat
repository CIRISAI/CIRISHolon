;; f0_tensorx.wat -- SPEC_S1X amendment 10 (FIRST-HEAT-3 amendment 2): TENSOR, lane M's mode function for one helicity of a
;; tensor mode in H0's radiation era. Concatenated last, so no earlier index moves.
;; Record i at HEADX + 0x10000 + 512 i (lane M's MIO): I5 = p1, I6 = n_start, I7 = n_end; O0..O3 = c_+ (re, im), c_- (re, im),
;; O4 = (re+^2 + im+^2) + (re-^2 + im-^2), O5 = steps, O47 = 0 or 1.0 (refused).
;; Step n -> n + 1, n = n_start .. n_end - 1: p = p1 / sqrt(n); (s, c) = l1_sincos(p);
;;   c_+ <- c_+ exp(-i p): re' = (re c) + (im s), im' = (im c) - (re s)
;;   c_- <- c_- exp(+i p): re' = (re c) - (im s), im' = (im c) + (re s)

(global $sxt_refusals (mut i32) (i32.const 0))

;; x finite and an integer
(func $sxt_int (param $x f64) (result i32)
  (i32.and
    (f64.eq (f64.sub (local.get $x) (local.get $x)) (f64.const 0.0))
    (f64.eq (f64.sub (local.get $x) (f64.trunc (local.get $x))) (f64.const 0.0))))

(func $sxt_record (param $a i32) (result i32)
  (local $p1 f64) (local $ns f64) (local $ne f64) (local $nf f64) (local $steps f64)
  (local $p f64) (local $s f64) (local $c f64)
  (local $ar f64) (local $ai f64) (local $br f64) (local $bi f64)
  (local $ar2 f64) (local $ai2 f64) (local $br2 f64) (local $bi2 f64)
  (local $j i32)
  (local.set $p1 (f64.load offset=40 (local.get $a)))
  (local.set $ns (f64.load offset=48 (local.get $a)))
  (local.set $ne (f64.load offset=56 (local.get $a)))
  ;; outputs O0 .. O47 cleared
  (local.set $j (i32.const 0))
  (block $cd (loop $cl
    (br_if $cd (i32.ge_u (local.get $j) (i32.const 48)))
    (f64.store offset=128 (i32.add (local.get $a) (i32.shl (local.get $j) (i32.const 3))) (f64.const 0.0))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br $cl)))
  (if (i32.eqz
        (i32.and
          (i32.and
            (i32.and
              (f64.eq (f64.sub (local.get $p1) (local.get $p1)) (f64.const 0.0))
              (f64.lt (f64.abs (local.get $p1)) (f64.const 64.0)))
            (i32.and (call $sxt_int (local.get $ns)) (call $sxt_int (local.get $ne))))
          (i32.and
            (i32.and (f64.ge (local.get $ns) (f64.const 1.0)) (f64.le (local.get $ns) (local.get $ne)))
            (f64.le (local.get $ne) (f64.const 16777216.0)))))
    (then
      (f64.store offset=504 (local.get $a) (f64.const 1.0))
      (global.set $sxt_refusals (i32.add (global.get $sxt_refusals) (i32.const 1)))
      (return (i32.const 0))))
  (local.set $ar (f64.const 0.0))
  (local.set $ai (f64.const 0.5))
  (local.set $br (f64.const 0.0))
  (local.set $bi (f64.const -0.5))
  (local.set $nf (local.get $ns))
  (local.set $steps (f64.const 0.0))
  (block $done (loop $step
    (br_if $done (i32.eqz (f64.lt (local.get $nf) (local.get $ne))))
    (local.set $p (f64.div (local.get $p1) (f64.sqrt (local.get $nf))))
    (call $l1_sincos (local.get $p))
    (local.set $c)
    (local.set $s)
    (local.set $ar2 (f64.add (f64.mul (local.get $ar) (local.get $c)) (f64.mul (local.get $ai) (local.get $s))))
    (local.set $ai2 (f64.sub (f64.mul (local.get $ai) (local.get $c)) (f64.mul (local.get $ar) (local.get $s))))
    (local.set $br2 (f64.sub (f64.mul (local.get $br) (local.get $c)) (f64.mul (local.get $bi) (local.get $s))))
    (local.set $bi2 (f64.add (f64.mul (local.get $bi) (local.get $c)) (f64.mul (local.get $br) (local.get $s))))
    (local.set $ar (local.get $ar2))
    (local.set $ai (local.get $ai2))
    (local.set $br (local.get $br2))
    (local.set $bi (local.get $bi2))
    (local.set $nf (f64.add (local.get $nf) (f64.const 1.0)))
    (local.set $steps (f64.add (local.get $steps) (f64.const 1.0)))
    (br $step)))
  (f64.store offset=128 (local.get $a) (local.get $ar))
  (f64.store offset=136 (local.get $a) (local.get $ai))
  (f64.store offset=144 (local.get $a) (local.get $br))
  (f64.store offset=152 (local.get $a) (local.get $bi))
  (f64.store offset=160 (local.get $a)
    (f64.add
      (f64.add (f64.mul (local.get $ar) (local.get $ar)) (f64.mul (local.get $ai) (local.get $ai)))
      (f64.add (f64.mul (local.get $br) (local.get $br)) (f64.mul (local.get $bi) (local.get $bi)))))
  (f64.store offset=168 (local.get $a) (local.get $steps))
  (i32.const 1))

(func (export "sxm_tensor") (param $count i32) (result i32)
  (local $i i32) (local $ok i32)
  (if (i32.or (i32.lt_s (local.get $count) (i32.const 1)) (i32.gt_s (local.get $count) (i32.const 1024)))
    (then
      (global.set $sxt_refusals (i32.add (global.get $sxt_refusals) (i32.const 1)))
      (return (i32.const -1))))
  (block $d (loop $l
    (br_if $d (i32.ge_s (local.get $i) (local.get $count)))
    (local.set $ok (i32.add (local.get $ok)
      (call $sxt_record (i32.add (i32.add (global.get $HEADX) (i32.const 0x10000)) (i32.mul (local.get $i) (i32.const 512))))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l)))
  (local.get $ok))

(func (export "sxm_tensor_refusals") (result i32)
  (global.get $sxt_refusals))
