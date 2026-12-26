;; =====================================================================================================
;; 9t_fit5z.wat -- tier S5j, the fit of what a third water adds in the wider molecule (briefs/JOINED.md B2, B3).
;; =====================================================================================================
;;
;; THIS IS src_s5z/9t_fit5z.wat WITH SIX EDITS (referee fit5z.rs under `JOINED`; seat5.rs, 2, 5, 11 and 14).
;;   1. The map has a head of 128 bytes and up to 1,536 rows, and the work area has room for them.
;;   2. A third's first word is the sum of three, (the mean field's + the limit's) + the arms'.
;;   3. The field's negative charge stands on the seat, and the molecule's shape is the head's: $zf_gathered.
;;   4. The rows that CCSD solved are fitted a second time, by what CCSD adds: $zf_second. A number is the sum of two.
;;   5. z_fit refuses by code 9 a head that is not the pairs' own.
;;   6. z_fit files record 5 after record 4.
;; The fragment's own first lines follow, with the places and the counts of this module.
;;
;; WHAT IT IS (the frame's words).
;;   A table holds some hundreds of threes of water molecules, each three in its own pose, with what the three hold
;;   past their pairs. This fragment reads the table and finds the 57 numbers of one rule that gives those energies
;;   back. It tries five ways for a contact to fade with distance and five strengths of a hand that holds the numbers
;;   small. For each of the twenty-five it asks how well the rule guesses a three that it was not shown. The best
;;   guesser wins. One call finds it and files it as the fifth law of the bank. The next scene moves by that law.
;;
;; WHY IT EXISTS.
;;   No constant of the molecule's law is typed (briefs/THIRD.md, brief 16): the kernel forms the 57 numbers from
;;   triples it solved. Tests Z0, Z1 and Z3, gate5z.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Many water molecules together make
;;   a drop." Nothing here is drawn. Straight line step: none.
;;
;; LEAN.
;;   none: the fit is arithmetic on a declared table and claims no theorem.
;;
;; SPEC.    engine/kernel/briefs/THIRD.md, B3, B4 and B6.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/fit5z.rs: `gathered`, `columns`, `remainder`, `down` and the
;;          steps of `Work`: `fit`, `triples`, `scales`, `normal`, `factor`, `solve`, `errors`, `winner`, `digest`,
;;          `doubt`, `table`, `constants`; src/water5/sum5.rs, `Mirror`: `z_fit`, `z_const`, `z_left`, `z_doubt`. Bit
;;          for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $ZMAP5   0x67A0000: the map's head, 128 bytes, which 9w_seat5.wat lists. Then 1,536 rows of 256 bytes: 27
;;            coordinates, O, H, H of each molecule in turn, bohr; the third in hartree: the mean field's @216, what
;;            CCSD adds @232, the limit's @240, the arms' @248; where it came from i32 @224; the flag i32 @228, 1
;;            where CCSD solved it. 9u_map5j.wat's segment and the host write it.
;;   $ZTAB5   0x56B0100, 880 bytes, the table: 9s_sum5.wat's header lists it. $ZCON5 0x56B0800, 1,024 bytes.
;;   $ZWORK5  0x6810000, the work, in bytes from its base. A row and a square's column are 58 f64, 464 bytes, so that
;;            two lanes reach their end; the last word of a row is 0.0, and the last of a column is no number of the
;;            fit.
;;            YV 0        1,536 f64    the remainders y; in the second fit the flagged rows' second words
;;            ZR 0x3000   89,088       the rows, 58 a triple: the columns v, then in place z = v s
;;            S  0xB1000  58           the scales
;;            NM 0xB11D0  3,364        the normal matrix's lower half by columns, row i of column j at 58 j + i
;;            GV 0xB7AF0  58           its right side
;;            LF 0xB7CC0  3,364        the factor's lower half, laid as NM
;;            XV 0xBE5E0  58           the answer
;;            EV 0xBE7B0  1,536        the errors at the triples
;;            FV 0xC17B0  1,536        the errors on the triples left out
;;            SB 0xC47B0  58           the winner's S; its LF, XV, EV and FV follow
;;            LB 0xC4980  3,364
;;            XB 0xCB2A0  58
;;            EB 0xCB470  1,536
;;            FB 0xCE470  1,536
;;            SK 0xD1470  58           the last fit that stood: its SB, and then its LB and FB
;;            LK 0xD1640  3,364
;;            FK 0xD7F60  1,536
;;            VS 0xDAF60  58           z_doubt's row
;;            PR 0xDB130  116          the two rows that go down the factor, side by side
;;            HD 0xDB4D0  8            the head the fit's rows are read by, laid as ZTAB5's
;;            PP 0xDBB90  108          the 18 numbers of the three pairs, 288 bytes a pair, V's own bytes
;;            CN 0xDBFB0  128          ZCON5's bytes: word k at 8 k, then the digests from 64 on
;;            C1 0xDC3B0  58           the numbers of the first fit; C2 0xDC580, 58, those of the second
;;            The referee's other two works, the three molecules and the near record, stand in ZMOL5 and ZNEAR5 here.
;;   $ZCON5's words: 0 n; 1 and 2 the winner's rate a (one over bohr) and its ridge; 3 and 4 the roots of its mean
;;            square errors on the triples left out and on the triples of the fit (hartree); 5 its place in the grid;
;;            6 and 7 the map's source and q; 8 to 32 the mean square on the triples left out at each place of the
;;            grid; 33 to 35 how far one water bends; 36 and 37 the roots of the mean squares of the thirds and of the
;;            remainders. Of the second fit: 38 its rows m; 39 its ridge; 40 and 41 the roots of its mean square
;;            errors left out and at the rows; 42 its place, 0 to 4; 43 to 47 the mean square left out at each; 48 the
;;            root of the mean square of the second words. All are 0.0 where m is 0.
;;   The digests, FNV-1a 64 over runs in order: 0 YV; 1 to 5, at each rate, S (57), NM by columns and GV (57); 6 LB by
;;            columns; 7 XB (57), EB and FB; 8 YV (m) and C2 (57). By columns is the run from row j to row 56 of
;;   column j, j from 0 to 56. Written but owned by others: records 4 and 5 and the count of $LBANK5; fitted and n of
;;   $ZW5; the first three records of
;;   $ZMOL5 and $ZPAIR5, $ZNEAR5 and $ZSCR5. Read: record 3 of $LBANK5, n5 of the header.
;;
;; CALLS.     99_water5.wat: $m_zero, $m_copy, $m_fnv, $m_fnv_on. 9q_fit5y.wat: $yf_words, $yf_mean. 9s_sum5.wat:
;;            $z_lines, $z_place, $z_gather, $z_numbers, $z_refuse, $z_in. 9w_seat5.wat: $j_seat, $j_weight,
;;            $j_record.
;; CALLED BY. The host and the gate.
;; EXPORTS.   z_fit, z_const, z_left, z_doubt.
;; CERTIFIED. pins5z.json (PINS5Z_SHAPE.md); gate5z.mjs, plants5z.mjs, scripts5z.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The gate compares bits, eight digests among them. No sum is split into lanes: two lanes hold two whole sums. A
;;   sum starts at +0.0 and takes its terms in rising order; four triples go through a column at a time where the four
;;   adds stay in their order. The factor subtracts the columns before a column in rising order. A tie goes to the
;;   first place of the grid.
;;
;; CONSTANTS.
;;   58, 1536   the fewest triples of a fit, one more than its numbers, and the rows the map holds.
;;   7, 2, 10.0   the five rates, (7 + 2 i) / 10, one over bohr. 1.0e6, 10.0   the five ridges, 1 / t with t from the
;;           first down by tens; the diagonal takes n times one. 1.4   the rate b of the oxygens' own exponential.
;;   57   the numbers. 464 = 58 x 8, a row's or a column's bytes; 472, a step down the diagonal; 26912 = 58 x 464, a
;;           square's. 256, a row of the map; 288, a pair's lots; 576, a molecule's record; 112, a kept pair's.
;;   224, 240, 112   the bytes of numbers 14, 15 and 7 in a lot, 16 a number: 192 is number 12's.
;;   413   record 4's columns: record 3's 157 and bit 8, what a third water adds.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; one triple (THIRD.md B3, B4)

;; $zf_gathered(t, row): THE SIX LOTS OF 18 NUMBERS OF A TRIPLE into PP (referee `gathered`), by the run's own lines:
;; the pairs (0, 1), (0, 2) and (1, 2), 288 bytes each, the lower molecule's in lane 0.
;;   t: a head laid as ZTAB5's: the rate, b, q, kx, kz, ka and the seat's weight. row: a row of the map. No result.
;;   Writes PP, the first three records of ZMOL5 and ZPAIR5, the seats @24 of SEAT5's, ZNEAR5's first, ZSCR5.
;; Must not break: a pair without a contact has zeros in the other fourteen.
(func $zf_gathered (param $t i32) (param $row i32)
  (local $p i32) (local $to i32) (local $end i32)
  (call $z_place (local.get $row))
  (call $z_lines (local.get $t) (global.get $ZMOL5))
  (call $z_lines (local.get $t) (i32.add (global.get $ZMOL5) (i32.const 576)))
  (call $z_lines (local.get $t) (i32.add (global.get $ZMOL5) (i32.const 1152)))
  ;; the three seats, bohr
  (call $j_seat (local.get $row) (f64.load offset=56 (local.get $t)) (i32.add (global.get $SEAT5) (i32.const 24)))
  (call $j_seat (i32.add (local.get $row) (i32.const 72)) (f64.load offset=56 (local.get $t))
    (i32.add (global.get $SEAT5) (i32.const 72)))
  (call $j_seat (i32.add (local.get $row) (i32.const 144)) (f64.load offset=56 (local.get $t))
    (i32.add (global.get $SEAT5) (i32.const 120)))
  (local.set $p (global.get $ZPAIR5))
  (local.set $end (i32.add (local.get $p) (i32.const 336)))
  (local.set $to (i32.add (global.get $ZWORK5) (i32.const 0xDBB90)))  ;; PP
  ;; one pass: the kept pair at p, alone
  (loop $pair
    (if (i32.eqz (call $z_gather (local.get $t) (local.get $p) (i32.add (local.get $p) (i32.const 112))))
      (then
        (call $z_numbers (f64.const 0.0) (global.get $ZMOL5) (global.get $ZMOL5) (global.get $ZNEAR5)
          (i32.const 0))))
    (call $m_copy (local.get $to) (global.get $ZSCR5) (i32.const 288))
    (local.set $to (i32.add (local.get $to) (i32.const 288)))
    (local.set $p (i32.add (local.get $p) (i32.const 112)))
    (br_if $pair (i32.lt_u (local.get $p) (local.get $end)))))

;; $zf_product(m, n) -> f64: a column of the matrix (THIRD.md B6; referee `columns`): over the three molecules (t0 +
;; t1) + t2, a molecule's two lots a and b giving t = (a_m b_n) + (a_n b_m), and t = a_m b_m where m is n.
;;   m, n: the addresses of the two numbers in the first pair's lot. Molecule 0's lots are lane 0 of the first pair
;;   and of the second, 288 bytes on; molecule 1's lane 1 of the first and lane 0 of the third, 576 on; molecule 2's
;;   lane 1 of the second and of the third. Result: the column. Reads PP.
(func $zf_product (param $m i32) (param $n i32) (result f64)
  (local $t0 f64) (local $t1 f64) (local $t2 f64)
  (local.set $t0 (f64.mul (f64.load offset=0 (local.get $m)) (f64.load offset=288 (local.get $n))))
  (local.set $t1 (f64.mul (f64.load offset=8 (local.get $m)) (f64.load offset=576 (local.get $n))))
  (local.set $t2 (f64.mul (f64.load offset=296 (local.get $m)) (f64.load offset=584 (local.get $n))))
  (if (i32.ne (local.get $m) (local.get $n))
    (then
      (local.set $t0
        (f64.add (local.get $t0) (f64.mul (f64.load offset=0 (local.get $n)) (f64.load offset=288 (local.get $m)))))
      (local.set $t1
        (f64.add (local.get $t1) (f64.mul (f64.load offset=8 (local.get $n)) (f64.load offset=576 (local.get $m)))))
      (local.set $t2
        (f64.add (local.get $t2)
          (f64.mul (f64.load offset=296 (local.get $n)) (f64.load offset=584 (local.get $m)))))))
  (f64.add (f64.add (local.get $t0) (local.get $t1)) (local.get $t2)))

;; $zf_columns(v): THE 57 COLUMNS OF A TRIPLE from its lots, and 0.0 in the last word (THIRD.md B6; referee
;; `columns`): kind by kind, m rising and within it n from m up; the corners (7, 7), (12, 12) and (15, 15), the
;; bending's, have no column.
;;   v: where the 58 words go. No result. Reads PP.
(func $zf_columns (param $v i32)
  (local $kind i32) (local $m i32) (local $n i32) (local $end i32)
  (local.set $m (i32.add (global.get $ZWORK5) (i32.const 0xDBB90)))  ;; PP
  ;; one pass: a kind, whose lengths 8, 5, 3 and 2 stand in one word, a byte each, the first the lowest
  (loop $kinds
    (local.set $end
      (i32.add (local.get $m)
        (i32.shl
          (i32.and (i32.shr_u (i32.const 0x02030508) (i32.shl (local.get $kind) (i32.const 3))) (i32.const 255))
          (i32.const 4))))
    ;; one pass: number m
    (loop $first
      (local.set $n (local.get $m))
      (block $corner
        (br_if $corner
          (i32.and (i32.ne (local.get $kind) (i32.const 3))
            (i32.eq (i32.add (local.get $m) (i32.const 16)) (local.get $end))))
        ;; one pass: number n
        (loop $second
          (f64.store offset=0 (local.get $v) (call $zf_product (local.get $m) (local.get $n)))
          (local.set $v (i32.add (local.get $v) (i32.const 8)))
          (local.set $n (i32.add (local.get $n) (i32.const 16)))
          (br_if $second (i32.lt_u (local.get $n) (local.get $end)))))
      (local.set $m (i32.add (local.get $m) (i32.const 16)))
      (br_if $first (i32.lt_u (local.get $m) (local.get $end))))
    (local.set $kind (i32.add (local.get $kind) (i32.const 1)))
    (br_if $kinds (i32.lt_u (local.get $kind) (i32.const 4))))
  (f64.store offset=0 (local.get $v) (f64.const 0.0)))

;; $zf_bent(a, b) -> f64: one molecule's part of the bending (THIRD.md B3; referee `remainder`): ((ax (a12 b12)) + (ay
;; (a15 b15))) + (az (a7 b7)). a, b: the lane of its two lots. Reads the map's head.
(func $zf_bent (param $a i32) (param $b i32) (result f64)
  (f64.add
    (f64.add
      (f64.mul (f64.load offset=16 (global.get $ZMAP5))
        (f64.mul (f64.load offset=192 (local.get $a)) (f64.load offset=192 (local.get $b))))
      (f64.mul (f64.load offset=24 (global.get $ZMAP5))
        (f64.mul (f64.load offset=240 (local.get $a)) (f64.load offset=240 (local.get $b)))))
    (f64.mul (f64.load offset=32 (global.get $ZMAP5))
      (f64.mul (f64.load offset=112 (local.get $a)) (f64.load offset=112 (local.get $b))))))

;; $zf_remainder(third) -> f64: what the bending leaves of a third, third + ((t0 + t1) + t2), hartree (THIRD.md B3;
;; referee `remainder`). Reads PP and the map's head.
(func $zf_remainder (param $third f64) (result f64)
  (local $p i32)
  (local.set $p (i32.add (global.get $ZWORK5) (i32.const 0xDBB90)))  ;; PP
  (f64.add (local.get $third)
    (f64.add
      (f64.add (call $zf_bent (local.get $p) (i32.add (local.get $p) (i32.const 288)))
        (call $zf_bent (i32.add (local.get $p) (i32.const 8)) (i32.add (local.get $p) (i32.const 576))))
      (call $zf_bent (i32.add (local.get $p) (i32.const 296)) (i32.add (local.get $p) (i32.const 584))))))

;; $zf_lower(h, p) -> i64: FNV-1a 64 continued from h over the lower half of the square at p by columns: rows j to 56
;; of column j, j ascending (referee `Work::digest`, a square). Reads memory only.
(func $zf_lower (param $h i64) (param $p i32) (result i64)
  (local $j i32)
  ;; one pass: column j, whose diagonal is 472 bytes past the one before it
  (loop $column
    (local.set $h (call $yf_words (local.get $h) (local.get $p) (i32.sub (i32.const 57) (local.get $j))))
    (local.set $p (i32.add (local.get $p) (i32.const 472)))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $column (i32.lt_u (local.get $j) (i32.const 57))))
  (local.get $h))

;; ---------------------------------------------------------------------------------------------
;; the steps of the fit (THIRD.md B6)

;; $zf_triples(n, first): the rows at the rate that stands in HD, and where first is 1 the remainders, whose three
;; numbers read no rate, with the two roots of the constants and digest 0 (referee `Work::triples`).
;;   n: the triples. No result. Reads the map. Writes ZR; where first is 1 YV and CN's words 36, 37 and 64.
(func $zf_triples (param $n i32) (param $first i32)
  (local $w i32) (local $row i32) (local $z i32) (local $g i32) (local $third f64) (local $y f64)
  (local $thirds f64) (local $lefts f64)
  (local.set $w (global.get $ZWORK5))
  (local.set $row (i32.add (global.get $ZMAP5) (i32.const 128)))
  (local.set $z (i32.add (local.get $w) (i32.const 0x3000)))  ;; ZR
  ;; one pass: triple g
  (loop $triple
    (call $zf_gathered (i32.add (local.get $w) (i32.const 0xDB4D0)) (local.get $row))  ;; HD
    (call $zf_columns (local.get $z))
    (if (local.get $first)
      (then
        (local.set $third
          (f64.add (f64.add (f64.load offset=216 (local.get $row)) (f64.load offset=240 (local.get $row)))
            (f64.load offset=248 (local.get $row))))
        (local.set $y (call $zf_remainder (local.get $third)))
        (f64.store offset=0 (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 3))) (local.get $y))  ;; YV
        (local.set $thirds (f64.add (local.get $thirds) (f64.mul (local.get $third) (local.get $third))))
        (local.set $lefts (f64.add (local.get $lefts) (f64.mul (local.get $y) (local.get $y))))))
    (local.set $row (i32.add (local.get $row) (i32.const 256)))
    (local.set $z (i32.add (local.get $z) (i32.const 464)))
    (local.set $g (i32.add (local.get $g) (i32.const 1)))
    (br_if $triple (i32.lt_u (local.get $g) (local.get $n))))
  (if (local.get $first)
    (then
      (f64.store offset=0xDC0D0 (local.get $w)  ;; CN 36
        (f64.sqrt (f64.div (local.get $thirds) (f64.convert_i32_s (local.get $n)))))
      (f64.store offset=0xDC0D8 (local.get $w)  ;; CN 37
        (f64.sqrt (f64.div (local.get $lefts) (f64.convert_i32_s (local.get $n)))))
      (i64.store offset=0xDC1B0 (local.get $w)  ;; digest 0
        (call $m_fnv (local.get $w) (i32.shl (local.get $n) (i32.const 3)))))))

;; $zf_scales(n): s_j = 1 / sqrt((sum over the triples of v_ij v_ij) / n), 1.0 where the sum is 0; then z = v s in
;; place (referee `Work::scales`). No result. Reads and writes ZR, writes S.
;; Must not break: the sums run over the triples in the map's order, two columns a vector.
(func $zf_scales (param $n i32)
  (local $s i32) (local $end i32) (local $z i32) (local $last i32) (local $x f64)
  (local.set $s (i32.add (global.get $ZWORK5) (i32.const 0xB1000)))
  (local.set $end (i32.add (local.get $s) (i32.const 464)))
  (call $m_zero (local.get $s) (i32.const 464))
  (local.set $z (i32.add (global.get $ZWORK5) (i32.const 0x3000)))
  (local.set $last (i32.add (local.get $z) (i32.mul (local.get $n) (i32.const 464))))
  ;; one pass: a triple's row, and in it two columns
  (loop $triple
    (loop $two
      (v128.store offset=0 (local.get $s)
        (f64x2.add (v128.load offset=0 (local.get $s))
          (f64x2.mul (v128.load offset=0 (local.get $z)) (v128.load offset=0 (local.get $z)))))
      (local.set $s (i32.add (local.get $s) (i32.const 16)))
      (local.set $z (i32.add (local.get $z) (i32.const 16)))
      (br_if $two (i32.lt_u (local.get $s) (local.get $end))))
    (local.set $s (i32.sub (local.get $s) (i32.const 464)))
    (br_if $triple (i32.lt_u (local.get $z) (local.get $last))))
  ;; one pass: a column's scale
  (loop $scale
    (local.set $x (f64.load offset=0 (local.get $s)))
    (f64.store offset=0 (local.get $s)
      (select (f64.const 1.0)
        (f64.div (f64.const 1.0) (f64.sqrt (f64.div (local.get $x) (f64.convert_i32_s (local.get $n)))))
        (f64.eq (local.get $x) (f64.const 0.0))))
    (local.set $s (i32.add (local.get $s) (i32.const 8)))
    (br_if $scale (i32.lt_u (local.get $s) (local.get $end))))
  (local.set $s (i32.sub (local.get $s) (i32.const 464)))
  (local.set $z (i32.add (global.get $ZWORK5) (i32.const 0x3000)))
  ;; one pass: a triple's row, and in it two columns
  (loop $scaled
    (loop $two
      (v128.store offset=0 (local.get $z)
        (f64x2.mul (v128.load offset=0 (local.get $z)) (v128.load offset=0 (local.get $s))))
      (local.set $s (i32.add (local.get $s) (i32.const 16)))
      (local.set $z (i32.add (local.get $z) (i32.const 16)))
      (br_if $two (i32.lt_u (local.get $s) (local.get $end))))
    (local.set $s (i32.sub (local.get $s) (i32.const 464)))
    (br_if $scaled (i32.lt_u (local.get $z) (local.get $last)))))

;; $zf_normal(n): the lower half of Z'Z and the right side Z'y, four triples at a time and what is left one at a time,
;; each entry taking its products in the map's order (referee `Work::normal`).
;;   No result. Reads ZR, YV. Writes NM, GV.
;; Must not break: the four products join an entry one after the other. A word above the diagonal is written too where
;; j is odd, and nothing reads it.
(func $zf_normal (param $n i32)
  (local $w i32) (local $g i32) (local $z i32) (local $j i32) (local $k i32) (local $to i32) (local $y i32)
  (local $step i32) (local $a v128) (local $b v128) (local $c v128) (local $d v128) (local $t f64)
  (local.set $w (global.get $ZWORK5))
  (call $m_zero (i32.add (local.get $w) (i32.const 0xB11D0)) (i32.const 27376))  ;; NM and GV, 26,912 and 464
  (local.set $z (i32.add (local.get $w) (i32.const 0x3000)))
  (block $all
    ;; one pass: the triples from g on, step of them
    (loop $triples
      (br_if $all (i32.ge_u (local.get $g) (local.get $n)))
      (local.set $step
        (select (i32.const 4) (i32.const 1) (i32.le_u (i32.add (local.get $g) (i32.const 4)) (local.get $n))))
      (local.set $y (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 3))))
      (local.set $j (i32.const 0))
      ;; one pass: column j / 8, j bytes along a row
      (loop $column
        (local.set $to (i32.add (local.get $z) (local.get $j)))
        (local.set $a (v128.load64_splat offset=0 (local.get $to)))
        (local.set $t
          (f64.add (f64.load offset=0xB7AF0 (i32.add (local.get $w) (local.get $j)))  ;; GV
            (f64.mul (f64x2.extract_lane 0 (local.get $a)) (f64.load offset=0 (local.get $y)))))
        (local.set $k (i32.and (local.get $j) (i32.const -16)))
        (if (i32.eq (local.get $step) (i32.const 4))
          (then
            (local.set $b (v128.load64_splat offset=464 (local.get $to)))
            (local.set $c (v128.load64_splat offset=928 (local.get $to)))
            (local.set $d (v128.load64_splat offset=1392 (local.get $to)))
            (local.set $t
              (f64.add
                (f64.add
                  (f64.add (local.get $t)
                    (f64.mul (f64x2.extract_lane 0 (local.get $b)) (f64.load offset=8 (local.get $y))))
                  (f64.mul (f64x2.extract_lane 0 (local.get $c)) (f64.load offset=16 (local.get $y))))
                (f64.mul (f64x2.extract_lane 0 (local.get $d)) (f64.load offset=24 (local.get $y)))))
            (local.set $to
              (i32.add (i32.add (local.get $w) (i32.const 0xB11D0)) (i32.mul (local.get $j) (i32.const 58))))  ;; NM
            ;; one pass: rows k / 8 and the next
            (loop $rows
              (v128.store offset=0 (i32.add (local.get $to) (local.get $k))
                (f64x2.add
                  (f64x2.add
                    (f64x2.add
                      (f64x2.add (v128.load offset=0 (i32.add (local.get $to) (local.get $k)))
                        (f64x2.mul (local.get $a) (v128.load offset=0 (i32.add (local.get $z) (local.get $k)))))
                      (f64x2.mul (local.get $b) (v128.load offset=464 (i32.add (local.get $z) (local.get $k)))))
                    (f64x2.mul (local.get $c) (v128.load offset=928 (i32.add (local.get $z) (local.get $k)))))
                  (f64x2.mul (local.get $d) (v128.load offset=1392 (i32.add (local.get $z) (local.get $k))))))
              (local.set $k (i32.add (local.get $k) (i32.const 16)))
              (br_if $rows (i32.lt_u (local.get $k) (i32.const 464)))))
          (else
            (local.set $to
              (i32.add (i32.add (local.get $w) (i32.const 0xB11D0)) (i32.mul (local.get $j) (i32.const 58))))
            ;; one pass: rows k / 8 and the next
            (loop $rows
              (v128.store offset=0 (i32.add (local.get $to) (local.get $k))
                (f64x2.add (v128.load offset=0 (i32.add (local.get $to) (local.get $k)))
                  (f64x2.mul (local.get $a) (v128.load offset=0 (i32.add (local.get $z) (local.get $k))))))
              (local.set $k (i32.add (local.get $k) (i32.const 16)))
              (br_if $rows (i32.lt_u (local.get $k) (i32.const 464))))))
        (f64.store offset=0xB7AF0 (i32.add (local.get $w) (local.get $j)) (local.get $t))
        (local.set $j (i32.add (local.get $j) (i32.const 8)))
        (br_if $column (i32.lt_u (local.get $j) (i32.const 456))))
      (local.set $z (i32.add (local.get $z) (i32.mul (local.get $step) (i32.const 464))))
      (local.set $g (i32.add (local.get $g) (local.get $step)))
      (br $triples))))

;; $zf_factor(add) -> i32: CHOLESKY'S FACTOR of the normal matrix with add on its diagonal, column by column (referee
;; `Work::factor`).
;; Result: 1; 0 where a pivot is not over 0, and a NaN is not. Reads NM. Writes LF.
;; Must not break: a column takes the columns before it in rising order. A word above the diagonal is written too
;; where j is odd, and nothing reads it.
(func $zf_factor (param $add f64) (result i32)
  (local $lf i32) (local $col i32) (local $from i32) (local $j i32) (local $i i32) (local $top i32)
  (local $l v128) (local $p f64)
  (local.set $lf (i32.add (global.get $ZWORK5) (i32.const 0xB7CC0)))
  (local.set $col (local.get $lf))
  (call $m_copy (local.get $lf) (i32.add (global.get $ZWORK5) (i32.const 0xB11D0)) (i32.const 26912))  ;; NM
  ;; one pass: column j / 8, j bytes along it its diagonal
  (loop $column
    (local.set $top (i32.and (local.get $j) (i32.const -16)))
    (f64.store offset=0 (i32.add (local.get $col) (local.get $j))
      (f64.add (f64.load offset=0 (i32.add (local.get $col) (local.get $j))) (local.get $add)))
    (local.set $from (local.get $lf))
    (block $ready
      ;; one pass: the column at from, before this one
      (loop $before
        (br_if $ready (i32.ge_u (local.get $from) (local.get $col)))
        (local.set $l (v128.load64_splat offset=0 (i32.add (local.get $from) (local.get $j))))
        (local.set $i (local.get $top))
        ;; one pass: rows i / 8 and the next
        (loop $rows
          (v128.store offset=0 (i32.add (local.get $col) (local.get $i))
            (f64x2.sub (v128.load offset=0 (i32.add (local.get $col) (local.get $i)))
              (f64x2.mul (v128.load offset=0 (i32.add (local.get $from) (local.get $i))) (local.get $l))))
          (local.set $i (i32.add (local.get $i) (i32.const 16)))
          (br_if $rows (i32.lt_u (local.get $i) (i32.const 464))))
        (local.set $from (i32.add (local.get $from) (i32.const 464)))
        (br $before)))
    (local.set $p (f64.load offset=0 (i32.add (local.get $col) (local.get $j))))
    (if (i32.eqz (f64.gt (local.get $p) (f64.const 0.0))) (then (return (i32.const 0))))
    (local.set $p (f64.sqrt (local.get $p)))
    (f64.store offset=0 (i32.add (local.get $col) (local.get $j)) (local.get $p))
    ;; one pass: row i / 8 under the diagonal; the last column ends at the word that is no number
    (local.set $i (i32.add (local.get $j) (i32.const 8)))
    (loop $rest
      (f64.store offset=0 (i32.add (local.get $col) (local.get $i))
        (f64.div (f64.load offset=0 (i32.add (local.get $col) (local.get $i))) (local.get $p)))
      (local.set $i (i32.add (local.get $i) (i32.const 8)))
      (br_if $rest (i32.lt_u (local.get $i) (i32.const 464))))
    (local.set $col (i32.add (local.get $col) (i32.const 464)))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $column (i32.lt_u (local.get $j) (i32.const 456))))
  (i32.const 1))

;; $zf_solve(): the two triangles, the forward one column by column, the back one row by row (referee `Work::solve`).
;; No result. Reads GV, LF. Writes XV.
(func $zf_solve
  (local $x i32) (local $col i32) (local $k i32) (local $i i32) (local $t f64)
  (local.set $x (i32.add (global.get $ZWORK5) (i32.const 0xBE5E0)))
  (local.set $col (i32.add (global.get $ZWORK5) (i32.const 0xB7CC0)))
  (call $m_copy (local.get $x) (i32.add (global.get $ZWORK5) (i32.const 0xB7AF0)) (i32.const 456))  ;; GV, 57
  ;; one pass: column k / 8 leaves the rows past it
  (loop $forward
    (local.set $t
      (f64.div (f64.load offset=0 (i32.add (local.get $x) (local.get $k)))
        (f64.load offset=0 (i32.add (local.get $col) (local.get $k)))))
    (f64.store offset=0 (i32.add (local.get $x) (local.get $k)) (local.get $t))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (local.set $i (local.get $k))
    (block $past
      (loop $row
        (br_if $past (i32.ge_u (local.get $i) (i32.const 456)))
        (f64.store offset=0 (i32.add (local.get $x) (local.get $i))
          (f64.sub (f64.load offset=0 (i32.add (local.get $x) (local.get $i)))
            (f64.mul (f64.load offset=0 (i32.add (local.get $col) (local.get $i))) (local.get $t))))
        (local.set $i (i32.add (local.get $i) (i32.const 8)))
        (br $row)))
    (local.set $col (i32.add (local.get $col) (i32.const 464)))
    (br_if $forward (i32.lt_u (local.get $k) (i32.const 456))))
  ;; one pass: row k / 8 from the last up, the rows past it known
  (loop $back
    (local.set $k (i32.sub (local.get $k) (i32.const 8)))
    (local.set $col (i32.sub (local.get $col) (i32.const 464)))
    (local.set $t (f64.load offset=0 (i32.add (local.get $x) (local.get $k))))
    (local.set $i (i32.add (local.get $k) (i32.const 8)))
    (block $past
      (loop $row
        (br_if $past (i32.ge_u (local.get $i) (i32.const 456)))
        (local.set $t
          (f64.sub (local.get $t)
            (f64.mul (f64.load offset=0 (i32.add (local.get $col) (local.get $i)))
              (f64.load offset=0 (i32.add (local.get $x) (local.get $i))))))
        (local.set $i (i32.add (local.get $i) (i32.const 8)))
        (br $row)))
    (f64.store offset=0 (i32.add (local.get $x) (local.get $k))
      (f64.div (local.get $t) (f64.load offset=0 (i32.add (local.get $col) (local.get $k)))))
    (br_if $back (local.get $k))))

;; $zf_down(l) -> v128: TWO ROWS DOWN A FACTOR, side by side in PR, in place: u_k = u_k / L_kk, then u_i = u_i - (L_ik
;; u_k) for the rows past k; and the sum of the squares of each, k ascending (referee `down`).
;;   l: the factor. Result: the two sums. Reads and writes PR.
(func $zf_down (param $l i32) (result v128)
  (local $u i32) (local $k i32) (local $i i32) (local $t v128) (local $h v128)
  (local.set $u (i32.add (global.get $ZWORK5) (i32.const 0xDB130)))
  ;; one pass: column k / 8
  (loop $column
    (local.set $i (i32.add (local.get $u) (i32.shl (local.get $k) (i32.const 1))))
    (local.set $t
      (f64x2.div (v128.load offset=0 (local.get $i))
        (v128.load64_splat offset=0 (i32.add (local.get $l) (local.get $k)))))
    (v128.store offset=0 (local.get $i) (local.get $t))
    (local.set $h (f64x2.add (local.get $h) (f64x2.mul (local.get $t) (local.get $t))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (local.set $i (local.get $k))
    (block $past
      ;; one pass: row i / 8 past the diagonal
      (loop $row
        (br_if $past (i32.ge_u (local.get $i) (i32.const 456)))
        (v128.store offset=0 (i32.add (local.get $u) (i32.shl (local.get $i) (i32.const 1)))
          (f64x2.sub (v128.load offset=0 (i32.add (local.get $u) (i32.shl (local.get $i) (i32.const 1))))
            (f64x2.mul (v128.load64_splat offset=0 (i32.add (local.get $l) (local.get $i))) (local.get $t))))
        (local.set $i (i32.add (local.get $i) (i32.const 8)))
        (br $row)))
    (local.set $l (i32.add (local.get $l) (i32.const 464)))
    (br_if $column (i32.lt_u (local.get $k) (i32.const 456))))
  (local.get $h))

;; $zf_errors(n): each triple's error, z x - y, and its error left out of the fit, that over 1 - |inverse of L times
;; z|^2, two triples at a time (referee `Work::errors`). Past an odd n the last triple stands in both lanes.
;;   No result. Reads ZR, YV, XV, LF. Writes EV, FV, PR.
(func $zf_errors (param $n i32)
  (local $w i32) (local $g i32) (local $o i32) (local $z0 i32) (local $z1 i32) (local $j i32) (local $x v128)
  (local $at v128)
  (local.set $w (global.get $ZWORK5))
  ;; one pass: triples g and g + 1
  (loop $two
    (local.set $o (i32.add (local.get $g) (i32.lt_u (i32.add (local.get $g) (i32.const 1)) (local.get $n))))
    (local.set $z0 (i32.add (i32.add (local.get $w) (i32.const 0x3000)) (i32.mul (local.get $g) (i32.const 464))))
    (local.set $z1 (i32.add (i32.add (local.get $w) (i32.const 0x3000)) (i32.mul (local.get $o) (i32.const 464))))
    (local.set $at (v128.const f64x2 0.0 0.0))
    (local.set $j (i32.const 0))
    ;; one pass: number j / 8
    (loop $number
      (local.set $x
        (v128.load64_lane offset=0 1 (i32.add (local.get $z1) (local.get $j))
          (v128.load64_zero offset=0 (i32.add (local.get $z0) (local.get $j)))))
      (v128.store offset=0xDB130 (i32.add (local.get $w) (i32.shl (local.get $j) (i32.const 1)))  ;; PR
        (local.get $x))
      (local.set $at
        (f64x2.add (local.get $at)
          (f64x2.mul (local.get $x)
            (v128.load64_splat offset=0xBE5E0 (i32.add (local.get $w) (local.get $j))))))  ;; XV
      (local.set $j (i32.add (local.get $j) (i32.const 8)))
      (br_if $number (i32.lt_u (local.get $j) (i32.const 456))))
    (local.set $z0 (i32.add (local.get $w) (i32.shl (local.get $g) (i32.const 3))))
    (local.set $z1 (i32.add (local.get $w) (i32.shl (local.get $o) (i32.const 3))))
    (local.set $at
      (f64x2.sub (local.get $at)
        (v128.load64_lane offset=0 1 (local.get $z1) (v128.load64_zero offset=0 (local.get $z0)))))  ;; YV
    (local.set $x
      (f64x2.div (local.get $at)
        (f64x2.sub (v128.const f64x2 1.0 1.0) (call $zf_down (i32.add (local.get $w) (i32.const 0xB7CC0))))))
    (v128.store64_lane offset=0xBE7B0 0 (local.get $z0) (local.get $at))  ;; EV
    (v128.store64_lane offset=0xBE7B0 1 (local.get $z1) (local.get $at))
    (v128.store64_lane offset=0xC17B0 0 (local.get $z0) (local.get $x))  ;; FV
    (v128.store64_lane offset=0xC17B0 1 (local.get $z1) (local.get $x))
    (local.set $g (i32.add (local.get $g) (i32.const 2)))
    (br_if $two (i32.lt_u (local.get $g) (local.get $n)))))

;; $zf_grid(n) -> i32: THE GRID (THIRD.md B6; referee `Work::fit`): the five rates ascending, and within each the five
;; ridges down by tens. The first least mean square on the triples left out wins, and its scales, factor, answer and
;; errors are kept. A rate's digest is over its scales, normal matrix and right side.
;;   n: the triples. Result: 1; 0 where a pivot is not over 0, or no place has a mean square that is a number. Writes
;;   YV to FB of the work and CN; the rate of the rows stands in HD.
(func $zf_grid (param $n i32) (result i32)
  (local $w i32) (local $i i32) (local $l i32) (local $place i32) (local $of f64) (local $rate f64) (local $tens f64)
  (local $ridge f64) (local $left f64) (local $best f64)
  (local.set $w (global.get $ZWORK5))
  (local.set $of (f64.convert_i32_s (local.get $n)))
  (local.set $best (f64.const inf))
  ;; one pass: rate i
  (loop $rates
    (local.set $rate
      (f64.div (f64.convert_i32_s (i32.add (i32.const 7) (i32.shl (local.get $i) (i32.const 1)))) (f64.const 10.0)))
    (f64.store offset=0xDB4D8 (local.get $w) (local.get $rate))  ;; HD's a
    (call $zf_triples (local.get $n) (i32.eqz (local.get $i)))
    (call $zf_scales (local.get $n))
    (call $zf_normal (local.get $n))
    (i64.store offset=0xDC1B8 (i32.add (local.get $w) (i32.shl (local.get $i) (i32.const 3)))  ;; digest 1 + i
      (call $yf_words
        (call $zf_lower (call $m_fnv (i32.add (local.get $w) (i32.const 0xB1000)) (i32.const 456))
          (i32.add (local.get $w) (i32.const 0xB11D0)))
        (i32.add (local.get $w) (i32.const 0xB7AF0)) (i32.const 57)))
    (local.set $tens (f64.const 1.0e6))
    (local.set $l (i32.const 0))
    ;; one pass: ridge l
    (loop $ridges
      (local.set $ridge (f64.div (f64.const 1.0) (local.get $tens)))
      (if (i32.eqz (call $zf_factor (f64.mul (local.get $ridge) (local.get $of)))) (then (return (i32.const 0))))
      (call $zf_solve)
      (call $zf_errors (local.get $n))
      (local.set $left (call $yf_mean (i32.add (local.get $w) (i32.const 0xC17B0)) (local.get $n)))
      (f64.store offset=0xDBFF0 (i32.add (local.get $w) (i32.shl (local.get $place) (i32.const 3)))  ;; CN 8 on
        (local.get $left))
      (if (f64.lt (local.get $left) (local.get $best))
        (then
          (local.set $best (local.get $left))
          (call $m_copy (i32.add (local.get $w) (i32.const 0xC47B0)) (i32.add (local.get $w) (i32.const 0xB1000))
            (i32.const 464))  ;; SB
          (call $m_copy (i32.add (local.get $w) (i32.const 0xC4980)) (i32.add (local.get $w) (i32.const 0xB7CC0))
            (i32.const 26912))  ;; LB
          (call $m_copy (i32.add (local.get $w) (i32.const 0xCB2A0)) (i32.add (local.get $w) (i32.const 0xBE5E0))
            (i32.const 464))  ;; XB
          (call $m_copy (i32.add (local.get $w) (i32.const 0xCB470)) (i32.add (local.get $w) (i32.const 0xBE7B0))
            (i32.shl (local.get $n) (i32.const 3)))  ;; EB
          (call $m_copy (i32.add (local.get $w) (i32.const 0xCE470)) (i32.add (local.get $w) (i32.const 0xC17B0))
            (i32.shl (local.get $n) (i32.const 3)))  ;; FB
          (f64.store offset=0xDBFB8 (local.get $w) (local.get $rate))  ;; CN 1
          (f64.store offset=0xDBFC0 (local.get $w) (local.get $ridge))  ;; CN 2
          (f64.store offset=0xDBFC8 (local.get $w) (f64.sqrt (local.get $left)))  ;; CN 3
          (f64.store offset=0xDBFD0 (local.get $w)  ;; CN 4
            (f64.sqrt (call $yf_mean (i32.add (local.get $w) (i32.const 0xBE7B0)) (local.get $n))))
          (f64.store offset=0xDBFD8 (local.get $w) (f64.convert_i32_s (local.get $place)))))  ;; CN 5
      (local.set $tens (f64.div (local.get $tens) (f64.const 10.0)))
      (local.set $place (i32.add (local.get $place) (i32.const 1)))
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (br_if $ridges (i32.lt_u (local.get $l) (i32.const 5))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $rates (i32.lt_u (local.get $i) (i32.const 5))))
  (f64.lt (local.get $best) (f64.const inf)))

;; $zf_second(n) -> i32: THE SECOND FIT (JOINED.md B2; referee `Work::second`): what CCSD adds, of the map's rows
;; that CCSD solved, at the first fit's rate and by five ridges of its own. No bending is taken off.
;;   n: the triples of the first fit. Result: the flagged rows m; -1 where a pivot is not over 0, or no ridge has an
;;   error that is a number.
;; Reads the map, XB, SB, HD with the winner's rate. Writes C1, and where m is over 0 C2, CN's words 38 to 48 and its
;; digest 8; ZR, YV, S, NM, GV, LF, XV, EV, FV, PR.
;; Must not break: it writes no region that a reading of the first fit reads. The diagonal takes m times the ridge.
(func $zf_second (param $n i32) (result i32)
  (local $w i32) (local $g i32) (local $row i32) (local $z i32) (local $m i32) (local $j i32) (local $l i32)
  (local $sum f64) (local $y f64) (local $of f64) (local $tens f64) (local $ridge f64) (local $left f64)
  (local $best f64)
  (local.set $w (global.get $ZWORK5))
  ;; one pass: number j / 8 of the first fit, its answer times its scale
  (loop $first
    (f64.store offset=0xDC3B0 (i32.add (local.get $w) (local.get $j))
      (f64.mul (f64.load offset=0xCB2A0 (i32.add (local.get $w) (local.get $j)))
        (f64.load offset=0xC47B0 (i32.add (local.get $w) (local.get $j)))))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $first (i32.lt_u (local.get $j) (i32.const 456))))
  (local.set $row (i32.add (global.get $ZMAP5) (i32.const 128)))
  (local.set $z (i32.add (local.get $w) (i32.const 0x3000)))
  ;; one pass: row g of the map, where its flag stands
  (loop $triple
    (if (i32.load offset=228 (local.get $row))
      (then
        (call $zf_gathered (i32.add (local.get $w) (i32.const 0xDB4D0)) (local.get $row))
        (call $zf_columns (local.get $z))
        (local.set $y (f64.load offset=232 (local.get $row)))
        (f64.store offset=0 (i32.add (local.get $w) (i32.shl (local.get $m) (i32.const 3))) (local.get $y))  ;; YV
        (local.set $sum (f64.add (local.get $sum) (f64.mul (local.get $y) (local.get $y))))
        (local.set $z (i32.add (local.get $z) (i32.const 464)))
        (local.set $m (i32.add (local.get $m) (i32.const 1)))))
    (local.set $row (i32.add (local.get $row) (i32.const 256)))
    (local.set $g (i32.add (local.get $g) (i32.const 1)))
    (br_if $triple (i32.lt_u (local.get $g) (local.get $n))))
  (if (i32.eqz (local.get $m)) (then (return (i32.const 0))))
  (call $zf_scales (local.get $m))
  (call $zf_normal (local.get $m))
  (local.set $of (f64.convert_i32_s (local.get $m)))
  (local.set $best (f64.const inf))
  (local.set $tens (f64.const 1.0e6))
  ;; one pass: ridge l
  (loop $ridges
    (local.set $ridge (f64.div (f64.const 1.0) (local.get $tens)))
    (if (i32.eqz (call $zf_factor (f64.mul (local.get $ridge) (local.get $of)))) (then (return (i32.const -1))))
    (call $zf_solve)
    (call $zf_errors (local.get $m))
    (local.set $left (call $yf_mean (i32.add (local.get $w) (i32.const 0xC17B0)) (local.get $m)))
    (f64.store offset=0xDC108 (i32.add (local.get $w) (i32.shl (local.get $l) (i32.const 3))) (local.get $left))
    (if (f64.lt (local.get $left) (local.get $best))
      (then
        (local.set $best (local.get $left))
        (local.set $j (i32.const 0))
        ;; one pass: number j / 8 of this place
        (loop $number
          (f64.store offset=0xDC580 (i32.add (local.get $w) (local.get $j))
            (f64.mul (f64.load offset=0xBE5E0 (i32.add (local.get $w) (local.get $j)))
              (f64.load offset=0xB1000 (i32.add (local.get $w) (local.get $j)))))
          (local.set $j (i32.add (local.get $j) (i32.const 8)))
          (br_if $number (i32.lt_u (local.get $j) (i32.const 456))))
        (f64.store offset=0xDC0E8 (local.get $w) (local.get $ridge))  ;; CN 39
        (f64.store offset=0xDC0F0 (local.get $w) (f64.sqrt (local.get $left)))  ;; CN 40
        (f64.store offset=0xDC0F8 (local.get $w)  ;; CN 41
          (f64.sqrt (call $yf_mean (i32.add (local.get $w) (i32.const 0xBE7B0)) (local.get $m))))
        (f64.store offset=0xDC100 (local.get $w) (f64.convert_i32_s (local.get $l)))))  ;; CN 42
    (local.set $tens (f64.div (local.get $tens) (f64.const 10.0)))
    (local.set $l (i32.add (local.get $l) (i32.const 1)))
    (br_if $ridges (i32.lt_u (local.get $l) (i32.const 5))))
  (f64.store offset=0xDC0E0 (local.get $w) (local.get $of))  ;; CN 38
  (f64.store offset=0xDC130 (local.get $w) (f64.sqrt (f64.div (local.get $sum) (local.get $of))))  ;; CN 48
  (i64.store offset=0xDC1F0 (local.get $w)  ;; digest 8
    (call $yf_words (call $m_fnv (local.get $w) (i32.shl (local.get $m) (i32.const 3)))
      (i32.add (local.get $w) (i32.const 0xDC580)) (i32.const 57)))
  (select (local.get $m) (i32.const -1) (f64.lt (local.get $best) (f64.const inf))))

;; $zf_table(two): the matrix of ZTAB5 (THIRD.md B6; referee `Work::table`): number j, C1's word, and where two is not
;; 0 the sum of C1's and C2's, at its two places, and each corner of the first three kinds the bending with its sign
;; turned: z, x, y.
;; No result. Reads C1, C2, the map's head. Writes the 102 words.
(func $zf_table (param $two i32)
  (local $j i32) (local $kind i32) (local $len i32) (local $block i32) (local $m i32) (local $k i32) (local $x f64)
  (local.set $j (global.get $ZWORK5))
  (local.set $block (i32.add (global.get $ZTAB5) (i32.const 64)))
  ;; one pass: a kind, whose lengths 8, 5, 3 and 2 stand in one word, a byte each, the first the lowest
  (loop $kinds
    (local.set $len
      (i32.and (i32.shr_u (i32.const 0x02030508) (i32.shl (local.get $kind) (i32.const 3))) (i32.const 255)))
    (local.set $m (i32.const 0))
    ;; one pass: row m, and in it column k from m up
    (loop $row
      (local.set $k (local.get $m))
      (loop $column
        (if (i32.and (i32.ne (local.get $kind) (i32.const 3))
              (i32.eq (i32.add (local.get $m) (i32.const 1)) (local.get $len)))
          (then
            ;; the corner: the head's word @32 for kind 0, @16 for kind 1 and @24 for kind 2
            (local.set $x
              (f64.neg
                (f64.load offset=0
                  (i32.add (global.get $ZMAP5)
                    (select (i32.add (i32.const 8) (i32.shl (local.get $kind) (i32.const 3))) (i32.const 32)
                      (local.get $kind)))))))
          (else
            (local.set $x (f64.load offset=0xDC3B0 (local.get $j)))  ;; C1
            (if (local.get $two)
              (then (local.set $x (f64.add (local.get $x) (f64.load offset=0xDC580 (local.get $j))))))  ;; C2
            (local.set $j (i32.add (local.get $j) (i32.const 8)))))
        (f64.store offset=0
          (i32.add (local.get $block)
            (i32.shl (i32.add (i32.mul (local.get $len) (local.get $m)) (local.get $k)) (i32.const 3)))
          (local.get $x))
        (f64.store offset=0
          (i32.add (local.get $block)
            (i32.shl (i32.add (i32.mul (local.get $len) (local.get $k)) (local.get $m)) (i32.const 3)))
          (local.get $x))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br_if $column (i32.lt_u (local.get $k) (local.get $len))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br_if $row (i32.lt_u (local.get $m) (local.get $len))))
    (local.set $block
      (i32.add (local.get $block) (i32.shl (i32.mul (local.get $len) (local.get $len)) (i32.const 3))))
    (local.set $kind (i32.add (local.get $kind) (i32.const 1)))
    (br_if $kinds (i32.lt_u (local.get $kind) (i32.const 4)))))

;; ---------------------------------------------------------------------------------------------
;; the calls (THIRD.md B6)

;; $z_fit(n, fnv) -> i32 (export "z_fit"): THE FIT: from the map's first n triples to the 57 numbers, the table the
;; run reads, the constants z_const reads and record 4 of the law's bank (THIRD.md B6; referee `Mirror::z_fit`,
;; `Work::fit`, `Work::table`, `Work::constants`).
;;   n: the triples. fnv: the FNV-1a 64 of the map's head and its first n rows, 128 + 256 n bytes.
;; Result: 0; -1 when refused, by the first code that holds: 1 a scene is live; 5 the bank holds under four records,
;; so y_fit has not run; 3 n is under 58 or over 1,536; 2 the map's hash is not fnv; 9 the
;; head's bytes 8 to 87 are not those y_fit read; 4 a factor has a pivot that is
;; not over 0, or no place of the grid has an error that is a number.
;; Reads n5, ZMAP5, JHEAD5, record 3 of LBANK5. Writes ZWORK5; when a place wins, SK, LK and FK, ZTAB5, ZCON5, records
;; 4 and 5 and the count of LBANK5, fitted and n.
;; Must not break: a refused call writes its refusal and works that no reading reads. The rate goes into the work's
;; own head, HD, for ZTAB5 keeps the last fit that stood. Record 4 is record 3's 320 bytes with its own id and
;; columns.
(func $z_fit (export "z_fit") (param $n i32) (param $fnv i64) (result i32)
  (local $w i32) (local $rec i32) (local $hd i32) (local $m i32) (local $two f64)
  (if (i32.load offset=640 (global.get $HEAD0)) (then (return (call $z_refuse (i32.const 1)))))  ;; n5
  (if (i32.lt_s (i32.load offset=0 (global.get $LBANK5)) (i32.const 4))  ;; count
    (then (return (call $z_refuse (i32.const 5)))))
  (if (i32.or (i32.lt_s (local.get $n) (i32.const 58)) (i32.gt_s (local.get $n) (i32.const 1536)))
    (then (return (call $z_refuse (i32.const 3)))))
  (if (i64.ne
        (call $m_fnv (global.get $ZMAP5) (i32.add (i32.const 128) (i32.shl (local.get $n) (i32.const 8))))
        (local.get $fnv))
    (then (return (call $z_refuse (i32.const 2)))))
  (if (i64.ne (call $m_fnv (i32.add (global.get $ZMAP5) (i32.const 8)) (i32.const 80))
        (call $m_fnv (i32.add (global.get $JHEAD5) (i32.const 8)) (i32.const 80)))
    (then (return (call $z_refuse (i32.const 9)))))
  (local.set $w (global.get $ZWORK5))
  ;; the constants that no place changes
  (call $m_zero (i32.add (local.get $w) (i32.const 0xDBFB0)) (i32.const 1024))  ;; CN
  (f64.store offset=0xDBFB0 (local.get $w) (f64.convert_i32_s (local.get $n)))  ;; CN 0
  (f64.store offset=0xDBFE0 (local.get $w)  ;; CN 6, source
    (f64.convert_i32_s (i32.load offset=4 (global.get $ZMAP5))))
  (f64.store offset=0xDBFE8 (local.get $w) (f64.load offset=8 (global.get $ZMAP5)))  ;; CN 7, q
  (call $m_copy (i32.add (local.get $w) (i32.const 0xDC0B8)) (i32.add (global.get $ZMAP5) (i32.const 16))
    (i32.const 24))  ;; CN 33 to 35
  ;; the head the rows are read by, laid as ZTAB5's: b, q, the molecule's shape and its seat
  (local.set $hd (i32.add (local.get $w) (i32.const 0xDB4D0)))
  (local.set $two (f64.mul (f64.const 2.0) (f64.load offset=40 (global.get $ZMAP5))))  ;; oh
  (f64.store offset=16 (local.get $hd) (f64.const 1.4))  ;; b
  (f64.store offset=24 (local.get $hd) (f64.load offset=8 (global.get $ZMAP5)))  ;; q
  (f64.store offset=32 (local.get $hd)  ;; kx
    (f64.div (f64.const 1.0) (f64.mul (local.get $two) (f64.load offset=48 (global.get $ZMAP5)))))
  (f64.store offset=40 (local.get $hd)  ;; kz
    (f64.div (f64.const 1.0) (f64.mul (local.get $two) (f64.load offset=56 (global.get $ZMAP5)))))
  (f64.store offset=48 (local.get $hd) (f64.div (f64.const 1.0) (f64.load offset=40 (global.get $ZMAP5))))  ;; ka
  (f64.store offset=56 (local.get $hd)  ;; w
    (call $j_weight (f64.load offset=64 (global.get $ZMAP5)) (f64.load offset=40 (global.get $ZMAP5))
      (f64.load offset=56 (global.get $ZMAP5))))
  (if (i32.eqz (call $zf_grid (local.get $n))) (then (return (call $z_refuse (i32.const 4)))))
  ;; digest 6, the winner's factor; digest 7, its answer and its errors
  (i64.store offset=0xDC1E0 (local.get $w)
    (call $zf_lower (call $m_fnv (local.get $w) (i32.const 0)) (i32.add (local.get $w) (i32.const 0xC4980))))
  (i64.store offset=0xDC1E8 (local.get $w)
    (call $yf_words
      (call $yf_words (call $m_fnv (i32.add (local.get $w) (i32.const 0xCB2A0)) (i32.const 456))
        (i32.add (local.get $w) (i32.const 0xCB470)) (local.get $n))
      (i32.add (local.get $w) (i32.const 0xCE470)) (local.get $n)))
  (f64.store offset=8 (local.get $hd) (f64.load offset=0xDBFB8 (local.get $w)))  ;; a, the winner's
  (local.set $m (call $zf_second (local.get $n)))
  (if (i32.lt_s (local.get $m) (i32.const 0)) (then (return (call $z_refuse (i32.const 4)))))
  ;; the last fit that stood is this one: SK and LK, which stand as SB and LB do, and FK
  (call $m_copy (i32.add (local.get $w) (i32.const 0xD1470)) (i32.add (local.get $w) (i32.const 0xC47B0))
    (i32.const 27376))
  (call $m_copy (i32.add (local.get $w) (i32.const 0xD7F60)) (i32.add (local.get $w) (i32.const 0xCE470))
    (i32.shl (local.get $n) (i32.const 3)))
  ;; the constants, and the table
  (call $m_copy (global.get $ZCON5) (i32.add (local.get $w) (i32.const 0xDBFB0)) (i32.const 1024))
  (call $m_zero (global.get $ZTAB5) (i32.const 64))
  (i32.store offset=0 (global.get $ZTAB5) (local.get $n))
  (call $m_copy (i32.add (global.get $ZTAB5) (i32.const 8)) (i32.add (local.get $hd) (i32.const 8)) (i32.const 56))
  (call $zf_table (local.get $m))
  ;; record 4: record 3's bytes, then its own two words
  (local.set $rec (i32.add (global.get $LBANK5) (i32.const 1312)))
  (call $m_copy (local.get $rec) (i32.add (global.get $LBANK5) (i32.const 992)) (i32.const 320))
  (i32.store offset=0 (local.get $rec) (i32.const 4))  ;; id
  (i32.store offset=4 (local.get $rec) (i32.const 413))  ;; cols
  (call $j_record)
  (i32.store offset=8 (global.get $ZW5) (i32.const 1))  ;; fitted
  (i32.store offset=12 (global.get $ZW5) (local.get $n))  ;; n
  (i32.const 0))

;; the readings of the last fit. A reading out of its range or before a fit is 0.0 and code 6.

;; $z_const(k) -> f64 (export "z_const"): word k of the constants, k under 64; the header lists them (referee
;; `Mirror::z_const`). Reads ZCON5.
(func $z_const (export "z_const") (param $k i32) (result f64)
  (if (i32.eqz (call $z_in (local.get $k) (i32.const 64))) (then (return (f64.const 0.0))))
  (f64.load offset=0 (i32.add (global.get $ZCON5) (i32.shl (local.get $k) (i32.const 3)))))

;; $z_left(i) -> f64 (export "z_left"): the error of the last fit on its triple i left out of it, hartree, i under its
;; n (referee `Mirror::z_left`). Reads FK.
(func $z_left (export "z_left") (param $i i32) (result f64)
  (if (i32.eqz (call $z_in (local.get $i) (i32.load offset=12 (global.get $ZW5)))) (then (return (f64.const 0.0))))
  (f64.load offset=0xD7F60 (i32.add (global.get $ZWORK5) (i32.shl (local.get $i) (i32.const 3)))))

;; $z_doubt(i) -> f64 (export "z_doubt"): HOW FAR THE MAP'S ROW i STANDS FROM THE FIT'S TRIPLES: |inverse of L times
;; z|^2 under the last fit, z the row's scaled products (THIRD.md B6; referee `Mirror::z_doubt`, `Work::doubt`). It is
;; under 1 for a triple of the fit, and reads no energy.
;;   i: any of the region's 1,536 rows. Result: a number from 0.0 up; 0.0 when refused with code 6.
;; Reads ZMAP5, ZTAB5's head, SK, LK. Writes VS, PP and PR. The row stands in both lanes.
(func $z_doubt (export "z_doubt") (param $i i32) (result f64)
  (local $w i32) (local $j i32) (local $at i32)
  (if (i32.eqz (call $z_in (local.get $i) (i32.const 1536))) (then (return (f64.const 0.0))))
  (local.set $w (global.get $ZWORK5))
  (call $zf_gathered (global.get $ZTAB5)
    (i32.add (i32.add (global.get $ZMAP5) (i32.const 128)) (i32.shl (local.get $i) (i32.const 8))))
  (call $zf_columns (i32.add (local.get $w) (i32.const 0xDAF60)))  ;; VS
  ;; one pass: number j / 8, z = v s
  (loop $number
    (local.set $at (i32.add (local.get $w) (local.get $j)))
    (v128.store offset=0xDB130 (i32.add (local.get $at) (local.get $j))  ;; PR
      (f64x2.splat
        (f64.mul (f64.load offset=0xDAF60 (local.get $at)) (f64.load offset=0xD1470 (local.get $at)))))  ;; VS, SK
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $number (i32.lt_u (local.get $j) (i32.const 456))))
  (f64x2.extract_lane 0 (call $zf_down (i32.add (local.get $w) (i32.const 0xD1640)))))  ;; LK
