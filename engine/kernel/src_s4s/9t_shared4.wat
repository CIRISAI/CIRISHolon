;; =====================================================================================================
;; 9t_shared4.wat -- tier S4s, the arms' shared answer, counted once.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A water's arms grow when its neighbours pull them. A longer arm pulls harder, and every arm grows in the pull of
;;   the others, so all of them answer together. This fragment takes what the neighbours' longer arms add to one
;;   water's pull, by their mean length and by their quiver about it, lets that water answer it, takes off half of
;;   what two waters would both count, and carries the passes to their end. It adds what a turning water's own swing
;;   pulls. Then it lays all of it on the words of the pairs and the triples by one line of three numbers and a
;;   constant.
;;
;; WHY IT EXISTS.
;;   S4m's water answers neighbours whose arms stand at rest. On trial the shared answer adds -0.26 kJ/mol a molecule
;;   of law 7's ice at 240 K and -0.15 of its liquid at 300 K (briefs/SHARED.md, brief 41). Tests Q0 to Q7,
;;   gate4s.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms join to make a molecule."
;;   Straight line step 7 (a thing is a pattern that closes). Nothing here is drawn.
;;
;; LEAN. CIRISHolon/SharedBit.lean, `joint`: where every arm answers every other, the energy is half of pull times
;;       answer. `levels_once`: the levels hold twice what two share, and half comes off. $t_once takes it off.
;;
;; SPEC.    engine/kernel/briefs/SHARED.md, B3 to B8.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/shared4.rs, whose first lines number the parts that the comments
;;          name. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $TNUM4   208 bytes: the record. i32 @0, 1 where the line stands; the line's four numbers @8, the level's
;;            four @40, the shared answer's @72, the turning's @104, the spread's @136; the turning's slope @168;
;;            the spread's two numbers and an arm's mean square @176; the digest @200, FNV-1a 64 of the bytes before
;;            it. 9m_shared4.wat is its data.
;;   $TWRK4   5,616 bytes, the work, laid below.
;;   Written but owned by others: what a_pair, a_triple and r_pull write (9s_summed4.wat, 9r_pulls4.wat): the sum SU,
;;   the count ST, the own pull OW, the pulls PP, P1, P2 and the states HM of $MWRK4.
;;   Read but owned by others: the room $SROWS5 (9e_form5.wat); the pulls PU of $RWRK4 and the record $RNUM4
;;   (9r_pulls4.wat); the record $MNUM4 (9s_summed4.wat).
;;
;; THE WORK AREA, in bytes from $TWRK4.
;;
;;   at      name  f64    holds
;;   0x0000  VT    400    the turns of a state's sweeps, twenty rows
;;   0x0C80  UL    20     the lowest state on the twenty
;;   0x0D40  SA    50     the said words, shared4.rs part 2: the state @0; the shared answer @56; the turning @104; S
;;                        @128; D @176; its parts by pairs @224 and by triples @256; the three words @288; the
;;                        rows @312; the spread's two shares @320, its pull B @336, what it adds @384, the
;;                        ratio g @392
;;   0x0F00  PQ    6      a pull that is answered
;;   0x0F40  TW    2      a triple's word of two pulls and its own word
;;   0x1000  LI    84     the four lists of rows: four rows of five each, and how many
;;   0x12C0  BE    16     the four lists' four numbers
;;   0x1400  RO    32     a row of the room with another water first
;;   0x1500  LW    20     one list as it is solved
;;   0x15A0  EN    10     the ten energies that the host lays
;;
;; CALLS.     99_water5.wat: $m_zero, $m_copy, $m_fnv. 9f_fit5u.wat: $uf_lines, $uf_less, $uf_dot. 9e_form5.wat:
;;            $sf_threes, $sf_thirds. 9l_law7.wat: $s_refuse. 9r_pulls4.wat: $r_two, $r_lacks, $r_sums, $r_pulls,
;;            $r_lot, $r_join, $r_feel, $r_by, $r_word2. 9s_summed4.wat: $a_open, $a_pair, $a_row, $a_cols, $a_own,
;;            $a_add, $a_count.
;; CALLED BY. The host.
;; EXPORTS (GLOSSARY).
;;   t_open       a molecule's sums, its added pull and its words begin
;;   t_pair       one neighbour's pull joins, and its word
;;   t_triple     a triple's own pull joins, and its word in two parts
;;   t_take       the molecule's sum is the pull that the shared answer stands on
;;   t_lay        a word of that sum or of the added pull from the host
;;   t_state      the answer on twenty states, with the mean growths and their squares kept
;;   t_energies   where the ten energies of a set of neighbours stand
;;   t_unit       what the longer arms of a set add to the pull
;;   t_once       two levels, half of what they share off, carried to the passes' end
;;   t_gain       the shared answer of the molecule
;;   t_turn       what the turning's pull adds
;;   t_said       a said word
;;   t_spread     the shares of the added pull that the neighbours' own spread adds
;;   t_begin      the four lists of rows are empty
;;   t_row        a molecule's number joins a list with its words
;;   t_line       the four lists' lines, their sum, the record
;;   t_by         the line on a molecule's words
;;   t_words      the arms' word of each row of the room
;;   t_number     word i of the record. t_hash   its digest formed again
;; CERTIFIED. S4S_RESULTS.md; pins4s.json; gate4s.mjs, plants4s.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The place of a parenthesis; a sum starts at +0.0 and takes its terms in rising order; no sum is split into
;;   lanes. A refused call writes nothing but its count and its code.
;;
;; CONSTANTS.
;;   10: the sweeps of $t_a20, S4m's. 0.5 in $t_once: half of what two share, and the largest e that is carried. 14.0:
;;   bohr, where a water is no neighbour. 0x3FFFF0: the bits of S4r's kinds 4 to 21; 0x7FFFF0 with its own form's.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; the state in a pull (shared4.rs, part 3)

;; $t_mean(x) -> f64: the mean of a quantity over the state at UL: the sum over i of u_i (the sum over j of x_ij u_j)
;; (referee `Shared::state`).
;;   x: twenty rows of twenty f64, used as the moving row.
(func $t_mean (param $x i32) (result f64)
  (local $i i32) (local $j i32) (local $u i32) (local $s f64) (local $t f64)
  (local.set $u (i32.add (global.get $TWRK4) (i32.const 0xC80)))  ;; UL
  ;; one pass: state i / 8, its row at x
  (loop $row
    (local.set $t (f64.const 0.0))
    (local.set $j (i32.const 0))
    ;; one pass: state j / 8
    (loop $state
      (local.set $t
        (f64.add (local.get $t)
          (f64.mul (f64.load offset=0 (i32.add (local.get $x) (local.get $j)))
            (f64.load offset=0 (i32.add (local.get $u) (local.get $j))))))
      (local.set $j (i32.add (local.get $j) (i32.const 8)))
      (br_if $state (i32.lt_u (local.get $j) (i32.const 160))))
    (local.set $s
      (f64.add (local.get $s) (f64.mul (f64.load offset=0 (i32.add (local.get $u) (local.get $i))) (local.get $t))))
    (local.set $x (i32.add (local.get $x) (i32.const 160)))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $row (i32.lt_u (local.get $i) (i32.const 160))))
  (local.get $s))

;; $t_means(at): THE MEAN GROWTHS AND THEIR SQUARES of the state whose turns stand in column at of VT, into SA words 1
;; to 6 (SHARED.md B4): d = del + <X>, q = (<XX> + ((2.0 del) <X>)) + (del del).
;;   at: the state. No result. Reads VT, MNUM4. Writes UL, SA.
(func $t_means (param $at i32)
  (local $k i32) (local $o i32) (local $d f64) (local $x f64)
  ;; one pass: word k / 8 of the state
  (loop $state
    (f64.store offset=0xC80 (i32.add (global.get $TWRK4) (local.get $k))  ;; UL
      (f64.load offset=0
        (i32.add (i32.add (global.get $TWRK4) (i32.shl (local.get $at) (i32.const 3)))
          (i32.mul (local.get $k) (i32.const 20)))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $state (i32.lt_u (local.get $k) (i32.const 160))))
  (local.set $k (i32.const 0))
  ;; one pass: coordinate k / 8
  (loop $coordinate
    (local.set $o (i32.add (global.get $TWRK4) (local.get $k)))
    (local.set $d (f64.load offset=8 (i32.add (global.get $MNUM4) (local.get $k))))
    (local.set $x
      (call $t_mean
        (i32.add (i32.add (global.get $MNUM4) (i32.const 192)) (i32.mul (local.get $k) (i32.const 400)))))
    (f64.store offset=0xD48 (local.get $o) (f64.add (local.get $d) (local.get $x)))  ;; SA, the growth
    (f64.store offset=0xD60 (local.get $o)  ;; SA, the square
      (f64.add
        (f64.add
          (call $t_mean
            (i32.add (i32.add (global.get $MNUM4) (i32.const 9792)) (i32.mul (local.get $k) (i32.const 400))))
          (f64.mul (f64.mul (f64.const 2.0) (local.get $d)) (local.get $x)))
        (f64.mul (local.get $d) (local.get $d))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $coordinate (i32.lt_u (local.get $k) (i32.const 24)))))

;; $t_a20(v) -> f64: S4M'S ANSWER ON TWENTY STATES, hartree, with its turns kept (SHARED.md B4; referee
;; `Shared::state`, `lowest`): $a_a20 operation for operation, and VT takes each turn. SA words 0 to 6 are the answer,
;; the mean growths and the means of their squares. Reads MNUM4. Writes HM, VT, UL, SA.
(func $t_a20 (param $v i32) (result f64)
  (local $h i32) (local $m i32) (local $n i32) (local $k i32) (local $i i32) (local $x f64) (local $g f64)
  (local $sweep i32) (local $p i32) (local $q i32) (local $r i32) (local $hp i32) (local $hq i32) (local $hr i32)
  (local $th f64) (local $w f64) (local $t f64) (local $c f64) (local $s f64) (local $u f64) (local $y f64)
  (local $d f64) (local $low f64) (local $vr i32) (local $at i32)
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
  ;; the turns so far: 1.0 on the diagonal of VT, 168 bytes apart
  (call $m_zero (global.get $TWRK4) (i32.const 3200))
  (local.set $r (i32.const 0))
  ;; one pass: state r
  (loop $one
    (f64.store offset=0 (i32.add (global.get $TWRK4) (i32.mul (local.get $r) (i32.const 168))) (f64.const 1.0))
    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br_if $one (i32.lt_u (local.get $r) (i32.const 20))))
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
            ;; one pass: the turn joins row r of VT, at vr
            (loop $kept
              (local.set $vr (i32.add (global.get $TWRK4) (i32.mul (local.get $r) (i32.const 160))))
              (local.set $u (f64.load offset=0 (i32.add (local.get $vr) (i32.shl (local.get $p) (i32.const 3)))))
              (local.set $d (f64.load offset=0 (i32.add (local.get $vr) (i32.shl (local.get $q) (i32.const 3)))))
              (f64.store offset=0 (i32.add (local.get $vr) (i32.shl (local.get $p) (i32.const 3)))
                (f64.sub (f64.mul (local.get $c) (local.get $u)) (f64.mul (local.get $s) (local.get $d))))
              (f64.store offset=0 (i32.add (local.get $vr) (i32.shl (local.get $q) (i32.const 3)))
                (f64.add (f64.mul (local.get $s) (local.get $u)) (f64.mul (local.get $c) (local.get $d))))
              (local.set $r (i32.add (local.get $r) (i32.const 1)))
              (br_if $kept (i32.lt_u (local.get $r) (i32.const 20))))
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
      (then
        (local.set $low (local.get $x))
        (local.set $at (local.get $m))))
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
  (local.set $low (f64.add (f64.sub (local.get $low) (f64.load offset=32 (global.get $MNUM4))) (local.get $s)))
  (f64.store offset=0xD40 (global.get $TWRK4) (local.get $low))  ;; SA
  (call $t_means (local.get $at))
  (local.get $low))

;; $t_headless() -> i32: 1, with code 5 refused, where S4m's head does not stand; else 0.
(func $t_headless (result i32)
  (if (i32.and (i32.load offset=0 (global.get $MNUM4)) (i32.const 1))
    (then (return (i32.const 0))))
  (drop (call $s_refuse (i32.const 5)))
  (i32.const 1))

;; $t_state(g0, g1, g2, c0, c1, c2) -> f64 (export "t_state"): THE STATE IN A PULL of three slopes and three curves,
;; hartree a bohr or a radian (referee `Shared::t_state`). Result: A20, hartree; 0.0 with code 5 where S4m's head does
;; not stand. Writes PQ and what $t_a20 does.
(func $t_state (export "t_state") (param $g0 f64) (param $g1 f64) (param $g2 f64) (param $c0 f64) (param $c1 f64)
  (param $c2 f64) (result f64)
  (local $p i32)
  (if (call $t_headless) (then (return (f64.const 0.0))))
  (local.set $p (i32.add (global.get $TWRK4) (i32.const 0xF00)))  ;; PQ
  (f64.store offset=0 (local.get $p) (local.get $g0))
  (f64.store offset=8 (local.get $p) (local.get $g1))
  (f64.store offset=16 (local.get $p) (local.get $g2))
  (f64.store offset=24 (local.get $p) (local.get $c0))
  (f64.store offset=32 (local.get $p) (local.get $c1))
  (f64.store offset=40 (local.get $p) (local.get $c2))
  (call $t_a20 (local.get $p)))

;; ---------------------------------------------------------------------------------------------
;; the added pull (shared4.rs, part 4)

;; $t_energies() -> i32 (export "t_energies"): the byte address of EN: ten f64, hartree, the neighbours at rest and
;; then longer, each at the molecule's five shapes.
(func $t_energies (export "t_energies") (result i32)
  (i32.add (global.get $TWRK4) (i32.const 0x15A0)))  ;; EN

;; $t_slope(e, a, h) -> f64: (e+ - e-) / (2.0 h) of arm a / 16 of the five energies at e (referee `t_unit`).
(func $t_slope (param $e i32) (param $a i32) (param $h f64) (result f64)
  (local.set $a (i32.add (local.get $e) (local.get $a)))
  (f64.div (f64.sub (f64.load offset=16 (local.get $a)) (f64.load offset=8 (local.get $a)))
    (f64.mul (f64.const 2.0) (local.get $h))))

;; $t_curve(e, a, h) -> f64: ((e+ + e-) - (2.0 e0)) / (h h) of arm a / 16 of the five energies at e (referee
;; `t_unit`).
(func $t_curve (param $e i32) (param $a i32) (param $h f64) (result f64)
  (local.set $a (i32.add (local.get $e) (local.get $a)))
  (f64.div
    (f64.sub (f64.add (f64.load offset=16 (local.get $a)) (f64.load offset=8 (local.get $a)))
      (f64.mul (f64.const 2.0) (f64.load offset=0 (local.get $e))))
    (f64.mul (local.get $h) (local.get $h))))

;; $t_unit(kind) -> i32 (export "t_unit"): WHAT A SET'S LONGER ARMS ADD TO THE PULL (SHARED.md B3; referee
;; `Shared::t_unit`): the ten energies at EN, each what the set holds past its parts; the slopes and the curves of the
;; longer arms less those of the arms at rest join the parts of their kind, and D is the two kinds' sum.
;;   kind: 0 a pair, 1 a triple. Result: 0; -1 with code 6 for another kind, 5 where S4r's head does not stand.
;; Reads EN, RNUM4's step. Writes SA.
(func $t_unit (export "t_unit") (param $kind i32) (result i32)
  (local $a i32) (local $o i32) (local $e i32) (local $h f64)
  (if (i32.ge_u (local.get $kind) (i32.const 2)) (then (return (call $s_refuse (i32.const 6)))))
  (if (call $r_lacks (i32.const 0)) (then (return (call $s_refuse (i32.const 5)))))
  (local.set $h (f64.load offset=208 (global.get $RNUM4)))
  (local.set $e (i32.add (global.get $TWRK4) (i32.const 0x15A0)))  ;; EN
  ;; one pass: arm a / 8
  (loop $arm
    (local.set $o
      (i32.add (i32.add (global.get $TWRK4) (i32.const 0xE20))  ;; SA, the parts
        (i32.add (i32.shl (local.get $kind) (i32.const 5)) (local.get $a))))
    (f64.store offset=0 (local.get $o)
      (f64.add (f64.load offset=0 (local.get $o))
        (f64.sub
          (call $t_slope (i32.add (local.get $e) (i32.const 40)) (i32.shl (local.get $a) (i32.const 1))
            (local.get $h))
          (call $t_slope (local.get $e) (i32.shl (local.get $a) (i32.const 1)) (local.get $h)))))
    (f64.store offset=16 (local.get $o)
      (f64.add (f64.load offset=16 (local.get $o))
        (f64.sub
          (call $t_curve (i32.add (local.get $e) (i32.const 40)) (i32.shl (local.get $a) (i32.const 1))
            (local.get $h))
          (call $t_curve (local.get $e) (i32.shl (local.get $a) (i32.const 1)) (local.get $h)))))
    (local.set $o (i32.add (global.get $TWRK4) (local.get $a)))
    (f64.store offset=0xDF0 (local.get $o)  ;; D's slope
      (f64.add (f64.load offset=0xE20 (local.get $o)) (f64.load offset=0xE40 (local.get $o))))
    (f64.store offset=0xE08 (local.get $o)  ;; D's curve
      (f64.add (f64.load offset=0xE30 (local.get $o)) (f64.load offset=0xE50 (local.get $o))))
    (local.set $a (i32.add (local.get $a) (i32.const 8)))
    (br_if $arm (i32.lt_u (local.get $a) (i32.const 16))))
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; the shared answer and the turning (shared4.rs, parts 5 and 6)

;; $t_once(a, b, give, x, y) -> f64 (export "t_once"): TWO LEVELS COUNTED ONCE AND CARRIED (SHARED.md B5; referee
;; `Shared::t_once`): e = (y / x) - 1.0, G1 = (b - a) - (0.5 give), G = G1 / (1.0 - e).
;;   a, b: the levels in S and in S + D. give: what D gives at the state in S + D. x, y: the arms' growth in S and in
;;   S + D. Result: G, hartree; 0.0 with code 14 where e is not at or under 0.5. Writes SA words 7 to 12.
(func $t_once (export "t_once") (param $a f64) (param $b f64) (param $give f64) (param $x f64) (param $y f64)
  (result f64)
  (local $e f64) (local $one f64) (local $o i32)
  (local.set $e (f64.sub (f64.div (local.get $y) (local.get $x)) (f64.const 1.0)))
  (if (i32.eqz (f64.le (local.get $e) (f64.const 0.5)))
    (then
      (drop (call $s_refuse (i32.const 14)))
      (return (f64.const 0.0))))
  (local.set $one (f64.sub (f64.sub (local.get $b) (local.get $a)) (f64.mul (f64.const 0.5) (local.get $give))))
  (local.set $o (i32.add (global.get $TWRK4) (i32.const 0xD78)))  ;; SA word 7
  (f64.store offset=0 (local.get $o) (local.get $a))
  (f64.store offset=8 (local.get $o) (local.get $b))
  (f64.store offset=16 (local.get $o) (local.get $give))
  (f64.store offset=24 (local.get $o) (local.get $one))
  (f64.store offset=32 (local.get $o) (local.get $e))
  (local.set $x (f64.div (local.get $one) (f64.sub (f64.const 1.0) (local.get $e))))
  (f64.store offset=40 (local.get $o) (local.get $x))
  (local.get $x))

;; $t_spread(r2, r3, v, d) -> i32 (export "t_spread"): THE SHARES OF THE ADDED PULL THAT THE NEIGHBOURS' OWN SPREAD
;; ADDS (SHARED.md B3; referee `Shared::t_spread`): s2 = (r2 v) / d and s3 = (r3 v) / d, into SA words 40 and 41.
;;   r2, r3: the pairs' number and the triples', 1 / bohr. v: an arm's mean square about its mean, bohr squared. d:
;;   the mean growth of the neighbours' arms in the place's solves, bohr. Result: 0; -1 with code 6 for a d not over
;;   0.0.
(func $t_spread (export "t_spread") (param $r2 f64) (param $r3 f64) (param $v f64) (param $d f64) (result i32)
  (if (i32.eqz (f64.gt (local.get $d) (f64.const 0.0))) (then (return (call $s_refuse (i32.const 6)))))
  (f64.store offset=0xE80 (global.get $TWRK4) (f64.div (f64.mul (local.get $r2) (local.get $v)) (local.get $d)))
  (f64.store offset=0xE88 (global.get $TWRK4) (f64.div (f64.mul (local.get $r3) (local.get $v)) (local.get $d)))
  (i32.const 0))

;; $t_fixed(): THE SPREAD'S PULL B, into SA words 42 to 47: a slope is (s2 pairs') + (s3 triples'), a curve
;; s3 triples', of the parts of D; the angle's stay 0.0 (referee `Shared::fixed`). No result.
(func $t_fixed
  (local $a i32) (local $o i32)
  ;; one pass: arm a / 8
  (loop $arm
    (local.set $o (i32.add (global.get $TWRK4) (local.get $a)))
    (f64.store offset=0xE90 (local.get $o)
      (f64.add (f64.mul (f64.load offset=0xE80 (global.get $TWRK4)) (f64.load offset=0xE20 (local.get $o)))
        (f64.mul (f64.load offset=0xE88 (global.get $TWRK4)) (f64.load offset=0xE40 (local.get $o)))))
    (f64.store offset=0xEA8 (local.get $o)
      (f64.mul (f64.load offset=0xE88 (global.get $TWRK4)) (f64.load offset=0xE50 (local.get $o))))
    (local.set $a (i32.add (local.get $a) (i32.const 8)))
    (br_if $arm (i32.lt_u (local.get $a) (i32.const 16)))))

;; $t_both(g): (S + B) + (g D), word by word, at PQ. No result. Reads SA. Writes PQ.
(func $t_both (param $g f64)
  (local $k i32) (local $o i32)
  ;; one pass: word k / 8
  (loop $word
    (local.set $o (i32.add (global.get $TWRK4) (local.get $k)))
    (f64.store offset=0xF00 (local.get $o)  ;; PQ
      (f64.add (f64.add (f64.load offset=0xDC0 (local.get $o)) (f64.load offset=0xE90 (local.get $o)))  ;; S, B
        (f64.mul (local.get $g) (f64.load offset=0xDF0 (local.get $o)))))  ;; D
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $word (i32.lt_u (local.get $k) (i32.const 48)))))

;; $t_growth() -> f64: the last state's two arms' growths together, bohr. Reads SA.
(func $t_growth (result f64)
  (f64.add (f64.load offset=0xD48 (global.get $TWRK4)) (f64.load offset=0xD50 (global.get $TWRK4))))

;; $t_give(p, g) -> f64: WHAT g TIMES A PULL GIVES at the last state: the sum over k of ((g p_k) d_k) + ((0.5
;; (g p_(3 + k))) q_k) (referee `Shared::give`).
;;   p: three slopes and three curves. Result: hartree. Reads SA.
(func $t_give (param $p i32) (param $g f64) (result f64)
  (local $k i32) (local $o i32) (local $give f64)
  ;; one pass: coordinate k / 8
  (loop $coordinate
    (local.set $o (i32.add (global.get $TWRK4) (local.get $k)))
    (local.set $give
      (f64.add (local.get $give)
        (f64.add
          (f64.mul (f64.mul (local.get $g) (f64.load offset=0 (i32.add (local.get $p) (local.get $k))))
            (f64.load offset=0xD48 (local.get $o)))
          (f64.mul
            (f64.mul (f64.const 0.5)
              (f64.mul (local.get $g) (f64.load offset=24 (i32.add (local.get $p) (local.get $k)))))
            (f64.load offset=0xD60 (local.get $o))))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $coordinate (i32.lt_u (local.get $k) (i32.const 24))))
  (local.get $give))

;; $t_gain() -> f64 (export "t_gain"): THE SHARED ANSWER OF THE MOLECULE (SHARED.md B5; referee `Shared::t_gain`): the
;; states in S, in S + B and in (S + B) + (g D), g the arms' growth in the second over that in the first; the spread's
;; own part, (A20(S + B) - A20(S)) - (0.5 what B gives there), into SA word 48; what g D gives at the third state, and
;; $t_once of them. Result: G, hartree; 0.0 with code 5 where S4m's head does not stand, 14 where e is past a half.
;; Reads SA. Writes PQ, SA and what $t_a20 does.
(func $t_gain (export "t_gain") (result f64)
  (local $a f64) (local $b f64) (local $x f64) (local $g f64)
  (if (call $t_headless) (then (return (f64.const 0.0))))
  (local.set $a (call $t_a20 (i32.add (global.get $TWRK4) (i32.const 0xDC0))))  ;; S
  (local.set $x (call $t_growth))
  (call $t_fixed)
  (call $t_both (f64.const 0.0))
  (local.set $b (call $t_a20 (i32.add (global.get $TWRK4) (i32.const 0xF00))))  ;; PQ
  (f64.store offset=0xEC0 (global.get $TWRK4)  ;; SA word 48
    (f64.sub (f64.sub (local.get $b) (local.get $a))
      (f64.mul (f64.const 0.5)
        (call $t_give (i32.add (global.get $TWRK4) (i32.const 0xE90)) (f64.const 1.0)))))  ;; B
  (local.set $a (local.get $b))
  (local.set $g (f64.div (call $t_growth) (local.get $x)))
  (local.set $x (call $t_growth))
  (f64.store offset=0xEC8 (global.get $TWRK4) (local.get $g))
  (call $t_both (local.get $g))
  (local.set $b (call $t_a20 (i32.add (global.get $TWRK4) (i32.const 0xF00))))  ;; PQ
  (call $t_once (local.get $a) (local.get $b)
    (call $t_give (i32.add (global.get $TWRK4) (i32.const 0xDF0)) (local.get $g))  ;; D
    (local.get $x) (call $t_growth)))

;; $t_turn(f) -> f64 (export "t_turn"): WHAT THE TURNING'S PULL ADDS (SHARED.md B6; referee `Shared::t_turn`): T is -f
;; on the two arms' slopes. With U = (S + B) + D, (A20(U + T) - A20(U)) - A20(T), hartree.
;;   f: the outward pull on each arm, hartree a bohr. Result: 0.0 with code 5 where S4m's head does not stand. Reads
;; SA. Writes PQ, SA words 0 to 6 and 13 to 15, and what $t_a20 does.
(func $t_turn (export "t_turn") (param $f f64) (result f64)
  (local $b f64) (local $c f64) (local $t f64) (local $p i32) (local $o i32)
  (if (call $t_headless) (then (return (f64.const 0.0))))
  (local.set $p (i32.add (global.get $TWRK4) (i32.const 0xF00)))  ;; PQ
  (local.set $f (f64.neg (local.get $f)))
  (call $t_fixed)
  (call $t_both (f64.const 1.0))
  (local.set $b (call $t_a20 (local.get $p)))
  (f64.store offset=0 (local.get $p) (f64.add (f64.load offset=0 (local.get $p)) (local.get $f)))
  (f64.store offset=8 (local.get $p) (f64.add (f64.load offset=8 (local.get $p)) (local.get $f)))
  (local.set $c (call $t_a20 (local.get $p)))
  (call $m_zero (local.get $p) (i32.const 48))
  (f64.store offset=0 (local.get $p) (local.get $f))
  (f64.store offset=8 (local.get $p) (local.get $f))
  (local.set $t (call $t_a20 (local.get $p)))
  (local.set $o (i32.add (global.get $TWRK4) (i32.const 0xDA8)))  ;; SA word 13
  (f64.store offset=0 (local.get $o) (local.get $c))
  (f64.store offset=8 (local.get $o) (local.get $t))
  (local.set $t (f64.sub (f64.sub (local.get $c) (local.get $b)) (local.get $t)))
  (f64.store offset=16 (local.get $o) (local.get $t))
  (local.get $t))

;; $t_said(k) -> f64 (export "t_said"): said word k, shared4.rs part 2; past 49, 0.0 and code 6. Reads SA.
(func $t_said (export "t_said") (param $k i32) (result f64)
  (if (i32.ge_u (local.get $k) (i32.const 50))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (f64.const 0.0))))
  (f64.load offset=0xD40 (i32.add (global.get $TWRK4) (i32.shl (local.get $k) (i32.const 3)))))

;; ---------------------------------------------------------------------------------------------
;; a molecule's words (shared4.rs, part 7)

;; $t_join(at, x): x joins the word at byte at of the work area. No result.
(func $t_join (param $at i32) (param $x f64)
  (local.set $at (i32.add (global.get $TWRK4) (local.get $at)))
  (f64.store offset=0 (local.get $at) (f64.add (f64.load offset=0 (local.get $at)) (local.get $x))))

;; $t_open() -> i32 (export "t_open"): A MOLECULE BEGINS: S4m's sums, S, D with its parts, the words and the count of
;; rows go to 0 (referee `Shared::t_open`). Result: 0. Writes SU, ST, SA from word 16.
(func $t_open (export "t_open") (result i32)
  (drop (call $a_open))
  (call $m_zero (i32.add (global.get $TWRK4) (i32.const 0xDC0)) (i32.const 272))
  (i32.const 0))

;; $t_pair(i) -> f64 (export "t_pair"): ONE NEIGHBOUR'S PULL JOINS, and what the water answers it alone joins the
;; pairs' words (referee `Shared::t_pair`). Result and refusals: a_pair's. Writes what a_pair does, SA.
(func $t_pair (export "t_pair") (param $i i32) (result f64)
  (local $was i32) (local $a f64)
  (local.set $was (i32.load offset=0x9E48 (global.get $MWRK4)))  ;; ST's count
  (local.set $a (call $a_pair (local.get $i)))
  (if (i32.ne (i32.load offset=0x9E48 (global.get $MWRK4)) (local.get $was))
    (then
      (call $t_join (i32.const 0xE60) (local.get $a))
      (call $t_join (i32.const 0xE78) (f64.const 1.0))))
  (local.get $a))

;; $t_three(row, far) -> f64: THE WORD OF WATER 0 OF A TRIPLE in its two parts, at TW (referee `Shared::three`). With
;; p1 and p2 the pulls by its waters 1 and 2, o the own pull, q = (p1 + p2) + o: two = (A(p1 + p2) - A(p1)) - A(p2),
;; own = A(q) - A(p1 + p2). With far other than 0: q = p1 + o, two = 0.0, own = A(q) - A(p1).
;;   row: 27 coordinates. Result: S4m's word of the triple, (A(q) - A(p1)) - A(p2), or A(q) - A(p1) with far.
;; Reads LN, RSUM4, MNUM4. Writes what $sf_threes and r_pull do, ZE, ZO, OW, PQ, P1, P2, TW.
(func $t_three (param $row i32) (param $far i32) (result f64)
  (local $w i32) (local $o i32) (local $k i32) (local $t f64) (local $q f64) (local $a f64) (local $b f64)
  (call $sf_threes (local.get $row))
  (call $r_pulls (i32.const 3))
  (local.set $w (global.get $MWRK4))
  (call $m_copy (i32.add (local.get $w) (i32.const 0x9DC0)) (call $r_lot (i32.const 0) (i32.const 0))
    (i32.const 48))  ;; P1
  (call $m_copy (i32.add (local.get $w) (i32.const 0x9E00)) (call $r_lot (i32.const 0) (i32.const 1))
    (i32.const 48))  ;; P2
  (call $a_cols)
  (call $a_own)
  ;; one pass: word k / 8 of q
  (loop $word
    (local.set $o (i32.add (local.get $w) (local.get $k)))
    (local.set $t (f64.load offset=0x9DC0 (local.get $o)))  ;; P1
    (if (i32.eqz (local.get $far))
      (then (local.set $t (f64.add (local.get $t) (f64.load offset=0x9E00 (local.get $o))))))  ;; P2
    (f64.store offset=0xF00 (i32.add (global.get $TWRK4) (local.get $k))  ;; PQ
      (f64.add (local.get $t) (f64.load offset=0x9D40 (local.get $o))))  ;; OW
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $word (i32.lt_u (local.get $k) (i32.const 48))))
  (local.set $q (call $r_feel (i32.add (global.get $TWRK4) (i32.const 0xF00))))
  (local.set $a (call $r_feel (i32.add (local.get $w) (i32.const 0x9DC0))))
  (if (local.get $far)
    (then
      (local.set $t (f64.sub (local.get $q) (local.get $a)))
      (f64.store offset=0xF40 (global.get $TWRK4) (f64.const 0.0))  ;; TW, two
      (f64.store offset=0xF48 (global.get $TWRK4) (local.get $t))  ;; TW, own
      (return (local.get $t))))
  (local.set $b (call $r_feel (i32.add (local.get $w) (i32.const 0x9E00))))
  (local.set $t
    (call $r_feel
      (call $r_join (i32.add (local.get $w) (i32.const 0x9DC0)) (i32.add (local.get $w) (i32.const 0x9E00)))))
  (f64.store offset=0xF40 (global.get $TWRK4)
    (f64.sub (f64.sub (local.get $t) (local.get $a)) (local.get $b)))  ;; TW, two
  (f64.store offset=0xF48 (global.get $TWRK4) (f64.sub (local.get $q) (local.get $t)))  ;; TW, own
  (f64.sub (f64.sub (local.get $q) (local.get $a)) (local.get $b)))

;; $t_triple(i, far) -> f64 (export "t_triple"): A TRIPLE'S OWN PULL JOINS, and the two parts of its word join the
;; triples' words of two pulls and their own (referee `Shared::t_triple`). Result and refusals: a_triple's, whose sums
;; take what they take there. Writes what $t_three does, SU, ST, SA.
(func $t_triple (export "t_triple") (param $i i32) (param $far i32) (result f64)
  (local $row i32) (local $t f64)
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
  (local.set $t (call $t_three (local.get $row) (local.get $far)))
  (call $a_add (i32.add (global.get $MWRK4) (i32.const 0x9D40)))  ;; OW
  (call $a_count (local.get $t))
  (call $t_join (i32.const 0xE68) (f64.load offset=0xF40 (global.get $TWRK4)))
  (call $t_join (i32.const 0xE70) (f64.load offset=0xF48 (global.get $TWRK4)))
  (call $t_join (i32.const 0xE78) (f64.const 1.0))
  (local.get $t))

;; $t_take() -> i32 (export "t_take"): S is S4m's sum of the molecule (referee `Shared::t_take`). Result: 0. Reads SU.
(func $t_take (export "t_take") (result i32)
  (call $m_copy (i32.add (global.get $TWRK4) (i32.const 0xDC0)) (i32.add (global.get $MWRK4) (i32.const 0x9D00))
    (i32.const 48))
  (i32.const 0))

;; $t_lay(k, x) -> i32 (export "t_lay"): x is word k of S, k 0 to 5, or word k - 6 of D, k 6 to 11 (referee
;; `Shared::t_lay`). Result: 0; -1 with code 6 past them.
(func $t_lay (export "t_lay") (param $k i32) (param $x f64) (result i32)
  (if (i32.ge_u (local.get $k) (i32.const 12)) (then (return (call $s_refuse (i32.const 6)))))
  (f64.store offset=0xDC0 (i32.add (global.get $TWRK4) (i32.shl (local.get $k) (i32.const 3))) (local.get $x))
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; the line (shared4.rs, part 8)

;; $t_begin() -> i32 (export "t_begin"): the four lists are empty. Result: 0. Writes LI.
(func $t_begin (export "t_begin") (result i32)
  (call $m_zero (i32.add (global.get $TWRK4) (i32.const 0x1000)) (i32.const 672))
  (i32.const 0))

;; $t_row(which, y, a, b, c) -> i32 (export "t_row"): A MOLECULE'S NUMBER JOINS A LIST on x = (1.0, a, b, c): row i of
;; the list takes x_i x_j in its first four words and x_i y in its fifth (referee `Shared::t_row`).
;;   which: 0 the level's, 1 the shared answer's, 2 the turning's, 3 the spread's. y: the number. a, b, c: the
;;   pairs' words, the triples' of two pulls, their own. Result: 0; -1 with code 6 for another list. Writes LI, PQ.
(func $t_row (export "t_row") (param $which i32) (param $y f64) (param $a f64) (param $b f64) (param $c f64)
  (result i32)
  (local $l i32) (local $i i32) (local $j i32) (local $x i32) (local $f f64)
  (if (i32.ge_u (local.get $which) (i32.const 4)) (then (return (call $s_refuse (i32.const 6)))))
  (local.set $l
    (i32.add (i32.add (global.get $TWRK4) (i32.const 0x1000)) (i32.mul (local.get $which) (i32.const 168))))
  (local.set $x (i32.add (global.get $TWRK4) (i32.const 0xF00)))  ;; PQ: x, y
  (f64.store offset=0 (local.get $x) (f64.const 1.0))
  (f64.store offset=8 (local.get $x) (local.get $a))
  (f64.store offset=16 (local.get $x) (local.get $b))
  (f64.store offset=24 (local.get $x) (local.get $c))
  (f64.store offset=32 (local.get $x) (local.get $y))
  ;; one pass: row i / 8, its words from l on
  (loop $row
    (local.set $f (f64.load offset=0 (i32.add (local.get $x) (local.get $i))))
    (local.set $j (i32.const 0))
    ;; one pass: word j / 8
    (loop $word
      (f64.store offset=0 (local.get $l)
        (f64.add (f64.load offset=0 (local.get $l))
          (f64.mul (local.get $f) (f64.load offset=0 (i32.add (local.get $x) (local.get $j))))))
      (local.set $l (i32.add (local.get $l) (i32.const 8)))
      (local.set $j (i32.add (local.get $j) (i32.const 8)))
      (br_if $word (i32.lt_u (local.get $j) (i32.const 40))))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $row (i32.lt_u (local.get $i) (i32.const 32))))
  (f64.store offset=0 (local.get $l) (f64.add (f64.load offset=0 (local.get $l)) (f64.const 1.0)))
  (i32.const 0))

;; $t_least(l, b) -> i32: THE FOUR NUMBERS of the list at l, into b, by elimination (referee `Shared::least`). The
;; diagonal of LW stands 48 bytes apart. Result: 1; 0 for under four rows or a pivot that is not over 0.0. Writes LW.
(func $t_least (param $l i32) (param $b i32) (result i32)
  (local $n i32) (local $i i32) (local $j i32) (local $k i32) (local $f f64) (local $s f64)
  (if (i32.eqz (f64.ge (f64.load offset=160 (local.get $l)) (f64.const 4.0))) (then (return (i32.const 0))))
  (local.set $n (i32.add (global.get $TWRK4) (i32.const 0x1500)))  ;; LW
  (call $m_copy (local.get $n) (local.get $l) (i32.const 160))
  ;; one pass: column j
  (loop $column
    (if (i32.eqz (f64.gt (f64.load offset=0 (i32.add (local.get $n) (i32.mul (local.get $j) (i32.const 48))))
          (f64.const 0.0)))
      (then (return (i32.const 0))))
    (local.set $i (i32.add (local.get $j) (i32.const 1)))
    (block $done
      ;; one pass: row i past j
      (loop $row
        (br_if $done (i32.ge_u (local.get $i) (i32.const 4)))
        (local.set $f
          (f64.div
            (f64.load offset=0
              (i32.add (local.get $n)
                (i32.add (i32.mul (local.get $i) (i32.const 40)) (i32.shl (local.get $j) (i32.const 3)))))
            (f64.load offset=0 (i32.add (local.get $n) (i32.mul (local.get $j) (i32.const 48))))))
        (local.set $k (local.get $j))
        ;; one pass: word k from j on, the fifth with them
        (loop $word
          (f64.store offset=0
            (i32.add (local.get $n)
              (i32.add (i32.mul (local.get $i) (i32.const 40)) (i32.shl (local.get $k) (i32.const 3))))
            (f64.sub
              (f64.load offset=0
                (i32.add (local.get $n)
                  (i32.add (i32.mul (local.get $i) (i32.const 40)) (i32.shl (local.get $k) (i32.const 3)))))
              (f64.mul (local.get $f)
                (f64.load offset=0
                  (i32.add (local.get $n)
                    (i32.add (i32.mul (local.get $j) (i32.const 40)) (i32.shl (local.get $k) (i32.const 3))))))))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br_if $word (i32.lt_u (local.get $k) (i32.const 5))))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $row)))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $column (i32.lt_u (local.get $j) (i32.const 4))))
  ;; one pass: number i, from the last down
  (loop $back
    (local.set $i (i32.sub (local.get $i) (i32.const 1)))
    (local.set $s (f64.const 0.0))
    (local.set $k (i32.add (local.get $i) (i32.const 1)))
    (block $all
      ;; one pass: a number k that stands
      (loop $term
        (br_if $all (i32.ge_u (local.get $k) (i32.const 4)))
        (local.set $s
          (f64.add (local.get $s)
            (f64.mul
              (f64.load offset=0
                (i32.add (local.get $n)
                  (i32.add (i32.mul (local.get $i) (i32.const 40)) (i32.shl (local.get $k) (i32.const 3)))))
              (f64.load offset=0 (i32.add (local.get $b) (i32.shl (local.get $k) (i32.const 3)))))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $term)))
    (f64.store offset=0 (i32.add (local.get $b) (i32.shl (local.get $i) (i32.const 3)))
      (f64.div
        (f64.sub (f64.load offset=32 (i32.add (local.get $n) (i32.mul (local.get $i) (i32.const 40)))) (local.get $s))
        (f64.load offset=0 (i32.add (local.get $n) (i32.mul (local.get $i) (i32.const 48))))))
    (br_if $back (local.get $i)))
  (i32.const 1))

;; $t_line(f, r2, r3, v) -> i32 (export "t_line"): THE LINE AND ITS RECORD (SHARED.md B7; referee `Shared::t_line`):
;; the four lists' four numbers, each, and ((level + shared) + turning) + spread; f is the turning's slope that the
;; third list stands on, and r2, r3 and v the spread's numbers that the fourth does.
;; Result: 0; -1 with code 5 where a list has no line, and the record is what it was. Writes LW, BE, TNUM4.
(func $t_line (export "t_line") (param $f f64) (param $r2 f64) (param $r3 f64) (param $v f64) (result i32)
  (local $w i32) (local $b i32) (local $k i32) (local $n i32)
  (local.set $b (i32.add (global.get $TWRK4) (i32.const 0x12C0)))  ;; BE
  ;; one pass: list w
  (loop $list
    (if (i32.eqz
          (call $t_least
            (i32.add (i32.add (global.get $TWRK4) (i32.const 0x1000)) (i32.mul (local.get $w) (i32.const 168)))
            (i32.add (local.get $b) (i32.shl (local.get $w) (i32.const 5)))))
      (then (return (call $s_refuse (i32.const 5)))))
    (local.set $w (i32.add (local.get $w) (i32.const 1)))
    (br_if $list (i32.lt_u (local.get $w) (i32.const 4))))
  (local.set $n (global.get $TNUM4))
  ;; one pass: number k / 8
  (loop $number
    (f64.store offset=8 (i32.add (local.get $n) (local.get $k))
      (f64.add
        (f64.add
          (f64.add (f64.load offset=0 (i32.add (local.get $b) (local.get $k)))
            (f64.load offset=32 (i32.add (local.get $b) (local.get $k))))
          (f64.load offset=64 (i32.add (local.get $b) (local.get $k))))
        (f64.load offset=96 (i32.add (local.get $b) (local.get $k)))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $number (i32.lt_u (local.get $k) (i32.const 32))))
  (call $m_copy (i32.add (local.get $n) (i32.const 40)) (local.get $b) (i32.const 128))
  (f64.store offset=168 (local.get $n) (local.get $f))
  (f64.store offset=176 (local.get $n) (local.get $r2))
  (f64.store offset=184 (local.get $n) (local.get $r3))
  (f64.store offset=192 (local.get $n) (local.get $v))
  (i64.store offset=0 (local.get $n) (i64.const 1))
  (i64.store offset=200 (local.get $n) (call $t_hash))
  (i32.const 0))

;; $t_by(a, b, c) -> f64 (export "t_by"): THE LINE ON A MOLECULE'S WORDS, hartree: ((n0 + (n1 a)) + (n2 b)) + (n3 c)
;; (referee `Shared::t_by`). 0.0 with code 5 where no line stands. Reads TNUM4.
(func $t_by (export "t_by") (param $a f64) (param $b f64) (param $c f64) (result f64)
  (local $n i32)
  (local.set $n (global.get $TNUM4))
  (if (i32.eqz (i32.and (i32.load offset=0 (local.get $n)) (i32.const 1)))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (f64.const 0.0))))
  (f64.add
    (f64.add (f64.add (f64.load offset=8 (local.get $n)) (f64.mul (f64.load offset=16 (local.get $n)) (local.get $a)))
      (f64.mul (f64.load offset=24 (local.get $n)) (local.get $b)))
    (f64.mul (f64.load offset=32 (local.get $n)) (local.get $c))))

;; ---------------------------------------------------------------------------------------------
;; the words of rows (shared4.rs, part 9)

;; $t_apart(row, a, b) -> f64: the oxygens of a row's waters a and b apart, bohr (referee `Shared::apart`). Writes
;; RO's last three words.
(func $t_apart (param $row i32) (param $a i32) (param $b i32) (result f64)
  (local $t i32)
  (local.set $t (i32.add (global.get $TWRK4) (i32.const 0x14E8)))
  (call $uf_less (i32.add (local.get $row) (i32.mul (local.get $b) (i32.const 72)))
    (i32.add (local.get $row) (i32.mul (local.get $a) (i32.const 72))) (local.get $t))
  (f64.sqrt (call $uf_dot (local.get $t) (local.get $t))))

;; $t_formed(row): A TRIPLE'S TWO PARTS BY S4R'S WORD, at TW: over the waters, what each answers to both others less
;; to each alone, and S4r's own form (referee `Shared::formed`). No result. Reads LN.
(func $t_formed (param $row i32)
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
  (f64.store offset=0xF40 (global.get $TWRK4) (local.get $s))
  (f64.store offset=0xF48 (global.get $TWRK4) (call $r_by (i32.add (global.get $RWRK4) (i32.const 0x3800)))))  ;; ZT

;; $t_pulled(row): A TRIPLE'S TWO PARTS BY ITS WATERS' OWN PULLS, at TW, summed over the waters that have the triple
;; among their rows (referee `Shared::pulled`): water w with its others a < b first in RO, the nearer than 14 bohr
;; before the other, and far where one of them is no neighbour of w. No result. Writes RO and what $t_three does.
(func $t_pulled (param $row i32)
  (local $w i32) (local $a i32) (local $b i32) (local $k i32) (local $to_a i32) (local $to_b i32) (local $r i32)
  (local $two f64) (local $own f64)
  (local.set $r (i32.add (global.get $TWRK4) (i32.const 0x1400)))  ;; RO
  ;; one pass: water w
  (loop $water
    (local.set $a (i32.eqz (local.get $w)))
    (local.set $b (select (i32.const 1) (i32.const 2) (i32.eq (local.get $w) (i32.const 2))))
    (local.set $to_a (f64.lt (call $t_apart (local.get $row) (local.get $w) (local.get $a)) (f64.const 14.0)))
    (local.set $to_b (f64.lt (call $t_apart (local.get $row) (local.get $w) (local.get $b)) (f64.const 14.0)))
    (if (i32.or (i32.and (local.get $to_a) (local.get $to_b))
          (i32.and (i32.or (local.get $to_a) (local.get $to_b))
            (f64.lt (call $t_apart (local.get $row) (local.get $a) (local.get $b)) (f64.const 14.0))))
      (then
        (if (i32.eqz (local.get $to_a))
          (then
            (local.set $k (local.get $a))
            (local.set $a (local.get $b))
            (local.set $b (local.get $k))))
        (call $m_copy (local.get $r) (i32.add (local.get $row) (i32.mul (local.get $w) (i32.const 72)))
          (i32.const 72))
        (call $m_copy (i32.add (local.get $r) (i32.const 72))
          (i32.add (local.get $row) (i32.mul (local.get $a) (i32.const 72))) (i32.const 72))
        (call $m_copy (i32.add (local.get $r) (i32.const 144))
          (i32.add (local.get $row) (i32.mul (local.get $b) (i32.const 72))) (i32.const 72))
        (drop
          (call $t_three (local.get $r) (i32.eqz (i32.and (local.get $to_a) (local.get $to_b)))))
        (local.set $two (f64.add (local.get $two) (f64.load offset=0xF40 (global.get $TWRK4))))
        (local.set $own (f64.add (local.get $own) (f64.load offset=0xF48 (global.get $TWRK4))))))
    (local.set $w (i32.add (local.get $w) (i32.const 1)))
    (br_if $water (i32.lt_u (local.get $w) (i32.const 3))))
  (f64.store offset=0xF40 (global.get $TWRK4) (local.get $two))
  (f64.store offset=0xF48 (global.get $TWRK4) (local.get $own)))

;; $t_words(n, form) -> i32 (export "t_words"): THE ARMS' WORD OF EACH ROW of the room's first n by the line, hartree,
;; @224 (SHARED.md B8; referee `Shared::t_words`), and its parts: a pair's answers @232 with 0.0 @240, a triple's word
;; of two pulls @232 and its own @240.
;;   form: 0 a triple's parts by its waters' own pulls, 1 by S4r's word. A pair that its waters do not answer, at 30
;;   kJ/mol and over @216 or from 14 bohr on, keeps S4r's word.
;; Result: 0; -1 with code 12 for rows past the room's, 6 for another form, 5 where the line, S4m's record or a form
;; of S4r's does not stand; then no row is written. Writes what $t_three and r_words do.
(func $t_words (export "t_words") (param $n i32) (param $form i32) (result i32)
  (local $row i32) (local $end i32) (local $a f64) (local $b f64) (local $x f64)
  (if (i32.gt_u (local.get $n) (i32.const 2048)) (then (return (call $s_refuse (i32.const 12)))))
  (if (i32.ge_u (local.get $form) (i32.const 2)) (then (return (call $s_refuse (i32.const 6)))))
  (if (i32.or
        (i32.or (i32.eqz (i32.and (i32.load offset=0 (global.get $TNUM4)) (i32.const 1)))
          (i32.ne (i32.and (i32.load offset=0 (global.get $MNUM4)) (i32.const 3)) (i32.const 3)))
        (call $r_lacks (select (i32.const 0x7FFFF0) (i32.const 0x3FFFF0) (local.get $form))))
    (then (return (call $s_refuse (i32.const 5)))))
  (call $r_sums)
  (call $uf_lines (global.get $RNUM4))
  (local.set $row (global.get $SROWS5))
  (local.set $end (i32.add (local.get $row) (i32.shl (local.get $n) (i32.const 8))))
  (block $done
    ;; one pass: a row's word
    (loop $next
      (br_if $done (i32.ge_u (local.get $row) (local.get $end)))
      (if (call $r_two (local.get $row))
        (then
          (local.set $a (call $r_word2 (local.get $row)))
          (local.set $b (f64.const 0.0))
          (local.set $x (local.get $a))
          (if (i32.eqz
                (i32.or
                  (f64.ge (f64.load offset=216 (local.get $row)) (f64.div (f64.const 30.0) (global.get $S_KJ)))
                  (f64.ge (call $t_apart (local.get $row) (i32.const 0) (i32.const 1)) (f64.const 14.0))))
            (then (local.set $x (f64.mul (f64.load offset=16 (global.get $TNUM4)) (local.get $a))))))
        (else
          (if (local.get $form)
            (then (call $t_formed (local.get $row)))
            (else (call $t_pulled (local.get $row))))
          (local.set $a (f64.load offset=0xF40 (global.get $TWRK4)))  ;; TW
          (local.set $b (f64.load offset=0xF48 (global.get $TWRK4)))
          (local.set $x
            (f64.add (f64.mul (f64.load offset=24 (global.get $TNUM4)) (local.get $a))
              (f64.mul (f64.load offset=32 (global.get $TNUM4)) (local.get $b))))))
      (f64.store offset=224 (local.get $row) (local.get $x))
      (f64.store offset=232 (local.get $row) (local.get $a))
      (f64.store offset=240 (local.get $row) (local.get $b))
      (local.set $row (i32.add (local.get $row) (i32.const 256)))
      (br $next)))
  (i32.const 0))

;; $t_number(i) -> f64 (export "t_number"): word i of the record before its digest, i under 25; past it 0.0 and code 6
;; (referee `Shared::t_number`). Reads TNUM4.
(func $t_number (export "t_number") (param $i i32) (result f64)
  (if (i32.ge_u (local.get $i) (i32.const 25))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (f64.const 0.0))))
  (f64.load offset=0 (i32.add (global.get $TNUM4) (i32.shl (local.get $i) (i32.const 3)))))

;; $t_hash() -> i64 (export "t_hash"): THE SEAL FORMED AGAIN: the FNV-1a 64 of the 200 bytes before the digest
;; (referee `Shared::t_hash`). Reads TNUM4.
(func $t_hash (export "t_hash") (result i64)
  (call $m_fnv (global.get $TNUM4) (i32.const 200)))
