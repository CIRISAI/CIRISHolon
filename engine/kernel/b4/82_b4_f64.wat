;; 82_b4_f64.wat -- tier B4's f64 arithmetic (BARRINGTON4_AMEND1.md), operation for operation as
;; holon_closure::barrington4_ref (C64, Mat2, Mat4, the Jacobi eigensolver, the Aaronson gadget, the read channel).
;; A C64 is (re @0, im @8). Mat2 entry (i, j) at m + 16 (2 i + j); Mat4 entry (i, j) at m + 16 (4 i + j).
;; Rust's f64::max / min on the non-NaN operands that occur here are written as compares (x > m / x < m).

;; ---- C64

(func $cmul (param $ar f64) (param $ai f64) (param $br f64) (param $bi f64) (result f64 f64)
  (f64.sub (f64.mul (local.get $ar) (local.get $br)) (f64.mul (local.get $ai) (local.get $bi)))
  (f64.add (f64.mul (local.get $ar) (local.get $bi)) (f64.mul (local.get $ai) (local.get $br))))

(func $cabs (param $re f64) (param $im f64) (result f64)
  (f64.sqrt (f64.add (f64.mul (local.get $re) (local.get $re)) (f64.mul (local.get $im) (local.get $im)))))

(func $st (param $p i32) (param $re f64) (param $im f64)
  (f64.store (local.get $p) (local.get $re))
  (f64.store offset=8 (local.get $p) (local.get $im)))

(func $e2 (param $m i32) (param $i i32) (param $j i32) (result i32)
  (i32.add (local.get $m) (i32.shl (i32.add (i32.shl (local.get $i) (i32.const 1)) (local.get $j)) (i32.const 4))))

(func $e4 (param $m i32) (param $i i32) (param $j i32) (result i32)
  (i32.add (local.get $m) (i32.shl (i32.add (i32.shl (local.get $i) (i32.const 2)) (local.get $j)) (i32.const 4))))

;; dst = a * b (complex), entries at addresses
(func $cmul_at (param $dst i32) (param $a i32) (param $b i32)
  (local $r f64) (local $i f64)
  (call $cmul (f64.load (local.get $a)) (f64.load offset=8 (local.get $a))
              (f64.load (local.get $b)) (f64.load offset=8 (local.get $b)))
  (local.set $i) (local.set $r)
  (call $st (local.get $dst) (local.get $r) (local.get $i)))

(func $copy_bytes (param $dst i32) (param $src i32) (param $n i32)
  (local $k i32)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $k) (local.get $n)))
    (i64.store (i32.add (local.get $dst) (local.get $k)) (i64.load (i32.add (local.get $src) (local.get $k))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br $l))))

(func $zero_bytes (param $dst i32) (param $n i32)
  (local $k i32)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $k) (local.get $n)))
    (i64.store (i32.add (local.get $dst) (local.get $k)) (i64.const 0))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br $l))))

;; ---- Mat2

(func $m2_id (param $d i32)
  (call $zero_bytes (local.get $d) (i32.const 64))
  (f64.store offset=0 (local.get $d) (f64.const 1))
  (f64.store offset=48 (local.get $d) (f64.const 1)))

;; pauli(idx): 0 id, 1 [[0,1],[1,0]], 2 [[0,-i],[i,0]], 3 [[1,0],[0,-1]]
(func $pauli (param $d i32) (param $idx i32)
  (call $zero_bytes (local.get $d) (i32.const 64))
  (if (i32.eqz (local.get $idx)) (then (call $m2_id (local.get $d)) (return)))
  (if (i32.eq (local.get $idx) (i32.const 1))
    (then (f64.store offset=16 (local.get $d) (f64.const 1)) (f64.store offset=32 (local.get $d) (f64.const 1)) (return)))
  (if (i32.eq (local.get $idx) (i32.const 2))
    (then (f64.store offset=24 (local.get $d) (f64.const -1)) (f64.store offset=40 (local.get $d) (f64.const 1)) (return)))
  (f64.store offset=0 (local.get $d) (f64.const 1))
  (f64.store offset=48 (local.get $d) (f64.const -1)))

;; n_dot_sigma: out = s1.scale(n0).add(s2.scale(n1)).add(s3.scale(n2)), entry by entry
(func $nsig (param $d i32) (param $n0 f64) (param $n1 f64) (param $n2 f64)
  (local $k i32) (local $o i32)
  (call $pauli (global.get $PS1) (i32.const 1))
  (call $pauli (global.get $PS2) (i32.const 2))
  (call $pauli (global.get $PS3) (i32.const 3))
  (block $dd (loop $l
    (br_if $dd (i32.ge_u (local.get $k) (i32.const 4)))
    (local.set $o (i32.shl (local.get $k) (i32.const 4)))
    (call $st (i32.add (local.get $d) (local.get $o))
      (f64.add
        (f64.add (f64.mul (f64.load (i32.add (global.get $PS1) (local.get $o))) (local.get $n0))
                 (f64.mul (f64.load (i32.add (global.get $PS2) (local.get $o))) (local.get $n1)))
        (f64.mul (f64.load (i32.add (global.get $PS3) (local.get $o))) (local.get $n2)))
      (f64.add
        (f64.add (f64.mul (f64.load offset=8 (i32.add (global.get $PS1) (local.get $o))) (local.get $n0))
                 (f64.mul (f64.load offset=8 (i32.add (global.get $PS2) (local.get $o))) (local.get $n1)))
        (f64.mul (f64.load offset=8 (i32.add (global.get $PS3) (local.get $o))) (local.get $n2))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $l))))

;; dst = a b (dst may alias)
(func $m2_mul (param $d i32) (param $a i32) (param $b i32)
  (local $i i32) (local $j i32) (local $r1 f64) (local $i1 f64) (local $r2 f64) (local $i2 f64) (local $pa i32) (local $pb i32)
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 2)))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj
      (br_if $dj (i32.ge_u (local.get $j) (i32.const 2)))
      (local.set $pa (call $e2 (local.get $a) (local.get $i) (i32.const 0)))
      (local.set $pb (call $e2 (local.get $b) (i32.const 0) (local.get $j)))
      (call $cmul (f64.load (local.get $pa)) (f64.load offset=8 (local.get $pa)) (f64.load (local.get $pb)) (f64.load offset=8 (local.get $pb)))
      (local.set $i1) (local.set $r1)
      (local.set $pa (call $e2 (local.get $a) (local.get $i) (i32.const 1)))
      (local.set $pb (call $e2 (local.get $b) (i32.const 1) (local.get $j)))
      (call $cmul (f64.load (local.get $pa)) (f64.load offset=8 (local.get $pa)) (f64.load (local.get $pb)) (f64.load offset=8 (local.get $pb)))
      (local.set $i2) (local.set $r2)
      (call $st (call $e2 (global.get $M2TMP) (local.get $i) (local.get $j))
        (f64.add (local.get $r1) (local.get $r2)) (f64.add (local.get $i1) (local.get $i2)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li)))
  (call $copy_bytes (local.get $d) (global.get $M2TMP) (i32.const 64)))

(func $m2_dag (param $d i32) (param $a i32)
  (local $i i32) (local $j i32) (local $p i32)
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 2)))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj
      (br_if $dj (i32.ge_u (local.get $j) (i32.const 2)))
      (local.set $p (call $e2 (local.get $a) (local.get $j) (local.get $i)))
      (call $st (call $e2 (global.get $M2TMP) (local.get $i) (local.get $j))
        (f64.load (local.get $p)) (f64.neg (f64.load offset=8 (local.get $p))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li)))
  (call $copy_bytes (local.get $d) (global.get $M2TMP) (i32.const 64)))

;; sign 1: add, -1: sub
(func $m2_addsub (param $d i32) (param $a i32) (param $b i32) (param $sub i32)
  (local $k i32) (local $o i32)
  (block $dd (loop $l
    (br_if $dd (i32.ge_u (local.get $k) (i32.const 4)))
    (local.set $o (i32.shl (local.get $k) (i32.const 4)))
    (if (local.get $sub)
      (then
        (call $st (i32.add (local.get $d) (local.get $o))
          (f64.sub (f64.load (i32.add (local.get $a) (local.get $o))) (f64.load (i32.add (local.get $b) (local.get $o))))
          (f64.sub (f64.load offset=8 (i32.add (local.get $a) (local.get $o))) (f64.load offset=8 (i32.add (local.get $b) (local.get $o))))))
      (else
        (call $st (i32.add (local.get $d) (local.get $o))
          (f64.add (f64.load (i32.add (local.get $a) (local.get $o))) (f64.load (i32.add (local.get $b) (local.get $o))))
          (f64.add (f64.load offset=8 (i32.add (local.get $a) (local.get $o))) (f64.load offset=8 (i32.add (local.get $b) (local.get $o)))))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $l))))

;; mat2_scale: entry.mul(s), s complex
(func $m2_scale (param $d i32) (param $a i32) (param $sr f64) (param $si f64)
  (local $k i32) (local $o i32) (local $r f64) (local $i f64)
  (block $dd (loop $l
    (br_if $dd (i32.ge_u (local.get $k) (i32.const 4)))
    (local.set $o (i32.shl (local.get $k) (i32.const 4)))
    (call $cmul (f64.load (i32.add (local.get $a) (local.get $o))) (f64.load offset=8 (i32.add (local.get $a) (local.get $o)))
                (local.get $sr) (local.get $si))
    (local.set $i) (local.set $r)
    (call $st (i32.add (local.get $d) (local.get $o)) (local.get $r) (local.get $i))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $l))))

(func $m2_max_diff (param $a i32) (param $b i32) (result f64)
  (local $k i32) (local $o i32) (local $m f64) (local $v f64)
  (block $dd (loop $l
    (br_if $dd (i32.ge_u (local.get $k) (i32.const 4)))
    (local.set $o (i32.shl (local.get $k) (i32.const 4)))
    (local.set $v (call $cabs
      (f64.sub (f64.load (i32.add (local.get $a) (local.get $o))) (f64.load (i32.add (local.get $b) (local.get $o))))
      (f64.sub (f64.load offset=8 (i32.add (local.get $a) (local.get $o))) (f64.load offset=8 (i32.add (local.get $b) (local.get $o))))))
    (if (f64.gt (local.get $v) (local.get $m)) (then (local.set $m (local.get $v))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $l)))
  (local.get $m))

(func $m2_trace (param $a i32) (result f64 f64)
  (f64.add (f64.load offset=0 (local.get $a)) (f64.load offset=48 (local.get $a)))
  (f64.add (f64.load offset=8 (local.get $a)) (f64.load offset=56 (local.get $a))))

;; a00 a11 - a01 a10
(func $m2_det (param $a i32) (result f64 f64)
  (local $r1 f64) (local $i1 f64) (local $r2 f64) (local $i2 f64)
  (call $cmul (f64.load offset=0 (local.get $a)) (f64.load offset=8 (local.get $a)) (f64.load offset=48 (local.get $a)) (f64.load offset=56 (local.get $a)))
  (local.set $i1) (local.set $r1)
  (call $cmul (f64.load offset=16 (local.get $a)) (f64.load offset=24 (local.get $a)) (f64.load offset=32 (local.get $a)) (f64.load offset=40 (local.get $a)))
  (local.set $i2) (local.set $r2)
  (f64.sub (local.get $r1) (local.get $r2))
  (f64.sub (local.get $i1) (local.get $i2)))

;; ---- Mat4

(func $m4_mul (param $d i32) (param $a i32) (param $b i32)
  (local $i i32) (local $j i32) (local $k i32) (local $sr f64) (local $si f64) (local $r f64) (local $im f64)
  (local $pa i32) (local $pb i32)
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 4)))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj
      (br_if $dj (i32.ge_u (local.get $j) (i32.const 4)))
      (local.set $sr (f64.const 0)) (local.set $si (f64.const 0))
      (local.set $k (i32.const 0))
      (block $dk (loop $lk
        (br_if $dk (i32.ge_u (local.get $k) (i32.const 4)))
        (local.set $pa (call $e4 (local.get $a) (local.get $i) (local.get $k)))
        (local.set $pb (call $e4 (local.get $b) (local.get $k) (local.get $j)))
        (call $cmul (f64.load (local.get $pa)) (f64.load offset=8 (local.get $pa)) (f64.load (local.get $pb)) (f64.load offset=8 (local.get $pb)))
        (local.set $im) (local.set $r)
        (local.set $sr (f64.add (local.get $sr) (local.get $r)))
        (local.set $si (f64.add (local.get $si) (local.get $im)))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $lk)))
      (call $st (call $e4 (global.get $M4TMP) (local.get $i) (local.get $j)) (local.get $sr) (local.get $si))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li)))
  (call $copy_bytes (local.get $d) (global.get $M4TMP) (i32.const 256)))

(func $m4_dag (param $d i32) (param $a i32)
  (local $i i32) (local $j i32) (local $p i32)
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 4)))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj
      (br_if $dj (i32.ge_u (local.get $j) (i32.const 4)))
      (local.set $p (call $e4 (local.get $a) (local.get $j) (local.get $i)))
      (call $st (call $e4 (global.get $M4TMP) (local.get $i) (local.get $j))
        (f64.load (local.get $p)) (f64.neg (f64.load offset=8 (local.get $p))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li)))
  (call $copy_bytes (local.get $d) (global.get $M4TMP) (i32.const 256)))

;; out[2i+k][2j+l] = a[i][j] b[k][l]
(func $m4_kron (param $d i32) (param $a i32) (param $b i32)
  (local $i i32) (local $j i32) (local $k i32) (local $l i32)
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 2)))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj
      (br_if $dj (i32.ge_u (local.get $j) (i32.const 2)))
      (local.set $k (i32.const 0))
      (block $dk (loop $lk
        (br_if $dk (i32.ge_u (local.get $k) (i32.const 2)))
        (local.set $l (i32.const 0))
        (block $dl (loop $ll
          (br_if $dl (i32.ge_u (local.get $l) (i32.const 2)))
          (call $cmul_at
            (call $e4 (local.get $d) (i32.add (i32.shl (local.get $i) (i32.const 1)) (local.get $k))
                                     (i32.add (i32.shl (local.get $j) (i32.const 1)) (local.get $l)))
            (call $e2 (local.get $a) (local.get $i) (local.get $j))
            (call $e2 (local.get $b) (local.get $k) (local.get $l)))
          (local.set $l (i32.add (local.get $l) (i32.const 1)))
          (br $ll)))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $lk)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li))))

(func $m4_max_diff (param $a i32) (param $b i32) (result f64)
  (local $k i32) (local $o i32) (local $m f64) (local $v f64)
  (block $dd (loop $l
    (br_if $dd (i32.ge_u (local.get $k) (i32.const 16)))
    (local.set $o (i32.shl (local.get $k) (i32.const 4)))
    (local.set $v (call $cabs
      (f64.sub (f64.load (i32.add (local.get $a) (local.get $o))) (f64.load (i32.add (local.get $b) (local.get $o))))
      (f64.sub (f64.load offset=8 (i32.add (local.get $a) (local.get $o))) (f64.load offset=8 (i32.add (local.get $b) (local.get $o))))))
    (if (f64.gt (local.get $v) (local.get $m)) (then (local.set $m (local.get $v))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $l)))
  (local.get $m))

;; ---- Jacobi eigensolver (sym8_eigenvalues) and hermitian4_eigenvalues

(func $jac (param $i i32) (param $j i32) (result i32)
  (i32.add (global.get $JAC) (i32.shl (i32.add (i32.shl (local.get $i) (i32.const 3)) (local.get $j)) (i32.const 3))))

;; f64::total_cmp key
(func $tkey (param $x f64) (result i64)
  (local $b i64)
  (local.set $b (i64.reinterpret_f64 (local.get $x)))
  (i64.xor (local.get $b) (i64.shr_u (i64.shr_s (local.get $b) (i64.const 63)) (i64.const 1))))

(func $sym8
  (local $it i32) (local $i i32) (local $j i32) (local $p i32) (local $q i32) (local $r i32)
  (local $maxoff f64) (local $v f64) (local $app f64) (local $aqq f64) (local $apq f64) (local $tau f64)
  (local $t f64) (local $c f64) (local $s f64) (local $arp f64) (local $arq f64) (local $x f64)
  (block $done (loop $iter
    (br_if $done (i32.ge_u (local.get $it) (i32.const 100)))
    (local.set $maxoff (f64.const 0)) (local.set $p (i32.const 0)) (local.set $q (i32.const 1))
    (local.set $i (i32.const 0))
    (block $di (loop $li
      (br_if $di (i32.ge_u (local.get $i) (i32.const 8)))
      (local.set $j (i32.add (local.get $i) (i32.const 1)))
      (block $dj (loop $lj
        (br_if $dj (i32.ge_u (local.get $j) (i32.const 8)))
        (local.set $v (f64.abs (f64.load (call $jac (local.get $i) (local.get $j)))))
        (if (f64.gt (local.get $v) (local.get $maxoff))
          (then (local.set $maxoff (local.get $v)) (local.set $p (local.get $i)) (local.set $q (local.get $j))))
        (local.set $j (i32.add (local.get $j) (i32.const 1)))
        (br $lj)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $li)))
    (br_if $done (f64.lt (local.get $maxoff) (f64.const 1e-16)))
    (local.set $app (f64.load (call $jac (local.get $p) (local.get $p))))
    (local.set $aqq (f64.load (call $jac (local.get $q) (local.get $q))))
    (local.set $apq (f64.load (call $jac (local.get $p) (local.get $q))))
    (local.set $tau (f64.div (f64.sub (local.get $aqq) (local.get $app)) (f64.mul (f64.const 2) (local.get $apq))))
    (if (f64.ge (local.get $tau) (f64.const 0))
      (then (local.set $t (f64.div (f64.const 1)
        (f64.add (local.get $tau) (f64.sqrt (f64.add (f64.const 1) (f64.mul (local.get $tau) (local.get $tau))))))))
      (else (local.set $t (f64.div (f64.const -1)
        (f64.add (f64.neg (local.get $tau)) (f64.sqrt (f64.add (f64.const 1) (f64.mul (local.get $tau) (local.get $tau)))))))))
    (local.set $c (f64.div (f64.const 1) (f64.sqrt (f64.add (f64.const 1) (f64.mul (local.get $t) (local.get $t))))))
    (local.set $s (f64.mul (local.get $t) (local.get $c)))
    (local.set $r (i32.const 0))
    (block $dr (loop $lr
      (br_if $dr (i32.ge_u (local.get $r) (i32.const 8)))
      (if (i32.and (i32.ne (local.get $r) (local.get $p)) (i32.ne (local.get $r) (local.get $q)))
        (then
          (local.set $arp (f64.load (call $jac (local.get $r) (local.get $p))))
          (local.set $arq (f64.load (call $jac (local.get $r) (local.get $q))))
          (local.set $x (f64.sub (f64.mul (local.get $c) (local.get $arp)) (f64.mul (local.get $s) (local.get $arq))))
          (f64.store (call $jac (local.get $r) (local.get $p)) (local.get $x))
          (f64.store (call $jac (local.get $p) (local.get $r)) (local.get $x))
          (local.set $x (f64.add (f64.mul (local.get $s) (local.get $arp)) (f64.mul (local.get $c) (local.get $arq))))
          (f64.store (call $jac (local.get $r) (local.get $q)) (local.get $x))
          (f64.store (call $jac (local.get $q) (local.get $r)) (local.get $x))))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $lr)))
    ;; a[p][p] = c c app - 2 s c apq + s s aqq ; a[q][q] = s s app + 2 s c apq + c c aqq
    (f64.store (call $jac (local.get $p) (local.get $p))
      (f64.add
        (f64.sub (f64.mul (f64.mul (local.get $c) (local.get $c)) (local.get $app))
                 (f64.mul (f64.mul (f64.mul (f64.const 2) (local.get $s)) (local.get $c)) (local.get $apq)))
        (f64.mul (f64.mul (local.get $s) (local.get $s)) (local.get $aqq))))
    (f64.store (call $jac (local.get $q) (local.get $q))
      (f64.add
        (f64.add (f64.mul (f64.mul (local.get $s) (local.get $s)) (local.get $app))
                 (f64.mul (f64.mul (f64.mul (f64.const 2) (local.get $s)) (local.get $c)) (local.get $apq)))
        (f64.mul (f64.mul (local.get $c) (local.get $c)) (local.get $aqq))))
    (f64.store (call $jac (local.get $p) (local.get $q)) (f64.const 0))
    (f64.store (call $jac (local.get $q) (local.get $p)) (f64.const 0))
    (local.set $it (i32.add (local.get $it) (i32.const 1)))
    (br $iter)))
  ;; eigs = diagonal, sorted by total_cmp (insertion sort, stable) into EIG8
  (local.set $i (i32.const 0))
  (block $de (loop $le
    (br_if $de (i32.ge_u (local.get $i) (i32.const 8)))
    (f64.store (i32.add (global.get $EIG8) (i32.shl (local.get $i) (i32.const 3)))
      (f64.load (call $jac (local.get $i) (local.get $i))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $le)))
  (local.set $i (i32.const 1))
  (block $ds (loop $ls
    (br_if $ds (i32.ge_u (local.get $i) (i32.const 8)))
    (local.set $x (f64.load (i32.add (global.get $EIG8) (i32.shl (local.get $i) (i32.const 3)))))
    (local.set $j (local.get $i))
    (block $dm (loop $lm
      (br_if $dm (i32.eqz (local.get $j)))
      (local.set $v (f64.load (i32.add (global.get $EIG8) (i32.shl (i32.sub (local.get $j) (i32.const 1)) (i32.const 3)))))
      (br_if $dm (i64.le_s (call $tkey (local.get $v)) (call $tkey (local.get $x))))
      (f64.store (i32.add (global.get $EIG8) (i32.shl (local.get $j) (i32.const 3))) (local.get $v))
      (local.set $j (i32.sub (local.get $j) (i32.const 1)))
      (br $lm)))
    (f64.store (i32.add (global.get $EIG8) (i32.shl (local.get $j) (i32.const 3))) (local.get $x))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $ls))))

;; hermitian4_eigenvalues(h) -> EIG4 (4 f64, ascending)
(func $herm4 (param $h i32)
  (local $i i32) (local $j i32) (local $re f64) (local $im f64) (local $pij i32) (local $pji i32)
  (call $zero_bytes (global.get $JAC) (i32.const 512))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 4)))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj
      (br_if $dj (i32.ge_u (local.get $j) (i32.const 4)))
      (local.set $pij (call $e4 (local.get $h) (local.get $i) (local.get $j)))
      (local.set $pji (call $e4 (local.get $h) (local.get $j) (local.get $i)))
      (local.set $re (f64.mul (f64.const 0.5) (f64.add (f64.load (local.get $pij)) (f64.load (local.get $pji)))))
      (local.set $im (f64.mul (f64.const 0.5) (f64.sub (f64.load offset=8 (local.get $pij)) (f64.load offset=8 (local.get $pji)))))
      (f64.store (call $jac (local.get $i) (local.get $j)) (local.get $re))
      (f64.store (call $jac (i32.add (local.get $i) (i32.const 4)) (i32.add (local.get $j) (i32.const 4))) (local.get $re))
      (f64.store (call $jac (local.get $i) (i32.add (local.get $j) (i32.const 4))) (f64.neg (local.get $im)))
      (f64.store (call $jac (i32.add (local.get $i) (i32.const 4)) (local.get $j)) (local.get $im))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li)))
  (call $sym8)
  (local.set $i (i32.const 0))
  (block $dk (loop $lk
    (br_if $dk (i32.ge_u (local.get $i) (i32.const 4)))
    (f64.store (i32.add (global.get $EIG4) (i32.shl (local.get $i) (i32.const 3)))
      (f64.mul (f64.const 0.5)
        (f64.add (f64.load (i32.add (global.get $EIG8) (i32.shl (local.get $i) (i32.const 4))))
                 (f64.load offset=8 (i32.add (global.get $EIG8) (i32.shl (local.get $i) (i32.const 4)))))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $lk))))

;; ---- the read channel, the Pauli-diagonal map, the Choi matrix and its metrics

;; apply_read_channel(n, e, rho) -> d ; n is NS (n . sigma) already built at $ns
(func $read_channel (param $d i32) (param $ns i32) (param $e f64) (param $rho i32)
  (local $p f64) (local $q f64)
  (call $m2_mul (global.get $RC_T0) (local.get $ns) (local.get $rho))
  (call $m2_mul (global.get $RC_T0) (global.get $RC_T0) (local.get $ns))
  (local.set $p (f64.mul (f64.const 0.5) (f64.add (f64.const 1) (local.get $e))))
  (local.set $q (f64.mul (f64.const 0.5) (f64.sub (f64.const 1) (local.get $e))))
  (call $m2_scale (global.get $RC_T1) (local.get $rho) (local.get $p) (f64.const 0))
  (call $m2_scale (global.get $RC_T0) (global.get $RC_T0) (local.get $q) (f64.const 0))
  (call $m2_addsub (local.get $d) (global.get $RC_T1) (global.get $RC_T0) (i32.const 0)))

;; apply_pauli_diag_map([0.5, 1, 1], rho) -> d
(func $pauli_diag (param $d i32) (param $rho i32)
  (local $tr f64) (local $ti f64) (local $a i32) (local $lam f64) (local $cr f64) (local $ci f64)
  (call $m2_trace (local.get $rho)) (local.set $ti) (local.set $tr)
  (call $m2_scale (global.get $RC_T2) (global.get $MID) (f64.mul (local.get $tr) (f64.const 0.5)) (f64.mul (local.get $ti) (f64.const 0.5)))
  (block $da (loop $la
    (br_if $da (i32.ge_u (local.get $a) (i32.const 3)))
    (local.set $lam (select (f64.const 0.5) (f64.const 1) (i32.eqz (local.get $a))))
    (call $pauli (global.get $RC_T3) (i32.add (local.get $a) (i32.const 1)))
    (call $m2_mul (global.get $RC_T0) (global.get $RC_T3) (local.get $rho))
    (call $m2_trace (global.get $RC_T0)) (local.set $ci) (local.set $cr)
    (local.set $cr (f64.mul (local.get $cr) (f64.mul (f64.const 0.5) (local.get $lam))))
    (local.set $ci (f64.mul (local.get $ci) (f64.mul (f64.const 0.5) (local.get $lam))))
    (call $m2_scale (global.get $RC_T0) (global.get $RC_T3) (local.get $cr) (local.get $ci))
    (call $m2_addsub (global.get $RC_T2) (global.get $RC_T2) (global.get $RC_T0) (i32.const 0))
    (local.set $a (i32.add (local.get $a) (i32.const 1)))
    (br $la)))
  (call $copy_bytes (local.get $d) (global.get $RC_T2) (i32.const 64)))

;; choi_matrix: mode 0 read channel (n_S1R, e), mode 1 Pauli-diagonal plant -> d (Mat4)
(func $choi (param $d i32) (param $mode i32) (param $e f64)
  (local $a i32) (local $b i32) (local $r i32) (local $c i32) (local $p i32)
  (block $da (loop $la
    (br_if $da (i32.ge_u (local.get $a) (i32.const 2)))
    (local.set $b (i32.const 0))
    (block $db (loop $lb
      (br_if $db (i32.ge_u (local.get $b) (i32.const 2)))
      (call $zero_bytes (global.get $RC_E) (i32.const 64))
      (f64.store (call $e2 (global.get $RC_E) (local.get $a) (local.get $b)) (f64.const 1))
      (if (local.get $mode)
        (then (call $pauli_diag (global.get $RC_PE) (global.get $RC_E)))
        (else (call $read_channel (global.get $RC_PE) (global.get $MNS) (local.get $e) (global.get $RC_E))))
      (local.set $r (i32.const 0))
      (block $dr (loop $lr
        (br_if $dr (i32.ge_u (local.get $r) (i32.const 2)))
        (local.set $c (i32.const 0))
        (block $dc (loop $lc
          (br_if $dc (i32.ge_u (local.get $c) (i32.const 2)))
          (local.set $p (call $e2 (global.get $RC_PE) (local.get $r) (local.get $c)))
          (call $st (call $e4 (local.get $d) (i32.add (i32.shl (local.get $a) (i32.const 1)) (local.get $r))
                                             (i32.add (i32.shl (local.get $b) (i32.const 1)) (local.get $c)))
            (f64.mul (f64.load (local.get $p)) (f64.const 0.5)) (f64.mul (f64.load offset=8 (local.get $p)) (f64.const 0.5)))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br $lc)))
        (local.set $r (i32.add (local.get $r) (i32.const 1)))
        (br $lr)))
      (local.set $b (i32.add (local.get $b) (i32.const 1)))
      (br $lb)))
    (local.set $a (i32.add (local.get $a) (i32.const 1)))
    (br $la))))

;; choi_metrics(j) -> (tr_err, tp_err, herm_err); eigs in EIG4
(func $choi_metrics (param $j i32) (result f64 f64 f64)
  (local $tr f64) (local $ti f64) (local $tre f64) (local $tpe f64) (local $he f64) (local $a i32) (local $b i32)
  (local $p i32) (local $q i32)
  (local.set $tr (f64.add (f64.add (f64.add (f64.load (call $e4 (local.get $j) (i32.const 0) (i32.const 0)))
                                            (f64.load (call $e4 (local.get $j) (i32.const 1) (i32.const 1))))
                                   (f64.load (call $e4 (local.get $j) (i32.const 2) (i32.const 2))))
                          (f64.load (call $e4 (local.get $j) (i32.const 3) (i32.const 3)))))
  (local.set $ti (f64.add (f64.add (f64.add (f64.load offset=8 (call $e4 (local.get $j) (i32.const 0) (i32.const 0)))
                                            (f64.load offset=8 (call $e4 (local.get $j) (i32.const 1) (i32.const 1))))
                                   (f64.load offset=8 (call $e4 (local.get $j) (i32.const 2) (i32.const 2))))
                          (f64.load offset=8 (call $e4 (local.get $j) (i32.const 3) (i32.const 3)))))
  (local.set $tre (call $cabs (f64.sub (local.get $tr) (f64.const 1)) (f64.sub (local.get $ti) (f64.const 0))))
  (block $da (loop $la
    (br_if $da (i32.ge_u (local.get $a) (i32.const 2)))
    (local.set $b (i32.const 0))
    (block $db (loop $lb
      (br_if $db (i32.ge_u (local.get $b) (i32.const 2)))
      (local.set $p (call $e4 (local.get $j) (i32.shl (local.get $a) (i32.const 1)) (i32.shl (local.get $b) (i32.const 1))))
      (local.set $q (call $e4 (local.get $j) (i32.add (i32.shl (local.get $a) (i32.const 1)) (i32.const 1))
                                             (i32.add (i32.shl (local.get $b) (i32.const 1)) (i32.const 1))))
      (call $st (call $e2 (global.get $RC_T0) (local.get $a) (local.get $b))
        (f64.add (f64.load (local.get $p)) (f64.load (local.get $q)))
        (f64.add (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $q))))
      (local.set $b (i32.add (local.get $b) (i32.const 1)))
      (br $lb)))
    (local.set $a (i32.add (local.get $a) (i32.const 1)))
    (br $la)))
  (call $m2_scale (global.get $RC_T1) (global.get $MID) (f64.const 0.5) (f64.const 0))
  (local.set $tpe (call $m2_max_diff (global.get $RC_T0) (global.get $RC_T1)))
  (call $m4_dag (global.get $CH_JD) (local.get $j))
  (local.set $he (call $m4_max_diff (local.get $j) (global.get $CH_JD)))
  (call $herm4 (local.get $j))
  (local.get $tre) (local.get $tpe) (local.get $he))

;; trace_distance_2x2(rho, sigma)
(func $tdist (param $a i32) (param $b i32) (result f64)
  (local $tr f64) (local $x f64) (local $y f64) (local $rad f64)
  (call $m2_addsub (global.get $RC_T0) (local.get $a) (local.get $b) (i32.const 1))
  (local.set $tr (f64.mul (f64.const 0.5) (f64.add (f64.load offset=0 (global.get $RC_T0)) (f64.load offset=48 (global.get $RC_T0)))))
  (local.set $x (f64.sub (f64.load offset=0 (global.get $RC_T0)) (local.get $tr)))
  (local.set $y (call $cabs (f64.load offset=16 (global.get $RC_T0)) (f64.load offset=24 (global.get $RC_T0))))
  (local.set $rad (f64.sqrt (f64.add (f64.mul (local.get $x) (local.get $x)) (f64.mul (local.get $y) (local.get $y)))))
  (f64.mul (f64.const 0.5)
    (f64.add (f64.abs (f64.add (local.get $tr) (local.get $rad))) (f64.abs (f64.sub (local.get $tr) (local.get $rad))))))

;; bloch_pure(theta, phi) -> d
(func $bloch (param $d i32) (param $th f64) (param $ph f64)
  (local $st f64) (local $ct f64) (local $sp f64) (local $cp f64) (local $r0 f64) (local $r1 f64) (local $r2 f64)
  (call $bk_sincos (local.get $th)) (local.set $ct) (local.set $st)
  (call $bk_sincos (local.get $ph)) (local.set $cp) (local.set $sp)
  (local.set $r0 (f64.mul (local.get $st) (local.get $cp)))
  (local.set $r1 (f64.mul (local.get $st) (local.get $sp)))
  (local.set $r2 (local.get $ct))
  (call $m2_id (global.get $BL_R))
  (call $pauli (global.get $BL_S) (i32.const 1))
  (call $m2_scale (global.get $BL_S) (global.get $BL_S) (local.get $r0) (f64.const 0))
  (call $m2_addsub (global.get $BL_R) (global.get $BL_R) (global.get $BL_S) (i32.const 0))
  (call $pauli (global.get $BL_S) (i32.const 2))
  (call $m2_scale (global.get $BL_S) (global.get $BL_S) (local.get $r1) (f64.const 0))
  (call $m2_addsub (global.get $BL_R) (global.get $BL_R) (global.get $BL_S) (i32.const 0))
  (call $pauli (global.get $BL_S) (i32.const 3))
  (call $m2_scale (global.get $BL_S) (global.get $BL_S) (local.get $r2) (f64.const 0))
  (call $m2_addsub (global.get $BL_R) (global.get $BL_R) (global.get $BL_S) (i32.const 0))
  (call $m2_scale (local.get $d) (global.get $BL_R) (f64.const 0.5) (f64.const 0)))

;; ---- the Aaronson gadget: (p_post, p_born)

(func $gadget (param $n i32) (param $s i32) (param $proj i32) (result f64 f64)
  (local $bign i32) (local $dim i32) (local $inv f64) (local $x i32) (local $q i32) (local $step i32) (local $base i32)
  (local $off i32) (local $i0 i32) (local $i1 i32) (local $a f64) (local $b f64) (local $sc f64)
  (local $p0 f64) (local $p1 f64) (local $v f64) (local $pb f64)
  (local.set $bign (i32.shl (i32.const 1) (local.get $n)))
  (local.set $dim (i32.shl (local.get $bign) (i32.const 1)))
  (call $zero_bytes (global.get $GPSI) (i32.shl (local.get $dim) (i32.const 3)))
  (local.set $inv (f64.div (f64.const 1) (f64.sqrt (f64.convert_i32_u (local.get $bign)))))
  (block $dx (loop $lx
    (br_if $dx (i32.ge_u (local.get $x) (local.get $bign)))
    (f64.store (i32.add (global.get $GPSI)
                 (i32.shl (i32.or (i32.shl (local.get $x) (i32.const 1)) (i32.lt_u (local.get $x) (local.get $s))) (i32.const 3)))
      (local.get $inv))
    (local.set $x (i32.add (local.get $x) (i32.const 1)))
    (br $lx)))
  (block $dq (loop $lq
    (br_if $dq (i32.ge_u (local.get $q) (i32.add (local.get $n) (i32.const 1))))
    (local.set $step (i32.shl (i32.const 1) (local.get $q)))
    (local.set $base (i32.const 0))
    (block $db (loop $lb
      (br_if $db (i32.ge_u (local.get $base) (local.get $dim)))
      (local.set $off (i32.const 0))
      (block $do (loop $lo
        (br_if $do (i32.ge_u (local.get $off) (local.get $step)))
        (local.set $i0 (i32.add (global.get $GPSI) (i32.shl (i32.add (local.get $base) (local.get $off)) (i32.const 3))))
        (local.set $i1 (i32.add (local.get $i0) (i32.shl (local.get $step) (i32.const 3))))
        (local.set $a (f64.load (local.get $i0)))
        (local.set $b (f64.load (local.get $i1)))
        (f64.store (local.get $i0) (f64.mul (f64.add (local.get $a) (local.get $b)) (global.get $INV_S2)))
        (f64.store (local.get $i1) (f64.mul (f64.sub (local.get $a) (local.get $b)) (global.get $INV_S2)))
        (local.set $off (i32.add (local.get $off) (i32.const 1)))
        (br $lo)))
      (local.set $base (i32.add (local.get $base) (i32.shl (local.get $step) (i32.const 1))))
      (br $lb)))
    (local.set $q (i32.add (local.get $q) (i32.const 1)))
    (br $lq)))
  ;; scale0 = 2^-(n-1), exact
  (local.set $sc (f64.reinterpret_i64 (i64.shl (i64.extend_i32_u (i32.sub (i32.const 1024) (local.get $n))) (i64.const 52))))
  (local.set $x (i32.const 0))
  (block $dy (loop $ly
    (br_if $dy (i32.ge_u (local.get $x) (local.get $bign)))
    (local.set $i0 (i32.add (global.get $GPSI) (i32.shl (local.get $x) (i32.const 4))))
    (f64.store (local.get $i0) (f64.mul (f64.load (local.get $i0)) (local.get $sc)))
    (local.set $x (i32.add (local.get $x) (i32.const 1)))
    (br $ly)))
  (if (local.get $proj)
    (then
      (local.set $p0 (f64.mul (f64.load (global.get $GPSI)) (f64.load (global.get $GPSI))))
      (local.set $p1 (f64.mul (f64.load offset=8 (global.get $GPSI)) (f64.load offset=8 (global.get $GPSI)))))
    (else
      (local.set $x (i32.const 0))
      (block $dz (loop $lz
        (br_if $dz (i32.ge_u (local.get $x) (local.get $bign)))
        (local.set $i0 (i32.add (global.get $GPSI) (i32.shl (local.get $x) (i32.const 4))))
        (local.set $v (f64.load (local.get $i0)))
        (local.set $p0 (f64.add (local.get $p0) (f64.mul (local.get $v) (local.get $v))))
        (local.set $v (f64.load offset=8 (local.get $i0)))
        (local.set $p1 (f64.add (local.get $p1) (f64.mul (local.get $v) (local.get $v))))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br $lz)))))
  (local.set $pb (f64.add (local.get $p0) (local.get $p1)))
  (f64.div (local.get $p1) (local.get $pb))
  (local.get $pb))
