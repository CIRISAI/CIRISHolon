;; 97_atom4.wat -- SPEC_S4: the atom. 64 hydrogen atoms on a periodic lattice (or one molecule), a pair law
;; from the carried curve slot, velocity Verlet, the composite layer and the observer's frame.
;; Hangs on S3's nuclei (NUC3 at $NUC3), reads the tables at $CURVE4 / $EXP4 (generated fragment 98_table4.wat).
;; Header (byte offsets) as in 00_memory.wat. Scratch results of $a_eval travel in the mutable globals below.

(global $gU (mut f64) (f64.const 0.0))
(global $gS (mut f64) (f64.const 0.0))
(global $gC (mut f64) (f64.const 0.0))
(global $a_st (mut i64) (i64.const 0))

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; zero n bytes (n a multiple of 8) at p
(func $a_zero (param $p i32) (param $n i32)
  (local $e i32)
  (local.set $e (i32.add (local.get $p) (local.get $n)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
      (i64.store (local.get $p) (i64.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (br $l))))

(func $a_atom (param $i i32) (result i32)
  (i32.add (global.get $ATOMS4) (i32.mul (local.get $i) (i32.const 48))))

(func $a_fl (param $i i32) (result i32)
  (i32.add (global.get $FLAGS4) (i32.shl (local.get $i) (i32.const 4))))

(func $a_tk (param $i i32) (result i32)
  (i32.add (global.get $TAKEN4) (i32.shl (local.get $i) (i32.const 2))))

(func $a_slot (result i32)
  (i32.add (global.get $CURVE4) (i32.shl (i32.load offset=324 (i32.const 0)) (i32.const 13))))

;; FNV-1a 64 over [p, p + len)
(func $a_fnv (param $p i32) (param $len i32) (result i64)
  (local $h i64) (local $e i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $e (i32.add (local.get $p) (local.get $len)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l)))
  (local.get $h))

;; SPEC_S4 section 5: ledger row (t, tier 4, dir, quantity, price); a post at 256 rows is unreachable
(func $a_post (param $t i64) (param $dir i32) (param $q f64) (param $price f64)
  (local $c i32) (local $row i32)
  (local.set $c (i32.load offset=60 (i32.const 0)))
  (if (i32.ge_u (local.get $c) (i32.const 256)) (then (unreachable)))
  (local.set $row (i32.add (global.get $LEDGER) (i32.shl (local.get $c) (i32.const 5))))
  (i64.store offset=0 (local.get $row) (local.get $t))
  (i32.store offset=8 (local.get $row) (i32.const 4))
  (i32.store offset=12 (local.get $row) (local.get $dir))
  (f64.store offset=16 (local.get $row) (local.get $q))
  (f64.store offset=24 (local.get $row) (local.get $price))
  (i32.store offset=60 (i32.const 0) (i32.add (local.get $c) (i32.const 1))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 3: the exponential

(func $a_exp (export "a_exp") (param $x f64) (result f64)
  (local $kd f64) (local $ki i64) (local $r f64) (local $p f64) (local $j i32) (local $e i64)
  (local $row i32) (local $t f64) (local $y f64)
  (if (f64.le (local.get $x) (f64.const -708.0)) (then (return (f64.const 0.0))))
  (if (f64.gt (local.get $x) (f64.const 709.0)) (then (unreachable)))
  (local.set $kd (f64.nearest (f64.mul (local.get $x) (f64.load (global.get $EXP4)))))
  (local.set $ki (i64.trunc_f64_s (local.get $kd)))
  (local.set $r
    (f64.sub
      (f64.sub (local.get $x) (f64.mul (local.get $kd) (f64.load offset=8 (global.get $EXP4))))
      (f64.mul (local.get $kd) (f64.load offset=16 (global.get $EXP4)))))
  (local.set $j (i32.wrap_i64 (i64.and (local.get $ki) (i64.const 127))))
  (local.set $e (i64.shr_s (local.get $ki) (i64.const 7)))
  ;; p = r + (r*r) * (C2 + r*(C3 + r*(C4 + r*C5)))
  (local.set $p
    (f64.add (local.get $r)
      (f64.mul (f64.mul (local.get $r) (local.get $r))
        (f64.add (f64.load offset=24 (global.get $EXP4))
          (f64.mul (local.get $r)
            (f64.add (f64.load offset=32 (global.get $EXP4))
              (f64.mul (local.get $r)
                (f64.add (f64.load offset=40 (global.get $EXP4))
                  (f64.mul (local.get $r) (f64.load offset=48 (global.get $EXP4)))))))))))
  (local.set $row
    (i32.add (global.get $EXP4) (i32.add (i32.const 64) (i32.shl (local.get $j) (i32.const 4)))))
  (local.set $t (f64.load (local.get $row)))
  ;; y = T + ((T*p) + Tlo)
  (local.set $y
    (f64.add (local.get $t)
      (f64.add (f64.mul (local.get $t) (local.get $p)) (f64.load offset=8 (local.get $row)))))
  (f64.mul (local.get $y)
    (f64.reinterpret_i64
      (i64.shl (i64.add (local.get $e) (i64.const 1023)) (i64.const 52)))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 3: the law. $a_eval(r) leaves (U, S, C) in $gU, $gS, $gC, on the carried slot.

(func $a_eval (param $r f64)
  (local $cb i32) (local $K i32) (local $lo i32) (local $hi i32) (local $mid i32)
  (local $rk f64) (local $dr f64) (local $ex f64) (local $v f64)
  (local $h f64) (local $t f64) (local $t2 f64) (local $t3 f64)
  (local $e0 f64) (local $e1 f64) (local $d0 f64) (local $d1 f64)
  (local $rr i32) (local $ee i32) (local $dd i32) (local $kl i32)
  (local $h00 f64) (local $h10 f64) (local $h01 f64) (local $h11 f64)
  (local $g00 f64) (local $g10 f64) (local $g01 f64) (local $g11 f64)
  (local $c00 f64) (local $c10 f64) (local $c01 f64) (local $c11 f64)
  (local.set $cb (call $a_slot))
  (local.set $K (i32.load (local.get $cb)))
  (local.set $kl (i32.sub (local.get $K) (i32.const 1)))
  (local.set $rk (f64.load offset=128 (local.get $cb)))
  ;; the low tail: r <= r[0]
  (if (f64.le (local.get $r) (local.get $rk))
    (then
      (local.set $dr (f64.sub (local.get $r) (local.get $rk)))
      (if (i32.load offset=560 (i32.const 0))
        (then
          (global.set $gU
            (f64.add (f64.load offset=2176 (local.get $cb))
                     (f64.mul (f64.load offset=4224 (local.get $cb)) (local.get $dr))))
          (global.set $gS (f64.load offset=4224 (local.get $cb)))
          (global.set $gC (f64.const 0.0)))
        (else
          (local.set $ex
            (call $a_exp (f64.mul (f64.neg (f64.load offset=536 (i32.const 0))) (local.get $dr))))
          (local.set $v (f64.mul (f64.load offset=528 (i32.const 0)) (local.get $ex)))
          (global.set $gU (local.get $v))
          (global.set $gS (f64.mul (f64.neg (f64.load offset=536 (i32.const 0))) (local.get $v)))
          (global.set $gC
            (f64.mul (f64.mul (f64.load offset=536 (i32.const 0)) (f64.load offset=536 (i32.const 0)))
                     (local.get $v)))))
      (return)))
  ;; the high tail: r >= r[K-1]
  (local.set $rk
    (f64.load offset=128 (i32.add (local.get $cb) (i32.shl (local.get $kl) (i32.const 3)))))
  (if (f64.ge (local.get $r) (local.get $rk))
    (then
      (local.set $dr (f64.sub (local.get $r) (local.get $rk)))
      (if (i32.load offset=564 (i32.const 0))
        (then
          (global.set $gU
            (f64.add (f64.load offset=2176 (i32.add (local.get $cb) (i32.shl (local.get $kl) (i32.const 3))))
                     (f64.mul
                       (f64.load offset=4224 (i32.add (local.get $cb) (i32.shl (local.get $kl) (i32.const 3))))
                       (local.get $dr))))
          (global.set $gS
            (f64.load offset=4224 (i32.add (local.get $cb) (i32.shl (local.get $kl) (i32.const 3)))))
          (global.set $gC (f64.const 0.0)))
        (else
          (local.set $ex
            (call $a_exp (f64.mul (f64.neg (f64.load offset=552 (i32.const 0))) (local.get $dr))))
          (local.set $v (f64.mul (f64.load offset=544 (i32.const 0)) (local.get $ex)))
          (global.set $gU (local.get $v))
          (global.set $gS (f64.mul (f64.neg (f64.load offset=552 (i32.const 0))) (local.get $v)))
          (global.set $gC
            (f64.mul (f64.mul (f64.load offset=552 (i32.const 0)) (f64.load offset=552 (i32.const 0)))
                     (local.get $v)))))
      (return)))
  ;; inside: binary search, lo = 0, hi = K-1
  (local.set $lo (i32.const 0))
  (local.set $hi (local.get $kl))
  (block $bd
    (loop $bl
      (br_if $bd (i32.le_s (i32.sub (local.get $hi) (local.get $lo)) (i32.const 1)))
      (local.set $mid (i32.shr_u (i32.add (local.get $lo) (local.get $hi)) (i32.const 1)))
      (if (f64.lt (local.get $r)
            (f64.load offset=128 (i32.add (local.get $cb) (i32.shl (local.get $mid) (i32.const 3)))))
        (then (local.set $hi (local.get $mid)))
        (else (local.set $lo (local.get $mid))))
      (br $bl)))
  (local.set $rr (i32.add (local.get $cb) (i32.add (i32.const 128) (i32.shl (local.get $lo) (i32.const 3)))))
  (local.set $ee (i32.add (local.get $cb) (i32.add (i32.const 2176) (i32.shl (local.get $lo) (i32.const 3)))))
  (local.set $dd (i32.add (local.get $cb) (i32.add (i32.const 4224) (i32.shl (local.get $lo) (i32.const 3)))))
  (local.set $e0 (f64.load (local.get $ee)))
  (local.set $e1 (f64.load offset=8 (local.get $ee)))
  (local.set $d0 (f64.load (local.get $dd)))
  (local.set $d1 (f64.load offset=8 (local.get $dd)))
  (local.set $h (f64.sub (f64.load offset=8 (local.get $rr)) (f64.load (local.get $rr))))
  (local.set $t (f64.div (f64.sub (local.get $r) (f64.load (local.get $rr))) (local.get $h)))
  (local.set $t2 (f64.mul (local.get $t) (local.get $t)))
  (local.set $t3 (f64.mul (local.get $t2) (local.get $t)))
  ;; h00 = (2 t3 - 3 t2) + 1 ; h10 = (t3 - 2 t2) + t ; h01 = (-2) t3 + 3 t2 ; h11 = t3 - t2
  (local.set $h00
    (f64.add (f64.sub (f64.mul (f64.const 2.0) (local.get $t3)) (f64.mul (f64.const 3.0) (local.get $t2)))
             (f64.const 1.0)))
  (local.set $h10
    (f64.add (f64.sub (local.get $t3) (f64.mul (f64.const 2.0) (local.get $t2))) (local.get $t)))
  (local.set $h01
    (f64.add (f64.mul (f64.const -2.0) (local.get $t3)) (f64.mul (f64.const 3.0) (local.get $t2))))
  (local.set $h11 (f64.sub (local.get $t3) (local.get $t2)))
  ;; U = ((h00 e0 + (h10 h) d0) + h01 e1) + (h11 h) d1
  (global.set $gU
    (f64.add
      (f64.add
        (f64.add (f64.mul (local.get $h00) (local.get $e0))
                 (f64.mul (f64.mul (local.get $h10) (local.get $h)) (local.get $d0)))
        (f64.mul (local.get $h01) (local.get $e1)))
      (f64.mul (f64.mul (local.get $h11) (local.get $h)) (local.get $d1))))
  ;; g00 = 6 t2 - 6 t ; g10 = (3 t2 - 4 t) + 1 ; g01 = (-6) t2 + 6 t ; g11 = 3 t2 - 2 t
  (local.set $g00
    (f64.sub (f64.mul (f64.const 6.0) (local.get $t2)) (f64.mul (f64.const 6.0) (local.get $t))))
  (local.set $g10
    (f64.add (f64.sub (f64.mul (f64.const 3.0) (local.get $t2)) (f64.mul (f64.const 4.0) (local.get $t)))
             (f64.const 1.0)))
  (local.set $g01
    (f64.add (f64.mul (f64.const -6.0) (local.get $t2)) (f64.mul (f64.const 6.0) (local.get $t))))
  (local.set $g11
    (f64.sub (f64.mul (f64.const 3.0) (local.get $t2)) (f64.mul (f64.const 2.0) (local.get $t))))
  ;; S = (((g00 e0 + g01 e1)/h) + g10 d0) + g11 d1
  (global.set $gS
    (f64.add
      (f64.add
        (f64.div
          (f64.add (f64.mul (local.get $g00) (local.get $e0)) (f64.mul (local.get $g01) (local.get $e1)))
          (local.get $h))
        (f64.mul (local.get $g10) (local.get $d0)))
      (f64.mul (local.get $g11) (local.get $d1))))
  ;; c00 = 12 t - 6 ; c10 = 6 t - 4 ; c01 = (-12) t + 6 ; c11 = 6 t - 2
  (local.set $c00 (f64.sub (f64.mul (f64.const 12.0) (local.get $t)) (f64.const 6.0)))
  (local.set $c10 (f64.sub (f64.mul (f64.const 6.0) (local.get $t)) (f64.const 4.0)))
  (local.set $c01 (f64.add (f64.mul (f64.const -12.0) (local.get $t)) (f64.const 6.0)))
  (local.set $c11 (f64.sub (f64.mul (f64.const 6.0) (local.get $t)) (f64.const 2.0)))
  ;; C = (c00 e0 + c01 e1)/(h h) + (c10 d0 + c11 d1)/h
  (global.set $gC
    (f64.add
      (f64.div
        (f64.add (f64.mul (local.get $c00) (local.get $e0)) (f64.mul (local.get $c01) (local.get $e1)))
        (f64.mul (local.get $h) (local.get $h)))
      (f64.div
        (f64.add (f64.mul (local.get $c10) (local.get $d0)) (f64.mul (local.get $c11) (local.get $d1)))
        (local.get $h)))))

;; U(r) and C(r) alone
(func $a_U (param $r f64) (result f64)
  (call $a_eval (local.get $r))
  (global.get $gU))

(func $a_Cc (param $r f64) (result f64)
  (call $a_eval (local.get $r))
  (global.get $gC))

;; the effective potential u(rho) = U(rho) + l2 / (((2 mu) rho) rho)   (SPEC_S4 section 5, r_out)
(func $a_ueff (param $rho f64) (param $l2 f64) (param $mu f64) (result f64)
  (call $a_eval (local.get $rho))
  (f64.add (global.get $gU)
    (f64.div (local.get $l2)
      (f64.mul (f64.mul (f64.mul (f64.const 2.0) (local.get $mu)) (local.get $rho)) (local.get $rho)))))

;; SPEC_S4 section 3: the tails at a_init (build_extrapolations), from the carried slot
(func $a_tails
  (local $cb i32) (local $kl i32) (local $e f64) (local $d f64) (local $b f64)
  (local.set $cb (call $a_slot))
  (local.set $kl (i32.sub (i32.load (local.get $cb)) (i32.const 1)))
  ;; low: knot 0
  (local.set $e (f64.load offset=2176 (local.get $cb)))
  (local.set $d (f64.load offset=4224 (local.get $cb)))
  (local.set $b (f64.div (f64.neg (local.get $d)) (local.get $e)))
  (f64.store offset=528 (i32.const 0) (local.get $e))
  (f64.store offset=536 (i32.const 0) (local.get $b))
  (i32.store offset=560 (i32.const 0)
    (i32.eqz
      (i32.and
        (i32.and (f64.gt (f64.abs (local.get $e)) (f64.const 0.0)) (f64.gt (local.get $b) (f64.const 0.0)))
        (f64.lt (f64.abs (local.get $b)) (f64.const inf)))))
  ;; high: knot K-1
  (local.set $e (f64.load offset=2176 (i32.add (local.get $cb) (i32.shl (local.get $kl) (i32.const 3)))))
  (local.set $d (f64.load offset=4224 (i32.add (local.get $cb) (i32.shl (local.get $kl) (i32.const 3)))))
  (local.set $b (f64.div (f64.neg (local.get $d)) (local.get $e)))
  (f64.store offset=544 (i32.const 0) (local.get $e))
  (f64.store offset=552 (i32.const 0) (local.get $b))
  (i32.store offset=564 (i32.const 0)
    (i32.eqz
      (i32.and
        (i32.and (f64.gt (f64.abs (local.get $e)) (f64.const 0.0)) (f64.gt (local.get $b) (f64.const 0.0)))
        (f64.lt (f64.abs (local.get $b)) (f64.const inf))))))

;; SPEC_S4 section 3: the minimum image, one axis
(func $a_d1 (param $a f64) (param $b f64) (result f64)
  (local $d f64) (local $q f64) (local $t f64) (local $s f64) (local $rq f64)
  (local.set $d (f64.sub (local.get $b) (local.get $a)))
  (local.set $q (f64.div (local.get $d) (f64.load offset=344 (i32.const 0))))
  (local.set $t (f64.trunc (local.get $q)))
  (local.set $s (f64.sub (local.get $q) (local.get $t)))
  (local.set $rq
    (if (result f64) (f64.ge (local.get $s) (f64.const 0.5))
      (then (f64.add (local.get $t) (f64.const 1.0)))
      (else
        (if (result f64) (f64.le (local.get $s) (f64.const -0.5))
          (then (f64.sub (local.get $t) (f64.const 1.0)))
          (else (local.get $t))))))
  (f64.sub (local.get $d) (f64.mul (f64.load offset=344 (i32.const 0)) (local.get $rq))))

;; SPEC_S4 section 3: periodic wrap, one coordinate
(func $a_wrap (param $x f64) (result f64)
  (block $u
    (loop $l
      (br_if $u (i32.eqz (f64.ge (local.get $x) (f64.load offset=344 (i32.const 0)))))
      (local.set $x (f64.sub (local.get $x) (f64.load offset=344 (i32.const 0))))
      (br $l)))
  (block $v
    (loop $m
      (br_if $v (i32.eqz (f64.lt (local.get $x) (f64.const 0.0))))
      (local.set $x (f64.add (local.get $x) (f64.load offset=344 (i32.const 0))))
      (br $m)))
  (local.get $x))

;; SPEC_S4 section 5: inside(p) for the 3 f64 at p, in the frame box
(func $a_inside (param $p i32) (result i32)
  (i32.and
    (i32.and
      (f64.le (f64.abs (f64.sub (f64.load (local.get $p)) (f64.load offset=384 (i32.const 0))))
              (f64.load offset=408 (i32.const 0)))
      (f64.le (f64.abs (f64.sub (f64.load offset=8 (local.get $p)) (f64.load offset=392 (i32.const 0))))
              (f64.load offset=408 (i32.const 0))))
    (f64.le (f64.abs (f64.sub (f64.load offset=16 (local.get $p)) (f64.load offset=400 (i32.const 0))))
            (f64.load offset=408 (i32.const 0)))))

;; SPEC_S4 section 5: $a_kin = sum (0.5 m)((vx vx + vy vy) + vz vz) from 0.0
(func $a_kin (result f64)
  (local $i i32) (local $p i32) (local $s f64) (local $c f64) (local $n i32)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (local.set $c (f64.mul (f64.const 0.5) (f64.load offset=336 (i32.const 0))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $p (call $a_atom (local.get $i)))
      (local.set $s
        (f64.add (local.get $s)
          (f64.mul (local.get $c)
            (f64.add
              (f64.add
                (f64.mul (f64.load offset=24 (local.get $p)) (f64.load offset=24 (local.get $p)))
                (f64.mul (f64.load offset=32 (local.get $p)) (f64.load offset=32 (local.get $p))))
              (f64.mul (f64.load offset=40 (local.get $p)) (f64.load offset=40 (local.get $p)))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (local.get $s))

;; SPEC_S4 section 5: $a_mom, one axis: sum m v from 0.0
(func $a_mom_ax (param $ax i32) (result f64)
  (local $i i32) (local $s f64) (local $n i32)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $s
        (f64.add (local.get $s)
          (f64.mul (f64.load offset=336 (i32.const 0))
            (f64.load offset=24
              (i32.add (call $a_atom (local.get $i)) (i32.shl (local.get $ax) (i32.const 3)))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (local.get $s))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 5: $a_forces -- the pair sum, the three kinds under the frame, and the post

(func $a_forces
  (local $n i32) (local $i i32) (local $j i32) (local $pi i32) (local $pj i32) (local $qi i32) (local $qj i32)
  (local $fr i32) (local $now i32) (local $was i32) (local $acc i32) (local $in i32) (local $cnt i32)
  (local $dx f64) (local $dy f64) (local $dz f64) (local $r f64) (local $g f64)
  (local $fx f64) (local $fy f64) (local $fz f64)
  (local $pein f64) (local $peout f64) (local $ep f64)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (local.set $fr (i32.load offset=368 (i32.const 0)))
  (call $a_zero (global.get $APAIR4) (i32.const 1536))
  (block $od
    (loop $ol
      (br_if $od (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $pi (call $a_atom (local.get $i)))
      (local.set $qi (i32.add (global.get $APAIR4) (i32.mul (local.get $i) (i32.const 24))))
      (local.set $j (i32.add (local.get $i) (i32.const 1)))
      (block $jd
        (loop $jl
          (br_if $jd (i32.ge_u (local.get $j) (local.get $n)))
          (local.set $pj (call $a_atom (local.get $j)))
          (local.set $qj (i32.add (global.get $APAIR4) (i32.mul (local.get $j) (i32.const 24))))
          (local.set $dx (call $a_d1 (f64.load (local.get $pi)) (f64.load (local.get $pj))))
          (local.set $dy (call $a_d1 (f64.load offset=8 (local.get $pi)) (f64.load offset=8 (local.get $pj))))
          (local.set $dz (call $a_d1 (f64.load offset=16 (local.get $pi)) (f64.load offset=16 (local.get $pj))))
          (local.set $r
            (f64.max
              (f64.sqrt
                (f64.add
                  (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
                  (f64.mul (local.get $dz) (local.get $dz))))
              (f64.const 1e-9)))
          (local.set $acc (i32.const 1))
          (local.set $in (i32.const 0))
          (if (local.get $fr)
            (then
              (local.set $now
                (i32.and (i32.load (call $a_fl (local.get $i))) (i32.load (call $a_fl (local.get $j)))))
              (local.set $was
                (i32.and (i32.load offset=4 (call $a_fl (local.get $i)))
                         (i32.load offset=4 (call $a_fl (local.get $j)))))
              (if (local.get $now)
                (then
                  (local.set $acc (i32.const 0))
                  (i64.store offset=448 (i32.const 0)
                    (i64.add (i64.load offset=448 (i32.const 0)) (i64.const 1)))
                  (if (i32.eqz (local.get $was))
                    (then
                      (local.set $peout (f64.add (local.get $peout) (call $a_U (local.get $r))))
                      (local.set $cnt (i32.add (local.get $cnt) (i32.const 1))))))
                (else
                  (i64.store offset=440 (i32.const 0)
                    (i64.add (i64.load offset=440 (i32.const 0)) (i64.const 1)))
                  (if (local.get $was)
                    (then
                      (local.set $in (i32.const 1))
                      (local.set $cnt (i32.add (local.get $cnt) (i32.const 1)))))))))
          (if (local.get $acc)
            (then
              (call $a_eval (local.get $r))
              (local.set $ep (f64.add (local.get $ep) (global.get $gU)))
              (if (local.get $in)
                (then (local.set $pein (f64.add (local.get $pein) (global.get $gU)))))
              (local.set $g (f64.div (global.get $gS) (local.get $r)))
              (local.set $fx (f64.mul (local.get $g) (local.get $dx)))
              (local.set $fy (f64.mul (local.get $g) (local.get $dy)))
              (local.set $fz (f64.mul (local.get $g) (local.get $dz)))
              (f64.store (local.get $qi) (f64.add (f64.load (local.get $qi)) (local.get $fx)))
              (f64.store offset=8 (local.get $qi) (f64.add (f64.load offset=8 (local.get $qi)) (local.get $fy)))
              (f64.store offset=16 (local.get $qi) (f64.add (f64.load offset=16 (local.get $qi)) (local.get $fz)))
              (f64.store (local.get $qj) (f64.sub (f64.load (local.get $qj)) (local.get $fx)))
              (f64.store offset=8 (local.get $qj) (f64.sub (f64.load offset=8 (local.get $qj)) (local.get $fy)))
              (f64.store offset=16 (local.get $qj) (f64.sub (f64.load offset=16 (local.get $qj)) (local.get $fz)))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $jl)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $ol)))
  (f64.store offset=424 (i32.const 0) (local.get $ep))
  (if (local.get $fr)
    (then
      (f64.store offset=432 (i32.const 0)
        (f64.add (f64.load offset=432 (i32.const 0)) (f64.sub (local.get $pein) (local.get $peout))))
      (if (local.get $cnt)
        (then
          (call $a_post (i64.load offset=352 (i32.const 0)) (i32.const 3)
            (f64.sub (local.get $pein) (local.get $peout))
            (f64.convert_i32_s (local.get $cnt)))))
      ;; coarse_prev <- coarse
      (local.set $i (i32.const 0))
      (block $cd
        (loop $cl
          (br_if $cd (i32.ge_u (local.get $i) (local.get $n)))
          (i32.store offset=4 (call $a_fl (local.get $i)) (i32.load (call $a_fl (local.get $i))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $cl))))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 5: the half kick. Fine or unframed: v += hk (f + 0.0). Coarse: the composite as one.

(func $a_kick
  (local $n i32) (local $i i32) (local $m i32) (local $g i32) (local $p i32) (local $q i32)
  (local $fr i32) (local $hk f64) (local $mt f64) (local $fx f64) (local $fy f64) (local $fz f64)
  (local $ax f64) (local $ay f64) (local $az f64)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (local.set $fr (i32.load offset=368 (i32.const 0)))
  (local.set $hk
    (f64.div (f64.mul (f64.const 0.5) (f64.load offset=328 (i32.const 0))) (f64.load offset=336 (i32.const 0))))
  (call $a_zero (global.get $TAKEN4) (i32.const 256))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
      (block $c
        (local.set $p (call $a_atom (local.get $i)))
        (local.set $q (i32.add (global.get $APAIR4) (i32.mul (local.get $i) (i32.const 24))))
        (if (i32.or (i32.eqz (local.get $fr)) (i32.eqz (i32.load (call $a_fl (local.get $i)))))
          (then
            (f64.store offset=24 (local.get $p)
              (f64.add (f64.load offset=24 (local.get $p))
                       (f64.mul (local.get $hk) (f64.add (f64.load (local.get $q)) (f64.const 0.0)))))
            (f64.store offset=32 (local.get $p)
              (f64.add (f64.load offset=32 (local.get $p))
                       (f64.mul (local.get $hk) (f64.add (f64.load offset=8 (local.get $q)) (f64.const 0.0)))))
            (f64.store offset=40 (local.get $p)
              (f64.add (f64.load offset=40 (local.get $p))
                       (f64.mul (local.get $hk) (f64.add (f64.load offset=16 (local.get $q)) (f64.const 0.0)))))
            (br $c)))
        ;; a coarse atom: skip if already done with its composite
        (br_if $c (i32.load (call $a_tk (local.get $i))))
        (local.set $g (i32.load offset=8 (call $a_fl (local.get $i))))
        (local.set $fx (f64.const 0.0))
        (local.set $fy (f64.const 0.0))
        (local.set $fz (f64.const 0.0))
        (local.set $mt (f64.const 0.0))
        (if (i32.lt_s (local.get $g) (i32.const 0))
          (then
            (local.set $fx (f64.add (local.get $fx) (f64.add (f64.load (local.get $q)) (f64.const 0.0))))
            (local.set $fy (f64.add (local.get $fy) (f64.add (f64.load offset=8 (local.get $q)) (f64.const 0.0))))
            (local.set $fz (f64.add (local.get $fz) (f64.add (f64.load offset=16 (local.get $q)) (f64.const 0.0))))
            (local.set $mt (f64.add (local.get $mt) (f64.load offset=336 (i32.const 0)))))
          (else
            ;; members: every atom m ascending with group[m] = g and coarse[m]
            (local.set $m (i32.const 0))
            (block $md
              (loop $ml
                (br_if $md (i32.ge_u (local.get $m) (local.get $n)))
                (if (i32.and
                      (i32.eq (i32.load offset=8 (call $a_fl (local.get $m))) (local.get $g))
                      (i32.load (call $a_fl (local.get $m))))
                  (then
                    (local.set $q (i32.add (global.get $APAIR4) (i32.mul (local.get $m) (i32.const 24))))
                    (local.set $fx (f64.add (local.get $fx) (f64.add (f64.load (local.get $q)) (f64.const 0.0))))
                    (local.set $fy (f64.add (local.get $fy) (f64.add (f64.load offset=8 (local.get $q)) (f64.const 0.0))))
                    (local.set $fz (f64.add (local.get $fz) (f64.add (f64.load offset=16 (local.get $q)) (f64.const 0.0))))
                    (local.set $mt (f64.add (local.get $mt) (f64.load offset=336 (i32.const 0))))))
                (local.set $m (i32.add (local.get $m) (i32.const 1)))
                (br $ml)))))
        (local.set $ax (f64.mul (f64.div (f64.mul (f64.const 0.5) (f64.load offset=328 (i32.const 0))) (local.get $mt)) (local.get $fx)))
        (local.set $ay (f64.mul (f64.div (f64.mul (f64.const 0.5) (f64.load offset=328 (i32.const 0))) (local.get $mt)) (local.get $fy)))
        (local.set $az (f64.mul (f64.div (f64.mul (f64.const 0.5) (f64.load offset=328 (i32.const 0))) (local.get $mt)) (local.get $fz)))
        (if (i32.lt_s (local.get $g) (i32.const 0))
          (then
            (local.set $p (call $a_atom (local.get $i)))
            (f64.store offset=24 (local.get $p) (f64.add (f64.load offset=24 (local.get $p)) (local.get $ax)))
            (f64.store offset=32 (local.get $p) (f64.add (f64.load offset=32 (local.get $p)) (local.get $ay)))
            (f64.store offset=40 (local.get $p) (f64.add (f64.load offset=40 (local.get $p)) (local.get $az)))
            (i32.store (call $a_tk (local.get $i)) (i32.const 1)))
          (else
            (local.set $m (i32.const 0))
            (block $nd
              (loop $nl
                (br_if $nd (i32.ge_u (local.get $m) (local.get $n)))
                (if (i32.and
                      (i32.eq (i32.load offset=8 (call $a_fl (local.get $m))) (local.get $g))
                      (i32.load (call $a_fl (local.get $m))))
                  (then
                    (local.set $p (call $a_atom (local.get $m)))
                    (f64.store offset=24 (local.get $p) (f64.add (f64.load offset=24 (local.get $p)) (local.get $ax)))
                    (f64.store offset=32 (local.get $p) (f64.add (f64.load offset=32 (local.get $p)) (local.get $ay)))
                    (f64.store offset=40 (local.get $p) (f64.add (f64.load offset=40 (local.get $p)) (local.get $az)))
                    (i32.store (call $a_tk (local.get $m)) (i32.const 1))))
                (local.set $m (i32.add (local.get $m) (i32.const 1)))
                (br $nl))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 5: $a_refresh -- coarsen and refine, closed or refused

(func $a_refresh
  (local $n i32) (local $i i32) (local $s i32) (local $rp i32) (local $m0 i32) (local $m1 i32)
  (local $f0 i32) (local $f1 i32) (local $g i32) (local $fi i32) (local $ci i32)
  (local $gc i32) (local $gf i32) (local $ma i32) (local $mb i32) (local $cm i32) (local $q i32)
  (local $mem i32) (local $p i32) (local $tc i32) (local $tf i32) (local $dir i32)
  (local $before f64) (local $px f64) (local $py f64) (local $pz f64) (local $mt f64)
  (local $vx f64) (local $vy f64) (local $vz f64) (local $de f64) (local $rv i32)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  ;; fine[i] = inside(p_i); group <- -1
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $i) (local.get $n)))
      (i32.store offset=12 (call $a_fl (local.get $i)) (call $a_inside (call $a_atom (local.get $i))))
      (i32.store offset=8 (call $a_fl (local.get $i)) (i32.const -1))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l1)))
  ;; the live rows: group, and the straddle rule
  (block $d2
    (loop $l2
      (br_if $d2 (i32.ge_u (local.get $s) (i32.const 64)))
      (local.set $rp (i32.add (global.get $ROWS4) (i32.mul (local.get $s) (i32.const 48))))
      (if (i32.load (local.get $rp))
        (then
          (local.set $m0 (i32.load offset=4 (local.get $rp)))
          (local.set $m1 (i32.load offset=8 (local.get $rp)))
          (i32.store offset=8 (call $a_fl (local.get $m0)) (local.get $s))
          (i32.store offset=8 (call $a_fl (local.get $m1)) (local.get $s))
          (local.set $f0 (i32.load offset=12 (call $a_fl (local.get $m0))))
          (local.set $f1 (i32.load offset=12 (call $a_fl (local.get $m1))))
          (if (i32.ne (local.get $f0) (local.get $f1))
            (then
              (i32.store offset=464 (i32.const 0)
                (i32.add (i32.load offset=464 (i32.const 0)) (i32.const 1)))))
          (if (i32.or (local.get $f0) (local.get $f1))
            (then
              (i32.store offset=12 (call $a_fl (local.get $m0)) (i32.const 1))
              (i32.store offset=12 (call $a_fl (local.get $m1)) (i32.const 1))))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $l2)))
  (local.set $before
    (f64.add (f64.load offset=416 (i32.const 0)) (f64.load offset=424 (i32.const 0))))
  (call $a_zero (global.get $TAKEN4) (i32.const 256))
  (local.set $i (i32.const 0))
  (block $d3
    (loop $l3
      (br_if $d3 (i32.ge_u (local.get $i) (local.get $n)))
      (block $c
        (br_if $c (i32.load (call $a_tk (local.get $i))))
        (local.set $fi (i32.load offset=12 (call $a_fl (local.get $i))))
        (local.set $ci (i32.load (call $a_fl (local.get $i))))
        (local.set $gc (i32.and (i32.eqz (local.get $fi)) (i32.eqz (local.get $ci))))
        (local.set $gf (i32.and (local.get $fi) (local.get $ci)))
        (if (i32.eqz (i32.or (local.get $gc) (local.get $gf)))
          (then
            (i32.store (call $a_tk (local.get $i)) (i32.const 1))
            (br $c)))
        (local.set $g (i32.load offset=8 (call $a_fl (local.get $i))))
        (if (i32.lt_s (local.get $g) (i32.const 0))
          (then
            (local.set $ma (local.get $i))
            (local.set $mb (local.get $i))
            (local.set $cm (i32.const 1)))
          (else
            (local.set $rp (i32.add (global.get $ROWS4) (i32.mul (local.get $g) (i32.const 48))))
            (local.set $ma (i32.load offset=4 (local.get $rp)))
            (local.set $mb (i32.load offset=8 (local.get $rp)))
            (local.set $cm (i32.const 2))))
        (if (local.get $gc)
          (then
            ;; COARSEN
            (local.set $px (f64.const 0.0))
            (local.set $py (f64.const 0.0))
            (local.set $pz (f64.const 0.0))
            (local.set $mt (f64.const 0.0))
            (local.set $q (i32.const 0))
            (block $qd
              (loop $ql
                (br_if $qd (i32.ge_u (local.get $q) (local.get $cm)))
                (local.set $mem (select (local.get $ma) (local.get $mb) (i32.eqz (local.get $q))))
                (local.set $p (call $a_atom (local.get $mem)))
                (local.set $px (f64.add (local.get $px) (f64.mul (f64.load offset=336 (i32.const 0)) (f64.load offset=24 (local.get $p)))))
                (local.set $py (f64.add (local.get $py) (f64.mul (f64.load offset=336 (i32.const 0)) (f64.load offset=32 (local.get $p)))))
                (local.set $pz (f64.add (local.get $pz) (f64.mul (f64.load offset=336 (i32.const 0)) (f64.load offset=40 (local.get $p)))))
                (local.set $mt (f64.add (local.get $mt) (f64.load offset=336 (i32.const 0))))
                (local.set $q (i32.add (local.get $q) (i32.const 1)))
                (br $ql)))
            (local.set $vx (f64.div (local.get $px) (local.get $mt)))
            (local.set $vy (f64.div (local.get $py) (local.get $mt)))
            (local.set $vz (f64.div (local.get $pz) (local.get $mt)))
            (local.set $q (i32.const 0))
            (block $rd
              (loop $rl
                (br_if $rd (i32.ge_u (local.get $q) (local.get $cm)))
                (local.set $mem (select (local.get $ma) (local.get $mb) (i32.eqz (local.get $q))))
                (local.set $p (call $a_atom (local.get $mem)))
                (local.set $rv (i32.add (global.get $RELV4) (i32.mul (local.get $mem) (i32.const 24))))
                (f64.store (local.get $rv) (f64.sub (f64.load offset=24 (local.get $p)) (local.get $vx)))
                (f64.store offset=8 (local.get $rv) (f64.sub (f64.load offset=32 (local.get $p)) (local.get $vy)))
                (f64.store offset=16 (local.get $rv) (f64.sub (f64.load offset=40 (local.get $p)) (local.get $vz)))
                (f64.store offset=24 (local.get $p) (local.get $vx))
                (f64.store offset=32 (local.get $p) (local.get $vy))
                (f64.store offset=40 (local.get $p) (local.get $vz))
                (i32.store (call $a_fl (local.get $mem)) (i32.const 1))
                (i32.store (call $a_tk (local.get $mem)) (i32.const 1))
                (local.set $tc (i32.add (local.get $tc) (i32.const 1)))
                (local.set $q (i32.add (local.get $q) (i32.const 1)))
                (br $rl))))
          (else
            ;; REFINE
            (local.set $q (i32.const 0))
            (block $fd
              (loop $fl
                (br_if $fd (i32.ge_u (local.get $q) (local.get $cm)))
                (local.set $mem (select (local.get $ma) (local.get $mb) (i32.eqz (local.get $q))))
                (local.set $p (call $a_atom (local.get $mem)))
                (local.set $rv (i32.add (global.get $RELV4) (i32.mul (local.get $mem) (i32.const 24))))
                (f64.store offset=24 (local.get $p) (f64.add (f64.load offset=24 (local.get $p)) (f64.load (local.get $rv))))
                (f64.store offset=32 (local.get $p) (f64.add (f64.load offset=32 (local.get $p)) (f64.load offset=8 (local.get $rv))))
                (f64.store offset=40 (local.get $p) (f64.add (f64.load offset=40 (local.get $p)) (f64.load offset=16 (local.get $rv))))
                (f64.store (local.get $rv) (f64.const 0.0))
                (f64.store offset=8 (local.get $rv) (f64.const 0.0))
                (f64.store offset=16 (local.get $rv) (f64.const 0.0))
                (i32.store (call $a_fl (local.get $mem)) (i32.const 0))
                (i32.store (call $a_tk (local.get $mem)) (i32.const 1))
                (local.set $tf (i32.add (local.get $tf) (i32.const 1)))
                (local.set $q (i32.add (local.get $q) (i32.const 1)))
                (br $fl))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l3)))
  (if (i32.gt_u (i32.add (local.get $tc) (local.get $tf)) (i32.const 0))
    (then
      (f64.store offset=416 (i32.const 0) (call $a_kin))
      (local.set $de
        (f64.sub (f64.add (f64.load offset=416 (i32.const 0)) (f64.load offset=424 (i32.const 0)))
                 (local.get $before)))
      (f64.store offset=432 (i32.const 0) (f64.add (f64.load offset=432 (i32.const 0)) (local.get $de)))
      (i64.store offset=456 (i32.const 0)
        (i64.add (i64.load offset=456 (i32.const 0))
                 (i64.extend_i32_u (i32.add (local.get $tc) (local.get $tf)))))
      (local.set $dir
        (if (result i32) (i32.eqz (local.get $tf))
          (then (i32.const 1))
          (else (if (result i32) (i32.eqz (local.get $tc)) (then (i32.const 2)) (else (i32.const 4))))))
      (call $a_post (i64.load offset=352 (i32.const 0)) (local.get $dir) (local.get $de)
        (f64.convert_i32_u (i32.add (local.get $tc) (local.get $tf)))))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 5: the step

(func $a_step
  (local $i i32) (local $n i32) (local $p i32) (local $dt f64) (local $d f64)
  (if (i32.load offset=368 (i32.const 0)) (then (call $a_refresh)))
  (call $a_kick)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (local.set $dt (f64.load offset=328 (i32.const 0)))
  (block $dd
    (loop $dl
      (br_if $dd (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $p (call $a_atom (local.get $i)))
      (f64.store (local.get $p)
        (call $a_wrap (f64.add (f64.load (local.get $p)) (f64.mul (local.get $dt) (f64.load offset=24 (local.get $p))))))
      (f64.store offset=8 (local.get $p)
        (call $a_wrap (f64.add (f64.load offset=8 (local.get $p)) (f64.mul (local.get $dt) (f64.load offset=32 (local.get $p))))))
      (f64.store offset=16 (local.get $p)
        (call $a_wrap (f64.add (f64.load offset=16 (local.get $p)) (f64.mul (local.get $dt) (f64.load offset=40 (local.get $p))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $dl)))
  (call $a_forces)
  (call $a_kick)
  (f64.store offset=416 (i32.const 0) (call $a_kin))
  (i64.store offset=352 (i32.const 0) (i64.add (i64.load offset=352 (i32.const 0)) (i64.const 1)))
  (local.set $d
    (f64.abs
      (f64.sub
        (f64.sub (f64.add (f64.load offset=416 (i32.const 0)) (f64.load offset=424 (i32.const 0)))
                 (f64.load offset=432 (i32.const 0)))
        (f64.load offset=504 (i32.const 0)))))
  (f64.store offset=512 (i32.const 0) (f64.max (f64.load offset=512 (i32.const 0)) (local.get $d))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 5: the reading of every pair ($a_close's first part); also run by a_init

;; r_out (table.rs:520) for the pair at distance r, e_rel e, l2, reduced mass mu
(func $a_rout (param $r f64) (param $e f64) (param $l2 f64) (param $mu f64) (result f64)
  (local $lo f64) (local $hi f64) (local $mid f64) (local $it i32) (local $found i32)
  (if (f64.ge (local.get $e) (f64.const 0.0)) (then (return (f64.const inf))))
  (local.set $lo (f64.max (local.get $r) (f64.load offset=128 (call $a_slot))))
  (if (f64.gt (call $a_ueff (local.get $lo) (local.get $l2) (local.get $mu)) (local.get $e))
    (then (return (local.get $lo))))
  (local.set $hi (f64.mul (f64.const 2.0) (local.get $lo)))
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $it) (i32.const 64)))
      (br_if $sd (f64.gt (local.get $hi) (f64.const 200.0)))
      (if (f64.gt (call $a_ueff (local.get $hi) (local.get $l2) (local.get $mu)) (local.get $e))
        (then (local.set $found (i32.const 1)) (br $sd)))
      (local.set $lo (local.get $hi))
      (local.set $hi (f64.mul (local.get $hi) (f64.const 1.5)))
      (local.set $it (i32.add (local.get $it) (i32.const 1)))
      (br $sl)))
  (if (i32.eqz (local.get $found)) (then (return (f64.const inf))))
  (local.set $it (i32.const 0))
  (block $bd
    (loop $bl
      (br_if $bd (i32.ge_u (local.get $it) (i32.const 80)))
      (local.set $mid (f64.mul (f64.const 0.5) (f64.add (local.get $lo) (local.get $hi))))
      (if (f64.gt (call $a_ueff (local.get $mid) (local.get $l2) (local.get $mu)) (local.get $e))
        (then (local.set $hi (local.get $mid)))
        (else (local.set $lo (local.get $mid))))
      (local.set $it (i32.add (local.get $it) (i32.const 1)))
      (br $bl)))
  (f64.mul (f64.const 0.5) (f64.add (local.get $lo) (local.get $hi))))

(func $a_readings
  (local $n i32) (local $i i32) (local $j i32) (local $k i32) (local $pi i32) (local $pj i32) (local $rd i32)
  (local $dx f64) (local $dy f64) (local $dz f64) (local $wx f64) (local $wy f64) (local $wz f64)
  (local $mu f64) (local $ke f64) (local $r f64) (local $er f64) (local $lx f64) (local $ly f64) (local $lz f64)
  (local $l2 f64) (local $ro f64)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (local.set $mu
    (f64.div (f64.mul (f64.load offset=336 (i32.const 0)) (f64.load offset=336 (i32.const 0)))
             (f64.add (f64.load offset=336 (i32.const 0)) (f64.load offset=336 (i32.const 0)))))
  (block $od
    (loop $ol
      (br_if $od (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $pi (call $a_atom (local.get $i)))
      (local.set $j (i32.add (local.get $i) (i32.const 1)))
      (block $jd
        (loop $jl
          (br_if $jd (i32.ge_u (local.get $j) (local.get $n)))
          (local.set $pj (call $a_atom (local.get $j)))
          (local.set $rd (i32.add (global.get $READ4) (i32.shl (local.get $k) (i32.const 4))))
          (local.set $dx (call $a_d1 (f64.load (local.get $pi)) (f64.load (local.get $pj))))
          (local.set $dy (call $a_d1 (f64.load offset=8 (local.get $pi)) (f64.load offset=8 (local.get $pj))))
          (local.set $dz (call $a_d1 (f64.load offset=16 (local.get $pi)) (f64.load offset=16 (local.get $pj))))
          (local.set $r
            (f64.max
              (f64.sqrt
                (f64.add
                  (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
                  (f64.mul (local.get $dz) (local.get $dz))))
              (f64.const 1e-9)))
          (local.set $wx (f64.sub (f64.load offset=24 (local.get $pj)) (f64.load offset=24 (local.get $pi))))
          (local.set $wy (f64.sub (f64.load offset=32 (local.get $pj)) (f64.load offset=32 (local.get $pi))))
          (local.set $wz (f64.sub (f64.load offset=40 (local.get $pj)) (f64.load offset=40 (local.get $pi))))
          (local.set $ke
            (f64.mul (f64.mul (f64.const 0.5) (local.get $mu))
              (f64.add
                (f64.add (f64.mul (local.get $wx) (local.get $wx)) (f64.mul (local.get $wy) (local.get $wy)))
                (f64.mul (local.get $wz) (local.get $wz)))))
          (local.set $er (f64.add (local.get $ke) (call $a_U (local.get $r))))
          (local.set $lx (f64.mul (local.get $mu)
            (f64.sub (f64.mul (local.get $dy) (local.get $wz)) (f64.mul (local.get $dz) (local.get $wy)))))
          (local.set $ly (f64.mul (local.get $mu)
            (f64.sub (f64.mul (local.get $dz) (local.get $wx)) (f64.mul (local.get $dx) (local.get $wz)))))
          (local.set $lz (f64.mul (local.get $mu)
            (f64.sub (f64.mul (local.get $dx) (local.get $wy)) (f64.mul (local.get $dy) (local.get $wx)))))
          (local.set $l2
            (f64.add
              (f64.add (f64.mul (local.get $lx) (local.get $lx)) (f64.mul (local.get $ly) (local.get $ly)))
              (f64.mul (local.get $lz) (local.get $lz))))
          (local.set $ro (call $a_rout (local.get $r) (local.get $er) (local.get $l2) (local.get $mu)))
          (f64.store (local.get $rd) (local.get $er))
          (i32.store offset=8 (local.get $rd)
            (i32.and (f64.lt (local.get $er) (f64.const 0.0)) (f64.lt (local.get $r) (local.get $ro))))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $jl)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $ol))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 3: $a_envelope -- dt is refined, not fixed

(func $a_envelope
  (local $n i32) (local $np i32) (local $k i32) (local $cb i32) (local $K i32) (local $i i32) (local $it i32)
  (local $skip i32)
  (local $e f64) (local $er f64) (local $hi f64) (local $lo f64) (local $nx f64) (local $a f64) (local $b f64)
  (local $mid f64) (local $rin f64) (local $kk f64) (local $ri f64) (local $om f64) (local $dt f64) (local $mu0 f64)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (local.set $np (i32.shr_u (i32.mul (local.get $n) (i32.sub (local.get $n) (i32.const 1))) (i32.const 1)))
  (local.set $e (f64.load offset=576 (i32.const 0)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $k) (local.get $np)))
      (local.set $er (f64.load (i32.add (global.get $READ4) (i32.shl (local.get $k) (i32.const 4)))))
      (if (f64.gt (local.get $er) (local.get $e)) (then (local.set $e (local.get $er))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  (if (i32.and (f64.le (local.get $e) (f64.load offset=576 (i32.const 0)))
               (f64.gt (f64.load offset=584 (i32.const 0)) (f64.const 0.0)))
    (then (return)))
  (f64.store offset=576 (i32.const 0) (local.get $e))
  (local.set $cb (call $a_slot))
  (local.set $K (i32.load (local.get $cb)))
  (local.set $mu0 (f64.mul (f64.const 0.5) (f64.load offset=336 (i32.const 0))))
  ;; inner turning point (table.rs:446)
  (local.set $hi (f64.max (f64.load offset=8 (local.get $cb)) (f64.load offset=128 (local.get $cb))))
  (local.set $lo (local.get $hi))
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $it) (i32.const 200)))
      (local.set $nx (f64.mul (local.get $lo) (f64.const 0.9)))
      (if (f64.lt (local.get $nx) (f64.const 1e-4))
        (then (local.set $rin (local.get $nx)) (local.set $skip (i32.const 1)) (br $sd)))
      (if (f64.gt (call $a_U (local.get $nx)) (local.get $e))
        (then (local.set $lo (local.get $nx)) (br $sd)))
      (local.set $lo (local.get $nx))
      (local.set $it (i32.add (local.get $it) (i32.const 1)))
      (br $sl)))
  (if (i32.eqz (local.get $skip))
    (then
      (local.set $a (local.get $lo))
      (local.set $b (local.get $hi))
      (local.set $it (i32.const 0))
      (block $bd
        (loop $bl
          (br_if $bd (i32.ge_u (local.get $it) (i32.const 80)))
          (local.set $mid (f64.mul (f64.const 0.5) (f64.add (local.get $a) (local.get $b))))
          (if (f64.gt (call $a_U (local.get $mid)) (local.get $e))
            (then (local.set $a (local.get $mid)))
            (else (local.set $b (local.get $mid))))
          (local.set $it (i32.add (local.get $it) (i32.const 1)))
          (br $bl)))
      (local.set $rin (f64.mul (f64.const 0.5) (f64.add (local.get $a) (local.get $b))))))
  ;; the stiffness envelope (table.rs:494)
  (local.set $kk (f64.abs (call $a_Cc (local.get $rin))))
  (local.set $i (i32.const 0))
  (block $ed
    (loop $el
      (br_if $ed (i32.ge_u (local.get $i) (local.get $K)))
      (local.set $ri (f64.load offset=128 (i32.add (local.get $cb) (i32.shl (local.get $i) (i32.const 3)))))
      (if (f64.ge (local.get $ri) (local.get $rin))
        (then
          (local.set $kk (f64.max (local.get $kk) (f64.abs (call $a_Cc (local.get $ri)))))
          (if (i32.gt_u (local.get $i) (i32.const 0))
            (then
              (local.set $kk
                (f64.max (local.get $kk)
                  (f64.abs (call $a_Cc (f64.sub (local.get $ri) (f64.const 1e-9))))))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $el)))
  (f64.store offset=584 (i32.const 0) (local.get $kk))
  (local.set $om (f64.sqrt (f64.div (local.get $kk) (local.get $mu0))))
  (local.set $dt (f64.load offset=568 (i32.const 0)))
  (if (f64.gt (local.get $om) (f64.const 0.0))
    (then
      (local.set $it (i32.const 0))
      (block $hd
        (loop $hl
          (br_if $hd (i32.ge_u (local.get $it) (i32.const 20)))
          (br_if $hd (f64.le (f64.mul (local.get $om) (local.get $dt))
                             (f64.div (f64.const 0x1.921fb54442d18p2) (f64.const 64.0))))
          (local.set $dt (f64.mul (local.get $dt) (f64.const 0.5)))
          (local.set $it (i32.add (local.get $it) (i32.const 1)))
          (br $hl)))))
  (f64.store offset=328 (i32.const 0) (local.get $dt)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 5: the composite layer (HolonLayer::step_boundary), on the readings

;; decode pair index k into i | (j << 8), pairs ordered i outer, j inner
(func $a_pair (param $k i32) (result i32)
  (local $n i32) (local $i i32) (local $base i32)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (block $d
    (loop $l
      (br_if $d (i32.lt_u (i32.sub (local.get $k) (local.get $base))
                          (i32.sub (i32.sub (local.get $n) (i32.const 1)) (local.get $i))))
      (local.set $base (i32.add (local.get $base) (i32.sub (i32.sub (local.get $n) (i32.const 1)) (local.get $i))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (i32.or (local.get $i)
    (i32.shl
      (i32.add (i32.add (local.get $i) (i32.const 1)) (i32.sub (local.get $k) (local.get $base)))
      (i32.const 8))))

(func $a_layer
  (local $n i32) (local $np i32) (local $k i32) (local $cp i32) (local $rd i32) (local $rp i32)
  (local $b i32) (local $row i32) (local $i i32) (local $j i32) (local $x i32) (local $y i32) (local $mn i32)
  (local $cnt i32) (local $pk i32) (local $s i32) (local $t i32) (local $old i32) (local $found i32)
  (local $scale f64) (local $er f64) (local $df f64)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (local.set $np (i32.shr_u (i32.mul (local.get $n) (i32.sub (local.get $n) (i32.const 1))) (i32.const 1)))
  (local.set $scale (f64.abs (f64.load offset=16 (call $a_slot))))
  ;; (1) per pair: defect, dwell
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $k) (local.get $np)))
      (local.set $cp (i32.add (global.get $CAND4) (i32.shl (local.get $k) (i32.const 5))))
      (local.set $rd (i32.add (global.get $READ4) (i32.shl (local.get $k) (i32.const 4))))
      (local.set $er (f64.load (local.get $rd)))
      (local.set $b (i32.load offset=8 (local.get $rd)))
      (if (i32.load offset=28 (local.get $cp))
        (then
          (local.set $df
            (f64.div (f64.abs (f64.sub (local.get $er) (f64.load (local.get $cp)))) (local.get $scale))))
        (else (local.set $df (f64.const inf))))
      (f64.store offset=8 (local.get $cp) (local.get $df))
      (f64.store (local.get $cp) (local.get $er))
      (i32.store offset=28 (local.get $cp) (i32.const 1))
      (if (local.get $b)
        (then
          (local.set $old (i32.load offset=20 (local.get $cp)))
          (i32.store offset=20 (local.get $cp)
            (i32.add (local.get $old) (i32.lt_u (local.get $old) (i32.const 255))))
          (i32.store offset=24 (local.get $cp) (i32.const 0)))
        (else
          (local.set $old (i32.load offset=24 (local.get $cp)))
          (i32.store offset=24 (local.get $cp)
            (i32.add (local.get $old) (i32.lt_u (local.get $old) (i32.const 255))))
          (i32.store offset=20 (local.get $cp) (i32.const 0))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l1)))
  ;; (2) pairs with rows: carry the reading, retire on dwell_u >= 3
  (local.set $k (i32.const 0))
  (block $d2
    (loop $l2
      (br_if $d2 (i32.ge_u (local.get $k) (local.get $np)))
      (local.set $cp (i32.add (global.get $CAND4) (i32.shl (local.get $k) (i32.const 5))))
      (local.set $row (i32.load offset=16 (local.get $cp)))
      (if (i32.ge_s (local.get $row) (i32.const 0))
        (then
          (local.set $rp (i32.add (global.get $ROWS4) (i32.mul (local.get $row) (i32.const 48))))
          (local.set $df (f64.load offset=8 (local.get $cp)))
          (f64.store offset=16 (local.get $rp)
            (f64.load (i32.add (global.get $READ4) (i32.shl (local.get $k) (i32.const 4)))))
          (f64.store offset=24 (local.get $rp) (local.get $df))
          (if (f64.lt (f64.abs (local.get $df)) (f64.const inf))
            (then
              (f64.store offset=32 (local.get $rp)
                (f64.max (f64.load offset=32 (local.get $rp)) (local.get $df)))))
          (if (i32.ge_u (i32.load offset=24 (local.get $cp)) (i32.const 3))
            (then
              (i32.store (local.get $rp) (i32.const 0))
              (i32.store offset=16 (local.get $cp) (i32.const -1))
              (i32.store offset=376 (i32.const 0)
                (i32.sub (i32.load offset=376 (i32.const 0)) (i32.const 1)))))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l2)))
  ;; (3) TAKEN4 from the pairs with rows; ELIG4 the eligible, sorted by e_rel
  (call $a_zero (global.get $TAKEN4) (i32.const 256))
  (local.set $k (i32.const 0))
  (local.set $cnt (i32.const 0))
  (block $d3
    (loop $l3
      (br_if $d3 (i32.ge_u (local.get $k) (local.get $np)))
      (local.set $cp (i32.add (global.get $CAND4) (i32.shl (local.get $k) (i32.const 5))))
      (local.set $pk (call $a_pair (local.get $k)))
      (local.set $i (i32.and (local.get $pk) (i32.const 255)))
      (local.set $j (i32.shr_u (local.get $pk) (i32.const 8)))
      (if (i32.ge_s (i32.load offset=16 (local.get $cp)) (i32.const 0))
        (then
          (i32.store (call $a_tk (local.get $i)) (i32.const 1))
          (i32.store (call $a_tk (local.get $j)) (i32.const 1))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l3)))
  (local.set $k (i32.const 0))
  (block $d4
    (loop $l4
      (br_if $d4 (i32.ge_u (local.get $k) (local.get $np)))
      (local.set $cp (i32.add (global.get $CAND4) (i32.shl (local.get $k) (i32.const 5))))
      (local.set $rd (i32.add (global.get $READ4) (i32.shl (local.get $k) (i32.const 4))))
      (local.set $pk (call $a_pair (local.get $k)))
      (local.set $i (i32.and (local.get $pk) (i32.const 255)))
      (local.set $j (i32.shr_u (local.get $pk) (i32.const 8)))
      (if (i32.and
            (i32.and
              (i32.and
                (i32.lt_s (i32.load offset=16 (local.get $cp)) (i32.const 0))
                (i32.load offset=8 (local.get $rd)))
              (i32.and
                (i32.eqz (i32.load (call $a_tk (local.get $i))))
                (i32.eqz (i32.load (call $a_tk (local.get $j))))))
            (i32.and
              (i32.ge_u (i32.load offset=20 (local.get $cp)) (i32.const 3))
              (f64.le (f64.load offset=8 (local.get $cp)) (f64.const 1e-2))))
        (then
          (i32.store (i32.add (global.get $ELIG4) (i32.shl (local.get $cnt) (i32.const 2))) (local.get $k))
          (local.set $cnt (i32.add (local.get $cnt) (i32.const 1)))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l4)))
  ;; selection sort by e_rel, strict <, swap
  (local.set $x (i32.const 0))
  (block $d5
    (loop $l5
      (br_if $d5 (i32.ge_u (local.get $x) (local.get $cnt)))
      (local.set $mn (local.get $x))
      (local.set $y (i32.add (local.get $x) (i32.const 1)))
      (block $d6
        (loop $l6
          (br_if $d6 (i32.ge_u (local.get $y) (local.get $cnt)))
          (if (f64.lt
                (f64.load (i32.add (global.get $READ4)
                  (i32.shl (i32.load (i32.add (global.get $ELIG4) (i32.shl (local.get $y) (i32.const 2)))) (i32.const 4))))
                (f64.load (i32.add (global.get $READ4)
                  (i32.shl (i32.load (i32.add (global.get $ELIG4) (i32.shl (local.get $mn) (i32.const 2)))) (i32.const 4)))))
            (then (local.set $mn (local.get $y))))
          (local.set $y (i32.add (local.get $y) (i32.const 1)))
          (br $l6)))
      (local.set $t (i32.load (i32.add (global.get $ELIG4) (i32.shl (local.get $x) (i32.const 2)))))
      (i32.store (i32.add (global.get $ELIG4) (i32.shl (local.get $x) (i32.const 2)))
        (i32.load (i32.add (global.get $ELIG4) (i32.shl (local.get $mn) (i32.const 2)))))
      (i32.store (i32.add (global.get $ELIG4) (i32.shl (local.get $mn) (i32.const 2))) (local.get $t))
      (local.set $x (i32.add (local.get $x) (i32.const 1)))
      (br $l5)))
  ;; in that order: skip if an atom is taken, else the lowest free slot becomes the row
  (local.set $x (i32.const 0))
  (block $d7
    (loop $l7
      (br_if $d7 (i32.ge_u (local.get $x) (local.get $cnt)))
      (local.set $k (i32.load (i32.add (global.get $ELIG4) (i32.shl (local.get $x) (i32.const 2)))))
      (local.set $pk (call $a_pair (local.get $k)))
      (local.set $i (i32.and (local.get $pk) (i32.const 255)))
      (local.set $j (i32.shr_u (local.get $pk) (i32.const 8)))
      (if (i32.eqz (i32.or (i32.load (call $a_tk (local.get $i))) (i32.load (call $a_tk (local.get $j)))))
        (then
          (local.set $s (i32.const 0))
          (local.set $found (i32.const 0))
          (block $sd
            (loop $sl
              (br_if $sd (i32.ge_u (local.get $s) (i32.const 64)))
              (local.set $rp (i32.add (global.get $ROWS4) (i32.mul (local.get $s) (i32.const 48))))
              (if (i32.eqz (i32.load (local.get $rp)))
                (then (local.set $found (i32.const 1)) (br $sd)))
              (local.set $s (i32.add (local.get $s) (i32.const 1)))
              (br $sl)))
          (if (local.get $found)
            (then
              (local.set $cp (i32.add (global.get $CAND4) (i32.shl (local.get $k) (i32.const 5))))
              (local.set $df (f64.load offset=8 (local.get $cp)))
              (i32.store (local.get $rp) (i32.const 1))
              (i32.store offset=4 (local.get $rp) (local.get $i))
              (i32.store offset=8 (local.get $rp) (local.get $j))
              (f64.store offset=16 (local.get $rp)
                (f64.load (i32.add (global.get $READ4) (i32.shl (local.get $k) (i32.const 4)))))
              (f64.store offset=24 (local.get $rp) (local.get $df))
              (f64.store offset=32 (local.get $rp) (local.get $df))
              (f64.store offset=40 (local.get $rp) (local.get $df))
              (i32.store offset=16 (local.get $cp) (local.get $s))
              (i32.store (call $a_tk (local.get $i)) (i32.const 1))
              (i32.store (call $a_tk (local.get $j)) (i32.const 1))
              (i32.store offset=376 (i32.const 0)
                (i32.add (i32.load offset=376 (i32.const 0)) (i32.const 1)))))))
      (local.set $x (i32.add (local.get $x) (i32.const 1)))
      (br $l7))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 5: $a_close, one per frame

(func $a_close
  (local $qx f64) (local $qy f64) (local $qz f64) (local $res f64)
  (i64.store offset=360 (i32.const 0) (i64.add (i64.load offset=360 (i32.const 0)) (i64.const 1)))
  (call $a_readings)
  (call $a_envelope)
  (local.set $qx (f64.sub (call $a_mom_ax (i32.const 0)) (f64.load offset=472 (i32.const 0))))
  (local.set $qy (f64.sub (call $a_mom_ax (i32.const 1)) (f64.load offset=480 (i32.const 0))))
  (local.set $qz (f64.sub (call $a_mom_ax (i32.const 2)) (f64.load offset=488 (i32.const 0))))
  (local.set $res
    (f64.sqrt
      (f64.add
        (f64.add (f64.mul (local.get $qx) (local.get $qx)) (f64.mul (local.get $qy) (local.get $qy)))
        (f64.mul (local.get $qz) (local.get $qz)))))
  (f64.store offset=496 (i32.const 0) (f64.max (f64.load offset=496 (i32.const 0)) (local.get $res)))
  (call $a_layer))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 7: marks (52-byte records)

(func $a_mark
  (param $px f64) (param $py f64) (param $pz f64)
  (param $sx f64) (param $sy f64) (param $sz f64)
  (param $ax f64) (param $ay f64) (param $az f64)
  (param $tag i32) (param $flags i32)
  (local $p i32)
  (local.set $p
    (i32.add (global.get $MARKS4) (i32.mul (i32.load offset=372 (i32.const 0)) (i32.const 52))))
  (i64.store (local.get $p) (i64.const 0))
  (i64.store offset=8 (local.get $p) (i64.const 0))
  (i64.store offset=16 (local.get $p) (i64.const 0))
  (i64.store offset=24 (local.get $p) (i64.const 0))
  (i64.store offset=32 (local.get $p) (i64.const 0))
  (i64.store offset=40 (local.get $p) (i64.const 0))
  (i32.store offset=48 (local.get $p) (i32.const 0))
  (f32.store offset=0 (local.get $p) (f32.demote_f64 (local.get $px)))
  (f32.store offset=4 (local.get $p) (f32.demote_f64 (local.get $py)))
  (f32.store offset=8 (local.get $p) (f32.demote_f64 (local.get $pz)))
  (f32.store offset=12 (local.get $p) (f32.demote_f64 (local.get $sx)))
  (f32.store offset=16 (local.get $p) (f32.demote_f64 (local.get $sy)))
  (f32.store offset=20 (local.get $p) (f32.demote_f64 (local.get $sz)))
  (f32.store offset=24 (local.get $p) (f32.demote_f64 (local.get $ax)))
  (f32.store offset=28 (local.get $p) (f32.demote_f64 (local.get $ay)))
  (f32.store offset=32 (local.get $p) (f32.demote_f64 (local.get $az)))
  (i32.store8 offset=40 (local.get $p) (i32.const 255))
  (i32.store8 offset=41 (local.get $p) (i32.const 255))
  (i32.store8 offset=42 (local.get $p) (i32.const 255))
  (i32.store8 offset=43 (local.get $p) (i32.const 255))
  (i32.store offset=44 (local.get $p) (local.get $tag))
  (i32.store8 offset=48 (local.get $p) (i32.const 7))
  (i32.store8 offset=50 (local.get $p) (local.get $flags))
  (i32.store offset=372 (i32.const 0)
    (i32.add (i32.load offset=372 (i32.const 0)) (i32.const 1))))

(func $a_marks
  (local $n i32) (local $i i32) (local $s i32) (local $p i32) (local $p1 i32) (local $rp i32)
  (local $code i32) (local $dcl i32) (local $m1 i32)
  (local $c f64) (local $dx f64) (local $dy f64) (local $dz f64)
  (i32.store offset=372 (i32.const 0) (i32.const 0))
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (local.set $c (f64.mul (f64.const 0.5) (f64.load offset=344 (i32.const 0))))
  (local.set $dcl (i32.and (i32.load offset=4 (call $a_slot)) (i32.const 1)))
  ;; the fine atoms, untagged
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $i) (local.get $n)))
      (if (i32.eqz (i32.load (call $a_fl (local.get $i))))
        (then
          (local.set $p (call $a_atom (local.get $i)))
          (call $a_mark
            (f64.sub (f64.load (local.get $p)) (local.get $c))
            (f64.sub (f64.load offset=8 (local.get $p)) (local.get $c))
            (f64.sub (f64.load offset=16 (local.get $p)) (local.get $c))
            (f64.const 0.5) (f64.const 0.5) (f64.const 0.5)
            (f64.load offset=24 (local.get $p)) (f64.load offset=32 (local.get $p)) (f64.load offset=40 (local.get $p))
            (i32.const 0) (i32.shl (local.get $dcl) (i32.const 2)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l1)))
  ;; the composites: TAKEN4 holds slot+1 at m0 and -(slot+1) at m1
  (call $a_zero (global.get $TAKEN4) (i32.const 256))
  (block $d2
    (loop $l2
      (br_if $d2 (i32.ge_u (local.get $s) (i32.const 64)))
      (local.set $rp (i32.add (global.get $ROWS4) (i32.mul (local.get $s) (i32.const 48))))
      (if (i32.load (local.get $rp))
        (then
          (i32.store (call $a_tk (i32.load offset=4 (local.get $rp))) (i32.add (local.get $s) (i32.const 1)))
          (i32.store (call $a_tk (i32.load offset=8 (local.get $rp)))
            (i32.sub (i32.const 0) (i32.add (local.get $s) (i32.const 1))))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $l2)))
  (local.set $i (i32.const 0))
  (block $d3
    (loop $l3
      (br_if $d3 (i32.ge_u (local.get $i) (local.get $n)))
      (block $c
        (local.set $code (i32.load (call $a_tk (local.get $i))))
        (br_if $c (i32.lt_s (local.get $code) (i32.const 0)))
        (local.set $p (call $a_atom (local.get $i)))
        (if (i32.eqz (local.get $code))
          (then
            (call $a_mark
              (f64.sub (f64.load (local.get $p)) (local.get $c))
              (f64.sub (f64.load offset=8 (local.get $p)) (local.get $c))
              (f64.sub (f64.load offset=16 (local.get $p)) (local.get $c))
              (f64.const 1.0) (f64.const 1.0) (f64.const 1.0)
              (f64.const 1.0) (f64.const 0.0) (f64.const 0.0)
              (i32.add (i32.const 1) (local.get $i))
              (i32.or
                (i32.or (i32.const 1) (i32.shl (i32.load (call $a_fl (local.get $i))) (i32.const 1)))
                (i32.shl (local.get $dcl) (i32.const 2)))))
          (else
            (local.set $rp
              (i32.add (global.get $ROWS4) (i32.mul (i32.sub (local.get $code) (i32.const 1)) (i32.const 48))))
            (local.set $m1 (i32.load offset=8 (local.get $rp)))
            (local.set $p1 (call $a_atom (local.get $m1)))
            (local.set $dx (call $a_d1 (f64.load (local.get $p)) (f64.load (local.get $p1))))
            (local.set $dy (call $a_d1 (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $p1))))
            (local.set $dz (call $a_d1 (f64.load offset=16 (local.get $p)) (f64.load offset=16 (local.get $p1))))
            (call $a_mark
              (f64.sub (f64.add (f64.load (local.get $p)) (f64.mul (f64.const 0.5) (local.get $dx))) (local.get $c))
              (f64.sub (f64.add (f64.load offset=8 (local.get $p)) (f64.mul (f64.const 0.5) (local.get $dy))) (local.get $c))
              (f64.sub (f64.add (f64.load offset=16 (local.get $p)) (f64.mul (f64.const 0.5) (local.get $dz))) (local.get $c))
              (f64.const 2.0) (f64.const 2.0) (f64.const 2.0)
              (f64.const 2.0) (f64.load offset=24 (local.get $rp)) (f64.const 0.0)
              (i32.add (i32.const 1) (local.get $i))
              (i32.or
                (i32.or (i32.const 1) (i32.shl (i32.load (call $a_fl (local.get $i))) (i32.const 1)))
                (i32.shl (local.get $dcl) (i32.const 2)))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l3))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 4: boot, init, frame

(func $a_zero_regions (param $keep_ref i32)
  (call $a_zero (global.get $ATOMS4) (i32.const 3072))
  (call $a_zero (global.get $APAIR4) (i32.const 1536))
  (call $a_zero (global.get $RELV4) (i32.const 1536))
  (call $a_zero (global.get $FLAGS4) (i32.const 1024))
  (call $a_zero (global.get $POS0) (i32.const 1536))
  (if (i32.eqz (local.get $keep_ref))
    (then (call $a_zero (global.get $REF4) (i32.const 1536))))
  (call $a_zero (global.get $TAKEN4) (i32.const 256))
  (call $a_zero (global.get $READ4) (i32.const 32256))
  (call $a_zero (global.get $CAND4) (i32.const 64512))
  (call $a_zero (global.get $ROWS4) (i32.const 3072))
  (call $a_zero (global.get $ELIG4) (i32.const 8064))
  (call $a_zero (global.get $MARKS4) (i32.const 6656)))

(func $a_boot (export "a_boot")
  (call $a_zero (i32.const 320) (i32.const 272))
  (call $a_zero_regions (i32.const 0))
  (i32.store offset=320 (i32.const 0) (i32.const 0))
  (i32.store offset=60 (i32.const 0) (i32.const 0)))

;; ACUITY-B's generator
(func $a_lcg (result f64)
  (global.set $a_st
    (i64.add (i64.mul (global.get $a_st) (i64.const 6364136223846793005)) (i64.const 1442695040888963407)))
  (f64.div (f64.convert_i64_u (i64.shr_u (global.get $a_st) (i64.const 11))) (f64.const 9007199254740992.0)))

(func $a_init (export "a_init") (param $curve i32) (param $z i32) (param $a i32) (param $scene i32) (result i32)
  (local $bad i32) (local $found i32) (local $k i32) (local $n i32) (local $row i32) (local $cb i32)
  (local $ir i32) (local $rpk f64) (local $i i32) (local $p i32)
  (local $px f64) (local $py f64) (local $pz f64) (local $mu0 f64)
  ;; refusals
  (local.set $bad
    (i32.or (i32.gt_u (local.get $curve) (i32.const 1)) (i32.gt_u (local.get $scene) (i32.const 1))))
  (if (i32.eqz (local.get $bad))
    (then
      (local.set $n (i32.load (global.get $NUC3)))
      (block $nd
        (loop $nl
          (br_if $nd (i32.ge_u (local.get $k) (local.get $n)))
          (local.set $row
            (i32.add (global.get $NUC3) (i32.add (i32.const 64) (i32.shl (local.get $k) (i32.const 5)))))
          (if (i32.and
                (i32.eq (i32.load (local.get $row)) (local.get $z))
                (i32.eq (i32.load offset=4 (local.get $row)) (local.get $a)))
            (then (local.set $found (i32.const 1)) (br $nd)))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br $nl)))
      (if (i32.eqz (local.get $found)) (then (local.set $bad (i32.const 1))))
      (local.set $cb (i32.add (global.get $CURVE4) (i32.shl (local.get $curve) (i32.const 13))))
      (if (i32.or
            (i32.ne (i32.load offset=32 (local.get $cb)) (local.get $z))
            (i32.ne (i32.load offset=36 (local.get $cb)) (local.get $z)))
        (then (local.set $bad (i32.const 1))))))
  (if (local.get $bad)
    (then
      (i32.store offset=468 (i32.const 0) (i32.add (i32.load offset=468 (i32.const 0)) (i32.const 1)))
      (return (i32.const 0))))
  ;; zero every region but REF4, and the header but init_refusals4 and ref_peak4
  (local.set $ir (i32.load offset=468 (i32.const 0)))
  (local.set $rpk (f64.load offset=520 (i32.const 0)))
  (call $a_zero (i32.const 320) (i32.const 272))
  (i32.store offset=468 (i32.const 0) (local.get $ir))
  (f64.store offset=520 (i32.const 0) (local.get $rpk))
  (call $a_zero_regions (i32.const 1))
  (i32.store offset=60 (i32.const 0) (i32.const 0))
  (i32.store offset=324 (i32.const 0) (local.get $curve))
  (f64.store offset=336 (i32.const 0) (f64.load offset=24 (local.get $cb)))
  (call $a_tails)
  (f64.store offset=576 (i32.const 0) (f64.const -inf))
  ;; the scene
  (if (i32.eqz (local.get $scene))
    (then
      (i32.store offset=320 (i32.const 0) (i32.const 64))
      (f64.store offset=344 (i32.const 0) (f64.const 40.0))
      (global.set $a_st (i64.const 0x53415421))
      (block $sd
        (loop $sl
          (br_if $sd (i32.ge_u (local.get $i) (i32.const 64)))
          (local.set $p (call $a_atom (local.get $i)))
          (f64.store (local.get $p)
            (f64.mul (f64.add (f64.convert_i32_u (i32.rem_u (local.get $i) (i32.const 4))) (f64.const 0.5))
                     (f64.const 10.0)))
          (f64.store offset=8 (local.get $p)
            (f64.mul
              (f64.add
                (f64.convert_i32_u (i32.rem_u (i32.div_u (local.get $i) (i32.const 4)) (i32.const 4)))
                (f64.const 0.5))
              (f64.const 10.0)))
          (f64.store offset=16 (local.get $p)
            (f64.mul (f64.add (f64.convert_i32_u (i32.div_u (local.get $i) (i32.const 16))) (f64.const 0.5))
                     (f64.const 10.0)))
          (f64.store offset=24 (local.get $p)
            (f64.mul (f64.const 2e-3)
              (f64.sub (f64.mul (f64.const 2.0) (call $a_lcg)) (f64.const 1.0))))
          (f64.store offset=32 (local.get $p)
            (f64.mul (f64.const 2e-3)
              (f64.sub (f64.mul (f64.const 2.0) (call $a_lcg)) (f64.const 1.0))))
          (f64.store offset=40 (local.get $p)
            (f64.mul (f64.const 2e-3)
              (f64.sub (f64.mul (f64.const 2.0) (call $a_lcg)) (f64.const 1.0))))
          (local.set $px (f64.add (local.get $px) (f64.load offset=24 (local.get $p))))
          (local.set $py (f64.add (local.get $py) (f64.load offset=32 (local.get $p))))
          (local.set $pz (f64.add (local.get $pz) (f64.load offset=40 (local.get $p))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $sl)))
      (local.set $i (i32.const 0))
      (block $vd
        (loop $vl
          (br_if $vd (i32.ge_u (local.get $i) (i32.const 64)))
          (local.set $p (call $a_atom (local.get $i)))
          (f64.store offset=24 (local.get $p)
            (f64.sub (f64.load offset=24 (local.get $p)) (f64.div (local.get $px) (f64.const 64.0))))
          (f64.store offset=32 (local.get $p)
            (f64.sub (f64.load offset=32 (local.get $p)) (f64.div (local.get $py) (f64.const 64.0))))
          (f64.store offset=40 (local.get $p)
            (f64.sub (f64.load offset=40 (local.get $p)) (f64.div (local.get $pz) (f64.const 64.0))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $vl))))
    (else
      (i32.store offset=320 (i32.const 0) (i32.const 2))
      (f64.store offset=344 (i32.const 0) (f64.const 40.0))
      (local.set $p (call $a_atom (i32.const 0)))
      (f64.store (local.get $p) (f64.const 19.25))
      (f64.store offset=8 (local.get $p) (f64.const 20.0))
      (f64.store offset=16 (local.get $p) (f64.const 20.0))
      (f64.store offset=24 (local.get $p) (f64.const 1e-3))
      (local.set $p (call $a_atom (i32.const 1)))
      (f64.store (local.get $p) (f64.const 20.75))
      (f64.store offset=8 (local.get $p) (f64.const 20.0))
      (f64.store offset=16 (local.get $p) (f64.const 20.0))
      (f64.store offset=24 (local.get $p) (f64.const -1e-3))))
  ;; dt_ref4 = (tau / sqrt(|C(r_e)| / mu0)) / 64
  (local.set $mu0 (f64.mul (f64.const 0.5) (f64.load offset=336 (i32.const 0))))
  (f64.store offset=568 (i32.const 0)
    (f64.div
      (f64.div (f64.const 0x1.921fb54442d18p2)
        (f64.sqrt (f64.div (f64.abs (call $a_Cc (f64.load offset=8 (call $a_slot)))) (local.get $mu0))))
      (f64.const 64.0)))
  ;; POS0
  (local.set $i (i32.const 0))
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (block $pd
    (loop $pl
      (br_if $pd (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $p (call $a_atom (local.get $i)))
      (local.set $row (i32.add (global.get $POS0) (i32.mul (local.get $i) (i32.const 24))))
      (f64.store (local.get $row) (f64.load (local.get $p)))
      (f64.store offset=8 (local.get $row) (f64.load offset=8 (local.get $p)))
      (f64.store offset=16 (local.get $row) (f64.load offset=16 (local.get $p)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $pl)))
  (call $a_forces)
  (f64.store offset=416 (i32.const 0) (call $a_kin))
  (f64.store offset=504 (i32.const 0)
    (f64.sub (f64.add (f64.load offset=416 (i32.const 0)) (f64.load offset=424 (i32.const 0)))
             (f64.load offset=432 (i32.const 0))))
  (f64.store offset=472 (i32.const 0) (call $a_mom_ax (i32.const 0)))
  (f64.store offset=480 (i32.const 0) (call $a_mom_ax (i32.const 1)))
  (f64.store offset=488 (i32.const 0) (call $a_mom_ax (i32.const 2)))
  (call $a_readings)
  (call $a_envelope)
  ;; every candidate row <- -1
  (local.set $k (i32.const 0))
  (block $cd
    (loop $cl
      (br_if $cd (i32.ge_u (local.get $k) (i32.const 2016)))
      (i32.store offset=16 (i32.add (global.get $CAND4) (i32.shl (local.get $k) (i32.const 5))) (i32.const -1))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $cl)))
  (i32.const 1))

(func (export "a_set_frame") (param $cx f64) (param $cy f64) (param $cz f64) (param $half f64)
  (f64.store offset=384 (i32.const 0) (local.get $cx))
  (f64.store offset=392 (i32.const 0) (local.get $cy))
  (f64.store offset=400 (i32.const 0) (local.get $cz))
  (f64.store offset=408 (i32.const 0) (local.get $half))
  (i32.store offset=368 (i32.const 0) (i32.const 1)))

(func (export "a_frame") (param $nf i32) (result i32)
  (local $f i32) (local $s i32)
  (if (i32.eqz (i32.load offset=320 (i32.const 0))) (then (return (i32.const 0))))
  (block $fd
    (loop $fl
      (br_if $fd (i32.ge_s (local.get $f) (local.get $nf)))
      (local.set $s (i32.const 0))
      (block $sd
        (loop $sl
          (br_if $sd (i32.ge_u (local.get $s) (i32.const 64)))
          (call $a_step)
          (local.set $s (i32.add (local.get $s) (i32.const 1)))
          (br $sl)))
      (call $a_close)
      (local.set $f (i32.add (local.get $f) (i32.const 1)))
      (br $fl)))
  (call $a_marks)
  (i32.load offset=372 (i32.const 0)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_S4 section 6: snapshot and getters

(func $a_peak (export "a_peak") (result f64)
  (local $s i32) (local $m f64) (local $rp i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $s) (i32.const 64)))
      (local.set $rp (i32.add (global.get $ROWS4) (i32.mul (local.get $s) (i32.const 48))))
      (if (i32.load (local.get $rp))
        (then (local.set $m (f64.max (local.get $m) (f64.load offset=32 (local.get $rp))))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $l)))
  (local.get $m))

(func (export "a_snapshot")
  (local $i i32) (local $n i32) (local $p i32) (local $q i32)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $p (call $a_atom (local.get $i)))
      (local.set $q (i32.add (global.get $REF4) (i32.mul (local.get $i) (i32.const 24))))
      (f64.store (local.get $q) (f64.load (local.get $p)))
      (f64.store offset=8 (local.get $q) (f64.load offset=8 (local.get $p)))
      (f64.store offset=16 (local.get $q) (f64.load offset=16 (local.get $p)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (f64.store offset=520 (i32.const 0) (call $a_peak)))

(func (export "a_rms") (result f64)
  (local $i i32) (local $n i32) (local $cnt i32) (local $dx f64) (local $dy f64) (local $dz f64)
  (local $sq f64) (local $p i32) (local $q i32)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (if (i32.eqz (local.get $n)) (then (return (f64.const 0.0))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
      (if (call $a_inside (i32.add (global.get $POS0) (i32.mul (local.get $i) (i32.const 24))))
        (then
          (local.set $p (call $a_atom (local.get $i)))
          (local.set $q (i32.add (global.get $REF4) (i32.mul (local.get $i) (i32.const 24))))
          (local.set $dx (call $a_d1 (f64.load (local.get $q)) (f64.load (local.get $p))))
          (local.set $dy (call $a_d1 (f64.load offset=8 (local.get $q)) (f64.load offset=8 (local.get $p))))
          (local.set $dz (call $a_d1 (f64.load offset=16 (local.get $q)) (f64.load offset=16 (local.get $p))))
          (local.set $sq
            (f64.add (local.get $sq)
              (f64.add
                (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
                (f64.mul (local.get $dz) (local.get $dz)))))
          (local.set $cnt (i32.add (local.get $cnt) (i32.const 1)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (f64.sqrt (f64.div (local.get $sq) (f64.convert_i32_u (local.get $cnt)))))

(func (export "a_ref_peak") (result f64) (f64.load offset=520 (i32.const 0)))
(func (export "a_dt") (result f64) (f64.load offset=328 (i32.const 0)))
(func (export "a_d_e") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=320 (i32.const 0)))
    (then (f64.const 0.0))
    (else (f64.load offset=16 (call $a_slot)))))
(func (export "a_e_kin") (result f64) (f64.load offset=416 (i32.const 0)))
(func (export "a_e_pair") (result f64) (f64.load offset=424 (i32.const 0)))
(func (export "a_work") (result f64) (f64.load offset=432 (i32.const 0)))
(func (export "a_drift_peak") (result f64) (f64.load offset=512 (i32.const 0)))
(func (export "a_mom_peak") (result f64) (f64.load offset=496 (i32.const 0)))

;; sim.rs:1647: ((8 max(steps,1)) 2^-52) max(sum m |v|, 1e-12)
(func (export "a_mom_bound") (result f64)
  (local $i i32) (local $n i32) (local $s f64) (local $p i32) (local $st i64)
  (local.set $n (i32.load offset=320 (i32.const 0)))
  (if (i32.eqz (local.get $n)) (then (return (f64.const 0.0))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $p (call $a_atom (local.get $i)))
      (local.set $s
        (f64.add (local.get $s)
          (f64.mul (f64.load offset=336 (i32.const 0))
            (f64.sqrt
              (f64.add
                (f64.add
                  (f64.mul (f64.load offset=24 (local.get $p)) (f64.load offset=24 (local.get $p)))
                  (f64.mul (f64.load offset=32 (local.get $p)) (f64.load offset=32 (local.get $p))))
                (f64.mul (f64.load offset=40 (local.get $p)) (f64.load offset=40 (local.get $p))))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (local.set $st (i64.load offset=352 (i32.const 0)))
  (if (i64.lt_s (local.get $st) (i64.const 1)) (then (local.set $st (i64.const 1))))
  (f64.mul
    (f64.mul (f64.mul (f64.const 8.0) (f64.convert_i64_s (local.get $st))) (f64.const 0x1p-52))
    (f64.max (local.get $s) (f64.const 1e-12))))

(func (export "a_n") (result i32) (i32.load offset=320 (i32.const 0)))
(func (export "a_live") (result i32) (i32.load offset=376 (i32.const 0)))
(func (export "a_refusals") (result i32) (i32.load offset=464 (i32.const 0)))
(func (export "a_init_refusals") (result i32) (i32.load offset=468 (i32.const 0)))
(func (export "a_steps") (result i64) (i64.load offset=352 (i32.const 0)))
(func (export "a_fine") (result i64) (i64.load offset=440 (i32.const 0)))
(func (export "a_skip") (result i64) (i64.load offset=448 (i32.const 0)))
(func (export "a_transitions") (result i64) (i64.load offset=456 (i32.const 0)))

(func (export "a_atoms_digest") (result i64)
  (call $a_fnv (global.get $ATOMS4) (i32.mul (i32.load offset=320 (i32.const 0)) (i32.const 48))))

(func (export "a_marks_digest") (result i64)
  (call $a_fnv (global.get $MARKS4) (i32.mul (i32.load offset=372 (i32.const 0)) (i32.const 52))))
