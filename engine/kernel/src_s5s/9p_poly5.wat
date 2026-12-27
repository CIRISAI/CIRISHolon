;; src_s5s/9p_poly5.wat: the contact's function, src_s5u/9p_poly5.wat, with one edit of briefs/FINE.md B6: where law 7
;; stands $y_contact reads the 204 numbers of its own table, STAB5, three blocks, the powers 1 to 6. Under laws 0 to 6
;; every bit is the whole answer's text's. Its first lines follow as they stand.
;; src_s5u/9p_poly5.wat: the contact's function, src_s5j/9p_poly5.wat, with two edits of briefs/WHOLE.md B3.
;;   1. $y_contact reads the 136 numbers in law 6's own table, UCON5 @2048, where the row's p3 is not 0.0. u_law lays
;;      1.0 there and every earlier law 0.0.
;;   2. y_law gives its answer through $u_unlaid: once it lays another law, law 6 stands no more.
;; Under laws 0 to 5 every bit is the joined text's. Its first lines follow as they stand.
;; =====================================================================================================
;; 9p_poly5.wat -- tier S5j, the contact's function read from the wide map (briefs/JOINED.md B2, B7).
;; =====================================================================================================
;;
;; THIS IS src_s5y/9p_poly5.wat WITH TWO EDITS (referee poly5.rs under the wide head; seat5.rs, 14).
;;   1. y_law refuses law 3 by code 8 while the last fit's head is not record 2's molecule: $j_wide.
;;   2. y_pair reads a row of the wide map, any of its 2,048, under the last fit's cut.
;; The term itself keeps its bytes. The fragment's own first lines follow as they stand.
;;
;; =====================================================================================================
;; 9p_poly5.wat -- tier S5y, the contact's function: a term on a pair of molecules, and the row that lays it.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A molecule of the window is one heavy ball and two light ones. When a light ball of one molecule comes near the
;;   heavy ball of another, the two clouds shift, push and hold. This fragment says how strongly, and which way each
;;   of the six balls is drawn. It reads the answer from one rule of 136 numbers, which asks how near the two balls
;;   are and from which side the light one comes. Two molecules have four such meetings, and each one within reach
;;   gives its own part.
;;
;; WHY IT EXISTS.
;;   It takes the place of the crossing's column in the molecule's law (briefs/GROWN.md, part 1). It is the whole of
;;   what the field and the walls leave of a pair's energy. y_fit (9q_fit5y.wat) forms the 136 numbers in this module
;;   from solved pairs of waters, so no constant of the table is typed here. Tests Y0 to Y8, gate5y.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Many water molecules together make
;;   a drop." The term is what holds them together. Nothing here is drawn. Straight line step: none.
;;
;; LEAN.
;;   none found that this fragment computes.
;;
;; SPEC.    engine/kernel/briefs/GROWN.md, B2, B4 and B6; CROSSING.md B4 for a contact's four coordinates.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/poly5.rs: `y_term`, `y_read`, `y_contact`, `function`, and on
;;          `Mirror` `y_law`, `y_pair`, `y_number`, `y_hash`, `y_refusals`, `y_why`. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $YW5     0x54A0000, 64 bytes, the function's words: refusals i32 @0, why i32 @4, fitted i32 @8 and n i32 @12, the
;;            pairs of the last fit (y_fit writes both).
;;   $YSCR5   0x54A0580, 640 bytes, the term's work: contact k at 32 k, k from 0 to 3: its vector 3 f64 @0 and its
;;            length @24 (angstrom); y_pair's row @128, the words p0 to p5 of a row of kind 7 in bohr and hartree; the
;;            frames of y_pair's two molecules @192 and @384, 192 bytes each; three running values of 16 bytes from
;;            @576, which no line reads; a contact's switch @624 and the switch's slope @632.
;;   Read but owned by others: $YTAB5 (9q_fit5y.wat writes it): n i32 @0, the rate f64 @8 (one over bohr), then the
;;   numbers (hartree) from @64 in two blocks of 544 bytes, 34 rows of two f64: powers 1 and 2, then 3 and 4. Row m
;;   of a block, at 16 m, is the monomial w^d p^b c^i with m = i past the place of (d, b):
;;      d = 0:  b = 0 to 5 at 0, 6, 11, 15, 18, 20     d = 1:  b = 0 to 3 at 21, 25, 28, 30     d = 2:  31, 33
;;   $YMAP5 (9r_map5y.wat), row i at 64 + 160 i, eighteen coordinates in bohr; record 3 of $LBANK5 @992; the frames of
;;   the pass's molecules in $XWORK5, molecule m's at 192 m (9x_cross5.wat, $x_frame has their words); S5's $R5; S4's
;;   exponential table $EXP4 (98_table4.wat): INV f64 @0, LN2HI @8, LN2LO @16, C2 to C5 @24 to @48, 128 rows of 16
;;   bytes from @64.
;;   Written but owned by others: the pair's scratch $SCR5, fi @0 and fj @72; row 7 of $TERM5; loff @4 of $LW5; argmin
;;   i32 @12 of $XW5, and the term's last sum of sizes, f64 @16 of it.
;;
;; CALLS.     99_water5.wat: $m_zero, $m_fnv, $m_fnv_on. 9k_law5.wat: $l_law. 9x_cross5.wat: $x_law, $x_frame. Reads
;;            the bases above (00_memory).
;; CALLED BY. 99_water5.wat: $m_forces calls $y_term. 9q_fit5y.wat calls $y_refuse and $y_in.
;; EXPORTS.   y_law, y_pair, y_number, y_hash, y_refusals, y_why.
;; CERTIFIED. engine/kernel/S5Y_RESULTS.md; pins5y.json (PINS5Y_SHAPE.md); gate5y.mjs, plants5y.mjs, scripts5y.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The gate compares bits. Every line has the referee's grouping: one operation of its text is one nesting level.
;;   The function runs two powers side by side, a block's lane 0 and lane 1, and no lane reads the other before the
;;   end; the two blocks are added lane by lane, then lane 0 and lane 1. The contacts are read in the order k = 0 to
;;   3, the pass's molecule i as unit A, and their forces, energies and sizes are added in that order. A contact
;;   counts where its length is under the cut, and a length that is a NaN does not. An Out pair writes no force. The
;;   loop over the blocks holds no call.
;;
;; CONSTANTS.
;;   0x1.12e0be826d695p-30 = 1e-9, the engine's floor under a length, in the length's own unit.
;;   8.0, 2.0   the function's cut and its band, bohr (GROWN.md, part 3, choice 4).
;;   10.0, 15.0, 6.0, 30.0, 60.0   the switch over x from 0 to 1, 1 - 10 x^3 + 15 x^4 - 6 x^5, and its slope in x,
;;           -30 x^2 + 60 x^3 - 30 x^4 (LAW.md, B6), in lane 0 and lane 1 of one text.
;;   2.0, 4.0, 1.0   the azimuth's own numbers, 2 un un + pb pb - 1, and its slopes. 1.0, 2.0   the powers of block 0;
;;           block 1's are each 2.0 more.
;;   -708.0, 127, 7, 52   S4's exponential: 0.0 at the first and under; its 128 rows' mask and shift; a double's
;;           mantissa bits.
;;   0x1.800000001ff8p+52 = 1.5 x 2^52 + 1023 x 128, the exponential's shift: a whole number k under it in size adds
;;           to it exactly, and the sum's low bits hold k + 1023 x 128 (99_water5.wat has the same).
;;   2048   the place of law 6's table in UCON5 (9f_fit5u.wat).
;;   448, 464, 7   TERM5's row 7, its word p0, and both the kind and the species of a row that is on no site pair.
;;   64, 544, 1088   the table's first block, a block's bytes and the two blocks'.
;;   32, 192, 72, 160, 992, 320   bytes of a contact, a frame, a molecule's sites and a row of the map; record 3's
;;           place and its bytes.
;;   255, 127, 128   y_law's mask for law 3: its eight bits, the law's seven, the function left out.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; the term (GROWN.md B4)

;; $y_contact(k, qi, qj, row, out) -> f64: ONE CONTACT inside the cut (GROWN.md B4; referee `y_contact` and
;; `function`): a hydrogen of the donor, H, against the acceptor's oxygen O_a. It forms the contact's four
;; coordinates, reads the function and its slopes there, and gives each of the five sites its force.
;;   k: the contact, whose vector H - O_a and length YSCR5 holds; under 2 the donor is molecule i, and k's low bit is
;;   its hydrogen. qi, qj: the frames of i and j. row: p0 of the row. out: 1 for a pair that takes no force.
;; Result: the contact's energy under the switch, hartree.
;; Reads YSCR5, the frames, YTAB5, EXP4. Writes YSCR5 from @576. Unless out, adds the forces, times the unit of
;; energy, into SCR5 and the sum of their sizes, kJ/mol a angstrom, to the word @16 of XW5.
;; Must not break: the two lanes of a block, and the order in which the blocks and then the lanes are added; the
;; grouping of every line; an Out pair leaves before the first force.
(func $y_contact (param $k i32) (param $qi i32) (param $qj i32) (param $row i32) (param $out i32) (result f64)
  (local $c i32) (local $i i32) (local $arm i32) (local $acc i32) (local $fd i32) (local $fh i32) (local $fa i32)
  (local $p i32) (local $end i32) (local $e4 i32) (local $xi i64)
  (local $p0 f64) (local $p1 f64) (local $p2 f64) (local $p4 f64)
  (local $r f64) (local $ir f64) (local $sw f64) (local $dsw f64) (local $wd f64) (local $x f64)
  (local $uz f64) (local $az f64) (local $ia f64) (local $bz f64) (local $ib f64) (local $nz f64) (local $im f64)
  (local $cd f64) (local $pb f64) (local $un f64) (local $kd f64) (local $q f64) (local $ex f64)
  (local $val f64) (local $slo f64) (local $gc f64) (local $gp f64) (local $gw f64)
  (local $f f64) (local $cr f64) (local $c1 f64) (local $c3 f64)
  (local $fb f64) (local $fn f64) (local $fbr f64) (local $fnr f64) (local $al f64) (local $ca f64) (local $co f64)
  (local $cb f64) (local $cn f64) (local $foz f64) (local $fcz f64) (local $fuz f64) (local $kbz f64) (local $knz f64)
  (local $f1z f64) (local $f2z f64) (local $fhz f64) (local $fxz f64)
  (local $u v128) (local $a v128) (local $b v128) (local $n v128) (local $t v128) (local $t2 v128) (local $t3 v128)
  (local $cc v128) (local $pp v128) (local $ww v128) (local $xx v128) (local $x2 v128) (local $kk v128)
  (local $v v128) (local $dv v128) (local $hv v128) (local $hc v128) (local $hp v128)
  (local $last v128) (local $v1 v128) (local $vc v128) (local $vp v128)
  (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128) (local $s4 v128)
  (local $fo v128) (local $fc v128) (local $fu v128) (local $bv v128) (local $nv v128) (local $yz v128)
  (local $zx v128) (local $f1 v128) (local $f2 v128) (local $fhv v128) (local $fx v128)
  ;; the contact's row, the donor's arm and the acceptor's frame, and the scratch of each: the donor's, its
  ;; hydrogen's in it, the acceptor's
  (local.set $c (i32.add (global.get $YSCR5) (i32.shl (local.get $k) (i32.const 5))))
  (local.set $i (i32.lt_u (local.get $k) (i32.const 2)))
  (local.set $k (i32.and (local.get $k) (i32.const 1)))
  (local.set $arm
    (i32.add (select (local.get $qi) (local.get $qj) (local.get $i)) (i32.shl (local.get $k) (i32.const 5))))
  (local.set $acc (select (local.get $qj) (local.get $qi) (local.get $i)))
  (local.set $fd (i32.add (global.get $SCR5) (select (i32.const 0) (i32.const 72) (local.get $i))))
  (local.set $fa (i32.add (global.get $SCR5) (select (i32.const 72) (i32.const 0) (local.get $i))))
  (local.set $fh (i32.add (local.get $fd) (i32.add (i32.const 24) (i32.mul (local.get $k) (i32.const 24)))))
  (local.set $p0 (f64.load offset=0 (local.get $row)))
  (local.set $p1 (f64.load offset=8 (local.get $row)))
  (local.set $p2 (f64.load offset=16 (local.get $row)))
  (local.set $p4 (f64.load offset=32 (local.get $row)))
  ;; 1. the switch (LAW.md B6) in lane 0 and its slope in one over angstrom in lane 1, x = (r - p4) / (p5 - p4). At
  ;; and under its start x is held at 0.0, where the lines give 1.0 and 0.0. A lane's own zeros, ones and signs leave
  ;; the referee's two lines: ((1.0 - 10 x3) + (15 x3) x) - (6 x3) x2, and ((-30 x2 + 60 x3) - (30 x3) x) / (p5 - p4)
  ;; The two are stored here and read after the function, so the engine forms them beside it and not behind it
  (local.set $r (f64.load offset=24 (local.get $c)))
  (local.set $wd (f64.sub (f64.load offset=40 (local.get $row)) (local.get $p4)))
  (local.set $t
    (f64x2.pmax (f64x2.splat (f64.div (f64.sub (local.get $r) (local.get $p4)) (local.get $wd)))
      (v128.const f64x2 0.0 0.0)))
  (local.set $t2 (f64x2.mul (local.get $t) (local.get $t)))
  (local.set $t3 (f64x2.mul (local.get $t2) (local.get $t)))
  (local.set $t
    (f64x2.div
      (f64x2.sub
        (f64x2.add
          (f64x2.sub
            (f64x2.add (f64x2.mul (v128.const f64x2 0.0 -30.0) (local.get $t2)) (v128.const f64x2 1.0 -0.0))
            (f64x2.mul (v128.const f64x2 10.0 -60.0) (local.get $t3)))
          (f64x2.mul (f64x2.mul (v128.const f64x2 15.0 -30.0) (local.get $t3)) (local.get $t)))
        (f64x2.mul (f64x2.mul (v128.const f64x2 6.0 0.0) (local.get $t3)) (local.get $t2)))
      (f64x2.replace_lane 1 (v128.const f64x2 1.0 1.0) (local.get $wd))))
  (v128.store offset=624 (global.get $YSCR5) (local.get $t))
  ;; 2. the unit vectors: u the contact's, a the donor's arm, b the acceptor's bisector, n its normal; x and y in two
  ;; lanes, z beside them
  (local.set $ir (f64.div (f64.const 1.0) (local.get $r)))
  (local.set $u (f64x2.mul (v128.load offset=0 (local.get $c)) (f64x2.splat (local.get $ir))))
  (local.set $uz (f64.mul (f64.load offset=16 (local.get $c)) (local.get $ir)))
  (local.set $a (v128.load offset=0 (local.get $arm)))
  (local.set $az (f64.load offset=16 (local.get $arm)))
  (local.set $ia (f64.load offset=24 (local.get $arm)))
  (local.set $b (v128.load offset=64 (local.get $acc)))
  (local.set $bz (f64.load offset=80 (local.get $acc)))
  (local.set $ib (f64.load offset=88 (local.get $acc)))
  (local.set $n (v128.load offset=96 (local.get $acc)))
  (local.set $nz (f64.load offset=112 (local.get $acc)))
  (local.set $im (f64.load offset=120 (local.get $acc)))
  ;; 3. the coordinates (CROSSING.md B4): cd, the cosine at the hydrogen, held in -1 to 1, where a NaN stays; pb, the
  ;; contact along the bisector; the azimuth (((2 un) un) + (pb pb)) - 1, un the contact along the normal. Each fills
  ;; both lanes of its own vector: cc, pp, ww
  (local.set $t (f64x2.mul (local.get $a) (local.get $u)))
  (local.set $cc
    (f64x2.pmin
      (f64x2.pmax
        (f64x2.splat
          (f64.neg
            (f64.add (f64.add (f64x2.extract_lane 0 (local.get $t)) (f64x2.extract_lane 1 (local.get $t)))
              (f64.mul (local.get $az) (local.get $uz)))))
        (v128.const f64x2 -1.0 -1.0))
      (v128.const f64x2 1.0 1.0)))
  (local.set $cd (f64x2.extract_lane 0 (local.get $cc)))
  (local.set $t (f64x2.mul (local.get $u) (local.get $b)))
  (local.set $pb
    (f64.add (f64.add (f64x2.extract_lane 0 (local.get $t)) (f64x2.extract_lane 1 (local.get $t)))
      (f64.mul (local.get $uz) (local.get $bz))))
  (local.set $t (f64x2.mul (local.get $u) (local.get $n)))
  (local.set $un
    (f64.add (f64.add (f64x2.extract_lane 0 (local.get $t)) (f64x2.extract_lane 1 (local.get $t)))
      (f64.mul (local.get $uz) (local.get $nz))))
  (local.set $pp (f64x2.splat (local.get $pb)))
  (local.set $ww
    (f64x2.splat
      (f64.sub
        (f64.add (f64.mul (f64.mul (f64.const 2.0) (local.get $un)) (local.get $un))
          (f64.mul (local.get $pb) (local.get $pb)))
        (f64.const 1.0))))
  ;; the last one, ex = e^-(p2 (r p1)), by S4's lines ($l_exp, 9k_law5.wat), 0.0 at -708.0 and under
  (local.set $x (f64.neg (f64.mul (local.get $p2) (f64.mul (local.get $r) (local.get $p1)))))
  (if (i32.eqz (f64.le (local.get $x) (f64.const -708.0)))
    (then
      (local.set $e4 (global.get $EXP4))
      (local.set $kd (f64.nearest (f64.mul (local.get $x) (f64.load offset=0 (local.get $e4)))))
      (local.set $xi (i64.reinterpret_f64 (f64.add (local.get $kd) (f64.const 0x1.800000001ff8p+52))))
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
        (i32.add (local.get $e4) (i32.shl (i32.and (i32.wrap_i64 (local.get $xi)) (i32.const 127)) (i32.const 4))))
      (local.set $ex
        (f64.mul
          (f64.add (f64.load offset=64 (local.get $p))
            (f64.add (f64.mul (f64.load offset=64 (local.get $p)) (local.get $q))
              (f64.load offset=72 (local.get $p))))
          (f64.reinterpret_i64 (i64.shl (i64.shr_u (local.get $xi) (i64.const 7)) (i64.const 52)))))))
  ;; 4. THE FUNCTION. Its five sums are s0 the value, s1 the value with each term times its power, s2, s3 and s4 the
  ;; slopes in c, p and w, a power a lane. They start at -0.0, to which adding the first block's part leaves its bits.
  ;; xx holds the block's two powers of ex, (ex, ex ex), then each times ex ex; kk their numbers, 1 and 2, then 3, 4
  (local.set $x2 (f64x2.splat (f64.mul (local.get $ex) (local.get $ex))))
  (local.set $xx (f64x2.replace_lane 0 (local.get $x2) (local.get $ex)))
  (local.set $kk (v128.const f64x2 1.0 2.0))
  (local.set $s0 (v128.const f64x2 -0.0 -0.0))
  (local.set $s1 (local.get $s0))
  (local.set $s2 (local.get $s0))
  (local.set $s3 (local.get $s0))
  (local.set $s4 (local.get $s0))
  ;; the numbers: law 6's own where the row's p3 is not 0.0, and three blocks of law 7's where it stands
  (local.set $p
    (i32.add
      (select (i32.add (global.get $UCON5) (i32.const 2048)) (global.get $YTAB5)
        (f64.ne (f64.load offset=24 (local.get $row)) (f64.const 0.0)))
      (i32.const 64)))
  (local.set $end (i32.add (local.get $p) (i32.const 1088)))
  (if (i32.eq (i32.load offset=0 (global.get $LW5)) (i32.const 7))  ;; llaw
    (then
      (local.set $p (i32.add (global.get $STAB5) (i32.const 64)))
      (local.set $end (i32.add (local.get $p) (i32.const 1632)))))
  ;; one pass: a block at p, its rows from the last to the first. It runs twice or more, so its test stands last.
  ;; Within one (d, b) v is Horner's value in c and dv its slope, formed from the value before it; the slope's first
  ;; step is a copy. Within one d, hv, hc and hp are the value in p over the rows of b so far, its slope in c and its
  ;; slope in p, and hp reads the value before it.
  ;; After each step in p the three are also stored in YSCR5, where no line reads them. The engine loads a block's
  ;; rows in the text's order and forms a value late, where it is stored or at the pass's end. With the stores a step
  ;; ends before the next rows are loaded, and the pass stays in the registers
  (loop $blocks
    ;; d = 2: row 33, then rows 32 and 31
    (local.set $hp (v128.load offset=528 (local.get $p)))
    (local.set $hc (v128.load offset=512 (local.get $p)))
    (local.set $hv
      (f64x2.add (f64x2.mul (local.get $hp) (local.get $pp))
        (f64x2.add (f64x2.mul (local.get $hc) (local.get $cc)) (v128.load offset=496 (local.get $p)))))
    ;; w times each of the three: the first steps of Horner in w
    (local.set $last (f64x2.mul (local.get $ww) (local.get $hv)))
    (local.set $vc (f64x2.mul (local.get $ww) (local.get $hc)))
    (local.set $vp (f64x2.mul (local.get $ww) (local.get $hp)))
    ;; d = 1: row 30, then rows 29 and 28
    (local.set $hp (v128.load offset=480 (local.get $p)))
    (local.set $hc (v128.load offset=464 (local.get $p)))
    (local.set $hv
      (f64x2.add (f64x2.mul (local.get $hp) (local.get $pp))
        (f64x2.add (f64x2.mul (local.get $hc) (local.get $cc)) (v128.load offset=448 (local.get $p)))))
    ;; b = 1: rows 27 to 25
    (local.set $dv (v128.load offset=432 (local.get $p)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (v128.load offset=416 (local.get $p))))
    (local.set $dv (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $cc)) (v128.load offset=400 (local.get $p))))
    (local.set $hp (f64x2.add (f64x2.mul (local.get $hp) (local.get $pp)) (local.get $hv)))
    (local.set $hc (f64x2.add (f64x2.mul (local.get $hc) (local.get $pp)) (local.get $dv)))
    (local.set $hv (f64x2.add (f64x2.mul (local.get $hv) (local.get $pp)) (local.get $v)))
    (v128.store offset=576 (global.get $YSCR5) (local.get $hv))
    (v128.store offset=592 (global.get $YSCR5) (local.get $hc))
    (v128.store offset=608 (global.get $YSCR5) (local.get $hp))
    ;; b = 0: rows 24 to 21
    (local.set $dv (v128.load offset=384 (local.get $p)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (v128.load offset=368 (local.get $p))))
    (local.set $dv (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $cc)) (v128.load offset=352 (local.get $p))))
    (local.set $dv (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $cc)) (v128.load offset=336 (local.get $p))))
    (local.set $hp (f64x2.add (f64x2.mul (local.get $hp) (local.get $pp)) (local.get $hv)))
    (local.set $hc (f64x2.add (f64x2.mul (local.get $hc) (local.get $pp)) (local.get $dv)))
    (local.set $hv (f64x2.add (f64x2.mul (local.get $hv) (local.get $pp)) (local.get $v)))
    ;; Horner in w from d = 2 to d = 1: v1 is the value there; the two slopes wait for their product with w
    (local.set $v1 (f64x2.add (local.get $hv) (local.get $last)))
    (local.set $vc (f64x2.add (local.get $hc) (local.get $vc)))
    (local.set $vp (f64x2.add (local.get $hp) (local.get $vp)))
    (v128.store offset=576 (global.get $YSCR5) (local.get $v1))
    (v128.store offset=592 (global.get $YSCR5) (local.get $vc))
    (v128.store offset=608 (global.get $YSCR5) (local.get $vp))
    ;; d = 0: row 20, then rows 19 and 18
    (local.set $hp (v128.load offset=320 (local.get $p)))
    (local.set $hc (v128.load offset=304 (local.get $p)))
    (local.set $hv
      (f64x2.add (f64x2.mul (local.get $hp) (local.get $pp))
        (f64x2.add (f64x2.mul (local.get $hc) (local.get $cc)) (v128.load offset=288 (local.get $p)))))
    ;; b = 3: rows 17 to 15
    (local.set $dv (v128.load offset=272 (local.get $p)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (v128.load offset=256 (local.get $p))))
    (local.set $dv (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $cc)) (v128.load offset=240 (local.get $p))))
    (local.set $hp (f64x2.add (f64x2.mul (local.get $hp) (local.get $pp)) (local.get $hv)))
    (local.set $hc (f64x2.add (f64x2.mul (local.get $hc) (local.get $pp)) (local.get $dv)))
    (local.set $hv (f64x2.add (f64x2.mul (local.get $hv) (local.get $pp)) (local.get $v)))
    (v128.store offset=576 (global.get $YSCR5) (local.get $hv))
    (v128.store offset=592 (global.get $YSCR5) (local.get $hc))
    (v128.store offset=608 (global.get $YSCR5) (local.get $hp))
    ;; b = 2: rows 14 to 11
    (local.set $dv (v128.load offset=224 (local.get $p)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (v128.load offset=208 (local.get $p))))
    (local.set $dv (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $cc)) (v128.load offset=192 (local.get $p))))
    (local.set $dv (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $cc)) (v128.load offset=176 (local.get $p))))
    (local.set $hp (f64x2.add (f64x2.mul (local.get $hp) (local.get $pp)) (local.get $hv)))
    (local.set $hc (f64x2.add (f64x2.mul (local.get $hc) (local.get $pp)) (local.get $dv)))
    (local.set $hv (f64x2.add (f64x2.mul (local.get $hv) (local.get $pp)) (local.get $v)))
    (v128.store offset=576 (global.get $YSCR5) (local.get $hv))
    (v128.store offset=592 (global.get $YSCR5) (local.get $hc))
    (v128.store offset=608 (global.get $YSCR5) (local.get $hp))
    ;; b = 1: rows 10 to 6
    (local.set $dv (v128.load offset=160 (local.get $p)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (v128.load offset=144 (local.get $p))))
    (local.set $dv (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $cc)) (v128.load offset=128 (local.get $p))))
    (local.set $dv (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $cc)) (v128.load offset=112 (local.get $p))))
    (local.set $dv (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $cc)) (v128.load offset=96 (local.get $p))))
    (local.set $hp (f64x2.add (f64x2.mul (local.get $hp) (local.get $pp)) (local.get $hv)))
    (local.set $hc (f64x2.add (f64x2.mul (local.get $hc) (local.get $pp)) (local.get $dv)))
    (local.set $hv (f64x2.add (f64x2.mul (local.get $hv) (local.get $pp)) (local.get $v)))
    (v128.store offset=576 (global.get $YSCR5) (local.get $hv))
    (v128.store offset=592 (global.get $YSCR5) (local.get $hc))
    (v128.store offset=608 (global.get $YSCR5) (local.get $hp))
    ;; b = 0: rows 5 to 0
    (local.set $dv (v128.load offset=80 (local.get $p)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (v128.load offset=64 (local.get $p))))
    (local.set $dv (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $cc)) (v128.load offset=48 (local.get $p))))
    (local.set $dv (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $cc)) (v128.load offset=32 (local.get $p))))
    (local.set $dv (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $cc)) (v128.load offset=16 (local.get $p))))
    (local.set $dv (f64x2.add (f64x2.mul (local.get $dv) (local.get $cc)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $cc)) (v128.load offset=0 (local.get $p))))
    (local.set $hp (f64x2.add (f64x2.mul (local.get $hp) (local.get $pp)) (local.get $hv)))
    (local.set $hc (f64x2.add (f64x2.mul (local.get $hc) (local.get $pp)) (local.get $dv)))
    (local.set $hv (f64x2.add (f64x2.mul (local.get $hv) (local.get $pp)) (local.get $v)))
    ;; Horner in w's last step, each of the three times the block's powers of ex, and the block's part of the sums
    (local.set $v
      (f64x2.mul (local.get $xx) (f64x2.add (local.get $hv) (f64x2.mul (local.get $ww) (local.get $v1)))))
    (local.set $s0 (f64x2.add (local.get $s0) (local.get $v)))
    (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $kk) (local.get $v))))
    (local.set $s2
      (f64x2.add (local.get $s2)
        (f64x2.mul (local.get $xx) (f64x2.add (local.get $hc) (f64x2.mul (local.get $ww) (local.get $vc))))))
    (local.set $s3
      (f64x2.add (local.get $s3)
        (f64x2.mul (local.get $xx) (f64x2.add (local.get $hp) (f64x2.mul (local.get $ww) (local.get $vp))))))
    (local.set $s4
      (f64x2.add (local.get $s4) (f64x2.mul (local.get $xx) (f64x2.add (local.get $v1) (local.get $last)))))
    (local.set $xx (f64x2.mul (local.get $xx) (local.get $x2)))
    (local.set $kk (f64x2.add (local.get $kk) (v128.const f64x2 2.0 2.0)))
    (local.set $p (i32.add (local.get $p) (i32.const 544)))
    (br_if $blocks (i32.lt_u (local.get $p) (local.get $end))))
  (local.set $sw (f64.load offset=624 (global.get $YSCR5)))
  (local.set $dsw (f64.load offset=632 (global.get $YSCR5)))
  ;; lane 0 and lane 1 of each: the value, its slope by the powers, its slopes in c, in p and in w
  (local.set $val (f64.add (f64x2.extract_lane 0 (local.get $s0)) (f64x2.extract_lane 1 (local.get $s0))))
  (if (local.get $out) (then (return (f64.mul (local.get $sw) (local.get $val)))))
  (local.set $slo (f64.add (f64x2.extract_lane 0 (local.get $s1)) (f64x2.extract_lane 1 (local.get $s1))))
  (local.set $gc (f64.add (f64x2.extract_lane 0 (local.get $s2)) (f64x2.extract_lane 1 (local.get $s2))))
  (local.set $gp (f64.add (f64x2.extract_lane 0 (local.get $s3)) (f64x2.extract_lane 1 (local.get $s3))))
  (local.set $gw (f64.add (f64x2.extract_lane 0 (local.get $s4)) (f64x2.extract_lane 1 (local.get $s4))))
  ;; 5. the force along each coordinate, less the energy's slope on it. f is the unit of energy times the switch, the
  ;; sign turned; on the length, cr, stand the exponentials' slopes and the switch's
  (local.set $f (f64.neg (f64.mul (local.get $p0) (local.get $sw))))
  (local.set $cr
    (f64.neg
      (f64.add (f64.mul (f64.mul (f64.mul (local.get $f) (local.get $p1)) (local.get $p2)) (local.get $slo))
        (f64.mul (f64.mul (local.get $p0) (local.get $dsw)) (local.get $val)))))
  (local.set $c1 (f64.mul (local.get $f) (local.get $gc)))
  (local.set $c3 (f64.mul (local.get $f) (local.get $gw)))
  ;; the azimuth's part goes to the cosine on the bisector and to the one on the normal
  (local.set $fb
    (f64.add (f64.mul (local.get $f) (local.get $gp))
      (f64.mul (f64.mul (f64.const 2.0) (local.get $pb)) (local.get $c3))))
  (local.set $fn (f64.mul (f64.mul (f64.const 4.0) (local.get $un)) (local.get $c3)))
  ;; 6. the parts, each a force: the crossing's own lines (9x_cross5.wat, $x_contact, its step 7)
  (local.set $fbr (f64.mul (local.get $fb) (local.get $ir)))
  (local.set $fnr (f64.mul (local.get $fn) (local.get $ir)))
  (local.set $al
    (f64.sub (f64.sub (local.get $cr) (f64.mul (local.get $pb) (local.get $fbr)))
      (f64.mul (local.get $un) (local.get $fnr))))
  (local.set $ca (f64.neg (f64.mul (local.get $c1) (local.get $ia))))
  (local.set $co (f64.mul (local.get $c1) (local.get $ir)))
  (local.set $cb (f64.mul (local.get $fb) (local.get $ib)))
  (local.set $cn (f64.mul (local.get $fn) (local.get $im)))
  ;; fu on H through the contact's length and direction, and its opposite on O_a: ((u al) + (b fbr)) + (n fnr)
  (local.set $fu
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $u) (f64x2.splat (local.get $al)))
        (f64x2.mul (local.get $b) (f64x2.splat (local.get $fbr))))
      (f64x2.mul (local.get $n) (f64x2.splat (local.get $fnr)))))
  (local.set $fuz
    (f64.add
      (f64.add (f64.mul (local.get $uz) (local.get $al)) (f64.mul (local.get $bz) (local.get $fbr)))
      (f64.mul (local.get $nz) (local.get $fnr))))
  ;; fo on the donor's oxygen and fc on the acceptor's, through the cosine at H: (u + a cd) ca and (a + u cd) co
  (local.set $fo
    (f64x2.mul (f64x2.add (local.get $u) (f64x2.mul (local.get $a) (local.get $cc))) (f64x2.splat (local.get $ca))))
  (local.set $foz (f64.mul (f64.add (local.get $uz) (f64.mul (local.get $az) (local.get $cd))) (local.get $ca)))
  (local.set $fc
    (f64x2.mul (f64x2.add (local.get $a) (f64x2.mul (local.get $u) (local.get $cc))) (f64x2.splat (local.get $co))))
  (local.set $fcz (f64.mul (f64.add (local.get $az) (f64.mul (local.get $uz) (local.get $cd))) (local.get $co)))
  ;; bv on each hydrogen of the acceptor through its bisector, (u - b pb) cb; nv the normal's, (u - n un) cn, before
  ;; its two products, f1 = bv + (v2 x nv) and f2 = bv + (nv x v1)
  (local.set $bv
    (f64x2.mul (f64x2.sub (local.get $u) (f64x2.mul (local.get $b) (local.get $pp))) (f64x2.splat (local.get $cb))))
  (local.set $kbz (f64.mul (f64.sub (local.get $uz) (f64.mul (local.get $bz) (local.get $pb))) (local.get $cb)))
  (local.set $nv
    (f64x2.mul (f64x2.sub (local.get $u) (f64x2.mul (local.get $n) (f64x2.splat (local.get $un))))
      (f64x2.splat (local.get $cn))))
  (local.set $knz (f64.mul (f64.sub (local.get $uz) (f64.mul (local.get $nz) (local.get $un))) (local.get $cn)))
  (local.set $yz
    (f64x2.replace_lane 1
      (i8x16.shuffle 8 9 10 11 12 13 14 15 8 9 10 11 12 13 14 15 (local.get $nv) (local.get $nv)) (local.get $knz)))
  (local.set $zx
    (f64x2.replace_lane 0
      (i8x16.shuffle 0 1 2 3 4 5 6 7 0 1 2 3 4 5 6 7 (local.get $nv) (local.get $nv)) (local.get $knz)))
  (local.set $f1
    (f64x2.add (local.get $bv)
      (f64x2.sub (f64x2.mul (v128.load offset=168 (local.get $acc)) (local.get $zx))
        (f64x2.mul (v128.load offset=176 (local.get $acc)) (local.get $yz)))))
  (local.set $f2
    (f64x2.add (local.get $bv)
      (f64x2.sub (f64x2.mul (local.get $yz) (v128.load offset=144 (local.get $acc)))
        (f64x2.mul (local.get $zx) (v128.load offset=136 (local.get $acc))))))
  (local.set $f1z
    (f64.add (local.get $kbz)
      (f64.sub (f64.mul (f64.load offset=160 (local.get $acc)) (f64x2.extract_lane 1 (local.get $nv)))
        (f64.mul (f64.load offset=168 (local.get $acc)) (f64x2.extract_lane 0 (local.get $nv))))))
  (local.set $f2z
    (f64.add (local.get $kbz)
      (f64.sub (f64.mul (f64x2.extract_lane 0 (local.get $nv)) (f64.load offset=136 (local.get $acc)))
        (f64.mul (f64x2.extract_lane 1 (local.get $nv)) (f64.load offset=128 (local.get $acc))))))
  ;; 7. the five sites: fh = fu - (fo + fc) on H, fx = (fc - fu) - (f1 + f2) on O_a, fo on O_d, f1 and f2 on the
  ;; acceptor's two hydrogens
  (local.set $fhv (f64x2.sub (local.get $fu) (f64x2.add (local.get $fo) (local.get $fc))))
  (local.set $fhz (f64.sub (local.get $fuz) (f64.add (local.get $foz) (local.get $fcz))))
  (local.set $fx
    (f64x2.sub (f64x2.sub (local.get $fc) (local.get $fu)) (f64x2.add (local.get $f1) (local.get $f2))))
  (local.set $fxz
    (f64.sub (f64.sub (local.get $fcz) (local.get $fuz)) (f64.add (local.get $f1z) (local.get $f2z))))
  (v128.store offset=0 (local.get $fh) (f64x2.add (v128.load offset=0 (local.get $fh)) (local.get $fhv)))
  (f64.store offset=16 (local.get $fh) (f64.add (f64.load offset=16 (local.get $fh)) (local.get $fhz)))
  (v128.store offset=0 (local.get $fa) (f64x2.add (v128.load offset=0 (local.get $fa)) (local.get $fx)))
  (f64.store offset=16 (local.get $fa) (f64.add (f64.load offset=16 (local.get $fa)) (local.get $fxz)))
  (v128.store offset=0 (local.get $fd) (f64x2.add (v128.load offset=0 (local.get $fd)) (local.get $fo)))
  (f64.store offset=16 (local.get $fd) (f64.add (f64.load offset=16 (local.get $fd)) (local.get $foz)))
  (v128.store offset=24 (local.get $fa) (f64x2.add (v128.load offset=24 (local.get $fa)) (local.get $f1)))
  (f64.store offset=40 (local.get $fa) (f64.add (f64.load offset=40 (local.get $fa)) (local.get $f1z)))
  (v128.store offset=48 (local.get $fa) (f64x2.add (v128.load offset=48 (local.get $fa)) (local.get $f2)))
  (f64.store offset=64 (local.get $fa) (f64.add (f64.load offset=64 (local.get $fa)) (local.get $f2z)))
  ;; an axis's size (((|fh| + |fx|) + |fo|) + |f1|) + |f2|, then (x + y) + z, added to the pair's
  (local.set $t
    (f64x2.add
      (f64x2.add
        (f64x2.add (f64x2.add (f64x2.abs (local.get $fhv)) (f64x2.abs (local.get $fx))) (f64x2.abs (local.get $fo)))
        (f64x2.abs (local.get $f1)))
      (f64x2.abs (local.get $f2))))
  (f64.store offset=16 (global.get $XW5)  ;; the sum of sizes
    (f64.add (f64.load offset=16 (global.get $XW5))
      (f64.add (f64.add (f64x2.extract_lane 0 (local.get $t)) (f64x2.extract_lane 1 (local.get $t)))
        (f64.add
          (f64.add
            (f64.add (f64.add (f64.abs (local.get $fhz)) (f64.abs (local.get $fxz))) (f64.abs (local.get $foz)))
            (f64.abs (local.get $f1z)))
          (f64.abs (local.get $f2z))))))
  (f64.mul (local.get $sw) (local.get $val)))

;; $y_read(ra, rb, qi, qj, row, shx, shy, out) -> f64: THE CONTACTS OF A PAIR IN REACH (GROWN.md B4; referee
;; `y_read`). Its four contacts are 0 and 1, the hydrogens of i against the oxygen of j, and 2 and 3, the hydrogens of
;; j against the oxygen of i. Each one under the cut is read, and their energies are added.
;;   ra, rb: the sites of i and of j. qi, qj: their frames. row: p0 of the row. shx, shy: the pass's shift, angstrom;
;;   z takes none. out: 1 for a pair that takes no force.
;; Result: the pair's energy, p0 times the sum over its contacts from +0.0. Reads the sites. Writes YSCR5's rows of
;; the contacts, the sum of the forces' sizes from +0.0 @16 of XW5, and through $y_contact SCR5.
;; Must not break: the contacts' order; a length that is a NaN is not under the cut.
(func $y_read (param $ra i32) (param $rb i32) (param $qi i32) (param $qj i32) (param $row i32)
  (param $shx f64) (param $shy f64) (param $out i32) (result f64)
  (local $bits i32) (local $c i32) (local $e f64)
  (local $sx v128) (local $sy v128) (local $x0 v128) (local $y0 v128) (local $z0 v128) (local $x2 v128)
  (local $y2 v128) (local $z2 v128) (local $r0 v128) (local $r2 v128) (local $t v128) (local $floor v128)
  ;; 1. each contact's vector, of the pass's own differences, i's site less j's, less the shift: contacts 0 and 1 in
  ;; the lanes of x0, y0, z0; 2 and 3 in those of x2, y2, z2, whose sign is still i's less j's
  (local.set $sx (f64x2.splat (local.get $shx)))
  (local.set $sy (f64x2.splat (local.get $shy)))
  (local.set $x0
    (f64x2.sub
      (f64x2.sub (v128.load64_lane offset=48 1 (local.get $ra) (v128.load64_zero offset=24 (local.get $ra)))
        (v128.load64_splat offset=0 (local.get $rb)))
      (local.get $sx)))
  (local.set $y0
    (f64x2.sub
      (f64x2.sub (v128.load64_lane offset=56 1 (local.get $ra) (v128.load64_zero offset=32 (local.get $ra)))
        (v128.load64_splat offset=8 (local.get $rb)))
      (local.get $sy)))
  (local.set $z0
    (f64x2.sub (v128.load64_lane offset=64 1 (local.get $ra) (v128.load64_zero offset=40 (local.get $ra)))
      (v128.load64_splat offset=16 (local.get $rb))))
  (local.set $x2
    (f64x2.sub
      (f64x2.sub (v128.load64_splat offset=0 (local.get $ra))
        (v128.load64_lane offset=48 1 (local.get $rb) (v128.load64_zero offset=24 (local.get $rb))))
      (local.get $sx)))
  (local.set $y2
    (f64x2.sub
      (f64x2.sub (v128.load64_splat offset=8 (local.get $ra))
        (v128.load64_lane offset=56 1 (local.get $rb) (v128.load64_zero offset=32 (local.get $rb))))
      (local.get $sy)))
  (local.set $z2
    (f64x2.sub (v128.load64_splat offset=16 (local.get $ra))
      (v128.load64_lane offset=64 1 (local.get $rb) (v128.load64_zero offset=40 (local.get $rb)))))
  ;; 2. the four lengths, no one under 1e-9
  (local.set $floor (f64x2.splat (f64.const 0x1.12e0be826d695p-30)))
  (local.set $r0
    (f64x2.pmax
      (f64x2.sqrt
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $x0) (local.get $x0)) (f64x2.mul (local.get $y0) (local.get $y0)))
          (f64x2.mul (local.get $z0) (local.get $z0))))
      (local.get $floor)))
  (local.set $r2
    (f64x2.pmax
      (f64x2.sqrt
        (f64x2.add
          (f64x2.add (f64x2.mul (local.get $x2) (local.get $x2)) (f64x2.mul (local.get $y2) (local.get $y2)))
          (f64x2.mul (local.get $z2) (local.get $z2))))
      (local.get $floor)))
  ;; 3. bits has a bit for each contact under the cut p5; with none of them the energy is p0 times +0.0
  (f64.store offset=16 (global.get $XW5) (f64.const 0.0))  ;; the sum of sizes
  (local.set $t (v128.load64_splat offset=40 (local.get $row)))
  (local.set $bits
    (i32.or (i64x2.bitmask (f64x2.lt (local.get $r0) (local.get $t)))
      (i32.shl (i64x2.bitmask (f64x2.lt (local.get $r2) (local.get $t))) (i32.const 2))))
  (if (i32.eqz (local.get $bits)) (then (return (f64.mul (f64.load offset=0 (local.get $row)) (f64.const 0.0)))))
  ;; 4. the contacts' rows: the vector H - O_a and the length
  (local.set $c (global.get $YSCR5))
  (local.set $t (v128.const i64x2 0x8000000000000000 0x8000000000000000))
  (local.set $x2 (v128.xor (local.get $x2) (local.get $t)))
  (local.set $y2 (v128.xor (local.get $y2) (local.get $t)))
  (local.set $z2 (v128.xor (local.get $z2) (local.get $t)))
  (v128.store offset=0 (local.get $c)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x0) (local.get $y0)))
  (v128.store offset=16 (local.get $c)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $z0) (local.get $r0)))
  (v128.store offset=32 (local.get $c)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x0) (local.get $y0)))
  (v128.store offset=48 (local.get $c)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $z0) (local.get $r0)))
  (v128.store offset=64 (local.get $c)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x2) (local.get $y2)))
  (v128.store offset=80 (local.get $c)
    (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $z2) (local.get $r2)))
  (v128.store offset=96 (local.get $c)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x2) (local.get $y2)))
  (v128.store offset=112 (local.get $c)
    (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $z2) (local.get $r2)))
  ;; 5. THE READ. One pass: the lowest contact left in bits, so k ascends. It runs once at the least: bits is not 0
  (loop $serve
    (local.set $e
      (f64.add (local.get $e)
        (call $y_contact (i32.ctz (local.get $bits)) (local.get $qi) (local.get $qj) (local.get $row)
          (local.get $out))))
    (local.set $bits (i32.and (local.get $bits) (i32.sub (local.get $bits) (i32.const 1))))
    (br_if $serve (local.get $bits)))
  (f64.mul (f64.load offset=0 (local.get $row)) (local.get $e)))

;; $y_term(ra, rb, shx, shy, out) -> f64: THE FUNCTION OF A PAIR of the pass (GROWN.md B4, B5; referee `y_term`),
;; under TERM5's row 7. The pass has made the referee's first test, on the pair test's own square: it calls for no
;; pair whose oxygens are the cut and 1.1 angstrom apart or more.
;;   ra, rb: the sites of molecules i and j in R5, each of three sites. shx, shy: the pass's shift of the pair,
;;   angstrom. out: 1 for an Out pair, whose energy alone is asked.
;; Result: the pair's energy, kJ/mol. Reads R5, TERM5's row 7, the frames ($x_frames), and what $y_read reads.
;; Writes the sum of the forces' sizes @16 of XW5, and adds the forces into SCR5 unless out.
(func $y_term (param $ra i32) (param $rb i32) (param $shx f64) (param $shy f64) (param $out i32) (result f64)
  ;; molecule m's frame is at 192 m of XWORK5 and its sites at 72 m of R5, so 8 / 3 of the one is the other
  (call $y_read (local.get $ra) (local.get $rb)
    (i32.add (global.get $XWORK5)
      (i32.shl (i32.div_u (i32.sub (local.get $ra) (global.get $R5)) (i32.const 3)) (i32.const 3)))
    (i32.add (global.get $XWORK5)
      (i32.shl (i32.div_u (i32.sub (local.get $rb) (global.get $R5)) (i32.const 3)) (i32.const 3)))
    (i32.add (global.get $TERM5) (i32.const 464)) (local.get $shx) (local.get $shy) (local.get $out)))

;; ---------------------------------------------------------------------------------------------
;; the calls (GROWN.md B6)

;; $y_refuse(code) -> i32: count a refused call and keep its code (GROWN.md B3, B6; referee `Mirror::yrefuse`).
;;   code: 1 a live scene, 2 the map's hash, 3 a count of rows out of its range, 4 a factor without a pivot over 0, 5
;;   no walls, all y_fit's; 6 a reading out of its range, or no fit; 7 a mask past law 3's eight bits; 8 law 3 on
;;   a fit whose head is not record 2's molecule.
;; Result: -1. Reads and writes refusals; writes why.
(func $y_refuse (param $code i32) (result i32)
  (i32.store offset=0 (global.get $YW5) (i32.add (i32.load offset=0 (global.get $YW5)) (i32.const 1)))  ;; refusals
  (i32.store offset=4 (global.get $YW5) (local.get $code))  ;; why
  (i32.const -1))

;; $y_in(i, most) -> i32: 1 where a reading's place i is under most and a fit stands; else 0, refused by code 6
;; (GROWN.md B6; referee `Mirror::y_in`). A negative place is out of its range. Reads fitted.
(func $y_in (param $i i32) (param $most i32) (result i32)
  (if (i32.and (i32.ne (i32.load offset=8 (global.get $YW5)) (i32.const 0))  ;; fitted
        (i32.lt_u (local.get $i) (local.get $most)))
    (then (return (i32.const 1))))
  (drop (call $y_refuse (i32.const 6)))
  (i32.const 0))

;; $y_law(k, off, fnv) -> i32 (export "y_law"): LAY A LAW, the grown one with its function (GROWN.md B6; referee
;; `Mirror::y_law`). It is x_law for any record but 3. For 3 it is l_law with the mask's low seven bits, and once that
;; is taken, TERM5's row 7.
;;   k: the record. off: the columns left out: for record 3 l_law's seven bits, and bit 7 the function. fnv: the
;;   FNV-1a 64 of the record's 320 bytes.
;; Result: 0; -1 when refused, by code 7 for a mask past law 3's eight bits, code 8 on a wide head, or by l_law or
;; x_law, which count in their own words.
;; Reads YTAB5's rate and record 3's unit_e, unit_l and fseam. Writes what l_law writes, loff, argmin and row 7: zero
;; with bit 7; else kind 7 on no species, p0 the unit of energy (kJ/mol), p1 one over the unit of length (one over
;; angstrom), p2 the rate (one over bohr), p3 0.0, p4 the switch's start and p5 the cut (angstrom).
(func $y_law (export "y_law") (param $k i32) (param $off i32) (param $fnv i64) (result i32)
  (local $row i32) (local $rec i32) (local $L f64)
  (if (i32.ne (local.get $k) (i32.const 3))
    (then (return (call $u_unlaid (call $x_law (local.get $k) (local.get $off) (local.get $fnv))))))
  (if (i32.and (local.get $off) (i32.xor (i32.const 255) (i32.const -1)))
    (then (return (call $y_refuse (i32.const 7)))))
  (if (call $j_wide) (then (return (call $y_refuse (i32.const 8)))))
  (if (call $l_law (i32.const 3) (i32.and (local.get $off) (i32.const 127)) (local.get $fnv))
    (then (return (i32.const -1))))
  (i32.store offset=4 (global.get $LW5) (local.get $off))  ;; loff
  (i32.store offset=12 (global.get $XW5) (i32.const 0))  ;; argmin
  (local.set $row (i32.add (global.get $TERM5) (i32.const 448)))
  (call $m_zero (local.get $row) (i32.const 64))
  (drop (call $u_unlaid (i32.const 0)))
  (if (i32.and (local.get $off) (i32.const 128)) (then (return (i32.const 0))))
  (local.set $rec (i32.add (global.get $LBANK5) (i32.const 992)))
  (local.set $L (f64.load offset=40 (local.get $rec)))  ;; unit_l
  (i32.store offset=0 (local.get $row) (i32.const 7))  ;; kind
  (i32.store offset=4 (local.get $row) (i32.const 7))  ;; ta
  (i32.store offset=8 (local.get $row) (i32.const 7))  ;; tb
  (i32.store offset=12 (local.get $row) (i32.load offset=276 (local.get $rec)))  ;; flags, fseam
  (f64.store offset=16 (local.get $row) (f64.load offset=32 (local.get $rec)))  ;; p0, unit_e
  (f64.store offset=24 (local.get $row) (f64.div (f64.const 1.0) (local.get $L)))  ;; p1
  (f64.store offset=32 (local.get $row) (f64.load offset=8 (global.get $YTAB5)))  ;; p2, the rate
  (f64.store offset=48 (local.get $row) (f64.mul (f64.sub (f64.const 8.0) (f64.const 2.0)) (local.get $L)))  ;; p4
  (f64.store offset=56 (local.get $row) (f64.mul (f64.const 8.0) (local.get $L)))  ;; p5
  (i32.const 0))

;; $y_pair(i) -> f64 (export "y_pair"): THE FUNCTION OF A PAIR OF THE MAP, read in bohr and hartree, with no shift and
;; no force (GROWN.md B6; referee `Mirror::y_pair`).
;;   i: the map's row, any of the region's 2,048: the host lays a pair past the fit's and reads it.
;; Result: the energy, hartree; 0.0 when refused with code 6, a row past the region or no fit.
;; Reads YMAP5, YTAB5. Writes YSCR5 and the sum of sizes; no scene is touched.
(func $y_pair (export "y_pair") (param $i i32) (result f64)
  (local $at i32) (local $row i32) (local $cut f64)
  (if (i32.eqz (call $y_in (local.get $i) (i32.const 2048))) (then (return (f64.const 0.0))))
  ;; the row, its units one: p0 to p5
  (local.set $cut (f64.load offset=80 (global.get $JHEAD5)))
  (local.set $row (i32.add (global.get $YSCR5) (i32.const 128)))
  (f64.store offset=0 (local.get $row) (f64.const 1.0))
  (f64.store offset=8 (local.get $row) (f64.const 1.0))
  (f64.store offset=16 (local.get $row) (f64.load offset=8 (global.get $YTAB5)))  ;; the rate
  (f64.store offset=24 (local.get $row) (f64.const 0.0))
  (f64.store offset=32 (local.get $row) (f64.sub (local.get $cut) (f64.const 2.0)))
  (f64.store offset=40 (local.get $row) (local.get $cut))
  ;; molecule i's sites at the row's start and molecule j's 72 bytes on; their frames beside the row
  (local.set $at (i32.add (i32.add (global.get $YMAP5) (i32.const 128)) (i32.mul (local.get $i) (i32.const 176))))
  (call $x_frame (local.get $at) (i32.add (global.get $YSCR5) (i32.const 192)))
  (call $x_frame (i32.add (local.get $at) (i32.const 72)) (i32.add (global.get $YSCR5) (i32.const 384)))
  (call $y_read (local.get $at) (i32.add (local.get $at) (i32.const 72))
    (i32.add (global.get $YSCR5) (i32.const 192)) (i32.add (global.get $YSCR5) (i32.const 384)) (local.get $row)
    (f64.const 0.0) (f64.const 0.0) (i32.const 1)))

;; $y_number(j) -> f64 (export "y_number"): one of the 136 numbers, hartree (GROWN.md B6; referee `Mirror::y_number`).
;;   j: 34 (k - 1) + m, k the power from 1 to 4 and m the monomial. Its place in YTAB5 is at 64 + 544 ((k - 1) >> 1) +
;;   16 m + 8 ((k - 1) & 1), for a block holds two powers side by side.
;; Result: the number; 0.0 when refused with code 6. Reads YTAB5.
(func $y_number (export "y_number") (param $j i32) (result f64)
  (local $g i32)
  (if (i32.eqz (call $y_in (local.get $j) (i32.const 136))) (then (return (f64.const 0.0))))
  (local.set $g (i32.div_u (local.get $j) (i32.const 34)))
  (f64.load offset=64
    (i32.add (global.get $YTAB5)
      (i32.add
        (i32.add (i32.mul (i32.shr_u (local.get $g) (i32.const 1)) (i32.const 544))
          (i32.shl (i32.rem_u (local.get $j) (i32.const 34)) (i32.const 4)))
        (i32.shl (i32.and (local.get $g) (i32.const 1)) (i32.const 3))))))

;; ---------------------------------------------------------------------------------------------
;; the readings of the words and of the record. Each changes nothing.

;; $y_hash() -> i64 (export "y_hash"): one FNV-1a 64 over YTAB5's 1,152 bytes and record 3's 320 (GROWN.md B6; referee
;; `Mirror::y_hash`).
(func $y_hash (export "y_hash") (result i64)
  (call $m_fnv_on (call $m_fnv (global.get $YTAB5) (i32.const 1152))
    (i32.add (global.get $LBANK5) (i32.const 992)) (i32.const 320)))

;; $y_refusals() -> i32 (export "y_refusals"): refusals, the refused calls of this tier since the module's boot
;; (referee `Mirror::y_refusals`).
(func $y_refusals (export "y_refusals") (result i32) (i32.load offset=0 (global.get $YW5)))  ;; refusals

;; $y_why() -> i32 (export "y_why"): why, the code of the last refused call, 0 before any (referee `Mirror::y_why`).
(func $y_why (export "y_why") (result i32) (i32.load offset=4 (global.get $YW5)))  ;; why
