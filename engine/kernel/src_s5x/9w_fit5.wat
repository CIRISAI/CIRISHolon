;; =====================================================================================================
;; 9w_fit5.wat -- tier S5x, the fit of the molecule's law.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Two molecules push and pull on each other. A table holds sixty-five pairs of them, each pair in its own pose,
;;   with what the pair's energy is. This fragment reads that table and finds the numbers of a law that gives the
;;   energies back: how hard two balls push when they are near, how fast the push falls off, how deep two balls
;;   bind, and a smooth surface through the poses for the electron that crosses over. One call finds them all and
;;   files them as the third law of the bank. The next scene moves by that law.
;;
;; WHY IT EXISTS.
;;   It is the fifth step up from the hadron (briefs/CROSSING.md, brief 13): no constant of the molecule's law is
;;   typed. The kernel reads every one of them off the pairs it was handed. Tests T0, T1, T6, T8 and T9, gate5x.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms join to make a molecule."
;;   Straight line steps: none. Nothing here is drawn.
;;
;; LEAN.
;;   None: the fit is arithmetic on a declared table and claims no theorem.
;;
;; SPEC.    engine/kernel/briefs/CROSSING.md, B1 to B4.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/fit5.rs, `fit` and the steps of `Work`: `walls`, `exponent`,
;;          `table`, `contacts`, `rate`, `done`; src/water5/cross.rs, `Mirror`: `x_fit`, `x_const`, `x_site`,
;;          `x_knots`, `x_source`. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $XTAB5   0x5400400, 3,072 bytes, the table the term reads: n i32 @0, c0 f64 @8, beta @16, the box lo 4 f64 @32
;;            and rng 4 f64 @64, the tail's constant @96 and its four slopes @104, then five columns of 64 f64: the
;;            sites' four scaled coordinates @512, @1024, @1536, @2048 and the weights @2560, zeros past n.
;;   $XCON5   0x5401000, 1,024 bytes, what x_const reads: word k f64 @8 k, k under 48, then the five digests, i64
;;            @512 to @544. 0 to 5 the walls a, b of O-O, H-O, H-H; 6 to 8 the least distance of each class; 9 the
;;            walls' weighted square; 10 to 12 c0, its amplitude, its square; 13 the sites; 14 the largest spread of
;;            a site; 15 to 18 the contacts p, c of H-O and H-H; 19 their square; 20, 21 their caps; 22, 23 the
;;            table's deepest energy at the H-O walk's first and last separation; 24 to 27 beta, the pair that sets
;;            it, its f, its r2 - r1; 28, 29 the map's source and its q; 30 to 47 zero. Hartree and bohr.
;;   $XWORK5  0x5410000, 589,824 bytes, the work of a fit, laid below. A fit clears it first.
;;   Written but owned by others: refusals i32 @0, why i32 @4 and fitted i32 @8 of $XW5 (9x_cross5.wat); count i32
;;   @0 and record 2 @672 of the law's bank $LBANK5 (9k_law5.wat has the record's words).
;;   Read but owned by others: the map $XMAP5 (9y_map5x.wat): source i32 @12, q f64 @16, and row r at 64 + 160 r:
;;   the donor's O, H, H and the acceptor's, x, y, z each, eighteen f64 in bohr, then two numbers in hartree @144
;;   and @152; rows 0 to 63 the pairs of the fit, row 64 the pair held out, rows 65 to 112 the readings of the
;;   exclusion step. S4's exponential table $EXP4 (98_table4.wat): INV f64 @0, LN2HI @8, LN2LO @16, C2 to C5 @24 to
;;   @48, 128 rows of 16 bytes from @64: T f64 @0, Tlo @8. n5 @640 of $HEAD0 (99_water5.wat). Record 1 of $LBANK5.
;;
;; THE WORK AREA, in bytes from $XWORK5. The regions that a digest covers stand where the referee has them, so a
;; digest that differs is read word by word against `map5x --check --work`. The regions marked * are in no digest.
;;
;;   at        name  f64     holds
;;   0x00200   ROW   64    * a row times its weights
;;   0x00400   BR    64    * a site's square of the first scaled difference, at a walk's separation
;;   0x00600   BC    64    * the same with the second one's square added
;;   0x00800   BP    64    * the same with the third one's square added
;;   0x00A00   VN    16    * 0 to 8 a line's first readings, 12 the weights' sizes summed, 13 to 15 the best place
;;   0x00A80   FAR   16    * the nine distances to the acceptor 40 bohr on
;;   0x00B00   PL    41    * a line's 41 parts of its room
;;   0x01100   CH    64    * one rate's H-O sums at the 64 pairs
;;   0x01300   YV    48    * the readings of the exclusion step
;;   0x01480   WY    48    * their weights
;;   0x01600   DW    432   * their distances, nine a reading
;;   0x02380   SX    10224 * the walls' sums, 48 (71 c + i) + g: class, rate, reading
;;   0x16300   D     213     the normal matrix's diagonal, 71 c + i
;;   0x169A8   V     213     its right side, 71 c + i
;;   0x17050   X     15123   its three blocks (O-O, H-O), (O-O, H-H), (H-O, H-H), 5041 b + 71 i + j
;;   0x348E8   Q1    5041    the least weighted square over the H-H rates, 71 i + j
;;   0x3E680   R2    15123 * the weighted squares of two classes alone, laid as X
;;   0x5BF40   WP    64      the pairs' weights
;;   0x5C140   DE    64      their energies
;;   0x5C340   NX    64      their crossings, the sign turned
;;   0x5C540   DP    576     their distances, nine a pair
;;   0x5D740   YC    1024    their contacts' coordinates, 16 g + 4 k + j
;;   0x5F740   Q2    176     the weighted square at each rate of the exponent
;;   0x5FCC0   Y4    256     the shortest contact's coordinates, 4 g + j
;;   0x604C0   SI    64      the site of each pair
;;   0x606C0   VAL   64      the depth of each site
;;   0x608C0   SUM   64    * a site's sum; CNT 0x60AC0 its count, TOP 0x60CC0 its greatest, LOW 0x60EC0 its least,
;;                           RS 0x610C0 its separation, 64 each
;;   0x612C0   M     4830  * the table's system, 69 rows of 70, the right side after the unknowns
;;   0x6A9C0   SOL   72    * its solution
;;   0x6AC00   TAB   384     $XTAB5's bytes: lo 0x6AC20, rng 0x6AC40, the tail 0x6AC60, the sites' columns 0x6AE00,
;;                           0x6B000, 0x6B200, 0x6B400, the weights 0x6B600
;;   0x6B800   CON   128     $XCON5's bytes: word k at 8 k, the digests from 0x6BA00
;;   0x6BC00   T     64      what the field, the walls and the table leave of a pair, the sign turned
;;   0x6BE00   RH    128     the H-O walk's separations; UH 0x6C200 its potential
;;   0x6C600   RK    128     the H-H walk's; UK 0x6CA00
;;   0x6CE00   MH    176     H-O by its rate: the diagonal; VH 0x6D380 the right side; PH 0x6D900 the cap
;;   0x6DE80   MK    176     H-H's; VK 0x6E400; PK 0x6E980
;;   0x6EF00   Q4    176     the least weighted square over the H-H rates, by the H-O rate
;;   0x6F480   CK    11264 * the H-H sums, 64 j + g: rate, pair
;;   0x85480   BG    64      the rate each pair asks of the blend, 0.0 where it asks none
;;   0x85680   EV    144   * the exponentials along a walk
;;   0x85B00   TQ    72    * a row of 71: its weighted squares; A0 0x85D40, A1 0x85F80, A2 0x861C0 its amplitudes
;;   0x86400   CR    176   * one H-O rate against every H-H rate; SB 0x86980 the row's squares, XB 0x86F00 and
;;                           ZB 0x87480 its two amplitudes
;;
;; CALLS.     99_water5.wat: $m_zero, $m_copy, $m_fnv, $m_fnv_on. 9k_law5.wat: $l_exp. Reads the bases above.
;; CALLED BY. nothing.
;; EXPORTS.   x_fit, x_const, x_site, x_knots, x_source.
;; CERTIFIED. engine/kernel/S5X_RESULTS.md; pins5x.json, pins5x.sha256; gate5x.mjs, plants5x.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The parentheses of an expression are its order, and they are the referee's. A sum starts at 0.0 and takes its
;;   terms in ascending order. Two sums take two lanes: a row against a row ($xf_dot, $xf_dots) and the spline over
;;   the sites ($xf_spline, $xf_scan). They add the even places, the odd places, then the odd sum to the even one.
;;   Every other pair of lanes holds two rows, two rates or two places that share no number, so its bits are the
;;   scalar's. The first of equal squares wins. The five steps write $XWORK5 alone: a refused fit leaves the table,
;;   the constants and the bank as they were.
;;
;; THE LOOPS.
;;   A loop is tested at its bottom: its count is a constant over 0 or the number of the sites, of which there is one
;;   at the least. The few whose count is 0 for some pass are tested at the top, and say which pass has none.
;;
;; CONSTANTS.
;;   $xf_STEP 0.05 and $xf_NEAR 1e-9, below, stand in more than one function.
;;   0x1.47ae147ae147bp-6  0.02: the step of the rates of the crossing and of the contacts, one over bohr.
;;   0x1.47ae147ae147bp-8  0.005: the least size of a pair's energy in its weight, hartree.
;;   0x1.e67961b9db0cfp-11 9.278758e-4: what a walk rises by and is still admitted, kT at 293 K, hartree.
;;   0x1.19799812dea11p-40 1e-12: the least room of the azimuth.
;;   0x1.b7cdfd9d7bdbbp-34 1e-10: two contacts of one length, bohr.
;;   0x1.999999999999ap-6  0.025 and 0x1.999999999999ap-2 0.4: half a step of the part's grid; a line's bound.
;;   0x1.62e42fefa39efp-1  0.6931471805599453: ln 2, the logarithm's first guess at a power of two (fit5.rs, LN2).
;;   40.0                  the acceptor's shift in the field's far copy, bohr; and a line's 40 steps.
;;   0.5                   the end of a walk, bohr. 0.25: law 2's step over law 1's.
;;   10464 = 64 + 65 x 160 the exclusion's first row in the map. 72, 160: a row of nine distances and of the map.
;;   384 = 48 x 8, 27264 = 71 x 384: a rate's sums and a class's. 512 = 64 x 8: a rate's sums over the pairs.
;;   568 = 71 x 8, 40328 = 71 x 568: a row and a block of the normal matrix. 552 = 69 x 8: a row's last two places.
;;   560 = 70 x 8: a row of the table's system.
;;   -708.0, 127, 7, 1023, 52  S4's exponential in two lanes, as $l_exp has them (9k_law5.wat).
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; the constants of more than one function

;; 0x3FA999999999999A = 0.05: the step of the walls' rates, one over bohr; of a walk, bohr; of a grid's cosines
(global $xf_STEP f64 (f64.const 0x1.999999999999ap-5))
;; 0x3E112E0BE826D695 = 1e-9: the floor under a length, bohr; the distance in the box under which two sites are one;
;; what a bound on the spline keeps for the rounding, hartree
(global $xf_NEAR f64 (f64.const 0x1.12e0be826d695p-30))

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; $xf_refuse(code) -> i32: count a refused fit and keep its code (CROSSING.md B3; referee `Mirror::x_fit`).
;;   code: 1 a live scene, 2 the map's hash, 3 a system without a pivot.
;; Result: -1, what a refused x_fit returns. Reads and writes refusals; writes why.
(func $xf_refuse (param $code i32) (result i32)
  (i32.store offset=0 (global.get $XW5) (i32.add (i32.load offset=0 (global.get $XW5)) (i32.const 1)))  ;; refusals
  (i32.store offset=4 (global.get $XW5) (local.get $code))  ;; why
  (i32.const -1))

;; $xf_over(x, y) -> f64: the larger of two numbers, x on a tie (referee `over`). Reads and writes nothing.
(func $xf_over (param $x f64) (param $y f64) (result f64)
  (select (local.get $y) (local.get $x) (f64.lt (local.get $x) (local.get $y))))

;; $xf_under(x, y) -> f64: the smaller of two numbers, x on a tie (referee `under`). Reads and writes nothing.
(func $xf_under (param $x f64) (param $y f64) (result f64)
  (select (local.get $y) (local.get $x) (f64.gt (local.get $x) (local.get $y))))

;; $xf_held(x, most) -> f64: x held to 0.0 and most (referee `held`). Reads and writes nothing.
(func $xf_held (param $x f64) (param $most f64) (result f64)
  (call $xf_under (call $xf_over (local.get $x) (f64.const 0.0)) (local.get $most)))

;; $xf_b(i) -> f64: a wall's rate i of 71, (10 + i) 0.05, one over bohr (CROSSING.md B3 step 1; referee
;; `Work::walls`). Reads and writes nothing.
(func $xf_b (param $i i32) (result f64)
  (f64.mul (f64.convert_i32_s (i32.add (i32.const 10) (local.get $i))) (global.get $xf_STEP)))

;; $xf_c(i) -> f64: rate i of 176 of the crossing and of the contacts, (25 + i) 0.02, one over bohr (CROSSING.md B3
;; steps 2 and 4; referee `Work::exponent`, `Work::contacts`). Reads and writes nothing.
(func $xf_c (param $i i32) (result f64)
  (f64.mul (f64.convert_i32_s (i32.add (i32.const 25) (local.get $i))) (f64.const 0x1.47ae147ae147bp-6)))

;; $xf_from(c) -> i32: the first of class c's distances among a pair's nine, 0, 1 and 5 for O-O, H-O and H-H
;; (referee `FIRST`). Reads and writes nothing.
(func $xf_from (param $c i32) (result i32)
  (select (i32.sub (i32.shl (local.get $c) (i32.const 2)) (i32.const 3)) (i32.const 0) (local.get $c)))

;; $xf_many(c) -> i32: their number, 1, 4 and 4 (referee `COUNT`). Reads and writes nothing.
(func $xf_many (param $c i32) (result i32)
  (select (i32.const 4) (i32.const 1) (local.get $c)))

;; $xf_first(row, x) -> i32: the place of the first word of a row that equals x: the first of equal squares wins.
;;   row: the row's address. x: a number the row holds, so the walk ends.
;; Result: the place, from 0. Reads the row.
(func $xf_first (param $row i32) (param $x f64) (result i32)
  (local $k i32)
  ;; one pass: word k. The loop runs at least once, for the row holds x
  (loop $next
    (if (f64.ne (f64.load (i32.add (local.get $row) (i32.shl (local.get $k) (i32.const 3)))) (local.get $x))
      (then
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $next))))
  (local.get $k))

;; ---------------------------------------------------------------------------------------------
;; a pair's distances

;; $xf_dist(row, a, b, by) -> f64: the distance from the donor's site a to the acceptor's site b, the acceptor by
;; further on along x (CROSSING.md B3; referee `Work::dist`).
;;   row: a row of the map. a, b: 0 the oxygen, 1 and 2 the hydrogens. by: bohr.
;; Result: sqrt(((dx dx) + (dy dy)) + (dz dz)), bohr. Reads XMAP5.
(func $xf_dist (param $row i32) (param $a i32) (param $b i32) (param $by f64) (result f64)
  (local $p i32) (local $q i32) (local $dx f64) (local $dy f64) (local $dz f64)
  (local.set $p (i32.add (local.get $row) (i32.mul (local.get $a) (i32.const 24))))
  (local.set $q (i32.add (local.get $row) (i32.mul (local.get $b) (i32.const 24))))
  (local.set $dx
    (f64.sub (f64.load offset=0 (local.get $p)) (f64.add (f64.load offset=72 (local.get $q)) (local.get $by))))
  (local.set $dy (f64.sub (f64.load offset=8 (local.get $p)) (f64.load offset=80 (local.get $q))))
  (local.set $dz (f64.sub (f64.load offset=16 (local.get $p)) (f64.load offset=88 (local.get $q))))
  (f64.sqrt
    (f64.add
      (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
      (f64.mul (local.get $dz) (local.get $dz)))))

;; $xf_nine(row, by, at): the nine distances of a pair, to at: O-O, the donor's two H to the acceptor's O, the
;; donor's O to the acceptor's two H, the four H-H (CROSSING.md B3; referee `Work::nine`).
;;   row, by: as $xf_dist's. at: where the nine f64 land. Reads XMAP5.
;; Must not break: the order of the nine, which every sum over them takes.
(func $xf_nine (param $row i32) (param $by f64) (param $at i32)
  (f64.store offset=0 (local.get $at) (call $xf_dist (local.get $row) (i32.const 0) (i32.const 0) (local.get $by)))
  (f64.store offset=8 (local.get $at) (call $xf_dist (local.get $row) (i32.const 1) (i32.const 0) (local.get $by)))
  (f64.store offset=16 (local.get $at) (call $xf_dist (local.get $row) (i32.const 2) (i32.const 0) (local.get $by)))
  (f64.store offset=24 (local.get $at) (call $xf_dist (local.get $row) (i32.const 0) (i32.const 1) (local.get $by)))
  (f64.store offset=32 (local.get $at) (call $xf_dist (local.get $row) (i32.const 0) (i32.const 2) (local.get $by)))
  (f64.store offset=40 (local.get $at) (call $xf_dist (local.get $row) (i32.const 1) (i32.const 1) (local.get $by)))
  (f64.store offset=48 (local.get $at) (call $xf_dist (local.get $row) (i32.const 1) (i32.const 2) (local.get $by)))
  (f64.store offset=56 (local.get $at) (call $xf_dist (local.get $row) (i32.const 2) (i32.const 1) (local.get $by)))
  (f64.store offset=64 (local.get $at) (call $xf_dist (local.get $row) (i32.const 2) (i32.const 2) (local.get $by))))

;; ---------------------------------------------------------------------------------------------
;; the sums over the pairs and over the readings

;; $xf_times(a, b, n): a row times its weights, ROW = a b place by place, two at a time (referee `Work::times`).
;;   a, b: two rows of f64. n: their bytes, a multiple of 16 over 0. Writes ROW.
(func $xf_times (param $a i32) (param $b i32) (param $n i32)
  (local $t i32) (local $e i32)
  (local.set $t (global.get $XWORK5))
  (local.set $e (i32.add (local.get $t) (local.get $n)))
  ;; one pass: two places. n is over 0, so the loop runs at least once
  (loop $next
    (v128.store offset=0x200 (local.get $t)
      (f64x2.mul (v128.load (local.get $a)) (v128.load (local.get $b))))  ;; ROW
    (local.set $a (i32.add (local.get $a) (i32.const 16)))
    (local.set $b (i32.add (local.get $b) (i32.const 16)))
    (br_if $next
      (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 16))) (local.get $e)))))

;; $xf_dot(b, n) -> f64: ROW against a row, the sum of ROW b in two lanes (referee `Work::dot`).
;;   b: a row of f64. n: its bytes, a multiple of 16 over 0.
;; Result: the even places' sum plus the odd places', each from +0.0 in ascending order. Reads ROW.
;; Must not break: the two lanes and the order they are added in.
(func $xf_dot (param $b i32) (param $n i32) (result f64)
  (local $t i32) (local $e i32) (local $s v128)
  (local.set $t (global.get $XWORK5))
  (local.set $e (i32.add (local.get $t) (local.get $n)))
  ;; one pass: two places. n is over 0, so the loop runs at least once
  (loop $next
    (local.set $s
      (f64x2.add (local.get $s)
        (f64x2.mul (v128.load offset=0x200 (local.get $t)) (v128.load (local.get $b)))))  ;; ROW
    (local.set $b (i32.add (local.get $b) (i32.const 16)))
    (br_if $next
      (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 16))) (local.get $e))))
  (f64.add (f64x2.extract_lane 0 (local.get $s)) (f64x2.extract_lane 1 (local.get $s))))

;; $xf_dots(b, n, m, to): ROW against m rows that lie one after another, two rows at a time (referee `Work::dot`,
;; once a row).
;;   b: the first row. n: a row's bytes, a multiple of 16 over 0. m: the rows, 2 or more. to: where the m sums land.
;; Reads ROW. Writes m f64 at to.
;; Must not break: each sum is $xf_dot's. With an odd m the last two rows are m - 2 and m - 1, and row m - 2 lands
;; twice with the same bits.
(func $xf_dots (param $b i32) (param $n i32) (param $m i32) (param $to i32)
  (local $i i32) (local $t i32) (local $e i32) (local $p i32) (local $q i32) (local $x v128) (local $s v128)
  (local $z v128)
  (local.set $e (i32.add (global.get $XWORK5) (local.get $n)))
  (local.set $m (i32.sub (local.get $m) (i32.const 2)))
  ;; one pass: rows i and i + 1. The rows are two or more, so the loop runs at least once
  (loop $pair
    (local.set $p (i32.add (local.get $b) (i32.mul (local.get $i) (local.get $n))))
    (local.set $q (i32.add (local.get $p) (local.get $n)))
    (local.set $t (global.get $XWORK5))
    (local.set $s (v128.const i64x2 0 0))
    (local.set $z (v128.const i64x2 0 0))
    ;; one pass: two places of ROW against the two rows
    (loop $next
      (local.set $x (v128.load offset=0x200 (local.get $t)))  ;; ROW
      (local.set $s (f64x2.add (local.get $s) (f64x2.mul (local.get $x) (v128.load (local.get $p)))))
      (local.set $z (f64x2.add (local.get $z) (f64x2.mul (local.get $x) (v128.load (local.get $q)))))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (local.set $q (i32.add (local.get $q) (i32.const 16)))
      (br_if $next
        (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 16))) (local.get $e))))
    ;; the even sums plus the odd ones, row i's in lane 0
    (v128.store (i32.add (local.get $to) (i32.shl (local.get $i) (i32.const 3)))
      (f64x2.add
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $s) (local.get $z))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $s) (local.get $z))))
    (if (i32.lt_u (local.get $i) (local.get $m))
      (then
        (local.set $i (i32.add (local.get $i) (i32.const 2)))
        (if (i32.gt_u (local.get $i) (local.get $m)) (then (local.set $i (local.get $m))))
        (br $pair)))))

;; $xf_fall(at, stride, step, many, turn, n, c, to): how far a row of distances has fallen at the rate c: for each of
;; n rows the sum of e^(-(c d)) over its distances, from +0.0 in ascending order (CROSSING.md B3; referee
;; `Work::decay`, and the sums of `Work::exponent`). Rows g and g + 1 are the two lanes, and they share no number.
;;   at: row 0's first distance, bohr. stride: bytes from row to row. step: bytes from distance to distance. many:
;;   the distances a row. turn: 1 when each term is times (1 - cos) 0.5, the cosine 8 bytes past the distance, else
;;   0. n: the rows, over 0; with an odd n the row past the last is read and its sum lands past the others. c: the
;;   rate, one over bohr. to: where the sums land.
;; Reads EXP4. The exponential is $l_exp's line for line in two lanes, 0.0 at -708.0 and under.
;; Must not break: the lines' order, which is S4's; the sum's order.
(func $xf_fall (param $at i32) (param $stride i32) (param $step i32) (param $many i32) (param $turn i32)
  (param $n i32) (param $c f64) (param $to i32)
  (local $p i32) (local $q i32) (local $k i32) (local $e i32) (local $cv v128) (local $s v128) (local $x v128)
  (local $kd v128) (local $ki v128) (local $r v128) (local $a v128) (local $b v128) (local $t v128) (local $y v128)
  (local.set $cv (f64x2.splat (local.get $c)))
  (local.set $e (i32.add (local.get $to) (i32.shl (local.get $n) (i32.const 3))))
  ;; one pass: rows g and g + 1. n is over 0, so the loop runs at least once
  (loop $rows
    (local.set $p (local.get $at))
    (local.set $q (i32.add (local.get $at) (local.get $stride)))
    (local.set $k (local.get $many))
    (local.set $s (v128.const i64x2 0 0))
    ;; one pass: one distance of the two rows
    (loop $next
      (local.set $x
        (f64x2.neg
          (f64x2.mul (local.get $cv) (v128.load64_lane 1 (local.get $q) (v128.load64_zero (local.get $p))))))
      ;; x = (ki / 128) ln 2 + r: kd the nearest whole number to x INV, r what is left in two steps
      (local.set $kd (f64x2.nearest (f64x2.mul (local.get $x) (v128.load64_splat offset=0 (global.get $EXP4)))))
      (local.set $ki (i32x4.trunc_sat_f64x2_s_zero (local.get $kd)))
      (local.set $r
        (f64x2.sub
          (f64x2.sub (local.get $x) (f64x2.mul (local.get $kd) (v128.load64_splat offset=8 (global.get $EXP4))))
          (f64x2.mul (local.get $kd) (v128.load64_splat offset=16 (global.get $EXP4)))))
      ;; r + ((r r) (C2 + (r (C3 + (r (C4 + (r C5)))))))
      (local.set $r
        (f64x2.add (local.get $r)
          (f64x2.mul (f64x2.mul (local.get $r) (local.get $r))
            (f64x2.add (v128.load64_splat offset=24 (global.get $EXP4))
              (f64x2.mul (local.get $r)
                (f64x2.add (v128.load64_splat offset=32 (global.get $EXP4))
                  (f64x2.mul (local.get $r)
                    (f64x2.add (v128.load64_splat offset=40 (global.get $EXP4))
                      (f64x2.mul (local.get $r) (v128.load64_splat offset=48 (global.get $EXP4)))))))))))
      ;; row ki & 127 of each lane: T in t, Tlo in b; y = T + ((T r) + Tlo)
      (local.set $a
        (v128.load offset=64
          (i32.add (global.get $EXP4)
            (i32.shl (i32.and (i32x4.extract_lane 0 (local.get $ki)) (i32.const 127)) (i32.const 4)))))
      (local.set $b
        (v128.load offset=64
          (i32.add (global.get $EXP4)
            (i32.shl (i32.and (i32x4.extract_lane 1 (local.get $ki)) (i32.const 127)) (i32.const 4)))))
      (local.set $t (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b)))
      (local.set $b (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b)))
      (local.set $y
        (f64x2.add (local.get $t) (f64x2.add (f64x2.mul (local.get $t) (local.get $r)) (local.get $b))))
      ;; times 2 to the ki >> 7; 0.0 where x is -708.0 or under
      (local.set $y
        (v128.andnot
          (f64x2.mul (local.get $y)
            (i64x2.shl
              (i64x2.extend_low_i32x4_s
                (i32x4.add (i32x4.shr_s (local.get $ki) (i32.const 7)) (v128.const i32x4 1023 1023 1023 1023)))
              (i32.const 52)))
          (f64x2.le (local.get $x) (v128.const f64x2 -708.0 -708.0))))
      (if (local.get $turn)
        (then
          (local.set $y
            (f64x2.mul (local.get $y)
              (f64x2.mul
                (f64x2.sub (v128.const f64x2 1.0 1.0)
                  (v128.load64_lane offset=8 1 (local.get $q) (v128.load64_zero offset=8 (local.get $p))))
                (v128.const f64x2 0.5 0.5))))))
      (local.set $s (f64x2.add (local.get $s) (local.get $y)))
      (local.set $p (i32.add (local.get $p) (local.get $step)))
      (local.set $q (i32.add (local.get $q) (local.get $step)))
      (br_if $next (local.tee $k (i32.sub (local.get $k) (i32.const 1)))))
    (v128.store (local.get $to) (local.get $s))
    (local.set $at (i32.add (local.get $at) (i32.shl (local.get $stride) (i32.const 1))))
    (br_if $rows
      (i32.lt_u (local.tee $to (i32.add (local.get $to) (i32.const 16))) (local.get $e)))))

;; ---------------------------------------------------------------------------------------------
;; CROSSING.md B3 step 1: the walls

;; $xf_twos(block, i, syy): TWO CLASSES ALONE. One rate i of the block's first class against the 71 of its second: the
;; least weighted square, to R2, and the two amplitudes, none under 0, to A0 and A1 (referee `Work::two`). Rates j
;; and j + 1 are the two lanes.
;;   block: 0 O-O with H-O, 1 O-O with H-H, 2 H-O with H-H. i: the first class's rate. syy: the readings' own square.
;; Reads D, V, X. Writes row i of the block of R2, A0, A1.
;; Must not break: each expression's grouping. The square is infinite where there is no pivot. Of two amplitudes the
;; more negative is dropped, the first on a tie, and the other stands alone, at 0 or over.
(func $xf_twos (param $block i32) (param $i i32) (param $syy f64)
  (local $w i32) (local $r i32) (local $q i32) (local $t i32) (local $e i32) (local $s i32) (local $v0 f64)
  (local $y0 f64) (local $base f64) (local $u0 f64) (local $syys v128) (local $one v128) (local $onea v128)
  (local $x v128) (local $l v128) (local $d v128) (local $v v128) (local $piv v128) (local $z v128) (local $p0 v128)
  (local $p1 v128) (local $a v128) (local $at0 v128) (local $both v128) (local $low v128)
  (local.set $w (global.get $XWORK5))
  ;; the first class alone at rate i: its amplitude v0 (1 / d0), then its square
  (local.set $q
    (i32.add (local.get $w)
      (i32.add
        (i32.mul (i32.eq (local.get $block) (i32.const 2)) (i32.const 568))
        (i32.shl (local.get $i) (i32.const 3)))))
  (local.set $v0 (f64.load offset=0x169A8 (local.get $q)))  ;; V
  (local.set $u0 (f64.div (f64.const 1.0) (f64.load offset=0x16300 (local.get $q))))  ;; D
  (local.set $y0 (f64.mul (local.get $v0) (local.get $u0)))
  (local.set $base (f64.sub (local.get $syy) (f64.mul (local.get $v0) (local.get $y0))))
  (local.set $syys (f64x2.splat (local.get $syy)))
  (local.set $one (local.get $syys))
  (if (f64.ge (local.get $y0) (f64.const 0.0))
    (then
      (local.set $one (f64x2.splat (local.get $base)))
      (local.set $onea (f64x2.splat (local.get $y0)))))
  ;; r walks X and R2, q the second class's D and V, t the rows of 71
  (local.set $r
    (i32.add (local.get $w)
      (i32.add (i32.mul (local.get $block) (i32.const 40328)) (i32.mul (local.get $i) (i32.const 568)))))
  (local.set $q
    (i32.add (local.get $w) (select (i32.const 1136) (i32.const 568) (local.get $block))))
  (local.set $t (local.get $w))
  (local.set $e (i32.add (local.get $w) (i32.const 552)))
  ;; one pass: rates j and j + 1, the last pair 69 and 70, so that rate 69 lands twice with the same bits
  (loop $next
    (local.set $x (v128.load offset=0x17050 (local.get $r)))  ;; X
    (local.set $d (v128.load offset=0x16300 (local.get $q)))  ;; D
    (local.set $v (v128.load offset=0x169A8 (local.get $q)))  ;; V
    (local.set $l (f64x2.mul (local.get $x) (f64x2.splat (local.get $u0))))
    (local.set $piv (f64x2.sub (local.get $d) (f64x2.mul (local.get $l) (local.get $x))))
    (local.set $z (f64x2.sub (local.get $v) (f64x2.mul (local.get $l) (f64x2.splat (local.get $v0)))))
    (local.set $p1 (f64x2.div (local.get $z) (local.get $piv)))
    (local.set $p0 (f64x2.sub (f64x2.splat (local.get $y0)) (f64x2.mul (local.get $l) (local.get $p1))))
    ;; the second class alone: its amplitude v1 / d1, 0.0 where that is under 0
    (local.set $a (f64x2.div (local.get $v) (local.get $d)))
    (local.set $at0 (f64x2.ge (local.get $a) (v128.const f64x2 0.0 0.0)))
    (local.set $both
      (v128.and
        (f64x2.ge (local.get $p0) (v128.const f64x2 0.0 0.0))
        (f64x2.ge (local.get $p1) (v128.const f64x2 0.0 0.0))))
    (local.set $low (f64x2.le (local.get $p0) (local.get $p1)))
    (local.set $piv (f64x2.gt (local.get $piv) (v128.const f64x2 0.0 0.0)))
    (v128.store offset=0x3E680 (local.get $r)
      (v128.bitselect
        (v128.bitselect
          (f64x2.sub (f64x2.splat (local.get $base)) (f64x2.mul (local.get $z) (local.get $p1)))
          (v128.bitselect
            (v128.bitselect
              (f64x2.sub (local.get $syys) (f64x2.mul (local.get $v) (local.get $a)))
              (local.get $syys)
              (local.get $at0))
            (local.get $one)
            (local.get $low))
          (local.get $both))
        (v128.const f64x2 inf inf)
        (local.get $piv)))  ;; R2
    (v128.store offset=0x85D40 (local.get $t)
      (v128.and (local.get $piv)
        (v128.bitselect
          (local.get $p0)
          (v128.andnot (local.get $onea) (local.get $low))
          (local.get $both))))  ;; A0
    (v128.store offset=0x85F80 (local.get $t)
      (v128.and (local.get $piv)
        (v128.bitselect
          (local.get $p1)
          (v128.and (v128.and (local.get $a) (local.get $at0)) (local.get $low))
          (local.get $both))))  ;; A1
    (if (i32.lt_u (local.get $t) (local.get $e))
      (then
        (local.set $s
          (select (i32.const 8) (i32.const 16)
            (i32.eq (i32.sub (local.get $e) (local.get $t)) (i32.const 8))))
        (local.set $r (i32.add (local.get $r) (local.get $s)))
        (local.set $q (i32.add (local.get $q) (local.get $s)))
        (local.set $t (i32.add (local.get $t) (local.get $s)))
        (br $next)))))

;; $xf_threes(i, j, syy) -> f64: THREE CLASSES. Rates i of O-O and j of H-O against the 71 of H-H: the weighted square
;; of each triple, to TQ, its three amplitudes, to A0, A1 and A2, and the least square of the row (CROSSING.md B3
;; step 1; referee the triples of `Work::walls`). Rates k and k + 1 are the two lanes.
;;   i, j: the two rates. syy: the readings' own square.
;; Result: the least square, infinite where no triple has a pivot. Reads D, V, X, R2. Writes TQ, A0, A1, A2.
;; Must not break: each expression's grouping. Where an amplitude is under 0 the most negative is dropped, the first
;; on a tie, and the square is that of the two classes left; A0, A1 and A2 keep the three as they were solved.
(func $xf_threes (param $i i32) (param $j i32) (param $syy f64) (result f64)
  (local $w i32) (local $r i32) (local $q i32) (local $t i32) (local $e i32) (local $s i32) (local $u0 f64)
  (local $v0 f64) (local $y0 f64) (local $x01 f64) (local $l1 f64) (local $d1 f64) (local $z1 f64) (local $u1 f64)
  (local $y1 f64) (local $r1 v128) (local $r01 v128) (local $x02 v128) (local $l2 v128) (local $m v128)
  (local $m2 v128) (local $d2 v128) (local $z2 v128) (local $p0 v128) (local $p1 v128) (local $p2 v128)
  (local $sq v128) (local $least v128)
  (local.set $w (global.get $XWORK5))
  ;; r walks rate i's rows of the blocks, q rate j's, t the third class's D and V and the rows of 71
  (local.set $r (i32.add (local.get $w) (i32.mul (local.get $i) (i32.const 568))))
  (local.set $q (i32.add (local.get $w) (i32.mul (local.get $j) (i32.const 568))))
  (local.set $t (local.get $w))
  (local.set $e (i32.add (local.get $w) (i32.const 552)))
  ;; rows 0 and 1 of the elimination, the same for every k
  (local.set $s (i32.add (local.get $w) (i32.shl (local.get $i) (i32.const 3))))
  (local.set $v0 (f64.load offset=0x169A8 (local.get $s)))  ;; V, O-O
  (local.set $u0 (f64.div (f64.const 1.0) (f64.load offset=0x16300 (local.get $s))))  ;; D, O-O
  (local.set $y0 (f64.mul (local.get $v0) (local.get $u0)))
  (local.set $s (i32.add (local.get $r) (i32.shl (local.get $j) (i32.const 3))))
  (local.set $x01 (f64.load offset=0x17050 (local.get $s)))  ;; X, O-O with H-O
  (local.set $r01 (v128.load64_splat offset=0x3E680 (local.get $s)))  ;; R2, O-O with H-O
  (local.set $l1 (f64.mul (local.get $x01) (local.get $u0)))
  (local.set $s (i32.add (local.get $w) (i32.shl (local.get $j) (i32.const 3))))
  (local.set $d1
    (f64.sub (f64.load offset=0x16538 (local.get $s)) (f64.mul (local.get $l1) (local.get $x01))))  ;; D, H-O
  (local.set $z1
    (f64.sub (f64.load offset=0x16BE0 (local.get $s)) (f64.mul (local.get $l1) (local.get $v0))))  ;; V, H-O
  (if (i32.eqz (f64.gt (local.get $d1) (f64.const 0.0))) (then (return (f64.const inf))))
  (local.set $u1 (f64.div (f64.const 1.0) (local.get $d1)))
  (local.set $y1 (f64.mul (local.get $z1) (local.get $u1)))
  (local.set $r1
    (f64x2.splat
      (f64.sub
        (f64.sub (local.get $syy) (f64.mul (local.get $v0) (local.get $y0)))
        (f64.mul (local.get $z1) (local.get $y1)))))
  (local.set $least (v128.const f64x2 inf inf))
  ;; one pass: rates k and k + 1, the last pair 69 and 70, so that rate 69 lands twice with the same bits
  (loop $next
    (local.set $x02 (v128.load offset=0x20DD8 (local.get $r)))  ;; X, O-O with H-H
    (local.set $l2 (f64x2.mul (local.get $x02) (f64x2.splat (local.get $u0))))
    (local.set $m
      (f64x2.sub (v128.load offset=0x2AB60 (local.get $q))
        (f64x2.mul (f64x2.splat (local.get $l1)) (local.get $x02))))  ;; X, H-O with H-H
    (local.set $m2 (f64x2.mul (local.get $m) (f64x2.splat (local.get $u1))))
    (local.set $d2
      (f64x2.sub
        (f64x2.sub (v128.load offset=0x16770 (local.get $t)) (f64x2.mul (local.get $l2) (local.get $x02)))
        (f64x2.mul (local.get $m2) (local.get $m))))  ;; D, H-H
    (local.set $z2
      (f64x2.sub
        (f64x2.sub (v128.load offset=0x16E18 (local.get $t))
          (f64x2.mul (local.get $l2) (f64x2.splat (local.get $v0))))
        (f64x2.mul (local.get $m2) (f64x2.splat (local.get $z1)))))  ;; V, H-H
    ;; the three amplitudes, the last first
    (local.set $p2 (f64x2.div (local.get $z2) (local.get $d2)))
    (local.set $p1 (f64x2.sub (f64x2.splat (local.get $y1)) (f64x2.mul (local.get $m2) (local.get $p2))))
    (local.set $p0
      (f64x2.sub
        (f64x2.sub (f64x2.splat (local.get $y0)) (f64x2.mul (f64x2.splat (local.get $l1)) (local.get $p1)))
        (f64x2.mul (local.get $l2) (local.get $p2))))
    (v128.store offset=0x85D40 (local.get $t) (local.get $p0))  ;; A0
    (v128.store offset=0x85F80 (local.get $t) (local.get $p1))  ;; A1
    (v128.store offset=0x861C0 (local.get $t) (local.get $p2))  ;; A2
    ;; the square: the three's own where none is under 0, else that of the two left; infinite without a pivot
    (local.set $sq
      (v128.bitselect
        (v128.bitselect
          (f64x2.sub (local.get $r1) (f64x2.mul (local.get $z2) (local.get $p2)))
          (v128.bitselect
            (v128.load offset=0x52190 (local.get $q))  ;; R2, H-O with H-H
            (v128.bitselect
              (v128.load offset=0x48408 (local.get $r))  ;; R2, O-O with H-H
              (local.get $r01)
              (f64x2.le (local.get $p1) (local.get $p2)))
            (v128.and
              (f64x2.le (local.get $p0) (local.get $p1))
              (f64x2.le (local.get $p0) (local.get $p2))))
          (v128.and
            (v128.and
              (f64x2.ge (local.get $p0) (v128.const f64x2 0.0 0.0))
              (f64x2.ge (local.get $p1) (v128.const f64x2 0.0 0.0)))
            (f64x2.ge (local.get $p2) (v128.const f64x2 0.0 0.0))))
        (v128.const f64x2 inf inf)
        (f64x2.gt (local.get $d2) (v128.const f64x2 0.0 0.0))))
    (v128.store offset=0x85B00 (local.get $t) (local.get $sq))  ;; TQ
    (local.set $least (f64x2.pmin (local.get $least) (local.get $sq)))
    (if (i32.lt_u (local.get $t) (local.get $e))
      (then
        (local.set $s
          (select (i32.const 8) (i32.const 16)
            (i32.eq (i32.sub (local.get $e) (local.get $t)) (i32.const 8))))
        (local.set $r (i32.add (local.get $r) (local.get $s)))
        (local.set $q (i32.add (local.get $q) (local.get $s)))
        (local.set $t (i32.add (local.get $t) (local.get $s)))
        (br $next))))
  (call $xf_under (f64x2.extract_lane 0 (local.get $least)) (f64x2.extract_lane 1 (local.get $least))))

;; $xf_walls() -> i32: THE WALLS. Three amplitudes and three rates on the 48 readings of the exclusion step, by the
;; least weighted square over 71 rates a class (CROSSING.md B3 step 1; referee `Work::walls`).
;; Result: 1; 0 when no triple has a pivot. Reads XMAP5. Writes YV, WY, DW, SX, D, V, X, R2, Q1, CON 0 to 9 and
;; digest 0.
;; Must not break: the order of the triples, i then j then k; the strict comparison, by which the first of equal
;; squares wins. No amplitude is under 0.
(func $xf_walls (result i32)
  (local $w i32) (local $a i32) (local $b i32) (local $c i32) (local $p i32) (local $i i32) (local $j i32)
  (local $k i32) (local $g i32) (local $bi i32) (local $bj i32) (local $bk i32) (local $x f64) (local $least f64)
  (local $best f64) (local $syy f64) (local $a0 f64) (local $a1 f64) (local $a2 f64)
  (local.set $w (global.get $XWORK5))
  ;; 1. one pass: reading g, row 65 + g of the map: its nine distances, its number y in hartree, its weight 1/(y y)
  (local.set $a (i32.add (global.get $XMAP5) (i32.const 10464)))
  (loop $read
    (call $xf_nine (local.get $a) (f64.const 0.0)
      (i32.add (local.get $w) (i32.add (i32.const 0x1600) (i32.mul (local.get $g) (i32.const 72)))))  ;; DW
    (local.set $x (f64.load offset=144 (local.get $a)))
    (local.set $b (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 3))))
    (f64.store offset=0x1300 (local.get $b) (local.get $x))  ;; YV
    (f64.store offset=0x1480 (local.get $b)
      (f64.div (f64.const 1.0) (f64.mul (local.get $x) (local.get $x))))  ;; WY
    (local.set $a (i32.add (local.get $a) (i32.const 160)))
    (br_if $read (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (i32.const 48))))
  ;; 2. one pass: class c: its least distance over the readings, then its sums at the 71 rates
  (loop $class
    (local.set $a
      (i32.add (local.get $w)
        (i32.add (i32.const 0x1600) (i32.shl (call $xf_from (local.get $c)) (i32.const 3)))))  ;; DW
    (local.set $b (local.get $a))
    (local.set $p (call $xf_many (local.get $c)))
    (local.set $least (f64.const inf))
    (local.set $g (i32.const 0))
    ;; one pass: reading g
    (loop $of
      ;; one pass: its distance k
      (local.set $k (i32.const 0))
      (loop $next
        (local.set $x (f64.load (i32.add (local.get $b) (i32.shl (local.get $k) (i32.const 3)))))
        (if (f64.lt (local.get $x) (local.get $least)) (then (local.set $least (local.get $x))))
        (br_if $next (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $p))))
      (local.set $b (i32.add (local.get $b) (i32.const 72)))
      (br_if $of (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (i32.const 48))))
    (f64.store offset=0x6B830 (i32.add (local.get $w) (i32.shl (local.get $c) (i32.const 3)))
      (local.get $least))  ;; CON 6 + c
    (local.set $i (i32.const 0))
    ;; one pass: rate i
    (loop $rate
      (call $xf_fall (local.get $a) (i32.const 72) (i32.const 8) (local.get $p) (i32.const 0)
        (i32.const 48) (call $xf_b (local.get $i))
        (i32.add (local.get $w)
          (i32.add (i32.const 0x2380)
            (i32.add (i32.mul (local.get $c) (i32.const 27264)) (i32.mul (local.get $i) (i32.const 384))))))  ;; SX
      (br_if $rate (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 71))))
    (br_if $class (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (i32.const 3))))
  ;; 3. the normal matrix. One pass: class c at rate i, its place g = 71 c + i: the diagonal, the right side, and
  ;; its row of the block of each later class p, block c + p - 1
  (local.set $c (i32.const 0))
  (local.set $g (i32.const 0))
  (loop $class
    (local.set $i (i32.const 0))
    (loop $rate
      (local.set $a
        (i32.add (local.get $w) (i32.add (i32.const 0x2380) (i32.mul (local.get $g) (i32.const 384)))))  ;; SX
      (local.set $b (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 3))))
      (call $xf_times (i32.add (local.get $w) (i32.const 0x1480)) (local.get $a) (i32.const 384))  ;; WY
      (f64.store offset=0x16300 (local.get $b) (call $xf_dot (local.get $a) (i32.const 384)))  ;; D
      (f64.store offset=0x169A8 (local.get $b)
        (call $xf_dot (i32.add (local.get $w) (i32.const 0x1300)) (i32.const 384)))  ;; V, YV
      ;; one pass: a later class p; the last class has none
      (local.set $p (i32.add (local.get $c) (i32.const 1)))
      (block $laid
        (loop $lay
          (br_if $laid (i32.ge_u (local.get $p) (i32.const 3)))
          (call $xf_dots
            (i32.add (local.get $w) (i32.add (i32.const 0x2380) (i32.mul (local.get $p) (i32.const 27264))))  ;; SX
            (i32.const 384) (i32.const 71)
            (i32.add (local.get $w)
              (i32.add (i32.const 0x17050)
                (i32.add
                  (i32.mul (i32.sub (i32.add (local.get $c) (local.get $p)) (i32.const 1)) (i32.const 40328))
                  (i32.mul (local.get $i) (i32.const 568))))))  ;; X
          (local.set $p (i32.add (local.get $p) (i32.const 1)))
          (br $lay)))
      (local.set $g (i32.add (local.get $g) (i32.const 1)))
      (br_if $rate (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 71))))
    (br_if $class (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (i32.const 3))))
  (call $xf_times (i32.add (local.get $w) (i32.const 0x1480)) (i32.add (local.get $w) (i32.const 0x1300))
    (i32.const 384))  ;; WY, YV
  (local.set $syy (call $xf_dot (i32.add (local.get $w) (i32.const 0x1300)) (i32.const 384)))  ;; YV
  ;; 4. one pass: block b, and in it rate i: two classes alone
  (local.set $b (i32.const 0))
  (loop $block
    (local.set $i (i32.const 0))
    (loop $rate
      (call $xf_twos (local.get $b) (local.get $i) (local.get $syy))
      (br_if $rate (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 71))))
    (br_if $block (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 3))))
  ;; 5. the 357,911 triples. One pass: rates i and j, their 71 triples at once
  (local.set $best (f64.const inf))
  (local.set $a (local.get $w))
  (local.set $i (i32.const 0))
  (loop $first
    (local.set $j (i32.const 0))
    (loop $second
      (local.set $least (call $xf_threes (local.get $i) (local.get $j) (local.get $syy)))
      (f64.store offset=0x348E8 (local.get $a) (local.get $least))  ;; Q1
      ;; a row's least that is under the best so far: its first place, and its amplitudes as they were solved
      (if (f64.lt (local.get $least) (local.get $best))
        (then
          (local.set $best (local.get $least))
          (local.set $bi (local.get $i))
          (local.set $bj (local.get $j))
          (local.set $bk (call $xf_first (i32.add (local.get $w) (i32.const 0x85B00)) (local.get $least)))  ;; TQ
          (local.set $b (i32.add (local.get $w) (i32.shl (local.get $bk) (i32.const 3))))
          (local.set $a0 (f64.load offset=0x85D40 (local.get $b)))  ;; A0
          (local.set $a1 (f64.load offset=0x85F80 (local.get $b)))  ;; A1
          (local.set $a2 (f64.load offset=0x861C0 (local.get $b)))))  ;; A2
      (local.set $a (i32.add (local.get $a) (i32.const 8)))
      (br_if $second (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 71))))
    (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 71))))
  (if (i32.eqz (f64.lt (local.get $best) (f64.const inf))) (then (return (i32.const 0))))
  ;; 6. where the winner has an amplitude under 0, the most negative is 0.0 and the two left are their own system's
  (if
    (i32.eqz
      (i32.and
        (i32.and (f64.ge (local.get $a0) (f64.const 0.0)) (f64.ge (local.get $a1) (f64.const 0.0)))
        (f64.ge (local.get $a2) (f64.const 0.0))))
    (then
      (if (i32.and (f64.le (local.get $a0) (local.get $a1)) (f64.le (local.get $a0) (local.get $a2)))
        (then
          (call $xf_twos (i32.const 2) (local.get $bj) (local.get $syy))
          (local.set $b (i32.add (local.get $w) (i32.shl (local.get $bk) (i32.const 3))))
          (local.set $a0 (f64.const 0.0))
          (local.set $a1 (f64.load offset=0x85D40 (local.get $b)))  ;; A0
          (local.set $a2 (f64.load offset=0x85F80 (local.get $b))))  ;; A1
        (else
          (if (f64.le (local.get $a1) (local.get $a2))
            (then
              (call $xf_twos (i32.const 1) (local.get $bi) (local.get $syy))
              (local.set $b (i32.add (local.get $w) (i32.shl (local.get $bk) (i32.const 3))))
              (local.set $a0 (f64.load offset=0x85D40 (local.get $b)))  ;; A0
              (local.set $a1 (f64.const 0.0))
              (local.set $a2 (f64.load offset=0x85F80 (local.get $b))))  ;; A1
            (else
              (call $xf_twos (i32.const 0) (local.get $bi) (local.get $syy))
              (local.set $b (i32.add (local.get $w) (i32.shl (local.get $bj) (i32.const 3))))
              (local.set $a0 (f64.load offset=0x85D40 (local.get $b)))  ;; A0
              (local.set $a1 (f64.load offset=0x85F80 (local.get $b)))  ;; A1
              (local.set $a2 (f64.const 0.0))))))))
  (f64.store offset=0x6B800 (local.get $w) (local.get $a0))  ;; CON 0, a O-O
  (f64.store offset=0x6B808 (local.get $w) (call $xf_b (local.get $bi)))  ;; CON 1, b O-O
  (f64.store offset=0x6B810 (local.get $w) (local.get $a1))  ;; CON 2, a H-O
  (f64.store offset=0x6B818 (local.get $w) (call $xf_b (local.get $bj)))  ;; CON 3, b H-O
  (f64.store offset=0x6B820 (local.get $w) (local.get $a2))  ;; CON 4, a H-H
  (f64.store offset=0x6B828 (local.get $w) (call $xf_b (local.get $bk)))  ;; CON 5, b H-H
  (f64.store offset=0x6B848 (local.get $w) (local.get $best))  ;; CON 9, the weighted square
  ;; digest 0: D, V, X and Q1, 20,590 f64, then CON 0 to 9
  (i64.store offset=0x6BA00 (local.get $w)
    (call $m_fnv_on
      (call $m_fnv (i32.add (local.get $w) (i32.const 0x16300)) (i32.const 164720))
      (i32.add (local.get $w) (i32.const 0x6B800))
      (i32.const 80)))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; CROSSING.md B3 step 2: the crossing's exponent

;; $xf_long(x, y, z) -> f64: the length of a vector, 1e-9 at the least (referee `long`). Reads and writes nothing.
(func $xf_long (param $x f64) (param $y f64) (param $z f64) (result f64)
  (call $xf_over
    (f64.sqrt
      (f64.add
        (f64.add (f64.mul (local.get $x) (local.get $x)) (f64.mul (local.get $y) (local.get $y)))
        (f64.mul (local.get $z) (local.get $z))))
    (global.get $xf_NEAR)))

;; $xf_contact(row, k, at): the four coordinates of a pair's contact k, to at (CROSSING.md B4; referee
;; `Work::contact`): the length from the hydrogen to the oxygen it points at, bohr; the cosine at the hydrogen; the
;; contact's direction u along that oxygen's bisector; 2 (u n)(u n) + (u b)(u b) - 1.
;;   row: a row of the map. k: 0 and 1 the donor's hydrogens, 2 and 3 the acceptor's, where the two molecules change
;;   their parts. at: where the four f64 land. Reads XMAP5.
(func $xf_contact (param $row i32) (param $k i32) (param $at i32)
  (local $h i32) (local $o i32) (local $e i32) (local $len f64) (local $id f64) (local $ux f64) (local $uy f64)
  (local $uz f64) (local $dx f64) (local $dy f64) (local $dz f64) (local $ax f64) (local $ay f64) (local $az f64)
  (local $cd f64) (local $vx f64) (local $vy f64) (local $vz f64) (local $zx f64) (local $zy f64) (local $zz f64)
  (local $sx f64) (local $sy f64) (local $sz f64) (local $nx f64) (local $ny f64) (local $nz f64) (local $i f64)
  (local $p f64) (local $un f64)
  ;; the hydrogen h, the oxygen o it points at, and its own oxygen e
  (if (i32.lt_u (local.get $k) (i32.const 2))
    (then
      (local.set $h (i32.add (local.get $row) (i32.mul (i32.add (local.get $k) (i32.const 1)) (i32.const 24))))
      (local.set $o (i32.add (local.get $row) (i32.const 72)))
      (local.set $e (local.get $row)))
    (else
      (local.set $h (i32.add (local.get $row) (i32.mul (i32.add (local.get $k) (i32.const 2)) (i32.const 24))))
      (local.set $o (local.get $row))
      (local.set $e (i32.add (local.get $row) (i32.const 72)))))
  ;; the contact h - o, its length and its direction u
  (local.set $dx (f64.sub (f64.load offset=0 (local.get $h)) (f64.load offset=0 (local.get $o))))
  (local.set $dy (f64.sub (f64.load offset=8 (local.get $h)) (f64.load offset=8 (local.get $o))))
  (local.set $dz (f64.sub (f64.load offset=16 (local.get $h)) (f64.load offset=16 (local.get $o))))
  (local.set $len (call $xf_long (local.get $dx) (local.get $dy) (local.get $dz)))
  (local.set $id (f64.div (f64.const 1.0) (local.get $len)))
  (local.set $ux (f64.mul (local.get $dx) (local.get $id)))
  (local.set $uy (f64.mul (local.get $dy) (local.get $id)))
  (local.set $uz (f64.mul (local.get $dz) (local.get $id)))
  ;; the cosine at h between its own oxygen, e - h, and the other, o - h, held to -1 and 1
  (local.set $ax (f64.sub (f64.load offset=0 (local.get $e)) (f64.load offset=0 (local.get $h))))
  (local.set $ay (f64.sub (f64.load offset=8 (local.get $e)) (f64.load offset=8 (local.get $h))))
  (local.set $az (f64.sub (f64.load offset=16 (local.get $e)) (f64.load offset=16 (local.get $h))))
  (local.set $dx (f64.sub (f64.load offset=0 (local.get $o)) (f64.load offset=0 (local.get $h))))
  (local.set $dy (f64.sub (f64.load offset=8 (local.get $o)) (f64.load offset=8 (local.get $h))))
  (local.set $dz (f64.sub (f64.load offset=16 (local.get $o)) (f64.load offset=16 (local.get $h))))
  (local.set $cd
    (f64.div
      (f64.add
        (f64.add (f64.mul (local.get $ax) (local.get $dx)) (f64.mul (local.get $ay) (local.get $dy)))
        (f64.mul (local.get $az) (local.get $dz)))
      (f64.mul
        (call $xf_long (local.get $ax) (local.get $ay) (local.get $az))
        (call $xf_long (local.get $dx) (local.get $dy) (local.get $dz)))))
  (local.set $cd (call $xf_under (call $xf_over (local.get $cd) (f64.const -1.0)) (f64.const 1.0)))
  ;; the arms v and z of the oxygen pointed at, their sum s, the bisector, and their product n, the normal
  (local.set $vx (f64.sub (f64.load offset=24 (local.get $o)) (f64.load offset=0 (local.get $o))))
  (local.set $vy (f64.sub (f64.load offset=32 (local.get $o)) (f64.load offset=8 (local.get $o))))
  (local.set $vz (f64.sub (f64.load offset=40 (local.get $o)) (f64.load offset=16 (local.get $o))))
  (local.set $zx (f64.sub (f64.load offset=48 (local.get $o)) (f64.load offset=0 (local.get $o))))
  (local.set $zy (f64.sub (f64.load offset=56 (local.get $o)) (f64.load offset=8 (local.get $o))))
  (local.set $zz (f64.sub (f64.load offset=64 (local.get $o)) (f64.load offset=16 (local.get $o))))
  (local.set $sx (f64.add (local.get $vx) (local.get $zx)))
  (local.set $sy (f64.add (local.get $vy) (local.get $zy)))
  (local.set $sz (f64.add (local.get $vz) (local.get $zz)))
  (local.set $i (f64.div (f64.const 1.0) (call $xf_long (local.get $sx) (local.get $sy) (local.get $sz))))
  (local.set $p
    (f64.add
      (f64.add
        (f64.mul (local.get $ux) (f64.mul (local.get $sx) (local.get $i)))
        (f64.mul (local.get $uy) (f64.mul (local.get $sy) (local.get $i))))
      (f64.mul (local.get $uz) (f64.mul (local.get $sz) (local.get $i)))))
  (local.set $nx (f64.sub (f64.mul (local.get $vy) (local.get $zz)) (f64.mul (local.get $vz) (local.get $zy))))
  (local.set $ny (f64.sub (f64.mul (local.get $vz) (local.get $zx)) (f64.mul (local.get $vx) (local.get $zz))))
  (local.set $nz (f64.sub (f64.mul (local.get $vx) (local.get $zy)) (f64.mul (local.get $vy) (local.get $zx))))
  (local.set $i (f64.div (f64.const 1.0) (call $xf_long (local.get $nx) (local.get $ny) (local.get $nz))))
  (local.set $un
    (f64.add
      (f64.add
        (f64.mul (local.get $ux) (f64.mul (local.get $nx) (local.get $i)))
        (f64.mul (local.get $uy) (f64.mul (local.get $ny) (local.get $i))))
      (f64.mul (local.get $uz) (f64.mul (local.get $nz) (local.get $i)))))
  (f64.store offset=0 (local.get $at) (local.get $len))
  (f64.store offset=8 (local.get $at) (local.get $cd))
  (f64.store offset=16 (local.get $at) (local.get $p))
  (f64.store offset=24 (local.get $at)
    (f64.sub
      (f64.add
        (f64.mul (f64.mul (f64.const 2.0) (local.get $un)) (local.get $un))
        (f64.mul (local.get $p) (local.get $p)))
      (f64.const 1.0))))

;; $xf_exponent() -> i32: THE CROSSING'S EXPONENT. One amplitude on the sum over a pair's four contacts of
;; e^(-(c r)) times (1 - cos) / 2, at 176 rates: the rate with the least weighted square is c0 (CROSSING.md B3
;; step 2; referee `Work::exponent`).
;; Result: 1; 0 when no square is a number. Reads XMAP5. Writes WP, DE, NX, DP, YC, Q2, CON 10 to 12 and digest 1.
;; Must not break: an amplitude under 0 is 0.0; the first of equal squares wins.
(func $xf_exponent (result i32)
  (local $w i32) (local $a i32) (local $b i32) (local $g i32) (local $k i32) (local $i i32) (local $wp i32)
  (local $ch i32) (local $x f64) (local $p f64) (local $c f64) (local $q f64) (local $best f64) (local $pv v128)
  (local.set $w (global.get $XWORK5))
  ;; 1. one pass: pair g, row g of the map: its distances, its weight 1/(size size), its energy, its crossing with
  ;; the sign turned, and its four contacts
  (local.set $a (i32.add (global.get $XMAP5) (i32.const 64)))
  (loop $read
    (call $xf_nine (local.get $a) (f64.const 0.0)
      (i32.add (local.get $w) (i32.add (i32.const 0x5C540) (i32.mul (local.get $g) (i32.const 72)))))  ;; DP
    (local.set $b (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 3))))
    (local.set $x (f64.load offset=144 (local.get $a)))
    (f64.store offset=0x5C140 (local.get $b) (local.get $x))  ;; DE
    (local.set $x (call $xf_over (f64.abs (local.get $x)) (f64.const 0x1.47ae147ae147bp-8)))
    (f64.store offset=0x5BF40 (local.get $b)
      (f64.div (f64.const 1.0) (f64.mul (local.get $x) (local.get $x))))  ;; WP
    (f64.store offset=0x5C340 (local.get $b) (f64.neg (f64.load offset=152 (local.get $a))))  ;; NX
    ;; one pass: contact k
    (local.set $k (i32.const 0))
    (loop $each
      (call $xf_contact (local.get $a) (local.get $k)
        (i32.add (local.get $w)
          (i32.add (i32.const 0x5D740)
            (i32.add (i32.shl (local.get $g) (i32.const 7)) (i32.shl (local.get $k) (i32.const 5))))))  ;; YC
      (br_if $each (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 4))))
    (local.set $a (i32.add (local.get $a) (i32.const 160)))
    (br_if $read (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (i32.const 64))))
  ;; 2. one pass: rate i: the sums at the pairs, the amplitude, what it leaves, and that one's weighted square
  (local.set $wp (i32.add (local.get $w) (i32.const 0x5BF40)))  ;; WP
  (local.set $ch (i32.add (local.get $w) (i32.const 0x1100)))  ;; CH
  (local.set $best (f64.const inf))
  (loop $rate
    (local.set $c (call $xf_c (local.get $i)))
    (call $xf_fall (i32.add (local.get $w) (i32.const 0x5D740)) (i32.const 128) (i32.const 32) (i32.const 4)
      (i32.const 1) (i32.const 64) (local.get $c) (local.get $ch))  ;; YC
    (call $xf_times (local.get $wp) (local.get $ch) (i32.const 512))
    (local.set $p
      (f64.div
        (call $xf_dot (i32.add (local.get $w) (i32.const 0x5C340)) (i32.const 512))  ;; NX
        (call $xf_dot (local.get $ch) (i32.const 512))))
    (if (i32.eqz (f64.gt (local.get $p) (f64.const 0.0))) (then (local.set $p (f64.const 0.0))))
    (local.set $pv (f64x2.splat (local.get $p)))
    (local.set $b (local.get $w))
    ;; one pass: pairs g and g + 1, NX - (p CH)
    (loop $leave
      (v128.store offset=0x1100 (local.get $b)
        (f64x2.sub (v128.load offset=0x5C340 (local.get $b))
          (f64x2.mul (local.get $pv) (v128.load offset=0x1100 (local.get $b)))))  ;; CH, NX
      (br_if $leave
        (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 16)))
          (i32.add (local.get $w) (i32.const 512)))))
    (call $xf_times (local.get $wp) (local.get $ch) (i32.const 512))
    (local.set $q (call $xf_dot (local.get $ch) (i32.const 512)))
    (f64.store offset=0x5F740 (i32.add (local.get $w) (i32.shl (local.get $i) (i32.const 3))) (local.get $q))  ;; Q2
    (if (f64.lt (local.get $q) (local.get $best))
      (then
        (local.set $best (local.get $q))
        (f64.store offset=0x6B850 (local.get $w) (local.get $c))  ;; CON 10, c0
        (f64.store offset=0x6B858 (local.get $w) (local.get $p))  ;; CON 11, its amplitude
        (f64.store offset=0x6B860 (local.get $w) (local.get $q))))  ;; CON 12, its weighted square
    (br_if $rate (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 176))))
  ;; digest 1: WP, DE, NX, DP, YC and Q2, 1,968 f64, then CON 10 to 12
  (i64.store offset=0x6BA08 (local.get $w)
    (call $m_fnv_on
      (call $m_fnv (local.get $wp) (i32.const 15744))
      (i32.add (local.get $w) (i32.const 0x6B850))
      (i32.const 24)))
  (f64.lt (local.get $best) (f64.const inf)))

;; ---------------------------------------------------------------------------------------------
;; CROSSING.md B3 step 3: the table

;; $xf_scaled(j, y) -> f64: coordinate j in the box, (y - lo) / rng (referee `Work::scaled`).
;;   j: the axis, 0 to 3. y: the coordinate, bohr on axis 0. Reads TAB's lo and rng.
(func $xf_scaled (param $j i32) (param $y f64) (result f64)
  (local $a i32)
  (local.set $a (i32.add (global.get $XWORK5) (i32.shl (local.get $j) (i32.const 3))))
  (f64.div
    (f64.sub (local.get $y) (f64.load offset=0x6AC20 (local.get $a)))  ;; lo
    (f64.load offset=0x6AC40 (local.get $a))))  ;; rng

;; $xf_span() -> i32: the bytes of a loop over the sites in two lanes: 8 a site, an even number of them. The place
;; past an odd number has weight 0.0. Reads CON 13.
(func $xf_span (result i32)
  (i32.shl
    (i32.and (i32.add (i32.trunc_f64_s (f64.load offset=0x6B868 (global.get $XWORK5))) (i32.const 1)) (i32.const -2))
    (i32.const 3)))

;; $xf_solve(size) -> i32: SOLVE A SYSTEM. The rows of M, 70 f64 each with the right side after the unknowns, by
;; elimination with the largest pivot of each column, the first on a tie (CROSSING.md B3 step 3; referee
;; `Work::solve`).
;;   size: the unknowns, 69 or under.
;; Result: 1; 0 without a pivot. Writes SOL. M holds the elimination after it.
;; Must not break: the pivot's rule; the order of the last sums, ascending from the right side. A row is taken in two
;; lanes from the even place at the pivot's column or before it. What that writes left of the next column is read by
;; nothing.
(func $xf_solve (param $size i32) (result i32)
  (local $m i32) (local $c i32) (local $r i32) (local $pc i32) (local $p i32) (local $q i32) (local $t i32)
  (local $j i32) (local $most f64) (local $f v128) (local $x v128) (local $s f64)
  (local.set $m (i32.add (global.get $XWORK5) (i32.const 0x612C0)))  ;; M
  ;; one pass: column c, its row at pc
  (loop $column
    (local.set $pc (i32.add (local.get $m) (i32.mul (local.get $c) (i32.const 560))))
    ;; the pivot: the row p at or under c whose entry in the column is the largest in size
    (local.set $p (local.get $pc))
    (local.set $most (f64.abs (f64.load (i32.add (local.get $pc) (i32.shl (local.get $c) (i32.const 3))))))
    ;; one pass: row r under it; the last column has none
    (local.set $r (i32.add (local.get $c) (i32.const 1)))
    (block $sought
      (loop $seek
        (br_if $sought (i32.ge_u (local.get $r) (local.get $size)))
        (local.set $q (i32.add (local.get $m) (i32.mul (local.get $r) (i32.const 560))))
        (local.set $s (f64.abs (f64.load (i32.add (local.get $q) (i32.shl (local.get $c) (i32.const 3))))))
        (if (f64.gt (local.get $s) (local.get $most))
          (then
            (local.set $most (local.get $s))
            (local.set $p (local.get $q))))
        (local.set $r (i32.add (local.get $r) (i32.const 1)))
        (br $seek)))
    (if (i32.eqz (f64.gt (local.get $most) (f64.const 0.0))) (then (return (i32.const 0))))
    ;; the pivot's row changes places with row c, whole
    (if (i32.ne (local.get $p) (local.get $pc))
      (then
        ;; one pass: two places of the 70
        (local.set $t (i32.const 0))
        (loop $change
          (local.set $x (v128.load (i32.add (local.get $pc) (local.get $t))))
          (v128.store (i32.add (local.get $pc) (local.get $t)) (v128.load (i32.add (local.get $p) (local.get $t))))
          (v128.store (i32.add (local.get $p) (local.get $t)) (local.get $x))
          (br_if $change (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 16))) (i32.const 560))))))
    ;; one pass: row r under it, less f times row c, to the right side
    (local.set $r (i32.add (local.get $c) (i32.const 1)))
    (block $cleared
      (loop $clear
        (br_if $cleared (i32.ge_u (local.get $r) (local.get $size)))
        (local.set $q (i32.add (local.get $m) (i32.mul (local.get $r) (i32.const 560))))
        (local.set $f
          (f64x2.splat
            (f64.div
              (f64.load (i32.add (local.get $q) (i32.shl (local.get $c) (i32.const 3))))
              (f64.load (i32.add (local.get $pc) (i32.shl (local.get $c) (i32.const 3)))))))
        (local.set $j (i32.shl (i32.and (local.get $c) (i32.const -2)) (i32.const 3)))
        (local.set $p (i32.add (local.get $pc) (local.get $j)))
        (local.set $t (i32.add (local.get $q) (i32.shl (local.get $size) (i32.const 3))))
        (local.set $q (i32.add (local.get $q) (local.get $j)))
        ;; one pass: two places. The right side is past the pivot's column, so the loop runs at least once
        (loop $next
          (v128.store (local.get $q)
            (f64x2.sub (v128.load (local.get $q)) (f64x2.mul (local.get $f) (v128.load (local.get $p)))))
          (local.set $p (i32.add (local.get $p) (i32.const 16)))
          (br_if $next (i32.le_u (local.tee $q (i32.add (local.get $q) (i32.const 16))) (local.get $t))))
        (local.set $r (i32.add (local.get $r) (i32.const 1)))
        (br $clear)))
    (br_if $column (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $size))))
  ;; the unknowns, the last first. One pass: unknown c, its row's right side less the known ones, over its pivot
  (loop $back
    (local.set $c (i32.sub (local.get $c) (i32.const 1)))
    (local.set $pc (i32.add (local.get $m) (i32.mul (local.get $c) (i32.const 560))))
    (local.set $s (f64.load (i32.add (local.get $pc) (i32.shl (local.get $size) (i32.const 3)))))
    ;; one pass: a known unknown j; the last one has none
    (local.set $j (i32.add (local.get $c) (i32.const 1)))
    (block $known
      (loop $next
        (br_if $known (i32.ge_u (local.get $j) (local.get $size)))
        (local.set $t (i32.shl (local.get $j) (i32.const 3)))
        (local.set $s
          (f64.sub (local.get $s)
            (f64.mul (f64.load (i32.add (local.get $pc) (local.get $t)))
              (f64.load offset=0x6A9C0 (i32.add (global.get $XWORK5) (local.get $t))))))  ;; SOL
        (local.set $j (i32.add (local.get $j) (i32.const 1)))
        (br $next)))
    (local.set $t (i32.shl (local.get $c) (i32.const 3)))
    (f64.store offset=0x6A9C0 (i32.add (global.get $XWORK5) (local.get $t))
      (f64.div (local.get $s) (f64.load (i32.add (local.get $pc) (local.get $t)))))  ;; SOL
    (br_if $back (local.get $c)))
  (i32.const 1))

;; $xf_table() -> i32: THE TABLE. The spline through the pairs' shortest contacts: the box, the sites, the weights
;; and the tail (CROSSING.md B3 step 3; referee `Work::table`).
;; Result: 1; 0 when an axis of the box has no width or the system has no pivot. Reads YC, NX, CON 10. Writes Y4, SI,
;; VAL, SUM, CNT, TOP, LOW, RS, M, SOL, TAB but beta, CON 13 and 14, digest 2.
;; Must not break: a pair nearer than 1e-9 to an earlier site joins the first such; the order of a site's sum, the
;; map's; the order of the system's rows, the sites and then the tail's five.
(func $xf_table (result i32)
  (local $w i32) (local $a i32) (local $b i32) (local $g i32) (local $j i32) (local $k i32) (local $n i32)
  (local $t i32) (local $e i32) (local $size i32) (local $lo f64) (local $hi f64) (local $y f64) (local $s0 f64)
  (local $s1 f64) (local $s2 f64) (local $s3 f64) (local $d0 f64) (local $d1 f64) (local $d2 f64) (local $d3 f64)
  (local $c0 f64) (local $spread f64) (local $v0 v128) (local $v1 v128) (local $v2 v128) (local $v3 v128)
  (local $d v128) (local $q v128)
  (local.set $w (global.get $XWORK5))
  ;; 1. one pass: pair g's shortest contact, the first on a tie, its four coordinates to Y4
  (loop $pair
    (local.set $a (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 7))))
    (local.set $b (local.get $a))
    ;; one pass: contact k against the shortest so far, whose words are at b
    (local.set $k (i32.const 1))
    (loop $each
      (local.set $t (i32.add (local.get $a) (i32.shl (local.get $k) (i32.const 5))))
      (if (f64.lt (f64.load offset=0x5D740 (local.get $t)) (f64.load offset=0x5D740 (local.get $b)))  ;; YC
        (then (local.set $b (local.get $t))))
      (br_if $each (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 4))))
    (local.set $t (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 5))))
    (v128.store offset=0x5FCC0 (local.get $t) (v128.load offset=0x5D740 (local.get $b)))  ;; Y4 0, 1
    (v128.store offset=0x5FCD0 (local.get $t) (v128.load offset=0x5D750 (local.get $b)))  ;; Y4 2, 3
    (br_if $pair (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (i32.const 64))))
  ;; 2. the box. One pass: axis j, its least and its greatest over the pairs
  (loop $axis
    (local.set $a (i32.add (local.get $w) (i32.shl (local.get $j) (i32.const 3))))
    (local.set $lo (f64.load offset=0x5FCC0 (local.get $a)))  ;; Y4
    (local.set $hi (local.get $lo))
    ;; one pass: pair g
    (local.set $g (i32.const 1))
    (loop $over
      (local.set $y (f64.load offset=0x5FCC0 (i32.add (local.get $a) (i32.shl (local.get $g) (i32.const 5)))))  ;; Y4
      (local.set $lo (call $xf_under (local.get $lo) (local.get $y)))
      (local.set $hi (call $xf_over (local.get $hi) (local.get $y)))
      (br_if $over (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (i32.const 64))))
    (f64.store offset=0x6AC20 (local.get $a) (local.get $lo))  ;; lo
    (f64.store offset=0x6AC40 (local.get $a) (f64.sub (local.get $hi) (local.get $lo)))  ;; rng
    (if (i32.eqz (f64.gt (local.get $hi) (local.get $lo))) (then (return (i32.const 0))))
    (br_if $axis (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 4))))
  ;; 3. the sites. One pass: pair g finds the first of the n sites nearer than 1e-9, or is site n itself
  (local.set $g (i32.const 0))
  (loop $pair
    (local.set $a (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 5))))
    (local.set $s0 (call $xf_scaled (i32.const 0) (f64.load offset=0x5FCC0 (local.get $a))))  ;; Y4
    (local.set $s1 (call $xf_scaled (i32.const 1) (f64.load offset=0x5FCC8 (local.get $a))))
    (local.set $s2 (call $xf_scaled (i32.const 2) (f64.load offset=0x5FCD0 (local.get $a))))
    (local.set $s3 (call $xf_scaled (i32.const 3) (f64.load offset=0x5FCD8 (local.get $a))))
    (local.set $y (f64.load offset=0x5C340 (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 3)))))  ;; NX
    ;; one pass: site t, its words at b
    (local.set $t (i32.const 0))
    (block $found
      (loop $seek
        (local.set $b (i32.add (local.get $w) (i32.shl (local.get $t) (i32.const 3))))
        (if (i32.eq (local.get $t) (local.get $n))
          (then
            ;; a new site: its four scaled coordinates, its separation, its greatest and its least
            (local.set $n (i32.add (local.get $n) (i32.const 1)))
            (f64.store offset=0x6AE00 (local.get $b) (local.get $s0))  ;; the sites' columns
            (f64.store offset=0x6B000 (local.get $b) (local.get $s1))
            (f64.store offset=0x6B200 (local.get $b) (local.get $s2))
            (f64.store offset=0x6B400 (local.get $b) (local.get $s3))
            (f64.store offset=0x610C0 (local.get $b) (f64.load offset=0x5FCC0 (local.get $a)))  ;; RS, Y4
            (f64.store offset=0x60CC0 (local.get $b) (local.get $y))  ;; TOP
            (f64.store offset=0x60EC0 (local.get $b) (local.get $y))  ;; LOW
            (br $found)))
        (local.set $d0 (f64.sub (local.get $s0) (f64.load offset=0x6AE00 (local.get $b))))
        (local.set $d1 (f64.sub (local.get $s1) (f64.load offset=0x6B000 (local.get $b))))
        (local.set $d2 (f64.sub (local.get $s2) (f64.load offset=0x6B200 (local.get $b))))
        (local.set $d3 (f64.sub (local.get $s3) (f64.load offset=0x6B400 (local.get $b))))
        (br_if $found
          (f64.lt
            (f64.sqrt
              (f64.add
                (f64.add
                  (f64.add (f64.mul (local.get $d0) (local.get $d0)) (f64.mul (local.get $d1) (local.get $d1)))
                  (f64.mul (local.get $d2) (local.get $d2)))
                (f64.mul (local.get $d3) (local.get $d3))))
            (global.get $xf_NEAR)))
        (local.set $t (i32.add (local.get $t) (i32.const 1)))
        (br $seek)))
    ;; the pair joins site t, whose words are at b
    (f64.store offset=0x608C0 (local.get $b)
      (f64.add (f64.load offset=0x608C0 (local.get $b)) (local.get $y)))  ;; SUM
    (f64.store offset=0x60AC0 (local.get $b)
      (f64.add (f64.load offset=0x60AC0 (local.get $b)) (f64.const 1.0)))  ;; CNT
    (f64.store offset=0x60CC0 (local.get $b)
      (call $xf_over (f64.load offset=0x60CC0 (local.get $b)) (local.get $y)))  ;; TOP
    (f64.store offset=0x60EC0 (local.get $b)
      (call $xf_under (f64.load offset=0x60EC0 (local.get $b)) (local.get $y)))  ;; LOW
    (f64.store offset=0x604C0 (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 3)))
      (f64.convert_i32_s (local.get $t)))  ;; SI
    (br_if $pair (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (i32.const 64))))
  ;; 4. one pass: site t's depth, the mean of its pairs' crossings, and the largest spread
  (local.set $t (i32.const 0))
  (loop $site
    (local.set $b (i32.add (local.get $w) (i32.shl (local.get $t) (i32.const 3))))
    (f64.store offset=0x606C0 (local.get $b)
      (f64.div (f64.load offset=0x608C0 (local.get $b)) (f64.load offset=0x60AC0 (local.get $b))))  ;; VAL, SUM, CNT
    (local.set $spread
      (call $xf_over (local.get $spread)
        (f64.sub (f64.load offset=0x60CC0 (local.get $b)) (f64.load offset=0x60EC0 (local.get $b)))))  ;; TOP, LOW
    (br_if $site (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 1))) (local.get $n))))
  (f64.store offset=0x6B868 (local.get $w) (f64.convert_i32_s (local.get $n)))  ;; CON 13, the sites
  (f64.store offset=0x6B870 (local.get $w) (local.get $spread))  ;; CON 14, the largest spread
  ;; 5. the system. One pass: site g's row, the cubes of its distances to the sites, then 1 and its coordinates, then
  ;; its depth times e^(c0 r)
  (local.set $c0 (f64.load offset=0x6B850 (local.get $w)))  ;; CON 10
  (local.set $size (i32.add (local.get $n) (i32.const 5)))
  (local.set $e (i32.add (local.get $w) (call $xf_span)))
  (local.set $g (i32.const 0))
  (loop $row
    (local.set $b (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 3))))
    (local.set $a (i32.add (local.get $w) (i32.mul (local.get $g) (i32.const 560))))
    (local.set $v0 (v128.load64_splat offset=0x6AE00 (local.get $b)))  ;; the sites' columns
    (local.set $v1 (v128.load64_splat offset=0x6B000 (local.get $b)))
    (local.set $v2 (v128.load64_splat offset=0x6B200 (local.get $b)))
    (local.set $v3 (v128.load64_splat offset=0x6B400 (local.get $b)))
    ;; one pass: sites t and t + 1: q the square of the distance, then q sqrt(q)
    (local.set $t (local.get $w))
    (local.set $k (local.get $a))
    (loop $next
      (local.set $d (f64x2.sub (local.get $v0) (v128.load offset=0x6AE00 (local.get $t))))
      (local.set $q (f64x2.mul (local.get $d) (local.get $d)))
      (local.set $d (f64x2.sub (local.get $v1) (v128.load offset=0x6B000 (local.get $t))))
      (local.set $q (f64x2.add (local.get $q) (f64x2.mul (local.get $d) (local.get $d))))
      (local.set $d (f64x2.sub (local.get $v2) (v128.load offset=0x6B200 (local.get $t))))
      (local.set $q (f64x2.add (local.get $q) (f64x2.mul (local.get $d) (local.get $d))))
      (local.set $d (f64x2.sub (local.get $v3) (v128.load offset=0x6B400 (local.get $t))))
      (local.set $q (f64x2.add (local.get $q) (f64x2.mul (local.get $d) (local.get $d))))
      (v128.store offset=0x612C0 (local.get $k) (f64x2.mul (local.get $q) (f64x2.sqrt (local.get $q))))  ;; M
      (local.set $k (i32.add (local.get $k) (i32.const 16)))
      (br_if $next (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 16))) (local.get $e))))
    (local.set $k (i32.add (local.get $a) (i32.shl (local.get $n) (i32.const 3))))
    (f64.store offset=0x612C0 (local.get $k) (f64.const 1.0))  ;; M, the tail's constant
    (f64.store offset=0x612C8 (local.get $k) (f64.load offset=0x6AE00 (local.get $b)))  ;; its four slopes
    (f64.store offset=0x612D0 (local.get $k) (f64.load offset=0x6B000 (local.get $b)))
    (f64.store offset=0x612D8 (local.get $k) (f64.load offset=0x6B200 (local.get $b)))
    (f64.store offset=0x612E0 (local.get $k) (f64.load offset=0x6B400 (local.get $b)))
    (f64.store offset=0x612E8 (local.get $k)
      (f64.mul (f64.load offset=0x606C0 (local.get $b))
        (call $l_exp (f64.mul (local.get $c0) (f64.load offset=0x610C0 (local.get $b))))))  ;; the right side, VAL, RS
    ;; the tail's five rows, turned: 1 and the site's coordinates in column g
    (local.set $k (i32.add (local.get $b) (i32.mul (local.get $n) (i32.const 560))))
    (f64.store offset=0x612C0 (local.get $k) (f64.const 1.0))  ;; M
    (f64.store offset=0x614F0 (local.get $k) (f64.load offset=0x6AE00 (local.get $b)))
    (f64.store offset=0x61720 (local.get $k) (f64.load offset=0x6B000 (local.get $b)))
    (f64.store offset=0x61950 (local.get $k) (f64.load offset=0x6B200 (local.get $b)))
    (f64.store offset=0x61B80 (local.get $k) (f64.load offset=0x6B400 (local.get $b)))
    (br_if $row (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (local.get $n))))
  (if (i32.eqz (call $xf_solve (local.get $size))) (then (return (i32.const 0))))
  ;; 6. the weights, the tail's five, n and c0
  (local.set $t (i32.shl (local.get $n) (i32.const 3)))
  (call $m_copy (i32.add (local.get $w) (i32.const 0x6B600)) (i32.add (local.get $w) (i32.const 0x6A9C0))
    (local.get $t))  ;; the weights, SOL
  (call $m_copy (i32.add (local.get $w) (i32.const 0x6AC60))
    (i32.add (local.get $w) (i32.add (i32.const 0x6A9C0) (local.get $t))) (i32.const 40))  ;; the tail, SOL
  (i32.store offset=0x6AC00 (local.get $w) (local.get $n))  ;; TAB's n
  (f64.store offset=0x6AC08 (local.get $w) (local.get $c0))  ;; TAB's c0
  ;; digest 2: Y4, SI and VAL, 384 f64, TAB, 384 f64, then CON 13 and 14
  (i64.store offset=0x6BA10 (local.get $w)
    (call $m_fnv_on
      (call $m_fnv_on
        (call $m_fnv (i32.add (local.get $w) (i32.const 0x5FCC0)) (i32.const 3072))
        (i32.add (local.get $w) (i32.const 0x6AC00))
        (i32.const 3072))
      (i32.add (local.get $w) (i32.const 0x6B868))
      (i32.const 16)))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; CROSSING.md B3 step 4: the contacts

;; $xf_spline(y) -> f64: the spline at four coordinates: the sum over the sites of w (q sqrt(q)), q the square of the
;; distance to the site in the box, then the tail (CROSSING.md B3 step 3; referee `Work::lay_r`, `lay_c`, `lay_p` and
;; `along`). Sites t and t + 1 are the two lanes.
;;   y: the address of four f64, a contact's coordinates (CROSSING.md B4).
;; Result: the crossing times e^(c0 r), the sign turned, hartree. Reads TAB.
;; Must not break: q's order, the axes ascending; the two lanes' sums, the even sites plus the odd ones; the tail's
;; order, its fourth slope last.
(func $xf_spline (param $y i32) (result f64)
  (local $w i32) (local $t i32) (local $e i32) (local $s0 f64) (local $s1 f64) (local $s2 f64) (local $s3 f64)
  (local $v0 v128) (local $v1 v128) (local $v2 v128) (local $v3 v128) (local $d v128) (local $q v128)
  (local $sum v128)
  (local.set $w (global.get $XWORK5))
  (local.set $s0 (call $xf_scaled (i32.const 0) (f64.load offset=0 (local.get $y))))
  (local.set $s1 (call $xf_scaled (i32.const 1) (f64.load offset=8 (local.get $y))))
  (local.set $s2 (call $xf_scaled (i32.const 2) (f64.load offset=16 (local.get $y))))
  (local.set $s3 (call $xf_scaled (i32.const 3) (f64.load offset=24 (local.get $y))))
  (local.set $v0 (f64x2.splat (local.get $s0)))
  (local.set $v1 (f64x2.splat (local.get $s1)))
  (local.set $v2 (f64x2.splat (local.get $s2)))
  (local.set $v3 (f64x2.splat (local.get $s3)))
  (local.set $t (local.get $w))
  (local.set $e (i32.add (local.get $w) (call $xf_span)))
  ;; one pass: two sites. There is a site, so the loop runs at least once
  (loop $next
    (local.set $d (f64x2.sub (local.get $v0) (v128.load offset=0x6AE00 (local.get $t))))
    (local.set $q (f64x2.mul (local.get $d) (local.get $d)))
    (local.set $d (f64x2.sub (local.get $v1) (v128.load offset=0x6B000 (local.get $t))))
    (local.set $q (f64x2.add (local.get $q) (f64x2.mul (local.get $d) (local.get $d))))
    (local.set $d (f64x2.sub (local.get $v2) (v128.load offset=0x6B200 (local.get $t))))
    (local.set $q (f64x2.add (local.get $q) (f64x2.mul (local.get $d) (local.get $d))))
    (local.set $d (f64x2.sub (local.get $v3) (v128.load offset=0x6B400 (local.get $t))))
    (local.set $q (f64x2.add (local.get $q) (f64x2.mul (local.get $d) (local.get $d))))
    (local.set $sum
      (f64x2.add (local.get $sum)
        (f64x2.mul (v128.load offset=0x6B600 (local.get $t))
          (f64x2.mul (local.get $q) (f64x2.sqrt (local.get $q))))))  ;; the weights
    (br_if $next (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 16))) (local.get $e))))
  (f64.add
    (f64.add (f64x2.extract_lane 0 (local.get $sum)) (f64x2.extract_lane 1 (local.get $sum)))
    (f64.add
      (f64.add
        (f64.add
          (f64.add (f64.load offset=0x6AC60 (local.get $w))
            (f64.mul (f64.load offset=0x6AC68 (local.get $w)) (local.get $s0)))
          (f64.mul (f64.load offset=0x6AC70 (local.get $w)) (local.get $s1)))
        (f64.mul (f64.load offset=0x6AC78 (local.get $w)) (local.get $s2)))
      (f64.mul (f64.load offset=0x6AC80 (local.get $w)) (local.get $s3)))))  ;; the tail

;; $xf_scan(head, a0, a1, b0, b1, d0, d1, step, best) -> f64: THE DEEPEST PLACE OF A GRID. The largest of best and of
;; the spline over 41 places an axis at one separation: the cosine at the hydrogen from a0 to a1, p, the contact along
;; the bisector, from b0 to b1, and the part s of what p leaves the azimuth, its room 1 - p p, from d0 to d1
;; (CROSSING.md B3 step 4; referee `Work::scan`).
;;   head: the tail's constant and its first slope times the scaled separation, whose squares stand in BR. step: the
;;   places of a line between two first readings, 5 or 20. best: what the grid has to pass.
;; Result: the largest. Reads BR, TAB, VN 12. Writes BC, BP, PL, VN 0 to 8; where a place passes best, VN 13 to 15
;; keep its cosine, its p and its azimuth.
;; A LINE is read at every step-th place first. Along it the spline's third derivative is 6 times the summed sizes of
;; the weights at the most. So a parabola through three places h apart is off by 0.385 of that sum times h cubed at
;; the most, and it rises over the largest of the three by an eighth of its bend at the most. The places between three
;; first readings are read where that bound is at the best so far or over it. A place left out is under the best, so
;; the answer is the whole grid's.
;; Must not break: the order of the places, planes, lines, first readings, then the windows; the strict comparison;
;; the spline's two lanes and its tail, as $xf_spline has them.
(func $xf_scan (param $head f64) (param $a0 f64) (param $a1 f64) (param $b0 f64) (param $b1 f64) (param $d0 f64)
  (param $d1 f64) (param $step i32) (param $best f64) (result f64)
  (local $w i32) (local $e i32) (local $t i32) (local $i i32) (local $j i32) (local $k i32) (local $v i32)
  (local $mid i32) (local $last i32) (local $first i32) (local $part f64) (local $c f64) (local $p f64) (local $q f64)
  (local $s f64) (local $hc f64) (local $hp f64) (local $pp f64) (local $room f64) (local $h f64) (local $slack f64)
  (local $top f64) (local $bend f64) (local $f0 f64) (local $f1 f64) (local $f2 f64) (local $sv v128) (local $d v128)
  (local $u v128) (local $sum v128)
  (local.set $w (global.get $XWORK5))
  (local.set $e (i32.add (local.get $w) (call $xf_span)))
  (local.set $part (f64.sub (local.get $d1) (local.get $d0)))
  ;; one pass: part k of a line's 41, d0 + ((part k) / 40) held to 0 and 1
  (loop $parts
    (f64.store offset=0xB00 (i32.add (local.get $w) (i32.shl (local.get $k) (i32.const 3)))
      (call $xf_held
        (f64.add (local.get $d0)
          (f64.div (f64.mul (local.get $part) (f64.convert_i32_s (local.get $k))) (f64.const 40.0)))
        (f64.const 1.0)))  ;; PL
    (br_if $parts (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 41))))
  ;; one pass: plane i, the cosine c; the squares of the second axis are added to BR's
  (loop $plane
    (local.set $c
      (f64.add (local.get $a0)
        (f64.div (f64.mul (f64.sub (local.get $a1) (local.get $a0)) (f64.convert_i32_s (local.get $i)))
          (f64.const 40.0))))
    (local.set $s (call $xf_scaled (i32.const 1) (local.get $c)))
    (local.set $sv (f64x2.splat (local.get $s)))
    ;; one pass: two sites
    (local.set $t (local.get $w))
    (loop $lay
      (local.set $d (f64x2.sub (local.get $sv) (v128.load offset=0x6B000 (local.get $t))))
      (v128.store offset=0x600 (local.get $t)
        (f64x2.add (v128.load offset=0x400 (local.get $t)) (f64x2.mul (local.get $d) (local.get $d))))  ;; BC, BR
      (br_if $lay (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 16))) (local.get $e))))
    (local.set $hc
      (f64.add (local.get $head) (f64.mul (f64.load offset=0x6AC70 (local.get $w)) (local.get $s))))  ;; the tail
    ;; one pass: line j, the direction p; the squares of the third axis are added to BC's
    (local.set $j (i32.const 0))
    (loop $line
      (local.set $p
        (f64.add (local.get $b0)
          (f64.div (f64.mul (f64.sub (local.get $b1) (local.get $b0)) (f64.convert_i32_s (local.get $j)))
            (f64.const 40.0))))
      (local.set $s
        (f64.div
          (f64.sub (local.get $p) (f64.load offset=0x6AC30 (local.get $w)))  ;; lo of the third axis
          (f64.load offset=0x6AC50 (local.get $w))))  ;; its rng
      (local.set $sv (f64x2.splat (local.get $s)))
      ;; one pass: two sites
      (local.set $t (local.get $w))
      (loop $lay
        (local.set $d (f64x2.sub (local.get $sv) (v128.load offset=0x6B200 (local.get $t))))
        (v128.store offset=0x800 (local.get $t)
          (f64x2.add (v128.load offset=0x600 (local.get $t)) (f64x2.mul (local.get $d) (local.get $d))))  ;; BP, BC
        (br_if $lay (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 16))) (local.get $e))))
      (local.set $hp
        (f64.add (local.get $hc) (f64.mul (f64.load offset=0x6AC78 (local.get $w)) (local.get $s))))  ;; the tail
      (local.set $pp (f64.mul (local.get $p) (local.get $p)))
      (local.set $room (f64.sub (f64.const 1.0) (local.get $pp)))
      (if (f64.lt (local.get $room) (f64.const 0.0)) (then (local.set $room (f64.const 0.0))))
      (local.set $k (i32.const 0))
      (local.set $v (i32.const 0))
      (local.set $first (i32.const 1))
      (block $lined
        ;; one pass: place k of the line, its azimuth q = ((2 s) room + p p) - 1
        (loop $place
          (local.set $q
            (f64.sub
              (f64.add
                (f64.mul
                  (f64.mul (f64.const 2.0)
                    (f64.load offset=0xB00 (i32.add (local.get $w) (i32.shl (local.get $k) (i32.const 3)))))  ;; PL
                  (local.get $room))
                (local.get $pp))
              (f64.const 1.0)))
          (local.set $s
            (f64.div
              (f64.sub (local.get $q) (f64.load offset=0x6AC38 (local.get $w)))  ;; lo of the fourth axis
              (f64.load offset=0x6AC58 (local.get $w))))  ;; its rng
          (local.set $sv (f64x2.splat (local.get $s)))
          (local.set $sum (v128.const i64x2 0 0))
          (local.set $t (local.get $w))
          ;; one pass: two sites. The fit's time is here
          (loop $site
            (local.set $d (f64x2.sub (local.get $sv) (v128.load offset=0x6B400 (local.get $t))))
            (local.set $u
              (f64x2.add (v128.load offset=0x800 (local.get $t)) (f64x2.mul (local.get $d) (local.get $d))))  ;; BP
            (local.set $sum
              (f64x2.add (local.get $sum)
                (f64x2.mul (v128.load offset=0x6B600 (local.get $t))
                  (f64x2.mul (local.get $u) (f64x2.sqrt (local.get $u))))))  ;; the weights
            (br_if $site (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 16))) (local.get $e))))
          (local.set $s
            (f64.add
              (f64.add (f64x2.extract_lane 0 (local.get $sum)) (f64x2.extract_lane 1 (local.get $sum)))
              (f64.add (local.get $hp) (f64.mul (f64.load offset=0x6AC80 (local.get $w)) (local.get $s)))))
          (if (f64.gt (local.get $s) (local.get $best))
            (then
              (local.set $best (local.get $s))
              (f64.store offset=0xA68 (local.get $w) (local.get $c))  ;; VN 13
              (f64.store offset=0xA70 (local.get $w) (local.get $p))  ;; VN 14
              (f64.store offset=0xA78 (local.get $w) (local.get $q))))  ;; VN 15
          ;; the next place
          (if (local.get $first)
            (then
              ;; a first reading is kept, and the next stands step places on
              (f64.store offset=0xA00 (i32.add (local.get $w) (i32.shl (local.get $v) (i32.const 3)))
                (local.get $s))  ;; VN
              (local.set $v (i32.add (local.get $v) (i32.const 1)))
              (local.set $k (i32.add (local.get $k) (local.get $step)))
              (br_if $place (i32.le_u (local.get $k) (i32.const 40)))
              ;; the first readings stand: h is their spacing on the scaled axis, slack the bound with 1e-9 for the
              ;; rounding
              (local.set $first (i32.const 0))
              (local.set $v (i32.const 0))
              (local.set $h
                (f64.div
                  (f64.mul
                    (f64.mul (f64.const 2.0) (f64.mul (local.get $room) (local.get $part)))
                    (f64.div (f64.convert_i32_s (local.get $step)) (f64.const 40.0)))
                  (f64.load offset=0x6AC58 (local.get $w))))  ;; rng of the fourth axis
              (local.set $slack
                (f64.add
                  (f64.mul
                    (f64.mul (f64.const 0x1.999999999999ap-2) (f64.load offset=0xA60 (local.get $w)))  ;; VN 12
                    (f64.mul (f64.mul (local.get $h) (local.get $h)) (local.get $h)))
                  (global.get $xf_NEAR))))
            (else
              ;; inside a window the middle place stands read
              (local.set $k (i32.add (local.get $k) (i32.const 1)))
              (if (i32.eq (local.get $k) (local.get $mid))
                (then (local.set $k (i32.add (local.get $k) (i32.const 1)))))
              (br_if $place (i32.lt_u (local.get $k) (local.get $last)))))
          ;; one pass: the window over first readings v, v + 1 and v + 2
          (loop $window
            (local.set $last (i32.mul (i32.add (local.get $v) (i32.const 2)) (local.get $step)))
            (br_if $lined (i32.gt_u (local.get $last) (i32.const 40)))
            (local.set $mid (i32.sub (local.get $last) (local.get $step)))
            (local.set $t (i32.add (local.get $w) (i32.shl (local.get $v) (i32.const 3))))
            (local.set $f0 (f64.load offset=0xA00 (local.get $t)))  ;; VN
            (local.set $f1 (f64.load offset=0xA08 (local.get $t)))
            (local.set $f2 (f64.load offset=0xA10 (local.get $t)))
            (local.set $top (select (local.get $f1) (local.get $f0) (f64.lt (local.get $f0) (local.get $f1))))
            (local.set $top (select (local.get $f2) (local.get $top) (f64.lt (local.get $top) (local.get $f2))))
            (local.set $bend
              (f64.add (f64.sub (local.get $f1) (local.get $f0)) (f64.sub (local.get $f1) (local.get $f2))))
            (if (f64.gt (local.get $bend) (f64.const 0.0))
              (then (local.set $top (f64.add (local.get $top) (f64.mul (local.get $bend) (f64.const 0.125))))))
            (local.set $v (i32.add (local.get $v) (i32.const 2)))
            (if (f64.ge (f64.add (local.get $top) (local.get $slack)) (local.get $best))
              (then
                (local.set $k (i32.add (i32.sub (local.get $mid) (local.get $step)) (i32.const 1)))
                (br $place)))
            (br $window))))
      (br_if $line (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 41))))
    (br_if $plane (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 41))))
  (local.get $best))

;; $xf_deepest(r) -> f64: THE TABLE'S DEEPEST READING at a separation, the sign turned: the largest spline over 41
;; places an axis, then over 41 an axis inside one step of that best place, times e^(-(c0 r)) (CROSSING.md B3 step 4;
;; referee `Work::deepest`).
;;   r: the separation, bohr.
;; Result: hartree. Reads TAB, CON 10, VN 12. Writes BR and what $xf_scan writes.
;; Must not break: the finer grid holds the first one's best place, so it starts from that reading less 1e-9.
(func $xf_deepest (param $r f64) (result f64)
  (local $w i32) (local $t i32) (local $e i32) (local $s f64) (local $head f64) (local $best f64) (local $c f64)
  (local $p f64) (local $pp f64) (local $room f64) (local $sv v128) (local $d v128)
  (local.set $w (global.get $XWORK5))
  (local.set $s (call $xf_scaled (i32.const 0) (local.get $r)))
  (local.set $sv (f64x2.splat (local.get $s)))
  (local.set $t (local.get $w))
  (local.set $e (i32.add (local.get $w) (call $xf_span)))
  ;; one pass: two sites, the squares of the first axis. There is a site, so the loop runs at least once
  (loop $lay
    (local.set $d (f64x2.sub (local.get $sv) (v128.load offset=0x6AE00 (local.get $t))))
    (v128.store offset=0x400 (local.get $t) (f64x2.mul (local.get $d) (local.get $d)))  ;; BR
    (br_if $lay (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 16))) (local.get $e))))
  (local.set $head
    (f64.add (f64.load offset=0x6AC60 (local.get $w))
      (f64.mul (f64.load offset=0x6AC68 (local.get $w)) (local.get $s))))  ;; the tail
  (local.set $best
    (call $xf_scan (local.get $head) (f64.const -1.0) (f64.const 1.0) (f64.const -1.0) (f64.const 1.0)
      (f64.const 0.0) (f64.const 1.0) (i32.const 5) (f64.const -inf)))
  ;; the best place's cosine c, its p, and its part s of the room, from its azimuth
  (local.set $c (f64.load offset=0xA68 (local.get $w)))  ;; VN 13
  (local.set $p (f64.load offset=0xA70 (local.get $w)))  ;; VN 14
  (local.set $pp (f64.mul (local.get $p) (local.get $p)))
  (local.set $room (call $xf_over (f64.sub (f64.const 1.0) (local.get $pp)) (f64.const 0x1.19799812dea11p-40)))
  (local.set $s
    (call $xf_held
      (f64.div
        (f64.add (f64.sub (f64.load offset=0xA78 (local.get $w)) (local.get $pp)) (f64.const 1.0))  ;; VN 15
        (f64.mul (f64.const 2.0) (local.get $room)))
      (f64.const 1.0)))
  ;; the finer pass
  (local.set $best
    (call $xf_scan (local.get $head)
      (call $xf_over (f64.sub (local.get $c) (global.get $xf_STEP)) (f64.const -1.0))
      (call $xf_under (f64.add (local.get $c) (global.get $xf_STEP)) (f64.const 1.0))
      (call $xf_over (f64.sub (local.get $p) (global.get $xf_STEP)) (f64.const -1.0))
      (call $xf_under (f64.add (local.get $p) (global.get $xf_STEP)) (f64.const 1.0))
      (call $xf_over (f64.sub (local.get $s) (f64.const 0x1.999999999999ap-6)) (f64.const 0.0))
      (call $xf_under (f64.add (local.get $s) (f64.const 0x1.999999999999ap-6)) (f64.const 1.0))
      (i32.const 20)
      (f64.sub (local.get $best) (global.get $xf_NEAR))))
  (f64.mul (local.get $best)
    (call $l_exp (f64.neg (f64.mul (f64.load offset=0x6B850 (local.get $w)) (local.get $r))))))  ;; CON 10

;; $xf_walk(at, r) -> i32: THE WALK. The separations from a class's least distance down to 0.5 bohr by 0.05, to at
;; (CROSSING.md B3 step 4; referee `Work::walk`).
;;   at: where they land, room for 128. r: the first one, bohr.
;; Result: their number; 0 for more than 128. The last is 0.5 itself.
(func $xf_walk (param $at i32) (param $r f64) (result i32)
  (local $n i32)
  (f64.store (local.get $at) (local.get $r))
  (local.set $n (i32.const 1))
  ;; one pass: one step in
  (block $there
    (loop $next
      (br_if $there (f64.eq (local.get $r) (f64.const 0.5)))
      (if (i32.eq (local.get $n) (i32.const 128)) (then (return (i32.const 0))))
      (local.set $r (call $xf_over (f64.sub (local.get $r) (global.get $xf_STEP)) (f64.const 0.5)))
      (f64.store (i32.add (local.get $at) (i32.shl (local.get $n) (i32.const 3))) (local.get $r))
      (local.set $n (i32.add (local.get $n) (i32.const 1)))
      (br $next)))
  (local.get $n))

;; $xf_cap(r, u, n, c) -> f64: THE CAP. The amplitude a walk admits a contact of rate c: the least of
;; ((u(r) - u(r0)) + kT) / (e^(-(c r)) - e^(-(c r0))) over its separations past the first, and of u / e^(-(c r)) at
;; the last; 0.0 where that is under 0 (CROSSING.md B3 step 4; referee `Work::cap`).
;;   r, u: the walk's separations, bohr, and its potential, hartree. n: their number. c: one over bohr.
;; Result: hartree. Writes EV.
(func $xf_cap (param $r i32) (param $u i32) (param $n i32) (param $c f64) (result f64)
  (local $v i32) (local $i i32) (local $e0 f64) (local $u0 f64) (local $a f64) (local $least f64)
  (local.set $v (i32.add (global.get $XWORK5) (i32.const 0x85680)))  ;; EV
  (call $xf_fall (local.get $r) (i32.const 8) (i32.const 8) (i32.const 1) (i32.const 0) (local.get $n) (local.get $c)
    (local.get $v))
  (local.set $e0 (f64.load (local.get $v)))
  (local.set $u0 (f64.load (local.get $u)))
  (local.set $least (f64.const inf))
  (local.set $i (i32.const 8))
  (local.set $n (i32.shl (local.get $n) (i32.const 3)))
  ;; one pass: a separation past the first
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $a
        (f64.div
          (f64.add
            (f64.sub (f64.load (i32.add (local.get $u) (local.get $i))) (local.get $u0))
            (f64.const 0x1.e67961b9db0cfp-11))
          (f64.sub (f64.load (i32.add (local.get $v) (local.get $i))) (local.get $e0))))
      (if (f64.lt (local.get $a) (local.get $least)) (then (local.set $least (local.get $a))))
      (local.set $i (i32.add (local.get $i) (i32.const 8)))
      (br $next)))
  (local.set $n (i32.sub (local.get $n) (i32.const 8)))
  (call $xf_over
    (call $xf_under (local.get $least)
      (f64.div
        (f64.load (i32.add (local.get $u) (local.get $n)))
        (f64.load (i32.add (local.get $v) (local.get $n)))))
    (f64.const 0.0)))

;; $xf_boxes(i, syy) -> f64: THE BOX. H-O at rate i against the 176 rates of H-H: the least of the weighted square
;; over the box 0 <= x <= the cap of H-O, 0 <= z <= the cap of H-H, to SB, its two amplitudes, to XB and ZB, and the
;; least square of the row (CROSSING.md B3 step 4; referee `Work::boxed`). Rates j and j + 1 are the two lanes.
;;   i: the H-O rate. syy: what is left, its own weighted square.
;; Result: the least square. Reads MH, VH, PH, MK, VK, PK, CR. Writes SB, XB, ZB.
;; Must not break: the least of the whole plane where the box holds it, else the best of the box's four edges, x at 0
;; and at its cap, then z at 0 and at its cap, the first on a tie. An edge's least is held to the edge.
(func $xf_boxes (param $i i32) (param $syy f64) (result f64)
  (local $t i32) (local $stop i32) (local $e i32) (local $y v128) (local $mh v128) (local $vh v128) (local $ch v128)
  (local $mk v128) (local $vk v128) (local $ck v128) (local $m v128) (local $det v128) (local $px v128)
  (local $pz v128) (local $x v128) (local $z v128) (local $s v128) (local $take v128) (local $best v128)
  (local $bx v128) (local $bz v128) (local $least v128)
  (local.set $t (i32.add (global.get $XWORK5) (i32.shl (local.get $i) (i32.const 3))))
  (local.set $y (f64x2.splat (local.get $syy)))
  (local.set $mh (v128.load64_splat offset=0x6CE00 (local.get $t)))  ;; MH
  (local.set $vh (v128.load64_splat offset=0x6D380 (local.get $t)))  ;; VH
  (local.set $ch (v128.load64_splat offset=0x6D900 (local.get $t)))  ;; PH
  (local.set $least (v128.const f64x2 inf inf))
  (local.set $t (global.get $XWORK5))
  (local.set $stop (i32.add (local.get $t) (i32.const 1408)))
  ;; one pass: rates j and j + 1
  (loop $next
    (local.set $mk (v128.load offset=0x6DE80 (local.get $t)))  ;; MK
    (local.set $vk (v128.load offset=0x6E400 (local.get $t)))  ;; VK
    (local.set $ck (v128.load offset=0x6E980 (local.get $t)))  ;; PK
    (local.set $m (v128.load offset=0x86400 (local.get $t)))  ;; CR
    ;; the least of the whole plane
    (local.set $det
      (f64x2.sub (f64x2.mul (local.get $mh) (local.get $mk)) (f64x2.mul (local.get $m) (local.get $m))))
    (local.set $px
      (f64x2.div
        (f64x2.sub (f64x2.mul (local.get $vh) (local.get $mk)) (f64x2.mul (local.get $vk) (local.get $m)))
        (local.get $det)))
    (local.set $pz
      (f64x2.div
        (f64x2.sub (f64x2.mul (local.get $vk) (local.get $mh)) (f64x2.mul (local.get $vh) (local.get $m)))
        (local.get $det)))
    (local.set $best (v128.const f64x2 inf inf))
    (local.set $bx (v128.const i64x2 0 0))
    (local.set $bz (v128.const i64x2 0 0))
    (local.set $e (i32.const 0))
    ;; one pass: edge e, 0 to 3, and at 4 the plane's own place, which stands where the box holds it
    (loop $edge
      (if (i32.lt_u (local.get $e) (i32.const 2))
        (then
          (local.set $x (select (local.get $ch) (v128.const f64x2 0.0 0.0) (local.get $e)))
          (local.set $z
            (f64x2.pmin
              (f64x2.pmax
                (f64x2.div (f64x2.sub (local.get $vk) (f64x2.mul (local.get $m) (local.get $x))) (local.get $mk))
                (v128.const f64x2 0.0 0.0))
              (local.get $ck))))
        (else
          (if (i32.lt_u (local.get $e) (i32.const 4))
            (then
              (local.set $z
                (select (v128.const f64x2 0.0 0.0) (local.get $ck) (i32.eq (local.get $e) (i32.const 2))))
              (local.set $x
                (f64x2.pmin
                  (f64x2.pmax
                    (f64x2.div (f64x2.sub (local.get $vh) (f64x2.mul (local.get $m) (local.get $z))) (local.get $mh))
                    (v128.const f64x2 0.0 0.0))
                  (local.get $ch))))
            (else
              (local.set $x (local.get $px))
              (local.set $z (local.get $pz))))))
      ;; the square at x and z
      (local.set $s
        (f64x2.add
          (f64x2.add
            (f64x2.add
              (f64x2.sub (local.get $y)
                (f64x2.mul (v128.const f64x2 2.0 2.0)
                  (f64x2.add (f64x2.mul (local.get $x) (local.get $vh)) (f64x2.mul (local.get $z) (local.get $vk)))))
              (f64x2.mul (f64x2.mul (local.get $mh) (local.get $x)) (local.get $x)))
            (f64x2.mul
              (f64x2.mul (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $m)) (local.get $x))
              (local.get $z)))
          (f64x2.mul (f64x2.mul (local.get $mk) (local.get $z)) (local.get $z))))
      (local.set $take (f64x2.lt (local.get $s) (local.get $best)))
      (if (i32.eq (local.get $e) (i32.const 4))
        (then
          (local.set $take
            (v128.and
              (f64x2.gt (local.get $det) (v128.const f64x2 0.0 0.0))
              (v128.and
                (v128.and
                  (f64x2.ge (local.get $x) (v128.const f64x2 0.0 0.0))
                  (f64x2.le (local.get $x) (local.get $ch)))
                (v128.and
                  (f64x2.ge (local.get $z) (v128.const f64x2 0.0 0.0))
                  (f64x2.le (local.get $z) (local.get $ck))))))))
      (local.set $best (v128.bitselect (local.get $s) (local.get $best) (local.get $take)))
      (local.set $bx (v128.bitselect (local.get $x) (local.get $bx) (local.get $take)))
      (local.set $bz (v128.bitselect (local.get $z) (local.get $bz) (local.get $take)))
      (br_if $edge (i32.lt_u (local.tee $e (i32.add (local.get $e) (i32.const 1))) (i32.const 5))))
    (v128.store offset=0x86980 (local.get $t) (local.get $best))  ;; SB
    (v128.store offset=0x86F00 (local.get $t) (local.get $bx))  ;; XB
    (v128.store offset=0x87480 (local.get $t) (local.get $bz))  ;; ZB
    (local.set $least (f64x2.pmin (local.get $least) (local.get $best)))
    (br_if $next (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 16))) (local.get $stop))))
  (call $xf_under (f64x2.extract_lane 0 (local.get $least)) (f64x2.extract_lane 1 (local.get $least))))

;; $xf_contacts() -> i32: THE CONTACTS. Two amplitudes and two rates, H-O and H-H, on what the field, the walls and
;; the table leave of the pairs, under the caps of the two walks: the least weighted square over 176 rates a class
;; (CROSSING.md B3 step 4; referee `Work::contacts`).
;; Result: 1; 0 for a walk of more than 128 separations or when no square is a number. Reads XMAP5 and what the steps
;; before it wrote. Writes FAR, T, RH, UH, RK, UK, VN, MH, VH, PH, MK, VK, PK, CK, CR, Q4, CON 15 to 23, digest 3.
;; Must not break: the field's sum and the walls' over a pair's nine distances, in their order; the strict comparison,
;; by which the first of equal squares wins, the H-O rate first.
(func $xf_contacts (result i32)
  (local $w i32) (local $a i32) (local $b i32) (local $g i32) (local $c i32) (local $k i32) (local $m i32)
  (local $i i32) (local $nh i32) (local $nk i32) (local $wp i32) (local $ch i32) (local $rest i32) (local $q f64)
  (local $qo f64) (local $c0 f64) (local $qq f64) (local $field f64) (local $wall f64) (local $d f64) (local $r f64)
  (local $deep f64) (local $x f64) (local $syy f64) (local $least f64) (local $best f64)
  (local.set $w (global.get $XWORK5))
  (local.set $wp (i32.add (local.get $w) (i32.const 0x5BF40)))  ;; WP
  (local.set $ch (i32.add (local.get $w) (i32.const 0x1100)))  ;; CH
  (local.set $rest (i32.add (local.get $w) (i32.const 0x6BC00)))  ;; T
  (local.set $q (f64.load offset=16 (global.get $XMAP5)))  ;; the map's q
  (local.set $qo (f64.neg (f64.mul (f64.const 2.0) (local.get $q))))
  (local.set $c0 (f64.load offset=0x6B850 (local.get $w)))  ;; CON 10
  ;; 1. one pass: pair g: the field, less that of the acceptor 40 bohr on, the walls, the table; what they leave
  (loop $pair
    (call $xf_nine
      (i32.add (global.get $XMAP5) (i32.add (i32.const 64) (i32.mul (local.get $g) (i32.const 160))))
      (f64.const 40.0)
      (i32.add (local.get $w) (i32.const 0xA80)))  ;; FAR
    (local.set $a (i32.add (local.get $w) (i32.mul (local.get $g) (i32.const 72))))
    (local.set $b (local.get $w))
    (local.set $field (f64.const 0.0))
    (local.set $wall (f64.const 0.0))
    (local.set $c (i32.const 0))
    ;; one pass: class c, its charges' product qq and its wall's two words at k
    (loop $class
      (local.set $qq
        (select
          (f64.mul
            (select (local.get $q) (local.get $qo) (i32.eq (local.get $c) (i32.const 2)))
            (local.get $q))
          (f64.mul (local.get $qo) (local.get $qo))
          (local.get $c)))
      (local.set $k (i32.add (local.get $w) (i32.shl (local.get $c) (i32.const 4))))
      ;; one pass: one of its distances, at a, and the far copy's, at b
      (local.set $m (call $xf_many (local.get $c)))
      (loop $next
        (local.set $d (f64.load offset=0x5C540 (local.get $a)))  ;; DP
        (local.set $field
          (f64.add (local.get $field)
            (f64.mul (local.get $qq)
              (f64.sub
                (f64.div (f64.const 1.0) (local.get $d))
                (f64.div (f64.const 1.0) (f64.load offset=0xA80 (local.get $b)))))))  ;; FAR
        (local.set $wall
          (f64.add (local.get $wall)
            (f64.mul (f64.load offset=0x6B800 (local.get $k))
              (call $l_exp (f64.neg (f64.mul (f64.load offset=0x6B808 (local.get $k)) (local.get $d)))))))  ;; CON
        (local.set $a (i32.add (local.get $a) (i32.const 8)))
        (local.set $b (i32.add (local.get $b) (i32.const 8)))
        (br_if $next (local.tee $m (i32.sub (local.get $m) (i32.const 1)))))
      (br_if $class (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (i32.const 3))))
    (local.set $a
      (i32.add (local.get $w) (i32.add (i32.const 0x5FCC0) (i32.shl (local.get $g) (i32.const 5)))))  ;; Y4
    (local.set $deep
      (f64.mul (call $xf_spline (local.get $a))
        (call $l_exp (f64.neg (f64.mul (local.get $c0) (f64.load (local.get $a)))))))
    (local.set $b (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 3))))
    (f64.store offset=0x6BC00 (local.get $b)
      (f64.neg
        (f64.add
          (f64.sub (f64.sub (f64.load offset=0x5C140 (local.get $b)) (local.get $field)) (local.get $wall))
          (local.get $deep))))  ;; T, DE
    (br_if $pair (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (i32.const 64))))
  ;; 2. the two walks
  (local.set $nh
    (call $xf_walk
      (i32.add (local.get $w) (i32.const 0x6BE00)) (f64.load offset=0x6B838 (local.get $w))))  ;; RH, CON 7
  (local.set $nk
    (call $xf_walk
      (i32.add (local.get $w) (i32.const 0x6C600)) (f64.load offset=0x6B840 (local.get $w))))  ;; RK, CON 8
  (if (i32.eqz (i32.and (i32.ne (local.get $nh) (i32.const 0)) (i32.ne (local.get $nk) (i32.const 0))))
    (then (return (i32.const 0))))
  ;; the weights' sizes, for the lines' bound: one pass, one place of the 64
  (local.set $x (f64.const 0.0))
  (local.set $k (i32.const 0))
  (loop $size
    (local.set $x
      (f64.add (local.get $x)
        (f64.abs (f64.load offset=0x6B600 (i32.add (local.get $w) (i32.shl (local.get $k) (i32.const 3)))))))
    (br_if $size (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 64))))
  (f64.store offset=0xA60 (local.get $w) (local.get $x))  ;; VN 12
  ;; one pass: separation i of the H-O walk: the wall, less the table's deepest reading, less the charges' (2 q) q / r
  (local.set $i (i32.const 0))
  (loop $in
    (local.set $b (i32.add (local.get $w) (i32.shl (local.get $i) (i32.const 3))))
    (local.set $r (f64.load offset=0x6BE00 (local.get $b)))  ;; RH
    (local.set $deep (call $xf_deepest (local.get $r)))
    (f64.store offset=0x6C200 (local.get $b)
      (f64.sub
        (f64.sub
          (f64.mul (f64.load offset=0x6B810 (local.get $w))
            (call $l_exp (f64.neg (f64.mul (f64.load offset=0x6B818 (local.get $w)) (local.get $r)))))  ;; CON 2, 3
          (local.get $deep))
        (f64.div (f64.mul (f64.mul (f64.const 2.0) (local.get $q)) (local.get $q)) (local.get $r))))  ;; UH
    (if (i32.eqz (local.get $i))
      (then (f64.store offset=0x6B8B0 (local.get $w) (f64.neg (local.get $deep)))))  ;; CON 22
    (f64.store offset=0x6B8B8 (local.get $w) (f64.neg (local.get $deep)))  ;; CON 23
    (br_if $in (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $nh))))
  ;; one pass: separation i of the H-H walk: the wall and the charges' (q q) / r
  (local.set $i (i32.const 0))
  (loop $in
    (local.set $b (i32.add (local.get $w) (i32.shl (local.get $i) (i32.const 3))))
    (local.set $r (f64.load offset=0x6C600 (local.get $b)))  ;; RK
    (f64.store offset=0x6CA00 (local.get $b)
      (f64.add
        (f64.mul (f64.load offset=0x6B820 (local.get $w))
          (call $l_exp (f64.neg (f64.mul (f64.load offset=0x6B828 (local.get $w)) (local.get $r)))))  ;; CON 4, 5
        (f64.div (f64.mul (local.get $q) (local.get $q)) (local.get $r))))  ;; UK
    (br_if $in (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $nk))))
  ;; 3. one pass: rate j: the two caps, the H-H sums, their diagonal and their right side
  (local.set $i (i32.const 0))
  (loop $rate
    (local.set $b (i32.add (local.get $w) (i32.shl (local.get $i) (i32.const 3))))
    (local.set $x (call $xf_c (local.get $i)))
    (f64.store offset=0x6D900 (local.get $b)
      (call $xf_cap (i32.add (local.get $w) (i32.const 0x6BE00)) (i32.add (local.get $w) (i32.const 0x6C200))
        (local.get $nh) (local.get $x)))  ;; PH, RH, UH
    (f64.store offset=0x6E980 (local.get $b)
      (call $xf_cap (i32.add (local.get $w) (i32.const 0x6C600)) (i32.add (local.get $w) (i32.const 0x6CA00))
        (local.get $nk) (local.get $x)))  ;; PK, RK, UK
    (local.set $a
      (i32.add (local.get $w) (i32.add (i32.const 0x6F480) (i32.shl (local.get $i) (i32.const 9)))))  ;; CK
    (call $xf_fall (i32.add (local.get $w) (i32.const 0x5C568)) (i32.const 72) (i32.const 8) (i32.const 4)
      (i32.const 0) (i32.const 64) (local.get $x) (local.get $a))  ;; DP, a pair's sixth distance on
    (call $xf_times (local.get $wp) (local.get $a) (i32.const 512))
    (f64.store offset=0x6DE80 (local.get $b) (call $xf_dot (local.get $a) (i32.const 512)))  ;; MK
    (f64.store offset=0x6E400 (local.get $b) (call $xf_dot (local.get $rest) (i32.const 512)))  ;; VK
    (br_if $rate (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 176))))
  (call $xf_times (local.get $wp) (local.get $rest) (i32.const 512))
  (local.set $syy (call $xf_dot (local.get $rest) (i32.const 512)))
  ;; 4. one pass: H-O's rate i: its sums, its diagonal, its right side, its crosses with the 176 H-H rows, its boxes
  (local.set $best (f64.const inf))
  (local.set $i (i32.const 0))
  (loop $rate
    (local.set $b (i32.add (local.get $w) (i32.shl (local.get $i) (i32.const 3))))
    (local.set $x (call $xf_c (local.get $i)))
    (call $xf_fall (i32.add (local.get $w) (i32.const 0x5C548)) (i32.const 72) (i32.const 8) (i32.const 4)
      (i32.const 0) (i32.const 64) (local.get $x) (local.get $ch))  ;; DP, a pair's second distance on
    (call $xf_times (local.get $wp) (local.get $ch) (i32.const 512))
    (f64.store offset=0x6CE00 (local.get $b) (call $xf_dot (local.get $ch) (i32.const 512)))  ;; MH
    (f64.store offset=0x6D380 (local.get $b) (call $xf_dot (local.get $rest) (i32.const 512)))  ;; VH
    (call $xf_dots (i32.add (local.get $w) (i32.const 0x6F480)) (i32.const 512) (i32.const 176)
      (i32.add (local.get $w) (i32.const 0x86400)))  ;; CK, CR
    (local.set $least (call $xf_boxes (local.get $i) (local.get $syy)))
    (f64.store offset=0x6EF00 (local.get $b) (local.get $least))  ;; Q4
    (if (f64.lt (local.get $least) (local.get $best))
      (then
        (local.set $best (local.get $least))
        (local.set $k (call $xf_first (i32.add (local.get $w) (i32.const 0x86980)) (local.get $least)))  ;; SB
        (local.set $a (i32.add (local.get $w) (i32.shl (local.get $k) (i32.const 3))))
        (f64.store offset=0x6B878 (local.get $w) (f64.load offset=0x86F00 (local.get $a)))  ;; CON 15, p H-O, XB
        (f64.store offset=0x6B880 (local.get $w) (local.get $x))  ;; CON 16, c H-O
        (f64.store offset=0x6B888 (local.get $w) (f64.load offset=0x87480 (local.get $a)))  ;; CON 17, p H-H, ZB
        (f64.store offset=0x6B890 (local.get $w) (call $xf_c (local.get $k)))  ;; CON 18, c H-H
        (f64.store offset=0x6B898 (local.get $w) (local.get $least))  ;; CON 19, the weighted square
        (f64.store offset=0x6B8A0 (local.get $w) (f64.load offset=0x6D900 (local.get $b)))  ;; CON 20, H-O's cap, PH
        (f64.store offset=0x6B8A8 (local.get $w) (f64.load offset=0x6E980 (local.get $a)))))  ;; CON 21, H-H's, PK
    (br_if $rate (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 176))))
  ;; digest 3: T to Q4, 1,808 f64, then CON 15 to 23
  (i64.store offset=0x6BA18 (local.get $w)
    (call $m_fnv_on
      (call $m_fnv (local.get $rest) (i32.const 14464))
      (i32.add (local.get $w) (i32.const 0x6B878))
      (i32.const 72)))
  (f64.lt (local.get $best) (f64.const inf)))

;; ---------------------------------------------------------------------------------------------
;; CROSSING.md B3 step 5: the blend's rate

;; $xf_ln(x) -> f64: the natural logarithm: from the power of two at or under x, four steps of
;; y + 2 ((x - e^y) / (x + e^y)), each of which takes an error to a twelfth of its cube (referee `ln_k`).
;;   x: a normal number over 0. Reads EXP4.
(func $xf_ln (param $x f64) (result f64)
  (local $y f64) (local $e f64) (local $k i32)
  (local.set $y
    (f64.mul
      (f64.convert_i64_s (i64.sub (i64.shr_u (i64.reinterpret_f64 (local.get $x)) (i64.const 52)) (i64.const 1023)))
      (f64.const 0x1.62e42fefa39efp-1)))
  ;; one pass: one step of the four
  (loop $next
    (local.set $e (call $l_exp (local.get $y)))
    (local.set $y
      (f64.add (local.get $y)
        (f64.mul (f64.const 2.0)
          (f64.div (f64.sub (local.get $x) (local.get $e)) (f64.add (local.get $x) (local.get $e))))))
    (br_if $next (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 4))))
  (local.get $y))

;; $xf_rate() -> i32: THE BLEND'S RATE. The rate at which a pair's second contact weighs f, the table's largest spread
;; over the depth of the pair's site: the largest ln((1 / f) - 1) / (r2 - r1) over the pairs with f between 0 and 0.5
;; and r2 - r1 over 1e-10 bohr (CROSSING.md B3 step 5; referee `Work::rate`).
;; Result: 1; 0 when no pair asks for a rate. Reads YC, SI, VAL, CON 14. Writes BG, CON 24 to 27, TAB's beta and
;; digest 4.
(func $xf_rate (result i32)
  (local $w i32) (local $a i32) (local $b i32) (local $g i32) (local $k i32) (local $spread f64) (local $beta f64)
  (local $r f64) (local $r1 f64) (local $r2 f64) (local $f f64) (local $x f64)
  (local.set $w (global.get $XWORK5))
  (local.set $spread (f64.load offset=0x6B870 (local.get $w)))  ;; CON 14
  ;; one pass: pair g, its two shortest contacts r1 and r2
  (loop $pair
    (local.set $a (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 7))))
    (local.set $r1 (f64.const inf))
    (local.set $r2 (f64.const inf))
    ;; one pass: contact k
    (local.set $k (i32.const 0))
    (loop $each
      (local.set $r (f64.load offset=0x5D740 (i32.add (local.get $a) (i32.shl (local.get $k) (i32.const 5)))))  ;; YC
      (if (f64.lt (local.get $r) (local.get $r1))
        (then
          (local.set $r2 (local.get $r1))
          (local.set $r1 (local.get $r)))
        (else (local.set $r2 (call $xf_under (local.get $r2) (local.get $r)))))
      (br_if $each (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 4))))
    (local.set $r (f64.sub (local.get $r2) (local.get $r1)))
    (local.set $b (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 3))))
    (local.set $f
      (f64.div (local.get $spread)
        (f64.abs
          (f64.load offset=0x606C0
            (i32.add (local.get $w)
              (i32.shl (i32.trunc_f64_s (f64.load offset=0x604C0 (local.get $b))) (i32.const 3)))))))  ;; VAL, SI
    (if
      (i32.and
        (f64.gt (local.get $r) (f64.const 0x1.b7cdfd9d7bdbbp-34))
        (i32.and (f64.gt (local.get $f) (f64.const 0.0)) (f64.lt (local.get $f) (f64.const 0.5))))
      (then
        (local.set $x
          (f64.div
            (call $xf_ln (f64.sub (f64.div (f64.const 1.0) (local.get $f)) (f64.const 1.0)))
            (local.get $r)))
        (f64.store offset=0x85480 (local.get $b) (local.get $x))  ;; BG
        (if (f64.gt (local.get $x) (local.get $beta))
          (then
            (local.set $beta (local.get $x))
            (f64.store offset=0x6B8C0 (local.get $w) (local.get $x))  ;; CON 24, beta
            (f64.store offset=0x6B8C8 (local.get $w) (f64.convert_i32_s (local.get $g)))  ;; CON 25, its pair
            (f64.store offset=0x6B8D0 (local.get $w) (local.get $f))  ;; CON 26, its f
            (f64.store offset=0x6B8D8 (local.get $w) (local.get $r))))))  ;; CON 27, its r2 - r1
    (br_if $pair (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (i32.const 64))))
  (f64.store offset=0x6AC10 (local.get $w) (local.get $beta))  ;; TAB's beta
  ;; digest 4: BG, 64 f64, then CON 24 to 27
  (i64.store offset=0x6BA20 (local.get $w)
    (call $m_fnv_on
      (call $m_fnv (i32.add (local.get $w) (i32.const 0x85480)) (i32.const 512))
      (i32.add (local.get $w) (i32.const 0x6B8C0))
      (i32.const 32)))
  (f64.gt (local.get $beta) (f64.const 0.0)))

;; ---------------------------------------------------------------------------------------------
;; CROSSING.md B3: the call

;; $x_fit(fnv) -> i32 (export "x_fit"): THE FIT. The numbers of the molecule's law from the map, in five steps, as the
;; table the term reads, the constants x_const reads and record 2 of the law's bank (CROSSING.md B3; referee
;; `Mirror::x_fit`, `Work::done`).
;;   fnv: the FNV-1a 64 of the map's 18,144 bytes.
;; Result: 0; -1 when refused, by the first code that holds: 1 a scene is live; 2 the map's hash is not fnv; 3 a
;; system has no pivot: no triple of the walls, an axis of the box without a width, no pivot of the table's system, a
;; walk of more than 128 separations, or no pair that sets the blend's rate.
;; Reads n5, XMAP5, record 1 of LBANK5. Writes XWORK5; when all five steps stand, XTAB5, XCON5, record 2 and the count
;; of LBANK5, and fitted.
;; Must not break: a refused call writes XWORK5 and its refusal alone. Record 2 is record 1's 320 bytes with thirteen
;; words of its own. Its two charges are the map's. Its step is a quarter of law 1's: the blend turns the force from
;; one contact to the next over 1/beta, 0.0096 angstrom, and a hydrogen at 300 K moves 0.029 angstrom along an axis in
;; a step of law 1, 0.0072 in a quarter of it (CROSSING.md, part 3, choice 7; FX3).
(func $x_fit (export "x_fit") (param $fnv i64) (result i32)
  (local $w i32) (local $rec i32) (local $q f64)
  (if (i32.load offset=640 (global.get $HEAD0)) (then (return (call $xf_refuse (i32.const 1)))))  ;; n5
  (if (i64.ne (call $m_fnv (global.get $XMAP5) (i32.const 18144)) (local.get $fnv))
    (then (return (call $xf_refuse (i32.const 2)))))
  (local.set $w (global.get $XWORK5))
  (call $m_zero (local.get $w) (i32.const 589824))
  ;; the five steps, in their order; one that finds no pivot ends the fit
  (block $stands
    (block $falls
      (br_if $falls (i32.eqz (call $xf_walls)))
      (br_if $falls (i32.eqz (call $xf_exponent)))
      (br_if $falls (i32.eqz (call $xf_table)))
      (br_if $falls (i32.eqz (call $xf_contacts)))
      (br_if $falls (i32.eqz (call $xf_rate)))
      (br $stands))
    (return (call $xf_refuse (i32.const 3))))
  ;; the table and the constants, with the map's source and its q
  (local.set $q (f64.load offset=16 (global.get $XMAP5)))  ;; the map's q
  (f64.store offset=0x6B8E0 (local.get $w) (f64.convert_i32_s (i32.load offset=12 (global.get $XMAP5))))  ;; CON 28
  (f64.store offset=0x6B8E8 (local.get $w) (local.get $q))  ;; CON 29
  (call $m_copy (global.get $XTAB5) (i32.add (local.get $w) (i32.const 0x6AC00)) (i32.const 3072))  ;; TAB
  (call $m_copy (global.get $XCON5) (i32.add (local.get $w) (i32.const 0x6B800)) (i32.const 1024))  ;; CON
  ;; record 2: record 1's bytes, then its own words
  (local.set $rec (i32.add (global.get $LBANK5) (i32.const 672)))
  (call $m_copy (local.get $rec) (i32.add (global.get $LBANK5) (i32.const 352)) (i32.const 320))
  (i32.store offset=0 (local.get $rec) (i32.const 2))  ;; id
  (i32.store offset=4 (local.get $rec) (i32.const 253))  ;; cols
  (f64.store offset=48 (local.get $rec) (f64.mul (f64.load offset=48 (local.get $rec)) (f64.const 0.25)))  ;; dt
  (f64.store offset=80 (local.get $rec) (f64.neg (f64.mul (f64.const 2.0) (local.get $q))))  ;; q0
  (f64.store offset=88 (local.get $rec) (local.get $q))  ;; q1
  (f64.store offset=176 (local.get $rec) (f64.load offset=0x6B800 (local.get $w)))  ;; slot 0's a, CON 0
  (f64.store offset=184 (local.get $rec) (f64.load offset=0x6B808 (local.get $w)))  ;; its b, CON 1
  (f64.store offset=208 (local.get $rec) (f64.load offset=0x6B810 (local.get $w)))  ;; slot 1's a, CON 2
  (f64.store offset=216 (local.get $rec) (f64.load offset=0x6B818 (local.get $w)))  ;; its b, CON 3
  (f64.store offset=224 (local.get $rec) (f64.load offset=0x6B878 (local.get $w)))  ;; its p, CON 15
  (f64.store offset=232 (local.get $rec) (f64.load offset=0x6B880 (local.get $w)))  ;; its c, CON 16
  (f64.store offset=240 (local.get $rec) (f64.load offset=0x6B820 (local.get $w)))  ;; slot 2's a, CON 4
  (f64.store offset=248 (local.get $rec) (f64.load offset=0x6B828 (local.get $w)))  ;; its b, CON 5
  (f64.store offset=256 (local.get $rec) (f64.load offset=0x6B888 (local.get $w)))  ;; its p, CON 17
  (f64.store offset=264 (local.get $rec) (f64.load offset=0x6B890 (local.get $w)))  ;; its c, CON 18
  (i32.store offset=0 (global.get $LBANK5) (i32.const 3))  ;; count
  (i32.store offset=8 (global.get $XW5) (i32.const 1))  ;; fitted
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; CROSSING.md B3: the readings. Each changes nothing.

;; $x_const(k) -> f64 (export "x_const"): word k of the constants, 0.0 past the 48 (CROSSING.md B3; referee
;; `Mirror::x_const`). The header lists them. Reads XCON5.
(func $x_const (export "x_const") (param $k i32) (result f64)
  (if (i32.ge_u (local.get $k) (i32.const 48)) (then (return (f64.const 0.0))))
  (f64.load (i32.add (global.get $XCON5) (i32.shl (local.get $k) (i32.const 3)))))

;; $x_site(i, j) -> f64 (export "x_site"): site i's scaled coordinate j, its weight at j = 4, 0.0 past the 64 places
;; or the five columns (CROSSING.md B3; referee `Mirror::x_site`). Reads XTAB5.
(func $x_site (export "x_site") (param $i i32) (param $j i32) (result f64)
  (if (i32.or (i32.ge_u (local.get $i) (i32.const 64)) (i32.ge_u (local.get $j) (i32.const 5)))
    (then (return (f64.const 0.0))))
  (f64.load offset=512
    (i32.add (global.get $XTAB5)
      (i32.add (i32.shl (local.get $j) (i32.const 9)) (i32.shl (local.get $i) (i32.const 3))))))  ;; the five columns

;; $x_knots() -> i32 (export "x_knots"): the table's sites, 0 before a fit (CROSSING.md B1; referee
;; `Mirror::x_knots`). Reads XTAB5.
(func $x_knots (export "x_knots") (result i32) (i32.load offset=0 (global.get $XTAB5)))  ;; n

;; $x_source() -> i32 (export "x_source"): where the map's readings come from, 0 the engine's record, 1 the kernel's
;; own pairs (CROSSING.md B2; referee `Mirror::x_source`). Reads XMAP5.
(func $x_source (export "x_source") (result i32) (i32.load offset=12 (global.get $XMAP5)))  ;; source
