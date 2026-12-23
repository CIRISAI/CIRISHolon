;; 9d_clock5.wat -- the coarse clock, with heat and phase on it (engine/kernel/briefs/CLOCK.md, brief 2).
;; Hand-written. The clock module, kernel_s5t.wasm, is src_s5t/00_memory.wat, src_s5/99_water5.wat with its two
;; tables, src_s5w/9c_walk5.wat and this fragment. No function of the other fragments is changed and none of
;; them calls one here: with no clock begun the module does what the walk module does, to the bit. This
;; fragment calls three helpers of 99_water5.wat, $m_zero, $m_copy and $m_fnv_on, and reads and writes no byte
;; below $CLK5.
;;
;; THE CUBE ABOVE THE WINDOW. A composite of level L is 3 x 3 x 3 composites of level L - 1, and the cube is the
;; one composite of level 27. A composite holds one integer, h: its energy a molecule in units of 2^-40 kJ/mol,
;; measured from ice at the melting point. Temperature and the part that is ice are read from h alone
;; (u <= 0 ice; 0 < u < ell the two together at t_m; u >= ell liquid), so a front is where h crosses, and no
;; composite carries a flag. Heat moves between composites that share a face, as an integer, taken from one and
;; given to the other: nothing is made and nothing is lost.
;;
;; THE MESH is the fold's levels at the focus (B3): the finest block, 3^p composites of level f along each axis,
;; and above it one block of 27 for every level from f + p to 26, the children of the focus's composite one
;; level up. The cell of a block that holds the focus's own composite is refined: the level below stands there.
;; Each level steps on its own tick, nine of a level's to one of the level above, so the 25 levels of a cube
;; 1,578.6 m across cost 26 composites each and the view costs what its own composites cost.
;;
;; A REGISTER holds what left a block through one side until the level that owns the leaf across that side
;; steps: then it is delivered whole units at a time (27 units of a level are one of the level above) and the
;; remainder stays. The ledger of B10 closes to the unit at every call.
;;
;; $CLK5, 4,096 bytes (B2):
;;      0 law5, 4 clk5, 8 crefusals, 12 cwhy                 i32
;;     16 al_s, 24 al_l, 32 ell, 40 c_s, 48 c_l, 56 t_m      f64   the row
;;     64 rs, 72 rl                                          f64   al_s / al, al_l / al, al the larger
;;     80 FX, 88 FY, 96 FZ                                   i64   the focus
;;    104 f, 108 p                                           i32
;;    112 fo, 120 kz                                         f64
;;    128 ticks                                              i64
;;    136 leaves                                             i32
;;    144 kind[6]                                            i32   a face of the cube: 0 insulated, 1 held
;;    168 u[6]                                               f64   a held face's u
;;    216 wall[6]                                            i64   what left through each face, in the cube's units
;;    512 + 80 (L - 2), L = 2 to 26: reg[6] i64 @0, rem i64 @48, book i64 @56, digit i32 @64
;; Sides s: 0 x-, 1 x+, 2 y-, 3 y+, 4 z-, 5 z+. A cell is 16 bytes: h i64 @0, dh i64 @8.

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; $c_refuse(code) -> i32: a refusal (B10): crefusals + 1, cwhy <- code, and -1. Nothing else changes.
(func $c_refuse (param $code i32) (result i32)
  (i32.store offset=8 (global.get $CLK5)
    (i32.add (i32.load offset=8 (global.get $CLK5)) (i32.const 1)))  ;; crefusals
  (i32.store offset=12 (global.get $CLK5) (local.get $code))  ;; cwhy
  (i32.const -1))

;; $c_pow3(n) -> i64: 3^n.   n: 0 to 26.
(func $c_pow3 (param $n i32) (result i64)
  (local $v i64)
  (local.set $v (i64.const 1))
  (block $d
    (loop $l
      (br_if $d (i32.le_s (local.get $n) (i32.const 0)))
      (local.set $v (i64.mul (local.get $v) (i64.const 3)))
      (local.set $n (i32.sub (local.get $n) (i32.const 1)))
      (br $l)))
  (local.get $v))

;; $c_floor(a, d) -> i64: floor(a / d), toward minus infinity.   d: above 0.
(func $c_floor (param $a i64) (param $d i64) (result i64)
  (local $q i64)
  (local.set $q (i64.div_s (local.get $a) (local.get $d)))
  (if (i64.lt_s (i64.sub (local.get $a) (i64.mul (local.get $q) (local.get $d))) (i64.const 0))
    (then (local.set $q (i64.sub (local.get $q) (i64.const 1)))))
  (local.get $q))

;; $c_row(l) -> i32: the address of level l's words: reg[6], rem, book, digit.   l: 2 to 26.
(func $c_row (param $l i32) (result i32)
  (i32.add
    (i32.add (global.get $CLK5) (i32.const 512))
    (i32.mul (i32.sub (local.get $l) (i32.const 2)) (i32.const 80))))

;; $c_pi(l, ax) -> i64: the index on axis ax (0 x, 1 y, 2 z) of the focus's composite of level l (B3):
;; F div 3^(l - 1) on x and y, FZ div 3^(l - 2) on z.   l: 2 to 27.
(func $c_pi (param $l i32) (param $ax i32) (result i64)
  (i64.div_u
    (i64.load offset=80 (i32.add (global.get $CLK5) (i32.shl (local.get $ax) (i32.const 3))))
    (call $c_pow3
      (i32.sub (local.get $l)
        (select (i32.const 2) (i32.const 1) (i32.eq (local.get $ax) (i32.const 2)))))))

;; $c_pd(l, ax) -> i32: where the focus's composite of level l stands in its block on axis ax: 0, 1 or 2.
(func $c_pd (param $l i32) (param $ax i32) (result i32)
  (i32.wrap_i64 (i64.rem_u (call $c_pi (local.get $l) (local.get $ax)) (i64.const 3))))

;; $c_pj(l) -> i32: the cell of level l's block that holds the focus's composite: (jz 3 + jy) 3 + jx.
(func $c_pj (param $l i32) (result i32)
  (i32.add
    (i32.mul
      (i32.add
        (i32.mul (call $c_pd (local.get $l) (i32.const 2)) (i32.const 3))
        (call $c_pd (local.get $l) (i32.const 1)))
      (i32.const 3))
    (call $c_pd (local.get $l) (i32.const 0))))

;; $c_present(l) -> i32: 1 iff level l is present: f, or f + p to 26.
(func $c_present (param $l i32) (result i32)
  (local $f i32)
  (local.set $f (i32.load offset=104 (global.get $CLK5)))
  (i32.or
    (i32.eq (local.get $l) (local.get $f))
    (i32.and
      (i32.ge_s (local.get $l) (i32.add (local.get $f) (i32.load offset=108 (global.get $CLK5))))
      (i32.le_s (local.get $l) (i32.const 26)))))

;; $c_base(l) -> i32: level l's block: $CFIN5 for the finest level, else $CLEV5 + 432 (l - 2).
(func $c_base (param $l i32) (result i32)
  (if (result i32) (i32.eq (local.get $l) (i32.load offset=104 (global.get $CLK5)))
    (then (global.get $CFIN5))
    (else
      (i32.add (global.get $CLEV5) (i32.mul (i32.sub (local.get $l) (i32.const 2)) (i32.const 432))))))

;; $c_n(l) -> i32: the cells of level l's block along an axis: 3^p for the finest level, else 3.
(func $c_n (param $l i32) (result i32)
  (if (result i32) (i32.eq (local.get $l) (i32.load offset=104 (global.get $CLK5)))
    (then (i32.wrap_i64 (call $c_pow3 (i32.load offset=108 (global.get $CLK5)))))
    (else (i32.const 3))))

;; $c_leaf(l, j) -> i32: the address of leaf j of level l's block, or 0 when l is not present or j is no leaf of
;; it (out of the block, or the refined cell).
(func $c_leaf (param $l i32) (param $j i32) (result i32)
  (local $n i32)
  (if (i32.eqz (call $c_present (local.get $l))) (then (return (i32.const 0))))
  (local.set $n (call $c_n (local.get $l)))
  (if (i32.or
        (i32.lt_s (local.get $j) (i32.const 0))
        (i32.ge_s (local.get $j) (i32.mul (i32.mul (local.get $n) (local.get $n)) (local.get $n))))
    (then (return (i32.const 0))))
  (if (i32.ne (local.get $l) (i32.load offset=104 (global.get $CLK5)))
    (then
      (if (i32.eq (local.get $j) (call $c_pj (local.get $l))) (then (return (i32.const 0))))))
  (i32.add (call $c_base (local.get $l)) (i32.shl (local.get $j) (i32.const 4))))

;; ---------------------------------------------------------------------------------------------
;; the law (B4, B7)

;; $c_wu(u) -> f64: w(u), the value whose differences drive the heat: rs u in ice, 0.0 across the latent
;; plateau, rl (u - ell) in the liquid.
(func $c_wu (param $u f64) (result f64)
  (if (result f64) (f64.le (local.get $u) (f64.const 0))
    (then (f64.mul (f64.load offset=64 (global.get $CLK5)) (local.get $u)))
    (else
      (if (result f64) (f64.lt (local.get $u) (f64.load offset=32 (global.get $CLK5)))
        (then (f64.const 0))
        (else
          (f64.mul (f64.load offset=72 (global.get $CLK5))
            (f64.sub (local.get $u) (f64.load offset=32 (global.get $CLK5)))))))))

;; $c_w(h) -> f64: w(u(h)), u(h) = f64(h) 2^-40.
(func $c_w (param $h i64) (result f64)
  (call $c_wu (f64.mul (f64.convert_i64_s (local.get $h)) (f64.const 0x1p-40))))

;; $c_hof(u) -> i64: the h of u: the nearest integer to u 2^40, ties to even.   u: under 4096 in size.
(func $c_hof (param $u f64) (result i64)
  (i64.trunc_f64_s (f64.nearest (f64.mul (local.get $u) (f64.const 0x1p+40)))))

;; c_law(al_s, al_l, ell, c_s, c_l, t_m) -> i32 (export): the row (B7). Refused with code 8 unless each is above
;; 0.0 and under 1.0e6. Otherwise stored, law5 <- 1, clk5 <- 0, and 1.
(func $c_law (export "c_law")
  (param $als f64) (param $all f64) (param $ell f64) (param $cs f64) (param $cl f64) (param $tm f64)
  (result i32)
  (local $al f64)
  (if (i32.eqz
        (i32.and
          (i32.and
            (i32.and (f64.gt (local.get $als) (f64.const 0)) (f64.lt (local.get $als) (f64.const 1.0e6)))
            (i32.and (f64.gt (local.get $all) (f64.const 0)) (f64.lt (local.get $all) (f64.const 1.0e6))))
          (i32.and
            (i32.and
              (i32.and (f64.gt (local.get $ell) (f64.const 0)) (f64.lt (local.get $ell) (f64.const 1.0e6)))
              (i32.and (f64.gt (local.get $cs) (f64.const 0)) (f64.lt (local.get $cs) (f64.const 1.0e6))))
            (i32.and
              (i32.and (f64.gt (local.get $cl) (f64.const 0)) (f64.lt (local.get $cl) (f64.const 1.0e6)))
              (i32.and (f64.gt (local.get $tm) (f64.const 0)) (f64.lt (local.get $tm) (f64.const 1.0e6)))))))
    (then (return (call $c_refuse (i32.const 8)))))
  (f64.store offset=16 (global.get $CLK5) (local.get $als))
  (f64.store offset=24 (global.get $CLK5) (local.get $all))
  (f64.store offset=32 (global.get $CLK5) (local.get $ell))
  (f64.store offset=40 (global.get $CLK5) (local.get $cs))
  (f64.store offset=48 (global.get $CLK5) (local.get $cl))
  (f64.store offset=56 (global.get $CLK5) (local.get $tm))
  (local.set $al (f64.max (local.get $als) (local.get $all)))
  (f64.store offset=64 (global.get $CLK5) (f64.div (local.get $als) (local.get $al)))  ;; rs
  (f64.store offset=72 (global.get $CLK5) (f64.div (local.get $all) (local.get $al)))  ;; rl
  (i32.store offset=0 (global.get $CLK5) (i32.const 1))  ;; law5
  (i32.store offset=4 (global.get $CLK5) (i32.const 0))  ;; clk5
  (i32.const 1))

;; c_u(t) -> f64 (export): the u of a temperature (B7): above t_m the liquid's, ell + c_l (t - t_m); else the
;; ice's, c_s (t - t_m). 0.0 with no row.
(func $c_u (export "c_u") (param $t f64) (result f64)
  (if (i32.ne (i32.load offset=0 (global.get $CLK5)) (i32.const 1)) (then (return (f64.const 0))))
  (if (result f64) (f64.gt (local.get $t) (f64.load offset=56 (global.get $CLK5)))
    (then
      (f64.add (f64.load offset=32 (global.get $CLK5))
        (f64.mul (f64.load offset=48 (global.get $CLK5))
          (f64.sub (local.get $t) (f64.load offset=56 (global.get $CLK5))))))
    (else
      (f64.mul (f64.load offset=40 (global.get $CLK5))
        (f64.sub (local.get $t) (f64.load offset=56 (global.get $CLK5)))))))

;; ---------------------------------------------------------------------------------------------
;; begin, faces, paint (B8)

;; $c_addr_ok(x, y, z) -> i32: 1 iff 0 <= X, Y < 3^26 = 2,541,865,828,329 and 0 <= Z < 3^25 = 847,288,609,443.
(func $c_addr_ok (param $x i64) (param $y i64) (param $z i64) (result i32)
  (i32.and
    (i32.and
      (i32.and (i64.ge_s (local.get $x) (i64.const 0)) (i64.lt_s (local.get $x) (i64.const 2541865828329)))
      (i32.and (i64.ge_s (local.get $y) (i64.const 0)) (i64.lt_s (local.get $y) (i64.const 2541865828329))))
    (i32.and (i64.ge_s (local.get $z) (i64.const 0)) (i64.lt_s (local.get $z) (i64.const 847288609443)))))

;; $c_mesh_ok(f, p) -> i32: 1 iff f >= 2, 1 <= p <= 3 and f + p <= 27.
(func $c_mesh_ok (param $f i32) (param $p i32) (result i32)
  (i32.and
    (i32.and (i32.ge_s (local.get $f) (i32.const 2)) (i32.ge_s (local.get $p) (i32.const 1)))
    (i32.and
      (i32.le_s (local.get $p) (i32.const 3))
      (i32.le_s (i32.add (local.get $f) (local.get $p)) (i32.const 27)))))

;; $c_count(f, p) -> i32: the leaves of a mesh: 27^p + 26 (27 - f - p).
(func $c_count (param $f i32) (param $p i32) (result i32)
  (i32.add
    (i32.wrap_i64 (call $c_pow3 (i32.mul (local.get $p) (i32.const 3))))
    (i32.mul (i32.const 26) (i32.sub (i32.const 27) (i32.add (local.get $f) (local.get $p))))))

;; c_begin(X, Y, Z, f, p, fo, kz, u0) -> i32 (export): a mesh at an address, every leaf at u0, every face
;; insulated (B8). Refused, by the first that applies, with codes 1 to 6. Returns the number of leaves.
(func $c_begin (export "c_begin")
  (param $x i64) (param $y i64) (param $z i64) (param $f i32) (param $p i32)
  (param $fo f64) (param $kz f64) (param $u0 f64)
  (result i32)
  (local $h0 i64) (local $cp i32) (local $e i32) (local $l i32) (local $j i32) (local $jr i32)
  (if (i32.ne (i32.load offset=0 (global.get $CLK5)) (i32.const 1))
    (then (return (call $c_refuse (i32.const 1)))))
  (if (i32.eqz (call $c_addr_ok (local.get $x) (local.get $y) (local.get $z)))
    (then (return (call $c_refuse (i32.const 2)))))
  (if (i32.eqz (call $c_mesh_ok (local.get $f) (local.get $p)))
    (then (return (call $c_refuse (i32.const 3)))))
  (if (i32.eqz
        (i32.and
          (f64.gt (local.get $fo) (f64.const 0))
          (f64.le (f64.mul (f64.const 12) (local.get $fo)) (f64.const 1))))
    (then (return (call $c_refuse (i32.const 4)))))
  (if (i32.eqz
        (i32.and (f64.ge (local.get $kz) (f64.const 0)) (f64.le (local.get $kz) (f64.const 1))))
    (then (return (call $c_refuse (i32.const 5)))))
  (if (i32.eqz (f64.lt (f64.abs (local.get $u0)) (f64.const 4096)))
    (then (return (call $c_refuse (i32.const 6)))))
  (call $m_zero (i32.add (global.get $CLK5) (i32.const 80)) (i32.const 4016))
  (call $m_zero (global.get $CFIN5) (i32.const 314928))
  (call $m_zero (global.get $CLEV5) (i32.const 10800))
  (i64.store offset=80 (global.get $CLK5) (local.get $x))
  (i64.store offset=88 (global.get $CLK5) (local.get $y))
  (i64.store offset=96 (global.get $CLK5) (local.get $z))
  (i32.store offset=104 (global.get $CLK5) (local.get $f))
  (i32.store offset=108 (global.get $CLK5) (local.get $p))
  (f64.store offset=112 (global.get $CLK5) (local.get $fo))
  (f64.store offset=120 (global.get $CLK5) (local.get $kz))
  (local.set $h0 (call $c_hof (local.get $u0)))
  ;; the finest block: every cell a leaf
  (local.set $cp (global.get $CFIN5))
  (local.set $e
    (i32.add (local.get $cp)
      (i32.shl (i32.wrap_i64 (call $c_pow3 (i32.mul (local.get $p) (i32.const 3)))) (i32.const 4))))
  (block $d
    (loop $lp
      (br_if $d (i32.ge_u (local.get $cp) (local.get $e)))
      (i64.store (local.get $cp) (local.get $h0))
      (local.set $cp (i32.add (local.get $cp) (i32.const 16)))
      (br $lp)))
  ;; the levels above: 26 leaves and the refined cell, which holds 0
  (local.set $l (i32.add (local.get $f) (local.get $p)))
  (block $d2
    (loop $l2
      (br_if $d2 (i32.gt_s (local.get $l) (i32.const 26)))
      (local.set $jr (call $c_pj (local.get $l)))
      (local.set $cp (call $c_base (local.get $l)))
      (local.set $j (i32.const 0))
      (block $d3
        (loop $l3
          (br_if $d3 (i32.ge_s (local.get $j) (i32.const 27)))
          (if (i32.ne (local.get $j) (local.get $jr))
            (then (i64.store (i32.add (local.get $cp) (i32.shl (local.get $j) (i32.const 4))) (local.get $h0))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $l3)))
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (br $l2)))
  (i32.store offset=136 (global.get $CLK5) (call $c_count (local.get $f) (local.get $p)))  ;; leaves
  (i32.store offset=4 (global.get $CLK5) (i32.const 1))  ;; clk5
  (i32.load offset=136 (global.get $CLK5)))

;; c_face(s, kind, u) -> i32 (export): a face of the cube, insulated (kind 0) or held at u (kind 1) (B8).
;; Refused with code 1 with no clock, 7 for s or kind out of range, 6 for u out of range. Otherwise 0.
(func $c_face (export "c_face") (param $s i32) (param $kind i32) (param $u f64) (result i32)
  (if (i32.ne (i32.load offset=4 (global.get $CLK5)) (i32.const 1))
    (then (return (call $c_refuse (i32.const 1)))))
  (if (i32.eqz
        (i32.and
          (i32.and (i32.ge_s (local.get $s) (i32.const 0)) (i32.le_s (local.get $s) (i32.const 5)))
          (i32.or (i32.eqz (local.get $kind)) (i32.eq (local.get $kind) (i32.const 1)))))
    (then (return (call $c_refuse (i32.const 7)))))
  (if (i32.eqz (f64.lt (f64.abs (local.get $u)) (f64.const 4096)))
    (then (return (call $c_refuse (i32.const 6)))))
  (i32.store offset=144 (i32.add (global.get $CLK5) (i32.shl (local.get $s) (i32.const 2))) (local.get $kind))
  (f64.store offset=168 (i32.add (global.get $CLK5) (i32.shl (local.get $s) (i32.const 3))) (local.get $u))
  (i32.const 0))

;; c_paint(l, j, u) -> i32 (export): a leaf takes the h of u, and book[l] takes the difference (B8).
;; Refused with code 1 with no clock, 7 unless l is present and j a leaf of its block, 6 for u out of range.
(func $c_paint (export "c_paint") (param $l i32) (param $j i32) (param $u f64) (result i32)
  (local $cp i32) (local $h1 i64) (local $row i32)
  (if (i32.ne (i32.load offset=4 (global.get $CLK5)) (i32.const 1))
    (then (return (call $c_refuse (i32.const 1)))))
  (local.set $cp (call $c_leaf (local.get $l) (local.get $j)))
  (if (i32.eqz (local.get $cp)) (then (return (call $c_refuse (i32.const 7)))))
  (if (i32.eqz (f64.lt (f64.abs (local.get $u)) (f64.const 4096)))
    (then (return (call $c_refuse (i32.const 6)))))
  (local.set $h1 (call $c_hof (local.get $u)))
  (local.set $row (call $c_row (local.get $l)))
  (i64.store offset=56 (local.get $row)
    (i64.add (i64.load offset=56 (local.get $row))
      (i64.sub (local.get $h1) (i64.load (local.get $cp)))))  ;; book
  (i64.store (local.get $cp) (local.get $h1))
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; the step (B4)

;; $c_facing(l, s) -> (i32, f64, f64): what side s of level l's block faces (B3): 1, the w of the leaf there and
;; q = 2 / (1 + 3^(M - l)) for a leaf of level M; 1, w of the held u and 2.0 for a held face of the cube; 0 for
;; an insulated face. For M from the level above l, the first focus's composite that is not at the edge s of its
;; block has its sibling across s there.
(func $c_facing (param $l i32) (param $s i32) (result i32 f64 f64)
  (local $m i32) (local $ax i32) (local $up i32) (local $st i32) (local $j i32)
  (local.set $ax (i32.shr_u (local.get $s) (i32.const 1)))
  (local.set $up (i32.and (local.get $s) (i32.const 1)))
  (local.set $st
    (select (i32.const 1)
      (select (i32.const 3) (i32.const 9) (i32.eq (local.get $ax) (i32.const 1)))
      (i32.eqz (local.get $ax))))
  (local.set $m
    (if (result i32) (i32.eq (local.get $l) (i32.load offset=104 (global.get $CLK5)))
      (then (i32.add (local.get $l) (i32.load offset=108 (global.get $CLK5))))
      (else (i32.add (local.get $l) (i32.const 1)))))
  (block $d
    (loop $lp
      (br_if $d (i32.gt_s (local.get $m) (i32.const 26)))
      (if (i32.ne (call $c_pd (local.get $m) (local.get $ax)) (i32.shl (local.get $up) (i32.const 1)))
        (then
          (local.set $j (call $c_pj (local.get $m)))
          (local.set $j
            (if (result i32) (local.get $up)
              (then (i32.add (local.get $j) (local.get $st)))
              (else (i32.sub (local.get $j) (local.get $st)))))
          (return
            (i32.const 1)
            (call $c_w
              (i64.load
                (i32.add
                  (i32.add (global.get $CLEV5) (i32.mul (i32.sub (local.get $m) (i32.const 2)) (i32.const 432)))
                  (i32.shl (local.get $j) (i32.const 4)))))
            (f64.div (f64.const 2)
              (f64.add (f64.const 1)
                (f64.convert_i64_s (call $c_pow3 (i32.sub (local.get $m) (local.get $l)))))))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $lp)))
  (if (i32.eq
        (i32.load offset=144 (i32.add (global.get $CLK5) (i32.shl (local.get $s) (i32.const 2))))
        (i32.const 1))
    (then
      (return
        (i32.const 1)
        (call $c_wu (f64.load offset=168 (i32.add (global.get $CLK5) (i32.shl (local.get $s) (i32.const 3)))))
        (f64.const 2))))
  (i32.const 0) (f64.const 0) (f64.const 0))

;; $c_step(l, e): a step of level l by the part e of its tick (B4), 0 < e <= 1.
;;   K = (fo e) 2^40, and on z faces Kz = ((fo e) kz) 2^40.
;;   (a) $CW5 takes w of every cell; every dh <- 0.
;;   (b) inside faces: F = trunc(nearest(K (w_i - w_i'))), the cell one up on an axis; dh_i - F, dh_i' + F.
;;       A face of the refined cell is passed over.
;;   (c) sides: F = trunc(nearest((K q) (w_i - w_o))); dh_i - F, reg[l][s] + F.
;;   (d) the level below gives up its registers, whole units of this level: to the focus's sibling across the
;;       side, or to this level's register when the focus's composite is at that edge of its block.
;;   (e) h <- h + dh.
;;   (f) the highest level present gives its registers to the walls.
;; Every F is a function of two values and the step's K, and dh adds integers: no order of faces changes a bit.
(func $c_step (param $l i32) (param $e f64)
  (local $f i32) (local $p i32) (local $base i32) (local $n i32) (local $nn i32) (local $n3 i32)
  (local $jr i32) (local $k f64) (local $kz f64)
  (local $i i32) (local $jx i32) (local $jy i32) (local $jz i32)
  (local $cp i32) (local $wp i32) (local $wi f64) (local $fl i64)
  (local $s i32) (local $kind i32) (local $wo f64) (local $q f64) (local $kq f64) (local $acc i64)
  (local $row i32) (local $a i32) (local $b i32) (local $ax i32)
  (local $st i32) (local $su i32) (local $sv i32) (local $fix i32)
  (local $lb i32) (local $rowb i32) (local $d i64) (local $c i64) (local $r i64)
  (local.set $f (i32.load offset=104 (global.get $CLK5)))
  (local.set $p (i32.load offset=108 (global.get $CLK5)))
  (local.set $base (call $c_base (local.get $l)))
  (local.set $n (call $c_n (local.get $l)))
  (local.set $nn (i32.mul (local.get $n) (local.get $n)))
  (local.set $n3 (i32.mul (local.get $nn) (local.get $n)))
  (local.set $jr
    (if (result i32) (i32.eq (local.get $l) (local.get $f))
      (then (i32.const -1))
      (else (call $c_pj (local.get $l)))))
  (local.set $row (call $c_row (local.get $l)))
  (local.set $k (f64.mul (f64.load offset=112 (global.get $CLK5)) (local.get $e)))  ;; fo e
  (local.set $kz
    (f64.mul (f64.mul (local.get $k) (f64.load offset=120 (global.get $CLK5))) (f64.const 0x1p+40)))
  (local.set $k (f64.mul (local.get $k) (f64.const 0x1p+40)))
  ;; (a)
  (local.set $cp (local.get $base))
  (local.set $wp (global.get $CW5))
  (local.set $i (i32.const 0))
  (block $da
    (loop $la
      (br_if $da (i32.ge_s (local.get $i) (local.get $n3)))
      (f64.store (local.get $wp) (call $c_w (i64.load (local.get $cp))))
      (i64.store offset=8 (local.get $cp) (i64.const 0))
      (local.set $cp (i32.add (local.get $cp) (i32.const 16)))
      (local.set $wp (i32.add (local.get $wp) (i32.const 8)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $la)))
  ;; (b)
  (local.set $i (i32.const 0))
  (local.set $jz (i32.const 0))
  (block $dz
    (loop $lz
      (br_if $dz (i32.ge_s (local.get $jz) (local.get $n)))
      (local.set $jy (i32.const 0))
      (block $dy
        (loop $ly
          (br_if $dy (i32.ge_s (local.get $jy) (local.get $n)))
          (local.set $jx (i32.const 0))
          (block $dx
            (loop $lx
              (br_if $dx (i32.ge_s (local.get $jx) (local.get $n)))
              (if (i32.ne (local.get $i) (local.get $jr))
                (then
                  (local.set $cp (i32.add (local.get $base) (i32.shl (local.get $i) (i32.const 4))))
                  (local.set $wp (i32.add (global.get $CW5) (i32.shl (local.get $i) (i32.const 3))))
                  (local.set $wi (f64.load (local.get $wp)))
                  ;; x
                  (if (i32.and
                        (i32.lt_s (i32.add (local.get $jx) (i32.const 1)) (local.get $n))
                        (i32.ne (i32.add (local.get $i) (i32.const 1)) (local.get $jr)))
                    (then
                      (local.set $fl
                        (i64.trunc_f64_s
                          (f64.nearest
                            (f64.mul (local.get $k)
                              (f64.sub (local.get $wi) (f64.load offset=8 (local.get $wp)))))))
                      (i64.store offset=8 (local.get $cp)
                        (i64.sub (i64.load offset=8 (local.get $cp)) (local.get $fl)))
                      (i64.store offset=24 (local.get $cp)
                        (i64.add (i64.load offset=24 (local.get $cp)) (local.get $fl)))))
                  ;; y
                  (if (i32.and
                        (i32.lt_s (i32.add (local.get $jy) (i32.const 1)) (local.get $n))
                        (i32.ne (i32.add (local.get $i) (local.get $n)) (local.get $jr)))
                    (then
                      (local.set $fl
                        (i64.trunc_f64_s
                          (f64.nearest
                            (f64.mul (local.get $k)
                              (f64.sub (local.get $wi)
                                (f64.load (i32.add (local.get $wp) (i32.shl (local.get $n) (i32.const 3)))))))))
                      (i64.store offset=8 (local.get $cp)
                        (i64.sub (i64.load offset=8 (local.get $cp)) (local.get $fl)))
                      (local.set $a (i32.add (local.get $cp) (i32.shl (local.get $n) (i32.const 4))))
                      (i64.store offset=8 (local.get $a)
                        (i64.add (i64.load offset=8 (local.get $a)) (local.get $fl)))))
                  ;; z
                  (if (i32.and
                        (i32.lt_s (i32.add (local.get $jz) (i32.const 1)) (local.get $n))
                        (i32.ne (i32.add (local.get $i) (local.get $nn)) (local.get $jr)))
                    (then
                      (local.set $fl
                        (i64.trunc_f64_s
                          (f64.nearest
                            (f64.mul (local.get $kz)
                              (f64.sub (local.get $wi)
                                (f64.load (i32.add (local.get $wp) (i32.shl (local.get $nn) (i32.const 3)))))))))
                      (i64.store offset=8 (local.get $cp)
                        (i64.sub (i64.load offset=8 (local.get $cp)) (local.get $fl)))
                      (local.set $a (i32.add (local.get $cp) (i32.shl (local.get $nn) (i32.const 4))))
                      (i64.store offset=8 (local.get $a)
                        (i64.add (i64.load offset=8 (local.get $a)) (local.get $fl)))))))
              (local.set $i (i32.add (local.get $i) (i32.const 1)))
              (local.set $jx (i32.add (local.get $jx) (i32.const 1)))
              (br $lx)))
          (local.set $jy (i32.add (local.get $jy) (i32.const 1)))
          (br $ly)))
      (local.set $jz (i32.add (local.get $jz) (i32.const 1)))
      (br $lz)))
  ;; (c)
  (local.set $s (i32.const 0))
  (block $ds
    (loop $ls
      (br_if $ds (i32.ge_s (local.get $s) (i32.const 6)))
      (call $c_facing (local.get $l) (local.get $s))
      (local.set $q)
      (local.set $wo)
      (local.set $kind)
      (if (local.get $kind)
        (then
          (local.set $ax (i32.shr_u (local.get $s) (i32.const 1)))
          (local.set $kq
            (f64.mul
              (select (local.get $kz) (local.get $k) (i32.eq (local.get $ax) (i32.const 2)))
              (local.get $q)))
          ;; the side's own stride, and the two it is spanned by
          (if (i32.eqz (local.get $ax))
            (then
              (local.set $st (i32.const 1))
              (local.set $su (local.get $n))
              (local.set $sv (local.get $nn)))
            (else
              (if (i32.eq (local.get $ax) (i32.const 1))
                (then
                  (local.set $st (local.get $n))
                  (local.set $su (i32.const 1))
                  (local.set $sv (local.get $nn)))
                (else
                  (local.set $st (local.get $nn))
                  (local.set $su (i32.const 1))
                  (local.set $sv (local.get $n))))))
          (local.set $fix
            (if (result i32) (i32.and (local.get $s) (i32.const 1))
              (then (i32.mul (i32.sub (local.get $n) (i32.const 1)) (local.get $st)))
              (else (i32.const 0))))
          (local.set $acc (i64.const 0))
          (local.set $a (i32.const 0))
          (block $dA
            (loop $lA
              (br_if $dA (i32.ge_s (local.get $a) (local.get $n)))
              (local.set $b (i32.const 0))
              (block $dB
                (loop $lB
                  (br_if $dB (i32.ge_s (local.get $b) (local.get $n)))
                  (local.set $i
                    (i32.add (local.get $fix)
                      (i32.add
                        (i32.mul (local.get $a) (local.get $sv))
                        (i32.mul (local.get $b) (local.get $su)))))
                  (if (i32.ne (local.get $i) (local.get $jr))
                    (then
                      (local.set $cp (i32.add (local.get $base) (i32.shl (local.get $i) (i32.const 4))))
                      (local.set $fl
                        (i64.trunc_f64_s
                          (f64.nearest
                            (f64.mul (local.get $kq)
                              (f64.sub
                                (f64.load (i32.add (global.get $CW5) (i32.shl (local.get $i) (i32.const 3))))
                                (local.get $wo))))))
                      (i64.store offset=8 (local.get $cp)
                        (i64.sub (i64.load offset=8 (local.get $cp)) (local.get $fl)))
                      (local.set $acc (i64.add (local.get $acc) (local.get $fl)))))
                  (local.set $b (i32.add (local.get $b) (i32.const 1)))
                  (br $lB)))
              (local.set $a (i32.add (local.get $a) (i32.const 1)))
              (br $lA)))
          (local.set $cp (i32.add (local.get $row) (i32.shl (local.get $s) (i32.const 3))))
          (i64.store (local.get $cp) (i64.add (i64.load (local.get $cp)) (local.get $acc)))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $ls)))
  ;; (d)
  (if (i32.ne (local.get $l) (local.get $f))
    (then
      (if (i32.eq (local.get $l) (i32.add (local.get $f) (local.get $p)))
        (then
          (local.set $lb (local.get $f))
          (local.set $d (call $c_pow3 (i32.mul (local.get $p) (i32.const 3)))))
        (else
          (local.set $lb (i32.sub (local.get $l) (i32.const 1)))
          (local.set $d (i64.const 27))))
      (local.set $rowb (call $c_row (local.get $lb)))
      (local.set $s (i32.const 0))
      (block $dd
        (loop $ld
          (br_if $dd (i32.ge_s (local.get $s) (i32.const 6)))
          (local.set $cp (i32.add (local.get $rowb) (i32.shl (local.get $s) (i32.const 3))))
          (local.set $r (i64.load (local.get $cp)))
          (local.set $c (call $c_floor (local.get $r) (local.get $d)))
          (i64.store (local.get $cp) (i64.sub (local.get $r) (i64.mul (local.get $c) (local.get $d))))
          (local.set $ax (i32.shr_u (local.get $s) (i32.const 1)))
          (if (i32.ne
                (call $c_pd (local.get $l) (local.get $ax))
                (i32.shl (i32.and (local.get $s) (i32.const 1)) (i32.const 1)))
            (then
              ;; the focus's sibling across s takes it
              (local.set $st
                (select (i32.const 1)
                  (select (i32.const 3) (i32.const 9) (i32.eq (local.get $ax) (i32.const 1)))
                  (i32.eqz (local.get $ax))))
              (local.set $i
                (if (result i32) (i32.and (local.get $s) (i32.const 1))
                  (then (i32.add (local.get $jr) (local.get $st)))
                  (else (i32.sub (local.get $jr) (local.get $st)))))
              (local.set $cp (i32.add (local.get $base) (i32.shl (local.get $i) (i32.const 4))))
              (i64.store offset=8 (local.get $cp)
                (i64.add (i64.load offset=8 (local.get $cp)) (local.get $c))))
            (else
              (local.set $cp (i32.add (local.get $row) (i32.shl (local.get $s) (i32.const 3))))
              (i64.store (local.get $cp) (i64.add (i64.load (local.get $cp)) (local.get $c)))))
          (local.set $s (i32.add (local.get $s) (i32.const 1)))
          (br $ld)))))
  ;; (e)
  (local.set $cp (local.get $base))
  (local.set $i (i32.const 0))
  (block $de
    (loop $le
      (br_if $de (i32.ge_s (local.get $i) (local.get $n3)))
      (i64.store (local.get $cp) (i64.add (i64.load (local.get $cp)) (i64.load offset=8 (local.get $cp))))
      (local.set $cp (i32.add (local.get $cp) (i32.const 16)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $le)))
  ;; (f)
  (if (i32.or
        (i32.eq (local.get $l) (i32.const 26))
        (i32.eq (i32.add (local.get $f) (local.get $p)) (i32.const 27)))
    (then
      (local.set $d
        (if (result i64) (i32.eq (local.get $l) (local.get $f))
          (then (call $c_pow3 (i32.mul (local.get $p) (i32.const 3))))
          (else (i64.const 27))))
      (local.set $s (i32.const 0))
      (block $df
        (loop $lf
          (br_if $df (i32.ge_s (local.get $s) (i32.const 6)))
          (local.set $cp (i32.add (local.get $row) (i32.shl (local.get $s) (i32.const 3))))
          (local.set $r (i64.load (local.get $cp)))
          (local.set $c (call $c_floor (local.get $r) (local.get $d)))
          (i64.store (local.get $cp) (i64.sub (local.get $r) (i64.mul (local.get $c) (local.get $d))))
          (local.set $cp (i32.add (global.get $CLK5) (i32.shl (local.get $s) (i32.const 3))))
          (i64.store offset=216 (local.get $cp) (i64.add (i64.load offset=216 (local.get $cp)) (local.get $c)))
          (local.set $s (i32.add (local.get $s) (i32.const 1)))
          (br $lf))))))

;; ---------------------------------------------------------------------------------------------
;; the odometer (B5, B6)

;; c_tick(n) -> i64 (export): n ticks of the finest level (B5). After each, the level above counts one; at 9^p
;; (for f + p) or 9 it goes to 0 and steps, and the same is asked of the next level up. Returns ticks.
;; Refused with code 1 with no clock and 7 for n under 0.
(func $c_tick (export "c_tick") (param $n i64) (result i64)
  (local $f i32) (local $top i32) (local $l i32) (local $radix i32) (local $row i32) (local $dg i32)
  (local $first i32)
  (if (i32.ne (i32.load offset=4 (global.get $CLK5)) (i32.const 1))
    (then (return (i64.extend_i32_s (call $c_refuse (i32.const 1))))))
  (if (i64.lt_s (local.get $n) (i64.const 0))
    (then (return (i64.extend_i32_s (call $c_refuse (i32.const 7))))))
  (local.set $f (i32.load offset=104 (global.get $CLK5)))
  (local.set $top (i32.add (local.get $f) (i32.load offset=108 (global.get $CLK5))))
  (local.set $first
    (i32.wrap_i64 (call $c_pow3 (i32.shl (i32.load offset=108 (global.get $CLK5)) (i32.const 1)))))  ;; 9^p
  (block $d
    (loop $lp
      (br_if $d (i64.le_s (local.get $n) (i64.const 0)))
      (call $c_step (local.get $f) (f64.const 1))
      (i64.store offset=128 (global.get $CLK5)
        (i64.add (i64.load offset=128 (global.get $CLK5)) (i64.const 1)))  ;; ticks
      (local.set $l (local.get $top))
      (local.set $radix (local.get $first))
      (block $du
        (loop $lu
          (br_if $du (i32.gt_s (local.get $l) (i32.const 26)))
          (local.set $row (call $c_row (local.get $l)))
          (local.set $dg (i32.add (i32.load offset=64 (local.get $row)) (i32.const 1)))
          (if (i32.lt_s (local.get $dg) (local.get $radix))
            (then
              (i32.store offset=64 (local.get $row) (local.get $dg))
              (br $du)))
          (i32.store offset=64 (local.get $row) (i32.const 0))
          (call $c_step (local.get $l) (f64.const 1))
          (local.set $l (i32.add (local.get $l) (i32.const 1)))
          (local.set $radix (i32.const 9))
          (br $lu)))
      (local.set $n (i64.sub (local.get $n) (i64.const 1)))
      (br $lp)))
  (i64.load offset=128 (global.get $CLK5)))

;; $c_settle_all() -> i32: every level above the finest steps by the part of its tick it has counted (B6):
;; e = (digit + e_below) / radix, levels ascending. Returns the number of levels that stepped.
(func $c_settle_all (result i32)
  (local $l i32) (local $radix i32) (local $row i32) (local $e f64) (local $count i32)
  (local.set $l
    (i32.add (i32.load offset=104 (global.get $CLK5)) (i32.load offset=108 (global.get $CLK5))))
  (local.set $radix
    (i32.wrap_i64 (call $c_pow3 (i32.shl (i32.load offset=108 (global.get $CLK5)) (i32.const 1)))))
  (block $d
    (loop $lp
      (br_if $d (i32.gt_s (local.get $l) (i32.const 26)))
      (local.set $row (call $c_row (local.get $l)))
      (local.set $e
        (f64.div
          (f64.add (f64.convert_i32_s (i32.load offset=64 (local.get $row))) (local.get $e))
          (f64.convert_i32_s (local.get $radix))))
      (if (f64.gt (local.get $e) (f64.const 0))
        (then
          (call $c_step (local.get $l) (local.get $e))
          (i32.store offset=64 (local.get $row) (i32.const 0))
          (local.set $count (i32.add (local.get $count) (i32.const 1)))))
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (local.set $radix (i32.const 9))
      (br $lp)))
  (local.get $count))

;; c_settle() -> i32 (export): B6. Refused with code 1 with no clock.
(func $c_settle (export "c_settle") (result i32)
  (if (i32.ne (i32.load offset=4 (global.get $CLK5)) (i32.const 1))
    (then (return (call $c_refuse (i32.const 1)))))
  (call $c_settle_all))

;; ---------------------------------------------------------------------------------------------
;; the placement (B9)

;; $c_value(l, x, y, z) -> i64: the old mesh's value of the composite of level l at index (x, y, z).
;; If it lies in an old leaf, of its own level or a higher one, that leaf's h: a hand-down, exact. Otherwise
;; the hand-up of its 27 children, each valued the same way: S their sum, h = floor(S / 27), and rem[l - 1]
;; takes S - 27 h. Reads the old focus, f and p and the old blocks; writes rem alone.
(func $c_value (param $l i32) (param $x i64) (param $y i64) (param $z i64) (result i64)
  (local $f i32) (local $top i32) (local $m i32) (local $ax i64) (local $ay i64) (local $az i64)
  (local $n i64) (local $j i32) (local $s i64) (local $h i64) (local $row i32)
  (local $jx i32) (local $jy i32) (local $jz i32)
  (local.set $f (i32.load offset=104 (global.get $CLK5)))
  (local.set $top (i32.add (local.get $f) (i32.load offset=108 (global.get $CLK5))))
  (local.set $ax (local.get $x))
  (local.set $ay (local.get $y))
  (local.set $az (local.get $z))
  (local.set $m (local.get $l))
  (block $up
    (loop $lp
      (br_if $up (i32.gt_s (local.get $m) (i32.const 26)))
      (if (i32.eq (local.get $m) (local.get $f))
        (then
          ;; a cell of the finest block iff its ancestor of level f + p is the focus's
          (local.set $n (call $c_pow3 (i32.load offset=108 (global.get $CLK5))))
          (if (i32.and
                (i32.and
                  (i64.eq (i64.div_u (local.get $ax) (local.get $n)) (call $c_pi (local.get $top) (i32.const 0)))
                  (i64.eq (i64.div_u (local.get $ay) (local.get $n)) (call $c_pi (local.get $top) (i32.const 1))))
                (i64.eq (i64.div_u (local.get $az) (local.get $n)) (call $c_pi (local.get $top) (i32.const 2))))
            (then
              (return
                (i64.load
                  (i32.add (global.get $CFIN5)
                    (i32.shl
                      (i32.wrap_i64
                        (i64.add
                          (i64.mul
                            (i64.add
                              (i64.mul (i64.rem_u (local.get $az) (local.get $n)) (local.get $n))
                              (i64.rem_u (local.get $ay) (local.get $n)))
                            (local.get $n))
                          (i64.rem_u (local.get $ax) (local.get $n))))
                      (i32.const 4))))))))
        (else
          (if (i32.ge_s (local.get $m) (local.get $top))
            (then
              ;; a cell of level m's block iff its parent is the focus's composite of level m + 1
              (if (i32.and
                    (i32.and
                      (i64.eq (i64.div_u (local.get $ax) (i64.const 3))
                        (call $c_pi (i32.add (local.get $m) (i32.const 1)) (i32.const 0)))
                      (i64.eq (i64.div_u (local.get $ay) (i64.const 3))
                        (call $c_pi (i32.add (local.get $m) (i32.const 1)) (i32.const 1))))
                    (i64.eq (i64.div_u (local.get $az) (i64.const 3))
                      (call $c_pi (i32.add (local.get $m) (i32.const 1)) (i32.const 2))))
                (then
                  (local.set $j
                    (i32.wrap_i64
                      (i64.add
                        (i64.mul
                          (i64.add
                            (i64.mul (i64.rem_u (local.get $az) (i64.const 3)) (i64.const 3))
                            (i64.rem_u (local.get $ay) (i64.const 3)))
                          (i64.const 3))
                        (i64.rem_u (local.get $ax) (i64.const 3)))))
                  ;; the refined cell is no leaf, and nothing above it is one
                  (br_if $up (i32.eq (local.get $j) (call $c_pj (local.get $m))))
                  (return
                    (i64.load
                      (i32.add
                        (i32.add (global.get $CLEV5)
                          (i32.mul (i32.sub (local.get $m) (i32.const 2)) (i32.const 432)))
                        (i32.shl (local.get $j) (i32.const 4)))))))))))
      (local.set $ax (i64.div_u (local.get $ax) (i64.const 3)))
      (local.set $ay (i64.div_u (local.get $ay) (i64.const 3)))
      (local.set $az (i64.div_u (local.get $az) (i64.const 3)))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $lp)))
  ;; the hand-up
  (local.set $jz (i32.const 0))
  (block $dz
    (loop $lz
      (br_if $dz (i32.ge_s (local.get $jz) (i32.const 3)))
      (local.set $jy (i32.const 0))
      (block $dy
        (loop $ly
          (br_if $dy (i32.ge_s (local.get $jy) (i32.const 3)))
          (local.set $jx (i32.const 0))
          (block $dx
            (loop $lx
              (br_if $dx (i32.ge_s (local.get $jx) (i32.const 3)))
              (local.set $s
                (i64.add (local.get $s)
                  (call $c_value
                    (i32.sub (local.get $l) (i32.const 1))
                    (i64.add (i64.mul (local.get $x) (i64.const 3)) (i64.extend_i32_s (local.get $jx)))
                    (i64.add (i64.mul (local.get $y) (i64.const 3)) (i64.extend_i32_s (local.get $jy)))
                    (i64.add (i64.mul (local.get $z) (i64.const 3)) (i64.extend_i32_s (local.get $jz))))))
              (local.set $jx (i32.add (local.get $jx) (i32.const 1)))
              (br $lx)))
          (local.set $jy (i32.add (local.get $jy) (i32.const 1)))
          (br $ly)))
      (local.set $jz (i32.add (local.get $jz) (i32.const 1)))
      (br $lz)))
  (local.set $h (call $c_floor (local.get $s) (i64.const 27)))
  (local.set $row (call $c_row (i32.sub (local.get $l) (i32.const 1))))
  (i64.store offset=48 (local.get $row)
    (i64.add (i64.load offset=48 (local.get $row))
      (i64.sub (local.get $s) (i64.mul (local.get $h) (i64.const 27)))))  ;; rem[l - 1]
  (local.get $h))

;; c_place(X, Y, Z, f, p) -> i32 (export): the mesh at a new address, level and size (B9). The levels settle;
;; every register goes to rem of its level; each new leaf takes the old mesh's value of its composite; the new
;; mesh is copied over the old. ticks, book, wall and the faces stay. Refused with codes 1, 2 and 3 as c_begin.
;; Returns the number of leaves.
(func $c_place (export "c_place")
  (param $x i64) (param $y i64) (param $z i64) (param $f i32) (param $p i32)
  (result i32)
  (local $l i32) (local $s i32) (local $row i32) (local $cp i32) (local $n i64) (local $n3 i32)
  (local $j i32) (local $jr i32) (local $ox i64) (local $oy i64) (local $oz i64) (local $top i32)
  (if (i32.ne (i32.load offset=4 (global.get $CLK5)) (i32.const 1))
    (then (return (call $c_refuse (i32.const 1)))))
  (if (i32.eqz (call $c_addr_ok (local.get $x) (local.get $y) (local.get $z)))
    (then (return (call $c_refuse (i32.const 2)))))
  (if (i32.eqz (call $c_mesh_ok (local.get $f) (local.get $p)))
    (then (return (call $c_refuse (i32.const 3)))))
  (drop (call $c_settle_all))
  ;; every register to rem of its level
  (local.set $l (i32.const 2))
  (block $dr
    (loop $lr
      (br_if $dr (i32.gt_s (local.get $l) (i32.const 26)))
      (local.set $row (call $c_row (local.get $l)))
      (local.set $s (i32.const 0))
      (block $d6
        (loop $l6
          (br_if $d6 (i32.ge_s (local.get $s) (i32.const 6)))
          (local.set $cp (i32.add (local.get $row) (i32.shl (local.get $s) (i32.const 3))))
          (i64.store offset=48 (local.get $row)
            (i64.add (i64.load offset=48 (local.get $row)) (i64.load (local.get $cp))))
          (i64.store (local.get $cp) (i64.const 0))
          (local.set $s (i32.add (local.get $s) (i32.const 1)))
          (br $l6)))
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (br $lr)))
  ;; the new mesh, built beside the old
  (call $m_zero (global.get $CFINN5) (i32.const 314928))
  (call $m_zero (global.get $CLEVN5) (i32.const 10800))
  (local.set $top (i32.add (local.get $f) (local.get $p)))
  (local.set $n (call $c_pow3 (local.get $p)))
  (local.set $n3 (i32.wrap_i64 (i64.mul (i64.mul (local.get $n) (local.get $n)) (local.get $n))))
  ;; the finest block's first composite: the new focus's composite of level f + p, times 3^p
  (local.set $ox
    (i64.mul (i64.div_u (local.get $x) (call $c_pow3 (i32.sub (local.get $top) (i32.const 1)))) (local.get $n)))
  (local.set $oy
    (i64.mul (i64.div_u (local.get $y) (call $c_pow3 (i32.sub (local.get $top) (i32.const 1)))) (local.get $n)))
  (local.set $oz
    (i64.mul (i64.div_u (local.get $z) (call $c_pow3 (i32.sub (local.get $top) (i32.const 2)))) (local.get $n)))
  (local.set $j (i32.const 0))
  (block $dn
    (loop $ln
      (br_if $dn (i32.ge_s (local.get $j) (local.get $n3)))
      (i64.store
        (i32.add (global.get $CFINN5) (i32.shl (local.get $j) (i32.const 4)))
        (call $c_value (local.get $f)
          (i64.add (local.get $ox) (i64.rem_u (i64.extend_i32_s (local.get $j)) (local.get $n)))
          (i64.add (local.get $oy)
            (i64.rem_u (i64.div_u (i64.extend_i32_s (local.get $j)) (local.get $n)) (local.get $n)))
          (i64.add (local.get $oz)
            (i64.div_u (i64.extend_i32_s (local.get $j)) (i64.mul (local.get $n) (local.get $n))))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $ln)))
  ;; the levels above: the 27 children of the new focus's composite one level up, but its own
  (local.set $l (local.get $top))
  (block $dl
    (loop $ll
      (br_if $dl (i32.gt_s (local.get $l) (i32.const 26)))
      ;; the block's first composite and the refined cell, from the new address
      (local.set $ox (i64.mul (i64.div_u (local.get $x) (call $c_pow3 (local.get $l))) (i64.const 3)))
      (local.set $oy (i64.mul (i64.div_u (local.get $y) (call $c_pow3 (local.get $l))) (i64.const 3)))
      (local.set $oz
        (i64.mul (i64.div_u (local.get $z) (call $c_pow3 (i32.sub (local.get $l) (i32.const 1)))) (i64.const 3)))
      (local.set $jr
        (i32.wrap_i64
          (i64.add
            (i64.mul
              (i64.add
                (i64.mul
                  (i64.rem_u
                    (i64.div_u (local.get $z) (call $c_pow3 (i32.sub (local.get $l) (i32.const 2))))
                    (i64.const 3))
                  (i64.const 3))
                (i64.rem_u
                  (i64.div_u (local.get $y) (call $c_pow3 (i32.sub (local.get $l) (i32.const 1))))
                  (i64.const 3)))
              (i64.const 3))
            (i64.rem_u
              (i64.div_u (local.get $x) (call $c_pow3 (i32.sub (local.get $l) (i32.const 1))))
              (i64.const 3)))))
      (local.set $cp
        (i32.add (global.get $CLEVN5) (i32.mul (i32.sub (local.get $l) (i32.const 2)) (i32.const 432))))
      (local.set $j (i32.const 0))
      (block $dj
        (loop $lj
          (br_if $dj (i32.ge_s (local.get $j) (i32.const 27)))
          (if (i32.ne (local.get $j) (local.get $jr))
            (then
              (i64.store
                (i32.add (local.get $cp) (i32.shl (local.get $j) (i32.const 4)))
                (call $c_value (local.get $l)
                  (i64.add (local.get $ox) (i64.extend_i32_s (i32.rem_u (local.get $j) (i32.const 3))))
                  (i64.add (local.get $oy)
                    (i64.extend_i32_s (i32.rem_u (i32.div_u (local.get $j) (i32.const 3)) (i32.const 3))))
                  (i64.add (local.get $oz) (i64.extend_i32_s (i32.div_u (local.get $j) (i32.const 9))))))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $lj)))
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (br $ll)))
  ;; the new over the old
  (call $m_copy (global.get $CFIN5) (global.get $CFINN5) (i32.const 314928))
  (call $m_copy (global.get $CLEV5) (global.get $CLEVN5) (i32.const 10800))
  (i64.store offset=80 (global.get $CLK5) (local.get $x))
  (i64.store offset=88 (global.get $CLK5) (local.get $y))
  (i64.store offset=96 (global.get $CLK5) (local.get $z))
  (i32.store offset=104 (global.get $CLK5) (local.get $f))
  (i32.store offset=108 (global.get $CLK5) (local.get $p))
  (local.set $l (i32.const 2))
  (block $dg
    (loop $lg
      (br_if $dg (i32.gt_s (local.get $l) (i32.const 26)))
      (i32.store offset=64 (call $c_row (local.get $l)) (i32.const 0))  ;; digit
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (br $lg)))
  (i32.store offset=136 (global.get $CLK5) (call $c_count (local.get $f) (local.get $p)))  ;; leaves
  (i32.load offset=136 (global.get $CLK5)))

;; ---------------------------------------------------------------------------------------------
;; the readings (B10)

;; $c_read(l, j) -> i32: the address of leaf j of level l for a reading, or 0 after a refusal: code 1 with no
;; clock, 7 unless l is present and j a leaf of its block.
(func $c_read (param $l i32) (param $j i32) (result i32)
  (local $cp i32)
  (if (i32.ne (i32.load offset=4 (global.get $CLK5)) (i32.const 1))
    (then
      (drop (call $c_refuse (i32.const 1)))
      (return (i32.const 0))))
  (local.set $cp (call $c_leaf (local.get $l) (local.get $j)))
  (if (i32.eqz (local.get $cp)) (then (drop (call $c_refuse (i32.const 7)))))
  (local.get $cp))

;; c_h(l, j) -> i64 (export): a leaf's h; 0 after a refusal.
(func $c_h (export "c_h") (param $l i32) (param $j i32) (result i64)
  (local $cp i32)
  (local.set $cp (call $c_read (local.get $l) (local.get $j)))
  (if (result i64) (local.get $cp) (then (i64.load (local.get $cp))) (else (i64.const 0))))

;; c_temp(l, j) -> f64 (export): a leaf's temperature: t_m + u / c_s in ice, t_m on the plateau,
;; t_m + (u - ell) / c_l in the liquid; 0.0 after a refusal.
(func $c_temp (export "c_temp") (param $l i32) (param $j i32) (result f64)
  (local $cp i32) (local $u f64)
  (local.set $cp (call $c_read (local.get $l) (local.get $j)))
  (if (i32.eqz (local.get $cp)) (then (return (f64.const 0))))
  (local.set $u (f64.mul (f64.convert_i64_s (i64.load (local.get $cp))) (f64.const 0x1p-40)))
  (if (result f64) (f64.le (local.get $u) (f64.const 0))
    (then
      (f64.add (f64.load offset=56 (global.get $CLK5))
        (f64.div (local.get $u) (f64.load offset=40 (global.get $CLK5)))))
    (else
      (if (result f64) (f64.lt (local.get $u) (f64.load offset=32 (global.get $CLK5)))
        (then (f64.load offset=56 (global.get $CLK5)))
        (else
          (f64.add (f64.load offset=56 (global.get $CLK5))
            (f64.div
              (f64.sub (local.get $u) (f64.load offset=32 (global.get $CLK5)))
              (f64.load offset=48 (global.get $CLK5)))))))))

;; c_ice(l, j) -> f64 (export): the part of a leaf that is ice: 1.0 at u <= 0, 0.0 at u >= ell, 1 - u / ell
;; between; 0.0 after a refusal.
(func $c_ice (export "c_ice") (param $l i32) (param $j i32) (result f64)
  (local $cp i32) (local $u f64)
  (local.set $cp (call $c_read (local.get $l) (local.get $j)))
  (if (i32.eqz (local.get $cp)) (then (return (f64.const 0))))
  (local.set $u (f64.mul (f64.convert_i64_s (i64.load (local.get $cp))) (f64.const 0x1p-40)))
  (if (result f64) (f64.le (local.get $u) (f64.const 0))
    (then (f64.const 1))
    (else
      (if (result f64) (f64.ge (local.get $u) (f64.load offset=32 (global.get $CLK5)))
        (then (f64.const 0))
        (else
          (f64.sub (f64.const 1) (f64.div (local.get $u) (f64.load offset=32 (global.get $CLK5)))))))))

;; $c_lok(l) -> i32: 1 iff 2 <= l <= 26.
(func $c_lok (param $l i32) (result i32)
  (i32.and (i32.ge_s (local.get $l) (i32.const 2)) (i32.le_s (local.get $l) (i32.const 26))))

;; c_reg(l, s), c_rem(l), c_book(l), c_wall(s) -> i64 and c_digit(l) -> i32 (exports): 0 outside their range;
;; no refusal.
(func $c_reg (export "c_reg") (param $l i32) (param $s i32) (result i64)
  (if (result i64)
    (i32.and
      (call $c_lok (local.get $l))
      (i32.and (i32.ge_s (local.get $s) (i32.const 0)) (i32.le_s (local.get $s) (i32.const 5))))
    (then (i64.load (i32.add (call $c_row (local.get $l)) (i32.shl (local.get $s) (i32.const 3)))))
    (else (i64.const 0))))
(func $c_rem (export "c_rem") (param $l i32) (result i64)
  (if (result i64) (call $c_lok (local.get $l))
    (then (i64.load offset=48 (call $c_row (local.get $l))))
    (else (i64.const 0))))
(func $c_book (export "c_book") (param $l i32) (result i64)
  (if (result i64) (call $c_lok (local.get $l))
    (then (i64.load offset=56 (call $c_row (local.get $l))))
    (else (i64.const 0))))
(func $c_digit (export "c_digit") (param $l i32) (result i32)
  (if (result i32) (call $c_lok (local.get $l))
    (then (i32.load offset=64 (call $c_row (local.get $l))))
    (else (i32.const 0))))
(func $c_wall (export "c_wall") (param $s i32) (result i64)
  (if (result i64) (i32.and (i32.ge_s (local.get $s) (i32.const 0)) (i32.le_s (local.get $s) (i32.const 5)))
    (then (i64.load offset=216 (i32.add (global.get $CLK5) (i32.shl (local.get $s) (i32.const 3)))))
    (else (i64.const 0))))

;; c_ticks() -> i64, c_leaves() -> i32 (0 with no clock), c_refusals(), c_why() -> i32 (exports).
(func $c_ticks (export "c_ticks") (result i64)
  (i64.load offset=128 (global.get $CLK5)))
(func $c_leaves (export "c_leaves") (result i32)
  (if (result i32) (i32.eq (i32.load offset=4 (global.get $CLK5)) (i32.const 1))
    (then (i32.load offset=136 (global.get $CLK5)))
    (else (i32.const 0))))
(func $c_refusals (export "c_refusals") (result i32)
  (i32.load offset=8 (global.get $CLK5)))
(func $c_why (export "c_why") (result i32)
  (i32.load offset=12 (global.get $CLK5)))

;; c_digest() -> i64 (export): FNV-1a 64 over, the levels present ascending, every cell's h in the order of j
;; (the refined cell holds 0); then for levels 2 to 26 the six registers, rem, book and digit (68 bytes of each
;; row); then the six walls and ticks. With no mesh begun, the rows, the walls and ticks alone.
(func $c_digest (export "c_digest") (result i64)
  (local $h i64) (local $f i32) (local $l i32) (local $cp i32) (local $e i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $f (i32.load offset=104 (global.get $CLK5)))
  (if (local.get $f)
    (then
      (local.set $cp (global.get $CFIN5))
      (local.set $e
        (i32.add (local.get $cp)
          (i32.shl
            (i32.wrap_i64 (call $c_pow3 (i32.mul (i32.load offset=108 (global.get $CLK5)) (i32.const 3))))
            (i32.const 4))))
      (block $d
        (loop $lp
          (br_if $d (i32.ge_u (local.get $cp) (local.get $e)))
          (local.set $h (call $m_fnv_on (local.get $h) (local.get $cp) (i32.const 8)))
          (local.set $cp (i32.add (local.get $cp) (i32.const 16)))
          (br $lp)))
      (local.set $l (i32.add (local.get $f) (i32.load offset=108 (global.get $CLK5))))
      (block $d2
        (loop $l2
          (br_if $d2 (i32.gt_s (local.get $l) (i32.const 26)))
          (local.set $cp
            (i32.add (global.get $CLEV5) (i32.mul (i32.sub (local.get $l) (i32.const 2)) (i32.const 432))))
          (local.set $e (i32.add (local.get $cp) (i32.const 432)))
          (block $d3
            (loop $l3
              (br_if $d3 (i32.ge_u (local.get $cp) (local.get $e)))
              (local.set $h (call $m_fnv_on (local.get $h) (local.get $cp) (i32.const 8)))
              (local.set $cp (i32.add (local.get $cp) (i32.const 16)))
              (br $l3)))
          (local.set $l (i32.add (local.get $l) (i32.const 1)))
          (br $l2)))))
  (local.set $l (i32.const 2))
  (block $d4
    (loop $l4
      (br_if $d4 (i32.gt_s (local.get $l) (i32.const 26)))
      (local.set $h (call $m_fnv_on (local.get $h) (call $c_row (local.get $l)) (i32.const 68)))
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (br $l4)))
  (local.set $h (call $m_fnv_on (local.get $h) (i32.add (global.get $CLK5) (i32.const 216)) (i32.const 48)))
  (call $m_fnv_on (local.get $h) (i32.add (global.get $CLK5) (i32.const 128)) (i32.const 8)))
