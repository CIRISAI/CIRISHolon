;; =====================================================================================================
;; 97d_arms4.wat -- tier S4d, what a water's arms answer.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A water's two arms and the angle between them never stand still. They fill their lowest wave, and that wave has
;;   an energy. A neighbour pulls an arm: the arm grows and softens, its wave spreads, and its energy falls. This
;;   fragment reads the wave of one water alone on energies that the kernel solved. It reads the fall that a neighbour
;;   makes from six more energies of each water. It then forms one function of the two places that gives a pair's fall
;;   back, so that a law reads it at any place with no new solve.
;;
;; WHY IT EXISTS.
;;   The law holds each molecule rigid, and the energy that the arms give back is missing from it (briefs/ARMS.md).
;;   The tests are V1 to V5. Declared: the masses, the places' ranges, the grid of the function. Computed: the rest.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms stick together and make
;;   molecules. From far away, you only need a few facts about each one. Those few facts are what a read keeps."
;;   Straight line step 7 (a thing is a pattern that closes). Nothing here is drawn.
;;
;; LEAN. CIRISHolon/Fast.lean: the slow motion on the fast motions' lowest level is a floor of the whole. $v_feel
;;       reads that level.
;;
;; SPEC.    engine/kernel/briefs/ARMS.md, B2 to B7.
;; REFEREE. engine/crates/holon-kernel-ref/src/arms4.rs, `Arms` and the functions beside it; each function below names
;;          its own. Bit for bit.
;;
;; MEMORY IT OWNS. 0x5F280000 to 0x5F3B8E80, a global of 00_memory.wat a region, named with 4D at its end, where every
;;   layout stands. A number that nothing here writes is 0.
;;   Read but owned by others: S4's $EXP4 (98_table4.wat), by $b_exp.
;;
;; THE PLACES OF THE ENERGIES. Eight kinds, their lists one after another in $EN4D and in $MK4D.
;;   kind 0, from 0: 16 places, the first arm by lo + i d. Kind 1, from 16: 16, the angle by lo + i d.
;;   kind 2, from 32: 201, one water: 0 to 195 at 7 u + t, u a pair of the arms' seven places with a <= b, t an
;;     angle's; 196 at rest; 197 and 198 the first arm by -h and +h; 199 and 200 the angle by -h and +h.
;;   kind 3, from 233: 13, a pair: 0 at rest; 1 + 6 w + 2 c + s, water w's coordinate c by -h (s 0) or +h (s 1).
;;   kind 4, from 246: 19, three waters. Kinds 5, 6, 7, from 265, 278, 291: 13 each, pairs AB, AC, BC of the three.
;;   Coordinate 0 is the first arm, 1 the second, 2 the angle.
;;
;; THE REFUSALS. A refused call counts one, leaves its code, returns 0 and changes no more unless its comment says so.
;;   1 a place, a kind or a row past its list; 2 what the call reads does not stand; 3 a number that is none, or an
;;   energy over 64 hartree above the least; 4 a mean place over two widths off. The first that holds is taken.
;;
;; CALLS.     $b_zero, $b_copy, $b_exp, $b_jacobi of 97b_wide4.wat, and its $b_FNV.
;; CALLED BY. no other fragment.
;; EXPORTS.   v_init, v_put, v_curve, v_lone, v_answer, v_water, v_pair, v_third, v_held, v_charge, v_row, v_form,
;;            v_part, v_place; v_page, v_refusals, v_why, v_stands, v_step, v_mean, v_width, v_level, v_const,
;;            v_number, v_left, v_stage.
;; CERTIFIED. engine/kernel/S4D_RESULTS.md; pins4d.json; gate4d.mjs, plants4d.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The parentheses of an expression are its order, and they are the referee's. A sum starts at +0.0 and takes its
;;   terms in ascending order, the last index fastest, unless a comment says otherwise. No sum is split into lanes.
;;   A loop is tested at its bottom where its count is 1 or more by the sizes. The few whose count is 0 for some pass
;;   are tested at the top, and say which pass has none.
;;
;; CONSTANTS.
;;   The named ones, below: $v_MH = 1822.888486, a nucleon in the electron's mass (elements.rs, M_E_PER_U), hydrogen's
;;   one; $v_MO = 29166.215776 = 16 of them. $v_HALF = 0.7071067811865476 = sqrt(1/2). $v_LEAST = 2^-80 = 8.3e-25
;;   hartree^2, what the squares off a diagonal sum to where the rotations end. The sine's and the cosine's are L1's
;;   (b1_table_l1.wat).
;;   0x1.3bd3cc9be45dep+3 = 9.869604401089358 = pi pi. 64.0 hartree, the most a place stands over the least one.
;;   -0.62 = -0x1.3d70a3d70a3d7p-1 bohr, 1.0, 0.85 = 0x1.b333333333333p-1 radians: where a curve's sixteen places
;;   begin and end; 15 steps between them.
;;   8.0, 6.0, 2.0 bohr: the contact's cut, its switch's start and the band; 10.0, 15.0, 6.0: the switch over x from 0
;;   to 1, 1 - 10 x^3 + 15 x^4 - 6 x^5 (S5y's). 0x1.12e0be826d695p-30 = 1e-9 bohr, the least length.
;;   0x1.e67961b9db0cfp-11 = 9.278758e-4 hartree, kT at 293 K: a row's weight is 1 / (1 + max(0, E) / (4 kT)).
;;   The rates 0.4 = 0x1.999999999999ap-2, 0.6 = 0x1.3333333333333p-1, 0.8 = 0x1.999999999999ap-1, 1.0 and 1.3 =
;;   0x1.4cccccccccccdp+0, one over bohr. 1.0e8, 10.0: the eight ridges, 1 / t with t from the first down by tens.
;;   Counts. 16 places of a curve; 7 states and places kept; 10 states of the lone water; 196 = 28 x 7 the even states
;;   and 147 = 21 x 7 the odd ones; 343 = 7 x 7 x 7; 14 columns; 512 rows.
;;   Bytes. 1024 = 128 x 8, a curve. 128 = 16 x 8, 80 = 10 x 8, 64 = 8 x 8: a row of the three small matrices. 1568 =
;;   196 x 8 and 1184 = 148 x 8, a row of the even and of the odd block; 307328 and 174048 their squares. 2752 = 344 x
;;   8, a state. 192 = 24 x 8, a row of the function; 160 = 20 x 8, its contacts; 112 = 14 x 8, its columns.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; The constants more than one function takes; the header's CONSTANTS gives each its decimal and its source.
(global $v_MH    f64 (f64.const 0x1.c7b8dcf4623d1p+11))
(global $v_MO    f64 (f64.const 0x1.c7b8dcf4623d1p+14))
(global $v_HALF  f64 (f64.const 0x1.6a09e667f3bcdp-1))
(global $v_LEAST f64 (f64.const 0x1p-80))

;; L1's constants of the sine and the cosine, as b1_table_l1.wat has them: 2/pi; pi/2 in two parts; the coefficients.
(global $v_INVPIO2 f64 (f64.const 0x1.45f306dc9c883p-1))
(global $v_PIO2_1  f64 (f64.const 0x1.921fb54400000p0))
(global $v_PIO2_1T f64 (f64.const 0x1.0b4611a626331p-34))
(global $v_S1 f64 (f64.const -0x1.5555555555549p-3))
(global $v_S2 f64 (f64.const 0x1.111111110f8a6p-7))
(global $v_S3 f64 (f64.const -0x1.a01a019c161d5p-13))
(global $v_S4 f64 (f64.const 0x1.71de357b1fe7dp-19))
(global $v_S5 f64 (f64.const -0x1.ae5e68a2b9cebp-26))
(global $v_S6 f64 (f64.const 0x1.5d93a5acfd57cp-33))
(global $v_C1 f64 (f64.const 0x1.555555555554cp-5))
(global $v_C2 f64 (f64.const -0x1.6c16c16c15177p-10))
(global $v_C3 f64 (f64.const 0x1.a01a019cb1590p-16))
(global $v_C4 f64 (f64.const -0x1.27e4f809c52adp-22))
(global $v_C5 f64 (f64.const 0x1.1ee9ebdb4b1c4p-29))
(global $v_C6 f64 (f64.const -0x1.8fae9be8838d4p-37))

;; ---------------------------------------------------------------------------------------------
;; Small things

;; $v_get(p, i) -> f64: number i of a run. p: its address. i: from 0.
(func $v_get (param $p i32) (param $i i32) (result f64)
  (f64.load (i32.add (local.get $p) (i32.shl (local.get $i) (i32.const 3)))))

;; $v_set(p, i, x): number i of a run is x.
(func $v_set (param $p i32) (param $i i32) (param $x f64)
  (f64.store (i32.add (local.get $p) (i32.shl (local.get $i) (i32.const 3))) (local.get $x)))

;; $v_finite(x) -> i32: 1 where x is a number, x - x = 0; 0 where it is endless or none (referee `finite`).
(func $v_finite (param $x f64) (result i32)
  (f64.eq (f64.sub (local.get $x) (local.get $x)) (f64.const 0.0)))

;; $v_all_finite(p, n) -> i32: 1 where all n numbers from p on are numbers. n: 1 at the least.
(func $v_all_finite (param $p i32) (param $n i32) (result i32)
  (local $good i32)
  (local.set $good (i32.const 1))
  ;; one pass a number, from the last down
  (loop $next
    (local.set $n (i32.sub (local.get $n) (i32.const 1)))
    (local.set $good
      (i32.and (local.get $good) (call $v_finite (call $v_get (local.get $p) (local.get $n)))))
    (br_if $next (local.get $n)))
  (local.get $good))

;; $v_refuse(code) -> i32: count a refusal and keep its code (referee `Arms::refuse`). Result: 0.
(func $v_refuse (param $code i32) (result i32)
  (i32.store offset=0 (global.get $HD4D) (i32.add (i32.load offset=0 (global.get $HD4D)) (i32.const 1)))  ;; refusals
  (i32.store offset=4 (global.get $HD4D) (local.get $code))  ;; why
  (i32.const 0))

;; $v_stand(k) -> i32: what stands, 1 or 0: 0 the shape, 1 and 2 the curves, 3 the lone water, 4 the charge, 5 the
;; function; 6 the count of the rows.
(func $v_stand (param $k i32) (result i32)
  (i32.load offset=8 (i32.add (global.get $HD4D) (i32.shl (local.get $k) (i32.const 2)))))

;; $v_mark(k, x): word k of what stands is x.
(func $v_mark (param $k i32) (param $x i32)
  (i32.store offset=8 (i32.add (global.get $HD4D) (i32.shl (local.get $k) (i32.const 2))) (local.get $x)))

;; $v_marked(from, n) -> i32: 1 where the n places from place from on all have an energy (referee `Arms::marked`).
(func $v_marked (param $from i32) (param $n i32) (result i32)
  (local $p i32) (local $good i32)
  (local.set $p (i32.add (global.get $MK4D) (i32.shl (local.get $from) (i32.const 3))))
  (local.set $good (i32.const 1))
  ;; one pass a place, from the last down
  (loop $next
    (local.set $n (i32.sub (local.get $n) (i32.const 1)))
    (local.set $good
      (i32.and (local.get $good) (f64.ne (call $v_get (local.get $p) (local.get $n)) (f64.const 0.0))))
    (br_if $next (local.get $n)))
  (local.get $good))

;; $v_from(kind) -> i32: where a kind's list starts (referee `STARTS`): 16 kind under 3, then 233, 246, 265, 278, 291.
(func $v_from (param $kind i32) (result i32)
  (if (i32.lt_u (local.get $kind) (i32.const 3)) (then (return (i32.shl (local.get $kind) (i32.const 4)))))
  (i32.add (i32.mul (local.get $kind) (i32.const 13))
    (select (i32.const 194) (i32.const 200) (i32.lt_u (local.get $kind) (i32.const 5)))))

;; $v_many(kind) -> i32: how many places a kind has (referee `LISTS`): 16, 16, 201, 13, 19, 13, 13, 13.
(func $v_many (param $kind i32) (result i32)
  (if (i32.lt_u (local.get $kind) (i32.const 2)) (then (return (i32.const 16))))
  (if (i32.eq (local.get $kind) (i32.const 2)) (then (return (i32.const 201))))
  (select (i32.const 19) (i32.const 13) (i32.eq (local.get $kind) (i32.const 4))))

;; $v_in(kind, i) -> i32: 1 where the kind has a place i.
(func $v_in (param $kind i32) (param $i i32) (result i32)
  (i32.and (i32.lt_u (local.get $kind) (i32.const 8)) (i32.lt_u (local.get $i) (call $v_many (local.get $kind)))))

;; $v_curve_of(c) -> i32: the address of the curve that coordinate c reads, the arms' for 0 and 1, the angle's for 2.
(func $v_curve_of (param $c i32) (result i32)
  (i32.add (global.get $CV4D) (i32.shl (i32.shr_u (local.get $c) (i32.const 1)) (i32.const 10))))

;; $v_square(q, m, n) -> f64: number (m, n) of square q of $XK4D: x of coordinate q under 3, x^2 of q - 3 from 3 on.
(func $v_square (param $q i32) (param $m i32) (param $n i32) (result f64)
  (call $v_get (global.get $XK4D)
    (i32.add (i32.mul (local.get $q) (i32.const 100))
      (i32.add (i32.mul (local.get $m) (i32.const 10)) (local.get $n)))))

;; $v_steps(k) -> (f64 f64): where curve k's sixteen places begin, and how far apart they stand, (hi - lo) / 15
;; (ARMS.md B3; referee `Arms::steps`).
(func $v_steps (param $k i32) (result f64 f64)
  (local $lo f64) (local $hi f64)
  (local.set $lo (f64.const -0x1.3d70a3d70a3d7p-1))
  (local.set $hi (f64.const 1.0))
  (if (local.get $k)
    (then
      (local.set $lo (f64.const -0x1.b333333333333p-1))
      (local.set $hi (f64.const 0x1.b333333333333p-1))))
  (local.get $lo)
  (f64.div (f64.sub (local.get $hi) (local.get $lo)) (f64.const 15.0)))

;; $v_both(u, k) -> (i32 i32): place u of the pairs (a, b) of two arms' places, a <= b where k is 0 and a < b where k
;; is 1, b fastest (referee `both`, `apart`).
(func $v_both (param $u i32) (param $k i32) (result i32 i32)
  (local $a i32) (local $long i32)
  ;; row a has 7 - k - a pairs. One pass leaves one row behind; row 0 needs none
  (local.set $long (i32.sub (i32.const 7) (local.get $k)))
  (block $found
    (loop $row
      (br_if $found (i32.lt_u (local.get $u) (local.get $long)))
      (local.set $u (i32.sub (local.get $u) (local.get $long)))
      (local.set $long (i32.sub (local.get $long) (i32.const 1)))
      (local.set $a (i32.add (local.get $a) (i32.const 1)))
      (br $row)))
  (local.get $a)
  (i32.add (i32.add (local.get $a) (local.get $k)) (local.get $u)))

;; $v_fnv(h, p, n) -> i64: FNV-1a 64 carried on from h over n bytes from p on.
(func $v_fnv (param $h i64) (param $p i32) (param $n i32) (result i64)
  (local $end i32)
  (local.set $end (i32.add (local.get $p) (local.get $n)))
  ;; one pass a byte; a run of no row has none
  (block $done
    (loop $byte
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $byte)))
  (local.get $h))

;; $v_sincos(x) -> (f64 f64): (sin x, cos x), L1's own line for line (SPEC_L1 section 1, $l1_sincos of b0_loop1.wat;
;; referee `sincos` of holon_closure). A reduction by pi/2 in two parts, then two polynomials, then the quadrant.
;;   x: radians. |x| >= 64 and a NaN execute unreachable; this tier hands it an angle's place, under 1 in size.
;; Must not break: n by nearest, ties to even; y0 + y1 the reduced angle in two parts; each polynomial nested as
;; written; the two's complement of n and 3 picks the quadrant.
(func $v_sincos (param $x f64) (result f64 f64)
  (local $n f64) (local $r f64) (local $w f64) (local $y0 f64) (local $y1 f64)
  (local $z f64) (local $v f64) (local $q f64) (local $ks f64) (local $kc f64)
  (local $ww f64) (local $hz f64) (local $w1 f64) (local $m i32)
  (if (i32.eqz (f64.lt (f64.abs (local.get $x)) (f64.const 64.0))) (then (unreachable)))
  ;; the reduction
  (local.set $n (f64.nearest (f64.mul (local.get $x) (global.get $v_INVPIO2))))
  (local.set $r (f64.sub (local.get $x) (f64.mul (local.get $n) (global.get $v_PIO2_1))))
  (local.set $w (f64.mul (local.get $n) (global.get $v_PIO2_1T)))
  (local.set $y0 (f64.sub (local.get $r) (local.get $w)))
  (local.set $y1 (f64.sub (f64.sub (local.get $r) (local.get $y0)) (local.get $w)))
  (local.set $z (f64.mul (local.get $y0) (local.get $y0)))
  ;; the sine of the reduced angle
  (local.set $v (f64.mul (local.get $z) (local.get $y0)))
  (local.set $q
    (f64.add (global.get $v_S2)
      (f64.mul (local.get $z)
        (f64.add (global.get $v_S3)
          (f64.mul (local.get $z)
            (f64.add (global.get $v_S4)
              (f64.mul (local.get $z)
                (f64.add (global.get $v_S5) (f64.mul (local.get $z) (global.get $v_S6))))))))))
  (local.set $ks
    (f64.sub (local.get $y0)
      (f64.sub
        (f64.sub
          (f64.mul (local.get $z)
            (f64.sub (f64.mul (f64.const 0.5) (local.get $y1)) (f64.mul (local.get $v) (local.get $q))))
          (local.get $y1))
        (f64.mul (local.get $v) (global.get $v_S1)))))
  ;; its cosine
  (local.set $ww (f64.mul (local.get $z) (local.get $z)))
  (local.set $q
    (f64.add
      (f64.mul (local.get $z)
        (f64.add (global.get $v_C1)
          (f64.mul (local.get $z)
            (f64.add (global.get $v_C2) (f64.mul (local.get $z) (global.get $v_C3))))))
      (f64.mul (f64.mul (local.get $ww) (local.get $ww))
        (f64.add (global.get $v_C4)
          (f64.mul (local.get $z)
            (f64.add (global.get $v_C5) (f64.mul (local.get $z) (global.get $v_C6))))))))
  (local.set $hz (f64.mul (f64.const 0.5) (local.get $z)))
  (local.set $w1 (f64.sub (f64.const 1.0) (local.get $hz)))
  (local.set $kc
    (f64.add (local.get $w1)
      (f64.add
        (f64.sub (f64.sub (f64.const 1.0) (local.get $w1)) (local.get $hz))
        (f64.sub (f64.mul (local.get $z) (local.get $q)) (f64.mul (local.get $y0) (local.get $y1))))))
  ;; the quadrant: 0 (ks, kc); 1 (kc, -ks); 2 (-ks, -kc); 3 (-kc, ks)
  (local.set $m (i32.wrap_i64 (i64.and (i64.trunc_f64_s (local.get $n)) (i64.const 3))))
  (if (i32.eqz (local.get $m)) (then (return (local.get $ks) (local.get $kc))))
  (if (i32.eq (local.get $m) (i32.const 1)) (then (return (local.get $kc) (f64.neg (local.get $ks)))))
  (if (i32.eq (local.get $m) (i32.const 2)) (then (return (f64.neg (local.get $ks)) (f64.neg (local.get $kc)))))
  (f64.neg (local.get $kc))
  (local.get $ks))

;; ---------------------------------------------------------------------------------------------
;; A matrix and its levels

;; $v_turn(a, c, n, st): Jacobi's rotations of the matrix at a, whose rows turn a unit matrix laid at c (ARMS.md B3;
;; referee `Arms::small`, `jacobi`).
;;   n: the rows. st: a row's bytes, a multiple of 16. Writes a and c.
(func $v_turn (param $a i32) (param $c i32) (param $n i32) (param $st i32)
  (local $i i32)
  (call $b_zero (local.get $c) (i32.mul (local.get $n) (local.get $st)))
  ;; one pass a row's own 1
  (loop $row
    (call $v_set (i32.add (local.get $c) (i32.mul (local.get $i) (local.get $st))) (local.get $i) (f64.const 1.0))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (call $b_jacobi (local.get $a) (local.get $c) (local.get $n) (local.get $st) (global.get $v_LEAST)))

;; $v_diagonal(to, a, n, st): the n numbers on the diagonal of a matrix, side by side from to on.
(func $v_diagonal (param $to i32) (param $a i32) (param $n i32) (param $st i32)
  (local $i i32)
  ;; one pass a row
  (loop $row
    (call $v_set (local.get $to) (local.get $i)
      (call $v_get (i32.add (local.get $a) (i32.mul (local.get $i) (local.get $st))) (local.get $i)))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n)))))

;; $v_small(n, st): the matrix in $CA4D turned, its states the rows of $CC4D, its levels in $LV4D (referee
;; `Arms::small`). n, st: as $v_turn has them.
(func $v_small (param $n i32) (param $st i32)
  (call $v_turn (global.get $CA4D) (global.get $CC4D) (local.get $n) (local.get $st))
  (call $v_diagonal (global.get $LV4D) (global.get $CA4D) (local.get $n) (local.get $st)))

;; $v_pick(n) -> (i32 f64): THE PICK: the first least of $LV4D's n levels, whose place becomes +infinity; place 0
;; where none is under it (referee `pick`). Result: the place and its level.
(func $v_pick (param $n i32) (result i32 f64)
  (local $i i32) (local $at i32) (local $x f64) (local $best f64)
  (local.set $best (f64.const inf))
  ;; one pass a level
  (loop $level
    (local.set $x (call $v_get (global.get $LV4D) (local.get $i)))
    (if (f64.lt (local.get $x) (local.get $best))
      (then
        (local.set $best (local.get $x))
        (local.set $at (local.get $i))))
    (br_if $level (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (local.set $x (call $v_get (global.get $LV4D) (local.get $at)))
  (call $v_set (global.get $LV4D) (local.get $at) (f64.const inf))
  (local.get $at)
  (local.get $x))

;; $v_over(from, n) -> (i32 f64): the n energies from place from on, each less the least of them, into $PV4D (referee
;; `Arms::over`). Result: 1 where each stands 64 hartree over the least or lower, else 0; and the least.
(func $v_over (param $from i32) (param $n i32) (result i32 f64)
  (local $p i32) (local $i i32) (local $x f64) (local $least f64) (local $good i32)
  (local.set $p (i32.add (global.get $EN4D) (i32.shl (local.get $from) (i32.const 3))))
  (local.set $least (f64.load (local.get $p)))
  ;; one pass a place
  (loop $seek
    (local.set $x (call $v_get (local.get $p) (local.get $i)))
    (if (f64.lt (local.get $x) (local.get $least)) (then (local.set $least (local.get $x))))
    (br_if $seek (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (local.set $good (i32.const 1))
  (local.set $i (i32.const 0))
  ;; one pass a place
  (loop $lay
    (local.set $x (f64.sub (call $v_get (local.get $p) (local.get $i)) (local.get $least)))
    (call $v_set (global.get $PV4D) (local.get $i) (local.get $x))
    (local.set $good (i32.and (local.get $good) (f64.le (local.get $x) (f64.const 64.0))))
    (br_if $lay (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (local.get $good)
  (local.get $least))

;; ---------------------------------------------------------------------------------------------
;; ARMS.md B2: the shape, the energies, the places

;; $v_init(x, z) -> i32 (export "v_init"): the molecule's shape from an arm's end, (+-x, z) from its oxygen; every
;; energy, every row and every count go (ARMS.md B2; referee `Arms::init`).
;;   x, z: bohr. Result: 1; 0 with code 3 where either is no number or x is not over 0.
;; Writes $HD4D to $FI4D, all 0 but the shape: r_e, cos and sin of the angle, GA = 1/m_H + 1/m_O, and GT = 2 / (m_H
;; r^2) + 2 (1 - cos) / (m_O r^2).
(func $v_init (export "v_init") (param $x f64) (param $z f64) (result i32)
  (local $r f64) (local $rr f64) (local $cos f64)
  (if (i32.eqz
        (i32.and (i32.and (call $v_finite (local.get $x)) (call $v_finite (local.get $z)))
          (f64.gt (local.get $x) (f64.const 0.0))))
    (then (return (call $v_refuse (i32.const 3)))))
  (call $b_zero (global.get $HD4D) (i32.sub (global.get $CA4D) (global.get $HD4D)))
  (local.set $r
    (f64.sqrt (f64.add (f64.mul (local.get $x) (local.get $x)) (f64.mul (local.get $z) (local.get $z)))))
  (local.set $rr (f64.mul (local.get $r) (local.get $r)))
  (local.set $cos
    (f64.div
      (f64.sub (f64.mul (local.get $z) (local.get $z)) (f64.mul (local.get $x) (local.get $x)))
      (local.get $rr)))
  (f64.store offset=0 (global.get $SH4D) (local.get $r))
  (f64.store offset=8 (global.get $SH4D) (local.get $cos))
  (f64.store offset=16 (global.get $SH4D)  ;; the angle's sine
    (f64.div (f64.mul (f64.mul (f64.const 2.0) (local.get $x)) (local.get $z)) (local.get $rr)))
  (f64.store offset=24 (global.get $SH4D)  ;; GA
    (f64.add (f64.div (f64.const 1.0) (global.get $v_MH)) (f64.div (f64.const 1.0) (global.get $v_MO))))
  (f64.store offset=32 (global.get $SH4D)  ;; GT
    (f64.add
      (f64.div (f64.const 2.0) (f64.mul (f64.mul (global.get $v_MH) (local.get $r)) (local.get $r)))
      (f64.div (f64.mul (f64.const 2.0) (f64.sub (f64.const 1.0) (local.get $cos)))
        (f64.mul (f64.mul (global.get $v_MO) (local.get $r)) (local.get $r)))))
  (call $v_mark (i32.const 0) (i32.const 1))
  (i32.const 1))

;; $v_put(kind, i, e) -> i32 (export "v_put"): the energy of place i of a kind (ARMS.md B2; referee `Arms::put`).
;;   kind, i: as the header lists them. e: hartree. Result: 1; 0 with code 1 or 3.
;; Writes $EN4D and $MK4D. What was formed from a place goes with its old energy: kind 0 or 1 takes away its curve and
;; the lone water, kind 2 under place 196 the lone water, and a new rest of a kind from 3 on the kind's other places.
(func $v_put (export "v_put") (param $kind i32) (param $i i32) (param $e f64) (result i32)
  (local $at i32)
  (if (i32.eqz (call $v_in (local.get $kind) (local.get $i))) (then (return (call $v_refuse (i32.const 1)))))
  (if (i32.eqz (call $v_finite (local.get $e))) (then (return (call $v_refuse (i32.const 3)))))
  (local.set $at (i32.add (call $v_from (local.get $kind)) (local.get $i)))
  (call $v_set (global.get $EN4D) (local.get $at) (local.get $e))
  (call $v_set (global.get $MK4D) (local.get $at) (f64.const 1.0))
  (if (i32.lt_u (local.get $kind) (i32.const 3))
    (then
      (if (i32.lt_u (local.get $kind) (i32.const 2))
        (then (call $v_mark (i32.add (local.get $kind) (i32.const 1)) (i32.const 0))))
      (if (i32.lt_u (local.get $i) (i32.const 196)) (then (call $v_mark (i32.const 3) (i32.const 0)))))
    (else
      (if (i32.eqz (local.get $i))
        (then
          (call $b_zero (i32.add (global.get $MK4D) (i32.shl (i32.add (local.get $at) (i32.const 1)) (i32.const 3)))
            (i32.shl (i32.sub (call $v_many (local.get $kind)) (i32.const 1)) (i32.const 3)))))))
  (i32.const 1))

;; $v_place(kind, i, c) -> f64 (export "v_place"): by how much coordinate c of the place's moved water stands off rest
;; (ARMS.md B2; referee `Arms::place`). That water is (i - 1) / 6 from kind 3 on.
;;   c: 0 the first arm, 1 the second, bohr; 2 the angle, radians.
;; Result: 0.0 with code 1 past a list, and with code 2 where the kind is over 1 and a curve does not stand.
(func $v_place (export "v_place") (param $kind i32) (param $i i32) (param $c i32) (result f64)
  (local $a i32) (local $b i32) (local $lo f64) (local $d f64) (local $h f64)
  (if (i32.eqz (i32.and (call $v_in (local.get $kind) (local.get $i)) (i32.lt_u (local.get $c) (i32.const 3))))
    (then (drop (call $v_refuse (i32.const 1))) (return (f64.const 0.0))))
  ;; a curve's own places
  (if (i32.lt_u (local.get $kind) (i32.const 2))
    (then
      (if (i32.ne (local.get $c) (i32.shl (local.get $kind) (i32.const 1))) (then (return (f64.const 0.0))))
      (call $v_steps (local.get $kind))
      (local.set $d)
      (local.set $lo)
      (return (f64.add (local.get $lo) (f64.mul (f64.convert_i32_u (local.get $i)) (local.get $d))))))
  (if (i32.eqz (i32.and (call $v_stand (i32.const 1)) (call $v_stand (i32.const 2))))
    (then (drop (call $v_refuse (i32.const 2))) (return (f64.const 0.0))))
  (if (i32.eq (local.get $kind) (i32.const 2))
    (then
      ;; the seven places of each
      (if (i32.lt_u (local.get $i) (i32.const 196))
        (then
          (call $v_both (i32.div_u (local.get $i) (i32.const 7)) (i32.const 0))
          (local.set $b)
          (local.set $a)
          (if (i32.eq (local.get $c) (i32.const 1)) (then (local.set $a (local.get $b))))
          (if (i32.eq (local.get $c) (i32.const 2))
            (then (local.set $a (i32.rem_u (local.get $i) (i32.const 7)))))
          (return (f64.load offset=128
            (i32.add (call $v_curve_of (local.get $c)) (i32.shl (local.get $a) (i32.const 3)))))))
      ;; 197 and 198 move the first arm, 199 and 200 the angle: from here on as places 1, 2, 5 and 6 of a pair
      (local.set $i (i32.sub (local.get $i) (i32.const 196)))
      (if (i32.gt_u (local.get $i) (i32.const 2)) (then (local.set $i (i32.add (local.get $i) (i32.const 2)))))))
  (if (i32.eqz (local.get $i)) (then (return (f64.const 0.0))))
  (local.set $i (i32.sub (local.get $i) (i32.const 1)))
  (if (i32.ne (local.get $c) (i32.rem_u (i32.shr_u (local.get $i) (i32.const 1)) (i32.const 3)))
    (then (return (f64.const 0.0))))
  (local.set $h (f64.load offset=80 (call $v_curve_of (local.get $c))))
  (select (local.get $h) (f64.neg (local.get $h)) (i32.and (local.get $i) (i32.const 1))))

;; ---------------------------------------------------------------------------------------------
;; ARMS.md B3: a curve

;; $v_curve(k) -> i32 (export "v_curve"): THE CURVE: the seven lowest states of one coordinate alone on its sixteen
;; energies, its lowest state's mean and width, h = sqrt(3) widths, the seven places where those states' x is a
;; diagonal, and the slope D between them (ARMS.md B3; referee `Arms::curve`).
;;   k: 0 the arm, 1 the angle. Result: 1; 0 with code 1, 2 or 3.
;; Reads the kind's energies, $SH4D. Writes the curve's block of $CV4D and scratch; the curve stands, the lone water
;; does not, and the marks of every kind from 2 on go, for their places move with the curve.
;; Must not break: the steps' order; the picks, seven of the sixteen levels and seven of the seven; each sum's order.
(func $v_curve (export "v_curve") (param $k i32) (result i32)
  (local $new i32) (local $i i32) (local $j i32) (local $m i32) (local $n i32) (local $at i32) (local $row i32)
  (local $lo f64) (local $d f64) (local $t f64) (local $x f64) (local $s f64) (local $mean f64) (local $square f64)
  (local $least f64)
  (if (i32.gt_u (local.get $k) (i32.const 1)) (then (return (call $v_refuse (i32.const 1)))))
  (if (i32.eqz (i32.and (call $v_stand (i32.const 0))
        (call $v_marked (i32.shl (local.get $k) (i32.const 4)) (i32.const 16))))
    (then (return (call $v_refuse (i32.const 2)))))
  (call $v_over (i32.shl (local.get $k) (i32.const 4)) (i32.const 16))
  (local.set $least)
  (if (i32.eqz) (then (return (call $v_refuse (i32.const 3)))))
  (call $v_steps (local.get $k))
  (local.set $d)
  (local.set $lo)
  (local.set $new (i32.add (global.get $LV4D) (i32.const 1536)))  ;; the curve in hand
  (call $b_zero (local.get $new) (i32.const 1024))
  ;; 1. the motion between two places, t / n^2 with its sign, and on the diagonal t pi^2 / 6 and the energy
  (local.set $t
    (f64.div (call $v_get (global.get $SH4D) (i32.add (local.get $k) (i32.const 3)))  ;; GA or GT
      (f64.mul (local.get $d) (local.get $d))))
  (loop $line
    (local.set $row (i32.add (global.get $CA4D) (i32.shl (local.get $i) (i32.const 7))))
    (local.set $j (i32.const 0))
    (loop $member
      (local.set $s (f64.convert_i32_s (i32.sub (local.get $i) (local.get $j))))
      (local.set $s (f64.div (local.get $t) (f64.mul (local.get $s) (local.get $s))))
      (if (i32.and (i32.add (local.get $i) (local.get $j)) (i32.const 1))
        (then (local.set $s (f64.neg (local.get $s)))))
      (if (i32.eq (local.get $i) (local.get $j))
        (then
          (local.set $s
            (f64.add (f64.div (f64.mul (local.get $t) (f64.const 0x1.3bd3cc9be45dep+3)) (f64.const 6.0))
              (call $v_get (global.get $PV4D) (local.get $i))))))
      (call $v_set (local.get $row) (local.get $j) (local.get $s))
      (br_if $member (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 16))))
    (br_if $line (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 16))))
  (call $v_small (i32.const 16) (i32.const 128))
  ;; 2. the seven lowest states, a row each of $CB4D
  (loop $state
    (call $v_pick (i32.const 16))
    (local.set $x)
    (local.set $at)
    (call $v_set (local.get $new) (local.get $m) (local.get $x))
    (call $b_copy (i32.add (global.get $CB4D) (i32.shl (local.get $m) (i32.const 7)))
      (i32.add (global.get $CC4D) (i32.shl (local.get $at) (i32.const 7))) (i32.const 128))
    (br_if $state (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (i32.const 7))))
  ;; 3. the lowest state's mean place and its width
  (local.set $i (i32.const 0))
  (loop $place
    (local.set $x (f64.add (local.get $lo) (f64.mul (f64.convert_i32_u (local.get $i)) (local.get $d))))
    (local.set $s (call $v_get (global.get $CB4D) (local.get $i)))
    (local.set $s (f64.mul (f64.mul (local.get $s) (local.get $s)) (local.get $x)))
    (local.set $mean (f64.add (local.get $mean) (local.get $s)))
    (local.set $square (f64.add (local.get $square) (f64.mul (local.get $s) (local.get $x))))
    (br_if $place (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 16))))
  (local.set $s (f64.sqrt (f64.sub (local.get $square) (f64.mul (local.get $mean) (local.get $mean)))))
  (if (i32.eqz (f64.gt (local.get $s) (f64.const 0.0))) (then (return (call $v_refuse (i32.const 3)))))
  (f64.store offset=56 (local.get $new) (local.get $least))
  (f64.store offset=64 (local.get $new) (local.get $mean))
  (f64.store offset=72 (local.get $new) (local.get $s))  ;; the width
  (f64.store offset=80 (local.get $new) (f64.mul (f64.sqrt (f64.const 3.0)) (local.get $s)))  ;; h
  ;; 4. x between the seven states, seven rows of eight
  (call $b_zero (global.get $CA4D) (i32.const 448))
  (local.set $m (i32.const 0))
  (loop $line
    (local.set $n (i32.const 0))
    (loop $member
      (local.set $s (f64.const 0.0))
      (local.set $i (i32.const 0))
      (loop $place
        (local.set $x (f64.add (local.get $lo) (f64.mul (f64.convert_i32_u (local.get $i)) (local.get $d))))
        (local.set $s
          (f64.add (local.get $s)
            (f64.mul
              (f64.mul
                (call $v_get (i32.add (global.get $CB4D) (i32.shl (local.get $m) (i32.const 7))) (local.get $i))
                (call $v_get (i32.add (global.get $CB4D) (i32.shl (local.get $n) (i32.const 7))) (local.get $i)))
              (local.get $x))))
        (br_if $place (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 16))))
      (call $v_set (i32.add (global.get $CA4D) (i32.shl (local.get $m) (i32.const 6))) (local.get $n) (local.get $s))
      (call $v_set (i32.add (global.get $CA4D) (i32.shl (local.get $n) (i32.const 6))) (local.get $m) (local.get $s))
      (br_if $member (i32.le_u (local.tee $n (i32.add (local.get $n) (i32.const 1))) (local.get $m))))
    (br_if $line (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (i32.const 7))))
  (call $v_small (i32.const 7) (i32.const 64))
  ;; 5. the seven places, rising, and the seven bells that stand on them, a row each of $CU4D
  (local.set $n (i32.const 0))
  (loop $bell
    (call $v_pick (i32.const 7))
    (local.set $x)
    (local.set $at)
    (call $v_set (i32.add (local.get $new) (i32.const 128)) (local.get $n) (local.get $x))
    (local.set $row (i32.add (global.get $CC4D) (i32.shl (local.get $at) (i32.const 6))))
    (local.set $i (i32.const 0))
    (loop $place
      (local.set $s (f64.const 0.0))
      (local.set $m (i32.const 0))
      (loop $state
        (local.set $s
          (f64.add (local.get $s)
            (f64.mul (call $v_get (local.get $row) (local.get $m))
              (call $v_get (i32.add (global.get $CB4D) (i32.shl (local.get $m) (i32.const 7))) (local.get $i)))))
        (br_if $state (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (i32.const 7))))
      (call $v_set (i32.add (global.get $CU4D) (i32.shl (local.get $n) (i32.const 7))) (local.get $i) (local.get $s))
      (br_if $place (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 16))))
    (br_if $bell (i32.lt_u (local.tee $n (i32.add (local.get $n) (i32.const 1))) (i32.const 7))))
  ;; 6. the slope from bell m to bell n, m under n, and its opposite; the last bell has none after it
  (local.set $m (i32.const 0))
  (loop $first
    (local.set $n (i32.add (local.get $m) (i32.const 1)))
    (loop $second
      (local.set $s (f64.div (call $v_slope (local.get $m) (local.get $n)) (local.get $d)))
      (call $v_set (i32.add (local.get $new) (i32.const 192))
        (i32.add (i32.mul (local.get $m) (i32.const 7)) (local.get $n)) (local.get $s))
      (call $v_set (i32.add (local.get $new) (i32.const 192))
        (i32.add (i32.mul (local.get $n) (i32.const 7)) (local.get $m)) (f64.neg (local.get $s)))
      (br_if $second (i32.lt_u (local.tee $n (i32.add (local.get $n) (i32.const 1))) (i32.const 7))))
    (br_if $first (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (i32.const 6))))
  ;; 7. the curve stands
  (call $b_copy (i32.add (global.get $CV4D) (i32.shl (local.get $k) (i32.const 10))) (local.get $new)
    (i32.const 1024))
  (call $v_mark (i32.add (local.get $k) (i32.const 1)) (i32.const 1))
  (call $v_mark (i32.const 3) (i32.const 0))
  (call $b_zero (i32.add (global.get $MK4D) (i32.const 256)) (i32.const 2176))  ;; places 32 to 303
  (i32.const 1))

;; $v_slope(a, b) -> f64: bell a against the slope of bell b on the sixteen places, in steps of d: sum over i of
;; CU_a[i] t_i, t_i the sum over j but i of CU_b[j] (+-1 / (i - j)), minus where i - j is odd (ARMS.md B3; referee
;; `Arms::curve`, the slope between them). Reads $CU4D.
(func $v_slope (param $a i32) (param $b i32) (result f64)
  (local $i i32) (local $j i32) (local $s f64) (local $t f64)
  (local.set $a (i32.add (global.get $CU4D) (i32.shl (local.get $a) (i32.const 7))))
  (local.set $b (i32.add (global.get $CU4D) (i32.shl (local.get $b) (i32.const 7))))
  ;; one pass a place i, inside it one a place j
  (loop $to
    (local.set $t (f64.const 0.0))
    (local.set $j (i32.const 0))
    (loop $of
      (if (i32.ne (local.get $j) (local.get $i))
        (then
          (local.set $t
            (f64.add (local.get $t)
              (f64.mul (call $v_get (local.get $b) (local.get $j))
                (f64.div
                  (select (f64.const -1.0) (f64.const 1.0)
                    (i32.and (i32.add (local.get $i) (local.get $j)) (i32.const 1)))
                  (f64.convert_i32_s (i32.sub (local.get $i) (local.get $j)))))))))
      (br_if $of (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 16))))
    (local.set $s
      (f64.add (local.get $s) (f64.mul (call $v_get (local.get $a) (local.get $i)) (local.get $t))))
    (br_if $to (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 16))))
  (local.get $s))

;; ---------------------------------------------------------------------------------------------
;; ARMS.md B4: the lone water

;; $v_factors(): what the motion takes from the places (ARMS.md B4; referee `Arms::factors`): GC = cos / m_O and GS =
;; sin / (m_O r) of the moved angle, G_33, and the arm's own motion KD = 1/2 GA D^T D.
;; Reads $SH4D, $CV4D. Writes $GC4D, $GS4D, $G34D, $KD4D.
;; Must not break: the moved angle's sine and cosine by the sum of two angles, the resting one's first.
(func $v_factors
  (local $a i32) (local $b i32) (local $t i32) (local $arms i32) (local $slope i32)
  (local $ra f64) (local $rb f64) (local $s f64) (local $c f64) (local $sn f64) (local $cs f64) (local $ga f64)
  (local.set $ga (f64.load offset=24 (global.get $SH4D)))  ;; GA
  (local.set $arms (i32.add (global.get $CV4D) (i32.const 128)))  ;; curve 0's places
  ;; one pass an angle
  (loop $angle
    (call $v_sincos (call $v_get (i32.add (local.get $arms) (i32.const 1024)) (local.get $t)))
    (local.set $c)
    (local.set $s)
    (local.set $sn
      (f64.add (f64.mul (f64.load offset=16 (global.get $SH4D)) (local.get $c))
        (f64.mul (f64.load offset=8 (global.get $SH4D)) (local.get $s))))
    (local.set $cs
      (f64.sub (f64.mul (f64.load offset=8 (global.get $SH4D)) (local.get $c))
        (f64.mul (f64.load offset=16 (global.get $SH4D)) (local.get $s))))
    (call $v_set (global.get $GC4D) (local.get $t) (f64.div (local.get $cs) (global.get $v_MO)))
    ;; one pass a place of the first arm, inside it one a place of the second
    (local.set $a (i32.const 0))
    (loop $first
      (local.set $ra (f64.add (f64.load offset=0 (global.get $SH4D)) (call $v_get (local.get $arms) (local.get $a))))
      (call $v_set (global.get $GS4D) (i32.add (i32.mul (local.get $a) (i32.const 7)) (local.get $t))
        (f64.div (local.get $sn) (f64.mul (global.get $v_MO) (local.get $ra))))
      (local.set $b (i32.const 0))
      (loop $second
        (local.set $rb
          (f64.add (f64.load offset=0 (global.get $SH4D)) (call $v_get (local.get $arms) (local.get $b))))
        (call $v_set (global.get $G34D)
          (i32.add (i32.mul (i32.add (i32.mul (local.get $a) (i32.const 7)) (local.get $b)) (i32.const 7))
            (local.get $t))
          (f64.sub
            (f64.mul (local.get $ga)
              (f64.add (f64.div (f64.const 1.0) (f64.mul (local.get $ra) (local.get $ra)))
                (f64.div (f64.const 1.0) (f64.mul (local.get $rb) (local.get $rb)))))
            (f64.div (f64.mul (f64.const 2.0) (local.get $cs))
              (f64.mul (f64.mul (global.get $v_MO) (local.get $ra)) (local.get $rb)))))
        (br_if $second (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 7))))
      (br_if $first (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (i32.const 7))))
    (br_if $angle (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 1))) (i32.const 7))))
  ;; one pass a pair of places of an arm
  (local.set $slope (i32.add (global.get $CV4D) (i32.const 192)))  ;; D
  (local.set $a (i32.const 0))
  (loop $line
    (local.set $b (i32.const 0))
    (loop $member
      (local.set $s (f64.const 0.0))
      (local.set $t (i32.const 0))
      (loop $over
        (local.set $s
          (f64.add (local.get $s)
            (f64.mul
              (call $v_get (local.get $slope) (i32.add (i32.mul (local.get $t) (i32.const 7)) (local.get $a)))
              (call $v_get (local.get $slope) (i32.add (i32.mul (local.get $t) (i32.const 7)) (local.get $b))))))
        (br_if $over (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 1))) (i32.const 7))))
      (call $v_set (global.get $KD4D) (i32.add (i32.mul (local.get $a) (i32.const 7)) (local.get $b))
        (f64.mul (f64.mul (local.get $ga) (local.get $s)) (f64.const 0.5)))
      (br_if $member (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 7))))
    (br_if $line (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (i32.const 7)))))

;; $v_motion(a, b, t, c, d, s) -> f64: THE MOTION between two places of the arms and the angle, 1/2 sum p_i G_ij p_j
;; (ARMS.md B4; referee `Arms::element`): from +0.0, the arms' own, the angle's own, the two arms together, the
;; angle with the first arm and with the second, each where the coordinates it leaves alone are the same.
;;   a, b, t: a place of the first arm, of the second, of the angle. c, d, s: another. Each 0 to 6. Result: hartree.
;; Reads $CV4D, $GC4D, $GS4D, $G34D, $KD4D.
(func $v_motion (param $a i32) (param $b i32) (param $t i32) (param $c i32) (param $d i32) (param $s i32)
  (result f64)
  (local $ac f64) (local $bd f64) (local $ts f64) (local $v f64) (local $q f64) (local $m i32) (local $g i32)
  (local $turn i32)
  (local.set $turn (i32.add (global.get $CV4D) (i32.const 1216)))  ;; the angle's D
  (local.set $ac
    (f64.load offset=192
      (i32.add (global.get $CV4D)
        (i32.shl (i32.add (i32.mul (local.get $a) (i32.const 7)) (local.get $c)) (i32.const 3)))))
  (local.set $bd
    (f64.load offset=192
      (i32.add (global.get $CV4D)
        (i32.shl (i32.add (i32.mul (local.get $b) (i32.const 7)) (local.get $d)) (i32.const 3)))))
  (local.set $ts (call $v_get (local.get $turn) (i32.add (i32.mul (local.get $t) (i32.const 7)) (local.get $s))))
  (if (i32.eq (local.get $t) (local.get $s))
    (then
      (if (i32.eq (local.get $b) (local.get $d))
        (then
          (local.set $v
            (f64.add (local.get $v)
              (call $v_get (global.get $KD4D) (i32.add (i32.mul (local.get $a) (i32.const 7)) (local.get $c)))))))
      (if (i32.eq (local.get $a) (local.get $c))
        (then
          (local.set $v
            (f64.add (local.get $v)
              (call $v_get (global.get $KD4D) (i32.add (i32.mul (local.get $b) (i32.const 7)) (local.get $d)))))))))
  (if (i32.and (i32.eq (local.get $a) (local.get $c)) (i32.eq (local.get $b) (local.get $d)))
    (then
      (local.set $g (i32.mul (i32.add (i32.mul (local.get $a) (i32.const 7)) (local.get $b)) (i32.const 7)))
      ;; one pass a place of the angle between the two
      (loop $over
        (local.set $q
          (f64.add (local.get $q)
            (f64.mul
              (f64.mul
                (call $v_get (local.get $turn) (i32.add (i32.mul (local.get $m) (i32.const 7)) (local.get $t)))
                (call $v_get (local.get $turn) (i32.add (i32.mul (local.get $m) (i32.const 7)) (local.get $s))))
              (call $v_get (global.get $G34D) (i32.add (local.get $g) (local.get $m))))))
        (br_if $over (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (i32.const 7))))
      (local.set $v (f64.add (local.get $v) (f64.mul (local.get $q) (f64.const 0.5))))))
  (if (i32.eq (local.get $t) (local.get $s))
    (then
      (local.set $v
        (f64.sub (local.get $v)
          (f64.mul (f64.mul (local.get $ac) (local.get $bd)) (call $v_get (global.get $GC4D) (local.get $t)))))))
  (if (i32.eq (local.get $b) (local.get $d))
    (then
      (local.set $g (i32.mul (local.get $b) (i32.const 7)))
      (local.set $v
        (f64.add (local.get $v)
          (f64.mul
            (f64.mul (f64.mul (local.get $ac) (local.get $ts))
              (f64.add (call $v_get (global.get $GS4D) (i32.add (local.get $g) (local.get $t)))
                (call $v_get (global.get $GS4D) (i32.add (local.get $g) (local.get $s)))))
            (f64.const 0.5))))))
  (if (i32.eq (local.get $a) (local.get $c))
    (then
      (local.set $g (i32.mul (local.get $a) (i32.const 7)))
      (local.set $v
        (f64.add (local.get $v)
          (f64.mul
            (f64.mul (f64.mul (local.get $bd) (local.get $ts))
              (f64.add (call $v_get (global.get $GS4D) (i32.add (local.get $g) (local.get $t)))
                (call $v_get (global.get $GS4D) (i32.add (local.get $g) (local.get $s)))))
            (f64.const 0.5))))))
  (local.get $v))

;; $v_block(to, n, st, k): THE EVEN OR THE ODD BLOCK of the lone water, laid both ways (ARMS.md B4; referee
;; `Arms::levels`, its first half): place (a, b, t) stands with its mirror (b, a, t), and an element is the motion to
;; (c, d, s) plus, or in the odd block less, the motion to (d, c, s).
;;   to: the block. n: its rows, 196 or 147. st: a row's bytes. k: 0 the even block, 1 the odd one.
;; Reads what $v_motion reads, $PV4D. Writes the block; the odd one's last column is 0 before the call.
;; Must not break: in the even block a pair that is its own mirror weighs sqrt(1/2), two of them 1/2; the energy
;; comes last, on the diagonal.
(func $v_block (param $to i32) (param $n i32) (param $st i32) (param $k i32)
  (local $i i32) (local $j i32) (local $a i32) (local $b i32) (local $t i32) (local $c i32) (local $d i32)
  (local $s i32) (local $v f64) (local $w f64)
  ;; one pass a row, inside it one a column up to the row
  (loop $row
    (call $v_both (i32.div_u (local.get $i) (i32.const 7)) (local.get $k))
    (local.set $b)
    (local.set $a)
    (local.set $t (i32.rem_u (local.get $i) (i32.const 7)))
    (local.set $j (i32.const 0))
    (loop $column
      (call $v_both (i32.div_u (local.get $j) (i32.const 7)) (local.get $k))
      (local.set $d)
      (local.set $c)
      (local.set $s (i32.rem_u (local.get $j) (i32.const 7)))
      (local.set $v
        (call $v_motion (local.get $a) (local.get $b) (local.get $t) (local.get $c) (local.get $d) (local.get $s)))
      (local.set $w
        (call $v_motion (local.get $a) (local.get $b) (local.get $t) (local.get $d) (local.get $c) (local.get $s)))
      (if (local.get $k)
        (then (local.set $v (f64.sub (local.get $v) (local.get $w))))
        (else
          (local.set $v (f64.add (local.get $v) (local.get $w)))
          (if (i32.eq (local.get $a) (local.get $b))
            (then
              (local.set $v
                (f64.mul (local.get $v)
                  (select (f64.const 0.5) (global.get $v_HALF) (i32.eq (local.get $c) (local.get $d))))))
            (else
              (if (i32.eq (local.get $c) (local.get $d))
                (then (local.set $v (f64.mul (local.get $v) (global.get $v_HALF)))))))))
      (if (i32.eq (local.get $i) (local.get $j))
        (then
          ;; the energy at 7 u + t, u = 7 a - a (a + 1) / 2 + b
          (local.set $v
            (f64.add (local.get $v)
              (call $v_get (global.get $PV4D)
                (i32.add
                  (i32.mul (i32.const 7)
                    (i32.add
                      (i32.sub (i32.mul (local.get $a) (i32.const 7))
                        (i32.shr_u (i32.mul (local.get $a) (i32.add (local.get $a) (i32.const 1))) (i32.const 1)))
                      (local.get $b)))
                  (local.get $t)))))))
      (call $v_set (i32.add (local.get $to) (i32.mul (local.get $i) (local.get $st))) (local.get $j) (local.get $v))
      (call $v_set (i32.add (local.get $to) (i32.mul (local.get $j) (local.get $st))) (local.get $i) (local.get $v))
      (br_if $column (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n)))))

;; $v_unfold(to, from, n, k): a state of a block over the 343 places (ARMS.md B4; referee `Arms::levels`): sqrt(1/2)
;; of its number at (a, b, t) and at (b, a, t), the second with the other sign in the odd block, and the number itself
;; where a = b.
;;   to: a state of $FI4D. from: the block's row. n: its places, 196 or 147. k: 0 even, 1 odd.
(func $v_unfold (param $to i32) (param $from i32) (param $n i32) (param $k i32)
  (local $i i32) (local $a i32) (local $b i32) (local $t i32) (local $v f64)
  ;; one pass a place of the block
  (loop $place
    (call $v_both (i32.div_u (local.get $i) (i32.const 7)) (local.get $k))
    (local.set $b)
    (local.set $a)
    (local.set $t (i32.rem_u (local.get $i) (i32.const 7)))
    (local.set $v (call $v_get (local.get $from) (local.get $i)))
    (if (i32.ne (local.get $a) (local.get $b)) (then (local.set $v (f64.mul (global.get $v_HALF) (local.get $v)))))
    (call $v_set (local.get $to)
      (i32.add (i32.mul (i32.add (i32.mul (local.get $a) (i32.const 7)) (local.get $b)) (i32.const 7))
        (local.get $t))
      (local.get $v))
    (call $v_set (local.get $to)
      (i32.add (i32.mul (i32.add (i32.mul (local.get $b) (i32.const 7)) (local.get $a)) (i32.const 7))
        (local.get $t))
      (select (f64.neg (local.get $v)) (local.get $v) (local.get $k)))
    (br_if $place (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n)))))

;; $v_means(k): x and x^2 of coordinate k between the ten states, laid both ways (ARMS.md B4; referee `Arms::levels`,
;; its last sums): over the 343 places, p = (FI_m FI_n) x, the sum of p and the sum of p x.
;;   k: 0 the first arm, 1 the second, 2 the angle. Reads $FI4D, $CV4D. Writes squares k and 3 + k of $XK4D.
(func $v_means (param $k i32)
  (local $m i32) (local $n i32) (local $g i32) (local $at i32) (local $xs i32) (local $fm i32) (local $fn i32)
  (local $x f64) (local $p f64) (local $one f64) (local $two f64)
  (local.set $xs (i32.add (call $v_curve_of (local.get $k)) (i32.const 128)))  ;; the coordinate's seven places
  ;; one pass a state m, inside it one a state n up to m
  (loop $line
    (local.set $n (i32.const 0))
    (loop $member
      (local.set $fm (i32.add (global.get $FI4D) (i32.mul (local.get $m) (i32.const 2752))))
      (local.set $fn (i32.add (global.get $FI4D) (i32.mul (local.get $n) (i32.const 2752))))
      (local.set $one (f64.const 0.0))
      (local.set $two (f64.const 0.0))
      (local.set $g (i32.const 0))
      ;; one pass a place, 49 a + 7 b + t; its index of coordinate k
      (loop $place
        (local.set $at (local.get $g))
        (if (i32.eqz (local.get $k)) (then (local.set $at (i32.div_u (local.get $g) (i32.const 49)))))
        (if (i32.eq (local.get $k) (i32.const 1)) (then (local.set $at (i32.div_u (local.get $g) (i32.const 7)))))
        (local.set $x (call $v_get (local.get $xs) (i32.rem_u (local.get $at) (i32.const 7))))
        (local.set $p
          (f64.mul
            (f64.mul (call $v_get (local.get $fm) (local.get $g)) (call $v_get (local.get $fn) (local.get $g)))
            (local.get $x)))
        (local.set $one (f64.add (local.get $one) (local.get $p)))
        (local.set $two (f64.add (local.get $two) (f64.mul (local.get $p) (local.get $x))))
        (br_if $place (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (i32.const 343))))
      (local.set $at
        (i32.add (i32.mul (local.get $k) (i32.const 100))
          (i32.add (i32.mul (local.get $m) (i32.const 10)) (local.get $n))))
      (call $v_set (global.get $XK4D) (local.get $at) (local.get $one))
      (call $v_set (global.get $XK4D) (i32.add (local.get $at) (i32.const 300)) (local.get $two))
      (local.set $at
        (i32.add (i32.mul (local.get $k) (i32.const 100))
          (i32.add (i32.mul (local.get $n) (i32.const 10)) (local.get $m))))
      (call $v_set (global.get $XK4D) (local.get $at) (local.get $one))
      (call $v_set (global.get $XK4D) (i32.add (local.get $at) (i32.const 300)) (local.get $two))
      (br_if $member (i32.le_u (local.tee $n (i32.add (local.get $n) (i32.const 1))) (local.get $m))))
    (br_if $line (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (i32.const 10)))))

;; $v_lone() -> i32 (export "v_lone"): THE LONE WATER: its arms and its angle together on 196 solved places, by the
;; mirror 343; its ten lowest levels, their states, and x and x^2 between them (ARMS.md B4; referee `Arms::lone`).
;; Result: 1; 0 with code 2 where a curve or one of the 196 energies does not stand, with code 3 where one is over 64
;; hartree above the least.
;; Reads the curves, kind 2's energies. Writes $DG4D, $LN4D, $XK4D, $GC4D to $FI4D, $LA4D and scratch.
;; Must not break: each block's digest is taken before its rotations; the picks run over the even levels, then the
;; odd.
(func $v_lone (export "v_lone") (result i32)
  (local $least f64) (local $x f64) (local $at i32) (local $n i32) (local $to i32)
  (if (i32.eqz
        (i32.and (i32.and (call $v_stand (i32.const 1)) (call $v_stand (i32.const 2)))
          (call $v_marked (i32.const 32) (i32.const 196))))
    (then (return (call $v_refuse (i32.const 2)))))
  (call $v_over (i32.const 32) (i32.const 196))
  (local.set $least)
  (if (i32.eqz) (then (return (call $v_refuse (i32.const 3)))))
  (call $v_factors)
  ;; the two blocks, their digests, their states
  (call $v_block (global.get $EA4D) (i32.const 196) (i32.const 1568) (i32.const 0))
  (call $b_zero (global.get $OA4D) (i32.const 174048))
  (call $v_block (global.get $OA4D) (i32.const 147) (i32.const 1184) (i32.const 1))
  (i64.store offset=0 (global.get $DG4D)
    (call $v_fnv (global.get $b_FNV) (global.get $EA4D) (i32.const 307328)))
  (i64.store offset=8 (global.get $DG4D)
    (call $v_fnv (global.get $b_FNV) (global.get $OA4D) (i32.const 174048)))
  (call $v_turn (global.get $EA4D) (global.get $EC4D) (i32.const 196) (i32.const 1568))
  (call $v_turn (global.get $OA4D) (global.get $OC4D) (i32.const 147) (i32.const 1184))
  (call $v_diagonal (global.get $LV4D) (global.get $EA4D) (i32.const 196) (i32.const 1568))
  (call $v_diagonal (i32.add (global.get $LV4D) (i32.const 1568)) (global.get $OA4D) (i32.const 147)
    (i32.const 1184))
  ;; the ten lowest of the 343
  (call $b_zero (global.get $FI4D) (i32.const 27520))
  (local.set $to (global.get $FI4D))
  (loop $state
    (call $v_pick (i32.const 343))
    (local.set $x)
    (local.set $at)
    (call $v_set (global.get $LN4D) (local.get $n) (local.get $x))
    (if (i32.lt_u (local.get $at) (i32.const 196))
      (then
        (call $v_unfold (local.get $to) (i32.add (global.get $EC4D) (i32.mul (local.get $at) (i32.const 1568)))
          (i32.const 196) (i32.const 0)))
      (else
        (call $v_unfold (local.get $to)
          (i32.add (global.get $OC4D) (i32.mul (i32.sub (local.get $at) (i32.const 196)) (i32.const 1184)))
          (i32.const 147) (i32.const 1))))
    (local.set $to (i32.add (local.get $to) (i32.const 2752)))
    (br_if $state (i32.lt_u (local.tee $n (i32.add (local.get $n) (i32.const 1))) (i32.const 10))))
  (f64.store offset=80 (global.get $LN4D) (local.get $least))
  (call $v_means (i32.const 0))
  (call $v_means (i32.const 1))
  (call $v_means (i32.const 2))
  (call $v_mark (i32.const 3) (i32.const 1))
  ;; the last water is the lone one: no answer, its steps, its means
  (f64.store offset=0 (global.get $LA4D) (f64.const 0.0))
  (local.set $n (i32.const 1))
  (loop $step
    (call $v_set (global.get $LA4D) (local.get $n)
      (f64.sub (call $v_get (global.get $LN4D) (local.get $n)) (f64.load offset=0 (global.get $LN4D))))
    (br_if $step (i32.lt_u (local.tee $n (i32.add (local.get $n) (i32.const 1))) (i32.const 10))))
  (f64.store offset=80 (global.get $LA4D) (call $v_square (i32.const 0) (i32.const 0) (i32.const 0)))
  (f64.store offset=88 (global.get $LA4D) (call $v_square (i32.const 1) (i32.const 0) (i32.const 0)))
  (f64.store offset=96 (global.get $LA4D) (call $v_square (i32.const 2) (i32.const 0) (i32.const 0)))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; ARMS.md B5 and B6: the answer

;; $v_pull(minus, plus, h) -> (f64 f64): the slope and the curve of a number that is 0 at rest, minus at -h and plus
;; at +h (referee `Arms::pull`).
(func $v_pull (param $minus f64) (param $plus f64) (param $h f64) (result f64 f64)
  (f64.div (f64.sub (local.get $plus) (local.get $minus)) (f64.mul (f64.const 2.0) (local.get $h)))
  (f64.div (f64.add (local.get $plus) (local.get $minus)) (f64.mul (local.get $h) (local.get $h))))

;; $v_feel() -> i32: THE ANSWER: the ten states under a neighbour's pull, sum of g x + c x^2 / 2 over the three
;; coordinates, and the lowest level less the lone one (ARMS.md B5; referee `Arms::answer`).
;;   $UU4D holds six energies, hartree: what the body has over its rest where the water's coordinate 0 stands at -h,
;;   at +h, then 1, then 2.
;; Result: 1; 0 with code 2, 3 or 4, and then $LA4D is as it was.
;; Reads the lone water, kind 2's places 196 to 200, $XK4D. Writes $LA4D: the answer, the nine steps, the three means.
;; Must not break: the lone water's own two energies come off first; the pulls join a number k by k.
(func $v_feel (result i32)
  (local $k i32) (local $m i32) (local $n i32) (local $at i32) (local $lone i32) (local $new i32) (local $good i32)
  (local $rest f64) (local $minus f64) (local $plus f64) (local $v f64) (local $low f64) (local $x f64)
  (local $g0 f64) (local $g1 f64) (local $g2 f64) (local $c0 f64) (local $c1 f64) (local $c2 f64)
  (if (i32.eqz (i32.and (call $v_stand (i32.const 3)) (call $v_marked (i32.const 228) (i32.const 5))))
    (then (return (call $v_refuse (i32.const 2)))))
  (if (i32.eqz (call $v_all_finite (global.get $UU4D) (i32.const 6)))
    (then (return (call $v_refuse (i32.const 3)))))
  ;; 1. a slope and a curve a coordinate; the second arm's lone energies are the first's
  (local.set $rest (call $v_get (global.get $EN4D) (i32.const 228)))
  (loop $coordinate
    (local.set $lone
      (i32.add (global.get $EN4D)
        (select (i32.const 1848) (i32.const 1832) (i32.eq (local.get $k) (i32.const 2)))))  ;; places 231 and 229
    (local.set $at (i32.add (global.get $UU4D) (i32.shl (local.get $k) (i32.const 4))))
    (local.set $minus
      (f64.sub (f64.load offset=0 (local.get $at)) (f64.sub (f64.load offset=0 (local.get $lone)) (local.get $rest))))
    (local.set $plus
      (f64.sub (f64.load offset=8 (local.get $at)) (f64.sub (f64.load offset=8 (local.get $lone)) (local.get $rest))))
    (local.set $g0 (local.get $g1))
    (local.set $c0 (local.get $c1))
    (local.set $g1 (local.get $g2))
    (local.set $c1 (local.get $c2))
    (call $v_pull (local.get $minus) (local.get $plus) (f64.load offset=80 (call $v_curve_of (local.get $k))))
    (local.set $c2)
    (local.set $g2)
    (br_if $coordinate (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 3))))
  ;; 2. the ten levels on the diagonal, and the pulls
  (loop $line
    (local.set $n (i32.const 0))
    (loop $member
      (local.set $v
        (select (call $v_get (global.get $LN4D) (local.get $m)) (f64.const 0.0)
          (i32.eq (local.get $m) (local.get $n))))
      (local.set $v
        (f64.add
          (f64.add
            (f64.add (local.get $v)
              (f64.add
                (f64.mul (local.get $g0) (call $v_square (i32.const 0) (local.get $m) (local.get $n)))
                (f64.mul (f64.mul (f64.const 0.5) (local.get $c0))
                  (call $v_square (i32.const 3) (local.get $m) (local.get $n)))))
            (f64.add
              (f64.mul (local.get $g1) (call $v_square (i32.const 1) (local.get $m) (local.get $n)))
              (f64.mul (f64.mul (f64.const 0.5) (local.get $c1))
                (call $v_square (i32.const 4) (local.get $m) (local.get $n)))))
          (f64.add
            (f64.mul (local.get $g2) (call $v_square (i32.const 2) (local.get $m) (local.get $n)))
            (f64.mul (f64.mul (f64.const 0.5) (local.get $c2))
              (call $v_square (i32.const 5) (local.get $m) (local.get $n))))))
      (call $v_set (i32.add (global.get $CA4D) (i32.mul (local.get $m) (i32.const 80))) (local.get $n) (local.get $v))
      (call $v_set (i32.add (global.get $CA4D) (i32.mul (local.get $n) (i32.const 80))) (local.get $m) (local.get $v))
      (br_if $member (i32.le_u (local.tee $n (i32.add (local.get $n) (i32.const 1))) (local.get $m))))
    (br_if $line (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (i32.const 10))))
  (call $v_small (i32.const 10) (i32.const 80))
  ;; 3. the lowest level less the lone one, and the steps over it
  (local.set $new (i32.add (global.get $LV4D) (i32.const 1024)))  ;; the water in hand
  (call $b_zero (local.get $new) (i32.const 128))
  (call $v_pick (i32.const 10))
  (local.set $low)
  (local.set $at)
  (f64.store offset=0 (local.get $new) (f64.sub (local.get $low) (f64.load offset=0 (global.get $LN4D))))
  (local.set $at (i32.add (global.get $CC4D) (i32.mul (local.get $at) (i32.const 80))))
  (local.set $n (i32.const 1))
  (loop $step
    (call $v_pick (i32.const 10))
    (local.set $x)
    (drop)
    (call $v_set (local.get $new) (local.get $n) (f64.sub (local.get $x) (local.get $low)))
    (br_if $step (i32.lt_u (local.tee $n (i32.add (local.get $n) (i32.const 1))) (i32.const 10))))
  ;; 4. the lowest state's mean places, each within two widths of the lone water's
  (local.set $good (i32.const 1))
  (local.set $k (i32.const 0))
  (loop $mean
    (local.set $v (f64.const 0.0))
    (local.set $m (i32.const 0))
    (loop $row
      (local.set $n (i32.const 0))
      (loop $number
        (local.set $v
          (f64.add (local.get $v)
            (f64.mul
              (f64.mul (call $v_get (local.get $at) (local.get $m)) (call $v_get (local.get $at) (local.get $n)))
              (call $v_square (local.get $k) (local.get $m) (local.get $n)))))
        (br_if $number (i32.lt_u (local.tee $n (i32.add (local.get $n) (i32.const 1))) (i32.const 10))))
      (br_if $row (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (i32.const 10))))
    (call $v_set (i32.add (local.get $new) (i32.const 80)) (local.get $k) (local.get $v))
    (local.set $good
      (i32.and (local.get $good)
        (f64.le
          (f64.abs (f64.sub (local.get $v) (call $v_square (local.get $k) (i32.const 0) (i32.const 0))))
          (f64.mul (f64.const 2.0) (f64.load offset=72 (call $v_curve_of (local.get $k)))))))
    (br_if $mean (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 3))))
  (if (i32.eqz (local.get $good)) (then (return (call $v_refuse (i32.const 4)))))
  (call $b_copy (global.get $LA4D) (local.get $new) (i32.const 128))
  (i32.const 1))

;; $v_answer(e0, e1, e2, e3, e4, e5) -> f64 (export "v_answer"): $v_feel on six energies in hand (ARMS.md B5; referee
;; `Arms::answer`). Result: hartree, under 0 where the water gives energy back; 0.0 where it is refused.
(func $v_answer (export "v_answer") (param $e0 f64) (param $e1 f64) (param $e2 f64) (param $e3 f64) (param $e4 f64)
  (param $e5 f64) (result f64)
  (f64.store offset=0 (global.get $UU4D) (local.get $e0))
  (f64.store offset=8 (global.get $UU4D) (local.get $e1))
  (f64.store offset=16 (global.get $UU4D) (local.get $e2))
  (f64.store offset=24 (global.get $UU4D) (local.get $e3))
  (f64.store offset=32 (global.get $UU4D) (local.get $e4))
  (f64.store offset=40 (global.get $UU4D) (local.get $e5))
  (if (i32.eqz (call $v_feel)) (then (return (f64.const 0.0))))
  (f64.load offset=0 (global.get $LA4D)))

;; $v_one(kind, w) -> i32: $v_feel for water w of a body, on the body's own places (ARMS.md B5; referee
;; `Arms::water`).
;;   kind: 3 to 7. w: 0 or 1, and 2 in kind 4. Result: 1 with the answer in $LA4D; 0 with code 1, or 2 where its rest
;;   or one of its six places has no energy, or $v_feel's.
(func $v_one (param $kind i32) (param $w i32) (result i32)
  (local $from i32) (local $at i32) (local $j i32)
  (if (i32.or (i32.gt_u (i32.sub (local.get $kind) (i32.const 3)) (i32.const 4))
        (i32.ge_u (local.get $w) (select (i32.const 3) (i32.const 2) (i32.eq (local.get $kind) (i32.const 4)))))
    (then (return (call $v_refuse (i32.const 1)))))
  (local.set $from (call $v_from (local.get $kind)))
  (local.set $at (i32.add (i32.add (local.get $from) (i32.const 1)) (i32.mul (local.get $w) (i32.const 6))))
  (if (i32.eqz
        (i32.and (call $v_marked (local.get $from) (i32.const 1)) (call $v_marked (local.get $at) (i32.const 6))))
    (then (return (call $v_refuse (i32.const 2)))))
  ;; one pass a place, less the body's rest
  (loop $place
    (call $v_set (global.get $UU4D) (local.get $j)
      (f64.sub (call $v_get (global.get $EN4D) (i32.add (local.get $at) (local.get $j)))
        (call $v_get (global.get $EN4D) (local.get $from))))
    (br_if $place (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 6))))
  (call $v_feel))

;; $v_water(kind, w) -> f64 (export "v_water"): the answer of water w of a body, hartree; 0.0 where $v_one is refused
;; (referee `Arms::water`).
(func $v_water (export "v_water") (param $kind i32) (param $w i32) (result f64)
  (if (i32.eqz (call $v_one (local.get $kind) (local.get $w))) (then (return (f64.const 0.0))))
  (f64.load offset=0 (global.get $LA4D)))

;; $v_pair() -> f64 (export "v_pair"): A PAIR'S ANSWER, water 0's and water 1's of kind 3, hartree (ARMS.md B5;
;; referee `Arms::pair`). 0.0 where either is refused; the first refusal ends it.
(func $v_pair (export "v_pair") (result f64)
  (local $first f64)
  (if (i32.eqz (call $v_one (i32.const 3) (i32.const 0))) (then (return (f64.const 0.0))))
  (local.set $first (f64.load offset=0 (global.get $LA4D)))
  (if (i32.eqz (call $v_one (i32.const 3) (i32.const 1))) (then (return (f64.const 0.0))))
  (f64.add (local.get $first) (f64.load offset=0 (global.get $LA4D))))

;; $v_third() -> f64 (export "v_third"): A THIRD'S ANSWER, hartree: from +0.0, water by water, its answer among the
;; three less its answer in the first of its two pairs, less that in the second (ARMS.md B6; referee `Arms::third`).
;;   Water 0 is water 0 of kinds 5 and 6; water 1 is water 1 of kind 5 and water 0 of kind 7; water 2 is water 1 of
;;   kinds 6 and 7. 0.0 where one is refused; the first refusal ends it.
(func $v_third (export "v_third") (result f64)
  (local $w i32) (local $sum f64) (local $own f64)
  ;; one pass a water
  (loop $water
    (if (i32.eqz (call $v_one (i32.const 4) (local.get $w))) (then (return (f64.const 0.0))))
    (local.set $own (f64.load offset=0 (global.get $LA4D)))
    ;; the first pair: kind 5, 5, 6, its water 0, 1, 1
    (if (i32.eqz
          (call $v_one (i32.add (i32.const 5) (i32.shr_u (local.get $w) (i32.const 1)))
            (i32.ne (local.get $w) (i32.const 0))))
      (then (return (f64.const 0.0))))
    (local.set $own (f64.sub (local.get $own) (f64.load offset=0 (global.get $LA4D))))
    ;; the second: kind 6, 7, 7, its water 0, 0, 1
    (if (i32.eqz
          (call $v_one (i32.add (i32.const 6) (i32.ne (local.get $w) (i32.const 0)))
            (i32.shr_u (local.get $w) (i32.const 1))))
      (then (return (f64.const 0.0))))
    (local.set $sum
      (f64.add (local.get $sum) (f64.sub (local.get $own) (f64.load offset=0 (global.get $LA4D)))))
    (br_if $water (i32.lt_u (local.tee $w (i32.add (local.get $w) (i32.const 1))) (i32.const 3))))
  (local.get $sum))

;; $v_held(rest, a0, a1, t0, t1) -> f64 (export "v_held"): the mean of a quantity of one water over its lowest state,
;; from the quantity at rest, with the first arm at -h and +h and with the angle at -h and +h; the second arm answers
;; as the first (ARMS.md, choice 4; referee `Arms::held`).
;; Result: in the quantity's unit; 0.0 with code 2 where the lone water does not stand, with code 3 where a number is
;; none. Must not break: from rest, coordinate by coordinate, + (g x + c/2 x^2) of the lowest state.
(func $v_held (export "v_held") (param $rest f64) (param $a0 f64) (param $a1 f64) (param $t0 f64) (param $t1 f64)
  (result f64)
  (local $k i32) (local $g f64) (local $c f64) (local $sum f64)
  (if (i32.eqz (call $v_stand (i32.const 3)))
    (then (drop (call $v_refuse (i32.const 2))) (return (f64.const 0.0))))
  (if (i32.eqz
        (i32.and
          (i32.and (call $v_finite (local.get $rest))
            (i32.and (call $v_finite (local.get $a0)) (call $v_finite (local.get $a1))))
          (i32.and (call $v_finite (local.get $t0)) (call $v_finite (local.get $t1)))))
    (then (drop (call $v_refuse (i32.const 3))) (return (f64.const 0.0))))
  (local.set $sum (local.get $rest))
  ;; one pass a coordinate
  (loop $coordinate
    (if (i32.eq (local.get $k) (i32.const 2))
      (then
        (local.set $a0 (local.get $t0))
        (local.set $a1 (local.get $t1))))
    (call $v_pull (f64.sub (local.get $a0) (local.get $rest)) (f64.sub (local.get $a1) (local.get $rest))
      (f64.load offset=80 (call $v_curve_of (local.get $k))))
    (local.set $c)
    (local.set $g)
    (local.set $sum
      (f64.add (local.get $sum)
        (f64.add
          (f64.mul (local.get $g) (call $v_square (local.get $k) (i32.const 0) (i32.const 0)))
          (f64.mul (f64.mul (f64.const 0.5) (local.get $c))
            (call $v_square (i32.add (local.get $k) (i32.const 3)) (i32.const 0) (i32.const 0))))))
    (br_if $coordinate (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 3))))
  (local.get $sum))

;; ---------------------------------------------------------------------------------------------
;; ARMS.md B7: the function

;; $v_charge(q, held, rest) -> i32 (export "v_charge"): the charges' part of every pair's answer is the pair's bare
;; field times q^2 ((held / rest)^2 - 1) (ARMS.md B7; referee `Arms::charge`).
;;   q: the law's charge on a hydrogen, e. held, rest: the dipole over the lowest state and at rest, in one unit.
;; Result: 1; 0 with code 3 where one is no number or rest is 0. Writes $SH4D @40 to @63; the function goes.
(func $v_charge (export "v_charge") (param $q f64) (param $held f64) (param $rest f64) (result i32)
  (local $ratio f64)
  (if (i32.or
        (i32.eqz
          (i32.and (i32.and (call $v_finite (local.get $q)) (call $v_finite (local.get $held)))
            (call $v_finite (local.get $rest))))
        (f64.eq (local.get $rest) (f64.const 0.0)))
    (then (return (call $v_refuse (i32.const 3)))))
  (local.set $ratio (f64.div (local.get $held) (local.get $rest)))
  (f64.store offset=40 (global.get $SH4D) (local.get $q))
  (f64.store offset=48 (global.get $SH4D) (local.get $ratio))
  (f64.store offset=56 (global.get $SH4D)  ;; the factor
    (f64.mul (f64.mul (local.get $q) (local.get $q))
      (f64.sub (f64.mul (local.get $ratio) (local.get $ratio)) (f64.const 1.0))))
  (call $v_mark (i32.const 4) (i32.const 1))
  (call $v_mark (i32.const 5) (i32.const 0))
  (i32.const 1))

;; $v_field(p) -> f64: the bare field of a pair at unit charge, z_a z_b / r over the nine site pairs, z -2 on an
;; oxygen and 1 on a hydrogen, a ascending and within it b, from +0.0 (ARMS.md B7; referee `field`).
;;   p: eighteen coordinates, O H H O H H. Result: one over bohr.
(func $v_field (param $p i32) (result f64)
  (local $a i32) (local $b i32) (local $pa i32) (local $pb i32) (local $dx f64) (local $dy f64) (local $dz f64)
  (local $f f64)
  ;; one pass a site of the first molecule, inside it one a site of the second
  (local.set $pa (local.get $p))
  (loop $first
    (local.set $pb (i32.add (local.get $p) (i32.const 72)))
    (local.set $b (i32.const 0))
    (loop $second
      (local.set $dx (f64.sub (f64.load offset=0 (local.get $pa)) (f64.load offset=0 (local.get $pb))))
      (local.set $dy (f64.sub (f64.load offset=8 (local.get $pa)) (f64.load offset=8 (local.get $pb))))
      (local.set $dz (f64.sub (f64.load offset=16 (local.get $pa)) (f64.load offset=16 (local.get $pb))))
      (local.set $f
        (f64.add (local.get $f)
          (f64.div
            (f64.mul (select (f64.const 1.0) (f64.const -2.0) (local.get $a))
              (select (f64.const 1.0) (f64.const -2.0) (local.get $b)))
            (f64.sqrt (call $v_dot (local.get $dx) (local.get $dy) (local.get $dz)
              (local.get $dx) (local.get $dy) (local.get $dz))))))
      (local.set $pb (i32.add (local.get $pb) (i32.const 24)))
      (br_if $second (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (i32.const 3))))
    (local.set $pa (i32.add (local.get $pa) (i32.const 24)))
    (br_if $first (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (i32.const 3))))
  (local.get $f))

;; $v_dot(ax, ay, az, bx, by, bz) -> f64: (ax bx + ay by) + az bz.
(func $v_dot (param $ax f64) (param $ay f64) (param $az f64) (param $bx f64) (param $by f64) (param $bz f64)
  (result f64)
  (f64.add
    (f64.add (f64.mul (local.get $ax) (local.get $bx)) (f64.mul (local.get $ay) (local.get $by)))
    (f64.mul (local.get $az) (local.get $bz))))

;; $v_long(x, y, z) -> f64: the length of a vector, 1e-9 bohr at the least (referee `floored`).
(func $v_long (param $x f64) (param $y f64) (param $z f64) (result f64)
  (local $r f64)
  (local.set $r
    (f64.sqrt
      (call $v_dot (local.get $x) (local.get $y) (local.get $z) (local.get $x) (local.get $y) (local.get $z))))
  (select (f64.const 0x1.12e0be826d695p-30) (local.get $r) (f64.lt (local.get $r) (f64.const 0x1.12e0be826d695p-30))))

;; $v_along(x, y, z, ux, uy, uz) -> f64: the unit vector along (x, y, z) against u: one over the length first, then
;; each number times it, then the product (referee `contact`).
(func $v_along (param $x f64) (param $y f64) (param $z f64) (param $ux f64) (param $uy f64) (param $uz f64)
  (result f64)
  (local $i f64)
  (local.set $i (f64.div (f64.const 1.0) (call $v_long (local.get $x) (local.get $y) (local.get $z))))
  (call $v_dot (f64.mul (local.get $x) (local.get $i)) (f64.mul (local.get $y) (local.get $i))
    (f64.mul (local.get $z) (local.get $i)) (local.get $ux) (local.get $uy) (local.get $uz)))

;; $v_contacts(p, co): a pair's four contacts, five words each, as S5y has them (GROWN.md B3 step 2, $yf_contacts of
;; 9q_fit5y.wat; referee `fit5y::coordinates`): the length r from a hydrogen to the other molecule's oxygen, bohr, and
;; for one under 8.0 the cosine c at the hydrogen, held to -1 and 1, the cosine p on the acceptor's bisector, its
;; azimuth w and the switch. The words of one that is not under 8.0 are 0.0 past its r.
;;   p: eighteen coordinates. co: where the twenty words land. Contacts 0 and 1 are the first molecule's hydrogens,
;;   2 and 3 the second's.
;; Must not break: the vector is the first molecule's site less the second's, and its sign turns, a zero's too, where
;; the second gives the hydrogen.
(func $v_contacts (param $p i32) (param $co i32)
  (local $k i32) (local $give i32) (local $take i32) (local $hand i32)
  (local $dx f64) (local $dy f64) (local $dz f64) (local $r f64) (local $c f64) (local $q f64) (local $un f64)
  (local $ax f64) (local $ay f64) (local $az f64) (local $bx f64) (local $by f64) (local $bz f64)
  (local $x f64) (local $x2 f64) (local $x3 f64)
  (call $b_zero (local.get $co) (i32.const 160))
  ;; one pass a contact: the giver's oxygen, its hydrogen, the taker's oxygen
  (loop $contact
    (local.set $give (local.get $p))
    (local.set $take (i32.add (local.get $p) (i32.const 72)))
    (if (i32.gt_u (local.get $k) (i32.const 1))
      (then
        (local.set $give (local.get $take))
        (local.set $take (local.get $p))))
    (local.set $hand
      (i32.add (local.get $give)
        (i32.mul (i32.add (i32.and (local.get $k) (i32.const 1)) (i32.const 1)) (i32.const 24))))
    (if (i32.gt_u (local.get $k) (i32.const 1))
      (then
        (local.set $dx
          (f64.neg (f64.sub (f64.load offset=0 (local.get $take)) (f64.load offset=0 (local.get $hand)))))
        (local.set $dy
          (f64.neg (f64.sub (f64.load offset=8 (local.get $take)) (f64.load offset=8 (local.get $hand)))))
        (local.set $dz
          (f64.neg (f64.sub (f64.load offset=16 (local.get $take)) (f64.load offset=16 (local.get $hand))))))
      (else
        (local.set $dx (f64.sub (f64.load offset=0 (local.get $hand)) (f64.load offset=0 (local.get $take))))
        (local.set $dy (f64.sub (f64.load offset=8 (local.get $hand)) (f64.load offset=8 (local.get $take))))
        (local.set $dz (f64.sub (f64.load offset=16 (local.get $hand)) (f64.load offset=16 (local.get $take))))))
    (local.set $r (call $v_long (local.get $dx) (local.get $dy) (local.get $dz)))
    (f64.store offset=0 (local.get $co) (local.get $r))
    (if (f64.lt (local.get $r) (f64.const 8.0))
      (then
        ;; the unit vector
        (local.set $x (f64.div (f64.const 1.0) (local.get $r)))
        (local.set $dx (f64.mul (local.get $dx) (local.get $x)))
        (local.set $dy (f64.mul (local.get $dy) (local.get $x)))
        (local.set $dz (f64.mul (local.get $dz) (local.get $x)))
        ;; against the giver's arm, from its hydrogen to its oxygen
        (local.set $c
          (f64.neg
            (call $v_along
              (f64.sub (f64.load offset=0 (local.get $give)) (f64.load offset=0 (local.get $hand)))
              (f64.sub (f64.load offset=8 (local.get $give)) (f64.load offset=8 (local.get $hand)))
              (f64.sub (f64.load offset=16 (local.get $give)) (f64.load offset=16 (local.get $hand)))
              (local.get $dx) (local.get $dy) (local.get $dz))))
        (if (f64.lt (local.get $c) (f64.const -1.0)) (then (local.set $c (f64.const -1.0))))
        (if (f64.gt (local.get $c) (f64.const 1.0)) (then (local.set $c (f64.const 1.0))))
        ;; the taker's two arms, and u along their sum and along their cross product
        (local.set $ax (f64.sub (f64.load offset=24 (local.get $take)) (f64.load offset=0 (local.get $take))))
        (local.set $ay (f64.sub (f64.load offset=32 (local.get $take)) (f64.load offset=8 (local.get $take))))
        (local.set $az (f64.sub (f64.load offset=40 (local.get $take)) (f64.load offset=16 (local.get $take))))
        (local.set $bx (f64.sub (f64.load offset=48 (local.get $take)) (f64.load offset=0 (local.get $take))))
        (local.set $by (f64.sub (f64.load offset=56 (local.get $take)) (f64.load offset=8 (local.get $take))))
        (local.set $bz (f64.sub (f64.load offset=64 (local.get $take)) (f64.load offset=16 (local.get $take))))
        (local.set $q
          (call $v_along (f64.add (local.get $ax) (local.get $bx)) (f64.add (local.get $ay) (local.get $by))
            (f64.add (local.get $az) (local.get $bz)) (local.get $dx) (local.get $dy) (local.get $dz)))
        (local.set $un
          (call $v_along
            (f64.sub (f64.mul (local.get $ay) (local.get $bz)) (f64.mul (local.get $az) (local.get $by)))
            (f64.sub (f64.mul (local.get $az) (local.get $bx)) (f64.mul (local.get $ax) (local.get $bz)))
            (f64.sub (f64.mul (local.get $ax) (local.get $by)) (f64.mul (local.get $ay) (local.get $bx)))
            (local.get $dx) (local.get $dy) (local.get $dz)))
        (f64.store offset=8 (local.get $co) (local.get $c))
        (f64.store offset=16 (local.get $co) (local.get $q))
        (f64.store offset=24 (local.get $co)
          (f64.sub
            (f64.add (f64.mul (f64.mul (f64.const 2.0) (local.get $un)) (local.get $un))
              (f64.mul (local.get $q) (local.get $q)))
            (f64.const 1.0)))
        ;; the switch, 1.0 up to 6.0 bohr and then its line over the band
        (f64.store offset=32 (local.get $co) (f64.const 1.0))
        (if (f64.gt (local.get $r) (f64.const 6.0))
          (then
            (local.set $x (f64.div (f64.sub (local.get $r) (f64.const 6.0)) (f64.const 2.0)))
            (local.set $x2 (f64.mul (local.get $x) (local.get $x)))
            (local.set $x3 (f64.mul (local.get $x2) (local.get $x)))
            (f64.store offset=32 (local.get $co)
              (f64.sub
                (f64.add (f64.sub (f64.const 1.0) (f64.mul (f64.const 10.0) (local.get $x3)))
                  (f64.mul (f64.mul (f64.const 15.0) (local.get $x3)) (local.get $x)))
                (f64.mul (f64.mul (f64.const 6.0) (local.get $x3)) (local.get $x2))))))))
    (local.set $co (i32.add (local.get $co) (i32.const 40)))
    (br_if $contact (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 4)))))

;; $v_columns(co, rate, v): THE FOURTEEN COLUMNS of a pair (ARMS.md B7; referee `columns`): over its contacts under
;; 8.0, column 7 g + m takes H_g T_m, x = e^-(rate r), H = S x, S (x x), T = 1, c, p, w, c c, c p, p p.
;;   co: the pair's twenty words ($v_contacts). rate: one over bohr. v: where the fourteen land.
(func $v_columns (param $co i32) (param $rate f64) (param $v i32)
  (local $k i32) (local $r f64) (local $c f64) (local $p f64) (local $x f64) (local $h f64) (local $g i32)
  (local $to i32)
  (call $b_zero (local.get $v) (i32.const 112))
  ;; one pass a contact
  (loop $contact
    (local.set $r (f64.load offset=0 (local.get $co)))
    (if (f64.lt (local.get $r) (f64.const 8.0))
      (then
        (local.set $c (f64.load offset=8 (local.get $co)))
        (local.set $p (f64.load offset=16 (local.get $co)))
        (local.set $x (call $b_exp (f64.neg (f64.mul (local.get $rate) (local.get $r)))))
        (local.set $h (f64.mul (f64.load offset=32 (local.get $co)) (local.get $x)))
        (local.set $to (local.get $v))
        (local.set $g (i32.const 0))
        ;; one pass a power
        (loop $power
          (f64.store offset=0 (local.get $to) (f64.add (f64.load offset=0 (local.get $to)) (local.get $h)))
          (f64.store offset=8 (local.get $to)
            (f64.add (f64.load offset=8 (local.get $to)) (f64.mul (local.get $h) (local.get $c))))
          (f64.store offset=16 (local.get $to)
            (f64.add (f64.load offset=16 (local.get $to)) (f64.mul (local.get $h) (local.get $p))))
          (f64.store offset=24 (local.get $to)
            (f64.add (f64.load offset=24 (local.get $to))
              (f64.mul (local.get $h) (f64.load offset=24 (local.get $co)))))
          (f64.store offset=32 (local.get $to)
            (f64.add (f64.load offset=32 (local.get $to))
              (f64.mul (local.get $h) (f64.mul (local.get $c) (local.get $c)))))
          (f64.store offset=40 (local.get $to)
            (f64.add (f64.load offset=40 (local.get $to))
              (f64.mul (local.get $h) (f64.mul (local.get $c) (local.get $p)))))
          (f64.store offset=48 (local.get $to)
            (f64.add (f64.load offset=48 (local.get $to))
              (f64.mul (local.get $h) (f64.mul (local.get $p) (local.get $p)))))
          (local.set $h (f64.mul (f64.load offset=32 (local.get $co)) (f64.mul (local.get $x) (local.get $x))))
          (local.set $to (i32.add (local.get $to) (i32.const 56)))
          (br_if $power (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (i32.const 2))))))
    (local.set $co (i32.add (local.get $co) (i32.const 40)))
    (br_if $contact (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 4)))))

;; $v_row(e, a) -> i32 (export "v_row"): the page's pair joins the function's rows (ARMS.md B7; referee `Arms::row`).
;;   e: the pair's energy less its two alone, hartree. a: its answer, hartree.
;; Result: the rows; 0 with code 1 where 512 stand, with code 3 where a number or the field is none. The function
;; goes.
(func $v_row (export "v_row") (param $e f64) (param $a f64) (result i32)
  (local $n i32) (local $f f64) (local $to i32)
  (local.set $n (call $v_stand (i32.const 6)))
  (if (i32.ge_u (local.get $n) (i32.const 512)) (then (return (call $v_refuse (i32.const 1)))))
  (local.set $f (call $v_field (global.get $PG4D)))
  (if (i32.eqz
        (i32.and
          (i32.and (call $v_finite (local.get $e)) (call $v_finite (local.get $a)))
          (i32.and (call $v_all_finite (global.get $PG4D) (i32.const 18)) (call $v_finite (local.get $f)))))
    (then (return (call $v_refuse (i32.const 3)))))
  (local.set $to (i32.add (global.get $RW4D) (i32.mul (local.get $n) (i32.const 192))))
  (call $b_copy (local.get $to) (global.get $PG4D) (i32.const 144))
  (call $b_zero (i32.add (local.get $to) (i32.const 144)) (i32.const 48))
  (f64.store offset=144 (local.get $to) (local.get $e))
  (f64.store offset=152 (local.get $to) (local.get $a))
  (f64.store offset=160 (local.get $to) (local.get $f))
  (local.set $n (i32.add (local.get $n) (i32.const 1)))
  (call $v_mark (i32.const 6) (local.get $n))
  (call $v_mark (i32.const 5) (i32.const 0))
  (local.get $n))

;; $v_normal(n): the scales, the columns scaled and weighted in place, and the normal matrix with its right side
;; (ARMS.md B7; referee `Arms::normal`): s_j = 1 / sqrt((sum over the rows of v^2) / n), 1.0 where the sum is 0; z =
;; (v s) w; each entry takes the rows in ascending order.
;;   n: the rows. Reads $FZ4D, $FW4D, $FY4D. Writes $FS4D, $FZ4D, $NM4D, $GV4D.
(func $v_normal (param $n i32)
  (local $z i32) (local $end i32) (local $j i32) (local $k i32) (local $i i32) (local $at i32) (local $x f64)
  (call $b_zero (global.get $FS4D) (i32.sub (global.get $FX4D) (global.get $FS4D)))
  (local.set $end (i32.add (global.get $FZ4D) (i32.mul (local.get $n) (i32.const 112))))
  (local.set $z (global.get $FZ4D))
  ;; one pass a row's squares
  (loop $row
    (local.set $j (i32.const 0))
    (loop $column
      (local.set $x (call $v_get (local.get $z) (local.get $j)))
      (call $v_set (global.get $FS4D) (local.get $j)
        (f64.add (call $v_get (global.get $FS4D) (local.get $j)) (f64.mul (local.get $x) (local.get $x))))
      (br_if $column (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 14))))
    (br_if $row (i32.lt_u (local.tee $z (i32.add (local.get $z) (i32.const 112))) (local.get $end))))
  ;; one pass a scale
  (local.set $j (i32.const 0))
  (loop $scale
    (local.set $x (call $v_get (global.get $FS4D) (local.get $j)))
    (call $v_set (global.get $FS4D) (local.get $j)
      (select (f64.const 1.0)
        (f64.div (f64.const 1.0) (f64.sqrt (f64.div (local.get $x) (f64.convert_i32_u (local.get $n)))))
        (f64.eq (local.get $x) (f64.const 0.0))))
    (br_if $scale (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 14))))
  ;; one pass a row: its columns in place, then its products
  (local.set $z (global.get $FZ4D))
  (loop $row
    (local.set $j (i32.const 0))
    (loop $column
      (call $v_set (local.get $z) (local.get $j)
        (f64.mul
          (f64.mul (call $v_get (local.get $z) (local.get $j)) (call $v_get (global.get $FS4D) (local.get $j)))
          (call $v_get (global.get $FW4D) (local.get $i))))
      (br_if $column (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 14))))
    (local.set $j (i32.const 0))
    (loop $column
      (local.set $x (call $v_get (local.get $z) (local.get $j)))
      (call $v_set (global.get $GV4D) (local.get $j)
        (f64.add (call $v_get (global.get $GV4D) (local.get $j))
          (f64.mul (local.get $x) (call $v_get (global.get $FY4D) (local.get $i)))))
      (local.set $k (local.get $j))
      (loop $down
        (local.set $at (i32.add (i32.mul (local.get $j) (i32.const 14)) (local.get $k)))
        (call $v_set (global.get $NM4D) (local.get $at)
          (f64.add (call $v_get (global.get $NM4D) (local.get $at))
            (f64.mul (local.get $x) (call $v_get (local.get $z) (local.get $k)))))
        (br_if $down (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 14))))
      (br_if $column (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 14))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $row (i32.lt_u (local.tee $z (i32.add (local.get $z) (i32.const 112))) (local.get $end)))))

;; $v_factor(add) -> i32: CHOLESKY'S FACTOR of the normal matrix with add on its diagonal, column by column, each
;; entry less the products of the columns before it, ascending; then the two triangles, the forward one column by
;; column, the back one row by row (ARMS.md B7; referee `Arms::solve`).
;;   add: the ridge times the rows. Result: 1; 0 where a pivot is not over 0, and a NaN is not.
;; Reads $NM4D, $GV4D. Writes $LF4D and $FX4D, the solution.
(func $v_factor (param $add f64) (result i32)
  (local $j i32) (local $k i32) (local $i i32) (local $col i32) (local $old i32) (local $x f64)
  ;; one pass a column j, at col
  (loop $column
    (local.set $col (i32.add (global.get $LF4D) (i32.mul (local.get $j) (i32.const 112))))
    (local.set $i (local.get $j))
    (loop $lay
      (call $v_set (local.get $col) (local.get $i)
        (call $v_get (i32.add (global.get $NM4D) (i32.mul (local.get $j) (i32.const 112))) (local.get $i)))
      (br_if $lay (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 14))))
    (call $v_set (local.get $col) (local.get $j)
      (f64.add (call $v_get (local.get $col) (local.get $j)) (local.get $add)))
    ;; one pass a column before it; column 0 has none
    (local.set $k (i32.const 0))
    (block $taken
      (loop $take
        (br_if $taken (i32.ge_u (local.get $k) (local.get $j)))
        (local.set $old (i32.add (global.get $LF4D) (i32.mul (local.get $k) (i32.const 112))))
        (local.set $x (call $v_get (local.get $old) (local.get $j)))
        (local.set $i (local.get $j))
        (loop $down
          (call $v_set (local.get $col) (local.get $i)
            (f64.sub (call $v_get (local.get $col) (local.get $i))
              (f64.mul (call $v_get (local.get $old) (local.get $i)) (local.get $x))))
          (br_if $down (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 14))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $take)))
    ;; the pivot, its root, and the column under it over the root; the last column has none under it
    (local.set $x (call $v_get (local.get $col) (local.get $j)))
    (if (i32.eqz (f64.gt (local.get $x) (f64.const 0.0))) (then (return (i32.const 0))))
    (local.set $x (f64.sqrt (local.get $x)))
    (call $v_set (local.get $col) (local.get $j) (local.get $x))
    (local.set $i (i32.add (local.get $j) (i32.const 1)))
    (block $rooted
      (loop $root
        (br_if $rooted (i32.ge_u (local.get $i) (i32.const 14)))
        (call $v_set (local.get $col) (local.get $i)
          (f64.div (call $v_get (local.get $col) (local.get $i)) (local.get $x)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $root)))
    (br_if $column (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 14))))
  ;; forward, one pass a column; the last has no row past it
  (call $b_copy (global.get $FX4D) (global.get $GV4D) (i32.const 112))
  (local.set $k (i32.const 0))
  (loop $forward
    (local.set $col (i32.add (global.get $LF4D) (i32.mul (local.get $k) (i32.const 112))))
    (local.set $x
      (f64.div (call $v_get (global.get $FX4D) (local.get $k)) (call $v_get (local.get $col) (local.get $k))))
    (call $v_set (global.get $FX4D) (local.get $k) (local.get $x))
    (local.set $i (i32.add (local.get $k) (i32.const 1)))
    (block $fell
      (loop $fall
        (br_if $fell (i32.ge_u (local.get $i) (i32.const 14)))
        (call $v_set (global.get $FX4D) (local.get $i)
          (f64.sub (call $v_get (global.get $FX4D) (local.get $i))
            (f64.mul (call $v_get (local.get $col) (local.get $i)) (local.get $x))))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $fall)))
    (br_if $forward (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 14))))
  ;; back, one pass a row from the last; the last has no row past it
  (loop $back
    (local.set $k (i32.sub (local.get $k) (i32.const 1)))
    (local.set $col (i32.add (global.get $LF4D) (i32.mul (local.get $k) (i32.const 112))))
    (local.set $x (call $v_get (global.get $FX4D) (local.get $k)))
    (local.set $i (i32.add (local.get $k) (i32.const 1)))
    (block $risen
      (loop $rise
        (br_if $risen (i32.ge_u (local.get $i) (i32.const 14)))
        (local.set $x
          (f64.sub (local.get $x)
            (f64.mul (call $v_get (local.get $col) (local.get $i)) (call $v_get (global.get $FX4D) (local.get $i)))))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $rise)))
    (call $v_set (global.get $FX4D) (local.get $k)
      (f64.div (local.get $x) (call $v_get (local.get $col) (local.get $k))))
    (br_if $back (local.get $k)))
  (i32.const 1))

;; $v_errors(n) -> (f64 f64): each row's error, e = z x - w y, and its error left out of the fit, e / (1 - |inverse of
;; L times z|^2) (ARMS.md B7; referee `Arms::errors`).
;;   n: the rows. Result: the mean square of the errors left out and of the errors at the rows, each summed in the
;;   rows' order from +0.0. Reads $FZ4D, $FX4D, $LF4D, $FY4D. Writes $EV4D, $FV4D, $UU4D.
;; Must not break: the row goes down the factor column by column, and its squares are summed as they are formed.
(func $v_errors (param $n i32) (result f64 f64)
  (local $i i32) (local $j i32) (local $k i32) (local $z i32) (local $col i32)
  (local $s f64) (local $h f64) (local $t f64) (local $left f64) (local $at f64)
  (local.set $z (global.get $FZ4D))
  ;; one pass a row
  (loop $row
    (local.set $s (f64.const 0.0))
    (local.set $h (f64.const 0.0))
    (local.set $j (i32.const 0))
    (loop $column
      (local.set $s
        (f64.add (local.get $s)
          (f64.mul (call $v_get (local.get $z) (local.get $j)) (call $v_get (global.get $FX4D) (local.get $j)))))
      (br_if $column (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 14))))
    (call $b_copy (global.get $UU4D) (local.get $z) (i32.const 112))
    (local.set $k (i32.const 0))
    ;; one pass a column of the factor; the last has no row past it
    (loop $down
      (local.set $col (i32.add (global.get $LF4D) (i32.mul (local.get $k) (i32.const 112))))
      (local.set $t
        (f64.div (call $v_get (global.get $UU4D) (local.get $k)) (call $v_get (local.get $col) (local.get $k))))
      (local.set $h (f64.add (local.get $h) (f64.mul (local.get $t) (local.get $t))))
      (local.set $j (i32.add (local.get $k) (i32.const 1)))
      (block $fell
        (loop $fall
          (br_if $fell (i32.ge_u (local.get $j) (i32.const 14)))
          (call $v_set (global.get $UU4D) (local.get $j)
            (f64.sub (call $v_get (global.get $UU4D) (local.get $j))
              (f64.mul (call $v_get (local.get $col) (local.get $j)) (local.get $t))))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $fall)))
      (br_if $down (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 14))))
    (local.set $s (f64.sub (local.get $s) (call $v_get (global.get $FY4D) (local.get $i))))
    (local.set $t (f64.div (local.get $s) (f64.sub (f64.const 1.0) (local.get $h))))
    (call $v_set (global.get $EV4D) (local.get $i) (local.get $s))
    (call $v_set (global.get $FV4D) (local.get $i) (local.get $t))
    (local.set $left (f64.add (local.get $left) (f64.mul (local.get $t) (local.get $t))))
    (local.set $at (f64.add (local.get $at) (f64.mul (local.get $s) (local.get $s))))
    (local.set $z (i32.add (local.get $z) (i32.const 112)))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (f64.div (local.get $left) (f64.convert_i32_u (local.get $n)))
  (f64.div (local.get $at) (f64.convert_i32_u (local.get $n))))

;; $v_rate(i) -> f64: the grid's rate i, 0.4, 0.6, 0.8, 1.0, 1.3, one over bohr (referee `RATES`).
(func $v_rate (param $i i32) (result f64)
  (if (i32.eqz (local.get $i)) (then (return (f64.const 0x1.999999999999ap-2))))
  (if (i32.eq (local.get $i) (i32.const 1)) (then (return (f64.const 0x1.3333333333333p-1))))
  (if (i32.eq (local.get $i) (i32.const 2)) (then (return (f64.const 0x1.999999999999ap-1))))
  (select (f64.const 1.0) (f64.const 0x1.4cccccccccccdp+0) (i32.eq (local.get $i) (i32.const 3))))

;; $v_form() -> f64 (export "v_form"): THE FUNCTION from the rows (ARMS.md B7; referee `Arms::form`): fourteen numbers
;; on the answers less the charges' part, at each of five rates and eight ridges; the place whose errors left out have
;; the least mean square wins, the first on a tie.
;; Result: the root of that mean square, each error times its row's weight, hartree. 0.0 with code 2 where no charge
;; or under fifteen rows stand; 0.0 with code 3, $FN4D cleared, where a pivot is not over 0 or no place wins.
;; Reads the rows, $SH4D. Writes $FN4D, $FB4D and the fit's scratch.
;; Must not break: the ridge is 1 over t, and t falls by a division by 10.0 a place; the diagonal takes ridge times n.
(func $v_form (export "v_form") (result f64)
  (local $n i32) (local $i i32) (local $l i32) (local $g i32) (local $row i32) (local $place i32)
  (local $w f64) (local $rate f64) (local $tens f64) (local $ridge f64) (local $left f64) (local $at f64)
  (local $best f64)
  (local.set $n (call $v_stand (i32.const 6)))
  (if (i32.or (i32.eqz (call $v_stand (i32.const 4))) (i32.lt_u (local.get $n) (i32.const 15)))
    (then (drop (call $v_refuse (i32.const 2))) (return (f64.const 0.0))))
  (call $v_mark (i32.const 5) (i32.const 0))
  (call $b_zero (global.get $FN4D) (i32.const 512))
  ;; one pass a row: its weight, its right side, its contacts
  (loop $pair
    (local.set $row (i32.add (global.get $RW4D) (i32.mul (local.get $g) (i32.const 192))))
    (local.set $w (f64.load offset=144 (local.get $row)))
    (local.set $w
      (f64.div (f64.const 1.0)
        (f64.add (f64.const 1.0)
          (f64.div (select (local.get $w) (f64.const 0.0) (f64.gt (local.get $w) (f64.const 0.0)))
            (f64.mul (f64.const 4.0) (f64.const 0x1.e67961b9db0cfp-11))))))
    (call $v_set (global.get $FW4D) (local.get $g) (local.get $w))
    (call $v_set (global.get $FY4D) (local.get $g)
      (f64.mul (local.get $w)
        (f64.sub (f64.load offset=152 (local.get $row))
          (f64.mul (f64.load offset=56 (global.get $SH4D)) (f64.load offset=160 (local.get $row))))))
    (call $v_contacts (local.get $row) (i32.add (global.get $CO4D) (i32.mul (local.get $g) (i32.const 160))))
    (br_if $pair (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (local.get $n))))
  (local.set $best (f64.const inf))
  (block $lost
    ;; one pass a rate
    (loop $by_rate
      (local.set $rate (call $v_rate (local.get $i)))
      (local.set $g (i32.const 0))
      (loop $pair
        (call $v_columns (i32.add (global.get $CO4D) (i32.mul (local.get $g) (i32.const 160))) (local.get $rate)
          (i32.add (global.get $FZ4D) (i32.mul (local.get $g) (i32.const 112))))
        (br_if $pair (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (local.get $n))))
      (call $v_normal (local.get $n))
      ;; one pass a ridge
      (local.set $tens (f64.const 1.0e8))
      (local.set $l (i32.const 0))
      (loop $by_ridge
        (local.set $ridge (f64.div (f64.const 1.0) (local.get $tens)))
        (br_if $lost
          (i32.eqz (call $v_factor (f64.mul (local.get $ridge) (f64.convert_i32_u (local.get $n))))))
        (call $v_errors (local.get $n))
        (local.set $at)
        (local.set $left)
        (call $v_set (i32.add (global.get $FN4D) (i32.const 48)) (local.get $place) (local.get $left))
        (if (f64.lt (local.get $left) (local.get $best))
          (then
            (local.set $best (local.get $left))
            (f64.store offset=0 (global.get $FN4D) (f64.convert_i32_u (local.get $n)))
            (f64.store offset=8 (global.get $FN4D) (local.get $rate))
            (f64.store offset=16 (global.get $FN4D) (local.get $ridge))
            (f64.store offset=24 (global.get $FN4D) (f64.sqrt (local.get $left)))
            (f64.store offset=32 (global.get $FN4D) (f64.sqrt (local.get $at)))
            (f64.store offset=40 (global.get $FN4D) (f64.convert_i32_u (local.get $place)))
            ;; the numbers: the solution times the scales
            (local.set $g (i32.const 0))
            (loop $number
              (call $v_set (i32.add (global.get $FN4D) (i32.const 368)) (local.get $g)
                (f64.mul (call $v_get (global.get $FX4D) (local.get $g))
                  (call $v_get (global.get $FS4D) (local.get $g))))
              (br_if $number (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (i32.const 14))))
            ;; the errors left out
            (local.set $g (i32.const 0))
            (loop $keep
              (call $v_set (global.get $FB4D) (local.get $g) (call $v_get (global.get $FV4D) (local.get $g)))
              (br_if $keep (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (local.get $n))))))
        (local.set $tens (f64.div (local.get $tens) (f64.const 10.0)))
        (local.set $place (i32.add (local.get $place) (i32.const 1)))
        (br_if $by_ridge (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (i32.const 8))))
      (br_if $by_rate (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 5))))
    (br_if $lost (i32.eqz (f64.lt (local.get $best) (f64.const inf))))
    (call $v_mark (i32.const 5) (i32.const 1))
    (return (f64.load offset=24 (global.get $FN4D))))
  (call $b_zero (global.get $FN4D) (i32.const 512))
  (drop (call $v_refuse (i32.const 3)))
  (f64.const 0.0))

;; $v_part() -> f64 (export "v_part"): THE ARMS' PART of the page's pair: the function's fourteen numbers times the
;; columns at the winner's rate, plus the charges' factor times the bare field (ARMS.md B7; referee `Arms::part`).
;; Result: hartree; 0.0 with code 2 where no function stands, with code 3 where a coordinate or the field is none.
(func $v_part (export "v_part") (result f64)
  (local $f f64) (local $s f64) (local $j i32)
  (if (i32.eqz (call $v_stand (i32.const 5)))
    (then (drop (call $v_refuse (i32.const 2))) (return (f64.const 0.0))))
  (local.set $f (call $v_field (global.get $PG4D)))
  (if (i32.eqz (i32.and (call $v_all_finite (global.get $PG4D) (i32.const 18)) (call $v_finite (local.get $f))))
    (then (drop (call $v_refuse (i32.const 3))) (return (f64.const 0.0))))
  (call $v_contacts (global.get $PG4D) (global.get $CO4D))
  (call $v_columns (global.get $CO4D) (f64.load offset=8 (global.get $FN4D)) (global.get $UU4D))
  ;; one pass a number
  (loop $number
    (local.set $s
      (f64.add (local.get $s)
        (f64.mul (call $v_get (i32.add (global.get $FN4D) (i32.const 368)) (local.get $j))
          (call $v_get (global.get $UU4D) (local.get $j)))))
    (br_if $number (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.const 14))))
  (f64.add (local.get $s) (f64.mul (f64.load offset=56 (global.get $SH4D)) (local.get $f))))

;; ---------------------------------------------------------------------------------------------
;; The readings. None refuses; past its list a reading is 0.

;; $v_number_of(p, k, many) -> f64: number k of a run of many, 0.0 past it.
(func $v_number_of (param $p i32) (param $k i32) (param $many i32) (result f64)
  (if (i32.ge_u (local.get $k) (local.get $many)) (then (return (f64.const 0.0))))
  (call $v_get (local.get $p) (local.get $k)))

;; v_page() -> i32 (export): the address of the page, where a host writes a pair's 18 coordinates.
(func $v_page (export "v_page") (result i32) (global.get $PG4D))
;; v_refusals(), v_why() -> i32 (exports): the refused calls since the init, and the last one's code.
(func $v_refusals (export "v_refusals") (result i32) (i32.load offset=0 (global.get $HD4D)))
(func $v_why (export "v_why") (result i32) (i32.load offset=4 (global.get $HD4D)))
;; v_stands(k) -> i32 (export): $v_stand for k 0 to 6; 0 for any other k.
(func $v_stands (export "v_stands") (param $k i32) (result i32)
  (if (i32.gt_u (local.get $k) (i32.const 6)) (then (return (i32.const 0))))
  (call $v_stand (local.get $k)))
;; v_step(k) -> f64 (export): the last water's answer at k = 0, its level k over its lowest for k 1 to 9, hartree.
(func $v_step (export "v_step") (param $k i32) (result f64)
  (call $v_number_of (global.get $LA4D) (local.get $k) (i32.const 10)))
;; v_mean(k) -> f64 (export): the last water's mean place, k 0 and 1 an arm, bohr, 2 the angle, radians.
(func $v_mean (export "v_mean") (param $k i32) (result f64)
  (call $v_number_of (i32.add (global.get $LA4D) (i32.const 80)) (local.get $k) (i32.const 3)))
;; v_width(k) -> f64 (export): the width of curve k's lowest state, bohr or radians.
(func $v_width (export "v_width") (param $k i32) (result f64)
  (if (i32.gt_u (local.get $k) (i32.const 1)) (then (return (f64.const 0.0))))
  (f64.load offset=72 (i32.add (global.get $CV4D) (i32.shl (local.get $k) (i32.const 10)))))
;; v_level(k, j) -> f64 (export): curve k's level j, j 0 to 6, for k 0 and 1; the lone water's, j 0 to 9, for k 2;
;; hartree over the least energy of its list.
(func $v_level (export "v_level") (param $k i32) (param $j i32) (result f64)
  (if (i32.eq (local.get $k) (i32.const 2))
    (then (return (call $v_number_of (global.get $LN4D) (local.get $j) (i32.const 10)))))
  (if (i32.gt_u (local.get $k) (i32.const 1)) (then (return (f64.const 0.0))))
  (call $v_number_of (i32.add (global.get $CV4D) (i32.shl (local.get $k) (i32.const 10))) (local.get $j)
    (i32.const 7)))
;; v_const(k) -> f64 (export): word k of $FN4D, k 0 to 63.
(func $v_const (export "v_const") (param $k i32) (result f64)
  (call $v_number_of (global.get $FN4D) (local.get $k) (i32.const 64)))
;; v_number(j) -> f64 (export): the function's number j, j 0 to 13, hartree.
(func $v_number (export "v_number") (param $j i32) (result f64)
  (call $v_number_of (i32.add (global.get $FN4D) (i32.const 368)) (local.get $j) (i32.const 14)))
;; v_left(i) -> f64 (export): row i's error left out times its weight, hartree; 0.0 where no function stands.
(func $v_left (export "v_left") (param $i i32) (result f64)
  (if (i32.eqz (call $v_stand (i32.const 5))) (then (return (f64.const 0.0))))
  (call $v_number_of (global.get $FB4D) (local.get $i) (call $v_stand (i32.const 6))))

;; $v_stage(k) -> i64 (export "v_stage"): FNV-1a 64 over the bytes of stage k as they lie (referee `Arms::stage`):
;; 0 the energies and their marks; 1, 2 the curves; 3 the lone water's levels and squares; 4 the motion's factors; 5
;; the ten states; 6 the blocks' digests; 7 the shape and the last water; 8 the function; 9 the rows that stand and
;; their errors left out. Any other k gives 0.
(func $v_stage (export "v_stage") (param $k i32) (result i64)
  (local $p i32) (local $n i32)
  (if (i32.gt_u (local.get $k) (i32.const 9)) (then (return (i64.const 0))))
  (if (i32.eq (local.get $k) (i32.const 9))
    (then
      (local.set $n (call $v_stand (i32.const 6)))
      (return
        (call $v_fnv
          (call $v_fnv (global.get $b_FNV) (global.get $RW4D) (i32.mul (local.get $n) (i32.const 192)))
          (global.get $FB4D) (i32.shl (local.get $n) (i32.const 3))))))
  ;; where the stage starts and where it ends, its last region's end
  (local.set $p (global.get $EN4D))
  (local.set $n (global.get $CV4D))
  (if (i32.eq (local.get $k) (i32.const 1))
    (then (local.set $p (global.get $CV4D)) (local.set $n (i32.add (local.get $p) (i32.const 1024)))))
  (if (i32.eq (local.get $k) (i32.const 2))
    (then (local.set $p (i32.add (global.get $CV4D) (i32.const 1024))) (local.set $n (global.get $LN4D))))
  (if (i32.eq (local.get $k) (i32.const 3))
    (then (local.set $p (global.get $LN4D)) (local.set $n (global.get $GC4D))))
  (if (i32.eq (local.get $k) (i32.const 4))
    (then (local.set $p (global.get $GC4D)) (local.set $n (global.get $FI4D))))
  (if (i32.eq (local.get $k) (i32.const 5))
    (then (local.set $p (global.get $FI4D)) (local.set $n (global.get $CA4D))))
  (if (i32.eq (local.get $k) (i32.const 6))
    (then (local.set $p (global.get $DG4D)) (local.set $n (global.get $EN4D))))
  (if (i32.eq (local.get $k) (i32.const 7))
    (then (local.set $p (global.get $SH4D)) (local.set $n (global.get $FN4D))))
  (if (i32.eq (local.get $k) (i32.const 8))
    (then (local.set $p (global.get $FN4D)) (local.set $n (global.get $DG4D))))
  (call $v_fnv (global.get $b_FNV) (local.get $p) (i32.sub (local.get $n) (local.get $p))))
