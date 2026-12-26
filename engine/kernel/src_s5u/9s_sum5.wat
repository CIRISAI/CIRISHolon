;; src_s5u/9s_sum5.wat: what a third water adds, src_s5j/9s_sum5.wat, with one edit of briefs/WHOLE.md B3: z_law gives
;; its answer for the laws 4 and 5 through $u_unlaid (9f_fit5u.wat), as y_law does for those under them: once another
;; law is laid, law 6 stands no more. Every bit of the term is the joined text's. Its first lines follow as they
;; stand.
;; =====================================================================================================
;; 9s_sum5.wat -- tier S5j, what a third water adds, with its negative charge on the seat (briefs/JOINED.md B3, B4).
;; =====================================================================================================
;;
;; THIS IS src_s5o/9s_sum5.wat WITH FOUR EDITS (referee sum5.rs; seat5.rs, 6, 12 and 14).
;;   1. In the field a molecule's negative charge stands at its seat, SEAT5 @24: $z_gather and $z_slopes. The
;;      distance of the pair stays the oxygens' own, and a charge's slope on a seat goes to that molecule's sites.
;;   2. The run takes the weight w of a hydrogen in the seat, 0.0 where the oxygen holds the charge. Then every bit
;;      is S5z's: $z_run, $z_third, $z_triple.
;;   3. z_law lays law 5 by $j_law (9w_seat5.wat), refuses law 4 by code 10 on a wide head, and leaves no row of
;;      JROW5 under another law.
;;   4. The map is the wide one: a head of 128 bytes and 1,536 rows. Word 7 of ZTAB5, @56, is the fit's w.
;; The fragment's own first lines follow as they stand.
;;
;; =====================================================================================================
;; src_s5o/9s_sum5.wat: the term's text, src_s5z/9s_sum5.wat, with one edit of briefs/LOOKS.md B2: the forces that
;; $z_third puts onto F5 take the third water's weight as their last factor, 1.0 but in a pass that reads the weights.
;; A factor 1.0 leaves every bit. The energy and the sizes in $ZW5 take none. The term's first lines follow as they
;; stand.
;; =====================================================================================================
;; 9s_sum5.wat -- tier S5z, what a third water adds: a term on the sums a molecule gathers, and its row.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Three molecules together hold more, or less, than their three pairs do. This fragment says how much more. Each
;;   molecule looks at every neighbour and notes 18 numbers: how near the neighbour's light balls come, how near its
;;   own come to the neighbour, from which side, and how the neighbour's charges pull at its heavy ball. It adds the
;;   notes up. One rule of 57 numbers reads the sums, and the same rule takes back what each neighbour gives alone.
;;   What is left is the sum over all the threes, at the cost of the pairs.
;;
;; WHY IT EXISTS.
;;   Law 3 adds pairs alone, and a slab of water thins under it at 300 K (briefs/THIRD.md, part 1). z_fit
;;   (9t_fit5z.wat) forms the 57 numbers in this module from solved triples of waters, so no constant of the table is
;;   typed here. Tests Z0 to Z5, gate5z.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Many water molecules together make
;;   a drop." Nothing here is drawn. Straight line step: none.
;;
;; LEAN.
;;   none found that this fragment computes.
;;
;; SPEC.    engine/kernel/briefs/THIRD.md, B4, B5, B6 and B7.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/sum5.rs: `Work::run`, `gather`, `slopes`, `turned`, `given`,
;;          `near`, `field`, `four`, `told`, `numbers_of`, `joined`, `contacts`, `lines`; on `Mirror` `third_run`,
;;          `z_law`, `z_triple`, `z_lay`, `z_number`, `z_hash`, `z_energy`, `z_kept`, `z_refusals`, `z_why`. Bit for
;;          bit.
;;
;; THE NUMBERS. A pair (i, j) gives molecule i the 18 numbers phi_ij and molecule j the 18 numbers phi_ji, each in the
;;   gatherer's own frame: x across its arms, y out of its plane, z along its bisector. The two stand side by side:
;;   lane 0 is i's, lane 1 is j's. s is a contact's switched exponential, c its cosine at the hydrogen, p its cosine
;;   on the taker's z, n its unit line away from the gatherer's own site.
;;     0, 1, 2     given, a hydrogen of its own on the other's oxygen: the sums over its two arms of s, s c, s p
;;     3, 4, 5     taken, a hydrogen of the other's on its oxygen: the same three
;;     6, 7        the oxygens' own exponential, the same in both lanes; the field of the other's charges along z
;;     8, 9, 10    given: the first arm's s, s c, s p less the second's
;;     11, 12      taken: the sum of s n_x; the field along x
;;     13, 14, 15  the sums of s n_y, taken and given; the field along y
;;     16, 17      taken: the sum of (s n_x) n_y; given: the first arm's s n_y less the second's
;;   Numbers 0 to 7, 8 to 12, 13 to 15 and 16, 17 are four kinds, and the matrix C joins no two kinds. The energy is
;;   the sum over the molecules of 1/2 F C F, F the sum of a molecule's phi, less 1/2 phi C phi of each of the lots.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $ZW5     0x56B0000, 64 bytes, the term's words: refusals i32 @0, why i32 @4, fitted i32 @8 and n i32 @12, the
;;            triples of the last fit (z_fit writes both); f64 @16 the term's energy in the last pass that had it,
;;            kJ/mol; i32 @24 the pairs that pass kept and @28 those with a contact; what $z_run leaves, hartree and
;;            bohr: f64 @32 the energy, @40 the sum of the slopes' sizes, @48 what the In and the Out pairs change of
;;            the energy; f64 @56 those sizes in the last pass, kJ/mol a angstrom.
;;   $ZROW5   0x56B0040, 64 bytes, the term's row in TERM5's form: kind i32 @0, 8 where the term stands; ta and tb 7;
;;            the record's fseam @12; p0 to p5 f64 @16 to @56: the unit of energy (kJ/mol), one over the unit of
;;            length (one over angstrom), the rates a and b (one over bohr), the field's switch, its start and its cut
;;            (angstrom).
;;   $ZSCR5   0x56B0C00, 1,024 bytes, the work on one pair, 16 bytes a number, lane 0 molecule i's:
;;            V  @0    the 18 numbers
;;            W  @288  C V, then the weights C (F - phi) of the 18
;;            CO @576  the cosines of the two donations, 80 bytes each, i's first: c, p, n_x, n_y and the giver's n_y,
;;                     lane 0 the first arm
;;            SI @736  the slope of the term on molecule i's nine places and on its three lines, 18 f64; SJ @880 the
;;                     same for j. While $z_numbers runs the two donations' sums and differences stand there, 96 bytes
;;                     a side from @736
;;   $ZMOL5   0x57B0000, 576 bytes a molecule, 72 f64: the places of O, H1, H2 @0 (bohr); its lines X @72, Y @96 and Z
;;            @120; the slope on the places @144 and on the lines @216; its sums F @288; C F @432.
;;   $ZDIF5   0x5880000, 144 bytes a molecule: under a frame, its numbers from its Out pairs less those from its In
;;   pairs.
;;   $ZPAIR5  0x58C0000, 112 bytes a kept pair: i i32 @0, j @4; the shift's x and y f64 @8 and @16 (bohr); the field's
;;            switch @24 and its slope over R @32; number 6 @40 and its slope over R @48; one over the distances of
;;            the field's three charges, two lanes each, @56, @72, @88; the pair's near record i32 @104, -1 for none;
;;            flags @108: bit 0 where i gives a contact, bit 1 where j does, bit 2 an In pair, bit 3 an Out pair.
;;            $m_forces writes i, j, the shift, -1 and the bits of a frame; $z_gather the rest.
;;   $ZNEAR5  0x5EF0000, 192 bytes a pair with a contact: the donation of i @0 and of j @96, six vectors each, lane 0
;;            the first arm: the unit line from the taker's oxygen to the hydrogen (three), one over its length, s and
;;            its slope over the length. A donation that no flag names holds nothing.
;;   Read but owned by others: $ZTAB5 (9t_fit5z.wat writes it): n i32 @0; f64 the rate a @8, b @16, the hydrogen's
;;   charge q @24, kx @32, kz @40, ka @48; C from @64, 102 f64, every block full, row after row: 8 by 8 @64, 5 by 5
;;   @576, 3 by 3 @776, 2 by 2 @848. $ZMAP5 (9u_map5j.wat), row i at 128 + 256 i, twenty-seven coordinates in bohr.
;;   Records 3 and 4 of $LBANK5, @992 and @1312. The rate f64 @8 of $YTAB5. S5's $R5. S4's exponential table $EXP4
;;   (98_table4.wat).
;;   Written but owned by others: S5's $F5, header and $MOL5; row 7 of $TERM5; loff @4 of $LW5; argmin i32 @12 of
;;   $XW5.
;;
;; CALLS.     99_water5.wat: $m_zero, $m_fnv, $m_fnv_on, $m_forces, $m_term, $m_ext, $m_ekin, $m_pax, $m_mol,
;;            $m_zero_regions, $m_tables_bad, $m_type_bad, $m_refuse. 9k_law5.wat: $l_law. 9p_poly5.wat: $y_law. Reads
;;            the bases above (00_memory).
;; CALLED BY. 99_water5.wat: $m_forces calls $z_third. 9t_fit5z.wat calls $z_place, $z_lines, $z_gather, $z_numbers,
;;            $z_refuse and $z_in.
;; EXPORTS.   z_law, z_triple, z_lay, z_number, z_hash, z_energy, z_kept, z_refusals, z_why.
;; CERTIFIED. pins5z.json (PINS5Z_SHAPE.md); gate5z.mjs, plants5z.mjs, scripts5z.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The gate compares bits. Every line has the referee's grouping: one operation of its text is one nesting level. A
;;   sum runs in the pass's order of the pairs and in rising order of the numbers. No line adds lane 0 to lane 1 but
;;   where the referee does. An Out pair joins no sum and takes no force. A pair of ten bohr or more calls nothing
;;   but, under a frame, $z_differ.
;;
;; CONSTANTS.
;;   0x1.12e0be826d695p-30 = 1e-9, the engine's floor under a length, bohr.
;;   12.0, 8.0, 14.0, 10.0   the starts of the field's switch and of number 6's, and their cuts, bohr. 6.0, 8.0, 64.0
;;           the start of the contact's switch, its cut and the square of it. Each band is 2.0 (THIRD.md B4).
;;   10.0, 15.0, 6.0, -15.0, 0.5   the switch over t from 0 to 1, 1 - (t t t) (10 - 15 t + 6 t t), and its slope in
;;           one over bohr, -15 (t t) ((1 - t) (1 - t)) = -30 / 2 of the same.
;;   5.0     the length the exponent of number 6 starts at, bohr. 3.0   of the field's own slope, one over a cube.
;;   0x1.800000001ff8p+52 = 1.5 x 2^52 + 1023 x 128, 127, 7, 52   S4's exponential in the lanes (99_water5.wat has
;;           them). Its argument is from -12.0 to 7.0 here, so it needs no test of its range.
;;   0x8000000000000000   a double's sign bit.
;;   576, 144, 112, 192, 96, 80   bytes of a molecule, of its differences, of a kept pair, of a near record, of one of
;;           its donations and of a donation's cosines. 23,040   the near records there is room for, 16 a molecule.
;;   448, 7, 8   TERM5's row 7, the kind and the species of a row on no site pair, the term's kind.
;;   511, 127, 128, 256   z_law's mask for law 4: its nine bits, the law's seven, the contact's function and the term.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; a molecule and a pair (THIRD.md B4)

;; $z_lines(t, m): a molecule's three lines from its nine places (referee `lines`): X = kx (H1 - H2), Z = kz ((H1 +
;; H2) - (O + O)), Y = Z x X. With the law's shape each has length 1.
;;   t: the table's head, whose kx and kz are read. m: the molecule's record. No result. Writes words 9 to 17 of m.
(func $z_lines (param $t i32) (param $m i32)
  (local $kx f64) (local $kz f64) (local $x0 f64) (local $x1 f64) (local $x2 f64)
  (local $z0 f64) (local $z1 f64) (local $z2 f64)
  (local.set $kx (f64.load offset=32 (local.get $t)))
  (local.set $kz (f64.load offset=40 (local.get $t)))
  (local.set $x0
    (f64.mul (local.get $kx) (f64.sub (f64.load offset=24 (local.get $m)) (f64.load offset=48 (local.get $m)))))
  (local.set $x1
    (f64.mul (local.get $kx) (f64.sub (f64.load offset=32 (local.get $m)) (f64.load offset=56 (local.get $m)))))
  (local.set $x2
    (f64.mul (local.get $kx) (f64.sub (f64.load offset=40 (local.get $m)) (f64.load offset=64 (local.get $m)))))
  (local.set $z0
    (f64.mul (local.get $kz)
      (f64.sub (f64.add (f64.load offset=24 (local.get $m)) (f64.load offset=48 (local.get $m)))
        (f64.add (f64.load offset=0 (local.get $m)) (f64.load offset=0 (local.get $m))))))
  (local.set $z1
    (f64.mul (local.get $kz)
      (f64.sub (f64.add (f64.load offset=32 (local.get $m)) (f64.load offset=56 (local.get $m)))
        (f64.add (f64.load offset=8 (local.get $m)) (f64.load offset=8 (local.get $m))))))
  (local.set $z2
    (f64.mul (local.get $kz)
      (f64.sub (f64.add (f64.load offset=40 (local.get $m)) (f64.load offset=64 (local.get $m)))
        (f64.add (f64.load offset=16 (local.get $m)) (f64.load offset=16 (local.get $m))))))
  (f64.store offset=72 (local.get $m) (local.get $x0))
  (f64.store offset=80 (local.get $m) (local.get $x1))
  (f64.store offset=88 (local.get $m) (local.get $x2))
  (f64.store offset=96 (local.get $m)
    (f64.sub (f64.mul (local.get $z1) (local.get $x2)) (f64.mul (local.get $z2) (local.get $x1))))
  (f64.store offset=104 (local.get $m)
    (f64.sub (f64.mul (local.get $z2) (local.get $x0)) (f64.mul (local.get $z0) (local.get $x2))))
  (f64.store offset=112 (local.get $m)
    (f64.sub (f64.mul (local.get $z0) (local.get $x1)) (f64.mul (local.get $z1) (local.get $x0))))
  (f64.store offset=120 (local.get $m) (local.get $z0))
  (f64.store offset=128 (local.get $m) (local.get $z1))
  (f64.store offset=136 (local.get $m) (local.get $z2)))

;; $z_given(g, a, shx, shy, rate, n) -> i32: THE CONTACTS OF ONE SIDE (THIRD.md B4; referee `given`): the two
;; hydrogens of molecule g against the oxygen of molecule a, lane 0 the first arm: the unit line, one over the length,
;; the switched exponential s and its slope over the length, into the six vectors at n.
;;   g, a: the giver's record and the taker's. shx, shy: the shift of g's place less a's, bohr. rate: a, one over
;;   bohr.
;; Result: 1; 0 and nothing written where neither hydrogen is inside 8 bohr. Reads EXP4.
;; Must not break: a contact at the cut or past it holds exact zeros in s and its slope.
(func $z_given (param $g i32) (param $a i32) (param $shx f64) (param $shy f64) (param $rate f64) (param $n i32)
  (result i32)
  (local $x v128) (local $y v128) (local $z v128) (local $r2 v128) (local $r v128) (local $ir v128) (local $t v128)
  (local $u v128) (local $w v128) (local $sw v128) (local $dsw v128) (local $ra v128) (local $one v128)
  (local $kd v128) (local $xi v128) (local $q v128) (local $pl v128) (local $ta v128) (local $tb v128)
  (local $hi v128) (local $ex v128) (local $e4 i32)
  ;; 1. the lines, H - O less the shift, and the squares of their lengths
  (local.set $x
    (f64x2.sub
      (f64x2.sub (v128.load64_lane offset=48 1 (local.get $g) (v128.load64_zero offset=24 (local.get $g)))
        (v128.load64_splat offset=0 (local.get $a)))
      (f64x2.splat (local.get $shx))))
  (local.set $y
    (f64x2.sub
      (f64x2.sub (v128.load64_lane offset=56 1 (local.get $g) (v128.load64_zero offset=32 (local.get $g)))
        (v128.load64_splat offset=8 (local.get $a)))
      (f64x2.splat (local.get $shy))))
  (local.set $z
    (f64x2.sub (v128.load64_lane offset=64 1 (local.get $g) (v128.load64_zero offset=40 (local.get $g)))
      (v128.load64_splat offset=16 (local.get $a))))
  (local.set $r2
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $x) (local.get $x)) (f64x2.mul (local.get $y) (local.get $y)))
      (f64x2.mul (local.get $z) (local.get $z))))
  (if (i32.eqz (i64x2.bitmask (f64x2.lt (local.get $r2) (v128.const f64x2 64.0 64.0))))
    (then (return (i32.const 0))))
  ;; 2. the lengths and the switch from 6 to 8: sw and its slope dsw
  (local.set $one (v128.const f64x2 1.0 1.0))
  (local.set $r
    (f64x2.pmax (v128.const f64x2 0x1.12e0be826d695p-30 0x1.12e0be826d695p-30) (f64x2.sqrt (local.get $r2))))
  (local.set $ir (f64x2.div (local.get $one) (local.get $r)))
  (local.set $t
    (f64x2.pmin (local.get $one)
      (f64x2.pmax (v128.const f64x2 0.0 0.0)
        (f64x2.mul (f64x2.sub (local.get $r) (v128.const f64x2 6.0 6.0)) (v128.const f64x2 0.5 0.5)))))
  (local.set $u (f64x2.mul (local.get $t) (local.get $t)))
  (local.set $w (f64x2.sub (local.get $one) (local.get $t)))
  (local.set $sw
    (f64x2.sub (local.get $one)
      (f64x2.mul (f64x2.mul (local.get $u) (local.get $t))
        (f64x2.add
          (f64x2.sub (v128.const f64x2 10.0 10.0) (f64x2.mul (v128.const f64x2 15.0 15.0) (local.get $t)))
          (f64x2.mul (v128.const f64x2 6.0 6.0) (local.get $u))))))
  (local.set $dsw
    (f64x2.mul (f64x2.mul (v128.const f64x2 -15.0 -15.0) (local.get $u)) (f64x2.mul (local.get $w) (local.get $w))))
  ;; 3. ex = e^-(a r), r held at 8 bohr past it, by S4's lines, one a lane
  (local.set $ra (f64x2.splat (local.get $rate)))
  (local.set $e4 (global.get $EXP4))
  (local.set $t
    (f64x2.neg (f64x2.mul (local.get $ra) (f64x2.pmin (v128.const f64x2 8.0 8.0) (local.get $r)))))
  (local.set $kd (f64x2.nearest (f64x2.mul (local.get $t) (v128.load64_splat offset=0 (local.get $e4)))))
  (local.set $xi (f64x2.add (local.get $kd) (v128.const f64x2 0x1.800000001ff8p+52 0x1.800000001ff8p+52)))
  (local.set $q
    (f64x2.sub
      (f64x2.sub (local.get $t) (f64x2.mul (local.get $kd) (v128.load64_splat offset=8 (local.get $e4))))
      (f64x2.mul (local.get $kd) (v128.load64_splat offset=16 (local.get $e4)))))
  (local.set $pl
    (f64x2.add (local.get $q)
      (f64x2.mul (f64x2.mul (local.get $q) (local.get $q))
        (f64x2.add (v128.load64_splat offset=24 (local.get $e4))
          (f64x2.mul (local.get $q)
            (f64x2.add (v128.load64_splat offset=32 (local.get $e4))
              (f64x2.mul (local.get $q)
                (f64x2.add (v128.load64_splat offset=40 (local.get $e4))
                  (f64x2.mul (local.get $q) (v128.load64_splat offset=48 (local.get $e4)))))))))))
  (local.set $ta
    (v128.load offset=64
      (i32.add (local.get $e4)
        (i32.shl (i32.and (i32x4.extract_lane 0 (local.get $xi)) (i32.const 127)) (i32.const 4)))))
  (local.set $tb
    (v128.load offset=64
      (i32.add (local.get $e4)
        (i32.shl (i32.and (i32x4.extract_lane 2 (local.get $xi)) (i32.const 127)) (i32.const 4)))))
  (local.set $hi (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $ta) (local.get $tb)))
  (local.set $ex
    (f64x2.mul
      (f64x2.add (local.get $hi)
        (f64x2.add (f64x2.mul (local.get $hi) (local.get $pl))
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $ta) (local.get $tb))))
      (i64x2.shl (i64x2.shr_u (local.get $xi) (i32.const 7)) (i32.const 52))))
  ;; 4. the six
  (v128.store offset=0 (local.get $n) (f64x2.mul (local.get $x) (local.get $ir)))
  (v128.store offset=16 (local.get $n) (f64x2.mul (local.get $y) (local.get $ir)))
  (v128.store offset=32 (local.get $n) (f64x2.mul (local.get $z) (local.get $ir)))
  (v128.store offset=48 (local.get $n) (local.get $ir))
  (v128.store offset=64 (local.get $n) (f64x2.mul (local.get $sw) (local.get $ex)))
  (v128.store offset=80 (local.get $n)
    (f64x2.mul (f64x2.sub (local.get $dsw) (f64x2.mul (local.get $ra) (local.get $sw))) (local.get $ex)))
  (i32.const 1))

;; $z_numbers(ka, mi, mj, n, flags): THE FOURTEEN NUMBERS OF A PAIR WITH A CONTACT (THIRD.md B4; referee `told` and
;; `numbers_of`): all but 6, 7, 12 and 15. What one side gives in its lane the other takes in the other lane.
;;   ka: one over an arm's length. mi, mj: the molecules' records. n: the pair's near record. flags: bit 0 where i
;;   gives, bit 1 where j does. No result. Writes V but those four, CO of a side that gives, and the two sides' sums.
(func $z_numbers (param $ka f64) (param $mi i32) (param $mj i32) (param $n i32) (param $flags i32)
  (local $side i32) (local $g i32) (local $a i32) (local $to i32) (local $co i32) (local $scr i32)
  (local $u0 v128) (local $u1 v128) (local $u2 v128) (local $s v128) (local $c v128) (local $p v128) (local $nx v128)
  (local $ny v128) (local $ey v128) (local $sx v128) (local $sy v128) (local $l v128) (local $h v128) (local $m v128)
  (local $x v128) (local $a0 v128) (local $a1 v128)
  (local.set $scr (global.get $ZSCR5))
  (local.set $to (i32.add (local.get $scr) (i32.const 736)))
  (local.set $co (i32.add (local.get $scr) (i32.const 576)))
  (local.set $g (local.get $mi))
  (local.set $a (local.get $mj))
  ;; one pass: one side, i and then j
  (loop $sides
    (if (i32.and (i32.shr_u (local.get $flags) (local.get $side)) (i32.const 1))
      (then
        ;; the cosines: c at the hydrogen; p, nx and ny, the unit line on the taker's Z, X and Y; ey on the giver's Y
        (local.set $u0 (v128.load offset=0 (local.get $n)))
        (local.set $u1 (v128.load offset=16 (local.get $n)))
        (local.set $u2 (v128.load offset=32 (local.get $n)))
        (local.set $s (v128.load offset=64 (local.get $n)))
        (local.set $c
          (f64x2.neg
            (f64x2.mul (f64x2.splat (local.get $ka))
              (f64x2.add
                (f64x2.add
                  (f64x2.mul (local.get $u0)
                    (f64x2.sub
                      (v128.load64_lane offset=48 1 (local.get $g) (v128.load64_zero offset=24 (local.get $g)))
                      (v128.load64_splat offset=0 (local.get $g))))
                  (f64x2.mul (local.get $u1)
                    (f64x2.sub
                      (v128.load64_lane offset=56 1 (local.get $g) (v128.load64_zero offset=32 (local.get $g)))
                      (v128.load64_splat offset=8 (local.get $g)))))
                (f64x2.mul (local.get $u2)
                  (f64x2.sub (v128.load64_lane offset=64 1 (local.get $g) (v128.load64_zero offset=40 (local.get $g)))
                    (v128.load64_splat offset=16 (local.get $g))))))))
        (local.set $p
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $u0) (v128.load64_splat offset=120 (local.get $a)))
              (f64x2.mul (local.get $u1) (v128.load64_splat offset=128 (local.get $a))))
            (f64x2.mul (local.get $u2) (v128.load64_splat offset=136 (local.get $a)))))
        (local.set $nx
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $u0) (v128.load64_splat offset=72 (local.get $a)))
              (f64x2.mul (local.get $u1) (v128.load64_splat offset=80 (local.get $a))))
            (f64x2.mul (local.get $u2) (v128.load64_splat offset=88 (local.get $a)))))
        (local.set $ny
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $u0) (v128.load64_splat offset=96 (local.get $a)))
              (f64x2.mul (local.get $u1) (v128.load64_splat offset=104 (local.get $a))))
            (f64x2.mul (local.get $u2) (v128.load64_splat offset=112 (local.get $a)))))
        (local.set $ey
          (f64x2.neg
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $u0) (v128.load64_splat offset=96 (local.get $g)))
                (f64x2.mul (local.get $u1) (v128.load64_splat offset=104 (local.get $g))))
              (f64x2.mul (local.get $u2) (v128.load64_splat offset=112 (local.get $g))))))
        (v128.store offset=0 (local.get $co) (local.get $c))
        (v128.store offset=16 (local.get $co) (local.get $p))
        (v128.store offset=32 (local.get $co) (local.get $nx))
        (v128.store offset=48 (local.get $co) (local.get $ny))
        (v128.store offset=64 (local.get $co) (local.get $ey))
        ;; the two arms' sum and difference: of s and s c @0 and @16, of s p and s ey @32 and @48; the sums of s nx
        ;; and s ny @64 and of (s nx) ny @80, in both lanes. l holds the first arm's two, h the second's
        (local.set $x (f64x2.mul (local.get $s) (local.get $c)))
        (local.set $l (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $s) (local.get $x)))
        (local.set $h (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $s) (local.get $x)))
        (v128.store offset=0 (local.get $to) (f64x2.add (local.get $l) (local.get $h)))
        (v128.store offset=16 (local.get $to) (f64x2.sub (local.get $l) (local.get $h)))
        (local.set $m (f64x2.mul (local.get $s) (local.get $p)))
        (local.set $x (f64x2.mul (local.get $s) (local.get $ey)))
        (local.set $l (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $m) (local.get $x)))
        (local.set $h (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $m) (local.get $x)))
        (v128.store offset=32 (local.get $to) (f64x2.add (local.get $l) (local.get $h)))
        (v128.store offset=48 (local.get $to) (f64x2.sub (local.get $l) (local.get $h)))
        (local.set $sx (f64x2.mul (local.get $s) (local.get $nx)))
        (local.set $sy (f64x2.mul (local.get $s) (local.get $ny)))
        (v128.store offset=64 (local.get $to)
          (f64x2.add
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $sx) (local.get $sy))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $sx) (local.get $sy))))
        (local.set $x (f64x2.mul (local.get $sx) (local.get $ny)))
        (v128.store offset=80 (local.get $to)
          (f64x2.add (i8x16.shuffle 0 1 2 3 4 5 6 7 0 1 2 3 4 5 6 7 (local.get $x) (local.get $x))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 8 9 10 11 12 13 14 15 (local.get $x) (local.get $x)))))
      (else
        (v128.store offset=0 (local.get $to) (v128.const i64x2 0 0))
        (v128.store offset=16 (local.get $to) (v128.const i64x2 0 0))
        (v128.store offset=32 (local.get $to) (v128.const i64x2 0 0))
        (v128.store offset=48 (local.get $to) (v128.const i64x2 0 0))
        (v128.store offset=64 (local.get $to) (v128.const i64x2 0 0))
        (v128.store offset=80 (local.get $to) (v128.const i64x2 0 0))))
    (local.set $g (local.get $mj))
    (local.set $a (local.get $mi))
    (local.set $n (i32.add (local.get $n) (i32.const 96)))
    (local.set $co (i32.add (local.get $co) (i32.const 80)))
    (local.set $to (i32.add (local.get $to) (i32.const 96)))
    (local.set $side (i32.add (local.get $side) (i32.const 1)))
    (br_if $sides (i32.lt_u (local.get $side) (i32.const 2))))
  ;; the numbers, a0 of what i gives and a1 of what j gives. Given stands in the giver's lane, taken in the other
  (local.set $a0 (v128.load offset=736 (local.get $scr)))
  (local.set $a1 (v128.load offset=832 (local.get $scr)))
  (v128.store offset=0 (local.get $scr)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a0) (local.get $a1)))
  (v128.store offset=16 (local.get $scr)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a0) (local.get $a1)))
  (v128.store offset=48 (local.get $scr)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a1) (local.get $a0)))
  (v128.store offset=64 (local.get $scr)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a1) (local.get $a0)))
  (local.set $a0 (v128.load offset=752 (local.get $scr)))
  (local.set $a1 (v128.load offset=848 (local.get $scr)))
  (v128.store offset=128 (local.get $scr)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a0) (local.get $a1)))
  (v128.store offset=144 (local.get $scr)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a0) (local.get $a1)))
  (local.set $a0 (v128.load offset=768 (local.get $scr)))
  (local.set $a1 (v128.load offset=864 (local.get $scr)))
  (v128.store offset=32 (local.get $scr)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a0) (local.get $a1)))
  (v128.store offset=80 (local.get $scr)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a1) (local.get $a0)))
  (v128.store offset=224 (local.get $scr)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a0) (local.get $a1)))
  (local.set $a0 (v128.load offset=784 (local.get $scr)))
  (local.set $a1 (v128.load offset=880 (local.get $scr)))
  (v128.store offset=160 (local.get $scr)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a0) (local.get $a1)))
  (v128.store offset=272 (local.get $scr)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a0) (local.get $a1)))
  (local.set $a0 (v128.load offset=800 (local.get $scr)))
  (local.set $a1 (v128.load offset=896 (local.get $scr)))
  (v128.store offset=176 (local.get $scr)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a1) (local.get $a0)))
  (v128.store offset=208 (local.get $scr)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a1) (local.get $a0)))
  (v128.store offset=256 (local.get $scr)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23
      (v128.load offset=912 (local.get $scr)) (v128.load offset=816 (local.get $scr)))))

;; $z_joined(v, y): C V, two lots of 18 side by side (THIRD.md B5; referee `joined`): each kind's rows, a row's
;; products in rising order, the first one a copy.
;;   v: 18 vectors. y: where the 18 products land; it is not v. No result. Reads ZTAB5's matrix.
(func $z_joined (param $v i32) (param $y i32)
  (local $c i32) (local $end i32)
  (local $v0 v128) (local $v1 v128) (local $v2 v128) (local $v3 v128) (local $v4 v128) (local $v5 v128)
  (local $v6 v128) (local $v7 v128)
  (local.set $c (global.get $ZTAB5))
  ;; the even kind, 8 by 8. One pass: a row, 64 bytes
  (local.set $v0 (v128.load offset=0 (local.get $v)))
  (local.set $v1 (v128.load offset=16 (local.get $v)))
  (local.set $v2 (v128.load offset=32 (local.get $v)))
  (local.set $v3 (v128.load offset=48 (local.get $v)))
  (local.set $v4 (v128.load offset=64 (local.get $v)))
  (local.set $v5 (v128.load offset=80 (local.get $v)))
  (local.set $v6 (v128.load offset=96 (local.get $v)))
  (local.set $v7 (v128.load offset=112 (local.get $v)))
  (local.set $end (i32.add (local.get $c) (i32.const 512)))
  (loop $even
    (v128.store offset=0 (local.get $y)
      (f64x2.add
        (f64x2.add
          (f64x2.add
            (f64x2.add
              (f64x2.add
                (f64x2.add
                  (f64x2.add (f64x2.mul (v128.load64_splat offset=64 (local.get $c)) (local.get $v0))
                    (f64x2.mul (v128.load64_splat offset=72 (local.get $c)) (local.get $v1)))
                  (f64x2.mul (v128.load64_splat offset=80 (local.get $c)) (local.get $v2)))
                (f64x2.mul (v128.load64_splat offset=88 (local.get $c)) (local.get $v3)))
              (f64x2.mul (v128.load64_splat offset=96 (local.get $c)) (local.get $v4)))
            (f64x2.mul (v128.load64_splat offset=104 (local.get $c)) (local.get $v5)))
          (f64x2.mul (v128.load64_splat offset=112 (local.get $c)) (local.get $v6)))
        (f64x2.mul (v128.load64_splat offset=120 (local.get $c)) (local.get $v7))))
    (local.set $y (i32.add (local.get $y) (i32.const 16)))
    (local.set $c (i32.add (local.get $c) (i32.const 64)))
    (br_if $even (i32.lt_u (local.get $c) (local.get $end))))
  ;; odd across the arms, 5 by 5. One pass: a row, 40 bytes
  (local.set $v0 (v128.load offset=128 (local.get $v)))
  (local.set $v1 (v128.load offset=144 (local.get $v)))
  (local.set $v2 (v128.load offset=160 (local.get $v)))
  (local.set $v3 (v128.load offset=176 (local.get $v)))
  (local.set $v4 (v128.load offset=192 (local.get $v)))
  (local.set $end (i32.add (local.get $c) (i32.const 200)))
  (loop $across
    (v128.store offset=0 (local.get $y)
      (f64x2.add
        (f64x2.add
          (f64x2.add
            (f64x2.add (f64x2.mul (v128.load64_splat offset=64 (local.get $c)) (local.get $v0))
              (f64x2.mul (v128.load64_splat offset=72 (local.get $c)) (local.get $v1)))
            (f64x2.mul (v128.load64_splat offset=80 (local.get $c)) (local.get $v2)))
          (f64x2.mul (v128.load64_splat offset=88 (local.get $c)) (local.get $v3)))
        (f64x2.mul (v128.load64_splat offset=96 (local.get $c)) (local.get $v4))))
    (local.set $y (i32.add (local.get $y) (i32.const 16)))
    (local.set $c (i32.add (local.get $c) (i32.const 40)))
    (br_if $across (i32.lt_u (local.get $c) (local.get $end))))
  ;; odd out of the plane, 3 by 3. One pass: a row, 24 bytes
  (local.set $v0 (v128.load offset=208 (local.get $v)))
  (local.set $v1 (v128.load offset=224 (local.get $v)))
  (local.set $v2 (v128.load offset=240 (local.get $v)))
  (local.set $end (i32.add (local.get $c) (i32.const 72)))
  (loop $out
    (v128.store offset=0 (local.get $y)
      (f64x2.add
        (f64x2.add (f64x2.mul (v128.load64_splat offset=64 (local.get $c)) (local.get $v0))
          (f64x2.mul (v128.load64_splat offset=72 (local.get $c)) (local.get $v1)))
        (f64x2.mul (v128.load64_splat offset=80 (local.get $c)) (local.get $v2))))
    (local.set $y (i32.add (local.get $y) (i32.const 16)))
    (local.set $c (i32.add (local.get $c) (i32.const 24)))
    (br_if $out (i32.lt_u (local.get $c) (local.get $end))))
  ;; odd in both, 2 by 2
  (local.set $v0 (v128.load offset=256 (local.get $v)))
  (local.set $v1 (v128.load offset=272 (local.get $v)))
  (v128.store offset=0 (local.get $y)
    (f64x2.add (f64x2.mul (v128.load64_splat offset=64 (local.get $c)) (local.get $v0))
      (f64x2.mul (v128.load64_splat offset=72 (local.get $c)) (local.get $v1))))
  (v128.store offset=16 (local.get $y)
    (f64x2.add (f64x2.mul (v128.load64_splat offset=80 (local.get $c)) (local.get $v0))
      (f64x2.mul (v128.load64_splat offset=88 (local.get $c)) (local.get $v1)))))

;; ---------------------------------------------------------------------------------------------
;; the run (THIRD.md B5, B7)

;; $z_gather(t, k, end) -> i32: THE PAIRS' NUMBERS (referee `Work::gather`, with `roots`, `switch2`, `near`, `field`
;; and `four` in its text): each kept pair's distances and switches, its contacts, its field, and its 18 numbers added
;; to the sums of its two molecules; under a frame an In or an Out pair's go to the differences too.
;;   t: the table's head, of which the rates, the charge and ka are read. k, end: the kept pairs, from the first
;;   record to past the last. There is one at the least.
;; Result: the pairs with a contact. Reads the molecules' places and lines, EXP4. Writes the pairs' records, ZNEAR5
;; from its base, the sums, ZDIF5, and in V the last pair's numbers: 6, 7, 12 and 15, and the rest where it has a
;; contact.
;; Must not break: a pair without a contact adds its four alone; an Out pair adds nothing; past 23,040 near records
;; the run stops, and the test is made before a record is written.
(func $z_gather (param $t i32) (param $k i32) (param $end i32) (result i32)
  (local $mi i32) (local $mj i32) (local $si i32) (local $sj i32) (local $over f64) (local $nears i32) (local $n i32)
  (local $gives i32) (local $flags i32)
  (local $e4 i32) (local $p i32) (local $scr i32) (local $xl i64)
  (local $a f64) (local $b f64) (local $ka f64) (local $r f64) (local $s6 f64) (local $x f64) (local $kd f64)
  (local $q f64) (local $ex f64)
  (local $ax v128) (local $ay v128) (local $az v128) (local $sx v128) (local $sy v128)
  (local $x0 v128) (local $y0 v128) (local $z0 v128) (local $x1 v128) (local $y1 v128) (local $z1 v128)
  (local $x2 v128) (local $y2 v128) (local $z2 v128) (local $rv v128) (local $i0 v128) (local $i1 v128)
  (local $i2 v128)
  (local $f0 v128) (local $f1 v128) (local $f2 v128) (local $tt v128) (local $u v128) (local $w v128) (local $s v128)
  (local $ds v128) (local $v6 v128) (local $v7 v128) (local $v12 v128) (local $v15 v128)
  (local $one v128) (local $least v128) (local $on v128) (local $charge v128) (local $core v128) (local $hsign v128)
  (local.set $a (f64.load offset=8 (local.get $t)))
  (local.set $b (f64.load offset=16 (local.get $t)))
  (local.set $ka (f64.load offset=48 (local.get $t)))
  (local.set $charge (v128.load64_splat offset=24 (local.get $t)))  ;; q, a hydrogen's
  (local.set $core (f64x2.neg (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $charge))))
  (local.set $one (v128.const f64x2 1.0 1.0))
  (local.set $least (v128.const f64x2 0x1.12e0be826d695p-30 0x1.12e0be826d695p-30))
  (local.set $on (v128.const f64x2 12.0 8.0))
  (local.set $hsign (v128.const i64x2 0 0x8000000000000000))
  (local.set $scr (global.get $ZSCR5))
  (local.set $e4 (global.get $EXP4))
  (local.set $n (global.get $ZNEAR5))
  ;; one pass: the pair at k
  (loop $pair
    (local.set $mi (i32.add (global.get $ZMOL5) (i32.mul (i32.load offset=0 (local.get $k)) (i32.const 576))))
    (local.set $mj (i32.add (global.get $ZMOL5) (i32.mul (i32.load offset=4 (local.get $k)) (i32.const 576))))
    (local.set $si (i32.add (global.get $SEAT5) (i32.mul (i32.load offset=0 (local.get $k)) (i32.const 48))))
    (local.set $sj (i32.add (global.get $SEAT5) (i32.mul (i32.load offset=4 (local.get $k)) (i32.const 48))))
    ;; 1. the lines from the other molecule's three charges, the first at its seat, to a molecule's oxygen, a lane a
    ;; molecule, the shift with
    ;; its sign turned in j's, and one over their lengths, no length under 1e-9
    (local.set $ax (v128.load64_lane offset=0 1 (local.get $mj) (v128.load64_zero offset=0 (local.get $mi))))
    (local.set $ay (v128.load64_lane offset=8 1 (local.get $mj) (v128.load64_zero offset=8 (local.get $mi))))
    (local.set $az (v128.load64_lane offset=16 1 (local.get $mj) (v128.load64_zero offset=16 (local.get $mi))))
    (local.set $sx (v128.xor (v128.load64_splat offset=8 (local.get $k)) (local.get $hsign)))
    (local.set $sy (v128.xor (v128.load64_splat offset=16 (local.get $k)) (local.get $hsign)))
    (local.set $x0
      (f64x2.sub
        (f64x2.sub (local.get $ax)
          (v128.load64_lane offset=24 1 (local.get $si) (v128.load64_zero offset=24 (local.get $sj))))
        (local.get $sx)))
    (local.set $y0
      (f64x2.sub
        (f64x2.sub (local.get $ay)
          (v128.load64_lane offset=32 1 (local.get $si) (v128.load64_zero offset=32 (local.get $sj))))
        (local.get $sy)))
    (local.set $z0
      (f64x2.sub (local.get $az)
        (v128.load64_lane offset=40 1 (local.get $si) (v128.load64_zero offset=40 (local.get $sj)))))
    (local.set $x1
      (f64x2.sub
        (f64x2.sub (local.get $ax)
          (v128.load64_lane offset=24 1 (local.get $mi) (v128.load64_zero offset=24 (local.get $mj))))
        (local.get $sx)))
    (local.set $y1
      (f64x2.sub
        (f64x2.sub (local.get $ay)
          (v128.load64_lane offset=32 1 (local.get $mi) (v128.load64_zero offset=32 (local.get $mj))))
        (local.get $sy)))
    (local.set $z1
      (f64x2.sub (local.get $az)
        (v128.load64_lane offset=40 1 (local.get $mi) (v128.load64_zero offset=40 (local.get $mj)))))
    (local.set $x2
      (f64x2.sub
        (f64x2.sub (local.get $ax)
          (v128.load64_lane offset=48 1 (local.get $mi) (v128.load64_zero offset=48 (local.get $mj))))
        (local.get $sx)))
    (local.set $y2
      (f64x2.sub
        (f64x2.sub (local.get $ay)
          (v128.load64_lane offset=56 1 (local.get $mi) (v128.load64_zero offset=56 (local.get $mj))))
        (local.get $sy)))
    (local.set $z2
      (f64x2.sub (local.get $az)
        (v128.load64_lane offset=64 1 (local.get $mi) (v128.load64_zero offset=64 (local.get $mj)))))
    ;; the oxygens' own distance R, i's place less j's, and one over it
    (local.set $x
      (f64.sub (f64.sub (f64.load offset=0 (local.get $mi)) (f64.load offset=0 (local.get $mj)))
        (f64.load offset=8 (local.get $k))))
    (local.set $q
      (f64.sub (f64.sub (f64.load offset=8 (local.get $mi)) (f64.load offset=8 (local.get $mj)))
        (f64.load offset=16 (local.get $k))))
    (local.set $kd (f64.sub (f64.load offset=16 (local.get $mi)) (f64.load offset=16 (local.get $mj))))
    (local.set $rv
      (f64x2.pmax (local.get $least)
        (f64x2.sqrt
          (f64x2.splat
            (f64.add
              (f64.add (f64.mul (local.get $x) (local.get $x)) (f64.mul (local.get $q) (local.get $q)))
              (f64.mul (local.get $kd) (local.get $kd)))))))
    (local.set $over (f64.div (f64.const 1.0) (f64x2.extract_lane 0 (local.get $rv))))
    (local.set $i0
      (f64x2.div (local.get $one)
        (f64x2.pmax (local.get $least)
          (f64x2.sqrt
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $x0) (local.get $x0)) (f64x2.mul (local.get $y0) (local.get $y0)))
              (f64x2.mul (local.get $z0) (local.get $z0)))))))
    (local.set $i1
      (f64x2.div (local.get $one)
        (f64x2.pmax (local.get $least)
          (f64x2.sqrt
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $x1) (local.get $x1)) (f64x2.mul (local.get $y1) (local.get $y1)))
              (f64x2.mul (local.get $z1) (local.get $z1)))))))
    (local.set $i2
      (f64x2.div (local.get $one)
        (f64x2.pmax (local.get $least)
          (f64x2.sqrt
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $x2) (local.get $x2)) (f64x2.mul (local.get $y2) (local.get $y2)))
              (f64x2.mul (local.get $z2) (local.get $z2)))))))
    (v128.store offset=56 (local.get $k) (local.get $i0))
    (v128.store offset=72 (local.get $k) (local.get $i1))
    (v128.store offset=88 (local.get $k) (local.get $i2))
    ;; 2. two switches at the oxygens' distance, lane 0 the field's from 12 to 14 and lane 1 number 6's from 8 to 10
    (local.set $tt
      (f64x2.pmin (local.get $one)
        (f64x2.pmax (v128.const f64x2 0.0 0.0)
          (f64x2.mul (f64x2.sub (local.get $rv) (local.get $on)) (v128.const f64x2 0.5 0.5)))))
    (local.set $u (f64x2.mul (local.get $tt) (local.get $tt)))
    (local.set $w (f64x2.sub (local.get $one) (local.get $tt)))
    (local.set $s
      (f64x2.sub (local.get $one)
        (f64x2.mul (f64x2.mul (local.get $u) (local.get $tt))
          (f64x2.add
            (f64x2.sub (v128.const f64x2 10.0 10.0) (f64x2.mul (v128.const f64x2 15.0 15.0) (local.get $tt)))
            (f64x2.mul (v128.const f64x2 6.0 6.0) (local.get $u))))))
    (local.set $ds
      (f64x2.mul (f64x2.mul (v128.const f64x2 -15.0 -15.0) (local.get $u)) (f64x2.mul (local.get $w) (local.get $w))))
    (v128.store64_lane offset=24 0 (local.get $k) (local.get $s))
    (f64.store offset=32 (local.get $k) (f64.mul (f64x2.extract_lane 0 (local.get $ds)) (local.get $over)))
    ;; 3. under 10 bohr, number 6 and its slope over R, and the contacts of both sides
    (local.set $flags (i32.load offset=108 (local.get $k)))
    (local.set $gives (i32.const 0))
    (local.set $r (f64x2.extract_lane 0 (local.get $rv)))
    (if (f64.lt (local.get $r) (f64.const 10.0))
      (then
        (if (i32.ge_u (local.get $nears) (i32.const 23040)) (then (unreachable)))
        ;; ex = e^-(b (r - 5)) by S4's lines
        (local.set $x (f64.neg (f64.mul (local.get $b) (f64.sub (local.get $r) (f64.const 5.0)))))
        (local.set $kd (f64.nearest (f64.mul (local.get $x) (f64.load offset=0 (local.get $e4)))))
        (local.set $xl (i64.reinterpret_f64 (f64.add (local.get $kd) (f64.const 0x1.800000001ff8p+52))))
        (local.set $q
          (f64.sub (f64.sub (local.get $x) (f64.mul (local.get $kd) (f64.load offset=8 (local.get $e4))))
            (f64.mul (local.get $kd) (f64.load offset=16 (local.get $e4)))))
        (local.set $q
          (f64.add (local.get $q)
            (f64.mul (f64.mul (local.get $q) (local.get $q))
              (f64.add (f64.load offset=24 (local.get $e4))
                (f64.mul (local.get $q)
                  (f64.add (f64.load offset=32 (local.get $e4))
                    (f64.mul (local.get $q)
                      (f64.add (f64.load offset=40 (local.get $e4))
                        (f64.mul (local.get $q) (f64.load offset=48 (local.get $e4)))))))))))
        (local.set $p
          (i32.add (local.get $e4) (i32.shl (i32.and (i32.wrap_i64 (local.get $xl)) (i32.const 127)) (i32.const 4))))
        (local.set $ex
          (f64.mul
            (f64.add (f64.load offset=64 (local.get $p))
              (f64.add (f64.mul (f64.load offset=64 (local.get $p)) (local.get $q))
                (f64.load offset=72 (local.get $p))))
            (f64.reinterpret_i64 (i64.shl (i64.shr_u (local.get $xl) (i64.const 7)) (i64.const 52)))))
        (local.set $s6 (f64x2.extract_lane 1 (local.get $s)))
        (local.set $x (f64.mul (local.get $s6) (local.get $ex)))
        (local.set $v6 (f64x2.splat (local.get $x)))
        (f64.store offset=40 (local.get $k) (local.get $x))
        (f64.store offset=48 (local.get $k)
          (f64.mul
            (f64.mul (f64.sub (f64x2.extract_lane 1 (local.get $ds)) (f64.mul (local.get $b) (local.get $s6)))
              (local.get $ex))
            (local.get $over)))
        (local.set $gives
          (i32.or
            (call $z_given (local.get $mi) (local.get $mj) (f64.load offset=8 (local.get $k))
              (f64.load offset=16 (local.get $k)) (local.get $a) (local.get $n))
            (i32.shl
              (call $z_given (local.get $mj) (local.get $mi) (f64.neg (f64.load offset=8 (local.get $k)))
                (f64.neg (f64.load offset=16 (local.get $k))) (local.get $a) (i32.add (local.get $n) (i32.const 96)))
              (i32.const 1)))))
      (else
        (local.set $v6 (v128.const f64x2 0.0 0.0))
        (v128.store offset=40 (local.get $k) (local.get $v6))))
    ;; 4. the field of the charges, each its charge over the cube of its length along its line, and along the three
    ;; lines of the gatherer
    (local.set $f0
      (f64x2.mul (f64x2.mul (local.get $core) (local.get $i0)) (f64x2.mul (local.get $i0) (local.get $i0))))
    (local.set $f1
      (f64x2.mul (f64x2.mul (local.get $charge) (local.get $i1)) (f64x2.mul (local.get $i1) (local.get $i1))))
    (local.set $f2
      (f64x2.mul (f64x2.mul (local.get $charge) (local.get $i2)) (f64x2.mul (local.get $i2) (local.get $i2))))
    (local.set $x0
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $f0) (local.get $x0)) (f64x2.mul (local.get $f1) (local.get $x1)))
        (f64x2.mul (local.get $f2) (local.get $x2))))
    (local.set $y0
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $f0) (local.get $y0)) (f64x2.mul (local.get $f1) (local.get $y1)))
        (f64x2.mul (local.get $f2) (local.get $y2))))
    (local.set $z0
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $f0) (local.get $z0)) (f64x2.mul (local.get $f1) (local.get $z1)))
        (f64x2.mul (local.get $f2) (local.get $z2))))
    (local.set $s (i8x16.shuffle 0 1 2 3 4 5 6 7 0 1 2 3 4 5 6 7 (local.get $s) (local.get $s)))
    (local.set $v12
      (f64x2.mul (local.get $s)
        (f64x2.add
          (f64x2.add
            (f64x2.mul (local.get $x0)
              (v128.load64_lane offset=72 1 (local.get $mj) (v128.load64_zero offset=72 (local.get $mi))))
            (f64x2.mul (local.get $y0)
              (v128.load64_lane offset=80 1 (local.get $mj) (v128.load64_zero offset=80 (local.get $mi)))))
          (f64x2.mul (local.get $z0)
            (v128.load64_lane offset=88 1 (local.get $mj) (v128.load64_zero offset=88 (local.get $mi)))))))
    (local.set $v15
      (f64x2.mul (local.get $s)
        (f64x2.add
          (f64x2.add
            (f64x2.mul (local.get $x0)
              (v128.load64_lane offset=96 1 (local.get $mj) (v128.load64_zero offset=96 (local.get $mi))))
            (f64x2.mul (local.get $y0)
              (v128.load64_lane offset=104 1 (local.get $mj) (v128.load64_zero offset=104 (local.get $mi)))))
          (f64x2.mul (local.get $z0)
            (v128.load64_lane offset=112 1 (local.get $mj) (v128.load64_zero offset=112 (local.get $mi)))))))
    (local.set $v7
      (f64x2.mul (local.get $s)
        (f64x2.add
          (f64x2.add
            (f64x2.mul (local.get $x0)
              (v128.load64_lane offset=120 1 (local.get $mj) (v128.load64_zero offset=120 (local.get $mi))))
            (f64x2.mul (local.get $y0)
              (v128.load64_lane offset=128 1 (local.get $mj) (v128.load64_zero offset=128 (local.get $mi)))))
          (f64x2.mul (local.get $z0)
            (v128.load64_lane offset=136 1 (local.get $mj) (v128.load64_zero offset=136 (local.get $mi)))))))
    ;; 5. onto the sums: the four of every pair but an Out pair
    (v128.store offset=96 (local.get $scr) (local.get $v6))
    (v128.store offset=112 (local.get $scr) (local.get $v7))
    (v128.store offset=192 (local.get $scr) (local.get $v12))
    (v128.store offset=240 (local.get $scr) (local.get $v15))
    (if (i32.eqz (i32.and (local.get $flags) (i32.const 8)))
      (then
        (v128.store offset=336 (local.get $mi)
          (f64x2.add (v128.load offset=336 (local.get $mi))
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $v6) (local.get $v7))))
        (v128.store offset=336 (local.get $mj)
          (f64x2.add (v128.load offset=336 (local.get $mj))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $v6) (local.get $v7))))
        (f64.store offset=384 (local.get $mi)
          (f64.add (f64.load offset=384 (local.get $mi)) (f64x2.extract_lane 0 (local.get $v12))))
        (f64.store offset=384 (local.get $mj)
          (f64.add (f64.load offset=384 (local.get $mj)) (f64x2.extract_lane 1 (local.get $v12))))
        (f64.store offset=408 (local.get $mi)
          (f64.add (f64.load offset=408 (local.get $mi)) (f64x2.extract_lane 0 (local.get $v15))))
        (f64.store offset=408 (local.get $mj)
          (f64.add (f64.load offset=408 (local.get $mj)) (f64x2.extract_lane 1 (local.get $v15))))))
    ;; 6. a pair with a contact: its near record stands, and the other fourteen
    (if (local.get $gives)
      (then
        (i32.store offset=108 (local.get $k) (i32.or (local.get $flags) (local.get $gives)))
        (i32.store offset=104 (local.get $k) (local.get $nears))
        (call $z_numbers (local.get $ka) (local.get $mi) (local.get $mj) (local.get $n) (local.get $gives))
        (local.set $nears (i32.add (local.get $nears) (i32.const 1)))
        (local.set $n (i32.add (local.get $n) (i32.const 192)))
        (if (i32.eqz (i32.and (local.get $flags) (i32.const 8)))
          (then
            (call $z_add (i32.add (local.get $mi) (i32.const 288)) (i32.add (local.get $mj) (i32.const 288)))))))
    ;; 7. under a frame, an In or an Out pair's part of the differences
    (if (i32.and (local.get $flags) (i32.const 12))
      (then
        (call $z_differ (i32.load offset=0 (local.get $k)) (i32.load offset=4 (local.get $k)) (local.get $flags)
          (local.get $gives))))
    (local.set $k (i32.add (local.get $k) (i32.const 112)))
    (br_if $pair (i32.lt_u (local.get $k) (local.get $end))))
  (local.get $nears))

;; $z_add(to, tj): the fourteen numbers of $z_numbers onto the sums of i, at to, and of j, at tj (referee
;; `add_numbers`): two numbers a vector, 0 to 5, 8 to 11, 13, 14 and 16, 17. No result. Reads V.
(func $z_add (param $to i32) (param $tj i32)
  (local $scr i32) (local $a v128) (local $b v128)
  (local.set $scr (global.get $ZSCR5))
  (local.set $a (v128.load offset=0 (local.get $scr)))
  (local.set $b (v128.load offset=16 (local.get $scr)))
  (v128.store offset=0 (local.get $to)
    (f64x2.add (v128.load offset=0 (local.get $to))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))))
  (v128.store offset=0 (local.get $tj)
    (f64x2.add (v128.load offset=0 (local.get $tj))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b))))
  (local.set $a (v128.load offset=32 (local.get $scr)))
  (local.set $b (v128.load offset=48 (local.get $scr)))
  (v128.store offset=16 (local.get $to)
    (f64x2.add (v128.load offset=16 (local.get $to))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))))
  (v128.store offset=16 (local.get $tj)
    (f64x2.add (v128.load offset=16 (local.get $tj))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b))))
  (local.set $a (v128.load offset=64 (local.get $scr)))
  (local.set $b (v128.load offset=80 (local.get $scr)))
  (v128.store offset=32 (local.get $to)
    (f64x2.add (v128.load offset=32 (local.get $to))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))))
  (v128.store offset=32 (local.get $tj)
    (f64x2.add (v128.load offset=32 (local.get $tj))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b))))
  (local.set $a (v128.load offset=128 (local.get $scr)))
  (local.set $b (v128.load offset=144 (local.get $scr)))
  (v128.store offset=64 (local.get $to)
    (f64x2.add (v128.load offset=64 (local.get $to))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))))
  (v128.store offset=64 (local.get $tj)
    (f64x2.add (v128.load offset=64 (local.get $tj))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b))))
  (local.set $a (v128.load offset=160 (local.get $scr)))
  (local.set $b (v128.load offset=176 (local.get $scr)))
  (v128.store offset=80 (local.get $to)
    (f64x2.add (v128.load offset=80 (local.get $to))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))))
  (v128.store offset=80 (local.get $tj)
    (f64x2.add (v128.load offset=80 (local.get $tj))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b))))
  (local.set $a (v128.load offset=208 (local.get $scr)))
  (local.set $b (v128.load offset=224 (local.get $scr)))
  (v128.store offset=104 (local.get $to)
    (f64x2.add (v128.load offset=104 (local.get $to))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))))
  (v128.store offset=104 (local.get $tj)
    (f64x2.add (v128.load offset=104 (local.get $tj))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b))))
  (local.set $a (v128.load offset=256 (local.get $scr)))
  (local.set $b (v128.load offset=272 (local.get $scr)))
  (v128.store offset=128 (local.get $to)
    (f64x2.add (v128.load offset=128 (local.get $to))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))))
  (v128.store offset=128 (local.get $tj)
    (f64x2.add (v128.load offset=128 (local.get $tj))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b)))))

;; $z_differ(i, j, flags, gives): AN IN OR AN OUT PAIR'S PART OF THE DIFFERENCES (referee `Work::gather`, its last
;; lines): an Out pair's numbers join, an In pair's leave.
;;   i, j: the molecules. flags: the pair's, bit 3 an Out pair. gives: 0 for a pair without a contact, whose fourteen
;;   are zeros: they change no bit of a sum that starts at +0.0. No result. Reads V. Writes ZDIF5.
(func $z_differ (param $i i32) (param $j i32) (param $flags i32) (param $gives i32)
  (local $m i32) (local $di i32) (local $dj i32) (local $v i32) (local $sign f64)
  (local.set $di (i32.add (global.get $ZDIF5) (i32.mul (local.get $i) (i32.const 144))))
  (local.set $dj (i32.add (global.get $ZDIF5) (i32.mul (local.get $j) (i32.const 144))))
  (local.set $v (global.get $ZSCR5))
  (local.set $sign (select (f64.const 1.0) (f64.const -1.0) (i32.and (local.get $flags) (i32.const 8))))
  ;; one pass: number m. 0x90C0 has the bits 6, 7, 12 and 15
  (loop $number
    (if (i32.or (local.get $gives) (i32.and (i32.shr_u (i32.const 0x90C0) (local.get $m)) (i32.const 1)))
      (then
        (f64.store offset=0 (local.get $di)
          (f64.add (f64.load offset=0 (local.get $di))
            (f64.mul (local.get $sign) (f64.load offset=0 (local.get $v)))))
        (f64.store offset=0 (local.get $dj)
          (f64.add (f64.load offset=0 (local.get $dj))
            (f64.mul (local.get $sign) (f64.load offset=8 (local.get $v)))))))
    (local.set $di (i32.add (local.get $di) (i32.const 8)))
    (local.set $dj (i32.add (local.get $dj) (i32.const 8)))
    (local.set $v (i32.add (local.get $v) (i32.const 16)))
    (local.set $m (i32.add (local.get $m) (i32.const 1)))
    (br_if $number (i32.lt_u (local.get $m) (i32.const 18)))))

;; $z_weights(mi, mj) -> v128: a pair's own part and its weights (referee `Work::slopes`, the arm of a pair with a
;; contact): Y = C V, the sum of V Y over the 18 from its first product, and W = C F - Y, i's in lane 0.
;; Result: the sum, a molecule a lane. Reads V, the molecules' C F, ZTAB5. Writes W.
;; Must not break: the sum starts at -0.0, to which adding the first product leaves its bits.
(func $z_weights (param $mi i32) (param $mj i32) (result v128)
  (local $v i32) (local $end i32) (local $o v128) (local $y v128) (local $h v128) (local $a v128) (local $b v128)
  (local.set $v (global.get $ZSCR5))
  (call $z_joined (local.get $v) (i32.add (local.get $v) (i32.const 288)))
  (local.set $end (i32.add (local.get $v) (i32.const 288)))
  (local.set $o (v128.const f64x2 -0.0 -0.0))
  ;; one pass: numbers m and m + 1
  (loop $two
    (local.set $y (v128.load offset=288 (local.get $v)))
    (local.set $h (v128.load offset=304 (local.get $v)))
    (local.set $o
      (f64x2.add (f64x2.add (local.get $o) (f64x2.mul (v128.load offset=0 (local.get $v)) (local.get $y)))
        (f64x2.mul (v128.load offset=16 (local.get $v)) (local.get $h))))
    (local.set $a (v128.load offset=432 (local.get $mi)))
    (local.set $b (v128.load offset=432 (local.get $mj)))
    (v128.store offset=288 (local.get $v)
      (f64x2.sub (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))
        (local.get $y)))
    (v128.store offset=304 (local.get $v)
      (f64x2.sub (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b))
        (local.get $h)))
    (local.set $mi (i32.add (local.get $mi) (i32.const 16)))
    (local.set $mj (i32.add (local.get $mj) (i32.const 16)))
    (local.set $v (i32.add (local.get $v) (i32.const 32)))
    (br_if $two (i32.lt_u (local.get $v) (local.get $end))))
  (local.get $o))

;; $z_contacts(ka, side, mg, ma, n): THE SLOPES OF THE TWO CONTACTS ONE SIDE GIVES (referee `contacts`), onto the
;; pair's nine places and six lines.
;;   ka: one over an arm's length. side: 0 where i gives, 1 where j does. mg, ma: the giver's record and the taker's.
;;   n: the donation's six vectors. No result. Reads CO, W. Adds to SI and SJ.
;; Must not break: the arms' weights, the sum's and the difference's with its sign turned on the second arm.
(func $z_contacts (param $ka f64) (param $side i32) (param $mg i32) (param $ma i32) (param $n i32)
  (local $co i32) (local $wg i32) (local $wt i32) (local $sg i32) (local $st i32)
  (local $u0 v128) (local $u1 v128) (local $u2 v128) (local $ir v128) (local $s v128) (local $c v128) (local $p v128)
  (local $nx v128) (local $ny v128) (local $ey v128) (local $hsign v128) (local $w0 v128) (local $wc v128)
  (local $wp v128) (local $we v128) (local $vy v128) (local $vq v128) (local $qx v128) (local $k0 v128)
  (local $tx v128)
  (local $ty v128) (local $tz v128) (local $te v128) (local $tc v128) (local $l0 v128) (local $l1 v128)
  (local $l2 v128)
  (local $a0 v128) (local $v0 v128) (local $v1 v128) (local $v2 v128) (local $b0 v128) (local $b1 v128)
  (local $b2 v128) (local $x v128) (local $y v128)
  (local.set $co (i32.add (i32.add (global.get $ZSCR5) (i32.const 576)) (i32.mul (local.get $side) (i32.const 80))))
  (local.set $wg (i32.add (i32.add (global.get $ZSCR5) (i32.const 288)) (i32.shl (local.get $side) (i32.const 3))))
  (local.set $wt (i32.sub (i32.add (global.get $ZSCR5) (i32.const 296)) (i32.shl (local.get $side) (i32.const 3))))
  (local.set $sg (i32.add (i32.add (global.get $ZSCR5) (i32.const 736)) (i32.mul (local.get $side) (i32.const 144))))
  (local.set $st (i32.sub (i32.add (global.get $ZSCR5) (i32.const 880)) (i32.mul (local.get $side) (i32.const 144))))
  (local.set $hsign (v128.const i64x2 0 0x8000000000000000))
  (local.set $u0 (v128.load offset=0 (local.get $n)))
  (local.set $u1 (v128.load offset=16 (local.get $n)))
  (local.set $u2 (v128.load offset=32 (local.get $n)))
  (local.set $ir (v128.load offset=48 (local.get $n)))
  (local.set $s (v128.load offset=64 (local.get $n)))
  (local.set $c (v128.load offset=0 (local.get $co)))
  (local.set $p (v128.load offset=16 (local.get $co)))
  (local.set $nx (v128.load offset=32 (local.get $co)))
  (local.set $ny (v128.load offset=48 (local.get $co)))
  (local.set $ey (v128.load offset=64 (local.get $co)))
  ;; 1. the weights of s, s c, s p and s ey an arm: the giver's own, and what the taker takes
  (local.set $w0
    (f64x2.add
      (f64x2.add (v128.load64_splat offset=0 (local.get $wg))
        (v128.xor (v128.load64_splat offset=128 (local.get $wg)) (local.get $hsign)))
      (v128.load64_splat offset=48 (local.get $wt))))
  (local.set $wc
    (f64x2.add
      (f64x2.add (v128.load64_splat offset=16 (local.get $wg))
        (v128.xor (v128.load64_splat offset=144 (local.get $wg)) (local.get $hsign)))
      (v128.load64_splat offset=64 (local.get $wt))))
  (local.set $wp
    (f64x2.add
      (f64x2.add (v128.load64_splat offset=32 (local.get $wg))
        (v128.xor (v128.load64_splat offset=160 (local.get $wg)) (local.get $hsign)))
      (v128.load64_splat offset=80 (local.get $wt))))
  (local.set $we
    (f64x2.add (v128.load64_splat offset=224 (local.get $wg))
      (v128.xor (v128.load64_splat offset=272 (local.get $wg)) (local.get $hsign))))
  (local.set $vy (v128.load64_splat offset=208 (local.get $wt)))
  (local.set $vq (v128.load64_splat offset=256 (local.get $wt)))
  (local.set $qx
    (f64x2.add (v128.load64_splat offset=176 (local.get $wt)) (f64x2.mul (local.get $vq) (local.get $ny))))
  ;; k0, the slope on s; tx, ty, tz and te on the unit line's parts along the taker's lines and the giver's y; tc on
  ;; the arm
  (local.set $k0
    (f64x2.add
      (f64x2.add (f64x2.add (local.get $w0) (f64x2.mul (local.get $wc) (local.get $c)))
        (f64x2.mul (local.get $wp) (local.get $p)))
      (f64x2.add (f64x2.add (f64x2.mul (local.get $we) (local.get $ey)) (f64x2.mul (local.get $qx) (local.get $nx)))
        (f64x2.mul (local.get $vy) (local.get $ny)))))
  (local.set $tx (f64x2.mul (local.get $s) (local.get $qx)))
  (local.set $ty
    (f64x2.mul (local.get $s) (f64x2.add (local.get $vy) (f64x2.mul (local.get $vq) (local.get $nx)))))
  (local.set $tz (f64x2.mul (local.get $s) (local.get $wp)))
  (local.set $te (f64x2.neg (f64x2.mul (local.get $s) (local.get $we))))
  (local.set $tc
    (f64x2.neg (f64x2.mul (f64x2.mul (local.get $s) (local.get $wc)) (f64x2.splat (local.get $ka)))))
  ;; 2. l, the slope on the unit line: ((tc arm) + (te Yg)) + (((tx X) + (ty Y)) + (tz Z)) on each axis
  (local.set $l0
    (f64x2.add
      (f64x2.add
        (f64x2.mul (local.get $tc)
          (f64x2.sub (v128.load64_lane offset=48 1 (local.get $mg) (v128.load64_zero offset=24 (local.get $mg)))
            (v128.load64_splat offset=0 (local.get $mg))))
        (f64x2.mul (local.get $te) (v128.load64_splat offset=96 (local.get $mg))))
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $tx) (v128.load64_splat offset=72 (local.get $ma)))
          (f64x2.mul (local.get $ty) (v128.load64_splat offset=96 (local.get $ma))))
        (f64x2.mul (local.get $tz) (v128.load64_splat offset=120 (local.get $ma))))))
  (local.set $l1
    (f64x2.add
      (f64x2.add
        (f64x2.mul (local.get $tc)
          (f64x2.sub (v128.load64_lane offset=56 1 (local.get $mg) (v128.load64_zero offset=32 (local.get $mg)))
            (v128.load64_splat offset=8 (local.get $mg))))
        (f64x2.mul (local.get $te) (v128.load64_splat offset=104 (local.get $mg))))
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $tx) (v128.load64_splat offset=80 (local.get $ma)))
          (f64x2.mul (local.get $ty) (v128.load64_splat offset=104 (local.get $ma))))
        (f64x2.mul (local.get $tz) (v128.load64_splat offset=128 (local.get $ma))))))
  (local.set $l2
    (f64x2.add
      (f64x2.add
        (f64x2.mul (local.get $tc)
          (f64x2.sub (v128.load64_lane offset=64 1 (local.get $mg) (v128.load64_zero offset=40 (local.get $mg)))
            (v128.load64_splat offset=16 (local.get $mg))))
        (f64x2.mul (local.get $te) (v128.load64_splat offset=112 (local.get $mg))))
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $tx) (v128.load64_splat offset=88 (local.get $ma)))
          (f64x2.mul (local.get $ty) (v128.load64_splat offset=112 (local.get $ma))))
        (f64x2.mul (local.get $tz) (v128.load64_splat offset=136 (local.get $ma))))))
  ;; a0, along the line: the slope of s times k0, less l's own part along it over the length
  (local.set $a0
    (f64x2.sub (f64x2.mul (v128.load offset=80 (local.get $n)) (local.get $k0))
      (f64x2.mul
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $l0) (local.get $u0)) (f64x2.mul (local.get $l1) (local.get $u1)))
          (f64x2.mul (local.get $l2) (local.get $u2)))
        (local.get $ir))))
  ;; 3. on the hydrogens v + b, v through the contact's line and b through the arm; -v on the taker's oxygen and -b on
  ;; the giver's
  (local.set $v0
    (f64x2.add (f64x2.mul (local.get $a0) (local.get $u0)) (f64x2.mul (local.get $l0) (local.get $ir))))
  (local.set $v1
    (f64x2.add (f64x2.mul (local.get $a0) (local.get $u1)) (f64x2.mul (local.get $l1) (local.get $ir))))
  (local.set $v2
    (f64x2.add (f64x2.mul (local.get $a0) (local.get $u2)) (f64x2.mul (local.get $l2) (local.get $ir))))
  (local.set $b0 (f64x2.mul (local.get $tc) (local.get $u0)))
  (local.set $b1 (f64x2.mul (local.get $tc) (local.get $u1)))
  (local.set $b2 (f64x2.mul (local.get $tc) (local.get $u2)))
  (local.set $x (f64x2.add (local.get $v0) (local.get $b0)))
  (local.set $y (f64x2.add (local.get $v1) (local.get $b1)))
  (v128.store offset=24 (local.get $sg)
    (f64x2.add (v128.load offset=24 (local.get $sg))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y))))
  (v128.store offset=48 (local.get $sg)
    (f64x2.add (v128.load offset=48 (local.get $sg))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y))))
  (local.set $x (f64x2.add (local.get $v2) (local.get $b2)))
  (f64.store offset=40 (local.get $sg)
    (f64.add (f64.load offset=40 (local.get $sg)) (f64x2.extract_lane 0 (local.get $x))))
  (f64.store offset=64 (local.get $sg)
    (f64.add (f64.load offset=64 (local.get $sg)) (f64x2.extract_lane 1 (local.get $x))))
  (v128.store offset=0 (local.get $st)
    (f64x2.sub (v128.load offset=0 (local.get $st))
      (f64x2.add (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $v0) (local.get $v1))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $v0) (local.get $v1)))))
  (f64.store offset=16 (local.get $st)
    (f64.sub (f64.load offset=16 (local.get $st))
      (f64.add (f64x2.extract_lane 0 (local.get $v2)) (f64x2.extract_lane 1 (local.get $v2)))))
  (v128.store offset=0 (local.get $sg)
    (f64x2.sub (v128.load offset=0 (local.get $sg))
      (f64x2.add (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $b0) (local.get $b1))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $b0) (local.get $b1)))))
  (f64.store offset=16 (local.get $sg)
    (f64.sub (f64.load offset=16 (local.get $sg))
      (f64.add (f64x2.extract_lane 0 (local.get $b2)) (f64x2.extract_lane 1 (local.get $b2)))))
  ;; 4. on the taker's X, Y and Z and on the giver's Y: the two arms' sum of the weight times the unit line
  (local.set $x (f64x2.mul (local.get $tx) (local.get $u0)))
  (local.set $y (f64x2.mul (local.get $tx) (local.get $u1)))
  (v128.store offset=72 (local.get $st)
    (f64x2.add (v128.load offset=72 (local.get $st))
      (f64x2.add (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y)))))
  (local.set $x (f64x2.mul (local.get $tx) (local.get $u2)))
  (f64.store offset=88 (local.get $st)
    (f64.add (f64.load offset=88 (local.get $st))
      (f64.add (f64x2.extract_lane 0 (local.get $x)) (f64x2.extract_lane 1 (local.get $x)))))
  (local.set $x (f64x2.mul (local.get $ty) (local.get $u0)))
  (local.set $y (f64x2.mul (local.get $ty) (local.get $u1)))
  (v128.store offset=96 (local.get $st)
    (f64x2.add (v128.load offset=96 (local.get $st))
      (f64x2.add (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y)))))
  (local.set $x (f64x2.mul (local.get $ty) (local.get $u2)))
  (f64.store offset=112 (local.get $st)
    (f64.add (f64.load offset=112 (local.get $st))
      (f64.add (f64x2.extract_lane 0 (local.get $x)) (f64x2.extract_lane 1 (local.get $x)))))
  (local.set $x (f64x2.mul (local.get $tz) (local.get $u0)))
  (local.set $y (f64x2.mul (local.get $tz) (local.get $u1)))
  (v128.store offset=120 (local.get $st)
    (f64x2.add (v128.load offset=120 (local.get $st))
      (f64x2.add (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y)))))
  (local.set $x (f64x2.mul (local.get $tz) (local.get $u2)))
  (f64.store offset=136 (local.get $st)
    (f64.add (f64.load offset=136 (local.get $st))
      (f64.add (f64x2.extract_lane 0 (local.get $x)) (f64x2.extract_lane 1 (local.get $x)))))
  (local.set $x (f64x2.mul (local.get $te) (local.get $u0)))
  (local.set $y (f64x2.mul (local.get $te) (local.get $u1)))
  (v128.store offset=96 (local.get $sg)
    (f64x2.add (v128.load offset=96 (local.get $sg))
      (f64x2.add (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x) (local.get $y))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x) (local.get $y)))))
  (local.set $x (f64x2.mul (local.get $te) (local.get $u2)))
  (f64.store offset=112 (local.get $sg)
    (f64.add (f64.load offset=112 (local.get $sg))
      (f64.add (f64x2.extract_lane 0 (local.get $x)) (f64x2.extract_lane 1 (local.get $x))))))

;; $z_pour(to, tj, size) -> v128: SI and SJ onto the slopes of i, at to, and of j, at tj, and the sizes of the nine
;; places' parts onto size, a molecule a lane (referee `Work::slopes`, its last lines).
;; Result: the sizes. Reads SI, SJ, a word at a time, and writes two a store, as $z_slopes does.
(func $z_pour (param $to i32) (param $tj i32) (param $size v128) (result v128)
  (local $p i32) (local $end i32)
  (local.set $p (global.get $ZSCR5))
  (local.set $end (i32.add (local.get $p) (i32.const 72)))
  ;; one pass: a place's word
  (loop $word
    (local.set $size
      (f64x2.add (local.get $size)
        (f64x2.abs (v128.load64_lane offset=880 1 (local.get $p) (v128.load64_zero offset=736 (local.get $p))))))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (br_if $word (i32.lt_u (local.get $p) (local.get $end))))
  (local.set $p (global.get $ZSCR5))
  (local.set $end (i32.add (local.get $p) (i32.const 144)))
  ;; one pass: two of the 18 words of each molecule
  (loop $two
    (v128.store offset=0 (local.get $to)
      (f64x2.add (v128.load offset=0 (local.get $to))
        (v128.load64_lane offset=744 1 (local.get $p) (v128.load64_zero offset=736 (local.get $p)))))
    (v128.store offset=0 (local.get $tj)
      (f64x2.add (v128.load offset=0 (local.get $tj))
        (v128.load64_lane offset=888 1 (local.get $p) (v128.load64_zero offset=880 (local.get $p)))))
    (local.set $p (i32.add (local.get $p) (i32.const 16)))
    (local.set $to (i32.add (local.get $to) (i32.const 16)))
    (local.set $tj (i32.add (local.get $tj) (i32.const 16)))
    (br_if $two (i32.lt_u (local.get $p) (local.get $end))))
  (local.get $size))

;; $z_slopes(t, k, end, seat): THE PAIRS AGAIN (THIRD.md B5, step 4; referee `Work::slopes`): each pair's own part
;; leaves the energy, and its slopes against the weights C (F - phi) go to its two molecules' places and lines. Under
;; a frame an Out pair's own part joins what moves and an In pair's leaves it.
;;   t: the table's head. k, end: the kept pairs, from the first record to past the last. There is one at the least.
;;   seat: a hydrogen's weight in its molecule's seat.
;; No result. Reads the molecules' places, lines and C F, the pairs' records and near records, the table. Writes the
;; molecules' slopes and the run's three words of ZW5; the size there is the pairs' alone.
;; Must not break: a pair without a contact reads six of the 102 words and calls nothing; an Out pair
;; takes no slope.
(func $z_slopes (param $t i32) (param $k i32) (param $end i32) (param $seat f64)
  (local $mi i32) (local $mj i32) (local $si i32) (local $sj i32) (local $wv v128) (local $ov v128) (local $n i32)
  (local $flags i32) (local $scr i32)
  (local $e f64) (local $moved f64) (local $half f64) (local $along f64) (local $ka f64)
  (local $ax v128) (local $ay v128) (local $az v128) (local $sx v128) (local $sy v128)
  (local $x0 v128) (local $y0 v128) (local $z0 v128) (local $x1 v128) (local $y1 v128) (local $z1 v128)
  (local $x2 v128) (local $y2 v128) (local $z2 v128) (local $i0 v128) (local $i1 v128) (local $i2 v128)
  (local $f0 v128) (local $f1 v128) (local $f2 v128) (local $ex v128) (local $ey v128) (local $ez v128)
  (local $lx0 v128) (local $lx1 v128) (local $lx2 v128) (local $ly0 v128) (local $ly1 v128) (local $ly2 v128)
  (local $lz0 v128) (local $lz1 v128) (local $lz2 v128) (local $sw v128) (local $v6 v128) (local $v7 v128)
  (local $v12 v128) (local $v15 v128) (local $w6 v128) (local $w7 v128) (local $w12 v128) (local $w15 v128)
  (local $y6 v128) (local $y7 v128) (local $yx v128) (local $yy v128) (local $own v128) (local $a v128)
  (local $b v128) (local $g0 v128) (local $g1 v128) (local $g2 v128) (local $gd v128) (local $size v128)
  (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128) (local $s4 v128) (local $s5 v128)
  (local $s6 v128) (local $s7 v128) (local $s8 v128)
  (local $c66 v128) (local $c67 v128) (local $c76 v128) (local $c77 v128) (local $cxx v128) (local $cyy v128)
  (local $charge v128) (local $core v128) (local $hsign v128) (local $sign v128) (local $three v128)
  (local.set $ka (f64.load offset=48 (local.get $t)))
  (local.set $charge (v128.load64_splat offset=24 (local.get $t)))
  (local.set $core (f64x2.neg (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $charge))))
  (local.set $c66 (v128.load64_splat offset=496 (local.get $t)))  ;; the matrix's words 54, 55, 62, 63
  (local.set $c67 (v128.load64_splat offset=504 (local.get $t)))
  (local.set $c76 (v128.load64_splat offset=560 (local.get $t)))
  (local.set $c77 (v128.load64_splat offset=568 (local.get $t)))
  (local.set $cxx (v128.load64_splat offset=768 (local.get $t)))  ;; word 88, number 12 with itself
  (local.set $cyy (v128.load64_splat offset=840 (local.get $t)))  ;; word 97, number 15 with itself
  (local.set $hsign (v128.const i64x2 0 0x8000000000000000))
  (local.set $sign (v128.const i64x2 0x8000000000000000 0x8000000000000000))
  (local.set $three (v128.const f64x2 3.0 3.0))
  (local.set $wv (f64x2.splat (local.get $seat)))
  (local.set $ov (f64x2.splat (f64.sub (f64.const 1.0) (f64.mul (f64.const 2.0) (local.get $seat)))))
  (local.set $scr (global.get $ZSCR5))
  (local.set $e (f64.load offset=32 (global.get $ZW5)))
  (local.set $moved (f64.load offset=48 (global.get $ZW5)))
  ;; one pass: the pair at k
  (loop $pair
    (block $done
      (local.set $mi (i32.add (global.get $ZMOL5) (i32.mul (i32.load offset=0 (local.get $k)) (i32.const 576))))
      (local.set $mj (i32.add (global.get $ZMOL5) (i32.mul (i32.load offset=4 (local.get $k)) (i32.const 576))))
      (local.set $si (i32.add (global.get $SEAT5) (i32.mul (i32.load offset=0 (local.get $k)) (i32.const 48))))
      (local.set $sj (i32.add (global.get $SEAT5) (i32.mul (i32.load offset=4 (local.get $k)) (i32.const 48))))
      (local.set $flags (i32.load offset=108 (local.get $k)))
      ;; 1. the lines to the charges, their pulls, and the field, as $z_gather has them
      (local.set $ax (v128.load64_lane offset=0 1 (local.get $mj) (v128.load64_zero offset=0 (local.get $mi))))
      (local.set $ay (v128.load64_lane offset=8 1 (local.get $mj) (v128.load64_zero offset=8 (local.get $mi))))
      (local.set $az (v128.load64_lane offset=16 1 (local.get $mj) (v128.load64_zero offset=16 (local.get $mi))))
      (local.set $sx (v128.xor (v128.load64_splat offset=8 (local.get $k)) (local.get $hsign)))
      (local.set $sy (v128.xor (v128.load64_splat offset=16 (local.get $k)) (local.get $hsign)))
      (local.set $x0
        (f64x2.sub
          (f64x2.sub (local.get $ax)
            (v128.load64_lane offset=24 1 (local.get $si) (v128.load64_zero offset=24 (local.get $sj))))
          (local.get $sx)))
      (local.set $y0
        (f64x2.sub
          (f64x2.sub (local.get $ay)
            (v128.load64_lane offset=32 1 (local.get $si) (v128.load64_zero offset=32 (local.get $sj))))
          (local.get $sy)))
      (local.set $z0
        (f64x2.sub (local.get $az)
          (v128.load64_lane offset=40 1 (local.get $si) (v128.load64_zero offset=40 (local.get $sj)))))
      (local.set $x1
        (f64x2.sub
          (f64x2.sub (local.get $ax)
            (v128.load64_lane offset=24 1 (local.get $mi) (v128.load64_zero offset=24 (local.get $mj))))
          (local.get $sx)))
      (local.set $y1
        (f64x2.sub
          (f64x2.sub (local.get $ay)
            (v128.load64_lane offset=32 1 (local.get $mi) (v128.load64_zero offset=32 (local.get $mj))))
          (local.get $sy)))
      (local.set $z1
        (f64x2.sub (local.get $az)
          (v128.load64_lane offset=40 1 (local.get $mi) (v128.load64_zero offset=40 (local.get $mj)))))
      (local.set $x2
        (f64x2.sub
          (f64x2.sub (local.get $ax)
            (v128.load64_lane offset=48 1 (local.get $mi) (v128.load64_zero offset=48 (local.get $mj))))
          (local.get $sx)))
      (local.set $y2
        (f64x2.sub
          (f64x2.sub (local.get $ay)
            (v128.load64_lane offset=56 1 (local.get $mi) (v128.load64_zero offset=56 (local.get $mj))))
          (local.get $sy)))
      (local.set $z2
        (f64x2.sub (local.get $az)
          (v128.load64_lane offset=64 1 (local.get $mi) (v128.load64_zero offset=64 (local.get $mj)))))
      (local.set $i0 (v128.load offset=56 (local.get $k)))
      (local.set $i1 (v128.load offset=72 (local.get $k)))
      (local.set $i2 (v128.load offset=88 (local.get $k)))
      (local.set $f0 (f64x2.mul (local.get $core) (local.get $i0)))
      (local.set $f1 (f64x2.mul (local.get $charge) (local.get $i1)))
      (local.set $f2 (f64x2.mul (local.get $charge) (local.get $i2)))
      ;; from here i0, i1 and i2 are the squares
      (local.set $i0 (f64x2.mul (local.get $i0) (local.get $i0)))
      (local.set $i1 (f64x2.mul (local.get $i1) (local.get $i1)))
      (local.set $i2 (f64x2.mul (local.get $i2) (local.get $i2)))
      (local.set $f0 (f64x2.mul (local.get $f0) (local.get $i0)))
      (local.set $f1 (f64x2.mul (local.get $f1) (local.get $i1)))
      (local.set $f2 (f64x2.mul (local.get $f2) (local.get $i2)))
      (local.set $ex
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $f0) (local.get $x0)) (f64x2.mul (local.get $f1) (local.get $x1)))
          (f64x2.mul (local.get $f2) (local.get $x2))))
      (local.set $ey
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $f0) (local.get $y0)) (f64x2.mul (local.get $f1) (local.get $y1)))
          (f64x2.mul (local.get $f2) (local.get $y2))))
      (local.set $ez
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $f0) (local.get $z0)) (f64x2.mul (local.get $f1) (local.get $z1)))
          (f64x2.mul (local.get $f2) (local.get $z2))))
      ;; 2. the lines of the gatherers, and numbers 6, 7, 12 and 15
      (local.set $lx0 (v128.load64_lane offset=72 1 (local.get $mj) (v128.load64_zero offset=72 (local.get $mi))))
      (local.set $lx1 (v128.load64_lane offset=80 1 (local.get $mj) (v128.load64_zero offset=80 (local.get $mi))))
      (local.set $lx2 (v128.load64_lane offset=88 1 (local.get $mj) (v128.load64_zero offset=88 (local.get $mi))))
      (local.set $ly0 (v128.load64_lane offset=96 1 (local.get $mj) (v128.load64_zero offset=96 (local.get $mi))))
      (local.set $ly1 (v128.load64_lane offset=104 1 (local.get $mj) (v128.load64_zero offset=104 (local.get $mi))))
      (local.set $ly2 (v128.load64_lane offset=112 1 (local.get $mj) (v128.load64_zero offset=112 (local.get $mi))))
      (local.set $lz0 (v128.load64_lane offset=120 1 (local.get $mj) (v128.load64_zero offset=120 (local.get $mi))))
      (local.set $lz1 (v128.load64_lane offset=128 1 (local.get $mj) (v128.load64_zero offset=128 (local.get $mi))))
      (local.set $lz2 (v128.load64_lane offset=136 1 (local.get $mj) (v128.load64_zero offset=136 (local.get $mi))))
      (local.set $sw (v128.load64_splat offset=24 (local.get $k)))
      (local.set $v6 (v128.load64_splat offset=40 (local.get $k)))
      (local.set $v7
        (f64x2.mul (local.get $sw)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $ex) (local.get $lz0)) (f64x2.mul (local.get $ey) (local.get $lz1)))
            (f64x2.mul (local.get $ez) (local.get $lz2)))))
      (local.set $v12
        (f64x2.mul (local.get $sw)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $ex) (local.get $lx0)) (f64x2.mul (local.get $ey) (local.get $lx1)))
            (f64x2.mul (local.get $ez) (local.get $lx2)))))
      (local.set $v15
        (f64x2.mul (local.get $sw)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $ex) (local.get $ly0)) (f64x2.mul (local.get $ey) (local.get $ly1)))
            (f64x2.mul (local.get $ez) (local.get $ly2)))))
      ;; 3. the own part and the weights C F - C phi: of four numbers, or of the 18
      (if (i32.lt_s (i32.load offset=104 (local.get $k)) (i32.const 0))
        (then
          (local.set $y6
            (f64x2.add (f64x2.mul (local.get $c66) (local.get $v6)) (f64x2.mul (local.get $c67) (local.get $v7))))
          (local.set $y7
            (f64x2.add (f64x2.mul (local.get $c76) (local.get $v6)) (f64x2.mul (local.get $c77) (local.get $v7))))
          (local.set $yx (f64x2.mul (local.get $cxx) (local.get $v12)))
          (local.set $yy (f64x2.mul (local.get $cyy) (local.get $v15)))
          (local.set $own
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $v6) (local.get $y6)) (f64x2.mul (local.get $v7) (local.get $y7)))
              (f64x2.add (f64x2.mul (local.get $v12) (local.get $yx)) (f64x2.mul (local.get $v15) (local.get $yy)))))
          (local.set $a (v128.load offset=480 (local.get $mi)))  ;; C F, words 6 and 7
          (local.set $b (v128.load offset=480 (local.get $mj)))
          (local.set $w6
            (f64x2.sub (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $a) (local.get $b))
              (local.get $y6)))
          (local.set $w7
            (f64x2.sub (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $a) (local.get $b))
              (local.get $y7)))
          (local.set $w12
            (f64x2.sub (v128.load64_lane offset=528 1 (local.get $mj) (v128.load64_zero offset=528 (local.get $mi)))
              (local.get $yx)))
          (local.set $w15
            (f64x2.sub (v128.load64_lane offset=552 1 (local.get $mj) (v128.load64_zero offset=552 (local.get $mi)))
              (local.get $yy))))
        (else
          (local.set $n
            (i32.add (global.get $ZNEAR5) (i32.mul (i32.load offset=104 (local.get $k)) (i32.const 192))))
          (v128.store offset=96 (local.get $scr) (local.get $v6))
          (v128.store offset=112 (local.get $scr) (local.get $v7))
          (v128.store offset=192 (local.get $scr) (local.get $v12))
          (v128.store offset=240 (local.get $scr) (local.get $v15))
          (call $z_numbers (local.get $ka) (local.get $mi) (local.get $mj) (local.get $n) (local.get $flags))
          (local.set $own (call $z_weights (local.get $mi) (local.get $mj)))
          (local.set $w6 (v128.load offset=384 (local.get $scr)))
          (local.set $w7 (v128.load offset=400 (local.get $scr)))
          (local.set $w12 (v128.load offset=480 (local.get $scr)))
          (local.set $w15 (v128.load offset=528 (local.get $scr)))))
      (local.set $half
        (f64.mul (f64.const 0.5)
          (f64.add (f64x2.extract_lane 0 (local.get $own)) (f64x2.extract_lane 1 (local.get $own)))))
      (if (i32.and (local.get $flags) (i32.const 12))
        (then
          (if (i32.and (local.get $flags) (i32.const 8))
            (then
              (local.set $moved (f64.add (local.get $moved) (local.get $half)))
              (br $done)))
          (local.set $moved (f64.sub (local.get $moved) (local.get $half)))))
      (local.set $e (f64.sub (local.get $e) (local.get $half)))
      ;; 4. the field's weights as one line, g; the slope on each charge, a; their sum on the gatherer's oxygen, s0 to
      ;; s2. A charge of j's is in lane 0, so its slope goes to the other lane with its sign turned
      (local.set $g0
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $w12) (local.get $lx0)) (f64x2.mul (local.get $w15) (local.get $ly0)))
          (f64x2.mul (local.get $w7) (local.get $lz0))))
      (local.set $g1
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $w12) (local.get $lx1)) (f64x2.mul (local.get $w15) (local.get $ly1)))
          (f64x2.mul (local.get $w7) (local.get $lz1))))
      (local.set $g2
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $w12) (local.get $lx2)) (f64x2.mul (local.get $w15) (local.get $ly2)))
          (f64x2.mul (local.get $w7) (local.get $lz2))))
      (local.set $gd
        (f64x2.mul (local.get $three)
          (f64x2.mul
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $g0) (local.get $x0)) (f64x2.mul (local.get $g1) (local.get $y0)))
              (f64x2.mul (local.get $g2) (local.get $z0)))
            (local.get $i0))))
      (local.set $f0 (f64x2.mul (local.get $sw) (local.get $f0)))
      (local.set $s0
        (f64x2.mul (local.get $f0) (f64x2.sub (local.get $g0) (f64x2.mul (local.get $gd) (local.get $x0)))))
      (local.set $s1
        (f64x2.mul (local.get $f0) (f64x2.sub (local.get $g1) (f64x2.mul (local.get $gd) (local.get $y0)))))
      (local.set $s2
        (f64x2.mul (local.get $f0) (f64x2.sub (local.get $g2) (f64x2.mul (local.get $gd) (local.get $z0)))))
      (local.set $gd
        (f64x2.mul (local.get $three)
          (f64x2.mul
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $g0) (local.get $x1)) (f64x2.mul (local.get $g1) (local.get $y1)))
              (f64x2.mul (local.get $g2) (local.get $z1)))
            (local.get $i1))))
      (local.set $f1 (f64x2.mul (local.get $sw) (local.get $f1)))
      (local.set $s3
        (f64x2.mul (local.get $f1) (f64x2.sub (local.get $g0) (f64x2.mul (local.get $gd) (local.get $x1)))))
      (local.set $s4
        (f64x2.mul (local.get $f1) (f64x2.sub (local.get $g1) (f64x2.mul (local.get $gd) (local.get $y1)))))
      (local.set $s5
        (f64x2.mul (local.get $f1) (f64x2.sub (local.get $g2) (f64x2.mul (local.get $gd) (local.get $z1)))))
      (local.set $gd
        (f64x2.mul (local.get $three)
          (f64x2.mul
            (f64x2.add
              (f64x2.add (f64x2.mul (local.get $g0) (local.get $x2)) (f64x2.mul (local.get $g1) (local.get $y2)))
              (f64x2.mul (local.get $g2) (local.get $z2)))
            (local.get $i2))))
      (local.set $f2 (f64x2.mul (local.get $sw) (local.get $f2)))
      (local.set $s6
        (f64x2.mul (local.get $f2) (f64x2.sub (local.get $g0) (f64x2.mul (local.get $gd) (local.get $x2)))))
      (local.set $s7
        (f64x2.mul (local.get $f2) (f64x2.sub (local.get $g1) (f64x2.mul (local.get $gd) (local.get $y2)))))
      (local.set $s8
        (f64x2.mul (local.get $f2) (f64x2.sub (local.get $g2) (f64x2.mul (local.get $gd) (local.get $z2)))))
      ;; along R: the field's switch and number 6, on the oxygens' line
      (local.set $a
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $g0) (local.get $ex)) (f64x2.mul (local.get $g1) (local.get $ey)))
          (f64x2.mul (local.get $g2) (local.get $ez))))
      (local.set $along
        (f64.add
          (f64.mul (f64.load offset=32 (local.get $k))
            (f64.add (f64x2.extract_lane 0 (local.get $a)) (f64x2.extract_lane 1 (local.get $a))))
          (f64.mul (f64.load offset=48 (local.get $k))
            (f64.add (f64x2.extract_lane 0 (local.get $w6)) (f64x2.extract_lane 1 (local.get $w6))))))
      ;; charge 0's slope is on the other molecule's seat: w of it joins each hydrogen's, and v = 1 - (2 w) of it
      ;; goes on that oxygen, in place of the whole
      (local.set $a (f64x2.add (f64x2.add (local.get $s0) (local.get $s3)) (local.get $s6)))
      (local.set $s3 (f64x2.add (local.get $s3) (f64x2.mul (local.get $wv) (local.get $s0))))
      (local.set $s6 (f64x2.add (local.get $s6) (f64x2.mul (local.get $wv) (local.get $s0))))
      (local.set $s0
        (f64x2.sub
          (f64x2.add (local.get $a)
            (v128.xor
              (f64x2.splat
                (f64.mul (local.get $along)
                  (f64.sub (f64.sub (f64.load offset=0 (local.get $mi)) (f64.load offset=0 (local.get $mj)))
                    (f64.load offset=8 (local.get $k)))))
              (local.get $hsign)))
          (f64x2.mul (local.get $ov)
            (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $s0) (local.get $s0)))))
      (local.set $a (f64x2.add (f64x2.add (local.get $s1) (local.get $s4)) (local.get $s7)))
      (local.set $s4 (f64x2.add (local.get $s4) (f64x2.mul (local.get $wv) (local.get $s1))))
      (local.set $s7 (f64x2.add (local.get $s7) (f64x2.mul (local.get $wv) (local.get $s1))))
      (local.set $s1
        (f64x2.sub
          (f64x2.add (local.get $a)
            (v128.xor
              (f64x2.splat
                (f64.mul (local.get $along)
                  (f64.sub (f64.sub (f64.load offset=8 (local.get $mi)) (f64.load offset=8 (local.get $mj)))
                    (f64.load offset=16 (local.get $k)))))
              (local.get $hsign)))
          (f64x2.mul (local.get $ov)
            (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $s1) (local.get $s1)))))
      (local.set $a (f64x2.add (f64x2.add (local.get $s2) (local.get $s5)) (local.get $s8)))
      (local.set $s5 (f64x2.add (local.get $s5) (f64x2.mul (local.get $wv) (local.get $s2))))
      (local.set $s8 (f64x2.add (local.get $s8) (f64x2.mul (local.get $wv) (local.get $s2))))
      (local.set $s2
        (f64x2.sub
          (f64x2.add (local.get $a)
            (v128.xor
              (f64x2.splat
                (f64.mul (local.get $along)
                  (f64.sub (f64.load offset=16 (local.get $mi)) (f64.load offset=16 (local.get $mj)))))
              (local.get $hsign)))
          (f64x2.mul (local.get $ov)
            (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $s2) (local.get $s2)))))
      ;; 5. onto the lines: the switched field times the weights of 12, 15 and 7
      (local.set $ex (f64x2.mul (local.get $sw) (local.get $ex)))
      (local.set $ey (f64x2.mul (local.get $sw) (local.get $ey)))
      (local.set $ez (f64x2.mul (local.get $sw) (local.get $ez)))
      (local.set $lx0 (f64x2.mul (local.get $w12) (local.get $ex)))
      (local.set $lx1 (f64x2.mul (local.get $w12) (local.get $ey)))
      (local.set $lx2 (f64x2.mul (local.get $w12) (local.get $ez)))
      (local.set $ly0 (f64x2.mul (local.get $w15) (local.get $ex)))
      (local.set $ly1 (f64x2.mul (local.get $w15) (local.get $ey)))
      (local.set $ly2 (f64x2.mul (local.get $w15) (local.get $ez)))
      (local.set $lz0 (f64x2.mul (local.get $w7) (local.get $ex)))
      (local.set $lz1 (f64x2.mul (local.get $w7) (local.get $ey)))
      (local.set $lz2 (f64x2.mul (local.get $w7) (local.get $ez)))
      (if (i32.lt_s (i32.load offset=104 (local.get $k)) (i32.const 0))
        (then
          ;; 6. no contact: the sizes, and the 18 words of each molecule, two a store. A charge's slope is taken from
          ;; the molecule that holds it: i's stands in lane 1
          (local.set $size
            (f64x2.add
              (f64x2.add (f64x2.add (local.get $size) (f64x2.abs (local.get $s0))) (f64x2.abs (local.get $s1)))
              (f64x2.abs (local.get $s2))))
          (local.set $size
            (f64x2.add (local.get $size)
              (f64x2.abs (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $s3) (local.get $s3)))))
          (local.set $size
            (f64x2.add (local.get $size)
              (f64x2.abs (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $s4) (local.get $s4)))))
          (local.set $size
            (f64x2.add (local.get $size)
              (f64x2.abs (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $s5) (local.get $s5)))))
          (local.set $size
            (f64x2.add (local.get $size)
              (f64x2.abs (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $s6) (local.get $s6)))))
          (local.set $size
            (f64x2.add (local.get $size)
              (f64x2.abs (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $s7) (local.get $s7)))))
          (local.set $size
            (f64x2.add (local.get $size)
              (f64x2.abs (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $s8) (local.get $s8)))))
          (v128.store offset=144 (local.get $mi)
            (f64x2.add (v128.load offset=144 (local.get $mi))
              (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $s0) (local.get $s1))))
          (v128.store offset=144 (local.get $mj)
            (f64x2.add (v128.load offset=144 (local.get $mj))
              (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $s0) (local.get $s1))))
          (local.set $s3 (v128.xor (local.get $s3) (local.get $sign)))
          (v128.store offset=160 (local.get $mi)
            (f64x2.add (v128.load offset=160 (local.get $mi))
              (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $s2) (local.get $s3))))
          (v128.store offset=160 (local.get $mj)
            (f64x2.add (v128.load offset=160 (local.get $mj))
              (i8x16.shuffle 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 (local.get $s2) (local.get $s3))))
          (v128.store offset=176 (local.get $mi)
            (f64x2.sub (v128.load offset=176 (local.get $mi))
              (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $s4) (local.get $s5))))
          (v128.store offset=176 (local.get $mj)
            (f64x2.sub (v128.load offset=176 (local.get $mj))
              (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $s4) (local.get $s5))))
          (v128.store offset=192 (local.get $mi)
            (f64x2.sub (v128.load offset=192 (local.get $mi))
              (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $s6) (local.get $s7))))
          (v128.store offset=192 (local.get $mj)
            (f64x2.sub (v128.load offset=192 (local.get $mj))
              (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $s6) (local.get $s7))))
          (local.set $s8 (v128.xor (local.get $s8) (local.get $sign)))
          (v128.store offset=208 (local.get $mi)
            (f64x2.add (v128.load offset=208 (local.get $mi))
              (i8x16.shuffle 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 (local.get $s8) (local.get $lx0))))
          (v128.store offset=208 (local.get $mj)
            (f64x2.add (v128.load offset=208 (local.get $mj))
              (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $s8) (local.get $lx0))))
          (v128.store offset=224 (local.get $mi)
            (f64x2.add (v128.load offset=224 (local.get $mi))
              (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $lx1) (local.get $lx2))))
          (v128.store offset=224 (local.get $mj)
            (f64x2.add (v128.load offset=224 (local.get $mj))
              (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $lx1) (local.get $lx2))))
          (v128.store offset=240 (local.get $mi)
            (f64x2.add (v128.load offset=240 (local.get $mi))
              (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $ly0) (local.get $ly1))))
          (v128.store offset=240 (local.get $mj)
            (f64x2.add (v128.load offset=240 (local.get $mj))
              (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $ly0) (local.get $ly1))))
          (v128.store offset=256 (local.get $mi)
            (f64x2.add (v128.load offset=256 (local.get $mi))
              (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $ly2) (local.get $lz0))))
          (v128.store offset=256 (local.get $mj)
            (f64x2.add (v128.load offset=256 (local.get $mj))
              (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $ly2) (local.get $lz0))))
          (v128.store offset=272 (local.get $mi)
            (f64x2.add (v128.load offset=272 (local.get $mi))
              (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $lz1) (local.get $lz2))))
          (v128.store offset=272 (local.get $mj)
            (f64x2.add (v128.load offset=272 (local.get $mj))
              (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $lz1) (local.get $lz2)))))
        (else
          ;; 7. a contact: the same 36 words into SI and SJ, an axis x and y in one store and z in its own, as
          ;; $z_contacts reads them; each side's contacts onto them; and then onto the two
          (v128.store offset=736 (local.get $scr)
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $s0) (local.get $s1)))
          (v128.store offset=880 (local.get $scr)
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $s0) (local.get $s1)))
          (v128.store64_lane offset=752 0 (local.get $scr) (local.get $s2))
          (v128.store64_lane offset=896 1 (local.get $scr) (local.get $s2))
          (v128.store offset=760 (local.get $scr)
            (v128.xor (local.get $sign)
              (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $s3) (local.get $s4))))
          (v128.store offset=904 (local.get $scr)
            (v128.xor (local.get $sign)
              (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $s3) (local.get $s4))))
          (local.set $s5 (v128.xor (local.get $s5) (local.get $sign)))
          (v128.store64_lane offset=776 1 (local.get $scr) (local.get $s5))
          (v128.store64_lane offset=920 0 (local.get $scr) (local.get $s5))
          (v128.store offset=784 (local.get $scr)
            (v128.xor (local.get $sign)
              (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $s6) (local.get $s7))))
          (v128.store offset=928 (local.get $scr)
            (v128.xor (local.get $sign)
              (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $s6) (local.get $s7))))
          (local.set $s8 (v128.xor (local.get $s8) (local.get $sign)))
          (v128.store64_lane offset=800 1 (local.get $scr) (local.get $s8))
          (v128.store64_lane offset=944 0 (local.get $scr) (local.get $s8))
          (v128.store offset=808 (local.get $scr)
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $lx0) (local.get $lx1)))
          (v128.store offset=952 (local.get $scr)
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $lx0) (local.get $lx1)))
          (v128.store64_lane offset=824 0 (local.get $scr) (local.get $lx2))
          (v128.store64_lane offset=968 1 (local.get $scr) (local.get $lx2))
          (v128.store offset=832 (local.get $scr)
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $ly0) (local.get $ly1)))
          (v128.store offset=976 (local.get $scr)
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $ly0) (local.get $ly1)))
          (v128.store64_lane offset=848 0 (local.get $scr) (local.get $ly2))
          (v128.store64_lane offset=992 1 (local.get $scr) (local.get $ly2))
          (v128.store offset=856 (local.get $scr)
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $lz0) (local.get $lz1)))
          (v128.store offset=1000 (local.get $scr)
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $lz0) (local.get $lz1)))
          (v128.store64_lane offset=872 0 (local.get $scr) (local.get $lz2))
          (v128.store64_lane offset=1016 1 (local.get $scr) (local.get $lz2))
          (if (i32.and (local.get $flags) (i32.const 1))
            (then
              (call $z_contacts (local.get $ka) (i32.const 0) (local.get $mi) (local.get $mj) (local.get $n))))
          (if (i32.and (local.get $flags) (i32.const 2))
            (then
              (call $z_contacts (local.get $ka) (i32.const 1) (local.get $mj) (local.get $mi)
                (i32.add (local.get $n) (i32.const 96)))))
          (local.set $size
            (call $z_pour (i32.add (local.get $mi) (i32.const 144)) (i32.add (local.get $mj) (i32.const 144))
              (local.get $size))))))
    (local.set $k (i32.add (local.get $k) (i32.const 112)))
    (br_if $pair (i32.lt_u (local.get $k) (local.get $end))))
  (f64.store offset=32 (global.get $ZW5) (local.get $e))
  (f64.store offset=40 (global.get $ZW5)
    (f64.add (f64x2.extract_lane 0 (local.get $size)) (f64x2.extract_lane 1 (local.get $size))))
  (f64.store offset=48 (global.get $ZW5) (local.get $moved)))

;; $z_turned(t, n) -> f64: THE LINES' SLOPES ON THE SITES (THIRD.md B5, step 5; referee `Work::turned`): Y = Z x X, so
;; the slope on Y goes to Z as X x TY and to X as TY x Z; then kz and kx carry Z's and X's to O, H1 and H2.
;;   t: the table's head. n: the molecules. Result: the sum of the sizes it adds. Reads words 9 to 17 and 27 to 35 of
;;   each molecule, and writes words 18 to 26.
(func $z_turned (param $t i32) (param $n i32) (result f64)
  (local $m i32) (local $end i32) (local $size f64)
  (local $kx f64) (local $kz f64) (local $x0 f64) (local $x1 f64) (local $x2 f64) (local $z0 f64) (local $z1 f64)
  (local $z2 f64) (local $a f64) (local $b f64) (local $c f64)
  (local.set $kx (f64.load offset=32 (local.get $t)))
  (local.set $kz (f64.load offset=40 (local.get $t)))
  (local.set $m (global.get $ZMOL5))
  (local.set $end (i32.add (local.get $m) (i32.mul (local.get $n) (i32.const 576))))
  ;; one pass: molecule m
  (block $all
    (loop $molecule
      (br_if $all (i32.ge_u (local.get $m) (local.get $end)))
      (local.set $x0 (f64.load offset=72 (local.get $m)))
      (local.set $x1 (f64.load offset=80 (local.get $m)))
      (local.set $x2 (f64.load offset=88 (local.get $m)))
      (local.set $z0 (f64.load offset=120 (local.get $m)))
      (local.set $z1 (f64.load offset=128 (local.get $m)))
      (local.set $z2 (f64.load offset=136 (local.get $m)))
      (local.set $a (f64.load offset=240 (local.get $m)))
      (local.set $b (f64.load offset=248 (local.get $m)))
      (local.set $c (f64.load offset=256 (local.get $m)))
      ;; axis x: Z's slope times kz and X's times kx, which $z_site puts on the sites
      (local.set $size
        (f64.add (local.get $size)
          (call $z_site (i32.add (local.get $m) (i32.const 144))
            (f64.mul (local.get $kz)
              (f64.add (f64.load offset=264 (local.get $m))
                (f64.sub (f64.mul (local.get $x1) (local.get $c)) (f64.mul (local.get $x2) (local.get $b)))))
            (f64.mul (local.get $kx)
              (f64.add (f64.load offset=216 (local.get $m))
                (f64.sub (f64.mul (local.get $b) (local.get $z2)) (f64.mul (local.get $c) (local.get $z1))))))))
      ;; axis y
      (local.set $size
        (f64.add (local.get $size)
          (call $z_site (i32.add (local.get $m) (i32.const 152))
            (f64.mul (local.get $kz)
              (f64.add (f64.load offset=272 (local.get $m))
                (f64.sub (f64.mul (local.get $x2) (local.get $a)) (f64.mul (local.get $x0) (local.get $c)))))
            (f64.mul (local.get $kx)
              (f64.add (f64.load offset=224 (local.get $m))
                (f64.sub (f64.mul (local.get $c) (local.get $z0)) (f64.mul (local.get $a) (local.get $z2))))))))
      ;; axis z
      (local.set $size
        (f64.add (local.get $size)
          (call $z_site (i32.add (local.get $m) (i32.const 160))
            (f64.mul (local.get $kz)
              (f64.add (f64.load offset=280 (local.get $m))
                (f64.sub (f64.mul (local.get $x0) (local.get $b)) (f64.mul (local.get $x1) (local.get $a)))))
            (f64.mul (local.get $kx)
              (f64.add (f64.load offset=232 (local.get $m))
                (f64.sub (f64.mul (local.get $a) (local.get $z1)) (f64.mul (local.get $b) (local.get $z0))))))))
      (local.set $m (i32.add (local.get $m) (i32.const 576)))
      (br $molecule)))
  (local.get $size))

;; $z_site(g, dz, dx) -> f64: one axis of $z_turned: -(dz + dz) onto O's slope at g, dz + dx onto H1's and dz - dx
;; onto H2's, 24 bytes apart. Result: their sizes, (O + H1) + H2.
(func $z_site (param $g i32) (param $dz f64) (param $dx f64) (result f64)
  (local $o f64) (local $h1 f64) (local $h2 f64)
  (local.set $o (f64.neg (f64.add (local.get $dz) (local.get $dz))))
  (local.set $h1 (f64.add (local.get $dz) (local.get $dx)))
  (local.set $h2 (f64.sub (local.get $dz) (local.get $dx)))
  (f64.store offset=0 (local.get $g) (f64.add (f64.load offset=0 (local.get $g)) (local.get $o)))
  (f64.store offset=24 (local.get $g) (f64.add (f64.load offset=24 (local.get $g)) (local.get $h1)))
  (f64.store offset=48 (local.get $g) (f64.add (f64.load offset=48 (local.get $g)) (local.get $h2)))
  (f64.add (f64.add (f64.abs (local.get $o)) (f64.abs (local.get $h1))) (f64.abs (local.get $h2))))

;; $z_spread(p): 18 f64 at p, each into both lanes of V's vector of its number, for $z_joined. No result.
(func $z_spread (param $p i32)
  (local $v i32) (local $end i32)
  (local.set $v (global.get $ZSCR5))
  (local.set $end (i32.add (local.get $v) (i32.const 288)))
  ;; one pass: a number
  (loop $number
    (v128.store offset=0 (local.get $v) (v128.load64_splat offset=0 (local.get $p)))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (local.set $v (i32.add (local.get $v) (i32.const 16)))
    (br_if $number (i32.lt_u (local.get $v) (local.get $end)))))

;; $z_run(n, pairs, framed, seat) -> i32: THE TERM (THIRD.md B5; referee `Work::run`), over n molecules whose nine
;; places stand in ZMOL5 and the pairs kept: the lines, the sums, C F and the energy with each own part in it, the
;; slopes, and the lines' slopes on the sites.
;;   n: the molecules. pairs: the pairs kept. framed: not 0 where one of them is an In or an Out pair. seat: a
;;   hydrogen's weight in its molecule's seat.
;; Result: the pairs with a contact. Writes ZMOL5 past the places, the seats @24 of SEAT5's rows, ZDIF5 under a frame,
;; the pairs' records, ZNEAR5, ZSCR5, and the run's three words of ZW5.
;; Must not break: the energy is one chain over the molecules in order and the numbers in order; in it the half
;; multiplies the sum first.
(func $z_run (param $n i32) (param $pairs i32) (param $framed i32) (param $seat f64) (result i32)
  (local $t i32) (local $m i32) (local $end i32) (local $d i32) (local $k i32) (local $y i32) (local $last i32)
  (local $near i32) (local $s i32) (local $e f64) (local $moved f64) (local $x f64)
  (local.set $t (global.get $ZTAB5))
  (local.set $end (i32.add (global.get $ZMOL5) (i32.mul (local.get $n) (i32.const 576))))
  (local.set $last (i32.add (global.get $ZPAIR5) (i32.mul (local.get $pairs) (i32.const 112))))
  ;; 1. the lines and the seat; the slopes and the sums cleared. One pass: molecule m
  (local.set $m (global.get $ZMOL5))
  (local.set $s (i32.add (global.get $SEAT5) (i32.const 24)))
  (block $lined
    (loop $line
      (br_if $lined (i32.ge_u (local.get $m) (local.get $end)))
      (call $z_lines (local.get $t) (local.get $m))
      (call $j_seat (local.get $m) (local.get $seat) (local.get $s))
      (local.set $s (i32.add (local.get $s) (i32.const 48)))
      (local.set $k (i32.add (local.get $m) (i32.const 144)))
      (local.set $y (i32.add (local.get $m) (i32.const 432)))
      ;; one pass: 32 bytes of zeros
      (loop $clear
        (v128.store offset=0 (local.get $k) (v128.const i64x2 0 0))
        (v128.store offset=16 (local.get $k) (v128.const i64x2 0 0))
        (local.set $k (i32.add (local.get $k) (i32.const 32)))
        (br_if $clear (i32.lt_u (local.get $k) (local.get $y))))
      (local.set $m (i32.add (local.get $m) (i32.const 576)))
      (br $line)))
  (if (local.get $framed)
    (then (call $m_zero (global.get $ZDIF5) (i32.mul (local.get $n) (i32.const 144)))))
  ;; 2. the pairs' numbers
  (if (local.get $pairs)
    (then (local.set $near (call $z_gather (local.get $t) (global.get $ZPAIR5) (local.get $last)))))
  ;; 3. C F, the energy, and under a frame what the differences change. One pass: molecule m
  (local.set $m (global.get $ZMOL5))
  (local.set $d (global.get $ZDIF5))
  (block $joined
    (loop $join
      (br_if $joined (i32.ge_u (local.get $m) (local.get $end)))
      (call $z_spread (i32.add (local.get $m) (i32.const 288)))
      (call $z_joined (global.get $ZSCR5) (i32.add (global.get $ZSCR5) (i32.const 288)))
      (local.set $k (i32.const 0))
      (local.set $y (global.get $ZSCR5))
      ;; one pass: number k / 8
      (loop $number
        (local.set $x (f64.load offset=288 (local.get $y)))
        (f64.store offset=432 (i32.add (local.get $m) (local.get $k)) (local.get $x))
        (local.set $e
          (f64.add (local.get $e)
            (f64.mul (f64.mul (f64.const 0.5) (f64.load offset=288 (i32.add (local.get $m) (local.get $k))))
              (local.get $x))))
        (local.set $y (i32.add (local.get $y) (i32.const 16)))
        (local.set $k (i32.add (local.get $k) (i32.const 8)))
        (br_if $number (i32.lt_u (local.get $k) (i32.const 144))))
      (if (local.get $framed)
        (then
          (call $z_spread (local.get $d))
          (call $z_joined (global.get $ZSCR5) (i32.add (global.get $ZSCR5) (i32.const 288)))
          (local.set $k (i32.const 0))
          (local.set $y (global.get $ZSCR5))
          ;; one pass: number k / 8
          (loop $change
            (local.set $moved
              (f64.sub (local.get $moved)
                (f64.mul (f64.load offset=0 (i32.add (local.get $d) (local.get $k)))
                  (f64.add (f64.load offset=432 (i32.add (local.get $m) (local.get $k)))
                    (f64.mul (f64.const 0.5) (f64.load offset=288 (local.get $y)))))))
            (local.set $y (i32.add (local.get $y) (i32.const 16)))
            (local.set $k (i32.add (local.get $k) (i32.const 8)))
            (br_if $change (i32.lt_u (local.get $k) (i32.const 144))))
          (local.set $d (i32.add (local.get $d) (i32.const 144)))))
      (local.set $m (i32.add (local.get $m) (i32.const 576)))
      (br $join)))
  (f64.store offset=32 (global.get $ZW5) (local.get $e))
  (f64.store offset=40 (global.get $ZW5) (f64.const 0.0))
  (f64.store offset=48 (global.get $ZW5) (local.get $moved))
  ;; 4. the pairs again, and 5. the lines' slopes on the sites
  (if (local.get $pairs)
    (then (call $z_slopes (local.get $t) (global.get $ZPAIR5) (local.get $last) (local.get $seat))))
  (f64.store offset=40 (global.get $ZW5)
    (f64.add (f64.load offset=40 (global.get $ZW5)) (call $z_turned (local.get $t) (local.get $n))))
  (local.get $near))

;; $z_third(n, pairs, framed, by) -> f64: THE PASS'S PART OF THE TERM (THIRD.md B7; referee `Mirror::third_run`): the
;; places in bohr, the run, the slopes onto F5 in kJ/mol a angstrom, and the words the pass and the readings take.
;;   n: n5. pairs: the pairs $m_forces kept. framed: the bits of a frame of those pairs, taken together. by: the
;;   third water's weight.
;; Result: what the In and the Out pairs change of the energy, kJ/mol. Reads ZROW5's p0 and p1, JROW5's second row,
;; R5. Adds to F5. Writes the term's energy, the two counts and the sizes in ZW5.
;; Must not break: each number of F5 takes one subtraction, of the slope times the one product p0 p1, then times by.
(func $z_third (param $n i32) (param $pairs i32) (param $framed i32) (param $by f64) (result f64)
  (local $m i32) (local $end i32) (local $r i32) (local $k i32) (local $p0 f64) (local $over f64) (local $unit f64)
  (local.set $p0 (f64.load offset=16 (global.get $ZROW5)))
  (local.set $over (f64.load offset=24 (global.get $ZROW5)))
  (local.set $unit (f64.mul (local.get $p0) (local.get $over)))
  (local.set $end (i32.add (global.get $ZMOL5) (i32.mul (local.get $n) (i32.const 576))))
  ;; the places in bohr. One pass: molecule m, and in it nine words
  (local.set $m (global.get $ZMOL5))
  (local.set $r (global.get $R5))
  (block $placed
    (loop $place
      (br_if $placed (i32.ge_u (local.get $m) (local.get $end)))
      (local.set $k (i32.const 0))
      (loop $word
        (f64.store offset=0 (i32.add (local.get $m) (local.get $k))
          (f64.mul (f64.load offset=0 (i32.add (local.get $r) (local.get $k))) (local.get $over)))
        (local.set $k (i32.add (local.get $k) (i32.const 8)))
        (br_if $word (i32.lt_u (local.get $k) (i32.const 72))))
      (local.set $r (i32.add (local.get $r) (i32.const 72)))
      (local.set $m (i32.add (local.get $m) (i32.const 576)))
      (br $place)))
  (i32.store offset=28 (global.get $ZW5)
    (call $z_run (local.get $n) (local.get $pairs) (local.get $framed) (call $j_held)))  ;; those with a contact
  (i32.store offset=24 (global.get $ZW5) (local.get $pairs))  ;; the pairs kept
  ;; the forces. One pass: molecule m, and in it nine words
  (local.set $m (global.get $ZMOL5))
  (local.set $r (global.get $F5))
  (block $forced
    (loop $force
      (br_if $forced (i32.ge_u (local.get $m) (local.get $end)))
      (local.set $k (i32.const 0))
      (loop $word
        (f64.store offset=0 (i32.add (local.get $r) (local.get $k))
          (f64.sub (f64.load offset=0 (i32.add (local.get $r) (local.get $k)))
            (f64.mul (f64.mul (f64.load offset=144 (i32.add (local.get $m) (local.get $k))) (local.get $unit))
              (local.get $by))))
        (local.set $k (i32.add (local.get $k) (i32.const 8)))
        (br_if $word (i32.lt_u (local.get $k) (i32.const 72))))
      (local.set $r (i32.add (local.get $r) (i32.const 72)))
      (local.set $m (i32.add (local.get $m) (i32.const 576)))
      (br $force)))
  (f64.store offset=16 (global.get $ZW5) (f64.mul (local.get $p0) (f64.load offset=32 (global.get $ZW5))))  ;; energy
  (f64.store offset=56 (global.get $ZW5) (f64.mul (local.get $unit) (f64.load offset=40 (global.get $ZW5))))  ;; sizes
  (f64.mul (local.get $p0) (f64.load offset=48 (global.get $ZW5))))

;; ---------------------------------------------------------------------------------------------
;; the calls (THIRD.md B6, B7)

;; $z_refuse(code) -> i32: -1, with one more in refusals and code in why (referee `Mirror::zrefuse`).
(func $z_refuse (param $code i32) (result i32)
  (i32.store offset=0 (global.get $ZW5) (i32.add (i32.load offset=0 (global.get $ZW5)) (i32.const 1)))  ;; refusals
  (i32.store offset=4 (global.get $ZW5) (local.get $code))  ;; why
  (i32.const -1))

;; $z_in(i, most) -> i32: 1 where a fit stands and i is under most, unsigned; else 0, and a refusal with code 6
;; (referee `Mirror::z_in`). Reads fitted.
(func $z_in (param $i i32) (param $most i32) (result i32)
  (if (i32.and (i32.ne (i32.load offset=8 (global.get $ZW5)) (i32.const 0))  ;; fitted
        (i32.lt_u (local.get $i) (local.get $most)))
    (then (return (i32.const 1))))
  (drop (call $z_refuse (i32.const 6)))
  (i32.const 0))

;; $z_place(row): a row of the map as three molecules and three kept pairs, (0, 1), (0, 2) and (1, 2), with no shift
;; and no frame (referee `Mirror::z_triple`, its laying). No result. Writes the places of the first three records of
;; ZMOL5 and the first three of ZPAIR5.
(func $z_place (param $row i32)
  (local $m i32) (local $p i32) (local $k i32)
  (local.set $m (global.get $ZMOL5))
  ;; one pass: word k of the row; after a molecule's ninth the next record starts
  (loop $word
    (f64.store offset=0 (local.get $m)
      (f64.load offset=0 (i32.add (local.get $row) (i32.shl (local.get $k) (i32.const 3)))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (local.set $m
      (i32.add (local.get $m)
        (select (i32.const 8) (i32.const 512) (i32.rem_u (local.get $k) (i32.const 9)))))
    (br_if $word (i32.lt_u (local.get $k) (i32.const 27))))
  (local.set $p (global.get $ZPAIR5))
  (call $m_zero (local.get $p) (i32.const 336))
  (i32.store offset=4 (local.get $p) (i32.const 1))  ;; j of the first
  (i32.store offset=104 (local.get $p) (i32.const -1))  ;; near
  (i32.store offset=116 (local.get $p) (i32.const 2))  ;; j of the second
  (i32.store offset=216 (local.get $p) (i32.const -1))  ;; near
  (i32.store offset=224 (local.get $p) (i32.const 1))  ;; i of the third
  (i32.store offset=228 (local.get $p) (i32.const 2))  ;; j of the third
  (i32.store offset=328 (local.get $p) (i32.const -1)))  ;; near

;; $z_row(row, kind, at, p2, p3, on, cut): a row in TERM5's form on no site pair, from the record at of LBANK5
;; (referee `put_row`): the unit of energy, one over the unit of length L, p2, p3, on L and cut L. No result.
(func $z_row (param $row i32) (param $kind i32) (param $at i32) (param $p2 f64) (param $p3 f64) (param $on f64)
  (param $cut f64)
  (local $rec i32) (local $L f64)
  (local.set $rec (i32.add (global.get $LBANK5) (local.get $at)))
  (local.set $L (f64.load offset=40 (local.get $rec)))  ;; unit_l
  (i32.store offset=0 (local.get $row) (local.get $kind))  ;; kind
  (i32.store offset=4 (local.get $row) (i32.const 7))  ;; ta
  (i32.store offset=8 (local.get $row) (i32.const 7))  ;; tb
  (i32.store offset=12 (local.get $row) (i32.load offset=276 (local.get $rec)))  ;; flags, fseam
  (f64.store offset=16 (local.get $row) (f64.load offset=32 (local.get $rec)))  ;; p0, unit_e
  (f64.store offset=24 (local.get $row) (f64.div (f64.const 1.0) (local.get $L)))  ;; p1
  (f64.store offset=32 (local.get $row) (local.get $p2))  ;; p2
  (f64.store offset=40 (local.get $row) (local.get $p3))  ;; p3
  (f64.store offset=48 (local.get $row) (f64.mul (local.get $on) (local.get $L)))  ;; p4
  (f64.store offset=56 (local.get $row) (f64.mul (local.get $cut) (local.get $L))))  ;; p5

;; $z_law(k, off, fnv) -> i32 (export "z_law"): LAY A LAW, the one with a third water (THIRD.md B7; referee
;; `Mirror::z_law`).
;;   k: the bank's record. off, fnv: l_law's, and for k 4 two bits more: 128 leaves the contact's function out and 256
;;   what a third water adds.
;;   For k 5 $j_law has the mask's twelve bits.
;; Result: 0; -1 when refused: for k under 4 by y_law; for k 4 with code 7 here, off holds a bit past the nine, or
;; code 10, the last y_fit read a wide head, else by l_law; for k 5 with code 7, a bit past the twelve, else by l_law.
;; Writes what y_law writes, ZROW5 and JROW5: zeros for a k under 4 laid, and JROW5's for k 4.
;; Must not break: a refused call leaves the row that stands.
(func $z_law (export "z_law") (param $k i32) (param $off i32) (param $fnv i64) (result i32)
  (if (i32.eq (local.get $k) (i32.const 5))
    (then
      (if (i32.and (local.get $off) (i32.xor (i32.const 4095) (i32.const -1)))
        (then (return (call $z_refuse (i32.const 7)))))
      (return (call $u_unlaid (call $j_law (local.get $off) (local.get $fnv))))))
  (if (i32.ne (local.get $k) (i32.const 4))
    (then
      (if (call $y_law (local.get $k) (local.get $off) (local.get $fnv)) (then (return (i32.const -1))))
      (call $m_zero (global.get $ZROW5) (i32.const 64))
      (call $m_zero (global.get $JROW5) (i32.const 128))
      (return (i32.const 0))))
  (if (i32.and (local.get $off) (i32.xor (i32.const 511) (i32.const -1)))
    (then (return (call $z_refuse (i32.const 7)))))
  (if (call $j_wide) (then (return (call $z_refuse (i32.const 10)))))
  (if (call $l_law (i32.const 4) (i32.and (local.get $off) (i32.const 127)) (local.get $fnv))
    (then (return (i32.const -1))))
  (i32.store offset=4 (global.get $LW5) (local.get $off))  ;; loff
  (i32.store offset=12 (global.get $XW5) (i32.const 0))  ;; argmin
  (call $m_zero (global.get $JROW5) (i32.const 128))
  (call $z_rows (local.get $off) (i32.const 1312) (f64.const 8.0))
  (call $u_unlaid (i32.const 0)))

;; $z_rows(off, at, cut): TERM5's row 7 and ZROW5, the two rows law 4 and law 5 share (referee `z_law`, `law_five`).
;;   off: the mask: 128 leaves the contact's function out and 256 what a third water adds. at: the record's place in
;;   the bank. cut: the function's, bohr. No result. Reads the record, YTAB5, ZTAB5.
(func $z_rows (param $off i32) (param $at i32) (param $cut f64)
  (call $m_zero (i32.add (global.get $TERM5) (i32.const 448)) (i32.const 64))
  (if (i32.eqz (i32.and (local.get $off) (i32.const 128)))
    (then
      (call $z_row (i32.add (global.get $TERM5) (i32.const 448)) (i32.const 7) (local.get $at)
        (f64.load offset=8 (global.get $YTAB5)) (f64.const 0.0) (f64.sub (local.get $cut) (f64.const 2.0))
        (local.get $cut))))
  (call $m_zero (global.get $ZROW5) (i32.const 64))
  (if (i32.eqz (i32.and (local.get $off) (i32.const 256)))
    (then
      (call $z_row (global.get $ZROW5) (i32.const 8) (local.get $at) (f64.load offset=8 (global.get $ZTAB5))
        (f64.load offset=16 (global.get $ZTAB5)) (f64.const 12.0) (f64.const 14.0)))))

;; $z_triple(i) -> f64 (export "z_triple"): THE TERM ON A TRIPLE OF THE MAP, in hartree, by the run's own lines on
;; three molecules and three pairs (THIRD.md B6; referee `Mirror::z_triple`).
;;   i: the map's row, any of the region's 1,536: the host lays a triple past the fit's and reads it.
;; Result: the energy; 0.0 when refused with code 6. Writes the term's works and the run's three words, and no scene.
(func $z_triple (export "z_triple") (param $i i32) (result f64)
  (if (i32.eqz (call $z_in (local.get $i) (i32.const 1536))) (then (return (f64.const 0.0))))
  (call $z_place (i32.add (i32.add (global.get $ZMAP5) (i32.const 128)) (i32.shl (local.get $i) (i32.const 8))))
  (drop
    (call $z_run (i32.const 3) (i32.const 3) (i32.const 0) (f64.load offset=56 (global.get $ZTAB5))))  ;; w
  (f64.load offset=32 (global.get $ZW5)))  ;; the run's energy

;; $z_lay(i) -> i32 (export "z_lay"): A TRIPLE OF THE MAP IN THE WINDOW (THIRD.md B6; referee `Mirror::z_lay`): row i
;; under the law that stands, three molecules at rest in a box of 64 angstrom, one pass, the bath at its row's values,
;; in the manner of l_dimer.
;;   i: the map's row, under 1,536. Result: 1; 0 when refused: code 6, no fit or a row past the region; code 8, S5's
;;   term rows or type row 0 are refused, which counts in init_refusals5 too.
;; Reads the map, record 3's unit of length, TERM5, MOLTYPE5. Writes S5's header and regions as l_dimer does.
;; Must not break: every refusal is judged before the first store; it takes the place of a live scene.
(func $z_lay (export "z_lay") (param $i i32) (result i32)
  (local $kept i32) (local $k i32) (local $from i32) (local $bath i32) (local $mol i32) (local $U f64)
  (if (i32.eqz (call $z_in (local.get $i) (i32.const 1536))) (then (return (i32.const 0))))
  (if (i32.or (call $m_tables_bad) (call $m_type_bad (global.get $MOLTYPE5)))
    (then
      (drop (call $z_refuse (i32.const 8)))
      (return (call $m_refuse))))
  ;; clear, as l_dimer: the header's block but init_refusals5, every region but the tables, ledger_count
  (local.set $kept (i32.load offset=812 (global.get $HEAD0)))  ;; init_refusals5
  (call $m_zero (i32.add (global.get $HEAD0) (i32.const 640)) (i32.const 328))
  (i32.store offset=812 (global.get $HEAD0) (local.get $kept))  ;; init_refusals5
  (call $m_zero_regions)
  (i32.store offset=60 (global.get $HEAD0) (i32.const 0))  ;; ledger_count
  (i32.store offset=644 (global.get $HEAD0) (i32.const 9))  ;; scene5
  (f64.store offset=648 (global.get $HEAD0) (f64.const 64.0))  ;; side5
  (f64.store offset=656 (global.get $HEAD0) (f64.const -32.0))  ;; floor5
  (f64.store offset=664 (global.get $HEAD0) (f64.const 32.0))  ;; ceil5
  (i32.store offset=640 (global.get $HEAD0) (i32.const 3))  ;; n5
  (f64.store offset=888 (global.get $HEAD0) (call $m_ext (i32.const 1)))  ;; ext5
  ;; the sites, bohr times the unit of length. One pass: byte k of the row and of R5
  (local.set $U (f64.load offset=1032 (global.get $LBANK5)))  ;; record 3's unit_l
  (local.set $from (i32.add (i32.add (global.get $ZMAP5) (i32.const 128)) (i32.shl (local.get $i) (i32.const 8))))
  (loop $word
    (f64.store offset=0 (i32.add (global.get $R5) (local.get $k))
      (f64.mul (f64.load offset=0 (i32.add (local.get $from) (local.get $k))) (local.get $U)))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $word (i32.lt_u (local.get $k) (i32.const 216))))
  ;; what the law says of the three, with no frame, for framed5 is 0 after the clear
  (drop (call $m_forces))
  ;; the bath on at the BATH row's values, T0 = p0 and tau = p1
  (local.set $bath (call $m_term (i32.const 4)))
  (i32.store offset=728 (global.get $HEAD0) (i32.const 1))  ;; bath_on5
  (f64.store offset=736 (global.get $HEAD0) (f64.load offset=16 (local.get $bath)))  ;; bath_t0
  (f64.store offset=744 (global.get $HEAD0) (f64.load offset=24 (local.get $bath)))  ;; bath_tau
  ;; the ledger's opening: elf5 = epot5 + (0.5 (kb5 + ekin5)), with kb5 = ekin5 and l0_5 = elf5; the momentum
  (f64.store offset=760 (global.get $HEAD0) (call $m_ekin))  ;; ekin5
  (f64.store offset=832 (global.get $HEAD0) (f64.load offset=760 (global.get $HEAD0)))  ;; kb5
  (f64.store offset=840 (global.get $HEAD0)
    (f64.add (f64.load offset=752 (global.get $HEAD0))
      (f64.mul (f64.const 0.5)
        (f64.add (f64.load offset=832 (global.get $HEAD0)) (f64.load offset=760 (global.get $HEAD0))))))  ;; elf5
  (f64.store offset=776 (global.get $HEAD0) (f64.load offset=840 (global.get $HEAD0)))  ;; l0_5
  (f64.store offset=856 (global.get $HEAD0) (call $m_pax (i32.const 0)))  ;; p0x
  (f64.store offset=864 (global.get $HEAD0) (call $m_pax (i32.const 8)))  ;; p0y
  (f64.store offset=872 (global.get $HEAD0) (call $m_pax (i32.const 16)))  ;; p0z
  ;; one pass: molecule k in no cell and in no element
  (local.set $k (i32.const 0))
  (loop $loosen
    (local.set $mol (call $m_mol (local.get $k)))
    (i32.store offset=16 (local.get $mol) (i32.const -1))  ;; cell
    (i32.store offset=8 (local.get $mol) (i32.const -1))  ;; grp
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $loosen (i32.lt_u (local.get $k) (i32.const 3))))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; the readings (THIRD.md B6). Each changes no scene.

;; $z_number(j) -> f64 (export "z_number"): word j of the matrix's 102, hartree, in the order of ZTAB5 (referee
;; `Mirror::z_number`). 0.0 when refused with code 6. Reads ZTAB5.
(func $z_number (export "z_number") (param $j i32) (result f64)
  (if (i32.eqz (call $z_in (local.get $j) (i32.const 102))) (then (return (f64.const 0.0))))
  (f64.load offset=64 (i32.add (global.get $ZTAB5) (i32.shl (local.get $j) (i32.const 3)))))

;; $z_hash() -> i64 (export "z_hash"): one FNV-1a 64 over ZTAB5's 880 bytes, record 4's 320 and ZROW5's 64 (referee
;; `Mirror::z_hash`).
(func $z_hash (export "z_hash") (result i64)
  (call $m_fnv_on
    (call $m_fnv_on (call $m_fnv (global.get $ZTAB5) (i32.const 880))
      (i32.add (global.get $LBANK5) (i32.const 1312)) (i32.const 320))
    (global.get $ZROW5) (i32.const 64)))

;; $z_energy() -> f64 (export "z_energy"): the term's energy in the last pass that had it, kJ/mol (referee
;; `Mirror::z_energy`).
(func $z_energy (export "z_energy") (result f64) (f64.load offset=16 (global.get $ZW5)))  ;; energy

;; $z_kept(k) -> i32 (export "z_kept"): the pairs that pass kept, and for k other than 0 those with a contact (referee
;; `Mirror::z_kept`).
(func $z_kept (export "z_kept") (param $k i32) (result i32)
  (i32.load offset=24 (i32.add (global.get $ZW5) (i32.shl (i32.ne (local.get $k) (i32.const 0)) (i32.const 2)))))

;; $z_refusals() -> i32 (export "z_refusals"): the refused calls of this tier since the module's boot (referee
;; `Mirror::z_refusals`).
(func $z_refusals (export "z_refusals") (result i32) (i32.load offset=0 (global.get $ZW5)))  ;; refusals

;; $z_why() -> i32 (export "z_why"): the code of the last of them, 0 before one (referee `Mirror::z_why`).
(func $z_why (export "z_why") (result i32) (i32.load offset=4 (global.get $ZW5)))  ;; why
