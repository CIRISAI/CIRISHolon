;; =====================================================================================================
;; 9s_summed4.wat -- tier S4m, the level in the summed pull of all neighbours.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A water's neighbours all pull its two arms and its angle at once, and three waters pull in a way that no two of
;;   them do. S4r lets the water answer one neighbour, or two with their own pull, on ten states. This fragment adds
;;   every neighbour's pull and every triple's own pull of one molecule, lets the water answer the sum on twenty
;;   states, and takes off what S4r's words hold of it. What is left is what the pairs' and the triples' words miss.
;;
;; WHY IT EXISTS.
;;   On law 7's liquid at 300 K the words miss -0.071 kJ/mol a molecule and on its ice at 240 K -0.201
;;   (water_runs/arms/REPORT.md; briefs/SUMMED.md, brief 33). Tests M0 to M6, gate4m.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms join to make a molecule."
;;   Straight line step 7 (a thing is a pattern that closes). Nothing here is drawn.
;;
;; LEAN. CIRISHolon/Fast.lean: the slow motion on the fast motions' lowest level is a floor of the whole. $a_a20
;;       reads that level.
;;
;; SPEC.    engine/kernel/briefs/SUMMED.md, B2 to B6.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/sum4.rs, whose first lines number the parts that the comments
;;          name. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $MNUM4   133,528 bytes: the record, bohr and hartree. i32 what stands @0, bit 0 the head and bit 1 the own
;;            pull's numbers; the rest's move, arm 1, arm 2, the angle, @8; the twenty levels @32; X of the three
;;            coordinates between the twenty states, twenty rows of twenty each, @192, and X^2 @9792; the own pull's
;;            numbers @19392, four even targets of 2,969 and two odd ones of 1,195; the digest @133520, FNV-1a 64 of
;;            the bytes before it. 9m_summed4.wat is its data.
;;   $MWRK4   0xA000 bytes, the work, laid below.
;;   Written but owned by others: what r_pull writes (9r_pulls4.wat).
;;   Read but owned by others: the room $SROWS5 and the gatherings GA of $SWORK5 (9e_form5.wat); the pulls PU of
;;   $RWRK4 and the record $RNUM4 (9r_pulls4.wat).
;;
;; THE WORK AREA, in bytes from $MWRK4.
;;
;;   at      name  f64    holds
;;   0x0000  ZE    2,969  the even columns of an own pull
;;   0x6000  ZO    1,195  the odd columns
;;   0x9000  HM    400    the twenty states under a pull, twenty rows
;;   0x9D00  SU    6      the sum S: three slopes and three curves
;;   0x9D40  OW    6      the last own pull
;;   0x9D80  PP    6      a pull that is answered
;;   0x9DC0  P1    6      the pull by the first neighbour
;;   0x9E00  P2    6      the pull by the second
;;   0x9E40  ST    3      acc @0; the count, i32, @8; the last A20 @16
;;
;; CALLS.     99_water5.wat: $m_zero, $m_copy, $m_fnv. 9f_fit5u.wat: $uf_lines. 9e_form5.wat: $sf_threes.
;;            9l_law7.wat: $s_refuse. 9r_pulls4.wat: $r_two, $r_lacks, $r_sums, $r_pair, $r_pulls, $r_told.
;; CALLED BY. The host.
;; EXPORTS (GLOSSARY).
;;   a_open       a molecule's sums begin
;;   a_pair       one neighbour's pull joins the sum; what the water answers it alone
;;   a_triple     a triple's own pull joins the sum; what the words hold of the triple
;;   a_level      what the water answers the sum on twenty states, less what the words hold, hartree
;;   a_answer     what a water gives back under three slopes and three curves on twenty states
;;   a_said       the sum, the last answer on twenty states, what the words hold, the count, the last own pull
;;   a_columns    where an own pull's columns stand, for the forming and a test
;;   a_number     word i of the record. a_hash   its digest formed again
;; CERTIFIED. S4M_RESULTS.md; pins4m.json; gate4m.mjs, plants4m.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The place of a parenthesis; a sum starts at +0.0 and takes its terms in rising order; no sum is split into
;;   lanes. A refused call writes nothing but its count and its code.
;;
;; CONSTANTS.
;;   10: the sweeps of $a_a20, which leave under 1e-15 hartree off the diagonal (gate4m.mjs, M1). 2,969 = 751 + 784 +
;;   1,434 and 1,195 = 635 + 560: an own pull's columns. 0x3FFFF0: the bits of S4r's kinds 4 to 21.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; the columns of an own pull (sum4.rs, part 2)

;; $a_sym(z, a, b, n) -> i32: n (n + 1) / 2 columns of one kind: for p rising a_p b_p, then for q past p
;; (a_p b_q) + (a_q b_p) (referee `columns`).
;;   z: where they go. a, b: n f64 each. Result: the place past the columns.
(func $a_sym (param $z i32) (param $a i32) (param $b i32) (param $n i32) (result i32)
  (local $p i32) (local $q i32) (local $ap f64) (local $bp f64)
  (local.set $n (i32.shl (local.get $n) (i32.const 3)))
  ;; one pass: word p / 8
  (loop $first
    (local.set $ap (f64.load offset=0 (i32.add (local.get $a) (local.get $p))))
    (local.set $bp (f64.load offset=0 (i32.add (local.get $b) (local.get $p))))
    (f64.store offset=0 (local.get $z) (f64.mul (local.get $ap) (local.get $bp)))
    (local.set $z (i32.add (local.get $z) (i32.const 8)))
    (local.set $q (i32.add (local.get $p) (i32.const 8)))
    (block $done
      ;; one pass: word q / 8 past p
      (loop $second
        (br_if $done (i32.ge_u (local.get $q) (local.get $n)))
        (f64.store offset=0 (local.get $z)
          (f64.add (f64.mul (local.get $ap) (f64.load offset=0 (i32.add (local.get $b) (local.get $q))))
            (f64.mul (f64.load offset=0 (i32.add (local.get $a) (local.get $q))) (local.get $bp))))
        (local.set $z (i32.add (local.get $z) (i32.const 8)))
        (local.set $q (i32.add (local.get $q) (i32.const 8)))
        (br $second)))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (br_if $first (i32.lt_u (local.get $p) (local.get $n))))
  (local.get $z))

;; $a_two(z, a, n, e, m, b, f) -> i32: n m columns: for p under n and then q under m, (a_p e_q) + (b_p f_q) (referee
;; `columns`).
;;   z: where they go. a, b: n f64 each. e, f: m f64 each. Result: the place past the columns.
(func $a_two (param $z i32) (param $a i32) (param $n i32) (param $e i32) (param $m i32) (param $b i32) (param $f i32)
  (result i32)
  (local $p i32) (local $q i32) (local $ap f64) (local $bp f64)
  (local.set $n (i32.shl (local.get $n) (i32.const 3)))
  (local.set $m (i32.shl (local.get $m) (i32.const 3)))
  ;; one pass: word p / 8
  (loop $first
    (local.set $ap (f64.load offset=0 (i32.add (local.get $a) (local.get $p))))
    (local.set $bp (f64.load offset=0 (i32.add (local.get $b) (local.get $p))))
    (local.set $q (i32.const 0))
    ;; one pass: word q / 8
    (loop $second
      (f64.store offset=0 (local.get $z)
        (f64.add (f64.mul (local.get $ap) (f64.load offset=0 (i32.add (local.get $e) (local.get $q))))
          (f64.mul (local.get $bp) (f64.load offset=0 (i32.add (local.get $f) (local.get $q))))))
      (local.set $z (i32.add (local.get $z) (i32.const 8)))
      (local.set $q (i32.add (local.get $q) (i32.const 8)))
      (br_if $second (i32.lt_u (local.get $q) (local.get $m))))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (br_if $first (i32.lt_u (local.get $p) (local.get $n))))
  (local.get $z))

;; $a_cols(): THE 2,969 EVEN AND THE 1,195 ODD COLUMNS of the own pull of water 0 of the triple that $sf_threes has
;; laid, at ZE and ZO (SUMMED.md B3; referee `columns`). a is what 0 gathers of 1, b what 0 gathers of 2, c what 1
;; gathers of 0, d what 2 gathers of 0, e what 1 gathers of 2, f what 2 gathers of 1; the kinds of a gathering stand
;; at 0, 224, 384 and 504 bytes, 28, 20, 15 and 5 words. No result. Reads GA. Writes ZE, ZO.
(func $a_cols
  (local $a i32) (local $b i32) (local $c i32) (local $d i32) (local $e i32) (local $f i32) (local $z i32)
  (local.set $a (i32.add (global.get $SWORK5) (i32.const 0x566000)))  ;; GA
  (local.set $c (i32.add (local.get $a) (i32.const 544)))
  (local.set $b (i32.add (local.get $a) (i32.const 1088)))
  (local.set $d (i32.add (local.get $a) (i32.const 1632)))
  (local.set $e (i32.add (local.get $a) (i32.const 2176)))
  (local.set $f (i32.add (local.get $a) (i32.const 2720)))
  (local.set $z (global.get $MWRK4))  ;; ZE
  (local.set $z (call $a_sym (local.get $z) (local.get $a) (local.get $b) (i32.const 28)))
  (local.set $z
    (call $a_sym (local.get $z) (i32.add (local.get $a) (i32.const 224)) (i32.add (local.get $b) (i32.const 224))
      (i32.const 20)))
  (local.set $z
    (call $a_sym (local.get $z) (i32.add (local.get $a) (i32.const 384)) (i32.add (local.get $b) (i32.const 384))
      (i32.const 15)))
  (local.set $z
    (call $a_sym (local.get $z) (i32.add (local.get $a) (i32.const 504)) (i32.add (local.get $b) (i32.const 504))
      (i32.const 5)))
  (local.set $z
    (call $a_two (local.get $z) (local.get $a) (i32.const 28) (local.get $e) (i32.const 28) (local.get $b)
      (local.get $f)))
  (local.set $z
    (call $a_two (local.get $z) (local.get $c) (i32.const 28) (local.get $e) (i32.const 28) (local.get $d)
      (local.get $f)))
  (local.set $z
    (call $a_two (local.get $z) (i32.add (local.get $c) (i32.const 224)) (i32.const 20)
      (i32.add (local.get $e) (i32.const 224)) (i32.const 20) (i32.add (local.get $d) (i32.const 224))
      (i32.add (local.get $f) (i32.const 224))))
  (local.set $z
    (call $a_two (local.get $z) (i32.add (local.get $c) (i32.const 384)) (i32.const 15)
      (i32.add (local.get $e) (i32.const 384)) (i32.const 15) (i32.add (local.get $d) (i32.const 384))
      (i32.add (local.get $f) (i32.const 384))))
  (drop
    (call $a_two (local.get $z) (i32.add (local.get $c) (i32.const 504)) (i32.const 5)
      (i32.add (local.get $e) (i32.const 504)) (i32.const 5) (i32.add (local.get $d) (i32.const 504))
      (i32.add (local.get $f) (i32.const 504))))
  (local.set $z (i32.add (global.get $MWRK4) (i32.const 0x6000)))  ;; ZO
  (local.set $z
    (call $a_two (local.get $z) (local.get $a) (i32.const 28) (i32.add (local.get $b) (i32.const 224)) (i32.const 20)
      (local.get $b) (i32.add (local.get $a) (i32.const 224))))
  (local.set $z
    (call $a_two (local.get $z) (i32.add (local.get $a) (i32.const 384)) (i32.const 15)
      (i32.add (local.get $b) (i32.const 504)) (i32.const 5) (i32.add (local.get $b) (i32.const 384))
      (i32.add (local.get $a) (i32.const 504))))
  (drop
    (call $a_two (local.get $z) (i32.add (local.get $a) (i32.const 224)) (i32.const 20) (local.get $e) (i32.const 28)
      (i32.add (local.get $b) (i32.const 224)) (local.get $f))))

;; ---------------------------------------------------------------------------------------------
;; the own pull (sum4.rs, part 3)

;; $a_dot(n, z, many) -> f64: the sum over j of n_j z_j, from +0.0 in rising order (referee `Sum::own`).
(func $a_dot (param $n i32) (param $z i32) (param $many i32) (result f64)
  (local $j i32) (local $s f64)
  (local.set $many (i32.shl (local.get $many) (i32.const 3)))
  ;; one pass: column j / 8
  (loop $column
    (local.set $s
      (f64.add (local.get $s)
        (f64.mul (f64.load offset=0 (i32.add (local.get $n) (local.get $j)))
          (f64.load offset=0 (i32.add (local.get $z) (local.get $j))))))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $column (i32.lt_u (local.get $j) (local.get $many))))
  (local.get $s))

;; $a_own(): THE OWN PULL of the columns at ZE and ZO, into OW: g = [y0 + y4, y0 - y4, y1], c = [y2 + y5, y2 - y5,
;; y3] (SUMMED.md B4; referee `Sum::own`). No result. Reads MNUM4, ZE, ZO.
(func $a_own
  (local $n i32) (local $o i32) (local $y0 f64) (local $y1 f64) (local $y2 f64) (local $y3 f64) (local $y4 f64)
  (local $y5 f64)
  (local.set $n (i32.add (global.get $MNUM4) (i32.const 19392)))
  (local.set $y0 (call $a_dot (local.get $n) (global.get $MWRK4) (i32.const 2969)))
  (local.set $y1 (call $a_dot (i32.add (local.get $n) (i32.const 23752)) (global.get $MWRK4) (i32.const 2969)))
  (local.set $y2 (call $a_dot (i32.add (local.get $n) (i32.const 47504)) (global.get $MWRK4) (i32.const 2969)))
  (local.set $y3 (call $a_dot (i32.add (local.get $n) (i32.const 71256)) (global.get $MWRK4) (i32.const 2969)))
  (local.set $o (i32.add (global.get $MWRK4) (i32.const 0x6000)))  ;; ZO
  (local.set $y4 (call $a_dot (i32.add (local.get $n) (i32.const 95008)) (local.get $o) (i32.const 1195)))
  (local.set $y5 (call $a_dot (i32.add (local.get $n) (i32.const 104568)) (local.get $o) (i32.const 1195)))
  (local.set $o (i32.add (global.get $MWRK4) (i32.const 0x9D40)))  ;; OW
  (f64.store offset=0 (local.get $o) (f64.add (local.get $y0) (local.get $y4)))
  (f64.store offset=8 (local.get $o) (f64.sub (local.get $y0) (local.get $y4)))
  (f64.store offset=16 (local.get $o) (local.get $y1))
  (f64.store offset=24 (local.get $o) (f64.add (local.get $y2) (local.get $y5)))
  (f64.store offset=32 (local.get $o) (f64.sub (local.get $y2) (local.get $y5)))
  (f64.store offset=40 (local.get $o) (local.get $y3)))

;; ---------------------------------------------------------------------------------------------
;; the answer on twenty states (sum4.rs, part 4)

;; $a_a20(v) -> f64: WHAT A WATER GIVES BACK ON TWENTY STATES under the three slopes and three curves at v, hartree
;; (SUMMED.md B5; referee `Sum::answer`, `lowest`): the matrix of the pull, ten sweeps of turns that each take one
;; pair of states' joint to 0.0, the least of the diagonal, less the lone water's lowest level, and the constant of
;; the moved rest. Reads MNUM4. Writes HM.
(func $a_a20 (param $v i32) (result f64)
  (local $h i32) (local $m i32) (local $n i32) (local $k i32) (local $i i32) (local $x f64) (local $g f64)
  (local $sweep i32) (local $p i32) (local $q i32) (local $r i32) (local $hp i32) (local $hq i32) (local $hr i32)
  (local $th f64) (local $w f64) (local $t f64) (local $c f64) (local $s f64) (local $u f64) (local $y f64)
  (local $d f64) (local $low f64)
  (local.set $h (i32.add (global.get $MWRK4) (i32.const 0x9000)))  ;; HM
  ;; one pass: state m
  (loop $row
    (local.set $n (i32.const 0))
    ;; one pass: state n to m
    (loop $state
      (local.set $i (i32.shl (i32.add (i32.mul (local.get $m) (i32.const 20)) (local.get $n)) (i32.const 3)))
      (local.set $x
        (select (f64.load offset=32 (i32.add (global.get $MNUM4) (i32.shl (local.get $m) (i32.const 3))))
          (f64.const 0.0)
          (i32.eq (local.get $m) (local.get $n))))
      (local.set $k (i32.const 0))
      ;; one pass: coordinate k / 8
      (loop $coordinate
        (local.set $g
          (f64.add (f64.load offset=0 (i32.add (local.get $v) (local.get $k)))
            (f64.mul (f64.load offset=24 (i32.add (local.get $v) (local.get $k)))
              (f64.load offset=8 (i32.add (global.get $MNUM4) (local.get $k))))))
        (local.set $x
          (f64.add (local.get $x)
            (f64.add
              (f64.mul (local.get $g)
                (f64.load offset=192
                  (i32.add (i32.add (global.get $MNUM4) (i32.mul (local.get $k) (i32.const 400))) (local.get $i))))
              (f64.mul (f64.mul (f64.const 0.5) (f64.load offset=24 (i32.add (local.get $v) (local.get $k))))
                (f64.load offset=9792
                  (i32.add (i32.add (global.get $MNUM4) (i32.mul (local.get $k) (i32.const 400))) (local.get $i)))))))
        (local.set $k (i32.add (local.get $k) (i32.const 8)))
        (br_if $coordinate (i32.lt_u (local.get $k) (i32.const 24))))
      (f64.store offset=0 (i32.add (local.get $h) (local.get $i)) (local.get $x))
      (f64.store offset=0
        (i32.add (local.get $h)
          (i32.shl (i32.add (i32.mul (local.get $n) (i32.const 20)) (local.get $m)) (i32.const 3)))
        (local.get $x))
      (local.set $n (i32.add (local.get $n) (i32.const 1)))
      (br_if $state (i32.le_u (local.get $n) (local.get $m))))
    (local.set $m (i32.add (local.get $m) (i32.const 1)))
    (br_if $row (i32.lt_u (local.get $m) (i32.const 20))))
  ;; one pass: a sweep
  (loop $sweeps
    (local.set $p (i32.const 0))
    ;; one pass: state p, its row at hp
    (loop $first
      (local.set $hp (i32.add (local.get $h) (i32.mul (local.get $p) (i32.const 160))))
      (local.set $q (i32.add (local.get $p) (i32.const 1)))
      ;; one pass: state q past p, its row at hq
      (loop $second
        (local.set $hq (i32.add (local.get $h) (i32.mul (local.get $q) (i32.const 160))))
        (local.set $x (f64.load offset=0 (i32.add (local.get $hp) (i32.shl (local.get $q) (i32.const 3)))))
        (if (f64.ne (local.get $x) (f64.const 0.0))
          (then
            (local.set $th
              (f64.div
                (f64.sub (f64.load offset=0 (i32.add (local.get $hq) (i32.shl (local.get $q) (i32.const 3))))
                  (f64.load offset=0 (i32.add (local.get $hp) (i32.shl (local.get $p) (i32.const 3)))))
                (f64.mul (f64.const 2.0) (local.get $x))))
            (local.set $w (f64.sqrt (f64.add (f64.mul (local.get $th) (local.get $th)) (f64.const 1.0))))
            (if (f64.ge (local.get $th) (f64.const 0.0))
              (then (local.set $t (f64.div (f64.const 1.0) (f64.add (local.get $th) (local.get $w)))))
              (else (local.set $t (f64.div (f64.const -1.0) (f64.sub (local.get $w) (local.get $th))))))
            (local.set $c
              (f64.div (f64.const 1.0)
                (f64.sqrt (f64.add (f64.mul (local.get $t) (local.get $t)) (f64.const 1.0)))))
            (local.set $s (f64.mul (local.get $t) (local.get $c)))
            (local.set $r (i32.const 0))
            ;; one pass: state r but p and q, its row at hr
            (loop $other
              (if (i32.and (i32.ne (local.get $r) (local.get $p)) (i32.ne (local.get $r) (local.get $q)))
                (then
                  (local.set $hr (i32.add (local.get $h) (i32.mul (local.get $r) (i32.const 160))))
                  (local.set $u (f64.load offset=0 (i32.add (local.get $hr) (i32.shl (local.get $p) (i32.const 3)))))
                  (local.set $d (f64.load offset=0 (i32.add (local.get $hr) (i32.shl (local.get $q) (i32.const 3)))))
                  (local.set $y
                    (f64.sub (f64.mul (local.get $c) (local.get $u)) (f64.mul (local.get $s) (local.get $d))))
                  (f64.store offset=0 (i32.add (local.get $hr) (i32.shl (local.get $p) (i32.const 3))) (local.get $y))
                  (f64.store offset=0 (i32.add (local.get $hp) (i32.shl (local.get $r) (i32.const 3))) (local.get $y))
                  (local.set $y
                    (f64.add (f64.mul (local.get $s) (local.get $u)) (f64.mul (local.get $c) (local.get $d))))
                  (f64.store offset=0 (i32.add (local.get $hr) (i32.shl (local.get $q) (i32.const 3))) (local.get $y))
                  (f64.store offset=0 (i32.add (local.get $hq) (i32.shl (local.get $r) (i32.const 3)))
                    (local.get $y))))
              (local.set $r (i32.add (local.get $r) (i32.const 1)))
              (br_if $other (i32.lt_u (local.get $r) (i32.const 20))))
            (local.set $y (f64.mul (local.get $t) (local.get $x)))
            (f64.store offset=0 (i32.add (local.get $hp) (i32.shl (local.get $p) (i32.const 3)))
              (f64.sub (f64.load offset=0 (i32.add (local.get $hp) (i32.shl (local.get $p) (i32.const 3))))
                (local.get $y)))
            (f64.store offset=0 (i32.add (local.get $hq) (i32.shl (local.get $q) (i32.const 3)))
              (f64.add (f64.load offset=0 (i32.add (local.get $hq) (i32.shl (local.get $q) (i32.const 3))))
                (local.get $y)))
            (f64.store offset=0 (i32.add (local.get $hp) (i32.shl (local.get $q) (i32.const 3))) (f64.const 0.0))
            (f64.store offset=0 (i32.add (local.get $hq) (i32.shl (local.get $p) (i32.const 3))) (f64.const 0.0))))
        (local.set $q (i32.add (local.get $q) (i32.const 1)))
        (br_if $second (i32.lt_u (local.get $q) (i32.const 20))))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br_if $first (i32.lt_u (local.get $p) (i32.const 19))))
    (local.set $sweep (i32.add (local.get $sweep) (i32.const 1)))
    (br_if $sweeps (i32.lt_u (local.get $sweep) (i32.const 10))))
  (local.set $low (f64.load offset=0 (local.get $h)))
  (local.set $m (i32.const 1))
  ;; one pass: state m from 1, its own place at 168 m
  (loop $least
    (local.set $x (f64.load offset=0 (i32.add (local.get $h) (i32.mul (local.get $m) (i32.const 168)))))
    (if (f64.lt (local.get $x) (local.get $low))
      (then (local.set $low (local.get $x))))
    (local.set $m (i32.add (local.get $m) (i32.const 1)))
    (br_if $least (i32.lt_u (local.get $m) (i32.const 20))))
  (local.set $s (f64.const 0.0))
  (local.set $k (i32.const 0))
  ;; one pass: coordinate k / 8
  (loop $rest
    (local.set $d (f64.load offset=8 (i32.add (global.get $MNUM4) (local.get $k))))
    (local.set $s
      (f64.add (local.get $s)
        (f64.add (f64.mul (f64.load offset=0 (i32.add (local.get $v) (local.get $k))) (local.get $d))
          (f64.mul (f64.mul (f64.const 0.5) (f64.load offset=24 (i32.add (local.get $v) (local.get $k))))
            (f64.mul (local.get $d) (local.get $d))))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $rest (i32.lt_u (local.get $k) (i32.const 24))))
  (f64.add (f64.sub (local.get $low) (f64.load offset=32 (global.get $MNUM4))) (local.get $s)))

;; ---------------------------------------------------------------------------------------------
;; a molecule among its neighbours (sum4.rs, parts 5 and 6)

;; $a_add(p): the six words at p join the sum SU, word by word. No result.
(func $a_add (param $p i32)
  (local $k i32) (local $s i32)
  (local.set $s (i32.add (global.get $MWRK4) (i32.const 0x9D00)))  ;; SU
  ;; one pass: word k / 8
  (loop $word
    (f64.store offset=0 (i32.add (local.get $s) (local.get $k))
      (f64.add (f64.load offset=0 (i32.add (local.get $s) (local.get $k)))
        (f64.load offset=0 (i32.add (local.get $p) (local.get $k)))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $word (i32.lt_u (local.get $k) (i32.const 48)))))

;; $a_count(a): a joins acc, and the count grows by one. No result. Writes ST.
(func $a_count (param $a f64)
  (local $t i32)
  (local.set $t (i32.add (global.get $MWRK4) (i32.const 0x9E40)))  ;; ST
  (f64.store offset=0 (local.get $t) (f64.add (f64.load offset=0 (local.get $t)) (local.get $a)))
  (i32.store offset=8 (local.get $t) (i32.add (i32.load offset=8 (local.get $t)) (i32.const 1))))

;; $a_row(i, two) -> i32: the byte address of row i of the room where it is a pair's (two 1) or a triple's (two 0);
;; 0 for a row past the room or of the other kind.
(func $a_row (param $i i32) (param $two i32) (result i32)
  (local $row i32)
  (if (i32.ge_u (local.get $i) (i32.const 2048))
    (then (return (i32.const 0))))
  (local.set $row (i32.add (global.get $SROWS5) (i32.shl (local.get $i) (i32.const 8))))
  (select (local.get $row) (i32.const 0) (i32.eq (call $r_two (local.get $row)) (local.get $two))))

;; $a_open() -> i32 (export "a_open"): A MOLECULE'S SUMS BEGIN: the sum, acc and the count go to 0 (referee
;; `Sum::a_open`). Result: 0. Writes SU, ST.
(func $a_open (export "a_open") (result i32)
  (call $m_zero (i32.add (global.get $MWRK4) (i32.const 0x9D00)) (i32.const 48))  ;; SU
  (call $m_zero (i32.add (global.get $MWRK4) (i32.const 0x9E40)) (i32.const 16))  ;; ST
  (i32.const 0))

;; $a_pair(i) -> f64 (export "a_pair"): ONE NEIGHBOUR'S PULL JOINS THE SUM (SUMMED.md B6; referee `Sum::a_pair`): row
;; i of the room is a pair, and its water 0 is the molecule. Result: what the water answers that pull alone on ten
;; states, hartree, which joins acc; 0.0 with code 6 for a row past the room or a triple's, 5 where the head or
;; S4r's forms do not stand. Writes what r_pull does, SU, ST.
(func $a_pair (export "a_pair") (param $i i32) (result f64)
  (local $row i32) (local $p i32) (local $a f64)
  (local.set $row (call $a_row (local.get $i) (i32.const 1)))
  (if (i32.eqz (local.get $row))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (f64.const 0.0))))
  (if (i32.or (i32.eqz (i32.and (i32.load offset=0 (global.get $MNUM4)) (i32.const 1)))
        (call $r_lacks (i32.const 0x3FFFF0)))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (f64.const 0.0))))
  (call $r_sums)
  (call $uf_lines (global.get $RNUM4))
  (call $r_pair (local.get $row))
  (local.set $p (i32.add (global.get $MWRK4) (i32.const 0x9DC0)))  ;; P1
  (call $m_copy (local.get $p) (i32.add (global.get $RWRK4) (i32.const 0x3400)) (i32.const 48))  ;; PU
  (local.set $a (call $r_told (local.get $p)))
  (call $a_add (local.get $p))
  (call $a_count (local.get $a))
  (local.get $a))

;; $a_triple(i, far) -> f64 (export "a_triple"): A TRIPLE'S OWN PULL JOINS THE SUM (SUMMED.md B6; referee
;; `Sum::a_triple`): row i of the room is a triple, and its water 0 is the molecule. With p1 and p2 the pulls by its
;; waters 1 and 2 and o the own pull, q = (p1 + p2) + o. With far other than 0 water 2 is no neighbour of water 0 and
;; its pull is left out: q = p1 + o.
;; Result: (A(q) - A(p1)) - A(p2) on ten states, hartree, or A(q) - A(p1) with far, which joins acc; 0.0 with code 6
;; for a row past the room or a pair's, 5 where the record or S4r's forms do not stand.
;; Writes what r_pull does, ZE, ZO, OW, PP, P1, P2, SU, ST.
(func $a_triple (export "a_triple") (param $i i32) (param $far i32) (result f64)
  (local $row i32) (local $w i32) (local $k i32) (local $t f64)
  (local.set $row (call $a_row (local.get $i) (i32.const 0)))
  (if (i32.eqz (local.get $row))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (f64.const 0.0))))
  (if (i32.or (i32.ne (i32.and (i32.load offset=0 (global.get $MNUM4)) (i32.const 3)) (i32.const 3))
        (call $r_lacks (i32.const 0x3FFFF0)))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (f64.const 0.0))))
  (call $r_sums)
  (call $uf_lines (global.get $RNUM4))
  (call $sf_threes (local.get $row))
  (call $r_pulls (i32.const 3))
  (local.set $w (global.get $MWRK4))
  (call $m_copy (i32.add (local.get $w) (i32.const 0x9DC0)) (i32.add (global.get $RWRK4) (i32.const 0x3400))
    (i32.const 48))  ;; P1 of PU's gathering 0
  (call $m_copy (i32.add (local.get $w) (i32.const 0x9E00)) (i32.add (global.get $RWRK4) (i32.const 0x3460))
    (i32.const 48))  ;; P2 of PU's gathering 2
  (call $a_cols)
  (call $a_own)
  ;; one pass: word k / 8 of q
  (loop $word
    (local.set $t (f64.load offset=0x9DC0 (i32.add (local.get $w) (local.get $k))))  ;; P1
    (if (i32.eqz (local.get $far))
      (then
        (local.set $t
          (f64.add (local.get $t) (f64.load offset=0x9E00 (i32.add (local.get $w) (local.get $k)))))))  ;; P2
    (f64.store offset=0x9D80 (i32.add (local.get $w) (local.get $k))  ;; PP
      (f64.add (local.get $t) (f64.load offset=0x9D40 (i32.add (local.get $w) (local.get $k)))))  ;; OW
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $word (i32.lt_u (local.get $k) (i32.const 48))))
  (local.set $t (call $r_told (i32.add (local.get $w) (i32.const 0x9D80))))
  (local.set $t (f64.sub (local.get $t) (call $r_told (i32.add (local.get $w) (i32.const 0x9DC0)))))
  (if (i32.eqz (local.get $far))
    (then (local.set $t (f64.sub (local.get $t) (call $r_told (i32.add (local.get $w) (i32.const 0x9E00)))))))
  (call $a_add (i32.add (local.get $w) (i32.const 0x9D40)))  ;; OW
  (call $a_count (local.get $t))
  (local.get $t))

;; $a_level() -> f64 (export "a_level"): WHAT THE WORDS MISS OF THE MOLECULE (SUMMED.md B6; referee `Sum::a_level`):
;; A20 of the sum less acc, hartree. 0.0 with code 5 where the head does not stand. Writes HM, ST.
(func $a_level (export "a_level") (result f64)
  (local $t i32) (local $a f64)
  (if (i32.eqz (i32.and (i32.load offset=0 (global.get $MNUM4)) (i32.const 1)))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (f64.const 0.0))))
  (local.set $t (i32.add (global.get $MWRK4) (i32.const 0x9E40)))  ;; ST
  (local.set $a (call $a_a20 (i32.add (global.get $MWRK4) (i32.const 0x9D00))))  ;; SU
  (f64.store offset=16 (local.get $t) (local.get $a))
  (f64.sub (local.get $a) (f64.load offset=0 (local.get $t))))

;; $a_answer(g0, g1, g2, c0, c1, c2) -> f64 (export "a_answer"): WHAT A WATER GIVES BACK ON TWENTY STATES under three
;; slopes and three curves, hartree (SUMMED.md B5; referee `Sum::a_answer`). 0.0 with code 5 where the head does not
;; stand. Writes PP, HM, ST.
(func $a_answer (export "a_answer") (param $g0 f64) (param $g1 f64) (param $g2 f64) (param $c0 f64) (param $c1 f64)
  (param $c2 f64) (result f64)
  (local $p i32) (local $a f64)
  (if (i32.eqz (i32.and (i32.load offset=0 (global.get $MNUM4)) (i32.const 1)))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (f64.const 0.0))))
  (local.set $p (i32.add (global.get $MWRK4) (i32.const 0x9D80)))  ;; PP
  (f64.store offset=0 (local.get $p) (local.get $g0))
  (f64.store offset=8 (local.get $p) (local.get $g1))
  (f64.store offset=16 (local.get $p) (local.get $g2))
  (f64.store offset=24 (local.get $p) (local.get $c0))
  (f64.store offset=32 (local.get $p) (local.get $c1))
  (f64.store offset=40 (local.get $p) (local.get $c2))
  (local.set $a (call $a_a20 (local.get $p)))
  (f64.store offset=0x9E50 (global.get $MWRK4) (local.get $a))  ;; ST's last A20
  (local.get $a))

;; $a_said(k) -> f64 (export "a_said"): 0 to 5 the sum, 6 the last A20, 7 acc, 8 the count, 9 to 14 the last own
;; pull; past 14, 0.0 and code 6 (referee `Sum::a_said`). Reads SU, ST, OW.
(func $a_said (export "a_said") (param $k i32) (result f64)
  (if (i32.lt_u (local.get $k) (i32.const 6))
    (then
      (return
        (f64.load offset=0x9D00 (i32.add (global.get $MWRK4) (i32.shl (local.get $k) (i32.const 3)))))))  ;; SU
  (if (i32.eq (local.get $k) (i32.const 6))
    (then (return (f64.load offset=0x9E50 (global.get $MWRK4)))))
  (if (i32.eq (local.get $k) (i32.const 7))
    (then (return (f64.load offset=0x9E40 (global.get $MWRK4)))))
  (if (i32.eq (local.get $k) (i32.const 8))
    (then (return (f64.convert_i32_s (i32.load offset=0x9E48 (global.get $MWRK4))))))
  (if (i32.lt_u (local.get $k) (i32.const 15))
    (then
      (return
        (f64.load offset=0x9D40
          (i32.add (global.get $MWRK4) (i32.shl (i32.sub (local.get $k) (i32.const 9)) (i32.const 3)))))))  ;; OW
  (drop (call $s_refuse (i32.const 6)))
  (f64.const 0.0))

;; $a_columns(i) -> i32 (export "a_columns"): THE COLUMNS OF AN OWN PULL, for the forming and a test (referee
;; `Sum::a_columns`): water 0 of the triple in row i of the room.
;; Result: the byte address of the 2,969 even columns, the 1,195 odd ones 0x6000 bytes on; 0 with code 6 for a row
;; past the room or a pair's, 5 where S4r's head does not stand. Writes what $sf_threes does, ZE, ZO.
(func $a_columns (export "a_columns") (param $i i32) (result i32)
  (local $row i32)
  (local.set $row (call $a_row (local.get $i) (i32.const 0)))
  (if (i32.eqz (local.get $row))
    (then (return (i32.add (call $s_refuse (i32.const 6)) (i32.const 1)))))
  (if (call $r_lacks (i32.const 0))
    (then (return (i32.add (call $s_refuse (i32.const 5)) (i32.const 1)))))
  (call $uf_lines (global.get $RNUM4))
  (call $sf_threes (local.get $row))
  (call $a_cols)
  (global.get $MWRK4))

;; $a_number(i) -> f64 (export "a_number"): word i of the record before its digest, i under 16,690; past it 0.0 and
;; code 6 (referee `Sum::a_number`). Reads MNUM4.
(func $a_number (export "a_number") (param $i i32) (result f64)
  (if (i32.ge_u (local.get $i) (i32.const 16690))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (f64.const 0.0))))
  (f64.load offset=0 (i32.add (global.get $MNUM4) (i32.shl (local.get $i) (i32.const 3)))))

;; $a_hash() -> i64 (export "a_hash"): THE SEAL FORMED AGAIN: the FNV-1a 64 of the 133,520 bytes before the digest
;; (referee `Sum::a_hash`). Reads MNUM4.
(func $a_hash (export "a_hash") (result i64)
  (call $m_fnv (global.get $MNUM4) (i32.const 133520)))
