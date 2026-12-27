;; =====================================================================================================
;; src_s5u/9q_fit5y.wat: the joined law's fit of the contact's function, src_s5j/9q_fit5y.wat, with three edits of
;; briefs/WHOLE.md B2 and B9 (referee fit5u.rs, `pairs`; every bit of y_fit is S5j's).
;;   1. The work area has room for 4,096 pairs, and its regions stand further apart. y_fit itself still takes 2,048 at
;;      the most, and y_doubt a row under that. u_fit (9f_fit5u.wat) takes 4,096 through the same steps.
;;   2. $yf_pairs takes a second word: with 1 a pair's remainder is what law 6 leaves of it, $uf_left.
;;   3. What y_fit made of a grid that stood is two functions, $yf_closed and $yf_table, for u_fit makes the same.
;; The joined text's first lines follow, with the places of this module.
;; =====================================================================================================
;; 9q_fit5y.wat -- tier S5j, the fit of the contact's function in the wider molecule (briefs/JOINED.md B2, B3).
;; =====================================================================================================
;;
;; THIS IS src_s5y/9q_fit5y.wat WITH SIX EDITS (referee fit5y.rs under `JOINED`; seat5.rs, 1 to 4).
;;   1. The map has a head of 128 bytes and up to 2,048 rows of 176, and the work area has room for them.
;;   2. A pair's energy is the sum of its row's three parts, (solved + limit) + arms.
;;   3. The bare field reads the molecule's seat where the oxygen stood: $yf_remainder.
;;   4. The far pull goes out of what the numbers are asked for: C6 / R^6 is added back.
;;   5. The function's cut is the head's: $yf_contacts, $yf_monomials.
;;   6. y_fit files the head it read in $JHEAD5, which y_law, z_fit and z_law read.
;; The fragment's own first lines follow, with the places and the counts of this module.
;;
;; WHAT IT IS (the frame's words).
;;   A table holds some hundreds of pairs of molecules, each pair in its own pose, with what the pair's energy is.
;;   This fragment reads the table and finds the 136 numbers of one rule that gives the energies back. It tries seven
;;   ways for the rule to fade with distance and six strengths of a hand that holds the numbers small. For each of the
;;   forty-two it asks how well the rule guesses a pair that it was not shown. The best guesser wins. One call finds
;;   it and files it as the fourth law of the bank. The next scene moves by that law.
;;
;; WHY IT EXISTS.
;;   No constant of the molecule's law is typed (briefs/GROWN.md, brief 14): the kernel forms every one of them from
;;   pairs it solved. The fit runs here so that a visit of the walk to a new pose becomes a better law in one call
;;   (B9). Tests Y0, Y1, Y2, Y7 and Y8, gate5y.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms join to make a molecule."
;;   Straight line steps: none. Nothing here is drawn.
;;
;; LEAN.
;;   None: the fit is arithmetic on a declared table and claims no theorem.
;;
;; SPEC.    engine/kernel/briefs/GROWN.md, B2, B3 and B6; CROSSING.md B4 for a contact's coordinates.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/fit5y.rs, `remainder`, `weight`, `coordinates`, `monomials`,
;;          `down` and the steps of `Work`: `pairs`, `scales`, `normal`, `factor`, `solve`, `errors`, `winner`,
;;          `digest`, `doubt`, `table`; src/water5/poly5.rs, `Mirror`: `y_fit`, `y_const`, `y_left`, `y_doubt`. Bit
;;          for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $YTAB5   0x54A0100, 1,152 bytes, the table the term reads (9p_poly5.wat has its layout): n i32 @0, the rate f64
;;            @8, the numbers from @64, zero past them.
;;   $YCON5   0x54A0800, 1,024 bytes, what y_const reads: word k f64 @8 k, k under 64, then the ten digests, i64 @512
;;            to @584. 0 the pairs n; 1, 2 the winner's rate and its ridge; 3 the root of its mean square error on the
;;            pairs left out, 4 the same on the pairs of the fit, each error times its weight; 5 its place in the
;;            grid; 6, 7 the map's source and its q; 8 to 49 the mean square on the pairs left out at each place; 50,
;;            51 the contacts read and the pairs without one; 52 to 63 zero. Hartree and bohr.
;;   $YWORK5  0x9040000, 5,990,080 bytes of 6,815,744, the work of a fit, laid below.
;;   Written but owned by others: refusals i32 @0, why i32 @4, fitted i32 @8 and n i32 @12 of $YW5 (9p_poly5.wat);
;;   count i32 @0 and record 3 @992 of the law's bank $LBANK5 (9k_law5.wat has the record's words); the two frames of
;;   $YSCR5, @192 and @384.
;;   Read but owned by others: the map $YMAP5 (9r_map5j.wat): the rows laid i32 @0, source i32 @4, q f64 @8, the head
;;   of 128 bytes that 9w_seat5.wat lists, and row i at 128 + 176 i: the sites of molecule i, O, H, H, and those of
;;   molecule j, x, y, z each, eighteen f64 in bohr, then the pair's energy in three parts, hartree: solved @144, the
;;   limit's @152, the arms' @160; and where it came from @168. The walls a, b of O-O, H-O, H-H, six f64 @0 of
;;   $XCON5, and fitted i32 @8 of $XW5 (9w_fit5.wat). n5 @640 of $HEAD0. Records 1 and 2 of $LBANK5, @352 and @672.
;;
;; THE WORK AREA, in bytes from $YWORK5. Every region that a digest covers stands where the referee has it, so a
;; digest that differs is read word by word against `pin5y --work`. The regions marked * are in no digest.
;;
;;   at        name  f64     holds
;;   0x000000  YV    4096    what the field and the walls leave of each pair's energy
;;   0x008000  WT    4096    the pairs' weights w
;;   0x010000  WY    4096  * w times YV
;;   0x018000  CO    81920   the contacts, twenty words a pair: r, c, p, w and the switch of each of the four
;;   0x0B8000  Z     557056* the pairs' rows, 136 a pair: the sums of their monomials v, then in place (v s) w
;;   0x4F8000  S     136     the scales s
;;   0x4F8440  NM    18496   the normal matrix's lower half by columns: row i of column j at 136 j + i
;;   0x51C640  GV    136     its right side
;;   0x51CA80  LF    18496 * the factor L. Its lower half is laid as NM. Its upper half holds L again, by rows: the
;;                           entries of row j before the diagonal, side by side from 136 j on
;;   0x540C80  X     136   * the answer
;;   0x5410C0  EV    4096  * the errors at the pairs
;;   0x5490C0  FV    4096  * the errors on the pairs left out
;;   0x5510C0  SB    136   * the winner's S; LB 0x551500, 18496, its LF; XB 0x575700, 136, its X; EB 0x575B40 and
;;                           FB 0x57DB40, 4096 each, its EV and FV. The digests read LB, XB, EB and FB
;;   0x585B40  SK    136   * the last fit that stood: its SB; LK 0x585F80, 18496, its LB; FK 0x5AA180, 4096, its FB
;;   0x5B2180  VS    136   * y_doubt's row; KC 0x5B25C0, 20, that row's contacts
;;   0x5B2F00  CN    128   * $YCON5's bytes
;;   0x5B3300  PG    1632  * twelve pairs' rows side by side, number j of pair l at 12 j + l. While a row is formed: a
;;                           contact's 34 monomials @0, the powers of c @272 and of p @320, six each, and the
;;                           switch with the powers of x @368, four
;;   0x5B6600  AT    12    * the twelve rows' sums of z x; HS 0x5B6660, 12, their sums of squares down the factor
;;
;;   The upper half of NM, the free half of a column's first two lanes, holds no number of the fit.
;;
;; CALLS.     99_water5.wat: $m_zero, $m_copy, $m_fnv, $m_fnv_on. 9k_law5.wat: $l_exp. 9x_cross5.wat: $x_frame.
;;            9w_fit5.wat: $xf_long. 9p_poly5.wat: $y_refuse, $y_in. 9f_fit5u.wat: $uf_left. Reads the bases above.
;; CALLED BY. 9f_fit5u.wat: $yf_pairs, $yf_grid, $yf_closed, $yf_table and the lines of a pair.
;; EXPORTS.   y_fit, y_const, y_left, y_doubt.
;; CERTIFIED. engine/kernel/S5Y_RESULTS.md; pins5y.json (PINS5Y_SHAPE.md); gate5y.mjs, plants5y.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The parentheses of an expression are its order, and they are the referee's. A sum starts at +0.0 and takes its
;;   terms in ascending order. No sum is split into lanes: two lanes hold two whole sums. A text here takes four
;;   pairs, four columns or twelve rows at a time, and each entry meets them in ascending order, so its bits are the
;;   referee's. The first of equal squares wins. A refused fit leaves the table, the constants, the bank and SK, LK
;;   and FK as they were, so every reading stands.
;;
;; THE LOOPS.
;;   A loop is tested at its bottom: its count is a constant over 0 or the number of the pairs, 137 at the least. The
;;   few whose count is 0 for some pass are tested at the top, and say which pass has none.
;;
;; CONSTANTS.
;;   0x1.e67961b9db0cfp-11 = 9.278758e-4   kT at 293 K, hartree: a pair's weight is 1 / (1 + max(0, E) / (4 kT)).
;;   2.0   the switch's band, bohr (GROWN.md, part 3, choice 4). The cut is the head's.
;;   10.0, 15.0, 6.0   the switch over x from 0 to 1, 1 - 10 x^3 + 15 x^4 - 6 x^5 (LAW.md, B6).
;;   4 to 10, 10.0   the seven rates, (4 + i) / 10, one over bohr. 1.0e10, 10.0   the six ridges, 1 / t with t from
;;           the first down by tens. 136.0   the ridge's factor on the diagonal, the numbers' count.
;;   137, 2048   the fewest pairs of a fit, one more than its numbers, and the rows the map holds.
;;   1088 = 136 x 8, a row's or a column's bytes; 1096, a step down the diagonal; 4352 = 4 x 1088; 147968 = 136 x
;;           1088, a square's; 149056, a square's and a row's; 96 = 12 x 8, a line of PG, and 13056 = 136 x 96; 160, a
;;           pair's contacts; 176, a row of the map, and 128, its head; 40, a contact's words; 272 = 34 x 8, a power's
;;   monomials. 157   record 3's columns: record 2's 253 less the two contacts' 32 and 64. Bit 7 is the function here.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; one pair (GROWN.md B3, steps 1 and 2)

;; $yf_weight(e) -> f64: a pair's weight, 1 / (1 + max(0, E) / (4 kT)) (GROWN.md B3; referee `weight`).
;;   e: the pair's energy, hartree. Result: from 0 to 1. Reads and writes nothing.
(func $yf_weight (param $e f64) (result f64)
  (f64.div (f64.const 1.0)
    (f64.add (f64.const 1.0)
      (f64.div (select (local.get $e) (f64.const 0.0) (f64.gt (local.get $e) (f64.const 0.0)))
        (f64.mul (f64.const 4.0) (f64.const 0x1.e67961b9db0cfp-11))))))

;; $yf_energy(row) -> f64: a pair's energy, hartree: the sum of its three parts, (solved + the limit's) + the arms'
;; (JOINED.md B2; referee `Form::at`). row: a row of the map. Reads it.
(func $yf_energy (param $row i32) (result f64)
  (f64.add (f64.add (f64.load offset=144 (local.get $row)) (f64.load offset=152 (local.get $row)))
    (f64.load offset=160 (local.get $row))))

;; $yf_remainder(row, q) -> f64: what the field, the walls and the far pull leave of a pair's energy,
;; ((E - f) - g) + C6 / R^6 (JOINED.md B2; referee `left_of`): f the bare field of three charges on three, the first
;; at the molecule's seat, g the walls, each over the nine site pairs, a the site of molecule i and b that of j, a
;; ascending and within it b; and C6 / R^6 is C6 ((v v) v), v = 1 / (R R) of the oxygens.
;;   row: a row of the map. q: a hydrogen's charge, e. Result: hartree. Reads the row, the head's arm, cosine, d and
;;   C6, and XCON5's six walls. Writes the two seats in JPASS5, @192 and @216.
(func $yf_remainder (param $row i32) (param $q f64) (result f64)
  (local $a i32) (local $b i32) (local $pa i32) (local $pb i32) (local $sa i32) (local $sb i32) (local $wall i32)
  (local $w f64) (local $qa f64) (local $r f64) (local $rs f64) (local $f f64) (local $g f64) (local $v f64)
  (local.set $w
    (call $j_weight (f64.load offset=64 (global.get $YMAP5)) (f64.load offset=40 (global.get $YMAP5))
      (f64.load offset=56 (global.get $YMAP5))))
  (call $j_seat (local.get $row) (local.get $w) (i32.add (global.get $JPASS5) (i32.const 192)))
  (call $j_seat (i32.add (local.get $row) (i32.const 72)) (local.get $w)
    (i32.add (global.get $JPASS5) (i32.const 216)))
  ;; one pass: site a of molecule i
  (loop $first
    (local.set $pa (i32.add (local.get $row) (i32.mul (local.get $a) (i32.const 24))))
    (local.set $sa
      (select (local.get $pa) (i32.add (global.get $JPASS5) (i32.const 192)) (local.get $a)))
    (local.set $qa
      (select (local.get $q) (f64.neg (f64.mul (f64.const 2.0) (local.get $q))) (local.get $a)))
    (local.set $b (i32.const 0))
    ;; one pass: site b of molecule j, the wall of the class its count of hydrogens names
    (loop $second
      (local.set $pb (i32.add (i32.add (local.get $row) (i32.const 72)) (i32.mul (local.get $b) (i32.const 24))))
      (local.set $sb
        (select (local.get $pb) (i32.add (global.get $JPASS5) (i32.const 216)) (local.get $b)))
      (local.set $r (f64.sqrt (call $yf_square (local.get $pa) (local.get $pb))))
      (local.set $rs (f64.sqrt (call $yf_square (local.get $sa) (local.get $sb))))
      (local.set $wall
        (i32.add (global.get $XCON5)
          (i32.shl
            (i32.add (i32.ne (local.get $a) (i32.const 0)) (i32.ne (local.get $b) (i32.const 0)))
            (i32.const 4))))
      (local.set $f
        (f64.add (local.get $f)
          (f64.div
            (f64.mul (local.get $qa)
              (select (local.get $q) (f64.neg (f64.mul (f64.const 2.0) (local.get $q))) (local.get $b)))
            (local.get $rs))))
      (local.set $g
        (f64.add (local.get $g)
          (f64.mul (f64.load offset=0 (local.get $wall))
            (call $l_exp (f64.neg (f64.mul (f64.load offset=8 (local.get $wall)) (local.get $r)))))))
      (local.set $b (i32.add (local.get $b) (i32.const 1)))
      (br_if $second (i32.lt_u (local.get $b) (i32.const 3))))
    (local.set $a (i32.add (local.get $a) (i32.const 1)))
    (br_if $first (i32.lt_u (local.get $a) (i32.const 3))))
  (local.set $v
    (f64.div (f64.const 1.0) (call $yf_square (local.get $row) (i32.add (local.get $row) (i32.const 72)))))
  (f64.add
    (f64.sub (f64.sub (call $yf_energy (local.get $row)) (local.get $f)) (local.get $g))
    (f64.mul (f64.load offset=72 (global.get $YMAP5))  ;; C6
      (f64.mul (f64.mul (local.get $v) (local.get $v)) (local.get $v)))))

;; $yf_square(a, b) -> f64: the square of the distance of two places, (dx dx + dy dy) + dz dz, d = a - b.
;;   a, b: three f64 each. Reads them.
(func $yf_square (param $a i32) (param $b i32) (result f64)
  (local $x f64) (local $y f64) (local $z f64)
  (local.set $x (f64.sub (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $b))))
  (local.set $y (f64.sub (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
  (local.set $z (f64.sub (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b))))
  (f64.add
    (f64.add (f64.mul (local.get $x) (local.get $x)) (f64.mul (local.get $y) (local.get $y)))
    (f64.mul (local.get $z) (local.get $z))))

;; $yf_along(p, ux, uy, uz) -> f64: a unit vector of a frame along u, (x ux + y uy) + z uz (referee `dot`).
;;   p: the vector's three f64. Reads them.
(func $yf_along (param $p i32) (param $ux f64) (param $uy f64) (param $uz f64) (result f64)
  (f64.add
    (f64.add (f64.mul (f64.load offset=0 (local.get $p)) (local.get $ux))
      (f64.mul (f64.load offset=8 (local.get $p)) (local.get $uy)))
    (f64.mul (f64.load offset=16 (local.get $p)) (local.get $uz))))

;; $yf_contacts(row, co, cut) -> i32: a pair's four contacts, five words each (GROWN.md B3 step 2; referee
;; `coordinates`): the length r, bohr, and for one under the cut the cosine c at its hydrogen, held to -1 and 1, its
;; cosine p on the bisector, its azimuth w and the switch. The words of one that is not under the cut are 0.0 past its
;; r. The term forms the same four numbers by the same lines (9p_poly5.wat, $y_contact, steps 1 to 3).
;;   row: a row of the map. co: where the twenty words land. cut: the function's, bohr.
;; Result: the contacts under the cut, 0 to 4. Reads the row. Writes co and YSCR5's two frames.
;; Must not break: the vector is i's site less j's, and its sign turns, a zero's too, where j is the donor.
(func $yf_contacts (param $row i32) (param $co i32) (param $cut f64) (result i32)
  (local $qi i32) (local $qj i32) (local $k i32) (local $from i32) (local $to i32) (local $arm i32) (local $acc i32)
  (local $many i32) (local $sign f64)
  (local $dx f64) (local $dy f64) (local $dz f64) (local $r f64) (local $ir f64) (local $c f64) (local $p f64)
  (local $un f64) (local $x f64) (local $x2 f64) (local $x3 f64) (local $on f64)
  (local.set $qi (i32.add (global.get $YSCR5) (i32.const 192)))
  (local.set $qj (i32.add (global.get $YSCR5) (i32.const 384)))
  (call $x_frame (local.get $row) (local.get $qi))
  (call $x_frame (i32.add (local.get $row) (i32.const 72)) (local.get $qj))
  (call $m_zero (local.get $co) (i32.const 160))
  ;; one pass: contact k. Under 2 hydrogen k + 1 of i points at the oxygen of j; from 2 on hydrogen k - 1 of j points
  ;; at the oxygen of i
  (loop $next
    (if (i32.lt_u (local.get $k) (i32.const 2))
      (then
        (local.set $from (i32.add (local.get $row) (i32.mul (i32.add (local.get $k) (i32.const 1)) (i32.const 24))))
        (local.set $to (i32.add (local.get $row) (i32.const 72)))
        (local.set $arm (i32.add (local.get $qi) (i32.shl (local.get $k) (i32.const 5))))
        (local.set $acc (local.get $qj)))
      (else
        (local.set $from (local.get $row))
        (local.set $to (i32.add (local.get $row) (i32.mul (i32.add (local.get $k) (i32.const 2)) (i32.const 24))))
        (local.set $arm (i32.add (local.get $qj) (i32.shl (i32.sub (local.get $k) (i32.const 2)) (i32.const 5))))
        (local.set $acc (local.get $qi))))
    (local.set $dx (f64.sub (f64.load offset=0 (local.get $from)) (f64.load offset=0 (local.get $to))))
    (local.set $dy (f64.sub (f64.load offset=8 (local.get $from)) (f64.load offset=8 (local.get $to))))
    (local.set $dz (f64.sub (f64.load offset=16 (local.get $from)) (f64.load offset=16 (local.get $to))))
    (local.set $sign (select (f64.const 1.0) (f64.const -1.0) (i32.lt_u (local.get $k) (i32.const 2))))
    (local.set $dx (f64.mul (local.get $dx) (local.get $sign)))
    (local.set $dy (f64.mul (local.get $dy) (local.get $sign)))
    (local.set $dz (f64.mul (local.get $dz) (local.get $sign)))
    (local.set $r (call $xf_long (local.get $dx) (local.get $dy) (local.get $dz)))
    (f64.store offset=0 (local.get $co) (local.get $r))
    (if (f64.lt (local.get $r) (local.get $cut))
      (then
        (local.set $many (i32.add (local.get $many) (i32.const 1)))
        ;; the unit vector, and what it has along the donor's arm, the acceptor's bisector and its normal
        (local.set $ir (f64.div (f64.const 1.0) (local.get $r)))
        (local.set $dx (f64.mul (local.get $dx) (local.get $ir)))
        (local.set $dy (f64.mul (local.get $dy) (local.get $ir)))
        (local.set $dz (f64.mul (local.get $dz) (local.get $ir)))
        (local.set $c (f64.neg (call $yf_along (local.get $arm) (local.get $dx) (local.get $dy) (local.get $dz))))
        (if (f64.lt (local.get $c) (f64.const -1.0)) (then (local.set $c (f64.const -1.0))))
        (if (f64.gt (local.get $c) (f64.const 1.0)) (then (local.set $c (f64.const 1.0))))
        (local.set $p
          (call $yf_along (i32.add (local.get $acc) (i32.const 64)) (local.get $dx) (local.get $dy) (local.get $dz)))
        (local.set $un
          (call $yf_along (i32.add (local.get $acc) (i32.const 96)) (local.get $dx) (local.get $dy) (local.get $dz)))
        (f64.store offset=8 (local.get $co) (local.get $c))
        (f64.store offset=16 (local.get $co) (local.get $p))
        (f64.store offset=24 (local.get $co)
          (f64.sub
            (f64.add (f64.mul (f64.mul (f64.const 2.0) (local.get $un)) (local.get $un))
              (f64.mul (local.get $p) (local.get $p)))
            (f64.const 1.0)))
        ;; the switch, 1.0 to the cut less 2 and then its line over the band
        (local.set $on (f64.sub (local.get $cut) (f64.const 2.0)))
        (f64.store offset=32 (local.get $co) (f64.const 1.0))
        (if (f64.gt (local.get $r) (local.get $on))
          (then
            (local.set $x
              (f64.div (f64.sub (local.get $r) (local.get $on)) (f64.sub (local.get $cut) (local.get $on))))
            (local.set $x2 (f64.mul (local.get $x) (local.get $x)))
            (local.set $x3 (f64.mul (local.get $x2) (local.get $x)))
            (f64.store offset=32 (local.get $co)
              (f64.sub
                (f64.add (f64.sub (f64.const 1.0) (f64.mul (f64.const 10.0) (local.get $x3)))
                  (f64.mul (f64.mul (f64.const 15.0) (local.get $x3)) (local.get $x)))
                (f64.mul (f64.mul (f64.const 6.0) (local.get $x3)) (local.get $x2))))))))
    (local.set $co (i32.add (local.get $co) (i32.const 40)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $next (i32.lt_u (local.get $k) (i32.const 4))))
  (local.get $many))

;; $yf_monomials(co, rate, cut, v): THE 136 SUMS OF A PAIR over its contacts under the cut (GROWN.md B3 step 2;
;; referee `monomials`): number 34 (k - 1) + m takes S x^k T_m from each, k from 1 to 4, x = e^-(rate r), T_m = c^i
;; (p^b w^d) with m counting i, within it b, within it d.
;;   co: the pair's twenty words ($yf_contacts). rate: one over bohr. cut: bohr. v: where the 136 land.
;; No result. Reads co, EXP4. Writes v and PG's first 400 bytes.
;; Must not break: the powers' grouping: x, x x, x (x x), (x x) (x x), each times the switch; the contacts' order.
(func $yf_monomials (param $co i32) (param $rate f64) (param $cut f64) (param $v i32)
  (local $t i32) (local $k i32) (local $b i32) (local $i i32) (local $m i32) (local $g i32) (local $to i32)
  (local $wide i32) (local $r f64) (local $sw f64) (local $x f64) (local $x2 f64) (local $q f64) (local $wd f64)
  (local $h v128)
  (local.set $t (i32.add (global.get $YWORK5) (i32.const 0x5B3300)))  ;; PG
  (call $m_zero (local.get $v) (i32.const 1088))
  ;; one pass: contact k
  (loop $contact
    (local.set $r (f64.load offset=0 (local.get $co)))
    (if (f64.lt (local.get $r) (local.get $cut))
      (then
        ;; the powers of c and of p, from 1.0 up to the fifth. One pass: power i
        (f64.store offset=272 (local.get $t) (f64.const 1.0))
        (f64.store offset=320 (local.get $t) (f64.const 1.0))
        (local.set $to (local.get $t))
        (local.set $i (i32.const 1))
        (loop $power
          (f64.store offset=280 (local.get $to)
            (f64.mul (f64.load offset=272 (local.get $to)) (f64.load offset=8 (local.get $co))))
          (f64.store offset=328 (local.get $to)
            (f64.mul (f64.load offset=320 (local.get $to)) (f64.load offset=16 (local.get $co))))
          (local.set $to (i32.add (local.get $to) (i32.const 8)))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br_if $power (i32.lt_u (local.get $i) (i32.const 6))))
        ;; the switch with each power of x
        (local.set $sw (f64.load offset=32 (local.get $co)))
        (local.set $x (call $l_exp (f64.neg (f64.mul (local.get $rate) (local.get $r)))))
        (local.set $x2 (f64.mul (local.get $x) (local.get $x)))
        (f64.store offset=368 (local.get $t) (f64.mul (local.get $sw) (local.get $x)))
        (f64.store offset=376 (local.get $t) (f64.mul (local.get $sw) (local.get $x2)))
        (f64.store offset=384 (local.get $t) (f64.mul (local.get $sw) (f64.mul (local.get $x) (local.get $x2))))
        (f64.store offset=392 (local.get $t) (f64.mul (local.get $sw) (f64.mul (local.get $x2) (local.get $x2))))
        ;; the 34 monomials. One pass: a power d of w, wd, whose powers of p and c together are under wide = 6 - 2 d;
        ;; within it the power b of p; within it the power i of c
        (local.set $wd (f64.const 1.0))
        (local.set $m (local.get $t))
        (local.set $wide (i32.const 6))
        (loop $by_w
          (local.set $b (i32.const 0))
          (loop $by_p
            (local.set $q
              (f64.mul (f64.load offset=320 (i32.add (local.get $t) (i32.shl (local.get $b) (i32.const 3))))
                (local.get $wd)))
            (local.set $i (i32.const 0))
            (loop $by_c
              (f64.store offset=0 (local.get $m)
                (f64.mul (f64.load offset=272 (i32.add (local.get $t) (i32.shl (local.get $i) (i32.const 3))))
                  (local.get $q)))
              (local.set $m (i32.add (local.get $m) (i32.const 8)))
              (local.set $i (i32.add (local.get $i) (i32.const 1)))
              (br_if $by_c (i32.lt_u (local.get $i) (i32.sub (local.get $wide) (local.get $b)))))
            (local.set $b (i32.add (local.get $b) (i32.const 1)))
            (br_if $by_p (i32.lt_u (local.get $b) (local.get $wide))))
          (local.set $wd (f64.mul (local.get $wd) (f64.load offset=24 (local.get $co))))
          (local.set $wide (i32.sub (local.get $wide) (i32.const 2)))
          (br_if $by_w (local.get $wide)))
        ;; one pass: power g + 1 of x, its 34 sums side by side, two a vector
        (local.set $to (local.get $v))
        (local.set $g (i32.const 0))
        (loop $row
          (local.set $h
            (v128.load64_splat offset=368 (i32.add (local.get $t) (i32.shl (local.get $g) (i32.const 3)))))
          (local.set $m (local.get $t))
          (loop $two
            (v128.store offset=0 (local.get $to)
              (f64x2.add (v128.load offset=0 (local.get $to))
                (f64x2.mul (local.get $h) (v128.load offset=0 (local.get $m)))))
            (local.set $to (i32.add (local.get $to) (i32.const 16)))
            (local.set $m (i32.add (local.get $m) (i32.const 16)))
            (br_if $two (i32.lt_u (local.get $m) (i32.add (local.get $t) (i32.const 272)))))
          (local.set $g (i32.add (local.get $g) (i32.const 1)))
          (br_if $row (i32.lt_u (local.get $g) (i32.const 4))))))
    (local.set $co (i32.add (local.get $co) (i32.const 40)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $contact (i32.lt_u (local.get $k) (i32.const 4)))))

;; ---------------------------------------------------------------------------------------------
;; the digests

;; $yf_words(h, p, n) -> i64: FNV-1a 64 continued from h over n words at p, each word's low byte first (referee
;; `Work::digest`, a run). Reads memory only.
(func $yf_words (param $h i64) (param $p i32) (param $n i32) (result i64)
  (call $m_fnv_on (local.get $h) (local.get $p) (i32.shl (local.get $n) (i32.const 3))))

;; $yf_lower(h, p) -> i64: the same over the lower half of the square at p by columns: rows j to 135 of column j, j
;; ascending (referee `Work::digest`, a square). Reads memory only.
(func $yf_lower (param $h i64) (param $p i32) (result i64)
  (local $j i32)
  ;; one pass: column j, whose diagonal is 1096 bytes past the one before it
  (loop $column
    (local.set $h (call $yf_words (local.get $h) (local.get $p) (i32.sub (i32.const 136) (local.get $j))))
    (local.set $p (i32.add (local.get $p) (i32.const 1096)))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $column (i32.lt_u (local.get $j) (i32.const 136))))
  (local.get $h))

;; ---------------------------------------------------------------------------------------------
;; the steps of the fit (GROWN.md B3)

;; $yf_pairs(n, six): steps 1 and 2 for what no rate changes: each pair's remainder, its weight, their product and its
;; contacts, the constants the map gives, and digest 0 (referee `Work::pairs`).
;;   n: the pairs. six: 0 for the remainder of laws 3 to 5, 1 for law 6's (9f_fit5u.wat). No result. Reads YMAP5,
;;   XCON5. Writes YV, WT, WY, CO, the words 0, 6, 7, 50 and 51 of CN and its digest 0.
(func $yf_pairs (param $n i32) (param $six i32)
  (local $w i32) (local $i i32) (local $row i32) (local $co i32) (local $at i32) (local $many i32) (local $read i32)
  (local $none i32) (local $q f64) (local $y f64) (local $wt f64)
  (local.set $w (global.get $YWORK5))
  (local.set $q (f64.load offset=8 (global.get $YMAP5)))  ;; the map's q
  (local.set $row (i32.add (global.get $YMAP5) (i32.const 128)))
  (local.set $co (i32.add (local.get $w) (i32.const 0x18000)))  ;; CO
  (local.set $at (local.get $w))
  ;; one pass: pair i
  (loop $pair
    (if (local.get $six)
      (then (local.set $y (call $uf_left (local.get $row))))
      (else (local.set $y (call $yf_remainder (local.get $row) (local.get $q)))))
    (local.set $wt (call $yf_weight (call $yf_energy (local.get $row))))
    (f64.store offset=0 (local.get $at) (local.get $y))  ;; YV
    (f64.store offset=0x8000 (local.get $at) (local.get $wt))  ;; WT
    (f64.store offset=0x10000 (local.get $at) (f64.mul (local.get $wt) (local.get $y)))  ;; WY
    (local.set $many (call $yf_contacts (local.get $row) (local.get $co) (f64.load offset=80 (global.get $YMAP5))))
    (local.set $read (i32.add (local.get $read) (local.get $many)))
    (local.set $none (i32.add (local.get $none) (i32.eqz (local.get $many))))
    (local.set $row (i32.add (local.get $row) (i32.const 176)))
    (local.set $co (i32.add (local.get $co) (i32.const 160)))
    (local.set $at (i32.add (local.get $at) (i32.const 8)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $pair (i32.lt_u (local.get $i) (local.get $n))))
  (f64.store offset=0x5B2F00 (local.get $w) (f64.convert_i32_s (local.get $n)))  ;; CN 0
  (f64.store offset=0x5B2F30 (local.get $w) (f64.convert_i32_s (i32.load offset=4 (global.get $YMAP5))))  ;; CN 6
  (f64.store offset=0x5B2F38 (local.get $w) (local.get $q))  ;; CN 7
  (f64.store offset=0x5B3090 (local.get $w) (f64.convert_i32_s (local.get $read)))  ;; CN 50
  (f64.store offset=0x5B3098 (local.get $w) (f64.convert_i32_s (local.get $none)))  ;; CN 51
  (i64.store offset=0x5B3100 (local.get $w)  ;; CN's digest 0
    (call $yf_words
      (call $yf_words (call $m_fnv (local.get $w) (i32.shl (local.get $n) (i32.const 3)))
        (i32.add (local.get $w) (i32.const 0x8000)) (local.get $n))
      (i32.add (local.get $w) (i32.const 0x18000)) (i32.mul (local.get $n) (i32.const 20)))))

;; $yf_scales(n): step 3: s_j = 1 / sqrt((sum over the pairs of v_ij v_ij) / n), 1.0 where the sum is 0; then every
;; row in place, z = (v s) w (referee `Work::scales`).
;;   n: the pairs. No result. Reads Z, WT. Writes S and Z.
(func $yf_scales (param $n i32)
  (local $w i32) (local $z i32) (local $end i32) (local $s i32) (local $stop i32) (local $wt i32) (local $x v128)
  (local.set $w (global.get $YWORK5))
  (local.set $s (i32.add (local.get $w) (i32.const 0x4F8000)))  ;; S
  (local.set $stop (i32.add (local.get $s) (i32.const 1088)))
  (local.set $z (i32.add (local.get $w) (i32.const 0xB8000)))  ;; Z
  (local.set $end (i32.add (local.get $z) (i32.mul (local.get $n) (i32.const 1088))))
  (call $m_zero (local.get $s) (i32.const 1088))
  ;; one pass: a pair's row, two sums a vector
  (loop $pair
    (local.set $s (i32.add (local.get $w) (i32.const 0x4F8000)))
    (loop $two
      (local.set $x (v128.load offset=0 (local.get $z)))
      (v128.store offset=0 (local.get $s)
        (f64x2.add (v128.load offset=0 (local.get $s)) (f64x2.mul (local.get $x) (local.get $x))))
      (local.set $z (i32.add (local.get $z) (i32.const 16)))
      (local.set $s (i32.add (local.get $s) (i32.const 16)))
      (br_if $two (i32.lt_u (local.get $s) (local.get $stop))))
    (br_if $pair (i32.lt_u (local.get $z) (local.get $end))))
  ;; one pass: two scales; a lane whose sum is 0 takes 1.0
  (local.set $s (i32.add (local.get $w) (i32.const 0x4F8000)))
  (loop $scale
    (local.set $x (v128.load offset=0 (local.get $s)))
    (v128.store offset=0 (local.get $s)
      (v128.bitselect (v128.const f64x2 1.0 1.0)
        (f64x2.div (v128.const f64x2 1.0 1.0)
          (f64x2.sqrt (f64x2.div (local.get $x) (f64x2.splat (f64.convert_i32_s (local.get $n))))))
        (f64x2.eq (local.get $x) (v128.const f64x2 0.0 0.0))))
    (local.set $s (i32.add (local.get $s) (i32.const 16)))
    (br_if $scale (i32.lt_u (local.get $s) (local.get $stop))))
  ;; one pass: a pair's row again, each word times its scale, then times the pair's weight
  (local.set $z (i32.add (local.get $w) (i32.const 0xB8000)))
  (local.set $wt (i32.add (local.get $w) (i32.const 0x8000)))  ;; WT
  (loop $weigh
    (local.set $x (v128.load64_splat offset=0 (local.get $wt)))
    (local.set $s (i32.add (local.get $w) (i32.const 0x4F8000)))
    (loop $lay
      (v128.store offset=0 (local.get $z)
        (f64x2.mul (f64x2.mul (v128.load offset=0 (local.get $z)) (v128.load offset=0 (local.get $s)))
          (local.get $x)))
      (local.set $z (i32.add (local.get $z) (i32.const 16)))
      (local.set $s (i32.add (local.get $s) (i32.const 16)))
      (br_if $lay (i32.lt_u (local.get $s) (local.get $stop))))
    (local.set $wt (i32.add (local.get $wt) (i32.const 8)))
    (br_if $weigh (i32.lt_u (local.get $z) (local.get $end)))))

;; $yf_normal(n): step 4: the lower half of Z'Z and the right side Z'(w y), four pairs at a time, each entry taking
;; them in the map's order (referee `Work::normal`). Past an n that is no multiple of four stand rows of zeros: a
;; product of two of them is +0.0, and a sum that starts at +0.0 keeps its bits when it takes one.
;;   n: the pairs. No result. Reads Z, WY. Writes NM, GV, and zeros past the last row of Z and the last word of WY.
;; Must not break: a column starts at the even place at or before its diagonal, so an odd column writes one word above
;; it, which no reading takes.
(func $yf_normal (param $n i32)
  (local $w i32) (local $z i32) (local $last i32) (local $wy i32) (local $j i32) (local $at i32) (local $to i32)
  (local $end i32) (local $col i32) (local $a v128) (local $b v128) (local $c v128) (local $d v128)
  (local.set $w (global.get $YWORK5))
  (local.set $j (i32.and (i32.sub (i32.const 0) (local.get $n)) (i32.const 3)))  ;; the rows of zeros
  (local.set $last
    (i32.add (i32.add (local.get $w) (i32.const 0xB8000)) (i32.mul (local.get $n) (i32.const 1088))))
  (call $m_zero (local.get $last) (i32.mul (local.get $j) (i32.const 1088)))
  (call $m_zero (i32.add (i32.add (local.get $w) (i32.const 0x10000)) (i32.shl (local.get $n) (i32.const 3)))
    (i32.shl (local.get $j) (i32.const 3)))
  (call $m_zero (i32.add (local.get $w) (i32.const 0x4F8440)) (i32.const 149056))  ;; NM and GV, 147968 + 1088
  (local.set $z (i32.add (local.get $w) (i32.const 0xB8000)))  ;; Z
  (local.set $wy (i32.add (local.get $w) (i32.const 0x10000)))  ;; WY
  ;; one pass: four pairs, their rows at z and 1088 bytes apart
  (loop $four
    (local.set $j (i32.const 0))
    ;; one pass: column j. a to d hold the four pairs' z_j
    (loop $column
      (local.set $at (i32.add (local.get $z) (i32.shl (local.get $j) (i32.const 3))))
      (local.set $a (v128.load64_splat offset=0 (local.get $at)))
      (local.set $b (v128.load64_splat offset=1088 (local.get $at)))
      (local.set $c (v128.load64_splat offset=2176 (local.get $at)))
      (local.set $d (v128.load64_splat offset=3264 (local.get $at)))
      (local.set $to (i32.add (local.get $w) (i32.shl (local.get $j) (i32.const 3))))
      (f64.store offset=0x51C640 (local.get $to)  ;; GV
        (f64.add
          (f64.add
            (f64.add
              (f64.add (f64.load offset=0x51C640 (local.get $to))
                (f64.mul (f64x2.extract_lane 0 (local.get $a)) (f64.load offset=0 (local.get $wy))))
              (f64.mul (f64x2.extract_lane 0 (local.get $b)) (f64.load offset=8 (local.get $wy))))
            (f64.mul (f64x2.extract_lane 0 (local.get $c)) (f64.load offset=16 (local.get $wy))))
          (f64.mul (f64x2.extract_lane 0 (local.get $d)) (f64.load offset=24 (local.get $wy)))))
      ;; one pass: two rows of the column, from the even place at or before its diagonal
      (local.set $at (i32.and (local.get $at) (i32.const -16)))
      (local.set $end (i32.add (local.get $z) (i32.const 1088)))
      (local.set $to
        (i32.add (i32.add (local.get $w) (local.get $col))
          (i32.shl (i32.and (local.get $j) (i32.const -2)) (i32.const 3))))
      (loop $two
        (v128.store offset=0x4F8440 (local.get $to)  ;; NM
          (f64x2.add
            (f64x2.add
              (f64x2.add
                (f64x2.add (v128.load offset=0x4F8440 (local.get $to))
                  (f64x2.mul (local.get $a) (v128.load offset=0 (local.get $at))))
                (f64x2.mul (local.get $b) (v128.load offset=1088 (local.get $at))))
              (f64x2.mul (local.get $c) (v128.load offset=2176 (local.get $at))))
            (f64x2.mul (local.get $d) (v128.load offset=3264 (local.get $at)))))
        (local.set $to (i32.add (local.get $to) (i32.const 16)))
        (local.set $at (i32.add (local.get $at) (i32.const 16)))
        (br_if $two (i32.lt_u (local.get $at) (local.get $end))))
      (local.set $col (i32.add (local.get $col) (i32.const 1088)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br_if $column (i32.lt_u (local.get $j) (i32.const 136))))
    (local.set $col (i32.const 0))
    (local.set $wy (i32.add (local.get $wy) (i32.const 32)))
    (local.set $z (i32.add (local.get $z) (i32.const 4352)))
    (br_if $four (i32.lt_u (local.get $z) (local.get $last)))))

;; $yf_factor(add) -> i32: step 5: CHOLESKY'S FACTOR of the normal matrix with add on its diagonal, column by column,
;; each entry less the products of the columns before it, ascending, four of them at a time (referee `Work::factor`).
;;   add: 136 times the ridge.
;; Result: 1; 0 where a pivot is not over 0, and a NaN is not. Reads NM. Writes LF: its lower half the factor, its
;; upper half the same entries by rows.
;; Must not break: an odd column starts at the even place before its diagonal, so its passes write one word above it.
;; That word is row j's last in the upper half, which is laid after the passes; the root is laid after the division.
(func $yf_factor (param $add f64) (result i32)
  (local $w i32) (local $j i32) (local $col i32) (local $from i32) (local $diag i32) (local $end i32) (local $k i32)
  (local $four i32) (local $s i32) (local $p i32) (local $t f64) (local $root v128)
  (local $a v128) (local $b v128) (local $c v128) (local $d v128)
  (local.set $w (i32.add (global.get $YWORK5) (i32.const 0x51CA80)))  ;; LF
  ;; one pass: column j, at col; from is its first place read, diag its diagonal
  (loop $column
    (local.set $col (i32.add (local.get $w) (i32.mul (local.get $j) (i32.const 1088))))
    (local.set $diag (i32.add (local.get $col) (i32.shl (local.get $j) (i32.const 3))))
    (local.set $from (i32.and (local.get $diag) (i32.const -16)))
    (local.set $end (i32.add (local.get $col) (i32.const 1088)))
    ;; the normal matrix's column, 149056 bytes before it, a square's and a row's, and the ridge
    (local.set $p (local.get $from))
    (loop $lay
      (v128.store offset=0 (local.get $p) (v128.load offset=0 (i32.sub (local.get $p) (i32.const 149056))))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (br_if $lay (i32.lt_u (local.get $p) (local.get $end))))
    (f64.store offset=0 (local.get $diag) (f64.add (f64.load offset=0 (local.get $diag)) (local.get $add)))
    ;; one pass: the columns k to k + 3 before j. The first four columns have none
    (local.set $k (local.get $w))
    (local.set $four (i32.add (local.get $w) (i32.mul (i32.and (local.get $j) (i32.const -4)) (i32.const 1088))))
    (block $foured
      (loop $fours
        (br_if $foured (i32.ge_u (local.get $k) (local.get $four)))
        (local.set $s (i32.add (local.get $k) (i32.shl (local.get $j) (i32.const 3))))
        (local.set $a (v128.load64_splat offset=0 (local.get $s)))
        (local.set $b (v128.load64_splat offset=1088 (local.get $s)))
        (local.set $c (v128.load64_splat offset=2176 (local.get $s)))
        (local.set $d (v128.load64_splat offset=3264 (local.get $s)))
        (local.set $s (i32.and (local.get $s) (i32.const -16)))
        (local.set $p (local.get $from))
        ;; one pass: two rows
        (loop $two
          (v128.store offset=0 (local.get $p)
            (f64x2.sub
              (f64x2.sub
                (f64x2.sub
                  (f64x2.sub (v128.load offset=0 (local.get $p))
                    (f64x2.mul (v128.load offset=0 (local.get $s)) (local.get $a)))
                  (f64x2.mul (v128.load offset=1088 (local.get $s)) (local.get $b)))
                (f64x2.mul (v128.load offset=2176 (local.get $s)) (local.get $c)))
              (f64x2.mul (v128.load offset=3264 (local.get $s)) (local.get $d))))
          (local.set $s (i32.add (local.get $s) (i32.const 16)))
          (local.set $p (i32.add (local.get $p) (i32.const 16)))
          (br_if $two (i32.lt_u (local.get $p) (local.get $end))))
        (local.set $k (i32.add (local.get $k) (i32.const 4352)))
        (br $fours)))
    ;; one pass: one column k of the three or fewer that are left. Where j is a multiple of four there is none
    (block $oned
      (loop $ones
        (br_if $oned (i32.ge_u (local.get $k) (local.get $col)))
        (local.set $s (i32.add (local.get $k) (i32.shl (local.get $j) (i32.const 3))))
        (local.set $a (v128.load64_splat offset=0 (local.get $s)))
        (local.set $s (i32.and (local.get $s) (i32.const -16)))
        (local.set $p (local.get $from))
        (loop $one
          (v128.store offset=0 (local.get $p)
            (f64x2.sub (v128.load offset=0 (local.get $p))
              (f64x2.mul (v128.load offset=0 (local.get $s)) (local.get $a))))
          (local.set $s (i32.add (local.get $s) (i32.const 16)))
          (local.set $p (i32.add (local.get $p) (i32.const 16)))
          (br_if $one (i32.lt_u (local.get $p) (local.get $end))))
        (local.set $k (i32.add (local.get $k) (i32.const 1088)))
        (br $ones)))
    ;; the pivot, its root, and the column over the root
    (local.set $t (f64.load offset=0 (local.get $diag)))
    (if (i32.eqz (f64.gt (local.get $t) (f64.const 0.0))) (then (return (i32.const 0))))
    (local.set $root (f64x2.splat (f64.sqrt (local.get $t))))
    (local.set $p (local.get $from))
    (loop $over
      (v128.store offset=0 (local.get $p) (f64x2.div (v128.load offset=0 (local.get $p)) (local.get $root)))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (br_if $over (i32.lt_u (local.get $p) (local.get $end))))
    (f64.store offset=0 (local.get $diag) (f64x2.extract_lane 0 (local.get $root)))
    ;; row j before the diagonal, side by side from col on. One pass: its entry in column k. Row 0 has none
    (local.set $p (local.get $col))
    (local.set $s (i32.add (local.get $w) (i32.shl (local.get $j) (i32.const 3))))
    (block $rowed
      (loop $row
        (br_if $rowed (i32.ge_u (local.get $p) (local.get $diag)))
        (f64.store offset=0 (local.get $p) (f64.load offset=0 (local.get $s)))
        (local.set $s (i32.add (local.get $s) (i32.const 1088)))
        (local.set $p (i32.add (local.get $p) (i32.const 8)))
        (br $row)))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $column (i32.lt_u (local.get $j) (i32.const 136))))
  (i32.const 1))

;; $yf_solve(): step 5: the two triangles, the forward one column by column, the back one row by row (referee
;; `Work::solve`). No result. Reads GV, LF. Writes X, the answer.
;; Must not break: x_k is divided before its column is taken from the rows past it; the back row takes the rows past
;; its own ascending.
(func $yf_solve
  (local $x i32) (local $end i32) (local $col i32) (local $k i32) (local $i i32) (local $s i32) (local $t f64)
  (local.set $x (i32.add (global.get $YWORK5) (i32.const 0x540C80)))  ;; X
  (call $m_copy (local.get $x) (i32.add (global.get $YWORK5) (i32.const 0x51C640)) (i32.const 1088))  ;; GV
  (local.set $end (i32.add (local.get $x) (i32.const 1088)))
  (local.set $k (local.get $x))
  (local.set $col (i32.add (global.get $YWORK5) (i32.const 0x51CA80)))  ;; LF, col the diagonal of column k
  ;; one pass: column k forward
  (loop $forward
    (local.set $t (f64.div (f64.load offset=0 (local.get $k)) (f64.load offset=0 (local.get $col))))
    (f64.store offset=0 (local.get $k) (local.get $t))
    (local.set $s (local.get $col))
    (local.set $i (local.get $k))
    ;; one pass: a row past it. The last column has none
    (block $fell
      (loop $fall
        (local.set $i (i32.add (local.get $i) (i32.const 8)))
        (local.set $s (i32.add (local.get $s) (i32.const 8)))
        (br_if $fell (i32.ge_u (local.get $i) (local.get $end)))
        (f64.store offset=0 (local.get $i)
          (f64.sub (f64.load offset=0 (local.get $i)) (f64.mul (f64.load offset=0 (local.get $s)) (local.get $t))))
        (br $fall)))
    (local.set $col (i32.add (local.get $col) (i32.const 1096)))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $forward (i32.lt_u (local.get $k) (local.get $end))))
  ;; one pass: row k back, from the last
  (loop $back
    (local.set $k (i32.sub (local.get $k) (i32.const 8)))
    (local.set $col (i32.sub (local.get $col) (i32.const 1096)))
    (local.set $t (f64.load offset=0 (local.get $k)))
    (local.set $s (local.get $col))
    (local.set $i (local.get $k))
    ;; one pass: a row past it. The last row has none
    (block $risen
      (loop $rise
        (local.set $i (i32.add (local.get $i) (i32.const 8)))
        (local.set $s (i32.add (local.get $s) (i32.const 8)))
        (br_if $risen (i32.ge_u (local.get $i) (local.get $end)))
        (local.set $t
          (f64.sub (local.get $t) (f64.mul (f64.load offset=0 (local.get $s)) (f64.load offset=0 (local.get $i)))))
        (br $rise)))
    (f64.store offset=0 (local.get $k) (f64.div (local.get $t) (f64.load offset=0 (local.get $col))))
    (br_if $back (i32.gt_u (local.get $k) (local.get $x)))))

;; $yf_down(l): TWELVE ROWS DOWN A FACTOR, side by side in PG, in place: u_j less L_jk u_k for each k before j,
;; ascending, then over L_jj; and the sum of the squares of each, from +0.0, j ascending (GROWN.md B3 step 6; referee
;; `down`). It is where a fit's time goes: forty-two places of the grid take every pair down.
;;   l: the factor, with its upper half laid ($yf_factor). No result. Reads l. Writes PG and HS.
;; Must not break: the six vectors hold twelve rows that share no number.
(func $yf_down (param $l i32)
  (local $pg i32) (local $at i32) (local $end i32) (local $diag i32) (local $p i32) (local $q i32) (local $x v128)
  (local $a0 v128) (local $a1 v128) (local $a2 v128) (local $a3 v128) (local $a4 v128) (local $a5 v128)
  (local $h0 v128) (local $h1 v128) (local $h2 v128) (local $h3 v128) (local $h4 v128) (local $h5 v128)
  (local.set $pg (i32.add (global.get $YWORK5) (i32.const 0x5B3300)))  ;; PG
  (local.set $at (local.get $pg))
  (local.set $end (i32.add (local.get $pg) (i32.const 13056)))
  (local.set $diag (local.get $l))
  ;; one pass: line j of PG, at at; l is row j of the factor and diag its diagonal
  (loop $line
    (local.set $a0 (v128.load offset=0 (local.get $at)))
    (local.set $a1 (v128.load offset=16 (local.get $at)))
    (local.set $a2 (v128.load offset=32 (local.get $at)))
    (local.set $a3 (v128.load offset=48 (local.get $at)))
    (local.set $a4 (v128.load offset=64 (local.get $at)))
    (local.set $a5 (v128.load offset=80 (local.get $at)))
    (local.set $p (local.get $l))
    (local.set $q (local.get $pg))
    ;; one pass: line k before it. Line 0 has none
    (block $none
      (br_if $none (i32.ge_u (local.get $p) (local.get $diag)))
      (loop $before
        (local.set $x (v128.load64_splat offset=0 (local.get $p)))
        (local.set $a0 (f64x2.sub (local.get $a0) (f64x2.mul (local.get $x) (v128.load offset=0 (local.get $q)))))
        (local.set $a1 (f64x2.sub (local.get $a1) (f64x2.mul (local.get $x) (v128.load offset=16 (local.get $q)))))
        (local.set $a2 (f64x2.sub (local.get $a2) (f64x2.mul (local.get $x) (v128.load offset=32 (local.get $q)))))
        (local.set $a3 (f64x2.sub (local.get $a3) (f64x2.mul (local.get $x) (v128.load offset=48 (local.get $q)))))
        (local.set $a4 (f64x2.sub (local.get $a4) (f64x2.mul (local.get $x) (v128.load offset=64 (local.get $q)))))
        (local.set $a5 (f64x2.sub (local.get $a5) (f64x2.mul (local.get $x) (v128.load offset=80 (local.get $q)))))
        (local.set $q (i32.add (local.get $q) (i32.const 96)))
        (local.set $p (i32.add (local.get $p) (i32.const 8)))
        (br_if $before (i32.lt_u (local.get $p) (local.get $diag)))))
    (local.set $x (v128.load64_splat offset=0 (local.get $diag)))
    (local.set $a0 (f64x2.div (local.get $a0) (local.get $x)))
    (local.set $a1 (f64x2.div (local.get $a1) (local.get $x)))
    (local.set $a2 (f64x2.div (local.get $a2) (local.get $x)))
    (local.set $a3 (f64x2.div (local.get $a3) (local.get $x)))
    (local.set $a4 (f64x2.div (local.get $a4) (local.get $x)))
    (local.set $a5 (f64x2.div (local.get $a5) (local.get $x)))
    (v128.store offset=0 (local.get $at) (local.get $a0))
    (v128.store offset=16 (local.get $at) (local.get $a1))
    (v128.store offset=32 (local.get $at) (local.get $a2))
    (v128.store offset=48 (local.get $at) (local.get $a3))
    (v128.store offset=64 (local.get $at) (local.get $a4))
    (v128.store offset=80 (local.get $at) (local.get $a5))
    (local.set $h0 (f64x2.add (local.get $h0) (f64x2.mul (local.get $a0) (local.get $a0))))
    (local.set $h1 (f64x2.add (local.get $h1) (f64x2.mul (local.get $a1) (local.get $a1))))
    (local.set $h2 (f64x2.add (local.get $h2) (f64x2.mul (local.get $a2) (local.get $a2))))
    (local.set $h3 (f64x2.add (local.get $h3) (f64x2.mul (local.get $a3) (local.get $a3))))
    (local.set $h4 (f64x2.add (local.get $h4) (f64x2.mul (local.get $a4) (local.get $a4))))
    (local.set $h5 (f64x2.add (local.get $h5) (f64x2.mul (local.get $a5) (local.get $a5))))
    (local.set $l (i32.add (local.get $l) (i32.const 1088)))
    (local.set $diag (i32.add (local.get $diag) (i32.const 1096)))
    (local.set $at (i32.add (local.get $at) (i32.const 96)))
    (br_if $line (i32.lt_u (local.get $at) (local.get $end))))
  ;; HS, 96 bytes past PG's end
  (v128.store offset=96 (local.get $end) (local.get $h0))
  (v128.store offset=112 (local.get $end) (local.get $h1))
  (v128.store offset=128 (local.get $end) (local.get $h2))
  (v128.store offset=144 (local.get $end) (local.get $h3))
  (v128.store offset=160 (local.get $end) (local.get $h4))
  (v128.store offset=176 (local.get $end) (local.get $h5)))

;; $yf_mean(p, n) -> f64: the mean of the squares of n words at p, summed ascending from +0.0 (referee `Work::errors`,
;; its last lines). Reads them.
(func $yf_mean (param $p i32) (param $n i32) (result f64)
  (local $i i32) (local $x f64) (local $sum f64)
  ;; one pass: word i
  (loop $next
    (local.set $x (f64.load offset=0 (local.get $p)))
    (local.set $sum (f64.add (local.get $sum) (f64.mul (local.get $x) (local.get $x))))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $next (i32.lt_u (local.get $i) (local.get $n))))
  (f64.div (local.get $sum) (f64.convert_i32_s (local.get $n))))

;; $yf_errors(n): step 6: each pair's error, e = z x - w y, and its error left out of the fit, e / (1 - |inverse of L
;; times z|^2), twelve pairs at a time (referee `Work::errors`). Past an n that is no multiple of twelve the last pair
;; stands again in the lanes that are left, and nothing is written for them.
;;   n: the pairs. No result. Reads Z, X, LF, WY. Writes EV, FV, and PG, AT and HS.
;; Must not break: z x is summed from +0.0 over the 136, ascending, before the rows go down the factor.
(func $yf_errors (param $n i32)
  (local $w i32) (local $i i32) (local $l i32) (local $g i32) (local $at i32) (local $x i32) (local $stop i32)
  (local $z0 i32) (local $z1 i32) (local $s0 v128) (local $e f64) (local $v v128) (local $pg i32)
  (local.set $w (global.get $YWORK5))
  (local.set $pg (i32.add (local.get $w) (i32.const 0x5B3300)))  ;; PG
  (local.set $stop (i32.add (local.get $w) (i32.const 0x5410C0)))  ;; X's end
  ;; one pass: twelve pairs from i on
  (loop $twelve
    ;; one pass: pairs i + l and i + l + 1 into two lanes of PG's lines, with their sums of z x
    (local.set $l (i32.const 0))
    (loop $two
      (local.set $g (i32.add (local.get $i) (local.get $l)))
      (local.set $z0
        (i32.add (i32.add (local.get $w) (i32.const 0xB8000))
          (i32.mul (i32.const 1088)
            (select (local.get $g) (i32.sub (local.get $n) (i32.const 1)) (i32.lt_u (local.get $g) (local.get $n))))))
      (local.set $g (i32.add (local.get $g) (i32.const 1)))
      (local.set $z1
        (i32.add (i32.add (local.get $w) (i32.const 0xB8000))
          (i32.mul (i32.const 1088)
            (select (local.get $g) (i32.sub (local.get $n) (i32.const 1)) (i32.lt_u (local.get $g) (local.get $n))))))
      (local.set $s0 (v128.const f64x2 0.0 0.0))
      (local.set $x (i32.add (local.get $w) (i32.const 0x540C80)))  ;; X
      (local.set $at (i32.add (local.get $pg) (i32.shl (local.get $l) (i32.const 3))))
      ;; one pass: number j
      (loop $number
        (local.set $v
          (v128.load64_lane offset=0 1 (local.get $z1) (v128.load64_zero offset=0 (local.get $z0))))
        (v128.store offset=0 (local.get $at) (local.get $v))
        (local.set $s0
          (f64x2.add (local.get $s0) (f64x2.mul (local.get $v) (v128.load64_splat offset=0 (local.get $x)))))
        (local.set $z0 (i32.add (local.get $z0) (i32.const 8)))
        (local.set $z1 (i32.add (local.get $z1) (i32.const 8)))
        (local.set $at (i32.add (local.get $at) (i32.const 96)))
        (local.set $x (i32.add (local.get $x) (i32.const 8)))
        (br_if $number (i32.lt_u (local.get $x) (local.get $stop))))
      (v128.store offset=0 (local.get $at) (local.get $s0))  ;; AT, the line past PG's last
      (local.set $l (i32.add (local.get $l) (i32.const 2)))
      (br_if $two (i32.lt_u (local.get $l) (i32.const 12))))
    (call $yf_down (i32.add (local.get $w) (i32.const 0x51CA80)))  ;; LF
    ;; one pass: pair i, its error and its error left out
    (local.set $at (i32.add (local.get $w) (i32.const 0x5B6600)))  ;; AT, and HS 96 bytes past it
    (local.set $l (i32.const 0))
    (loop $one
      (local.set $g (i32.add (local.get $w) (i32.shl (local.get $i) (i32.const 3))))
      (local.set $e (f64.sub (f64.load offset=0 (local.get $at)) (f64.load offset=0x10000 (local.get $g))))  ;; WY
      (f64.store offset=0x5410C0 (local.get $g) (local.get $e))  ;; EV
      (f64.store offset=0x5490C0 (local.get $g)  ;; FV
        (f64.div (local.get $e) (f64.sub (f64.const 1.0) (f64.load offset=96 (local.get $at)))))
      (local.set $at (i32.add (local.get $at) (i32.const 8)))
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br_if $one
        (i32.and (i32.lt_u (local.get $l) (i32.const 12)) (i32.lt_u (local.get $i) (local.get $n)))))
    (br_if $twelve (i32.lt_u (local.get $i) (local.get $n)))))

;; $yf_grid(n) -> i32: THE GRID (GROWN.md B3 steps 2 to 6; referee `Work::fit`): the seven rates ascending, and within
;; each the six ridges ascending. The place whose left-out errors have the least mean square wins, the first on a tie,
;; and its scales, its factor, its answer and its errors are kept.
;;   n: the pairs. Result: 1; 0 where a factor has no pivot over 0, or no place has a mean square that is a number.
;; Reads CO, WT, WY. Writes Z to FB, and the words 1 to 5 and 8 to 49 of CN with its digests 1 to 7.
;; Must not break: the ridge is 1 over t, and t falls by a division by 10.0 a place.
(func $yf_grid (param $n i32) (result i32)
  (local $w i32) (local $i i32) (local $l i32) (local $g i32) (local $place i32) (local $rate f64) (local $tens f64)
  (local $ridge f64) (local $left f64) (local $best f64)
  (local.set $w (global.get $YWORK5))
  (local.set $best (f64.const inf))
  ;; one pass: rate i
  (loop $by_rate
    (local.set $rate (f64.div (f64.convert_i32_s (i32.add (i32.const 4) (local.get $i))) (f64.const 10.0)))
    ;; one pass: pair g's row
    (local.set $g (i32.const 0))
    (loop $pair
      (call $yf_monomials
        (i32.add (i32.add (local.get $w) (i32.const 0x18000)) (i32.mul (local.get $g) (i32.const 160)))
        (local.get $rate) (f64.load offset=80 (global.get $YMAP5))
        (i32.add (i32.add (local.get $w) (i32.const 0xB8000)) (i32.mul (local.get $g) (i32.const 1088))))
      (local.set $g (i32.add (local.get $g) (i32.const 1)))
      (br_if $pair (i32.lt_u (local.get $g) (local.get $n))))
    (call $yf_scales (local.get $n))
    (call $yf_normal (local.get $n))
    ;; the rate's digest: the scales, the normal matrix, its right side
    (i64.store offset=0x5B3108 (i32.add (local.get $w) (i32.shl (local.get $i) (i32.const 3)))
      (call $yf_words
        (call $yf_lower (call $m_fnv (i32.add (local.get $w) (i32.const 0x4F8000)) (i32.const 1088))
          (i32.add (local.get $w) (i32.const 0x4F8440)))
        (i32.add (local.get $w) (i32.const 0x51C640)) (i32.const 136)))
    ;; one pass: ridge l
    (local.set $tens (f64.const 1.0e10))
    (local.set $l (i32.const 0))
    (loop $by_ridge
      (local.set $ridge (f64.div (f64.const 1.0) (local.get $tens)))
      (if (i32.eqz (call $yf_factor (f64.mul (local.get $ridge) (f64.const 136.0)))) (then (return (i32.const 0))))
      (call $yf_solve)
      (call $yf_errors (local.get $n))
      (local.set $left (call $yf_mean (i32.add (local.get $w) (i32.const 0x5490C0)) (local.get $n)))  ;; FV
      (f64.store offset=0x5B2F40 (i32.add (local.get $w) (i32.shl (local.get $place) (i32.const 3)))  ;; CN 8 + place
        (local.get $left))
      (if (f64.lt (local.get $left) (local.get $best))
        (then
          (local.set $best (local.get $left))
          (call $m_copy (i32.add (local.get $w) (i32.const 0x5510C0))
            (i32.add (local.get $w) (i32.const 0x4F8000)) (i32.const 1088))  ;; SB from S
          (call $m_copy (i32.add (local.get $w) (i32.const 0x551500))
            (i32.add (local.get $w) (i32.const 0x51CA80)) (i32.const 147968))  ;; LB from LF
          (call $m_copy (i32.add (local.get $w) (i32.const 0x575700))
            (i32.add (local.get $w) (i32.const 0x540C80)) (i32.const 1088))  ;; XB from X
          (call $m_copy (i32.add (local.get $w) (i32.const 0x575B40))
            (i32.add (local.get $w) (i32.const 0x5410C0)) (i32.shl (local.get $n) (i32.const 3)))  ;; EB from EV
          (call $m_copy (i32.add (local.get $w) (i32.const 0x57DB40))
            (i32.add (local.get $w) (i32.const 0x5490C0)) (i32.shl (local.get $n) (i32.const 3)))  ;; FB from FV
          (f64.store offset=0x5B2F08 (local.get $w) (local.get $rate))  ;; CN 1
          (f64.store offset=0x5B2F10 (local.get $w) (local.get $ridge))  ;; CN 2
          (f64.store offset=0x5B2F18 (local.get $w) (f64.sqrt (local.get $left)))  ;; CN 3
          (f64.store offset=0x5B2F20 (local.get $w)  ;; CN 4
            (f64.sqrt (call $yf_mean (i32.add (local.get $w) (i32.const 0x5410C0)) (local.get $n))))
          (f64.store offset=0x5B2F28 (local.get $w) (f64.convert_i32_s (local.get $place)))))  ;; CN 5
      (local.set $tens (f64.div (local.get $tens) (f64.const 10.0)))
      (local.set $place (i32.add (local.get $place) (i32.const 1)))
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (br_if $by_ridge (i32.lt_u (local.get $l) (i32.const 6))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $by_rate (i32.lt_u (local.get $i) (i32.const 7))))
  (f64.lt (local.get $best) (f64.const inf)))

;; $yf_closed(n): digest 8, the winner's factor, and digest 9, its answer and its errors, into CN (referee
;; `Work::digest`). n: the pairs. No result. Reads LB, XB, EB, FB.
(func $yf_closed (param $n i32)
  (local $w i32)
  (local.set $w (global.get $YWORK5))
  (i64.store offset=0x5B3140 (local.get $w)
    (call $yf_lower (call $m_fnv (local.get $w) (i32.const 0)) (i32.add (local.get $w) (i32.const 0x551500))))
  (i64.store offset=0x5B3148 (local.get $w)
    (call $yf_words
      (call $yf_words (call $m_fnv (i32.add (local.get $w) (i32.const 0x575700)) (i32.const 1088))
        (i32.add (local.get $w) (i32.const 0x575B40)) (local.get $n))
      (i32.add (local.get $w) (i32.const 0x57DB40)) (local.get $n))))

;; $yf_table(n, tab): THE TABLE OF THE WINNER, 1,152 bytes at tab, laid as YTAB5 (referee `Work::table`): n, the rate,
;; and the numbers, the answer times the scales.
;;   n: the pairs. tab: where it goes. No result. Reads CN 1, XB, SB.
(func $yf_table (param $n i32) (param $tab i32)
  (local $w i32) (local $g i32) (local $m i32) (local $from i32) (local $to i32)
  (local.set $w (global.get $YWORK5))
  (call $m_zero (local.get $tab) (i32.const 1152))
  (i32.store offset=0 (local.get $tab) (local.get $n))
  (f64.store offset=8 (local.get $tab) (f64.load offset=0x5B2F08 (local.get $w)))  ;; CN 1
  ;; one pass: power g + 1, whose numbers stand 16 bytes apart from 64 + 544 (g >> 1) + 8 (g & 1) on
  (local.set $from (local.get $w))
  (loop $power
    (local.set $to
      (i32.add (local.get $tab)
        (i32.add (i32.mul (i32.shr_u (local.get $g) (i32.const 1)) (i32.const 544))
          (i32.shl (i32.and (local.get $g) (i32.const 1)) (i32.const 3)))))
    (local.set $m (i32.const 0))
    (loop $number
      (f64.store offset=64 (local.get $to)  ;; XB times SB
        (f64.mul (f64.load offset=0x575700 (local.get $from)) (f64.load offset=0x5510C0 (local.get $from))))
      (local.set $from (i32.add (local.get $from) (i32.const 8)))
      (local.set $to (i32.add (local.get $to) (i32.const 16)))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br_if $number (i32.lt_u (local.get $m) (i32.const 34))))
    (local.set $g (i32.add (local.get $g) (i32.const 1)))
    (br_if $power (i32.lt_u (local.get $g) (i32.const 4)))))

;; ---------------------------------------------------------------------------------------------
;; GROWN.md B3: the call

;; $y_fit(n, fnv) -> i32 (export "y_fit"): THE FIT. The 136 numbers from the map's first n rows, as the table the term
;; reads, the constants y_const reads and record 3 of the law's bank (GROWN.md B3; referee `Mirror::y_fit`,
;; `Work::fit`, `Work::table`).
;;   n: the pairs. fnv: the FNV-1a 64 of the map's head and its first n rows, 128 + 176 n bytes.
;; Result: 0; -1 when refused, by the first code that holds: 1 a scene is live; 5 x_fit has not run, so there are no
;; walls; 3 n is under 137 or over 2,048; 2 the map's hash is not fnv; 4 a factor has a pivot that is not over 0, or
;; no place of the grid has an error that is a number.
;; Reads n5, fitted of XW5, YMAP5, XCON5, records 1 and 2 of LBANK5. Writes YWORK5; when a place wins, SK, LK and FK,
;; YTAB5, YCON5, record 3 and the count of LBANK5, fitted, n and JHEAD5.
;; Must not break: a refused call writes YWORK5's other regions and its refusal alone. Record 3 is record 2's 320
;; bytes with five words of its own: its id, its columns, law 1's step, and the two contacts' amplitudes, 0.0.
(func $y_fit (export "y_fit") (param $n i32) (param $fnv i64) (result i32)
  (local $w i32) (local $rec i32)
  (if (i32.load offset=640 (global.get $HEAD0)) (then (return (call $y_refuse (i32.const 1)))))  ;; n5
  (if (i32.eqz (i32.load offset=8 (global.get $XW5))) (then (return (call $y_refuse (i32.const 5)))))  ;; fitted
  (if (i32.or (i32.lt_s (local.get $n) (i32.const 137)) (i32.gt_s (local.get $n) (i32.const 2048)))
    (then (return (call $y_refuse (i32.const 3)))))
  (if (i64.ne
        (call $m_fnv (global.get $YMAP5) (i32.add (i32.const 128) (i32.mul (local.get $n) (i32.const 176))))
        (local.get $fnv))
    (then (return (call $y_refuse (i32.const 2)))))
  (local.set $w (global.get $YWORK5))
  (call $m_zero (i32.add (local.get $w) (i32.const 0x5B2F00)) (i32.const 1024))  ;; CN
  (call $yf_pairs (local.get $n) (i32.const 0))
  (if (i32.eqz (call $yf_grid (local.get $n))) (then (return (call $y_refuse (i32.const 4)))))
  (call $yf_closed (local.get $n))
  ;; the last fit that stood is this one: SK, LK, FK
  (call $m_copy (i32.add (local.get $w) (i32.const 0x585B40)) (i32.add (local.get $w) (i32.const 0x5510C0))
    (i32.const 1088))
  (call $m_copy (i32.add (local.get $w) (i32.const 0x585F80)) (i32.add (local.get $w) (i32.const 0x551500))
    (i32.const 147968))
  (call $m_copy (i32.add (local.get $w) (i32.const 0x5AA180)) (i32.add (local.get $w) (i32.const 0x57DB40))
    (i32.shl (local.get $n) (i32.const 3)))
  ;; the constants, and the table: n, the rate, and the numbers, the answer times the scales
  (call $m_copy (global.get $YCON5) (i32.add (local.get $w) (i32.const 0x5B2F00)) (i32.const 1024))
  (call $yf_table (local.get $n) (global.get $YTAB5))
  ;; record 3: record 2's bytes, then its own five words
  (local.set $rec (i32.add (global.get $LBANK5) (i32.const 992)))
  (call $m_copy (local.get $rec) (i32.add (global.get $LBANK5) (i32.const 672)) (i32.const 320))
  (i32.store offset=0 (local.get $rec) (i32.const 3))  ;; id
  (i32.store offset=4 (local.get $rec) (i32.const 157))  ;; cols
  (f64.store offset=48 (local.get $rec) (f64.load offset=400 (global.get $LBANK5)))  ;; dt, record 1's at 352 + 48
  (f64.store offset=224 (local.get $rec) (f64.const 0.0))  ;; slot 1's p
  (f64.store offset=256 (local.get $rec) (f64.const 0.0))  ;; slot 2's p
  (i32.store offset=0 (global.get $LBANK5) (i32.const 4))  ;; count
  (i32.store offset=8 (global.get $YW5) (i32.const 1))  ;; fitted
  (i32.store offset=12 (global.get $YW5) (local.get $n))  ;; n
  (call $m_copy (global.get $JHEAD5) (global.get $YMAP5) (i32.const 128))
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; GROWN.md B6: the readings of the last fit. A reading out of its range or before a fit is 0.0 and code 6.

;; $y_const(k) -> f64 (export "y_const"): word k of the constants, k under 64; the header lists them (referee
;; `Mirror::y_const`). Reads YCON5.
(func $y_const (export "y_const") (param $k i32) (result f64)
  (if (i32.eqz (call $y_in (local.get $k) (i32.const 64))) (then (return (f64.const 0.0))))
  (f64.load offset=0 (i32.add (global.get $YCON5) (i32.shl (local.get $k) (i32.const 3)))))

;; $y_left(i) -> f64 (export "y_left"): the error of the last fit on its pair i left out of it, times the pair's
;; weight, hartree, i under its n (referee `Mirror::y_left`). Reads FK.
(func $y_left (export "y_left") (param $i i32) (result f64)
  (if (i32.eqz (call $y_in (local.get $i) (i32.load offset=12 (global.get $YW5)))) (then (return (f64.const 0.0))))
  (f64.load offset=0x5AA180 (i32.add (global.get $YWORK5) (i32.shl (local.get $i) (i32.const 3)))))

;; $y_doubt(i) -> f64 (export "y_doubt"): HOW FAR THE MAP'S ROW i STANDS FROM THE FIT'S PAIRS: |inverse of L times
;; z|^2 under the last fit, z the row's scaled monomials times its own weight (GROWN.md B6; referee
;; `Mirror::y_doubt`, `Work::doubt`). It is under 1 for a pair of the fit. A row whose energy is not known holds 0.0
;; there, and its weight is 1.0.
;;   i: any of the region's 2,048 rows. Result: a number from 0.0 up; 0.0 when refused with code 6.
;; Reads YMAP5, YTAB5's rate, SK, LK. Writes VS, KC, PG and HS. The row stands in all twelve lanes.
(func $y_doubt (export "y_doubt") (param $i i32) (result f64)
  (local $w i32) (local $row i32) (local $at i32) (local $end i32) (local $from i32) (local $wt f64) (local $cut f64)
  (local $z v128)
  (if (i32.eqz (call $y_in (local.get $i) (i32.const 2048))) (then (return (f64.const 0.0))))
  (local.set $w (global.get $YWORK5))
  (local.set $row (i32.add (i32.add (global.get $YMAP5) (i32.const 128)) (i32.mul (local.get $i) (i32.const 176))))
  (local.set $cut (f64.load offset=80 (global.get $JHEAD5)))
  (drop (call $yf_contacts (local.get $row) (i32.add (local.get $w) (i32.const 0x5B25C0)) (local.get $cut)))  ;; KC
  (call $yf_monomials (i32.add (local.get $w) (i32.const 0x5B25C0)) (f64.load offset=8 (global.get $YTAB5))
    (local.get $cut) (i32.add (local.get $w) (i32.const 0x5B2180)))  ;; VS
  (local.set $wt (call $yf_weight (call $yf_energy (local.get $row))))
  (local.set $at (i32.add (local.get $w) (i32.const 0x5B3300)))  ;; PG
  (local.set $end (i32.add (local.get $at) (i32.const 13056)))
  (local.set $from (local.get $w))
  ;; one pass: a line of PG, the number z = (v s) w
  (loop $line
    (local.set $z
      (f64x2.splat
        (f64.mul
          (f64.mul (f64.load offset=0x5B2180 (local.get $from)) (f64.load offset=0x585B40 (local.get $from)))  ;; SK
          (local.get $wt))))
    (v128.store offset=0 (local.get $at) (local.get $z))
    (v128.store offset=16 (local.get $at) (local.get $z))
    (v128.store offset=32 (local.get $at) (local.get $z))
    (v128.store offset=48 (local.get $at) (local.get $z))
    (v128.store offset=64 (local.get $at) (local.get $z))
    (v128.store offset=80 (local.get $at) (local.get $z))
    (local.set $from (i32.add (local.get $from) (i32.const 8)))
    (local.set $at (i32.add (local.get $at) (i32.const 96)))
    (br_if $line (i32.lt_u (local.get $at) (local.get $end))))
  (call $yf_down (i32.add (local.get $w) (i32.const 0x585F80)))  ;; LK
  (f64.load offset=0x5B6660 (local.get $w)))  ;; HS
