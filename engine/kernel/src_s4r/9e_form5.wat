;; =====================================================================================================
;; 9e_form5.wat -- tier S4r, the forming, of the fine law's numbers and of the arms' pulls.
;; =====================================================================================================
;;
;; A FORK of src_s5s/9e_form5.wat for the module kernel_s4r.wasm (briefs/PULLS.md, brief 32, B1 and B5). It has the
;; kinds 4 to 22 past S5s's four: 4 + 6 p + t for the part p and the target t of a neighbour's pull, and 22 for the
;; own word of three waters. Their head, columns, targets and numbers are 9r_pulls4.wat's. S5s's kinds have S5s's
;; bits: what changes for them is no operation. A width is rounded up to the next four with columns of 0.0, which
;; move no other number's bits. The header of S5s's text follows (briefs/FINE.md B7 and B9 to B11).
;;
;; WHAT IT IS (the frame's words).
;;   A few water molecules close together do not pull as each two alone would. A long list holds threes of molecules
;;   and pairs of them, each with the part that a simpler rule misses. A host hands the list over a room at a time,
;;   and this fragment finds the numbers of one rule that gives those parts back. It keeps every tenth row aside,
;;   finds the numbers from the others, and asks how far off they are on the row that it kept. What is left out so
;;   says how much each kind of row counts in the next pass. At the end one record holds the numbers, with a seal.
;;
;; WHY IT EXISTS.
;;   No number of law 7 is typed (briefs/FINE.md, brief 31): the kernel forms them from rows that it solved. Tests S2,
;;   S3, S7 and S8, gate5s.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms join to make a molecule."
;;   Straight line steps: none. Nothing here is drawn.
;;
;; LEAN.
;;   None: the forming is arithmetic on rows handed over and claims no theorem.
;;
;; SPEC.    engine/kernel/briefs/FINE.md, B4 to B11.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/form5.rs, whose first lines number the parts that the comments
;;          name: `gather`, `triple`, `pair`, `deep`, and `Form`, the calls. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $SROWS5  0xCFA0000, 2,048 rows of 256 bytes, the room (ROOM). A row: the sites O, H, H of each molecule from @0,
;;            x, y, z each, 18 or 27 f64, bohr; its line f64 @216 and its second word @224, hartree; how many such a
;;            molecule meets f64 @232; its draw i32 @240, 0 to 31; its flag i32 @244, whose low two bits are 0 for a
;;            row alone, 1 and 2 for the two spreads of a twin, next to each other in one room, plus 4 where the
;;            second word stands; the logarithm of the twin's two spreads f64 @248. s_head reads the head of a record
;;            from it.
;;   $SW5     0xAF67000, from @512: i32 a head stands @512, 1 S5s's and 2 the pulls', a bit a kind that is formed
;;            @516, the open kind @520, its pass @524, its stage @528 (0 closed, 1 the sums, 2 the reading, 3 the
;;            deep triples), the rows @532, the units @536 and the twins @540 of the sums, the rows @544 and the
;;            units @548 of the reading, a bit a ridge that stands @552, the numbers @556; f64 the ratio mu @560, C6'
;;            @568, the six sums of its line @576. The refusals @0 and why @4 are 9l_law7.wat's.
;;   $SFOLD5  0xD020000, squares in tiles, 0x230000 bytes a one: ten folds (SQF) @0, their sum (TOT) @0x15E0000, one
;;            scaled (SCA) @0x1810000, one under the factor (WRK) @0x1A40000; the factor by columns (LRO) @0x1C80000,
;;            752 f64 a column.
;;   $SWORK5  0xFC20000, the work, laid below.
;;   Written but owned by others: $SNUM5, the record of numbers (9l_law7.wat); the work of S5u's lines in $UWORK5, LN
;;   to PT (9f_fit5u.wat); two frames in $YSCR5 (9q_fit5y.wat).
;;   Read but owned by others: the walls of the bank's record 1, $LBANK5 @528 (9k_law5.wat).
;;
;; THE WORK AREA, in bytes from $SWORK5.
;;
;;   at        name  f64        holds
;;   0x000000  PAN   188*412*4  a panel: tile j of 412 lines, 13,184 bytes, for each j
;;   0x260000  NEG   188*44*4   a block of the factor's columns as lines, with the other sign
;;   0x2A8000  POS   188*44*4   the same with its own
;;   0x300000  LIQ   32*10*794  a draw, a fold: the push of the liquid, 396 columns and the right side; the energy
;;   0x500000  DV    10*752     the scales' sums of a fold
;;   0x510000  SC    752        the scales, 1.0 past the last column
;;   0x520000  XS    10*748*4   the answer without a fold: four ridges a number
;;   0x560000  XV    752        an answer
;;   0x562000  Z0    752        a row's columns; Z1 at 0x564000 its twin's
;;   0x566000  GA    6*68       what a gathers of b and b of a, for the pairs 01, 02 and 12
;;   0x567000  FA    2*68       a pair's, its plain places switched
;;   0x567800  CO    20         a pair's contacts; ER at 0x5678A0, two rows' errors at four ridges and their factors
;;   0x567900  TM    52         small sums
;;   0x567C00  PA    8          a row's parts: the charges, the walls, the bending, what the near third leaves past 12
;;                              bohr, v6, the oxygens' distance, the line, the factor
;;   0x568000  RC    3172       the forming's own record, as SNUM5 is laid
;;   0x570000  ST    1220       by shell the rows @0, those whose factor is over a half @96, the sizes @192 and the
;;                              lines' @288; the twins a draw @384, its noise, push and energy @640, its twins a fold
;;                              @1152; four ridges a word: by shell the squares with the factor @4096 and without
;;                              @4480, the twins' sums @4864 and differences @5248; the weighed square @5632; a draw's
;;                              energy, its square, its push, its square @5664
;;   0x574000  UN    2048*2     a room's units: a row's place, 1 for a twin, the fold, i32
;;   0x57C000  LE    256        what s_left reads, 64 a kind
;;   0x580000  DR    2048*32    the deep triples
;;
;; CALLS.     99_water5.wat: $m_zero, $m_copy. 9k_law5.wat: $l_exp. 9q_fit5y.wat: $yf_contacts, $yf_weight,
;;            $yf_square. 9f_fit5u.wat: $uf_dot, $uf_less, $uf_join, $uf_lines, $uf_body, $uf_cloud, $uf_potential,
;;            $uf_switch, $uf_meet, $uf_bent, $uf_bent_third. 9l_law7.wat: $s_refuse, $s_seal. 9r_pulls4.wat:
;;            $r_many, $r_from, $r_line, $r_seal.
;; CALLED BY. The host. 9r_pulls4.wat: $sf_threes, $sf_thirds, $sf_gather, $sf_finer, $sf_times, $sf_near, $sf_shell.
;;
;; EXPORTS (GLOSSARY).
;;   s_room        where rows are laid
;;   s_head        a forming begins with the head that stands in the room; 0
;;   s_open        a pass of a kind opens; 0, or -1
;;   s_sum         the room's rows join the pass's sums; 0, or -1
;;   s_close       the sums stand and the fits of the ten folds are made; 0, or -1
;;   s_read        what the fits leave out of the room's rows; 0, or -1
;;   s_form        the numbers of the kind join the record; 0, or -1
;;   s_sixth       C6 of the open pass
;;   s_ninth       C9 by the deep triples' line
;;   s_left        word i of what a forming tells, 64 a kind. 0 the rows, 1 the twins, 2 the ridge, 3 its place, 4 mu
;;                 of the last pass, 5 the ratio that its own errors have, 6 the root mean square of the weighed
;;                 errors left out, 7 the rows whose factor is over a half; 8 to 19 the shells' errors left out over
;;                 those rows, 20 to 31 those rows, 32 to 43 the shells' lines, kJ/mol; 44 to 47 the weighed mean
;;                 squares of the ridges; 48 and 49 what the errors left out hold of a molecule's energy and its
;;                 doubt, kJ/mol, 50 and 51 of the push, MPa; 52 and 53 C6' and C6. Of the deep triples: 0 the rows, 1
;;                 C9, 2 its doubt, 3 the error left, 4 the lines' size, kJ/mol, 5 b
;;   s_two, s_three   law 7's own reading of a row of the room, a pair and a triple
;; THE ORDER OF CALLS. s_head; for each kind, 0 first and 3 last, passes 0 to 3: s_open, s_sum for each room, s_close,
;;   s_read for each room again; then s_form. Kind 2: s_open, s_sum of one room, s_ninth.
;;
;; CERTIFIED. No integer and no rational is claimed. S5S_RESULTS.md; pins5s.json, `forming`; gate5s.mjs.
;; THE CONTRACT A REVIEWER MUST NOT BREAK. The place of a parenthesis; a sum starts at +0.0 and takes its terms in
;;   rising order; two lanes hold two whole sums, never two parts of one. So the size of a panel, of a tile and of a
;;   block moves no bit. A refused call leaves SNUM5 as it stands.
;; CONSTANTS.
;;   6,016, 13,184, 24,064, 23,936   bytes of 752 f64; of a tile's 412 lines, for a room's units of one fold make 410
;;           at most; of four rows of 752 f64; of 748 numbers at four ridges.
;;   3,176, 6,352   bytes of a pair's 396 columns with the right side, and of two such rows.
;;   0x230000   a square's room: 187 (187 + 3) / 2 tiles of 128 bytes are 2,273,920.
;;   0x1.0ef050bd3bd7ap-1 = 0.529177210903   angstrom in a bohr. 0x1.6a09e667f3bcdp-1 = 2^(-1/2).
;;   0.6, 1.5, 3.6   the rate of the contacts and of the turnings, the second contacts' rate and where they are 1,
;;   bohr. 100.0, 300.0   the sources' columns, as k is asked for in the record. 9.0   the finer pull's length, bohr.
;;   8, 12, 14, 17   bohr: a contact's reach, the start and the end of the oxygens' switch, where C6 is read from.
;;   2.6 to 7.4, 2.9 to 5.6   the shells' edges, angstrom. 20.0   the fewest twins of a draw whose sums are held. 10.0
;;           how much more than its own noise such a sum counts. 19.6   MPa in a kJ/mol of the push's word.
;; =====================================================================================================

;; kJ/mol in a hartree, 2625.499639479163
(global $S_KJ f64 (f64.const 0x1.482ffd0beed97p+11))

;; ---------------------------------------------------------------------------------------------
;; what a molecule gathers of one other (form5.rs, part 2)

;; $sf_second(a, b, va, vb): THE HYDROGENS OF a AT THE OXYGEN OF b at the second size, those under 8 bohr (referee
;; `second`): into va the given, places 13 to 15, 36 to 38 and 55; into vb the taken, 16 to 18, 39 and 54.
;;   a, b: two molecules as $uf_body lays them. va, vb: 68 f64 each. No result. Reads LN. Writes TM.
;; Must not break: hydrogen 1 first; hydrogen 2 has the sign -1 in the places that are a difference.
(func $sf_second (param $a i32) (param $b i32) (param $va i32) (param $vb i32)
  (local $h i32) (local $d i32) (local $sign f64) (local $len f64) (local $t f64) (local $c f64) (local $p f64)
  (local.set $d (i32.add (global.get $SWORK5) (i32.const 0x567900)))  ;; TM
  (local.set $sign (f64.const 1.0))
  (local.set $h (i32.add (local.get $a) (i32.const 24)))
  ;; one pass: the hydrogen at h
  (loop $hydrogen
    (call $uf_less (local.get $h) (local.get $b) (local.get $d))
    (local.set $len (f64.sqrt (call $uf_dot (local.get $d) (local.get $d))))
    (if (f64.lt (local.get $len) (f64.const 8.0))
      (then
        ;; the unit line, the weight, and the donor's arm
        (call $sf_times (local.get $d) (f64.div (f64.const 1.0) (local.get $len)))
        (local.set $t
          (f64.mul (call $uf_switch (local.get $len) (f64.const 6.0))
            (call $l_exp (f64.neg (f64.mul (f64.const 1.5) (f64.sub (local.get $len) (f64.const 3.6)))))))
        (call $uf_less (local.get $h) (local.get $a) (i32.add (local.get $d) (i32.const 24)))
        (call $sf_times (i32.add (local.get $d) (i32.const 24))
          (f64.load offset=24 (i32.add (global.get $UWORK5) (i32.const 0x785200))))  ;; LN
        (local.set $c
          (f64.mul (local.get $t) (f64.neg (call $uf_dot (local.get $d) (i32.add (local.get $d) (i32.const 24))))))
        (local.set $p (f64.mul (local.get $t) (call $uf_dot (local.get $d) (i32.add (local.get $b) (i32.const 192)))))
        ;; the given
        (call $uf_join (i32.add (local.get $va) (i32.const 104)) (local.get $t))
        (call $uf_join (i32.add (local.get $va) (i32.const 112)) (local.get $c))
        (call $uf_join (i32.add (local.get $va) (i32.const 120)) (local.get $p))
        (call $uf_join (i32.add (local.get $va) (i32.const 288)) (f64.mul (local.get $sign) (local.get $t)))
        (call $uf_join (i32.add (local.get $va) (i32.const 296)) (f64.mul (local.get $sign) (local.get $c)))
        (call $uf_join (i32.add (local.get $va) (i32.const 304)) (f64.mul (local.get $sign) (local.get $p)))
        (call $uf_join (i32.add (local.get $va) (i32.const 440))
          (f64.mul (local.get $t) (f64.neg (call $uf_dot (local.get $d) (i32.add (local.get $a) (i32.const 168))))))
        ;; the taken
        (call $uf_join (i32.add (local.get $vb) (i32.const 128)) (local.get $t))
        (call $uf_join (i32.add (local.get $vb) (i32.const 136)) (local.get $c))
        (call $uf_join (i32.add (local.get $vb) (i32.const 144)) (local.get $p))
        (call $uf_join (i32.add (local.get $vb) (i32.const 312))
          (f64.mul (local.get $t) (call $uf_dot (local.get $d) (i32.add (local.get $b) (i32.const 144)))))
        (call $uf_join (i32.add (local.get $vb) (i32.const 432))
          (f64.mul (local.get $t) (call $uf_dot (local.get $d) (i32.add (local.get $b) (i32.const 168)))))))
    (local.set $sign (f64.neg (local.get $sign)))
    (local.set $h (i32.add (local.get $h) (i32.const 24)))
    (br_if $hydrogen (i32.lt_u (local.get $h) (i32.add (local.get $a) (i32.const 72))))))

;; $sf_times(p, k): the three f64 at p, each times k. No result.
(func $sf_times (param $p i32) (param $k f64)
  (f64.store offset=0 (local.get $p) (f64.mul (f64.load offset=0 (local.get $p)) (local.get $k)))
  (f64.store offset=8 (local.get $p) (f64.mul (f64.load offset=8 (local.get $p)) (local.get $k)))
  (f64.store offset=16 (local.get $p) (f64.mul (f64.load offset=16 (local.get $p)) (local.get $k))))

;; $sf_slope(j, z, x, y, r) -> i32: one source's slope at the place d of TM, (((z on j's z) + (x on its x)) + (y on
;; its y)) + (r d), three f64 @24 of TM (referee `slopes`, its last line).
;;   j: the source's molecule. z, x, y, r: the four sizes. Result: where the slope stands.
(func $sf_slope (param $j i32) (param $z f64) (param $x f64) (param $y f64) (param $r f64) (result i32)
  (local $c i32) (local $d i32)
  (local.set $d (i32.add (global.get $SWORK5) (i32.const 0x567900)))  ;; TM
  ;; one pass: component c / 8
  (loop $part
    (f64.store offset=24 (i32.add (local.get $d) (local.get $c))
      (f64.add
        (f64.add
          (f64.add (f64.mul (local.get $z) (f64.load offset=192 (i32.add (local.get $j) (local.get $c))))
            (f64.mul (local.get $x) (f64.load offset=144 (i32.add (local.get $j) (local.get $c)))))
          (f64.mul (local.get $y) (f64.load offset=168 (i32.add (local.get $j) (local.get $c)))))
        (f64.mul (local.get $r) (f64.load offset=0 (i32.add (local.get $d) (local.get $c))))))
    (local.set $c (i32.add (local.get $c) (i32.const 8)))
    (br_if $part (i32.lt_u (local.get $c) (i32.const 24))))
  (i32.add (local.get $d) (i32.const 24)))

;; $sf_tells(i, k, s, v, m): a slope k on the taker's three axes: the places 24 + m, 44 + m and 59 + m of v take -(s
;; (k on z)), -(s (k on x)), -(s (k on y)) (referee `finest`, its last lines).
;;   i: the taker. k: three f64. s: the oxygens' switch. m: the source, 8 bytes a one. No result.
(func $sf_tells (param $i i32) (param $k i32) (param $s f64) (param $v i32) (param $m i32)
  (f64.store offset=192 (i32.add (local.get $v) (local.get $m))
    (f64.neg (f64.mul (local.get $s) (call $uf_dot (local.get $k) (i32.add (local.get $i) (i32.const 192))))))
  (f64.store offset=352 (i32.add (local.get $v) (local.get $m))
    (f64.neg (f64.mul (local.get $s) (call $uf_dot (local.get $k) (i32.add (local.get $i) (i32.const 144))))))
  (f64.store offset=472 (i32.add (local.get $v) (local.get $m))
    (f64.neg (f64.mul (local.get $s) (call $uf_dot (local.get $k) (i32.add (local.get $i) (i32.const 168)))))))

;; $sf_finest(i, j, s, v): THE FIELD'S SLOPES AND THE FOUR SOURCES, what i gathers of j (referee `finest` and
;; `slopes`): the places 22, 23, 43, 58 and 67 of v, and 24 to 27, 44 to 47 and 59 to 62.
;;   i, j: two molecules. s: the oxygens' switch. v: 68 f64. No result. Reads LN. Writes TM.
(func $sf_finest (param $i i32) (param $j i32) (param $s f64) (param $v i32)
  (local $d i32) (local $t i32) (local $w v128) (local $b1 f64) (local $b2 f64) (local $q f64) (local $px f64)
  (local $py f64) (local $pz f64)
  (local $zz f64) (local $xx f64) (local $xz f64) (local $yz f64) (local $xy f64)
  (local $r2 f64) (local $g2 f64) (local $g5 f64) (local $g7 f64) (local $a f64) (local $b f64) (local $h f64)
  (local $aa f64) (local $f0 f64) (local $f2 f64)
  (local.set $d (i32.add (global.get $SWORK5) (i32.const 0x567900)))  ;; TM
  ;; one pass: charge t / 24 of j at i's seat
  (loop $charge
    (call $uf_less (i32.add (local.get $i) (i32.const 72))
      (i32.add (i32.add (local.get $j) (i32.const 72)) (local.get $t))
      (local.get $d))
    (local.set $w (call $uf_cloud (call $uf_dot (local.get $d) (local.get $d))))
    (local.set $b1 (f64x2.extract_lane 0 (local.get $w)))
    (local.set $b2 (f64x2.extract_lane 1 (local.get $w)))
    ;; LQ
    (local.set $q
      (f64.load offset=0
        (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785248)) (i32.div_u (local.get $t) (i32.const 3)))))
    (local.set $px (call $uf_dot (local.get $d) (i32.add (local.get $i) (i32.const 144))))
    (local.set $py (call $uf_dot (local.get $d) (i32.add (local.get $i) (i32.const 168))))
    (local.set $pz (call $uf_dot (local.get $d) (i32.add (local.get $i) (i32.const 192))))
    (local.set $zz
      (f64.add (local.get $zz)
        (f64.mul (local.get $q)
          (f64.sub (f64.mul (local.get $b2) (f64.mul (local.get $pz) (local.get $pz))) (local.get $b1)))))
    (local.set $xx
      (f64.add (local.get $xx)
        (f64.mul (local.get $q)
          (f64.sub (f64.mul (local.get $b2) (f64.mul (local.get $px) (local.get $px))) (local.get $b1)))))
    (local.set $xz
      (f64.add (local.get $xz)
        (f64.mul (local.get $q) (f64.mul (local.get $b2) (f64.mul (local.get $px) (local.get $pz))))))
    (local.set $yz
      (f64.add (local.get $yz)
        (f64.mul (local.get $q) (f64.mul (local.get $b2) (f64.mul (local.get $py) (local.get $pz))))))
    (local.set $xy
      (f64.add (local.get $xy)
        (f64.mul (local.get $q) (f64.mul (local.get $b2) (f64.mul (local.get $px) (local.get $py))))))
    (local.set $t (i32.add (local.get $t) (i32.const 24)))
    (br_if $charge (i32.lt_u (local.get $t) (i32.const 72))))
  (f64.store offset=176 (local.get $v) (f64.mul (local.get $zz) (local.get $s)))
  (f64.store offset=184 (local.get $v) (f64.mul (local.get $xx) (local.get $s)))
  (f64.store offset=344 (local.get $v) (f64.mul (local.get $xz) (local.get $s)))
  (f64.store offset=464 (local.get $v) (f64.mul (local.get $yz) (local.get $s)))
  (f64.store offset=536 (local.get $v) (f64.mul (local.get $xy) (local.get $s)))
  ;; from seat to seat: the powers of the length, and the line on j's axes
  (call $uf_less (i32.add (local.get $i) (i32.const 72)) (i32.add (local.get $j) (i32.const 72)) (local.get $d))
  (local.set $r2 (call $uf_dot (local.get $d) (local.get $d)))
  (local.set $g2 (f64.div (f64.const 1.0) (local.get $r2)))
  (local.set $g5 (f64.mul (f64.mul (f64.sqrt (local.get $g2)) (local.get $g2)) (local.get $g2)))
  (local.set $g7 (f64.mul (local.get $g5) (local.get $g2)))
  (local.set $a (call $uf_dot (local.get $d) (i32.add (local.get $j) (i32.const 192))))
  (local.set $b (call $uf_dot (local.get $d) (i32.add (local.get $j) (i32.const 144))))
  (local.set $h (call $uf_dot (local.get $d) (i32.add (local.get $j) (i32.const 168))))
  (local.set $aa (f64.mul (local.get $a) (local.get $a)))
  (local.set $q (f64.sub (f64.mul (local.get $b) (local.get $b)) (f64.mul (local.get $h) (local.get $h))))
  (local.set $f0 (f64.sub (f64.mul (f64.const 3.0) (local.get $aa)) (local.get $r2)))
  (local.set $f2
    (f64.mul (local.get $a)
      (f64.sub (f64.mul (f64.const 5.0) (local.get $aa)) (f64.mul (f64.const 3.0) (local.get $r2)))))
  ;; the four sources, rising
  (call $sf_tells (local.get $i)
    (call $sf_slope (local.get $j)
      (f64.mul (f64.const 100.0) (f64.mul (f64.mul (f64.const 6.0) (local.get $a)) (local.get $g5)))
      (f64.const 0.0)
      (f64.const 0.0)
      (f64.mul (f64.const 100.0)
        (f64.sub (f64.neg (f64.mul (f64.const 2.0) (local.get $g5)))
          (f64.mul (f64.mul (f64.const 5.0) (local.get $f0)) (local.get $g7)))))
    (local.get $s)
    (local.get $v)
    (i32.const 0))
  (call $sf_tells (local.get $i)
    (call $sf_slope (local.get $j) (f64.const 0.0)
      (f64.mul (f64.const 100.0) (f64.mul (f64.mul (f64.const 2.0) (local.get $b)) (local.get $g5)))
      (f64.mul (f64.const 100.0) (f64.mul (f64.neg (f64.mul (f64.const 2.0) (local.get $h))) (local.get $g5)))
      (f64.mul (f64.const 100.0) (f64.mul (f64.neg (f64.mul (f64.const 5.0) (local.get $q))) (local.get $g7))))
    (local.get $s)
    (local.get $v)
    (i32.const 8))
  (call $sf_tells (local.get $i)
    (call $sf_slope (local.get $j)
      (f64.mul (f64.const 300.0)
        (f64.mul (f64.sub (f64.mul (f64.const 15.0) (local.get $aa)) (f64.mul (f64.const 3.0) (local.get $r2)))
          (local.get $g7)))
      (f64.const 0.0)
      (f64.const 0.0)
      (f64.mul (f64.const 300.0)
        (f64.sub (f64.neg (f64.mul (f64.mul (f64.const 6.0) (local.get $a)) (local.get $g7)))
          (f64.mul (f64.mul (f64.mul (f64.const 7.0) (local.get $f2)) (local.get $g7)) (local.get $g2)))))
    (local.get $s)
    (local.get $v)
    (i32.const 16))
  (call $sf_tells (local.get $i)
    (call $sf_slope (local.get $j) (f64.mul (f64.const 300.0) (f64.mul (local.get $q) (local.get $g7)))
      (f64.mul (f64.const 300.0)
        (f64.mul (f64.mul (f64.mul (f64.const 2.0) (local.get $a)) (local.get $b)) (local.get $g7)))
      (f64.mul (f64.const 300.0)
        (f64.mul (f64.neg (f64.mul (f64.mul (f64.const 2.0) (local.get $a)) (local.get $h))) (local.get $g7)))
      (f64.mul (f64.const 300.0)
        (f64.mul (f64.neg (f64.mul (f64.mul (f64.mul (f64.const 7.0) (local.get $a)) (local.get $q)) (local.get $g7)))
          (local.get $g2))))
    (local.get $s)
    (local.get $v)
    (i32.const 24)))

;; $sf_lay(from, to, n, k): n f64 from the place from, each times k, to the place to. No result.
(func $sf_lay (param $from i32) (param $to i32) (param $n i32) (param $k f64)
  ;; one pass: a word; there is one at least
  (loop $word
    (f64.store offset=0 (local.get $to) (f64.mul (f64.load offset=0 (local.get $from)) (local.get $k)))
    (local.set $from (i32.add (local.get $from) (i32.const 8)))
    (local.set $to (i32.add (local.get $to) (i32.const 8)))
    (local.set $n (i32.sub (local.get $n) (i32.const 1)))
    (br_if $word (local.get $n))))

;; $sf_old(from, to): S5U'S 40 WORDS AT THEIR PLACES among the 68, the contacts' times e^3.6, the rest as they stand,
;; and 0.0 at the places that S5u has not (referee `gather`, `OLD`).
;;   from: 40 f64 of a meeting. to: 68 f64. No result.
(func $sf_old (param $from i32) (param $to i32)
  (local $k f64)
  (call $m_zero (local.get $to) (i32.const 544))
  (local.set $k (call $l_exp (f64.const 3.6)))
  ;; the even kind
  (call $sf_lay (local.get $from) (local.get $to) (i32.const 9) (local.get $k))
  (call $sf_lay (i32.add (local.get $from) (i32.const 72)) (i32.add (local.get $to) (i32.const 72)) (i32.const 4)
    (f64.const 1.0))
  (call $sf_lay (i32.add (local.get $from) (i32.const 104)) (i32.add (local.get $to) (i32.const 152)) (i32.const 3)
    (f64.const 1.0))
  ;; the across kind
  (call $sf_lay (i32.add (local.get $from) (i32.const 128)) (i32.add (local.get $to) (i32.const 224)) (i32.const 6)
    (local.get $k))
  (call $sf_lay (i32.add (local.get $from) (i32.const 176)) (i32.add (local.get $to) (i32.const 272)) (i32.const 2)
    (f64.const 1.0))
  (call $sf_lay (i32.add (local.get $from) (i32.const 192)) (i32.add (local.get $to) (i32.const 320)) (i32.const 3)
    (f64.const 1.0))
  ;; the out kind
  (call $sf_lay (i32.add (local.get $from) (i32.const 224)) (i32.add (local.get $to) (i32.const 384)) (i32.const 4)
    (local.get $k))
  (call $sf_lay (i32.add (local.get $from) (i32.const 256)) (i32.add (local.get $to) (i32.const 416)) (i32.const 2)
    (f64.const 1.0))
  (call $sf_lay (i32.add (local.get $from) (i32.const 272)) (i32.add (local.get $to) (i32.const 448)) (i32.const 2)
    (f64.const 1.0))
  ;; the both kind
  (call $sf_lay (i32.add (local.get $from) (i32.const 288)) (i32.add (local.get $to) (i32.const 504)) (i32.const 2)
    (local.get $k))
  (call $sf_lay (i32.add (local.get $from) (i32.const 304)) (i32.add (local.get $to) (i32.const 520)) (i32.const 2)
    (f64.const 1.0)))

;; $sf_gather(a, b, me, to) -> f64: WHAT a GATHERS OF b, 68 f64 at to, and b of a, 68 f64 past them, the plain field
;; with no switch (FINE.md B4; referee `gather`).
;;   a, b: two molecules. me: their meeting as $uf_meet lays it. Result: the oxygens' distance, bohr. Reads LN.
;;   Writes TM.
(func $sf_gather (param $a i32) (param $b i32) (param $me i32) (param $to i32) (result f64)
  (local $vb i32) (local $r f64) (local $s f64)
  (local.set $vb (i32.add (local.get $to) (i32.const 544)))
  (call $sf_old (local.get $me) (local.get $to))
  (call $sf_old (i32.add (local.get $me) (i32.const 320)) (local.get $vb))
  (call $sf_second (local.get $a) (local.get $b) (local.get $to) (local.get $vb))
  (call $sf_second (local.get $b) (local.get $a) (local.get $vb) (local.get $to))
  (call $uf_less (local.get $b) (local.get $a) (i32.add (global.get $SWORK5) (i32.const 0x567900)))  ;; TM
  (local.set $r
    (f64.sqrt
      (call $uf_dot (i32.add (global.get $SWORK5) (i32.const 0x567900))
        (i32.add (global.get $SWORK5) (i32.const 0x567900)))))  ;; TM
  (if (f64.lt (local.get $r) (f64.const 14.0))
    (then
      (local.set $s (call $uf_switch (local.get $r) (f64.const 12.0)))
      (call $sf_finest (local.get $a) (local.get $b) (local.get $s) (local.get $to))
      (call $sf_finest (local.get $b) (local.get $a) (local.get $s) (local.get $vb))))
  (local.get $r))

;; ---------------------------------------------------------------------------------------------
;; a triple's columns (form5.rs, part 3)

;; $sf_products(z, at, n, seat) -> i32: one kind's columns of a triple: over m and m <= n within the kind, but for the
;; seat's corner, (t0 + t1) + t2 over the three waters, a water's t the product (x_m y_n), plus (x_n y_m) where m is
;; not n, x and y what it gathers of the other two (referee `triple`).
;;   z: where the columns go. at: the kind's first place, bytes. n: its bytes. seat: the corner's place in it, bytes.
;; Result: the place past them. Reads GA, the three meetings' gatherings.
(func $sf_products (param $z i32) (param $at i32) (param $n i32) (param $seat i32) (result i32)
  (local $p i32) (local $m i32) (local $o i32) (local $x f64) (local $y f64) (local $x1 f64) (local $y1 f64)
  (local $x2 f64) (local $y2 f64) (local $t0 f64) (local $t1 f64) (local $t2 f64)
  (local.set $p (i32.add (i32.add (global.get $SWORK5) (i32.const 0x566000)) (local.get $at)))  ;; GA
  ;; one pass: place m / 8
  (loop $first
    (local.set $x (f64.load offset=0 (i32.add (local.get $p) (local.get $m))))
    (local.set $y (f64.load offset=1088 (i32.add (local.get $p) (local.get $m))))
    (local.set $x1 (f64.load offset=544 (i32.add (local.get $p) (local.get $m))))
    (local.set $y1 (f64.load offset=2176 (i32.add (local.get $p) (local.get $m))))
    (local.set $x2 (f64.load offset=1632 (i32.add (local.get $p) (local.get $m))))
    (local.set $y2 (f64.load offset=2720 (i32.add (local.get $p) (local.get $m))))
    (if (i32.ne (local.get $m) (local.get $seat))
      (then
        (f64.store offset=0 (local.get $z)
          (f64.add (f64.add (f64.mul (local.get $x) (local.get $y)) (f64.mul (local.get $x1) (local.get $y1)))
            (f64.mul (local.get $x2) (local.get $y2))))
        (local.set $z (i32.add (local.get $z) (i32.const 8)))))
    (local.set $o (i32.add (local.get $m) (i32.const 8)))
    (if (i32.lt_u (local.get $o) (local.get $n))
      (then
        ;; one pass: place o / 8 past it
        (loop $second
          (local.set $t0
            (f64.add (f64.mul (local.get $x) (f64.load offset=1088 (i32.add (local.get $p) (local.get $o))))
              (f64.mul (f64.load offset=0 (i32.add (local.get $p) (local.get $o))) (local.get $y))))
          (local.set $t1
            (f64.add (f64.mul (local.get $x1) (f64.load offset=2176 (i32.add (local.get $p) (local.get $o))))
              (f64.mul (f64.load offset=544 (i32.add (local.get $p) (local.get $o))) (local.get $y1))))
          (local.set $t2
            (f64.add (f64.mul (local.get $x2) (f64.load offset=2720 (i32.add (local.get $p) (local.get $o))))
              (f64.mul (f64.load offset=1632 (i32.add (local.get $p) (local.get $o))) (local.get $y2))))
          (f64.store offset=0 (local.get $z) (f64.add (f64.add (local.get $t0) (local.get $t1)) (local.get $t2)))
          (local.set $z (i32.add (local.get $z) (i32.const 8)))
          (local.set $o (i32.add (local.get $o) (i32.const 8)))
          (br_if $second (i32.lt_u (local.get $o) (local.get $n))))))
    (local.set $m (i32.add (local.get $m) (i32.const 8)))
    (br_if $first (i32.lt_u (local.get $m) (local.get $n))))
  (local.get $z))

;; $sf_threes(row): THE THREE WATERS OF A ROW in BO, their meetings in ME and the six gatherings in GA: what 0 gathers
;; of 1 and 1 of 0, 0 of 2 and 2 of 0, 1 of 2 and 2 of 1 (referee `triple`, `gather`). No result. Reads LN.
(func $sf_threes (param $row i32)
  (call $uf_meet (local.get $row) (i32.const 3))
  (drop
    (call $sf_gather (i32.add (global.get $UWORK5) (i32.const 0x785300))
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 216))
      (i32.add (global.get $UWORK5) (i32.const 0x785600))
      (i32.add (global.get $SWORK5) (i32.const 0x566000))))  ;; BO, ME, GA
  (drop
    (call $sf_gather (i32.add (global.get $UWORK5) (i32.const 0x785300))
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 432))
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785600)) (i32.const 832))
      (i32.add (i32.add (global.get $SWORK5) (i32.const 0x566000)) (i32.const 1088))))  ;; BO, ME, GA
  (drop
    (call $sf_gather (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 216))
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 432))
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785600)) (i32.const 1664))
      (i32.add (i32.add (global.get $SWORK5) (i32.const 0x566000)) (i32.const 2176)))))  ;; BO, ME, GA

;; $sf_thirds(z): the 748 products of the six gatherings at GA, the kinds rising (FINE.md B4; referee `triple`). No
;; result.
(func $sf_thirds (param $z i32)
  (local.set $z (call $sf_products (local.get $z) (i32.const 0) (i32.const 224) (i32.const 152)))
  (local.set $z (call $sf_products (local.get $z) (i32.const 224) (i32.const 160) (i32.const 96)))
  (local.set $z (call $sf_products (local.get $z) (i32.const 384) (i32.const 120) (i32.const 64)))
  (drop (call $sf_products (local.get $z) (i32.const 504) (i32.const 40) (i32.const 4096))))

;; $sf_triple(row, z) -> f64: A TRIPLE'S 748 COLUMNS at z and the bending's third, hartree (FINE.md B4 and B9; referee
;; `triple`).
;;   row: a row of the room. z: 748 f64. Reads LN. Writes BO, ME, BT, GA.
(func $sf_triple (param $row i32) (param $z i32) (result f64)
  (call $sf_threes (local.get $row))
  (call $sf_thirds (local.get $z))
  (call $uf_bent_third))

;; ---------------------------------------------------------------------------------------------
;; a pair's columns (form5.rs, part 4)

;; $sf_shapes(w, t): THE 34 SHAPES OF A CONTACT, c^i (p^b w^d), i within b within d (referee `shapes`).
;;   w: the contact's five words: the length, c, p, w, the switch. t: 34 f64, and past them the powers of c @272 and
;;   of p @320. No result.
(func $sf_shapes (param $w i32) (param $t i32)
  (local $i i32) (local $b i32) (local $to i32) (local $wide i32) (local $q f64) (local $d f64)
  (f64.store offset=272 (local.get $t) (f64.const 1.0))
  (f64.store offset=320 (local.get $t) (f64.const 1.0))
  (local.set $to (local.get $t))
  (local.set $i (i32.const 1))
  ;; one pass: power i of c and of p
  (loop $power
    (f64.store offset=280 (local.get $to)
      (f64.mul (f64.load offset=272 (local.get $to)) (f64.load offset=8 (local.get $w))))
    (f64.store offset=328 (local.get $to)
      (f64.mul (f64.load offset=320 (local.get $to)) (f64.load offset=16 (local.get $w))))
    (local.set $to (i32.add (local.get $to) (i32.const 8)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $power (i32.lt_u (local.get $i) (i32.const 6))))
  (local.set $d (f64.const 1.0))
  (local.set $to (local.get $t))
  (local.set $wide (i32.const 48))
  ;; one pass: a power d of w, with the powers of p and c whose sum is under wide / 8
  (loop $by_w
    (local.set $b (i32.const 0))
    ;; one pass: power b / 8 of p
    (loop $by_p
      (local.set $q (f64.mul (f64.load offset=320 (i32.add (local.get $t) (local.get $b))) (local.get $d)))
      (local.set $i (i32.const 0))
      ;; one pass: power i / 8 of c
      (loop $by_c
        (f64.store offset=0 (local.get $to)
          (f64.mul (f64.load offset=272 (i32.add (local.get $t) (local.get $i))) (local.get $q)))
        (local.set $to (i32.add (local.get $to) (i32.const 8)))
        (local.set $i (i32.add (local.get $i) (i32.const 8)))
        (br_if $by_c (i32.lt_u (local.get $i) (i32.sub (local.get $wide) (local.get $b)))))
      (local.set $b (i32.add (local.get $b) (i32.const 8)))
      (br_if $by_p (i32.lt_u (local.get $b) (local.get $wide))))
    (local.set $d (f64.mul (local.get $d) (f64.load offset=24 (local.get $w))))
    (local.set $wide (i32.sub (local.get $wide) (i32.const 16)))
    (br_if $by_w (local.get $wide))))

;; $sf_contacts(row, z): THE CONTACTS' 204 COLUMNS: 34 (k - 1) + i takes (S x^k) T_i of each contact under the cut, k
;; from 1 to 6, x = e^-(0.6 L) (FINE.md B5; referee `pair`).
;;   row: a pair's sites. cut: the contacts', bohr. z: 204 f64. No result. Writes CO, TM.
;; Must not break: the powers x, x x, x (x x), (x x)(x x), (x x)(x (x x)), (x (x x))(x (x x)); the contacts' order.
(func $sf_contacts (param $row i32) (param $cut f64) (param $z i32)
  (local $w i32) (local $k i32) (local $t i32) (local $h i32) (local $i i32) (local $to i32) (local $x f64)
  (local $x2 f64) (local $x3 f64) (local $s f64) (local $p v128)
  (call $m_zero (local.get $z) (i32.const 1632))
  ;; CO
  (drop (call $yf_contacts (local.get $row) (i32.add (global.get $SWORK5) (i32.const 0x567800)) (local.get $cut)))
  (local.set $w (i32.add (global.get $SWORK5) (i32.const 0x567800)))  ;; CO
  (local.set $t (i32.add (global.get $SWORK5) (i32.const 0x567900)))  ;; TM
  ;; one pass: contact k
  (loop $contact
    (if (f64.lt (f64.load offset=0 (local.get $w)) (local.get $cut))
      (then
        (call $sf_shapes (local.get $w) (local.get $t))
        (local.set $x (call $l_exp (f64.neg (f64.mul (f64.const 0.6) (f64.load offset=0 (local.get $w))))))
        (local.set $x2 (f64.mul (local.get $x) (local.get $x)))
        (local.set $x3 (f64.mul (local.get $x) (local.get $x2)))
        (local.set $s (f64.load offset=32 (local.get $w)))
        (f64.store offset=368 (local.get $t) (f64.mul (local.get $s) (local.get $x)))
        (f64.store offset=376 (local.get $t) (f64.mul (local.get $s) (local.get $x2)))
        (f64.store offset=384 (local.get $t) (f64.mul (local.get $s) (local.get $x3)))
        (f64.store offset=392 (local.get $t) (f64.mul (local.get $s) (f64.mul (local.get $x2) (local.get $x2))))
        (f64.store offset=400 (local.get $t) (f64.mul (local.get $s) (f64.mul (local.get $x2) (local.get $x3))))
        (f64.store offset=408 (local.get $t) (f64.mul (local.get $s) (f64.mul (local.get $x3) (local.get $x3))))
        (local.set $to (local.get $z))
        (local.set $h (i32.const 0))
        ;; one pass: power h / 8 + 1, its 34 sums side by side
        (loop $power
          (local.set $p (v128.load64_splat offset=368 (i32.add (local.get $t) (local.get $h))))
          (local.set $i (i32.const 0))
          ;; one pass: two shapes
          (loop $two
            (v128.store offset=0 (local.get $to)
              (f64x2.add (v128.load offset=0 (local.get $to))
                (f64x2.mul (local.get $p) (v128.load offset=0 (i32.add (local.get $t) (local.get $i))))))
            (local.set $to (i32.add (local.get $to) (i32.const 16)))
            (local.set $i (i32.add (local.get $i) (i32.const 16)))
            (br_if $two (i32.lt_u (local.get $i) (i32.const 272))))
          (local.set $h (i32.add (local.get $h) (i32.const 8)))
          (br_if $power (i32.lt_u (local.get $h) (i32.const 48))))))
    (local.set $w (i32.add (local.get $w) (i32.const 40)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $contact (i32.lt_u (local.get $k) (i32.const 4)))))

;; $sf_turnings(a, b, u, t): THE NINETEEN SHAPES OF TWO WATERS' TURNINGS (FINE.md B6; referee `turnings`).
;;   a, b: two molecules. u: the unit line from a's oxygen to b's. t: 19 f64. No result.
(func $sf_turnings (param $a i32) (param $b i32) (param $u i32) (param $t i32)
  (local $p f64) (local $q f64) (local $g f64) (local $n f64) (local $m f64) (local $pp f64) (local $qq f64)
  (local $pq f64) (local $s f64)
  (local.set $p (call $uf_dot (local.get $u) (i32.add (local.get $a) (i32.const 192))))
  (local.set $q (f64.neg (call $uf_dot (local.get $u) (i32.add (local.get $b) (i32.const 192)))))
  (local.set $g (call $uf_dot (i32.add (local.get $a) (i32.const 192)) (i32.add (local.get $b) (i32.const 192))))
  (local.set $n (call $uf_dot (local.get $u) (i32.add (local.get $a) (i32.const 168))))
  (local.set $m (call $uf_dot (local.get $u) (i32.add (local.get $b) (i32.const 168))))
  (local.set $n (f64.mul (local.get $n) (local.get $n)))
  (local.set $m (f64.mul (local.get $m) (local.get $m)))
  (local.set $pp (f64.mul (local.get $p) (local.get $p)))
  (local.set $qq (f64.mul (local.get $q) (local.get $q)))
  (local.set $pq (f64.mul (local.get $p) (local.get $q)))
  (local.set $s (f64.add (local.get $p) (local.get $q)))
  (f64.store offset=0 (local.get $t) (f64.const 1.0))
  (f64.store offset=8 (local.get $t) (local.get $s))
  (f64.store offset=16 (local.get $t) (f64.add (local.get $pp) (local.get $qq)))
  (f64.store offset=24 (local.get $t) (local.get $pq))
  (f64.store offset=32 (local.get $t) (local.get $g))
  (f64.store offset=40 (local.get $t) (f64.mul (local.get $g) (local.get $g)))
  (f64.store offset=48 (local.get $t) (f64.mul (local.get $g) (local.get $s)))
  (f64.store offset=56 (local.get $t) (f64.add (local.get $n) (local.get $m)))
  (f64.store offset=64 (local.get $t)
    (f64.add (f64.mul (local.get $n) (local.get $p)) (f64.mul (local.get $m) (local.get $q))))
  (f64.store offset=72 (local.get $t)
    (f64.add (f64.mul (local.get $n) (local.get $q)) (f64.mul (local.get $m) (local.get $p))))
  (f64.store offset=80 (local.get $t) (f64.mul (local.get $n) (local.get $m)))
  (f64.store offset=88 (local.get $t)
    (f64.add (f64.mul (local.get $pp) (local.get $p)) (f64.mul (local.get $qq) (local.get $q))))
  (f64.store offset=96 (local.get $t) (f64.mul (local.get $pq) (local.get $s)))
  (f64.store offset=104 (local.get $t) (f64.mul (local.get $g) (local.get $pq)))
  (f64.store offset=112 (local.get $t) (f64.mul (local.get $g) (f64.add (local.get $pp) (local.get $qq))))
  (f64.store offset=120 (local.get $t) (f64.mul (f64.mul (local.get $g) (local.get $g)) (local.get $s)))
  (f64.store offset=128 (local.get $t)
    (f64.add (f64.mul (local.get $pp) (local.get $pp)) (f64.mul (local.get $qq) (local.get $qq))))
  (f64.store offset=136 (local.get $t) (f64.mul (local.get $pp) (local.get $qq)))
  (f64.store offset=144 (local.get $t) (f64.mul (local.get $g) (f64.add (local.get $n) (local.get $m)))))

;; $sf_pots(i, j, v): THE FOUR SOURCES OF j AT THE THREE CHARGES OF i, each charge times the potential, added to the
;; four f64 at v (referee `pots`).
;;   i, j: two molecules. No result. Reads LN. Writes TM.
(func $sf_pots (param $i i32) (param $j i32) (param $v i32)
  (local $d i32) (local $t i32) (local $c f64) (local $r2 f64) (local $g2 f64) (local $g5 f64) (local $g7 f64)
  (local $a f64) (local $b f64) (local $h f64) (local $aa f64) (local $q f64)
  (local.set $d (i32.add (global.get $SWORK5) (i32.const 0x567900)))  ;; TM
  ;; one pass: charge t / 24 of i
  (loop $charge
    (call $uf_less (i32.add (i32.add (local.get $i) (i32.const 72)) (local.get $t))
      (i32.add (local.get $j) (i32.const 72))
      (local.get $d))
    (local.set $r2 (call $uf_dot (local.get $d) (local.get $d)))
    (local.set $g2 (f64.div (f64.const 1.0) (local.get $r2)))
    (local.set $g5 (f64.mul (f64.mul (f64.sqrt (local.get $g2)) (local.get $g2)) (local.get $g2)))
    (local.set $g7 (f64.mul (local.get $g5) (local.get $g2)))
    (local.set $a (call $uf_dot (local.get $d) (i32.add (local.get $j) (i32.const 192))))
    (local.set $b (call $uf_dot (local.get $d) (i32.add (local.get $j) (i32.const 144))))
    (local.set $h (call $uf_dot (local.get $d) (i32.add (local.get $j) (i32.const 168))))
    (local.set $aa (f64.mul (local.get $a) (local.get $a)))
    (local.set $q (f64.sub (f64.mul (local.get $b) (local.get $b)) (f64.mul (local.get $h) (local.get $h))))
    ;; LQ
    (local.set $c
      (f64.load offset=0
        (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785248)) (i32.div_u (local.get $t) (i32.const 3)))))
    (call $uf_join (local.get $v)
      (f64.mul (local.get $c)
        (f64.mul (f64.const 100.0)
          (f64.mul (f64.sub (f64.mul (f64.const 3.0) (local.get $aa)) (local.get $r2)) (local.get $g5)))))
    (call $uf_join (i32.add (local.get $v) (i32.const 8))
      (f64.mul (local.get $c) (f64.mul (f64.const 100.0) (f64.mul (local.get $q) (local.get $g5)))))
    (call $uf_join (i32.add (local.get $v) (i32.const 16))
      (f64.mul (local.get $c)
        (f64.mul (f64.const 300.0)
          (f64.mul
            (f64.mul (local.get $a)
              (f64.sub (f64.mul (f64.const 5.0) (local.get $aa)) (f64.mul (f64.const 3.0) (local.get $r2))))
            (local.get $g7)))))
    (call $uf_join (i32.add (local.get $v) (i32.const 24))
      (f64.mul (local.get $c)
        (f64.mul (f64.const 300.0) (f64.mul (f64.mul (local.get $a) (local.get $q)) (local.get $g7)))))
    (local.set $t (i32.add (local.get $t) (i32.const 24)))
    (br_if $charge (i32.lt_u (local.get $t) (i32.const 72)))))

;; $sf_finer(r, s, z): THE FINER PULL'S THREE COLUMNS, (d_n (9 / r)^n) s for n 6, 8 and 10, d_n = 1 - (e^-r (the sum
;; of r^m / m! to n)) (FINE.md B7; referee `finer`).
;;   r: the oxygens' distance, bohr. s: their switch. z: three f64. No result.
(func $sf_finer (param $r f64) (param $s f64) (param $z i32)
  (local $ex f64) (local $t f64) (local $sum f64) (local $m i32) (local $u f64) (local $u2 f64) (local $c f64)
  (local.set $ex (call $l_exp (f64.neg (local.get $r))))
  (local.set $t (f64.const 1.0))
  (local.set $sum (f64.const 1.0))
  (local.set $m (i32.const 1))
  (local.set $u (f64.div (f64.const 9.0) (local.get $r)))
  (local.set $u2 (f64.mul (local.get $u) (local.get $u)))
  (local.set $c (f64.mul (f64.mul (local.get $u2) (local.get $u2)) (local.get $u2)))
  ;; one pass: term m
  (loop $term
    (local.set $t
      (f64.mul (local.get $t) (f64.mul (local.get $r) (f64.div (f64.const 1.0) (f64.convert_i32_s (local.get $m))))))
    (local.set $sum (f64.add (local.get $sum) (local.get $t)))
    (if (i32.and (i32.ge_u (local.get $m) (i32.const 6)) (i32.eqz (i32.and (local.get $m) (i32.const 1))))
      (then
        (f64.store offset=0 (local.get $z)
          (f64.mul (f64.mul (f64.sub (f64.const 1.0) (f64.mul (local.get $ex) (local.get $sum))) (local.get $c))
            (local.get $s)))
        (local.set $z (i32.add (local.get $z) (i32.const 8)))
        (local.set $c (f64.mul (local.get $c) (local.get $u2)))))
    (local.set $m (i32.add (local.get $m) (i32.const 1)))
    (br_if $term (i32.lt_u (local.get $m) (i32.const 11)))))

;; $sf_own(z, at, n, from, seat) -> i32: one kind's columns of the pair's own squares: over m from the field's first
;; place and m <= n, but for the seat's corner, e = (x_m x_n) + (y_m y_n), and 0.5 e where m is n (referee `pair`).
;;   z: where the columns go. at: the kind's first place, n: its end, from: the field's first, seat: the corner, bytes
;;   in the kind. Result: the place past them. Reads FA, the two waters' switched gatherings.
(func $sf_own (param $z i32) (param $at i32) (param $n i32) (param $from i32) (param $seat i32) (result i32)
  (local $p i32) (local $m i32) (local $o i32) (local $x f64) (local $y f64)
  (local.set $p (i32.add (i32.add (global.get $SWORK5) (i32.const 0x567000)) (local.get $at)))  ;; FA
  (local.set $m (local.get $from))
  ;; one pass: place m / 8
  (loop $first
    (local.set $x (f64.load offset=0 (i32.add (local.get $p) (local.get $m))))
    (local.set $y (f64.load offset=544 (i32.add (local.get $p) (local.get $m))))
    (if (i32.ne (local.get $m) (local.get $seat))
      (then
        (f64.store offset=0 (local.get $z)
          (f64.mul (f64.const 0.5)
            (f64.add (f64.mul (local.get $x) (local.get $x)) (f64.mul (local.get $y) (local.get $y)))))
        (local.set $z (i32.add (local.get $z) (i32.const 8)))))
    (local.set $o (i32.add (local.get $m) (i32.const 8)))
    (if (i32.lt_u (local.get $o) (local.get $n))
      (then
        ;; one pass: place o / 8 past it
        (loop $second
          (f64.store offset=0 (local.get $z)
            (f64.add (f64.mul (local.get $x) (f64.load offset=0 (i32.add (local.get $p) (local.get $o))))
              (f64.mul (local.get $y) (f64.load offset=544 (i32.add (local.get $p) (local.get $o))))))
          (local.set $z (i32.add (local.get $z) (i32.const 8)))
          (local.set $o (i32.add (local.get $o) (i32.const 8)))
          (br_if $second (i32.lt_u (local.get $o) (local.get $n))))))
    (local.set $m (i32.add (local.get $m) (i32.const 8)))
    (br_if $first (i32.lt_u (local.get $m) (local.get $n))))
  (local.get $z))

;; $sf_square(e, c, p, from, n) -> f64: e plus one kind's f C f over the field's places (referee `along`).
;;   e: the sum so far. c: the kind's square, row by row. p: the kind's places of a gathering. from, n: the field's
;;   first place and the kind's end, bytes.
(func $sf_square (param $e f64) (param $c i32) (param $p i32) (param $from i32) (param $n i32) (result f64)
  (local $m i32) (local $o i32) (local $x f64)
  (local.set $m (local.get $from))
  (local.set $c (i32.add (local.get $c) (i32.mul (i32.shr_u (local.get $m) (i32.const 3)) (local.get $n))))
  ;; one pass: row m / 8
  (loop $row
    (local.set $x (f64.const 0.0))
    (local.set $o (local.get $from))
    ;; one pass: column o / 8
    (loop $column
      (local.set $x
        (f64.add (local.get $x)
          (f64.mul (f64.load offset=0 (i32.add (local.get $c) (local.get $o)))
            (f64.load offset=0 (i32.add (local.get $p) (local.get $o))))))
      (local.set $o (i32.add (local.get $o) (i32.const 8)))
      (br_if $column (i32.lt_u (local.get $o) (local.get $n))))
    (local.set $e
      (f64.add (local.get $e) (f64.mul (local.get $x) (f64.load offset=0 (i32.add (local.get $p) (local.get $m))))))
    (local.set $c (i32.add (local.get $c) (local.get $n)))
    (local.set $m (i32.add (local.get $m) (i32.const 8)))
    (br_if $row (i32.lt_u (local.get $m) (local.get $n))))
  (local.get $e))

;; $sf_along(c, p) -> f64: f C f over the field's places of a gathering, the four kinds rising (referee `along`).
;;   c: four squares as the record has them. p: 68 f64.
(func $sf_along (param $c i32) (param $p i32) (result f64)
  (call $sf_square
    (call $sf_square
      (call $sf_square (call $sf_square (f64.const 0.0) (local.get $c) (local.get $p) (i32.const 152) (i32.const 224))
        (i32.add (local.get $c) (i32.const 6272))
        (i32.add (local.get $p) (i32.const 224))
        (i32.const 96)
        (i32.const 160))
      (i32.add (local.get $c) (i32.const 9472))
      (i32.add (local.get $p) (i32.const 384))
      (i32.const 64)
      (i32.const 120))
    (i32.add (local.get $c) (i32.const 11272))
    (i32.add (local.get $p) (i32.const 504))
    (i32.const 24)
    (i32.const 40)))

;; $sf_plain(p, s): the nine plain places of a gathering, each times s: 19 to 21, 40 to 42, 56, 57 and 66. No result.
(func $sf_plain (param $p i32) (param $s f64)
  (call $sf_times (i32.add (local.get $p) (i32.const 152)) (local.get $s))
  (call $sf_times (i32.add (local.get $p) (i32.const 320)) (local.get $s))
  (f64.store offset=448 (local.get $p) (f64.mul (f64.load offset=448 (local.get $p)) (local.get $s)))
  (f64.store offset=456 (local.get $p) (f64.mul (f64.load offset=456 (local.get $p)) (local.get $s)))
  (f64.store offset=528 (local.get $p) (f64.mul (f64.load offset=528 (local.get $p)) (local.get $s))))

;; $sf_near(): the charges as small clouds and the walls of the two molecules in BO: PA @0 and @8, hartree (referee
;; `fit5u::parts`). No result. Reads BO, LN and the walls of the bank's record 1. Writes TM.
(func $sf_near
  (local $a i32) (local $b i32) (local $w i32) (local $u f64) (local $g f64)
  ;; one pass: site a / 8 of the first water
  (loop $first
    (local.set $b (i32.const 0))
    ;; one pass: site b / 8 of the second, and the wall of the class that its count of hydrogens names
    (loop $second
      (call $uf_less
        (i32.add (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 72))
          (i32.mul (local.get $a) (i32.const 3)))
        (i32.add (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 288))
          (i32.mul (local.get $b) (i32.const 3)))
        (i32.add (global.get $SWORK5) (i32.const 0x567900)))  ;; BO, TM
      (local.set $u
        (f64.add (local.get $u)
          (f64.mul
            (f64.mul (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785248)) (local.get $a)))
              (f64.load offset=0 (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785248)) (local.get $b))))
            (call $uf_potential
              (call $uf_dot (i32.add (global.get $SWORK5) (i32.const 0x567900))
                (i32.add (global.get $SWORK5) (i32.const 0x567900)))))))  ;; LQ, TM
      (local.set $w
        (i32.add (i32.add (global.get $LBANK5) (i32.const 528))
          (i32.shl (i32.add (i32.ne (local.get $a) (i32.const 0)) (i32.ne (local.get $b) (i32.const 0)))
            (i32.const 5))))  ;; WL
      (call $uf_less
        (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.mul (local.get $a) (i32.const 3)))
        (i32.add (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 216))
          (i32.mul (local.get $b) (i32.const 3)))
        (i32.add (global.get $SWORK5) (i32.const 0x567900)))  ;; BO, TM
      (local.set $g
        (f64.add (local.get $g)
          (f64.mul (f64.load offset=0 (local.get $w))
            (call $l_exp
              (f64.neg
                (f64.mul (f64.load offset=8 (local.get $w))
                  (f64.sqrt
                    (call $uf_dot (i32.add (global.get $SWORK5) (i32.const 0x567900))
                      (i32.add (global.get $SWORK5) (i32.const 0x567900))))))))))  ;; TM
      (local.set $b (i32.add (local.get $b) (i32.const 8)))
      (br_if $second (i32.lt_u (local.get $b) (i32.const 24))))
    (local.set $a (i32.add (local.get $a) (i32.const 8)))
    (br_if $first (i32.lt_u (local.get $a) (i32.const 24))))
  (f64.store offset=0 (i32.add (global.get $SWORK5) (i32.const 0x567C00)) (local.get $u))  ;; PA
  (f64.store offset=8 (i32.add (global.get $SWORK5) (i32.const 0x567C00)) (local.get $g)))  ;; PA

;; $sf_pair(row, h, z): A PAIR'S 396 COLUMNS at z, and in PA what comes off its line (FINE.md B5 to B8 and B10;
;; referee `pair`): the charges, the walls, the bending, what the near third leaves past 12 bohr, v6, the oxygens'
;;   distance. row: a row of the room. h: a record, its head and its squares. z: 396 f64. No result. Reads LN, laid of
;;   h. Writes BO, ME, BT, GA, FA, CO, TM, PA.
(func $sf_pair (param $row i32) (param $h i32) (param $z i32)
  (local $r f64) (local $s f64) (local $x f64) (local $k i32) (local $i i32) (local $t i32) (local $to i32)
  (local $p v128) (local $c i32)
  (local.set $t (i32.add (global.get $SWORK5) (i32.const 0x567900)))  ;; TM
  (call $uf_meet (local.get $row) (i32.const 2))
  (f64.store offset=16 (i32.add (global.get $SWORK5) (i32.const 0x567C00))
    (call $uf_bent (i32.const 2) (i32.const 0) (i32.const 1)))  ;; PA
  (call $sf_near)
  (local.set $r
    (call $sf_gather (i32.add (global.get $UWORK5) (i32.const 0x785300))
      (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 216))
      (i32.add (global.get $UWORK5) (i32.const 0x785600))
      (i32.add (global.get $SWORK5) (i32.const 0x566000))))  ;; BO, ME, GA
  (call $sf_contacts (local.get $row) (f64.load offset=80 (local.get $h)) (local.get $z))
  ;; the turnings: a power of x with the switch, times the nineteen shapes
  (local.set $s (call $uf_switch (local.get $r) (f64.const 12.0)))
  (call $uf_less (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 216))
    (i32.add (global.get $UWORK5) (i32.const 0x785300))
    (local.get $t))  ;; BO
  (local.set $x (f64.div (f64.const 1.0) (call $uf_dot (local.get $t) (local.get $t))))
  (f64.store offset=32 (i32.add (global.get $SWORK5) (i32.const 0x567C00))
    (f64.mul (f64.mul (local.get $x) (local.get $x)) (local.get $x)))  ;; PA: v6
  (f64.store offset=40 (i32.add (global.get $SWORK5) (i32.const 0x567C00)) (local.get $r))  ;; PA
  (call $sf_times (local.get $t) (f64.div (f64.const 1.0) (local.get $r)))
  (call $sf_turnings (i32.add (global.get $UWORK5) (i32.const 0x785300))
    (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 216))
    (local.get $t)
    (i32.add (local.get $t) (i32.const 24)))  ;; BO
  (local.set $x (call $l_exp (f64.neg (f64.mul (f64.const 0.6) (local.get $r)))))
  (local.set $p (f64x2.splat (f64.mul (local.get $s) (local.get $x))))
  (local.set $to (i32.add (local.get $z) (i32.const 1632)))
  ;; one pass: power k + 1
  (loop $power
    (local.set $i (i32.const 0))
    ;; one pass: two shapes; the word past the nineteenth is the next power's first, or a source's
    (loop $two
      (v128.store offset=0 (i32.add (local.get $to) (local.get $i))
        (f64x2.mul (local.get $p) (v128.load offset=24 (i32.add (local.get $t) (local.get $i)))))
      (local.set $i (i32.add (local.get $i) (i32.const 16)))
      (br_if $two (i32.lt_u (local.get $i) (i32.const 160))))
    (local.set $p (f64x2.mul (local.get $p) (f64x2.splat (local.get $x))))
    (local.set $to (i32.add (local.get $to) (i32.const 152)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $power (i32.lt_u (local.get $k) (i32.const 4))))
  ;; the sources, whole, and the finer pull
  (call $m_zero (i32.add (local.get $z) (i32.const 2240)) (i32.const 32))
  (call $sf_pots (i32.add (global.get $UWORK5) (i32.const 0x785300))
    (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 216))
    (i32.add (local.get $z) (i32.const 2240)))  ;; BO
  (call $sf_pots (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 216))
    (i32.add (global.get $UWORK5) (i32.const 0x785300))
    (i32.add (local.get $z) (i32.const 2240)))  ;; BO
  (local.set $x (f64.div (f64.const 4.0) (local.get $r)))
  (local.set $x (f64.mul (local.get $x) (local.get $x)))
  (local.set $x (f64.mul (local.get $x) (local.get $x)))
  (local.set $p
    (f64x2.splat (f64.div (f64.const 1.0) (f64.add (f64.const 1.0) (f64.mul (local.get $x) (local.get $x))))))
  (v128.store offset=2240 (local.get $z) (f64x2.mul (v128.load offset=2240 (local.get $z)) (local.get $p)))
  (v128.store offset=2256 (local.get $z) (f64x2.mul (v128.load offset=2256 (local.get $z)) (local.get $p)))
  (call $sf_finer (local.get $r) (local.get $s) (i32.add (local.get $z) (i32.const 2272)))
  ;; the pair's own squares, over the plain places switched
  (call $m_copy (i32.add (global.get $SWORK5) (i32.const 0x567000))
    (i32.add (global.get $SWORK5) (i32.const 0x566000))
    (i32.const 1088))  ;; FA, GA
  (call $sf_plain (i32.add (global.get $SWORK5) (i32.const 0x567000)) (local.get $s))  ;; FA
  (call $sf_plain (i32.add (i32.add (global.get $SWORK5) (i32.const 0x567000)) (i32.const 544)) (local.get $s))  ;; FA
  (local.set $to
    (call $sf_own (i32.add (local.get $z) (i32.const 2296)) (i32.const 0) (i32.const 224) (i32.const 152)
      (i32.const 152)))
  (local.set $to (call $sf_own (local.get $to) (i32.const 224) (i32.const 160) (i32.const 96) (i32.const 96)))
  (local.set $to (call $sf_own (local.get $to) (i32.const 384) (i32.const 120) (i32.const 64) (i32.const 64)))
  (local.set $to (call $sf_own (local.get $to) (i32.const 504) (i32.const 40) (i32.const 24) (i32.const 4096)))
  ;; what the near third leaves two waters past 12 bohr
  (f64.store offset=24 (i32.add (global.get $SWORK5) (i32.const 0x567C00)) (f64.const 0.0))  ;; PA
  (if (f64.gt (local.get $r) (f64.const 12.0))
    (then
      (local.set $c (i32.add (local.get $h) (i32.const 128)))
      (f64.store offset=24 (i32.add (global.get $SWORK5) (i32.const 0x567C00))
        (f64.mul (f64.const 0.5)
          (f64.add
            (f64.sub (call $sf_along (local.get $c) (i32.add (global.get $SWORK5) (i32.const 0x566000)))
              (call $sf_along (local.get $c) (i32.add (global.get $SWORK5) (i32.const 0x567000))))
            (f64.sub
              (call $sf_along (local.get $c)
                (i32.add (i32.add (global.get $SWORK5) (i32.const 0x566000)) (i32.const 544)))
              (call $sf_along (local.get $c)
                (i32.add (i32.add (global.get $SWORK5) (i32.const 0x567000)) (i32.const 544))))))))))  ;; PA, GA, FA

;; ---------------------------------------------------------------------------------------------
;; a row's line (form5.rs, parts 3, 5 and 6)

;; $sf_shell(row, kind) -> i32: the shell of a row, how many edges its length reaches (referee `line`, `EDGE2`, and
;; `fit5u::shell`): a pair's oxygens' distance against eleven, a triple's middle side against six, angstrom.
;;   row: a row of the room. kind: 3 a pair, else a triple. Reads PA @40.
(func $sf_shell (param $row i32) (param $kind i32) (result i32)
  (local $a f64) (local $b f64) (local $c f64) (local $lo f64) (local $hi f64)
  (if (i32.eq (local.get $kind) (i32.const 3))
    (then
      (local.set $a
        (f64.mul (f64.load offset=40 (i32.add (global.get $SWORK5) (i32.const 0x567C00)))
          (f64.const 0x1.0ef050bd3bd7ap-1)))  ;; PA
      (return
        (i32.add
          (i32.add
            (i32.add (i32.add (f64.ge (local.get $a) (f64.const 2.6)) (f64.ge (local.get $a) (f64.const 2.75)))
              (i32.add (f64.ge (local.get $a) (f64.const 2.9)) (f64.ge (local.get $a) (f64.const 3.1))))
            (i32.add (i32.add (f64.ge (local.get $a) (f64.const 3.3)) (f64.ge (local.get $a) (f64.const 3.7)))
              (i32.add (f64.ge (local.get $a) (f64.const 4.2)) (f64.ge (local.get $a) (f64.const 4.8)))))
          (i32.add (i32.add (f64.ge (local.get $a) (f64.const 5.6)) (f64.ge (local.get $a) (f64.const 6.4)))
            (f64.ge (local.get $a) (f64.const 7.4)))))))
  (local.set $a (call $yf_square (local.get $row) (i32.add (local.get $row) (i32.const 72))))
  (local.set $b (call $yf_square (local.get $row) (i32.add (local.get $row) (i32.const 144))))
  (local.set $c
    (call $yf_square (i32.add (local.get $row) (i32.const 72)) (i32.add (local.get $row) (i32.const 144))))
  (local.set $lo (select (local.get $a) (local.get $b) (f64.lt (local.get $a) (local.get $b))))
  (local.set $hi (select (local.get $b) (local.get $a) (f64.lt (local.get $a) (local.get $b))))
  (local.set $c
    (select (local.get $lo) (select (local.get $hi) (local.get $c) (f64.gt (local.get $c) (local.get $hi)))
      (f64.lt (local.get $c) (local.get $lo))))
  (local.set $c (f64.mul (f64.sqrt (local.get $c)) (f64.const 0x1.0ef050bd3bd7ap-1)))
  (i32.add
    (i32.add (i32.add (f64.ge (local.get $c) (f64.const 2.9)) (f64.ge (local.get $c) (f64.const 3.2)))
      (i32.add (f64.ge (local.get $c) (f64.const 3.6)) (f64.ge (local.get $c) (f64.const 4.0))))
    (i32.add (f64.ge (local.get $c) (f64.const 4.6)) (f64.ge (local.get $c) (f64.const 5.6)))))

;; $sf_line(row, z) -> i32: A ROW'S COLUMNS AND ITS LINE under the open kind (referee `Form::line`).
;;   row: a row of the room. z: the kind's columns. Result: the row's shell. Reads RC, SW5's kind. Writes z and PA:
;;   v6 @32, the line without the pull @48, the factor @56.
(func $sf_line (param $row i32) (param $z i32) (result i32)
  (local $kind i32) (local $y f64) (local $e f64)
  (local.set $kind (i32.load offset=520 (global.get $SW5)))
  ;; a kind of the pulls: its own columns and line, the factor 1.0, the pairs' shells but for the own word's
  (if (i32.ge_u (local.get $kind) (i32.const 4))
    (then
      (f64.store offset=48 (i32.add (global.get $SWORK5) (i32.const 0x567C00))
        (call $r_line (local.get $row) (local.get $z) (local.get $kind)))  ;; PA
      (f64.store offset=32 (i32.add (global.get $SWORK5) (i32.const 0x567C00)) (f64.const 0.0))  ;; PA
      (f64.store offset=56 (i32.add (global.get $SWORK5) (i32.const 0x567C00)) (f64.const 1.0))  ;; PA
      (return
        (call $sf_shell (local.get $row)
          (select (i32.const 0) (i32.const 3) (i32.eq (local.get $kind) (i32.const 22)))))))
  (if (i32.eq (local.get $kind) (i32.const 3))
    (then
      (call $sf_pair (local.get $row) (i32.add (global.get $SWORK5) (i32.const 0x568000)) (local.get $z))  ;; RC
      (local.set $e (f64.load offset=216 (local.get $row)))
      (local.set $y
        (f64.sub
          (f64.sub
            (f64.sub (f64.sub (local.get $e) (f64.load offset=0 (i32.add (global.get $SWORK5) (i32.const 0x567C00))))
              (f64.load offset=8 (i32.add (global.get $SWORK5) (i32.const 0x567C00))))
            (f64.load offset=16 (i32.add (global.get $SWORK5) (i32.const 0x567C00))))
          (f64.load offset=24 (i32.add (global.get $SWORK5) (i32.const 0x567C00)))))  ;; PA
      ;; PA
      (f64.store offset=56 (i32.add (global.get $SWORK5) (i32.const 0x567C00)) (call $yf_weight (local.get $e))))
    (else
      (local.set $y (call $sf_triple (local.get $row) (local.get $z)))
      (local.set $y
        (select (f64.load offset=224 (local.get $row))
          (f64.sub (f64.load offset=216 (local.get $row)) (local.get $y))
          (local.get $kind)))
      (f64.store offset=32 (i32.add (global.get $SWORK5) (i32.const 0x567C00)) (f64.const 0.0))  ;; PA
      (f64.store offset=56 (i32.add (global.get $SWORK5) (i32.const 0x567C00)) (f64.const 1.0))))  ;; PA
  (f64.store offset=48 (i32.add (global.get $SWORK5) (i32.const 0x567C00)) (local.get $y))  ;; PA
  (call $sf_shell (local.get $row) (local.get $kind)))

;; $sf_deep(row, b) -> f64: THE FAR THIRD'S STRENGTH ON A TRIPLE, ((1 + (3 cos cos cos)) / (r1 r2 r3)^3) f f f over
;; the seats, f = 1 - (e^-(b r) (the sum of (b r)^m / m! to 6)) (FINE.md B8; referee `deep`).
;;   row: a triple's sites. b: one over bohr. Reads LN. Writes BO, TM.
(func $sf_deep (param $row i32) (param $b f64) (result f64)
  (local $t i32) (local $k i32) (local $m i32) (local $r0 f64) (local $r1 f64) (local $r2 f64) (local $c f64)
  (local $p f64) (local $e f64) (local $x f64) (local $u f64) (local $sum f64)
  (local.set $t (i32.add (global.get $SWORK5) (i32.const 0x567900)))  ;; TM
  (call $uf_body (local.get $row) (i32.add (global.get $UWORK5) (i32.const 0x785300)))  ;; BO
  (call $uf_body (i32.add (local.get $row) (i32.const 72))
    (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 216)))  ;; BO
  (call $uf_body (i32.add (local.get $row) (i32.const 144))
    (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 432)))  ;; BO
  (call $uf_less (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 288))
    (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 72))
    (local.get $t))  ;; BO
  (call $uf_less (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 504))
    (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 288))
    (i32.add (local.get $t) (i32.const 24)))  ;; BO
  (call $uf_less (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 72))
    (i32.add (i32.add (global.get $UWORK5) (i32.const 0x785300)) (i32.const 504))
    (i32.add (local.get $t) (i32.const 48)))  ;; BO
  (local.set $r0 (f64.sqrt (call $uf_dot (local.get $t) (local.get $t))))
  (local.set $r1
    (f64.sqrt (call $uf_dot (i32.add (local.get $t) (i32.const 24)) (i32.add (local.get $t) (i32.const 24)))))
  (local.set $r2
    (f64.sqrt (call $uf_dot (i32.add (local.get $t) (i32.const 48)) (i32.add (local.get $t) (i32.const 48)))))
  (local.set $c
    (f64.mul
      (f64.mul
        (f64.neg
          (f64.div (call $uf_dot (local.get $t) (i32.add (local.get $t) (i32.const 24)))
            (f64.mul (local.get $r0) (local.get $r1))))
        (f64.neg
          (f64.div (call $uf_dot (i32.add (local.get $t) (i32.const 24)) (i32.add (local.get $t) (i32.const 48)))
            (f64.mul (local.get $r1) (local.get $r2)))))
      (f64.neg
        (f64.div (call $uf_dot (i32.add (local.get $t) (i32.const 48)) (local.get $t))
          (f64.mul (local.get $r2) (local.get $r0))))))
  (local.set $p (f64.mul (f64.mul (local.get $r0) (local.get $r1)) (local.get $r2)))
  (local.set $e
    (f64.div (f64.add (f64.const 1.0) (f64.mul (f64.const 3.0) (local.get $c)))
      (f64.mul (f64.mul (local.get $p) (local.get $p)) (local.get $p))))
  (f64.store offset=72 (local.get $t) (local.get $r0))
  (f64.store offset=80 (local.get $t) (local.get $r1))
  (f64.store offset=88 (local.get $t) (local.get $r2))
  ;; one pass: side k / 8
  (loop $side
    (local.set $x (f64.mul (local.get $b) (f64.load offset=72 (i32.add (local.get $t) (local.get $k)))))
    (local.set $u (f64.const 1.0))
    (local.set $sum (f64.const 1.0))
    (local.set $m (i32.const 1))
    ;; one pass: term m
    (loop $term
      (local.set $u (f64.mul (local.get $u) (f64.div (local.get $x) (f64.convert_i32_s (local.get $m)))))
      (local.set $sum (f64.add (local.get $sum) (local.get $u)))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br_if $term (i32.lt_u (local.get $m) (i32.const 7))))
    (local.set $e
      (f64.mul (local.get $e)
        (f64.sub (f64.const 1.0) (f64.mul (call $l_exp (f64.neg (local.get $x))) (local.get $sum)))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $side (i32.lt_u (local.get $k) (i32.const 24))))
  (local.get $e))

;; ---------------------------------------------------------------------------------------------
;; squares in tiles of 4 by 4 (form5.rs, parts 7 and 9). A square of w columns and its right side is t = w / 4 rows of
;; tiles, row j with the tiles j to t, one after another, 128 bytes each; the right side is lane 0 of tile t. A pack
;; holds lines the same way: tile j of every line, 32 bytes a line

;; $sf_tile(a, b, n, to): ONE TILE GAINS n LINES: entry (j, k) takes a_j b_k of each line, the lines rising (referee
;; `join`). THE SIXTEEN SUMS OF A TILE, two whole sums a vector.
;;   a, b: tiles j and k of the lines. n: the lines, 1 or more. to: the tile. No result.
;; Must not break: an entry meets its lines in rising order; a product and then a sum, no fused one.
(func $sf_tile (param $a i32) (param $b i32) (param $n i32) (param $to i32)
  (local $x v128) (local $y v128) (local $s v128) (local $n0 v128) (local $n1 v128) (local $n2 v128) (local $n3 v128)
  (local $n4 v128) (local $n5 v128) (local $n6 v128) (local $n7 v128)
  (local.set $n0 (v128.load offset=0 (local.get $to)))
  (local.set $n1 (v128.load offset=16 (local.get $to)))
  (local.set $n2 (v128.load offset=32 (local.get $to)))
  (local.set $n3 (v128.load offset=48 (local.get $to)))
  (local.set $n4 (v128.load offset=64 (local.get $to)))
  (local.set $n5 (v128.load offset=80 (local.get $to)))
  (local.set $n6 (v128.load offset=96 (local.get $to)))
  (local.set $n7 (v128.load offset=112 (local.get $to)))
  ;; one pass: a line
  (loop $line
    (local.set $x (v128.load offset=0 (local.get $b)))
    (local.set $y (v128.load offset=16 (local.get $b)))
    (local.set $s (v128.load64_splat offset=0 (local.get $a)))
    (local.set $n0 (f64x2.add (local.get $n0) (f64x2.mul (local.get $s) (local.get $x))))
    (local.set $n1 (f64x2.add (local.get $n1) (f64x2.mul (local.get $s) (local.get $y))))
    (local.set $s (v128.load64_splat offset=8 (local.get $a)))
    (local.set $n2 (f64x2.add (local.get $n2) (f64x2.mul (local.get $s) (local.get $x))))
    (local.set $n3 (f64x2.add (local.get $n3) (f64x2.mul (local.get $s) (local.get $y))))
    (local.set $s (v128.load64_splat offset=16 (local.get $a)))
    (local.set $n4 (f64x2.add (local.get $n4) (f64x2.mul (local.get $s) (local.get $x))))
    (local.set $n5 (f64x2.add (local.get $n5) (f64x2.mul (local.get $s) (local.get $y))))
    (local.set $s (v128.load64_splat offset=24 (local.get $a)))
    (local.set $n6 (f64x2.add (local.get $n6) (f64x2.mul (local.get $s) (local.get $x))))
    (local.set $n7 (f64x2.add (local.get $n7) (f64x2.mul (local.get $s) (local.get $y))))
    (local.set $a (i32.add (local.get $a) (i32.const 32)))
    (local.set $b (i32.add (local.get $b) (i32.const 32)))
    (local.set $n (i32.sub (local.get $n) (i32.const 1)))
    (br_if $line (local.get $n)))
  (v128.store offset=0 (local.get $to) (local.get $n0))
  (v128.store offset=16 (local.get $to) (local.get $n1))
  (v128.store offset=32 (local.get $to) (local.get $n2))
  (v128.store offset=48 (local.get $to) (local.get $n3))
  (v128.store offset=64 (local.get $to) (local.get $n4))
  (v128.store offset=80 (local.get $to) (local.get $n5))
  (v128.store offset=96 (local.get $to) (local.get $n6))
  (v128.store offset=112 (local.get $to) (local.get $n7)))

;; $sf_join(a, b, wide, n, to, j, t): LINES JOIN A SQUARE from its tile row j on.
;;   a, b: two packs of the same lines, a's the rows' and b's the columns'. wide: bytes from a tile of a pack to the
;;   next. n: the lines; none is no work. to: tile (j, j) of the square. t: the square's tile rows. No result.
(func $sf_join (param $a i32) (param $b i32) (param $wide i32) (param $n i32) (param $to i32) (param $j i32)
  (param $t i32)
  (local $k i32)
  (if (i32.or (i32.eq (local.get $n) (i32.const 0)) (i32.ge_u (local.get $j) (local.get $t))) (then (return)))
  ;; one pass: tile row j
  (loop $row
    (local.set $k (local.get $j))
    ;; one pass: tile k of it
    (loop $tile
      (call $sf_tile (i32.add (local.get $a) (i32.mul (local.get $j) (local.get $wide)))
        (i32.add (local.get $b) (i32.mul (local.get $k) (local.get $wide)))
        (local.get $n)
        (local.get $to))
      (local.set $to (i32.add (local.get $to) (i32.const 128)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br_if $tile (i32.le_u (local.get $k) (local.get $t))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $row (i32.lt_u (local.get $j) (local.get $t)))))

;; $sf_tiles() -> i32: the bytes of the open kind's square in tiles, (t (t + 3) / 2) 128. Reads SW5's width.
(func $sf_tiles (result i32)
  (local $t i32)
  (local.set $t (i32.shr_u (i32.load offset=556 (global.get $SW5)) (i32.const 2)))
  (i32.shl (i32.mul (local.get $t) (i32.add (local.get $t) (i32.const 3))) (i32.const 6)))

;; $sf_scales(): THE SCALES over all ten folds at SC, 1 / sqrt(sum / rows), 1.0 where the sum is 0.0 and past the last
;; column (referee `scales`). No result. Reads DV, SW5.
(func $sf_scales
  (local $j i32) (local $k i32) (local $w i32) (local $d f64) (local $n f64)
  (local.set $w (i32.shl (i32.load offset=556 (global.get $SW5)) (i32.const 3)))
  (local.set $n (f64.convert_i32_s (i32.load offset=532 (global.get $SW5))))
  ;; one pass: column j / 8
  (loop $column
    (local.set $d (f64.const 0.0))
    (local.set $k (i32.const 0))
    ;; one pass: a fold, 6,016 bytes
    (loop $fold
      ;; DV
      (local.set $d
        (f64.add (local.get $d)
          (f64.load offset=0
            (i32.add (i32.add (i32.add (global.get $SWORK5) (i32.const 0x500000)) (local.get $k)) (local.get $j)))))
      (local.set $k (i32.add (local.get $k) (i32.const 6016)))
      (br_if $fold (i32.lt_u (local.get $k) (i32.const 60160))))
    ;; SC
    (f64.store offset=0 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x510000)) (local.get $j)) (f64.const 1.0))
    (if (f64.ne (local.get $d) (f64.const 0.0))
      (then
        (f64.store offset=0 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x510000)) (local.get $j))
          (f64.div (f64.const 1.0) (f64.sqrt (f64.div (local.get $d) (local.get $n)))))))  ;; SC
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $column (i32.lt_u (local.get $j) (local.get $w))))
  (v128.store offset=0 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x510000)) (local.get $j))
    (f64x2.splat (f64.const 1.0)))  ;; SC
  (v128.store offset=16 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x510000)) (local.get $j))
    (f64x2.splat (f64.const 1.0))))  ;; SC

;; $sf_total(): THE TEN FOLDS' SQUARES IN ONE at TOT, the first and then each next, rising (referee `without`). No
;; result. Reads SQF.
(func $sf_total
  (local $n i32) (local $k i32) (local $p i32) (local $q i32) (local $end i32)
  (local.set $n (call $sf_tiles))
  (call $m_copy (i32.add (global.get $SFOLD5) (i32.const 0x15E0000)) (global.get $SFOLD5) (local.get $n))  ;; TOT, SQF
  (local.set $k (i32.const 1))
  ;; one pass: fold k
  (loop $fold
    (local.set $p (i32.add (global.get $SFOLD5) (i32.const 0x15E0000)))  ;; TOT
    (local.set $end (i32.add (local.get $p) (local.get $n)))
    (local.set $q (i32.add (global.get $SFOLD5) (i32.mul (local.get $k) (i32.const 0x230000))))  ;; SQF
    ;; one pass: four numbers
    (loop $four
      (v128.store offset=0 (local.get $p)
        (f64x2.add (v128.load offset=0 (local.get $p)) (v128.load offset=0 (local.get $q))))
      (v128.store offset=16 (local.get $p)
        (f64x2.add (v128.load offset=16 (local.get $p)) (v128.load offset=16 (local.get $q))))
      (local.set $p (i32.add (local.get $p) (i32.const 32)))
      (local.set $q (i32.add (local.get $q) (i32.const 32)))
      (br_if $four (i32.lt_u (local.get $p) (local.get $end))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $fold (i32.lt_u (local.get $k) (i32.const 10)))))

;; $sf_liquid(f) -> i32: THE LIQUID'S ROWS WITHOUT FOLD f laid as lines at PAN, two a draw that holds: its push and
;; its energy, each times ((all / kept) 10) over its noise (FINE.md B10; referee `without`).
;;   f: a fold, or 10 for none left out. Result: how many lines. Reads LIQ, ST. Writes PAN.
(func $sf_liquid (param $f i32) (result i32)
  (local $k i32) (local $g i32) (local $e i32) (local $j i32) (local $n i32) (local $p i32) (local $q i32)
  (local $all f64) (local $kept f64) (local $by f64) (local $t f64)
  ;; one pass: draw k
  (loop $draw
    (local.set $all (f64.const 0.0))
    (local.set $g (i32.const 0))
    ;; one pass: the twins of fold g / 8
    (loop $fold
      (local.set $all
        (f64.add (local.get $all)
          (f64.load offset=1152
            (i32.add
              (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.mul (local.get $k) (i32.const 80)))
              (local.get $g)))))  ;; ST
      (local.set $g (i32.add (local.get $g) (i32.const 8)))
      (br_if $fold (i32.lt_u (local.get $g) (i32.const 80))))
    (local.set $kept (local.get $all))
    (if (i32.lt_u (local.get $f) (i32.const 10))
      (then
        (local.set $kept
          (f64.sub (local.get $all)
            (f64.load offset=1152
              (i32.add
                (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.mul (local.get $k) (i32.const 80)))
                (i32.shl (local.get $f) (i32.const 3))))))))  ;; ST
    (if (i32.and (f64.ge (local.get $all) (f64.const 20.0)) (f64.gt (local.get $kept) (f64.const 0.0)))
      (then
        (local.set $e (i32.const 0))
        ;; one pass: the push, and then the energy
        (loop $word
          (local.set $by
            (f64.load offset=640
              (i32.add
                (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.shl (local.get $k) (i32.const 4)))
                (i32.shl (local.get $e) (i32.const 3)))))  ;; ST
          (if (f64.gt (local.get $by) (f64.const 0.0))
            (then
              (local.set $by
                (f64.div (f64.mul (f64.div (local.get $all) (local.get $kept)) (f64.const 10.0)) (local.get $by)))
              ;; LIQ
              (local.set $p
                (i32.add (i32.add (global.get $SWORK5) (i32.const 0x300000))
                  (i32.mul (i32.add (i32.mul (local.get $k) (i32.const 20)) (local.get $e)) (i32.const 3176))))
              (local.set $q (i32.add (global.get $SWORK5) (i32.shl (local.get $n) (i32.const 5))))  ;; PAN
              (v128.store offset=0 (i32.add (local.get $q) (i32.const 1305216)) (f64x2.splat (f64.const 0.0)))
              (v128.store offset=16 (i32.add (local.get $q) (i32.const 1305216)) (f64x2.splat (f64.const 0.0)))
              (local.set $j (i32.const 0))
              ;; one pass: column j, and past the last one the right side
              (loop $column
                (local.set $t (f64.const 0.0))
                (local.set $g (i32.const 0))
                ;; one pass: fold g / 6,352, two rows of 397 f64
                (loop $part
                  (local.set $t
                    (f64.add (local.get $t)
                      (f64.load offset=0
                        (i32.add (i32.add (local.get $p) (local.get $g)) (i32.shl (local.get $j) (i32.const 3))))))
                  (local.set $g (i32.add (local.get $g) (i32.const 6352)))
                  (br_if $part (i32.lt_u (local.get $g) (i32.const 63520))))
                (if (i32.lt_u (local.get $f) (i32.const 10))
                  (then
                    (local.set $t
                      (f64.sub (local.get $t)
                        (f64.load offset=0
                          (i32.add (i32.add (local.get $p) (i32.mul (local.get $f) (i32.const 6352)))
                            (i32.shl (local.get $j) (i32.const 3))))))))
                (f64.store offset=0
                  (i32.add
                    (i32.add (local.get $q) (i32.mul (i32.shr_u (local.get $j) (i32.const 2)) (i32.const 13184)))
                    (i32.shl (i32.and (local.get $j) (i32.const 3)) (i32.const 3)))
                  (f64.mul (local.get $t) (local.get $by)))
                (local.set $j (i32.add (local.get $j) (i32.const 1)))
                (br_if $column (i32.lt_u (local.get $j) (i32.const 397))))
              (local.set $n (i32.add (local.get $n) (i32.const 1)))))
          (local.set $e (i32.add (local.get $e) (i32.const 1)))
          (br_if $word (i32.lt_u (local.get $e) (i32.const 2))))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $draw (i32.lt_u (local.get $k) (i32.const 32))))
  (local.get $n))

;; $sf_without(f): THE SCALED SQUARE WITHOUT FOLD f at SCA: the whole less the fold's, the liquid's rows for the
;; pairs, and then each entry (N s_j) s_k (referee `without`).
;;   f: a fold, or 10 for none left out. No result. Reads TOT, SQF, SC. Writes SCA, and PAN for the pairs.
(func $sf_without (param $f i32)
  (local $n i32) (local $p i32) (local $q i32) (local $end i32) (local $j i32) (local $k i32) (local $t i32)
  (local $a i32) (local $s i32) (local $x v128) (local $y v128) (local $z v128)
  (local.set $n (call $sf_tiles))
  (local.set $t (i32.shr_u (i32.load offset=556 (global.get $SW5)) (i32.const 2)))
  (call $m_copy (i32.add (global.get $SFOLD5) (i32.const 0x1810000))
    (i32.add (global.get $SFOLD5) (i32.const 0x15E0000))
    (local.get $n))  ;; SCA, TOT
  (if (i32.lt_u (local.get $f) (i32.const 10))
    (then
      (local.set $p (i32.add (global.get $SFOLD5) (i32.const 0x1810000)))  ;; SCA
      (local.set $end (i32.add (local.get $p) (local.get $n)))
      (local.set $q (i32.add (global.get $SFOLD5) (i32.mul (local.get $f) (i32.const 0x230000))))  ;; SQF
      ;; one pass: four numbers
      (loop $four
        (v128.store offset=0 (local.get $p)
          (f64x2.sub (v128.load offset=0 (local.get $p)) (v128.load offset=0 (local.get $q))))
        (v128.store offset=16 (local.get $p)
          (f64x2.sub (v128.load offset=16 (local.get $p)) (v128.load offset=16 (local.get $q))))
        (local.set $p (i32.add (local.get $p) (i32.const 32)))
        (local.set $q (i32.add (local.get $q) (i32.const 32)))
        (br_if $four (i32.lt_u (local.get $p) (local.get $end))))))
  (if (i32.eq (i32.load offset=520 (global.get $SW5)) (i32.const 3))
    (then
      (local.set $n (call $sf_liquid (local.get $f)))
      (call $sf_join (global.get $SWORK5) (global.get $SWORK5) (i32.const 13184) (local.get $n)
        (i32.add (global.get $SFOLD5) (i32.const 0x1810000))
        (i32.const 0)
        (local.get $t))))  ;; PAN, SCA
  (local.set $p (i32.add (global.get $SFOLD5) (i32.const 0x1810000)))  ;; SCA
  ;; one pass: tile row j
  (loop $row
    (local.set $k (local.get $j))
    ;; one pass: tile k of it
    (loop $tile
      (local.set $s
        (i32.add (i32.add (global.get $SWORK5) (i32.const 0x510000)) (i32.shl (local.get $k) (i32.const 5))))  ;; SC
      (local.set $y (v128.load offset=0 (local.get $s)))
      (local.set $z (v128.load offset=16 (local.get $s)))
      (local.set $s
        (i32.add (i32.add (global.get $SWORK5) (i32.const 0x510000)) (i32.shl (local.get $j) (i32.const 5))))  ;; SC
      (local.set $a (i32.const 0))
      ;; one pass: a row of the tile
      (loop $line
        (local.set $x (v128.load64_splat offset=0 (i32.add (local.get $s) (local.get $a))))
        (v128.store offset=0 (local.get $p)
          (f64x2.mul (f64x2.mul (v128.load offset=0 (local.get $p)) (local.get $x)) (local.get $y)))
        (v128.store offset=16 (local.get $p)
          (f64x2.mul (f64x2.mul (v128.load offset=16 (local.get $p)) (local.get $x)) (local.get $z)))
        (local.set $p (i32.add (local.get $p) (i32.const 32)))
        (local.set $a (i32.add (local.get $a) (i32.const 8)))
        (br_if $line (i32.lt_u (local.get $a) (i32.const 32))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br_if $tile (i32.le_u (local.get $k) (local.get $t))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $row (i32.lt_u (local.get $j) (local.get $t)))))

;; $sf_peel(j, end, t, from): tile rows j to end - 1 of a square, from its tile (j, j) on, laid as whole rows in LRO
;; (6,016 bytes a row, the right side past the last column). No result. Writes LRO.
(func $sf_peel (param $j i32) (param $end i32) (param $t i32) (param $from i32)
  (local $k i32) (local $a i32) (local $to i32)
  ;; one pass: tile row j
  (loop $row
    (local.set $k (local.get $j))
    ;; one pass: tile k of it
    (loop $tile
      (local.set $to
        (i32.add
          (i32.add (i32.add (global.get $SFOLD5) (i32.const 0x1C80000)) (i32.mul (local.get $j) (i32.const 24064)))
          (i32.shl (local.get $k) (i32.const 5))))  ;; LRO
      (local.set $a (i32.const 0))
      ;; one pass: a row of the tile
      (loop $line
        (v128.store offset=0 (local.get $to) (v128.load offset=0 (local.get $from)))
        (v128.store offset=16 (local.get $to) (v128.load offset=16 (local.get $from)))
        (local.set $from (i32.add (local.get $from) (i32.const 32)))
        (local.set $to (i32.add (local.get $to) (i32.const 6016)))
        (local.set $a (i32.add (local.get $a) (i32.const 1)))
        (br_if $line (i32.lt_u (local.get $a) (i32.const 4))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br_if $tile (i32.le_u (local.get $k) (local.get $t))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $row (i32.lt_u (local.get $j) (local.get $end)))))

;; $sf_block(j, end, wide) -> i32: THE FACTOR OF A BLOCK OF ROWS, whose earlier columns are taken off: each row less
;; the block's rows before it, times what they have at its own column, and then over its root (referee `solve`).
;;   j, end: the block's rows. wide: the bytes of a row and its right side. Result: 1, or 0 where a square is not over
;;   0.0. Reads and writes LRO: row j of it is column j of the factor.
(func $sf_block (param $j i32) (param $end i32) (param $wide i32) (result i32)
  (local $first i32) (local $k i32) (local $i i32) (local $p i32) (local $q i32) (local $by v128) (local $d f64)
  (local.set $first (local.get $j))
  ;; one pass: row j
  (loop $row
    ;; LRO
    (local.set $p
      (i32.add (i32.add (global.get $SFOLD5) (i32.const 0x1C80000)) (i32.mul (local.get $j) (i32.const 6016))))
    (local.set $k (local.get $first))
    (if (i32.lt_u (local.get $k) (local.get $j))
      (then
        ;; one pass: row k before it
        (loop $before
          ;; LRO
          (local.set $q
            (i32.add (i32.add (global.get $SFOLD5) (i32.const 0x1C80000)) (i32.mul (local.get $k) (i32.const 6016))))
          (local.set $by (v128.load64_splat offset=0 (i32.add (local.get $q) (i32.shl (local.get $j) (i32.const 3)))))
          (local.set $i (i32.shl (i32.and (local.get $j) (i32.const -2)) (i32.const 3)))
          ;; one pass: two entries
          (loop $two
            (v128.store offset=0 (i32.add (local.get $p) (local.get $i))
              (f64x2.sub (v128.load offset=0 (i32.add (local.get $p) (local.get $i)))
                (f64x2.mul (local.get $by) (v128.load offset=0 (i32.add (local.get $q) (local.get $i))))))
            (local.set $i (i32.add (local.get $i) (i32.const 16)))
            (br_if $two (i32.lt_u (local.get $i) (local.get $wide))))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br_if $before (i32.lt_u (local.get $k) (local.get $j))))))
    (local.set $d (f64.load offset=0 (i32.add (local.get $p) (i32.shl (local.get $j) (i32.const 3)))))
    (if (i32.eqz (f64.gt (local.get $d) (f64.const 0.0))) (then (return (i32.const 0))))
    (local.set $d (f64.sqrt (local.get $d)))
    (local.set $by (f64x2.splat (local.get $d)))
    (local.set $i (i32.shl (i32.and (local.get $j) (i32.const -2)) (i32.const 3)))
    ;; one pass: two entries over the root
    (loop $over
      (v128.store offset=0 (i32.add (local.get $p) (local.get $i))
        (f64x2.div (v128.load offset=0 (i32.add (local.get $p) (local.get $i))) (local.get $by)))
      (local.set $i (i32.add (local.get $i) (i32.const 16)))
      (br_if $over (i32.lt_u (local.get $i) (local.get $wide))))
    (f64.store offset=0 (i32.add (local.get $p) (i32.shl (local.get $j) (i32.const 3))) (local.get $d))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $row (i32.lt_u (local.get $j) (local.get $end))))
  (i32.const 1))

;; $sf_solve(add) -> i32: THE ANSWER OF THE SCALED SQUARE WITH A RIDGE at XV: the factor in blocks of 44 columns, the
;; right side carried with it as one more column, and the second triangle from the last number up (FINE.md B10;
;; referee `solve`).
;;   add: what the diagonal gains. Result: 1, or 0 where there is no factor. Reads SCA, SW5's width. Writes WRK, LRO,
;;   NEG, POS, XV.
;; Must not break: every entry meets the columns before its own in rising order, and so does the right side; a
;; difference is a sum with the other sign, so one tile's text serves both.
(func $sf_solve (param $add f64) (result i32)
  (local $t i32) (local $j i32) (local $k i32) (local $p i32) (local $q i32) (local $a i32) (local $w i32)
  (local $i i32) (local $x f64)
  (local.set $w (i32.load offset=556 (global.get $SW5)))
  (local.set $t (i32.shr_u (local.get $w) (i32.const 2)))
  (call $m_copy (i32.add (global.get $SFOLD5) (i32.const 0x1A40000))
    (i32.add (global.get $SFOLD5) (i32.const 0x1810000))
    (call $sf_tiles))  ;; WRK, SCA
  ;; the ridge. One pass: tile (j, j)
  (local.set $p (i32.add (global.get $SFOLD5) (i32.const 0x1A40000)))  ;; WRK
  (loop $ridge
    (local.set $a (i32.const 0))
    ;; one pass: an entry of its diagonal, 40 bytes on
    (loop $entry
      (f64.store offset=0 (i32.add (local.get $p) (local.get $a))
        (f64.add (f64.load offset=0 (i32.add (local.get $p) (local.get $a))) (local.get $add)))
      (local.set $a (i32.add (local.get $a) (i32.const 40)))
      (br_if $entry (i32.lt_u (local.get $a) (i32.const 160))))
    (local.set $p
      (i32.add (local.get $p)
        (i32.shl (i32.add (i32.sub (local.get $t) (local.get $j)) (i32.const 1)) (i32.const 7))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $ridge (i32.lt_u (local.get $j) (local.get $t))))
  ;; one pass: a block of eleven tile rows from tile (j, j) at p
  (local.set $p (i32.add (global.get $SFOLD5) (i32.const 0x1A40000)))  ;; WRK
  (local.set $j (i32.const 0))
  (loop $block
    ;; the last block has the tile rows that are left
    (local.set $k
      (select (i32.add (local.get $j) (i32.const 11)) (local.get $t)
        (i32.lt_u (i32.add (local.get $j) (i32.const 11)) (local.get $t))))
    (call $sf_peel (local.get $j) (local.get $k) (local.get $t) (local.get $p))
    (if
      (i32.eqz
        (call $sf_block (i32.shl (local.get $j) (i32.const 2)) (i32.shl (local.get $k) (i32.const 2))
          (i32.add (i32.shl (local.get $t) (i32.const 5)) (i32.const 32))))
      (then (return (i32.const 0))))
    ;; tile (j + 11, j + 11) is eleven rows of t - j + 1 tiles and fewer on: 11 (t - j + 1) - 55
    (local.set $p
      (i32.add (local.get $p)
        (i32.shl
          (i32.sub (i32.mul (i32.add (i32.sub (local.get $t) (local.get $j)) (i32.const 1)) (i32.const 11))
            (i32.const 55))
          (i32.const 7))))
    (local.set $k (i32.add (local.get $j) (i32.const 11)))
    ;; the block's rows as lines, and the same with the other sign
    (if (i32.lt_u (local.get $k) (local.get $t))
      (then
        ;; one pass: tile k of every line
        (loop $pack
          (local.set $q
            (i32.add
              (i32.add (i32.add (global.get $SFOLD5) (i32.const 0x1C80000))
                (i32.mul (local.get $j) (i32.const 24064)))
              (i32.shl (local.get $k) (i32.const 5))))  ;; LRO
          (local.set $a (i32.mul (local.get $k) (i32.const 1408)))
          (local.set $i (i32.const 44))
          ;; one pass: a line
          (loop $line
            (v128.store offset=0 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x2A8000)) (local.get $a))
              (v128.load offset=0 (local.get $q)))  ;; POS
            (v128.store offset=16 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x2A8000)) (local.get $a))
              (v128.load offset=16 (local.get $q)))  ;; POS
            (v128.store offset=0 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x260000)) (local.get $a))
              (f64x2.neg (v128.load offset=0 (local.get $q))))  ;; NEG
            (v128.store offset=16 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x260000)) (local.get $a))
              (f64x2.neg (v128.load offset=16 (local.get $q))))  ;; NEG
            (local.set $q (i32.add (local.get $q) (i32.const 6016)))
            (local.set $a (i32.add (local.get $a) (i32.const 32)))
            (local.set $i (i32.sub (local.get $i) (i32.const 1)))
            (br_if $line (local.get $i)))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br_if $pack (i32.le_u (local.get $k) (local.get $t))))))
    (call $sf_join (i32.add (global.get $SWORK5) (i32.const 0x260000))
      (i32.add (global.get $SWORK5) (i32.const 0x2A8000))
      (i32.const 1408)
      (i32.const 44)
      (local.get $p)
      (i32.add (local.get $j) (i32.const 11))
      (local.get $t))  ;; NEG, POS
    (local.set $j (i32.add (local.get $j) (i32.const 11)))
    (br_if $block (i32.lt_u (local.get $j) (local.get $t))))
  ;; the second triangle. One pass: number i, from the last one up, less what the numbers past it hold, rising
  (local.set $i (i32.sub (local.get $w) (i32.const 1)))
  (loop $up
    ;; LRO
    (local.set $q
      (i32.add (i32.add (global.get $SFOLD5) (i32.const 0x1C80000)) (i32.mul (local.get $i) (i32.const 6016))))
    (local.set $x (f64.load offset=0 (i32.add (local.get $q) (i32.shl (local.get $w) (i32.const 3)))))
    (local.set $k (i32.add (local.get $i) (i32.const 1)))
    (if (i32.lt_u (local.get $k) (local.get $w))
      (then
        ;; one pass: number k past it
        (loop $past
          (local.set $x
            (f64.sub (local.get $x)
              (f64.mul (f64.load offset=0 (i32.add (local.get $q) (i32.shl (local.get $k) (i32.const 3))))
                (f64.load offset=0
                  (i32.add (i32.add (global.get $SWORK5) (i32.const 0x560000))
                    (i32.shl (local.get $k) (i32.const 3)))))))  ;; XV
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br_if $past (i32.lt_u (local.get $k) (local.get $w))))))
    ;; XV
    (f64.store offset=0
      (i32.add (i32.add (global.get $SWORK5) (i32.const 0x560000)) (i32.shl (local.get $i) (i32.const 3)))
      (f64.div (local.get $x) (f64.load offset=0 (i32.add (local.get $q) (i32.shl (local.get $i) (i32.const 3))))))
    (local.set $i (i32.sub (local.get $i) (i32.const 1)))
    (br_if $up (i32.ge_s (local.get $i) (i32.const 0))))
  (i32.const 1))

;; $sf_unscale(to, step): the answer times its scales, a number every step bytes (referee `s_close`, `all`). No
;; result. Reads XV, SC, SW5's width.
(func $sf_unscale (param $to i32) (param $step i32)
  (local $j i32) (local $w i32)
  (local.set $w (i32.shl (i32.load offset=556 (global.get $SW5)) (i32.const 3)))
  ;; one pass: number j / 8
  (loop $number
    (f64.store offset=0 (local.get $to)
      (f64.mul (f64.load offset=0 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x560000)) (local.get $j)))
        (f64.load offset=0 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x510000)) (local.get $j)))))  ;; XV, SC
    (local.set $to (i32.add (local.get $to) (local.get $step)))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $number (i32.lt_u (local.get $j) (local.get $w)))))

;; $sf_ridge(r) -> f64: ridge r of the open kind, 1 / t: t is 1e7 for the thirds, 1e4 for the shift and 1e10 for the
;; pairs, 1e7 for the pulls by second order, kinds 4 to 9, and 1e4 past them, r times over 10 (FINE.md B10, PULLS.md
;; B5; referee `ridge`). Reads SW5's kind.
(func $sf_ridge (param $r i32) (result f64)
  (local $t f64) (local $kind i32)
  (local.set $kind (i32.load offset=520 (global.get $SW5)))
  (local.set $t
    (select (select (f64.const 10000000000.0) (f64.const 10000.0) (i32.eq (local.get $kind) (i32.const 3)))
      (f64.const 10000000.0)
      (i32.and (i32.ne (local.get $kind) (i32.const 0))
        (i32.ge_u (i32.sub (local.get $kind) (i32.const 4)) (i32.const 6)))))
  (if (local.get $r)
    (then
      ;; one pass: a tenth
      (loop $tenth
        (local.set $t (f64.div (local.get $t) (f64.const 10.0)))
        (local.set $r (i32.sub (local.get $r) (i32.const 1)))
        (br_if $tenth (local.get $r)))))
  (f64.div (f64.const 1.0) (local.get $t)))

;; ---------------------------------------------------------------------------------------------
;; the shells, the ratio, the noise and the pick (form5.rs, parts 6, 8 and 9)

;; $sf_noise(x, xx, m) -> f64: the root of xx - ((x x) / m), 0.0 where that or m is not over 0.0 (referee `noise`).
(func $sf_noise (param $x f64) (param $xx f64) (param $m f64) (result f64)
  (if (i32.eqz (f64.gt (local.get $m) (f64.const 0.0))) (then (return (f64.const 0.0))))
  (local.set $x (f64.sub (local.get $xx) (f64.div (f64.mul (local.get $x) (local.get $x)) (local.get $m))))
  (if (i32.eqz (f64.gt (local.get $x) (f64.const 0.0))) (then (return (f64.const 0.0))))
  (f64.sqrt (local.get $x)))

;; $sf_best() -> i32: the ridge of the last pass, the first of the least scores among those that stand; 0 at pass 0
;; (referee `best`). Reads ST, SW5.
(func $sf_best (result i32)
  (local $r i32) (local $place i32) (local $least f64) (local $x f64)
  (if (i32.eqz (i32.load offset=524 (global.get $SW5))) (then (return (i32.const 0))))
  (local.set $least (f64.const inf))
  ;; one pass: ridge r
  (loop $ridge
    (local.set $x
      (f64.load offset=5632
        (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.shl (local.get $r) (i32.const 3)))))  ;; ST
    (if
      (i32.and (i32.and (i32.shr_u (i32.load offset=552 (global.get $SW5)) (local.get $r)) (i32.const 1))
        (f64.lt (local.get $x) (local.get $least)))
      (then
        (local.set $least (local.get $x))
        (local.set $place (local.get $r))))
    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br_if $ridge (i32.lt_u (local.get $r) (i32.const 4))))
  (local.get $place))

;; $sf_weigh(place): WHAT THE NEXT PASS WEIGHS BY, of the errors left out at a ridge (referee `weigh` and `ratio`):
;; the twelve shells' sizes, the ratio of a twin's sum to its difference, the draws' noise.
;;   place: the ridge. No result. Reads ST, SW5. Writes the sizes @192 and the noise @640 of ST, mu of SW5.
(func $sf_weigh (param $place i32)
  (local $s i32) (local $v i32) (local $p i32) (local $last f64) (local $x f64) (local $a f64) (local $b f64)
  (local.set $p (i32.add (global.get $SWORK5) (i32.const 0x570000)))  ;; ST
  (local.set $v (i32.add (local.get $p) (i32.shl (local.get $place) (i32.const 3))))
  ;; one pass: shell s / 8, an empty one the size before it
  (loop $shell
    (local.set $x (f64.load offset=0 (i32.add (local.get $p) (local.get $s))))
    (if (f64.ne (local.get $x) (f64.const 0.0))
      (then
        (local.set $last
          (f64.sqrt
            (f64.div (f64.load offset=4096 (i32.add (local.get $v) (i32.shl (local.get $s) (i32.const 2))))
              (local.get $x))))
        (if (f64.eq (local.get $last) (f64.const 0.0)) (then (local.set $last (f64.const 1.0))))))
    (f64.store offset=192 (i32.add (local.get $p) (local.get $s)) (local.get $last))
    (local.set $s (i32.add (local.get $s) (i32.const 8)))
    (br_if $shell (i32.lt_u (local.get $s) (i32.const 96))))
  ;; one pass: from the last shell down, an empty first one the size of the next
  (loop $down
    (local.set $s (i32.sub (local.get $s) (i32.const 8)))
    (if (f64.eq (f64.load offset=192 (i32.add (local.get $p) (local.get $s))) (f64.const 0.0))
      (then
        (f64.store offset=192 (i32.add (local.get $p) (local.get $s)) (local.get $last))))
    (local.set $last (f64.load offset=192 (i32.add (local.get $p) (local.get $s))))
    (br_if $down (local.get $s)))
  ;; the ratio. One pass: shell s / 8
  (if (i32.load offset=524 (global.get $SW5))
    (then
      (loop $ratio
        (local.set $x
          (f64.mul (f64.load offset=192 (i32.add (local.get $p) (local.get $s)))
            (f64.load offset=192 (i32.add (local.get $p) (local.get $s)))))
        (local.set $a
          (f64.add (local.get $a)
            (f64.div (f64.load offset=4864 (i32.add (local.get $v) (i32.shl (local.get $s) (i32.const 2))))
              (local.get $x))))
        (local.set $b
          (f64.add (local.get $b)
            (f64.div (f64.load offset=5248 (i32.add (local.get $v) (i32.shl (local.get $s) (i32.const 2))))
              (local.get $x))))
        (local.set $s (i32.add (local.get $s) (i32.const 8)))
        (br_if $ratio (i32.lt_u (local.get $s) (i32.const 96))))))
  (f64.store offset=560 (global.get $SW5) (f64.const 1.0))
  (if (i32.and (f64.gt (local.get $a) (f64.const 0.0)) (f64.gt (local.get $b) (f64.const 0.0)))
    (then
      (f64.store offset=560 (global.get $SW5) (f64.div (local.get $a) (local.get $b)))))
  ;; one pass: the noise of draw s, its push and its energy
  (local.set $s (i32.const 0))
  (loop $draw
    (local.set $x (f64.load offset=384 (i32.add (local.get $p) (i32.shl (local.get $s) (i32.const 3)))))
    (f64.store offset=640 (i32.add (local.get $p) (i32.shl (local.get $s) (i32.const 4)))
      (call $sf_noise (f64.load offset=5728 (local.get $v)) (f64.load offset=5760 (local.get $v)) (local.get $x)))
    (f64.store offset=648 (i32.add (local.get $p) (i32.shl (local.get $s) (i32.const 4)))
      (call $sf_noise (f64.load offset=5664 (local.get $v)) (f64.load offset=5696 (local.get $v)) (local.get $x)))
    (local.set $v (i32.add (local.get $v) (i32.const 128)))
    (local.set $s (i32.add (local.get $s) (i32.const 1)))
    (br_if $draw (i32.lt_u (local.get $s) (i32.const 32)))))

;; $sf_sixth(k): C6' BY ITS CLOSED LINE with the four sources at k (FINE.md B7; referee `sixth`): -((the lines' sum -
;; the sources' part) / the squares' sum) over the pairs past 17 bohr; without such a pair it stays.
;;   k: four f64. No result. Reads and writes SW5.
(func $sf_sixth (param $k i32)
  (local $m i32) (local $t f64)
  (if (f64.eq (f64.load offset=584 (global.get $SW5)) (f64.const 0.0)) (then (return)))
  ;; one pass: source m / 8
  (loop $source
    (local.set $t
      (f64.add (local.get $t)
        (f64.mul (f64.load offset=0 (i32.add (local.get $k) (local.get $m)))
          (f64.load offset=592 (i32.add (global.get $SW5) (local.get $m))))))
    (local.set $m (i32.add (local.get $m) (i32.const 8)))
    (br_if $source (i32.lt_u (local.get $m) (i32.const 32))))
  (f64.store offset=568 (global.get $SW5)
    (f64.neg
      (f64.div (f64.sub (f64.load offset=576 (global.get $SW5)) (local.get $t))
        (f64.load offset=584 (global.get $SW5))))))

;; $sf_all(place) -> i32: THE PASS'S FIT OF EVERY ROW at a ridge, its numbers unscaled at XV (referee `all`).
;;   place: the ridge. Result: 1, or 0 where there is no factor.
(func $sf_all (param $place i32) (result i32)
  (call $sf_scales)
  (call $sf_total)
  (call $sf_without (i32.const 10))
  (if
    (i32.eqz
      (call $sf_solve
        (f64.mul (call $sf_ridge (local.get $place)) (f64.convert_i32_s (i32.load offset=532 (global.get $SW5))))))
    (then (return (i32.const 0))))
  (call $sf_unscale (i32.add (global.get $SWORK5) (i32.const 0x560000)) (i32.const 8))  ;; XV
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; the calls (FINE.md B9 to B11)

;; $s_room() -> i32 (export "s_room"): where the host lays rows: 2,048 of 256 bytes. The header has a row's words.
(func $s_room (export "s_room") (result i32)
  (global.get $SROWS5))  ;; ROOM

;; $s_head() -> i32 (export "s_head"): A FORMING BEGINS with the head, 128 bytes, that stands at the room (referee
;; `s_head`). Result: 0. Reads SROWS5. Writes RC, LE, SW5.
(func $s_head (export "s_head") (result i32)
  (call $m_zero (i32.add (global.get $SWORK5) (i32.const 0x568000)) (i32.const 25376))  ;; RC
  (call $m_copy (i32.add (global.get $SWORK5) (i32.const 0x568000)) (global.get $SROWS5) (i32.const 128))  ;; RC, ROOM
  (i32.store offset=0 (i32.add (global.get $SWORK5) (i32.const 0x568000)) (i32.const 0))  ;; RC
  (call $m_zero (i32.add (global.get $SWORK5) (i32.const 0x57C000)) (i32.const 2048))  ;; LE
  (i32.store offset=512 (global.get $SW5) (i32.const 1))
  (i32.store offset=516 (global.get $SW5) (i32.const 0))
  (i32.store offset=528 (global.get $SW5) (i32.const 0))
  (i32.const 0))

;; $s_open(kind, pass) -> i32 (export "s_open"): A PASS OF A KIND OPENS (referee `s_open`): from pass 2 on the rows'
;; weights come from what the pass before left out at its best ridge; at pass 1 every shell has one size, the root
;; mean square of all the lines. The sums start at +0.0.
;;   kind: 0 the thirds, 1 the wider space's shift, 2 the deep triples, 3 the pairs, under s_head's head; 4 to 22 the
;;   pulls and the own word, under r_head's, each once and in any order. pass: 0 to 3.
;; Result: 0; -1 with code 5 out of order, 14 where the last pass read other rows than it summed, 4 no factor.
;; Reads ST, RC. Writes SW5, ST, SQF, DV, LIQ.
(func $s_open (export "s_open") (param $kind i32) (param $pass i32) (result i32)
  (local $place i32) (local $k i32) (local $done i32) (local $size f64)
  (if
    (i32.or (i32.eqz (i32.load offset=512 (global.get $SW5)))
      (i32.or
        (if (result i32) (i32.eq (i32.load offset=512 (global.get $SW5)) (i32.const 2))
          (then (i32.ge_u (i32.sub (local.get $kind) (i32.const 4)) (i32.const 19)))
          (else (i32.ge_u (local.get $kind) (i32.const 4))))
        (i32.ge_u (local.get $pass) (i32.const 4))))
    (then (return (call $s_refuse (i32.const 5)))))
  (if (i32.eqz (local.get $pass))
    (then
      (local.set $done (i32.load offset=516 (global.get $SW5)))
      (if
        (i32.or (i32.and (i32.shr_u (local.get $done) (local.get $kind)) (i32.const 1))
          (i32.and (i32.lt_u (local.get $kind) (i32.const 4))
            (i32.or
              (i32.and (i32.ne (local.get $kind) (i32.const 0)) (i32.eqz (i32.and (local.get $done) (i32.const 1))))
              (i32.shr_u (local.get $done) (i32.const 3)))))
        (then (return (call $s_refuse (i32.const 5)))))
      (call $uf_lines (i32.add (global.get $SWORK5) (i32.const 0x568000)))  ;; RC
      (f64.store offset=560 (global.get $SW5) (f64.const 1.0))
      (f64.store offset=568 (global.get $SW5)
        (f64.load offset=136 (i32.add (global.get $UWORK5) (i32.const 0x785200))))  ;; LN
      (call $m_zero (i32.add (global.get $SW5) (i32.const 576)) (i32.const 48))
      ;; one pass: a shell's size is 1.0
      (loop $shell
        (f64.store offset=192 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (local.get $k))
          (f64.const 1.0))  ;; ST
        (local.set $k (i32.add (local.get $k) (i32.const 8)))
        (br_if $shell (i32.lt_u (local.get $k) (i32.const 96)))))
    (else
      (if
        (i32.or (i32.eq (local.get $kind) (i32.const 2))
          (i32.or (i32.ne (i32.load offset=520 (global.get $SW5)) (local.get $kind))
            (i32.or (i32.ne (i32.add (i32.load offset=524 (global.get $SW5)) (i32.const 1)) (local.get $pass))
              (i32.ne (i32.load offset=528 (global.get $SW5)) (i32.const 2)))))
        (then (return (call $s_refuse (i32.const 5)))))
      (if (call $sf_other) (then (return (call $s_refuse (i32.const 14)))))
      (local.set $place (call $sf_best))
      (if (i32.and (i32.eq (local.get $kind) (i32.const 3)) (i32.gt_u (local.get $pass) (i32.const 1)))
        (then
          (if (i32.eqz (call $sf_all (local.get $place))) (then (return (call $s_refuse (i32.const 4)))))
          (call $sf_sixth (i32.add (i32.add (global.get $SWORK5) (i32.const 0x560000)) (i32.const 2240)))))  ;; XV
      (call $sf_weigh (local.get $place))
      (if (i32.eq (local.get $pass) (i32.const 1))
        (then
          (call $m_copy (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.const 288))
            (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.const 192))
            (i32.const 96))  ;; ST
          (local.set $size
            (f64.sqrt
              (f64.div (f64.load offset=5632 (i32.add (global.get $SWORK5) (i32.const 0x570000)))
                (f64.convert_i32_s (i32.load offset=532 (global.get $SW5))))))  ;; ST
          (if (f64.eq (local.get $size) (f64.const 0.0)) (then (local.set $size (f64.const 1.0))))
          ;; one pass: a shell's size is that of all the lines
          (loop $same
            (f64.store offset=192 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (local.get $k))
              (local.get $size))  ;; ST
            (local.set $k (i32.add (local.get $k) (i32.const 8)))
            (br_if $same (i32.lt_u (local.get $k) (i32.const 96))))))))
  (i32.store offset=520 (global.get $SW5) (local.get $kind))
  (i32.store offset=524 (global.get $SW5) (local.get $pass))
  (i32.store offset=556 (global.get $SW5)
    (if (result i32) (i32.ge_u (local.get $kind) (i32.const 4))
      (then (i32.and (i32.add (call $r_many (local.get $kind)) (i32.const 3)) (i32.const -4)))
      (else (select (i32.const 396) (i32.const 748) (i32.eq (local.get $kind) (i32.const 3))))))
  (i32.store offset=532 (global.get $SW5) (i32.const 0))
  (i32.store offset=536 (global.get $SW5) (i32.const 0))
  (i32.store offset=540 (global.get $SW5) (i32.const 0))
  (if (local.get $pass)
    (then
      (local.set $k (i32.const 0))
      ;; one pass: fold k's square
      (loop $fold
        ;; SQF
        (call $m_zero (i32.add (global.get $SFOLD5) (i32.mul (local.get $k) (i32.const 0x230000))) (call $sf_tiles))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br_if $fold (i32.lt_u (local.get $k) (i32.const 10))))
      (call $m_zero (i32.add (global.get $SWORK5) (i32.const 0x500000)) (i32.const 60160))  ;; DV
      (if (i32.eq (local.get $kind) (i32.const 3))
        (then
          (call $m_zero (i32.add (global.get $SWORK5) (i32.const 0x300000)) (i32.const 2032640))))))  ;; LIQ
  ;; ST
  (call $m_zero (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.const 1152)) (i32.const 2560))
  (i32.store offset=528 (global.get $SW5)
    (select (i32.const 3) (i32.const 1) (i32.eq (local.get $kind) (i32.const 2))))
  (i32.const 0))

;; $sf_other() -> i32: 1 where the reading had other rows or units than the sums. Reads SW5.
(func $sf_other (result i32)
  (i32.or (i32.ne (i32.load offset=532 (global.get $SW5)) (i32.load offset=544 (global.get $SW5)))
    (i32.ne (i32.load offset=536 (global.get $SW5)) (i32.load offset=548 (global.get $SW5)))))

;; $sf_cut(n, from) -> i32: THE UNITS OF A ROOM, a row alone or a twin, 16 bytes each at UN: its first row's place, 1
;; for a twin, its fold (FINE.md B10; referee `cut`).
;;   n: the rows. from: the units of the stream before them. Result: how many, or -1 for a room past its rows, a flag
;;   past 7, or a second spread that has no first one of its draw before it.
(func $sf_cut (param $n i32) (param $from i32) (result i32)
  (local $r i32) (local $end i32) (local $many i32) (local $g i32) (local $twin i32) (local $to i32)
  (if (i32.gt_u (local.get $n) (i32.const 2048)) (then (return (i32.const -1))))
  (if (i32.eqz (local.get $n)) (then (return (i32.const 0))))
  (local.set $r (global.get $SROWS5))  ;; ROOM
  (local.set $end (i32.add (local.get $r) (i32.shl (local.get $n) (i32.const 8))))
  ;; one pass: the unit at r
  (loop $unit
    (local.set $g (i32.load offset=244 (local.get $r)))
    (if (i32.and (local.get $g) (i32.const -8)) (then (return (i32.const -1))))
    (local.set $twin (i32.and (local.get $g) (i32.const 3)))
    (if (i32.gt_u (local.get $twin) (i32.const 1)) (then (return (i32.const -1))))
    (if (local.get $twin)
      (then
        (if (i32.ge_u (i32.add (local.get $r) (i32.const 256)) (local.get $end)) (then (return (i32.const -1))))
        (if
          (i32.or
            (i32.or (i32.ne (i32.load offset=500 (local.get $r)) (i32.add (local.get $g) (i32.const 1)))
              (i32.ge_u (i32.load offset=240 (local.get $r)) (i32.const 32)))
            (i32.or (i32.ne (i32.load offset=240 (local.get $r)) (i32.load offset=496 (local.get $r)))
              (f64.eq (f64.load offset=248 (local.get $r)) (f64.const 0.0))))
          (then (return (i32.const -1))))))
    (if
      (i32.or (i32.ne (i32.load offset=520 (global.get $SW5)) (i32.const 1)) (i32.and (local.get $g) (i32.const 4)))
      (then
        ;; UN
        (local.set $to
          (i32.add (i32.add (global.get $SWORK5) (i32.const 0x574000)) (i32.shl (local.get $many) (i32.const 4))))
        (i32.store offset=0 (local.get $to) (local.get $r))
        (i32.store offset=4 (local.get $to) (local.get $twin))
        (i32.store offset=8 (local.get $to) (i32.rem_u (i32.add (local.get $from) (local.get $many)) (i32.const 10)))
        (local.set $many (i32.add (local.get $many) (i32.const 1)))))
    (local.set $r (i32.add (local.get $r) (i32.shl (i32.add (local.get $twin) (i32.const 1)) (i32.const 8))))
    (br_if $unit (i32.lt_u (local.get $r) (local.get $end))))
  (local.get $many))

;; $sf_pull(row): a pair past 17 bohr joins the six sums of C6' (referee `s_sum`, pass 0). No result.
(func $sf_pull (param $row i32)
  (local $z i32) (local $m i32) (local $x f64) (local $y f64)
  (local.set $z (i32.add (global.get $SWORK5) (i32.const 0x562000)))  ;; Z0
  (drop (call $sf_line (local.get $row) (local.get $z)))
  (if
    (i32.eqz (f64.gt (f64.load offset=40 (i32.add (global.get $SWORK5) (i32.const 0x567C00))) (f64.const 17.0)))
    (then (return)))
  (local.set $x (f64.load offset=32 (i32.add (global.get $SWORK5) (i32.const 0x567C00))))  ;; PA
  (local.set $y (f64.load offset=48 (i32.add (global.get $SWORK5) (i32.const 0x567C00))))  ;; PA
  (call $uf_join (i32.add (global.get $SW5) (i32.const 576)) (f64.mul (local.get $y) (local.get $x)))
  (call $uf_join (i32.add (global.get $SW5) (i32.const 584)) (f64.mul (local.get $x) (local.get $x)))
  ;; one pass: source m / 8
  (loop $source
    (call $uf_join (i32.add (i32.add (global.get $SW5) (i32.const 592)) (local.get $m))
      (f64.mul (f64.load offset=2240 (i32.add (local.get $z) (local.get $m))) (local.get $x)))
    (local.set $m (i32.add (local.get $m) (i32.const 8)))
    (br_if $source (i32.lt_u (local.get $m) (i32.const 32)))))

;; $sf_one(d, to, y, w): A ROW ALONE AS A LINE, its columns at Z0 times its weight, their squares into the scales'
;; sums at d (referee `s_sum`).
;;   to: the line's place in tile 0 of the panel. y: its right side. w: the weight. No result.
(func $sf_one (param $d i32) (param $to i32) (param $y f64) (param $w f64)
  (local $z i32) (local $end i32) (local $a v128) (local $b v128) (local $u v128)
  (local.set $z (i32.add (global.get $SWORK5) (i32.const 0x562000)))  ;; Z0
  (local.set $end (i32.add (local.get $z) (i32.shl (i32.load offset=556 (global.get $SW5)) (i32.const 3))))
  (local.set $u (f64x2.splat (local.get $w)))
  ;; one pass: four columns, a tile of the panel, 412 lines of 32 bytes
  (loop $four
    (local.set $a (f64x2.mul (v128.load offset=0 (local.get $z)) (local.get $u)))
    (local.set $b (f64x2.mul (v128.load offset=16 (local.get $z)) (local.get $u)))
    (v128.store offset=0 (local.get $d)
      (f64x2.add (v128.load offset=0 (local.get $d)) (f64x2.mul (local.get $a) (local.get $a))))
    (v128.store offset=16 (local.get $d)
      (f64x2.add (v128.load offset=16 (local.get $d)) (f64x2.mul (local.get $b) (local.get $b))))
    (v128.store offset=0 (local.get $to) (local.get $a))
    (v128.store offset=16 (local.get $to) (local.get $b))
    (local.set $z (i32.add (local.get $z) (i32.const 32)))
    (local.set $d (i32.add (local.get $d) (i32.const 32)))
    (local.set $to (i32.add (local.get $to) (i32.const 13184)))
    (br_if $four (i32.lt_u (local.get $z) (local.get $end))))
  (v128.store offset=0 (local.get $to) (f64x2.splat (f64.const 0.0)))
  (v128.store offset=16 (local.get $to) (f64x2.splat (f64.const 0.0)))
  (f64.store offset=0 (local.get $to) (f64.mul (local.get $y) (local.get $w))))

;; $sf_twin(d, to, y0, y1, wp, wm): A TWIN AS TWO LINES, its sum times wp and then its difference times wm, and into
;; the scales' sums at d the square of the sum and then of the difference, both times wp (referee `s_sum`).
;;   to: the first line's place in tile 0 of the panel; the second is 32 bytes on. y0, y1: the right sides. No result.
;;   Reads Z0, Z1.
(func $sf_twin (param $d i32) (param $to i32) (param $y0 f64) (param $y1 f64) (param $wp f64) (param $wm f64)
  (local $z i32) (local $q i32) (local $end i32) (local $a v128) (local $b v128) (local $p v128) (local $u v128)
  (local $m v128) (local $x v128) (local $y v128)
  (local.set $z (i32.add (global.get $SWORK5) (i32.const 0x562000)))  ;; Z0
  (local.set $q (i32.add (global.get $SWORK5) (i32.const 0x564000)))  ;; Z1
  (local.set $end (i32.add (local.get $z) (i32.shl (i32.load offset=556 (global.get $SW5)) (i32.const 3))))
  (local.set $u (f64x2.splat (local.get $wp)))
  (local.set $m (f64x2.splat (local.get $wm)))
  ;; one pass: four columns
  (loop $four
    (local.set $a (v128.load offset=0 (local.get $z)))
    (local.set $b (v128.load offset=0 (local.get $q)))
    (local.set $p (f64x2.mul (f64x2.add (local.get $a) (local.get $b)) (local.get $u)))
    (local.set $x (f64x2.sub (local.get $b) (local.get $a)))
    (local.set $y (f64x2.mul (local.get $x) (local.get $u)))
    (v128.store offset=0 (local.get $d)
      (f64x2.add (f64x2.add (v128.load offset=0 (local.get $d)) (f64x2.mul (local.get $p) (local.get $p)))
        (f64x2.mul (local.get $y) (local.get $y))))
    (v128.store offset=0 (local.get $to) (local.get $p))
    (v128.store offset=32 (local.get $to) (f64x2.mul (local.get $x) (local.get $m)))
    (local.set $a (v128.load offset=16 (local.get $z)))
    (local.set $b (v128.load offset=16 (local.get $q)))
    (local.set $p (f64x2.mul (f64x2.add (local.get $a) (local.get $b)) (local.get $u)))
    (local.set $x (f64x2.sub (local.get $b) (local.get $a)))
    (local.set $y (f64x2.mul (local.get $x) (local.get $u)))
    (v128.store offset=16 (local.get $d)
      (f64x2.add (f64x2.add (v128.load offset=16 (local.get $d)) (f64x2.mul (local.get $p) (local.get $p)))
        (f64x2.mul (local.get $y) (local.get $y))))
    (v128.store offset=16 (local.get $to) (local.get $p))
    (v128.store offset=48 (local.get $to) (f64x2.mul (local.get $x) (local.get $m)))
    (local.set $z (i32.add (local.get $z) (i32.const 32)))
    (local.set $q (i32.add (local.get $q) (i32.const 32)))
    (local.set $d (i32.add (local.get $d) (i32.const 32)))
    (local.set $to (i32.add (local.get $to) (i32.const 13184)))
    (br_if $four (i32.lt_u (local.get $z) (local.get $end))))
  (v128.store offset=0 (local.get $to) (f64x2.splat (f64.const 0.0)))
  (v128.store offset=16 (local.get $to) (f64x2.splat (f64.const 0.0)))
  (v128.store offset=32 (local.get $to) (f64x2.splat (f64.const 0.0)))
  (v128.store offset=48 (local.get $to) (f64x2.splat (f64.const 0.0)))
  (f64.store offset=0 (local.get $to) (f64.mul (f64.add (local.get $y0) (local.get $y1)) (local.get $wp)))
  (f64.store offset=32 (local.get $to) (f64.mul (f64.sub (local.get $y1) (local.get $y0)) (local.get $wm))))

;; $sf_hold(row, f, y0, y1): A TWIN OF PAIRS JOINS ITS DRAW'S TWO SUMS over the liquid: the push, (c / ln) times the
;; difference, and the energy, (0.5 c) times the sum (FINE.md B10; referee `s_sum`).
;;   row: the first spread. f: the fold. y0, y1: the right sides. No result. Reads Z0, Z1. Writes LIQ, ST's counts.
(func $sf_hold (param $row i32) (param $f i32) (param $y0 f64) (param $y1 f64)
  (local $k i32) (local $p i32) (local $j i32) (local $c f64) (local $g f64) (local $h f64) (local $a v128)
  (local $b v128) (local $u v128) (local $w v128)
  (local.set $k (i32.load offset=240 (local.get $row)))
  (local.set $c (f64.load offset=232 (local.get $row)))
  (local.set $g (f64.div (local.get $c) (f64.load offset=248 (local.get $row))))
  (local.set $h (f64.mul (f64.const 0.5) (local.get $c)))
  (call $uf_join
    (i32.add
      (i32.add (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.const 1152))
        (i32.mul (local.get $k) (i32.const 80)))
      (i32.shl (local.get $f) (i32.const 3)))
    (f64.const 1.0))  ;; ST
  (local.set $p
    (i32.add (i32.add (global.get $SWORK5) (i32.const 0x300000))
      (i32.mul (i32.add (i32.mul (local.get $k) (i32.const 10)) (local.get $f)) (i32.const 6352))))  ;; LIQ
  (local.set $u (f64x2.splat (local.get $g)))
  (local.set $w (f64x2.splat (local.get $h)))
  ;; one pass: two columns
  (loop $two
    ;; Z0
    (local.set $a (v128.load offset=0 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x562000)) (local.get $j))))
    ;; Z1
    (local.set $b (v128.load offset=0 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x564000)) (local.get $j))))
    (v128.store offset=0 (local.get $p)
      (f64x2.add (v128.load offset=0 (local.get $p))
        (f64x2.mul (local.get $u) (f64x2.sub (local.get $b) (local.get $a)))))
    (v128.store offset=3176 (local.get $p)
      (f64x2.add (v128.load offset=3176 (local.get $p))
        (f64x2.mul (local.get $w) (f64x2.add (local.get $a) (local.get $b)))))
    (local.set $p (i32.add (local.get $p) (i32.const 16)))
    (local.set $j (i32.add (local.get $j) (i32.const 16)))
    (br_if $two (i32.lt_u (local.get $j) (i32.const 3168))))
  (f64.store offset=0 (local.get $p)
    (f64.add (f64.load offset=0 (local.get $p)) (f64.mul (local.get $g) (f64.sub (local.get $y1) (local.get $y0)))))
  (f64.store offset=3176 (local.get $p)
    (f64.add (f64.load offset=3176 (local.get $p))
      (f64.mul (local.get $h) (f64.add (local.get $y0) (local.get $y1))))))

;; $sf_fold(f, many): A FOLD'S UNITS OF A ROOM, each as one line or two in the panel, and the panel into the fold's
;; square (FINE.md B10; referee `s_sum`).
;;   f: the fold. many: the units at UN. No result. Writes PAN, SQF, DV, LIQ, ST.
(func $sf_fold (param $f i32) (param $many i32)
  (local $u i32) (local $end i32) (local $row i32) (local $d i32) (local $n i32) (local $s i32) (local $y0 f64)
  (local $y1 f64) (local $w f64) (local $c6 f64)
  (local.set $u (i32.add (global.get $SWORK5) (i32.const 0x574000)))  ;; UN
  (local.set $end (i32.add (local.get $u) (i32.shl (local.get $many) (i32.const 4))))
  (local.set $d
    (i32.add (i32.add (global.get $SWORK5) (i32.const 0x500000)) (i32.mul (local.get $f) (i32.const 6016))))  ;; DV
  (local.set $c6 (f64.load offset=568 (global.get $SW5)))
  ;; one pass: a unit, and of the fold's its lines
  (loop $unit
    (if (i32.eq (i32.load offset=8 (local.get $u)) (local.get $f))
      (then
        (local.set $row (i32.load offset=0 (local.get $u)))
        (local.set $s (call $sf_line (local.get $row) (i32.add (global.get $SWORK5) (i32.const 0x562000))))  ;; Z0
        ;; PA
        (local.set $y0
          (f64.add (f64.load offset=48 (i32.add (global.get $SWORK5) (i32.const 0x567C00)))
            (f64.mul (local.get $c6) (f64.load offset=32 (i32.add (global.get $SWORK5) (i32.const 0x567C00))))))
        ;; PA, ST
        (local.set $w
          (f64.div (f64.load offset=56 (i32.add (global.get $SWORK5) (i32.const 0x567C00)))
            (f64.load offset=192
              (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.shl (local.get $s) (i32.const 3))))))
        (if (i32.load offset=4 (local.get $u))
          (then
            (local.set $s
              (call $sf_line (i32.add (local.get $row) (i32.const 256))
                (i32.add (global.get $SWORK5) (i32.const 0x564000))))  ;; Z1
            ;; PA
            (local.set $y1
              (f64.add (f64.load offset=48 (i32.add (global.get $SWORK5) (i32.const 0x567C00)))
                (f64.mul (local.get $c6) (f64.load offset=32 (i32.add (global.get $SWORK5) (i32.const 0x567C00))))))
            (local.set $w
              (f64.mul (f64.const 0x1.6a09e667f3bcdp-1)
                (f64.sqrt
                  (f64.mul (local.get $w)
                    (f64.div (f64.load offset=56 (i32.add (global.get $SWORK5) (i32.const 0x567C00)))
                      (f64.load offset=192
                        (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000))
                          (i32.shl (local.get $s) (i32.const 3)))))))))  ;; PA, ST
            (call $sf_twin (local.get $d) (i32.add (global.get $SWORK5) (i32.shl (local.get $n) (i32.const 5)))
              (local.get $y0)
              (local.get $y1)
              (local.get $w)
              (f64.mul (local.get $w) (f64.sqrt (f64.load offset=560 (global.get $SW5)))))  ;; PAN
            (local.set $n (i32.add (local.get $n) (i32.const 2)))
            (if (i32.eq (i32.load offset=520 (global.get $SW5)) (i32.const 3))
              (then
                (call $sf_hold (local.get $row) (local.get $f) (local.get $y0) (local.get $y1)))))
          (else
            (call $sf_one (local.get $d) (i32.add (global.get $SWORK5) (i32.shl (local.get $n) (i32.const 5)))
              (local.get $y0)
              (local.get $w))  ;; PAN
            (local.set $n (i32.add (local.get $n) (i32.const 1)))))))
    (local.set $u (i32.add (local.get $u) (i32.const 16)))
    (br_if $unit (i32.lt_u (local.get $u) (local.get $end))))
  (call $sf_join (global.get $SWORK5) (global.get $SWORK5) (i32.const 13184) (local.get $n)
    (i32.add (global.get $SFOLD5) (i32.mul (local.get $f) (i32.const 0x230000)))
    (i32.const 0)
    (i32.shr_u (i32.load offset=556 (global.get $SW5)) (i32.const 2))))  ;; PAN, SQF

;; $s_sum(n) -> i32 (export "s_sum"): THE ROOM'S FIRST n ROWS JOIN THE PASS'S SUMS (FINE.md B10; referee `s_sum`). The
;; deep triples are kept for s_ninth.
;; Result: 0; -1 with code 5 out of order, 12 a room that is none ($sf_cut).
(func $s_sum (export "s_sum") (param $n i32) (result i32)
  (local $many i32) (local $u i32) (local $end i32) (local $f i32)
  (if
    (i32.and (i32.ne (i32.load offset=528 (global.get $SW5)) (i32.const 1))
      (i32.ne (i32.load offset=528 (global.get $SW5)) (i32.const 3)))
    (then (return (call $s_refuse (i32.const 5)))))
  (local.set $many (call $sf_cut (local.get $n) (i32.load offset=536 (global.get $SW5))))
  (if (i32.lt_s (local.get $many) (i32.const 0)) (then (return (call $s_refuse (i32.const 12)))))
  (call $uf_lines (i32.add (global.get $SWORK5) (i32.const 0x568000)))  ;; RC
  (if (i32.eq (i32.load offset=528 (global.get $SW5)) (i32.const 3))
    (then
      (if (i32.load offset=532 (global.get $SW5)) (then (return (call $s_refuse (i32.const 5)))))
      (call $m_copy (i32.add (global.get $SWORK5) (i32.const 0x580000)) (global.get $SROWS5)
        (i32.shl (local.get $n) (i32.const 8)))  ;; DR, ROOM
      (i32.store offset=532 (global.get $SW5) (local.get $n))
      (return (i32.const 0))))
  (if (i32.eqz (local.get $many)) (then (return (i32.const 0))))
  (i32.store offset=536 (global.get $SW5) (i32.add (i32.load offset=536 (global.get $SW5)) (local.get $many)))
  (local.set $u (i32.add (global.get $SWORK5) (i32.const 0x574000)))  ;; UN
  (local.set $end (i32.add (local.get $u) (i32.shl (local.get $many) (i32.const 4))))
  ;; one pass: a unit is counted; at pass 0 a pair's rows join the sums of C6'
  (loop $unit
    (i32.store offset=532 (global.get $SW5)
      (i32.add (i32.load offset=532 (global.get $SW5)) (i32.add (i32.const 1) (i32.load offset=4 (local.get $u)))))
    (i32.store offset=540 (global.get $SW5)
      (i32.add (i32.load offset=540 (global.get $SW5)) (i32.load offset=4 (local.get $u))))
    (if
      (i32.and (i32.eq (i32.load offset=524 (global.get $SW5)) (i32.const 0))
        (i32.eq (i32.load offset=520 (global.get $SW5)) (i32.const 3)))
      (then
        (call $sf_pull (i32.load offset=0 (local.get $u)))
        (if (i32.load offset=4 (local.get $u))
          (then
            (call $sf_pull (i32.add (i32.load offset=0 (local.get $u)) (i32.const 256)))))))
    (local.set $u (i32.add (local.get $u) (i32.const 16)))
    (br_if $unit (i32.lt_u (local.get $u) (local.get $end))))
  (if (i32.load offset=524 (global.get $SW5))
    (then
      ;; one pass: fold f
      (loop $fold
        (call $sf_fold (local.get $f) (local.get $many))
        (local.set $f (i32.add (local.get $f) (i32.const 1)))
        (br_if $fold (i32.lt_u (local.get $f) (i32.const 10))))))
  (i32.const 0))

;; $s_close() -> i32 (export "s_close"): THE SUMS STAND: ten folds, each left out once, at every ridge (FINE.md B10;
;; referee `s_close`). A ridge that has no factor in one fold is out of the pass.
;; Result: 0; -1 with code 5 out of order, 3 fewer than twenty units, 4 no ridge with a factor in every fold.
;; Writes XS, ST, SW5.
(func $s_close (export "s_close") (result i32)
  (local $f i32) (local $r i32) (local $stands i32)
  (if (i32.ne (i32.load offset=528 (global.get $SW5)) (i32.const 1)) (then (return (call $s_refuse (i32.const 5)))))
  (if
    (i32.lt_u (i32.load offset=536 (global.get $SW5)) (i32.const 20))
    (then (return (call $s_refuse (i32.const 3)))))
  (if (i32.eqz (i32.load offset=524 (global.get $SW5)))
    (then
      (if (i32.eq (i32.load offset=520 (global.get $SW5)) (i32.const 3))
        (then
          (call $m_zero (i32.add (global.get $SWORK5) (i32.const 0x567900)) (i32.const 32))  ;; TM
          (call $sf_sixth (i32.add (global.get $SWORK5) (i32.const 0x567900))))))  ;; TM
    (else
      (call $sf_scales)
      (call $sf_total)
      (local.set $stands
        (select (i32.const 7) (i32.const 15) (i32.eq (i32.load offset=520 (global.get $SW5)) (i32.const 1))))
      ;; one pass: fold f is left out
      (loop $fold
        (call $sf_without (local.get $f))
        (local.set $r (i32.const 0))
        ;; one pass: ridge r
        (loop $ridge
          (if (i32.and (i32.shr_u (local.get $stands) (local.get $r)) (i32.const 1))
            (then
              (if
                (call $sf_solve
                  (f64.mul (call $sf_ridge (local.get $r))
                    (f64.convert_i32_s (i32.load offset=532 (global.get $SW5)))))
                (then
                  (call $sf_unscale
                    (i32.add
                      (i32.add (i32.add (global.get $SWORK5) (i32.const 0x520000))
                        (i32.mul (local.get $f) (i32.const 23936)))
                      (i32.shl (local.get $r) (i32.const 3)))
                    (i32.const 32)))  ;; XS
                (else
                  (local.set $stands (i32.xor (local.get $stands) (i32.shl (i32.const 1) (local.get $r))))))))
          (local.set $r (i32.add (local.get $r) (i32.const 1)))
          (br_if $ridge (i32.lt_u (local.get $r) (i32.const 4))))
        (local.set $f (i32.add (local.get $f) (i32.const 1)))
        (br_if $fold (i32.lt_u (local.get $f) (i32.const 10))))
      (i32.store offset=552 (global.get $SW5) (local.get $stands))
      (if (i32.eqz (local.get $stands))
        (then
          (i32.store offset=528 (global.get $SW5) (i32.const 0))
          (return (call $s_refuse (i32.const 4)))))))
  ;; the reading starts at +0.0: the rows a shell, the twins a draw, and what each ridge leaves out
  (call $m_zero (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.const 192))  ;; ST
  (call $m_zero (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.const 384)) (i32.const 256))  ;; ST
  ;; ST
  (call $m_zero (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.const 4096)) (i32.const 5664))
  (i32.store offset=544 (global.get $SW5) (i32.const 0))
  (i32.store offset=548 (global.get $SW5) (i32.const 0))
  (i32.store offset=528 (global.get $SW5) (i32.const 2))
  (i32.const 0))

;; $sf_reads(row, f, to) -> i32: WHAT THE FOLD'S FITS LEAVE OF ONE ROW at the four ridges, two a vector: at to, 32
;; bytes, hartree, and past them the row's factor @32 (referee `s_read`). A ridge that is out leaves 0.0.
;;   row: a row of the room. f: its fold. Result: its shell. Writes ST's shells and squares, SW5's count.
;; Must not break: the row's sum runs over the numbers in rising order.
(func $sf_reads (param $row i32) (param $f i32) (param $to i32) (result i32)
  (local $s i32) (local $z i32) (local $x i32) (local $end i32) (local $p i32) (local $y f64) (local $b f64)
  (local $t v128) (local $u v128) (local $c v128) (local $g v128) (local $h v128) (local $k v128)
  (local.set $s (call $sf_line (local.get $row) (i32.add (global.get $SWORK5) (i32.const 0x562000))))  ;; Z0
  (local.set $y
    (f64.add (f64.load offset=48 (i32.add (global.get $SWORK5) (i32.const 0x567C00)))
      (f64.mul (f64.load offset=568 (global.get $SW5))
        (f64.load offset=32 (i32.add (global.get $SWORK5) (i32.const 0x567C00))))))  ;; PA
  (local.set $b (f64.load offset=56 (i32.add (global.get $SWORK5) (i32.const 0x567C00))))  ;; PA
  (i32.store offset=544 (global.get $SW5) (i32.add (i32.load offset=544 (global.get $SW5)) (i32.const 1)))
  (local.set $t (f64x2.splat (local.get $y)))
  (local.set $u (local.get $t))
  (if (i32.load offset=524 (global.get $SW5))
    (then
      (local.set $z (i32.add (global.get $SWORK5) (i32.const 0x562000)))  ;; Z0
      (local.set $end (i32.add (local.get $z) (i32.shl (i32.load offset=556 (global.get $SW5)) (i32.const 3))))
      ;; XS
      (local.set $x
        (i32.add (i32.add (global.get $SWORK5) (i32.const 0x520000)) (i32.mul (local.get $f) (i32.const 23936))))
      ;; one pass: a number
      (loop $number
        (local.set $c (v128.load64_splat offset=0 (local.get $z)))
        (local.set $g (f64x2.add (local.get $g) (f64x2.mul (v128.load offset=0 (local.get $x)) (local.get $c))))
        (local.set $h (f64x2.add (local.get $h) (f64x2.mul (v128.load offset=16 (local.get $x)) (local.get $c))))
        (local.set $x (i32.add (local.get $x) (i32.const 32)))
        (local.set $z (i32.add (local.get $z) (i32.const 8)))
        (br_if $number (i32.lt_u (local.get $z) (local.get $end))))
      (local.set $t (v128.and (call $sf_mask (i32.const 0)) (f64x2.sub (local.get $t) (local.get $g))))
      (local.set $u (v128.and (call $sf_mask (i32.const 2)) (f64x2.sub (local.get $u) (local.get $h))))))
  (v128.store offset=0 (local.get $to) (local.get $t))
  (v128.store offset=16 (local.get $to) (local.get $u))
  (f64.store offset=32 (local.get $to) (local.get $b))
  ;; ST
  (local.set $p (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.shl (local.get $s) (i32.const 3))))
  (call $uf_join (local.get $p) (f64.const 1.0))
  (if (f64.gt (local.get $b) (f64.const 0.5))
    (then
      (call $uf_join (i32.add (local.get $p) (i32.const 96)) (f64.const 1.0))))
  ;; the shell's squares with the factor, and without it where it is over a half; the weighed square
  (local.set $k (f64x2.splat (local.get $b)))
  (local.set $c (f64x2.splat (f64.div (local.get $b) (f64.load offset=192 (local.get $p)))))
  ;; ST
  (local.set $p (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.shl (local.get $s) (i32.const 5))))
  (local.set $g (f64x2.mul (local.get $k) (local.get $t)))
  (local.set $h (f64x2.mul (local.get $k) (local.get $u)))
  (v128.store offset=4096 (local.get $p)
    (f64x2.add (v128.load offset=4096 (local.get $p)) (f64x2.mul (local.get $g) (local.get $g))))
  (v128.store offset=4112 (local.get $p)
    (f64x2.add (v128.load offset=4112 (local.get $p)) (f64x2.mul (local.get $h) (local.get $h))))
  (if (f64.gt (local.get $b) (f64.const 0.5))
    (then
      (v128.store offset=4480 (local.get $p)
        (f64x2.add (v128.load offset=4480 (local.get $p)) (f64x2.mul (local.get $t) (local.get $t))))
      (v128.store offset=4496 (local.get $p)
        (f64x2.add (v128.load offset=4496 (local.get $p)) (f64x2.mul (local.get $u) (local.get $u))))))
  (local.set $g (f64x2.mul (local.get $c) (local.get $t)))
  (local.set $h (f64x2.mul (local.get $c) (local.get $u)))
  (v128.store offset=5632 (i32.add (global.get $SWORK5) (i32.const 0x570000))
    (f64x2.add (v128.load offset=5632 (i32.add (global.get $SWORK5) (i32.const 0x570000)))
      (f64x2.mul (local.get $g) (local.get $g))))  ;; ST
  (v128.store offset=5648 (i32.add (global.get $SWORK5) (i32.const 0x570000))
    (f64x2.add (v128.load offset=5648 (i32.add (global.get $SWORK5) (i32.const 0x570000)))
      (f64x2.mul (local.get $h) (local.get $h))))  ;; ST
  (local.get $s))

;; $sf_mask(r) -> v128: every bit of a lane where ridge r, or r + 1 in lane 1, stands. Reads SW5.
(func $sf_mask (param $r i32) (result v128)
  (local.set $r (i32.shr_u (i32.load offset=552 (global.get $SW5)) (local.get $r)))
  (i64x2.neg
    (i64x2.replace_lane 1 (i64x2.splat (i64.extend_i32_u (i32.and (local.get $r) (i32.const 1))))
      (i64.extend_i32_u (i32.and (i32.shr_u (local.get $r) (i32.const 1)) (i32.const 1))))))

;; $sf_twins(row, s): A TWIN'S WORDS OF THE READING: by the first spread's shell the squares of its sum and of its
;; difference, each row times its factor; by its draw what the errors hold of the liquid's energy and push, and their
;; squares (referee `s_read`).
;;   row: the first spread. s: its shell. No result. Reads ER, the two rows' errors, 40 bytes each. Writes ST.
(func $sf_twins (param $row i32) (param $s i32)
  (local $e i32) (local $p i32) (local $q i32) (local $k i32) (local $c f64) (local $a v128) (local $b v128)
  (local $x v128) (local $y v128) (local $h v128) (local $g v128)
  (local.set $c (f64.load offset=232 (local.get $row)))
  (local.set $g (f64x2.splat (f64.div (local.get $c) (f64.load offset=248 (local.get $row)))))
  (local.set $h (f64x2.splat (f64.mul (f64.const 0.5) (local.get $c))))
  (local.set $k (i32.load offset=240 (local.get $row)))
  (call $uf_join
    (i32.add (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.const 384))
      (i32.shl (local.get $k) (i32.const 3)))
    (f64.const 1.0))  ;; ST
  ;; ST
  (local.set $p (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.shl (local.get $s) (i32.const 5))))
  (local.set $q
    (i32.add (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.const 5664))
      (i32.shl (local.get $k) (i32.const 7))))  ;; ST
  ;; one pass: two ridges
  (loop $two
    ;; ER
    (local.set $a (v128.load offset=0 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x5678A0)) (local.get $e))))
    ;; ER
    (local.set $b (v128.load offset=40 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x5678A0)) (local.get $e))))
    ;; ER
    (local.set $x
      (f64x2.mul (v128.load64_splat offset=32 (i32.add (global.get $SWORK5) (i32.const 0x5678A0))) (local.get $a)))
    ;; ER
    (local.set $y
      (f64x2.mul (v128.load64_splat offset=72 (i32.add (global.get $SWORK5) (i32.const 0x5678A0))) (local.get $b)))
    (v128.store offset=4864 (i32.add (local.get $p) (local.get $e))
      (f64x2.add (v128.load offset=4864 (i32.add (local.get $p) (local.get $e)))
        (f64x2.mul (f64x2.add (local.get $x) (local.get $y)) (f64x2.add (local.get $x) (local.get $y)))))
    (v128.store offset=5248 (i32.add (local.get $p) (local.get $e))
      (f64x2.add (v128.load offset=5248 (i32.add (local.get $p) (local.get $e)))
        (f64x2.mul (f64x2.sub (local.get $y) (local.get $x)) (f64x2.sub (local.get $y) (local.get $x)))))
    (local.set $x (f64x2.mul (local.get $h) (f64x2.add (local.get $a) (local.get $b))))
    (v128.store offset=0 (i32.add (local.get $q) (local.get $e))
      (f64x2.add (v128.load offset=0 (i32.add (local.get $q) (local.get $e))) (local.get $x)))
    (v128.store offset=32 (i32.add (local.get $q) (local.get $e))
      (f64x2.add (v128.load offset=32 (i32.add (local.get $q) (local.get $e)))
        (f64x2.mul (local.get $x) (local.get $x))))
    (local.set $x (f64x2.mul (local.get $g) (f64x2.sub (local.get $b) (local.get $a))))
    (v128.store offset=64 (i32.add (local.get $q) (local.get $e))
      (f64x2.add (v128.load offset=64 (i32.add (local.get $q) (local.get $e))) (local.get $x)))
    (v128.store offset=96 (i32.add (local.get $q) (local.get $e))
      (f64x2.add (v128.load offset=96 (i32.add (local.get $q) (local.get $e)))
        (f64x2.mul (local.get $x) (local.get $x))))
    (local.set $e (i32.add (local.get $e) (i32.const 16)))
    (br_if $two (i32.lt_u (local.get $e) (i32.const 32)))))

;; $s_read(n) -> i32 (export "s_read"): WHAT THE FITS LEAVE OUT OF THE ROOM'S FIRST n ROWS, each by the fit of its own
;; fold, which has not seen it (FINE.md B10; referee `s_read`).
;; Result: 0; -1 with code 5 out of order, 12 a room that is none.
(func $s_read (export "s_read") (param $n i32) (result i32)
  (local $many i32) (local $u i32) (local $end i32) (local $s i32)
  (if (i32.ne (i32.load offset=528 (global.get $SW5)) (i32.const 2)) (then (return (call $s_refuse (i32.const 5)))))
  (local.set $many (call $sf_cut (local.get $n) (i32.load offset=548 (global.get $SW5))))
  (if (i32.lt_s (local.get $many) (i32.const 0)) (then (return (call $s_refuse (i32.const 12)))))
  (if (i32.eqz (local.get $many)) (then (return (i32.const 0))))
  (i32.store offset=548 (global.get $SW5) (i32.add (i32.load offset=548 (global.get $SW5)) (local.get $many)))
  (call $uf_lines (i32.add (global.get $SWORK5) (i32.const 0x568000)))  ;; RC
  (local.set $u (i32.add (global.get $SWORK5) (i32.const 0x574000)))  ;; UN
  (local.set $end (i32.add (local.get $u) (i32.shl (local.get $many) (i32.const 4))))
  ;; one pass: a unit, whose errors stand at ER
  (loop $unit
    (local.set $s
      (call $sf_reads (i32.load offset=0 (local.get $u)) (i32.load offset=8 (local.get $u))
        (i32.add (global.get $SWORK5) (i32.const 0x5678A0))))  ;; ER
    (if (i32.load offset=4 (local.get $u))
      (then
        (drop
          (call $sf_reads (i32.add (i32.load offset=0 (local.get $u)) (i32.const 256))
            (i32.load offset=8 (local.get $u))
            (i32.add (i32.add (global.get $SWORK5) (i32.const 0x5678A0)) (i32.const 40))))  ;; ER
        (call $sf_twins (i32.load offset=0 (local.get $u)) (local.get $s))))
    (local.set $u (i32.add (local.get $u) (i32.const 16)))
    (br_if $unit (i32.lt_u (local.get $u) (local.get $end))))
  (i32.const 0))

;; $sf_put(at, x, n, from, seat) -> i32: one kind's numbers join a square, each at both its places (referee `s_form`).
;;   at: the square, row by row. x: the numbers. n: a row's bytes. from: the first place, seat: the corner that has no
;;   number, bytes. Result: the place past the numbers.
(func $sf_put (param $at i32) (param $x i32) (param $n i32) (param $from i32) (param $seat i32) (result i32)
  (local $m i32) (local $o i32) (local $y f64)
  (local.set $m (local.get $from))
  ;; one pass: row m / 8
  (loop $row
    (local.set $o (local.get $m))
    ;; one pass: column o / 8 from its own place on
    (loop $column
      (if (i32.or (i32.ne (local.get $o) (local.get $m)) (i32.ne (local.get $m) (local.get $seat)))
        (then
          (local.set $y
            (f64.add
              (f64.load offset=0
                (i32.add (i32.add (local.get $at) (i32.mul (i32.shr_u (local.get $m) (i32.const 3)) (local.get $n)))
                  (local.get $o)))
              (f64.load offset=0 (local.get $x))))
          (f64.store offset=0
            (i32.add (i32.add (local.get $at) (i32.mul (i32.shr_u (local.get $m) (i32.const 3)) (local.get $n)))
              (local.get $o))
            (local.get $y))
          (f64.store offset=0
            (i32.add (i32.add (local.get $at) (i32.mul (i32.shr_u (local.get $o) (i32.const 3)) (local.get $n)))
              (local.get $m))
            (local.get $y))
          (local.set $x (i32.add (local.get $x) (i32.const 8)))))
      (local.set $o (i32.add (local.get $o) (i32.const 8)))
      (br_if $column (i32.lt_u (local.get $o) (local.get $n))))
    (local.set $m (i32.add (local.get $m) (i32.const 8)))
    (br_if $row (i32.lt_u (local.get $m) (local.get $n))))
  (local.get $x))

;; $s_form() -> i32 (export "s_form"): THE NUMBERS OF THE KIND, of every row at the last pass's ridge (FINE.md B10 and
;; B11; referee `s_form`): the thirds' and the shift's join C; the pairs' lay the 287, D and C6, and the record goes
;; to SNUM5 with its digest. A kind of the pulls lays its numbers in RNUM4, which is sealed (PULLS.md B5).
;; Result: 0; -1 with code 5 before the fourth pass's reading, 14 a reading of other rows, 4 no factor.
(func $s_form (export "s_form") (result i32)
  (local $x i32) (local $place i32) (local $kind i32)
  (if
    (i32.or (i32.ne (i32.load offset=528 (global.get $SW5)) (i32.const 2))
      (i32.ne (i32.load offset=524 (global.get $SW5)) (i32.const 3)))
    (then (return (call $s_refuse (i32.const 5)))))
  (if (call $sf_other) (then (return (call $s_refuse (i32.const 14)))))
  (local.set $place (call $sf_best))
  (if (i32.eqz (call $sf_all (local.get $place))) (then (return (call $s_refuse (i32.const 4)))))
  (call $uf_lines (i32.add (global.get $SWORK5) (i32.const 0x568000)))  ;; RC
  (call $sf_say (local.get $place))
  (local.set $kind (i32.load offset=520 (global.get $SW5)))
  (i32.store offset=516 (global.get $SW5)
    (i32.or (i32.load offset=516 (global.get $SW5)) (i32.shl (i32.const 1) (local.get $kind))))
  (i32.store offset=528 (global.get $SW5) (i32.const 0))
  (if (i32.ge_u (local.get $kind) (i32.const 4))
    (then
      (call $m_copy (call $r_from (local.get $kind)) (i32.add (global.get $SWORK5) (i32.const 0x560000))
        (i32.shl (call $r_many (local.get $kind)) (i32.const 3)))  ;; XV
      (i32.store offset=0 (global.get $RNUM4)
        (i32.or (i32.load offset=0 (global.get $RNUM4)) (i32.shl (i32.const 1) (local.get $kind))))
      (call $r_seal)
      (return (i32.const 0))))
  (if (i32.ne (local.get $kind) (i32.const 3))
    (then
      (local.set $x
        (call $sf_put (i32.add (i32.add (global.get $SWORK5) (i32.const 0x568000)) (i32.const 128))
          (i32.add (global.get $SWORK5) (i32.const 0x560000))
          (i32.const 224)
          (i32.const 0)
          (i32.const 152)))  ;; RC, XV
      (local.set $x
        (call $sf_put (i32.add (i32.add (global.get $SWORK5) (i32.const 0x568000)) (i32.const 6400)) (local.get $x)
          (i32.const 160)
          (i32.const 0)
          (i32.const 96)))  ;; RC
      (local.set $x
        (call $sf_put (i32.add (i32.add (global.get $SWORK5) (i32.const 0x568000)) (i32.const 9600)) (local.get $x)
          (i32.const 120)
          (i32.const 0)
          (i32.const 64)))  ;; RC
      (local.set $x
        (call $sf_put (i32.add (i32.add (global.get $SWORK5) (i32.const 0x568000)) (i32.const 11400)) (local.get $x)
          (i32.const 40)
          (i32.const 0)
          (i32.const 4096)))  ;; RC
      (if (i32.eqz (local.get $kind))
        (then
          (i32.store offset=0 (i32.add (global.get $SWORK5) (i32.const 0x568000))
            (i32.load offset=532 (global.get $SW5))))))  ;; RC
    (else
      (call $m_copy (i32.add (i32.add (global.get $SWORK5) (i32.const 0x568000)) (i32.const 23072))
        (i32.add (global.get $SWORK5) (i32.const 0x560000))
        (i32.const 2296))  ;; RC, XV
      (local.set $x
        (call $sf_put (i32.add (i32.add (global.get $SWORK5) (i32.const 0x568000)) (i32.const 11600))
          (i32.add (i32.add (global.get $SWORK5) (i32.const 0x560000)) (i32.const 2296))
          (i32.const 224)
          (i32.const 152)
          (i32.const 152)))  ;; RC, XV
      (local.set $x
        (call $sf_put (i32.add (i32.add (global.get $SWORK5) (i32.const 0x568000)) (i32.const 17872)) (local.get $x)
          (i32.const 160)
          (i32.const 96)
          (i32.const 96)))  ;; RC
      (local.set $x
        (call $sf_put (i32.add (i32.add (global.get $SWORK5) (i32.const 0x568000)) (i32.const 21072)) (local.get $x)
          (i32.const 120)
          (i32.const 64)
          (i32.const 64)))  ;; RC
      (local.set $x
        (call $sf_put (i32.add (i32.add (global.get $SWORK5) (i32.const 0x568000)) (i32.const 22872)) (local.get $x)
          (i32.const 40)
          (i32.const 24)
          (i32.const 4096)))  ;; RC
      (i32.store offset=0 (i32.add (global.get $SWORK5) (i32.const 0x568000))
        (i32.add (i32.load offset=0 (i32.add (global.get $SWORK5) (i32.const 0x568000)))
          (i32.load offset=532 (global.get $SW5))))  ;; RC
      (f64.store offset=72 (i32.add (global.get $SWORK5) (i32.const 0x568000))
        (call $sf_bare (f64.load offset=568 (global.get $SW5))))  ;; RC
      (call $m_copy (global.get $SNUM5) (i32.add (global.get $SWORK5) (i32.const 0x568000)) (i32.const 25368))  ;; RC
      (call $s_seal)))
  (i32.const 0))

;; $sf_bare(c) -> f64: C6 of C6', c + (((2 alpha) mu) mu), alpha the bending's mean and mu the dipole. Reads LN.
(func $sf_bare (param $c f64) (result f64)
  (f64.add (local.get $c)
    (f64.mul
      (f64.mul (f64.mul (f64.const 2.0) (f64.load offset=120 (i32.add (global.get $UWORK5) (i32.const 0x785200))))
        (f64.load offset=128 (i32.add (global.get $UWORK5) (i32.const 0x785200))))
      (f64.load offset=128 (i32.add (global.get $UWORK5) (i32.const 0x785200))))))  ;; LN

;; $sf_draws(o, e, by, size): THE DRAWS TOGETHER, each by its own noise: the mean of what the errors left out hold,
;; times by, and its doubt, times size (referee `say`).
;;   o: two f64 of LE. e: the word's place in a draw's four at the ridge: 0 the energy, 64 the push. No result.
(func $sf_draws (param $o i32) (param $e i32) (param $by f64) (param $size f64)
  (local $k i32) (local $m f64) (local $s f64) (local $t f64) (local $w f64)
  ;; one pass: draw k that has twenty twins
  (loop $draw
    (local.set $m
      (f64.load offset=384
        (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.shl (local.get $k) (i32.const 3)))))  ;; ST
    (if (f64.ge (local.get $m) (f64.const 20.0))
      (then
        (local.set $s
          (call $sf_noise (f64.load offset=5664 (local.get $e)) (f64.load offset=5696 (local.get $e)) (local.get $m)))
        (if (f64.gt (local.get $s) (f64.const 0.0))
          (then
            (local.set $s (f64.div (f64.const 1.0) (f64.mul (local.get $s) (local.get $s))))
            (local.set $t (f64.add (local.get $t) (f64.mul (f64.load offset=5664 (local.get $e)) (local.get $s))))
            (local.set $w (f64.add (local.get $w) (local.get $s)))))))
    (local.set $e (i32.add (local.get $e) (i32.const 128)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $draw (i32.lt_u (local.get $k) (i32.const 32))))
  (if (f64.gt (local.get $w) (f64.const 0.0))
    (then
      (f64.store offset=0 (local.get $o) (f64.mul (f64.div (local.get $t) (local.get $w)) (local.get $by)))
      (f64.store offset=8 (local.get $o)
        (f64.mul (f64.div (f64.const 1.0) (f64.sqrt (local.get $w))) (local.get $size))))))

;; $sf_say(place): THE 64 WORDS OF s_left at the end of a kind (referee `say`). The next pass's weights are formed
;;   last. place: the ridge. No result. Reads ST, SW5, LN. Writes LE, and what $sf_weigh writes.
(func $sf_say (param $place i32)
  (local $o i32) (local $s i32) (local $v i32) (local $n f64) (local $x f64) (local $half f64)
  (local.set $o
    (if (result i32) (i32.ge_u (i32.load offset=520 (global.get $SW5)) (i32.const 4))
      (then
        (i32.add (global.get $RLEF4)
          (i32.shl (i32.sub (i32.load offset=520 (global.get $SW5)) (i32.const 4)) (i32.const 9))))
      (else
        (i32.add (i32.add (global.get $SWORK5) (i32.const 0x57C000))
          (i32.shl (i32.load offset=520 (global.get $SW5)) (i32.const 9))))))  ;; LE
  (local.set $v
    (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (i32.shl (local.get $place) (i32.const 3))))  ;; ST
  (local.set $n (f64.convert_i32_s (i32.load offset=532 (global.get $SW5))))
  (call $m_zero (local.get $o) (i32.const 512))
  ;; one pass: shell s / 8
  (loop $shell
    ;; ST
    (local.set $x (f64.load offset=96 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (local.get $s))))
    (if (f64.ne (local.get $x) (f64.const 0.0))
      (then
        (f64.store offset=64 (i32.add (local.get $o) (local.get $s))
          (f64.mul
            (f64.sqrt
              (f64.div (f64.load offset=4480 (i32.add (local.get $v) (i32.shl (local.get $s) (i32.const 2))))
                (local.get $x)))
            (global.get $S_KJ)))))
    (f64.store offset=160 (i32.add (local.get $o) (local.get $s)) (local.get $x))
    (f64.store offset=256 (i32.add (local.get $o) (local.get $s))
      (f64.mul (f64.load offset=288 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (local.get $s)))
        (global.get $S_KJ)))  ;; ST
    (local.set $half (f64.add (local.get $half) (local.get $x)))
    (local.set $s (i32.add (local.get $s) (i32.const 8)))
    (br_if $shell (i32.lt_u (local.get $s) (i32.const 96))))
  (local.set $s (i32.const 0))
  ;; one pass: ridge s / 8
  (loop $ridge
    (f64.store offset=352 (i32.add (local.get $o) (local.get $s))
      (f64.div (f64.load offset=5632 (i32.add (i32.add (global.get $SWORK5) (i32.const 0x570000)) (local.get $s)))
        (local.get $n)))  ;; ST
    (local.set $s (i32.add (local.get $s) (i32.const 8)))
    (br_if $ridge (i32.lt_u (local.get $s) (i32.const 32))))
  (call $sf_draws (i32.add (local.get $o) (i32.const 384)) (local.get $v) (global.get $S_KJ) (global.get $S_KJ))
  (call $sf_draws (i32.add (local.get $o) (i32.const 400)) (i32.add (local.get $v) (i32.const 64))
    (f64.neg (f64.mul (f64.const 19.6) (global.get $S_KJ)))
    (f64.mul (f64.const 19.6) (global.get $S_KJ)))
  (if (i32.eq (i32.load offset=520 (global.get $SW5)) (i32.const 3))
    (then
      (f64.store offset=416 (local.get $o) (f64.load offset=568 (global.get $SW5)))
      (f64.store offset=424 (local.get $o) (call $sf_bare (f64.load offset=568 (global.get $SW5))))))
  (f64.store offset=0 (local.get $o) (local.get $n))
  (f64.store offset=8 (local.get $o) (f64.convert_i32_s (i32.load offset=540 (global.get $SW5))))
  (f64.store offset=16 (local.get $o) (call $sf_ridge (local.get $place)))
  (f64.store offset=24 (local.get $o) (f64.convert_i32_s (local.get $place)))
  (f64.store offset=32 (local.get $o) (f64.load offset=560 (global.get $SW5)))
  (call $sf_weigh (local.get $place))
  (f64.store offset=40 (local.get $o) (f64.load offset=560 (global.get $SW5)))
  (f64.store offset=48 (local.get $o) (f64.sqrt (f64.div (f64.load offset=5632 (local.get $v)) (local.get $n))))
  (f64.store offset=56 (local.get $o) (local.get $half)))

;; $s_sixth() -> f64 (export "s_sixth"): C6 of the open pass of the pairs, or the head's, hartree bohr^6 (referee
;; `s_sixth`). Without a head 0.0 and code 5. Reads RC, SW5. Writes LN.
(func $s_sixth (export "s_sixth") (result f64)
  (if (i32.eqz (i32.load offset=512 (global.get $SW5)))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (f64.const 0.0))))
  (call $uf_lines (i32.add (global.get $SWORK5) (i32.const 0x568000)))  ;; RC
  (call $sf_bare
    (select (f64.load offset=568 (global.get $SW5))
      (f64.load offset=136 (i32.add (global.get $UWORK5) (i32.const 0x785200)))
      (i32.and (i32.eq (i32.load offset=520 (global.get $SW5)) (i32.const 3))
        (i32.ne (i32.load offset=528 (global.get $SW5)) (i32.const 0))))))  ;; LN

;; $s_ninth(b) -> f64 (export "s_ninth"): C9 BY ONE LINE through the deep triples' rows, (the sum of F y) / (the sum
;; of F F), hartree bohr^9 (FINE.md B8; referee `s_ninth`). It and b go to the forming's head. Without two rows 0.0
;; and code 5.
;;   b: the far third's damping, one over bohr. Reads DR. Writes RC's head, LE's words 128 on, SW5.
(func $s_ninth (export "s_ninth") (param $b f64) (result f64)
  (local $n i32) (local $r i32) (local $end i32) (local $m f64) (local $x f64) (local $y f64) (local $fy f64)
  (local $ff f64) (local $c f64) (local $left f64) (local $all f64)
  (local.set $n (i32.load offset=532 (global.get $SW5)))
  (if (i32.or (i32.ne (i32.load offset=528 (global.get $SW5)) (i32.const 3)) (i32.lt_u (local.get $n) (i32.const 2)))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (f64.const 0.0))))
  (call $uf_lines (i32.add (global.get $SWORK5) (i32.const 0x568000)))  ;; RC
  (local.set $m (f64.convert_i32_s (local.get $n)))
  (local.set $r (i32.add (global.get $SWORK5) (i32.const 0x580000)))  ;; DR
  (local.set $end (i32.add (local.get $r) (i32.shl (local.get $n) (i32.const 8))))
  ;; one pass: a row, whose strength stands in its last word
  (loop $row
    (local.set $x (call $sf_deep (local.get $r) (local.get $b)))
    (f64.store offset=248 (local.get $r) (local.get $x))
    (local.set $fy (f64.add (local.get $fy) (f64.mul (local.get $x) (f64.load offset=216 (local.get $r)))))
    (local.set $ff (f64.add (local.get $ff) (f64.mul (local.get $x) (local.get $x))))
    (local.set $r (i32.add (local.get $r) (i32.const 256)))
    (br_if $row (i32.lt_u (local.get $r) (local.get $end))))
  (local.set $c (f64.div (local.get $fy) (local.get $ff)))
  (local.set $r (i32.add (global.get $SWORK5) (i32.const 0x580000)))  ;; DR
  ;; one pass: what is left of a row
  (loop $rest
    (local.set $y (f64.load offset=216 (local.get $r)))
    (local.set $x (f64.sub (local.get $y) (f64.mul (local.get $c) (f64.load offset=248 (local.get $r)))))
    (local.set $left (f64.add (local.get $left) (f64.mul (local.get $x) (local.get $x))))
    (local.set $all (f64.add (local.get $all) (f64.mul (local.get $y) (local.get $y))))
    (local.set $r (i32.add (local.get $r) (i32.const 256)))
    (br_if $rest (i32.lt_u (local.get $r) (local.get $end))))
  (f64.store offset=96 (i32.add (global.get $SWORK5) (i32.const 0x568000)) (local.get $b))  ;; RC
  (f64.store offset=104 (i32.add (global.get $SWORK5) (i32.const 0x568000)) (local.get $c))  ;; RC
  (f64.store offset=1024 (i32.add (global.get $SWORK5) (i32.const 0x57C000)) (local.get $m))  ;; LE
  (f64.store offset=1032 (i32.add (global.get $SWORK5) (i32.const 0x57C000)) (local.get $c))  ;; LE
  (f64.store offset=1040 (i32.add (global.get $SWORK5) (i32.const 0x57C000))
    (f64.sqrt (f64.div (f64.div (local.get $left) (f64.sub (local.get $m) (f64.const 1.0))) (local.get $ff))))  ;; LE
  (f64.store offset=1048 (i32.add (global.get $SWORK5) (i32.const 0x57C000))
    (f64.mul (f64.sqrt (f64.div (local.get $left) (local.get $m))) (global.get $S_KJ)))  ;; LE
  (f64.store offset=1056 (i32.add (global.get $SWORK5) (i32.const 0x57C000))
    (f64.mul (f64.sqrt (f64.div (local.get $all) (local.get $m))) (global.get $S_KJ)))  ;; LE
  (f64.store offset=1064 (i32.add (global.get $SWORK5) (i32.const 0x57C000)) (local.get $b))  ;; LE
  (i32.store offset=516 (global.get $SW5) (i32.or (i32.load offset=516 (global.get $SW5)) (i32.const 4)))
  (local.get $c))

;; $s_left(i) -> f64 (export "s_left"): word i of 1,472, 64 a kind, 0 to 22 (referee `s_left`; the header lists them).
;; An index past them is 0.0 and code 6. Reads LE, and RLEF4 from kind 4 on.
(func $s_left (export "s_left") (param $i i32) (result f64)
  (if (i32.ge_u (local.get $i) (i32.const 1472))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (f64.const 0.0))))
  (if (i32.ge_u (local.get $i) (i32.const 256))
    (then
      (return
        (f64.load offset=0
          (i32.add (global.get $RLEF4) (i32.shl (i32.sub (local.get $i) (i32.const 256)) (i32.const 3)))))))
  (f64.load offset=0
    (i32.add (i32.add (global.get $SWORK5) (i32.const 0x57C000)) (i32.shl (local.get $i) (i32.const 3)))))  ;; LE

;; ---------------------------------------------------------------------------------------------
;; law 7's reading of a row (FINE.md, tests S2 and S3)

;; $sf_told(e, at, z, n, from, seat) -> f64: e plus one kind's numbers times a row's columns, rising (referee `s_two`,
;; `s_three`).
;;   e: the sum so far. at: the kind's square. z: its columns. n: a row's bytes. from: the first place, seat: the
;;   corner that has no number, bytes.
(func $sf_told (param $e f64) (param $at i32) (param $z i32) (param $n i32) (param $from i32) (param $seat i32)
  (result f64)
  (local $m i32) (local $o i32)
  (local.set $m (local.get $from))
  ;; one pass: row m / 8
  (loop $row
    (local.set $o (local.get $m))
    ;; one pass: column o / 8 from its own place on
    (loop $column
      (if (i32.or (i32.ne (local.get $o) (local.get $m)) (i32.ne (local.get $m) (local.get $seat)))
        (then
          (local.set $e
            (f64.add (local.get $e)
              (f64.mul
                (f64.load offset=0
                  (i32.add (i32.add (local.get $at) (i32.mul (i32.shr_u (local.get $m) (i32.const 3)) (local.get $n)))
                    (local.get $o)))
                (f64.load offset=0 (local.get $z)))))
          (local.set $z (i32.add (local.get $z) (i32.const 8)))))
      (local.set $o (i32.add (local.get $o) (i32.const 8)))
      (br_if $column (i32.lt_u (local.get $o) (local.get $n))))
    (local.set $m (i32.add (local.get $m) (i32.const 8)))
    (br_if $row (i32.lt_u (local.get $m) (local.get $n))))
  (local.get $e))

;; $sf_row(i) -> i32: row i of the room, or 0 and code 6 for an index past it; the numbers' lines are laid. Reads
;; SNUM5. Writes LN.
(func $sf_row (param $i i32) (result i32)
  (if (i32.ge_u (local.get $i) (i32.const 2048))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (i32.const 0))))
  (call $uf_lines (global.get $SNUM5))
  (i32.add (global.get $SROWS5) (i32.shl (local.get $i) (i32.const 8))))  ;; ROOM

;; $s_two(i) -> f64 (export "s_two"): LAW 7'S READING OF THE PAIR in row i of the room, by the numbers of SNUM5,
;; hartree (referee `s_two`): ((((charges + walls) - pull) + bending) + the near third past 12 bohr) + its own
;; numbers' sum.
(func $s_two (export "s_two") (param $i i32) (result f64)
  (local $row i32) (local $z i32) (local $j i32) (local $e f64)
  (local.set $row (call $sf_row (local.get $i)))
  (if (i32.eqz (local.get $row)) (then (return (f64.const 0.0))))
  (local.set $z (i32.add (global.get $SWORK5) (i32.const 0x562000)))  ;; Z0
  (call $sf_pair (local.get $row) (global.get $SNUM5) (local.get $z))
  ;; one pass: number j / 8 of the 287
  (loop $number
    (local.set $e
      (f64.add (local.get $e)
        (f64.mul (f64.load offset=23072 (i32.add (global.get $SNUM5) (local.get $j)))
          (f64.load offset=0 (i32.add (local.get $z) (local.get $j))))))
    (local.set $j (i32.add (local.get $j) (i32.const 8)))
    (br_if $number (i32.lt_u (local.get $j) (i32.const 2296))))
  ;; 44, 35, 27 and 3 numbers of D
  (local.set $e
    (call $sf_told (local.get $e) (i32.add (global.get $SNUM5) (i32.const 11600))
      (i32.add (local.get $z) (i32.const 2296))
      (i32.const 224)
      (i32.const 152)
      (i32.const 152)))
  (local.set $e
    (call $sf_told (local.get $e) (i32.add (global.get $SNUM5) (i32.const 17872))
      (i32.add (local.get $z) (i32.const 2648))
      (i32.const 160)
      (i32.const 96)
      (i32.const 96)))
  (local.set $e
    (call $sf_told (local.get $e) (i32.add (global.get $SNUM5) (i32.const 21072))
      (i32.add (local.get $z) (i32.const 2928))
      (i32.const 120)
      (i32.const 64)
      (i32.const 64)))
  (local.set $e
    (call $sf_told (local.get $e) (i32.add (global.get $SNUM5) (i32.const 22872))
      (i32.add (local.get $z) (i32.const 3144))
      (i32.const 40)
      (i32.const 24)
      (i32.const 4096)))
  (f64.add
    (f64.add
      (f64.add
        (f64.sub
          (f64.add (f64.load offset=0 (i32.add (global.get $SWORK5) (i32.const 0x567C00)))
            (f64.load offset=8 (i32.add (global.get $SWORK5) (i32.const 0x567C00))))
          (f64.mul (f64.load offset=136 (i32.add (global.get $UWORK5) (i32.const 0x785200)))
            (f64.load offset=32 (i32.add (global.get $SWORK5) (i32.const 0x567C00)))))
        (f64.load offset=16 (i32.add (global.get $SWORK5) (i32.const 0x567C00))))
      (f64.load offset=24 (i32.add (global.get $SWORK5) (i32.const 0x567C00))))
    (local.get $e)))  ;; PA, LN

;; $s_three(i) -> f64 (export "s_three"): LAW 7'S READING OF A TRIPLE'S THIRD in row i of the room, by the numbers of
;; SNUM5, hartree (referee `s_three`): the bending's third and the near third. The far third stands beside it.
(func $s_three (export "s_three") (param $i i32) (result f64)
  (local $row i32) (local $z i32) (local $e f64) (local $bent f64)
  (local.set $row (call $sf_row (local.get $i)))
  (if (i32.eqz (local.get $row)) (then (return (f64.const 0.0))))
  (local.set $z (i32.add (global.get $SWORK5) (i32.const 0x562000)))  ;; Z0
  (local.set $bent (call $sf_triple (local.get $row) (local.get $z)))
  ;; 405, 209, 119 and 15 numbers of C
  (local.set $e
    (call $sf_told (f64.const 0.0) (i32.add (global.get $SNUM5) (i32.const 128)) (local.get $z) (i32.const 224)
      (i32.const 0)
      (i32.const 152)))
  (local.set $e
    (call $sf_told (local.get $e) (i32.add (global.get $SNUM5) (i32.const 6400))
      (i32.add (local.get $z) (i32.const 3240))
      (i32.const 160)
      (i32.const 0)
      (i32.const 96)))
  (local.set $e
    (call $sf_told (local.get $e) (i32.add (global.get $SNUM5) (i32.const 9600))
      (i32.add (local.get $z) (i32.const 4912))
      (i32.const 120)
      (i32.const 0)
      (i32.const 64)))
  (local.set $e
    (call $sf_told (local.get $e) (i32.add (global.get $SNUM5) (i32.const 11400))
      (i32.add (local.get $z) (i32.const 5864))
      (i32.const 40)
      (i32.const 0)
      (i32.const 4096)))
  (f64.add (local.get $bent) (local.get $e)))
