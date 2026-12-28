;; =====================================================================================================
;; 9z_rounds5.wat -- TRIAL, not the kernel's: the field's answer in K rounds with a weight each.
;; =====================================================================================================
;; E = -1/2 F . sum over k = 0 .. K of c_k m_k, m_0 = A F, m_k = A T m_(k-1).
;; Words, laid by the host after s_law: K i32 @256 of WU5 (0: the shipped two rounds by bits), c_k f64 @264 + 8 k.
;; With g_0 = F and g_k = T m_(k-1):
;;   P = sum c_k m_k;   the seats' pushes: sum over j < K of m_j . dT . q_j, q_j = sum over l of c_(j+l+1) m_l;
;;   an axis e: slope -al sum over j of g_j (sum over l of c_(j+l) (e . g_l)).
;; Room: UPHI5, law 6's alone. A set 0x800000 on. M(k) @0, G(k) @0x100000, Q(j) @0x200000, 46,080 bytes each; P
;; @0x300000; the waves' sums of M @0x400000 and of Q @0x500000, five orders a block of 0x60000 beside UWAVE5's rows;
;; the lanes of w M(j) @0x600000, 36,864 bytes each; a molecule's numbers @0x3C0000.
(global $RR5 i32 (i32.const 0x79C0000))

;; $r_off(at, o) -> i32: what stands between a row of UWAVE5 and order o's four sums in the block at `at`.
(func $r_off (param $at i32) (param $o i32) (result i32)
  (i32.add
    (i32.sub (i32.add (global.get $RR5) (local.get $at)) (global.get $UWAVE5))
    (i32.add
      (i32.mul (i32.div_u (local.get $o) (i32.const 5)) (i32.const 0x60000))
      (i32.shl (i32.rem_u (local.get $o) (i32.const 5)) (i32.const 5)))))

;; $r_c(k) -> f64: the weight c_k, 0.0 past K.
(func $r_c (param $k i32) (result f64)
  (if (result f64) (i32.gt_u (local.get $k) (i32.load offset=256 (global.get $WU5)))
    (then (f64.const 0.0))
    (else (f64.load offset=264 (i32.add (global.get $WU5) (i32.shl (local.get $k) (i32.const 3)))))))

;; $r_more(to, from, c, n): to += c from over n molecules of 32 bytes.
(func $r_more (param $to i32) (param $from i32) (param $c f64) (param $n i32)
  (local $end i32) (local $v v128)
  (local.set $v (f64x2.splat (local.get $c)))
  (local.set $end (i32.add (local.get $to) (i32.shl (local.get $n) (i32.const 5))))
  (loop $two
    (v128.store offset=0 (local.get $to)
      (f64x2.add (v128.load offset=0 (local.get $to)) (f64x2.mul (local.get $v) (v128.load offset=0 (local.get $from)))))
    (v128.store offset=16 (local.get $to)
      (f64x2.add (v128.load offset=16 (local.get $to)) (f64x2.mul (local.get $v) (v128.load offset=16 (local.get $from)))))
    (local.set $to (i32.add (local.get $to) (i32.const 32)))
    (local.set $from (i32.add (local.get $from) (i32.const 32)))
    (br_if $two (i32.lt_u (local.get $to) (local.get $end)))))

;; $r_set(n, f, near, w, to, first, waved, base, eb) -> f64: one set's answer. Result: the bending's energy so far.
(func $r_set (param $n i32) (param $f i32) (param $near i32) (param $w f64) (param $to i32) (param $first i32)
  (param $waved i32) (param $base i32) (param $eb f64) (result f64)
  (local $K i32) (local $k i32) (local $l i32) (local $m i32) (local $g i32) (local $q i32) (local $bytes i32)
  (local.set $K (i32.load offset=256 (global.get $WU5)))
  (local.set $bytes (i32.shl (local.get $n) (i32.const 5)))
  ;; g_0 = F at the seat
  (loop $mol
    (local.set $g (i32.add (i32.add (local.get $base) (i32.const 0x100000)) (i32.shl (local.get $k) (i32.const 5))))
    (v128.store offset=0 (local.get $g) (v128.load offset=0 (i32.add (local.get $f) (i32.mul (local.get $k) (i32.const 96)))))
    (v128.store offset=16 (local.get $g) (v128.load offset=16 (i32.add (local.get $f) (i32.mul (local.get $k) (i32.const 96)))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $mol (i32.lt_u (local.get $k) (local.get $n))))
  (call $u_bend (local.get $n) (local.get $f) (i32.const 96) (local.get $base))
  ;; the rounds
  (local.set $k (i32.const 1))
  (loop $round
    (local.set $m (i32.add (local.get $base) (i32.mul (i32.sub (local.get $k) (i32.const 1)) (i32.const 46080))))
    (local.set $g (i32.add (i32.add (local.get $base) (i32.const 0x100000)) (i32.mul (local.get $k) (i32.const 46080))))
    (call $u_tensor (local.get $n) (local.get $near) (local.get $m) (local.get $g) (i32.const 0) (local.get $w))
    (if (i32.eqz (local.get $near))
      (then
        (call $r_dipoles (local.get $n) (local.get $m) (local.get $g)
          (call $r_off (i32.const 0x400000) (i32.sub (local.get $k) (i32.const 1))))))
    (call $u_bend (local.get $n) (local.get $g) (i32.const 32) (i32.add (local.get $m) (i32.const 46080)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $round (i32.le_u (local.get $k) (local.get $K))))
  ;; P and the q_j
  (local.set $q (i32.add (local.get $base) (i32.const 0x300000)))
  (call $u_zero (local.get $q) (local.get $bytes))
  (local.set $k (i32.const 0))
  (loop $p
    (call $r_more (local.get $q) (i32.add (local.get $base) (i32.mul (local.get $k) (i32.const 46080)))
      (call $r_c (local.get $k)) (local.get $n))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $p (i32.le_u (local.get $k) (local.get $K))))
  (local.set $k (i32.const 0))
  (loop $j
    (local.set $q (i32.add (i32.add (local.get $base) (i32.const 0x200000)) (i32.mul (local.get $k) (i32.const 46080))))
    (call $u_zero (local.get $q) (local.get $bytes))
    (local.set $l (i32.const 0))
    (loop $sum
      (call $r_more (local.get $q) (i32.add (local.get $base) (i32.mul (local.get $l) (i32.const 46080)))
        (call $r_c (i32.add (i32.add (local.get $k) (local.get $l)) (i32.const 1))) (local.get $n))
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (br_if $sum (i32.lt_u (i32.add (local.get $k) (local.get $l)) (local.get $K))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $j (i32.lt_u (local.get $k) (local.get $K))))
  (call $r_shove (local.get $n) (local.get $near) (local.get $base) (local.get $w) (local.get $K))
  (call $r_waters (local.get $n) (local.get $to) (local.get $w) (local.get $first) (local.get $waved) (local.get $base)
    (local.get $eb)))

;; $r_waters(n, to, w, first, waved, base, eb) -> f64: the energy, P at the seat, the axes' turning.
(func $r_waters (param $n i32) (param $to i32) (param $w f64) (param $first i32) (param $waved i32) (param $base i32)
  (param $eb f64) (result f64)
  (local $K i32) (local $i i32) (local $a i32) (local $j i32) (local $l i32) (local $e i32) (local $r i32)
  (local $p i32) (local $g i32) (local $t i32) (local $al f64) (local $s f64) (local $x f64) (local $y f64)
  (local $z f64) (local $oz f64)
  (local.set $K (i32.load offset=256 (global.get $WU5)))
  (local.set $t (i32.add (local.get $base) (i32.const 0x3C0000)))
  (local.set $oz (f64.mul (local.get $w) (f64.load offset=7904 (global.get $UPASS5))))
  (loop $mol
    (local.set $p (i32.add (i32.add (local.get $base) (i32.const 0x300000)) (i32.shl (local.get $i) (i32.const 5))))
    (local.set $g (i32.add (i32.add (local.get $base) (i32.const 0x100000)) (i32.shl (local.get $i) (i32.const 5))))
    (if (local.get $first)
      (then
        (local.set $eb
          (f64.sub (local.get $eb)
            (f64.mul (f64.const 0.5)
              (f64.add
                (f64.add (f64.mul (f64.load offset=0 (local.get $g)) (f64.load offset=0 (local.get $p)))
                  (f64.mul (f64.load offset=8 (local.get $g)) (f64.load offset=8 (local.get $p))))
                (f64.mul (f64.load offset=16 (local.get $g)) (f64.load offset=16 (local.get $p)))))))))
    (call $u_zero (local.get $to) (i32.const 96))
    (f64.store offset=0 (local.get $to) (f64.mul (local.get $w) (f64.load offset=0 (local.get $p))))
    (f64.store offset=8 (local.get $to) (f64.mul (local.get $w) (f64.load offset=8 (local.get $p))))
    (f64.store offset=16 (local.get $to) (f64.mul (local.get $w) (f64.load offset=16 (local.get $p))))
    (local.set $a (i32.const 0))
    (loop $axis
      (local.set $e
        (i32.add (i32.add (global.get $UAXIS5) (i32.mul (local.get $i) (i32.const 96))) (i32.shl (local.get $a) (i32.const 5))))
      (local.set $r
        (i32.add (i32.add (global.get $UTURN5) (i32.mul (local.get $i) (i32.const 96))) (i32.shl (local.get $a) (i32.const 5))))
      (local.set $al (f64.load offset=120 (i32.add (global.get $WU5) (i32.shl (local.get $a) (i32.const 3)))))
      (local.set $l (i32.const 0))
      (loop $order
        (local.set $g
          (i32.add
            (i32.add (i32.add (local.get $base) (i32.const 0x100000)) (i32.shl (local.get $i) (i32.const 5)))
            (i32.mul (local.get $l) (i32.const 46080))))
        (f64.store (i32.add (local.get $t) (i32.shl (local.get $l) (i32.const 3)))
          (f64.mul (local.get $al)
            (f64.add
              (f64.add (f64.mul (f64.load offset=0 (local.get $g)) (f64.load offset=0 (local.get $e)))
                (f64.mul (f64.load offset=8 (local.get $g)) (f64.load offset=8 (local.get $e))))
              (f64.mul (f64.load offset=16 (local.get $g)) (f64.load offset=16 (local.get $e))))))
        (local.set $l (i32.add (local.get $l) (i32.const 1)))
        (br_if $order (i32.le_u (local.get $l) (local.get $K))))
      (local.set $x (f64.const 0.0))
      (local.set $y (f64.const 0.0))
      (local.set $z (f64.const 0.0))
      (local.set $j (i32.const 0))
      (loop $left
        (local.set $s (f64.const 0.0))
        (local.set $l (i32.const 0))
        (loop $right
          (local.set $s
            (f64.add (local.get $s)
              (f64.mul (call $r_c (i32.add (local.get $j) (local.get $l)))
                (f64.load (i32.add (local.get $t) (i32.shl (local.get $l) (i32.const 3)))))))
          (local.set $l (i32.add (local.get $l) (i32.const 1)))
          (br_if $right (i32.le_u (i32.add (local.get $j) (local.get $l)) (local.get $K))))
        (local.set $g
          (i32.add
            (i32.add (i32.add (local.get $base) (i32.const 0x100000)) (i32.shl (local.get $i) (i32.const 5)))
            (i32.mul (local.get $j) (i32.const 46080))))
        (local.set $x (f64.add (local.get $x) (f64.mul (local.get $s) (f64.load offset=0 (local.get $g)))))
        (local.set $y (f64.add (local.get $y) (f64.mul (local.get $s) (f64.load offset=8 (local.get $g)))))
        (local.set $z (f64.add (local.get $z) (f64.mul (local.get $s) (f64.load offset=16 (local.get $g)))))
        (local.set $j (i32.add (local.get $j) (i32.const 1)))
        (br_if $left (i32.le_u (local.get $j) (local.get $K))))
      (f64.store offset=0 (local.get $r) (f64.sub (f64.load offset=0 (local.get $r)) (f64.mul (local.get $w) (local.get $x))))
      (f64.store offset=8 (local.get $r) (f64.sub (f64.load offset=8 (local.get $r)) (f64.mul (local.get $w) (local.get $y))))
      (f64.store offset=16 (local.get $r) (f64.sub (f64.load offset=16 (local.get $r)) (f64.mul (local.get $w) (local.get $z))))
      (local.set $a (i32.add (local.get $a) (i32.const 1)))
      (br_if $axis (i32.lt_u (local.get $a) (i32.const 3))))
    ;; the own clouds that the waves hold are a constant on the axes: P at the seat turns z
    (if (local.get $waved)
      (then
        (f64.store offset=0 (local.get $r) (f64.add (f64.load offset=0 (local.get $r)) (f64.mul (local.get $oz) (f64.load offset=0 (local.get $p)))))
        (f64.store offset=8 (local.get $r) (f64.add (f64.load offset=8 (local.get $r)) (f64.mul (local.get $oz) (f64.load offset=8 (local.get $p)))))
        (f64.store offset=16 (local.get $r) (f64.add (f64.load offset=16 (local.get $r)) (f64.mul (local.get $oz) (f64.load offset=16 (local.get $p)))))))
    (local.set $to (i32.add (local.get $to) (i32.const 96)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $mol (i32.lt_u (local.get $i) (local.get $n))))
  (local.get $eb))

;; $r_lanes(n, wf): the lanes of w M(j) for the waves' pushes, and nothing else. Called once a pass before the columns.
(func $r_lanes (param $n i32) (param $wf f64)
  (local $j i32) (local $a i32) (local $end i32) (local $v v128)
  (local.set $v (f64x2.splat (local.get $wf)))
  (loop $order
    (local.set $a (i32.add (i32.add (global.get $RR5) (i32.const 0x600000)) (i32.mul (local.get $j) (i32.const 36864))))
    (local.set $end
      (call $u_lanes (local.get $n) (i32.add (global.get $RR5) (i32.mul (local.get $j) (i32.const 46080))) (i32.const 32)
        (local.get $a)))
    (loop $word
      (v128.store offset=0 (local.get $a) (f64x2.mul (local.get $v) (v128.load offset=0 (local.get $a))))
      (local.set $a (i32.add (local.get $a) (i32.const 16)))
      (br_if $word (i32.lt_u (local.get $a) (local.get $end))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $order (i32.lt_u (local.get $j) (i32.load offset=256 (global.get $WU5))))))

;; $r_pressed(col, row, half): a column's pushes on the seats: the sums of every q_j, and w M(j) in their field.
(func $r_pressed (param $col i32) (param $row i32) (param $half i32)
  (local $K i32) (local $j i32) (local $l i32) (local $r i32) (local $end i32) (local $to i32) (local $from i32)
  (local $c v128)
  (local.set $K (i32.load offset=256 (global.get $WU5)))
  (local.set $end (i32.add (local.get $row) (i32.mul (i32.load offset=12 (local.get $col)) (i32.const 160))))
  (loop $order
    (local.set $l (i32.const 0))
    (loop $sum
      (local.set $c (f64x2.splat (call $r_c (i32.add (i32.add (local.get $j) (local.get $l)) (i32.const 1)))))
      (local.set $to (call $r_off (i32.const 0x500000) (local.get $j)))
      (local.set $from (call $r_off (i32.const 0x400000) (local.get $l)))
      (local.set $r (local.get $row))
      (loop $wave
        (v128.store offset=0 (i32.add (local.get $r) (local.get $to))
          (f64x2.add
            (select (v128.const f64x2 0.0 0.0) (v128.load offset=0 (i32.add (local.get $r) (local.get $to))) (i32.eqz (local.get $l)))
            (f64x2.mul (local.get $c) (v128.load offset=0 (i32.add (local.get $r) (local.get $from))))))
        (v128.store offset=16 (i32.add (local.get $r) (local.get $to))
          (f64x2.add
            (select (v128.const f64x2 0.0 0.0) (v128.load offset=16 (i32.add (local.get $r) (local.get $to))) (i32.eqz (local.get $l)))
            (f64x2.mul (local.get $c) (v128.load offset=16 (i32.add (local.get $r) (local.get $from))))))
        (local.set $r (i32.add (local.get $r) (i32.const 160)))
        (br_if $wave (i32.lt_u (local.get $r) (local.get $end))))
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (br_if $sum (i32.lt_u (i32.add (local.get $j) (local.get $l)) (local.get $K))))
    (call $u_pressed (local.get $col) (local.get $row) (call $r_off (i32.const 0x500000) (local.get $j)) (i32.const 0)
      (local.get $half)
      (i32.add (i32.add (global.get $RR5) (i32.const 0x600000)) (i32.mul (local.get $j) (i32.const 36864))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $order (i32.lt_u (local.get $j) (local.get $K)))))
