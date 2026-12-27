;; =====================================================================================================
;; 9r_pulls4.wat -- tier S4r, what pulls a water's arms.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A water has two arms and an angle between them, and a neighbour pulls all three. This fragment reads the pull of
;;   one neighbour from the two places alone, by one list of numbers. The pulls of several neighbours add, and then
;;   the water answers all of them at once: its arms grow, its wave spreads, and its energy falls. What two or three
;;   waters give back so is the arms' word of the row. A third water pulls in a way that no two of them do, and that
;;   part has its own numbers.
;;
;; WHY IT EXISTS.
;;   The arms' words are the least known part of the fine law's rows (briefs/PULLS.md, brief 32). The kernel forms the
;;   pull itself and lets the water answer. Tests R0 to R7, gate4r.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms join to make a molecule."
;;   Straight line step 7 (a thing is a pattern that closes). Nothing here is drawn.
;;
;; LEAN. CIRISHolon/Fast.lean: the slow motion on the fast motions' lowest level is a floor of the whole. $r_low
;;       reads that level.
;;
;; SPEC.    engine/kernel/briefs/PULLS.md, B2 to B8.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/pull4.rs, whose first lines number the parts that the comments
;;          name. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $RNUM4   78,984 bytes: the record, bohr and hartree. i32 a bit a kind that is formed @0, the source @4; the head
;;            that the 68 words are gathered by, S5s's 128 bytes, @0; the lone water's ten levels @128; the moves of
;;            an arm and of the angle @208 and @216; the rest's move, arm 1, arm 2, the angle, @224; k @248 and s
;;            @256; the held water's charge and three bendings @264, the rigid one's @296; x of the three coordinates
;;            between the ten states, ten rows of ten each, @384, and x^2 @2784; the numbers of the kinds 4 to 22,
;;            one kind after another, @5184; the digest @78976, FNV-1a 64 of the bytes before it. 9n_pulls4.wat is
;;            its data.
;;   $RSUM4   33,440 bytes: the three parts' numbers in one: the four even targets of column j @32 j, j to 735; the
;;            two odd ones of column j @23552 + 16 j, j to 617.
;;   $RLEF4   9,728 bytes: 64 f64 a kind, 4 to 22, that s_left reads.
;;   $RWRK4   0x5000 bytes, the work, laid below.
;;   Written but owned by others: the lines and the meetings of S5u in $UWORK5 (9f_fit5u.wat); GA, PA and TM of the
;;   forming's work $SWORK5, its state in $SW5 and its head RC (9e_form5.wat).
;;   Read but owned by others: the room $SROWS5 (9e_form5.wat).
;;
;; THE WORK AREA, in bytes from $RWRK4.
;;
;;   at      name  f64    holds
;;   0x0000  ZE    736    the even columns of a pull, 0.0 past the last; two words past them take a lane's end
;;   0x1700  ZO    620    the odd columns, the same
;;   0x2C00  HM    100    the ten states under a pull, ten rows
;;   0x2F40  AF    100    the same less a shift, and its factor
;;   0x3280  QI    10     one over the pivots
;;   0x32E0  UL    10     the lowest state
;;   0x3340  WL    10     the matrix on it
;;   0x33A0  XL    10     a solve's answer
;;   0x3400  PU    6*6    the pulls, a slope and then a curve a coordinate: of 1 on 0, 0 on 1, 2 on 0, 0 on 2, 2 on 1
;;                        and 1 on 2, as GA has the gatherings
;;   0x3540  BU    6      two pulls' sum
;;   0x3580  SD    10     what r_said reads
;;   0x3600  TV    9      a line of three, the finer pull's three; f @48, u z @56 and u x @64
;;   0x3680  HD    16     a head with other charges and bendings
;;   0x3700  SH    24     the shells' squares and counts of r_share
;;   0x3800  ZT    752    a triple's columns
;;
;; CALLS.     99_water5.wat: $m_zero, $m_copy, $m_fnv. 9f_fit5u.wat: $uf_dot, $uf_less, $uf_join, $uf_lines, $uf_meet,
;;            $uf_bent. 9e_form5.wat: $sf_gather, $sf_threes, $sf_thirds, $sf_finer, $sf_times, $sf_near, $sf_shell.
;;            9l_law7.wat: $s_refuse.
;; CALLED BY. 9e_form5.wat: $r_many, $r_from, $r_line, $r_seal. The host.
;; EXPORTS (GLOSSARY).
;;   r_head       a forming of the pulls begins with the head that stands in the room
;;   r_answer     what a water gives back under three slopes and three curves, hartree
;;   r_held       a quantity's mean over the lone water's lowest state about the moved rest
;;   r_words      the arms' word of each row of the room
;;   r_own        the own word of a triple whose third has eighteen moves
;;   r_moved      the own word of a triple whose third has two
;;   r_share      k or s by one line through the room's rows
;;   r_pull       one water's answer in a row; r_said its slopes, curves, mean places and answer
;;   r_third      the own form's word of a row
;;   r_columns    where a pull's columns stand, for a test
;;   r_number     word i of the record. r_hash   its digest formed again
;; CERTIFIED. S4R_RESULTS.md; pins4r.json; gate4r.mjs, plants4r.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The place of a parenthesis; a sum starts at +0.0 and takes its terms in rising order; two lanes hold two whole
;;   sums or two products, never two parts of one sum. A refused call writes nothing but its count and its code; an
;;   answer that has no lowest level is 0.0, counts one with code 3, and the call goes on.
;;
;; CONSTANTS.
;;   0x1p-66 = 1.4e-20 hartree^2: where the square of what the matrix leaves of the lowest state ends a search; the
;;   level's own miss is that over the gap, 1e-18 hartree. 64: the most factors of a search. 30.0 kJ/mol: from which
;;   on a pair has no word. 14.0 bohr: from which on a pair's word is its charges' and bendings'. 0x7FFFF0, 0x3FFFF0:
;;   the bits of the kinds 4 to 22 and 4 to 21.
;;   734 = 28 + 382 + 194 + 112 + 15 + 3 and 617 = 20 + 520 + 75 + 2: a pull's columns; 731 and 615 without the far
;;   pull's; 28 and 20 the gathered words alone; 748 a triple's.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; the kinds and the record (pull4.rs, parts 4 and 11)

;; $r_many(kind) -> i32: the numbers of a kind from 4 on: 734 four times and 617 twice, 731 and 615, 28 and 20, and
;; 748 for 22.
(func $r_many (param $kind i32) (result i32)
  (local $odd i32)
  (local.set $kind (i32.sub (local.get $kind) (i32.const 4)))
  (if (i32.eq (local.get $kind) (i32.const 18)) (then (return (i32.const 748))))
  (local.set $odd (i32.ge_u (i32.rem_u (local.get $kind) (i32.const 6)) (i32.const 4)))
  (if (i32.lt_u (local.get $kind) (i32.const 6))
    (then (return (select (i32.const 617) (i32.const 734) (local.get $odd)))))
  (if (i32.lt_u (local.get $kind) (i32.const 12))
    (then (return (select (i32.const 615) (i32.const 731) (local.get $odd)))))
  (select (i32.const 20) (i32.const 28) (local.get $odd)))

;; $r_from(kind) -> i32: where the numbers of a kind stand in RNUM4: @5184 and past the kinds before it.
(func $r_from (param $kind i32) (result i32)
  (local $k i32) (local $at i32)
  (local.set $at (i32.add (global.get $RNUM4) (i32.const 5184)))
  (local.set $k (i32.const 4))
  ;; one pass: a kind before it; kind 4 has none
  (block $done
    (loop $before
      (br_if $done (i32.ge_u (local.get $k) (local.get $kind)))
      (local.set $at (i32.add (local.get $at) (i32.shl (call $r_many (local.get $k)) (i32.const 3))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $before)))
  (local.get $at))

;; $r_hash() -> i64 (export "r_hash"): THE SEAL FORMED AGAIN: the FNV-1a 64 of the 78,976 bytes before the digest
;; (referee `r_hash`). Reads RNUM4.
(func $r_hash (export "r_hash") (result i64)
  (call $m_fnv (global.get $RNUM4) (i32.const 78976)))

;; $r_seal(): the digest is laid as the record's own. No result. Reads RNUM4. Writes its last word.
(func $r_seal
  (i64.store offset=78976 (global.get $RNUM4) (call $r_hash)))

;; $r_number(i) -> f64 (export "r_number"): word i of the record before its digest, i under 9,872; past it 0.0 and
;; code 6 (referee `r_number`). Reads RNUM4.
(func $r_number (export "r_number") (param $i i32) (result f64)
  (if (i32.ge_u (local.get $i) (i32.const 9872))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (f64.const 0.0))))
  (f64.load offset=0 (i32.add (global.get $RNUM4) (i32.shl (local.get $i) (i32.const 3)))))

;; $r_head() -> i32 (export "r_head"): A FORMING OF THE PULLS BEGINS with the record's first 648 words, that stand at
;; the room (referee `r_head`). The forms go to 0.0. From here on s_open takes the kinds 4 to 22 and no older one.
;; Result: 0. Reads SROWS5. Writes RNUM4, RLEF4, the forming's head RC and its state in SW5.
(func $r_head (export "r_head") (result i32)
  (call $m_zero (global.get $RNUM4) (i32.const 78984))
  (call $m_copy (global.get $RNUM4) (global.get $SROWS5) (i32.const 5184))
  (i32.store offset=0 (global.get $RNUM4) (i32.const 0))  ;; the kinds formed
  (call $r_seal)
  (call $m_zero (global.get $RLEF4) (i32.const 9728))
  (call $m_zero (i32.add (global.get $SWORK5) (i32.const 0x568000)) (i32.const 25376))  ;; RC
  (call $m_copy (i32.add (global.get $SWORK5) (i32.const 0x568000)) (global.get $RNUM4) (i32.const 128))  ;; RC
  (i32.store offset=512 (global.get $SW5) (i32.const 2))
  (i32.store offset=516 (global.get $SW5) (i32.const 0))
  (i32.store offset=528 (global.get $SW5) (i32.const 0))
  (i32.const 0))

;; $r_lacks(bits) -> i32: 1 where the head does not stand or a kind of bits is not formed. Reads RNUM4.
(func $r_lacks (param $bits i32) (result i32)
  (i32.or (f64.eq (f64.load offset=128 (global.get $RNUM4)) (f64.const 0.0))
    (i32.ne (i32.and (i32.load offset=0 (global.get $RNUM4)) (local.get $bits)) (local.get $bits))))

;; ---------------------------------------------------------------------------------------------
;; the columns of a pull (pull4.rs, part 1)

;; $r_run(z, x, q, n) -> i32: n columns, x times the words from q on, two a vector (referee `columns`).
;;   z: where they go; one word past an odd n is written, and the next columns or a 0.0 take its place. q: n f64.
;; Result: the place past the n columns.
(func $r_run (param $z i32) (param $x v128) (param $q i32) (param $n i32) (result i32)
  (local $i i32)
  (local.set $n (i32.shl (local.get $n) (i32.const 3)))
  ;; one pass: two columns; n is 1 at the least
  (loop $two
    (v128.store offset=0 align=8 (i32.add (local.get $z) (local.get $i))
      (f64x2.mul (local.get $x) (v128.load offset=0 align=8 (i32.add (local.get $q) (local.get $i)))))
    (local.set $i (i32.add (local.get $i) (i32.const 16)))
    (br_if $two (i32.lt_u (local.get $i) (local.get $n))))
  (i32.add (local.get $z) (local.get $n)))

;; $r_squares(z, p, n, lo, hi) -> i32: one kind's products with itself: word a times word b, a rising, b from a on
;; (referee `columns`). A contact of the second size, a from lo to hi - 1, has no product with a source, the kind's
;; last four words.
;;   z: where the columns go. p: the kind's words. n: their count. Result: the place past the columns.
(func $r_squares (param $z i32) (param $p i32) (param $n i32) (param $lo i32) (param $hi i32) (result i32)
  (local $a i32) (local $end i32)
  ;; one pass: word a
  (loop $first
    (local.set $end
      (select (i32.sub (local.get $n) (i32.const 4)) (local.get $n)
        (i32.and (i32.ge_u (local.get $a) (local.get $lo)) (i32.lt_u (local.get $a) (local.get $hi)))))
    (local.set $z
      (call $r_run (local.get $z)
        (v128.load64_splat offset=0 (i32.add (local.get $p) (i32.shl (local.get $a) (i32.const 3))))
        (i32.add (local.get $p) (i32.shl (local.get $a) (i32.const 3)))
        (i32.sub (local.get $end) (local.get $a))))
    (local.set $a (i32.add (local.get $a) (i32.const 1)))
    (br_if $first (i32.lt_u (local.get $a) (local.get $n))))
  (local.get $z))

;; $r_lines(i, j): the far pull of a neighbour j and its line on the axes of the water i, into TV: f = d6 (9 / R)^6
;; @48, u z @56, u x @64 (PULLS.md B2; referee `columns`).
;;   i, j: two molecules as $uf_body lays them. No result.
(func $r_lines (param $i i32) (param $j i32)
  (local $t i32) (local $r f64)
  (local.set $t (i32.add (global.get $RWRK4) (i32.const 0x3600)))  ;; TV
  (call $uf_less (local.get $j) (local.get $i) (local.get $t))
  (local.set $r (f64.sqrt (call $uf_dot (local.get $t) (local.get $t))))
  (call $sf_finer (local.get $r) (f64.const 1.0) (i32.add (local.get $t) (i32.const 24)))
  (f64.store offset=48 (local.get $t) (f64.load offset=24 (local.get $t)))
  (call $sf_times (local.get $t) (f64.div (f64.const 1.0) (local.get $r)))
  (f64.store offset=56 (local.get $t) (call $uf_dot (local.get $t) (i32.add (local.get $i) (i32.const 192))))
  (f64.store offset=64 (local.get $t) (call $uf_dot (local.get $t) (i32.add (local.get $i) (i32.const 144)))))

;; $r_even(z, v): THE 734 EVEN COLUMNS OF A PULL at z, and two of 0.0 (PULLS.md B2; referee `columns`): the 28 even
;; words; even with even, across with across, out with out, both with both; -f, -((f uz) uz), -((f ux) ux).
;;   v: the 68 words that the water gathers. No result. Reads TV.
(func $r_even (param $z i32) (param $v i32)
  (local $t i32) (local $f f64)
  (call $m_copy (local.get $z) (local.get $v) (i32.const 224))
  (local.set $z (i32.add (local.get $z) (i32.const 224)))
  (local.set $z
    (call $r_squares (local.get $z) (local.get $v) (i32.const 28) (i32.const 13) (i32.const 19)))
  (local.set $z
    (call $r_squares (local.get $z) (i32.add (local.get $v) (i32.const 224)) (i32.const 20) (i32.const 8)
      (i32.const 12)))
  (local.set $z
    (call $r_squares (local.get $z) (i32.add (local.get $v) (i32.const 384)) (i32.const 15) (i32.const 6)
      (i32.const 8)))
  (local.set $z
    (call $r_squares (local.get $z) (i32.add (local.get $v) (i32.const 504)) (i32.const 5) (i32.const 0)
      (i32.const 0)))
  (local.set $t (i32.add (global.get $RWRK4) (i32.const 0x3600)))  ;; TV
  (local.set $f (f64.load offset=48 (local.get $t)))
  (f64.store offset=0 (local.get $z) (f64.neg (local.get $f)))
  (f64.store offset=8 (local.get $z)
    (f64.neg
      (f64.mul (f64.mul (local.get $f) (f64.load offset=56 (local.get $t))) (f64.load offset=56 (local.get $t)))))
  (f64.store offset=16 (local.get $z)
    (f64.neg
      (f64.mul (f64.mul (local.get $f) (f64.load offset=64 (local.get $t))) (f64.load offset=64 (local.get $t)))))
  (f64.store offset=24 (local.get $z) (f64.const 0.0))
  (f64.store offset=32 (local.get $z) (f64.const 0.0)))

;; $r_odd(z, v): THE 617 ODD COLUMNS OF A PULL at z, and three of 0.0 (PULLS.md B2; referee `columns`): the 20 across
;; words; even times across, out times both; -((f uz) ux), -(f ux). A second-size word has no product with a source.
;;   v: the 68 words that the water gathers. No result. Reads TV.
(func $r_odd (param $z i32) (param $v i32)
  (local $a i32) (local $x v128) (local $t i32) (local $f f64)
  (call $m_copy (local.get $z) (i32.add (local.get $v) (i32.const 224)) (i32.const 160))
  (local.set $z (i32.add (local.get $z) (i32.const 160)))
  ;; one pass: even word a / 8 with the across words
  (loop $even
    (local.set $x (v128.load64_splat offset=0 (i32.add (local.get $v) (local.get $a))))
    (if (i32.lt_u (local.get $a) (i32.const 192))
      (then
        (local.set $z
          (call $r_run (local.get $z) (local.get $x) (i32.add (local.get $v) (i32.const 224))
            (select (i32.const 16) (i32.const 20)
              (i32.and (i32.ge_u (local.get $a) (i32.const 104)) (i32.lt_u (local.get $a) (i32.const 152)))))))
      (else
        ;; a source: the across words but for the second size, 8 to 11
        (local.set $z
          (call $r_run (local.get $z) (local.get $x) (i32.add (local.get $v) (i32.const 224)) (i32.const 8)))
        (local.set $z
          (call $r_run (local.get $z) (local.get $x) (i32.add (local.get $v) (i32.const 320)) (i32.const 8)))))
    (local.set $a (i32.add (local.get $a) (i32.const 8)))
    (br_if $even (i32.lt_u (local.get $a) (i32.const 224))))
  ;; one pass: an out word with the both words
  (local.set $a (i32.const 384))
  (loop $out
    (local.set $z
      (call $r_run (local.get $z) (v128.load64_splat offset=0 (i32.add (local.get $v) (local.get $a)))
        (i32.add (local.get $v) (i32.const 504))
        (i32.const 5)))
    (local.set $a (i32.add (local.get $a) (i32.const 8)))
    (br_if $out (i32.lt_u (local.get $a) (i32.const 504))))
  (local.set $t (i32.add (global.get $RWRK4) (i32.const 0x3600)))  ;; TV
  (local.set $f (f64.load offset=48 (local.get $t)))
  (f64.store offset=0 (local.get $z)
    (f64.neg
      (f64.mul (f64.mul (local.get $f) (f64.load offset=56 (local.get $t))) (f64.load offset=64 (local.get $t)))))
  (f64.store offset=8 (local.get $z) (f64.neg (f64.mul (local.get $f) (f64.load offset=64 (local.get $t)))))
  (f64.store offset=16 (local.get $z) (f64.const 0.0))
  (f64.store offset=24 (local.get $z) (f64.const 0.0))
  (f64.store offset=32 (local.get $z) (f64.const 0.0)))

;; ---------------------------------------------------------------------------------------------
;; a pull's row in the forming (pull4.rs, parts 2 to 4)

;; $r_slopes(e, to): THREE SLOPES AND THREE CURVES of six energies (PULLS.md B3; referee `slopes`): (e+ - e-) / (2 h)
;; and (e+ + e-) / (h h), h the move of an arm for the first two coordinates and of the angle for the third.
;;   e: six f64, coordinate by coordinate, - and then +, hartree. to: six f64, the slopes and then the curves.
;;   No result. Reads RNUM4.
(func $r_slopes (param $e i32) (param $to i32)
  (local $k i32) (local $h f64) (local $m f64) (local $p f64)
  ;; one pass: coordinate k / 8
  (loop $coordinate
    (local.set $h
      (select (f64.load offset=216 (global.get $RNUM4)) (f64.load offset=208 (global.get $RNUM4))
        (i32.eq (local.get $k) (i32.const 16))))
    (local.set $m (f64.load offset=0 (i32.add (local.get $e) (i32.shl (local.get $k) (i32.const 1)))))
    (local.set $p (f64.load offset=8 (i32.add (local.get $e) (i32.shl (local.get $k) (i32.const 1)))))
    (f64.store offset=0 (i32.add (local.get $to) (local.get $k))
      (f64.div (f64.sub (local.get $p) (local.get $m)) (f64.mul (f64.const 2.0) (local.get $h))))
    (f64.store offset=24 (i32.add (local.get $to) (local.get $k))
      (f64.div (f64.add (local.get $p) (local.get $m)) (f64.mul (local.get $h) (local.get $h))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $coordinate (i32.lt_u (local.get $k) (i32.const 24)))))

;; $r_target(t) -> f64: target t of the slopes and the curves at BU (PULLS.md B3; referee `target`): 0 the arms'
;; slopes together, 1 the angle's slope, 2 and 3 the same of the curves; 4 the arms' slopes apart, 5 their curves
;; apart.
(func $r_target (param $t i32) (result f64)
  (local $p i32)
  (local.set $p (i32.add (global.get $RWRK4) (i32.const 0x3540)))  ;; BU
  (if (i32.or (i32.eq (local.get $t) (i32.const 2)) (i32.or (i32.eq (local.get $t) (i32.const 3))
        (i32.eq (local.get $t) (i32.const 5))))
    (then (local.set $p (i32.add (local.get $p) (i32.const 24)))))
  (if (i32.or (i32.eq (local.get $t) (i32.const 1)) (i32.eq (local.get $t) (i32.const 3)))
    (then (return (f64.load offset=16 (local.get $p)))))
  (if (i32.ge_u (local.get $t) (i32.const 4))
    (then
      (return
        (f64.mul (f64.sub (f64.load offset=0 (local.get $p)) (f64.load offset=8 (local.get $p))) (f64.const 0.5)))))
  (f64.mul (f64.add (f64.load offset=0 (local.get $p)) (f64.load offset=8 (local.get $p))) (f64.const 0.5)))

;; $r_line(row, z, kind) -> f64: A ROW'S COLUMNS AND ITS LINE under a kind from 4 on (PULLS.md B2 to B5; referee
;; `Form::line`): kind 22 has a triple's 748 columns and the own word @216; a pull's kind has its part's first columns
;; and its target, and past the last column 0.0 to the next four.
;;   row: a row of the room. z: the columns. Result: the line. Reads LN, RNUM4. Writes BO, ME, GA, TV, BU, and PA @40,
;;   the oxygens' distance.
(func $r_line (param $row i32) (param $z i32) (param $kind i32) (result f64)
  (local $t i32) (local $n i32) (local $b i32)
  (if (i32.eq (local.get $kind) (i32.const 22))
    (then
      (call $sf_threes (local.get $row))
      (call $sf_thirds (local.get $z))
      (return (f64.load offset=216 (local.get $row)))))
  (local.set $b (i32.add (global.get $UWORK5) (i32.const 0x785300)))  ;; BO
  (call $uf_meet (local.get $row) (i32.const 2))
  (f64.store offset=40 (i32.add (global.get $SWORK5) (i32.const 0x567C00))
    (call $sf_gather (local.get $b) (i32.add (local.get $b) (i32.const 216))
      (i32.add (global.get $UWORK5) (i32.const 0x785600))
      (i32.add (global.get $SWORK5) (i32.const 0x566000))))  ;; PA, ME, GA
  (call $r_lines (local.get $b) (i32.add (local.get $b) (i32.const 216)))
  (local.set $t (i32.rem_u (i32.sub (local.get $kind) (i32.const 4)) (i32.const 6)))
  (if (i32.lt_u (local.get $t) (i32.const 4))
    (then (call $r_even (local.get $z) (i32.add (global.get $SWORK5) (i32.const 0x566000))))  ;; GA
    (else (call $r_odd (local.get $z) (i32.add (global.get $SWORK5) (i32.const 0x566000)))))  ;; GA
  ;; the part's own columns are the first ones; three words past them are 0.0
  (local.set $n (i32.shl (call $r_many (local.get $kind)) (i32.const 3)))
  (call $m_zero (i32.add (local.get $z) (local.get $n)) (i32.const 24))
  (call $r_slopes (i32.add (local.get $row) (i32.const 144)) (i32.add (global.get $RWRK4) (i32.const 0x3540)))  ;; BU
  (call $r_target (local.get $t)))

;; ---------------------------------------------------------------------------------------------
;; the pulls said (pull4.rs, part 5)

;; $r_sums(): THE THREE PARTS IN ONE LIST at RSUM4: (p0 + p1) + p2 where a column has all three, p0 + p1 where it has
;; two, and p0 alone (referee `Pulls::said`), the targets of a parity side by side.
;; No result. Reads RNUM4. Writes RSUM4.
(func $r_sums
  (local $t i32) (local $j i32) (local $to i32) (local $step i32) (local $a i32) (local $b i32) (local $c i32)
  (local $na i32) (local $nb i32) (local $nc i32) (local $x f64)
  (call $m_zero (global.get $RSUM4) (i32.const 33440))
  ;; one pass: target t
  (loop $target
    (local.set $a (call $r_from (i32.add (local.get $t) (i32.const 4))))
    (local.set $b (call $r_from (i32.add (local.get $t) (i32.const 10))))
    (local.set $c (call $r_from (i32.add (local.get $t) (i32.const 16))))
    (local.set $na (i32.shl (call $r_many (i32.add (local.get $t) (i32.const 4))) (i32.const 3)))
    (local.set $nb (i32.shl (call $r_many (i32.add (local.get $t) (i32.const 10))) (i32.const 3)))
    (local.set $nc (i32.shl (call $r_many (i32.add (local.get $t) (i32.const 16))) (i32.const 3)))
    (local.set $step (i32.const 32))
    (local.set $to (i32.add (global.get $RSUM4) (i32.shl (local.get $t) (i32.const 3))))
    (if (i32.ge_u (local.get $t) (i32.const 4))
      (then
        (local.set $step (i32.const 16))
        (local.set $to
          (i32.add (i32.add (global.get $RSUM4) (i32.const 23552))
            (i32.shl (i32.sub (local.get $t) (i32.const 4)) (i32.const 3))))))
    (local.set $j (i32.const 0))
    ;; one pass: column j / 8
    (loop $column
      (local.set $x (f64.load offset=0 (i32.add (local.get $a) (local.get $j))))
      (if (i32.lt_u (local.get $j) (local.get $nb))
        (then (local.set $x (f64.add (local.get $x) (f64.load offset=0 (i32.add (local.get $b) (local.get $j)))))))
      (if (i32.lt_u (local.get $j) (local.get $nc))
        (then (local.set $x (f64.add (local.get $x) (f64.load offset=0 (i32.add (local.get $c) (local.get $j)))))))
      (f64.store offset=0 (local.get $to) (local.get $x))
      (local.set $to (i32.add (local.get $to) (local.get $step)))
      (local.set $j (i32.add (local.get $j) (i32.const 8)))
      (br_if $column (i32.lt_u (local.get $j) (local.get $na))))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br_if $target (i32.lt_u (local.get $t) (i32.const 6)))))

;; $r_tell(i, j, v, to): WHAT THE NEIGHBOUR j DOES TO THE WATER i (PULLS.md B2 and B3; referee `Pulls::said`): the six
;; targets, each the sum of its numbers times the columns, and of them the slopes (y0 + y4, y0 - y4, y1) and the
;; curves (y2 + y5, y2 - y5, y3).
;;   i, j: two molecules of BO. v: the 68 words that i gathers of j. to: six f64. No result. Reads RSUM4. Writes TV,
;;   ZE, ZO.
;; Must not break: a target's sum takes its columns rising; three vectors hold the six sums.
(func $r_tell (param $i i32) (param $j i32) (param $v i32) (param $to i32)
  (local $n i32) (local $z i32) (local $q i32) (local $b i32) (local $d i32) (local $x v128)
  (local $y0 v128) (local $y2 v128) (local $y4 v128)
  (local.set $z (global.get $RWRK4))  ;; ZE
  (local.set $q (i32.add (global.get $RWRK4) (i32.const 0x1700)))  ;; ZO
  (call $r_lines (local.get $i) (local.get $j))
  (call $r_even (local.get $z) (local.get $v))
  (call $r_odd (local.get $q) (local.get $v))
  (local.set $b (global.get $RSUM4))
  (local.set $d (i32.add (global.get $RSUM4) (i32.const 23552)))
  (local.set $n (i32.const 617))
  ;; one pass: a column of each parity
  (loop $both
    (local.set $x (v128.load64_splat offset=0 (local.get $z)))
    (local.set $y0 (f64x2.add (local.get $y0) (f64x2.mul (v128.load offset=0 (local.get $b)) (local.get $x))))
    (local.set $y2 (f64x2.add (local.get $y2) (f64x2.mul (v128.load offset=16 (local.get $b)) (local.get $x))))
    (local.set $y4
      (f64x2.add (local.get $y4)
        (f64x2.mul (v128.load offset=0 (local.get $d)) (v128.load64_splat offset=0 (local.get $q)))))
    (local.set $z (i32.add (local.get $z) (i32.const 8)))
    (local.set $q (i32.add (local.get $q) (i32.const 8)))
    (local.set $b (i32.add (local.get $b) (i32.const 32)))
    (local.set $d (i32.add (local.get $d) (i32.const 16)))
    (local.set $n (i32.sub (local.get $n) (i32.const 1)))
    (br_if $both (local.get $n)))
  ;; one pass: an even column past them, 734 - 617
  (local.set $n (i32.const 117))
  (loop $even
    (local.set $x (v128.load64_splat offset=0 (local.get $z)))
    (local.set $y0 (f64x2.add (local.get $y0) (f64x2.mul (v128.load offset=0 (local.get $b)) (local.get $x))))
    (local.set $y2 (f64x2.add (local.get $y2) (f64x2.mul (v128.load offset=16 (local.get $b)) (local.get $x))))
    (local.set $z (i32.add (local.get $z) (i32.const 8)))
    (local.set $b (i32.add (local.get $b) (i32.const 32)))
    (local.set $n (i32.sub (local.get $n) (i32.const 1)))
    (br_if $even (local.get $n)))
  (f64.store offset=0 (local.get $to)
    (f64.add (f64x2.extract_lane 0 (local.get $y0)) (f64x2.extract_lane 0 (local.get $y4))))
  (f64.store offset=8 (local.get $to)
    (f64.sub (f64x2.extract_lane 0 (local.get $y0)) (f64x2.extract_lane 0 (local.get $y4))))
  (f64.store offset=16 (local.get $to) (f64x2.extract_lane 1 (local.get $y0)))
  (f64.store offset=24 (local.get $to)
    (f64.add (f64x2.extract_lane 0 (local.get $y2)) (f64x2.extract_lane 1 (local.get $y4))))
  (f64.store offset=32 (local.get $to)
    (f64.sub (f64x2.extract_lane 0 (local.get $y2)) (f64x2.extract_lane 1 (local.get $y4))))
  (f64.store offset=40 (local.get $to) (f64x2.extract_lane 1 (local.get $y2))))

;; ---------------------------------------------------------------------------------------------
;; the answer (pull4.rs, parts 6 and 7)

;; $r_states(p): THE TEN STATES UNDER A PULL at HM (PULLS.md B6; referee `Pulls::answer`): the levels on the diagonal,
;; and for each coordinate k + (((g + (c del)) x) + ((0.5 c) x^2)), k rising.
;;   p: three slopes and three curves. No result. Reads RNUM4. Writes HM.
(func $r_states (param $p i32)
  (local $k i32) (local $m i32) (local $h i32) (local $x i32) (local $c f64) (local $a v128) (local $b v128)
  (local.set $h (i32.add (global.get $RWRK4) (i32.const 0x2C00)))  ;; HM
  (call $m_zero (local.get $h) (i32.const 800))
  ;; one pass: a level, 88 bytes on
  (loop $level
    (f64.store offset=0 (i32.add (local.get $h) (i32.mul (local.get $m) (i32.const 11)))
      (f64.load offset=128 (i32.add (global.get $RNUM4) (local.get $m))))
    (local.set $m (i32.add (local.get $m) (i32.const 8)))
    (br_if $level (i32.lt_u (local.get $m) (i32.const 80))))
  (local.set $x (i32.add (global.get $RNUM4) (i32.const 384)))
  ;; one pass: coordinate k / 8
  (loop $coordinate
    (local.set $c (f64.load offset=24 (i32.add (local.get $p) (local.get $k))))
    (local.set $a
      (f64x2.splat
        (f64.add (f64.load offset=0 (i32.add (local.get $p) (local.get $k)))
          (f64.mul (local.get $c) (f64.load offset=224 (i32.add (global.get $RNUM4) (local.get $k)))))))
    (local.set $b (f64x2.splat (f64.mul (f64.const 0.5) (local.get $c))))
    (local.set $m (i32.const 0))
    ;; one pass: two numbers of the square
    (loop $two
      (v128.store offset=0 (i32.add (local.get $h) (local.get $m))
        (f64x2.add (v128.load offset=0 (i32.add (local.get $h) (local.get $m)))
          (f64x2.add (f64x2.mul (local.get $a) (v128.load offset=0 (i32.add (local.get $x) (local.get $m))))
            (f64x2.mul (local.get $b) (v128.load offset=2400 (i32.add (local.get $x) (local.get $m)))))))
      (local.set $m (i32.add (local.get $m) (i32.const 16)))
      (br_if $two (i32.lt_u (local.get $m) (i32.const 800))))
    (local.set $x (i32.add (local.get $x) (i32.const 800)))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $coordinate (i32.lt_u (local.get $k) (i32.const 24)))))

;; $r_factor(s) -> i32: THE MATRIX LESS A SHIFT IN ITS TRIANGLE at AF, row by row, one over its pivots at QI (referee
;; `lowest`): 1 where all ten pivots are over 0, so that s stands under every level, else 0.
;;   s: the shift, hartree. Reads HM. Must not break: row i takes f = A[j][i] q_j times row j, from its own column on.
(func $r_factor (param $s f64) (result i32)
  (local $a i32) (local $j i32) (local $i i32) (local $k i32) (local $r i32) (local $w i32) (local $q f64)
  (local $f v128)
  (local.set $a (i32.add (global.get $RWRK4) (i32.const 0x2F40)))  ;; AF
  (call $m_copy (local.get $a) (i32.add (global.get $RWRK4) (i32.const 0x2C00)) (i32.const 800))  ;; HM
  ;; one pass: a number of the diagonal less the shift
  (loop $shift
    (f64.store offset=0 (i32.add (local.get $a) (local.get $j))
      (f64.sub (f64.load offset=0 (i32.add (local.get $a) (local.get $j))) (local.get $s)))
    (local.set $j (i32.add (local.get $j) (i32.const 88)))
    (br_if $shift (i32.lt_u (local.get $j) (i32.const 880))))
  (local.set $j (i32.const 0))
  (local.set $r (local.get $a))
  ;; one pass: row j / 8 at r
  (loop $row
    (local.set $q (f64.load offset=0 (i32.add (local.get $r) (local.get $j))))
    (if (i32.eqz (f64.gt (local.get $q) (f64.const 0.0))) (then (return (i32.const 0))))
    (local.set $q (f64.div (f64.const 1.0) (local.get $q)))
    (f64.store offset=0 (i32.add (i32.add (global.get $RWRK4) (i32.const 0x3280)) (local.get $j))  ;; QI
      (local.get $q))
    (local.set $i (i32.add (local.get $j) (i32.const 8)))
    (local.set $w (i32.add (local.get $r) (i32.const 80)))
    (block $last
      ;; one pass: row i / 8 past it, at w; the last row has none
      (loop $past
        (br_if $last (i32.ge_u (local.get $i) (i32.const 80)))
        (local.set $f
          (f64x2.splat (f64.mul (f64.load offset=0 (i32.add (local.get $r) (local.get $i))) (local.get $q))))
        (local.set $k (i32.and (local.get $i) (i32.const -16)))
        ;; one pass: two numbers; the one under the diagonal is read by nothing
        (loop $two
          (v128.store offset=0 (i32.add (local.get $w) (local.get $k))
            (f64x2.sub (v128.load offset=0 (i32.add (local.get $w) (local.get $k)))
              (f64x2.mul (local.get $f) (v128.load offset=0 (i32.add (local.get $r) (local.get $k))))))
          (local.set $k (i32.add (local.get $k) (i32.const 16)))
          (br_if $two (i32.lt_u (local.get $k) (i32.const 80))))
        (local.set $w (i32.add (local.get $w) (i32.const 80)))
        (local.set $i (i32.add (local.get $i) (i32.const 8)))
        (br $past)))
    (local.set $r (i32.add (local.get $r) (i32.const 80)))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $row (i32.lt_u (local.get $j) (i32.const 80))))
  (i32.const 1))

;; $r_turn(): THE STATE TURNS TO THE LOWEST: one solve by the factor, u over its length (referee `lowest`).
;; No result. Reads AF, QI. Reads and writes UL. Writes XL.
;; Must not break: the first triangle by the columns before; in the second a sum over the numbers past, rising.
(func $r_turn
  (local $u i32) (local $x i32) (local $q i32) (local $r i32) (local $j i32) (local $i i32) (local $t f64)
  (local $s f64)
  (local.set $u (i32.add (global.get $RWRK4) (i32.const 0x32E0)))  ;; UL
  (local.set $x (i32.add (global.get $RWRK4) (i32.const 0x33A0)))  ;; XL
  (local.set $q (i32.add (global.get $RWRK4) (i32.const 0x3280)))  ;; QI
  (local.set $r (i32.add (global.get $RWRK4) (i32.const 0x2F40)))  ;; AF
  ;; one pass: number j / 8, and off the ones past it its part
  (loop $down
    (local.set $t
      (f64.mul (f64.load offset=0 (i32.add (local.get $u) (local.get $j)))
        (f64.load offset=0 (i32.add (local.get $q) (local.get $j)))))
    (f64.store offset=0 (i32.add (local.get $u) (local.get $j)) (local.get $t))
    (local.set $i (i32.add (local.get $j) (i32.const 8)))
    (block $none
      (loop $past
        (br_if $none (i32.ge_u (local.get $i) (i32.const 80)))
        (f64.store offset=0 (i32.add (local.get $u) (local.get $i))
          (f64.sub (f64.load offset=0 (i32.add (local.get $u) (local.get $i)))
            (f64.mul (f64.load offset=0 (i32.add (local.get $r) (local.get $i))) (local.get $t))))
        (local.set $i (i32.add (local.get $i) (i32.const 8)))
        (br $past)))
    (local.set $r (i32.add (local.get $r) (i32.const 80)))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $down (i32.lt_u (local.get $j) (i32.const 80))))
  ;; one pass: number j / 8 from the last up
  (loop $up
    (local.set $j (i32.sub (local.get $j) (i32.const 8)))
    (local.set $r (i32.sub (local.get $r) (i32.const 80)))
    (local.set $s (f64.const 0.0))
    (local.set $i (i32.add (local.get $j) (i32.const 8)))
    (block $none
      ;; one pass: a number past it; the last has none
      (loop $past
        (br_if $none (i32.ge_u (local.get $i) (i32.const 80)))
        (local.set $s
          (f64.add (local.get $s)
            (f64.mul (f64.load offset=0 (i32.add (local.get $r) (local.get $i)))
              (f64.load offset=0 (i32.add (local.get $x) (local.get $i))))))
        (local.set $i (i32.add (local.get $i) (i32.const 8)))
        (br $past)))
    (f64.store offset=0 (i32.add (local.get $x) (local.get $j))
      (f64.sub (f64.load offset=0 (i32.add (local.get $u) (local.get $j)))
        (f64.mul (f64.load offset=0 (i32.add (local.get $q) (local.get $j))) (local.get $s))))
    (br_if $up (local.get $j)))
  (local.set $s (f64.const 0.0))
  ;; one pass: a square, rising
  (loop $square
    (local.set $t (f64.load offset=0 (i32.add (local.get $x) (local.get $j))))
    (local.set $s (f64.add (local.get $s) (f64.mul (local.get $t) (local.get $t))))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $square (i32.lt_u (local.get $j) (i32.const 80))))
  (local.set $s (f64.div (f64.const 1.0) (f64.sqrt (local.get $s))))
  (local.set $j (i32.const 0))
  ;; one pass: a number over the length
  (loop $length
    (f64.store offset=0 (i32.add (local.get $u) (local.get $j))
      (f64.mul (f64.load offset=0 (i32.add (local.get $x) (local.get $j))) (local.get $s)))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $length (i32.lt_u (local.get $j) (i32.const 80)))))

;; $r_low() -> f64: THE LOWEST LEVEL of the ten states at HM, hartree, and its state at UL (PULLS.md B6; referee
;; `lowest`). Each turn reads the state's own level rho and the square rr of what the matrix leaves of it, takes a
;; shift one such length under rho, doubled until every pivot is over 0, and solves. The shift stands under the
;; lowest level, so a turn goes to the lowest state and to no other. Result: rho where rr is 2^-66 and under; no
;;   number after 64 factors.
;; Must not break: w's ten sums run over the states rising, two rows a vector; the matrix is its own mirror by bits.
(func $r_low (result f64)
  (local $h i32) (local $u i32) (local $n i32) (local $p i32) (local $left i32) (local $x v128)
  (local $w0 v128) (local $w1 v128) (local $w2 v128) (local $w3 v128) (local $w4 v128) (local $w i32)
  (local $rho f64) (local $rr f64) (local $t f64)
  (local.set $h (i32.add (global.get $RWRK4) (i32.const 0x2C00)))  ;; HM
  (local.set $u (i32.add (global.get $RWRK4) (i32.const 0x32E0)))  ;; UL
  (local.set $w (i32.add (global.get $RWRK4) (i32.const 0x3340)))  ;; WL
  (call $m_zero (local.get $u) (i32.const 80))
  (f64.store offset=0 (local.get $u) (f64.const 1.0))
  (local.set $left (i32.const 64))
  ;; one pass: a turn
  (loop $turn
    (local.set $w0 (f64x2.splat (f64.const 0.0)))
    (local.set $w1 (local.get $w0))
    (local.set $w2 (local.get $w0))
    (local.set $w3 (local.get $w0))
    (local.set $w4 (local.get $w0))
    (local.set $n (i32.const 0))
    (local.set $p (local.get $h))
    ;; one pass: state n / 8, its row its column
    (loop $state
      (local.set $x (v128.load64_splat offset=0 (i32.add (local.get $u) (local.get $n))))
      (local.set $w0 (f64x2.add (local.get $w0) (f64x2.mul (v128.load offset=0 (local.get $p)) (local.get $x))))
      (local.set $w1 (f64x2.add (local.get $w1) (f64x2.mul (v128.load offset=16 (local.get $p)) (local.get $x))))
      (local.set $w2 (f64x2.add (local.get $w2) (f64x2.mul (v128.load offset=32 (local.get $p)) (local.get $x))))
      (local.set $w3 (f64x2.add (local.get $w3) (f64x2.mul (v128.load offset=48 (local.get $p)) (local.get $x))))
      (local.set $w4 (f64x2.add (local.get $w4) (f64x2.mul (v128.load offset=64 (local.get $p)) (local.get $x))))
      (local.set $p (i32.add (local.get $p) (i32.const 80)))
      (local.set $n (i32.add (local.get $n) (i32.const 8)))
      (br_if $state (i32.lt_u (local.get $n) (i32.const 80))))
    (v128.store offset=0 (local.get $w) (local.get $w0))
    (v128.store offset=16 (local.get $w) (local.get $w1))
    (v128.store offset=32 (local.get $w) (local.get $w2))
    (v128.store offset=48 (local.get $w) (local.get $w3))
    (v128.store offset=64 (local.get $w) (local.get $w4))
    ;; one pass: a term of the state's own level, rising
    (local.set $rho (f64.const 0.0))
    (local.set $n (i32.const 0))
    (loop $own
      (local.set $rho
        (f64.add (local.get $rho)
          (f64.mul (f64.load offset=0 (i32.add (local.get $u) (local.get $n)))
            (f64.load offset=0 (i32.add (local.get $w) (local.get $n))))))
      (local.set $n (i32.add (local.get $n) (i32.const 8)))
      (br_if $own (i32.lt_u (local.get $n) (i32.const 80))))
    ;; one pass: a square of what is left, rising
    (local.set $rr (f64.const 0.0))
    (local.set $n (i32.const 0))
    (loop $rest
      (local.set $t
        (f64.sub (f64.load offset=0 (i32.add (local.get $w) (local.get $n)))
          (f64.mul (local.get $rho) (f64.load offset=0 (i32.add (local.get $u) (local.get $n))))))
      (local.set $rr (f64.add (local.get $rr) (f64.mul (local.get $t) (local.get $t))))
      (local.set $n (i32.add (local.get $n) (i32.const 8)))
      (br_if $rest (i32.lt_u (local.get $n) (i32.const 80))))
    (if (f64.le (local.get $rr) (f64.const 0x1p-66)) (then (return (local.get $rho))))
    (local.set $t (f64.sqrt (local.get $rr)))
    ;; one pass: a shift, twice as far down as the one before
    (block $stands
      (loop $again
        (local.set $left (i32.sub (local.get $left) (i32.const 1)))
        (if (i32.eqz (local.get $left)) (then (return (f64.const nan))))
        (br_if $stands (call $r_factor (f64.sub (local.get $rho) (local.get $t))))
        (local.set $t (f64.add (local.get $t) (local.get $t)))
        (br $again)))
    (call $r_turn)
    (br $turn))
  (unreachable))

;; $r_feel(p) -> f64: A WATER'S ANSWER to a pull, hartree (PULLS.md B6; referee `Pulls::answer`): the lowest of its
;; ten states less the lone one, and the sum over the coordinates of (g del) + ((0.5 c) (del del)).
;;   p: three slopes and three curves. Result: 0.0 with code 3 where no lowest level is found. Writes HM to XL.
(func $r_feel (param $p i32) (result f64)
  (local $k i32) (local $s f64) (local $d f64) (local $low f64)
  (call $r_states (local.get $p))
  (local.set $low (call $r_low))
  (if (f64.ne (local.get $low) (local.get $low))
    (then
      (drop (call $s_refuse (i32.const 3)))
      (return (f64.const 0.0))))
  ;; one pass: coordinate k / 8
  (loop $coordinate
    (local.set $d (f64.load offset=224 (i32.add (global.get $RNUM4) (local.get $k))))
    (local.set $s
      (f64.add (local.get $s)
        (f64.add (f64.mul (f64.load offset=0 (i32.add (local.get $p) (local.get $k))) (local.get $d))
          (f64.mul (f64.mul (f64.const 0.5) (f64.load offset=24 (i32.add (local.get $p) (local.get $k))))
            (f64.mul (local.get $d) (local.get $d))))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $coordinate (i32.lt_u (local.get $k) (i32.const 24))))
  (f64.add (f64.sub (local.get $low) (f64.load offset=128 (global.get $RNUM4))) (local.get $s)))

;; $r_told(p) -> f64: $r_feel, and what r_said reads of it at SD: the slopes and the curves, the mean places of the
;; lowest state, del + (the sum over m of u_m (the sum over n of x_mn u_n)), and the answer (referee `Pulls::told`).
(func $r_told (param $p i32) (result f64)
  (local $e f64) (local $k i32) (local $m i32) (local $n i32) (local $x i32) (local $u i32) (local $o i32)
  (local $s f64) (local $t f64)
  (local.set $e (call $r_feel (local.get $p)))
  (local.set $o (i32.add (global.get $RWRK4) (i32.const 0x3580)))  ;; SD
  (local.set $u (i32.add (global.get $RWRK4) (i32.const 0x32E0)))  ;; UL
  (call $m_copy (local.get $o) (local.get $p) (i32.const 48))
  (local.set $x (i32.add (global.get $RNUM4) (i32.const 384)))
  ;; one pass: coordinate k / 8
  (loop $coordinate
    (local.set $s (f64.const 0.0))
    (local.set $m (i32.const 0))
    ;; one pass: state m / 8, its row at x
    (loop $row
      (local.set $t (f64.const 0.0))
      (local.set $n (i32.const 0))
      ;; one pass: state n / 8
      (loop $state
        (local.set $t
          (f64.add (local.get $t)
            (f64.mul (f64.load offset=0 (i32.add (local.get $x) (local.get $n)))
              (f64.load offset=0 (i32.add (local.get $u) (local.get $n))))))
        (local.set $n (i32.add (local.get $n) (i32.const 8)))
        (br_if $state (i32.lt_u (local.get $n) (i32.const 80))))
      (local.set $s
        (f64.add (local.get $s)
          (f64.mul (f64.load offset=0 (i32.add (local.get $u) (local.get $m))) (local.get $t))))
      (local.set $x (i32.add (local.get $x) (i32.const 80)))
      (local.set $m (i32.add (local.get $m) (i32.const 8)))
      (br_if $row (i32.lt_u (local.get $m) (i32.const 80))))
    (f64.store offset=48 (i32.add (local.get $o) (local.get $k))
      (f64.add (f64.load offset=224 (i32.add (global.get $RNUM4) (local.get $k))) (local.get $s)))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $coordinate (i32.lt_u (local.get $k) (i32.const 24))))
  (f64.store offset=72 (local.get $o) (local.get $e))
  (local.get $e))

;; $r_answer(g0, g1, g2, c0, c1, c2) -> f64 (export "r_answer"): WHAT A WATER GIVES BACK under three slopes and three
;; curves, arm 1, arm 2, the angle, hartree a bohr or a radian (PULLS.md B6; referee `Pulls::r_answer`).
;; Result: hartree, under 0 where it gives; 0.0 with code 5 where no head stands, 3 where no lowest level is found.
(func $r_answer (export "r_answer") (param $g0 f64) (param $g1 f64) (param $g2 f64) (param $c0 f64) (param $c1 f64)
  (param $c2 f64) (result f64)
  (local $p i32)
  (if (call $r_lacks (i32.const 0))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (f64.const 0.0))))
  (local.set $p (i32.add (global.get $RWRK4) (i32.const 0x3540)))  ;; BU
  (f64.store offset=0 (local.get $p) (local.get $g0))
  (f64.store offset=8 (local.get $p) (local.get $g1))
  (f64.store offset=16 (local.get $p) (local.get $g2))
  (f64.store offset=24 (local.get $p) (local.get $c0))
  (f64.store offset=32 (local.get $p) (local.get $c1))
  (f64.store offset=40 (local.get $p) (local.get $c2))
  (call $r_told (local.get $p)))

;; $r_said(k) -> f64 (export "r_said"): of the last r_answer or r_pull: 0 to 2 the slopes, 3 to 5 the curves, 6 to 8
;; the mean places of arm 1, arm 2 and the angle past the rigid ones, 9 the answer; past 9, 0.0 and code 6 (referee
;; `Pulls::r_said`). Reads SD.
(func $r_said (export "r_said") (param $k i32) (result f64)
  (if (i32.ge_u (local.get $k) (i32.const 10))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (f64.const 0.0))))
  (f64.load offset=0
    (i32.add (i32.add (global.get $RWRK4) (i32.const 0x3580)) (i32.shl (local.get $k) (i32.const 3)))))  ;; SD

;; $r_held(e, a0, a1, t0, t1) -> f64 (export "r_held"): THE MEAN OF A QUANTITY over the lone water's lowest state
;; about the moved rest, from the quantity at the rigid place, with arm 1 at -h and +h and with the angle at -h and
;; +h; arm 2 answers as arm 1 (PULLS.md B6; referee `Pulls::held`).
;; Result: in the quantity's unit; 0.0 with code 5 where no head stands. Must not break: from e, coordinate by
;; coordinate, + ((g (x + del)) + ((0.5 c) ((x^2 + ((2 x) del)) + (del del)))).
(func $r_held (export "r_held") (param $e f64) (param $a0 f64) (param $a1 f64) (param $t0 f64) (param $t1 f64)
  (result f64)
  (local $k i32) (local $h f64) (local $g f64) (local $c f64) (local $x f64) (local $d f64) (local $s f64)
  (if (call $r_lacks (i32.const 0))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (f64.const 0.0))))
  (local.set $a0 (f64.sub (local.get $a0) (local.get $e)))
  (local.set $a1 (f64.sub (local.get $a1) (local.get $e)))
  (local.set $h (f64.load offset=208 (global.get $RNUM4)))
  (local.set $s (local.get $e))
  ;; one pass: coordinate k
  (loop $coordinate
    (if (i32.eq (local.get $k) (i32.const 2))
      (then
        (local.set $a0 (f64.sub (local.get $t0) (local.get $e)))
        (local.set $a1 (f64.sub (local.get $t1) (local.get $e)))
        (local.set $h (f64.load offset=216 (global.get $RNUM4)))))
    (local.set $g (f64.div (f64.sub (local.get $a1) (local.get $a0)) (f64.mul (f64.const 2.0) (local.get $h))))
    (local.set $c (f64.div (f64.add (local.get $a1) (local.get $a0)) (f64.mul (local.get $h) (local.get $h))))
    (local.set $d (f64.load offset=224 (i32.add (global.get $RNUM4) (i32.shl (local.get $k) (i32.const 3)))))
    (local.set $x (f64.load offset=384 (i32.add (global.get $RNUM4) (i32.mul (local.get $k) (i32.const 800)))))
    (local.set $s
      (f64.add (local.get $s)
        (f64.add (f64.mul (local.get $g) (f64.add (local.get $x) (local.get $d)))
          (f64.mul (f64.mul (f64.const 0.5) (local.get $c))
            (f64.add
              (f64.add (f64.load offset=2784 (i32.add (global.get $RNUM4) (i32.mul (local.get $k) (i32.const 800))))
                (f64.mul (f64.mul (f64.const 2.0) (local.get $x)) (local.get $d)))
              (f64.mul (local.get $d) (local.get $d)))))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $coordinate (i32.lt_u (local.get $k) (i32.const 3))))
  (local.get $s))

;; ---------------------------------------------------------------------------------------------
;; the words of a row (pull4.rs, parts 8 and 9)

;; $r_two(row) -> i32: 1 where a row is a pair's: its words 18 to 26 are all 0.0. Reads the row.
(func $r_two (param $row i32) (result i32)
  (local $k i32)
  (local.set $k (i32.const 72))
  ;; one pass: a word, from the last down
  (loop $word
    (local.set $k (i32.sub (local.get $k) (i32.const 8)))
    (if (f64.ne (f64.load offset=144 (i32.add (local.get $row) (local.get $k))) (f64.const 0.0))
      (then (return (i32.const 0))))
    (br_if $word (local.get $k)))
  (i32.const 1))

;; $r_pulls(n): THE PULLS OF A ROW at PU, two for two waters and six for three, in the order of the gatherings of GA.
;;   n: 2 or 3. No result. Reads BO, GA, RSUM4. Writes PU.
(func $r_pulls (param $n i32)
  (local $s i32) (local $end i32) (local $i i32) (local $j i32) (local $b i32) (local $k i32)
  (local.set $b (i32.add (global.get $UWORK5) (i32.const 0x785300)))  ;; BO
  (local.set $end (select (i32.const 6) (i32.const 2) (i32.eq (local.get $n) (i32.const 3))))
  ;; one pass: gathering s, the pair s / 2 of the molecules k / 2 and (k + 3) / 2; an odd one is the second's
  (loop $lot
    (local.set $k (i32.shr_u (local.get $s) (i32.const 1)))
    (local.set $i (i32.shr_u (local.get $k) (i32.const 1)))
    (local.set $j (i32.shr_u (i32.add (local.get $k) (i32.const 3)) (i32.const 1)))
    (if (i32.and (local.get $s) (i32.const 1))
      (then
        (local.set $k (local.get $i))
        (local.set $i (local.get $j))
        (local.set $j (local.get $k))))
    (call $r_tell (i32.add (local.get $b) (i32.mul (local.get $i) (i32.const 216)))
      (i32.add (local.get $b) (i32.mul (local.get $j) (i32.const 216)))
      (i32.add (i32.add (global.get $SWORK5) (i32.const 0x566000)) (i32.mul (local.get $s) (i32.const 544)))  ;; GA
      (i32.add (i32.add (global.get $RWRK4) (i32.const 0x3400)) (i32.mul (local.get $s) (i32.const 48))))  ;; PU
    (local.set $s (i32.add (local.get $s) (i32.const 1)))
    (br_if $lot (i32.lt_u (local.get $s) (local.get $end)))))

;; $r_lot(w, o) -> i32: where water w's pull by its other o stands in PU, o 0 or 1 rising: gatherings 0 and 2 for
;; water 0, 1 and 4 for water 1, 3 and 5 for water 2.
(func $r_lot (param $w i32) (param $o i32) (result i32)
  (i32.add (i32.add (global.get $RWRK4) (i32.const 0x3400))  ;; PU
    (i32.mul
      (i32.add (i32.add (local.get $w) (i32.shr_u (local.get $w) (i32.const 1)))
        (i32.mul (local.get $o) (select (i32.const 3) (i32.const 2) (i32.eq (local.get $w) (i32.const 1)))))
      (i32.const 48))))

;; $r_join(p, q) -> i32: two pulls' sum at BU, slope by slope and curve by curve. Result: BU. Two a vector.
(func $r_join (param $p i32) (param $q i32) (result i32)
  (local $to i32)
  (local.set $to (i32.add (global.get $RWRK4) (i32.const 0x3540)))  ;; BU
  (v128.store offset=0 (local.get $to)
    (f64x2.add (v128.load offset=0 (local.get $p)) (v128.load offset=0 (local.get $q))))
  (v128.store offset=16 (local.get $to)
    (f64x2.add (v128.load offset=16 (local.get $p)) (v128.load offset=16 (local.get $q))))
  (v128.store offset=32 (local.get $to)
    (f64x2.add (v128.load offset=32 (local.get $p)) (v128.load offset=32 (local.get $q))))
  (local.get $to))

;; $r_pair(row): the two waters of a row in BO, what each gathers in GA, and their pulls in PU. No result. Reads LN.
(func $r_pair (param $row i32)
  (local $b i32)
  (local.set $b (i32.add (global.get $UWORK5) (i32.const 0x785300)))  ;; BO
  (call $uf_meet (local.get $row) (i32.const 2))
  (drop
    (call $sf_gather (local.get $b) (i32.add (local.get $b) (i32.const 216))
      (i32.add (global.get $UWORK5) (i32.const 0x785600))
      (i32.add (global.get $SWORK5) (i32.const 0x566000))))  ;; ME, GA
  (call $r_pulls (i32.const 2)))

;; $r_bare(row, at) -> f64: what a pair has by its charges and its bending, hartree, under the record's head with the
;; charge and the three bendings that stand at at (referee `Pulls::word`). Writes HD, LN, BO, ME, BT, PA.
(func $r_bare (param $row i32) (param $at i32) (result f64)
  (local $h i32)
  (local.set $h (i32.add (global.get $RWRK4) (i32.const 0x3680)))  ;; HD
  (call $m_copy (local.get $h) (global.get $RNUM4) (i32.const 128))
  (call $m_copy (i32.add (local.get $h) (i32.const 8)) (local.get $at) (i32.const 32))
  (call $uf_lines (local.get $h))
  (call $uf_meet (local.get $row) (i32.const 2))
  (call $sf_near)
  (f64.add (f64.load offset=0 (i32.add (global.get $SWORK5) (i32.const 0x567C00)))  ;; PA
    (call $uf_bent (i32.const 2) (i32.const 0) (i32.const 1))))

;; $r_word2(row) -> f64: THE ARMS' WORD OF A PAIR, hartree (PULLS.md B7; referee `Pulls::word`): 0.0 where its solve
;; @216 is 30 kJ/mol and over; under 14 bohr between the oxygens both waters' answers; past it what the held water's
;; charge and bendings give it less what the rigid one's do. Reads and lays LN.
(func $r_word2 (param $row i32) (result f64)
  (local $t i32) (local $e f64)
  (if (f64.ge (f64.load offset=216 (local.get $row)) (f64.div (f64.const 30.0) (global.get $S_KJ)))
    (then (return (f64.const 0.0))))
  (local.set $t (i32.add (global.get $RWRK4) (i32.const 0x3600)))  ;; TV
  (call $uf_less (i32.add (local.get $row) (i32.const 72)) (local.get $row) (local.get $t))
  (if (f64.lt (f64.sqrt (call $uf_dot (local.get $t) (local.get $t))) (f64.const 14.0))
    (then
      (call $r_pair (local.get $row))
      (local.set $e (call $r_feel (call $r_lot (i32.const 0) (i32.const 0))))
      (return (f64.add (local.get $e) (call $r_feel (call $r_lot (i32.const 1) (i32.const 0)))))))
  (local.set $e (call $r_bare (local.get $row) (i32.add (global.get $RNUM4) (i32.const 264))))
  (local.set $e
    (f64.sub (local.get $e) (call $r_bare (local.get $row) (i32.add (global.get $RNUM4) (i32.const 296)))))
  (call $uf_lines (global.get $RNUM4))
  (local.get $e))

;; $r_by(z) -> f64: the own form's 748 numbers times a triple's columns, rising (referee `Pulls::own`). Reads RNUM4.
(func $r_by (param $z i32) (result f64)
  (local $x i32) (local $end i32) (local $s f64)
  (local.set $x (i32.add (global.get $RNUM4) (i32.const 72992)))
  (local.set $end (i32.add (local.get $x) (i32.const 5984)))
  ;; one pass: a number
  (loop $number
    (local.set $s
      (f64.add (local.get $s) (f64.mul (f64.load offset=0 (local.get $x)) (f64.load offset=0 (local.get $z)))))
    (local.set $z (i32.add (local.get $z) (i32.const 8)))
    (local.set $x (i32.add (local.get $x) (i32.const 8)))
    (br_if $number (i32.lt_u (local.get $x) (local.get $end))))
  (local.get $s))

;; $r_word3(row) -> f64: THE ARMS' WORD OF A TRIPLE, hartree (PULLS.md B7; referee `Pulls::word`): over the waters,
;; what each answers to both others less to each alone, and the own form. Reads LN.
(func $r_word3 (param $row i32) (result f64)
  (local $w i32) (local $p i32) (local $q i32) (local $e f64) (local $s f64)
  (call $sf_threes (local.get $row))
  (call $r_pulls (i32.const 3))
  ;; one pass: water w
  (loop $water
    (local.set $p (call $r_lot (local.get $w) (i32.const 0)))
    (local.set $q (call $r_lot (local.get $w) (i32.const 1)))
    (local.set $e (call $r_feel (call $r_join (local.get $p) (local.get $q))))
    (local.set $e (f64.sub (local.get $e) (call $r_feel (local.get $p))))
    (local.set $s (f64.add (local.get $s) (f64.sub (local.get $e) (call $r_feel (local.get $q)))))
    (local.set $w (i32.add (local.get $w) (i32.const 1)))
    (br_if $water (i32.lt_u (local.get $w) (i32.const 3))))
  (call $sf_thirds (i32.add (global.get $RWRK4) (i32.const 0x3800)))  ;; ZT
  (f64.add (local.get $s) (call $r_by (i32.add (global.get $RWRK4) (i32.const 0x3800)))))  ;; ZT

;; $r_words(n) -> i32 (export "r_words"): THE ARMS' WORD OF EACH ROW of the room's first n, hartree, @224 (PULLS.md
;; B7; referee `Pulls::r_words`). A row whose words 18 to 26 are 0.0 is a pair.
;; Result: 0; -1 with code 12 for rows past the room's, 5 where a form that a row needs is not formed, 13 where the
;; record is not what its digest says; then no row is written.
(func $r_words (export "r_words") (param $n i32) (result i32)
  (local $row i32) (local $end i32) (local $bits i32)
  (if (i32.gt_u (local.get $n) (i32.const 2048)) (then (return (call $s_refuse (i32.const 12)))))
  (local.set $end (i32.add (global.get $SROWS5) (i32.shl (local.get $n) (i32.const 8))))
  (local.set $bits (i32.const 0x3FFFF0))
  (local.set $row (global.get $SROWS5))
  (block $all
    ;; one pass: a row, whether it needs the own form
    (loop $kind
      (br_if $all (i32.ge_u (local.get $row) (local.get $end)))
      (if (i32.eqz (call $r_two (local.get $row))) (then (local.set $bits (i32.const 0x7FFFF0))))
      (local.set $row (i32.add (local.get $row) (i32.const 256)))
      (br $kind)))
  (if (call $r_lacks (local.get $bits)) (then (return (call $s_refuse (i32.const 5)))))
  (if (i64.ne (call $r_hash) (i64.load offset=78976 (global.get $RNUM4)))
    (then (return (call $s_refuse (i32.const 13)))))
  (call $r_sums)
  (call $uf_lines (global.get $RNUM4))
  (local.set $row (global.get $SROWS5))
  (block $done
    ;; one pass: a row's word
    (loop $next
      (br_if $done (i32.ge_u (local.get $row) (local.get $end)))
      (f64.store offset=224 (local.get $row)
        (if (result f64) (call $r_two (local.get $row))
          (then (call $r_word2 (local.get $row)))
          (else (call $r_word3 (local.get $row)))))
      (local.set $row (i32.add (local.get $row) (i32.const 256)))
      (br $next)))
  (i32.const 0))

;; $r_own(n) -> i32 (export "r_own"): THE OWN WORD OF A TRIPLE WITH NINETEEN PLACES (PULLS.md B8; referee
;; `Pulls::r_own`). Two rows a triple: the first has its places; the second, in its words 0 to 17, the third at the
;; eighteen moves less at rest, water by water. The word is the sum over the waters of what each answers to both
;; others and the third's own pull less to both others alone; it goes to the first row @216, hartree, with no s.
;; Result: 0; -1 with code 12 for rows past the room's or an odd count, 5 where the pulls are not formed, 13 as
;; r_words.
(func $r_own (export "r_own") (param $n i32) (result i32)
  (local $row i32) (local $end i32) (local $w i32) (local $b i32) (local $g i32) (local $e f64) (local $s f64)
  (if (i32.or (i32.gt_u (local.get $n) (i32.const 2048)) (i32.and (local.get $n) (i32.const 1)))
    (then (return (call $s_refuse (i32.const 12)))))
  (if (call $r_lacks (i32.const 0x3FFFF0)) (then (return (call $s_refuse (i32.const 5)))))
  (if (i64.ne (call $r_hash) (i64.load offset=78976 (global.get $RNUM4)))
    (then (return (call $s_refuse (i32.const 13)))))
  (call $r_sums)
  (call $uf_lines (global.get $RNUM4))
  (local.set $row (global.get $SROWS5))
  (local.set $end (i32.add (local.get $row) (i32.shl (local.get $n) (i32.const 8))))
  (local.set $g (i32.add (global.get $RWRK4) (i32.const 0x3580)))  ;; SD
  (block $done
    ;; one pass: a triple, two rows
    (loop $next
      (br_if $done (i32.ge_u (local.get $row) (local.get $end)))
      (call $sf_threes (local.get $row))
      (call $r_pulls (i32.const 3))
      (local.set $s (f64.const 0.0))
      (local.set $w (i32.const 0))
      ;; one pass: water w; the third's own slopes and curves stand at SD
      (loop $water
        (call $r_slopes (i32.add (i32.add (local.get $row) (i32.const 256)) (i32.mul (local.get $w) (i32.const 48)))
          (local.get $g))
        (local.set $b
          (call $r_join (call $r_lot (local.get $w) (i32.const 0)) (call $r_lot (local.get $w) (i32.const 1))))
        (local.set $e (call $r_feel (local.get $b)))
        (local.set $s
          (f64.add (local.get $s)
            (f64.sub (call $r_feel (call $r_join (local.get $b) (local.get $g))) (local.get $e))))
        (local.set $w (i32.add (local.get $w) (i32.const 1)))
        (br_if $water (i32.lt_u (local.get $w) (i32.const 3))))
      (f64.store offset=216 (local.get $row) (local.get $s))
      (local.set $row (i32.add (local.get $row) (i32.const 512)))
      (br $next)))
  (i32.const 0))

;; $r_moved(n) -> i32 (export "r_moved"): THE OWN WORD OF A TRIPLE BY TWO SOLVES (PULLS.md B8; referee
;; `Pulls::r_moved`): a row's third with every arm moved against its way @216 and along it @224 give ((k s) (T+ - T-))
;; 0.5 @216, hartree.
;; Result: 0; -1 with code 12 for rows past the room's, 5 where no head stands or k or s is 0.0.
(func $r_moved (export "r_moved") (param $n i32) (result i32)
  (local $row i32) (local $end i32) (local $k f64)
  (if (i32.gt_u (local.get $n) (i32.const 2048)) (then (return (call $s_refuse (i32.const 12)))))
  (local.set $k
    (f64.mul (f64.load offset=248 (global.get $RNUM4)) (f64.load offset=256 (global.get $RNUM4))))
  (if (i32.or (call $r_lacks (i32.const 0)) (f64.eq (local.get $k) (f64.const 0.0)))
    (then (return (call $s_refuse (i32.const 5)))))
  (local.set $row (global.get $SROWS5))
  (local.set $end (i32.add (local.get $row) (i32.shl (local.get $n) (i32.const 8))))
  (block $done
    ;; one pass: a row
    (loop $next
      (br_if $done (i32.ge_u (local.get $row) (local.get $end)))
      (f64.store offset=216 (local.get $row)
        (f64.mul
          (f64.mul (local.get $k)
            (f64.sub (f64.load offset=224 (local.get $row)) (f64.load offset=216 (local.get $row))))
          (f64.const 0.5)))
      (local.set $row (i32.add (local.get $row) (i32.const 256)))
      (br $next)))
  (i32.const 0))

;; $r_share(which, n) -> f64 (export "r_share"): k OR s BY ONE LINE through the room's first n triples (PULLS.md B8;
;; referee `Pulls::r_share`): (the sum of ((w w) x) y) / (the sum of ((w w) x) x), x @216, y @224, w one over the root
;; mean square of y in the row's shell. It goes to the record, which is sealed.
;;   which: 0 k, x the half difference of two solves and y the whole own word; 1 s, x second order's half difference
;;   and y CCSD(T)'s. Result: the number; 0.0 with code 6 for another which, 12 for rows past the room's or without a
;;   square, 5 where no head stands.
(func $r_share (export "r_share") (param $which i32) (param $n i32) (result f64)
  (local $t i32) (local $row i32) (local $end i32) (local $s i32) (local $x f64) (local $y f64) (local $w f64)
  (local $a f64) (local $b f64)
  (if (i32.gt_u (local.get $which) (i32.const 1))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (f64.const 0.0))))
  (if (i32.gt_u (local.get $n) (i32.const 2048))
    (then
      (drop (call $s_refuse (i32.const 12)))
      (return (f64.const 0.0))))
  (if (call $r_lacks (i32.const 0))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (f64.const 0.0))))
  (local.set $t (i32.add (global.get $RWRK4) (i32.const 0x3700)))  ;; SH
  (call $m_zero (local.get $t) (i32.const 192))
  (local.set $end (i32.add (global.get $SROWS5) (i32.shl (local.get $n) (i32.const 8))))
  ;; one pass a row: its shell's square and count
  (local.set $row (global.get $SROWS5))
  (block $all
    (loop $size
      (br_if $all (i32.ge_u (local.get $row) (local.get $end)))
      (local.set $s
        (i32.add (local.get $t) (i32.shl (call $sf_shell (local.get $row) (i32.const 0)) (i32.const 3))))
      (local.set $y (f64.load offset=224 (local.get $row)))
      (call $uf_join (local.get $s) (f64.mul (local.get $y) (local.get $y)))
      (call $uf_join (i32.add (local.get $s) (i32.const 96)) (f64.const 1.0))
      (local.set $row (i32.add (local.get $row) (i32.const 256)))
      (br $size)))
  ;; one pass a row: its two terms
  (local.set $row (global.get $SROWS5))
  (block $done
    (loop $term
      (br_if $done (i32.ge_u (local.get $row) (local.get $end)))
      (local.set $s
        (i32.add (local.get $t) (i32.shl (call $sf_shell (local.get $row) (i32.const 0)) (i32.const 3))))
      (local.set $w (f64.sqrt (f64.div (f64.load offset=0 (local.get $s)) (f64.load offset=96 (local.get $s)))))
      (if (f64.eq (local.get $w) (f64.const 0.0)) (then (local.set $w (f64.const 1.0))))
      (local.set $w (f64.div (f64.const 1.0) (local.get $w)))
      (local.set $x (f64.load offset=216 (local.get $row)))
      (local.set $w (f64.mul (f64.mul (local.get $w) (local.get $w)) (local.get $x)))
      (local.set $a (f64.add (local.get $a) (f64.mul (local.get $w) (f64.load offset=224 (local.get $row)))))
      (local.set $b (f64.add (local.get $b) (f64.mul (local.get $w) (local.get $x))))
      (local.set $row (i32.add (local.get $row) (i32.const 256)))
      (br $term)))
  (if (i32.eqz (f64.gt (local.get $b) (f64.const 0.0)))
    (then
      (drop (call $s_refuse (i32.const 12)))
      (return (f64.const 0.0))))
  (local.set $a (f64.div (local.get $a) (local.get $b)))
  (f64.store offset=248 (i32.add (global.get $RNUM4) (i32.shl (local.get $which) (i32.const 3))) (local.get $a))
  (call $r_seal)
  (local.get $a))

;; ---------------------------------------------------------------------------------------------
;; one water of a row, and the own form's word (for the gate and the demo)

;; $r_pull(i, w, j) -> f64 (export "r_pull"): WHAT ONE WATER OF A ROW ANSWERS, hartree (referee `Pulls::r_pull`), and
;; r_said its slopes, curves and mean places.
;;   i: a row of the room. w: its water. j: 0 its first neighbour alone, 1 its second, 2 both; 0 for a pair.
;; Result: 0.0 with code 6 for a place past a list, 5 where the pulls are not formed. Writes what a word's work does.
(func $r_pull (export "r_pull") (param $i i32) (param $w i32) (param $j i32) (result f64)
  (local $row i32) (local $two i32)
  (if (i32.lt_u (local.get $i) (i32.const 2048))
    (then
      (local.set $row (i32.add (global.get $SROWS5) (i32.shl (local.get $i) (i32.const 8))))
      (local.set $two (call $r_two (local.get $row)))))
  (if (i32.or (i32.eqz (local.get $row))
        (i32.or (i32.ge_u (local.get $w) (select (i32.const 2) (i32.const 3) (local.get $two)))
          (i32.ge_u (local.get $j) (select (i32.const 1) (i32.const 3) (local.get $two)))))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (f64.const 0.0))))
  (if (call $r_lacks (i32.const 0x3FFFF0))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (f64.const 0.0))))
  (call $r_sums)
  (call $uf_lines (global.get $RNUM4))
  (if (local.get $two)
    (then (call $r_pair (local.get $row)))
    (else
      (call $sf_threes (local.get $row))
      (call $r_pulls (i32.const 3))))
  (if (i32.eq (local.get $j) (i32.const 2))
    (then
      (return
        (call $r_told
          (call $r_join (call $r_lot (local.get $w) (i32.const 0)) (call $r_lot (local.get $w) (i32.const 1)))))))
  (call $r_told (call $r_lot (local.get $w) (local.get $j))))

;; $r_third(i) -> f64 (export "r_third"): the own form's word of the triple in row i of the room, hartree (referee
;; `Pulls::r_third`). 0.0 with code 6 for a row past the room, 5 where the form is not formed.
(func $r_third (export "r_third") (param $i i32) (result f64)
  (if (i32.ge_u (local.get $i) (i32.const 2048))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (f64.const 0.0))))
  (if (call $r_lacks (i32.const 0x400000))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (f64.const 0.0))))
  (call $uf_lines (global.get $RNUM4))
  (call $sf_threes (i32.add (global.get $SROWS5) (i32.shl (local.get $i) (i32.const 8))))
  (call $sf_thirds (i32.add (global.get $RWRK4) (i32.const 0x3800)))  ;; ZT
  (call $r_by (i32.add (global.get $RWRK4) (i32.const 0x3800))))  ;; ZT

;; $r_columns(i, w, j) -> i32 (export "r_columns"): THE COLUMNS OF ONE PULL, for a test (referee `columns`): water w
;; of row i and its neighbour j, 0 the first of the others and 1 the second.
;; Result: the byte address of the 734 even columns, the 617 odd ones 5,888 bytes on; 0 with code 6 for a place past a
;; list, 5 where no head stands. Writes what r_pull does.
(func $r_columns (export "r_columns") (param $i i32) (param $w i32) (param $j i32) (result i32)
  (local $row i32) (local $two i32) (local $b i32) (local $o i32) (local $v i32)
  (if (i32.lt_u (local.get $i) (i32.const 2048))
    (then
      (local.set $row (i32.add (global.get $SROWS5) (i32.shl (local.get $i) (i32.const 8))))
      (local.set $two (call $r_two (local.get $row)))))
  (if (i32.or (i32.eqz (local.get $row))
        (i32.or (i32.ge_u (local.get $w) (select (i32.const 2) (i32.const 3) (local.get $two)))
          (i32.ge_u (local.get $j) (select (i32.const 1) (i32.const 2) (local.get $two)))))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (i32.const 0))))
  (if (call $r_lacks (i32.const 0))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (i32.const 0))))
  (call $uf_lines (global.get $RNUM4))
  (if (local.get $two)
    (then (call $r_pair (local.get $row)))
    (else (call $sf_threes (local.get $row))))
  (local.set $b (i32.add (global.get $UWORK5) (i32.const 0x785300)))  ;; BO
  ;; the neighbour's place in the row, and the gathering as $r_lot has the pull
  (local.set $o (i32.add (local.get $j) (i32.ge_u (local.get $j) (local.get $w))))
  (local.set $v
    (i32.add (i32.add (global.get $SWORK5) (i32.const 0x566000))  ;; GA
      (i32.mul
        (i32.div_u
          (i32.sub (call $r_lot (local.get $w) (local.get $j))
            (i32.add (global.get $RWRK4) (i32.const 0x3400)))  ;; PU
          (i32.const 48))
        (i32.const 544))))
  (call $r_lines (i32.add (local.get $b) (i32.mul (local.get $w) (i32.const 216)))
    (i32.add (local.get $b) (i32.mul (local.get $o) (i32.const 216))))
  (call $r_even (global.get $RWRK4) (local.get $v))  ;; ZE
  (call $r_odd (i32.add (global.get $RWRK4) (i32.const 0x1700)) (local.get $v))  ;; ZO
  (global.get $RWRK4))
