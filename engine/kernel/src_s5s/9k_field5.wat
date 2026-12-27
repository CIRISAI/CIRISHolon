;; =====================================================================================================
;; 9k_field5.wat -- tier S5s, a neighbour's field, its slopes and its finer shape.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A water pulls on another with three charges, and past them with a finer shape, four small sources at its seat.
;;   This fragment turns a neighbour onto the looking molecule's own axes and reads the pull at its three charges, how
;;   the pull changes around its seat, and the pull of the four sources. It walks each of them back: a slope on what
;;   was read becomes a push and a turn of the neighbour. Last, it gives the sources' own pull between two waters.
;;
;; WHY IT EXISTS.
;;   Three charges leave a water's far field short, and law 6's near third with it (briefs/FINE.md, brief 31): with
;;   the four sources, what a pair of the liquid leaves from 13 to 17 bohr falls from 0.016 to 0.004 kJ/mol. Tests S1
;;   to S4 and S6, gate5s.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Many water molecules together make
;;   a drop." Nothing here is drawn. Straight line step: none.
;;
;; LEAN.    none.
;;
;; SPEC.    engine/kernel/briefs/FINE.md, B4 (the field's columns) and B6 (the four sources).
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/fine5.rs, its module `third`: `Rigid::new`, `mate`, `none`,
;;          `field`, `unfield`, `square`; and `Pair::sources`. Bit for bit.
;;
;; THE FOUR SOURCES. d goes from the neighbour's seat, a, b and c are its parts on the neighbour's z, x and y, and r
;;   its length. The potentials are 100 (3 a a - r r) / r^5, 100 (b b - c c) / r^5, 300 a (5 a a - 3 r r) / r^7 and
;;   300 a (b b - c c) / r^7. The numbers are the fields at the gatherer's seat, each less its potential's slope.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   none. $s_shape and the ways there and back write $SROOM5 (9i_fine5.wat lists it), $s_sources adds into $SCR5 and
;;   $XW5 @16.
;;   Read but owned by others: $UPOS5, $UAXIS5, $UPASS5 (9g_whole5.wat), $STURN5 (9o_turn5.wat, 9l_law7.wat): one over
;;   the walk's unit @32, unit_e @24, the charge @704, the seat's way @712, the sources' four numbers @720 to @751,
;;   the 100 and the 300 in them; $XWORK5, the pass's frames ($x_frames): the bisector @64 and one over its vector's
;;   length @88, the normal @96 and the same @120, the two arms @128 and @160.
;;
;; CALLS.     none.
;; CALLED BY. $s_answer and its parts (9i_fine5.wat); $m_forces (99_water5.wat): $s_sources.
;; EXPORTS.   none.
;; CERTIFIED. S5S_RESULTS.md; pins5s.json and its digest file; gate5s.mjs, plants5s.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The order of every product, the charges in the order seat, H1, H2, and the lanes: two partners in the near third,
;;   i and j in $s_sources.
;;
;; CONSTANTS.
;;   4.375, 5.25, 1.875, 10.5, 7.5, 15.0   the small cloud under rs, FINE.md B4 by JOINED.md: 35/8, 21/4, 15/8, 21/2,
;;           15/2, and 15 of its last word.
;;   3.0, 5.0   the powers' slopes of a charge's field.
;;   -100.0, -300.0   the sources' units, less for a field. 6.0, 3.0, 15.0, 2.0, 5.0, 35.0, 7.0 and in the way back
;;           30.0, 105.0, 14.0, 10.0, 315.0, 63.0, 35.0   the whole numbers of the sources' slopes.
;;   100.0 on x   where the partner that is none stands, bohr, with no charge.
;;   196.0, 12.0, 0.5, 10.0, 15.0, 6.0, -15.0   $s_sources: 14 bohr squared, and the switch from 12 as in
;;   9i_fine5.wat. 16.0, 8.0   its damping 1 / (1 + (4 / R)^8) and the power of its slope.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; two partners on the gatherer's axes (FINE.md B4)

;; $s_shape(q, w0, arm, sn, cs, rs): the rigid water's words in two lanes (referee `third::Rigid::new`).
;;   q: the charge of a hydrogen. w0: the seat's share. arm: bohr. sn, cs: of half the angle. rs: the small cloud's
;;   edge, bohr. Writes: SROOM5's first 256 bytes.
;; Must not break: the order of each product.
(func $s_shape (param $q f64) (param $w0 f64) (param $arm f64) (param $sn f64) (param $cs f64) (param $rs f64)
  (local $w i32) (local $i1 f64) (local $i2 f64) (local $i3 f64) (local $i5 f64) (local $up f64) (local $a f64)
  (local.set $w (global.get $SROOM5))
  (local.set $up (f64.mul (local.get $arm) (local.get $cs)))
  (local.set $a (f64.mul (local.get $arm) (local.get $sn)))
  (local.set $i1 (f64.div (f64.const 1.0) (local.get $rs)))
  (local.set $i2 (f64.mul (local.get $i1) (local.get $i1)))
  (local.set $i3 (f64.mul (local.get $i2) (local.get $i1)))
  (local.set $i5 (f64.mul (local.get $i3) (local.get $i2)))
  (v128.store offset=0 (local.get $w) (f64x2.splat (local.get $a)))
  (v128.store offset=16 (local.get $w) (f64x2.splat (local.get $up)))
  (v128.store offset=32 (local.get $w)
    (f64x2.splat (f64.mul (f64.mul (f64.const 2.0) (local.get $w0)) (local.get $up))))
  (v128.store offset=48 (local.get $w) (f64x2.splat (local.get $sn)))
  (v128.store offset=64 (local.get $w) (f64x2.splat (local.get $cs)))
  (v128.store offset=80 (local.get $w) (f64x2.splat (f64.neg (local.get $a))))
  (v128.store offset=96 (local.get $w) (f64x2.splat (f64.neg (local.get $sn))))
  (v128.store offset=112 (local.get $w) (f64x2.splat (local.get $arm)))
  (v128.store offset=128 (local.get $w) (f64x2.splat (f64.mul (f64.const -2.0) (local.get $q))))
  (v128.store offset=144 (local.get $w) (f64x2.splat (local.get $q)))
  (v128.store offset=160 (local.get $w) (f64x2.splat (f64.mul (local.get $rs) (local.get $rs))))
  (v128.store offset=176 (local.get $w) (f64x2.splat (local.get $i2)))
  (v128.store offset=192 (local.get $w) (f64x2.splat (local.get $i3)))
  (v128.store offset=208 (local.get $w) (f64x2.splat (local.get $i5)))
  (v128.store offset=224 (local.get $w)
    (f64x2.splat (f64.mul (f64.const 15.0) (f64.mul (local.get $i5) (local.get $i2))))))

;; $s_mates(r, oi, ei, at, lone): two partners' places and axes on the gatherer's axes (FINE.md B4; referee
;; `third::mate` and `third::none`).
;;   r: the record. oi, ei: the gatherer's oxygen and axes. at: two partners of the row. lone: 1 where the second is
;;   none. Reads: UPOS5, UAXIS5, UPASS5 @416. Writes: the record's first 22 words.
;; Must not break: the difference of the oxygens first and the boxes' step after it.
(func $s_mates (param $r i32) (param $oi i32) (param $ei i32) (param $at i32) (param $lone i32)
  (local $q i32) (local $j0 i32) (local $j1 i32) (local $o0 i32) (local $o1 i32) (local $o v128) (local $vl v128)
  (local $a v128) (local $b v128)
  (local.set $q (select (local.get $at) (i32.add (local.get $at) (i32.const 8)) (local.get $lone)))
  (local.set $j0 (i32.mul (i32.load offset=0 (local.get $at)) (i32.const 96)))
  (local.set $j1 (i32.mul (i32.load offset=0 (local.get $q)) (i32.const 96)))
  (local.set $o0 (i32.add (global.get $UPOS5) (local.get $j0)))
  (local.set $o1 (i32.add (global.get $UPOS5) (local.get $j1)))
  (local.set $o (v128.load offset=0 (local.get $oi)))
  (local.set $vl (v128.load64_splat offset=416 (global.get $UPASS5)))
  (local.set $a
    (f64x2.sub (f64x2.sub (v128.load offset=0 (local.get $o0)) (local.get $o))
      (f64x2.mul (local.get $vl) (f64x2.convert_low_i32x4_s (v128.load16x4_s offset=4 (local.get $at))))))
  (local.set $b
    (f64x2.sub (f64x2.sub (v128.load offset=0 (local.get $o1)) (local.get $o))
      (f64x2.mul (local.get $vl) (f64x2.convert_low_i32x4_s (v128.load16x4_s offset=4 (local.get $q))))))
  (call $s_turned (local.get $r)
    (local.get $ei)
    (i32.add (global.get $UAXIS5) (local.get $j0))
    (i32.add (global.get $UAXIS5) (local.get $j1))
    (local.get $lone)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b))
    (f64x2.sub (v128.load64_lane offset=16 1 (local.get $o1) (v128.load64_zero offset=16 (local.get $o0)))
      (v128.load64_splat offset=16 (local.get $oi)))))

;; $s_turned(r, e, e0, e1, lone, dx, dy, dz): THE TURN of two partners onto the gatherer's axes (referee
;; `third::mate`).
;;   r: the record. e: the gatherer's axes. e0, e1: the partners'. lone: 1 where the second is none. dx, dy, dz: the
;;   ways from the gatherer's oxygen, bohr. Writes: the record's first 22 words.
;; Must not break: y is z across x, formed after the turn.
(func $s_turned (param $r i32) (param $e i32) (param $e0 i32) (param $e1 i32) (param $lone i32) (param $dx v128)
  (param $dy v128) (param $dz v128)
  (local $w i32) (local $ex0 v128) (local $ex1 v128) (local $ex2 v128) (local $ey0 v128) (local $ey1 v128)
  (local $ey2 v128) (local $ez0 v128) (local $ez1 v128) (local $ez2 v128) (local $px v128) (local $py v128)
  (local $pz v128) (local $a v128) (local $b v128) (local $vx v128) (local $vy v128) (local $vz v128) (local $xx v128)
  (local $xy v128) (local $xz v128) (local $zx v128) (local $zy v128) (local $zz v128) (local $m v128)
  (local $up v128) (local $sz v128) (local $ax v128)
  (local.set $w (global.get $SROOM5))
  (local.set $ex0 (v128.load64_splat offset=0 (local.get $e)))
  (local.set $ex1 (v128.load64_splat offset=8 (local.get $e)))
  (local.set $ex2 (v128.load64_splat offset=16 (local.get $e)))
  (local.set $ey0 (v128.load64_splat offset=32 (local.get $e)))
  (local.set $ey1 (v128.load64_splat offset=40 (local.get $e)))
  (local.set $ey2 (v128.load64_splat offset=48 (local.get $e)))
  (local.set $ez0 (v128.load64_splat offset=64 (local.get $e)))
  (local.set $ez1 (v128.load64_splat offset=72 (local.get $e)))
  (local.set $ez2 (v128.load64_splat offset=80 (local.get $e)))
  (local.set $px
    (f64x2.add (f64x2.add (f64x2.mul (local.get $ex0) (local.get $dx)) (f64x2.mul (local.get $ex1) (local.get $dy)))
      (f64x2.mul (local.get $ex2) (local.get $dz))))
  (local.set $py
    (f64x2.add (f64x2.add (f64x2.mul (local.get $ey0) (local.get $dx)) (f64x2.mul (local.get $ey1) (local.get $dy)))
      (f64x2.mul (local.get $ey2) (local.get $dz))))
  (local.set $pz
    (f64x2.add (f64x2.add (f64x2.mul (local.get $ez0) (local.get $dx)) (f64x2.mul (local.get $ez1) (local.get $dy)))
      (f64x2.mul (local.get $ez2) (local.get $dz))))
  (local.set $a (v128.load offset=0 (local.get $e0)))
  (local.set $b (v128.load offset=0 (local.get $e1)))
  (local.set $vx (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b)))
  (local.set $vy (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b)))
  (local.set $vz (v128.load64_lane offset=16 1 (local.get $e1) (v128.load64_zero offset=16 (local.get $e0))))
  (local.set $xx
    (f64x2.add (f64x2.add (f64x2.mul (local.get $ex0) (local.get $vx)) (f64x2.mul (local.get $ex1) (local.get $vy)))
      (f64x2.mul (local.get $ex2) (local.get $vz))))
  (local.set $xy
    (f64x2.add (f64x2.add (f64x2.mul (local.get $ey0) (local.get $vx)) (f64x2.mul (local.get $ey1) (local.get $vy)))
      (f64x2.mul (local.get $ey2) (local.get $vz))))
  (local.set $xz
    (f64x2.add (f64x2.add (f64x2.mul (local.get $ez0) (local.get $vx)) (f64x2.mul (local.get $ez1) (local.get $vy)))
      (f64x2.mul (local.get $ez2) (local.get $vz))))
  (local.set $a (v128.load offset=64 (local.get $e0)))
  (local.set $b (v128.load offset=64 (local.get $e1)))
  (local.set $vx (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b)))
  (local.set $vy (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b)))
  (local.set $vz (v128.load64_lane offset=80 1 (local.get $e1) (v128.load64_zero offset=80 (local.get $e0))))
  (local.set $zx
    (f64x2.add (f64x2.add (f64x2.mul (local.get $ex0) (local.get $vx)) (f64x2.mul (local.get $ex1) (local.get $vy)))
      (f64x2.mul (local.get $ex2) (local.get $vz))))
  (local.set $zy
    (f64x2.add (f64x2.add (f64x2.mul (local.get $ey0) (local.get $vx)) (f64x2.mul (local.get $ey1) (local.get $vy)))
      (f64x2.mul (local.get $ey2) (local.get $vz))))
  (local.set $zz
    (f64x2.add (f64x2.add (f64x2.mul (local.get $ez0) (local.get $vx)) (f64x2.mul (local.get $ez1) (local.get $vy)))
      (f64x2.mul (local.get $ez2) (local.get $vz))))
  (local.set $m (v128.const f64x2 1.0 1.0))
  (if (local.get $lone)
    (then
      ;; the partner that is none: 100 bohr away on x, on the gatherer's own axes, with no charge
      (local.set $px (f64x2.replace_lane 1 (local.get $px) (f64.const 100.0)))
      (local.set $py (f64x2.replace_lane 1 (local.get $py) (f64.const 0.0)))
      (local.set $pz (f64x2.replace_lane 1 (local.get $pz) (f64.const 0.0)))
      (local.set $xx (f64x2.replace_lane 1 (local.get $xx) (f64.const 1.0)))
      (local.set $xy (f64x2.replace_lane 1 (local.get $xy) (f64.const 0.0)))
      (local.set $xz (f64x2.replace_lane 1 (local.get $xz) (f64.const 0.0)))
      (local.set $zx (f64x2.replace_lane 1 (local.get $zx) (f64.const 0.0)))
      (local.set $zy (f64x2.replace_lane 1 (local.get $zy) (f64.const 0.0)))
      (local.set $zz (f64x2.replace_lane 1 (local.get $zz) (f64.const 1.0)))
      (local.set $m (f64x2.replace_lane 1 (local.get $m) (f64.const 0.0)))))
  (v128.store offset=336 (local.get $r) (local.get $m))
  (v128.store offset=0 (local.get $r) (local.get $px))
  (v128.store offset=16 (local.get $r) (local.get $py))
  (v128.store offset=32 (local.get $r) (local.get $pz))
  (v128.store offset=48 (local.get $r) (local.get $xx))
  (v128.store offset=64 (local.get $r) (local.get $xy))
  (v128.store offset=80 (local.get $r) (local.get $xz))
  (v128.store offset=144 (local.get $r) (local.get $zx))
  (v128.store offset=160 (local.get $r) (local.get $zy))
  (v128.store offset=176 (local.get $r) (local.get $zz))
  (v128.store offset=96 (local.get $r)
    (f64x2.sub (f64x2.mul (local.get $zy) (local.get $xz)) (f64x2.mul (local.get $zz) (local.get $xy))))
  (v128.store offset=112 (local.get $r)
    (f64x2.sub (f64x2.mul (local.get $zz) (local.get $xx)) (f64x2.mul (local.get $zx) (local.get $xz))))
  (v128.store offset=128 (local.get $r)
    (f64x2.sub (f64x2.mul (local.get $zx) (local.get $xy)) (f64x2.mul (local.get $zy) (local.get $xx))))
  ;; j's charges: the seat, H1 and H2
  (local.set $up (v128.load offset=16 (local.get $w)))
  (local.set $sz (v128.load offset=32 (local.get $w)))
  (local.set $ax (v128.load offset=0 (local.get $w)))
  (local.set $a (f64x2.add (local.get $px) (f64x2.mul (local.get $up) (local.get $zx))))
  (local.set $b (f64x2.mul (local.get $ax) (local.get $xx)))
  (v128.store offset=192 (local.get $r) (f64x2.add (local.get $px) (f64x2.mul (local.get $sz) (local.get $zx))))
  (v128.store offset=240 (local.get $r) (f64x2.add (local.get $a) (local.get $b)))
  (v128.store offset=288 (local.get $r) (f64x2.sub (local.get $a) (local.get $b)))
  (local.set $a (f64x2.add (local.get $py) (f64x2.mul (local.get $up) (local.get $zy))))
  (local.set $b (f64x2.mul (local.get $ax) (local.get $xy)))
  (v128.store offset=208 (local.get $r) (f64x2.add (local.get $py) (f64x2.mul (local.get $sz) (local.get $zy))))
  (v128.store offset=256 (local.get $r) (f64x2.add (local.get $a) (local.get $b)))
  (v128.store offset=304 (local.get $r) (f64x2.sub (local.get $a) (local.get $b)))
  (local.set $a (f64x2.add (local.get $pz) (f64x2.mul (local.get $up) (local.get $zz))))
  (local.set $b (f64x2.mul (local.get $ax) (local.get $xz)))
  (v128.store offset=224 (local.get $r) (f64x2.add (local.get $pz) (f64x2.mul (local.get $sz) (local.get $zz))))
  (v128.store offset=272 (local.get $r) (f64x2.add (local.get $a) (local.get $b)))
  (v128.store offset=320 (local.get $r) (f64x2.sub (local.get $a) (local.get $b))))

;; ---------------------------------------------------------------------------------------------
;; the field, there and back (FINE.md B4)

;; $s_field(r, near): THE FIELD of two partners: the plain numbers, the field's slopes at the seat and the four
;; sources, 26 of the 68 numbers (FINE.md B4; referee `third::field`).
;;   r: their record. near: 1 where the small cloud is looked for, which no pair past 10 bohr meets.
;; Writes: the record's charges' words, the sources' words and the numbers, hartree a bohr.
;; Must not break: the three charges in the order seat, H1, H2, and each at the gatherer's seat, H1, H2.
(func $s_field (param $r i32) (param $near i32)
  (local $w i32) (local $ax v128) (local $nax v128) (local $up v128) (local $sz v128) (local $q0 v128)
  (local $q1 v128) (local $dy v128) (local $yy v128) (local $t v128) (local $d0 v128) (local $d1 v128)
  (local $d2 v128) (local $e0 v128) (local $e1 v128) (local $zz v128) (local $r2 v128) (local $g v128) (local $h v128)
  (local $g0 v128) (local $h0 v128) (local $b1 v128) (local $b2 v128) (local $b3 v128) (local $low v128)
  (local $u v128) (local $x0 v128) (local $y0 v128) (local $z0 v128) (local $qx v128) (local $qy v128)
  (local $qz v128) (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128) (local $s4 v128)
  (local $x1 v128) (local $y1 v128) (local $z1 v128) (local $x2 v128) (local $y2 v128) (local $z2 v128)
  (local $dx v128) (local $dz v128) (local $zx v128) (local $zy v128) (local $xx v128) (local $xy v128)
  (local $xz v128) (local $yx v128) (local $yz v128) (local $a v128) (local $b v128) (local $c v128) (local $aa v128)
  (local $q v128) (local $i5 v128) (local $i7 v128) (local $i9 v128) (local $a0 v128) (local $c0 v128)
  (local $c1 v128) (local $e2 v128) (local $a3 v128) (local $c3 v128) (local $e3 v128)
  (local.set $w (global.get $SROOM5))
  (local.set $ax (v128.load offset=0 (local.get $w)))
  (local.set $nax (v128.load offset=80 (local.get $w)))
  (local.set $up (v128.load offset=16 (local.get $w)))
  (local.set $sz (v128.load offset=32 (local.get $w)))
  (local.set $q0 (f64x2.mul (v128.load offset=128 (local.get $w)) (v128.load offset=336 (local.get $r))))
  (local.set $q1 (f64x2.mul (v128.load offset=144 (local.get $w)) (v128.load offset=336 (local.get $r))))
  ;; charge 0: the way to it from the seat, from H1 and from H2, whose y is the same
  (local.set $dy (f64x2.neg (v128.load offset=208 (local.get $r))))
  (local.set $yy (f64x2.mul (local.get $dy) (local.get $dy)))
  (local.set $t (v128.load offset=192 (local.get $r)))
  (local.set $d0 (f64x2.neg (local.get $t)))
  (local.set $d1 (f64x2.sub (local.get $ax) (local.get $t)))
  (local.set $d2 (f64x2.sub (local.get $nax) (local.get $t)))
  (local.set $t (v128.load offset=224 (local.get $r)))
  (local.set $e0 (f64x2.sub (local.get $sz) (local.get $t)))
  (local.set $e1 (f64x2.sub (local.get $up) (local.get $t)))
  (local.set $zz (f64x2.add (local.get $yy) (f64x2.mul (local.get $e1) (local.get $e1))))
  (local.set $r2
    (f64x2.add (f64x2.mul (local.get $d0) (local.get $d0))
      (f64x2.add (local.get $yy) (f64x2.mul (local.get $e0) (local.get $e0)))))
  (local.set $g (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r2)))
  (local.set $h (f64x2.sqrt (local.get $g)))
  (local.set $g0 (local.get $g))
  (local.set $h0 (f64x2.mul (local.get $h) (v128.load offset=336 (local.get $r))))
  (local.set $b1 (f64x2.mul (local.get $g) (local.get $h)))
  (local.set $b2 (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $b1)) (local.get $g)))
  (local.set $b3 (f64x2.mul (f64x2.mul (v128.const f64x2 5.0 5.0) (local.get $b2)) (local.get $g)))
  (if (local.get $near)
    (then
      (local.set $low (f64x2.lt (local.get $r2) (v128.load offset=160 (local.get $w))))
      (if (v128.any_true (local.get $low))
        (then
          (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=176 (local.get $w))))
          (local.set $b1
            (v128.bitselect
              (f64x2.mul (v128.load offset=192 (local.get $w))
                (f64x2.sub (v128.const f64x2 4.375 4.375)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (v128.const f64x2 5.25 5.25)
                      (f64x2.mul (local.get $u) (v128.const f64x2 1.875 1.875))))))
              (local.get $b1)
              (local.get $low)))
          (local.set $b2
            (v128.bitselect
              (f64x2.mul (v128.load offset=208 (local.get $w))
                (f64x2.sub (v128.const f64x2 10.5 10.5) (f64x2.mul (local.get $u) (v128.const f64x2 7.5 7.5))))
              (local.get $b2)
              (local.get $low)))
          (local.set $b3 (v128.bitselect (v128.load offset=224 (local.get $w)) (local.get $b3) (local.get $low)))))))
  (local.set $b1 (f64x2.mul (local.get $q0) (local.get $b1)))
  (local.set $b2 (f64x2.mul (local.get $q0) (local.get $b2)))
  (v128.store offset=352 (local.get $r) (local.get $b1))
  (v128.store offset=496 (local.get $r) (local.get $b2))
  (local.set $x0 (f64x2.mul (local.get $b1) (local.get $d0)))
  (local.set $y0 (f64x2.mul (local.get $b1) (local.get $dy)))
  (local.set $z0 (f64x2.mul (local.get $b1) (local.get $e0)))
  (v128.store offset=640 (local.get $r) (f64x2.mul (local.get $q0) (local.get $b3)))
  (local.set $qx (f64x2.mul (local.get $b2) (local.get $d0)))
  (local.set $qy (f64x2.mul (local.get $b2) (local.get $dy)))
  (local.set $qz (f64x2.mul (local.get $b2) (local.get $e0)))
  (local.set $s0 (f64x2.sub (f64x2.mul (local.get $qz) (local.get $e0)) (local.get $b1)))
  (local.set $s1 (f64x2.sub (f64x2.mul (local.get $qx) (local.get $d0)) (local.get $b1)))
  (local.set $s2 (f64x2.mul (local.get $qx) (local.get $e0)))
  (local.set $s3 (f64x2.mul (local.get $qy) (local.get $e0)))
  (local.set $s4 (f64x2.mul (local.get $qx) (local.get $dy)))
  (local.set $r2 (f64x2.add (f64x2.mul (local.get $d1) (local.get $d1)) (local.get $zz)))
  (local.set $g (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r2)))
  (local.set $h (f64x2.sqrt (local.get $g)))
  (local.set $b1 (f64x2.mul (local.get $g) (local.get $h)))
  (local.set $b2 (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $b1)) (local.get $g)))
  (if (local.get $near)
    (then
      (local.set $low (f64x2.lt (local.get $r2) (v128.load offset=160 (local.get $w))))
      (if (v128.any_true (local.get $low))
        (then
          (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=176 (local.get $w))))
          (local.set $b1
            (v128.bitselect
              (f64x2.mul (v128.load offset=192 (local.get $w))
                (f64x2.sub (v128.const f64x2 4.375 4.375)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (v128.const f64x2 5.25 5.25)
                      (f64x2.mul (local.get $u) (v128.const f64x2 1.875 1.875))))))
              (local.get $b1)
              (local.get $low)))
          (local.set $b2
            (v128.bitselect
              (f64x2.mul (v128.load offset=208 (local.get $w))
                (f64x2.sub (v128.const f64x2 10.5 10.5) (f64x2.mul (local.get $u) (v128.const f64x2 7.5 7.5))))
              (local.get $b2)
              (local.get $low)))))))
  (local.set $b1 (f64x2.mul (local.get $q0) (local.get $b1)))
  (local.set $b2 (f64x2.mul (local.get $q0) (local.get $b2)))
  (v128.store offset=400 (local.get $r) (local.get $b1))
  (v128.store offset=544 (local.get $r) (local.get $b2))
  (local.set $x1 (f64x2.mul (local.get $b1) (local.get $d1)))
  (local.set $y1 (f64x2.mul (local.get $b1) (local.get $dy)))
  (local.set $z1 (f64x2.mul (local.get $b1) (local.get $e1)))
  (local.set $r2 (f64x2.add (f64x2.mul (local.get $d2) (local.get $d2)) (local.get $zz)))
  (local.set $g (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r2)))
  (local.set $h (f64x2.sqrt (local.get $g)))
  (local.set $b1 (f64x2.mul (local.get $g) (local.get $h)))
  (local.set $b2 (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $b1)) (local.get $g)))
  (if (local.get $near)
    (then
      (local.set $low (f64x2.lt (local.get $r2) (v128.load offset=160 (local.get $w))))
      (if (v128.any_true (local.get $low))
        (then
          (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=176 (local.get $w))))
          (local.set $b1
            (v128.bitselect
              (f64x2.mul (v128.load offset=192 (local.get $w))
                (f64x2.sub (v128.const f64x2 4.375 4.375)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (v128.const f64x2 5.25 5.25)
                      (f64x2.mul (local.get $u) (v128.const f64x2 1.875 1.875))))))
              (local.get $b1)
              (local.get $low)))
          (local.set $b2
            (v128.bitselect
              (f64x2.mul (v128.load offset=208 (local.get $w))
                (f64x2.sub (v128.const f64x2 10.5 10.5) (f64x2.mul (local.get $u) (v128.const f64x2 7.5 7.5))))
              (local.get $b2)
              (local.get $low)))))))
  (local.set $b1 (f64x2.mul (local.get $q0) (local.get $b1)))
  (local.set $b2 (f64x2.mul (local.get $q0) (local.get $b2)))
  (v128.store offset=448 (local.get $r) (local.get $b1))
  (v128.store offset=592 (local.get $r) (local.get $b2))
  (local.set $x2 (f64x2.mul (local.get $b1) (local.get $d2)))
  (local.set $y2 (f64x2.mul (local.get $b1) (local.get $dy)))
  (local.set $z2 (f64x2.mul (local.get $b1) (local.get $e1)))
  ;; charge 1: the way to it from the seat, from H1 and from H2, whose y is the same
  (local.set $dy (f64x2.neg (v128.load offset=256 (local.get $r))))
  (local.set $yy (f64x2.mul (local.get $dy) (local.get $dy)))
  (local.set $t (v128.load offset=240 (local.get $r)))
  (local.set $d0 (f64x2.neg (local.get $t)))
  (local.set $d1 (f64x2.sub (local.get $ax) (local.get $t)))
  (local.set $d2 (f64x2.sub (local.get $nax) (local.get $t)))
  (local.set $t (v128.load offset=272 (local.get $r)))
  (local.set $e0 (f64x2.sub (local.get $sz) (local.get $t)))
  (local.set $e1 (f64x2.sub (local.get $up) (local.get $t)))
  (local.set $zz (f64x2.add (local.get $yy) (f64x2.mul (local.get $e1) (local.get $e1))))
  (local.set $r2
    (f64x2.add (f64x2.mul (local.get $d0) (local.get $d0))
      (f64x2.add (local.get $yy) (f64x2.mul (local.get $e0) (local.get $e0)))))
  (local.set $g (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r2)))
  (local.set $h (f64x2.sqrt (local.get $g)))
  (local.set $b1 (f64x2.mul (local.get $g) (local.get $h)))
  (local.set $b2 (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $b1)) (local.get $g)))
  (local.set $b3 (f64x2.mul (f64x2.mul (v128.const f64x2 5.0 5.0) (local.get $b2)) (local.get $g)))
  (if (local.get $near)
    (then
      (local.set $low (f64x2.lt (local.get $r2) (v128.load offset=160 (local.get $w))))
      (if (v128.any_true (local.get $low))
        (then
          (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=176 (local.get $w))))
          (local.set $b1
            (v128.bitselect
              (f64x2.mul (v128.load offset=192 (local.get $w))
                (f64x2.sub (v128.const f64x2 4.375 4.375)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (v128.const f64x2 5.25 5.25)
                      (f64x2.mul (local.get $u) (v128.const f64x2 1.875 1.875))))))
              (local.get $b1)
              (local.get $low)))
          (local.set $b2
            (v128.bitselect
              (f64x2.mul (v128.load offset=208 (local.get $w))
                (f64x2.sub (v128.const f64x2 10.5 10.5) (f64x2.mul (local.get $u) (v128.const f64x2 7.5 7.5))))
              (local.get $b2)
              (local.get $low)))
          (local.set $b3 (v128.bitselect (v128.load offset=224 (local.get $w)) (local.get $b3) (local.get $low)))))))
  (local.set $b1 (f64x2.mul (local.get $q1) (local.get $b1)))
  (local.set $b2 (f64x2.mul (local.get $q1) (local.get $b2)))
  (v128.store offset=368 (local.get $r) (local.get $b1))
  (v128.store offset=512 (local.get $r) (local.get $b2))
  (local.set $x0 (f64x2.add (local.get $x0) (f64x2.mul (local.get $b1) (local.get $d0))))
  (local.set $y0 (f64x2.add (local.get $y0) (f64x2.mul (local.get $b1) (local.get $dy))))
  (local.set $z0 (f64x2.add (local.get $z0) (f64x2.mul (local.get $b1) (local.get $e0))))
  (v128.store offset=656 (local.get $r) (f64x2.mul (local.get $q1) (local.get $b3)))
  (local.set $qx (f64x2.mul (local.get $b2) (local.get $d0)))
  (local.set $qy (f64x2.mul (local.get $b2) (local.get $dy)))
  (local.set $qz (f64x2.mul (local.get $b2) (local.get $e0)))
  (local.set $s0 (f64x2.add (local.get $s0) (f64x2.sub (f64x2.mul (local.get $qz) (local.get $e0)) (local.get $b1))))
  (local.set $s1 (f64x2.add (local.get $s1) (f64x2.sub (f64x2.mul (local.get $qx) (local.get $d0)) (local.get $b1))))
  (local.set $s2 (f64x2.add (local.get $s2) (f64x2.mul (local.get $qx) (local.get $e0))))
  (local.set $s3 (f64x2.add (local.get $s3) (f64x2.mul (local.get $qy) (local.get $e0))))
  (local.set $s4 (f64x2.add (local.get $s4) (f64x2.mul (local.get $qx) (local.get $dy))))
  (local.set $r2 (f64x2.add (f64x2.mul (local.get $d1) (local.get $d1)) (local.get $zz)))
  (local.set $g (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r2)))
  (local.set $h (f64x2.sqrt (local.get $g)))
  (local.set $b1 (f64x2.mul (local.get $g) (local.get $h)))
  (local.set $b2 (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $b1)) (local.get $g)))
  (if (local.get $near)
    (then
      (local.set $low (f64x2.lt (local.get $r2) (v128.load offset=160 (local.get $w))))
      (if (v128.any_true (local.get $low))
        (then
          (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=176 (local.get $w))))
          (local.set $b1
            (v128.bitselect
              (f64x2.mul (v128.load offset=192 (local.get $w))
                (f64x2.sub (v128.const f64x2 4.375 4.375)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (v128.const f64x2 5.25 5.25)
                      (f64x2.mul (local.get $u) (v128.const f64x2 1.875 1.875))))))
              (local.get $b1)
              (local.get $low)))
          (local.set $b2
            (v128.bitselect
              (f64x2.mul (v128.load offset=208 (local.get $w))
                (f64x2.sub (v128.const f64x2 10.5 10.5) (f64x2.mul (local.get $u) (v128.const f64x2 7.5 7.5))))
              (local.get $b2)
              (local.get $low)))))))
  (local.set $b1 (f64x2.mul (local.get $q1) (local.get $b1)))
  (local.set $b2 (f64x2.mul (local.get $q1) (local.get $b2)))
  (v128.store offset=416 (local.get $r) (local.get $b1))
  (v128.store offset=560 (local.get $r) (local.get $b2))
  (local.set $x1 (f64x2.add (local.get $x1) (f64x2.mul (local.get $b1) (local.get $d1))))
  (local.set $y1 (f64x2.add (local.get $y1) (f64x2.mul (local.get $b1) (local.get $dy))))
  (local.set $z1 (f64x2.add (local.get $z1) (f64x2.mul (local.get $b1) (local.get $e1))))
  (local.set $r2 (f64x2.add (f64x2.mul (local.get $d2) (local.get $d2)) (local.get $zz)))
  (local.set $g (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r2)))
  (local.set $h (f64x2.sqrt (local.get $g)))
  (local.set $b1 (f64x2.mul (local.get $g) (local.get $h)))
  (local.set $b2 (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $b1)) (local.get $g)))
  (if (local.get $near)
    (then
      (local.set $low (f64x2.lt (local.get $r2) (v128.load offset=160 (local.get $w))))
      (if (v128.any_true (local.get $low))
        (then
          (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=176 (local.get $w))))
          (local.set $b1
            (v128.bitselect
              (f64x2.mul (v128.load offset=192 (local.get $w))
                (f64x2.sub (v128.const f64x2 4.375 4.375)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (v128.const f64x2 5.25 5.25)
                      (f64x2.mul (local.get $u) (v128.const f64x2 1.875 1.875))))))
              (local.get $b1)
              (local.get $low)))
          (local.set $b2
            (v128.bitselect
              (f64x2.mul (v128.load offset=208 (local.get $w))
                (f64x2.sub (v128.const f64x2 10.5 10.5) (f64x2.mul (local.get $u) (v128.const f64x2 7.5 7.5))))
              (local.get $b2)
              (local.get $low)))))))
  (local.set $b1 (f64x2.mul (local.get $q1) (local.get $b1)))
  (local.set $b2 (f64x2.mul (local.get $q1) (local.get $b2)))
  (v128.store offset=464 (local.get $r) (local.get $b1))
  (v128.store offset=608 (local.get $r) (local.get $b2))
  (local.set $x2 (f64x2.add (local.get $x2) (f64x2.mul (local.get $b1) (local.get $d2))))
  (local.set $y2 (f64x2.add (local.get $y2) (f64x2.mul (local.get $b1) (local.get $dy))))
  (local.set $z2 (f64x2.add (local.get $z2) (f64x2.mul (local.get $b1) (local.get $e1))))
  ;; charge 2: the way to it from the seat, from H1 and from H2, whose y is the same
  (local.set $dy (f64x2.neg (v128.load offset=304 (local.get $r))))
  (local.set $yy (f64x2.mul (local.get $dy) (local.get $dy)))
  (local.set $t (v128.load offset=288 (local.get $r)))
  (local.set $d0 (f64x2.neg (local.get $t)))
  (local.set $d1 (f64x2.sub (local.get $ax) (local.get $t)))
  (local.set $d2 (f64x2.sub (local.get $nax) (local.get $t)))
  (local.set $t (v128.load offset=320 (local.get $r)))
  (local.set $e0 (f64x2.sub (local.get $sz) (local.get $t)))
  (local.set $e1 (f64x2.sub (local.get $up) (local.get $t)))
  (local.set $zz (f64x2.add (local.get $yy) (f64x2.mul (local.get $e1) (local.get $e1))))
  (local.set $r2
    (f64x2.add (f64x2.mul (local.get $d0) (local.get $d0))
      (f64x2.add (local.get $yy) (f64x2.mul (local.get $e0) (local.get $e0)))))
  (local.set $g (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r2)))
  (local.set $h (f64x2.sqrt (local.get $g)))
  (local.set $b1 (f64x2.mul (local.get $g) (local.get $h)))
  (local.set $b2 (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $b1)) (local.get $g)))
  (local.set $b3 (f64x2.mul (f64x2.mul (v128.const f64x2 5.0 5.0) (local.get $b2)) (local.get $g)))
  (if (local.get $near)
    (then
      (local.set $low (f64x2.lt (local.get $r2) (v128.load offset=160 (local.get $w))))
      (if (v128.any_true (local.get $low))
        (then
          (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=176 (local.get $w))))
          (local.set $b1
            (v128.bitselect
              (f64x2.mul (v128.load offset=192 (local.get $w))
                (f64x2.sub (v128.const f64x2 4.375 4.375)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (v128.const f64x2 5.25 5.25)
                      (f64x2.mul (local.get $u) (v128.const f64x2 1.875 1.875))))))
              (local.get $b1)
              (local.get $low)))
          (local.set $b2
            (v128.bitselect
              (f64x2.mul (v128.load offset=208 (local.get $w))
                (f64x2.sub (v128.const f64x2 10.5 10.5) (f64x2.mul (local.get $u) (v128.const f64x2 7.5 7.5))))
              (local.get $b2)
              (local.get $low)))
          (local.set $b3 (v128.bitselect (v128.load offset=224 (local.get $w)) (local.get $b3) (local.get $low)))))))
  (local.set $b1 (f64x2.mul (local.get $q1) (local.get $b1)))
  (local.set $b2 (f64x2.mul (local.get $q1) (local.get $b2)))
  (v128.store offset=384 (local.get $r) (local.get $b1))
  (v128.store offset=528 (local.get $r) (local.get $b2))
  (local.set $x0 (f64x2.add (local.get $x0) (f64x2.mul (local.get $b1) (local.get $d0))))
  (local.set $y0 (f64x2.add (local.get $y0) (f64x2.mul (local.get $b1) (local.get $dy))))
  (local.set $z0 (f64x2.add (local.get $z0) (f64x2.mul (local.get $b1) (local.get $e0))))
  (v128.store offset=672 (local.get $r) (f64x2.mul (local.get $q1) (local.get $b3)))
  (local.set $qx (f64x2.mul (local.get $b2) (local.get $d0)))
  (local.set $qy (f64x2.mul (local.get $b2) (local.get $dy)))
  (local.set $qz (f64x2.mul (local.get $b2) (local.get $e0)))
  (local.set $s0 (f64x2.add (local.get $s0) (f64x2.sub (f64x2.mul (local.get $qz) (local.get $e0)) (local.get $b1))))
  (local.set $s1 (f64x2.add (local.get $s1) (f64x2.sub (f64x2.mul (local.get $qx) (local.get $d0)) (local.get $b1))))
  (local.set $s2 (f64x2.add (local.get $s2) (f64x2.mul (local.get $qx) (local.get $e0))))
  (local.set $s3 (f64x2.add (local.get $s3) (f64x2.mul (local.get $qy) (local.get $e0))))
  (local.set $s4 (f64x2.add (local.get $s4) (f64x2.mul (local.get $qx) (local.get $dy))))
  (local.set $r2 (f64x2.add (f64x2.mul (local.get $d1) (local.get $d1)) (local.get $zz)))
  (local.set $g (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r2)))
  (local.set $h (f64x2.sqrt (local.get $g)))
  (local.set $b1 (f64x2.mul (local.get $g) (local.get $h)))
  (local.set $b2 (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $b1)) (local.get $g)))
  (if (local.get $near)
    (then
      (local.set $low (f64x2.lt (local.get $r2) (v128.load offset=160 (local.get $w))))
      (if (v128.any_true (local.get $low))
        (then
          (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=176 (local.get $w))))
          (local.set $b1
            (v128.bitselect
              (f64x2.mul (v128.load offset=192 (local.get $w))
                (f64x2.sub (v128.const f64x2 4.375 4.375)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (v128.const f64x2 5.25 5.25)
                      (f64x2.mul (local.get $u) (v128.const f64x2 1.875 1.875))))))
              (local.get $b1)
              (local.get $low)))
          (local.set $b2
            (v128.bitselect
              (f64x2.mul (v128.load offset=208 (local.get $w))
                (f64x2.sub (v128.const f64x2 10.5 10.5) (f64x2.mul (local.get $u) (v128.const f64x2 7.5 7.5))))
              (local.get $b2)
              (local.get $low)))))))
  (local.set $b1 (f64x2.mul (local.get $q1) (local.get $b1)))
  (local.set $b2 (f64x2.mul (local.get $q1) (local.get $b2)))
  (v128.store offset=432 (local.get $r) (local.get $b1))
  (v128.store offset=576 (local.get $r) (local.get $b2))
  (local.set $x1 (f64x2.add (local.get $x1) (f64x2.mul (local.get $b1) (local.get $d1))))
  (local.set $y1 (f64x2.add (local.get $y1) (f64x2.mul (local.get $b1) (local.get $dy))))
  (local.set $z1 (f64x2.add (local.get $z1) (f64x2.mul (local.get $b1) (local.get $e1))))
  (local.set $r2 (f64x2.add (f64x2.mul (local.get $d2) (local.get $d2)) (local.get $zz)))
  (local.set $g (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $r2)))
  (local.set $h (f64x2.sqrt (local.get $g)))
  (local.set $b1 (f64x2.mul (local.get $g) (local.get $h)))
  (local.set $b2 (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $b1)) (local.get $g)))
  (if (local.get $near)
    (then
      (local.set $low (f64x2.lt (local.get $r2) (v128.load offset=160 (local.get $w))))
      (if (v128.any_true (local.get $low))
        (then
          (local.set $u (f64x2.mul (local.get $r2) (v128.load offset=176 (local.get $w))))
          (local.set $b1
            (v128.bitselect
              (f64x2.mul (v128.load offset=192 (local.get $w))
                (f64x2.sub (v128.const f64x2 4.375 4.375)
                  (f64x2.mul (local.get $u)
                    (f64x2.sub (v128.const f64x2 5.25 5.25)
                      (f64x2.mul (local.get $u) (v128.const f64x2 1.875 1.875))))))
              (local.get $b1)
              (local.get $low)))
          (local.set $b2
            (v128.bitselect
              (f64x2.mul (v128.load offset=208 (local.get $w))
                (f64x2.sub (v128.const f64x2 10.5 10.5) (f64x2.mul (local.get $u) (v128.const f64x2 7.5 7.5))))
              (local.get $b2)
              (local.get $low)))))))
  (local.set $b1 (f64x2.mul (local.get $q1) (local.get $b1)))
  (local.set $b2 (f64x2.mul (local.get $q1) (local.get $b2)))
  (v128.store offset=480 (local.get $r) (local.get $b1))
  (v128.store offset=624 (local.get $r) (local.get $b2))
  (local.set $x2 (f64x2.add (local.get $x2) (f64x2.mul (local.get $b1) (local.get $d2))))
  (local.set $y2 (f64x2.add (local.get $y2) (f64x2.mul (local.get $b1) (local.get $dy))))
  (local.set $z2 (f64x2.add (local.get $z2) (f64x2.mul (local.get $b1) (local.get $e1))))
  ;; the nine plain numbers and the five slopes
  (v128.store offset=2080 (local.get $r) (local.get $z0))
  (v128.store offset=2096 (local.get $r)
    (f64x2.sub (f64x2.add (local.get $z1) (local.get $z2)) (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $z0))))
  (v128.store offset=2112 (local.get $r) (f64x2.sub (local.get $x1) (local.get $x2)))
  (v128.store offset=2416 (local.get $r) (local.get $x0))
  (v128.store offset=2432 (local.get $r)
    (f64x2.sub (f64x2.add (local.get $x1) (local.get $x2)) (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $x0))))
  (v128.store offset=2448 (local.get $r) (f64x2.sub (local.get $z1) (local.get $z2)))
  (v128.store offset=2672 (local.get $r) (local.get $y0))
  (v128.store offset=2688 (local.get $r)
    (f64x2.sub (f64x2.add (local.get $y1) (local.get $y2)) (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $y0))))
  (v128.store offset=2832 (local.get $r) (f64x2.sub (local.get $y1) (local.get $y2)))
  (v128.store offset=2128 (local.get $r) (local.get $s0))
  (v128.store offset=2144 (local.get $r) (local.get $s1))
  (v128.store offset=2464 (local.get $r) (local.get $s2))
  (v128.store offset=2704 (local.get $r) (local.get $s3))
  (v128.store offset=2848 (local.get $r) (local.get $s4))
  ;; the four sources: d on j's z, x and y, and their slopes
  (local.set $dx (f64x2.neg (v128.load offset=192 (local.get $r))))
  (local.set $dy (f64x2.neg (v128.load offset=208 (local.get $r))))
  (local.set $dz (f64x2.sub (local.get $sz) (v128.load offset=224 (local.get $r))))
  (v128.store offset=688 (local.get $r) (local.get $dx))
  (v128.store offset=704 (local.get $r) (local.get $dy))
  (v128.store offset=720 (local.get $r) (local.get $dz))
  (local.set $zx (v128.load offset=144 (local.get $r)))
  (local.set $zy (v128.load offset=160 (local.get $r)))
  (local.set $zz (v128.load offset=176 (local.get $r)))
  (local.set $xx (v128.load offset=48 (local.get $r)))
  (local.set $xy (v128.load offset=64 (local.get $r)))
  (local.set $xz (v128.load offset=80 (local.get $r)))
  (local.set $yx (v128.load offset=96 (local.get $r)))
  (local.set $yy (v128.load offset=112 (local.get $r)))
  (local.set $yz (v128.load offset=128 (local.get $r)))
  (local.set $a
    (f64x2.add (f64x2.add (f64x2.mul (local.get $dx) (local.get $zx)) (f64x2.mul (local.get $dy) (local.get $zy)))
      (f64x2.mul (local.get $dz) (local.get $zz))))
  (local.set $b
    (f64x2.add (f64x2.add (f64x2.mul (local.get $dx) (local.get $xx)) (f64x2.mul (local.get $dy) (local.get $xy)))
      (f64x2.mul (local.get $dz) (local.get $xz))))
  (local.set $c
    (f64x2.add (f64x2.add (f64x2.mul (local.get $dx) (local.get $yx)) (f64x2.mul (local.get $dy) (local.get $yy)))
      (f64x2.mul (local.get $dz) (local.get $yz))))
  (local.set $aa (f64x2.mul (local.get $a) (local.get $a)))
  (local.set $q (f64x2.sub (f64x2.mul (local.get $b) (local.get $b)) (f64x2.mul (local.get $c) (local.get $c))))
  (local.set $i5 (f64x2.mul (f64x2.mul (local.get $g0) (local.get $h0)) (local.get $g0)))
  (local.set $i7 (f64x2.mul (local.get $i5) (local.get $g0)))
  (local.set $i9 (f64x2.mul (local.get $i7) (local.get $g0)))
  (v128.store offset=736 (local.get $r) (local.get $i5))
  (v128.store offset=752 (local.get $r) (local.get $i7))
  (v128.store offset=768 (local.get $r) (local.get $i9))
  (v128.store offset=784 (local.get $r) (f64x2.mul (local.get $i9) (local.get $g0)))
  (v128.store offset=800 (local.get $r) (local.get $a))
  (v128.store offset=816 (local.get $r) (local.get $b))
  (v128.store offset=832 (local.get $r) (local.get $c))
  (v128.store offset=848 (local.get $r) (local.get $q))
  (local.set $a0 (f64x2.mul (f64x2.mul (v128.const f64x2 6.0 6.0) (local.get $a)) (local.get $i5)))
  (local.set $c0
    (f64x2.sub (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $i5))
      (f64x2.mul (f64x2.mul (v128.const f64x2 15.0 15.0) (local.get $aa)) (local.get $i7))))
  (local.set $b1 (f64x2.mul (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $b)) (local.get $i5)))
  (local.set $c1 (f64x2.mul (f64x2.mul (v128.const f64x2 -2.0 -2.0) (local.get $c)) (local.get $i5)))
  (local.set $e1 (f64x2.mul (f64x2.mul (v128.const f64x2 -5.0 -5.0) (local.get $q)) (local.get $i7)))
  (local.set $e2
    (f64x2.sub (f64x2.mul (f64x2.mul (v128.const f64x2 15.0 15.0) (local.get $a)) (local.get $i7))
      (f64x2.mul (f64x2.mul (f64x2.mul (v128.const f64x2 35.0 35.0) (local.get $aa)) (local.get $a))
        (local.get $i9))))
  (local.set $a3 (f64x2.mul (local.get $q) (local.get $i7)))
  (local.set $b3
    (f64x2.mul (f64x2.mul (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $a)) (local.get $b)) (local.get $i7)))
  (local.set $c3
    (f64x2.mul (f64x2.mul (f64x2.mul (v128.const f64x2 -2.0 -2.0) (local.get $a)) (local.get $c)) (local.get $i7)))
  (local.set $e3
    (f64x2.mul (f64x2.mul (f64x2.mul (v128.const f64x2 -7.0 -7.0) (local.get $a)) (local.get $q)) (local.get $i9)))
  (v128.store offset=864 (local.get $r) (local.get $a0))
  (v128.store offset=880 (local.get $r) (local.get $c0))
  (v128.store offset=896 (local.get $r) (local.get $b1))
  (v128.store offset=912 (local.get $r) (local.get $c1))
  (v128.store offset=928 (local.get $r) (local.get $e1))
  (v128.store offset=944 (local.get $r) (local.get $e2))
  (v128.store offset=960 (local.get $r) (local.get $a3))
  (v128.store offset=976 (local.get $r) (local.get $b3))
  (v128.store offset=992 (local.get $r) (local.get $c3))
  (v128.store offset=1008 (local.get $r) (local.get $e3))
  ;; their fields along i's axes
  (v128.store offset=2480 (local.get $r)
    (f64x2.mul (v128.const f64x2 -100.0 -100.0)
      (f64x2.add (f64x2.mul (local.get $a0) (local.get $zx)) (f64x2.mul (local.get $c0) (local.get $dx)))))
  (v128.store offset=2496 (local.get $r)
    (f64x2.mul (v128.const f64x2 -100.0 -100.0)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $b1) (local.get $xx)) (f64x2.mul (local.get $c1) (local.get $yx)))
        (f64x2.mul (local.get $e1) (local.get $dx)))))
  (v128.store offset=2512 (local.get $r)
    (f64x2.mul (v128.const f64x2 -300.0 -300.0)
      (f64x2.sub (f64x2.mul (local.get $e2) (local.get $dx)) (f64x2.mul (local.get $c0) (local.get $zx)))))
  (v128.store offset=2528 (local.get $r)
    (f64x2.mul (v128.const f64x2 -300.0 -300.0)
      (f64x2.add
        (f64x2.add (f64x2.add (f64x2.mul (local.get $a3) (local.get $zx)) (f64x2.mul (local.get $b3) (local.get $xx)))
          (f64x2.mul (local.get $c3) (local.get $yx)))
        (f64x2.mul (local.get $e3) (local.get $dx)))))
  (v128.store offset=2720 (local.get $r)
    (f64x2.mul (v128.const f64x2 -100.0 -100.0)
      (f64x2.add (f64x2.mul (local.get $a0) (local.get $zy)) (f64x2.mul (local.get $c0) (local.get $dy)))))
  (v128.store offset=2736 (local.get $r)
    (f64x2.mul (v128.const f64x2 -100.0 -100.0)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $b1) (local.get $xy)) (f64x2.mul (local.get $c1) (local.get $yy)))
        (f64x2.mul (local.get $e1) (local.get $dy)))))
  (v128.store offset=2752 (local.get $r)
    (f64x2.mul (v128.const f64x2 -300.0 -300.0)
      (f64x2.sub (f64x2.mul (local.get $e2) (local.get $dy)) (f64x2.mul (local.get $c0) (local.get $zy)))))
  (v128.store offset=2768 (local.get $r)
    (f64x2.mul (v128.const f64x2 -300.0 -300.0)
      (f64x2.add
        (f64x2.add (f64x2.add (f64x2.mul (local.get $a3) (local.get $zy)) (f64x2.mul (local.get $b3) (local.get $xy)))
          (f64x2.mul (local.get $c3) (local.get $yy)))
        (f64x2.mul (local.get $e3) (local.get $dy)))))
  (v128.store offset=2160 (local.get $r)
    (f64x2.mul (v128.const f64x2 -100.0 -100.0)
      (f64x2.add (f64x2.mul (local.get $a0) (local.get $zz)) (f64x2.mul (local.get $c0) (local.get $dz)))))
  (v128.store offset=2176 (local.get $r)
    (f64x2.mul (v128.const f64x2 -100.0 -100.0)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $b1) (local.get $xz)) (f64x2.mul (local.get $c1) (local.get $yz)))
        (f64x2.mul (local.get $e1) (local.get $dz)))))
  (v128.store offset=2192 (local.get $r)
    (f64x2.mul (v128.const f64x2 -300.0 -300.0)
      (f64x2.sub (f64x2.mul (local.get $e2) (local.get $dz)) (f64x2.mul (local.get $c0) (local.get $zz)))))
  (v128.store offset=2208 (local.get $r)
    (f64x2.mul (v128.const f64x2 -300.0 -300.0)
      (f64x2.add
        (f64x2.add (f64x2.add (f64x2.mul (local.get $a3) (local.get $zz)) (f64x2.mul (local.get $b3) (local.get $xz)))
          (f64x2.mul (local.get $c3) (local.get $yz)))
        (f64x2.mul (local.get $e3) (local.get $dz))))))

;; $s_unfield(r): THE FIELD'S WAY BACK, two partners (FINE.md B4; referee `third::unfield`).
;;   r: their record. Reads: the record, SROOM5's slope on the 68. Writes: SROOM5's push on the partner's oxygen,
;;   added, and what turns with its z and x, added, and with its y, laid.
;; Must not break: the charges in their order; the sources join the seat's push before the sum over the charges.
(func $s_unfield (param $r i32)
  (local $w i32) (local $ax v128) (local $nax v128) (local $up v128) (local $sz v128) (local $p v128) (local $u v128)
  (local $t1x v128) (local $t2x v128) (local $t0x v128) (local $t1y v128) (local $t2y v128) (local $t0y v128)
  (local $t1z v128) (local $t2z v128) (local $t0z v128) (local $gzz v128) (local $gxx v128) (local $gxz v128)
  (local $gyz v128) (local $gxy v128) (local $tr v128) (local $dy v128) (local $d0 v128) (local $d1 v128)
  (local $d2 v128) (local $e0 v128) (local $e1 v128) (local $b2 v128) (local $k0 v128) (local $k1 v128)
  (local $k2 v128) (local $vx v128) (local $vy v128) (local $vz v128) (local $q v128) (local $f0x v128)
  (local $f0y v128) (local $f0z v128) (local $f1x v128) (local $f1y v128) (local $f1z v128) (local $f2x v128)
  (local $f2y v128) (local $f2z v128) (local $dx v128) (local $dz v128) (local $zx v128) (local $zy v128)
  (local $zz v128) (local $xx v128) (local $xy v128) (local $xz v128) (local $yx v128) (local $yy v128)
  (local $yz v128) (local $gx v128) (local $gy v128) (local $gz v128) (local $a0 v128) (local $o0 v128)
  (local $b1 v128) (local $c1 v128) (local $o1 v128) (local $a2 v128) (local $o2 v128) (local $a3 v128)
  (local $b3 v128) (local $c3 v128) (local $o3 v128) (local $a v128) (local $b v128) (local $c v128) (local $i5 v128)
  (local $i7 v128) (local $i9 v128) (local $i11 v128) (local $a7 v128) (local $a9 v128) (local $w7 v128)
  (local $t5 v128) (local $t7 v128) (local $f9 v128) (local $bc v128) (local $s7 v128) (local $ten v128)
  (local $w9 v128) (local $ua v128) (local $ub v128) (local $uc v128) (local $ur v128) (local $g0 v128)
  (local $g1 v128) (local $g2 v128) (local $g3 v128) (local $sd v128)
  (local.set $w (global.get $SROOM5))
  (local.set $ax (v128.load offset=0 (local.get $w)))
  (local.set $nax (v128.load offset=80 (local.get $w)))
  (local.set $up (v128.load offset=16 (local.get $w)))
  (local.set $sz (v128.load offset=32 (local.get $w)))
  ;; the slope on the three fields: a site a letter, an axis a place
  (local.set $p (v128.load offset=5264 (local.get $w)))
  (local.set $u (v128.load offset=4944 (local.get $w)))
  (local.set $t1x (f64x2.add (local.get $p) (local.get $u)))
  (local.set $t2x (f64x2.sub (local.get $p) (local.get $u)))
  (local.set $t0x
    (f64x2.sub (v128.load offset=5248 (local.get $w)) (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $p))))
  (local.set $p (v128.load offset=5520 (local.get $w)))
  (local.set $u (v128.load offset=5664 (local.get $w)))
  (local.set $t1y (f64x2.add (local.get $p) (local.get $u)))
  (local.set $t2y (f64x2.sub (local.get $p) (local.get $u)))
  (local.set $t0y
    (f64x2.sub (v128.load offset=5504 (local.get $w)) (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $p))))
  (local.set $p (v128.load offset=4928 (local.get $w)))
  (local.set $u (v128.load offset=5280 (local.get $w)))
  (local.set $t1z (f64x2.add (local.get $p) (local.get $u)))
  (local.set $t2z (f64x2.sub (local.get $p) (local.get $u)))
  (local.set $t0z
    (f64x2.sub (v128.load offset=4912 (local.get $w)) (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $p))))
  (local.set $gzz (v128.load offset=4960 (local.get $w)))
  (local.set $gxx (v128.load offset=4976 (local.get $w)))
  (local.set $gxz (v128.load offset=5296 (local.get $w)))
  (local.set $gyz (v128.load offset=5536 (local.get $w)))
  (local.set $gxy (v128.load offset=5680 (local.get $w)))
  (local.set $tr (f64x2.add (local.get $gzz) (local.get $gxx)))
  (local.set $gzz (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $gzz)))
  (local.set $gxx (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $gxx)))
  ;; charge 0
  (local.set $dy (f64x2.neg (v128.load offset=208 (local.get $r))))
  (local.set $p (v128.load offset=192 (local.get $r)))
  (local.set $d0 (f64x2.neg (local.get $p)))
  (local.set $d1 (f64x2.sub (local.get $ax) (local.get $p)))
  (local.set $d2 (f64x2.sub (local.get $nax) (local.get $p)))
  (local.set $p (v128.load offset=224 (local.get $r)))
  (local.set $e0 (f64x2.sub (local.get $sz) (local.get $p)))
  (local.set $e1 (f64x2.sub (local.get $up) (local.get $p)))
  (local.set $b2 (v128.load offset=496 (local.get $r)))
  (local.set $k0
    (f64x2.mul (local.get $b2)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $t0x) (local.get $d0)) (f64x2.mul (local.get $t0y) (local.get $dy)))
        (f64x2.mul (local.get $t0z) (local.get $e0)))))
  (local.set $k1
    (f64x2.mul (v128.load offset=544 (local.get $r))
      (f64x2.add (f64x2.add (f64x2.mul (local.get $t1x) (local.get $d1)) (f64x2.mul (local.get $t1y) (local.get $dy)))
        (f64x2.mul (local.get $t1z) (local.get $e1)))))
  (local.set $k2
    (f64x2.mul (v128.load offset=592 (local.get $r))
      (f64x2.add (f64x2.add (f64x2.mul (local.get $t2x) (local.get $d2)) (f64x2.mul (local.get $t2y) (local.get $dy)))
        (f64x2.mul (local.get $t2z) (local.get $e1)))))
  (local.set $vx
    (f64x2.add (f64x2.add (f64x2.mul (local.get $gxx) (local.get $d0)) (f64x2.mul (local.get $gxz) (local.get $e0)))
      (f64x2.mul (local.get $gxy) (local.get $dy))))
  (local.set $vy
    (f64x2.add (f64x2.mul (local.get $gyz) (local.get $e0)) (f64x2.mul (local.get $gxy) (local.get $d0))))
  (local.set $vz
    (f64x2.add (f64x2.add (f64x2.mul (local.get $gzz) (local.get $e0)) (f64x2.mul (local.get $gxz) (local.get $d0)))
      (f64x2.mul (local.get $gyz) (local.get $dy))))
  (local.set $k0
    (f64x2.sub
      (f64x2.add (local.get $k0)
        (f64x2.mul (v128.load offset=640 (local.get $r))
          (f64x2.mul (v128.const f64x2 0.5 0.5)
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $d0) (local.get $vx)) (f64x2.mul (local.get $dy) (local.get $vy)))
              (f64x2.mul (local.get $e0) (local.get $vz))))))
      (f64x2.mul (local.get $tr) (local.get $b2))))
  (local.set $p (v128.load offset=352 (local.get $r)))
  (local.set $q (v128.load offset=400 (local.get $r)))
  (local.set $u (v128.load offset=448 (local.get $r)))
  (local.set $f0x
    (f64x2.sub
      (f64x2.sub
        (f64x2.add (f64x2.add (f64x2.mul (local.get $k0) (local.get $d0)) (f64x2.mul (local.get $k1) (local.get $d1)))
          (f64x2.mul (local.get $k2) (local.get $d2)))
        (f64x2.add (f64x2.add (f64x2.mul (local.get $p) (local.get $t0x)) (f64x2.mul (local.get $q) (local.get $t1x)))
          (f64x2.mul (local.get $u) (local.get $t2x))))
      (f64x2.mul (local.get $b2) (local.get $vx))))
  (local.set $f0y
    (f64x2.sub
      (f64x2.sub (f64x2.mul (f64x2.add (f64x2.add (local.get $k0) (local.get $k1)) (local.get $k2)) (local.get $dy))
        (f64x2.add (f64x2.add (f64x2.mul (local.get $p) (local.get $t0y)) (f64x2.mul (local.get $q) (local.get $t1y)))
          (f64x2.mul (local.get $u) (local.get $t2y))))
      (f64x2.mul (local.get $b2) (local.get $vy))))
  (local.set $f0z
    (f64x2.sub
      (f64x2.sub
        (f64x2.add (f64x2.mul (local.get $k0) (local.get $e0))
          (f64x2.mul (f64x2.add (local.get $k1) (local.get $k2)) (local.get $e1)))
        (f64x2.add (f64x2.add (f64x2.mul (local.get $p) (local.get $t0z)) (f64x2.mul (local.get $q) (local.get $t1z)))
          (f64x2.mul (local.get $u) (local.get $t2z))))
      (f64x2.mul (local.get $b2) (local.get $vz))))
  ;; charge 1
  (local.set $dy (f64x2.neg (v128.load offset=256 (local.get $r))))
  (local.set $p (v128.load offset=240 (local.get $r)))
  (local.set $d0 (f64x2.neg (local.get $p)))
  (local.set $d1 (f64x2.sub (local.get $ax) (local.get $p)))
  (local.set $d2 (f64x2.sub (local.get $nax) (local.get $p)))
  (local.set $p (v128.load offset=272 (local.get $r)))
  (local.set $e0 (f64x2.sub (local.get $sz) (local.get $p)))
  (local.set $e1 (f64x2.sub (local.get $up) (local.get $p)))
  (local.set $b2 (v128.load offset=512 (local.get $r)))
  (local.set $k0
    (f64x2.mul (local.get $b2)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $t0x) (local.get $d0)) (f64x2.mul (local.get $t0y) (local.get $dy)))
        (f64x2.mul (local.get $t0z) (local.get $e0)))))
  (local.set $k1
    (f64x2.mul (v128.load offset=560 (local.get $r))
      (f64x2.add (f64x2.add (f64x2.mul (local.get $t1x) (local.get $d1)) (f64x2.mul (local.get $t1y) (local.get $dy)))
        (f64x2.mul (local.get $t1z) (local.get $e1)))))
  (local.set $k2
    (f64x2.mul (v128.load offset=608 (local.get $r))
      (f64x2.add (f64x2.add (f64x2.mul (local.get $t2x) (local.get $d2)) (f64x2.mul (local.get $t2y) (local.get $dy)))
        (f64x2.mul (local.get $t2z) (local.get $e1)))))
  (local.set $vx
    (f64x2.add (f64x2.add (f64x2.mul (local.get $gxx) (local.get $d0)) (f64x2.mul (local.get $gxz) (local.get $e0)))
      (f64x2.mul (local.get $gxy) (local.get $dy))))
  (local.set $vy
    (f64x2.add (f64x2.mul (local.get $gyz) (local.get $e0)) (f64x2.mul (local.get $gxy) (local.get $d0))))
  (local.set $vz
    (f64x2.add (f64x2.add (f64x2.mul (local.get $gzz) (local.get $e0)) (f64x2.mul (local.get $gxz) (local.get $d0)))
      (f64x2.mul (local.get $gyz) (local.get $dy))))
  (local.set $k0
    (f64x2.sub
      (f64x2.add (local.get $k0)
        (f64x2.mul (v128.load offset=656 (local.get $r))
          (f64x2.mul (v128.const f64x2 0.5 0.5)
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $d0) (local.get $vx)) (f64x2.mul (local.get $dy) (local.get $vy)))
              (f64x2.mul (local.get $e0) (local.get $vz))))))
      (f64x2.mul (local.get $tr) (local.get $b2))))
  (local.set $p (v128.load offset=368 (local.get $r)))
  (local.set $q (v128.load offset=416 (local.get $r)))
  (local.set $u (v128.load offset=464 (local.get $r)))
  (local.set $f1x
    (f64x2.sub
      (f64x2.sub
        (f64x2.add (f64x2.add (f64x2.mul (local.get $k0) (local.get $d0)) (f64x2.mul (local.get $k1) (local.get $d1)))
          (f64x2.mul (local.get $k2) (local.get $d2)))
        (f64x2.add (f64x2.add (f64x2.mul (local.get $p) (local.get $t0x)) (f64x2.mul (local.get $q) (local.get $t1x)))
          (f64x2.mul (local.get $u) (local.get $t2x))))
      (f64x2.mul (local.get $b2) (local.get $vx))))
  (local.set $f1y
    (f64x2.sub
      (f64x2.sub (f64x2.mul (f64x2.add (f64x2.add (local.get $k0) (local.get $k1)) (local.get $k2)) (local.get $dy))
        (f64x2.add (f64x2.add (f64x2.mul (local.get $p) (local.get $t0y)) (f64x2.mul (local.get $q) (local.get $t1y)))
          (f64x2.mul (local.get $u) (local.get $t2y))))
      (f64x2.mul (local.get $b2) (local.get $vy))))
  (local.set $f1z
    (f64x2.sub
      (f64x2.sub
        (f64x2.add (f64x2.mul (local.get $k0) (local.get $e0))
          (f64x2.mul (f64x2.add (local.get $k1) (local.get $k2)) (local.get $e1)))
        (f64x2.add (f64x2.add (f64x2.mul (local.get $p) (local.get $t0z)) (f64x2.mul (local.get $q) (local.get $t1z)))
          (f64x2.mul (local.get $u) (local.get $t2z))))
      (f64x2.mul (local.get $b2) (local.get $vz))))
  ;; charge 2
  (local.set $dy (f64x2.neg (v128.load offset=304 (local.get $r))))
  (local.set $p (v128.load offset=288 (local.get $r)))
  (local.set $d0 (f64x2.neg (local.get $p)))
  (local.set $d1 (f64x2.sub (local.get $ax) (local.get $p)))
  (local.set $d2 (f64x2.sub (local.get $nax) (local.get $p)))
  (local.set $p (v128.load offset=320 (local.get $r)))
  (local.set $e0 (f64x2.sub (local.get $sz) (local.get $p)))
  (local.set $e1 (f64x2.sub (local.get $up) (local.get $p)))
  (local.set $b2 (v128.load offset=528 (local.get $r)))
  (local.set $k0
    (f64x2.mul (local.get $b2)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $t0x) (local.get $d0)) (f64x2.mul (local.get $t0y) (local.get $dy)))
        (f64x2.mul (local.get $t0z) (local.get $e0)))))
  (local.set $k1
    (f64x2.mul (v128.load offset=576 (local.get $r))
      (f64x2.add (f64x2.add (f64x2.mul (local.get $t1x) (local.get $d1)) (f64x2.mul (local.get $t1y) (local.get $dy)))
        (f64x2.mul (local.get $t1z) (local.get $e1)))))
  (local.set $k2
    (f64x2.mul (v128.load offset=624 (local.get $r))
      (f64x2.add (f64x2.add (f64x2.mul (local.get $t2x) (local.get $d2)) (f64x2.mul (local.get $t2y) (local.get $dy)))
        (f64x2.mul (local.get $t2z) (local.get $e1)))))
  (local.set $vx
    (f64x2.add (f64x2.add (f64x2.mul (local.get $gxx) (local.get $d0)) (f64x2.mul (local.get $gxz) (local.get $e0)))
      (f64x2.mul (local.get $gxy) (local.get $dy))))
  (local.set $vy
    (f64x2.add (f64x2.mul (local.get $gyz) (local.get $e0)) (f64x2.mul (local.get $gxy) (local.get $d0))))
  (local.set $vz
    (f64x2.add (f64x2.add (f64x2.mul (local.get $gzz) (local.get $e0)) (f64x2.mul (local.get $gxz) (local.get $d0)))
      (f64x2.mul (local.get $gyz) (local.get $dy))))
  (local.set $k0
    (f64x2.sub
      (f64x2.add (local.get $k0)
        (f64x2.mul (v128.load offset=672 (local.get $r))
          (f64x2.mul (v128.const f64x2 0.5 0.5)
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $d0) (local.get $vx)) (f64x2.mul (local.get $dy) (local.get $vy)))
              (f64x2.mul (local.get $e0) (local.get $vz))))))
      (f64x2.mul (local.get $tr) (local.get $b2))))
  (local.set $p (v128.load offset=384 (local.get $r)))
  (local.set $q (v128.load offset=432 (local.get $r)))
  (local.set $u (v128.load offset=480 (local.get $r)))
  (local.set $f2x
    (f64x2.sub
      (f64x2.sub
        (f64x2.add (f64x2.add (f64x2.mul (local.get $k0) (local.get $d0)) (f64x2.mul (local.get $k1) (local.get $d1)))
          (f64x2.mul (local.get $k2) (local.get $d2)))
        (f64x2.add (f64x2.add (f64x2.mul (local.get $p) (local.get $t0x)) (f64x2.mul (local.get $q) (local.get $t1x)))
          (f64x2.mul (local.get $u) (local.get $t2x))))
      (f64x2.mul (local.get $b2) (local.get $vx))))
  (local.set $f2y
    (f64x2.sub
      (f64x2.sub (f64x2.mul (f64x2.add (f64x2.add (local.get $k0) (local.get $k1)) (local.get $k2)) (local.get $dy))
        (f64x2.add (f64x2.add (f64x2.mul (local.get $p) (local.get $t0y)) (f64x2.mul (local.get $q) (local.get $t1y)))
          (f64x2.mul (local.get $u) (local.get $t2y))))
      (f64x2.mul (local.get $b2) (local.get $vy))))
  (local.set $f2z
    (f64x2.sub
      (f64x2.sub
        (f64x2.add (f64x2.mul (local.get $k0) (local.get $e0))
          (f64x2.mul (f64x2.add (local.get $k1) (local.get $k2)) (local.get $e1)))
        (f64x2.add (f64x2.add (f64x2.mul (local.get $p) (local.get $t0z)) (f64x2.mul (local.get $q) (local.get $t1z)))
          (f64x2.mul (local.get $u) (local.get $t2z))))
      (f64x2.mul (local.get $b2) (local.get $vz))))
  ;; the sources: their coefficients on j's axes and along d
  (local.set $dx (v128.load offset=688 (local.get $r)))
  (local.set $dy (v128.load offset=704 (local.get $r)))
  (local.set $dz (v128.load offset=720 (local.get $r)))
  (local.set $zx (v128.load offset=144 (local.get $r)))
  (local.set $zy (v128.load offset=160 (local.get $r)))
  (local.set $zz (v128.load offset=176 (local.get $r)))
  (local.set $xx (v128.load offset=48 (local.get $r)))
  (local.set $xy (v128.load offset=64 (local.get $r)))
  (local.set $xz (v128.load offset=80 (local.get $r)))
  (local.set $yx (v128.load offset=96 (local.get $r)))
  (local.set $yy (v128.load offset=112 (local.get $r)))
  (local.set $yz (v128.load offset=128 (local.get $r)))
  (local.set $gx (v128.load offset=5312 (local.get $w)))
  (local.set $gy (v128.load offset=5552 (local.get $w)))
  (local.set $gz (v128.load offset=4992 (local.get $w)))
  (local.set $a0
    (f64x2.mul (v128.const f64x2 -100.0 -100.0)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $gx) (local.get $zx)) (f64x2.mul (local.get $gy) (local.get $zy)))
        (f64x2.mul (local.get $gz) (local.get $zz)))))
  (local.set $o0
    (f64x2.mul (v128.const f64x2 -100.0 -100.0)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $gx) (local.get $dx)) (f64x2.mul (local.get $gy) (local.get $dy)))
        (f64x2.mul (local.get $gz) (local.get $dz)))))
  (local.set $gx (v128.load offset=5328 (local.get $w)))
  (local.set $gy (v128.load offset=5568 (local.get $w)))
  (local.set $gz (v128.load offset=5008 (local.get $w)))
  (local.set $b1
    (f64x2.mul (v128.const f64x2 -100.0 -100.0)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $gx) (local.get $xx)) (f64x2.mul (local.get $gy) (local.get $xy)))
        (f64x2.mul (local.get $gz) (local.get $xz)))))
  (local.set $c1
    (f64x2.mul (v128.const f64x2 -100.0 -100.0)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $gx) (local.get $yx)) (f64x2.mul (local.get $gy) (local.get $yy)))
        (f64x2.mul (local.get $gz) (local.get $yz)))))
  (local.set $o1
    (f64x2.mul (v128.const f64x2 -100.0 -100.0)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $gx) (local.get $dx)) (f64x2.mul (local.get $gy) (local.get $dy)))
        (f64x2.mul (local.get $gz) (local.get $dz)))))
  (local.set $gx (v128.load offset=5344 (local.get $w)))
  (local.set $gy (v128.load offset=5584 (local.get $w)))
  (local.set $gz (v128.load offset=5024 (local.get $w)))
  (local.set $a2
    (f64x2.mul (v128.const f64x2 -300.0 -300.0)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $gx) (local.get $zx)) (f64x2.mul (local.get $gy) (local.get $zy)))
        (f64x2.mul (local.get $gz) (local.get $zz)))))
  (local.set $o2
    (f64x2.mul (v128.const f64x2 -300.0 -300.0)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $gx) (local.get $dx)) (f64x2.mul (local.get $gy) (local.get $dy)))
        (f64x2.mul (local.get $gz) (local.get $dz)))))
  (local.set $gx (v128.load offset=5360 (local.get $w)))
  (local.set $gy (v128.load offset=5600 (local.get $w)))
  (local.set $gz (v128.load offset=5040 (local.get $w)))
  (local.set $a3
    (f64x2.mul (v128.const f64x2 -300.0 -300.0)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $gx) (local.get $zx)) (f64x2.mul (local.get $gy) (local.get $zy)))
        (f64x2.mul (local.get $gz) (local.get $zz)))))
  (local.set $b3
    (f64x2.mul (v128.const f64x2 -300.0 -300.0)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $gx) (local.get $xx)) (f64x2.mul (local.get $gy) (local.get $xy)))
        (f64x2.mul (local.get $gz) (local.get $xz)))))
  (local.set $c3
    (f64x2.mul (v128.const f64x2 -300.0 -300.0)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $gx) (local.get $yx)) (f64x2.mul (local.get $gy) (local.get $yy)))
        (f64x2.mul (local.get $gz) (local.get $yz)))))
  (local.set $o3
    (f64x2.mul (v128.const f64x2 -300.0 -300.0)
      (f64x2.add (f64x2.add (f64x2.mul (local.get $gx) (local.get $dx)) (f64x2.mul (local.get $gy) (local.get $dy)))
        (f64x2.mul (local.get $gz) (local.get $dz)))))
  (local.set $a (v128.load offset=800 (local.get $r)))
  (local.set $b (v128.load offset=816 (local.get $r)))
  (local.set $c (v128.load offset=832 (local.get $r)))
  (local.set $q (v128.load offset=848 (local.get $r)))
  (local.set $i5 (v128.load offset=736 (local.get $r)))
  (local.set $i7 (v128.load offset=752 (local.get $r)))
  (local.set $i9 (v128.load offset=768 (local.get $r)))
  (local.set $i11 (v128.load offset=784 (local.get $r)))
  (local.set $a7 (f64x2.mul (f64x2.mul (v128.const f64x2 30.0 30.0) (local.get $a)) (local.get $i7)))
  (local.set $a9
    (f64x2.mul (f64x2.mul (f64x2.mul (v128.const f64x2 105.0 105.0) (local.get $a)) (local.get $a)) (local.get $i9)))
  (local.set $w7 (f64x2.sub (f64x2.mul (v128.const f64x2 15.0 15.0) (local.get $i7)) (local.get $a9)))
  (local.set $t5 (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $i5)))
  (local.set $t7 (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $i7)))
  (local.set $f9 (f64x2.mul (f64x2.mul (v128.const f64x2 14.0 14.0) (local.get $i9)) (local.get $a)))
  (local.set $bc (f64x2.sub (f64x2.mul (local.get $b) (local.get $b3)) (f64x2.mul (local.get $c) (local.get $c3))))
  (local.set $s7 (f64x2.mul (v128.const f64x2 7.0 7.0) (local.get $i9)))
  (local.set $ten (f64x2.mul (v128.const f64x2 10.0 10.0) (local.get $i7)))
  (local.set $w9
    (f64x2.sub
      (f64x2.mul
        (f64x2.mul (f64x2.mul (v128.const f64x2 315.0 315.0) (local.get $a))
          (f64x2.mul (local.get $a) (local.get $a)))
        (local.get $i11))
      (f64x2.mul (f64x2.mul (v128.const f64x2 105.0 105.0) (local.get $a)) (local.get $i9))))
  ;; the slopes on a, on b, on c and along d
  (local.set $ua
    (f64x2.add
      (f64x2.add
        (f64x2.sub (f64x2.mul (f64x2.mul (v128.const f64x2 6.0 6.0) (local.get $i5)) (local.get $a0))
          (f64x2.mul (local.get $a7) (local.get $o0)))
        (f64x2.add (f64x2.mul (local.get $a7) (local.get $a2)) (f64x2.mul (local.get $w7) (local.get $o2))))
      (f64x2.sub (f64x2.mul (local.get $t7) (local.get $bc))
        (f64x2.mul (f64x2.mul (local.get $s7) (local.get $q)) (local.get $o3)))))
  (local.set $ub
    (f64x2.add
      (f64x2.sub (f64x2.mul (local.get $t5) (local.get $b1))
        (f64x2.mul (f64x2.mul (local.get $ten) (local.get $b)) (local.get $o1)))
      (f64x2.sub
        (f64x2.mul (local.get $t7)
          (f64x2.add (f64x2.mul (local.get $b) (local.get $a3)) (f64x2.mul (local.get $a) (local.get $b3))))
        (f64x2.mul (f64x2.mul (local.get $f9) (local.get $b)) (local.get $o3)))))
  (local.set $uc
    (f64x2.add
      (f64x2.sub (f64x2.mul (f64x2.mul (local.get $ten) (local.get $c)) (local.get $o1))
        (f64x2.mul (local.get $t5) (local.get $c1)))
      (f64x2.sub (f64x2.mul (f64x2.mul (local.get $f9) (local.get $c)) (local.get $o3))
        (f64x2.mul (local.get $t7)
          (f64x2.add (f64x2.mul (local.get $c) (local.get $a3)) (f64x2.mul (local.get $a) (local.get $c3)))))))
  (local.set $ur
    (f64x2.add
      (f64x2.add
        (f64x2.sub (f64x2.sub (f64x2.mul (local.get $w7) (local.get $a2)) (f64x2.mul (local.get $a7) (local.get $a0)))
          (f64x2.mul (local.get $w7) (local.get $o0)))
        (f64x2.mul (local.get $w9) (local.get $o2)))
      (f64x2.add
        (f64x2.sub
          (f64x2.mul (f64x2.mul (f64x2.mul (v128.const f64x2 35.0 35.0) (local.get $i9)) (local.get $q))
            (local.get $o1))
          (f64x2.mul (local.get $ten)
            (f64x2.sub (f64x2.mul (local.get $b) (local.get $b1)) (f64x2.mul (local.get $c) (local.get $c1)))))
        (f64x2.sub
          (f64x2.mul
            (f64x2.mul (f64x2.mul (f64x2.mul (v128.const f64x2 63.0 63.0) (local.get $i11)) (local.get $a))
              (local.get $q))
            (local.get $o3))
          (f64x2.mul (local.get $s7)
            (f64x2.add (f64x2.mul (local.get $q) (local.get $a3))
              (f64x2.mul (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $a)) (local.get $bc))))))))
  ;; x: the seat's push, and what turns with j's z, x and y
  (local.set $g0 (f64x2.mul (v128.const f64x2 -100.0 -100.0) (v128.load offset=5312 (local.get $w))))
  (local.set $g1 (f64x2.mul (v128.const f64x2 -100.0 -100.0) (v128.load offset=5328 (local.get $w))))
  (local.set $g2 (f64x2.mul (v128.const f64x2 -300.0 -300.0) (v128.load offset=5344 (local.get $w))))
  (local.set $g3 (f64x2.mul (v128.const f64x2 -300.0 -300.0) (v128.load offset=5360 (local.get $w))))
  (local.set $sd
    (f64x2.add
      (f64x2.add (f64x2.mul (v128.load offset=880 (local.get $r)) (local.get $g0))
        (f64x2.mul (v128.load offset=928 (local.get $r)) (local.get $g1)))
      (f64x2.add (f64x2.mul (v128.load offset=944 (local.get $r)) (local.get $g2))
        (f64x2.mul (v128.load offset=1008 (local.get $r)) (local.get $g3)))))
  (local.set $f0x
    (f64x2.sub (local.get $f0x)
      (f64x2.add
        (f64x2.add (f64x2.add (f64x2.mul (local.get $ua) (local.get $zx)) (f64x2.mul (local.get $ub) (local.get $xx)))
          (f64x2.mul (local.get $uc) (local.get $yx)))
        (f64x2.add (f64x2.mul (local.get $ur) (local.get $dx)) (local.get $sd)))))
  (local.set $p (f64x2.add (local.get $f1x) (local.get $f2x)))
  (v128.store offset=5744 (local.get $w)
    (f64x2.add
      (f64x2.add (v128.load offset=5744 (local.get $w))
        (f64x2.add (f64x2.mul (local.get $sz) (local.get $f0x)) (f64x2.mul (local.get $up) (local.get $p))))
      (f64x2.add (f64x2.mul (local.get $ua) (local.get $dx))
        (f64x2.add
          (f64x2.sub (f64x2.mul (v128.load offset=864 (local.get $r)) (local.get $g0))
            (f64x2.mul (v128.load offset=880 (local.get $r)) (local.get $g2)))
          (f64x2.mul (v128.load offset=960 (local.get $r)) (local.get $g3))))))
  (v128.store offset=5792 (local.get $w)
    (f64x2.add
      (f64x2.add (v128.load offset=5792 (local.get $w))
        (f64x2.mul (local.get $ax) (f64x2.sub (local.get $f1x) (local.get $f2x))))
      (f64x2.add (f64x2.mul (local.get $ub) (local.get $dx))
        (f64x2.add (f64x2.mul (v128.load offset=896 (local.get $r)) (local.get $g1))
          (f64x2.mul (v128.load offset=976 (local.get $r)) (local.get $g3))))))
  (v128.store offset=5840 (local.get $w)
    (f64x2.add (f64x2.mul (local.get $uc) (local.get $dx))
      (f64x2.add (f64x2.mul (v128.load offset=912 (local.get $r)) (local.get $g1))
        (f64x2.mul (v128.load offset=992 (local.get $r)) (local.get $g3)))))
  (v128.store offset=5696 (local.get $w)
    (f64x2.add (v128.load offset=5696 (local.get $w))
      (f64x2.add (f64x2.add (local.get $f0x) (local.get $f1x)) (local.get $f2x))))
  ;; y: the seat's push, and what turns with j's z, x and y
  (local.set $g0 (f64x2.mul (v128.const f64x2 -100.0 -100.0) (v128.load offset=5552 (local.get $w))))
  (local.set $g1 (f64x2.mul (v128.const f64x2 -100.0 -100.0) (v128.load offset=5568 (local.get $w))))
  (local.set $g2 (f64x2.mul (v128.const f64x2 -300.0 -300.0) (v128.load offset=5584 (local.get $w))))
  (local.set $g3 (f64x2.mul (v128.const f64x2 -300.0 -300.0) (v128.load offset=5600 (local.get $w))))
  (local.set $sd
    (f64x2.add
      (f64x2.add (f64x2.mul (v128.load offset=880 (local.get $r)) (local.get $g0))
        (f64x2.mul (v128.load offset=928 (local.get $r)) (local.get $g1)))
      (f64x2.add (f64x2.mul (v128.load offset=944 (local.get $r)) (local.get $g2))
        (f64x2.mul (v128.load offset=1008 (local.get $r)) (local.get $g3)))))
  (local.set $f0y
    (f64x2.sub (local.get $f0y)
      (f64x2.add
        (f64x2.add (f64x2.add (f64x2.mul (local.get $ua) (local.get $zy)) (f64x2.mul (local.get $ub) (local.get $xy)))
          (f64x2.mul (local.get $uc) (local.get $yy)))
        (f64x2.add (f64x2.mul (local.get $ur) (local.get $dy)) (local.get $sd)))))
  (local.set $p (f64x2.add (local.get $f1y) (local.get $f2y)))
  (v128.store offset=5760 (local.get $w)
    (f64x2.add
      (f64x2.add (v128.load offset=5760 (local.get $w))
        (f64x2.add (f64x2.mul (local.get $sz) (local.get $f0y)) (f64x2.mul (local.get $up) (local.get $p))))
      (f64x2.add (f64x2.mul (local.get $ua) (local.get $dy))
        (f64x2.add
          (f64x2.sub (f64x2.mul (v128.load offset=864 (local.get $r)) (local.get $g0))
            (f64x2.mul (v128.load offset=880 (local.get $r)) (local.get $g2)))
          (f64x2.mul (v128.load offset=960 (local.get $r)) (local.get $g3))))))
  (v128.store offset=5808 (local.get $w)
    (f64x2.add
      (f64x2.add (v128.load offset=5808 (local.get $w))
        (f64x2.mul (local.get $ax) (f64x2.sub (local.get $f1y) (local.get $f2y))))
      (f64x2.add (f64x2.mul (local.get $ub) (local.get $dy))
        (f64x2.add (f64x2.mul (v128.load offset=896 (local.get $r)) (local.get $g1))
          (f64x2.mul (v128.load offset=976 (local.get $r)) (local.get $g3))))))
  (v128.store offset=5856 (local.get $w)
    (f64x2.add (f64x2.mul (local.get $uc) (local.get $dy))
      (f64x2.add (f64x2.mul (v128.load offset=912 (local.get $r)) (local.get $g1))
        (f64x2.mul (v128.load offset=992 (local.get $r)) (local.get $g3)))))
  (v128.store offset=5712 (local.get $w)
    (f64x2.add (v128.load offset=5712 (local.get $w))
      (f64x2.add (f64x2.add (local.get $f0y) (local.get $f1y)) (local.get $f2y))))
  ;; z: the seat's push, and what turns with j's z, x and y
  (local.set $g0 (f64x2.mul (v128.const f64x2 -100.0 -100.0) (v128.load offset=4992 (local.get $w))))
  (local.set $g1 (f64x2.mul (v128.const f64x2 -100.0 -100.0) (v128.load offset=5008 (local.get $w))))
  (local.set $g2 (f64x2.mul (v128.const f64x2 -300.0 -300.0) (v128.load offset=5024 (local.get $w))))
  (local.set $g3 (f64x2.mul (v128.const f64x2 -300.0 -300.0) (v128.load offset=5040 (local.get $w))))
  (local.set $sd
    (f64x2.add
      (f64x2.add (f64x2.mul (v128.load offset=880 (local.get $r)) (local.get $g0))
        (f64x2.mul (v128.load offset=928 (local.get $r)) (local.get $g1)))
      (f64x2.add (f64x2.mul (v128.load offset=944 (local.get $r)) (local.get $g2))
        (f64x2.mul (v128.load offset=1008 (local.get $r)) (local.get $g3)))))
  (local.set $f0z
    (f64x2.sub (local.get $f0z)
      (f64x2.add
        (f64x2.add (f64x2.add (f64x2.mul (local.get $ua) (local.get $zz)) (f64x2.mul (local.get $ub) (local.get $xz)))
          (f64x2.mul (local.get $uc) (local.get $yz)))
        (f64x2.add (f64x2.mul (local.get $ur) (local.get $dz)) (local.get $sd)))))
  (local.set $p (f64x2.add (local.get $f1z) (local.get $f2z)))
  (v128.store offset=5776 (local.get $w)
    (f64x2.add
      (f64x2.add (v128.load offset=5776 (local.get $w))
        (f64x2.add (f64x2.mul (local.get $sz) (local.get $f0z)) (f64x2.mul (local.get $up) (local.get $p))))
      (f64x2.add (f64x2.mul (local.get $ua) (local.get $dz))
        (f64x2.add
          (f64x2.sub (f64x2.mul (v128.load offset=864 (local.get $r)) (local.get $g0))
            (f64x2.mul (v128.load offset=880 (local.get $r)) (local.get $g2)))
          (f64x2.mul (v128.load offset=960 (local.get $r)) (local.get $g3))))))
  (v128.store offset=5824 (local.get $w)
    (f64x2.add
      (f64x2.add (v128.load offset=5824 (local.get $w))
        (f64x2.mul (local.get $ax) (f64x2.sub (local.get $f1z) (local.get $f2z))))
      (f64x2.add (f64x2.mul (local.get $ub) (local.get $dz))
        (f64x2.add (f64x2.mul (v128.load offset=896 (local.get $r)) (local.get $g1))
          (f64x2.mul (v128.load offset=976 (local.get $r)) (local.get $g3))))))
  (v128.store offset=5872 (local.get $w)
    (f64x2.add (f64x2.mul (local.get $uc) (local.get $dz))
      (f64x2.add (f64x2.mul (v128.load offset=912 (local.get $r)) (local.get $g1))
        (f64x2.mul (v128.load offset=992 (local.get $r)) (local.get $g3)))))
  (v128.store offset=5728 (local.get $w)
    (f64x2.add (v128.load offset=5728 (local.get $w))
      (f64x2.add (f64x2.add (local.get $f0z) (local.get $f1z)) (local.get $f2z)))))

;; $s_square_field(m, v, to): the square on the field's 26 numbers alone, for the partners past 10 bohr (FINE.md B5;
;; referee `third::square`, its short form).
;;   m, v, to: as in $s_square; the other 42 places of v are not read and those of to are not written.
;; Must not break: as in $s_square.
(func $s_square_field (param $m i32) (param $v i32) (param $to i32)
  (local $p i32) (local $q i32) (local $end i32) (local $x v128) (local $a0 v128) (local $b0 v128) (local $a1 v128)
  (local $b1 v128) (local $a2 v128) (local $b2 v128) (local $a3 v128) (local $b3 v128) (local $o v128) (local $y v128)
  (local $t v128)
  ;; even: places 19 to 27
  (local.set $p (i32.add (local.get $v) (i32.const 304)))
  (local.set $q (i32.add (local.get $m) (i32.const 4408)))
  (local.set $end (i32.add (local.get $v) (i32.const 448)))
  (local.set $a0 (v128.const f64x2 0.0 0.0))
  (local.set $b0 (v128.const f64x2 0.0 0.0))
  (local.set $a1 (v128.const f64x2 0.0 0.0))
  (local.set $b1 (v128.const f64x2 0.0 0.0))
  (local.set $a2 (v128.const f64x2 0.0 0.0))
  (local.set $b2 (v128.const f64x2 0.0 0.0))
  (local.set $a3 (v128.const f64x2 0.0 0.0))
  (local.set $b3 (v128.const f64x2 0.0 0.0))
  (local.set $o (v128.const f64x2 0.0 0.0))
  (loop $even_19
    (local.set $x (v128.load64_splat offset=0 (local.get $p)))
    (local.set $y (v128.load64_splat offset=8 (local.get $p)))
    (local.set $t (v128.load offset=0 (local.get $q)))
    (local.set $a0 (f64x2.add (local.get $a0) (f64x2.mul (local.get $t) (local.get $x))))
    (local.set $b0 (f64x2.add (local.get $b0) (f64x2.mul (local.get $t) (local.get $y))))
    (local.set $t (v128.load offset=16 (local.get $q)))
    (local.set $a1 (f64x2.add (local.get $a1) (f64x2.mul (local.get $t) (local.get $x))))
    (local.set $b1 (f64x2.add (local.get $b1) (f64x2.mul (local.get $t) (local.get $y))))
    (local.set $t (v128.load offset=32 (local.get $q)))
    (local.set $a2 (f64x2.add (local.get $a2) (f64x2.mul (local.get $t) (local.get $x))))
    (local.set $b2 (f64x2.add (local.get $b2) (f64x2.mul (local.get $t) (local.get $y))))
    (local.set $t (v128.load offset=48 (local.get $q)))
    (local.set $a3 (f64x2.add (local.get $a3) (f64x2.mul (local.get $t) (local.get $x))))
    (local.set $b3 (f64x2.add (local.get $b3) (f64x2.mul (local.get $t) (local.get $y))))
    (local.set $o
      (f64x2.add (local.get $o)
        (f64x2.mul (v128.load64_splat offset=64 (local.get $q)) (v128.load offset=0 (local.get $p)))))
    (local.set $q (i32.add (local.get $q) (i32.const 224)))
    (local.set $p (i32.add (local.get $p) (i32.const 16)))
    (br_if $even_19 (i32.lt_u (local.get $p) (local.get $end))))
  (v128.store offset=304 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a0) (local.get $b0)))
  (v128.store offset=320 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a0) (local.get $b0)))
  (v128.store offset=336 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a1) (local.get $b1)))
  (v128.store offset=352 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a1) (local.get $b1)))
  (v128.store offset=368 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a2) (local.get $b2)))
  (v128.store offset=384 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a2) (local.get $b2)))
  (v128.store offset=400 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a3) (local.get $b3)))
  (v128.store offset=416 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a3) (local.get $b3)))
  (v128.store offset=432 (local.get $to) (local.get $o))
  ;; across: places 40 to 47
  (local.set $p (i32.add (local.get $v) (i32.const 640)))
  (local.set $q (i32.add (local.get $m) (i32.const 8288)))
  (local.set $end (i32.add (local.get $v) (i32.const 768)))
  (local.set $a0 (v128.const f64x2 0.0 0.0))
  (local.set $b0 (v128.const f64x2 0.0 0.0))
  (local.set $a1 (v128.const f64x2 0.0 0.0))
  (local.set $b1 (v128.const f64x2 0.0 0.0))
  (local.set $a2 (v128.const f64x2 0.0 0.0))
  (local.set $b2 (v128.const f64x2 0.0 0.0))
  (local.set $a3 (v128.const f64x2 0.0 0.0))
  (local.set $b3 (v128.const f64x2 0.0 0.0))
  (loop $across_12
    (local.set $x (v128.load64_splat offset=0 (local.get $p)))
    (local.set $y (v128.load64_splat offset=8 (local.get $p)))
    (local.set $t (v128.load offset=0 (local.get $q)))
    (local.set $a0 (f64x2.add (local.get $a0) (f64x2.mul (local.get $t) (local.get $x))))
    (local.set $b0 (f64x2.add (local.get $b0) (f64x2.mul (local.get $t) (local.get $y))))
    (local.set $t (v128.load offset=16 (local.get $q)))
    (local.set $a1 (f64x2.add (local.get $a1) (f64x2.mul (local.get $t) (local.get $x))))
    (local.set $b1 (f64x2.add (local.get $b1) (f64x2.mul (local.get $t) (local.get $y))))
    (local.set $t (v128.load offset=32 (local.get $q)))
    (local.set $a2 (f64x2.add (local.get $a2) (f64x2.mul (local.get $t) (local.get $x))))
    (local.set $b2 (f64x2.add (local.get $b2) (f64x2.mul (local.get $t) (local.get $y))))
    (local.set $t (v128.load offset=48 (local.get $q)))
    (local.set $a3 (f64x2.add (local.get $a3) (f64x2.mul (local.get $t) (local.get $x))))
    (local.set $b3 (f64x2.add (local.get $b3) (f64x2.mul (local.get $t) (local.get $y))))
    (local.set $q (i32.add (local.get $q) (i32.const 160)))
    (local.set $p (i32.add (local.get $p) (i32.const 16)))
    (br_if $across_12 (i32.lt_u (local.get $p) (local.get $end))))
  (v128.store offset=640 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a0) (local.get $b0)))
  (v128.store offset=656 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a0) (local.get $b0)))
  (v128.store offset=672 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a1) (local.get $b1)))
  (v128.store offset=688 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a1) (local.get $b1)))
  (v128.store offset=704 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a2) (local.get $b2)))
  (v128.store offset=720 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a2) (local.get $b2)))
  (v128.store offset=736 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a3) (local.get $b3)))
  (v128.store offset=752 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a3) (local.get $b3)))
  ;; out: places 56 to 62
  (local.set $p (i32.add (local.get $v) (i32.const 896)))
  (local.set $q (i32.add (local.get $m) (i32.const 10496)))
  (local.set $end (i32.add (local.get $v) (i32.const 1008)))
  (local.set $a0 (v128.const f64x2 0.0 0.0))
  (local.set $b0 (v128.const f64x2 0.0 0.0))
  (local.set $a1 (v128.const f64x2 0.0 0.0))
  (local.set $b1 (v128.const f64x2 0.0 0.0))
  (local.set $a2 (v128.const f64x2 0.0 0.0))
  (local.set $b2 (v128.const f64x2 0.0 0.0))
  (local.set $o (v128.const f64x2 0.0 0.0))
  (loop $out_8
    (local.set $x (v128.load64_splat offset=0 (local.get $p)))
    (local.set $y (v128.load64_splat offset=8 (local.get $p)))
    (local.set $t (v128.load offset=0 (local.get $q)))
    (local.set $a0 (f64x2.add (local.get $a0) (f64x2.mul (local.get $t) (local.get $x))))
    (local.set $b0 (f64x2.add (local.get $b0) (f64x2.mul (local.get $t) (local.get $y))))
    (local.set $t (v128.load offset=16 (local.get $q)))
    (local.set $a1 (f64x2.add (local.get $a1) (f64x2.mul (local.get $t) (local.get $x))))
    (local.set $b1 (f64x2.add (local.get $b1) (f64x2.mul (local.get $t) (local.get $y))))
    (local.set $t (v128.load offset=32 (local.get $q)))
    (local.set $a2 (f64x2.add (local.get $a2) (f64x2.mul (local.get $t) (local.get $x))))
    (local.set $b2 (f64x2.add (local.get $b2) (f64x2.mul (local.get $t) (local.get $y))))
    (local.set $o
      (f64x2.add (local.get $o)
        (f64x2.mul (v128.load64_splat offset=48 (local.get $q)) (v128.load offset=0 (local.get $p)))))
    (local.set $q (i32.add (local.get $q) (i32.const 120)))
    (local.set $p (i32.add (local.get $p) (i32.const 16)))
    (br_if $out_8 (i32.lt_u (local.get $p) (local.get $end))))
  (v128.store offset=896 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a0) (local.get $b0)))
  (v128.store offset=912 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a0) (local.get $b0)))
  (v128.store offset=928 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a1) (local.get $b1)))
  (v128.store offset=944 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a1) (local.get $b1)))
  (v128.store offset=960 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a2) (local.get $b2)))
  (v128.store offset=976 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a2) (local.get $b2)))
  (v128.store offset=992 (local.get $to) (local.get $o))
  ;; both: places 66 to 67
  (local.set $p (i32.add (local.get $v) (i32.const 1056)))
  (local.set $q (i32.add (local.get $m) (i32.const 11416)))
  (local.set $end (i32.add (local.get $v) (i32.const 1088)))
  (local.set $a0 (v128.const f64x2 0.0 0.0))
  (local.set $b0 (v128.const f64x2 0.0 0.0))
  (loop $both_3
    (local.set $x (v128.load64_splat offset=0 (local.get $p)))
    (local.set $y (v128.load64_splat offset=8 (local.get $p)))
    (local.set $t (v128.load offset=0 (local.get $q)))
    (local.set $a0 (f64x2.add (local.get $a0) (f64x2.mul (local.get $t) (local.get $x))))
    (local.set $b0 (f64x2.add (local.get $b0) (f64x2.mul (local.get $t) (local.get $y))))
    (local.set $q (i32.add (local.get $q) (i32.const 40)))
    (local.set $p (i32.add (local.get $p) (i32.const 16)))
    (br_if $both_3 (i32.lt_u (local.get $p) (local.get $end))))
  (v128.store offset=1056 (local.get $to)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a0) (local.get $b0)))
  (v128.store offset=1072 (local.get $to)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a0) (local.get $b0))))

;; ---------------------------------------------------------------------------------------------
;; the sources in the pairs' pass (FINE.md B6)

;; $s_sources(ra, rb, shx, shy, out) -> f64: THE FOUR SOURCES of each of two waters at the other's three charges, one
;; pair of the pass (FINE.md B6; referee `Pair::sources`).
;;   ra, rb: the sites of molecules i and j in R5. shx, shy: the pass's shift of the pair, angstrom. out: 1 for an Out
;;   pair, whose energy alone is asked.
;; Result: the pair's energy, kJ/mol; 0.0 with the oxygens 14 bohr apart or more. Reads: the sites, the frames of the
;; pass ($x_frames), STURN5 @24, @32 and @704 to @751. Writes, unless out: adds the forces into SCR5 and the sum of
;; their sizes at @16 of XW5.
;; Must not break: the charges in the order seat, H1, H2 with every sum from 0.0; what turns an axis or a normal goes
;; to the hydrogens as in $s_give of 9o_turn5.wat, and the charges' own pushes join after it.
(func $s_sources (param $ra i32) (param $rb i32) (param $shx f64) (param $shy f64) (param $out i32) (result f64)
  (local $t i32) (local $qi i32) (local $qj i32) (local $p0 f64) (local $p1 f64) (local $dx f64) (local $dy f64)
  (local $dz f64) (local $r2 f64) (local $r f64) (local $x f64) (local $o f64) (local $dm f64) (local $dd f64)
  (local $sw f64) (local $ds f64) (local $e f64) (local $bx v128) (local $by v128) (local $bz v128) (local $nx v128)
  (local $ny v128) (local $nz v128) (local $zx v128) (local $mx v128) (local $zy v128) (local $my v128)
  (local $zz v128) (local $mz v128) (local $dl v128) (local $k1 v128) (local $k2 v128) (local $k3 v128)
  (local $k4 v128) (local $ka v128) (local $kb v128) (local $kc v128) (local $kd v128) (local $q v128) (local $u v128)
  (local $ox v128) (local $oy v128) (local $oz v128) (local $ve v128) (local $zsx v128) (local $mmx v128)
  (local $alx v128) (local $zsy v128) (local $mmy v128) (local $aly v128) (local $zsz v128) (local $mmz v128)
  (local $alz v128) (local $xx v128) (local $xy v128) (local $xz v128) (local $rr v128) (local $a v128)
  (local $c v128) (local $i2 v128) (local $i1 v128) (local $i5 v128) (local $i7 v128) (local $aa v128) (local $w v128)
  (local $p v128) (local $h v128) (local $cq v128) (local $u5 v128) (local $u7 v128) (local $ah v128) (local $va v128)
  (local $vc v128) (local $vr v128) (local $g0x v128) (local $g0y v128) (local $g0z v128) (local $wx v128)
  (local $wy v128) (local $wz v128) (local $g1x v128) (local $g1y v128) (local $g1z v128) (local $g2x v128)
  (local $g2y v128) (local $g2z v128) (local $v v128) (local $hx v128) (local $kx v128) (local $hy v128)
  (local $ky v128) (local $hz v128) (local $kz v128)
  (local.set $t (global.get $STURN5))
  (local.set $p1 (f64.load offset=32 (local.get $t)))
  ;; the line from i's oxygen to j's, bohr
  (local.set $dx
    (f64.mul
      (f64.sub (f64.add (f64.load offset=0 (local.get $rb)) (local.get $shx)) (f64.load offset=0 (local.get $ra)))
      (local.get $p1)))
  (local.set $dy
    (f64.mul
      (f64.sub (f64.add (f64.load offset=8 (local.get $rb)) (local.get $shy)) (f64.load offset=8 (local.get $ra)))
      (local.get $p1)))
  (local.set $dz
    (f64.mul (f64.sub (f64.load offset=16 (local.get $rb)) (f64.load offset=16 (local.get $ra))) (local.get $p1)))
  (local.set $r2
    (f64.add (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
      (f64.mul (local.get $dz) (local.get $dz))))
  (if (i32.eqz (f64.lt (local.get $r2) (f64.const 196.0)))
    (then
      (return (f64.const 0.0))))
  (local.set $r (f64.sqrt (local.get $r2)))
  ;; the damping by the oxygens' distance, and its slope
  (local.set $x (f64.div (f64.const 16.0) (local.get $r2)))
  (local.set $x (f64.mul (local.get $x) (local.get $x)))
  (local.set $x (f64.mul (local.get $x) (local.get $x)))
  (local.set $dm (f64.div (f64.const 1.0) (f64.add (f64.const 1.0) (local.get $x))))
  (local.set $dd
    (f64.mul (f64.div (f64.mul (f64.const 8.0) (local.get $x)) (local.get $r))
      (f64.mul (local.get $dm) (local.get $dm))))
  ;; the switch from 12 to 14 bohr, and its slope
  (local.set $x
    (f64.min (f64.max (f64.mul (f64.sub (local.get $r) (f64.const 12.0)) (f64.const 0.5)) (f64.const 0.0))
      (f64.const 1.0)))
  (local.set $o (f64.mul (local.get $x) (local.get $x)))
  (local.set $sw
    (f64.sub (f64.const 1.0)
      (f64.mul (f64.mul (local.get $o) (local.get $x))
        (f64.add (f64.sub (f64.const 10.0) (f64.mul (f64.const 15.0) (local.get $x)))
          (f64.mul (f64.const 6.0) (local.get $o))))))
  (local.set $ds
    (f64.mul (f64.mul (f64.const -15.0) (local.get $o))
      (f64.mul (f64.sub (f64.const 1.0) (local.get $x)) (f64.sub (f64.const 1.0) (local.get $x)))))
  ;; the two waters' frames, i's in lane 0 and j's in lane 1: 192 m of XWORK5 beside 72 m of R5
  (local.set $qi
    (i32.add (global.get $XWORK5)
      (i32.shl (i32.div_u (i32.sub (local.get $ra) (global.get $R5)) (i32.const 3)) (i32.const 3))))
  (local.set $qj
    (i32.add (global.get $XWORK5)
      (i32.shl (i32.div_u (i32.sub (local.get $rb) (global.get $R5)) (i32.const 3)) (i32.const 3))))
  (local.set $bx (v128.load64_lane offset=64 1 (local.get $qj) (v128.load64_zero offset=64 (local.get $qi))))
  (local.set $by (v128.load64_lane offset=72 1 (local.get $qj) (v128.load64_zero offset=72 (local.get $qi))))
  (local.set $bz (v128.load64_lane offset=80 1 (local.get $qj) (v128.load64_zero offset=80 (local.get $qi))))
  (local.set $nx (v128.load64_lane offset=96 1 (local.get $qj) (v128.load64_zero offset=96 (local.get $qi))))
  (local.set $ny (v128.load64_lane offset=104 1 (local.get $qj) (v128.load64_zero offset=104 (local.get $qi))))
  (local.set $nz (v128.load64_lane offset=112 1 (local.get $qj) (v128.load64_zero offset=112 (local.get $qi))))
  ;; lane 0 is j's sources at i's charges, lane 1 is i's at j's: z and m the axis and the normal of the one that has
  ;; them
  (local.set $zx (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $bx) (local.get $bx)))
  (local.set $mx (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $nx) (local.get $nx)))
  (local.set $zy (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $by) (local.get $by)))
  (local.set $my (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $ny) (local.get $ny)))
  (local.set $zz (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $bz) (local.get $bz)))
  (local.set $mz (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $nz) (local.get $nz)))
  (local.set $dl (v128.load64_splat offset=712 (local.get $t)))
  (local.set $k1 (v128.load64_splat offset=720 (local.get $t)))
  (local.set $k2 (v128.load64_splat offset=728 (local.get $t)))
  (local.set $k3 (v128.load64_splat offset=736 (local.get $t)))
  (local.set $k4 (v128.load64_splat offset=744 (local.get $t)))
  (local.set $ka
    (f64x2.sub (f64x2.mul (v128.const f64x2 6.0 6.0) (local.get $k1))
      (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $k2))))
  (local.set $kb
    (f64x2.sub (f64x2.mul (v128.const f64x2 10.0 10.0) (local.get $k3))
      (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $k4))))
  (local.set $kc (f64x2.sub (local.get $k2) (local.get $k1)))
  (local.set $kd (f64x2.sub (local.get $k4) (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $k3))))
  (local.set $q (f64x2.splat (f64.load offset=704 (local.get $t))))
  (local.set $u (f64x2.splat (local.get $p1)))
  (local.set $ox (f64x2.replace_lane 0 (f64x2.splat (local.get $dx)) (f64.neg (local.get $dx))))
  (local.set $ox (f64x2.sub (local.get $ox) (f64x2.mul (local.get $dl) (local.get $zx))))
  (local.set $oy (f64x2.replace_lane 0 (f64x2.splat (local.get $dy)) (f64.neg (local.get $dy))))
  (local.set $oy (f64x2.sub (local.get $oy) (f64x2.mul (local.get $dl) (local.get $zy))))
  (local.set $oz (f64x2.replace_lane 0 (f64x2.splat (local.get $dz)) (f64.neg (local.get $dz))))
  (local.set $oz (f64x2.sub (local.get $oz) (f64x2.mul (local.get $dl) (local.get $zz))))
  (local.set $ve (v128.const f64x2 0.0 0.0))
  (local.set $zsx (v128.const f64x2 0.0 0.0))
  (local.set $mmx (v128.const f64x2 0.0 0.0))
  (local.set $alx (v128.const f64x2 0.0 0.0))
  (local.set $zsy (v128.const f64x2 0.0 0.0))
  (local.set $mmy (v128.const f64x2 0.0 0.0))
  (local.set $aly (v128.const f64x2 0.0 0.0))
  (local.set $zsz (v128.const f64x2 0.0 0.0))
  (local.set $mmz (v128.const f64x2 0.0 0.0))
  (local.set $alz (v128.const f64x2 0.0 0.0))
  ;; charge 0: the seat
  (local.set $xx (f64x2.add (local.get $ox) (f64x2.mul (local.get $dl) (local.get $bx))))
  (local.set $xy (f64x2.add (local.get $oy) (f64x2.mul (local.get $dl) (local.get $by))))
  (local.set $xz (f64x2.add (local.get $oz) (f64x2.mul (local.get $dl) (local.get $bz))))
  (local.set $rr
    (f64x2.add (f64x2.add (f64x2.mul (local.get $xx) (local.get $xx)) (f64x2.mul (local.get $xy) (local.get $xy)))
      (f64x2.mul (local.get $xz) (local.get $xz))))
  (local.set $a
    (f64x2.add (f64x2.add (f64x2.mul (local.get $xx) (local.get $zx)) (f64x2.mul (local.get $xy) (local.get $zy)))
      (f64x2.mul (local.get $xz) (local.get $zz))))
  (local.set $c
    (f64x2.add (f64x2.add (f64x2.mul (local.get $xx) (local.get $mx)) (f64x2.mul (local.get $xy) (local.get $my)))
      (f64x2.mul (local.get $xz) (local.get $mz))))
  (local.set $i2 (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $rr)))
  (local.set $i1 (f64x2.sqrt (local.get $i2)))
  (local.set $i5 (f64x2.mul (f64x2.mul (local.get $i1) (local.get $i2)) (local.get $i2)))
  (local.set $i7 (f64x2.mul (local.get $i5) (local.get $i2)))
  (local.set $aa (f64x2.mul (local.get $a) (local.get $a)))
  (local.set $w
    (f64x2.sub (f64x2.sub (local.get $rr) (local.get $aa))
      (f64x2.mul (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $c)) (local.get $c))))
  (local.set $p
    (f64x2.add
      (f64x2.mul (local.get $k1) (f64x2.sub (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $aa)) (local.get $rr)))
      (f64x2.mul (local.get $k2) (local.get $w))))
  (local.set $h
    (f64x2.add
      (f64x2.mul (local.get $k3)
        (f64x2.sub (f64x2.mul (v128.const f64x2 5.0 5.0) (local.get $aa))
          (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $rr))))
      (f64x2.mul (local.get $k4) (local.get $w))))
  (local.set $cq (f64x2.neg (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $q))))
  (local.set $u5 (f64x2.mul (local.get $cq) (local.get $i5)))
  (local.set $u7 (f64x2.mul (local.get $cq) (local.get $i7)))
  (local.set $ah (f64x2.mul (local.get $a) (local.get $h)))
  (local.set $ve
    (f64x2.add (local.get $ve)
      (f64x2.add (f64x2.mul (local.get $u5) (local.get $p)) (f64x2.mul (local.get $u7) (local.get $ah)))))
  (local.set $va
    (f64x2.add (f64x2.mul (f64x2.mul (local.get $u5) (local.get $a)) (local.get $ka))
      (f64x2.mul (local.get $u7) (f64x2.add (local.get $h) (f64x2.mul (local.get $aa) (local.get $kb))))))
  (local.set $vc
    (f64x2.mul (f64x2.mul (v128.const f64x2 -4.0 -4.0) (local.get $c))
      (f64x2.add (f64x2.mul (local.get $u5) (local.get $k2))
        (f64x2.mul (f64x2.mul (local.get $u7) (local.get $a)) (local.get $k4)))))
  (local.set $vr
    (f64x2.sub
      (f64x2.sub
        (f64x2.mul (v128.const f64x2 2.0 2.0)
          (f64x2.add (f64x2.mul (local.get $u5) (local.get $kc))
            (f64x2.mul (f64x2.mul (local.get $u7) (local.get $a)) (local.get $kd))))
        (f64x2.mul (local.get $u7) (f64x2.mul (v128.const f64x2 5.0 5.0) (local.get $p))))
      (f64x2.mul (f64x2.mul (f64x2.mul (v128.const f64x2 7.0 7.0) (local.get $u7)) (local.get $i2)) (local.get $ah))))
  (local.set $g0x
    (f64x2.add (f64x2.add (f64x2.mul (local.get $va) (local.get $zx)) (f64x2.mul (local.get $vc) (local.get $mx)))
      (f64x2.mul (local.get $vr) (local.get $xx))))
  (local.set $zsx (f64x2.add (local.get $zsx) (f64x2.mul (local.get $va) (local.get $xx))))
  (local.set $mmx (f64x2.add (local.get $mmx) (f64x2.mul (local.get $vc) (local.get $xx))))
  (local.set $alx (f64x2.add (local.get $alx) (local.get $g0x)))
  (local.set $g0y
    (f64x2.add (f64x2.add (f64x2.mul (local.get $va) (local.get $zy)) (f64x2.mul (local.get $vc) (local.get $my)))
      (f64x2.mul (local.get $vr) (local.get $xy))))
  (local.set $zsy (f64x2.add (local.get $zsy) (f64x2.mul (local.get $va) (local.get $xy))))
  (local.set $mmy (f64x2.add (local.get $mmy) (f64x2.mul (local.get $vc) (local.get $xy))))
  (local.set $aly (f64x2.add (local.get $aly) (local.get $g0y)))
  (local.set $g0z
    (f64x2.add (f64x2.add (f64x2.mul (local.get $va) (local.get $zz)) (f64x2.mul (local.get $vc) (local.get $mz)))
      (f64x2.mul (local.get $vr) (local.get $xz))))
  (local.set $zsz (f64x2.add (local.get $zsz) (f64x2.mul (local.get $va) (local.get $xz))))
  (local.set $mmz (f64x2.add (local.get $mmz) (f64x2.mul (local.get $vc) (local.get $xz))))
  (local.set $alz (f64x2.add (local.get $alz) (local.get $g0z)))
  ;; charge 1: hydrogen 1
  (local.set $wx (v128.load64_lane offset=128 1 (local.get $qj) (v128.load64_zero offset=128 (local.get $qi))))
  (local.set $xx (f64x2.add (local.get $ox) (f64x2.mul (local.get $u) (local.get $wx))))
  (local.set $wy (v128.load64_lane offset=136 1 (local.get $qj) (v128.load64_zero offset=136 (local.get $qi))))
  (local.set $xy (f64x2.add (local.get $oy) (f64x2.mul (local.get $u) (local.get $wy))))
  (local.set $wz (v128.load64_lane offset=144 1 (local.get $qj) (v128.load64_zero offset=144 (local.get $qi))))
  (local.set $xz (f64x2.add (local.get $oz) (f64x2.mul (local.get $u) (local.get $wz))))
  (local.set $rr
    (f64x2.add (f64x2.add (f64x2.mul (local.get $xx) (local.get $xx)) (f64x2.mul (local.get $xy) (local.get $xy)))
      (f64x2.mul (local.get $xz) (local.get $xz))))
  (local.set $a
    (f64x2.add (f64x2.add (f64x2.mul (local.get $xx) (local.get $zx)) (f64x2.mul (local.get $xy) (local.get $zy)))
      (f64x2.mul (local.get $xz) (local.get $zz))))
  (local.set $c
    (f64x2.add (f64x2.add (f64x2.mul (local.get $xx) (local.get $mx)) (f64x2.mul (local.get $xy) (local.get $my)))
      (f64x2.mul (local.get $xz) (local.get $mz))))
  (local.set $i2 (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $rr)))
  (local.set $i1 (f64x2.sqrt (local.get $i2)))
  (local.set $i5 (f64x2.mul (f64x2.mul (local.get $i1) (local.get $i2)) (local.get $i2)))
  (local.set $i7 (f64x2.mul (local.get $i5) (local.get $i2)))
  (local.set $aa (f64x2.mul (local.get $a) (local.get $a)))
  (local.set $w
    (f64x2.sub (f64x2.sub (local.get $rr) (local.get $aa))
      (f64x2.mul (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $c)) (local.get $c))))
  (local.set $p
    (f64x2.add
      (f64x2.mul (local.get $k1) (f64x2.sub (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $aa)) (local.get $rr)))
      (f64x2.mul (local.get $k2) (local.get $w))))
  (local.set $h
    (f64x2.add
      (f64x2.mul (local.get $k3)
        (f64x2.sub (f64x2.mul (v128.const f64x2 5.0 5.0) (local.get $aa))
          (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $rr))))
      (f64x2.mul (local.get $k4) (local.get $w))))
  (local.set $u5 (f64x2.mul (local.get $q) (local.get $i5)))
  (local.set $u7 (f64x2.mul (local.get $q) (local.get $i7)))
  (local.set $ah (f64x2.mul (local.get $a) (local.get $h)))
  (local.set $ve
    (f64x2.add (local.get $ve)
      (f64x2.add (f64x2.mul (local.get $u5) (local.get $p)) (f64x2.mul (local.get $u7) (local.get $ah)))))
  (local.set $va
    (f64x2.add (f64x2.mul (f64x2.mul (local.get $u5) (local.get $a)) (local.get $ka))
      (f64x2.mul (local.get $u7) (f64x2.add (local.get $h) (f64x2.mul (local.get $aa) (local.get $kb))))))
  (local.set $vc
    (f64x2.mul (f64x2.mul (v128.const f64x2 -4.0 -4.0) (local.get $c))
      (f64x2.add (f64x2.mul (local.get $u5) (local.get $k2))
        (f64x2.mul (f64x2.mul (local.get $u7) (local.get $a)) (local.get $k4)))))
  (local.set $vr
    (f64x2.sub
      (f64x2.sub
        (f64x2.mul (v128.const f64x2 2.0 2.0)
          (f64x2.add (f64x2.mul (local.get $u5) (local.get $kc))
            (f64x2.mul (f64x2.mul (local.get $u7) (local.get $a)) (local.get $kd))))
        (f64x2.mul (local.get $u7) (f64x2.mul (v128.const f64x2 5.0 5.0) (local.get $p))))
      (f64x2.mul (f64x2.mul (f64x2.mul (v128.const f64x2 7.0 7.0) (local.get $u7)) (local.get $i2)) (local.get $ah))))
  (local.set $g1x
    (f64x2.add (f64x2.add (f64x2.mul (local.get $va) (local.get $zx)) (f64x2.mul (local.get $vc) (local.get $mx)))
      (f64x2.mul (local.get $vr) (local.get $xx))))
  (local.set $zsx (f64x2.add (local.get $zsx) (f64x2.mul (local.get $va) (local.get $xx))))
  (local.set $mmx (f64x2.add (local.get $mmx) (f64x2.mul (local.get $vc) (local.get $xx))))
  (local.set $alx (f64x2.add (local.get $alx) (local.get $g1x)))
  (local.set $g1y
    (f64x2.add (f64x2.add (f64x2.mul (local.get $va) (local.get $zy)) (f64x2.mul (local.get $vc) (local.get $my)))
      (f64x2.mul (local.get $vr) (local.get $xy))))
  (local.set $zsy (f64x2.add (local.get $zsy) (f64x2.mul (local.get $va) (local.get $xy))))
  (local.set $mmy (f64x2.add (local.get $mmy) (f64x2.mul (local.get $vc) (local.get $xy))))
  (local.set $aly (f64x2.add (local.get $aly) (local.get $g1y)))
  (local.set $g1z
    (f64x2.add (f64x2.add (f64x2.mul (local.get $va) (local.get $zz)) (f64x2.mul (local.get $vc) (local.get $mz)))
      (f64x2.mul (local.get $vr) (local.get $xz))))
  (local.set $zsz (f64x2.add (local.get $zsz) (f64x2.mul (local.get $va) (local.get $xz))))
  (local.set $mmz (f64x2.add (local.get $mmz) (f64x2.mul (local.get $vc) (local.get $xz))))
  (local.set $alz (f64x2.add (local.get $alz) (local.get $g1z)))
  ;; charge 2: hydrogen 2
  (local.set $wx (v128.load64_lane offset=160 1 (local.get $qj) (v128.load64_zero offset=160 (local.get $qi))))
  (local.set $xx (f64x2.add (local.get $ox) (f64x2.mul (local.get $u) (local.get $wx))))
  (local.set $wy (v128.load64_lane offset=168 1 (local.get $qj) (v128.load64_zero offset=168 (local.get $qi))))
  (local.set $xy (f64x2.add (local.get $oy) (f64x2.mul (local.get $u) (local.get $wy))))
  (local.set $wz (v128.load64_lane offset=176 1 (local.get $qj) (v128.load64_zero offset=176 (local.get $qi))))
  (local.set $xz (f64x2.add (local.get $oz) (f64x2.mul (local.get $u) (local.get $wz))))
  (local.set $rr
    (f64x2.add (f64x2.add (f64x2.mul (local.get $xx) (local.get $xx)) (f64x2.mul (local.get $xy) (local.get $xy)))
      (f64x2.mul (local.get $xz) (local.get $xz))))
  (local.set $a
    (f64x2.add (f64x2.add (f64x2.mul (local.get $xx) (local.get $zx)) (f64x2.mul (local.get $xy) (local.get $zy)))
      (f64x2.mul (local.get $xz) (local.get $zz))))
  (local.set $c
    (f64x2.add (f64x2.add (f64x2.mul (local.get $xx) (local.get $mx)) (f64x2.mul (local.get $xy) (local.get $my)))
      (f64x2.mul (local.get $xz) (local.get $mz))))
  (local.set $i2 (f64x2.div (v128.const f64x2 1.0 1.0) (local.get $rr)))
  (local.set $i1 (f64x2.sqrt (local.get $i2)))
  (local.set $i5 (f64x2.mul (f64x2.mul (local.get $i1) (local.get $i2)) (local.get $i2)))
  (local.set $i7 (f64x2.mul (local.get $i5) (local.get $i2)))
  (local.set $aa (f64x2.mul (local.get $a) (local.get $a)))
  (local.set $w
    (f64x2.sub (f64x2.sub (local.get $rr) (local.get $aa))
      (f64x2.mul (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $c)) (local.get $c))))
  (local.set $p
    (f64x2.add
      (f64x2.mul (local.get $k1) (f64x2.sub (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $aa)) (local.get $rr)))
      (f64x2.mul (local.get $k2) (local.get $w))))
  (local.set $h
    (f64x2.add
      (f64x2.mul (local.get $k3)
        (f64x2.sub (f64x2.mul (v128.const f64x2 5.0 5.0) (local.get $aa))
          (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $rr))))
      (f64x2.mul (local.get $k4) (local.get $w))))
  (local.set $u5 (f64x2.mul (local.get $q) (local.get $i5)))
  (local.set $u7 (f64x2.mul (local.get $q) (local.get $i7)))
  (local.set $ah (f64x2.mul (local.get $a) (local.get $h)))
  (local.set $ve
    (f64x2.add (local.get $ve)
      (f64x2.add (f64x2.mul (local.get $u5) (local.get $p)) (f64x2.mul (local.get $u7) (local.get $ah)))))
  (local.set $va
    (f64x2.add (f64x2.mul (f64x2.mul (local.get $u5) (local.get $a)) (local.get $ka))
      (f64x2.mul (local.get $u7) (f64x2.add (local.get $h) (f64x2.mul (local.get $aa) (local.get $kb))))))
  (local.set $vc
    (f64x2.mul (f64x2.mul (v128.const f64x2 -4.0 -4.0) (local.get $c))
      (f64x2.add (f64x2.mul (local.get $u5) (local.get $k2))
        (f64x2.mul (f64x2.mul (local.get $u7) (local.get $a)) (local.get $k4)))))
  (local.set $vr
    (f64x2.sub
      (f64x2.sub
        (f64x2.mul (v128.const f64x2 2.0 2.0)
          (f64x2.add (f64x2.mul (local.get $u5) (local.get $kc))
            (f64x2.mul (f64x2.mul (local.get $u7) (local.get $a)) (local.get $kd))))
        (f64x2.mul (local.get $u7) (f64x2.mul (v128.const f64x2 5.0 5.0) (local.get $p))))
      (f64x2.mul (f64x2.mul (f64x2.mul (v128.const f64x2 7.0 7.0) (local.get $u7)) (local.get $i2)) (local.get $ah))))
  (local.set $g2x
    (f64x2.add (f64x2.add (f64x2.mul (local.get $va) (local.get $zx)) (f64x2.mul (local.get $vc) (local.get $mx)))
      (f64x2.mul (local.get $vr) (local.get $xx))))
  (local.set $zsx (f64x2.add (local.get $zsx) (f64x2.mul (local.get $va) (local.get $xx))))
  (local.set $mmx (f64x2.add (local.get $mmx) (f64x2.mul (local.get $vc) (local.get $xx))))
  (local.set $alx (f64x2.add (local.get $alx) (local.get $g2x)))
  (local.set $g2y
    (f64x2.add (f64x2.add (f64x2.mul (local.get $va) (local.get $zy)) (f64x2.mul (local.get $vc) (local.get $my)))
      (f64x2.mul (local.get $vr) (local.get $xy))))
  (local.set $zsy (f64x2.add (local.get $zsy) (f64x2.mul (local.get $va) (local.get $xy))))
  (local.set $mmy (f64x2.add (local.get $mmy) (f64x2.mul (local.get $vc) (local.get $xy))))
  (local.set $aly (f64x2.add (local.get $aly) (local.get $g2y)))
  (local.set $g2z
    (f64x2.add (f64x2.add (f64x2.mul (local.get $va) (local.get $zz)) (f64x2.mul (local.get $vc) (local.get $mz)))
      (f64x2.mul (local.get $vr) (local.get $xz))))
  (local.set $zsz (f64x2.add (local.get $zsz) (f64x2.mul (local.get $va) (local.get $xz))))
  (local.set $mmz (f64x2.add (local.get $mmz) (f64x2.mul (local.get $vc) (local.get $xz))))
  (local.set $alz (f64x2.add (local.get $alz) (local.get $g2z)))
  (local.set $e (f64.add (f64x2.extract_lane 0 (local.get $ve)) (f64x2.extract_lane 1 (local.get $ve))))
  (local.set $p0 (f64.load offset=24 (local.get $t)))
  (if (local.get $out)
    (then
      (return (f64.mul (local.get $p0) (f64.mul (f64.mul (local.get $sw) (local.get $dm)) (local.get $e))))))
  ;; the pushes: along the oxygens' line, on each axis and normal, and on the charges
  (local.set $x (f64.neg (f64.mul (local.get $p0) (f64.mul (local.get $sw) (local.get $dm)))))
  (local.set $h (f64x2.splat (local.get $x)))
  (local.set $u (f64x2.splat (f64.mul (local.get $x) (local.get $p1))))
  (local.set $x
    (f64.neg
      (f64.mul
        (f64.mul (local.get $p0)
          (f64.add (f64.mul (local.get $ds) (local.get $dm)) (f64.mul (local.get $sw) (local.get $dd))))
        (local.get $e))))
  (local.set $x (f64.div (f64.mul (local.get $x) (local.get $p1)) (local.get $r)))
  ;; what a water's charges meet stands in its own lane, what its sources meet in the other
  (local.set $zsx
    (f64x2.mul (local.get $h) (f64x2.sub (local.get $zsx) (f64x2.mul (local.get $dl) (local.get $alx)))))
  (local.set $mmx (f64x2.mul (local.get $h) (local.get $mmx)))
  (local.set $v (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $zsx) (local.get $zsx)))
  (local.set $hx (f64x2.add (f64x2.mul (local.get $h) (f64x2.mul (local.get $dl) (local.get $g0x))) (local.get $v)))
  (local.set $kx (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $mmx) (local.get $mmx)))
  (local.set $v (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $alx) (local.get $alx)))
  (local.set $wx (f64x2.splat (f64.mul (local.get $x) (local.get $dx))))
  (local.set $wx (f64x2.replace_lane 0 (local.get $wx) (f64.neg (f64x2.extract_lane 0 (local.get $wx)))))
  (local.set $ox (f64x2.add (f64x2.mul (local.get $u) (f64x2.sub (local.get $g0x) (local.get $v))) (local.get $wx)))
  (local.set $g1x (f64x2.mul (local.get $u) (local.get $g1x)))
  (local.set $g2x (f64x2.mul (local.get $u) (local.get $g2x)))
  (local.set $zsy
    (f64x2.mul (local.get $h) (f64x2.sub (local.get $zsy) (f64x2.mul (local.get $dl) (local.get $aly)))))
  (local.set $mmy (f64x2.mul (local.get $h) (local.get $mmy)))
  (local.set $v (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $zsy) (local.get $zsy)))
  (local.set $hy (f64x2.add (f64x2.mul (local.get $h) (f64x2.mul (local.get $dl) (local.get $g0y))) (local.get $v)))
  (local.set $ky (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $mmy) (local.get $mmy)))
  (local.set $v (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $aly) (local.get $aly)))
  (local.set $wy (f64x2.splat (f64.mul (local.get $x) (local.get $dy))))
  (local.set $wy (f64x2.replace_lane 0 (local.get $wy) (f64.neg (f64x2.extract_lane 0 (local.get $wy)))))
  (local.set $oy (f64x2.add (f64x2.mul (local.get $u) (f64x2.sub (local.get $g0y) (local.get $v))) (local.get $wy)))
  (local.set $g1y (f64x2.mul (local.get $u) (local.get $g1y)))
  (local.set $g2y (f64x2.mul (local.get $u) (local.get $g2y)))
  (local.set $zsz
    (f64x2.mul (local.get $h) (f64x2.sub (local.get $zsz) (f64x2.mul (local.get $dl) (local.get $alz)))))
  (local.set $mmz (f64x2.mul (local.get $h) (local.get $mmz)))
  (local.set $v (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $zsz) (local.get $zsz)))
  (local.set $hz (f64x2.add (f64x2.mul (local.get $h) (f64x2.mul (local.get $dl) (local.get $g0z))) (local.get $v)))
  (local.set $kz (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $mmz) (local.get $mmz)))
  (local.set $v (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $alz) (local.get $alz)))
  (local.set $wz (f64x2.splat (f64.mul (local.get $x) (local.get $dz))))
  (local.set $wz (f64x2.replace_lane 0 (local.get $wz) (f64.neg (f64x2.extract_lane 0 (local.get $wz)))))
  (local.set $oz (f64x2.add (f64x2.mul (local.get $u) (f64x2.sub (local.get $g0z) (local.get $v))) (local.get $wz)))
  (local.set $g1z (f64x2.mul (local.get $u) (local.get $g1z)))
  (local.set $g2z (f64x2.mul (local.get $u) (local.get $g2z)))
  ;; an axis or a normal turned is a push on the two hydrogens, given back at the oxygen
  (local.set $p
    (f64x2.add (f64x2.add (f64x2.mul (local.get $hx) (local.get $bx)) (f64x2.mul (local.get $hy) (local.get $by)))
      (f64x2.mul (local.get $hz) (local.get $bz))))
  (local.set $w (v128.load64_lane offset=88 1 (local.get $qj) (v128.load64_zero offset=88 (local.get $qi))))
  (local.set $hx (f64x2.mul (f64x2.sub (local.get $hx) (f64x2.mul (local.get $bx) (local.get $p))) (local.get $w)))
  (local.set $hy (f64x2.mul (f64x2.sub (local.get $hy) (f64x2.mul (local.get $by) (local.get $p))) (local.get $w)))
  (local.set $hz (f64x2.mul (f64x2.sub (local.get $hz) (f64x2.mul (local.get $bz) (local.get $p))) (local.get $w)))
  (local.set $p
    (f64x2.add (f64x2.add (f64x2.mul (local.get $kx) (local.get $nx)) (f64x2.mul (local.get $ky) (local.get $ny)))
      (f64x2.mul (local.get $kz) (local.get $nz))))
  (local.set $w (v128.load64_lane offset=120 1 (local.get $qj) (v128.load64_zero offset=120 (local.get $qi))))
  (local.set $kx (f64x2.mul (f64x2.sub (local.get $kx) (f64x2.mul (local.get $nx) (local.get $p))) (local.get $w)))
  (local.set $ky (f64x2.mul (f64x2.sub (local.get $ky) (f64x2.mul (local.get $ny) (local.get $p))) (local.get $w)))
  (local.set $kz (f64x2.mul (f64x2.sub (local.get $kz) (f64x2.mul (local.get $nz) (local.get $p))) (local.get $w)))
  (local.set $bx (v128.load64_lane offset=160 1 (local.get $qj) (v128.load64_zero offset=160 (local.get $qi))))
  (local.set $by (v128.load64_lane offset=168 1 (local.get $qj) (v128.load64_zero offset=168 (local.get $qi))))
  (local.set $bz (v128.load64_lane offset=176 1 (local.get $qj) (v128.load64_zero offset=176 (local.get $qi))))
  (local.set $xx
    (f64x2.add (local.get $hx)
      (f64x2.sub (f64x2.mul (local.get $by) (local.get $kz)) (f64x2.mul (local.get $bz) (local.get $ky)))))
  (local.set $xy
    (f64x2.add (local.get $hy)
      (f64x2.sub (f64x2.mul (local.get $bz) (local.get $kx)) (f64x2.mul (local.get $bx) (local.get $kz)))))
  (local.set $xz
    (f64x2.add (local.get $hz)
      (f64x2.sub (f64x2.mul (local.get $bx) (local.get $ky)) (f64x2.mul (local.get $by) (local.get $kx)))))
  (local.set $bx (v128.load64_lane offset=128 1 (local.get $qj) (v128.load64_zero offset=128 (local.get $qi))))
  (local.set $by (v128.load64_lane offset=136 1 (local.get $qj) (v128.load64_zero offset=136 (local.get $qi))))
  (local.set $bz (v128.load64_lane offset=144 1 (local.get $qj) (v128.load64_zero offset=144 (local.get $qi))))
  (local.set $hx
    (f64x2.add (local.get $hx)
      (f64x2.sub (f64x2.mul (local.get $ky) (local.get $bz)) (f64x2.mul (local.get $kz) (local.get $by)))))
  (local.set $hy
    (f64x2.add (local.get $hy)
      (f64x2.sub (f64x2.mul (local.get $kz) (local.get $bx)) (f64x2.mul (local.get $kx) (local.get $bz)))))
  (local.set $hz
    (f64x2.add (local.get $hz)
      (f64x2.sub (f64x2.mul (local.get $kx) (local.get $by)) (f64x2.mul (local.get $ky) (local.get $bx)))))
  (local.set $ox (f64x2.sub (local.get $ox) (f64x2.add (local.get $xx) (local.get $hx))))
  (local.set $xx (f64x2.add (local.get $xx) (local.get $g1x)))
  (local.set $hx (f64x2.add (local.get $hx) (local.get $g2x)))
  (local.set $oy (f64x2.sub (local.get $oy) (f64x2.add (local.get $xy) (local.get $hy))))
  (local.set $xy (f64x2.add (local.get $xy) (local.get $g1y)))
  (local.set $hy (f64x2.add (local.get $hy) (local.get $g2y)))
  (local.set $oz (f64x2.sub (local.get $oz) (f64x2.add (local.get $xz) (local.get $hz))))
  (local.set $xz (f64x2.add (local.get $xz) (local.get $g1z)))
  (local.set $hz (f64x2.add (local.get $hz) (local.get $g2z)))
  (local.set $t (global.get $SCR5))
  ;; into the pair's slab, i's atoms and then j's
  (v128.store offset=0 (local.get $t)
    (f64x2.add (v128.load offset=0 (local.get $t))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $ox) (local.get $oy))))
  (f64.store offset=16 (local.get $t)
    (f64.add (f64.load offset=16 (local.get $t)) (f64x2.extract_lane 0 (local.get $oz))))
  (v128.store offset=24 (local.get $t)
    (f64x2.add (v128.load offset=24 (local.get $t))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $xx) (local.get $xy))))
  (f64.store offset=40 (local.get $t)
    (f64.add (f64.load offset=40 (local.get $t)) (f64x2.extract_lane 0 (local.get $xz))))
  (v128.store offset=48 (local.get $t)
    (f64x2.add (v128.load offset=48 (local.get $t))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $hx) (local.get $hy))))
  (f64.store offset=64 (local.get $t)
    (f64.add (f64.load offset=64 (local.get $t)) (f64x2.extract_lane 0 (local.get $hz))))
  (v128.store offset=72 (local.get $t)
    (f64x2.add (v128.load offset=72 (local.get $t))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $ox) (local.get $oy))))
  (f64.store offset=88 (local.get $t)
    (f64.add (f64.load offset=88 (local.get $t)) (f64x2.extract_lane 1 (local.get $oz))))
  (v128.store offset=96 (local.get $t)
    (f64x2.add (v128.load offset=96 (local.get $t))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $xx) (local.get $xy))))
  (f64.store offset=112 (local.get $t)
    (f64.add (f64.load offset=112 (local.get $t)) (f64x2.extract_lane 1 (local.get $xz))))
  (v128.store offset=120 (local.get $t)
    (f64x2.add (v128.load offset=120 (local.get $t))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $hx) (local.get $hy))))
  (f64.store offset=136 (local.get $t)
    (f64.add (f64.load offset=136 (local.get $t)) (f64x2.extract_lane 1 (local.get $hz))))
  (local.set $w
    (f64x2.add
      (f64x2.add
        (f64x2.add (f64x2.add (f64x2.abs (local.get $ox)) (f64x2.abs (local.get $oy))) (f64x2.abs (local.get $oz)))
        (f64x2.add (f64x2.add (f64x2.abs (local.get $xx)) (f64x2.abs (local.get $xy))) (f64x2.abs (local.get $xz))))
      (f64x2.add (f64x2.add (f64x2.abs (local.get $hx)) (f64x2.abs (local.get $hy))) (f64x2.abs (local.get $hz)))))
  (f64.store offset=16 (global.get $XW5)
    (f64.add (f64.load offset=16 (global.get $XW5))
      (f64.add (f64x2.extract_lane 0 (local.get $w)) (f64x2.extract_lane 1 (local.get $w)))))
  (f64.mul (local.get $p0) (f64.mul (f64.mul (local.get $sw) (local.get $dm)) (local.get $e))))
