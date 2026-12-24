;; 9e_phase5.wat -- the phases: water's state read from a composite's volume and energy
;; (engine/kernel/briefs/PHASES.md, brief 3). Hand-written. The phases module, kernel_s5p.wasm, is
;; src_s5p/00_memory.wat, src_s5/99_water5.wat with its two tables, src_s5w/9c_walk5.wat, src_s5t/9d_clock5.wat
;; and this fragment. No function of the other fragments is changed and none of them calls one here: with no
;; sheet booted the module does what the clock module does, to the bit. This fragment calls three helpers of
;; 99_water5.wat, $m_zero, $m_copy and $m_fnv_on, and reads and writes no byte below $PH5.
;;
;; THE SHEET is one mesh over the plane of volume and energy, written by the host at $PSH5 and taken by p_boot
;; (B3, B4). A node holds v m3/kg, u J/kg, T K and p Pa. An element holds one phase (kind 0), two phases that
;; stand together (kind 1, its sides a-d and b-c the tie-lines) or three at their triple point (kind 2, three
;; nodes). Phases: 0 steam, 1 liquid, 2 ice Ih, 3 ice V, 4 ice VI, 5 ice VII, 6 ice II, 7 ice III.
;;
;; A READ finds the element that holds a point and reads the state there (B5 to B8): the temperature, the
;; pressure, the phases' shares by mass and each phase's own volume and energy. p_vu reads by volume and
;; energy, p_ph by pressure and enthalpy. A read tries the caller's hint and the hint's four neighbours, then
;; the elements listed in the point's bucket of a 64 x 64 grid, at the width 1.0e-14 and then at 1.0e-9.
;; Melting, boiling and a triple point are elements like any other: no read holds a rule for a phase change.
;;
;; THE TABLE ($PTB5, B4) holds, for each four-corner element that is no three-corner one, the numbers of its
;; test by volume and energy that its corners alone give, and its corners. The boot lays it. p_vu tests a hint
;; from its row: the same operations on the same numbers as the test that forms them, so no reading moves.
;;
;; ARITHMETIC (section 4 of the brief): every number is a binary64 double, one IEEE operation at a time, an
;; expression evaluated as written, products and quotients before sums and operations of one rank from left to
;; right. The least of several numbers starts from the first and takes each next one that is < it; the
;; greatest the same with >. A comparison with a NaN is false.
;;
;; $PH5, 4,096 bytes (B2); every byte not named is 0:
;;      0 ph5, 4 plast, 8 prefusals, 12 pwhy, 16 nn, 20 ne                    i32
;;     24 tph                                                                 f64
;;     32 vmin, 40 vmax, 48 umin, 56 umax, 64 pmin, 72 pmax, 80 hmin, 88 hmax  f64   the bounds
;;     96 lv0, 104 lvd, 112 lp0, 120 lpd, 128 ud, 136 vd, 144 hd              f64   the maps' words
;;    152 + 8 i, i = 0 to 13: OUT[i]                                          f64
;;        0 T, 1 p, 2 v, 3 s, 4 t, 5 to 7 the shares of A, B, C, 8 to 10 their volumes, 11 to 13 their energies
;;    264 nhint, 272 nnb, 280 nsearch, 288 npass2, 296 nmiss                  i64
;; A node at $PSH5 + 16 + 32 n: v @0, u @8, T @16, p @24.
;; An element at $PSH5 + 16 + 32 nn + 36 e: n0 @0, n1 @4, n2 @8, n3 @12 (corners a, b, c, d), kind u8 @16,
;; A, B, C i8 @17, @18, @19, the four neighbours @20, @24, @28, @32.

;; a test's scratch (B1): the place inv leaves, and the two weights tri leaves. No reading shows them.
(global $pS  (mut f64) (f64.const 0))
(global $pT  (mut f64) (f64.const 0))
(global $pW1 (mut f64) (f64.const 0))
(global $pW2 (mut f64) (f64.const 0))

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; $p_refuse(code) -> i32: a refusal (B11): prefusals + 1, pwhy <- code, and -2. Nothing else changes.
(func $p_refuse (param $code i32) (result i32)
  (i32.store offset=8 (global.get $PH5)
    (i32.add (i32.load offset=8 (global.get $PH5)) (i32.const 1)))  ;; prefusals
  (i32.store offset=12 (global.get $PH5) (local.get $code))  ;; pwhy
  (i32.const -2))

;; $p_fin(x) -> i32: x - x = 0, a finite number.
(func $p_fin (param $x f64) (result i32)
  (f64.eq (f64.sub (local.get $x) (local.get $x)) (f64.const 0)))

;; $p_clamp(x) -> f64: x < 0 ? 0 : (x > 1 ? 1 : x).
(func $p_clamp (param $x f64) (result f64)
  (select (f64.const 0)
    (select (f64.const 1) (local.get $x) (f64.gt (local.get $x) (f64.const 1)))
    (f64.lt (local.get $x) (f64.const 0))))

;; $p_lg(x) -> f64, for a double above 0: f64(E - 1023) + f64(M) 2^-52, E the eleven bits of its exponent and
;; M the fifty-two of its mantissa (B4).
(func $p_lg (param $x f64) (result f64)
  (local $b i64)
  (local.set $b (i64.reinterpret_f64 (local.get $x)))
  (f64.add
    (f64.convert_i64_s
      (i64.sub (i64.and (i64.shr_u (local.get $b) (i64.const 52)) (i64.const 0x7ff)) (i64.const 1023)))
    (f64.mul
      (f64.convert_i64_s (i64.and (local.get $b) (i64.const 0xfffffffffffff)))
      (f64.const 0x1p-52))))

;; $p_cl(x) -> i32, a bucket's index from 0 to 63: y = floor(x 64 0.999999); !(y > 0) ? 0 : (y > 63 ? 63 : y).
(func $p_cl (param $x f64) (result i32)
  (local $y f64)
  (local.set $y (f64.floor (f64.mul (f64.mul (local.get $x) (f64.const 64)) (f64.const 0.999999))))
  (if (i32.eqz (f64.gt (local.get $y) (f64.const 0))) (then (return (i32.const 0))))
  (if (f64.gt (local.get $y) (f64.const 63)) (then (return (i32.const 63))))
  (i32.trunc_f64_s (local.get $y)))

;; The maps (B4). They read the words at $PH5.
;; $p_xv(v) -> f64: v < V0 ? 0.5 (v - vmin) / vd : 0.5 + 0.5 (lg(v) - lv0) / lvd.   V0 = 2.0e-3.
(func $p_xv (param $v f64) (result f64)
  (if (result f64) (f64.lt (local.get $v) (f64.const 2.0e-3))
    (then
      (f64.div
        (f64.mul (f64.const 0.5) (f64.sub (local.get $v) (f64.load offset=32 (global.get $PH5))))  ;; vmin
        (f64.load offset=136 (global.get $PH5))))  ;; vd
    (else
      (f64.add (f64.const 0.5)
        (f64.div
          (f64.mul (f64.const 0.5)
            (f64.sub (call $p_lg (local.get $v)) (f64.load offset=96 (global.get $PH5))))  ;; lv0
          (f64.load offset=104 (global.get $PH5)))))))  ;; lvd

;; $p_xp(p) -> f64: p > 0 ? (lg(p) - lp0) / lpd : 0.
(func $p_xp (param $p f64) (result f64)
  (if (result f64) (f64.gt (local.get $p) (f64.const 0))
    (then
      (f64.div
        (f64.sub (call $p_lg (local.get $p)) (f64.load offset=112 (global.get $PH5)))  ;; lp0
        (f64.load offset=120 (global.get $PH5))))  ;; lpd
    (else (f64.const 0))))

;; $p_yu(u) -> f64: (u - umin) / ud.
(func $p_yu (param $u f64) (result f64)
  (f64.div
    (f64.sub (local.get $u) (f64.load offset=48 (global.get $PH5)))  ;; umin
    (f64.load offset=128 (global.get $PH5))))  ;; ud

;; $p_yh(h) -> f64: (h - hmin) / hd.
(func $p_yh (param $h f64) (result f64)
  (f64.div
    (f64.sub (local.get $h) (f64.load offset=80 (global.get $PH5)))  ;; hmin
    (f64.load offset=144 (global.get $PH5))))  ;; hd

;; $p_node(n) -> i32: the address of node n.
(func $p_node (param $n i32) (result i32)
  (i32.add (i32.add (global.get $PSH5) (i32.const 16)) (i32.shl (local.get $n) (i32.const 5))))

;; $p_el(e) -> i32: the address of element e. nn is read from the sheet's own sixteen bytes.
(func $p_el (param $e i32) (result i32)
  (i32.add
    (i32.add (i32.add (global.get $PSH5) (i32.const 16))
      (i32.shl (i32.load offset=8 (global.get $PSH5)) (i32.const 5)))
    (i32.mul (local.get $e) (i32.const 36))))

;; ---------------------------------------------------------------------------------------------
;; the boot (B4)

;; $p_fields(el, nn, ne) -> i32: 1 if the element's fields are what B4 demands (code 5 otherwise): kind <= 2;
;; n0, n1, n2 in [0, nn); n3 -1 for kind 2 and in [0, nn) otherwise; A in [0, 7]; for kind 0 B = C = -1; for
;; kind 1 B in [0, 7], B != A and C = -1; for kind 2 B and C in [0, 7] and A, B, C differ; each neighbour in
;; [-1, ne).
(func $p_fields (param $el i32) (param $nn i32) (param $ne i32) (result i32)
  (local $k i32) (local $pa i32) (local $pb i32) (local $pc i32) (local $j i32) (local $n i32)
  (local.set $k (i32.load8_u offset=16 (local.get $el)))
  (if (i32.gt_u (local.get $k) (i32.const 2)) (then (return (i32.const 0))))
  (if (i32.ge_u (i32.load (local.get $el)) (local.get $nn)) (then (return (i32.const 0))))
  (if (i32.ge_u (i32.load offset=4 (local.get $el)) (local.get $nn)) (then (return (i32.const 0))))
  (if (i32.ge_u (i32.load offset=8 (local.get $el)) (local.get $nn)) (then (return (i32.const 0))))
  (if (i32.eq (local.get $k) (i32.const 2))
    (then
      (if (i32.ne (i32.load offset=12 (local.get $el)) (i32.const -1)) (then (return (i32.const 0)))))
    (else
      (if (i32.ge_u (i32.load offset=12 (local.get $el)) (local.get $nn)) (then (return (i32.const 0))))))
  (local.set $pa (i32.load8_s offset=17 (local.get $el)))
  (local.set $pb (i32.load8_s offset=18 (local.get $el)))
  (local.set $pc (i32.load8_s offset=19 (local.get $el)))
  (if (i32.gt_u (local.get $pa) (i32.const 7)) (then (return (i32.const 0))))
  (if (i32.eqz (local.get $k))
    (then
      (if (i32.or (i32.ne (local.get $pb) (i32.const -1)) (i32.ne (local.get $pc) (i32.const -1)))
        (then (return (i32.const 0)))))
    (else
      (if (i32.or (i32.gt_u (local.get $pb) (i32.const 7)) (i32.eq (local.get $pb) (local.get $pa)))
        (then (return (i32.const 0))))
      (if (i32.eq (local.get $k) (i32.const 1))
        (then
          (if (i32.ne (local.get $pc) (i32.const -1)) (then (return (i32.const 0)))))
        (else
          (if (i32.or (i32.gt_u (local.get $pc) (i32.const 7))
                (i32.or (i32.eq (local.get $pc) (local.get $pa)) (i32.eq (local.get $pc) (local.get $pb))))
            (then (return (i32.const 0))))))))
  (local.set $j (i32.const 0))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $j) (i32.const 4)))
      (local.set $n (i32.load offset=20 (i32.add (local.get $el) (i32.shl (local.get $j) (i32.const 2)))))
      (if (i32.or (i32.lt_s (local.get $n) (i32.const -1)) (i32.ge_s (local.get $n) (local.get $ne)))
        (then (return (i32.const 0))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $l)))
  (i32.const 1))

;; $p_at(i, j) -> i32: nodes i and j are one place, the same v and the same u.
(func $p_at (param $i i32) (param $j i32) (result i32)
  (local $a i32) (local $b i32)
  (local.set $a (call $p_node (local.get $i)))
  (local.set $b (call $p_node (local.get $j)))
  (i32.and
    (f64.eq (f64.load (local.get $a)) (f64.load (local.get $b)))
    (f64.eq (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b)))))

;; $p_shape(el) -> i32: the element's shape, or -1 if two corners that must differ are one place (code 6).
;; 3 for kind 2; otherwise 1 if a and d are one place, 2 if b and c are, 0 if neither.
(func $p_shape (param $el i32) (result i32)
  (local $a i32) (local $b i32) (local $c i32) (local $d i32) (local $ad i32) (local $bc i32)
  (local.set $a (i32.load (local.get $el)))
  (local.set $b (i32.load offset=4 (local.get $el)))
  (local.set $c (i32.load offset=8 (local.get $el)))
  (local.set $d (i32.load offset=12 (local.get $el)))
  (if (i32.eq (i32.load8_u offset=16 (local.get $el)) (i32.const 2))
    (then
      (if (i32.or (call $p_at (local.get $a) (local.get $b))
            (i32.or (call $p_at (local.get $b) (local.get $c)) (call $p_at (local.get $a) (local.get $c))))
        (then (return (i32.const -1))))
      (return (i32.const 3))))
  (local.set $ad (call $p_at (local.get $a) (local.get $d)))
  (local.set $bc (call $p_at (local.get $b) (local.get $c)))
  (if (i32.or
        (i32.or (call $p_at (local.get $a) (local.get $b)) (call $p_at (local.get $c) (local.get $d)))
        (i32.or
          (i32.or (call $p_at (local.get $a) (local.get $c)) (call $p_at (local.get $b) (local.get $d)))
          (i32.and (local.get $ad) (local.get $bc))))
    (then (return (i32.const -1))))
  (select (i32.const 1) (select (i32.const 2) (i32.const 0) (local.get $bc)) (local.get $ad)))

;; $p_grid(g, ne, write): one pass over the elements for grid g (B4). An element's box is grown by 1.0e-8 of
;; its own width on each side, and the element is taken in every bucket the grown box touches, bucket
;; b = 64 j + i. With write = 0 the pass counts: $PGC5[b] + 1. With write = 1 it writes the element at the
;; list's place $PGC5[b] and moves that place on, so a bucket's list is in the order of the elements' index.
;; Elements of kind 2 are not in grid 1.
;;   grid 0: ax, bx the least and the greatest v of the element's nodes, ay, by of u; maps xv and yu.
;;   grid 1: ax, bx of p; ay = HLO, by = HHI; maps xp and yh.
(func $p_grid (param $g i32) (param $ne i32) (param $write i32)
  (local $e i32) (local $el i32) (local $eb i32) (local $np i32) (local $j i32) (local $a i32)
  (local $x f64) (local $y f64) (local $ax f64) (local $bx f64) (local $ay f64) (local $by f64)
  (local $mx f64) (local $my f64)
  (local $i0 i32) (local $i1 i32) (local $j0 i32) (local $j1 i32) (local $i i32) (local $cp i32) (local $ls i32)
  (local.set $eb (call $p_el (i32.const 0)))
  (local.set $ls (i32.add (global.get $PGL5) (i32.shl (local.get $g) (i32.const 22))))  ;; 4,194,304 g
  (local.set $e (i32.const 0))
  (block $ed
    (loop $elp
      (br_if $ed (i32.ge_u (local.get $e) (local.get $ne)))
      (block $next
        (br_if $next
          (i32.and (local.get $g)
            (i32.eq (i32.load8_u (i32.add (global.get $PSHP5) (local.get $e))) (i32.const 3))))
        (local.set $el (i32.add (local.get $eb) (i32.mul (local.get $e) (i32.const 36))))
        (local.set $np
          (select (i32.const 3) (i32.const 4) (i32.lt_s (i32.load offset=12 (local.get $el)) (i32.const 0))))
        (local.set $j (i32.const 0))
        (block $nd
          (loop $nl
            (br_if $nd (i32.ge_u (local.get $j) (local.get $np)))
            (local.set $a
              (call $p_node (i32.load (i32.add (local.get $el) (i32.shl (local.get $j) (i32.const 2))))))
            (local.set $x
              (if (result f64) (local.get $g)
                (then (f64.load offset=24 (local.get $a)))  ;; p
                (else (f64.load (local.get $a)))))  ;; v
            (local.set $y (f64.load offset=8 (local.get $a)))  ;; u
            (if (i32.eqz (local.get $j))
              (then
                (local.set $ax (local.get $x))
                (local.set $bx (local.get $x))
                (local.set $ay (local.get $y))
                (local.set $by (local.get $y)))
              (else
                (local.set $ax (select (local.get $x) (local.get $ax) (f64.lt (local.get $x) (local.get $ax))))
                (local.set $bx (select (local.get $x) (local.get $bx) (f64.gt (local.get $x) (local.get $bx))))
                (local.set $ay (select (local.get $y) (local.get $ay) (f64.lt (local.get $y) (local.get $ay))))
                (local.set $by (select (local.get $y) (local.get $by) (f64.gt (local.get $y) (local.get $by))))))
            (local.set $j (i32.add (local.get $j) (i32.const 1)))
            (br $nl)))
        (if (local.get $g)
          (then
            (local.set $ay (f64.load (i32.add (global.get $PHLO5) (i32.shl (local.get $e) (i32.const 3)))))
            (local.set $by (f64.load (i32.add (global.get $PHHI5) (i32.shl (local.get $e) (i32.const 3)))))))
        (local.set $mx (f64.mul (f64.const 1.0e-8) (f64.sub (local.get $bx) (local.get $ax))))
        (local.set $my (f64.mul (f64.const 1.0e-8) (f64.sub (local.get $by) (local.get $ay))))
        (if (local.get $g)
          (then
            (local.set $i0 (call $p_cl (call $p_xp (f64.sub (local.get $ax) (local.get $mx)))))
            (local.set $i1 (call $p_cl (call $p_xp (f64.add (local.get $bx) (local.get $mx)))))
            (local.set $j0 (call $p_cl (call $p_yh (f64.sub (local.get $ay) (local.get $my)))))
            (local.set $j1 (call $p_cl (call $p_yh (f64.add (local.get $by) (local.get $my))))))
          (else
            (local.set $i0 (call $p_cl (call $p_xv (f64.sub (local.get $ax) (local.get $mx)))))
            (local.set $i1 (call $p_cl (call $p_xv (f64.add (local.get $bx) (local.get $mx)))))
            (local.set $j0 (call $p_cl (call $p_yu (f64.sub (local.get $ay) (local.get $my)))))
            (local.set $j1 (call $p_cl (call $p_yu (f64.add (local.get $by) (local.get $my)))))))
        (local.set $j (local.get $j0))
        (block $jd
          (loop $jl
            (br_if $jd (i32.gt_s (local.get $j) (local.get $j1)))
            (local.set $i (local.get $i0))
            (block $id
              (loop $il
                (br_if $id (i32.gt_s (local.get $i) (local.get $i1)))
                (local.set $cp
                  (i32.add (global.get $PGC5)
                    (i32.shl (i32.add (i32.shl (local.get $j) (i32.const 6)) (local.get $i)) (i32.const 2))))
                (if (local.get $write)
                  (then
                    (i32.store
                      (i32.add (local.get $ls) (i32.shl (i32.load (local.get $cp)) (i32.const 2)))
                      (local.get $e))))
                (i32.store (local.get $cp) (i32.add (i32.load (local.get $cp)) (i32.const 1)))
                (local.set $i (i32.add (local.get $i) (i32.const 1)))
                (br $il)))
            (local.set $j (i32.add (local.get $j) (i32.const 1)))
            (br $jl))))
      (local.set $e (i32.add (local.get $e) (i32.const 1)))
      (br $elp))))

;; $p_table(ne): the table (B4), laid by a boot that is not refused. Element e's row is 256 bytes at
;; $PTB5 + 256 e. It is set to 0. Then, for an element of shape 0 whose box in the plane of volume and energy
;; has dx > 0 and dy > 0, it is filled with the numbers of B5's inv that the corners alone give, x a corner's
;; volume and y its energy, each formed by B5's own operations in B5's order, and with the four corners:
;;     0 the byte 1;  1 the element's kind;  2 the byte 1 in steam's class (A = 0), 0 otherwise
;;     8 xlo, 16 xhi, 24 ylo, 32 yhi, 40 rx, 48 ry, 56 ex, 64 ey, 72 fx, 80 fy, 88 gx, 96 gy, 104 k2     f64
;;   112 c1 = ex fy - ey fx, the first two terms of k1                                                  f64
;;   128 corner a's 32 bytes as the sheet holds them (v, u, T, p), 160 b's, 192 c's, 224 d's
;; p_vu's test of a hint reads a row in place of forming these again. No row past ne is written.
(func $p_table (param $ne i32)
  (local $e i32) (local $r i32) (local $el i32) (local $a i32) (local $b i32) (local $c i32) (local $d i32)
  (local $xa f64) (local $xb f64) (local $xc f64) (local $xd f64)
  (local $ya f64) (local $yb f64) (local $yc f64) (local $yd f64)
  (local $xlo f64) (local $xhi f64) (local $ylo f64) (local $yhi f64) (local $dx f64) (local $dy f64)
  (local $rx f64) (local $ry f64) (local $ex f64) (local $ey f64) (local $fx f64) (local $fy f64)
  (local $gx f64) (local $gy f64)
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $e) (local.get $ne)))
      (local.set $r (i32.add (global.get $PTB5) (i32.shl (local.get $e) (i32.const 8))))
      (call $m_zero (local.get $r) (i32.const 256))
      (block $none
        (br_if $none (i32.load8_u (i32.add (global.get $PSHP5) (local.get $e))))  ;; a shape that is not 0
        (local.set $el (call $p_el (local.get $e)))
        (local.set $a (call $p_node (i32.load (local.get $el))))
        (local.set $b (call $p_node (i32.load offset=4 (local.get $el))))
        (local.set $c (call $p_node (i32.load offset=8 (local.get $el))))
        (local.set $d (call $p_node (i32.load offset=12 (local.get $el))))
        (local.set $xa (f64.load (local.get $a))) (local.set $ya (f64.load offset=8 (local.get $a)))
        (local.set $xb (f64.load (local.get $b))) (local.set $yb (f64.load offset=8 (local.get $b)))
        (local.set $xc (f64.load (local.get $c))) (local.set $yc (f64.load offset=8 (local.get $c)))
        (local.set $xd (f64.load (local.get $d))) (local.set $yd (f64.load offset=8 (local.get $d)))
        (local.set $xlo (local.get $xa))
        (local.set $xlo (select (local.get $xb) (local.get $xlo) (f64.lt (local.get $xb) (local.get $xlo))))
        (local.set $xlo (select (local.get $xc) (local.get $xlo) (f64.lt (local.get $xc) (local.get $xlo))))
        (local.set $xlo (select (local.get $xd) (local.get $xlo) (f64.lt (local.get $xd) (local.get $xlo))))
        (local.set $xhi (local.get $xa))
        (local.set $xhi (select (local.get $xb) (local.get $xhi) (f64.gt (local.get $xb) (local.get $xhi))))
        (local.set $xhi (select (local.get $xc) (local.get $xhi) (f64.gt (local.get $xc) (local.get $xhi))))
        (local.set $xhi (select (local.get $xd) (local.get $xhi) (f64.gt (local.get $xd) (local.get $xhi))))
        (local.set $ylo (local.get $ya))
        (local.set $ylo (select (local.get $yb) (local.get $ylo) (f64.lt (local.get $yb) (local.get $ylo))))
        (local.set $ylo (select (local.get $yc) (local.get $ylo) (f64.lt (local.get $yc) (local.get $ylo))))
        (local.set $ylo (select (local.get $yd) (local.get $ylo) (f64.lt (local.get $yd) (local.get $ylo))))
        (local.set $yhi (local.get $ya))
        (local.set $yhi (select (local.get $yb) (local.get $yhi) (f64.gt (local.get $yb) (local.get $yhi))))
        (local.set $yhi (select (local.get $yc) (local.get $yhi) (f64.gt (local.get $yc) (local.get $yhi))))
        (local.set $yhi (select (local.get $yd) (local.get $yhi) (f64.gt (local.get $yd) (local.get $yhi))))
        (local.set $dx (f64.sub (local.get $xhi) (local.get $xlo)))
        (local.set $dy (f64.sub (local.get $yhi) (local.get $ylo)))
        (br_if $none
          (i32.eqz (i32.and (f64.gt (local.get $dx) (f64.const 0)) (f64.gt (local.get $dy) (f64.const 0)))))
        (local.set $rx (f64.div (f64.const 1) (local.get $dx)))
        (local.set $ry (f64.div (f64.const 1) (local.get $dy)))
        (local.set $ex (f64.mul (f64.sub (local.get $xb) (local.get $xa)) (local.get $rx)))
        (local.set $ey (f64.mul (f64.sub (local.get $yb) (local.get $ya)) (local.get $ry)))
        (local.set $fx (f64.mul (f64.sub (local.get $xd) (local.get $xa)) (local.get $rx)))
        (local.set $fy (f64.mul (f64.sub (local.get $yd) (local.get $ya)) (local.get $ry)))
        (local.set $gx
          (f64.mul
            (f64.sub (f64.add (f64.sub (local.get $xa) (local.get $xb)) (local.get $xc)) (local.get $xd))
            (local.get $rx)))
        (local.set $gy
          (f64.mul
            (f64.sub (f64.add (f64.sub (local.get $ya) (local.get $yb)) (local.get $yc)) (local.get $yd))
            (local.get $ry)))
        (i32.store8 (local.get $r) (i32.const 1))
        (i32.store8 offset=1 (local.get $r) (i32.load8_u offset=16 (local.get $el)))  ;; kind
        (i32.store8 offset=2 (local.get $r) (i32.eqz (i32.load8_s offset=17 (local.get $el))))  ;; A = 0
        (f64.store offset=8 (local.get $r) (local.get $xlo))
        (f64.store offset=16 (local.get $r) (local.get $xhi))
        (f64.store offset=24 (local.get $r) (local.get $ylo))
        (f64.store offset=32 (local.get $r) (local.get $yhi))
        (f64.store offset=40 (local.get $r) (local.get $rx))
        (f64.store offset=48 (local.get $r) (local.get $ry))
        (f64.store offset=56 (local.get $r) (local.get $ex))
        (f64.store offset=64 (local.get $r) (local.get $ey))
        (f64.store offset=72 (local.get $r) (local.get $fx))
        (f64.store offset=80 (local.get $r) (local.get $fy))
        (f64.store offset=88 (local.get $r) (local.get $gx))
        (f64.store offset=96 (local.get $r) (local.get $gy))
        (f64.store offset=104 (local.get $r)  ;; k2 = gx fy - gy fx
          (f64.sub (f64.mul (local.get $gx) (local.get $fy)) (f64.mul (local.get $gy) (local.get $fx))))
        (f64.store offset=112 (local.get $r)  ;; c1 = ex fy - ey fx
          (f64.sub (f64.mul (local.get $ex) (local.get $fy)) (f64.mul (local.get $ey) (local.get $fx))))
        (call $m_copy (i32.add (local.get $r) (i32.const 128)) (local.get $a) (i32.const 32))
        (call $m_copy (i32.add (local.get $r) (i32.const 160)) (local.get $b) (i32.const 32))
        (call $m_copy (i32.add (local.get $r) (i32.const 192)) (local.get $c) (i32.const 32))
        (call $m_copy (i32.add (local.get $r) (i32.const 224)) (local.get $d) (i32.const 32)))
      (local.set $e (i32.add (local.get $e) (i32.const 1)))
      (br $next))))

;; p_boot(len) -> i32: take the sheet the host has written at $PSH5, len bytes of it (B4). Returns ne, or -2
;; refused, by the first that applies:
;;   9 a sheet is booted already;
;;   3 unless len >= 16, the first eight bytes are HSHEET05, 3 <= nn <= 65,536, 1 <= ne <= 65,536 and
;;     len = 16 + 32 nn + 36 ne;
;;   4 a node whose v, u, T or p is not finite, or whose v, T or p is not above 0, nodes in index order;
;;   5 an element's fields, then 6 its corners at one place, elements in index order;
;;   7 unless vmin < V0 < vmax, umin < umax and pmin < pmax; 7 unless hmin < hmax;
;;   8 a grid's list longer than 1,048,576, grid 0 first.
;; Writes the shapes, HLO, HHI, the two grids' starts and lists, the table and, last, the words. A refused boot
;; leaves every word as it was but prefusals and pwhy, and writes no row of the table: the bounds and the maps'
;; words are stored before the grids are counted, because the maps read them, and are set back to 0 if a list is
;; too long (no sheet is booted, so they were 0).
(func $p_boot (export "p_boot") (param $len i32) (result i32)
  (local $nn i32) (local $ne i32) (local $i i32) (local $e i32) (local $el i32) (local $eb i32)
  (local $a i32) (local $j i32) (local $np i32) (local $sh i32)
  (local $g i32) (local $st i32) (local $tot i32) (local $cp i32) (local $c i32)
  (local $v f64) (local $u f64) (local $t f64) (local $p f64)
  (local $vmin f64) (local $vmax f64) (local $umin f64) (local $umax f64) (local $pmin f64) (local $pmax f64)
  (local $hmin f64) (local $hmax f64) (local $pl f64) (local $ph f64) (local $h1 f64) (local $h2 f64)
  (local $x f64) (local $y f64) (local $lo f64) (local $hi f64) (local $lv0 f64) (local $lp0 f64)
  ;; 9
  (if (i32.eq (i32.load (global.get $PH5)) (i32.const 1))
    (then (return (call $p_refuse (i32.const 9)))))
  ;; 3
  (if (i32.lt_s (local.get $len) (i32.const 16))
    (then (return (call $p_refuse (i32.const 3)))))
  (if (i64.ne (i64.load (global.get $PSH5)) (i64.const 0x3530544545485348))  ;; HSHEET05
    (then (return (call $p_refuse (i32.const 3)))))
  (local.set $nn (i32.load offset=8 (global.get $PSH5)))
  (local.set $ne (i32.load offset=12 (global.get $PSH5)))
  (if (i32.or
        (i32.or (i32.lt_u (local.get $nn) (i32.const 3)) (i32.gt_u (local.get $nn) (i32.const 65536)))
        (i32.or (i32.lt_u (local.get $ne) (i32.const 1)) (i32.gt_u (local.get $ne) (i32.const 65536))))
    (then (return (call $p_refuse (i32.const 3)))))
  (if (i32.ne (local.get $len)
        (i32.add (i32.const 16)
          (i32.add (i32.shl (local.get $nn) (i32.const 5)) (i32.mul (local.get $ne) (i32.const 36)))))
    (then (return (call $p_refuse (i32.const 3)))))
  ;; 4: the nodes
  (local.set $i (i32.const 0))
  (block $nd
    (loop $nl
      (br_if $nd (i32.ge_u (local.get $i) (local.get $nn)))
      (local.set $a (call $p_node (local.get $i)))
      (local.set $v (f64.load (local.get $a)))
      (local.set $u (f64.load offset=8 (local.get $a)))
      (local.set $t (f64.load offset=16 (local.get $a)))
      (local.set $p (f64.load offset=24 (local.get $a)))
      (if (i32.eqz
            (i32.and
              (i32.and
                (i32.and (call $p_fin (local.get $v)) (call $p_fin (local.get $u)))
                (i32.and (call $p_fin (local.get $t)) (call $p_fin (local.get $p))))
              (i32.and (f64.gt (local.get $v) (f64.const 0))
                (i32.and (f64.gt (local.get $t) (f64.const 0)) (f64.gt (local.get $p) (f64.const 0))))))
        (then (return (call $p_refuse (i32.const 4)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $nl)))
  ;; 5 and 6, and the shapes
  (local.set $eb (call $p_el (i32.const 0)))
  (local.set $e (i32.const 0))
  (block $ed
    (loop $elp
      (br_if $ed (i32.ge_u (local.get $e) (local.get $ne)))
      (local.set $el (i32.add (local.get $eb) (i32.mul (local.get $e) (i32.const 36))))
      (if (i32.eqz (call $p_fields (local.get $el) (local.get $nn) (local.get $ne)))
        (then (return (call $p_refuse (i32.const 5)))))
      (local.set $sh (call $p_shape (local.get $el)))
      (if (i32.lt_s (local.get $sh) (i32.const 0))
        (then (return (call $p_refuse (i32.const 6)))))
      (i32.store8 (i32.add (global.get $PSHP5) (local.get $e)) (local.get $sh))
      (local.set $e (i32.add (local.get $e) (i32.const 1)))
      (br $elp)))
  ;; the bounds: the least and the greatest v, u and p over the nodes in the order of their index
  (local.set $a (call $p_node (i32.const 0)))
  (local.set $vmin (f64.load (local.get $a)))
  (local.set $vmax (local.get $vmin))
  (local.set $umin (f64.load offset=8 (local.get $a)))
  (local.set $umax (local.get $umin))
  (local.set $pmin (f64.load offset=24 (local.get $a)))
  (local.set $pmax (local.get $pmin))
  (local.set $i (i32.const 1))
  (block $bd
    (loop $bl
      (br_if $bd (i32.ge_u (local.get $i) (local.get $nn)))
      (local.set $a (call $p_node (local.get $i)))
      (local.set $v (f64.load (local.get $a)))
      (local.set $u (f64.load offset=8 (local.get $a)))
      (local.set $p (f64.load offset=24 (local.get $a)))
      (local.set $vmin (select (local.get $v) (local.get $vmin) (f64.lt (local.get $v) (local.get $vmin))))
      (local.set $vmax (select (local.get $v) (local.get $vmax) (f64.gt (local.get $v) (local.get $vmax))))
      (local.set $umin (select (local.get $u) (local.get $umin) (f64.lt (local.get $u) (local.get $umin))))
      (local.set $umax (select (local.get $u) (local.get $umax) (f64.gt (local.get $u) (local.get $umax))))
      (local.set $pmin (select (local.get $p) (local.get $pmin) (f64.lt (local.get $p) (local.get $pmin))))
      (local.set $pmax (select (local.get $p) (local.get $pmax) (f64.gt (local.get $p) (local.get $pmax))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $bl)))
  ;; 7
  (if (i32.eqz
        (i32.and
          (i32.and (f64.lt (local.get $vmin) (f64.const 2.0e-3)) (f64.lt (f64.const 2.0e-3) (local.get $vmax)))
          (i32.and (f64.lt (local.get $umin) (local.get $umax)) (f64.lt (local.get $pmin) (local.get $pmax)))))
    (then (return (call $p_refuse (i32.const 7)))))
  ;; an element's enthalpies: pl and ph the least and the greatest p of its nodes; for each node
  ;; h1 = u + pl v, h2 = u + ph v, the lesser and the greater; HLO the least lesser, HHI the greatest greater
  (local.set $e (i32.const 0))
  (block $hd
    (loop $hl
      (br_if $hd (i32.ge_u (local.get $e) (local.get $ne)))
      (local.set $el (i32.add (local.get $eb) (i32.mul (local.get $e) (i32.const 36))))
      (local.set $np
        (select (i32.const 3) (i32.const 4) (i32.lt_s (i32.load offset=12 (local.get $el)) (i32.const 0))))
      (local.set $pl (f64.load offset=24 (call $p_node (i32.load (local.get $el)))))
      (local.set $ph (local.get $pl))
      (local.set $j (i32.const 1))
      (block $pd
        (loop $pp
          (br_if $pd (i32.ge_u (local.get $j) (local.get $np)))
          (local.set $p
            (f64.load offset=24
              (call $p_node (i32.load (i32.add (local.get $el) (i32.shl (local.get $j) (i32.const 2)))))))
          (local.set $pl (select (local.get $p) (local.get $pl) (f64.lt (local.get $p) (local.get $pl))))
          (local.set $ph (select (local.get $p) (local.get $ph) (f64.gt (local.get $p) (local.get $ph))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $pp)))
      (local.set $j (i32.const 0))
      (block $qd
        (loop $ql
          (br_if $qd (i32.ge_u (local.get $j) (local.get $np)))
          (local.set $a
            (call $p_node (i32.load (i32.add (local.get $el) (i32.shl (local.get $j) (i32.const 2))))))
          (local.set $v (f64.load (local.get $a)))
          (local.set $u (f64.load offset=8 (local.get $a)))
          (local.set $h1 (f64.add (local.get $u) (f64.mul (local.get $pl) (local.get $v))))
          (local.set $h2 (f64.add (local.get $u) (f64.mul (local.get $ph) (local.get $v))))
          (local.set $x (select (local.get $h1) (local.get $h2) (f64.lt (local.get $h1) (local.get $h2))))
          (local.set $y (select (local.get $h2) (local.get $h1) (f64.lt (local.get $h1) (local.get $h2))))
          (if (i32.eqz (local.get $j))
            (then
              (local.set $lo (local.get $x))
              (local.set $hi (local.get $y)))
            (else
              (local.set $lo (select (local.get $x) (local.get $lo) (f64.lt (local.get $x) (local.get $lo))))
              (local.set $hi (select (local.get $y) (local.get $hi) (f64.gt (local.get $y) (local.get $hi))))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $ql)))
      (f64.store (i32.add (global.get $PHLO5) (i32.shl (local.get $e) (i32.const 3))) (local.get $lo))
      (f64.store (i32.add (global.get $PHHI5) (i32.shl (local.get $e) (i32.const 3))) (local.get $hi))
      (if (i32.eqz (local.get $e))
        (then
          (local.set $hmin (local.get $lo))
          (local.set $hmax (local.get $hi)))
        (else
          (local.set $hmin (select (local.get $lo) (local.get $hmin) (f64.lt (local.get $lo) (local.get $hmin))))
          (local.set $hmax (select (local.get $hi) (local.get $hmax) (f64.gt (local.get $hi) (local.get $hmax))))))
      (local.set $e (i32.add (local.get $e) (i32.const 1)))
      (br $hl)))
  ;; 7
  (if (i32.eqz (f64.lt (local.get $hmin) (local.get $hmax)))
    (then (return (call $p_refuse (i32.const 7)))))
  ;; the bounds and the maps' words (offsets 32 to 144)
  (f64.store offset=32 (global.get $PH5) (local.get $vmin))
  (f64.store offset=40 (global.get $PH5) (local.get $vmax))
  (f64.store offset=48 (global.get $PH5) (local.get $umin))
  (f64.store offset=56 (global.get $PH5) (local.get $umax))
  (f64.store offset=64 (global.get $PH5) (local.get $pmin))
  (f64.store offset=72 (global.get $PH5) (local.get $pmax))
  (f64.store offset=80 (global.get $PH5) (local.get $hmin))
  (f64.store offset=88 (global.get $PH5) (local.get $hmax))
  (local.set $lv0 (call $p_lg (f64.const 2.0e-3)))
  (local.set $lp0 (call $p_lg (local.get $pmin)))
  (f64.store offset=96 (global.get $PH5) (local.get $lv0))  ;; lv0 = lg(V0)
  (f64.store offset=104 (global.get $PH5) (f64.sub (call $p_lg (local.get $vmax)) (local.get $lv0)))  ;; lvd
  (f64.store offset=112 (global.get $PH5) (local.get $lp0))  ;; lp0 = lg(pmin)
  (f64.store offset=120 (global.get $PH5) (f64.sub (call $p_lg (local.get $pmax)) (local.get $lp0)))  ;; lpd
  (f64.store offset=128 (global.get $PH5) (f64.sub (local.get $umax) (local.get $umin)))  ;; ud
  (f64.store offset=136 (global.get $PH5) (f64.sub (f64.const 2.0e-3) (local.get $vmin)))  ;; vd = V0 - vmin
  (f64.store offset=144 (global.get $PH5) (f64.sub (local.get $hmax) (local.get $hmin)))  ;; hd
  ;; the two grids: for each in turn the entries are counted, the count is tested (8), and the list is written
  (local.set $g (i32.const 0))
  (block $gd
    (loop $gl
      (br_if $gd (i32.ge_u (local.get $g) (i32.const 2)))
      (call $m_zero (global.get $PGC5) (i32.const 16384))
      (call $p_grid (local.get $g) (local.get $ne) (i32.const 0))
      ;; start[b] is the number of entries of the buckets before b, and start[4096] the number in all;
      ;; $PGC5[b] becomes the place the bucket's next entry is written at
      (local.set $st (i32.add (global.get $PGS5) (i32.mul (local.get $g) (i32.const 16388))))
      (local.set $tot (i32.const 0))
      (local.set $i (i32.const 0))
      (block $sd
        (loop $sl
          (br_if $sd (i32.ge_u (local.get $i) (i32.const 4096)))
          (local.set $cp (i32.add (global.get $PGC5) (i32.shl (local.get $i) (i32.const 2))))
          (local.set $c (i32.load (local.get $cp)))
          (i32.store (i32.add (local.get $st) (i32.shl (local.get $i) (i32.const 2))) (local.get $tot))
          (i32.store (local.get $cp) (local.get $tot))
          (local.set $tot (i32.add (local.get $tot) (local.get $c)))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $sl)))
      (i32.store offset=16384 (local.get $st) (local.get $tot))
      (if (i32.gt_u (local.get $tot) (i32.const 1048576))
        (then
          (call $m_zero (i32.add (global.get $PH5) (i32.const 32)) (i32.const 120))
          (return (call $p_refuse (i32.const 8)))))
      (call $p_grid (local.get $g) (local.get $ne) (i32.const 1))
      (local.set $g (i32.add (local.get $g) (i32.const 1)))
      (br $gl)))
  (call $p_table (local.get $ne))
  (i32.store offset=16 (global.get $PH5) (local.get $nn))
  (i32.store offset=20 (global.get $PH5) (local.get $ne))
  (i32.store offset=4 (global.get $PH5) (i32.const -1))  ;; plast
  (i32.store (global.get $PH5) (i32.const 1))  ;; ph5
  (local.get $ne))

;; ---------------------------------------------------------------------------------------------
;; the two inverses and the state (B5)

;; $p_inv(xa, xb, xc, xd, ya, yb, yc, yd, x, y, eps) -> i32: four corners. The inverse of (s, t) -> (x, y) with
;; corner a at (0, 0), b at (1, 0), c at (1, 1) and d at (0, 1), at the width eps. 1 accepted, with the place
;; in $pS and $pT, each clamped to 0..1; 0 rejected, with the two untouched.
(func $p_inv
  (param $xa f64) (param $xb f64) (param $xc f64) (param $xd f64)
  (param $ya f64) (param $yb f64) (param $yc f64) (param $yd f64)
  (param $x f64) (param $y f64) (param $eps f64) (result i32)
  (local $xlo f64) (local $xhi f64) (local $ylo f64) (local $yhi f64) (local $dx f64) (local $dy f64)
  (local $rx f64) (local $ry f64) (local $ex f64) (local $ey f64) (local $fx f64) (local $fy f64)
  (local $gx f64) (local $gy f64) (local $hx f64) (local $hy f64)
  (local $k2 f64) (local $k1 f64) (local $k0 f64) (local $w f64) (local $q f64)
  (local $t f64) (local $s f64) (local $qx f64) (local $qy f64) (local $me f64) (local $pe f64) (local $r i32)
  (local.set $xlo (local.get $xa))
  (local.set $xlo (select (local.get $xb) (local.get $xlo) (f64.lt (local.get $xb) (local.get $xlo))))
  (local.set $xlo (select (local.get $xc) (local.get $xlo) (f64.lt (local.get $xc) (local.get $xlo))))
  (local.set $xlo (select (local.get $xd) (local.get $xlo) (f64.lt (local.get $xd) (local.get $xlo))))
  (local.set $xhi (local.get $xa))
  (local.set $xhi (select (local.get $xb) (local.get $xhi) (f64.gt (local.get $xb) (local.get $xhi))))
  (local.set $xhi (select (local.get $xc) (local.get $xhi) (f64.gt (local.get $xc) (local.get $xhi))))
  (local.set $xhi (select (local.get $xd) (local.get $xhi) (f64.gt (local.get $xd) (local.get $xhi))))
  (local.set $ylo (local.get $ya))
  (local.set $ylo (select (local.get $yb) (local.get $ylo) (f64.lt (local.get $yb) (local.get $ylo))))
  (local.set $ylo (select (local.get $yc) (local.get $ylo) (f64.lt (local.get $yc) (local.get $ylo))))
  (local.set $ylo (select (local.get $yd) (local.get $ylo) (f64.lt (local.get $yd) (local.get $ylo))))
  (local.set $yhi (local.get $ya))
  (local.set $yhi (select (local.get $yb) (local.get $yhi) (f64.gt (local.get $yb) (local.get $yhi))))
  (local.set $yhi (select (local.get $yc) (local.get $yhi) (f64.gt (local.get $yc) (local.get $yhi))))
  (local.set $yhi (select (local.get $yd) (local.get $yhi) (f64.gt (local.get $yd) (local.get $yhi))))
  (local.set $dx (f64.sub (local.get $xhi) (local.get $xlo)))
  (local.set $dy (f64.sub (local.get $yhi) (local.get $ylo)))
  ;; reject unless x >= xlo - eps dx and x <= xhi + eps dx and y >= ylo - eps dy and y <= yhi + eps dy
  (if (i32.eqz
        (i32.and
          (i32.and
            (f64.ge (local.get $x) (f64.sub (local.get $xlo) (f64.mul (local.get $eps) (local.get $dx))))
            (f64.le (local.get $x) (f64.add (local.get $xhi) (f64.mul (local.get $eps) (local.get $dx)))))
          (i32.and
            (f64.ge (local.get $y) (f64.sub (local.get $ylo) (f64.mul (local.get $eps) (local.get $dy))))
            (f64.le (local.get $y) (f64.add (local.get $yhi) (f64.mul (local.get $eps) (local.get $dy)))))))
    (then (return (i32.const 0))))
  ;; reject unless dx > 0 and dy > 0
  (if (i32.eqz (i32.and (f64.gt (local.get $dx) (f64.const 0)) (f64.gt (local.get $dy) (f64.const 0))))
    (then (return (i32.const 0))))
  (local.set $rx (f64.div (f64.const 1) (local.get $dx)))
  (local.set $ry (f64.div (f64.const 1) (local.get $dy)))
  (local.set $ex (f64.mul (f64.sub (local.get $xb) (local.get $xa)) (local.get $rx)))
  (local.set $ey (f64.mul (f64.sub (local.get $yb) (local.get $ya)) (local.get $ry)))
  (local.set $fx (f64.mul (f64.sub (local.get $xd) (local.get $xa)) (local.get $rx)))
  (local.set $fy (f64.mul (f64.sub (local.get $yd) (local.get $ya)) (local.get $ry)))
  ;; gx = (xa - xb + xc - xd) rx
  (local.set $gx
    (f64.mul
      (f64.sub (f64.add (f64.sub (local.get $xa) (local.get $xb)) (local.get $xc)) (local.get $xd))
      (local.get $rx)))
  (local.set $gy
    (f64.mul
      (f64.sub (f64.add (f64.sub (local.get $ya) (local.get $yb)) (local.get $yc)) (local.get $yd))
      (local.get $ry)))
  (local.set $hx (f64.mul (f64.sub (local.get $x) (local.get $xa)) (local.get $rx)))
  (local.set $hy (f64.mul (f64.sub (local.get $y) (local.get $ya)) (local.get $ry)))
  ;; k2 = gx fy - gy fx;  k1 = ex fy - ey fx + hx gy - hy gx;  k0 = hx ey - hy ex
  (local.set $k2
    (f64.sub (f64.mul (local.get $gx) (local.get $fy)) (f64.mul (local.get $gy) (local.get $fx))))
  (local.set $k1
    (f64.sub
      (f64.add
        (f64.sub (f64.mul (local.get $ex) (local.get $fy)) (f64.mul (local.get $ey) (local.get $fx)))
        (f64.mul (local.get $hx) (local.get $gy)))
      (f64.mul (local.get $hy) (local.get $gx))))
  (local.set $k0
    (f64.sub (f64.mul (local.get $hx) (local.get $ey)) (f64.mul (local.get $hy) (local.get $ex))))
  ;; w = k1 k1 - 4 k0 k2;  reject unless w >= 0;  w = sqrt(w)
  (local.set $w
    (f64.sub (f64.mul (local.get $k1) (local.get $k1))
      (f64.mul (f64.mul (f64.const 4) (local.get $k0)) (local.get $k2))))
  (if (i32.eqz (f64.ge (local.get $w) (f64.const 0))) (then (return (i32.const 0))))
  (local.set $w (f64.sqrt (local.get $w)))
  ;; q = -0.5 (k1 + (k1 < 0 ? -w : w))
  (local.set $q
    (f64.mul (f64.const -0.5)
      (f64.add (local.get $k1)
        (select (f64.neg (local.get $w)) (local.get $w) (f64.lt (local.get $k1) (f64.const 0))))))
  (local.set $me (f64.neg (local.get $eps)))
  (local.set $pe (f64.add (f64.const 1) (local.get $eps)))
  ;; for t = k0 / q, then t = q / k2
  (local.set $r (i32.const 0))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $r) (i32.const 2)))
      (local.set $t
        (if (result f64) (local.get $r)
          (then (f64.div (local.get $q) (local.get $k2)))
          (else (f64.div (local.get $k0) (local.get $q)))))
      (local.set $qx (f64.add (local.get $ex) (f64.mul (local.get $gx) (local.get $t))))
      (local.set $qy (f64.add (local.get $ey) (f64.mul (local.get $gy) (local.get $t))))
      ;; s = abs(qx) > abs(qy) ? (hx - fx t) / qx : (hy - fy t) / qy
      (local.set $s
        (if (result f64) (f64.gt (f64.abs (local.get $qx)) (f64.abs (local.get $qy)))
          (then
            (f64.div (f64.sub (local.get $hx) (f64.mul (local.get $fx) (local.get $t))) (local.get $qx)))
          (else
            (f64.div (f64.sub (local.get $hy) (f64.mul (local.get $fy) (local.get $t))) (local.get $qy)))))
      (if (i32.and
            (i32.and (f64.ge (local.get $s) (local.get $me)) (f64.le (local.get $s) (local.get $pe)))
            (i32.and (f64.ge (local.get $t) (local.get $me)) (f64.le (local.get $t) (local.get $pe))))
        (then
          (global.set $pS (call $p_clamp (local.get $s)))
          (global.set $pT (call $p_clamp (local.get $t)))
          (return (i32.const 1))))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $l)))
  (i32.const 0))

;; $p_tri(x0, y0, x1, y1, x2, y2, x, y, eps) -> i32: three corners 0, 1, 2, at the width eps. 1 accepted, with
;; the weights of corners 1 and 2 in $pW1 and $pW2, each clamped to 0..1; 0 rejected, with the two untouched.
(func $p_tri
  (param $x0 f64) (param $y0 f64) (param $x1 f64) (param $y1 f64) (param $x2 f64) (param $y2 f64)
  (param $x f64) (param $y f64) (param $eps f64) (result i32)
  (local $bx f64) (local $by f64) (local $cx f64) (local $cy f64) (local $px f64) (local $py f64)
  (local $det f64) (local $rd f64) (local $w0 f64) (local $w1 f64) (local $w2 f64) (local $me f64)
  (local.set $bx (f64.sub (local.get $x1) (local.get $x0)))
  (local.set $by (f64.sub (local.get $y1) (local.get $y0)))
  (local.set $cx (f64.sub (local.get $x2) (local.get $x0)))
  (local.set $cy (f64.sub (local.get $y2) (local.get $y0)))
  (local.set $px (f64.sub (local.get $x) (local.get $x0)))
  (local.set $py (f64.sub (local.get $y) (local.get $y0)))
  (local.set $det
    (f64.sub (f64.mul (local.get $bx) (local.get $cy)) (f64.mul (local.get $by) (local.get $cx))))
  (if (f64.eq (local.get $det) (f64.const 0)) (then (return (i32.const 0))))
  (local.set $rd (f64.div (f64.const 1) (local.get $det)))
  (local.set $w1
    (f64.mul
      (f64.sub (f64.mul (local.get $px) (local.get $cy)) (f64.mul (local.get $py) (local.get $cx)))
      (local.get $rd)))
  (local.set $w2
    (f64.mul
      (f64.sub (f64.mul (local.get $bx) (local.get $py)) (f64.mul (local.get $by) (local.get $px)))
      (local.get $rd)))
  (local.set $w0 (f64.sub (f64.sub (f64.const 1) (local.get $w1)) (local.get $w2)))
  (local.set $me (f64.neg (local.get $eps)))
  (if (i32.eqz
        (i32.and (f64.ge (local.get $w0) (local.get $me))
          (i32.and (f64.ge (local.get $w1) (local.get $me)) (f64.ge (local.get $w2) (local.get $me)))))
    (then (return (i32.const 0))))
  (global.set $pW1 (call $p_clamp (local.get $w1)))
  (global.set $pW2 (call $p_clamp (local.get $w2)))
  (i32.const 1))

;; $p_st(sh): the place of a four-node element two of whose corners are one place, from tri's weights.
;;   sh 1, tested on corners a, b, c:  r = W1 + W2;  S = r > 1 ? 1 : r;  T = r > 0 ? W2 / r : 0
;;   sh 2, tested on corners a, b, d:  S = W1;  r = 1 - W1;  t = r > 0 ? W2 / r : 0;  T = t > 1 ? 1 : t
(func $p_st (param $sh i32)
  (local $r f64) (local $t f64)
  (if (i32.eq (local.get $sh) (i32.const 1))
    (then
      (local.set $r (f64.add (global.get $pW1) (global.get $pW2)))
      (global.set $pS (select (f64.const 1) (local.get $r) (f64.gt (local.get $r) (f64.const 1))))
      (global.set $pT
        (if (result f64) (f64.gt (local.get $r) (f64.const 0))
          (then (f64.div (global.get $pW2) (local.get $r)))
          (else (f64.const 0)))))
    (else
      (global.set $pS (global.get $pW1))
      (local.set $r (f64.sub (f64.const 1) (global.get $pW1)))
      (local.set $t
        (if (result f64) (f64.gt (local.get $r) (f64.const 0))
          (then (f64.div (global.get $pW2) (local.get $r)))
          (else (f64.const 0))))
      (global.set $pT (select (f64.const 1) (local.get $t) (f64.gt (local.get $t) (f64.const 1)))))))

;; $p_fill(el, a, b, c, d, s, t): the state of a four-node element at the place (s, t), all fourteen slots of
;; OUT (B5).   el: the element's address. a, b, c, d: its corners' addresses.
;;   w0 = (1 - s)(1 - t), w1 = s (1 - t), w2 = s t, w3 = (1 - s) t;  v = w0 v_a + w1 v_b + w2 v_c + w3 v_d
;;   OUT[0] = the same sum of T;  OUT[2] = v;  OUT[3] = s;  OUT[4] = t
;;   kind 0: OUT[1] = A = 0 ? (w0 p_a v_a + w1 p_b v_b + w2 p_c v_c + w3 p_d v_d) / v : the same sum of p
;;           OUT[5] = 1;  OUT[8] = v;  OUT[11] = the same sum of u;  slots 6, 7, 9, 10, 12, 13 = 0
;;   kind 1: OUT[5] = 1 - t;  OUT[6] = t;  OUT[8] = (1 - s) v_a + s v_b;  OUT[9] = (1 - s) v_d + s v_c
;;           OUT[1] = A = 0 ? ((1 - s) p_a v_a + s p_b v_b) / OUT[8] : (1 - s) p_a + s p_b
;;           OUT[11] = (1 - s) u_a + s u_b;  OUT[12] = (1 - s) u_d + s u_c;  slots 7, 10, 13 = 0
(func $p_fill (param $el i32) (param $a i32) (param $b i32) (param $c i32) (param $d i32)
  (param $s f64) (param $t f64)
  (local $s1 f64) (local $t1 f64) (local $w0 f64) (local $w1 f64) (local $w2 f64) (local $w3 f64)
  (local $v f64) (local $va f64)
  (local.set $s1 (f64.sub (f64.const 1) (local.get $s)))
  (local.set $t1 (f64.sub (f64.const 1) (local.get $t)))
  (local.set $w0 (f64.mul (local.get $s1) (local.get $t1)))
  (local.set $w1 (f64.mul (local.get $s) (local.get $t1)))
  (local.set $w2 (f64.mul (local.get $s) (local.get $t)))
  (local.set $w3 (f64.mul (local.get $s1) (local.get $t)))
  (local.set $v
    (f64.add
      (f64.add
        (f64.add (f64.mul (local.get $w0) (f64.load (local.get $a)))
          (f64.mul (local.get $w1) (f64.load (local.get $b))))
        (f64.mul (local.get $w2) (f64.load (local.get $c))))
      (f64.mul (local.get $w3) (f64.load (local.get $d)))))
  (f64.store offset=152 (global.get $PH5)  ;; OUT[0], T
    (f64.add
      (f64.add
        (f64.add (f64.mul (local.get $w0) (f64.load offset=16 (local.get $a)))
          (f64.mul (local.get $w1) (f64.load offset=16 (local.get $b))))
        (f64.mul (local.get $w2) (f64.load offset=16 (local.get $c))))
      (f64.mul (local.get $w3) (f64.load offset=16 (local.get $d)))))
  (f64.store offset=168 (global.get $PH5) (local.get $v))  ;; OUT[2]
  (f64.store offset=176 (global.get $PH5) (local.get $s))  ;; OUT[3]
  (f64.store offset=184 (global.get $PH5) (local.get $t))  ;; OUT[4]
  (if (i32.eqz (i32.load8_u offset=16 (local.get $el)))
    (then
      ;; kind 0
      (f64.store offset=160 (global.get $PH5)  ;; OUT[1], p
        (if (result f64) (i32.eqz (i32.load8_s offset=17 (local.get $el)))
          (then
            (f64.div
              (f64.add
                (f64.add
                  (f64.add
                    (f64.mul (f64.mul (local.get $w0) (f64.load offset=24 (local.get $a))) (f64.load (local.get $a)))
                    (f64.mul (f64.mul (local.get $w1) (f64.load offset=24 (local.get $b))) (f64.load (local.get $b))))
                  (f64.mul (f64.mul (local.get $w2) (f64.load offset=24 (local.get $c))) (f64.load (local.get $c))))
                (f64.mul (f64.mul (local.get $w3) (f64.load offset=24 (local.get $d))) (f64.load (local.get $d))))
              (local.get $v)))
          (else
            (f64.add
              (f64.add
                (f64.add (f64.mul (local.get $w0) (f64.load offset=24 (local.get $a)))
                  (f64.mul (local.get $w1) (f64.load offset=24 (local.get $b))))
                (f64.mul (local.get $w2) (f64.load offset=24 (local.get $c))))
              (f64.mul (local.get $w3) (f64.load offset=24 (local.get $d)))))))
      (f64.store offset=192 (global.get $PH5) (f64.const 1))  ;; OUT[5]
      (f64.store offset=200 (global.get $PH5) (f64.const 0))
      (f64.store offset=208 (global.get $PH5) (f64.const 0))
      (f64.store offset=216 (global.get $PH5) (local.get $v))  ;; OUT[8]
      (f64.store offset=224 (global.get $PH5) (f64.const 0))
      (f64.store offset=232 (global.get $PH5) (f64.const 0))
      (f64.store offset=240 (global.get $PH5)  ;; OUT[11], u
        (f64.add
          (f64.add
            (f64.add (f64.mul (local.get $w0) (f64.load offset=8 (local.get $a)))
              (f64.mul (local.get $w1) (f64.load offset=8 (local.get $b))))
            (f64.mul (local.get $w2) (f64.load offset=8 (local.get $c))))
          (f64.mul (local.get $w3) (f64.load offset=8 (local.get $d)))))
      (f64.store offset=248 (global.get $PH5) (f64.const 0))
      (f64.store offset=256 (global.get $PH5) (f64.const 0)))
    (else
      ;; kind 1
      (f64.store offset=192 (global.get $PH5) (local.get $t1))  ;; OUT[5] = 1 - t
      (f64.store offset=200 (global.get $PH5) (local.get $t))  ;; OUT[6]
      (f64.store offset=208 (global.get $PH5) (f64.const 0))
      (local.set $va  ;; OUT[8] = (1 - s) v_a + s v_b
        (f64.add (f64.mul (local.get $s1) (f64.load (local.get $a)))
          (f64.mul (local.get $s) (f64.load (local.get $b)))))
      (f64.store offset=216 (global.get $PH5) (local.get $va))
      (f64.store offset=224 (global.get $PH5)  ;; OUT[9] = (1 - s) v_d + s v_c
        (f64.add (f64.mul (local.get $s1) (f64.load (local.get $d)))
          (f64.mul (local.get $s) (f64.load (local.get $c)))))
      (f64.store offset=232 (global.get $PH5) (f64.const 0))
      (f64.store offset=160 (global.get $PH5)  ;; OUT[1], p
        (if (result f64) (i32.eqz (i32.load8_s offset=17 (local.get $el)))
          (then
            (f64.div
              (f64.add
                (f64.mul (f64.mul (local.get $s1) (f64.load offset=24 (local.get $a))) (f64.load (local.get $a)))
                (f64.mul (f64.mul (local.get $s) (f64.load offset=24 (local.get $b))) (f64.load (local.get $b))))
              (local.get $va)))
          (else
            (f64.add (f64.mul (local.get $s1) (f64.load offset=24 (local.get $a)))
              (f64.mul (local.get $s) (f64.load offset=24 (local.get $b)))))))
      (f64.store offset=240 (global.get $PH5)  ;; OUT[11] = (1 - s) u_a + s u_b
        (f64.add (f64.mul (local.get $s1) (f64.load offset=8 (local.get $a)))
          (f64.mul (local.get $s) (f64.load offset=8 (local.get $b)))))
      (f64.store offset=248 (global.get $PH5)  ;; OUT[12] = (1 - s) u_d + s u_c
        (f64.add (f64.mul (local.get $s1) (f64.load offset=8 (local.get $d)))
          (f64.mul (local.get $s) (f64.load offset=8 (local.get $c)))))
      (f64.store offset=256 (global.get $PH5) (f64.const 0)))))

;; ---------------------------------------------------------------------------------------------
;; an element's two tests (B6, B7). A test that rejects writes no word.

;; $p_in_vu(e, v, u, eps) -> i32: element e's test by volume and energy at the width eps. 1 accepted, with the
;; state in OUT; 0 rejected.
;;   shape 3: tri on (v_a, u_a), (v_b, u_b), (v_c, u_c); w0 = 1 - W1 - W2, and 0 if that is under 0;
;;            OUT = T_a, p_a, v, 0, 0, w0, W1, W2, v_a, v_b, v_c, u_a, u_b, u_c
;;   shape 0: inv on the four corners;  shape 1: tri on a, b, c and st(1);  shape 2: tri on a, b, d and st(2);
;;            then fill(e, S, T)
(func $p_in_vu (param $e i32) (param $v f64) (param $u f64) (param $eps f64) (result i32)
  (local $el i32) (local $a i32) (local $b i32) (local $c i32) (local $d i32) (local $sh i32) (local $z i32)
  (local $w0 f64)
  (local.set $el (call $p_el (local.get $e)))
  (local.set $a (call $p_node (i32.load (local.get $el))))
  (local.set $b (call $p_node (i32.load offset=4 (local.get $el))))
  (local.set $c (call $p_node (i32.load offset=8 (local.get $el))))
  (local.set $sh (i32.load8_u (i32.add (global.get $PSHP5) (local.get $e))))
  (if (i32.eq (local.get $sh) (i32.const 3))
    (then
      (if (i32.eqz
            (call $p_tri
              (f64.load (local.get $a)) (f64.load offset=8 (local.get $a))
              (f64.load (local.get $b)) (f64.load offset=8 (local.get $b))
              (f64.load (local.get $c)) (f64.load offset=8 (local.get $c))
              (local.get $v) (local.get $u) (local.get $eps)))
        (then (return (i32.const 0))))
      (local.set $w0 (f64.sub (f64.sub (f64.const 1) (global.get $pW1)) (global.get $pW2)))
      (local.set $w0 (select (f64.const 0) (local.get $w0) (f64.lt (local.get $w0) (f64.const 0))))
      (f64.store offset=152 (global.get $PH5) (f64.load offset=16 (local.get $a)))  ;; T_a
      (f64.store offset=160 (global.get $PH5) (f64.load offset=24 (local.get $a)))  ;; p_a
      (f64.store offset=168 (global.get $PH5) (local.get $v))
      (f64.store offset=176 (global.get $PH5) (f64.const 0))
      (f64.store offset=184 (global.get $PH5) (f64.const 0))
      (f64.store offset=192 (global.get $PH5) (local.get $w0))
      (f64.store offset=200 (global.get $PH5) (global.get $pW1))
      (f64.store offset=208 (global.get $PH5) (global.get $pW2))
      (f64.store offset=216 (global.get $PH5) (f64.load (local.get $a)))  ;; v_a, v_b, v_c
      (f64.store offset=224 (global.get $PH5) (f64.load (local.get $b)))
      (f64.store offset=232 (global.get $PH5) (f64.load (local.get $c)))
      (f64.store offset=240 (global.get $PH5) (f64.load offset=8 (local.get $a)))  ;; u_a, u_b, u_c
      (f64.store offset=248 (global.get $PH5) (f64.load offset=8 (local.get $b)))
      (f64.store offset=256 (global.get $PH5) (f64.load offset=8 (local.get $c)))
      (return (i32.const 1))))
  (local.set $d (call $p_node (i32.load offset=12 (local.get $el))))
  (if (i32.eqz (local.get $sh))
    (then
      (if (i32.eqz
            (call $p_inv
              (f64.load (local.get $a)) (f64.load (local.get $b))
              (f64.load (local.get $c)) (f64.load (local.get $d))
              (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))
              (f64.load offset=8 (local.get $c)) (f64.load offset=8 (local.get $d))
              (local.get $v) (local.get $u) (local.get $eps)))
        (then (return (i32.const 0)))))
    (else
      (local.set $z (select (local.get $c) (local.get $d) (i32.eq (local.get $sh) (i32.const 1))))
      (if (i32.eqz
            (call $p_tri
              (f64.load (local.get $a)) (f64.load offset=8 (local.get $a))
              (f64.load (local.get $b)) (f64.load offset=8 (local.get $b))
              (f64.load (local.get $z)) (f64.load offset=8 (local.get $z))
              (local.get $v) (local.get $u) (local.get $eps)))
        (then (return (i32.const 0))))
      (call $p_st (local.get $sh))))
  (call $p_fill (local.get $el) (local.get $a) (local.get $b) (local.get $c) (local.get $d)
    (global.get $pS) (global.get $pT))
  (i32.const 1))

;; $p_in_ph(e, p, h, eps) -> i32: element e's test by pressure and enthalpy at the width eps (B7). 1 accepted,
;; with the state in OUT; 0 rejected. Shape 3 rejects. ha = u_a + p v_a, and hb, hc, hd the same.
;;   kind 1: reject if p_a = p_b.  steam's class: x = v_a (p - p_a), y = v_b (p_b - p), reject if x + y = 0,
;;           s = x / (x + y);  otherwise s = (p - p_a) / (p_b - p_a).  reject unless -eps <= s <= 1 + eps.
;;           sc = clamp(s);  hA = (1 - sc) ha + sc hb;  hB = (1 - sc) hd + sc hc;  reject if hA = hB
;;           t = (h - hA) / (hB - hA);  reject unless t >= -eps
;;           t > 1 + eps, the step at the dense side: reject unless steam's class and hc != hd
;;               q = (h - hd) / (hc - hd);  reject unless -eps <= q <= 1 + eps;  qc = clamp(q)
;;               pl = ((1 - qc) p_a v_a + qc p_b v_b) / ((1 - qc) v_a + qc v_b);  pu = (1 - qc) p_d + qc p_c
;;               reject unless p >= pl (1 - 1.0e-12) and p <= pu (1 + 1.0e-12);  fill(e, qc, 1);  OUT[1] = p
;;           otherwise fill(e, sc, clamp(t))
;;   kind 0: steam's class: xa = v_a (p - p_a) and xb, xc, xd the same, x = 0;  otherwise xa = p_a, ..., x = p
;;           shape 0: inv on (xa, ha) ... at (x, h);  shape 1: tri on a, b, c and st(1);  shape 2: tri on
;;           a, b, d and st(2);  then fill(e, S, T)
(func $p_in_ph (param $e i32) (param $p f64) (param $h f64) (param $eps f64) (result i32)
  (local $el i32) (local $a i32) (local $b i32) (local $c i32) (local $d i32) (local $sh i32) (local $steam i32)
  (local $ha f64) (local $hb f64) (local $hc f64) (local $hd f64)
  (local $pa f64) (local $pb f64) (local $x f64) (local $y f64) (local $s f64) (local $sc f64)
  (local $hA f64) (local $hB f64) (local $t f64) (local $q f64) (local $qc f64) (local $pl f64) (local $pu f64)
  (local $xa f64) (local $xb f64) (local $xc f64) (local $xd f64) (local $me f64) (local $pe f64)
  (local.set $sh (i32.load8_u (i32.add (global.get $PSHP5) (local.get $e))))
  (if (i32.eq (local.get $sh) (i32.const 3)) (then (return (i32.const 0))))
  (local.set $el (call $p_el (local.get $e)))
  (local.set $a (call $p_node (i32.load (local.get $el))))
  (local.set $b (call $p_node (i32.load offset=4 (local.get $el))))
  (local.set $c (call $p_node (i32.load offset=8 (local.get $el))))
  (local.set $d (call $p_node (i32.load offset=12 (local.get $el))))
  (local.set $steam (i32.eqz (i32.load8_s offset=17 (local.get $el))))
  (local.set $ha (f64.add (f64.load offset=8 (local.get $a)) (f64.mul (local.get $p) (f64.load (local.get $a)))))
  (local.set $hb (f64.add (f64.load offset=8 (local.get $b)) (f64.mul (local.get $p) (f64.load (local.get $b)))))
  (local.set $hc (f64.add (f64.load offset=8 (local.get $c)) (f64.mul (local.get $p) (f64.load (local.get $c)))))
  (local.set $hd (f64.add (f64.load offset=8 (local.get $d)) (f64.mul (local.get $p) (f64.load (local.get $d)))))
  (local.set $me (f64.neg (local.get $eps)))
  (local.set $pe (f64.add (f64.const 1) (local.get $eps)))
  (if (i32.eq (i32.load8_u offset=16 (local.get $el)) (i32.const 1))
    (then
      (local.set $pa (f64.load offset=24 (local.get $a)))
      (local.set $pb (f64.load offset=24 (local.get $b)))
      (if (f64.eq (local.get $pa) (local.get $pb)) (then (return (i32.const 0))))
      (if (local.get $steam)
        (then
          (local.set $x (f64.mul (f64.load (local.get $a)) (f64.sub (local.get $p) (local.get $pa))))
          (local.set $y (f64.mul (f64.load (local.get $b)) (f64.sub (local.get $pb) (local.get $p))))
          (if (f64.eq (f64.add (local.get $x) (local.get $y)) (f64.const 0)) (then (return (i32.const 0))))
          (local.set $s (f64.div (local.get $x) (f64.add (local.get $x) (local.get $y)))))
        (else
          (local.set $s
            (f64.div (f64.sub (local.get $p) (local.get $pa)) (f64.sub (local.get $pb) (local.get $pa))))))
      (if (i32.eqz (i32.and (f64.ge (local.get $s) (local.get $me)) (f64.le (local.get $s) (local.get $pe))))
        (then (return (i32.const 0))))
      (local.set $sc (call $p_clamp (local.get $s)))
      (local.set $hA
        (f64.add (f64.mul (f64.sub (f64.const 1) (local.get $sc)) (local.get $ha))
          (f64.mul (local.get $sc) (local.get $hb))))
      (local.set $hB
        (f64.add (f64.mul (f64.sub (f64.const 1) (local.get $sc)) (local.get $hd))
          (f64.mul (local.get $sc) (local.get $hc))))
      (if (f64.eq (local.get $hA) (local.get $hB)) (then (return (i32.const 0))))
      (local.set $t
        (f64.div (f64.sub (local.get $h) (local.get $hA)) (f64.sub (local.get $hB) (local.get $hA))))
      (if (i32.eqz (f64.ge (local.get $t) (local.get $me))) (then (return (i32.const 0))))
      (if (f64.gt (local.get $t) (local.get $pe))
        (then
          ;; the step at the dense side (section 3 of the brief, item 6)
          (if (i32.or (i32.eqz (local.get $steam)) (f64.eq (local.get $hc) (local.get $hd)))
            (then (return (i32.const 0))))
          (local.set $q
            (f64.div (f64.sub (local.get $h) (local.get $hd)) (f64.sub (local.get $hc) (local.get $hd))))
          (if (i32.eqz (i32.and (f64.ge (local.get $q) (local.get $me)) (f64.le (local.get $q) (local.get $pe))))
            (then (return (i32.const 0))))
          (local.set $qc (call $p_clamp (local.get $q)))
          (local.set $pl
            (f64.div
              (f64.add
                (f64.mul (f64.mul (f64.sub (f64.const 1) (local.get $qc)) (local.get $pa)) (f64.load (local.get $a)))
                (f64.mul (f64.mul (local.get $qc) (local.get $pb)) (f64.load (local.get $b))))
              (f64.add
                (f64.mul (f64.sub (f64.const 1) (local.get $qc)) (f64.load (local.get $a)))
                (f64.mul (local.get $qc) (f64.load (local.get $b))))))
          (local.set $pu
            (f64.add
              (f64.mul (f64.sub (f64.const 1) (local.get $qc)) (f64.load offset=24 (local.get $d)))
              (f64.mul (local.get $qc) (f64.load offset=24 (local.get $c)))))
          (if (i32.eqz
                (i32.and
                  (f64.ge (local.get $p)
                    (f64.mul (local.get $pl) (f64.sub (f64.const 1) (f64.const 1.0e-12))))
                  (f64.le (local.get $p)
                    (f64.mul (local.get $pu) (f64.add (f64.const 1) (f64.const 1.0e-12))))))
            (then (return (i32.const 0))))
          (call $p_fill (local.get $el) (local.get $a) (local.get $b) (local.get $c) (local.get $d)
            (local.get $qc) (f64.const 1))
          (f64.store offset=160 (global.get $PH5) (local.get $p))  ;; OUT[1] = p
          (return (i32.const 1))))
      (call $p_fill (local.get $el) (local.get $a) (local.get $b) (local.get $c) (local.get $d)
        (local.get $sc) (call $p_clamp (local.get $t)))
      (return (i32.const 1))))
  ;; kind 0
  (if (local.get $steam)
    (then
      (local.set $xa (f64.mul (f64.load (local.get $a)) (f64.sub (local.get $p) (f64.load offset=24 (local.get $a)))))
      (local.set $xb (f64.mul (f64.load (local.get $b)) (f64.sub (local.get $p) (f64.load offset=24 (local.get $b)))))
      (local.set $xc (f64.mul (f64.load (local.get $c)) (f64.sub (local.get $p) (f64.load offset=24 (local.get $c)))))
      (local.set $xd (f64.mul (f64.load (local.get $d)) (f64.sub (local.get $p) (f64.load offset=24 (local.get $d)))))
      (local.set $x (f64.const 0)))
    (else
      (local.set $xa (f64.load offset=24 (local.get $a)))
      (local.set $xb (f64.load offset=24 (local.get $b)))
      (local.set $xc (f64.load offset=24 (local.get $c)))
      (local.set $xd (f64.load offset=24 (local.get $d)))
      (local.set $x (local.get $p))))
  (if (i32.eqz (local.get $sh))
    (then
      (if (i32.eqz
            (call $p_inv
              (local.get $xa) (local.get $xb) (local.get $xc) (local.get $xd)
              (local.get $ha) (local.get $hb) (local.get $hc) (local.get $hd)
              (local.get $x) (local.get $h) (local.get $eps)))
        (then (return (i32.const 0)))))
    (else
      (if (i32.eq (local.get $sh) (i32.const 1))
        (then
          (if (i32.eqz
                (call $p_tri
                  (local.get $xa) (local.get $ha) (local.get $xb) (local.get $hb) (local.get $xc) (local.get $hc)
                  (local.get $x) (local.get $h) (local.get $eps)))
            (then (return (i32.const 0)))))
        (else
          (if (i32.eqz
                (call $p_tri
                  (local.get $xa) (local.get $ha) (local.get $xb) (local.get $hb) (local.get $xd) (local.get $hd)
                  (local.get $x) (local.get $h) (local.get $eps)))
            (then (return (i32.const 0))))))
      (call $p_st (local.get $sh))))
  (call $p_fill (local.get $el) (local.get $a) (local.get $b) (local.get $c) (local.get $d)
    (global.get $pS) (global.get $pT))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; the reads (B8)

;; $p_miss() -> i32: off the sheet. Every OUT <- 0, plast <- -1, nmiss + 1, and -1. An answer, no refusal.
(func $p_miss (result i32)
  (call $m_zero (i32.add (global.get $PH5) (i32.const 152)) (i32.const 112))
  (i32.store offset=4 (global.get $PH5) (i32.const -1))
  (i64.store offset=296 (global.get $PH5)
    (i64.add (i64.load offset=296 (global.get $PH5)) (i64.const 1)))  ;; nmiss
  (i32.const -1))

;; $p_in(g, e, x, y, eps) -> i32: element e's test of grid g: 0 by volume and energy, 1 by pressure and enthalpy.
(func $p_in (param $g i32) (param $e i32) (param $x f64) (param $y f64) (param $eps f64) (result i32)
  (if (result i32) (local.get $g)
    (then (call $p_in_ph (local.get $e) (local.get $x) (local.get $y) (local.get $eps)))
    (else (call $p_in_vu (local.get $e) (local.get $x) (local.get $y) (local.get $eps)))))

;; $p_read(g, x, y, hint, skip) -> i32: B8 from its step (a), on grid g. The element that answers, or -1 off the
;; sheet. skip = 1 when the caller has made the hint's own test and it rejected (p_vu's test in line): step (a)
;; then begins at the hint's neighbours.
;;   (a) 0 <= hint < ne: the hint at 1.0e-14 (nhint + 1), then its four neighbours in the order of its sides,
;;       each n >= 0 (nnb + 1);
;;   (b) off the sheet unless x and y are inside the grid's four bounds;
;;   (c) b = 64 cl(y's map) + cl(x's map); nsearch + 1; the bucket's elements in the list's order at 1.0e-14;
;;   (d) the same list at 1.0e-9 (npass2 + 1);
;;   (e) off the sheet.
(func $p_read (param $g i32) (param $x f64) (param $y f64) (param $hint i32) (param $skip i32) (result i32)
  (local $el i32) (local $i i32) (local $n i32) (local $bp i32) (local $b i32) (local $st i32)
  (local $k i32) (local $end i32) (local $ls i32) (local $pass i32) (local $e i32) (local $eps f64)
  ;; (a)
  (if (i32.lt_u (local.get $hint) (i32.load offset=20 (global.get $PH5)))  ;; 0 <= hint < ne
    (then
      (if (i32.eqz (local.get $skip))
        (then
          (if (call $p_in (local.get $g) (local.get $hint) (local.get $x) (local.get $y) (f64.const 1.0e-14))
            (then
              (i64.store offset=264 (global.get $PH5)
                (i64.add (i64.load offset=264 (global.get $PH5)) (i64.const 1)))  ;; nhint
              (i32.store offset=4 (global.get $PH5) (local.get $hint))
              (return (local.get $hint))))))
      (local.set $el (call $p_el (local.get $hint)))
      (local.set $i (i32.const 0))
      (block $nd
        (loop $nl
          (br_if $nd (i32.ge_u (local.get $i) (i32.const 4)))
          (local.set $n (i32.load offset=20 (i32.add (local.get $el) (i32.shl (local.get $i) (i32.const 2)))))
          (if (i32.ge_s (local.get $n) (i32.const 0))
            (then
              (if (call $p_in (local.get $g) (local.get $n) (local.get $x) (local.get $y) (f64.const 1.0e-14))
                (then
                  (i64.store offset=272 (global.get $PH5)
                    (i64.add (i64.load offset=272 (global.get $PH5)) (i64.const 1)))  ;; nnb
                  (i32.store offset=4 (global.get $PH5) (local.get $n))
                  (return (local.get $n))))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $nl)))))
  ;; (b): grid 0's bounds are vmin, vmax, umin, umax @32; grid 1's pmin, pmax, hmin, hmax @64
  (local.set $bp (i32.add (global.get $PH5) (i32.shl (local.get $g) (i32.const 5))))
  (if (i32.eqz
        (i32.and
          (i32.and (f64.ge (local.get $x) (f64.load offset=32 (local.get $bp)))
            (f64.le (local.get $x) (f64.load offset=40 (local.get $bp))))
          (i32.and (f64.ge (local.get $y) (f64.load offset=48 (local.get $bp)))
            (f64.le (local.get $y) (f64.load offset=56 (local.get $bp))))))
    (then (return (call $p_miss))))
  ;; (c)
  (local.set $b
    (if (result i32) (local.get $g)
      (then
        (i32.add (i32.shl (call $p_cl (call $p_yh (local.get $y))) (i32.const 6))
          (call $p_cl (call $p_xp (local.get $x)))))
      (else
        (i32.add (i32.shl (call $p_cl (call $p_yu (local.get $y))) (i32.const 6))
          (call $p_cl (call $p_xv (local.get $x)))))))
  (i64.store offset=280 (global.get $PH5)
    (i64.add (i64.load offset=280 (global.get $PH5)) (i64.const 1)))  ;; nsearch
  (local.set $st
    (i32.add (i32.add (global.get $PGS5) (i32.mul (local.get $g) (i32.const 16388)))
      (i32.shl (local.get $b) (i32.const 2))))
  (local.set $k (i32.load (local.get $st)))
  (local.set $end (i32.load offset=4 (local.get $st)))
  (local.set $ls (i32.add (global.get $PGL5) (i32.shl (local.get $g) (i32.const 22))))
  (local.set $eps (f64.const 1.0e-14))
  (local.set $pass (i32.const 0))
  (block $pd
    (loop $pl
      (br_if $pd (i32.ge_u (local.get $pass) (i32.const 2)))
      (local.set $i (local.get $k))
      (block $id
        (loop $il
          (br_if $id (i32.ge_u (local.get $i) (local.get $end)))
          (local.set $e (i32.load (i32.add (local.get $ls) (i32.shl (local.get $i) (i32.const 2)))))
          (if (call $p_in (local.get $g) (local.get $e) (local.get $x) (local.get $y) (local.get $eps))
            (then
              (if (local.get $pass)
                (then
                  (i64.store offset=288 (global.get $PH5)
                    (i64.add (i64.load offset=288 (global.get $PH5)) (i64.const 1)))))  ;; npass2
              (i32.store offset=4 (global.get $PH5) (local.get $e))
              (return (local.get $e))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $il)))
      ;; (d)
      (local.set $eps (f64.const 1.0e-9))
      (local.set $pass (i32.add (local.get $pass) (i32.const 1)))
      (br $pl)))
  ;; (e)
  (call $p_miss))

;; p_vu(v, u, hint) -> i32: the state at a volume, m3/kg, and an energy, J/kg (B8). The element that answers,
;; with the state in OUT and plast; -1 off the sheet; -2 refused: 1 no sheet booted, 2 v or u not finite.
;; A hint the table holds is tested here in line, with no call: B5's inv at 1.0e-14 from the element's row of
;; the table and then B5's fill from the same row. It is the read a tick makes of nearly every composite (P8).
;; Two choices are taken without a branch, each side being B5's own operations: the quotient that gives s, and
;; steam's pressure beside the others'. A hint that rejects goes to $p_read with its own test already made; a
;; hint the table does not hold and no hint go to $p_read as they are.
(func $p_vu (export "p_vu") (param $v f64) (param $u f64) (param $hint i32) (result i32)
  (local $o i32) (local $r i32) (local $n i32) (local $big i32) (local $skip i32)
  (local $xa f64) (local $xb f64) (local $xc f64) (local $xd f64)
  (local $ya f64) (local $yb f64) (local $yc f64) (local $yd f64)
  (local $xlo f64) (local $xhi f64) (local $ylo f64) (local $yhi f64) (local $dx f64) (local $dy f64)
  (local $ex f64) (local $ey f64) (local $fx f64) (local $fy f64)
  (local $gx f64) (local $gy f64) (local $hx f64) (local $hy f64)
  (local $k2 f64) (local $k1 f64) (local $k0 f64) (local $w f64) (local $q f64)
  (local $t f64) (local $s f64) (local $qx f64) (local $qy f64)
  (local $s1 f64) (local $t1 f64) (local $w0 f64) (local $w1 f64) (local $w2 f64) (local $w3 f64)
  (local $vv f64) (local $va f64) (local $m0 f64) (local $m1 f64) (local $m2 f64) (local $m3 f64)
  (local.set $o (global.get $PH5))
  (if (i32.ne (i32.load (local.get $o)) (i32.const 1))
    (then (return (call $p_refuse (i32.const 1)))))
  (if (i32.eqz
        (i32.and (f64.eq (f64.sub (local.get $v) (local.get $v)) (f64.const 0))
          (f64.eq (f64.sub (local.get $u) (local.get $u)) (f64.const 0))))
    (then (return (call $p_refuse (i32.const 2)))))
  (block $slow
    (br_if $slow (i32.ge_u (local.get $hint) (i32.load offset=20 (local.get $o))))  ;; no hint
    (local.set $r (i32.add (global.get $PTB5) (i32.shl (local.get $hint) (i32.const 8))))
    (br_if $slow (i32.eqz (i32.load8_u (local.get $r))))  ;; an element the table does not hold
    (local.set $skip (i32.const 1))
    ;; ---- inv at 1.0e-14 (B5) from the row
    (local.set $xlo (f64.load offset=8 (local.get $r)))
    (local.set $xhi (f64.load offset=16 (local.get $r)))
    (local.set $ylo (f64.load offset=24 (local.get $r)))
    (local.set $yhi (f64.load offset=32 (local.get $r)))
    (local.set $dx (f64.sub (local.get $xhi) (local.get $xlo)))
    (local.set $dy (f64.sub (local.get $yhi) (local.get $ylo)))
    ;; reject unless v >= xlo - eps dx and v <= xhi + eps dx and u >= ylo - eps dy and u <= yhi + eps dy
    (br_if $slow
      (i32.eqz
        (i32.and
          (i32.and
            (f64.ge (local.get $v) (f64.sub (local.get $xlo) (f64.mul (f64.const 1.0e-14) (local.get $dx))))
            (f64.le (local.get $v) (f64.add (local.get $xhi) (f64.mul (f64.const 1.0e-14) (local.get $dx)))))
          (i32.and
            (f64.ge (local.get $u) (f64.sub (local.get $ylo) (f64.mul (f64.const 1.0e-14) (local.get $dy))))
            (f64.le (local.get $u) (f64.add (local.get $yhi) (f64.mul (f64.const 1.0e-14) (local.get $dy))))))))
    (local.set $ex (f64.load offset=56 (local.get $r)))
    (local.set $ey (f64.load offset=64 (local.get $r)))
    (local.set $fx (f64.load offset=72 (local.get $r)))
    (local.set $fy (f64.load offset=80 (local.get $r)))
    (local.set $gx (f64.load offset=88 (local.get $r)))
    (local.set $gy (f64.load offset=96 (local.get $r)))
    (local.set $k2 (f64.load offset=104 (local.get $r)))
    (local.set $xa (f64.load offset=128 (local.get $r))) (local.set $ya (f64.load offset=136 (local.get $r)))
    ;; hx = (v - xa) rx;  hy = (u - ya) ry
    (local.set $hx (f64.mul (f64.sub (local.get $v) (local.get $xa)) (f64.load offset=40 (local.get $r))))
    (local.set $hy (f64.mul (f64.sub (local.get $u) (local.get $ya)) (f64.load offset=48 (local.get $r))))
    ;; k1 = ex fy - ey fx + hx gy - hy gx, its first two terms the row's c1;  k0 = hx ey - hy ex
    (local.set $k1
      (f64.sub
        (f64.add (f64.load offset=112 (local.get $r)) (f64.mul (local.get $hx) (local.get $gy)))
        (f64.mul (local.get $hy) (local.get $gx))))
    (local.set $k0
      (f64.sub (f64.mul (local.get $hx) (local.get $ey)) (f64.mul (local.get $hy) (local.get $ex))))
    ;; w = k1 k1 - 4 k0 k2;  reject unless w >= 0;  w = sqrt(w)
    (local.set $w
      (f64.sub (f64.mul (local.get $k1) (local.get $k1))
        (f64.mul (f64.mul (f64.const 4) (local.get $k0)) (local.get $k2))))
    (br_if $slow (i32.eqz (f64.ge (local.get $w) (f64.const 0))))
    (local.set $w (f64.sqrt (local.get $w)))
    ;; q = -0.5 (k1 + (k1 < 0 ? -w : w))
    (local.set $q
      (f64.mul (f64.const -0.5)
        (f64.add (local.get $k1)
          (select (f64.neg (local.get $w)) (local.get $w) (f64.lt (local.get $k1) (f64.const 0))))))
    ;; for t = k0 / q, then t = q / k2
    (local.set $t (f64.div (local.get $k0) (local.get $q)))
    (block $got
      (loop $root
        (local.set $qx (f64.add (local.get $ex) (f64.mul (local.get $gx) (local.get $t))))
        (local.set $qy (f64.add (local.get $ey) (f64.mul (local.get $gy) (local.get $t))))
        ;; s = abs(qx) > abs(qy) ? (hx - fx t) / qx : (hy - fy t) / qy
        (local.set $big (f64.gt (f64.abs (local.get $qx)) (f64.abs (local.get $qy))))
        (local.set $s
          (f64.div
            (select (f64.sub (local.get $hx) (f64.mul (local.get $fx) (local.get $t)))
              (f64.sub (local.get $hy) (f64.mul (local.get $fy) (local.get $t)))
              (local.get $big))
            (select (local.get $qx) (local.get $qy) (local.get $big))))
        (br_if $got
          (i32.and
            (i32.and (f64.ge (local.get $s) (f64.const -1.0e-14)) (f64.le (local.get $s) (f64.const 1.00000000000001)))
            (i32.and (f64.ge (local.get $t) (f64.const -1.0e-14)) (f64.le (local.get $t) (f64.const 1.00000000000001)))))
        (br_if $slow (local.get $n))  ;; the second root rejects too
        (local.set $n (i32.const 1))
        (local.set $t (f64.div (local.get $q) (local.get $k2)))
        (br $root)))
    ;; S = clamp(s);  T = clamp(t)
    (local.set $s
      (select (f64.const 0)
        (select (f64.const 1) (local.get $s) (f64.gt (local.get $s) (f64.const 1)))
        (f64.lt (local.get $s) (f64.const 0))))
    (local.set $t
      (select (f64.const 0)
        (select (f64.const 1) (local.get $t) (f64.gt (local.get $t) (f64.const 1)))
        (f64.lt (local.get $t) (f64.const 0))))
    ;; ---- fill(e, S, T) (B5) from the row's four corners
    (local.set $xb (f64.load offset=160 (local.get $r))) (local.set $yb (f64.load offset=168 (local.get $r)))
    (local.set $xc (f64.load offset=192 (local.get $r))) (local.set $yc (f64.load offset=200 (local.get $r)))
    (local.set $xd (f64.load offset=224 (local.get $r))) (local.set $yd (f64.load offset=232 (local.get $r)))
    (local.set $s1 (f64.sub (f64.const 1) (local.get $s)))
    (local.set $t1 (f64.sub (f64.const 1) (local.get $t)))
    (local.set $w0 (f64.mul (local.get $s1) (local.get $t1)))
    (local.set $w1 (f64.mul (local.get $s) (local.get $t1)))
    (local.set $w2 (f64.mul (local.get $s) (local.get $t)))
    (local.set $w3 (f64.mul (local.get $s1) (local.get $t)))
    (local.set $vv
      (f64.add
        (f64.add
          (f64.add (f64.mul (local.get $w0) (local.get $xa)) (f64.mul (local.get $w1) (local.get $xb)))
          (f64.mul (local.get $w2) (local.get $xc)))
        (f64.mul (local.get $w3) (local.get $xd))))
    (f64.store offset=152 (local.get $o)  ;; OUT[0], T
      (f64.add
        (f64.add
          (f64.add (f64.mul (local.get $w0) (f64.load offset=144 (local.get $r)))
            (f64.mul (local.get $w1) (f64.load offset=176 (local.get $r))))
          (f64.mul (local.get $w2) (f64.load offset=208 (local.get $r))))
        (f64.mul (local.get $w3) (f64.load offset=240 (local.get $r)))))
    (f64.store offset=168 (local.get $o) (local.get $vv))  ;; OUT[2]
    (f64.store offset=176 (local.get $o) (local.get $s))  ;; OUT[3]
    (f64.store offset=184 (local.get $o) (local.get $t))  ;; OUT[4]
    (if (i32.load8_u offset=1 (local.get $r))
      (then
        ;; kind 1
        (f64.store offset=192 (local.get $o) (local.get $t1))  ;; OUT[5] = 1 - t
        (f64.store offset=200 (local.get $o) (local.get $t))  ;; OUT[6]
        (f64.store offset=208 (local.get $o) (f64.const 0))
        (local.set $va  ;; OUT[8] = (1 - s) v_a + s v_b
          (f64.add (f64.mul (local.get $s1) (local.get $xa)) (f64.mul (local.get $s) (local.get $xb))))
        (f64.store offset=216 (local.get $o) (local.get $va))
        (f64.store offset=224 (local.get $o)  ;; OUT[9] = (1 - s) v_d + s v_c
          (f64.add (f64.mul (local.get $s1) (local.get $xd)) (f64.mul (local.get $s) (local.get $xc))))
        (f64.store offset=232 (local.get $o) (f64.const 0))
        (local.set $m0 (f64.mul (local.get $s1) (f64.load offset=152 (local.get $r))))  ;; (1 - s) p_a
        (local.set $m1 (f64.mul (local.get $s) (f64.load offset=184 (local.get $r))))  ;; s p_b
        (f64.store offset=160 (local.get $o)  ;; OUT[1] = A = 0 ? ((1 - s) p_a v_a + s p_b v_b) / OUT[8] : (1 - s) p_a + s p_b
          (select
            (f64.div
              (f64.add (f64.mul (local.get $m0) (local.get $xa)) (f64.mul (local.get $m1) (local.get $xb)))
              (local.get $va))
            (f64.add (local.get $m0) (local.get $m1))
            (i32.load8_u offset=2 (local.get $r))))
        (f64.store offset=240 (local.get $o)  ;; OUT[11] = (1 - s) u_a + s u_b
          (f64.add (f64.mul (local.get $s1) (local.get $ya)) (f64.mul (local.get $s) (local.get $yb))))
        (f64.store offset=248 (local.get $o)  ;; OUT[12] = (1 - s) u_d + s u_c
          (f64.add (f64.mul (local.get $s1) (local.get $yd)) (f64.mul (local.get $s) (local.get $yc))))
        (f64.store offset=256 (local.get $o) (f64.const 0)))
      (else
        ;; kind 0
        (local.set $m0 (f64.mul (local.get $w0) (f64.load offset=152 (local.get $r))))  ;; w0 p_a
        (local.set $m1 (f64.mul (local.get $w1) (f64.load offset=184 (local.get $r))))
        (local.set $m2 (f64.mul (local.get $w2) (f64.load offset=216 (local.get $r))))
        (local.set $m3 (f64.mul (local.get $w3) (f64.load offset=248 (local.get $r))))
        (f64.store offset=160 (local.get $o)  ;; OUT[1] = A = 0 ? (w0 p_a v_a + ... + w3 p_d v_d) / v : w0 p_a + ... + w3 p_d
          (select
            (f64.div
              (f64.add
                (f64.add
                  (f64.add (f64.mul (local.get $m0) (local.get $xa)) (f64.mul (local.get $m1) (local.get $xb)))
                  (f64.mul (local.get $m2) (local.get $xc)))
                (f64.mul (local.get $m3) (local.get $xd)))
              (local.get $vv))
            (f64.add (f64.add (f64.add (local.get $m0) (local.get $m1)) (local.get $m2)) (local.get $m3))
            (i32.load8_u offset=2 (local.get $r))))
        (f64.store offset=192 (local.get $o) (f64.const 1))  ;; OUT[5]
        (f64.store offset=200 (local.get $o) (f64.const 0))
        (f64.store offset=208 (local.get $o) (f64.const 0))
        (f64.store offset=216 (local.get $o) (local.get $vv))  ;; OUT[8]
        (f64.store offset=224 (local.get $o) (f64.const 0))
        (f64.store offset=232 (local.get $o) (f64.const 0))
        (f64.store offset=240 (local.get $o)  ;; OUT[11], u
          (f64.add
            (f64.add
              (f64.add (f64.mul (local.get $w0) (local.get $ya)) (f64.mul (local.get $w1) (local.get $yb)))
              (f64.mul (local.get $w2) (local.get $yc)))
            (f64.mul (local.get $w3) (local.get $yd))))
        (f64.store offset=248 (local.get $o) (f64.const 0))
        (f64.store offset=256 (local.get $o) (f64.const 0))))
    (i64.store offset=264 (local.get $o) (i64.add (i64.load offset=264 (local.get $o)) (i64.const 1)))  ;; nhint
    (i32.store offset=4 (local.get $o) (local.get $hint))  ;; plast
    (return (local.get $hint)))
  (call $p_read (i32.const 0) (local.get $v) (local.get $u) (local.get $hint) (local.get $skip)))

;; p_ph(p, h, hint) -> i32: the state at a pressure, Pa, and an enthalpy, J/kg (B8). As p_vu.
(func $p_ph (export "p_ph") (param $p f64) (param $h f64) (param $hint i32) (result i32)
  (if (i32.ne (i32.load (global.get $PH5)) (i32.const 1))
    (then (return (call $p_refuse (i32.const 1)))))
  (if (i32.eqz (i32.and (call $p_fin (local.get $p)) (call $p_fin (local.get $h))))
    (then (return (call $p_refuse (i32.const 2)))))
  (call $p_read (i32.const 1) (local.get $p) (local.get $h) (local.get $hint) (i32.const 0)))

;; ---------------------------------------------------------------------------------------------
;; the sound speed (B9)

;; p_c2() -> f64: the square of the sound speed of the state last read, m2/s2. Refused with code 1 (and 0.0)
;; unless a sheet is booted. 0.0 with no element (plast < 0) and in an element of shape 3. With s = OUT[3],
;; t = OUT[4], v = OUT[2], p = OUT[1], pv and pu the pressure's slopes with the volume and with the energy
;; inside the element:  r = v v (p pu - pv), and r > 0 ? r : 0.0.
;;   kind 0 with shape 1 or 2 (z is corner c for shape 1 and d for shape 2): the slopes of a plane through a,
;;   b and z, of p v in steam and of p otherwise.
;;   every other element: the slopes of the element's own map at (s, t).
(func $p_c2 (export "p_c2") (result f64)
  (local $e i32) (local $el i32) (local $a i32) (local $b i32) (local $c i32) (local $d i32) (local $z i32)
  (local $sh i32) (local $kind i32) (local $steam i32)
  (local $s f64) (local $t f64) (local $v f64) (local $p f64)
  (local $bv f64) (local $bu f64) (local $cv f64) (local $cu f64) (local $det f64) (local $rd f64)
  (local $fa f64) (local $fb f64) (local $fc f64) (local $fv f64) (local $fu f64)
  (local $pv f64) (local $pu f64) (local $vs f64) (local $vt f64) (local $us f64) (local $ut f64)
  (local $ps f64) (local $pt f64) (local $na f64) (local $nb f64) (local $nc f64) (local $nd f64)
  (local $s1 f64) (local $t1 f64) (local $r f64)
  (if (i32.ne (i32.load (global.get $PH5)) (i32.const 1))
    (then
      (drop (call $p_refuse (i32.const 1)))
      (return (f64.const 0))))
  (local.set $e (i32.load offset=4 (global.get $PH5)))  ;; plast
  (if (i32.lt_s (local.get $e) (i32.const 0)) (then (return (f64.const 0))))
  (local.set $sh (i32.load8_u (i32.add (global.get $PSHP5) (local.get $e))))
  (if (i32.eq (local.get $sh) (i32.const 3)) (then (return (f64.const 0))))
  (local.set $el (call $p_el (local.get $e)))
  (local.set $a (call $p_node (i32.load (local.get $el))))
  (local.set $b (call $p_node (i32.load offset=4 (local.get $el))))
  (local.set $c (call $p_node (i32.load offset=8 (local.get $el))))
  (local.set $d (call $p_node (i32.load offset=12 (local.get $el))))
  (local.set $kind (i32.load8_u offset=16 (local.get $el)))
  (local.set $steam (i32.eqz (i32.load8_s offset=17 (local.get $el))))
  (local.set $p (f64.load offset=160 (global.get $PH5)))  ;; OUT[1]
  (local.set $v (f64.load offset=168 (global.get $PH5)))  ;; OUT[2]
  (local.set $s (f64.load offset=176 (global.get $PH5)))  ;; OUT[3]
  (local.set $t (f64.load offset=184 (global.get $PH5)))  ;; OUT[4]
  (if (i32.and (i32.eqz (local.get $kind)) (i32.ne (local.get $sh) (i32.const 0)))
    (then
      (local.set $z (select (local.get $c) (local.get $d) (i32.eq (local.get $sh) (i32.const 1))))
      (local.set $bv (f64.sub (f64.load (local.get $b)) (f64.load (local.get $a))))
      (local.set $bu (f64.sub (f64.load offset=8 (local.get $b)) (f64.load offset=8 (local.get $a))))
      (local.set $cv (f64.sub (f64.load (local.get $z)) (f64.load (local.get $a))))
      (local.set $cu (f64.sub (f64.load offset=8 (local.get $z)) (f64.load offset=8 (local.get $a))))
      (local.set $det
        (f64.sub (f64.mul (local.get $bv) (local.get $cu)) (f64.mul (local.get $bu) (local.get $cv))))
      (if (f64.eq (local.get $det) (f64.const 0)) (then (return (f64.const 0))))
      (if (local.get $steam)
        (then
          (local.set $fa (f64.mul (f64.load offset=24 (local.get $a)) (f64.load (local.get $a))))
          (local.set $fb
            (f64.sub (f64.mul (f64.load offset=24 (local.get $b)) (f64.load (local.get $b))) (local.get $fa)))
          (local.set $fc
            (f64.sub (f64.mul (f64.load offset=24 (local.get $z)) (f64.load (local.get $z))) (local.get $fa))))
        (else
          (local.set $fa (f64.load offset=24 (local.get $a)))
          (local.set $fb (f64.sub (f64.load offset=24 (local.get $b)) (local.get $fa)))
          (local.set $fc (f64.sub (f64.load offset=24 (local.get $z)) (local.get $fa)))))
      (local.set $rd (f64.div (f64.const 1) (local.get $det)))
      (local.set $fv
        (f64.mul
          (f64.sub (f64.mul (local.get $fb) (local.get $cu)) (f64.mul (local.get $fc) (local.get $bu)))
          (local.get $rd)))
      (local.set $fu
        (f64.mul
          (f64.sub (f64.mul (local.get $bv) (local.get $fc)) (f64.mul (local.get $cv) (local.get $fb)))
          (local.get $rd)))
      (if (local.get $steam)
        (then
          (local.set $pv (f64.div (f64.sub (local.get $fv) (local.get $p)) (local.get $v)))
          (local.set $pu (f64.div (local.get $fu) (local.get $v))))
        (else
          (local.set $pv (local.get $fv))
          (local.set $pu (local.get $fu)))))
    (else
      (local.set $s1 (f64.sub (f64.const 1) (local.get $s)))
      (local.set $t1 (f64.sub (f64.const 1) (local.get $t)))
      ;; vs = (1 - t)(v_b - v_a) + t (v_c - v_d);  vt = (1 - s)(v_d - v_a) + s (v_c - v_b)
      (local.set $vs
        (f64.add
          (f64.mul (local.get $t1) (f64.sub (f64.load (local.get $b)) (f64.load (local.get $a))))
          (f64.mul (local.get $t) (f64.sub (f64.load (local.get $c)) (f64.load (local.get $d))))))
      (local.set $vt
        (f64.add
          (f64.mul (local.get $s1) (f64.sub (f64.load (local.get $d)) (f64.load (local.get $a))))
          (f64.mul (local.get $s) (f64.sub (f64.load (local.get $c)) (f64.load (local.get $b))))))
      (local.set $us
        (f64.add
          (f64.mul (local.get $t1) (f64.sub (f64.load offset=8 (local.get $b)) (f64.load offset=8 (local.get $a))))
          (f64.mul (local.get $t) (f64.sub (f64.load offset=8 (local.get $c)) (f64.load offset=8 (local.get $d))))))
      (local.set $ut
        (f64.add
          (f64.mul (local.get $s1) (f64.sub (f64.load offset=8 (local.get $d)) (f64.load offset=8 (local.get $a))))
          (f64.mul (local.get $s) (f64.sub (f64.load offset=8 (local.get $c)) (f64.load offset=8 (local.get $b))))))
      (if (i32.eq (local.get $kind) (i32.const 1))
        (then
          ;; pt = 0;  ps = A = 0 ? ((p_b v_b - p_a v_a) - p (v_b - v_a)) / OUT[8] : p_b - p_a
          (local.set $pt (f64.const 0))
          (local.set $ps
            (if (result f64) (local.get $steam)
              (then
                (f64.div
                  (f64.sub
                    (f64.sub
                      (f64.mul (f64.load offset=24 (local.get $b)) (f64.load (local.get $b)))
                      (f64.mul (f64.load offset=24 (local.get $a)) (f64.load (local.get $a))))
                    (f64.mul (local.get $p) (f64.sub (f64.load (local.get $b)) (f64.load (local.get $a)))))
                  (f64.load offset=216 (global.get $PH5))))  ;; OUT[8]
              (else (f64.sub (f64.load offset=24 (local.get $b)) (f64.load offset=24 (local.get $a)))))))
        (else
          (if (local.get $steam)
            (then
              (local.set $na (f64.mul (f64.load offset=24 (local.get $a)) (f64.load (local.get $a))))
              (local.set $nb (f64.mul (f64.load offset=24 (local.get $b)) (f64.load (local.get $b))))
              (local.set $nc (f64.mul (f64.load offset=24 (local.get $c)) (f64.load (local.get $c))))
              (local.set $nd (f64.mul (f64.load offset=24 (local.get $d)) (f64.load (local.get $d))))
              ;; ps = ((1 - t)(nb - na) + t (nc - nd) - p vs) / v
              (local.set $ps
                (f64.div
                  (f64.sub
                    (f64.add
                      (f64.mul (local.get $t1) (f64.sub (local.get $nb) (local.get $na)))
                      (f64.mul (local.get $t) (f64.sub (local.get $nc) (local.get $nd))))
                    (f64.mul (local.get $p) (local.get $vs)))
                  (local.get $v)))
              ;; pt = ((1 - s)(nd - na) + s (nc - nb) - p vt) / v
              (local.set $pt
                (f64.div
                  (f64.sub
                    (f64.add
                      (f64.mul (local.get $s1) (f64.sub (local.get $nd) (local.get $na)))
                      (f64.mul (local.get $s) (f64.sub (local.get $nc) (local.get $nb))))
                    (f64.mul (local.get $p) (local.get $vt)))
                  (local.get $v))))
            (else
              ;; ps = (1 - t)(p_b - p_a) + t (p_c - p_d);  pt = (1 - s)(p_d - p_a) + s (p_c - p_b)
              (local.set $ps
                (f64.add
                  (f64.mul (local.get $t1)
                    (f64.sub (f64.load offset=24 (local.get $b)) (f64.load offset=24 (local.get $a))))
                  (f64.mul (local.get $t)
                    (f64.sub (f64.load offset=24 (local.get $c)) (f64.load offset=24 (local.get $d))))))
              (local.set $pt
                (f64.add
                  (f64.mul (local.get $s1)
                    (f64.sub (f64.load offset=24 (local.get $d)) (f64.load offset=24 (local.get $a))))
                  (f64.mul (local.get $s)
                    (f64.sub (f64.load offset=24 (local.get $c)) (f64.load offset=24 (local.get $b))))))))))
      (local.set $det
        (f64.sub (f64.mul (local.get $vs) (local.get $ut)) (f64.mul (local.get $vt) (local.get $us))))
      (if (f64.eq (local.get $det) (f64.const 0)) (then (return (f64.const 0))))
      (local.set $rd (f64.div (f64.const 1) (local.get $det)))
      (local.set $pv
        (f64.mul
          (f64.sub (f64.mul (local.get $ps) (local.get $ut)) (f64.mul (local.get $pt) (local.get $us)))
          (local.get $rd)))
      (local.set $pu
        (f64.mul
          (f64.sub (f64.mul (local.get $pt) (local.get $vs)) (f64.mul (local.get $ps) (local.get $vt)))
          (local.get $rd)))))
  ;; r = v v (p pu - pv)
  (local.set $r
    (f64.mul (f64.mul (local.get $v) (local.get $v))
      (f64.sub (f64.mul (local.get $p) (local.get $pu)) (local.get $pv))))
  (select (local.get $r) (f64.const 0) (f64.gt (local.get $r) (f64.const 0))))

;; ---------------------------------------------------------------------------------------------
;; the state at a temperature and a pressure, and the lens (B10)

;; p_tp(T, p) -> i32: the coldest state of the isobar p that is as warm as T. The element that answers, with
;; the state in OUT and its enthalpy in tph; -1 off the sheet; -2 refused: 1 no sheet, 2 T or p not finite.
;; Every read is B8's read by pressure and enthalpy from its step (a), and counts as one.
;;   for i = 0 to 256: h = hmin + hd f64(i) / 256; q = read(p, h, no hint)
;;       q < 0: if no state colder than T is held, m0 = h. next i
;;       OUT[0] < T: lo = h;  otherwise hi = h and the loop stops
;;   with no hi: off the sheet.  with no lo: with no m0 off the sheet; a = m0, b = hi; 60 times m = 0.5 (a + b),
;;       read(p, m, no hint) < 0 ? a = m : b = m; off the sheet if read(p, b, no hint) < 0 or OUT[0] > T; lo = b
;;   e = -1; 80 times: m = 0.5 (lo + hi); q = read(p, m, e); off the sheet if q < 0; e = q;
;;       OUT[0] < T ? lo = m : hi = m
;;   h = 0.5 (lo + hi); q = read(p, h, e); off the sheet if q < 0; tph = h; return q
(func $p_tp (export "p_tp") (param $t f64) (param $p f64) (result i32)
  (local $i i32) (local $q i32) (local $e i32) (local $has_lo i32) (local $has_hi i32) (local $has_m i32)
  (local $h f64) (local $lo f64) (local $hi f64) (local $m0 f64) (local $a f64) (local $b f64) (local $m f64)
  (local $hmin f64) (local $hd f64)
  (if (i32.ne (i32.load (global.get $PH5)) (i32.const 1))
    (then (return (call $p_refuse (i32.const 1)))))
  (if (i32.eqz (i32.and (call $p_fin (local.get $t)) (call $p_fin (local.get $p))))
    (then (return (call $p_refuse (i32.const 2)))))
  (local.set $hmin (f64.load offset=80 (global.get $PH5)))
  (local.set $hd (f64.load offset=144 (global.get $PH5)))
  (local.set $i (i32.const 0))
  (block $sd
    (loop $sl
      (br_if $sd (i32.gt_u (local.get $i) (i32.const 256)))
      (local.set $h
        (f64.add (local.get $hmin)
          (f64.div (f64.mul (local.get $hd) (f64.convert_i32_s (local.get $i))) (f64.const 256))))
      (local.set $q (call $p_read (i32.const 1) (local.get $p) (local.get $h) (i32.const -1) (i32.const 0)))
      (block $next
        (if (i32.lt_s (local.get $q) (i32.const 0))
          (then
            (if (i32.eqz (local.get $has_lo))
              (then
                (local.set $m0 (local.get $h))
                (local.set $has_m (i32.const 1))))
            (br $next)))
        (if (f64.lt (f64.load offset=152 (global.get $PH5)) (local.get $t))
          (then
            (local.set $lo (local.get $h))
            (local.set $has_lo (i32.const 1)))
          (else
            (local.set $hi (local.get $h))
            (local.set $has_hi (i32.const 1))
            (br $sd))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $sl)))
  (if (i32.eqz (local.get $has_hi)) (then (return (call $p_miss))))
  (if (i32.eqz (local.get $has_lo))
    (then
      (if (i32.eqz (local.get $has_m)) (then (return (call $p_miss))))
      (local.set $a (local.get $m0))
      (local.set $b (local.get $hi))
      (local.set $i (i32.const 0))
      (block $bd
        (loop $bl
          (br_if $bd (i32.ge_u (local.get $i) (i32.const 60)))
          (local.set $m (f64.mul (f64.const 0.5) (f64.add (local.get $a) (local.get $b))))
          (if (i32.lt_s (call $p_read (i32.const 1) (local.get $p) (local.get $m) (i32.const -1) (i32.const 0)) (i32.const 0))
            (then (local.set $a (local.get $m)))
            (else (local.set $b (local.get $m))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $bl)))
      (if (i32.lt_s (call $p_read (i32.const 1) (local.get $p) (local.get $b) (i32.const -1) (i32.const 0)) (i32.const 0))
        (then (return (call $p_miss))))
      (if (f64.gt (f64.load offset=152 (global.get $PH5)) (local.get $t))
        (then (return (call $p_miss))))
      (local.set $lo (local.get $b))))
  (local.set $e (i32.const -1))
  (local.set $i (i32.const 0))
  (block $hd2
    (loop $hl
      (br_if $hd2 (i32.ge_u (local.get $i) (i32.const 80)))
      (local.set $m (f64.mul (f64.const 0.5) (f64.add (local.get $lo) (local.get $hi))))
      (local.set $q (call $p_read (i32.const 1) (local.get $p) (local.get $m) (local.get $e) (i32.const 0)))
      (if (i32.lt_s (local.get $q) (i32.const 0)) (then (return (call $p_miss))))
      (local.set $e (local.get $q))
      (if (f64.lt (f64.load offset=152 (global.get $PH5)) (local.get $t))
        (then (local.set $lo (local.get $m)))
        (else (local.set $hi (local.get $m))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $hl)))
  (local.set $h (f64.mul (f64.const 0.5) (f64.add (local.get $lo) (local.get $hi))))
  (local.set $q (call $p_read (i32.const 1) (local.get $p) (local.get $h) (local.get $e) (i32.const 0)))
  (if (i32.lt_s (local.get $q) (i32.const 0)) (then (return (call $p_miss))))
  (f64.store offset=24 (global.get $PH5) (local.get $h))  ;; tph
  (local.get $q))

;; p_lens(p, mode) -> i32: the two-phase element that the pressure p crosses, by the least index. Mode 0 takes
;; those with A = 0 (steam with a dense phase), mode 1 those with A = 1 and B >= 2 or B = 1 and A >= 2 (the
;; liquid with an ice). An element is passed over if p_a = p_b; then s = x / (x + y) for steam's class (passed
;; over if x + y = 0) and (p - p_a) / (p_b - p_a) otherwise; passed over unless -1.0e-14 <= s <= 1 + 1.0e-14.
;; The first not passed over: fill(e, clamp(s), 0), plast <- e, return e. With none: off the sheet.
;; -2 refused: 1 no sheet, 2 p not finite or a mode that is neither 0 nor 1.
(func $p_lens (export "p_lens") (param $p f64) (param $mode i32) (result i32)
  (local $e i32) (local $ne i32) (local $el i32) (local $eb i32) (local $a i32) (local $b i32)
  (local $pa i32) (local $pb i32) (local $x f64) (local $y f64) (local $s f64) (local $qa f64) (local $qb f64)
  (if (i32.ne (i32.load (global.get $PH5)) (i32.const 1))
    (then (return (call $p_refuse (i32.const 1)))))
  (if (i32.eqz (i32.and (call $p_fin (local.get $p)) (i32.lt_u (local.get $mode) (i32.const 2))))
    (then (return (call $p_refuse (i32.const 2)))))
  (local.set $ne (i32.load offset=20 (global.get $PH5)))
  (local.set $eb (call $p_el (i32.const 0)))
  (local.set $e (i32.const 0))
  (block $ed
    (loop $elp
      (br_if $ed (i32.ge_u (local.get $e) (local.get $ne)))
      (block $next
        (local.set $el (i32.add (local.get $eb) (i32.mul (local.get $e) (i32.const 36))))
        (br_if $next (i32.ne (i32.load8_u offset=16 (local.get $el)) (i32.const 1)))
        (local.set $pa (i32.load8_s offset=17 (local.get $el)))
        (local.set $pb (i32.load8_s offset=18 (local.get $el)))
        (br_if $next
          (i32.eqz
            (if (result i32) (local.get $mode)
              (then
                (i32.or
                  (i32.and (i32.eq (local.get $pa) (i32.const 1)) (i32.ge_s (local.get $pb) (i32.const 2)))
                  (i32.and (i32.eq (local.get $pb) (i32.const 1)) (i32.ge_s (local.get $pa) (i32.const 2)))))
              (else (i32.eqz (local.get $pa))))))
        (local.set $a (call $p_node (i32.load (local.get $el))))
        (local.set $b (call $p_node (i32.load offset=4 (local.get $el))))
        (local.set $qa (f64.load offset=24 (local.get $a)))
        (local.set $qb (f64.load offset=24 (local.get $b)))
        (br_if $next (f64.eq (local.get $qa) (local.get $qb)))
        (if (i32.eqz (local.get $pa))
          (then
            (local.set $x (f64.mul (f64.load (local.get $a)) (f64.sub (local.get $p) (local.get $qa))))
            (local.set $y (f64.mul (f64.load (local.get $b)) (f64.sub (local.get $qb) (local.get $p))))
            (br_if $next (f64.eq (f64.add (local.get $x) (local.get $y)) (f64.const 0)))
            (local.set $s (f64.div (local.get $x) (f64.add (local.get $x) (local.get $y)))))
          (else
            (local.set $s
              (f64.div (f64.sub (local.get $p) (local.get $qa)) (f64.sub (local.get $qb) (local.get $qa))))))
        (br_if $next
          (i32.eqz
            (i32.and (f64.ge (local.get $s) (f64.neg (f64.const 1.0e-14)))
              (f64.le (local.get $s) (f64.add (f64.const 1) (f64.const 1.0e-14))))))
        (call $p_fill (local.get $el) (local.get $a) (local.get $b)
          (call $p_node (i32.load offset=8 (local.get $el))) (call $p_node (i32.load offset=12 (local.get $el)))
          (call $p_clamp (local.get $s)) (f64.const 0))
        (i32.store offset=4 (global.get $PH5) (local.get $e))  ;; plast
        (return (local.get $e)))
      (local.set $e (i32.add (local.get $e) (i32.const 1)))
      (br $elp)))
  (call $p_miss))

;; ---------------------------------------------------------------------------------------------
;; the readings (B11). No reading refuses but p_digest.

;; p_out(i) -> f64: OUT[i], 0.0 outside 0 to 13.
(func $p_out (export "p_out") (param $i i32) (result f64)
  (if (result f64) (i32.lt_u (local.get $i) (i32.const 14))
    (then (f64.load offset=152 (i32.add (global.get $PH5) (i32.shl (local.get $i) (i32.const 3)))))
    (else (f64.const 0))))

;; p_tph() -> f64: the enthalpy p_tp ended at.
(func $p_tph (export "p_tph") (result f64)
  (f64.load offset=24 (global.get $PH5)))

;; p_bound(i) -> f64: vmin, vmax, umin, umax, pmin, pmax, hmin, hmax; 0.0 outside 0 to 7.
(func $p_bound (export "p_bound") (param $i i32) (result f64)
  (if (result f64) (i32.lt_u (local.get $i) (i32.const 8))
    (then (f64.load offset=32 (i32.add (global.get $PH5) (i32.shl (local.get $i) (i32.const 3)))))
    (else (f64.const 0))))

;; p_count(i) -> i64: nhint, nnb, nsearch, npass2, nmiss; 0 outside 0 to 4.
(func $p_count (export "p_count") (param $i i32) (result i64)
  (if (result i64) (i32.lt_u (local.get $i) (i32.const 5))
    (then (i64.load offset=264 (i32.add (global.get $PH5) (i32.shl (local.get $i) (i32.const 3)))))
    (else (i64.const 0))))

(func $p_nn (export "p_nn") (result i32) (i32.load offset=16 (global.get $PH5)))
(func $p_ne (export "p_ne") (result i32) (i32.load offset=20 (global.get $PH5)))
(func $p_refusals (export "p_refusals") (result i32) (i32.load offset=8 (global.get $PH5)))
(func $p_why (export "p_why") (result i32) (i32.load offset=12 (global.get $PH5)))

;; p_last() -> i32: plast, and -1 with no sheet booted.
(func $p_last (export "p_last") (result i32)
  (if (result i32) (i32.eq (i32.load (global.get $PH5)) (i32.const 1))
    (then (i32.load offset=4 (global.get $PH5)))
    (else (i32.const -1))))

;; p_kind() -> i32: the kind of element plast; -1 with no sheet and with plast < 0.
(func $p_kind (export "p_kind") (result i32)
  (local $e i32)
  (local.set $e (call $p_last))
  (if (result i32) (i32.lt_s (local.get $e) (i32.const 0))
    (then (i32.const -1))
    (else (i32.load8_u offset=16 (call $p_el (local.get $e))))))

;; p_phase(i) -> i32: element plast's phase A, B or C for i = 0, 1, 2; -1 with no sheet, with plast < 0 and for
;; any other i.
(func $p_phase (export "p_phase") (param $i i32) (result i32)
  (local $e i32)
  (local.set $e (call $p_last))
  (if (result i32) (i32.or (i32.lt_s (local.get $e) (i32.const 0)) (i32.ge_u (local.get $i) (i32.const 3)))
    (then (i32.const -1))
    (else (i32.load8_s offset=17 (i32.add (call $p_el (local.get $e)) (local.get $i))))))

;; p_base() -> i32: where the host writes the sheet.   p_cap() -> i32: the most bytes it holds.
(func $p_base (export "p_base") (result i32) (global.get $PSH5))
(func $p_cap (export "p_cap") (result i32) (i32.const 4456464))

;; p_digest() -> i64: FNV-1a 64 over, in turn, the sheet's 16 + 32 nn + 36 ne bytes, the ne shapes of a byte
;; each, every element's HLO and then every element's HHI, nn and ne of four bytes each, the eight bounds and
;; lv0, lvd, lp0, lpd, ud, vd, hd. Refused with code 1 (and 0) unless a sheet is booted.
(func $p_digest (export "p_digest") (result i64)
  (local $nn i32) (local $ne i32) (local $h i64)
  (if (i32.ne (i32.load (global.get $PH5)) (i32.const 1))
    (then
      (drop (call $p_refuse (i32.const 1)))
      (return (i64.const 0))))
  (local.set $nn (i32.load offset=16 (global.get $PH5)))
  (local.set $ne (i32.load offset=20 (global.get $PH5)))
  (local.set $h
    (call $m_fnv_on (i64.const 0xcbf29ce484222325) (global.get $PSH5)
      (i32.add (i32.const 16)
        (i32.add (i32.shl (local.get $nn) (i32.const 5)) (i32.mul (local.get $ne) (i32.const 36))))))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $PSHP5) (local.get $ne)))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $PHLO5) (i32.shl (local.get $ne) (i32.const 3))))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $PHHI5) (i32.shl (local.get $ne) (i32.const 3))))
  (local.set $h (call $m_fnv_on (local.get $h) (i32.add (global.get $PH5) (i32.const 16)) (i32.const 8)))
  (call $m_fnv_on (local.get $h) (i32.add (global.get $PH5) (i32.const 32)) (i32.const 120)))
